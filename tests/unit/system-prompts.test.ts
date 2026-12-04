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

    it("dark mode prepends the dark palette override", () => {
        const prompt = getSystemPrompt(
            "test-model",
            false,
            false,
            "drawio",
            true,
        )
        expect(prompt).toContain("DARK MODE ACTIVE")
        expect(prompt).toContain("#f08a59") // dark accent
        expect(prompt).toContain("#739fdf") // dark link
        // prepended before the body so it overrides the light rules below
        const darkIdx = prompt.indexOf("DARK MODE ACTIVE")
        const bodyIdx = prompt.indexOf("You are an AI agent")
        expect(darkIdx).toBeLessThan(bodyIdx)
    })

    it("light mode has no dark palette rules", () => {
        const prompt = getSystemPrompt("test-model")
        expect(prompt).not.toContain("DARK MODE ACTIVE")
    })

    it("dark + sketch compose (dark palette with hand-drawn strokes)", () => {
        const prompt = getSystemPrompt(
            "test-model",
            false,
            true,
            "drawio",
            true,
        )
        expect(prompt).toContain("DARK MODE ACTIVE")
        expect(prompt).toContain("SKETCH (HAND-DRAWN) STYLE MODE")
    })

    it("excalidraw mode skips the dark override (Excalidraw theme handles it)", () => {
        const prompt = getSystemPrompt(
            "test-model",
            false,
            false,
            "excalidraw",
            true,
        )
        expect(prompt).toContain("EXCALIDRAW CANVAS MODE")
        expect(prompt).not.toContain("DARK MODE ACTIVE")
    })

    it("requirement clarification rule: one round, structural-only, never blocks a complete request", () => {
        const prompt = getSystemPrompt("test-model")
        expect(prompt).toContain("## Requirement Clarification")
        // Only structurally-ambiguous requests justify questions
        expect(prompt).toContain("STRUCTURALLY")
        expect(prompt).toContain("Never ask about stylistic details")
        // Bounded: one round of 1-3 questions, then draw
        expect(prompt).toContain("Ask 1-3 concrete questions in ONE round")
        expect(prompt).toContain("start a second round of questions")
        // A complete request must not be interrupted
        expect(prompt).toContain("DO NOT ask anything")
    })
})
