import { APICallError } from "ai"
import { describe, expect, it } from "vitest"
import {
    buildFallbackEntries,
    entryToClientOverrides,
    type FallbackCandidate,
    isRetryableError,
    MAX_FALLBACK_MODELS,
    parseFallbackChainHeader,
    runFallbackLoop,
    sanitizeFallbackError,
} from "@/lib/model-fallback"
import type { MultiModelConfig } from "@/lib/types/model-config"

function makeConfig(overrides?: Partial<MultiModelConfig>): MultiModelConfig {
    return {
        version: 1,
        providers: [
            {
                id: "prov-1",
                provider: "openai",
                apiKey: "sk-prov1",
                baseUrl: "https://api.example.com/v1",
                models: [
                    { id: "m-a", modelId: "model-a", validated: true },
                    { id: "m-b", modelId: "model-b", validated: true },
                    { id: "m-c", modelId: "model-c" },
                ],
            },
            {
                id: "prov-2",
                provider: "anthropic",
                apiKey: "sk-prov2",
                models: [{ id: "m-d", modelId: "claude-x", validated: true }],
            },
        ],
        selectedModelId: "m-a",
        ...overrides,
    }
}

describe("buildFallbackEntries", () => {
    it("returns empty for undefined or empty fallbackModelIds", () => {
        expect(buildFallbackEntries(makeConfig())).toEqual([])
        expect(
            buildFallbackEntries(makeConfig({ fallbackModelIds: [] })),
        ).toEqual([])
    })

    it("resolves user-defined models with full credentials", () => {
        const entries = buildFallbackEntries(
            makeConfig({ fallbackModelIds: ["m-b", "m-d"] }),
        )
        expect(entries).toHaveLength(2)
        expect(entries[0]).toMatchObject({
            selectedModelId: "m-b",
            aiProvider: "openai",
            aiBaseUrl: "https://api.example.com/v1",
            aiApiKey: "sk-prov1",
            aiModel: "model-b",
        })
        expect(entries[1]).toMatchObject({
            selectedModelId: "m-d",
            aiProvider: "anthropic",
            aiApiKey: "sk-prov2",
            aiModel: "claude-x",
        })
    })

    it("resolves server entries with only selectedModelId", () => {
        const entries = buildFallbackEntries(
            makeConfig({
                fallbackModelIds: ["server:qingxiaoyun:kimi-model"],
            }),
        )
        expect(entries).toEqual([
            {
                selectedModelId: "server:qingxiaoyun:kimi-model",
                aiProvider: "qingxiaoyun",
                aiModel: "kimi-model",
            },
        ])
    })

    it("preserves bedrock-style model ids with colons", () => {
        const entries = buildFallbackEntries(
            makeConfig({
                fallbackModelIds: ["server:p:anthropic.claude-v1:0"],
            }),
        )
        expect(entries[0].aiModel).toBe("anthropic.claude-v1:0")
    })

    it("excludes the selected model, dedupes, drops unknown ids", () => {
        const entries = buildFallbackEntries(
            makeConfig({
                fallbackModelIds: ["m-a", "m-b", "unknown-id", "m-b", "m-c"],
            }),
        )
        expect(entries.map((e) => e.selectedModelId)).toEqual(["m-b", "m-c"])
    })

    it("caps at MAX_FALLBACK_MODELS entries", () => {
        const config = makeConfig()
        config.providers[0].models.push(
            { id: "m-e", modelId: "model-e" },
            { id: "m-f", modelId: "model-f" },
        )
        const entries = buildFallbackEntries({
            ...config,
            fallbackModelIds: ["m-b", "m-c", "m-e", "m-f"],
        })
        expect(entries).toHaveLength(MAX_FALLBACK_MODELS)
    })
})

describe("parseFallbackChainHeader", () => {
    it("returns empty for null/undefined/malformed JSON", () => {
        expect(parseFallbackChainHeader(null)).toEqual([])
        expect(parseFallbackChainHeader(undefined)).toEqual([])
        expect(parseFallbackChainHeader("not json")).toEqual([])
        expect(parseFallbackChainHeader('{"a":1}')).toEqual([])
        expect(parseFallbackChainHeader("42")).toEqual([])
    })

    it("parses valid entries and drops empty fields", () => {
        const entries = parseFallbackChainHeader(
            JSON.stringify([
                {
                    selectedModelId: "server:p:model",
                    aiProvider: "p",
                    aiApiKey: "sk-x",
                    junk: "ignored",
                },
                { aiModel: "gpt-4o", aiBaseUrl: "https://x/v1" },
                "garbage",
                { aiBaseUrl: "no-model-id" },
            ]),
        )
        expect(entries).toEqual([
            {
                selectedModelId: "server:p:model",
                aiProvider: "p",
                aiApiKey: "sk-x",
            },
            { aiModel: "gpt-4o", aiBaseUrl: "https://x/v1" },
        ])
    })

    it("caps at MAX_FALLBACK_MODELS and dedupes", () => {
        const raw = [
            { selectedModelId: "server:p:a", aiModel: "a" },
            { selectedModelId: "server:p:a", aiModel: "a" },
            { aiModel: "b" },
            { aiModel: "c" },
            { aiModel: "d" },
        ]
        const entries = parseFallbackChainHeader(JSON.stringify(raw))
        expect(entries).toHaveLength(MAX_FALLBACK_MODELS)
        expect(entries.map((e) => e.aiModel)).toEqual(["a", "b", "c"])
    })
})

describe("entryToClientOverrides", () => {
    it("maps entry fields to override keys", () => {
        const overrides = entryToClientOverrides({
            selectedModelId: "m-b",
            aiProvider: "openai",
            aiBaseUrl: "https://x/v1",
            aiApiKey: "sk-1",
            aiModel: "model-b",
            awsRegion: "us-east-1",
        })
        expect(overrides).toEqual({
            provider: "openai",
            baseUrl: "https://x/v1",
            apiKey: "sk-1",
            modelId: "model-b",
            awsAccessKeyId: undefined,
            awsSecretAccessKey: undefined,
            awsRegion: "us-east-1",
            awsSessionToken: undefined,
            vertexApiKey: undefined,
            selectedModelId: "m-b",
        })
    })
})

describe("isRetryableError", () => {
    function apiError(statusCode?: number): APICallError {
        return new APICallError({
            message: "api error",
            url: "https://api.example.com/v1/chat",
            requestBodyValues: undefined,
            statusCode,
            responseBody: undefined,
        })
    }

    it("retries rate limits and server errors", () => {
        expect(isRetryableError(apiError(429))).toBe(true)
        expect(isRetryableError(apiError(500))).toBe(true)
        expect(isRetryableError(apiError(503))).toBe(true)
        expect(isRetryableError(apiError(408))).toBe(true)
    })

    it("does not retry client parameter errors", () => {
        expect(isRetryableError(apiError(400))).toBe(false)
        expect(isRetryableError(apiError(403))).toBe(false)
        expect(isRetryableError(apiError(404))).toBe(false)
    })

    it("treats missing status as retryable", () => {
        expect(isRetryableError(apiError(undefined))).toBe(true)
    })

    it("retries network failures and unknown-model errors", () => {
        const netErr = new TypeError("fetch failed")
        expect(isRetryableError(netErr)).toBe(true)
        const noModel = Object.assign(new Error("no such model"), {
            name: "NoSuchModelError",
        })
        expect(isRetryableError(noModel)).toBe(true)
    })

    it("does not retry arbitrary errors", () => {
        expect(isRetryableError(new Error("something else"))).toBe(false)
        expect(isRetryableError("string error")).toBe(false)
    })
})

describe("sanitizeFallbackError", () => {
    it("masks key-like substrings", () => {
        expect(sanitizeFallbackError("bad key: sk-abcdefgh12345678")).toBe(
            "bad [REDACTED]",
        )
        expect(
            sanitizeFallbackError("Authorization: Bearer abcdef123 failed"),
        ).toContain("[REDACTED]")
        expect(sanitizeFallbackError("plain failure message")).toBe(
            "plain failure message",
        )
    })
})

type FakeChunk = { type: string; text?: string; errorText?: string }

function fakeCandidates(labels: string[]): FallbackCandidate[] {
    return labels.map((label) => ({
        modelLabel: label,
        overrides: { modelId: label },
    }))
}

describe("runFallbackLoop", () => {
    function chunkStream(chunks: FakeChunk[]): AsyncIterable<FakeChunk> {
        return {
            async *[Symbol.asyncIterator]() {
                for (const c of chunks) yield c
            },
        }
    }

    function makeOpts(
        streams: Map<string, () => Promise<AsyncIterable<FakeChunk> | null>>,
        written: FakeChunk[],
        errors: string[],
        aborted = false,
    ) {
        return {
            classify: (chunk: FakeChunk) =>
                chunk.type === "start"
                    ? ("start" as const)
                    : chunk.type === "error"
                      ? ("error" as const)
                      : ("content" as const),
            errorTextFromChunk: (chunk: FakeChunk) => chunk.errorText || "",
            write: (chunk: FakeChunk) => written.push(chunk),
            writeError: (text: string) => errors.push(text),
            isAborted: () => aborted,
            start: async (candidate: FallbackCandidate) => {
                const fn = streams.get(candidate.modelLabel)
                if (!fn)
                    throw new Error(`no stream for ${candidate.modelLabel}`)
                return fn()
            },
        }
    }

    it("switches to the next candidate on retryable pre-content failure", async () => {
        const written: FakeChunk[] = []
        const errors: string[] = []
        const opts = makeOpts(
            new Map([
                [
                    "a",
                    async () => {
                        throw new TypeError("fetch failed")
                    },
                ],
                [
                    "b",
                    async () =>
                        chunkStream([
                            { type: "start" },
                            { type: "content", text: "hello" },
                        ]),
                ],
            ]),
            written,
            errors,
        )
        const result = await runFallbackLoop({
            ...opts,
            candidates: fakeCandidates(["a", "b"]),
        })
        expect(result.outcome).toBe("success")
        expect(result.usedFallback).toBe(true)
        expect(
            written.filter((c) => c.type === "content").map((c) => c.text),
        ).toEqual(["hello"])
        expect(errors).toEqual([])
    })

    it("stops with transparent error after content started", async () => {
        const written: FakeChunk[] = []
        const errors: string[] = []
        const opts = makeOpts(
            new Map([
                [
                    "a",
                    async () =>
                        chunkStream([
                            { type: "start" },
                            { type: "content", text: "partial" },
                        ]),
                ],
            ]),
            written,
            errors,
        )
        // Throwing after the loop consumed content — simulate mid-stream throw
        // by a second content chunk that throws on iteration
        async function* partialThenThrow(): AsyncIterable<FakeChunk> {
            yield { type: "start" }
            yield { type: "content", text: "partial" }
            throw new Error("connection reset mid-stream")
        }
        opts.start = async () => partialThenThrow()
        const result = await runFallbackLoop({
            ...opts,
            candidates: fakeCandidates(["a", "b"]),
        })
        expect(result.outcome).toBe("all-failed")
        expect(errors).toHaveLength(1)
    })

    it("does not switch on non-retryable pre-content failure", async () => {
        const written: FakeChunk[] = []
        const errors: string[] = []
        let bStarted = false
        const opts = makeOpts(
            new Map([
                [
                    "a",
                    async () => {
                        throw new APICallError({
                            message: "invalid request parameter",
                            url: "https://api.example.com/v1/chat",
                            requestBodyValues: undefined,
                            statusCode: 400,
                            responseBody: undefined,
                        })
                    },
                ],
                [
                    "b",
                    async () => {
                        bStarted = true
                        return chunkStream([{ type: "content", text: "x" }])
                    },
                ],
            ]),
            written,
            errors,
        )
        const result = await runFallbackLoop({
            ...opts,
            candidates: fakeCandidates(["a", "b"]),
        })
        expect(result.outcome).toBe("all-failed")
        expect(bStarted).toBe(false)
        expect(errors).toHaveLength(1)
    })

    it("stops silently when aborted", async () => {
        const written: FakeChunk[] = []
        const errors: string[] = []
        const opts = makeOpts(
            new Map([
                [
                    "a",
                    async () => {
                        throw new TypeError("fetch failed")
                    },
                ],
                ["b", async () => chunkStream([{ type: "content" }])],
            ]),
            written,
            errors,
            true,
        )
        const result = await runFallbackLoop({
            ...opts,
            candidates: fakeCandidates(["a", "b"]),
        })
        expect(result.outcome).toBe("aborted")
        expect(errors).toEqual([])
    })

    it("skips candidates whose stream is null", async () => {
        const written: FakeChunk[] = []
        const errors: string[] = []
        const opts = makeOpts(
            new Map<string, () => Promise<AsyncIterable<FakeChunk> | null>>([
                ["a", async () => null],
                [
                    "b",
                    async () => chunkStream([{ type: "content", text: "ok" }]),
                ],
            ]),
            written,
            errors,
        )
        const result = await runFallbackLoop({
            ...opts,
            candidates: fakeCandidates(["a", "b"]),
        })
        expect(result.outcome).toBe("success")
        expect(result.usedFallback).toBe(true)
        expect(
            written.filter((c) => c.type === "content").map((c) => c.text),
        ).toEqual(["ok"])
    })

    it("writes all-failed error when every candidate fails", async () => {
        const written: FakeChunk[] = []
        const errors: string[] = []
        const opts = makeOpts(
            new Map([
                ["a", async () => null],
                [
                    "b",
                    async () => {
                        throw new TypeError("fetch failed")
                    },
                ],
            ]),
            written,
            errors,
        )
        const result = await runFallbackLoop({
            ...opts,
            candidates: fakeCandidates(["a", "b"]),
        })
        expect(result.outcome).toBe("all-failed")
        expect(errors).toHaveLength(1)
        // The last candidate surfaces its own failure message
        expect(errors[0]).toContain("fetch failed")
    })

    it("switches on retryable error chunk before content", async () => {
        const written: FakeChunk[] = []
        const errors: string[] = []
        const opts = makeOpts(
            new Map([
                [
                    "a",
                    async () =>
                        chunkStream([
                            { type: "start" },
                            { type: "error", errorText: "503 unavailable" },
                        ]),
                ],
                [
                    "b",
                    async () =>
                        chunkStream([{ type: "content", text: "from-b" }]),
                ],
            ]),
            written,
            errors,
        )
        const result = await runFallbackLoop({
            ...opts,
            candidates: fakeCandidates(["a", "b"]),
        })
        expect(result.outcome).toBe("success")
        expect(result.usedFallback).toBe(true)
        expect(
            written.filter((c) => c.type === "content").map((c) => c.text),
        ).toEqual(["from-b"])
    })
})
