#!/usr/bin/env node

/**
 * Pre-populate electron-builder's winCodeSign cache on Windows.
 *
 * Why this exists
 * ---------------
 * `winPackager.js` stamps version info and the icon onto every .exe by shelling
 * out to app-builder.exe, which resolves `rcedit` like this:
 *
 *   DownloadWinCodeSign() -> DownloadArtifact("winCodeSign-2.6.0", <github url>, …)
 *   CheckCache(<cache>/winCodeSign/winCodeSign-2.6.0)  // dir exists? use it
 *                                                     // else: download + unpack
 *
 * `ELECTRON_BUILDER_RCEDIT_PATH` is NOT consulted on this path — it is only used
 * when app-builder runs under wine — so pointing it at a local copy does not
 * stop the download. The download itself fails behind proxies that block or
 * throttle github.com release assets, and 7-Zip then aborts the whole build.
 *
 * What this script does
 * ---------------------
 * Unpacks the winCodeSign toolchain once into the exact cache directory
 * app-builder checks, so the download is skipped entirely. Idempotent.
 *
 * Best-effort by design: on a machine with a working network the cache is empty
 * and app-builder can fetch the tool itself, so a failure here only warns and
 * lets the build continue.
 */

import { spawnSync } from "node:child_process"
import { createWriteStream } from "node:fs"
import { mkdir, readdir, rm, stat } from "node:fs/promises"
import { createRequire } from "node:module"
import { homedir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const WINCODESIGN_VERSION = "2.6.0"
const ARTIFACT_NAME = `winCodeSign-${WINCODESIGN_VERSION}`
const ARCHIVE_URL = `https://github.com/electron-userland/electron-builder-binaries/releases/download/${ARTIFACT_NAME}/${ARTIFACT_NAME}.7z`

const here = dirname(fileURLToPath(import.meta.url))
const rootDir = join(here, "..")

/** Mirrors app-builder's GetCacheDirectory("electron-builder", "ELECTRON_BUILDER_CACHE"). */
function resolveCacheDir() {
    const override = process.env.ELECTRON_BUILDER_CACHE?.trim()
    if (override) return override
    const localAppData = process.env.LOCALAPPDATA?.trim()
    if (localAppData) return join(localAppData, "electron-builder", "Cache")
    return join(homedir(), ".cache", "electron-builder")
}

const cacheDir = resolveCacheDir()
const targetDir = join(cacheDir, "winCodeSign", ARTIFACT_NAME)
const archivePath = join(cacheDir, "winCodeSign", `${ARTIFACT_NAME}.7z`)

const require = createRequire(join(rootDir, "package.json"))
const SEVEN_ZA = require("7zip-bin").path7za

async function exists(path) {
    try {
        await stat(path)
        return true
    } catch {
        return false
    }
}

/**
 * The winCodeSign archive contains two Darwin-only symlinks. Creating symlinks
 * on Windows needs SeCreateSymbolicLinkPrivilege (elevated shell or Developer
 * Mode), so 7-Zip exits non-zero even though every file Windows needs was
 * extracted. Those are the only errors we tolerate.
 */
function extract7z(archive, outDir) {
    const result = spawnSync(
        SEVEN_ZA,
        ["x", "-y", "-snld", "-bd", archive, `-o${outDir}`],
        { encoding: "utf8" },
    )
    const output = `${result.stdout ?? ""}${result.stderr ?? ""}`
    if (output.trim()) process.stdout.write(output)

    if (result.status === 0) return

    const errors = output
        .split(/\r?\n/)
        .filter((line) => line.startsWith("ERROR"))
    const onlySymlinkErrors =
        errors.length > 0 &&
        errors.every((line) => line.includes("Cannot create symbolic link"))

    if (!onlySymlinkErrors) {
        throw new Error(
            `Failed to unpack winCodeSign (7-Zip exit ${result.status}).`,
        )
    }
    console.log(
        `[win-tools] ignored ${errors.length} symlink error(s) — Darwin-only entries, unused on Windows`,
    )
}

/** Reuse the archive electron-builder already downloaded, when present. */
async function findCachedArchive() {
    const cacheRoot = join(cacheDir, "winCodeSign")
    try {
        const entries = await readdir(cacheRoot)
        const archives = entries
            .filter((name) => name.endsWith(".7z"))
            .map((name) => join(cacheRoot, name))
            .sort()
        for (const archive of archives) {
            if (await exists(archive)) return archive
        }
    } catch {
        // Nothing cached yet.
    }
    return null
}

async function download(url, dest) {
    console.log(`[win-tools] downloading ${url}`)
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Download failed: HTTP ${response.status}`)
    }
    await mkdir(dirname(dest), { recursive: true })
    const file = createWriteStream(dest)
    const buffer = Buffer.from(await response.arrayBuffer())
    await new Promise((resolve, reject) => {
        file.on("error", reject)
        file.on("finish", resolve)
        file.end(buffer)
    })
}

async function main() {
    if (await exists(join(targetDir, "rcedit-x64.exe"))) {
        console.log(`[win-tools] cache already populated: ${targetDir}`)
        return
    }

    // A partially-created directory would make app-builder skip the download and
    // then fail on the missing executable, so start from a clean slate.
    await rm(targetDir, { recursive: true, force: true })

    let source = await findCachedArchive()
    if (source) {
        console.log(`[win-tools] reusing cached archive ${source}`)
    } else {
        try {
            await download(ARCHIVE_URL, archivePath)
            source = archivePath
        } catch (error) {
            console.warn(
                `[win-tools] could not obtain winCodeSign (${error.message}); ` +
                    "letting electron-builder fetch it — it may work from your network.",
            )
            return
        }
    }

    await mkdir(targetDir, { recursive: true })
    await extract7z(source, targetDir)

    if (!(await exists(join(targetDir, "rcedit-x64.exe")))) {
        throw new Error("rcedit-x64.exe missing after unpacking winCodeSign")
    }
    console.log(`[win-tools] ready: ${targetDir}`)
}

main().catch((error) => {
    console.warn(`[win-tools] ${error.message}`)
    console.warn(
        "[win-tools] continuing — electron-builder will try its own download",
    )
})
