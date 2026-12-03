import { describe, expect, it } from "vitest"
import { PROMPT_LIBRARY } from "@/components/chat/prompt-library-data"

/**
 * Prompt library content integrity.
 *
 * The prompts are user-facing product content: a broken entry (empty prompt,
 * duplicate id, missing the instruction markers that make the output good)
 * degrades the feature silently. These tests pin the contract.
 */

// Markers that make prompts actually work well with the app's tool loop:
// "逐张" serializes multi-diagram outputs so VLM validation runs per diagram;
// node caps avoid tool-call JSON truncation; explicit diagram-type words
// route the model to the right canvas output.
const REQUIRED_MARKERS = [
    /逐张|画一张|梳理成/,
    /节点数|分支数|级分支|任务总数|状态数|消息总数|原因总数/,
    // Every prompt must reference at least one type id from the system-prompt
    // catalog — the id is what makes the model load that type's layout guide.
    /flowchart|sequence|swimlane|state\b|org-chart|gantt|fishbone|layers|data-flow|\btree\b/,
]

describe("PROMPT_LIBRARY data", () => {
    it("contains at least 10 entries", () => {
        expect(PROMPT_LIBRARY.length).toBeGreaterThanOrEqual(10)
    })

    it("has unique, non-empty ids", () => {
        const ids = PROMPT_LIBRARY.map((e) => e.id)
        expect(new Set(ids).size).toBe(ids.length)
        for (const id of ids) {
            expect(id).toMatch(/^[a-z0-9-]+$/)
        }
    })

    it("has non-empty bilingual names and descriptions", () => {
        for (const entry of PROMPT_LIBRARY) {
            expect(entry.name.length).toBeGreaterThan(4)
            expect(entry.name).toMatch(/[一-鿿]/)
            expect(entry.name).toMatch(/[a-zA-Z]/)
            expect(entry.description.length).toBeGreaterThan(10)
            expect(entry.prompt.length).toBeGreaterThan(50)
        }
    })

    it("keeps the quality markers in every prompt", () => {
        for (const entry of PROMPT_LIBRARY) {
            for (const marker of REQUIRED_MARKERS) {
                expect(entry.prompt).toMatch(marker)
            }
        }
    })

    it("asks for Chinese labels", () => {
        for (const entry of PROMPT_LIBRARY) {
            expect(entry.prompt).toContain("中文标注")
        }
    })
})
