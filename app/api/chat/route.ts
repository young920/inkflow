import {
    APICallError,
    convertToModelMessages,
    createUIMessageStream,
    createUIMessageStreamResponse,
    InvalidToolInputError,
    LoadAPIKeyError,
    stepCountIs,
    streamText,
} from "ai"
import { jsonrepair } from "jsonrepair"
import { z } from "zod"
import {
    getAIModel,
    SINGLE_SYSTEM_PROVIDERS,
    supportsImageInput,
    supportsPromptCaching,
} from "@/lib/ai-providers"
import { findCachedResponse } from "@/lib/cached-responses"
import {
    isMinimalDiagram,
    replaceHistoricalToolInputs,
    validateFileParts,
} from "@/lib/chat-helpers"
import {
    getTelemetryConfig,
    setTraceInput,
    setTraceOutput,
    wrapWithObserve,
} from "@/lib/langfuse"
import {
    entryToClientOverrides,
    FALLBACK_CHAIN_HEADER,
    type FallbackCandidate,
    parseFallbackChainHeader,
    runFallbackLoop,
    sanitizeFallbackError,
} from "@/lib/model-fallback"
import {
    checkAndIncrementRequest,
    isQuotaEnabled,
    recordTokenUsage,
} from "@/lib/quota-manager"
import { findServerModelById } from "@/lib/server-model-config"
import { getSystemPrompt } from "@/lib/system-prompts"
import { getUserIdFromRequest } from "@/lib/user-id"

export const maxDuration = 120

// Helper function to create cached stream response
function createCachedStreamResponse(xml: string): Response {
    const toolCallId = `cached-${Date.now()}`

    const stream = createUIMessageStream({
        execute: async ({ writer }) => {
            writer.write({ type: "start" })
            writer.write({
                type: "tool-input-start",
                toolCallId,
                toolName: "display_diagram",
            })
            writer.write({
                type: "tool-input-delta",
                toolCallId,
                inputTextDelta: xml,
            })
            writer.write({
                type: "tool-input-available",
                toolCallId,
                toolName: "display_diagram",
                input: { xml },
            })
            writer.write({ type: "finish" })
        },
    })

    return createUIMessageStreamResponse({ stream })
}

// Inner handler function
async function handleChatRequest(req: Request): Promise<Response> {
    // Docs (diagram guides + shape libraries) ship as static assets under
    // public/docs; knowledge tools fetch them over HTTP because the Workers
    // runtime has no filesystem (fs.readFile always fails there)
    const docsBaseUrl = `${new URL(req.url).origin}${
        process.env.NEXT_PUBLIC_BASE_PATH || ""
    }/docs`

    // Check for access code
    const accessCodes =
        process.env.ACCESS_CODE_LIST?.split(",")
            .map((code) => code.trim())
            .filter(Boolean) || []
    if (accessCodes.length > 0) {
        const accessCodeHeader = req.headers.get("x-access-code")
        if (!accessCodeHeader || !accessCodes.includes(accessCodeHeader)) {
            return Response.json(
                {
                    error: "Invalid or missing access code. Please configure it in Settings.",
                },
                { status: 401 },
            )
        }
    }

    const body = await req.json()
    const { messages, xml, previousXml, sessionId } = body
    const customSystemMessage =
        typeof body.customSystemMessage === "string"
            ? body.customSystemMessage.slice(0, 5000)
            : ""

    // Get user ID for Langfuse tracking and quota
    const userId = getUserIdFromRequest(req)

    // Validate sessionId for Langfuse (must be string, max 200 chars)
    const validSessionId =
        sessionId && typeof sessionId === "string" && sessionId.length <= 200
            ? sessionId
            : undefined

    // Extract user input text for Langfuse trace
    // Find the last USER message, not just the last message (which could be assistant in multi-step tool flows)
    const lastUserMessage = [...messages]
        .reverse()
        .find((m: any) => m.role === "user")
    const userInputText =
        lastUserMessage?.parts?.find((p: any) => p.type === "text")?.text || ""

    // Update Langfuse trace with input, session, and user
    setTraceInput({
        input: userInputText,
        sessionId: validSessionId,
        userId: userId,
    })

    // === SERVER-SIDE QUOTA CHECK START ===
    // Quota is opt-in: only enabled when DYNAMODB_QUOTA_TABLE env var is set
    const hasOwnApiKey = !!(
        req.headers.get("x-ai-provider") &&
        (req.headers.get("x-ai-api-key") ||
            req.headers.get("x-aws-access-key-id") ||
            req.headers.get("x-vertex-api-key"))
    )

    // Skip quota check if: quota disabled, user has own API key, or is anonymous
    if (isQuotaEnabled() && !hasOwnApiKey && userId !== "anonymous") {
        const quotaCheck = await checkAndIncrementRequest(userId, {
            requests: Number(process.env.DAILY_REQUEST_LIMIT) || 10,
            tokens: Number(process.env.DAILY_TOKEN_LIMIT) || 200000,
            tpm: Number(process.env.TPM_LIMIT) || 20000,
        })
        if (!quotaCheck.allowed) {
            return Response.json(
                {
                    error: quotaCheck.error,
                    type: quotaCheck.type,
                    used: quotaCheck.used,
                    limit: quotaCheck.limit,
                },
                { status: 429 },
            )
        }
    }
    // === SERVER-SIDE QUOTA CHECK END ===

    // === FILE VALIDATION START ===
    const fileValidation = validateFileParts(messages)
    if (!fileValidation.valid) {
        return Response.json({ error: fileValidation.error }, { status: 400 })
    }
    // === FILE VALIDATION END ===

    // === CACHE CHECK START ===
    const isFirstMessage = messages.length === 1
    const isEmptyDiagram = !xml || xml.trim() === "" || isMinimalDiagram(xml)

    if (isFirstMessage && isEmptyDiagram) {
        const lastMessage = messages[0]
        const textPart = lastMessage.parts?.find((p: any) => p.type === "text")
        const filePart = lastMessage.parts?.find((p: any) => p.type === "file")

        const cached = findCachedResponse(textPart?.text || "", !!filePart)

        if (cached) {
            return createCachedStreamResponse(cached.xml)
        }
    }
    // === CACHE CHECK END ===

    // Read client AI provider overrides from headers
    const provider = req.headers.get("x-ai-provider")
    let baseUrl = req.headers.get("x-ai-base-url")
    const selectedModelId = req.headers.get("x-selected-model-id")

    // For EdgeOne provider, construct full URL from request origin
    // because createOpenAI needs absolute URL, not relative path
    if (provider === "edgeone" && !baseUrl) {
        const origin = req.headers.get("origin") || new URL(req.url).origin
        baseUrl = `${origin}/api/edgeai`
    }

    // Get cookie header for EdgeOne authentication (eo_token, eo_time)
    const cookieHeader = req.headers.get("cookie")

    // Check if this is a server model with custom env var names
    let serverModelConfig: {
        apiKeyEnv?: string | string[]
        baseUrlEnv?: string
        provider?: string
    } = {}
    if (selectedModelId?.startsWith("server:")) {
        const serverModel = await findServerModelById(selectedModelId)
        console.log(
            `[Server Model Lookup] ID: ${selectedModelId}, Found: ${!!serverModel}, Provider: ${serverModel?.provider}`,
        )
        if (serverModel) {
            serverModelConfig = {
                apiKeyEnv: serverModel.apiKeyEnv,
                baseUrlEnv: serverModel.baseUrlEnv,
                // Use actual provider from config (client header may have incorrect value due to ID format change)
                provider: serverModel.provider,
            }
        }
    }

    const clientOverrides = {
        // Server model provider takes precedence over client header
        provider: serverModelConfig.provider || provider,
        baseUrl,
        apiKey: req.headers.get("x-ai-api-key"),
        modelId: req.headers.get("x-ai-model"),
        // AWS Bedrock credentials
        awsAccessKeyId: req.headers.get("x-aws-access-key-id"),
        awsSecretAccessKey: req.headers.get("x-aws-secret-access-key"),
        awsRegion: req.headers.get("x-aws-region"),
        awsSessionToken: req.headers.get("x-aws-session-token"),
        // Server model custom env var names
        ...serverModelConfig,
        // Vertex AI credentials (Express Mode)
        vertexApiKey: req.headers.get("x-vertex-api-key"),
        // Pass cookies for EdgeOne Pages authentication
        ...(provider === "edgeone" &&
            cookieHeader && {
                headers: { cookie: cookieHeader },
            }),
    }

    // Read minimal style preference from header
    const minimalStyle = req.headers.get("x-minimal-style") === "true"
    // Sketch UI mode (draw.io theme toggle) also switches generated XML to hand-drawn style
    const sketchStyle = req.headers.get("x-sketch-style") === "true"
    // Dark UI mode switches generated diagrams to the dark palette
    const darkMode = req.headers.get("x-dark-mode") === "true"
    // Canvas mode selects the diagram tool contract (draw.io XML vs Excalidraw elements)
    const canvasMode =
        req.headers.get("x-canvas-mode") === "excalidraw"
            ? "excalidraw"
            : "drawio"

    console.log(
        `[Client Overrides] provider: ${clientOverrides.provider}, modelId: ${clientOverrides.modelId}`,
    )

    // Get AI model with optional client overrides (primary candidate; only
    // modelId is needed here for the early vision check below — buildAttempt
    // re-resolves the full model per candidate)
    const { modelId } = getAIModel(clientOverrides)

    // Check if model supports prompt caching (primary candidate; used for the
    // history cache point below — buildAttempt recomputes per candidate)
    const shouldCache = supportsPromptCaching(modelId)
    console.log(
        `[Prompt Caching] ${shouldCache ? "ENABLED" : "DISABLED"} for model: ${modelId}`,
    )

    // Extract file parts (images) from the last user message
    const fileParts =
        lastUserMessage?.parts?.filter((part: any) => part.type === "file") ||
        []

    // Check if user is sending images to a model that doesn't support them
    // AI SDK silently drops unsupported parts, so we need to catch this early
    if (fileParts.length > 0 && !supportsImageInput(modelId)) {
        return Response.json(
            {
                error: `The model "${modelId}" does not support image input. Please use a vision-capable model (e.g., GPT-4o, Claude, Gemini) or remove the image.`,
            },
            { status: 400 },
        )
    }

    // User input only - XML is now in a separate cached system message
    const formattedUserInput = `User input:
"""md
${userInputText}
"""`

    // Convert UIMessages to ModelMessages and add system message
    const modelMessages = await convertToModelMessages(messages)

    // DEBUG: Log incoming messages structure
    console.log("[route.ts] Incoming messages count:", messages.length)
    messages.forEach((msg: any, idx: number) => {
        console.log(
            `[route.ts] Message ${idx} role:`,
            msg.role,
            "parts count:",
            msg.parts?.length,
        )
        if (msg.parts) {
            msg.parts.forEach((part: any, partIdx: number) => {
                if (
                    part.type === "tool-invocation" ||
                    part.type === "tool-result"
                ) {
                    console.log(`[route.ts]   Part ${partIdx}:`, {
                        type: part.type,
                        toolName: part.toolName,
                        hasInput: !!part.input,
                        inputType: typeof part.input,
                        inputKeys:
                            part.input && typeof part.input === "object"
                                ? Object.keys(part.input)
                                : null,
                    })
                }
            })
        }
    })

    // Replace historical tool call XML with placeholders to reduce tokens
    // Disabled by default - some models (e.g. minimax) copy placeholders instead of generating XML
    const enableHistoryReplace =
        process.env.ENABLE_HISTORY_XML_REPLACE === "true"
    const placeholderMessages = enableHistoryReplace
        ? replaceHistoricalToolInputs(modelMessages)
        : modelMessages

    // Filter out messages with empty content arrays (Bedrock API rejects these)
    // This is a safety measure - ideally convertToModelMessages should handle all cases
    let enhancedMessages = placeholderMessages.filter(
        (msg: any) =>
            msg.content && Array.isArray(msg.content) && msg.content.length > 0,
    )

    // Filter out tool-calls with invalid inputs (from failed repair or interrupted streaming)
    // Bedrock API rejects messages where toolUse.input is not a valid JSON object
    enhancedMessages = enhancedMessages
        .map((msg: any) => {
            if (msg.role !== "assistant" || !Array.isArray(msg.content)) {
                return msg
            }
            const filteredContent = msg.content.filter((part: any) => {
                if (part.type === "tool-call") {
                    // Check if input is a valid object (not null, undefined, or empty)
                    if (
                        !part.input ||
                        typeof part.input !== "object" ||
                        Object.keys(part.input).length === 0
                    ) {
                        console.warn(
                            `[route.ts] Filtering out tool-call with invalid input:`,
                            { toolName: part.toolName, input: part.input },
                        )
                        return false
                    }
                }
                return true
            })
            return { ...msg, content: filteredContent }
        })
        .filter((msg: any) => msg.content && msg.content.length > 0)

    // DEBUG: Log modelMessages structure (what's being sent to AI)
    console.log("[route.ts] Model messages count:", enhancedMessages.length)
    enhancedMessages.forEach((msg: any, idx: number) => {
        console.log(
            `[route.ts] ModelMsg ${idx} role:`,
            msg.role,
            "content count:",
            msg.content?.length,
        )
        if (msg.content) {
            msg.content.forEach((part: any, partIdx: number) => {
                if (part.type === "tool-call" || part.type === "tool-result") {
                    console.log(`[route.ts]   Content ${partIdx}:`, {
                        type: part.type,
                        toolName: part.toolName,
                        hasInput: !!part.input,
                        inputType: typeof part.input,
                        inputValue:
                            part.input === undefined
                                ? "undefined"
                                : part.input === null
                                  ? "null"
                                  : "object",
                    })
                }
            })
        }
    })

    // Update the last message with user input only (XML moved to separate cached system message)
    if (enhancedMessages.length >= 1) {
        const lastModelMessage = enhancedMessages[enhancedMessages.length - 1]
        if (lastModelMessage.role === "user") {
            // Build content array with user input text and file parts
            const contentParts: any[] = [
                { type: "text", text: formattedUserInput },
            ]

            // Add image parts back
            for (const filePart of fileParts) {
                contentParts.push({
                    type: "image",
                    image: filePart.url,
                    mimeType: filePart.mediaType,
                })
            }

            enhancedMessages = [
                ...enhancedMessages.slice(0, -1),
                { ...lastModelMessage, content: contentParts },
            ]
        }
    }

    // Add cache point to the last assistant message in conversation history
    // This caches the entire conversation prefix for subsequent requests
    // Strategy: system (cached) + history with last assistant (cached) + new user message
    if (shouldCache && enhancedMessages.length >= 2) {
        // Find the last assistant message (should be second-to-last, before current user message)
        for (let i = enhancedMessages.length - 2; i >= 0; i--) {
            if (enhancedMessages[i].role === "assistant") {
                enhancedMessages[i] = {
                    ...enhancedMessages[i],
                    providerOptions: {
                        bedrock: { cachePoint: { type: "default" } },
                    },
                }
                break // Only cache the last assistant message
            }
        }
    }

    // === Per-candidate attempt builder ===
    // Each fallback candidate re-resolves the model, system prompt, and cache
    // headers. Returns null when the candidate cannot serve this request.
    const buildAttempt = async (
        candidateOverrides: Record<string, unknown>,
    ): Promise<{
        result: ReturnType<typeof streamText>
        modelId: string
    } | null> => {
        let overrides: Record<string, unknown> = candidateOverrides
        if (
            typeof candidateOverrides.selectedModelId === "string" &&
            candidateOverrides.selectedModelId.startsWith("server:")
        ) {
            const serverModel = await findServerModelById(
                candidateOverrides.selectedModelId,
            )
            if (serverModel) {
                overrides = {
                    ...candidateOverrides,
                    apiKeyEnv: serverModel.apiKeyEnv,
                    baseUrlEnv: serverModel.baseUrlEnv,
                    provider:
                        serverModel.provider || candidateOverrides.provider,
                }
            }
        }

        const {
            model,
            providerOptions,
            headers,
            modelId,
            provider: resolvedProvider,
        } = getAIModel(overrides)

        // Skip candidates without vision support so the chain moves on
        if (fileParts.length > 0 && !supportsImageInput(modelId)) return null

        const shouldCache = supportsPromptCaching(modelId)
        console.log(
            `[Prompt Caching] ${shouldCache ? "ENABLED" : "DISABLED"} for model: ${modelId}`,
        )

        // Get the appropriate system prompt based on model (extended for Opus/Haiku 4.5)
        const systemMessage = getSystemPrompt(
            modelId,
            minimalStyle,
            sketchStyle,
            canvasMode,
            darkMode,
        )
        const finalSystemMessage = customSystemMessage
            ? `${systemMessage}\n\n## Custom Instructions\n${customSystemMessage}`
            : systemMessage

        // System messages with multiple cache breakpoints for optimal caching:
        // - Breakpoint 1: System instructions + custom instructions - changes when user updates custom system message
        // - Breakpoint 2: Current XML context - changes per diagram, but constant within a conversation turn
        // Some providers (e.g. MiniMax) don't support multiple system messages
        // Merge them into a single system message for compatibility
        const isSingleSystemProvider =
            SINGLE_SYSTEM_PROVIDERS.has(resolvedProvider)

        const xmlContext = `${
            previousXml
                ? `Previous diagram XML (before user's last message):
"""xml
${previousXml}
"""

`
                : ""
        }Current diagram XML (AUTHORITATIVE - the source of truth):
"""xml
${xml || ""}
"""

IMPORTANT: The "Current diagram XML" is the SINGLE SOURCE OF TRUTH for what's on the canvas right now. The user can manually add, delete, or modify shapes directly in draw.io. Always count and describe elements based on the CURRENT XML, not on what you previously generated. If both previous and current XML are shown, compare them to understand what the user changed. When using edit_diagram, COPY search patterns exactly from the CURRENT XML - attribute order matters!`

        const systemMessages = isSingleSystemProvider
            ? [
                  {
                      role: "system" as const,
                      content: `${finalSystemMessage}\n\n${xmlContext}`,
                  },
              ]
            : [
                  // Cache breakpoint 1: Instructions (+ optional custom instructions)
                  {
                      role: "system" as const,
                      content: finalSystemMessage,
                      ...(shouldCache && {
                          providerOptions: {
                              bedrock: { cachePoint: { type: "default" } },
                          },
                      }),
                  },
                  // Cache breakpoint 2: Previous and Current diagram XML context
                  {
                      role: "system" as const,
                      content: xmlContext,
                      ...(shouldCache && {
                          providerOptions: {
                              bedrock: { cachePoint: { type: "default" } },
                          },
                      }),
                  },
              ]

        const allMessages = [...systemMessages, ...enhancedMessages]

        const result = streamText({
            model,
            abortSignal: req.signal,
            ...(process.env.MAX_OUTPUT_TOKENS && {
                maxOutputTokens: parseInt(process.env.MAX_OUTPUT_TOKENS, 10),
            }),
            stopWhen: stepCountIs(5),
            // Repair truncated tool calls when maxOutputTokens is reached mid-JSON
            experimental_repairToolCall: async ({ toolCall, error }) => {
                // DEBUG: Log what we're trying to repair
                console.log(`[repairToolCall] Tool: ${toolCall.toolName}`)
                console.log(
                    `[repairToolCall] Error: ${error.name} - ${error.message}`,
                )
                console.log(
                    `[repairToolCall] Input type: ${typeof toolCall.input}`,
                )
                console.log(`[repairToolCall] Input value:`, toolCall.input)

                // Only attempt repair for invalid tool input (broken JSON from truncation)
                if (
                    error instanceof InvalidToolInputError ||
                    error.name === "AI_InvalidToolInputError"
                ) {
                    try {
                        // Pre-process to fix common LLM JSON errors that jsonrepair can't handle
                        let inputToRepair = toolCall.input
                        if (typeof inputToRepair === "string") {
                            // Fix `:=` instead of `: ` (LLM sometimes generates this)
                            inputToRepair = inputToRepair.replace(/:=/g, ": ")
                            // Fix `= "` instead of `: "`
                            inputToRepair = inputToRepair.replace(
                                /=\s*"/g,
                                ': "',
                            )
                            // Fix inconsistent quote escaping in XML attributes within JSON strings
                            // Pattern: attribute="value\" where opening quote is unescaped but closing is escaped
                            // Example: y="-20\" should be y=\"-20\"
                            inputToRepair = inputToRepair.replace(
                                /(\w+)="([^"]*?)\\"/g,
                                '$1=\\"$2\\"',
                            )
                        }
                        // Use jsonrepair to fix truncated JSON
                        const repairedInput = jsonrepair(inputToRepair)
                        console.log(
                            `[repairToolCall] Repaired truncated JSON for tool: ${toolCall.toolName}`,
                        )
                        return { ...toolCall, input: repairedInput }
                    } catch (repairError) {
                        console.warn(
                            `[repairToolCall] Failed to repair JSON for tool: ${toolCall.toolName}`,
                            repairError,
                        )
                        // Return a placeholder input to avoid API errors in multi-step
                        // The tool will fail gracefully on client side
                        if (toolCall.toolName === "edit_diagram") {
                            return {
                                ...toolCall,
                                input: {
                                    operations: [],
                                    _error: "JSON repair failed - no operations to apply",
                                },
                            }
                        }
                        if (toolCall.toolName === "display_diagram") {
                            return {
                                ...toolCall,
                                input: {
                                    xml: "",
                                    _error: "JSON repair failed - empty diagram",
                                },
                            }
                        }
                        return null
                    }
                }
                // Don't attempt to repair other errors (like NoSuchToolError)
                return null
            },
            messages: allMessages,
            ...(providerOptions && { providerOptions }), // This now includes all reasoning configs
            ...(headers && { headers }),
            // Langfuse telemetry config (returns undefined if not configured)
            ...(getTelemetryConfig({ sessionId: validSessionId, userId }) && {
                experimental_telemetry: getTelemetryConfig({
                    sessionId: validSessionId,
                    userId,
                }),
            }),
            onFinish: ({ text, totalUsage }) => {
                // AI SDK 6 telemetry auto-reports token usage on its spans
                setTraceOutput(text)

                // Record token usage for server-side quota tracking (if enabled)
                // Use totalUsage (cumulative across all steps) instead of usage (final step only)
                // Include all 4 token types: input, output, cache read, cache write
                if (
                    isQuotaEnabled() &&
                    !hasOwnApiKey &&
                    userId !== "anonymous" &&
                    totalUsage
                ) {
                    const totalTokens =
                        (totalUsage.inputTokens || 0) +
                        (totalUsage.outputTokens || 0) +
                        (totalUsage.cachedInputTokens || 0) +
                        (totalUsage.inputTokenDetails?.cacheWriteTokens || 0)
                    recordTokenUsage(userId, totalTokens)
                }
            },
            tools: {
                // Draw.io-only tools are declared ONLY in drawio mode. The
                // one-sided conditional on display_excalidraw below was not
                // enough: in Excalidraw mode the model still saw every
                // display_diagram-style tool and kept picking it (5×
                // output-error in a row) despite explicit error feedback
                // telling it to use display_excalidraw. Not offering the
                // wrong tools at all removes the wrong choice entirely.
                ...(canvasMode === "drawio" && {
                    // Client-side tool that will be executed on the client
                    display_diagram: {
                        description: `Display a diagram on draw.io. Pass ONLY the mxCell elements - wrapper tags and root cells are added automatically.

VALIDATION RULES (XML will be rejected if violated):
1. Generate ONLY mxCell elements - NO wrapper tags (<mxfile>, <mxGraphModel>, <root>)
2. Do NOT include root cells (id="0" or id="1") - they are added automatically
3. All mxCell elements must be siblings - never nested
4. Every mxCell needs a unique id (start from "2")
5. Every mxCell needs a valid parent attribute (use "1" for top-level)
6. Escape special chars in values: &lt; &gt; &amp; &quot;

Example (generate ONLY this - no wrapper tags):
<mxCell id="lane1" value="Frontend" style="swimlane;" vertex="1" parent="1">
  <mxGeometry x="40" y="40" width="200" height="200" as="geometry"/>
</mxCell>
<mxCell id="step1" value="Step 1" style="rounded=1;" vertex="1" parent="lane1">
  <mxGeometry x="20" y="60" width="160" height="40" as="geometry"/>
</mxCell>
<mxCell id="lane2" value="Backend" style="swimlane;" vertex="1" parent="1">
  <mxGeometry x="280" y="40" width="200" height="200" as="geometry"/>
</mxCell>
<mxCell id="step2" value="Step 2" style="rounded=1;" vertex="1" parent="lane2">
  <mxGeometry x="20" y="60" width="160" height="40" as="geometry"/>
</mxCell>
<mxCell id="edge1" style="edgeStyle=orthogonalEdgeStyle;endArrow=classic;" edge="1" parent="1" source="step1" target="step2">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>

Notes:
- For AWS diagrams, use **AWS 2025 icons**.
- For animated connectors, add "flowAnimation=1" to edge style.
`,
                        inputSchema: z.object({
                            xml: z
                                .string()
                                .describe(
                                    "XML string to be displayed on draw.io",
                                ),
                        }),
                    },
                    edit_diagram: {
                        description: `Edit the current diagram by ID-based operations (update/add/delete cells).

Operations:
- update: Replace an existing cell by its id. Provide cell_id and complete new_xml.
- add: Add a new cell. Provide cell_id (new unique id) and new_xml.
- delete: Remove a cell. Cascade is automatic: children AND edges (source/target) are auto-deleted. Only specify ONE cell_id.

For update/add, new_xml must be a complete mxCell element including mxGeometry.

⚠️ JSON ESCAPING: Every " inside new_xml MUST be escaped as \\". Example: id=\\"5\\" value=\\"Label\\"

Example - Add a rectangle:
{"operations": [{"operation": "add", "cell_id": "rect-1", "new_xml": "<mxCell id=\\"rect-1\\" value=\\"Hello\\" style=\\"rounded=0;\\" vertex=\\"1\\" parent=\\"1\\"><mxGeometry x=\\"100\\" y=\\"100\\" width=\\"120\\" height=\\"60\\" as=\\"geometry\\"/></mxCell>"}]}

Example - Delete container (children & edges auto-deleted):
{"operations": [{"operation": "delete", "cell_id": "2"}]}`,
                        inputSchema: z.object({
                            operations: z
                                .array(
                                    z.object({
                                        operation: z
                                            .enum(["update", "add", "delete"])
                                            .describe(
                                                "Operation to perform: add, update, or delete",
                                            ),
                                        cell_id: z
                                            .string()
                                            .describe(
                                                "The id of the mxCell. Must match the id attribute in new_xml.",
                                            ),
                                        new_xml: z
                                            .string()
                                            .optional()
                                            .describe(
                                                "Complete mxCell XML element (required for update/add)",
                                            ),
                                    }),
                                )
                                .describe("Array of operations to apply"),
                        }),
                    },
                    append_diagram: {
                        description: `Continue generating diagram XML when previous display_diagram output was truncated due to length limits.

WHEN TO USE: Only call this tool after display_diagram was truncated (you'll see an error message about truncation).

CRITICAL INSTRUCTIONS:
1. Do NOT include any wrapper tags - just continue the mxCell elements
2. Continue from EXACTLY where your previous output stopped
3. Complete the remaining mxCell elements
4. If still truncated, call append_diagram again with the next fragment

Example: If previous output ended with '<mxCell id="x" style="rounded=1', continue with ';" vertex="1">...' and complete the remaining elements.`,
                        inputSchema: z.object({
                            xml: z
                                .string()
                                .describe(
                                    "Continuation XML fragment to append (NO wrapper tags)",
                                ),
                        }),
                    },
                    add_diagram_page: {
                        description: `Add a NEW PAGE to the draw.io canvas (multi-diagram support).

WHEN TO USE: The user explicitly wants a new page/sheet for a separate diagram (e.g. "draw a new page", "put this on page 2", "open a new sheet"). For adding shapes to the CURRENT page use display_diagram or edit_diagram instead.

RULES:
1. xml must be bare mxCell elements in the SAME format as display_diagram (no <mxfile>/<mxGraphModel>/<root> wrappers)
2. Start coordinates from (40, 40) on the new page — each page is independent
3. A descriptive page_name is recommended (e.g. "System Architecture"); duplicates are auto-renamed
4. Each page must be a complete standalone diagram (include labels and connectors)`,
                        inputSchema: z.object({
                            page_name: z
                                .string()
                                .describe(
                                    'Name for the new page, e.g. "System Architecture"',
                                ),
                            xml: z
                                .string()
                                .describe(
                                    "Bare mxCell elements for the new page (same format as display_diagram, NO wrapper tags)",
                                ),
                        }),
                    },
                    get_shape_library: {
                        description: `Get draw.io shape/icon library documentation with style syntax and shape names.

Available libraries:
- Cloud: aws4, azure2, gcp2, alibaba_cloud, openstack, salesforce
- Networking: cisco19, network, kubernetes, vvd, rack
- Business: bpmn, lean_mapping
- General: flowchart, basic, arrows2, infographic, sitemap
- UI/Mockups: android, material_design
- Enterprise: citrix, sap, mscae, atlassian
- Engineering: fluidpower, electrical, pid, cabinets, floorplan
- Icons: webicons

Call this tool to get shape names and usage syntax for a specific library.`,
                        inputSchema: z.object({
                            library: z
                                .string()
                                .describe(
                                    "Library name (e.g., 'aws4', 'kubernetes', 'flowchart')",
                                ),
                        }),
                        execute: async ({ library }) => {
                            // Sanitize input - prevent path traversal attacks
                            const sanitizedLibrary = library
                                .toLowerCase()
                                .replace(/[^a-z0-9_-]/g, "")

                            if (sanitizedLibrary !== library.toLowerCase()) {
                                return `Invalid library name "${library}". Use only letters, numbers, underscores, and hyphens.`
                            }

                            try {
                                const res = await fetch(
                                    `${docsBaseUrl}/shape-libraries/${sanitizedLibrary}.md`,
                                )
                                if (!res.ok) {
                                    return `Library "${library}" not found. Available: aws4, azure2, gcp2, alibaba_cloud, cisco19, kubernetes, network, bpmn, flowchart, basic, arrows2, vvd, salesforce, citrix, sap, mscae, atlassian, fluidpower, electrical, pid, cabinets, floorplan, webicons, infographic, sitemap, android, material_design, lean_mapping, openstack, rack`
                                }
                                return await res.text()
                            } catch (error) {
                                console.error(
                                    `[get_shape_library] Error loading "${library}":`,
                                    error,
                                )
                                return `Error loading library "${library}". Please try again.`
                            }
                        },
                    },
                }),
                get_diagram_type_guide: {
                    description: `Get a detailed layout recipe for a specific diagram type from the Diagram Design System (52 types).

Call this BEFORE creating a diagram when the request matches a supported type. Each guide contains: best-for, concrete layout rules, draw.io style recipes with the design-system palette, a minimal XML skeleton, and common pitfalls.

Available types:
- Systems & data: architecture, architecture-delta, it-state, high-level, deployment, layers, medallion, data-flow, dp-integration, dp-security-matrix, dependency, db-schema, er, uml-class, event-modeling, requirement-traceability, sbgn
- Processes & flows: flowchart, sequence, state, swimlane, process, steps, timeline, gantt, schedule-network, kanban, journey, service-blueprint, story-map, loop, fishbone, sankey, git-graph
- Hierarchy & relationships: nested, tree, org-chart, pyramid, venn
- Analysis & comparison: quadrant, radar, polar, bar, line, scatter, heatmap, treemap, waterfall, wardley, unit-grid
- Spatial: exploded, axonometric-plan

Use "style-guide" for the universal design-system rules (colors, node treatments, edge rules).`,
                    inputSchema: z.object({
                        type: z
                            .string()
                            .describe(
                                "Diagram type id (e.g. 'sequence', 'architecture', 'wardley', 'heatmap') or 'style-guide'",
                            ),
                    }),
                    execute: async ({ type }) => {
                        // Sanitize input - prevent path traversal attacks
                        const sanitizedType = type
                            .toLowerCase()
                            .replace(/[^a-z0-9_-]/g, "")

                        if (sanitizedType !== type.toLowerCase()) {
                            return `Invalid type name "${type}". Use only letters, numbers, underscores, and hyphens.`
                        }

                        const relativePath =
                            sanitizedType === "style-guide"
                                ? "diagram-design/style-guide.md"
                                : `diagram-design/types/${sanitizedType}.md`

                        try {
                            const res = await fetch(
                                `${docsBaseUrl}/${relativePath}`,
                            )
                            if (!res.ok) {
                                return `Type "${type}" not found. Available: architecture, architecture-delta, it-state, high-level, deployment, layers, medallion, data-flow, dp-integration, dp-security-matrix, dependency, db-schema, er, uml-class, event-modeling, requirement-traceability, sbgn, flowchart, sequence, state, swimlane, process, steps, timeline, gantt, schedule-network, kanban, journey, service-blueprint, story-map, loop, fishbone, sankey, git-graph, nested, tree, org-chart, pyramid, venn, quadrant, radar, polar, bar, line, scatter, heatmap, treemap, waterfall, wardley, unit-grid, exploded, axonometric-plan, style-guide`
                            }
                            return await res.text()
                        } catch (error) {
                            console.error(
                                `[get_diagram_type_guide] Error loading "${type}":`,
                                error,
                            )
                            return `Error loading type guide "${type}". Please try again.`
                        }
                    },
                },
                // Client-side tool for the Excalidraw canvas mode (executed on the
                // client). Only declared in excalidraw mode — exposing both canvas
                // tools at once lets the model pick the wrong canvas, whose tool
                // then "succeeds" into an unmounted context (invisible output).
                ...(canvasMode === "excalidraw" && {
                    display_excalidraw: {
                        description: `Display a diagram on the Excalidraw canvas as a compact element spec. Excalidraw renders everything with a native hand-drawn (sketch) look.

WHEN TO USE: Whenever the canvas is in Excalidraw mode (the system prompt will tell you).

ELEMENT TYPES: rectangle, ellipse, diamond, text, arrow, line

RULES:
1. Every element needs x, y. Shapes should also have width/height (defaults: 160x60).
2. Put the label text in the shape's "text" field - it is rendered inside the shape. Standalone labels use type "text".
3. Arrows/lines use "points" - relative offsets from x, y (first point is always [0,0]). Draw arrows between shape edges; do not overlap shapes.
4. Optional per-element colors: strokeColor, backgroundColor ("transparent" for no fill), textColor, fontSize.
5. Use the Diagram Design System palette: ink strokes "#2d3142", edges "#4f5d75", ONE accent "#bf4520" on at most 1-2 focal elements (fill "#F2E7E4"), other fills "#ffffff" or "#ececec" for containers, textColor "#2d3142", sublabel text "#5a6580". Never rainbow palettes.
6. Keep layouts tidy: align shapes, consistent spacing (40-80px gaps).
7. Excalidraw has no page concept. When the user asks for a new page/sheet or a separate diagram, set placement to "append" — the new content is placed to the right of the existing content.

Example:
{"elements":[
  {"type":"rectangle","x":40,"y":40,"width":180,"height":60,"text":"Start","backgroundColor":"#ffffff","strokeColor":"#2d3142","textColor":"#2d3142"},
  {"type":"rectangle","x":40,"y":180,"width":180,"height":60,"text":"Deploy","backgroundColor":"#F2E7E4","strokeColor":"#bf4520","textColor":"#2d3142"},
  {"type":"arrow","x":130,"y":100,"points":[[0,0],[0,80]],"strokeColor":"#4f5d75"},
  {"type":"text","x":40,"y":300,"text":"Note: flow is top-down","textColor":"#5a6580"}
]}`,
                        inputSchema: z.object({
                            elements: z
                                .array(
                                    z.object({
                                        type: z.enum([
                                            "rectangle",
                                            "ellipse",
                                            "diamond",
                                            "text",
                                            "arrow",
                                            "line",
                                        ]),
                                        x: z.number().describe("X position"),
                                        y: z.number().describe("Y position"),
                                        width: z
                                            .number()
                                            .optional()
                                            .describe("Width (shapes)"),
                                        height: z
                                            .number()
                                            .optional()
                                            .describe("Height (shapes)"),
                                        text: z
                                            .string()
                                            .optional()
                                            .describe(
                                                "Label text (shape label or standalone text)",
                                            ),
                                        points: z
                                            .array(z.array(z.number()))
                                            .optional()
                                            .describe(
                                                "Relative point offsets for arrow/line, first is [0,0]",
                                            ),
                                        backgroundColor: z
                                            .string()
                                            .optional()
                                            .describe("Fill color"),
                                        strokeColor: z
                                            .string()
                                            .optional()
                                            .describe("Stroke color"),
                                        textColor: z
                                            .string()
                                            .optional()
                                            .describe("Text color"),
                                        fontSize: z
                                            .number()
                                            .optional()
                                            .describe("Font size (default 16)"),
                                    }),
                                )
                                .describe("Element specs to display"),
                            appState: z
                                .object({
                                    viewBackgroundColor: z.string().optional(),
                                })
                                .optional(),
                            placement: z
                                .enum(["replace", "append"])
                                .optional()
                                .describe(
                                    "replace (default): clear the canvas first. append: place the new diagram to the RIGHT of the existing content (Excalidraw has no pages — use this when the user asks for a new page/sheet or a separate diagram)",
                                ),
                        }),
                    },
                }),
            },
            ...(process.env.TEMPERATURE !== undefined && {
                temperature: parseFloat(process.env.TEMPERATURE),
            }),
        })

        return { result, modelId }
    }

    // Ordered candidates: selected model first, then the fallback chain
    const fallbackEntries = parseFallbackChainHeader(
        req.headers.get(FALLBACK_CHAIN_HEADER),
    )
    const candidates: FallbackCandidate[] = [
        {
            modelLabel: `${clientOverrides.provider || "?"}/${clientOverrides.modelId || "?"}`,
            overrides: clientOverrides,
        },
        ...fallbackEntries.map((entry) => {
            const ov = entryToClientOverrides(entry)
            return {
                modelLabel: `${ov.provider || "?"}/${ov.modelId || "?"}`,
                overrides: ov,
            }
        }),
    ]

    const messageMetadata = ({ part }: { part: { type: string } }) => {
        if (part.type === "finish") {
            const usage = (part as any).totalUsage
            // AI SDK 6 provides totalTokens directly
            return {
                totalTokens: usage?.totalTokens ?? 0,
                finishReason: (part as any).finishReason,
            }
        }
        return undefined
    }

    // No fallback chain configured: preserve the original single-model path
    if (candidates.length === 1) {
        const attempt = await buildAttempt(clientOverrides)
        if (!attempt) {
            return Response.json(
                {
                    error: "The selected model does not support image input. Please use a vision-capable model or remove the image.",
                },
                { status: 400 },
            )
        }
        return attempt.result.toUIMessageStreamResponse({
            sendReasoning: true,
            messageMetadata,
        })
    }

    console.log(
        `[Fallback Chain] ${candidates.length} candidates: ${candidates.map((c) => c.modelLabel).join(" -> ")}`,
    )

    const stream = createUIMessageStream({
        execute: async ({ writer }) => {
            const outcome = await runFallbackLoop({
                candidates,
                start: async (candidate) => {
                    const attempt = await buildAttempt(candidate.overrides)
                    if (!attempt) return null
                    return attempt.result.toUIMessageStream({
                        sendReasoning: true,
                        messageMetadata,
                    })
                },
                classify: (chunk: any) =>
                    chunk.type === "start"
                        ? "start"
                        : chunk.type === "error"
                          ? "error"
                          : "content",
                errorTextFromChunk: (chunk: any) =>
                    chunk.errorText || "Model stream error",
                write: (chunk) => writer.write(chunk as any),
                writeError: (text) =>
                    writer.write({ type: "error", errorText: text } as any),
                isAborted: () => req.signal.aborted,
            })
            if (outcome.usedFallback) {
                console.log(
                    "[Fallback Chain] succeeded on a fallback candidate",
                )
            }
        },
        onError: (error) => {
            console.error("Error in chat route:", error)
            return sanitizeFallbackError(
                error instanceof Error
                    ? error.message
                    : "An unexpected error occurred",
            )
        },
    })
    return createUIMessageStreamResponse({ stream })
}

// Helper to categorize errors and return appropriate response
function handleError(error: unknown): Response {
    console.error("Error in chat route:", error)

    const isDev = process.env.NODE_ENV === "development"

    // Check for specific AI SDK error types
    if (APICallError.isInstance(error)) {
        return Response.json(
            {
                error: error.message,
                ...(isDev && {
                    details: error.responseBody,
                    stack: error.stack,
                }),
            },
            { status: error.statusCode || 500 },
        )
    }

    if (LoadAPIKeyError.isInstance(error)) {
        return Response.json(
            {
                error: "Authentication failed. Please check your API key.",
                ...(isDev && {
                    stack: error.stack,
                }),
            },
            { status: 401 },
        )
    }

    // Fallback for other errors with safety filter
    const message =
        error instanceof Error ? error.message : "An unexpected error occurred"
    const status = (error as any)?.statusCode || (error as any)?.status || 500

    // Prevent leaking API keys, tokens, or other sensitive data
    const lowerMessage = message.toLowerCase()
    const safeMessage =
        lowerMessage.includes("key") ||
        lowerMessage.includes("token") ||
        lowerMessage.includes("sig") ||
        lowerMessage.includes("signature") ||
        lowerMessage.includes("secret") ||
        lowerMessage.includes("password") ||
        lowerMessage.includes("credential")
            ? "Authentication failed. Please check your credentials."
            : message

    return Response.json(
        {
            error: safeMessage,
            ...(isDev && {
                details: message,
                stack: error instanceof Error ? error.stack : undefined,
            }),
        },
        { status },
    )
}

// Wrap handler with error handling
async function safeHandler(req: Request): Promise<Response> {
    try {
        return await handleChatRequest(req)
    } catch (error) {
        return handleError(error)
    }
}

// Wrap with Langfuse observe (if configured)
const observedHandler = wrapWithObserve(safeHandler)

export async function POST(req: Request) {
    return observedHandler(req)
}
