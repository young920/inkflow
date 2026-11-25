// Quota backend selector used by API routes.
//
// Two opt-in backends:
// - DynamoDB (DYNAMODB_QUOTA_TABLE set)  — original AWS deployments
// - Cloudflare KV (QUOTA_PROVIDER=kv + QUOTA_KV binding) — Workers demo tier
//
// If neither is configured (e.g. local dev, Electron desktop, OSS users with
// their own API key), quota tracking is disabled entirely.

import * as dynamo from "./dynamo-quota-manager"
import type { QuotaCheckResult, QuotaLimits } from "./kv-quota-manager"
import * as kv from "./kv-quota-manager"

const kvEnabled = process.env.QUOTA_PROVIDER === "kv"

export function isQuotaEnabled(): boolean {
    return dynamo.isQuotaEnabled() || kvEnabled
}

export async function checkAndIncrementRequest(
    userId: string,
    limits: QuotaLimits,
): Promise<QuotaCheckResult> {
    if (dynamo.isQuotaEnabled()) {
        return dynamo.checkAndIncrementRequest(userId, limits)
    }
    if (kvEnabled) {
        return kv.checkAndIncrementRequest(userId, limits)
    }
    return { allowed: true }
}

export async function recordTokenUsage(
    userId: string,
    tokens: number,
): Promise<void> {
    if (dynamo.isQuotaEnabled()) {
        return dynamo.recordTokenUsage(userId, tokens)
    }
    // KV backend enforces requests/day only; nothing to record.
}
