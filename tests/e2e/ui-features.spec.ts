import { expect, getIframe, test } from "./lib/fixtures"

// Helper to mock the fetch-models endpoint
async function mockFetchModels(page: any, models: string[]) {
    await page.route("**/api/fetch-models", async (route: any) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ ok: true, models }),
        })
    })
}

// Helper to open the model config dialog
async function openModelConfigDialog(page: any) {
    // Settings -> API 密钥和模型 -> open model config dialog
    await page.locator('[data-testid="settings-button"]').click()
    await expect(page.locator('[role="dialog"]')).toBeVisible()
    await page
        .getByRole("button", { name: /API Keys & Models|API 密钥和模型/i })
        .click()
    // The model config dialog is a separate dialog that appears
    await expect(page.locator('[role="dialog"]').last()).toBeVisible()
}

test.describe("History Dialog", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })
    })

    test("history button opens dialog and shows sessions", async ({ page }) => {
        const historyButton = page.locator('[data-testid="history-button"]')
        await expect(historyButton).toBeVisible()
        await historyButton.click()

        const dialog = page.locator('[role="dialog"]')
        await expect(dialog).toBeVisible()
        await expect(dialog.getByText(/Recent Chats|最近对话/i)).toBeVisible()

        // Search input exists
        await expect(
            dialog.locator(
                'input[placeholder*="Search"], input[placeholder*="搜索"]',
            ),
        ).toBeVisible()

        // Empty state message shows when no sessions
        await expect(
            dialog.getByText(/No chat history yet|暂无聊天记录/i),
        ).toBeVisible()
    })
})

test.describe("Diagram Type Gallery Hover Preview", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })
    })

    test("hovering a type chip shows preview image", async ({ page }) => {
        // The gallery is in the example panel when no messages exist
        const chip = page
            .getByRole("button", { name: /流程图 Flowchart/i })
            .first()
        await expect(chip).toBeVisible()

        await chip.hover()

        // Preview is portaled to body with a fixed img
        const preview = page.locator("body > div.fixed.z-\\[100\\]")
        await expect(preview).toBeVisible()
        await expect(preview.locator("img")).toHaveAttribute(
            "src",
            /examples\/types\/flowchart\.png/,
        )

        // Moving away hides it
        await page.mouse.move(0, 0)
        await expect(preview).not.toBeVisible()
    })
})

test.describe("Model Config Fetch All Models", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/", { waitUntil: "networkidle" })
        await getIframe(page).waitFor({ state: "visible", timeout: 30000 })
    })

    test("fetch all models button calls API and adds models", async ({
        page,
    }) => {
        const fetchedModels = ["model-a", "model-b", "model-c"]
        await mockFetchModels(page, fetchedModels)

        await openModelConfigDialog(page)

        // Add an OpenAI provider (supported by fetch-models).
        // Target the provider combobox by its placeholder text — the dialog
        // also contains the fallback-chain Select ("Add a fallback model…").
        const dialog = page.locator('[role="dialog"]').last()
        await dialog
            .getByRole("combobox")
            .filter({ hasText: /Add Provider|添加提供商/i })
            .click()
        await page
            .getByRole("option", { name: /OpenAI/i })
            .filter({ hasNotText: /Azure/i })
            .click()

        // Enter API key and base URL
        await dialog.locator("#api-key").fill("sk-test")
        await dialog.locator("#base-url").fill("https://api.openai.com/v1")

        // Click fetch all models
        const fetchButton = dialog.getByRole("button", {
            name: /拉取全量模型|Fetch All Models/i,
        })
        await expect(fetchButton).toBeVisible()
        await fetchButton.click()

        // Success message appears
        await expect(
            dialog.getByText(/已添加 3 个模型|Added 3 models/i),
        ).toBeVisible()

        // Models appear in the list
        for (const m of fetchedModels) {
            await expect(dialog.locator(`input[value="${m}"]`)).toBeVisible()
        }
    })
})
