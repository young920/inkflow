import { describe, expect, it } from "vitest"
import {
    convertDrawioXmlToElements,
    drawioXmlToSpec,
} from "@/lib/drawio-to-excalidraw"
import {
    convertSpecToElements,
    type ExcalidrawElementSpec,
} from "@/lib/excalidraw-converter"

function first(spec: ExcalidrawElementSpec[] | null): ExcalidrawElementSpec {
    if (!spec || spec.length === 0) throw new Error("expected elements")
    return spec[0]
}

const RECT_XML = `<mxCell id="a" value="提交退款申请" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=11;" vertex="1" parent="1">
  <mxGeometry x="40" y="40" width="120" height="60" as="geometry"/>
</mxCell>`

const ELLIPSE_XML = `<mxCell id="e" value="开始" style="ellipse;fillColor=#d5e8d4;" vertex="1" parent="1">
  <mxGeometry x="0" y="0" width="80" height="40" as="geometry"/>
</mxCell>`

const DIAMOND_XML = `<mxCell id="d" value="加糖?" style="rhombus;whiteSpace=wrap;" vertex="1" parent="1">
  <mxGeometry x="10" y="10" width="90" height="60" as="geometry"/>
</mxCell>`

const EDGE_XML = `<mxCell id="edge1" style="edgeStyle=orthogonalEdgeStyle;" edge="1" parent="1" source="a" target="b">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="a" value="A" style="rounded=0;" vertex="1" parent="1">
  <mxGeometry x="0" y="0" width="80" height="40" as="geometry"/>
</mxCell>
<mxCell id="b" value="B" style="rounded=0;" vertex="1" parent="1">
  <mxGeometry x="200" y="0" width="80" height="40" as="geometry"/>
</mxCell>`

describe("drawioXmlToSpec", () => {
    it("converts a vertex with label and colors", () => {
        const spec = drawioXmlToSpec(RECT_XML)
        expect(spec).not.toBeNull()
        expect(spec).toHaveLength(1)
        const s = first(spec)
        expect(s.type).toBe("rectangle")
        expect(s.x).toBe(40)
        expect(s.y).toBe(40)
        expect(s.width).toBe(120)
        expect(s.height).toBe(60)
        expect(s.text).toBe("提交退款申请")
        expect(s.backgroundColor).toBe("#dae8fc")
        expect(s.strokeColor).toBe("#6c8ebf")
        expect(s.fontSize).toBe(11)
    })

    it("maps ellipse style to ellipse type", () => {
        const spec = drawioXmlToSpec(ELLIPSE_XML)
        expect(spec?.[0].type).toBe("ellipse")
    })

    it("maps rhombus style to diamond type", () => {
        const spec = drawioXmlToSpec(DIAMOND_XML)
        expect(spec?.[0].type).toBe("diamond")
    })

    it("converts a bare mxCell fragment (no wrapper tags)", () => {
        const spec = drawioXmlToSpec(`${ELLIPSE_XML}${RECT_XML}`)
        expect(spec).toHaveLength(2)
    })

    it("decodes &#xa; entity into a newline in labels", () => {
        const xml = `<mxCell id="m" value="Multi&#xa;Line" style="rounded=0;" vertex="1" parent="1">
  <mxGeometry x="0" y="0" width="80" height="40" as="geometry"/>
</mxCell>`
        const spec = drawioXmlToSpec(xml)
        expect(spec?.[0].text).toBe("Multi\nLine")
    })

    it("creates an arrow between source and target bounding boxes", () => {
        const spec = drawioXmlToSpec(EDGE_XML)
        expect(spec).not.toBeNull()
        // 2 shapes + 1 arrow
        const arrows = (spec ?? []).filter((s) => s.type === "arrow")
        expect(arrows).toHaveLength(1)
        const a = arrows[0]
        // start trimmed on source box border (x=80 is box right edge), end on target left edge (x=200)
        expect(a.x).toBeCloseTo(80, 0)
        expect(a.y).toBeCloseTo(20, 0)
        const pts = a.points ?? []
        const last = pts[pts.length - 1] ?? [0, 0]
        expect(a.x + last[0]).toBeCloseTo(200, 0)
        expect(a.y + last[1]).toBeCloseTo(20, 0)
    })

    it("renders an edge label as a standalone text element", () => {
        const xml = `<mxCell id="edge1" value="审核通过" style="edgeStyle=orthogonalEdgeStyle;" edge="1" parent="1" source="a" target="b">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="a" value="A" style="rounded=0;" vertex="1" parent="1">
  <mxGeometry x="0" y="0" width="80" height="40" as="geometry"/>
</mxCell>
<mxCell id="b" value="B" style="rounded=0;" vertex="1" parent="1">
  <mxGeometry x="200" y="0" width="80" height="40" as="geometry"/>
</mxCell>`
        const spec = drawioXmlToSpec(xml)
        const texts = (spec ?? []).filter(
            (s) => s.type === "text" && s.text === "审核通过",
        )
        expect(texts).toHaveLength(1)
    })

    it("skips an edge whose endpoints are missing instead of failing", () => {
        const xml = `<mxCell id="bad" style="edgeStyle=orthogonalEdgeStyle;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
${RECT_XML}`
        const spec = drawioXmlToSpec(xml)
        expect(spec).not.toBeNull()
        expect(spec?.every((s) => s.type !== "arrow")).toBe(true)
    })

    it("returns null for non-XML garbage", () => {
        expect(drawioXmlToSpec("hello world, not xml")).toBeNull()
    })

    it("returns null when there are no mxCells at all", () => {
        expect(drawioXmlToSpec("<div><span>x</span></div>")).toBeNull()
    })

    it("returns null for empty input", () => {
        expect(drawioXmlToSpec("")).toBeNull()
    })
})

describe("convertDrawioXmlToElements", () => {
    it("feeds the existing excalidraw spec converter end to end", () => {
        const elements = convertDrawioXmlToElements(
            `${ELLIPSE_XML}${RECT_XML}${EDGE_XML}`,
        )
        expect(elements).not.toBeNull()
        const types = elements?.map((e) => e.type)
        expect(types).toContain("rectangle")
        expect(types).toContain("ellipse")
        expect(types).toContain("arrow")
        // shapes with labels produce bound text elements
        expect(types).toContain("text")
    })

    it("returns null when the spec converter rejects the result", () => {
        // geometry missing entirely → no usable coordinates
        const xml = `<mxCell id="a" value="A" style="rounded=0;" vertex="1" parent="1"/>`
        expect(convertDrawioXmlToElements(xml)).toBeNull()
    })
})

describe("spec compatibility", () => {
    it("every drawio spec passes convertSpecToElements", () => {
        const spec = drawioXmlToSpec(`${ELLIPSE_XML}${DIAMOND_XML}${EDGE_XML}`)
        expect(spec).not.toBeNull()
        expect(convertSpecToElements(spec)).not.toBeNull()
    })
})
