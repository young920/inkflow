// Excalidraw scene conversion utilities.
//
// The AI emits a compact "element spec" (small JSON), and this module expands
// it into full Excalidraw elements with all required fields — hand-drawn look
// comes for free from Excalidraw's native roughness rendering.
//
// Pure TypeScript (no Excalidraw imports) so it runs in tests and the client.

export interface ExcalidrawElementSpec {
    type: "rectangle" | "ellipse" | "diamond" | "text" | "arrow" | "line"
    x: number
    y: number
    width?: number
    height?: number
    text?: string
    points?: [number, number][]
    backgroundColor?: string
    strokeColor?: string
    textColor?: string
    fontSize?: number
    id?: string
}

export interface ExcalidrawSceneSpec {
    elements: ExcalidrawElementSpec[]
    appState?: { viewBackgroundColor?: string }
}

// Loose structural type for generated elements — Excalidraw's own
// restore/validate pass fills anything missing at load time.
export type ConvertedElement = Record<string, unknown> & {
    id: string
    type: string
}

const DEFAULT_STROKE = "#1e1e1e"
const DEFAULT_BACKGROUND = "transparent"
const DEFAULT_FONT_SIZE = 16
const HAND_DRAWN_FONT_FAMILY = 1 // 1 = Excalifont (Excalidraw's handwritten font)

// Rough text width estimate (no canvas available in pure TS context).
// ASCII ~0.6em, CJK ~1em per glyph.
function estimateTextWidth(text: string, fontSize: number): number {
    let units = 0
    for (const ch of text) {
        units += /[⺀-鿿豈-﫿＀-￯]/.test(ch) ? 1 : 0.6
    }
    return Math.max(fontSize * units, fontSize)
}

function baseElement(
    id: string,
    type: string,
    x: number,
    y: number,
    width: number,
    height: number,
    extra: Record<string, unknown>,
): ConvertedElement {
    return {
        id,
        type,
        x,
        y,
        width,
        height,
        angle: 0,
        strokeColor: DEFAULT_STROKE,
        backgroundColor: DEFAULT_BACKGROUND,
        fillStyle: "hachure", // Excalidraw's signature hand-drawn fill
        strokeWidth: 1,
        strokeStyle: "solid",
        roughness: 1, // hand-drawn wobble
        opacity: 100,
        groupIds: [],
        frameId: null,
        roundness: null,
        seed: Math.floor(Math.random() * 2 ** 31),
        version: 1,
        versionNonce: Math.floor(Math.random() * 2 ** 31),
        isDeleted: false,
        boundElements: null,
        updated: Date.now(),
        link: null,
        locked: false,
        ...extra,
    }
}

function createElementId(index: number, specId?: string): string {
    return specId || `el-${index}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Expand a compact element spec into a full Excalidraw element.
 * Shapes with `text` get a bound label (containerId + boundElements) so the
 * label moves with the shape.
 */
function convertSpec(
    spec: ExcalidrawElementSpec,
    index: number,
): ConvertedElement[] {
    const id = createElementId(index, spec.id)
    const isArrow = spec.type === "arrow" || spec.type === "line"

    if (isArrow) {
        const points: [number, number][] =
            spec.points && spec.points.length >= 2
                ? spec.points
                : [
                      [0, 0],
                      [spec.width ?? 120, 0],
                  ]
        const xs = points.map((p) => p[0])
        const ys = points.map((p) => p[1])
        return [
            baseElement(
                id,
                spec.type,
                spec.x,
                spec.y,
                Math.max(...xs),
                Math.max(...ys),
                {
                    strokeColor: spec.strokeColor || DEFAULT_STROKE,
                    points,
                    startArrowhead: null,
                    endArrowhead: spec.type === "arrow" ? "arrow" : null,
                    lastCommittedPoint: null,
                },
            ),
        ]
    }

    if (spec.type === "text") {
        const fontSize = spec.fontSize || DEFAULT_FONT_SIZE
        const text = spec.text || ""
        return [
            baseElement(
                id,
                "text",
                spec.x,
                spec.y,
                estimateTextWidth(text, fontSize),
                fontSize * 1.25,
                {
                    text,
                    fontSize,
                    fontFamily: HAND_DRAWN_FONT_FAMILY,
                    textColor:
                        spec.textColor || spec.strokeColor || DEFAULT_STROKE,
                    textAlign: "left",
                    verticalAlign: "top",
                    containerId: null,
                    originalText: text,
                    lineHeight: 1.25,
                    baseline: fontSize,
                },
            ),
        ]
    }

    // Shape (rectangle / ellipse / diamond)
    const fontSize = spec.fontSize || DEFAULT_FONT_SIZE
    const text = spec.text || ""
    // Measured text box (per-line width, lineHeight 1.25). This mirrors what
    // Excalidraw computes in redrawTextBoundingBox — which otherwise only runs
    // when the user double-clicks into the label to edit it.
    const textLines = text.split("\n")
    const textWidth = Math.max(
        ...textLines.map((line) => estimateTextWidth(line, fontSize)),
    )
    const textHeight = textLines.length * fontSize * 1.25
    const hasText = text.length > 0
    // Container auto-grows to fit the label (same as Excalidraw when typing
    // wider text into a shape); +20/+16 keeps the editor's inner padding.
    const width = Math.max(
        spec.width ?? 160,
        hasText ? Math.ceil(textWidth) + 20 : 0,
    )
    const height = Math.max(
        spec.height ?? 60,
        hasText ? Math.ceil(textHeight) + 16 : 0,
    )
    const shape = baseElement(id, spec.type, spec.x, spec.y, width, height, {
        strokeColor: spec.strokeColor || DEFAULT_STROKE,
        backgroundColor: spec.backgroundColor || DEFAULT_BACKGROUND,
        roundness: { type: 3 },
    })

    if (!hasText) return [shape]

    // Bound label: measured text geometry, centered inside the container.
    // The renderer draws the label at its own x/y, so the label must NOT
    // carry the container's box — that renders text at the container's
    // top-left until the user double-clicks to edit (redrawTextBoundingBox).
    const textId = `${id}-label`
    const label = baseElement(
        textId,
        "text",
        spec.x + (width - textWidth) / 2,
        spec.y + (height - textHeight) / 2,
        textWidth,
        textHeight,
        {
            text,
            fontSize,
            fontFamily: HAND_DRAWN_FONT_FAMILY,
            textColor: spec.textColor || DEFAULT_STROKE,
            textAlign: "center",
            verticalAlign: "middle",
            containerId: id,
            originalText: text,
            lineHeight: 1.25,
            baseline: fontSize,
            strokeColor: spec.textColor || DEFAULT_STROKE,
        },
    )
    shape.boundElements = [{ id: textId, type: "text" }]
    return [shape, label]
}

/**
 * Convert a scene spec (compact AI output) into full Excalidraw elements.
 * Returns null when the spec is structurally invalid.
 */
export function convertSpecToElements(
    spec: ExcalidrawSceneSpec | ExcalidrawElementSpec[] | null | undefined,
): ConvertedElement[] | null {
    if (!spec) return null
    const elements = Array.isArray(spec) ? spec : spec.elements
    if (!Array.isArray(elements) || elements.length === 0) return null

    const validTypes = new Set([
        "rectangle",
        "ellipse",
        "diamond",
        "text",
        "arrow",
        "line",
    ])
    const out: ConvertedElement[] = []
    for (const el of elements) {
        if (!el || !validTypes.has(el.type)) return null
        if (typeof el.x !== "number" || typeof el.y !== "number") return null
        out.push(...convertSpec(el, out.length))
    }
    return out
}

const EXCALIDRAW_SOURCE = "next-ai-draw-io"

/** Serialize elements into a valid .excalidraw file (JSON string). */
export function serializeExcalidrawFile(
    elements: ConvertedElement[],
    viewBackgroundColor = "#ffffff",
): string {
    return JSON.stringify({
        type: "excalidraw",
        version: 2,
        source: EXCALIDRAW_SOURCE,
        elements,
        appState: { viewBackgroundColor, gridSize: null },
        files: {},
    })
}

/**
 * Detect whether a stored string is an Excalidraw scene (vs draw.io XML).
 * Used for session-history compatibility: diagramXml holds either format.
 */
export function isExcalidrawJson(text: string | undefined | null): boolean {
    if (!text) return false
    const trimmed = text.trim()
    if (!trimmed.startsWith("{")) return false
    try {
        const parsed = JSON.parse(trimmed)
        return (
            (parsed?.type === "excalidraw" ||
                (Array.isArray(parsed?.elements) &&
                    parsed.elements.length > 0)) &&
            typeof parsed === "object"
        )
    } catch {
        return false
    }
}

/**
 * Parse a stored scene string into elements. Accepts either a full
 * .excalidraw file ({type, elements}) or a bare spec array / {elements} spec.
 */
export function parseExcalidrawScene(text: string): ConvertedElement[] | null {
    if (!text) return null
    const trimmed = text.trim()
    try {
        const parsed = JSON.parse(trimmed)
        return convertSpecToElements(parsed)
    } catch {
        return null
    }
}

// ============================================================================
// Append (side-by-side) merging
// ============================================================================

/** Horizontal gap between the existing scene and appended content. */
export const EXCALIDRAW_APPEND_GAP = 200

/**
 * Bounding box of a set of elements. Arrows/lines store `points` as
 * offsets relative to their (x, y) origin, so both shapes and freeform
 * elements are covered by x/y/width/height plus points extents.
 */
function sceneBounds(
    elements: ConvertedElement[],
): { minX: number; maxX: number } | null {
    let minX = Number.POSITIVE_INFINITY
    let maxX = Number.NEGATIVE_INFINITY
    for (const el of elements) {
        if (typeof el.x !== "number") continue
        const width = typeof el.width === "number" ? el.width : 0
        let right = el.x + width
        if (Array.isArray(el.points)) {
            for (const p of el.points) {
                if (
                    Array.isArray(p) &&
                    typeof p[0] === "number" &&
                    typeof p[1] === "number"
                ) {
                    right = Math.max(right, el.x + p[0])
                    minX = Math.min(minX, el.x + p[0])
                }
            }
        }
        minX = Math.min(minX, el.x)
        maxX = Math.max(maxX, right)
    }
    return minX === Number.POSITIVE_INFINITY ? null : { minX, maxX }
}

/**
 * Merge incoming elements to the right of the existing scene (Excalidraw
 * has no page concept — appending side-by-side is the equivalent of a new
 * page). Everything is translated horizontally as one block, which is safe
 * for bound labels (absolute x) and arrow points (relative offsets).
 * Returns the FULL merged scene (existing + offset incoming) so callers can
 * pass the result straight to updateScene/restoreElements. Returns incoming
 * unchanged when the existing scene is empty.
 */
export function mergeExcalidrawSceneWithOffset(
    existing: ConvertedElement[],
    incoming: ConvertedElement[],
    gap = EXCALIDRAW_APPEND_GAP,
): ConvertedElement[] {
    const bounds = sceneBounds(existing)
    const incomingBounds = sceneBounds(incoming)
    if (!bounds || !incomingBounds) return incoming
    const dx = bounds.maxX + gap - incomingBounds.minX
    if (dx === 0) return [...existing, ...incoming]
    return [
        ...existing,
        ...incoming.map((el) => ({ ...el, x: (el.x as number) + dx })),
    ]
}
