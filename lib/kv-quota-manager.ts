// Cloudflare KV-backed quota tracking for the Workers deployment.
//
// Same call contract as lib/dynamo-quota-manager.ts, but stores daily
// counters in a KV namespace binding (QUOTA_KV) so the free online demo can
// cap requests/day without any AWS account. Enabled via
// QUOTA_PROVIDER=kv (see wrangler.jsonc vars).
//
// Semantics for the public demo quota:
// - Only the daily *request* limit is enforced (tokens/TPM are ignored);
//   that is the intended abuse guard for the free-tier test entry.
// - Counters are keyed per user per day with a 48h TTL so they expire
//   automatically.
// - Fail-open on any storage error: quota is anti-abuse, not billing.

export interface QuotaLimits {
    requests: number
    tokens: number
    tpm: number
}

export interface QuotaCheckResult {
    allowed: boolean
    error?: string
    type?: "request" | "token" | "tpm"
    used?: number
    limit?: number
}

type KVNamespaceLike = {
    get: (key: string) => Promise<string | null>
    put: (
        key: string,
        value: string,
        opts?: { expirationTtl?: number },
    ) => Promise<void>
}

// Timezone for daily quota reset. Read lazily: on Cloudflare Workers the
// env polyfill is populated per request, so module-scope process.env reads
// (e.g. `const X = process.env.Y`) see an empty object at import time.
let cachedTimezone: string | undefined

function getQuotaTimezone(): string {
    if (cachedTimezone) return cachedTimezone
    const tz = process.env.QUOTA_TIMEZONE || "UTC"
    try {
        new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date())
        cachedTimezone = tz
    } catch {
        console.warn(`[quota-kv] Invalid QUOTA_TIMEZONE "${tz}", using UTC`)
        cachedTimezone = "UTC"
    }
    return cachedTimezone
}

function getTodayInTimezone(): string {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: getQuotaTimezone(),
    }).format(new Date())
}

let cachedKv: KVNamespaceLike | undefined

async function getKvNamespace(): Promise<KVNamespaceLike | null> {
    if (cachedKv) return cachedKv
    try {
        // Dynamic import: @opennextjs/cloudflare only exists in the CF build
        const { getCloudflareContext } = await import("@opennextjs/cloudflare")
        const { env } = getCloudflareContext() as unknown as {
            env: Record<string, unknown>
        }
        // Cache only successful lookups: a missing binding at cold start
        // should not be pinned for the isolate lifetime.
        cachedKv = (env.QUOTA_KV as KVNamespaceLike) ?? undefined
        return cachedKv ?? null
    } catch {
        // Not running on Cloudflare Workers (local dev / Electron / tests)
        return null
    }
}

// Keys expire 48h after last write — well past the daily window,
// and within KV's minimum granularity concerns.
const KEY_TTL_SECONDS = 60 * 60 * 48

/**
 * Check the daily request quota and increment the counter.
 * Read-modify-write is eventually consistent in KV; occasional off-by-one
 * under parallel requests is acceptable for an abuse guard.
 */
export async function checkAndIncrementRequest(
    userId: string,
    limits: QuotaLimits,
): Promise<QuotaCheckResult> {
    const kv = await getKvNamespace()
    if (!kv) {
        return { allowed: true }
    }

    const key = `req:${userId}:${getTodayInTimezone()}`

    try {
        const current = Number((await kv.get(key)) ?? "0") || 0

        if (limits.requests > 0 && current >= limits.requests) {
            return {
                allowed: false,
                type: "request",
                error: "Daily request limit exceeded",
                used: current,
                limit: limits.requests,
            }
        }

        await kv.put(key, String(current + 1), {
            expirationTtl: KEY_TTL_SECONDS,
        })

        return { allowed: true }
    } catch (e: any) {
        console.error(
            `[quota-kv] KV error (fail-open), user prefix: ${userId.slice(0, 8)}..., error: ${e?.message}`,
        )
        return { allowed: true }
    }
}

/**
 * Token accounting is intentionally a no-op for the KV backend: the online
 * demo is limited by requests/day, which is enforced in
 * checkAndIncrementRequest.
 */
export async function recordTokenUsage(): Promise<void> {}
