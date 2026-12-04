import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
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

    test("diagram survives a draw.io → Excalidraw → draw.io mode round-trip", async ({
        page,
    }) => {
        await sendMessage(page, "Draw a cat")
        await waitForComplete(page)
        await expect
            .poll(
                async () =>
                    (await exportCanvasXml(page))?.includes("cat-head") ??
                    false,
                {
                    timeout: 20000,
                },
            )
            .toBe(true)

        // Switch to Excalidraw: the Draw.io iframe unmounts.
        await page.locator('button:has-text("Excalidraw")').click()
        await page
            .locator(".excalidraw")
            .waitFor({ state: "visible", timeout: 30000 })

        // Switch back: the iframe remounts and must reload the diagram —
        // the bug was a blank canvas here because the remounted iframe's
        // onLoad was swallowed by the one-shot ready guard.
        await page.locator('button:has-text("Draw.io")').click()
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })

        await expect
            .poll(
                async () => {
                    const xml = await exportCanvasXml(page)
                    return xml?.includes("cat-head") ?? false
                },
                {
                    timeout: 30000,
                    message: "diagram was lost after switching canvas modes",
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
        // ...and the first (failed) tool card must never report completion.
        // Scoped to that card: the auto-retry's display_excalidraw call can
        // legitimately finish within the same window.
        await expect(
            page.locator('[data-tool-call-id="c1"] >> text="Complete"'),
        ).toHaveCount(0)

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

    test("a tool the client cannot execute never spins forever", async ({
        page,
    }) => {
        // Simulates the "stuck generating" bug class: a tool call the client
        // has no handler for (or whose execution was skipped) used to sit at
        // "input-available" with a spinning card and no canvas change, while
        // the model waited for a result that never came. The client must now
        // answer with an explicit error so the model can recover.
        let requestCount = 0
        await page.route("**/api/chat", async (route) => {
            requestCount++
            const body =
                requestCount === 1
                    ? toolCallStream("c1", "draw_something_imaginary", {
                          data: "?",
                      })
                    : toolCallStream("c2", "display_excalidraw", {
                          elements: [
                              {
                                  type: "rectangle",
                                  x: 100,
                                  y: 100,
                                  width: 120,
                                  height: 80,
                                  id: "recovered-box",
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

        // The unhandled tool surfaces as an error instead of spinning forever...
        await expect(
            page.locator('[data-tool-call-id="c1"] >> text="Error"'),
        ).toBeVisible({ timeout: 20000 })
        // ...and the model gets the chance to recover on the canvas.
        await expect(
            page.locator('[data-tool-call-id="c2"] >> text="Complete"'),
        ).toBeVisible({ timeout: 30000 })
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
                    message: "canvas stayed empty after unknown-tool recovery",
                },
            )
            .toBeGreaterThan(0)
    })
})

/**
 * Progressive rendering: while the model is still streaming tool-input
 * deltas, complete mxCells must already appear on the canvas — the user
 * watches the diagram being drawn instead of staring at a dead page.
 * Uses a real chunked HTTP server because route.fulfill() buffers the
 * whole body and cannot exercise mid-stream timing.
 */ test.describe("Canvas draws in real time while the tool input streams", () => {
    const CELL_A =
        '<mxCell id="prog-cell-a" value="A" style="rounded=1" vertex="1" parent="1"><mxGeometry x="40" y="40" width="80" height="40" as="geometry"/></mxCell>'
    const CELL_B =
        '<mxCell id="prog-cell-b" value="B" style="ellipse" vertex="1" parent="1"><mxGeometry x="200" y="40" width="80" height="40" as="geometry"/></mxCell>'

    let server: Server
    let serverUrl: string

    test.beforeAll(async () => {
        server = createServer((req, res) => {
            const cors = {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "*",
            }
            if (req.method === "OPTIONS") {
                res.writeHead(204, cors)
                res.end()
                return
            }
            res.writeHead(200, {
                ...cors,
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
            })
            const send = (event: Record<string, unknown>) =>
                res.write(`data: ${JSON.stringify(event)}\n\n`)

            // The full tool input JSON, split so cell A completes in the
            // first delta and cell B arrives in the second.
            const inputJson = JSON.stringify({ xml: CELL_A + CELL_B })
            const chunk1 = JSON.stringify({ xml: CELL_A }).slice(0, -1) // '{"xml":"...A..."' minus '}'
            const chunk2 = `${inputJson.slice(chunk1.length)}` // remainder incl. closing '" }'

            send({ type: "start", messageId: "m1" })
            send({
                type: "tool-input-start",
                toolCallId: "c1",
                toolName: "display_diagram",
            })
            // First cell lands quickly, then the model "keeps writing"
            setTimeout(() => {
                send({
                    type: "tool-input-delta",
                    toolCallId: "c1",
                    inputTextDelta: chunk1,
                })
            }, 300)
            setTimeout(() => {
                send({
                    type: "tool-input-delta",
                    toolCallId: "c1",
                    inputTextDelta: chunk2,
                })
            }, 2500)
            setTimeout(() => {
                send({
                    type: "tool-input-available",
                    toolCallId: "c1",
                    toolName: "display_diagram",
                    input: { xml: CELL_A + CELL_B },
                })
                send({
                    type: "tool-output-available",
                    toolCallId: "c1",
                    output: "Successfully displayed the diagram.",
                })
                send({ type: "finish" })
                res.write("data: [DONE]\n\n")
                res.end()
            }, 4000)
        })
        await new Promise<void>((resolve) =>
            server.listen(0, "127.0.0.1", resolve),
        )
        const { port } = server.address() as AddressInfo
        serverUrl = `http://127.0.0.1:${port}/api/chat`
    })

    test.afterAll(async () => {
        await new Promise((resolve) => server.close(resolve))
    })

    test("first cell renders mid-stream, overlay narrates the phases", async ({
        page,
    }) => {
        await page.route("**/api/chat", async (route) => {
            await route.continue({ url: serverUrl })
        })
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })

        await sendMessage(page, "Draw two boxes")

        // Phase 1: waiting for the first byte — the canvas pill narrates it,
        // and the chat shows feedback too: the thinking row before the tool
        // call starts, the streaming tool card itself once it has (both are
        // valid narration; silence is the only failure)
        await expect(
            page
                .locator("#drawio-panel")
                .getByText(/AI is thinking|Drawing on the canvas/),
        ).toBeVisible({ timeout: 3000 })
        await expect(
            page.locator('#chat-panel [data-tool-call-id="c1"]'),
        ).toBeVisible({ timeout: 3000 })

        // Phase 2: cell A is on the canvas while the stream is still open
        // (no Complete badge yet — the tool input hasn't finished)
        await expect
            .poll(
                async () => {
                    const xml = await exportCanvasXml(page)
                    return xml?.includes("prog-cell-a") ?? false
                },
                {
                    timeout: 2500,
                    message:
                        "first complete cell never rendered mid-stream — canvas is not drawing in real time",
                },
            )
            .toBe(true)
        await expect(page.locator("text=Drawing on the canvas")).toBeVisible()
        await expect(page.locator('text="Complete"')).toHaveCount(0)

        // Phase 3: stream finishes — both cells present, overlay gone
        await waitForComplete(page)
        await expect
            .poll(async () => {
                const xml = await exportCanvasXml(page)
                return (
                    (xml?.includes("prog-cell-a") ?? false) &&
                    (xml?.includes("prog-cell-b") ?? false)
                )
            })
            .toBe(true)
        await expect(page.locator("text=Drawing on the canvas")).toHaveCount(0)
        await expect(page.locator("text=AI is thinking")).toHaveCount(0)
    })
})

/**
 * Regression: while any turn is streaming, every COMPLETED assistant
 * message must keep its rendered content. A thinking row placed before
 * the groups were built collapsed all assistant messages into "AI is
 * thinking" for the whole duration of a stream, wiping the conversation
 * flow the user had already seen.
 */
test.describe("Streaming never erases completed messages", () => {
    let server: Server
    let serverUrl: string

    test.beforeAll(async () => {
        server = createServer((req, res) => {
            const cors = {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "*",
            }
            if (req.method === "OPTIONS") {
                res.writeHead(204, cors)
                res.end()
                return
            }
            res.writeHead(200, {
                ...cors,
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
            })
            const send = (event: Record<string, unknown>) =>
                res.write(`data: ${JSON.stringify(event)}\n\n`)

            let requestCount = 0
            req.on("data", () => {})
            req.on("end", () => {
                requestCount++
                if (requestCount === 1) {
                    // First turn: a complete, quickly finishing exchange
                    send({ type: "start", messageId: "m1" })
                    send({ type: "text-start", id: "t1" })
                    send({
                        type: "text-delta",
                        id: "t1",
                        delta: "first answer",
                    })
                    send({ type: "text-end", id: "t1" })
                    send({
                        type: "tool-input-start",
                        toolCallId: "c1",
                        toolName: "display_diagram",
                    })
                    send({
                        type: "tool-input-available",
                        toolCallId: "c1",
                        toolName: "display_diagram",
                        input: { xml: CAT_DIAGRAM_XML },
                    })
                    send({
                        type: "tool-output-available",
                        toolCallId: "c1",
                        output: "Successfully displayed the diagram.",
                    })
                    send({ type: "finish" })
                    res.write("data: [DONE]\n\n")
                    res.end()
                } else {
                    // Second turn: hold the stream open so the previous
                    // message renders alongside an active stream
                    send({ type: "start", messageId: "m2" })
                    const finish = () => {
                        send({ type: "text-start", id: "t2" })
                        send({ type: "text-delta", id: "t2", delta: "second" })
                        send({ type: "text-end", id: "t2" })
                        send({ type: "finish" })
                        res.write("data: [DONE]\n\n")
                        res.end()
                    }
                    setTimeout(finish, 6000)
                }
            })
        })
        await new Promise<void>((resolve) =>
            server.listen(0, "127.0.0.1", resolve),
        )
        const { port } = server.address() as AddressInfo
        serverUrl = `http://127.0.0.1:${port}/api/chat`
    })

    test.afterAll(async () => {
        await new Promise((resolve) => server.close(resolve))
    })

    test("first turn's content stays visible while the second turn streams", async ({
        page,
    }) => {
        await page.route("**/api/chat", async (route) => {
            await route.continue({ url: serverUrl })
        })
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })

        await sendMessage(page, "Draw a cat")
        await waitForComplete(page)
        await expect(
            page.locator('[data-tool-call-id="c1"] >> text="Complete"'),
        ).toBeVisible({ timeout: 10000 })

        // While turn 2 is still streaming, turn 1 must keep its content
        await sendMessage(page, "Draw another one")
        await expect(
            page.locator('[data-tool-call-id="c1"] >> text="Complete"'),
        ).toBeVisible({ timeout: 5000 })
        await expect(page.getByText("first answer")).toBeVisible()

        await waitForComplete(page)
    })
})
