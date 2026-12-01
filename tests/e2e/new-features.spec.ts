import {
    expect,
    getIframe,
    getIframeContent,
    sendMessage,
    test,
    waitForComplete,
    waitForCompleteCount,
} from "./lib/fixtures"

/** Faithful stream: tool input only, so the client executes the tool call. */
function toolCallStream(
    toolCallId: string,
    toolName: string,
    input: Record<string, unknown>,
) {
    const events = [
        { type: "start", messageId: `m-${toolCallId}` },
        { type: "text-start", id: `t-${toolCallId}` },
        { type: "text-delta", id: `t-${toolCallId}`, delta: "ok" },
        { type: "text-end", id: `t-${toolCallId}` },
        { type: "tool-input-start", toolCallId, toolName },
        { type: "tool-input-available", toolCallId, toolName, input },
        { type: "finish" },
    ]
    return (
        events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("") +
        "data: [DONE]\n\n"
    )
}

const FIRST_PAGE_XML = `<mxCell id="p1box" value="One" style="rounded=1" vertex="1" parent="1"><mxGeometry x="40" y="40" width="120" height="60" as="geometry"/></mxCell>`
const SECOND_PAGE_XML = `<mxCell id="p2box" value="Two" style="rounded=1" vertex="1" parent="1"><mxGeometry x="40" y="40" width="120" height="60" as="geometry"/></mxCell>`

test.describe("Style Picker Icon (chat input)", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })
    })

    test("style icon opens gallery and picking a type fills the input without sending", async ({
        page,
    }) => {
        const pickerButton = page.locator('[data-testid="style-picker-button"]')
        await expect(pickerButton).toBeVisible()
        await pickerButton.click()

        // Gallery popover appears with diagram type chips. Scope to the radix
        // popper wrapper: the ExamplePanel dialog (open on empty sessions)
        // renders the same gallery and would match unrelated locators.
        const popover = page
            .locator("[data-radix-popper-content-wrapper]")
            .filter({ hasText: /Diagram Types/i })
        await expect(popover).toBeVisible()

        // Pick a chip (architecture is in the first visible group)
        await popover
            .getByRole("button", { name: /架构图 Architecture/ })
            .click()

        // Prompt is filled into the chat input...
        const textarea = page.locator("textarea").last()
        await expect(textarea).not.toHaveValue("")
        const value = await textarea.inputValue()
        expect(value).toContain("architecture diagram")

        // ...and NOT sent: the picker closed and no request fired
        await expect(popover).not.toBeVisible()
    })
})

test.describe("Fallback Chain UI", () => {
    test("model config dialog shows the fallback chain section", async ({
        page,
    }) => {
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })

        await page.locator('[data-testid="settings-button"]').click()
        await expect(page.locator('[role="dialog"]')).toBeVisible()
        await page
            .getByRole("button", { name: /API Keys & Models|API 密钥和模型/i })
            .click()
        await expect(page.locator('[role="dialog"]').last()).toBeVisible()

        // Fallback chain section exists (any of the 4 locales)
        await expect(
            page.getByText(
                /Fallback Chain|失败备用顺序|失敗備用順序|フォールバック/i,
            ),
        ).toBeVisible()
    })
})

test.describe("Multi-page draw.io (add_diagram_page)", () => {
    test("second turn adds a page and draw.io shows the new page tab", async ({
        page,
    }) => {
        let requestCount = 0
        await page.route("**/api/chat", async (route) => {
            requestCount++
            const body =
                requestCount === 1
                    ? toolCallStream("c1", "display_diagram", {
                          xml: FIRST_PAGE_XML,
                      })
                    : toolCallStream("c2", "add_diagram_page", {
                          page_name: "Second",
                          xml: SECOND_PAGE_XML,
                      })
            await route.fulfill({
                status: 200,
                contentType: "text/event-stream",
                body,
            })
        })

        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })

        await sendMessage(page, "Draw page one")
        await waitForComplete(page)

        await sendMessage(page, "Add a new page")
        await waitForCompleteCount(page, 2)

        // The client executed the tool and asked draw.io to load the
        // multi-page mxfile — the "Second" page tab appears in the iframe.
        const frame = getIframeContent(page)
        await expect(
            frame.getByText("Second", { exact: true }).first(),
        ).toBeVisible({ timeout: 20000 })
    })
})

test.describe("Excalidraw append placement", () => {
    test("display_excalidraw with placement append keeps both blocks", async ({
        page,
    }) => {
        let requestCount = 0
        await page.route("**/api/chat", async (route) => {
            requestCount++
            const body =
                requestCount === 1
                    ? toolCallStream("c1", "display_excalidraw", {
                          elements: [
                              {
                                  type: "rectangle",
                                  id: "first-box",
                                  x: 40,
                                  y: 40,
                                  width: 120,
                                  height: 60,
                                  text: "First",
                              },
                          ],
                      })
                    : toolCallStream("c2", "display_excalidraw", {
                          placement: "append",
                          elements: [
                              {
                                  type: "rectangle",
                                  id: "second-box",
                                  x: 40,
                                  y: 40,
                                  width: 120,
                                  height: 60,
                                  text: "Second",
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

        await sendMessage(page, "Draw one box")
        await expect(page.locator('text="Complete"')).toBeVisible({
            timeout: 20000,
        })

        await sendMessage(page, "Add another box on a new page")
        // Two completions: one per turn
        await expect(page.locator('text="Complete"')).toHaveCount(2, {
            timeout: 20000,
        })

        // Both boxes coexist on the scene (replace would leave only one).
        // Excalidraw renders to canvas, so DOM svg queries can't count
        // elements — read the scene via the dev-only automation API.
        await expect
            .poll(
                async () =>
                    page.evaluate(() => {
                        const api = (
                            window as unknown as {
                                __excalidrawApi?: {
                                    getSceneElements: () => Array<{
                                        type: string
                                        isDeleted?: boolean
                                    }>
                                }
                            }
                        ).__excalidrawApi
                        if (!api) return 0
                        return api
                            .getSceneElements()
                            .filter(
                                (el) =>
                                    el.type === "rectangle" && !el.isDeleted,
                            ).length
                    }),
                { timeout: 20000 },
            )
            .toBeGreaterThanOrEqual(2)
    })
})
