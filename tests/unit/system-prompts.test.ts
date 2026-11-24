import { describe, expect, it } from "vitest"
import { getSystemPrompt } from "@/lib/system-prompts"

describe("getSystemPrompt", () => {
    it("default mode appends style instructions, no sketch rules", () => {
        const prompt = getSystemPrompt("test-model")
        expect(prompt).toContain("Common styles:")
        expect(prompt).not.toContain("SKETCH (HAND-DRAWN) STYLE MODE")
        expect(prompt).not.toContain("MINIMAL STYLE MODE")
    })

    it("sketch mode prepends hand-drawn rules and keeps design rules", () => {
        const prompt = getSystemPrompt("test-model", false, true)
        expect(prompt).toContain("SKETCH (HAND-DRAWN) STYLE MODE")
        expect(prompt).toContain("sketch=1;")
        expect(prompt).toContain("NEVER emit `sketch=0;`")
        // design system rules still present
        expect(prompt).toContain("Common styles:")
    })

    it("sketch instruction takes precedence in ordering (prepended before body)", () => {
        const prompt = getSystemPrompt("test-model", false, true)
        const sketchIdx = prompt.indexOf("SKETCH (HAND-DRAWN) STYLE MODE")
        const bodyIdx = prompt.indexOf("You are an AI agent")
        expect(sketchIdx).toBeLessThan(bodyIdx)
    })

    it("minimal mode ignores sketch mode (minimal wins)", () => {
        const prompt = getSystemPrompt("test-model", true, true)
        expect(prompt).toContain("MINIMAL STYLE MODE")
        expect(prompt).not.toContain("SKETCH (HAND-DRAWN) STYLE MODE")
    })
})
