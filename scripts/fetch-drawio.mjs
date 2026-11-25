#!/usr/bin/env node

/**
 * Download the draw.io webapp into `public/drawio/` so the Electron app can
 * render its canvas without reaching the CDN.
 *
 * Why this exists: `app/[lang]/page.tsx` probes `/drawio/index.html` and uses it
 * when present, otherwise falls back to `https://embed.diagrams.net`. The
 * fallback keeps the canvas working, but it makes a desktop app depend on a
 * third-party CDN — a poor trade for users behind networks where that host is
 * slow or blocked (the offline-desktop premise, and the reason this repo
 * gitignores `public/drawio/` instead of vendoring ~35 MB of third-party code).
 *
 * Source: the official `draw.war` release artifact from jgraph/drawio. The war
 * is a zip whose `webapp/` directory is the complete static webapp.
 *
 * Usage:
 *   node scripts/fetch-drawio.mjs [--force]
 *
 * Env:
 *   DRAWIO_VERSION  pin a release tag, e.g. "v28.1.2" (default: latest)
 *   DRAWIO_WAR_URL  override the artifact URL entirely
 *
 * Exit code is always 0. A failure here must not break `npm run dist:win` —
 * the CDN fallback in page.tsx still yields a working canvas, so this step
 * only decides whether that fallback is needed.
 */

import { execFileSync } from "node:child_process"
import {
    cpSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    rmSync,
    statSync,
    writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const rootDir = join(fileURLToPath(new URL(".", import.meta.url)), "..")
const targetDir = join(rootDir, "public", "drawio")
const force = process.argv.includes("--force")

const RELEASE_BASE = "https://github.com/jgraph/drawio/releases"

function artifactUrl() {
    if (process.env.DRAWIO_WAR_URL) return process.env.DRAWIO_WAR_URL
    const version = process.env.DRAWIO_VERSION?.trim()
    // `releases/latest/download/<asset>` follows the newest release without an
    // API call, so this works unauthenticated and without a rate limit.
    const tag = version
        ? version.startsWith("v")
            ? version
            : `v${version}`
        : "latest"
    return `${RELEASE_BASE}/${tag}/download/draw.war`
}

function fail(message) {
    console.warn(`[fetch-drawio] WARN: ${message}`)
    console.warn(
        "[fetch-drawio] continuing without the offline bundle — the canvas will use the embed.diagrams.net CDN.",
    )
    process.exit(0)
}

if (existsSync(join(targetDir, "index.html")) && !force) {
    console.log(
        "[fetch-drawio] public/drawio/index.html already present — skipping (use --force to re-download)",
    )
    process.exit(0)
}

const url = artifactUrl()
const workDir = mkdtempSync(join(tmpdir(), "drawio-"))
const warPath = join(workDir, "draw.war")
const extractDir = join(workDir, "extracted")

try {
    console.log(`[fetch-drawio] downloading ${url}`)
    const response = await fetch(url, { redirect: "follow" })
    if (!response.ok) {
        fail(`download returned HTTP ${response.status} ${response.statusText}`)
    }
    if (!response.body) {
        fail("download returned an empty body")
    }

    mkdirSync(extractDir, { recursive: true })
    await writeStream(response.body, warPath)
    const sizeMb = (statSync(warPath).size / 1024 / 1024).toFixed(1)
    console.log(`[fetch-drawio] downloaded ${sizeMb} MB`)

    console.log("[fetch-drawio] extracting webapp ...")
    // The war is a zip; Windows ships no unzip, but PowerShell does.
    execFileSync(
        "powershell",
        [
            "-NoProfile",
            "-Command",
            `Expand-Archive -LiteralPath '${warPath}' -DestinationPath '${extractDir}' -Force`,
        ],
        { stdio: "pipe" },
    )

    // The webapp is the archive root in current releases; older ones nest it
    // under `webapp/`. Accept either so a pinned DRAWIO_VERSION keeps working.
    const sourceDir = existsSync(join(extractDir, "webapp", "index.html"))
        ? join(extractDir, "webapp")
        : extractDir
    if (!existsSync(join(sourceDir, "index.html"))) {
        fail(`no index.html in the archive (found: ${safeList(extractDir)})`)
    }
    if (!existsSync(join(sourceDir, "js"))) {
        fail(
            `archive has index.html but no js/ directory (found: ${safeList(sourceDir)})`,
        )
    }

    // Swap into place only after a valid extraction, so a failed run can never
    // leave a half-populated public/drawio behind for the next build to ship.
    // cpSync rather than rename: the download lands in the OS temp dir, which
    // is routinely on a different volume than the project (EXDEV).
    rmSync(targetDir, { recursive: true, force: true })
    mkdirSync(join(rootDir, "public"), { recursive: true })
    cpSync(sourceDir, targetDir, { recursive: true })

    // Java war scaffolding — no browser ever requests these.
    for (const scaffolding of ["META-INF", "WEB-INF"]) {
        rmSync(join(targetDir, scaffolding), { recursive: true, force: true })
    }

    console.log(`[fetch-drawio] installed into public/drawio/`)
    console.log(
        `[fetch-drawio] offline canvas ready (${dirSizeMb(targetDir)} MB)`,
    )
} catch (error) {
    fail(`${error instanceof Error ? error.message : String(error)}`)
} finally {
    rmSync(workDir, { recursive: true, force: true })
}

async function writeStream(body, dest) {
    const chunks = []
    for await (const chunk of body) {
        chunks.push(chunk instanceof Uint8Array ? chunk : Buffer.from(chunk))
    }
    writeFileSync(dest, Buffer.concat(chunks))
}

function safeList(dir) {
    try {
        return readdirSync(dir).slice(0, 8)
    } catch {
        return []
    }
}

function dirSizeMb(dir) {
    let total = 0
    const walk = (current) => {
        for (const entry of readdirSync(current, { withFileTypes: true })) {
            const full = join(current, entry.name)
            if (entry.isDirectory()) walk(full)
            else total += statSync(full).size
        }
    }
    walk(dir)
    return (total / 1024 / 1024).toFixed(1)
}
