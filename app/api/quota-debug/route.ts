// TEMPORARY diagnostic endpoint (to be removed): verifies that the online
// quota actually engages on Cloudflare Workers — env visibility at request
// time, the derived user id, the KV binding, and today's counter.
// Returns no secrets: only booleans, env var names' presence and a counter.

import { NextResponse } from "next/server"
import { getUserIdFromRequest } from "@/lib/user-id"

export async function GET(req: Request) {
    const userId = getUserIdFromRequest(req)

    let bindingPresent = false
    let counterToday: string | null = null
    let contextError: string | null = null

    try {
        const { getCloudflareContext } = await import("@opennextjs/cloudflare")
        const { env } = getCloudflareContext() as unknown as {
            env: Record<string, unknown>
        }
        const kvNamespace = env.QUOTA_KV as
            | { get: (key: string) => Promise<string | null> }
            | undefined
        bindingPresent = !!kvNamespace
        if (kvNamespace) {
            const tz = process.env.QUOTA_TIMEZONE || "UTC"
            const today = new Intl.DateTimeFormat("en-CA", {
                timeZone: tz,
            }).format(new Date())
            counterToday = await kvNamespace.get(`req:${userId}:${today}`)
        }
    } catch (e: any) {
        contextError = e?.message ?? "unknown"
    }

    return NextResponse.json({
        quotaProvider: process.env.QUOTA_PROVIDER ?? null,
        dailyRequestLimit: Number(process.env.DAILY_REQUEST_LIMIT) || 0,
        quotaTimezone: process.env.QUOTA_TIMEZONE ?? null,
        xForwardedForPresent: !!req.headers.get("x-forwarded-for"),
        cfConnectingIpPresent: !!req.headers.get("cf-connecting-ip"),
        userIdPrefix: userId.slice(0, 12),
        isAnonymous: userId === "anonymous",
        bindingPresent,
        counterToday,
        contextError,
    })
}
