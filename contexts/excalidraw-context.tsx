"use client"

import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types"
import { createContext, useCallback, useContext, useRef, useState } from "react"
import {
    type ConvertedElement,
    type ExcalidrawSceneSpec,
    isExcalidrawJson,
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
     * Returns an error string, or null on success.
     */
    loadExcalidrawScene: (input: string) => string | null
    /** Replace the whole scene with given elements (internal use) */
    applyElements: (elements: ConvertedElement[]) => void
    /** Clear the canvas */
    clearScene: () => void
    /** Serialize current scene to .excalidraw file JSON */
    getSceneJson: () => string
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
        (input: string): string | null => {
            let parsedElements: ConvertedElement[] | null
            if (isExcalidrawJson(input)) {
                try {
                    const file = JSON.parse(input.trim())
                    parsedElements = Array.isArray(file?.elements)
                        ? (file.elements as ConvertedElement[])
                        : null
                } catch {
                    return "Invalid Excalidraw JSON file"
                }
            } else {
                parsedElements = parseExcalidrawScene(input)
            }

            if (!parsedElements || parsedElements.length === 0) {
                return "Invalid Excalidraw element spec: elements must be an array of {type: rectangle|ellipse|diamond|text|arrow|line, x, y, ...}"
            }

            applyElements(parsedElements)
            // Push into the live editor (no-op when canvas not mounted).
            // Cast is safe: Excalidraw's restore pass fills missing fields at runtime.
            apiRef.current?.updateScene({
                elements: parsedElements as unknown as Parameters<
                    ExcalidrawImperativeAPI["updateScene"]
                >[0]["elements"],
            })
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

    const registerApi = useCallback((api: ExcalidrawImperativeAPI | null) => {
        apiRef.current = api
        setIsReady(!!api)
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
export type { ExcalidrawSceneSpec }
