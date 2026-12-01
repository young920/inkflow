// Model fallback chain: pure helpers shared by the client (chain building,
// header serialization) and the server route (header parsing, retry loop).
//
// Scope: the server only switches models when the selected model fails
// BEFORE its first response chunk. Once any content chunk has been streamed
// to the client, failures are surfaced transparently and no switch happens.

import { APICallError, LoadAPIKeyError } from "ai"
import { findModelById, type MultiModelConfig } from "@/lib/types/model-config"

// One fallback candidate: the aggregate of credentials the client would
// otherwise send as individual x-ai-* headers. Server entries ("server:...")
// carry only selectedModelId — the key is resolved server-side from env.
export interface FallbackEntry {
    selectedModelId?: string
    aiProvider?: string
    aiBaseUrl?: string
    aiApiKey?: string
    aiModel?: string
    awsAccessKeyId?: string
    awsSecretAccessKey?: string
    awsRegion?: string
    awsSessionToken?: string
    vertexApiKey?: string
}

export const MAX_FALLBACK_MODELS = 3
// Primary + up to MAX_FALLBACK_MODELS backups
export const MAX_FALLBACK_CANDIDATES = MAX_FALLBACK_MODELS + 1

export const FALLBACK_CHAIN_HEADER = "x-fallback-chain"

function isValidEntry(entry: unknown): entry is FallbackEntry {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
        return false
    }
    const e = entry as Record<string, unknown>
    const hasModel = typeof e.aiModel === "string" && e.aiModel.length > 0
    const isServer =
        typeof e.selectedModelId === "string" &&
        e.selectedModelId.startsWith("server:")
    return hasModel || isServer
}

function str(value: unknown): string | undefined {
    return typeof value === "string" && value.length > 0 ? value : undefined
}

function entryKey(entry: FallbackEntry): string {
    return entry.selectedModelId || `${entry.aiProvider}:${entry.aiModel}`
}

/**
 * Resolve the ordered fallback entries from the stored multi-model config.
 * Excludes the selected model, dedupes, and caps at MAX_FALLBACK_MODELS.
 */
export function buildFallbackEntries(
    config: MultiModelConfig,
): FallbackEntry[] {
    const ids = config.fallbackModelIds ?? []
    const selected = config.selectedModelId
    const entries: FallbackEntry[] = []
    const seen = new Set<string>()
    if (selected) seen.add(selected)

    for (const id of ids) {
        if (entries.length >= MAX_FALLBACK_MODELS) break
        if (typeof id !== "string" || id.length === 0) continue
        if (seen.has(id)) continue
        seen.add(id)

        let entry: FallbackEntry | null = null
        if (id.startsWith("server:")) {
            const parts = id.split(":")
            entry = {
                selectedModelId: id,
                aiProvider: parts[1] || "",
                aiModel: parts.slice(2).join(":"),
            }
        } else {
            const model = findModelById(config, id)
            if (!model) continue
            entry = {
                selectedModelId: id,
                aiProvider: model.provider,
                aiBaseUrl: model.baseUrl,
                aiApiKey: model.apiKey,
                aiModel: model.modelId,
                awsAccessKeyId: model.awsAccessKeyId,
                awsSecretAccessKey: model.awsSecretAccessKey,
                awsRegion: model.awsRegion,
                awsSessionToken: model.awsSessionToken,
                vertexApiKey: model.vertexApiKey,
            }
        }
        if (entry) entries.push(entry)
    }
    return entries
}

/**
 * Parse the x-fallback-chain header sent by the client. Invalid or
 * non-string fields are dropped defensively; capped at MAX_FALLBACK_MODELS.
 */
export function parseFallbackChainHeader(
    value: string | null | undefined,
): FallbackEntry[] {
    if (!value) return []
    let parsed: unknown
    try {
        parsed = JSON.parse(value)
    } catch {
        return []
    }
    if (!Array.isArray(parsed)) return []

    const entries: FallbackEntry[] = []
    const seen = new Set<string>()
    for (const raw of parsed) {
        if (entries.length >= MAX_FALLBACK_MODELS) break
        if (!isValidEntry(raw)) continue
        const entry: FallbackEntry = {
            selectedModelId: str(raw.selectedModelId),
            aiProvider: str(raw.aiProvider),
            aiBaseUrl: str(raw.aiBaseUrl),
            aiApiKey: str(raw.aiApiKey),
            aiModel: str(raw.aiModel),
            awsAccessKeyId: str(raw.awsAccessKeyId),
            awsSecretAccessKey: str(raw.awsSecretAccessKey),
            awsRegion: str(raw.awsRegion),
            awsSessionToken: str(raw.awsSessionToken),
            vertexApiKey: str(raw.vertexApiKey),
        }
        const key = entryKey(entry)
        if (seen.has(key)) continue
        seen.add(key)
        entries.push(entry)
    }
    return entries
}

/**
 * Map a fallback entry to the clientOverrides shape consumed by getAIModel().
 * Field names match the existing route.ts override keys.
 */
export function entryToClientOverrides(
    entry: FallbackEntry,
): Record<string, string | undefined> {
    return {
        provider: entry.aiProvider,
        baseUrl: entry.aiBaseUrl,
        apiKey: entry.aiApiKey,
        modelId: entry.aiModel,
        awsAccessKeyId: entry.awsAccessKeyId,
        awsSecretAccessKey: entry.awsSecretAccessKey,
        awsRegion: entry.awsRegion,
        awsSessionToken: entry.awsSessionToken,
        vertexApiKey: entry.vertexApiKey,
        selectedModelId: entry.selectedModelId,
    }
}

/**
 * Whether a pre-first-chunk failure is worth retrying on the next candidate.
 * Retryable: rate limits (429), server errors (5xx), request timeouts (408),
 * wrong/missing API keys (LoadAPIKeyError), unknown model ids, and network
 * failures. Not retryable: 4xx parameter errors (bad request shape, blocked
 * input) — the same request will fail on the next model too.
 */
export function isRetryableError(error: unknown): boolean {
    if (LoadAPIKeyError.isInstance(error)) return true
    if (APICallError.isInstance(error)) {
        const status = error.statusCode
        if (status === undefined) return true
        if (status === 408 || status === 429) return true
        return status >= 500
    }
    if (error instanceof Error) {
        // Unknown model id (NoSuchModelError) and network failures
        // (TypeError from fetch) are worth a different candidate.
        if (error.name === "NoSuchModelError") return true
        if (error.name === "TypeError") return true
    }
    return false
}

// Masks anything that looks like a key/token/secret assignment, mirroring
// the sanitization in route.ts handleError, for error parts surfaced to UI.
const SECRET_PATTERN =
    /\b(sk-[\w-]{8,}|Bearer\s+\S+|[\w-]*(?:key|token|secret|credential)[\w-]*\s*[=:]\s*\S+)/gi

export function sanitizeFallbackError(text: string): string {
    return text.replace(SECRET_PATTERN, "[REDACTED]")
}

export type ChunkKind = "start" | "content" | "error"

export interface FallbackCandidate {
    /** Human-readable label for logging (e.g. provider/model id). */
    modelLabel: string
    overrides: Record<string, unknown>
}

export interface FallbackLoopOptions<TChunk> {
    candidates: FallbackCandidate[]
    /**
     * Build and return the chunk stream for one candidate. May throw.
     * Return null to skip this candidate (e.g. it cannot serve the request).
     */
    start: (
        candidate: FallbackCandidate,
    ) => Promise<AsyncIterable<TChunk> | null>
    /** Classify a chunk: start markers are ignored, content is forwarded. */
    classify: (chunk: TChunk) => ChunkKind
    /** Extract the error text from an error-classified chunk. */
    errorTextFromChunk?: (chunk: TChunk) => string
    /** Forward a content/start chunk to the client. */
    write: (chunk: TChunk) => void
    /** Surface a terminal error message to the client. */
    writeError: (text: string) => void
    /** User pressed stop — no further attempts, no error part. */
    isAborted: () => boolean
}

export interface FallbackLoopResult {
    outcome: "success" | "aborted" | "all-failed"
    /** True when a fallback candidate (not the primary) delivered output. */
    usedFallback: boolean
}

/**
 * Try each candidate in order. Retry rules:
 * - failure before any content chunk + retryable error → next candidate
 * - failure after content started → error part, stop (no switching mid-stream)
 * - non-retryable error before content → error part, stop
 * - user abort → stop silently
 */
export async function runFallbackLoop<TChunk>(
    opts: FallbackLoopOptions<TChunk>,
): Promise<FallbackLoopResult> {
    for (let i = 0; i < opts.candidates.length; i++) {
        const candidate = opts.candidates[i]
        const isLast = i === opts.candidates.length - 1

        let contentStarted = false
        let failure: string | null = null

        try {
            const stream = await opts.start(candidate)
            if (stream === null) {
                console.warn(
                    `[fallback] ${candidate.modelLabel} skipped (cannot serve this request), trying next candidate`,
                )
                continue
            }
            for await (const chunk of stream) {
                if (opts.isAborted()) {
                    return { outcome: "aborted", usedFallback: i > 0 }
                }
                const kind = opts.classify(chunk)
                if (kind === "error") {
                    failure =
                        opts.errorTextFromChunk?.(chunk) ?? "Model stream error"
                    break
                }
                if (kind === "content") contentStarted = true
                opts.write(chunk)
            }
        } catch (error) {
            if (opts.isAborted()) {
                return { outcome: "aborted", usedFallback: i > 0 }
            }
            failure = sanitizeFallbackError(
                error instanceof Error ? error.message : String(error),
            )
            // Thrown before iteration: treat as pre-content failure
            const canRetry =
                !contentStarted && !isLast && isRetryableError(error)
            if (canRetry) {
                console.warn(
                    `[fallback] ${candidate.modelLabel} failed before first chunk, trying next candidate:`,
                    failure,
                )
                continue
            }
            opts.writeError(failure)
            return { outcome: "all-failed", usedFallback: false }
        }

        if (failure !== null) {
            // Error chunk observed mid-stream
            if (
                contentStarted ||
                isLast ||
                !isRetryableErrorFromString(failure)
            ) {
                opts.writeError(failure)
                return { outcome: "all-failed", usedFallback: false }
            }
            console.warn(
                `[fallback] ${candidate.modelLabel} failed before first chunk, trying next candidate:`,
                failure,
            )
            continue
        }

        return { outcome: "success", usedFallback: i > 0 }
    }

    opts.writeError(
        "All models in the fallback chain failed. Please check your model configuration.",
    )
    return { outcome: "all-failed", usedFallback: false }
}

// Error chunks only carry a string message — no error class — so we cannot
// run isRetryableError on them. Be conservative: only switch when the message
// clearly indicates a transient provider failure.
function isRetryableErrorFromString(message: string): boolean {
    return /rate.?limit|timeout|temporarily|unavailable|overloaded|internal server|\b5\d{2}\b|\b429\b/i.test(
        message,
    )
}
