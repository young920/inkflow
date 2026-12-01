import { expect, sendMessage, test } from "./lib/fixtures"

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

test("bound label renders centered on first draw (no double-click repair)", async ({
    page,
}) => {
    await page.addInitScript(() => {
        localStorage.setItem("canvas-mode", "excalidraw")
    })
    await page.route("**/api/chat", async (route) => {
        await route.fulfill({
            status: 200,
            contentType: "text/event-stream",
            body: toolCallStream("c1", "display_excalidraw", {
                elements: [
                    {
                        type: "rectangle",
                        id: "box1",
                        x: 200,
                        y: 200,
                        width: 160,
                        height: 60,
                        text: "First",
                    },
                    {
                        type: "rectangle",
                        id: "box2",
                        x: 200,
                        y: 300,
                        width: 80,
                        height: 40,
                        text: "很长很长的中文标签文字",
                    },
                ],
            }),
        })
    })
    await page.goto("/", { waitUntil: "domcontentloaded" })
    await page
        .locator(".excalidraw")
        .waitFor({ state: "visible", timeout: 30000 })
    await sendMessage(page, "draw a box")
    await page.waitForTimeout(4000)

    const dump = await page.evaluate(() => {
        const api = (window as any).__excalidrawApi
        return api
            ? api.getSceneElements().map((e: any) => ({
                  id: e.id,
                  type: e.type,
                  x: Math.round(e.x),
                  y: Math.round(e.y),
                  w: Math.round(e.width),
                  h: Math.round(e.height),
                  cid: e.containerId,
              }))
            : "no api"
    })

    const label1 = dump.find((e: any) => e.id === "box1-label")
    const shape1 = dump.find((e: any) => e.id === "box1")
    const label2 = dump.find((e: any) => e.id === "box2-label")
    const shape2 = dump.find((e: any) => e.id === "box2")

    expect(label1, "scene dump").toBeDefined()
    // label must be measured-text sized, not the container box
    expect(label1.w).toBeLessThan(shape1.w)
    expect(label1.h).toBeLessThan(shape1.h)
    // horizontally centered in container
    const cx1 = label1.x + label1.w / 2
    expect(Math.abs(cx1 - (shape1.x + shape1.w / 2))).toBeLessThanOrEqual(1)
    // vertically centered
    const cy1 = label1.y + label1.h / 2
    expect(Math.abs(cy1 - (shape1.y + shape1.h / 2))).toBeLessThanOrEqual(1)

    // long CJK label grew the container and stays centered
    expect(shape2.w).toBeGreaterThanOrEqual(label2.w)
    expect(
        Math.abs(label2.x + label2.w / 2 - (shape2.x + shape2.w / 2)),
    ).toBeLessThanOrEqual(1)
    expect(
        Math.abs(label2.y + label2.h / 2 - (shape2.y + shape2.h / 2)),
    ).toBeLessThanOrEqual(1)

    console.log("GEOMETRY:", JSON.stringify(dump, null, 1))
})
