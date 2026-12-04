// draw.io XML → Excalidraw element spec conversion.
//
// Exists because the model sometimes calls display_diagram (draw.io XML)
// even when the canvas is in Excalidraw mode — gating the tools server-side
// does not stop a model that copies tool names from the conversation
// history. Instead of erroring and burning auto-retries, the client
// converts the XML in place and renders it, so the user gets their diagram
// no matter which tool the model picked.
//
// Accepts the same bare mxCell fragments display_diagram receives (no
// <mxfile>/<mxGraphModel>/<root> wrappers). Pure TypeScript with DOMParser
// so it runs in tests and the client.

import {
    type ConvertedElement,
    convertSpecToElements,
    type ExcalidrawElementSpec,
} from "./excalidraw-converter"

interface CellRect {
    x: number
    y: number
    width: number
    height: number
}

interface ParsedVertex {
    id: string
    rect: CellRect
    spec: ExcalidrawElementSpec
}

interface ParsedEdge {
    id: string
    source?: string
    target?: string
    label?: string
    waypoints: { x: number; y: number }[]
}

function num(value: string | null | undefined): number | undefined {
    if (value === null || value === undefined || value === "") return undefined
    const n = Number(value)
    return Number.isFinite(n) ? n : undefined
}

function styleMap(style: string): Map<string, string | null> {
    const out = new Map<string, string | null>()
    for (const part of style.split(";")) {
        if (!part) continue
        const eq = part.indexOf("=")
        if (eq === -1) out.set(part, null)
        else out.set(part.slice(0, eq), part.slice(eq + 1))
    }
    return out
}

function shapeTypeFromStyle(style: string): ExcalidrawElementSpec["type"] {
    if (style.includes("ellipse")) return "ellipse"
    if (style.includes("rhombus")) return "diamond"
    return "rectangle"
}

/**
 * Intersection of the ray from the rect center toward `dir` with the rect
 * boundary — this is where an arrow should start/end so it does not run
 * under the shape it connects.
 */
function boundaryPoint(
    rect: CellRect,
    dir: { x: number; y: number },
): {
    x: number
    y: number
} {
    const cx = rect.x + rect.width / 2
    const cy = rect.y + rect.height / 2
    const halfW = rect.width / 2
    const halfH = rect.height / 2
    const absX = Math.abs(dir.x)
    const absY = Math.abs(dir.y)
    if (absX < 1e-9 && absY < 1e-9) return { x: cx, y: cy }
    // scale along dir until we hit one of the two boundaries
    const tx = absX < 1e-9 ? Infinity : halfW / absX
    const ty = absY < 1e-9 ? Infinity : halfH / absY
    const t = Math.min(tx, ty)
    return { x: cx + dir.x * t, y: cy + dir.y * t }
}

function vertexToSpec(
    cell: Element,
    style: string,
): ExcalidrawElementSpec | null {
    const geo = cell.querySelector("mxGeometry")
    if (!geo) return null
    const x = num(geo.getAttribute("x"))
    const y = num(geo.getAttribute("y"))
    if (x === undefined || y === undefined) return null
    const width = num(geo.getAttribute("width")) ?? 120
    const height = num(geo.getAttribute("height")) ?? 60
    const text = (cell.getAttribute("value") || "").trim()
    const map = styleMap(style)

    const fillColor = map.get("fillColor")
    const strokeColor = map.get("strokeColor")
    const fontColor = map.get("fontColor")
    const fontSize = num(map.get("fontSize") ?? undefined)

    const spec: ExcalidrawElementSpec = {
        type: shapeTypeFromStyle(style),
        x,
        y,
        width,
        height,
    }
    if (text) spec.text = text
    if (fillColor && fillColor !== "none") spec.backgroundColor = fillColor
    if (strokeColor && strokeColor !== "none") spec.strokeColor = strokeColor
    if (fontColor && fontColor !== "none") spec.textColor = fontColor
    if (fontSize !== undefined) spec.fontSize = fontSize
    spec.id = cell.getAttribute("id") || undefined
    return spec
}

function edgeToParsed(cell: Element): ParsedEdge | null {
    const id = cell.getAttribute("id") || ""
    const source = cell.getAttribute("source") || undefined
    const target = cell.getAttribute("target") || undefined
    const label = (cell.getAttribute("value") || "").trim() || undefined
    const geo = cell.querySelector("mxGeometry")
    const waypoints: { x: number; y: number }[] = []
    if (geo) {
        for (const pt of geo.querySelectorAll("mxPoint")) {
            // only geometry waypoints (as="points" arrays); source/target
            // points are handled via the x/y attributes below when refs miss
            const role = pt.getAttribute("as")
            const px = num(pt.getAttribute("x"))
            const py = num(pt.getAttribute("y"))
            if (role === "points" || role === null) {
                if (px !== undefined && py !== undefined)
                    waypoints.push({ x: px, y: py })
            }
        }
    }
    if (!source && !target && waypoints.length < 2) return null
    return { id, source, target, label, waypoints }
}

/**
 * Convert draw.io mxCell XML (bare fragments, exactly what display_diagram
 * accepts) into the compact Excalidraw element spec. Returns null when the
 * input is not parseable XML or contains no usable mxCells.
 */
export function drawioXmlToSpec(
    xml: string | undefined | null,
): ExcalidrawElementSpec[] | null {
    if (!xml || !xml.trim()) return null
    const doc = new DOMParser().parseFromString(
        `<body>${xml}</body>`,
        "text/xml",
    )
    if (doc.querySelector("parsererror")) return null
    const cells = Array.from(doc.getElementsByTagName("mxCell"))
    if (cells.length === 0) return null

    const verticesById = new Map<string, ParsedVertex>()
    const specs: ExcalidrawElementSpec[] = []
    const edges: ParsedEdge[] = []

    for (const cell of cells) {
        const style = cell.getAttribute("style") || ""
        const isEdge = cell.getAttribute("edge") === "1"
        const isVertex = cell.getAttribute("vertex") === "1"
        if (isVertex) {
            const spec = vertexToSpec(cell, style)
            if (!spec) continue
            const id = cell.getAttribute("id") || `v${verticesById.size}`
            verticesById.set(id, {
                id,
                rect: {
                    x: spec.x,
                    y: spec.y,
                    width: spec.width ?? 120,
                    height: spec.height ?? 60,
                },
                spec,
            })
            specs.push(spec)
        } else if (isEdge) {
            const parsed = edgeToParsed(cell)
            if (parsed) edges.push(parsed)
        }
    }

    if (specs.length === 0 && edges.length === 0) return null

    for (const edge of edges) {
        const src = edge.source ? verticesById.get(edge.source) : undefined
        const dst = edge.target ? verticesById.get(edge.target) : undefined
        if (!src || !dst) continue // skip unanchored edges, keep the rest

        const sCenter = {
            x: src.rect.x + src.rect.width / 2,
            y: src.rect.y + src.rect.height / 2,
        }
        const dCenter = {
            x: dst.rect.x + dst.rect.width / 2,
            y: dst.rect.y + dst.rect.height / 2,
        }
        const dir = { x: dCenter.x - sCenter.x, y: dCenter.y - sCenter.y }
        const start = boundaryPoint(src.rect, dir)
        const end = boundaryPoint(dst.rect, { x: -dir.x, y: -dir.y })
        const points: [number, number][] = [[0, 0]]
        for (const wp of edge.waypoints) {
            points.push([wp.x - start.x, wp.y - start.y])
        }
        points.push([end.x - start.x, end.y - start.y])
        specs.push({
            type: "arrow",
            x: start.x,
            y: start.y,
            points,
            id: edge.id || undefined,
        })

        if (edge.label) {
            // standalone text near the arrow midpoint
            const mid = points[Math.floor(points.length / 2)]
            specs.push({
                type: "text",
                x: start.x + mid[0] + 8,
                y: start.y + mid[1] - 12,
                text: edge.label,
            })
        }
    }

    return specs.length > 0 ? specs : null
}

/**
 * Full pipeline: draw.io XML → full Excalidraw elements (ready for the
 * Excalidraw canvas). Returns null when anything in the chain fails — the
 * caller then falls back to the existing mode-guard error.
 */
export function convertDrawioXmlToElements(
    xml: string | undefined | null,
): ConvertedElement[] | null {
    const spec = drawioXmlToSpec(xml)
    if (!spec) return null
    return convertSpecToElements(spec)
}
