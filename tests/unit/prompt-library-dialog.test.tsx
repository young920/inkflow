import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { PROMPT_LIBRARY } from "@/components/chat/prompt-library-data"
import { PromptLibraryDialog } from "@/components/chat/prompt-library-dialog"

/**
 * PromptLibraryDialog rendering + pick behavior.
 * Radix Dialog portals into document.body — screen queries cover that fine.
 */

// vitest globals are off, so RTL's auto-cleanup doesn't register itself.
afterEach(cleanup)

describe("PromptLibraryDialog", () => {
    it("renders all prompt cards when open", () => {
        render(
            <PromptLibraryDialog
                open={true}
                onOpenChange={() => {}}
                onPick={() => {}}
            />,
        )
        for (const entry of PROMPT_LIBRARY) {
            expect(screen.getByText(entry.name)).toBeTruthy()
        }
    })

    it("renders nothing (closed dialog) when open=false", () => {
        render(
            <PromptLibraryDialog
                open={false}
                onOpenChange={() => {}}
                onPick={() => {}}
            />,
        )
        expect(screen.queryByText(PROMPT_LIBRARY[0].name)).toBeNull()
    })

    it("calls onPick with the entry prompt and closes on card click", () => {
        const onPick = vi.fn()
        const onOpenChange = vi.fn()
        render(
            <PromptLibraryDialog
                open={true}
                onOpenChange={onOpenChange}
                onPick={onPick}
            />,
        )

        fireEvent.click(screen.getByText(PROMPT_LIBRARY[0].name))

        expect(onPick).toHaveBeenCalledTimes(1)
        expect(onPick).toHaveBeenCalledWith(PROMPT_LIBRARY[0].prompt)
        expect(onOpenChange).toHaveBeenCalledWith(false)
    })
})
