import { renderHook } from "@testing-library/react"
import { createRef } from "react"
import { describe, expect, it, vi } from "vitest"
import type { DiagramOperation } from "@/components/chat/types"
import { useDiagramToolHandlers } from "@/hooks/use-diagram-tool-handlers"
import type { ValidationResult } from "@/lib/validation-schema"

/**
 * Tool-call chain coverage.
 *
 * The AI emits tool calls; these handlers turn them into canvas mutations and
 * back into tool output the model reads on its next turn. Every branch here is
 * exercised without an AI key by driving `handleToolCall` directly with the same
 * payload shapes the server's tool schemas produce.
 *
 * The one path this file does NOT cover is the model actually choosing to emit
 * the tool call — that needs a live provider. `scripts/probe-drawio-canvas.mjs`
 * covers the other half (the canvas actually holding a diagram) against a real
 * bundled draw.io, without one.
 */

type ToolOutput = {
    tool: string
    toolCallId: string
    state?: string
    output?: string
    errorText?: string
}

interface HarnessOptions {
    canvasMode?: "drawio" | "excalidraw"
    /** What onDisplayChart returns — null means "accepted", a string is the validation error. */
    displayError?: string | null
    /** XML the canvas currently holds, for the edit_diagram fallback path. */
    currentXml?: string
    excalidrawError?: string | null
    /** VLM validation wiring — defaults stay disabled so display stays synchronous. */
    enableVlmValidation?: boolean
    capture?: () => Promise<string | null>
    validate?: (
        imageData: string,
        sessionId?: string,
    ) => Promise<ValidationResult>
}

function setup(options: HarnessOptions = {}) {
    const {
        canvasMode = "drawio",
        displayError = null,
        currentXml = "<mxGraphModel><root></root></mxGraphModel>",
        excalidrawError = null,
        enableVlmValidation = false,
        capture,
        validate,
    } = options

    const partialXmlRef = createRef<string>() as { current: string }
    partialXmlRef.current = ""
    const editDiagramOriginalXmlRef = createRef<Map<string, string>>() as {
        current: Map<string, string>
    }
    editDiagramOriginalXmlRef.current = new Map()
    const chartXMLRef = createRef<string>() as { current: string }
    chartXMLRef.current = ""

    const onDisplayChart = vi.fn((_xml: string) => displayError)
    const onFetchChart = vi.fn(async (_saveToHistory?: boolean) => currentXml)
    const onExport = vi.fn()
    const onDisplayExcalidraw = vi.fn(
        async (_sceneJson: string, _placement?: "replace" | "append") =>
            excalidrawError,
    )
    const outputs: ToolOutput[] = []

    const { result } = renderHook(() =>
        useDiagramToolHandlers({
            partialXmlRef,
            editDiagramOriginalXmlRef,
            chartXMLRef,
            onDisplayChart,
            onFetchChart,
            onExport,
            onDisplayExcalidraw,
            canvasMode,
            // VLM validation is a separate concern (it needs a live model) —
            // leave it unconfigured so the display path stays synchronous,
            // unless a test opts in via capture/validate injection.
            enableVlmValidation,
            captureValidationPng: capture,
            validateDiagram: validate,
        }),
    )

    const call = async (
        toolName: string,
        input: unknown,
        toolCallId = "call-1",
    ) => {
        await result.current.handleToolCall(
            { toolCall: { toolCallId, toolName, input } },
            (params) => outputs.push(params as ToolOutput),
        )
    }

    const last = () => outputs[outputs.length - 1]

    return {
        call,
        last,
        outputs,
        onDisplayChart,
        onFetchChart,
        onExport,
        onDisplayExcalidraw,
        partialXmlRef,
        editDiagramOriginalXmlRef,
        chartXMLRef,
    }
}

const COMPLETE_CELLS =
    '<mxCell id="a" value="Start" vertex="1" style="rounded=1"><mxGeometry width="120" height="40"/></mxCell>'

describe("display_diagram", () => {
    it("renders complete XML and reports success", async () => {
        const h = setup()
        await h.call("display_diagram", { xml: COMPLETE_CELLS })

        expect(h.last().output).toBe("Successfully displayed the diagram.")
        expect(h.onDisplayChart).toHaveBeenCalledTimes(1)
        // The model sends bare cells; the canvas needs the full mxfile wrapper.
        expect(h.onDisplayChart.mock.calls[0][0]).toContain("<mxfile")
        expect(h.onDisplayChart.mock.calls[0][0]).toContain('id="a"')
    })

    it("asks for append_diagram when the model output is truncated", async () => {
        const h = setup()
        // A half-written cell: no /> and no </mxCell>.
        await h.call("display_diagram", {
            xml: '<mxCell id="a" value="Start" vertex="1" style="rounded=1"><mxGeometry width="120',
        })

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("append_diagram")
        // The partial is parked so append_diagram can continue from it.
        expect(h.partialXmlRef.current).toContain("mxGeometry")
        expect(h.onDisplayChart).not.toHaveBeenCalled()
    })

    it("surfaces a canvas validation error back to the model", async () => {
        const h = setup({ displayError: "unbalanced <root> tag" })
        await h.call("display_diagram", { xml: COMPLETE_CELLS })

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("unbalanced <root> tag")
    })

    it("reports failure, not completion, when no draw.io canvas is mounted", async () => {
        // If the canvasMode prop was stale at tool-call time (mode switched
        // mid-request), the Excalidraw guard above won't fire — loadDiagram's
        // "canvas is not available" error is what must stop the false
        // "Complete" badge over an empty canvas.
        const h = setup({
            displayError:
                "The draw.io canvas is not available. The app is showing the Excalidraw canvas (or the canvas is not mounted), so this diagram was NOT displayed. Use display_excalidraw with an elements spec to draw on the current canvas.",
        })
        await h.call("display_diagram", { xml: COMPLETE_CELLS })

        expect(h.last().state).toBe("output-error")
        expect(h.last().output).toBeUndefined()
        expect(h.last().errorText).toContain("canvas is not available")
    })

    it("converts complete draw.io XML to an Excalidraw scene in place", async () => {
        // A model that copies display_diagram from the conversation history
        // cannot be corrected by error text (observed: 5 identical wrong
        // calls). The client converts the XML and renders instead.
        const h = setup({ canvasMode: "excalidraw" })
        const placedXml =
            '<mxCell id="a" value="Start" style="rounded=1;" vertex="1" parent="1"><mxGeometry x="40" y="40" width="120" height="60" as="geometry"/></mxCell>'
        await h.call("display_diagram", { xml: placedXml })

        expect(h.onDisplayChart).not.toHaveBeenCalled()
        expect(h.onDisplayExcalidraw).toHaveBeenCalledTimes(1)
        const sceneJson = h.onDisplayExcalidraw.mock.calls[0][0] as string
        const scene = JSON.parse(sceneJson)
        expect(scene.elements[0]).toMatchObject({
            type: "rectangle",
            x: 40,
            y: 40,
            text: "Start",
        })
        expect(h.last().state).toBeUndefined()
        expect(h.last().output).toContain("Excalidraw")
    })

    it("falls back to the mode error when the XML cannot be converted", async () => {
        // COMPLETE_CELLS has no coordinates → unconvertible → the old
        // "use display_excalidraw" guidance still fires.
        const h = setup({ canvasMode: "excalidraw" })
        await h.call("display_diagram", { xml: COMPLETE_CELLS })

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("display_excalidraw")
        expect(h.onDisplayChart).not.toHaveBeenCalled()
        expect(h.onDisplayExcalidraw).not.toHaveBeenCalled()
    })
})

describe("add_diagram_page", () => {
    it("converts to an Excalidraw append in place when mode is excalidraw", async () => {
        // Excalidraw has no pages; "new page" becomes append-beside.
        const h = setup({ canvasMode: "excalidraw" })
        const placedXml =
            '<mxCell id="c" value=" Brew" style="ellipse;" vertex="1" parent="1"><mxGeometry x="900" y="40" width="80" height="40" as="geometry"/></mxCell>'
        await h.call("add_diagram_page", {
            page_name: "Coffee",
            xml: placedXml,
        })

        expect(h.onDisplayExcalidraw).toHaveBeenCalledTimes(1)
        expect(h.onDisplayExcalidraw.mock.calls[0][1]).toBe("append")
        expect(h.last().output).toContain("Excalidraw")
    })
})

describe("append_diagram", () => {
    it("assembles a truncated diagram across turns and renders it", async () => {
        const h = setup()

        // Turn 1: the model's output is cut off mid-cell.
        await h.call("display_diagram", {
            xml: '<mxCell id="a" value="Start" vertex="1"><mxGeometry width="120',
        })
        expect(h.onDisplayChart).not.toHaveBeenCalled()

        // Turn 2: append the remainder — still incomplete (cell b is open), so no render yet.
        await h.call(
            "append_diagram",
            {
                xml: ' height="40" /></mxCell><mxCell id="b" value="End" vertex="1"><mxGeometry',
            },
            "call-1",
        )
        expect(h.onDisplayChart).not.toHaveBeenCalled()
        expect(h.last().errorText).toContain("still incomplete")

        // Turn 3: close cell b.
        await h.call(
            "append_diagram",
            { xml: ' width="120" height="40"/></mxCell>' },
            "call-1",
        )

        expect(h.last().output).toContain("assembly complete")
        expect(h.onDisplayChart).toHaveBeenCalledTimes(1)
        const rendered = h.onDisplayChart.mock.calls[0][0] as string
        expect(rendered).toContain("<mxfile")
        expect(rendered).toContain('id="a"')
        expect(rendered).toContain('id="b"')
        // The accumulator is drained once the diagram lands.
        expect(h.partialXmlRef.current).toBe("")
    })

    it("rejects a restart that repeats the wrapper and root cells", async () => {
        const h = setup()
        await h.call("display_diagram", {
            xml: '<mxCell id="a" value="Start" vertex="1"><mxGeometry width="120',
        })

        await h.call(
            "append_diagram",
            {
                xml: '<mxGraphModel><root><mxCell id="0"/><mxCell id="a" vertex="1"><mxGeometry/></mxCell>',
            },
            "call-1",
        )

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("Do NOT include wrapper tags")
        expect(h.onDisplayChart).not.toHaveBeenCalled()
    })

    it("refuses to continue draw.io XML while the canvas is in Excalidraw mode", async () => {
        const h = setup({ canvasMode: "excalidraw" })
        h.partialXmlRef.current =
            '<mxCell id="a" value="Start" vertex="1"><mxGeometry width="120'
        await h.call(
            "append_diagram",
            { xml: ' height="40"/></mxCell>' },
            "call-1",
        )

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("display_excalidraw")
        expect(h.onDisplayChart).not.toHaveBeenCalled()
    })
})

describe("edit_diagram", () => {
    const BASE_XML = `<mxfile><diagram><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="box1" value="Old" vertex="1"><mxGeometry width="100" height="50"/></mxCell></root></mxGraphModel></diagram></mxfile>`

    it("applies operations to the streamed original XML and re-renders", async () => {
        const h = setup()
        h.editDiagramOriginalXmlRef.current.set("call-1", BASE_XML)

        const operations: DiagramOperation[] = [
            {
                operation: "update",
                cell_id: "box1",
                new_xml:
                    '<mxCell id="box1" value="New" vertex="1"><mxGeometry width="100" height="50"/></mxCell>',
            },
        ]
        await h.call("edit_diagram", { operations }, "call-1")

        expect(h.last().output).toContain("Successfully applied 1 operation")
        const rendered = h.onDisplayChart.mock.calls[0][0] as string
        expect(rendered).toContain('value="New"')
        expect(rendered).not.toContain('value="Old"')
        expect(h.onExport).toHaveBeenCalledTimes(1)
        // The per-call original is released so it cannot leak into later edits.
        expect(h.editDiagramOriginalXmlRef.current.has("call-1")).toBe(false)
    })

    it("falls back to the live canvas XML when nothing was streamed", async () => {
        const h = setup({ currentXml: BASE_XML })
        await h.call(
            "edit_diagram",
            {
                operations: [
                    {
                        operation: "update",
                        cell_id: "box1",
                        new_xml:
                            '<mxCell id="box1" value="New" vertex="1"><mxGeometry width="100" height="50"/></mxCell>',
                    },
                ],
            },
            "call-1",
        )

        expect(h.onFetchChart).toHaveBeenCalledTimes(1)
        expect(h.last().output).toContain("Successfully applied")
    })

    it("reports failed operations instead of silently dropping them", async () => {
        const h = setup()
        h.editDiagramOriginalXmlRef.current.set("call-1", BASE_XML)

        await h.call(
            "edit_diagram",
            {
                operations: [
                    {
                        operation: "update",
                        cell_id: "nope",
                        new_xml: "<mxCell/>",
                    },
                ],
            },
            "call-1",
        )

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain('cell_id="nope"')
        expect(h.onDisplayChart).not.toHaveBeenCalled()
    })
})

describe("display_excalidraw", () => {
    const SCENE = [
        { type: "rectangle", x: 0, y: 0, width: 200, height: 100 },
        { type: "text", x: 20, y: 30, text: "Hello" },
    ]

    it("loads a scene spec when the canvas is in Excalidraw mode", async () => {
        const h = setup({ canvasMode: "excalidraw" })
        await h.call("display_excalidraw", { elements: SCENE })

        expect(h.last().output).toBe("Excalidraw scene displayed successfully.")
        expect(h.onDisplayExcalidraw).toHaveBeenCalledTimes(1)
        const spec = JSON.parse(
            h.onDisplayExcalidraw.mock.calls[0][0] as string,
        )
        expect(spec.elements).toHaveLength(2)
        expect(spec.elements[1].text).toBe("Hello")
    })

    it("refuses to run while the canvas is in Draw.io mode", async () => {
        const h = setup({ canvasMode: "drawio" })
        await h.call("display_excalidraw", { elements: SCENE })

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("display_diagram")
        expect(h.onDisplayExcalidraw).not.toHaveBeenCalled()
    })

    it("rejects an empty elements array", async () => {
        const h = setup({ canvasMode: "excalidraw" })
        await h.call("display_excalidraw", { elements: [] })

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("non-empty array")
        expect(h.onDisplayExcalidraw).not.toHaveBeenCalled()
    })

    it("passes a canvas-side error back to the model with a retry hint", async () => {
        const h = setup({
            canvasMode: "excalidraw",
            excalidrawError: 'Unknown element type "blob"',
        })
        await h.call("display_excalidraw", { elements: SCENE })

        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain('Unknown element type "blob"')
        expect(h.last().errorText).toContain("call display_excalidraw again")
    })
})

describe("VLM validation (enabled)", () => {
    const PNG = "data:image/png;base64,AAAA"
    const settle = () => new Promise((resolve) => setTimeout(resolve, 120))

    const invalid: ValidationResult = {
        valid: false,
        issues: [
            {
                type: "overlap",
                severity: "critical",
                description: "two boxes overlap",
            },
        ],
        suggestions: [],
    }

    it("display_diagram defers its success output to the validation retry", async () => {
        const h = setup({
            enableVlmValidation: true,
            capture: async () => PNG,
            validate: async () => invalid,
        })
        await settle()
        await h.call("display_diagram", { xml: COMPLETE_CELLS })

        // Validation failed → only the retry error is emitted; the success
        // output is withheld so the model regenerates first.
        expect(h.outputs).toHaveLength(1)
        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("[Validation attempt 1/3]")
    })

    it("display_excalidraw runs the same validation loop on its canvas", async () => {
        const capture = vi.fn(async () => PNG)
        const validate = vi.fn(async () => invalid)
        const h = setup({
            canvasMode: "excalidraw",
            enableVlmValidation: true,
            capture,
            validate,
        })
        await settle()
        await h.call("display_excalidraw", {
            elements: [
                { type: "rectangle", x: 0, y: 0, width: 200, height: 100 },
            ],
        })

        expect(capture).toHaveBeenCalledTimes(1)
        expect(validate).toHaveBeenCalledWith(PNG, undefined)
        expect(h.outputs).toHaveLength(1)
        expect(h.last().tool).toBe("display_excalidraw")
        expect(h.last().state).toBe("output-error")
        expect(h.last().errorText).toContain("[Validation attempt 1/3]")
    })

    it("display_excalidraw emits success only after a clean validation", async () => {
        const h = setup({
            canvasMode: "excalidraw",
            enableVlmValidation: true,
            capture: async () => PNG,
            validate: async () => ({
                valid: true,
                issues: [],
                suggestions: [],
            }),
        })
        await settle()
        await h.call("display_excalidraw", {
            elements: [
                { type: "rectangle", x: 0, y: 0, width: 200, height: 100 },
            ],
        })

        expect(h.outputs).toHaveLength(1)
        expect(h.last().output).toBe("Excalidraw scene displayed successfully.")
    })

    it("display_excalidraw skips validation silently when the screenshot fails", async () => {
        const h = setup({
            canvasMode: "excalidraw",
            enableVlmValidation: true,
            capture: async () => null,
            validate: async () => invalid,
        })
        await settle()
        await h.call("display_excalidraw", {
            elements: [
                { type: "rectangle", x: 0, y: 0, width: 200, height: 100 },
            ],
        })

        // Capture returned null (wrong canvas / empty scene) — success flows
        // through untouched, validate is never called.
        expect(h.last().output).toBe("Excalidraw scene displayed successfully.")
        expect(h.outputs).toHaveLength(1)
    })
})
