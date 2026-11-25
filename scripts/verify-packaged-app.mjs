#!/usr/bin/env node

/**
 * Smoke-test a packaged (win-unpacked) build of the desktop app.
 *
 * Launches the executable, discovers the port the bundled Next.js standalone
 * server picked, then asserts the things a user actually depends on:
 *   1. the localized UI renders (HTTP 200 + zh copy)
 *   2. /api/config responds (the AI provider/model wiring is reachable)
 *   3. the diagram-design knowledge assets ship inside the app — the style guide
 *      plus every per-type guide the `get_diagram_type_guide` tool serves over
 *      HTTP, each checked for real design content (palette + structure)
 *
 * Usage: node scripts/verify-packaged-app.mjs [path-to-exe]
 * Exits non-zero with a report on the first failed assertion.
 */

import { execSync, spawn } from "node:child_process"
import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const rootDir = join(fileURLToPath(new URL(".", import.meta.url)), "..")
const exePath =
    process.argv[2] ??
    join(rootDir, "release", "win-unpacked", "Next AI Draw.io.exe")

/**
 * Every TCP port currently in the LISTEN state.
 *
 * Note: no `-p tcp` filter — the standalone server binds `localhost`, which
 * resolves to `::1` on this machine, so its listener only shows up in the
 * TCPv6 section. Filtering to IPv4 silently hides it.
 */
function listeningPorts() {
    const out = execSync("netstat -ano", { encoding: "utf8" })
    const ports = new Set()
    for (const line of out.split(/\r?\n/)) {
        if (!line.includes("LISTENING")) continue
        const match = line.trim().match(/^TCP[v6]?\s+\S+:(\d+)\s/)
        if (match) ports.add(Number(match[1]))
    }
    return ports
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

async function findServerPort(before) {
    for (let attempt = 0; attempt < 60; attempt++) {
        await sleep(1000)
        const fresh = [...listeningPorts()].filter((port) => !before.has(port))
        for (const port of fresh) {
            for (const host of ["localhost", "127.0.0.1"]) {
                try {
                    const response = await fetch(`http://${host}:${port}/zh`, {
                        signal: AbortSignal.timeout(2000),
                    })
                    if (response.status === 200 || response.status === 307) {
                        return { port, host, status: response.status }
                    }
                } catch {
                    // Not our server (or not up yet) — keep scanning.
                }
            }
        }
    }
    return null
}

async function check(label, url, verify) {
    try {
        const response = await fetch(url, {
            signal: AbortSignal.timeout(15000),
        })
        const body = await response.text()
        const detail = verify ? verify(response, body) : null
        const ok =
            response.status === 200 && (detail === null || detail.ok !== false)
        console.log(
            `${ok ? "PASS" : "FAIL"}  ${label}  [${response.status}] ${detail?.note ?? ""}`,
        )
        return ok
    } catch (error) {
        console.log(`FAIL  ${label}  [${error.message}]`)
        return false
    }
}

/**
 * The `get_diagram_type_guide` tool reads these files over HTTP (the Workers
 * runtime has no filesystem), so a guide that is missing from the packaged
 * `public/` is a silently degraded AI answer. Check them all, and check that
 * each one actually contains design guidance — a 200 serving an HTML error page
 * or a stub would pass a naive status-only assertion.
 */
function diagramTypeGuides() {
    const dir = join(rootDir, "public", "docs", "diagram-design", "types")
    if (!existsSync(dir)) return []
    return readdirSync(dir)
        .filter((name) => name.endsWith(".md"))
        .sort()
}

/** A guide is useful only if it carries a palette and structure, not just prose. */
function guideIsSubstantive(body) {
    const hasHeadings = /^#{1,4}\s+\S/m.test(body)
    const hexColors = body.match(/#[0-9a-fA-F]{6}\b/g) ?? []
    return hasHeadings && hexColors.length >= 5 && body.length > 1000
}

if (!existsSync(exePath)) {
    console.error(`executable not found: ${exePath}`)
    process.exit(1)
}

console.log(`[verify] launching ${exePath}`)
const before = listeningPorts()
const child = spawn(exePath, [], { detached: true, stdio: "ignore" })
child.unref()

const server = await findServerPort(before)
if (!server) {
    console.error("[verify] FAIL: no local Next.js server came up within 60s")
    process.exit(1)
}
console.log(`[verify] standalone server listening on port ${server.port}`)

const base = `http://${server.host}:${server.port}`
const guides = diagramTypeGuides()
console.log(`[verify] checking ${guides.length} diagram-design type guides`)

const results = [
    await check("localized UI /zh", `${base}/zh`, (_res, body) => ({
        ok: body.includes("<html") && body.length > 2000,
        note: `${body.length} bytes`,
    })),
    await check("api/config", `${base}/api/config`, (_res, body) => ({
        ok: body.trim().startsWith("{"),
        note: body.slice(0, 120),
    })),
    await check(
        "diagram-design style guide asset",
        `${base}/docs/diagram-design/style-guide.md`,
        (_res, body) => ({
            ok: body.length > 500 && !body.includes("<!DOCTYPE html"),
            note: `${body.length} bytes`,
        }),
    ),
    // The offline canvas. Without public/drawio/ the app still runs, but its
    // iframe points at embed.diagrams.net — so a green run here is what
    // distinguishes an offline desktop app from one that needs the CDN.
    // draw.io's index.html is only ~4 KB and pulls in js/ dynamically, so check
    // the entry module too or a truncated copy would still pass. (js/main.js is
    // a 447-byte legacy stub; index.html loads js/bootstrap.js.)
    await check(
        "offline draw.io canvas entry",
        `${base}/drawio/index.html`,
        (_res, body) => ({
            ok:
                !body.includes("<!DOCTYPE html><!--") &&
                body.includes("js/bootstrap.js"),
            note: `${body.length} bytes`,
        }),
    ),
    await check(
        "offline draw.io bootstrap module",
        `${base}/drawio/js/bootstrap.js`,
        (_res, body) => ({
            ok: body.length > 5000,
            note: `${body.length} bytes`,
        }),
    ),
]

// One assertion per guide, but only the failures are worth printing — 52 PASS
// lines would bury the checks that actually matter.
const guideResults = []
for (const name of guides) {
    const ok = await check(
        `guide ${name}`,
        `${base}/docs/diagram-design/types/${name}`,
        (_res, body) => ({
            ok: !body.includes("<!DOCTYPE html") && guideIsSubstantive(body),
            note: `${body.length} bytes`,
        }),
    )
    guideResults.push(ok)
    results.push(ok)
}

const substantive = guideResults.filter(Boolean).length
console.log(
    `[verify] knowledge base: ${substantive}/${guides.length} guides substantive`,
)

try {
    execSync(`taskkill /PID ${child.pid} /T /F`, { stdio: "ignore" })
    console.log(`[verify] stopped app (pid ${child.pid})`)
} catch {
    console.log(
        `[verify] could not stop pid ${child.pid} — close the window manually`,
    )
}

const failed = results.filter((ok) => !ok).length
console.log(
    `[verify] ${results.length - failed}/${results.length} checks passed`,
)
process.exit(failed === 0 ? 0 : 1)
