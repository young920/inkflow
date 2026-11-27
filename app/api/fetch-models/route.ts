import { NextResponse } from "next/server"
import { allowPrivateUrls, isPrivateUrl } from "@/lib/ssrf-protection"
import { PROVIDER_INFO, type ProviderName } from "@/lib/types/model-config"

export const runtime = "nodejs"

interface FetchModelsRequest {
    provider: string
    apiKey?: string
    baseUrl?: string
}

// Providers that expose an OpenAI-compatible GET {baseUrl}/models endpoint.
// Anthropic / Bedrock / Vertex AI / Google use different listing APIs and are
// not supported here.
const OPENAI_COMPATIBLE_PROVIDERS = new Set([
    "openai",
    "azure",
    "openrouter",
    "deepseek",
    "siliconflow",
    "ollama",
    "gateway",
    "sglang",
    "doubao",
    "modelscope",
    "minimax",
    "glm",
    "qwen",
    "kimi",
    "qiniu",
])

const FETCH_TIMEOUT_MS = 15000

export async function POST(req: Request) {
    try {
        const body: FetchModelsRequest = await req.json()
        const { provider, apiKey, baseUrl } = body

        if (!provider) {
            return NextResponse.json(
                { ok: false, error: "Provider is required" },
                { status: 400 },
            )
        }

        if (!OPENAI_COMPATIBLE_PROVIDERS.has(provider)) {
            return NextResponse.json({
                ok: false,
                error: `Provider "${provider}" does not support fetching the model list`,
            })
        }

        const baseURL =
            baseUrl ||
            PROVIDER_INFO[provider as ProviderName]?.defaultBaseUrl ||
            ""
        if (!baseURL) {
            return NextResponse.json({
                ok: false,
                error: `No base URL configured for provider: ${provider}`,
            })
        }

        // SECURITY: Block SSRF attacks via custom baseUrl
        if (!allowPrivateUrls && isPrivateUrl(baseURL)) {
            return NextResponse.json(
                { ok: false, error: "Invalid base URL" },
                { status: 400 },
            )
        }

        // ollama/sglang may run without an API key
        if (provider !== "ollama" && provider !== "sglang" && !apiKey) {
            return NextResponse.json({
                ok: false,
                error: "API key is required",
            })
        }

        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
        try {
            const response = await fetch(
                `${baseURL.replace(/\/+$/, "")}/models`,
                {
                    headers: apiKey
                        ? { Authorization: `Bearer ${apiKey}` }
                        : {},
                    signal: controller.signal,
                },
            )

            if (!response.ok) {
                const status = response.status
                let errorMessage = `Provider returned HTTP ${status}`
                if (status === 401 || status === 403) {
                    errorMessage = "Invalid API key"
                } else if (status === 404) {
                    errorMessage =
                        "Model list endpoint not found on this provider"
                } else if (status === 429) {
                    errorMessage = "Rate limited - try again later"
                }
                return NextResponse.json({ ok: false, error: errorMessage })
            }

            const data = await response.json()
            const models: string[] = Array.isArray(data?.data)
                ? data.data
                      .map((m: { id?: unknown }) => m?.id)
                      .filter(
                          (id: unknown): id is string =>
                              typeof id === "string" && id.length > 0,
                      )
                : []

            return NextResponse.json({ ok: true, models })
        } finally {
            clearTimeout(timeout)
        }
    } catch (error) {
        console.error("[fetch-models] Error:", error)

        let errorMessage = "Failed to fetch model list"
        if (error instanceof Error) {
            if (error.name === "AbortError") {
                errorMessage = "Request timed out"
            } else if (error.message.includes("ECONNREFUSED")) {
                errorMessage = "Cannot connect to server"
            } else {
                errorMessage = error.message.slice(0, 100)
            }
        }

        return NextResponse.json({ ok: false, error: errorMessage })
    }
}
