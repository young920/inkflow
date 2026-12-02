import { describe, expect, it, vi } from "vitest"
import {
    type AddToolOutputParams,
    DEFAULT_EXHAUSTED_OUTPUT,
    MAX_VALIDATION_RETRIES,
    type RunPostDisplayValidationParams,
    runPostDisplayValidation,
} from "@/lib/run-post-display-validation"
import type { ValidationResult } from "@/lib/validation-schema"

/**
 * Post-display validation loop coverage.
 *
 * The return value is the "caller must still emit its own success output"
 * contract: only the invalid-retry branch and the retries-exhausted branch
 * (which writes its own success output) return false.
 */

const PNG =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="

const validResult = (): ValidationResult => ({
    valid: true,
    issues: [],
    suggestions: [],
})

const invalidResult = (): ValidationResult => ({
    valid: false,
    issues: [
        {
            type: "overlap",
            severity: "critical",
            description: "Node A overlaps node B",
        },
    ],
    suggestions: ["Move node B down"],
})

function setup(overrides: Partial<RunPostDisplayValidationParams> = {}) {
    const outputs: AddToolOutputParams[] = []
    const states: Array<{
        toolCallId: string
        status: string
        extra?: unknown
    }> = []
    const retryCounts = new Map<string, number>()

    const params: RunPostDisplayValidationParams = {
        toolName: "display_diagram",
        toolCallId: "call-1",
        capture: vi.fn(async () => PNG),
        validate: vi.fn(async () => validResult()),
        enableVlmValidation: true,
        sessionId: "sess-1",
        retryCounts,
        onValidationStateChange: (toolCallId, state) =>
            states.push({
                toolCallId,
                status: state.status,
                extra: { attempt: state.attempt, result: state.result },
            }),
        addToolOutput: (p) => outputs.push(p),
        ...overrides,
    }
    return { params, outputs, states, retryCounts }
}

// The 100ms render-settle delay inside the loop — advance it so each test
// doesn't have to burn real wall-clock time.
const settle = () => new Promise((resolve) => setTimeout(resolve, 120))

describe("runPostDisplayValidation guards", () => {
    it("returns true without touching anything when validation is disabled", async () => {
        const h = setup({ enableVlmValidation: false })
        await expect(runPostDisplayValidation(h.params)).resolves.toBe(true)
        expect(h.outputs).toEqual([])
        expect(h.states).toEqual([])
        expect(h.params.capture).not.toHaveBeenCalled()
    })

    it("returns true when capture or validate are missing", async () => {
        const h1 = setup({ capture: undefined })
        await expect(runPostDisplayValidation(h1.params)).resolves.toBe(true)
        expect(h1.outputs).toEqual([])

        const h2 = setup({ validate: undefined })
        await expect(runPostDisplayValidation(h2.params)).resolves.toBe(true)
        expect(h2.outputs).toEqual([])
    })
})

describe("runPostDisplayValidation capture", () => {
    it("marks skipped and returns true when the screenshot is unavailable", async () => {
        const h = setup({
            capture: vi.fn(async () => null), // wrong canvas / empty scene / timeout
        })
        await expect(runPostDisplayValidation(h.params)).resolves.toBe(true)
        expect(h.states.map((s) => s.status)).toEqual(["capturing", "skipped"])
        expect(h.params.validate).not.toHaveBeenCalled()
        expect(h.outputs).toEqual([])
    })
})

describe("runPostDisplayValidation verdicts", () => {
    it("reports success and returns true when the diagram is clean", async () => {
        const h = setup()
        await settle()
        await expect(runPostDisplayValidation(h.params)).resolves.toBe(true)
        expect(h.states.map((s) => s.status)).toEqual([
            "capturing",
            "validating",
            "success",
        ])
        expect(h.outputs).toEqual([])
    })

    it("reports success_with_warnings when valid but issues remain", async () => {
        const h = setup({
            validate: vi.fn(
                async (): Promise<ValidationResult> => ({
                    valid: true,
                    issues: [
                        {
                            type: "text",
                            severity: "warning",
                            description: "label slightly overflows",
                        },
                    ],
                    suggestions: [],
                }),
            ),
        })
        await expect(runPostDisplayValidation(h.params)).resolves.toBe(true)
        expect(h.states[h.states.length - 1].status).toBe(
            "success_with_warnings",
        )
    })

    it("increments the shared retry count and emits output-error on invalid", async () => {
        const h = setup({
            validate: vi.fn(async () => invalidResult()),
        })
        await expect(runPostDisplayValidation(h.params)).resolves.toBe(false)

        expect(h.retryCounts.get("call-1")).toBe(1)
        expect(h.outputs).toHaveLength(1)
        const err = h.outputs[0] as Extract<
            AddToolOutputParams,
            { state: "output-error" }
        >
        expect(err.tool).toBe("display_diagram")
        expect(err.toolCallId).toBe("call-1")
        expect(err.errorText).toContain("[Validation attempt 1/3]")
        expect(err.errorText).toContain("Node A overlaps node B")
        expect(h.states[h.states.length - 1].status).toBe("failed")
    })

    it("writes only its own success output and returns false when retries are exhausted", async () => {
        const h = setup({
            validate: vi.fn(async () => invalidResult()),
        })
        h.retryCounts.set("call-1", MAX_VALIDATION_RETRIES)

        await expect(runPostDisplayValidation(h.params)).resolves.toBe(false)

        // Exactly one tool output — the caller must not add a second one
        expect(h.outputs).toHaveLength(1)
        expect(h.outputs[0]).toEqual({
            tool: "display_diagram",
            toolCallId: "call-1",
            output: DEFAULT_EXHAUSTED_OUTPUT,
        })
        // The counter is drained so a later display starts fresh
        expect(h.retryCounts.has("call-1")).toBe(false)
        expect(h.states[h.states.length - 1].status).toBe("skipped")
    })

    it("surfaces a validation error as the error state and still returns true", async () => {
        const h = setup({
            validate: vi.fn(async () => {
                throw new Error("gateway down")
            }),
        })
        await expect(runPostDisplayValidation(h.params)).resolves.toBe(true)
        expect(h.states[h.states.length - 1].status).toBe("error")
        expect(h.outputs).toEqual([])
    })
})

describe("runPostDisplayValidation toolName", () => {
    it("passes display_excalidraw through to addToolOutput", async () => {
        const h = setup({
            toolName: "display_excalidraw",
            validate: vi.fn(async () => invalidResult()),
        })
        await expect(runPostDisplayValidation(h.params)).resolves.toBe(false)
        expect(h.outputs[0].tool).toBe("display_excalidraw")
    })

    it("passes custom success/exhausted outputs through", async () => {
        const h = setup({
            toolName: "display_excalidraw",
            exhaustedOutput: "custom-exhausted",
            validate: vi.fn(async () => invalidResult()),
        })
        h.retryCounts.set("call-1", MAX_VALIDATION_RETRIES)
        await runPostDisplayValidation(h.params)
        expect(h.outputs[0]).toEqual({
            tool: "display_excalidraw",
            toolCallId: "call-1",
            output: "custom-exhausted",
        })
    })
})

describe("runPostDisplayValidation retry isolation", () => {
    it("keeps counters isolated per toolCallId in the shared map", async () => {
        const h = setup({
            validate: vi.fn(async () => invalidResult()),
        })
        h.params.toolCallId = "call-a"
        await runPostDisplayValidation(h.params)
        h.params.toolCallId = "call-b"
        await runPostDisplayValidation(h.params)

        expect(h.retryCounts.get("call-a")).toBe(1)
        expect(h.retryCounts.get("call-b")).toBe(1)

        // Failing call-a again bumps only its own counter
        h.params.toolCallId = "call-a"
        await runPostDisplayValidation(h.params)
        expect(h.retryCounts.get("call-a")).toBe(2)
        expect(h.retryCounts.get("call-b")).toBe(1)
    })

    it("counts attempts 1..3 across successive invalid results", async () => {
        const h = setup({
            validate: vi.fn(async () => invalidResult()),
        })
        for (let i = 1; i <= MAX_VALIDATION_RETRIES; i++) {
            h.params.toolCallId = "call-1"
            await runPostDisplayValidation(h.params)
            const err = h.outputs[h.outputs.length - 1]
            expect(err.errorText).toContain(
                `[Validation attempt ${i}/${MAX_VALIDATION_RETRIES}]`,
            )
        }
        expect(h.retryCounts.get("call-1")).toBe(MAX_VALIDATION_RETRIES)
    })
})
