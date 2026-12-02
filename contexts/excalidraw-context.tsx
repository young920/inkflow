"use client"

import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types"
import { createContext, useCallback, useContext, useRef, useState } from "react"
import {
    type ConvertedElement,
    convertSpecToElements,
    type ExcalidrawElementSpec,
    type ExcalidrawSceneSpec,
    isExcalidrawJson,
    mergeExcalidrawSceneWithOffset,
    parseExcalidrawScene,
    serializeExcalidrawFile,
} from "@/lib/excalidraw-converter"

interface ExcalidrawContextType {
    /** Current scene elements (JSON-serializable snapshot) */
    elements: ConvertedElement[]
    /** Elements ref for sync access (session save, chat body) */
    elementsRef: React.MutableRefObject<ConvertedElement[]>
    /**
     * Load a scene from a spec (array or {elements}) or full .excalidraw JSON.
     * Runs Excalidraw's restoreElements validation before committing.
     * With placement "append", the new content is merged to the right of the
     * existing scene (Excalidraw has no page concept).
     * Returns an error string, or null on success.
     */
    loadExcalidrawScene: (
        input: string,
        placement?: "replace" | "append",
    ) => Promise<string | null>
    /** Replace the whole scene with given elements (internal use) */
    applyElements: (elements: ConvertedElement[]) => void
    /** Clear the canvas */
    clearScene: () => void
    /** Serialize current scene to .excalidraw file JSON */
    getSceneJson: () => string
    /**
     * Export the live scene to a PNG data URL (VLM screenshot validation).
     * Returns null when the canvas is not mounted, the scene is empty, or
     * the export fails/times out — never throws.
     */
    exportScenePng: () => Promise<string | null>
    /** Register the imperative Excalidraw API instance */
    registerApi: (api: ExcalidrawImperativeAPI | null) => void
    /** true once the Excalidraw instance is ready */
    isReady: boolean
}

const ExcalidrawContext = createContext<ExcalidrawContextType | undefined>(
    undefined,
)

export function ExcalidrawProvider({
    children,
}: {
    children: React.ReactNode
}) {
    const [elements, setElements] = useState<ConvertedElement[]>([])
    const [isReady, setIsReady] = useState(false)
    const elementsRef = useRef<ConvertedElement[]>([])
    const apiRef = useRef<ExcalidrawImperativeAPI | null>(null)

    const applyElements = useCallback((next: ConvertedElement[]) => {
        elementsRef.current = next
        setElements(next)
    }, [])

    const loadExcalidrawScene = useCallback(
        async (
            input: string,
            placement: "replace" | "append" = "replace",
        ): Promise<string | null> => {
            let parsedElements: ConvertedElement[] | null
            if (isExcalidrawJson(input)) {
                try {
                    const file = JSON.parse(input.trim())
                    if (file?.type === "excalidraw") {
                        // Real .excalidraw file: elements are full internal
                        // elements, restoreElements handles them directly.
                        parsedElements = Array.isArray(file.elements)
                            ? (file.elements as ConvertedElement[])
                            : null
                    } else {
                        // Bare {elements:[...]} wrapper — these are AI specs
                        // (shape+text merged) and need conversion first;
                        // restoreElements silently drops spec-only fields
                        // like `text` on shapes.
                        parsedElements = convertSpecToElements(
                            file.elements as ExcalidrawElementSpec[],
                        )
                    }
                } catch {
                    return "Invalid Excalidraw JSON file"
                }
            } else {
                parsedElements = parseExcalidrawScene(input)
            }

            if (!parsedElements || parsedElements.length === 0) {
                return "Invalid Excalidraw element spec: elements must be an array of {type: rectangle|ellipse|diamond|text|arrow|line, x, y, ...}"
            }

            if (placement === "append") {
                parsedElements = mergeExcalidrawSceneWithOffset(
                    elementsRef.current,
                    parsedElements,
                )
            }

            // CRITICAL: raw generated elements are missing many internal fields;
            // passing them to updateScene as-is gets them silently dropped
            // (blank canvas). restoreElements fills/validates everything.
            const { restoreElements } = await import("@excalidraw/excalidraw")
            const restored = restoreElements(
                parsedElements as unknown as Parameters<
                    typeof restoreElements
                >[0],
                null,
            )
            if (!restored || restored.length === 0) {
                return "All elements failed Excalidraw validation."
            }

            applyElements(restored)
            // Push into the live editor (no-op when canvas not mounted)
            apiRef.current?.updateScene({ elements: restored })
            return null
        },
        [applyElements],
    )

    const clearScene = useCallback(() => {
        applyElements([])
        apiRef.current?.updateScene({ elements: [] })
    }, [applyElements])

    const getSceneJson = useCallback(() => {
        return serializeExcalidrawFile(elementsRef.current)
    }, [])

    // Mirrors draw.io's captureValidationPng (diagram-context): best-effort
    // PNG snapshot for VLM validation. All failure paths resolve to null.
    const exportScenePng = useCallback(async (): Promise<string | null> => {
        const api = apiRef.current
        if (!api || elementsRef.current.length === 0) {
            return null
        }
        try {
            const { exportToBlob } = await import("@excalidraw/excalidraw")
            const blob = await Promise.race([
                exportToBlob({
                    // Live scene is authoritative (elementsRef may lag edits)
                    elements: api.getSceneElements(),
                    // Force light-mode export: a dark canvas would export a
                    // near-black image the VLM would misjudge.
                    appState: {
                        exportWithDarkMode: false,
                        exportBackground: true,
                        viewBackgroundColor: "#ffffff",
                    },
                    files: api.getFiles(),
                    exportPadding: 16,
                }),
                new Promise<null>((resolve) =>
                    setTimeout(() => resolve(null), 5000),
                ),
            ])
            if (!blob) {
                return null
            }
            const dataUrl = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader()
                reader.onload = () => resolve(String(reader.result))
                reader.onerror = () => reject(reader.error)
                reader.readAsDataURL(blob)
            })
            return dataUrl.startsWith("data:image/png") ? dataUrl : null
        } catch {
            return null
        }
    }, [])

    const registerApi = useCallback((api: ExcalidrawImperativeAPI | null) => {
        apiRef.current = api
        setIsReady(!!api)
        // Dev/test automation hook (desktop debugging, e2e assertions).
        // Never exposed in production builds.
        if (
            api &&
            process.env.NODE_ENV !== "production" &&
            typeof window !== "undefined"
        ) {
            ;(
                window as unknown as {
                    __excalidrawApi?: ExcalidrawImperativeAPI
                }
            ).__excalidrawApi = api
        }
        // Restore pending scene (loaded before canvas mounted)
        if (api && elementsRef.current.length > 0) {
            api.updateScene({
                elements: elementsRef.current as unknown as Parameters<
                    ExcalidrawImperativeAPI["updateScene"]
                >[0]["elements"],
            })
        }
    }, [])

    return (
        <ExcalidrawContext.Provider
            value={{
                elements,
                elementsRef,
                loadExcalidrawScene,
                applyElements,
                clearScene,
                getSceneJson,
                exportScenePng,
                registerApi,
                isReady,
            }}
        >
            {children}
        </ExcalidrawContext.Provider>
    )
}

export function useExcalidraw() {
    const context = useContext(ExcalidrawContext)
    if (context === undefined) {
        throw new Error(
            "useExcalidraw must be used within an ExcalidrawProvider",
        )
    }
    return context
}

// Re-export so callers don't need the converter module for typing
export type { ExcalidrawElementSpec, ExcalidrawSceneSpec }
