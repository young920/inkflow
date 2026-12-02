import { expect, sendMessage, test } from "./lib/fixtures"

/**
 * Excalidraw-mode VLM screenshot validation.
 *
 * Mirrors the draw.io validation loop: after display_excalidraw succeeds,
 * the client screenshots the canvas, POSTs it to /api/validate-diagram, and
 * on an invalid verdict emits a tool output-error that sendAutomaticallyWhen
 * turns into an automatic model retry (a second display_excalidraw call).
 *
 * /api/validate-diagram is mocked with plain JSON: useObject accumulates the
 * raw response body and parses it as (partial) JSON, so a full object works.
 */

function excalidrawStream(toolCallId: string, elements: unknown[]): string {
    const events = [
        { type: "start", messageId: `m-${toolCallId}` },
        { type: "text-start", id: `t-${toolCallId}` },
        { type: "text-delta", id: `t-${toolCallId}`, delta: "ok" },
        { type: "text-end", id: `t-${toolCallId}` },
        {
            type: "tool-input-start",
            toolCallId,
            toolName: "display_excalidraw",
        },
        {
            type: "tool-input-available",
            toolCallId,
            toolName: "display_excalidraw",
            input: { elements },
        },
        { type: "finish" },
    ]
    return (
        events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("") +
        "data: [DONE]\n\n"
    )
}

const INVALID_RESULT = {
    valid: false,
    issues: [
        {
            type: "overlap",
            severity: "critical",
            description: "The two boxes overlap.",
        },
    ],
    suggestions: ["Move the second box below the first."],
}

const VALID_RESULT = {
    valid: true,
    issues: [],
    suggestions: [],
}

// First attempt: the two boxes overlap (bad layout)
const SCENE_OVERLAPPING = [
    { type: "rectangle", id: "box-a", x: 100, y: 100, width: 160, height: 60 },
    { type: "rectangle", id: "box-b", x: 120, y: 120, width: 160, height: 60 },
]
// Retry: cleanly stacked boxes
const SCENE_FIXED = [
    { type: "rectangle", id: "fix-a", x: 100, y: 100, width: 160, height: 60 },
    { type: "rectangle", id: "fix-b", x: 100, y: 260, width: 160, height: 60 },
]

test("invalid screenshot triggers validation retry and a corrected redraw", async ({
    page,
}) => {
    await page.addInitScript(() => {
        localStorage.setItem("canvas-mode", "excalidraw")
        localStorage.setItem("next-ai-draw-io-vlm-validation-enabled", "true")
    })

    let chatRequests = 0
    await page.route("**/api/chat", async (route) => {
        chatRequests++
        const elements = chatRequests === 1 ? SCENE_OVERLAPPING : SCENE_FIXED
        await route.fulfill({
            status: 200,
            contentType: "text/event-stream",
            body: excalidrawStream(`c${chatRequests}`, elements),
        })
    })

    let validateRequests = 0
    let capturedImageData = ""
    await page.route("**/api/validate-diagram", async (route) => {
        validateRequests++
        const payload = route.request().postDataJSON() as {
            imageData?: string
        }
        capturedImageData = payload?.imageData ?? ""
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(
                validateRequests === 1 ? INVALID_RESULT : VALID_RESULT,
            ),
        })
    })

    await page.goto("/", { waitUntil: "domcontentloaded" })
    await page
        .locator(".excalidraw")
        .waitFor({ state: "visible", timeout: 30000 })

    await sendMessage(page, "draw two boxes")

    // Auto-retry: the invalid verdict becomes a tool output-error and the
    // chat re-sends, so a second /api/chat request must arrive.
    await expect.poll(() => chatRequests, { timeout: 30000 }).toBe(2)
    await expect.poll(() => validateRequests, { timeout: 30000 }).toBe(2)

    // The screenshot actually reached the validator, as a PNG data URL
    expect(capturedImageData).toMatch(/^data:image\/png/)

    // Both tool cards render, and the validation card is visible
    await expect(page.locator('text="Validate Diagram"').first()).toBeVisible({
        timeout: 15000,
    })

    // Final scene = the corrected redraw
    const dump = await page.evaluate(() => {
        const api = (window as any).__excalidrawApi
        return api ? api.getSceneElements().map((e: any) => e.id) : "no api"
    })
    expect(dump).toEqual(expect.arrayContaining(["fix-a", "fix-b"]))
})

test("clean screenshot validates once and shows no retry", async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem("canvas-mode", "excalidraw")
        localStorage.setItem("next-ai-draw-io-vlm-validation-enabled", "true")
    })

    let chatRequests = 0
    await page.route("**/api/chat", async (route) => {
        chatRequests++
        await route.fulfill({
            status: 200,
            contentType: "text/event-stream",
            body: excalidrawStream(`c${chatRequests}`, SCENE_FIXED),
        })
    })

    let validateRequests = 0
    let capturedImageData = ""
    await page.route("**/api/validate-diagram", async (route) => {
        validateRequests++
        const payload = route.request().postDataJSON() as {
            imageData?: string
        }
        capturedImageData = payload?.imageData ?? ""
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify(VALID_RESULT),
        })
    })

    await page.goto("/", { waitUntil: "domcontentloaded" })
    await page
        .locator(".excalidraw")
        .waitFor({ state: "visible", timeout: 30000 })

    await sendMessage(page, "draw two boxes")

    await expect.poll(() => validateRequests, { timeout: 30000 }).toBe(1)
    // Give any accidental retry a chance to fire, then confirm there wasn't one
    await page.waitForTimeout(2000)
    expect(chatRequests).toBe(1)
    expect(capturedImageData).toMatch(/^data:image\/png/)

    // Validation passed card is shown for the single tool call
    await expect(page.locator('text="Valid"').first()).toBeVisible({
        timeout: 15000,
    })
})
