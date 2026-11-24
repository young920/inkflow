import { describe, expect, it } from "vitest"
import { applySketchStyle, containsCjk } from "@/lib/sketch-style"

describe("containsCjk", () => {
    it("detects raw CJK characters", () => {
        expect(containsCjk("开始")).toBe(true)
        expect(containsCjk("mixed 中文 text")).toBe(true)
    })

    it("detects entity-encoded CJK characters", () => {
        // 开 = &#24320;
        expect(containsCjk("&#24320;&#22987;")).toBe(true)
    })

    it("returns false for latin-only text", () => {
        expect(containsCjk("Start -> End")).toBe(false)
        expect(containsCjk("")).toBe(false)
    })
})

describe("applySketchStyle", () => {
    it("adds sketch=1 to cells missing it", () => {
        const xml = `<mxCell id="1" value="A" style="rounded=1;html=1;" vertex="1" parent="1"/>`
        const out = applySketchStyle(xml)
        expect(out).toContain(`style="sketch=1;rounded=1;html=1;"`)
    })

    it("strips sketch=0 and replaces it with sketch=1", () => {
        const xml = `<mxCell id="1" value="" style="sketch=0;rounded=1;" vertex="1" parent="1"/>`
        const out = applySketchStyle(xml)
        expect(out).not.toContain("sketch=0")
        expect(out).toContain("sketch=1;")
    })

    it("does not duplicate sketch=1 when already present", () => {
        const xml = `<mxCell id="1" value="" style="sketch=1;ellipse;" vertex="1" parent="1"/>`
        const out = applySketchStyle(xml)
        expect(out.match(/sketch=1/g)?.length).toBe(1)
    })

    it("uses KaiTi for CJK labels (replaces Excalifont)", () => {
        const xml = `<mxCell id="1" value="开始" style="sketch=1;fontFamily=Excalifont;html=1;" vertex="1" parent="1"/>`
        const out = applySketchStyle(xml)
        expect(out).toContain("fontFamily=KaiTi;")
        expect(out).not.toContain("Excalifont")
    })

    it("adds KaiTi to CJK cells without a fontFamily", () => {
        const xml = `<mxCell id="1" value="处理" style="rounded=1;html=1;" vertex="1" parent="1"/>`
        const out = applySketchStyle(xml)
        expect(out).toContain("fontFamily=KaiTi;")
    })

    it("keeps Excalifont for latin-only labels", () => {
        const xml = `<mxCell id="1" value="Start" style="sketch=1;fontFamily=Excalifont;" vertex="1" parent="1"/>`
        const out = applySketchStyle(xml)
        expect(out).toContain("fontFamily=Excalifont")
        expect(out).not.toContain("KaiTi")
    })

    it("applies to edges too (sketchy connectors)", () => {
        const xml = `<mxCell id="e1" style="edgeStyle=orthogonalEdgeStyle;html=1;" edge="1" parent="1"/>`
        const out = applySketchStyle(xml)
        expect(out).toContain("sketch=1;")
    })

    it("is idempotent", () => {
        const xml = `<mxCell id="1" value="中文" style="rounded=1;" vertex="1" parent="1"/>`
        const once = applySketchStyle(xml)
        const twice = applySketchStyle(once)
        expect(twice).toBe(once)
    })
})
