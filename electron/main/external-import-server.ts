import fs from "node:fs"
import http from "node:http"
import path from "node:path"
import { app } from "electron"
import { isPortAvailable } from "./port-manager"
import { getMainWindow } from "./window-manager"

/**
 * External diagram import server.
 *
 * A loopback-only HTTP endpoint that lets external tools (the bundled MCP
 * server, scripts, other local apps) push a draw.io diagram into Inkflow.
 * The payload is forwarded to the renderer, which turns it into a regular
 * history session the user can open and edit.
 *
 * Contract:
 *   GET  /health  → { ok: true, name: "inkflow-external-import" }
 *   POST /import  → body { xml, title?, source? } → { ok: true }
 *
 * The actual port is written to <userData>/external-import-port.json so
 * clients can discover it even when the preferred port was taken.
 */

const PREFERRED_PORT = { development: 6003, production: 61338 }
const MAX_PORT_ATTEMPTS = 20
const MAX_BODY_BYTES = 4 * 1024 * 1024

let server: http.Server | null = null
let boundPort: number | null = null

function portFilePath(): string {
    return path.join(app.getPath("userData"), "external-import-port.json")
}

function writePortFile(port: number): void {
    try {
        fs.writeFileSync(
            portFilePath(),
            JSON.stringify({ port, pid: process.pid, updatedAt: Date.now() }),
        )
    } catch (error) {
        console.warn("[ExternalImport] Failed to write port file:", error)
    }
}

function removePortFile(): void {
    try {
        fs.rmSync(portFilePath(), { force: true })
    } catch {
        // best-effort cleanup
    }
}

function sendJson(
    res: http.ServerResponse,
    status: number,
    body: Record<string, unknown>,
): void {
    const json = JSON.stringify(body)
    res.writeHead(status, { "Content-Type": "application/json" })
    res.end(json)
}

function readBody(req: http.IncomingMessage): Promise<string> {
    return new Promise((resolve, reject) => {
        const chunks: Buffer[] = []
        let size = 0
        req.on("data", (chunk: Buffer) => {
            size += chunk.length
            if (size > MAX_BODY_BYTES) {
                reject(new Error("Body too large"))
                req.destroy()
                return
            }
            chunks.push(chunk)
        })
        req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")))
        req.on("error", reject)
    })
}

async function handleImport(
    req: http.IncomingMessage,
    res: http.ServerResponse,
): Promise<void> {
    let body: unknown
    try {
        body = JSON.parse(await readBody(req))
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Invalid JSON body"
        sendJson(res, 400, { ok: false, error: message })
        return
    }

    // Light structural check here; the renderer re-validates with the shared
    // lib/external-import rules before anything is persisted.
    const { xml, title, source } = (body ?? {}) as Record<string, unknown>
    if (
        typeof xml !== "string" ||
        xml.trim().length === 0 ||
        !xml.includes("<mxGraphModel")
    ) {
        sendJson(res, 400, {
            ok: false,
            error: "xml is required and must be an mxGraphModel document",
        })
        return
    }

    const mainWindow = getMainWindow()
    if (!mainWindow || mainWindow.isDestroyed()) {
        sendJson(res, 503, { ok: false, error: "App window is not available" })
        return
    }

    mainWindow.webContents.send("external-diagram-import", {
        xml,
        title: typeof title === "string" ? title : undefined,
        source: typeof source === "string" ? source : undefined,
    })

    // Surface the app so the user sees the imported diagram right away
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()

    sendJson(res, 200, { ok: true })
}

export async function startExternalImportServer(): Promise<number | null> {
    if (server) return boundPort

    const preferred = app.isPackaged
        ? PREFERRED_PORT.production
        : PREFERRED_PORT.development

    let port: number | null = null
    for (let attempt = 0; attempt <= MAX_PORT_ATTEMPTS; attempt++) {
        const candidate = preferred + attempt
        if (await isPortAvailable(candidate)) {
            port = candidate
            break
        }
    }
    if (port === null) {
        console.warn(
            "[ExternalImport] No available port — external import disabled",
        )
        return null
    }

    server = http.createServer((req, res) => {
        if (req.method === "GET" && req.url === "/health") {
            sendJson(res, 200, { ok: true, name: "inkflow-external-import" })
            return
        }
        if (req.method === "POST" && req.url === "/import") {
            handleImport(req, res).catch((error) => {
                console.error("[ExternalImport] Import failed:", error)
                if (!res.headersSent) {
                    sendJson(res, 500, { ok: false, error: "Internal error" })
                }
            })
            return
        }
        sendJson(res, 404, { ok: false, error: "Not found" })
    })

    // Loopback only — this endpoint must never be reachable from the network
    server.listen(port, "127.0.0.1")
    boundPort = port
    writePortFile(port)
    console.log(`[ExternalImport] Listening on http://127.0.0.1:${port}`)
    return port
}

export function stopExternalImportServer(): void {
    if (server) {
        server.close()
        server = null
        boundPort = null
    }
    removePortFile()
}

export function getExternalImportPort(): number | null {
    return boundPort
}
