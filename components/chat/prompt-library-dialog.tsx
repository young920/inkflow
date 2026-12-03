"use client"

import { BookOpen } from "lucide-react"
import {
    PROMPT_LIBRARY,
    type PromptLibraryEntry,
} from "@/components/chat/prompt-library-data"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

/**
 * Prompt library dialog: shows the curated prompt templates (name, what
 * it's for, the full prompt text). Picking one hands the prompt text to the
 * parent via onPick — chat-input fills the textarea through onReplaceInput,
 * closes the dialog, and refocuses (same flow as the diagram-type gallery).
 */
export function PromptLibraryDialog({
    open,
    onOpenChange,
    onPick,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    onPick: (prompt: string) => void
}) {
    const handlePick = (entry: PromptLibraryEntry) => {
        onPick(entry.prompt)
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                        提示词库 Prompt Library
                    </DialogTitle>
                    <DialogDescription>
                        面向「需求文档 →
                        图表」场景的常用提示词，点击任意卡片即可填入输入框。
                        Click a card to fill it into the chat input.
                    </DialogDescription>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto flex flex-col gap-2 -mx-1 px-1 pb-1">
                    <p className="text-[11px] text-muted-foreground leading-relaxed rounded-md bg-muted/40 px-2 py-1.5">
                        想指定其他专业图表？在提示词里直接写英文类型名（如
                        service-blueprint、wardley、journey、quadrant），AI
                        会自动加载对应的内置布局指南。共 52 种。
                    </p>
                    {PROMPT_LIBRARY.map((entry) => (
                        <button
                            key={entry.id}
                            type="button"
                            onClick={() => handlePick(entry)}
                            aria-label={`prompt-${entry.id}`}
                            className="group text-left rounded-lg border border-border/60 bg-card p-3 transition-colors hover:border-ring/60 hover:bg-muted/40"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="font-medium text-sm">
                                    {entry.name}
                                </div>
                                <span className="shrink-0 text-[11px] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                                    点击填入 Click to fill
                                </span>
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground leading-relaxed">
                                {entry.description}
                            </div>
                            <pre className="mt-2 max-h-28 overflow-y-auto whitespace-pre-wrap rounded-md bg-muted/60 p-2 font-mono text-[11px] leading-relaxed text-foreground/80">
                                {entry.prompt}
                            </pre>
                        </button>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}
