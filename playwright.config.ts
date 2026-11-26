import { defineConfig } from "@playwright/test"

export default defineConfig({
    testDir: "./tests/e2e",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    // Serial execution, even locally. Every spec boots the full offline draw.io
    // bundle (~21 MB integrate.min.js + ~11 MB app.min.js) through the dev
    // server, and all 62 specs share one 30 s iframe-visible readiness
    // timeout. Measured on this machine: CPU-count workers flake 0–6 failures
    // per run on that timeout (contention pushes draw.io boot past 30 s);
    // workers=1 has never failed. ~2.7 min beats a red run.
    workers: 1,
    reporter: process.env.CI ? [["list"], ["html"]] : "html",
    webServer: {
        command: process.env.CI ? "npm run start" : "npm run dev",
        port: process.env.CI ? 6001 : 6002,
        reuseExistingServer: !process.env.CI,
        timeout: 120 * 1000,
    },
    use: {
        baseURL: process.env.CI
            ? "http://localhost:6001"
            : "http://localhost:6002",
        trace: "on-first-retry",
    },
    projects: [
        {
            name: "chromium",
            use: { browserName: "chromium" },
        },
    ],
})
