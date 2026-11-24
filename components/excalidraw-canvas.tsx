"use client"

import "@excalidraw/excalidraw/index.css"
import { Excalidraw } from "@excalidraw/excalidraw"
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types"
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types"
import { useCallback } from "react"
import { useExcalidraw } from "@/contexts/excalidraw-context"
import type { Locale } from "@/lib/i18n/config"

const LANG_CODES: Record<Locale, string> = {
    en: "en",
    zh: "zh-CN",
    ja: "ja",
    "zh-Hant": "zh-Hant",
}

interface ExcalidrawCanvasProps {
    darkMode: boolean
    lang: Locale
}

/**
 * Live Excalidraw editor canvas. Registers its imperative API with
 * ExcalidrawContext so AI tool calls can update the scene.
 */
export default function ExcalidrawCanvas({
    darkMode,
    lang,
}: ExcalidrawCanvasProps) {
    const { registerApi, elementsRef, applyElements } = useExcalidraw()

    const handleApiReady = useCallback(
        (api: ExcalidrawImperativeAPI) => {
            registerApi(api)
        },
        [registerApi],
    )

    const handleChange = useCallback(
        (elements: readonly ExcalidrawElement[]) => {
            // Sync editor edits back into context (session save / chat body)
            const snapshot = JSON.parse(
                JSON.stringify(elements),
            ) as typeof elementsRef.current
            applyElements(snapshot)
        },
        [applyElements, elementsRef],
    )

    return (
        <div className="h-full w-full excalidraw-canvas">
            <Excalidraw
                excalidrawAPI={handleApiReady}
                onChange={handleChange}
                theme={darkMode ? "dark" : "light"}
                langCode={LANG_CODES[lang] || "en"}
            />
        </div>
    )
}
