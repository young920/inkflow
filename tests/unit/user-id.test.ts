import { describe, expect, it } from "vitest"
import { getUserIdFromRequest } from "@/lib/user-id"

function reqWith(headers: Record<string, string>): Request {
    return new Request("https://example.com/api/chat", { headers })
}

describe("getUserIdFromRequest", () => {
    it("prefers cf-connecting-ip (the only real client IP on Cloudflare Workers)", () => {
        const id = getUserIdFromRequest(
            reqWith({ "cf-connecting-ip": "203.0.113.7" }),
        )
        expect(id).toBe(
            `user-${Buffer.from("203.0.113.7").toString("base64url")}`,
        )
        expect(id).not.toBe("anonymous")
    })

    it("does not let a client-supplied x-forwarded-for override cf-connecting-ip", () => {
        const cf = getUserIdFromRequest(
            reqWith({
                "cf-connecting-ip": "203.0.113.7",
                "x-forwarded-for": "198.51.100.9, 10.0.0.1",
            }),
        )
        expect(cf).toBe(
            `user-${Buffer.from("203.0.113.7").toString("base64url")}`,
        )
    })

    it("falls back to the first x-forwarded-for entry when cf-connecting-ip is absent", () => {
        const id = getUserIdFromRequest(
            reqWith({ "x-forwarded-for": "198.51.100.9, 10.0.0.1" }),
        )
        expect(id).toBe(
            `user-${Buffer.from("198.51.100.9").toString("base64url")}`,
        )
    })

    it("returns anonymous when no IP header is present", () => {
        expect(getUserIdFromRequest(reqWith({}))).toBe("anonymous")
    })

    it("returns anonymous when headers are present but empty", () => {
        expect(
            getUserIdFromRequest(
                reqWith({ "cf-connecting-ip": "", "x-forwarded-for": "" }),
            ),
        ).toBe("anonymous")
    })

    it("produces a stable, URL-safe id for the same IP", () => {
        const a = getUserIdFromRequest(
            reqWith({ "cf-connecting-ip": "1.2.3.4" }),
        )
        const b = getUserIdFromRequest(
            reqWith({ "cf-connecting-ip": "1.2.3.4" }),
        )
        expect(a).toBe(b)
        expect(a).toMatch(/^user-[A-Za-z0-9_-]+$/)
    })
})
