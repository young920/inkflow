import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types"
import { act, renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
    ExcalidrawProvider,
    useExcalidraw,
} from "@/contexts/excalidraw-context"
import type { ConvertedElement } from "@/lib/excalidraw-converter"

/**
 * exportScenePng (VLM screenshot capture) coverage.
 *
 * The @excalidraw/excalidraw module is mocked wholesale: the context also
 * dynamically imports restoreElements in loadExcalidrawScene, so the mock
 * must provide both exports (vi.hoisted so the hoisted mock factory can
 * reference them).
 */

const { exportToBlob, restoreElements } = vi.hoisted(() => ({
    exportToBlob: vi.fn(),
    restoreElements: vi.fn(),
}))

vi.mock("@excalidraw/excalidraw", () => ({
    exportToBlob,
    restoreElements,
}))

function makeApi(sceneElements: unknown[] = []) {
    return {
        getSceneElements: vi.fn(() => sceneElements),
        getAppState: vi.fn(() => ({})),
        getFiles: vi.fn(() => ({})),
        updateScene: vi.fn(),
    } as unknown as ExcalidrawImperativeAPI
}

function setup() {
    return renderHook(() => useExcalidraw(), {
        wrapper: ExcalidrawProvider,
    })
}

function seedScene(
    result: ReturnType<typeof setup>,
    elements: ConvertedElement[],
    api?: ExcalidrawImperativeAPI,
) {
    result.result.current.applyElements(elements)
    result.result.current.registerApi(api ?? makeApi(elements))
}

const RECT = {
    id: "a",
    type: "rectangle",
    x: 0,
    y: 0,
    width: 100,
    height: 50,
} as ConvertedElement

beforeEach(() => {
    exportToBlob.mockReset()
    restoreElements.mockReset()
    restoreElements.mockImplementation(
        (elements: ConvertedElement[]) => elements,
    )
})

describe("exportScenePng guards", () => {
    it("returns null before the canvas API is registered", async () => {
        const h = setup()
        h.result.current.applyElements([RECT])
        // No registerApi call — apiRef stays null
        await expect(h.result.current.exportScenePng()).resolves.toBeNull()
        expect(exportToBlob).not.toHaveBeenCalled()
    })

    it("returns null for an empty scene", async () => {
        const h = setup()
        seedScene(h, [])
        await expect(h.result.current.exportScenePng()).resolves.toBeNull()
        expect(exportToBlob).not.toHaveBeenCalled()
    })
})

describe("exportScenePng export", () => {
    it("exports the live scene as a PNG data URL with forced light mode", async () => {
        const h = setup()
        seedScene(h, [RECT])
        exportToBlob.mockResolvedValue(
            new Blob(["png-bytes"], { type: "image/png" }),
        )

        const png = await h.result.current.exportScenePng()
        expect(png).toMatch(/^data:image\/png;/)

        expect(exportToBlob).toHaveBeenCalledTimes(1)
        const call = exportToBlob.mock.calls[0][0] as Record<string, unknown>
        // Forced light export — a dark canvas would produce a near-black
        // image the VLM would misjudge.
        expect(call.appState).toEqual({
            exportWithDarkMode: false,
            exportBackground: true,
            viewBackgroundColor: "#ffffff",
        })
        expect(call.exportPadding).toBe(16)
        expect(call.files).toEqual({})
        // Live scene via the imperative API, not the (possibly stale) ref
        expect(call.elements).toHaveLength(1)
    })

    it("returns null when the blob is not a PNG", async () => {
        const h = setup()
        seedScene(h, [RECT])
        exportToBlob.mockResolvedValue(
            new Blob(["webp-bytes"], { type: "image/webp" }),
        )
        await expect(h.result.current.exportScenePng()).resolves.toBeNull()
    })

    it("returns null when exportToBlob rejects", async () => {
        const h = setup()
        seedScene(h, [RECT])
        exportToBlob.mockRejectedValue(new Error("canvas poisoned"))
        await expect(h.result.current.exportScenePng()).resolves.toBeNull()
    })

    it("returns null when FileReader fails", async () => {
        const h = setup()
        seedScene(h, [RECT])
        exportToBlob.mockResolvedValue(
            new Blob(["png-bytes"], { type: "image/png" }),
        )
        vi.spyOn(FileReader.prototype, "readAsDataURL").mockImplementation(
            function (this: FileReader) {
                setTimeout(() => {
                    const ev = new Event("error") as ProgressEvent<FileReader>
                    this.onerror?.(ev)
                }, 0)
            },
        )
        try {
            await expect(h.result.current.exportScenePng()).resolves.toBeNull()
        } finally {
            vi.restoreAllMocks()
        }
    })

    it("returns null when export hangs past the 5s timeout", async () => {
        vi.useFakeTimers()
        try {
            const h = setup()
            seedScene(h, [RECT])
            exportToBlob.mockReturnValue(
                new Promise(() => {
                    /* never settles */
                }),
            )
            const pending = h.result.current.exportScenePng()
            const assertion = expect(pending).resolves.toBeNull()
            await vi.advanceTimersByTimeAsync(5000)
            await assertion
        } finally {
            vi.useRealTimers()
        }
    })
})

describe("exportScenePng does not disturb scene loading", () => {
    it("loadExcalidrawScene still works alongside the mock (restoreElements shared)", async () => {
        const h = setup()
        let error: string | null = null
        await act(async () => {
            error = await h.result.current.loadExcalidrawScene(
                JSON.stringify([{ type: "rectangle", x: 0, y: 0, text: "Hi" }]),
            )
        })
        expect(error).toBeNull()
        expect(h.result.current.elements).toHaveLength(2)
    })
})
