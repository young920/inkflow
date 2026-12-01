import { describe, expect, it } from "vitest"
import {
    type ConvertedElement,
    convertSpecToElements,
    type ExcalidrawElementSpec,
    isExcalidrawJson,
    mergeExcalidrawSceneWithOffset,
    parseExcalidrawScene,
    serializeExcalidrawFile,
} from "@/lib/excalidraw-converter"

describe("convertSpecToElements", () => {
    it("returns null for empty/invalid input", () => {
        expect(convertSpecToElements(null)).toBeNull()
        expect(convertSpecToElements([])).toBeNull()
        expect(convertSpecToElements({ elements: [] })).toBeNull()
    })

    it("rejects unknown types and missing coordinates", () => {
        const badType = [
            { type: "cloud", x: 0, y: 0 },
        ] as unknown as ExcalidrawElementSpec[]
        expect(convertSpecToElements(badType)).toBeNull()

        const missingXY = [
            { type: "rectangle", x: 0 },
        ] as unknown as ExcalidrawElementSpec[]
        expect(convertSpecToElements(missingXY)).toBeNull()
    })

    it("expands a rectangle into a full element with defaults", () => {
        const out = convertSpecToElements([{ type: "rectangle", x: 10, y: 20 }])
        expect(out).not.toBeNull()
        expect(out!.length).toBe(1)
        const el = out![0]
        expect(el.type).toBe("rectangle")
        expect(el.x).toBe(10)
        expect(el.y).toBe(20)
        expect(el.width).toBe(160)
        expect(el.height).toBe(60)
        expect(el.roughness).toBe(1) // hand-drawn wobble
        expect(el.fillStyle).toBe("hachure")
        expect(el.strokeColor).toBe("#1e1e1e")
        expect(typeof el.id).toBe("string")
        expect(typeof el.seed).toBe("number")
        expect(el.isDeleted).toBe(false)
    })

    it("binds shape labels via containerId + boundElements", () => {
        const out = convertSpecToElements([
            { type: "rectangle", x: 0, y: 0, text: "开始" },
        ])
        expect(out!.length).toBe(2)
        const [shape, label] = out!
        expect(label.type).toBe("text")
        expect(label.text).toBe("开始")
        expect(label.containerId).toBe(shape.id)
        expect(label.fontFamily).toBe(1) // handwritten font
        expect(shape.boundElements).toEqual([{ id: label.id, type: "text" }])
    })

    it("positions bound labels at measured-text size centered in the container", () => {
        const out = convertSpecToElements([
            {
                type: "rectangle",
                x: 100,
                y: 100,
                width: 160,
                height: 60,
                text: "First",
            },
        ])
        const [shape, label] = out!
        // Label carries measured text geometry — NOT the container box
        // (copying the container box renders text at the top-left until
        // the user double-clicks to edit).
        expect(label.width).toBeCloseTo(5 * 0.6 * 16) // "First" ≈ 48
        expect(label.height).toBeCloseTo(16 * 1.25) // 20
        expect(label.x).toBeCloseTo(100 + (160 - 48) / 2)
        expect(label.y).toBeCloseTo(100 + (60 - 20) / 2)
        void shape
    })

    it("grows the container when the label is wider than the given box", () => {
        const out = convertSpecToElements([
            {
                type: "rectangle",
                x: 0,
                y: 0,
                width: 60,
                height: 40,
                text: "很长很长的中文标签",
            },
        ])
        const [shape, label] = out!
        expect(shape.width as number).toBeGreaterThanOrEqual(
            label.width as number,
        )
        // Label stays horizontally centered inside the grown container
        expect((label.x as number) + (label.width as number) / 2).toBeCloseTo(
            (shape.x as number) + (shape.width as number) / 2,
        )
    })

    it("creates standalone text elements with CJK-aware width estimate", () => {
        const out = convertSpecToElements([
            { type: "text", x: 5, y: 5, text: "流程" },
            { type: "text", x: 5, y: 50, text: "flow" },
        ])
        const [cjk, ascii] = out!
        // 2 CJK glyphs ≈ 2 * fontSize vs 4 ASCII ≈ 2.4 * fontSize
        expect(cjk.width).toBe(32) // 2 * 16
        expect(ascii.width).toBeCloseTo(38.4) // 4 * 0.6 * 16
    })

    it("converts arrows with relative points and arrowhead", () => {
        const out = convertSpecToElements([
            {
                type: "arrow",
                x: 10,
                y: 10,
                points: [
                    [0, 0],
                    [0, 80],
                ],
            },
            {
                type: "line",
                x: 0,
                y: 0,
                points: [
                    [0, 0],
                    [50, 0],
                ],
            },
        ])
        const [arrow, line] = out!
        expect(arrow.type).toBe("arrow")
        expect(arrow.points).toEqual([
            [0, 0],
            [0, 80],
        ])
        expect(arrow.endArrowhead).toBe("arrow")
        expect(line.endArrowhead).toBeNull()
    })

    it("defaults arrow points when missing", () => {
        const out = convertSpecToElements([{ type: "arrow", x: 0, y: 0 }])
        expect(out![0].points).toEqual([
            [0, 0],
            [120, 0],
        ])
    })

    it("uses spec id when provided", () => {
        const out = convertSpecToElements([
            { type: "ellipse", x: 0, y: 0, id: "custom-1" },
        ])
        expect(out![0].id).toBe("custom-1")
    })

    it("applies custom colors", () => {
        const out = convertSpecToElements([
            {
                type: "rectangle",
                x: 0,
                y: 0,
                backgroundColor: "#d3f9d8",
                strokeColor: "#1971c2",
                textColor: "#e03131",
            },
        ])
        const el = out![0]
        expect(el.backgroundColor).toBe("#d3f9d8")
        expect(el.strokeColor).toBe("#1971c2")
    })
})

describe("serializeExcalidrawFile", () => {
    it("produces a valid .excalidraw file", () => {
        const elements = convertSpecToElements([
            { type: "rectangle", x: 0, y: 0, text: "Hi" },
        ])!
        const json = serializeExcalidrawFile(elements)
        const parsed = JSON.parse(json)
        expect(parsed.type).toBe("excalidraw")
        expect(parsed.version).toBe(2)
        expect(parsed.elements).toHaveLength(2)
        expect(parsed.appState.viewBackgroundColor).toBe("#ffffff")
        expect(parsed.files).toEqual({})
    })
})

describe("isExcalidrawJson", () => {
    it("detects excalidraw files", () => {
        expect(
            isExcalidrawJson(
                '{"type":"excalidraw","version":2,"elements":[{"id":"a"}]}',
            ),
        ).toBe(true)
    })

    it("rejects draw.io XML and garbage", () => {
        expect(isExcalidrawJson("<mxfile><diagram/></mxfile>")).toBe(false)
        expect(isExcalidrawJson("not json at all")).toBe(false)
        expect(isExcalidrawJson("")).toBe(false)
        expect(isExcalidrawJson(undefined)).toBe(false)
        expect(isExcalidrawJson('{"foo":1}')).toBe(false)
    })
})

describe("parseExcalidrawScene", () => {
    it("parses both full files and bare spec arrays", () => {
        const file = JSON.stringify({
            type: "excalidraw",
            elements: [{ id: "x", type: "rectangle", x: 0, y: 0 }],
        })
        expect(parseExcalidrawScene(file)).not.toBeNull()

        const spec = JSON.stringify([{ type: "ellipse", x: 1, y: 2 }])
        expect(parseExcalidrawScene(spec)).not.toBeNull()
    })

    it("returns null for invalid input", () => {
        expect(parseExcalidrawScene("")).toBeNull()
        expect(parseExcalidrawScene("<mxfile/>")).toBeNull()
    })
})

describe("mergeExcalidrawSceneWithOffset", () => {
    const shape = (id: string, x: number) => ({
        id,
        type: "rectangle",
        x,
        y: 40,
        width: 120,
        height: 60,
    })

    it("returns incoming unchanged when the existing scene is empty", () => {
        const incoming = [shape("a", 40)] as never
        const merged = mergeExcalidrawSceneWithOffset([], incoming)
        expect(merged).toBe(incoming)
    })

    it("places incoming to the right of existing content with a gap", () => {
        const existing = [shape("a", 100)] as unknown as ConvertedElement[]
        const incoming = [shape("b", 40)] as unknown as ConvertedElement[]
        const merged = mergeExcalidrawSceneWithOffset(existing, incoming)
        // existing right edge = 220; gap 200 → incoming left edge = 420
        expect(merged).toHaveLength(2)
        expect(merged[0].id).toBe("a") // existing preserved
        expect(merged[1].x).toBe(420)
        expect(merged[1].y).toBe(40)
    })

    it("translates the incoming block as one unit (multiple elements)", () => {
        const existing = [shape("a", 0)] as unknown as ConvertedElement[]
        const incoming = [
            shape("b", 40),
            shape("c", 200),
        ] as unknown as ConvertedElement[]
        const merged = mergeExcalidrawSceneWithOffset(existing, incoming)
        // existing right edge = 120 → incoming minX 40 shifted by 280
        expect(merged).toHaveLength(3)
        expect(merged[1].x).toBe(320)
        expect(merged[2].x).toBe(480)
    })

    it("uses arrow point extents for the right edge", () => {
        const existing = [
            {
                id: "e",
                type: "arrow",
                x: 0,
                y: 0,
                points: [
                    [0, 0],
                    [300, 0],
                ],
            },
        ] as unknown as ConvertedElement[]
        const incoming = [shape("b", 40)] as unknown as ConvertedElement[]
        const merged = mergeExcalidrawSceneWithOffset(existing, incoming)
        // right edge = 300, gap 200 → incoming left = 500
        expect(merged).toHaveLength(2)
        expect(merged[1].x).toBe(500)
    })

    it("returns incoming unchanged when no shift is needed", () => {
        const existing = [shape("a", 0)] as unknown as ConvertedElement[]
        const incoming = [shape("b", 360)] as unknown as ConvertedElement[]
        // right edge 120 + 200 = 320; incoming minX 360 → shift left by 40
        // to honor the gap — incoming still lands at 320
        const merged = mergeExcalidrawSceneWithOffset(existing, incoming)
        expect(merged).toHaveLength(2)
        expect(merged[1].x).toBe(320)
    })
})
