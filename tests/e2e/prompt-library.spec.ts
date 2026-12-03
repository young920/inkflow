import { expect, getIframe, test } from "./lib/fixtures"

/**
 * Prompt library dialog: icon → dialog → card click fills the chat input.
 * Pure UI wiring — no AI/network mocks needed.
 *
 * Locators follow the style-picker test's conventions: `.last()` for the chat
 * textarea (an ExamplePanel dialog also renders on empty sessions) and the
 * target dialog scoped by its title (Radix portals multiple dialogs to body).
 */
test.describe("Prompt Library", () => {
    test("opens from the toolbar and fills the input on pick", async ({
        page,
    }) => {
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })

        // Open the dialog from the toolbar icon
        const trigger = page.getByTestId("prompt-library-button")
        await expect(trigger).toBeVisible()
        await trigger.click()

        // Dialog shows the curated cards (first + last entry titles)
        const dialog = page
            .getByRole("dialog")
            .filter({ hasText: /Prompt Library/ })
        await expect(dialog).toBeVisible()
        await expect(
            dialog.getByText("需求文档全套分析 Full Requirement Analysis"),
        ).toBeVisible()
        await expect(
            dialog.getByText("思维导图·文档梳理 Mindmap Overview"),
        ).toBeVisible()

        // Pick the first card → dialog closes, input is filled and focused
        await dialog
            .getByText("需求文档全套分析 Full Requirement Analysis")
            .click()

        await expect(dialog).not.toBeVisible({ timeout: 5000 })
        const input = page.locator("textarea").last()
        const value = await input.inputValue()
        expect(value).toContain("系统分析师")
        expect(value).toContain("逐张画")
        await expect(input).toBeFocused()
    })
})
