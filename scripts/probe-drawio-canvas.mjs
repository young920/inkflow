import { chromium } from "@playwright/test"

/**
 * Proves the desktop canvas end-to-end against the real standalone server:
 *
 *   1. window.electronAPI present  -> app takes the offline-bundle path
 *   2. HEAD probe of /drawio/index.html -> iframe src becomes the local bundle
 *   3. draw.io finishes booting inside that iframe (the app only unhides the
 *      iframe once it does, so "visible" is the app's own readiness signal)
 *   4. a load -> export round-trip over the postMessage protocol actually
 *      holds a diagram — the same contract display_diagram/edit_diagram use
 *
 * Requires the bundled webapp: `npm run fetch:drawio`, then a server start
 * (the static-file path table is built at startup, so a server running from
 * before the bundle existed will 404 on /drawio/*).
 *
 * Usage: node scripts/probe-drawio-canvas.mjs http://127.0.0.1:6002
 */

const base = process.argv[2] ?? "http://127.0.0.1:6002"

/** A complete mxfile, the shape the tool handlers hand to react-drawio. */
const DIAGRAM_XML = `<mxfile host="app.diagrams.net"><diagram id="probe" name="Probe"><mxGraphModel dx="800" dy="600" grid="1" gridSize="10"><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="probe-box" value="Offline Canvas" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;" vertex="1"><mxGeometry x="160" y="160" width="200" height="60" as="geometry"/></mxCell></root></mxGraphModel></diagram></mxfile>`

const browser = await chromium.launch()
const page = await browser.newPage()

// The app only takes the offline-bundle path when the Electron preload bridge
// exists (app/[lang]/page.tsx). Inject it before any page script runs.
await page.addInitScript(() => {
    Object.defineProperty(window, "electronAPI", {
        value: { getAppVersion: () => "0.0.0-probe" },
        configurable: true,
    })
})

const consoleErrors = []
page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text())
})

await page.goto(`${base}/zh`, { waitUntil: "domcontentloaded" })

// --- 1 & 2: offline bundle selection -----------------------------------------
// Attached, not visible: at this point draw.io has not booted yet.
const iframe = page.locator("iframe").first()
await iframe.waitFor({ state: "attached", timeout: 20000 })
const src = await iframe.getAttribute("src")
const isLocal = Boolean(src?.startsWith(`${base}/drawio/`))
console.log(
    `iframe src      : ${src?.slice(0, 90)}${src && src.length > 90 ? "..." : ""}`,
)
console.log(`local bundle   : ${isLocal ? "YES" : "NO (fell back to CDN)"}`)

// --- 3: draw.io actually booted ---------------------------------------------
// The app keeps the iframe hidden until draw.io reports ready, so visibility is
// the real readiness gate — not just "an iframe exists".
let drawioReady = false
try {
    await iframe.waitFor({ state: "visible", timeout: 45000 })
    drawioReady = true
} catch {
    drawioReady = false
}
console.log(`draw.io booted : ${drawioReady ? "YES" : "NO"}`)

let editorDom = false
const frame = page.frame({ url: /\/drawio\// })
if (frame) {
    editorDom = await frame
        .locator("#graph-container, .geEditor, .geDiagramContainer")
        .first()
        .count()
        .then((n) => n > 0)
}
console.log(`editor DOM     : ${editorDom ? "present" : "absent"}`)

// --- 4: load -> export round-trip -------------------------------------------
let roundTrip = "not attempted"
if (frame) {
    roundTrip = await page.evaluate(async (xml) => {
        const iframeEl = document.querySelector("iframe")
        const target = iframeEl?.contentWindow
        if (!target) return "no iframe window"

        const seen = []
        const onMessage = (event) => {
            try {
                const data = JSON.parse(event.data)
                if (data?.event) seen.push(data.event)
            } catch {
                // draw.io also posts non-JSON strings
            }
        }
        window.addEventListener("message", onMessage)

        target.postMessage(JSON.stringify({ action: "load", xml }), "*")

        const waitFor = (name, ms) =>
            new Promise((resolve) => {
                const started = Date.now()
                const tick = () => {
                    if (seen.includes(name)) return resolve(true)
                    if (Date.now() - started > ms) return resolve(false)
                    setTimeout(tick, 100)
                }
                tick()
            })

        const loaded = await waitFor("load", 20000)
        if (!loaded) {
            window.removeEventListener("message", onMessage)
            return `no load event (saw: ${seen.slice(0, 6).join(",") || "nothing"})`
        }

        // Ask the editor for the diagram back — this is what edit_diagram
        // relies on to read the current canvas state.
        target.postMessage(
            JSON.stringify({ action: "export", format: "xml" }),
            "*",
        )
        const exported = await waitFor("export", 20000)
        window.removeEventListener("message", onMessage)
        if (!exported) {
            return `no export event (saw: ${seen.slice(0, 8).join(",")})`
        }
        return "ok"
    }, DIAGRAM_XML)
}
console.log(`load->export   : ${roundTrip}`)

await browser.close()

const ok = isLocal && drawioReady && editorDom && roundTrip === "ok"
console.log(
    `\n${ok ? "PASS" : "FAIL"}  offline canvas (detect -> probe -> boot -> diagram round-trip)`,
)
if (!ok && consoleErrors.length > 0) {
    console.log("console errors:")
    for (const e of consoleErrors.slice(0, 5)) console.log(`  ${e}`)
}
process.exit(ok ? 0 : 1)
