import { CAT_DIAGRAM_XML } from "./fixtures/diagrams"
import {
    expect,
    getIframe,
    sendMessage,
    test,
    waitForComplete,
} from "./lib/fixtures"
import { createMockSSEResponse } from "./lib/helpers"

/**
 * Regression cover for the class of bug where the tool card reports
 * "Complete" but the canvas stays empty: the card badge only reflects the
 * tool's output state, it says nothing about whether draw.io actually
 * received the XML. These tests read the diagram back out of the iframe.
 */

/** Ask the draw.io iframe for its current diagram XML via the embed protocol. */
async function exportCanvasXml(
    page: Parameters<typeof getIframe>[0],
    timeoutMs = 15000,
): Promise<string | null> {
    return page.evaluate(async (timeout) => {
        const iframe = document.querySelector("iframe")
        const target = iframe?.contentWindow
        if (!target) return null

        return await new Promise<string | null>((resolve) => {
            const started = Date.now()
            const onMessage = (event: MessageEvent) => {
                try {
                    const data = JSON.parse(event.data as string)
                    if (data?.event === "export") {
                        window.removeEventListener("message", onMessage)
                        // draw.io returns the diagram in `xml` for format
                        // "xml" exports (the app's xmlsvg exports use `data`)
                        resolve(String(data.xml ?? data.data ?? ""))
                    }
                } catch {
                    // draw.io also posts non-JSON strings; ignore them
                }
            }
            window.addEventListener("message", onMessage)
            target.postMessage(
                JSON.stringify({ action: "export", format: "xml" }),
                "*",
            )
            const tick = () => {
                if (Date.now() - started > timeout) {
                    window.removeEventListener("message", onMessage)
                    resolve(null)
                } else {
                    setTimeout(tick, 100)
                }
            }
            setTimeout(tick, 100)
        })
    }, timeoutMs)
}

test.describe("Canvas renders tool output", () => {
    test.beforeEach(async ({ page }) => {
        await page.route("**/api/chat", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "text/event-stream",
                body: createMockSSEResponse(
                    CAT_DIAGRAM_XML,
                    "I'll create a diagram for you.",
                ),
            })
        })
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })
    })

    test("display_diagram result is actually present on the canvas", async ({
        page,
    }) => {
        await sendMessage(page, "Draw a cat")
        await waitForComplete(page)

        // The badge alone is not proof; the canvas must hold the cells.
        // Poll briefly because the tool output and the iframe load are
        // separate postMessage hops.
        await expect
            .poll(
                async () => {
                    const xml = await exportCanvasXml(page)
                    return xml?.includes("cat-head") ?? false
                },
                {
                    timeout: 20000,
                    message: "canvas never received the display_diagram cells",
                },
            )
            .toBe(true)
    })
})

/** Faithful stream: tool input only, so the client executes the tool call. */
function toolCallStream(
    toolCallId: string,
    toolName: string,
    input: Record<string, unknown>,
) {
    const events = [
        { type: "start", messageId: "m1" },
        { type: "text-start", id: "t1" },
        { type: "text-delta", id: "t1", delta: "ok" },
        { type: "text-end", id: "t1" },
        { type: "tool-input-start", toolCallId, toolName },
        { type: "tool-input-available", toolCallId, toolName, input },
        { type: "finish" },
    ]
    return (
        events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("") +
        "data: [DONE]\n\n"
    )
}

test.describe("Excalidraw canvas never gets a false completion", () => {
    test("display_diagram reports an error and the model recovers with display_excalidraw", async ({
        page,
    }) => {
        let requestCount = 0
        await page.route("**/api/chat", async (route) => {
            requestCount++
            // First turn: the model wrongly emits draw.io XML. Second turn:
            // after the client reports the error, the model corrects itself.
            const body =
                requestCount === 1
                    ? toolCallStream("c1", "display_diagram", {
                          xml: CAT_DIAGRAM_XML,
                      })
                    : toolCallStream("c2", "display_excalidraw", {
                          elements: [
                              {
                                  type: "rectangle",
                                  x: 100,
                                  y: 100,
                                  width: 120,
                                  height: 80,
                                  id: "box1",
                              },
                          ],
                      })
            await route.fulfill({
                status: 200,
                contentType: "text/event-stream",
                body,
            })
        })

        await page.addInitScript(() => {
            localStorage.setItem("canvas-mode", "excalidraw")
        })
        await page.goto("/", { waitUntil: "networkidle" })
        await page
            .locator(".excalidraw")
            .waitFor({ state: "visible", timeout: 30000 })

        await sendMessage(page, "Draw a cat")

        // The bug being fixed: "Complete" over an empty canvas. The wrong tool
        // must now surface an error...
        await expect(page.locator('text="Error"')).toBeVisible({
            timeout: 20000,
        })
        await expect(page.locator('text="Complete"')).toHaveCount(0)

        // ...and the automatic retry must actually land on the canvas.
        await expect(page.locator('text="Complete"')).toBeVisible({
            timeout: 30000,
        })
        await expect
            .poll(
                async () =>
                    page.evaluate(
                        () =>
                            document.querySelectorAll(
                                ".excalidraw svg rect, .excalidraw svg path",
                            ).length,
                    ),
                {
                    timeout: 20000,
                    message: "Excalidraw canvas stayed empty after recovery",
                },
            )
            .toBeGreaterThan(0)
    })
})
