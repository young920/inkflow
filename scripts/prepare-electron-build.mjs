#!/usr/bin/env node

/**
 * Prepare standalone directory for Electron packaging
 * Copies the Next.js standalone output to a temp directory
 * that electron-builder can properly include
 */

import {
    copyFileSync,
    existsSync,
    lstatSync,
    mkdirSync,
    readdirSync,
    rmSync,
    statSync,
} from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = fileURLToPath(new URL(".", import.meta.url))
const rootDir = join(__dirname, "..")

/**
 * Copy directory recursively, converting symlinks to regular files/directories.
 * This is needed because cpSync with dereference:true does NOT convert symlinks.
 * macOS codesign fails if bundle contains symlinks pointing outside the bundle.
 */
function copyDereferenced(src, dst) {
    const lstat = lstatSync(src)

    if (lstat.isSymbolicLink()) {
        // Follow symlink and check what it points to
        const stat = statSync(src)
        if (stat.isDirectory()) {
            // Symlink to directory: recursively copy the directory contents
            mkdirSync(dst, { recursive: true })
            for (const entry of readdirSync(src)) {
                copyDereferenced(join(src, entry), join(dst, entry))
            }
        } else {
            // Symlink to file: copy the actual file content
            mkdirSync(join(dst, ".."), { recursive: true })
            copyFileSync(src, dst)
        }
    } else if (lstat.isDirectory()) {
        mkdirSync(dst, { recursive: true })
        for (const entry of readdirSync(src)) {
            copyDereferenced(join(src, entry), join(dst, entry))
        }
    } else {
        mkdirSync(join(dst, ".."), { recursive: true })
        copyFileSync(src, dst)
    }
}

const standaloneDir = join(rootDir, ".next", "standalone")
const staticDir = join(rootDir, ".next", "static")
const targetDir = join(rootDir, "electron-standalone")

/**
 * Top-level entries of the standalone output that must NOT reach the Electron
 * payload.
 *
 * Next.js' file tracing copies the whole project tree into `.next/standalone`,
 * which includes `release/` (the previous electron-builder output, ~900 MB) and
 * `electron-standalone/` (this script's own staging directory). Shipping them
 * is doubly bad:
 *   - `release/win-unpacked/*.exe` nested inside `resources/standalone/` makes
 *     electron-builder's code-sign walk recurse into a full copy of the app,
 *     which also re-triggers its winCodeSign tool download.
 *   - `electron-standalone/` nests itself, so every build makes the next one
 *     bigger.
 * The rest are dev-only files that the runtime never reads.
 */
const SKIP_ENTRIES = new Set([
    "release",
    "electron-standalone",
    ".git",
    "coverage",
    "dist-electron",
    "CLAUDE.md",
    "README.md",
    "LICENSE",
    "Dockerfile",
    "docker-compose.yml",
    "biome.json",
    "components.json",
    "edgeone.json",
    "vercel.json",
    "opencode.json",
    "ai-models.json",
    "env.example",
    "package-lock.json",
    "playwright.config.ts",
    "vitest.config.mts",
    "tsconfig.tsbuildinfo",
    ".spec-workflow",
    ".claude",
    ".playwright-mcp",
])

console.log("Preparing Electron build...")

// Clean target directory
if (existsSync(targetDir)) {
    console.log("Cleaning previous build...")
    rmSync(targetDir, { recursive: true })
}

// Create target directory
mkdirSync(targetDir, { recursive: true })

// Copy standalone (includes node_modules), skipping build output and this
// script's own staging directory so the payload cannot nest itself.
console.log("Copying standalone directory...")
for (const entry of readdirSync(standaloneDir)) {
    if (SKIP_ENTRIES.has(entry)) {
        console.log(`  skipping ${entry}`)
        continue
    }
    copyDereferenced(join(standaloneDir, entry), join(targetDir, entry))
}

// Copy static files
console.log("Copying static files...")
const targetStaticDir = join(targetDir, ".next", "static")
copyDereferenced(staticDir, targetStaticDir)

// Copy public folder (required for favicon-white.svg and other assets)
console.log("Copying public folder...")
const publicDir = join(rootDir, "public")
const targetPublicDir = join(targetDir, "public")
if (existsSync(publicDir)) {
    copyDereferenced(publicDir, targetPublicDir)
}

console.log("Done! Files prepared in electron-standalone/")
