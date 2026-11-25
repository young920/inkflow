import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

// ---------------------------------------------------------------------------
// lib/quota-manager facade + lib/kv-quota-manager (CF KV backend)
// ---------------------------------------------------------------------------

type FakeKv = {
    data: Map<string, string>
    get: (key: string) => Promise<string | null>
    put: (
        key: string,
        value: string,
        opts?: { expirationTtl?: number },
    ) => Promise<void>
}

function createFakeKv(): FakeKv {
    const data = new Map<string, string>()
    return {
        data,
        get: async (key) => data.get(key) ?? null,
        put: async (key, value) => {
            data.set(key, value)
        },
    }
}

let mockKv: FakeKv | null = null
let contextThrows = false

vi.mock("@opennextjs/cloudflare", () => ({
    getCloudflareContext: () => {
        if (contextThrows) throw new Error("no cf context")
        return { env: mockKv ? { QUOTA_KV: mockKv } : {} }
    },
}))

const LIMITS = { requests: 5, tokens: 0, tpm: 0 }

async function loadQuotaManager() {
    vi.resetModules()
    return await import("@/lib/quota-manager")
}

beforeEach(() => {
    mockKv = createFakeKv()
    contextThrows = false
    vi.stubEnv("DYNAMODB_QUOTA_TABLE", "")
    vi.stubEnv("QUOTA_PROVIDER", "")
})

afterEach(() => {
    vi.unstubAllEnvs()
})

describe("quota-manager facade", () => {
    it("is disabled when neither backend is configured", async () => {
        const quota = await loadQuotaManager()
        expect(quota.isQuotaEnabled()).toBe(false)
        const res = await quota.checkAndIncrementRequest("user1", LIMITS)
        expect(res).toEqual({ allowed: true })
    })

    it("enables KV backend via QUOTA_PROVIDER=kv", async () => {
        vi.stubEnv("QUOTA_PROVIDER", "kv")
        const quota = await loadQuotaManager()
        expect(quota.isQuotaEnabled()).toBe(true)
    })

    it("keeps DynamoDB backend taking precedence when table is set", async () => {
        vi.stubEnv("DYNAMODB_QUOTA_TABLE", "some-table")
        vi.stubEnv("QUOTA_PROVIDER", "kv")
        const quota = await loadQuotaManager()
        expect(quota.isQuotaEnabled()).toBe(true)
        // dynamo path would need AWS network; unreachable env fails open.
        // Only assert we did NOT touch the KV store (precedence check).
        await quota.checkAndIncrementRequest("user1", LIMITS)
        expect(mockKv!.data.size).toBe(0)
    })
})

describe("kv-quota-manager", () => {
    beforeEach(() => {
        vi.stubEnv("QUOTA_PROVIDER", "kv")
    })

    it("increments counter and allows up to the limit", async () => {
        const quota = await loadQuotaManager()
        for (let i = 0; i < 5; i++) {
            const res = await quota.checkAndIncrementRequest("userA", LIMITS)
            expect(res.allowed).toBe(true)
        }
        const sixth = await quota.checkAndIncrementRequest("userA", LIMITS)
        expect(sixth.allowed).toBe(false)
        expect(sixth.type).toBe("request")
        expect(sixth.used).toBe(5)
        expect(sixth.limit).toBe(5)
    })

    it("tracks users independently", async () => {
        const quota = await loadQuotaManager()
        await quota.checkAndIncrementRequest("userA", LIMITS)
        const res = await quota.checkAndIncrementRequest("userB", LIMITS)
        expect(res.allowed).toBe(true)
        expect(mockKv!.data.size).toBe(2)
    })

    it("fails open when the KV binding is absent", async () => {
        mockKv = null
        const quota = await loadQuotaManager()
        const res = await quota.checkAndIncrementRequest("userA", LIMITS)
        expect(res).toEqual({ allowed: true })
    })

    it("fails open outside Cloudflare runtime", async () => {
        contextThrows = true
        const quota = await loadQuotaManager()
        const res = await quota.checkAndIncrementRequest("userA", LIMITS)
        expect(res).toEqual({ allowed: true })
    })

    it("recordTokenUsage is a no-op for the KV backend", async () => {
        const quota = await loadQuotaManager()
        await expect(
            quota.recordTokenUsage("userA", 1234),
        ).resolves.toBeUndefined()
        expect(mockKv!.data.size).toBe(0)
    })
})
