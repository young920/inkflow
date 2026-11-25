/**
 * Generate a userId from request for tracking purposes.
 * Uses base64url encoding of IP for URL-safe identifier.
 * Note: base64 is reversible - this is NOT privacy protection.
 *
 * Header priority matters on Cloudflare Workers: the edge strips any
 * client-supplied `x-forwarded-for` and exposes the real client IP only as
 * `cf-connecting-ip`. Relying on `x-forwarded-for` alone made every browser
 * request resolve to "anonymous", which silently bypassed the online quota.
 * `cf-connecting-ip` is set by the edge and overwritten on every request, so
 * it cannot be spoofed by the client; `x-forwarded-for` is kept as a fallback
 * for self-hosted / non-Cloudflare deployments behind a proxy.
 */
export function getUserIdFromRequest(req: Request): string {
    const cfConnectingIp = req.headers.get("cf-connecting-ip")?.trim()
    const forwardedFor = req.headers.get("x-forwarded-for")
    const rawIp =
        cfConnectingIp || forwardedFor?.split(",")[0]?.trim() || "anonymous"

    if (!rawIp || rawIp === "anonymous") {
        return "anonymous"
    }

    return `user-${Buffer.from(rawIp).toString("base64url")}`
}
