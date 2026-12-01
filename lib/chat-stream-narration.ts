/**
 * Chat stream narration — shared, pure helpers that describe what the
 * model is doing while a response is streaming.
 *
 * Used by the chat UI (phase labels instead of empty skeleton bubbles)
 * and by the stream watchdog (phase-aware silence limits).
 */

/** Silence limit while the model is actively streaming tokens. */
export const STREAMING_TIMEOUT_MS = 90_000
/**
 * Silence limit while waiting for the model to continue after a tool
 * result (long thinking / gateway latency between chunks). Generous —
 * killing a live request here is a false positive.
 */
export const AWAITING_MODEL_TIMEOUT_MS = 180_000

export type StreamPhase = "tool-streaming" | "awaiting-model" | "thinking"

interface PhasePart {
    type?: string
    state?: string
    input?: unknown
}

/** True when at least one text part carries non-whitespace content. */
export function hasVisibleText(
    parts: { text?: unknown }[] | undefined,
): boolean {
    if (!Array.isArray(parts)) return false
    return parts.some(
        (p) => typeof p?.text === "string" && p.text.trim().length > 0,
    )
}

/** Last tool part in a message's parts list, if any. */
export function lastToolPart(parts: PhasePart[] | undefined): PhasePart | null {
    if (!Array.isArray(parts)) return null
    for (let i = parts.length - 1; i >= 0; i--) {
        const part = parts[i]
        if (typeof part?.type === "string" && part.type.startsWith("tool-")) {
            return part
        }
    }
    return null
}

/**
 * What is the model doing right now, based on the trailing parts of the
 * streaming assistant message?
 *  - "tool-streaming": a tool call's arguments are being streamed in
 *  - "awaiting-model": the last tool finished; the model is composing next
 *  - "thinking": no signal yet (first token, reasoning, plain text)
 */
export function resolveStreamPhase(
    parts: PhasePart[] | undefined,
): StreamPhase {
    const tool = lastToolPart(parts)
    if (tool) {
        if (tool.state === "input-streaming") return "tool-streaming"
        if (tool.state === "output-available") return "awaiting-model"
    }
    return "thinking"
}

/** Phase-aware silence limit for the stream watchdog. */
export function streamingTimeoutForPhase(
    parts: PhasePart[] | undefined,
): number {
    return resolveStreamPhase(parts) === "awaiting-model"
        ? AWAITING_MODEL_TIMEOUT_MS
        : STREAMING_TIMEOUT_MS
}

/** Dictionary key (under `tools`) for a tool's running label, if known. */
export function toolNarrationKey(toolName: string): string | null {
    switch (toolName) {
        case "display_diagram":
            return "runningDisplay"
        case "edit_diagram":
            return "runningEdit"
        case "append_diagram":
            return "runningAppend"
        case "add_diagram_page":
            return "runningAddPage"
        case "get_diagram_type_guide":
            return "runningGuide"
        case "get_shape_library":
            return "runningLibrary"
        default:
            return null
    }
}

/** Dictionary key (under `tools`) for a tool's display name, if known. */
export function toolDisplayNameKey(toolName: string): string | null {
    switch (toolName) {
        case "display_diagram":
            return "generateDiagram"
        case "edit_diagram":
            return "editDiagram"
        case "append_diagram":
            return "appendDiagram"
        case "add_diagram_page":
            return "addDiagramPage"
        default:
            return null
    }
}

const XML_STREAM_TOOLS = new Set(["display_diagram", "append_diagram"])

/** True for tools whose streaming XML length is worth showing live. */
export function isXmlStreamTool(toolName: string): boolean {
    return XML_STREAM_TOOLS.has(toolName)
}

/**
 * Live progress metric for a streaming tool call: how much content has
 * arrived so far (characters of XML, operations, or JSON args).
 */
export function toolInputSize(input: unknown): number {
    if (!input || typeof input !== "object") return 0
    const record = input as Record<string, unknown>
    if (typeof record.xml === "string") return record.xml.length
    if (Array.isArray(record.operations)) {
        return record.operations.length
    }
    return 0
}
