import type { MutableRefObject } from "react"
import { useRef } from "react"
import type { DiagramOperation } from "@/components/chat/types"
import type { ValidationState } from "@/components/chat/ValidationCard"
import { drawioXmlToSpec } from "@/lib/drawio-to-excalidraw"
import {
    type AddToolOutputFn,
    runPostDisplayValidation,
    type ValidateDiagramFn,
} from "@/lib/run-post-display-validation"
import {
    appendDiagramPage,
    isMxCellXmlComplete,
    wrapWithMxFile,
} from "@/lib/utils"

const DEBUG = process.env.NODE_ENV === "development"

interface ToolCall {
    toolCallId: string
    toolName: string
    input: unknown
}

interface UseDiagramToolHandlersParams {
    partialXmlRef: MutableRefObject<string>
    editDiagramOriginalXmlRef: MutableRefObject<Map<string, string>>
    chartXMLRef: MutableRefObject<string>
    onDisplayChart: (xml: string, skipValidation?: boolean) => string | null
    onFetchChart: (saveToHistory?: boolean) => Promise<string>
    onExport: () => void
    /** Excalidraw canvas mode: load a scene spec, returns error or null */
    onDisplayExcalidraw?: (
        sceneJson: string,
        placement?: "replace" | "append",
    ) => string | null | Promise<string | null>
    /** Active canvas mode - guards draw.io tools from firing on Excalidraw */
    canvasMode?: "drawio" | "excalidraw"
    captureValidationPng?: () => Promise<string | null>
    validateDiagram?: ValidateDiagramFn
    enableVlmValidation?: boolean
    sessionId?: string
    onValidationStateChange?: (
        toolCallId: string,
        state: ValidationState,
    ) => void
}

/**
 * Hook that creates the onToolCall handler for diagram-related tools.
 * Handles display_diagram, edit_diagram, and append_diagram tools.
 *
 * Note: addToolOutput is passed at call time (not hook init) because
 * it comes from useChat which creates a circular dependency.
 */
export function useDiagramToolHandlers({
    partialXmlRef,
    editDiagramOriginalXmlRef,
    chartXMLRef,
    onDisplayChart,
    onFetchChart,
    onExport,
    onDisplayExcalidraw,
    canvasMode = "drawio",
    captureValidationPng,
    validateDiagram,
    enableVlmValidation = true,
    sessionId,
    onValidationStateChange,
}: UseDiagramToolHandlersParams) {
    // Track validation retry count per tool call
    const validationRetryCountRef = useRef<Map<string, number>>(new Map())

    /**
     * Self-heal path for mode confusion: the model called a draw.io tool
     * (display_diagram / add_diagram_page) while the canvas shows the
     * Excalidraw scene. Converts the mxCell XML into an Excalidraw spec and
     * renders it through the existing display_excalidraw pipeline — success
     * is reported on the original tool call so its card turns Complete.
     * Returns false when conversion is not possible (caller keeps the
     * guidance error so the model can regenerate as an elements spec).
     */
    const renderDrawioXmlOnExcalidraw = async (
        toolCall: ToolCall,
        addToolOutput: AddToolOutputFn,
        placement: "replace" | "append",
    ): Promise<boolean> => {
        if (!onDisplayExcalidraw) return false
        const { xml } = (toolCall.input ?? {}) as { xml?: string }
        if (!xml || !isMxCellXmlComplete(xml)) return false
        const spec = drawioXmlToSpec(xml)
        if (!spec || spec.length === 0) return false

        const error = await onDisplayExcalidraw(
            JSON.stringify({ elements: spec }),
            placement === "append" ? "append" : undefined,
        )
        if (error) {
            addToolOutput({
                tool: toolCall.toolName,
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `The canvas is in Excalidraw mode. The draw.io XML was converted but the canvas rejected it: ${error}`,
            })
            return true
        }
        const shouldEmitSuccess = await runPostDisplayValidation({
            toolName: toolCall.toolName,
            toolCallId: toolCall.toolCallId,
            capture: captureValidationPng,
            validate: validateDiagram,
            enableVlmValidation: !!enableVlmValidation,
            sessionId,
            retryCounts: validationRetryCountRef.current,
            onValidationStateChange,
            addToolOutput,
        })
        if (!shouldEmitSuccess) return true
        addToolOutput({
            tool: toolCall.toolName,
            toolCallId: toolCall.toolCallId,
            output: "Converted the draw.io XML and displayed it on the Excalidraw canvas.",
        })
        return true
    }

    const handleToolCall = async (
        { toolCall }: { toolCall: ToolCall },
        addToolOutput: AddToolOutputFn,
    ) => {
        if (DEBUG) {
            console.log(
                `[onToolCall] Tool: ${toolCall.toolName}, CallId: ${toolCall.toolCallId}`,
            )
        }

        if (toolCall.toolName === "display_diagram") {
            if (canvasMode === "excalidraw") {
                // A model that copies display_diagram from the conversation
                // history cannot be corrected by error text (observed: 5
                // identical wrong calls in a row). Convert its XML and draw
                // on the Excalidraw canvas instead of burning retries.
                if (
                    await renderDrawioXmlOnExcalidraw(
                        toolCall,
                        addToolOutput,
                        "replace",
                    )
                )
                    return
                addToolOutput({
                    tool: "display_diagram",
                    toolCallId: toolCall.toolCallId,
                    state: "output-error",
                    errorText:
                        "The canvas is in Excalidraw mode. Use the display_excalidraw tool with an elements spec instead of display_diagram XML.",
                })
                return
            }
            await handleDisplayDiagram(toolCall, addToolOutput)
        } else if (toolCall.toolName === "edit_diagram") {
            if (canvasMode === "excalidraw") {
                addToolOutput({
                    tool: "edit_diagram",
                    toolCallId: toolCall.toolCallId,
                    state: "output-error",
                    errorText:
                        "The canvas is in Excalidraw mode. Regenerate the scene with display_excalidraw instead of using edit_diagram.",
                })
                return
            }
            await handleEditDiagram(toolCall, addToolOutput)
        } else if (toolCall.toolName === "append_diagram") {
            if (canvasMode === "excalidraw") {
                addToolOutput({
                    tool: "append_diagram",
                    toolCallId: toolCall.toolCallId,
                    state: "output-error",
                    errorText:
                        "The canvas is in Excalidraw mode. Use the display_excalidraw tool with an elements spec instead of continuing draw.io XML.",
                })
                return
            }
            handleAppendDiagram(toolCall, addToolOutput)
        } else if (toolCall.toolName === "add_diagram_page") {
            if (canvasMode === "excalidraw") {
                // Excalidraw has no pages — a "new page" becomes an
                // append-beside diagram when the model insists on draw.io.
                if (
                    await renderDrawioXmlOnExcalidraw(
                        toolCall,
                        addToolOutput,
                        "append",
                    )
                )
                    return
                addToolOutput({
                    tool: "add_diagram_page",
                    toolCallId: toolCall.toolCallId,
                    state: "output-error",
                    errorText:
                        "The canvas is in Excalidraw mode, which has no page concept. Use display_excalidraw with a placement of 'append' to add a separate diagram beside the existing content.",
                })
                return
            }
            handleAddDiagramPage(toolCall, addToolOutput)
        } else if (toolCall.toolName === "display_excalidraw") {
            await handleDisplayExcalidraw(toolCall, addToolOutput)
        } else {
            // Unknown tool: without a response the part stays at
            // "input-available" and its card spins forever.
            addToolOutput({
                tool: toolCall.toolName,
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `Unknown tool "${toolCall.toolName}". Use one of: display_diagram, edit_diagram, append_diagram, add_diagram_page, display_excalidraw.`,
            })
        }
    }

    const handleDisplayExcalidraw = async (
        toolCall: ToolCall,
        addToolOutput: AddToolOutputFn,
    ) => {
        // Reverse guard: the Excalidraw tool must never execute in Draw.io
        // mode — the scene would load into an unmounted canvas and the user
        // would see nothing.
        if (canvasMode !== "excalidraw") {
            addToolOutput({
                tool: "display_excalidraw",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText:
                    "The canvas is in Draw.io mode. Use the display_diagram tool with draw.io XML instead of display_excalidraw.",
            })
            return
        }
        if (!onDisplayExcalidraw) {
            addToolOutput({
                tool: "display_excalidraw",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: "Excalidraw canvas is not available.",
            })
            return
        }
        const { elements, appState, placement } = toolCall.input as {
            elements: unknown[]
            appState?: { viewBackgroundColor?: string }
            placement?: "replace" | "append"
        }
        if (!Array.isArray(elements) || elements.length === 0) {
            addToolOutput({
                tool: "display_excalidraw",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText:
                    "elements must be a non-empty array of element specs ({type: rectangle|ellipse|diamond|text|arrow|line, x, y, ...}).",
            })
            return
        }
        const error = await onDisplayExcalidraw(
            JSON.stringify({ elements, appState }),
            placement === "append" ? "append" : undefined,
        )
        if (error) {
            addToolOutput({
                tool: "display_excalidraw",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `${error}

Please fix the element specs and call display_excalidraw again.`,
            })
        } else {
            // Same VLM validation loop as display_diagram, against the
            // Excalidraw canvas screenshot.
            const shouldEmitSuccess = await runPostDisplayValidation({
                toolName: "display_excalidraw",
                toolCallId: toolCall.toolCallId,
                capture: captureValidationPng,
                validate: validateDiagram,
                enableVlmValidation: !!enableVlmValidation,
                sessionId,
                retryCounts: validationRetryCountRef.current,
                onValidationStateChange,
                addToolOutput,
            })
            if (!shouldEmitSuccess) {
                return
            }
            addToolOutput({
                tool: "display_excalidraw",
                toolCallId: toolCall.toolCallId,
                output: "Excalidraw scene displayed successfully.",
            })
        }
    }

    const handleDisplayDiagram = async (
        toolCall: ToolCall,
        addToolOutput: AddToolOutputFn,
    ) => {
        const { xml } = toolCall.input as { xml: string }

        // DEBUG: Log raw input to diagnose false truncation detection
        if (DEBUG) {
            console.log(
                "[display_diagram] XML ending (last 100 chars):",
                xml.slice(-100),
            )
            console.log("[display_diagram] XML length:", xml.length)
        }

        // Check if XML is truncated (incomplete mxCell indicates truncated output)
        const isTruncated = !isMxCellXmlComplete(xml)
        if (DEBUG) {
            console.log("[display_diagram] isTruncated:", isTruncated)
        }

        if (isTruncated) {
            // Store the partial XML for continuation via append_diagram
            partialXmlRef.current = xml

            // Tell LLM to use append_diagram to continue
            const partialEnding = partialXmlRef.current.slice(-500)
            addToolOutput({
                tool: "display_diagram",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `Output was truncated due to length limits. Use the append_diagram tool to continue.

Your output ended with:
\`\`\`
${partialEnding}
\`\`\`

NEXT STEP: Call append_diagram with the continuation XML.
- Do NOT include wrapper tags or root cells (id="0", id="1")
- Start from EXACTLY where you stopped
- Complete all remaining mxCell elements`,
            })
            return
        }

        // Complete XML received - use it directly
        // (continuation is now handled via append_diagram tool)
        const finalXml = xml
        partialXmlRef.current = "" // Reset any partial from previous truncation

        // Wrap raw XML with full mxfile structure for draw.io
        const fullXml = wrapWithMxFile(finalXml)

        // loadDiagram validates and returns error if invalid
        const validationError = onDisplayChart(fullXml)

        if (validationError) {
            console.warn("[display_diagram] Validation error:", validationError)
            // Return error to model - sendAutomaticallyWhen will trigger retry
            if (DEBUG) {
                console.log(
                    "[display_diagram] Adding tool output with state: output-error",
                )
            }
            addToolOutput({
                tool: "display_diagram",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `${validationError}

Please fix the XML issues and call display_diagram again with corrected XML.

Your failed XML:
\`\`\`xml
${finalXml}
\`\`\``,
            })
        } else {
            // Success - diagram will be rendered by chat-message-display
            if (DEBUG) {
                console.log(
                    "[display_diagram] Success! Checking if VLM validation is enabled...",
                )
            }

            // VLM validation after successful display (shared with
            // display_excalidraw via runPostDisplayValidation).
            const shouldEmitSuccess = await runPostDisplayValidation({
                toolName: "display_diagram",
                toolCallId: toolCall.toolCallId,
                capture: captureValidationPng,
                validate: validateDiagram,
                enableVlmValidation,
                sessionId,
                retryCounts: validationRetryCountRef.current,
                onValidationStateChange,
                addToolOutput,
            })
            if (!shouldEmitSuccess) {
                return
            }

            if (DEBUG) {
                console.log(
                    "[display_diagram] Adding tool output with state: output-available",
                )
            }
            addToolOutput({
                tool: "display_diagram",
                toolCallId: toolCall.toolCallId,
                output: "Successfully displayed the diagram.",
            })
            if (DEBUG) {
                console.log(
                    "[display_diagram] Tool output added. Diagram should be visible now.",
                )
            }
        }
    }

    const handleEditDiagram = async (
        toolCall: ToolCall,
        addToolOutput: AddToolOutputFn,
    ) => {
        const { operations } = toolCall.input as {
            operations: DiagramOperation[]
        }

        let currentXml = ""
        try {
            // Use the original XML captured during streaming (shared with chat-message-display)
            // This ensures we apply operations to the same base XML that streaming used
            const originalXml = editDiagramOriginalXmlRef.current.get(
                toolCall.toolCallId,
            )
            if (originalXml) {
                currentXml = originalXml
            } else {
                // Fallback: use chartXML from ref if streaming didn't capture original
                const cachedXML = chartXMLRef.current
                if (cachedXML) {
                    currentXml = cachedXML
                } else {
                    // Last resort: export from iframe
                    currentXml = await onFetchChart(false)
                }
            }

            const { applyDiagramOperations } = await import("@/lib/utils")
            const { result: editedXml, errors } = applyDiagramOperations(
                currentXml,
                operations,
            )

            // Check for operation errors
            if (errors.length > 0) {
                const errorMessages = errors
                    .map(
                        (e) =>
                            `- ${e.type} on cell_id="${e.cellId}": ${e.message}`,
                    )
                    .join("\n")

                addToolOutput({
                    tool: "edit_diagram",
                    toolCallId: toolCall.toolCallId,
                    state: "output-error",
                    errorText: `Some operations failed:\n${errorMessages}

Current diagram XML:
\`\`\`xml
${currentXml}
\`\`\`

Please check the cell IDs and retry.`,
                })
                // Clean up the shared original XML ref
                editDiagramOriginalXmlRef.current.delete(toolCall.toolCallId)
                return
            }

            // loadDiagram validates and returns error if invalid
            const validationError = onDisplayChart(editedXml)
            if (validationError) {
                console.warn(
                    "[edit_diagram] Validation error:",
                    validationError,
                )
                addToolOutput({
                    tool: "edit_diagram",
                    toolCallId: toolCall.toolCallId,
                    state: "output-error",
                    errorText: `Edit produced invalid XML: ${validationError}

Current diagram XML:
\`\`\`xml
${currentXml}
\`\`\`

Please fix the operations to avoid structural issues.`,
                })
                // Clean up the shared original XML ref
                editDiagramOriginalXmlRef.current.delete(toolCall.toolCallId)
                return
            }
            onExport()
            addToolOutput({
                tool: "edit_diagram",
                toolCallId: toolCall.toolCallId,
                output: `Successfully applied ${operations.length} operation(s) to the diagram.`,
            })
            // Clean up the shared original XML ref
            editDiagramOriginalXmlRef.current.delete(toolCall.toolCallId)
        } catch (error) {
            console.error("[edit_diagram] Failed:", error)

            const errorMessage =
                error instanceof Error ? error.message : String(error)

            addToolOutput({
                tool: "edit_diagram",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `Edit failed: ${errorMessage}

Current diagram XML:
\`\`\`xml
${currentXml || "No XML available"}
\`\`\`

Please check cell IDs and retry, or use display_diagram to regenerate.`,
            })
            // Clean up the shared original XML ref even on error
            editDiagramOriginalXmlRef.current.delete(toolCall.toolCallId)
        }
    }

    const handleAppendDiagram = (
        toolCall: ToolCall,
        addToolOutput: AddToolOutputFn,
    ) => {
        const { xml } = toolCall.input as { xml: string }

        // Detect if LLM incorrectly started fresh instead of continuing
        // LLM should only output bare mxCells now, so wrapper tags indicate error
        const trimmed = xml.trim()
        const isFreshStart =
            trimmed.startsWith("<mxGraphModel") ||
            trimmed.startsWith("<root") ||
            trimmed.startsWith("<mxfile") ||
            trimmed.startsWith('<mxCell id="0"') ||
            trimmed.startsWith('<mxCell id="1"')

        if (isFreshStart) {
            addToolOutput({
                tool: "append_diagram",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `ERROR: You started fresh with wrapper tags. Do NOT include wrapper tags or root cells (id="0", id="1").

Continue from EXACTLY where the partial ended:
\`\`\`
${partialXmlRef.current.slice(-500)}
\`\`\`

Start your continuation with the NEXT character after where it stopped.`,
            })
            return
        }

        // Append to accumulated XML
        partialXmlRef.current += xml

        // Check if XML is now complete (last mxCell is complete)
        const isComplete = isMxCellXmlComplete(partialXmlRef.current)

        if (isComplete) {
            // Wrap and display the complete diagram
            const finalXml = partialXmlRef.current
            partialXmlRef.current = "" // Reset

            const fullXml = wrapWithMxFile(finalXml)
            const validationError = onDisplayChart(fullXml)

            if (validationError) {
                addToolOutput({
                    tool: "append_diagram",
                    toolCallId: toolCall.toolCallId,
                    state: "output-error",
                    errorText: `Validation error after assembly: ${validationError}

Assembled XML:
\`\`\`xml
${finalXml.substring(0, 2000)}...
\`\`\`

Please use display_diagram with corrected XML.`,
                })
            } else {
                addToolOutput({
                    tool: "append_diagram",
                    toolCallId: toolCall.toolCallId,
                    output: "Diagram assembly complete and displayed successfully.",
                })
            }
        } else {
            // Still incomplete - signal to continue
            addToolOutput({
                tool: "append_diagram",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `XML still incomplete (mxCell not closed). Call append_diagram again to continue.

Current ending:
\`\`\`
${partialXmlRef.current.slice(-500)}
\`\`\`

Continue from EXACTLY where you stopped.`,
            })
        }
    }

    const handleAddDiagramPage = (
        toolCall: ToolCall,
        addToolOutput: AddToolOutputFn,
    ) => {
        const { page_name: pageName, xml } = toolCall.input as {
            page_name: string
            xml: string
        }

        if (!xml || !xml.trim()) {
            addToolOutput({
                tool: "add_diagram_page",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText:
                    "xml is empty. Provide bare mxCell elements for the new page (same format as display_diagram).",
            })
            return
        }

        const currentXml = chartXMLRef.current || ""
        const { result, error } = appendDiagramPage(currentXml, pageName, xml)

        if (error) {
            addToolOutput({
                tool: "add_diagram_page",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `${error}

Please fix the XML and call add_diagram_page again.

Your failed XML:
\`\`\`xml
${xml.substring(0, 2000)}
\`\`\``,
            })
            return
        }

        const validationError = onDisplayChart(result)
        if (validationError) {
            addToolOutput({
                tool: "add_diagram_page",
                toolCallId: toolCall.toolCallId,
                state: "output-error",
                errorText: `Page was assembled but validation failed on the multi-page document: ${validationError}`,
            })
        } else {
            addToolOutput({
                tool: "add_diagram_page",
                toolCallId: toolCall.toolCallId,
                output: `New page "${pageName}" added successfully. The canvas now has multiple pages — the new page is active.`,
            })
        }
    }

    return { handleToolCall }
}
