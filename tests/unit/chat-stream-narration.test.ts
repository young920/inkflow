import { describe, expect, it } from "vitest"
import {
    AWAITING_MODEL_TIMEOUT_MS,
    hasVisibleText,
    isXmlStreamTool,
    lastToolPart,
    resolveStreamPhase,
    STREAMING_TIMEOUT_MS,
    streamingTimeoutForPhase,
    toolDisplayNameKey,
    toolInputSize,
    toolNarrationKey,
} from "@/lib/chat-stream-narration"

describe("hasVisibleText", () => {
    it("returns false for undefined or empty parts", () => {
        expect(hasVisibleText(undefined)).toBe(false)
        expect(hasVisibleText([])).toBe(false)
    })

    it("returns false when all text parts are empty or whitespace", () => {
        expect(hasVisibleText([{ text: "" }])).toBe(false)
        expect(hasVisibleText([{ text: "   \n  " }])).toBe(false)
    })

    it("returns true when any part carries visible text", () => {
        expect(hasVisibleText([{ text: "hello" }])).toBe(true)
        expect(hasVisibleText([{ text: "" }, { text: "x" }])).toBe(true)
    })

    it("ignores non-string text values", () => {
        expect(hasVisibleText([{ text: 42 }])).toBe(false)
    })
})

describe("lastToolPart", () => {
    it("returns null for undefined or non-tool parts", () => {
        expect(lastToolPart(undefined)).toBeNull()
        expect(lastToolPart([{ type: "text" }])).toBeNull()
    })

    it("returns the last tool part", () => {
        const parts = [
            { type: "text", state: "" },
            { type: "tool-display_diagram", state: "input-streaming" },
            { type: "tool-edit_diagram", state: "input-available" },
        ]
        expect(lastToolPart(parts)?.type).toBe("tool-edit_diagram")
    })
})

describe("resolveStreamPhase", () => {
    it("returns thinking when no parts or no tool parts", () => {
        expect(resolveStreamPhase(undefined)).toBe("thinking")
        expect(resolveStreamPhase([{ type: "text", state: "" }])).toBe(
            "thinking",
        )
    })

    it("returns tool-streaming while tool arguments stream in", () => {
        expect(
            resolveStreamPhase([
                { type: "tool-display_diagram", state: "input-streaming" },
            ]),
        ).toBe("tool-streaming")
    })

    it("returns awaiting-model after a tool completed", () => {
        expect(
            resolveStreamPhase([
                {
                    type: "tool-get_diagram_type_guide",
                    state: "output-available",
                },
            ]),
        ).toBe("awaiting-model")
    })

    it("returns thinking when the last tool errored", () => {
        expect(
            resolveStreamPhase([
                { type: "tool-display_diagram", state: "output-error" },
            ]),
        ).toBe("thinking")
    })
})

describe("streamingTimeoutForPhase", () => {
    it("uses the awaiting-model limit after a completed tool", () => {
        expect(
            streamingTimeoutForPhase([
                {
                    type: "tool-get_diagram_type_guide",
                    state: "output-available",
                },
            ]),
        ).toBe(AWAITING_MODEL_TIMEOUT_MS)
    })

    it("uses the streaming limit otherwise", () => {
        expect(
            streamingTimeoutForPhase([
                { type: "tool-display_diagram", state: "input-streaming" },
            ]),
        ).toBe(STREAMING_TIMEOUT_MS)
        expect(streamingTimeoutForPhase(undefined)).toBe(STREAMING_TIMEOUT_MS)
    })
})

describe("toolNarrationKey", () => {
    it("maps known tools to dictionary keys", () => {
        expect(toolNarrationKey("display_diagram")).toBe("runningDisplay")
        expect(toolNarrationKey("edit_diagram")).toBe("runningEdit")
        expect(toolNarrationKey("append_diagram")).toBe("runningAppend")
        expect(toolNarrationKey("get_diagram_type_guide")).toBe("runningGuide")
        expect(toolNarrationKey("get_shape_library")).toBe("runningLibrary")
    })

    it("returns null for unknown tools", () => {
        expect(toolNarrationKey("unknown_tool")).toBeNull()
    })
})

describe("toolDisplayNameKey", () => {
    it("maps known tools to dictionary keys", () => {
        expect(toolDisplayNameKey("display_diagram")).toBe("generateDiagram")
        expect(toolDisplayNameKey("edit_diagram")).toBe("editDiagram")
        expect(toolDisplayNameKey("append_diagram")).toBe("appendDiagram")
    })

    it("returns null for unknown tools", () => {
        expect(toolDisplayNameKey("get_shape_library")).toBeNull()
    })
})

describe("isXmlStreamTool", () => {
    it("matches tools whose XML streams visibly", () => {
        expect(isXmlStreamTool("display_diagram")).toBe(true)
        expect(isXmlStreamTool("append_diagram")).toBe(true)
        expect(isXmlStreamTool("edit_diagram")).toBe(false)
    })
})

describe("toolInputSize", () => {
    it("measures xml length", () => {
        expect(toolInputSize({ xml: "<mxGraphModel>" })).toBe(14)
    })

    it("counts operations", () => {
        expect(toolInputSize({ operations: [{ op: 1 }, { op: 2 }] })).toBe(2)
    })

    it("returns 0 for missing or non-object input", () => {
        expect(toolInputSize(undefined)).toBe(0)
        expect(toolInputSize(null)).toBe(0)
        expect(toolInputSize("xml")).toBe(0)
        expect(toolInputSize({})).toBe(0)
    })
})
