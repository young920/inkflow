import { describe, expect, it } from "vitest"
import {
    buildImportedSession,
    MAX_IMPORT_XML_BYTES,
    validateImportPayload,
} from "@/lib/external-import"

const VALID_XML = `<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/></root></mxGraphModel>`

describe("validateImportPayload", () => {
    it("accepts a minimal valid payload", () => {
        const result = validateImportPayload({ xml: VALID_XML })
        expect(result.ok).toBe(true)
        if (result.ok) {
            expect(result.payload.xml).toBe(VALID_XML)
            expect(result.payload.title).toBeUndefined()
            expect(result.payload.source).toBeUndefined()
        }
    })

    it("accepts title and source and trims them", () => {
        const result = validateImportPayload({
            xml: VALID_XML,
            title: "  My Diagram  ",
            source: "  mcp  ",
        })
        expect(result.ok).toBe(true)
        if (result.ok) {
            expect(result.payload.title).toBe("My Diagram")
            expect(result.payload.source).toBe("mcp")
        }
    })

    it("rejects non-object payloads", () => {
        expect(validateImportPayload(null).ok).toBe(false)
        expect(validateImportPayload(undefined).ok).toBe(false)
        expect(validateImportPayload("string").ok).toBe(false)
        expect(validateImportPayload(42).ok).toBe(false)
    })

    it("rejects missing or non-string xml", () => {
        expect(validateImportPayload({}).ok).toBe(false)
        expect(validateImportPayload({ xml: 123 }).ok).toBe(false)
        expect(validateImportPayload({ xml: "" }).ok).toBe(false)
    })

    it("rejects xml without mxGraphModel", () => {
        const result = validateImportPayload({ xml: "<svg></svg>" })
        expect(result.ok).toBe(false)
        if (!result.ok) {
            expect(result.error).toContain("mxGraphModel")
        }
    })

    it("rejects oversized xml", () => {
        const big = `<mxGraphModel>${"x".repeat(MAX_IMPORT_XML_BYTES)}</mxGraphModel>`
        const result = validateImportPayload({ xml: big })
        expect(result.ok).toBe(false)
    })

    it("rejects non-string title/source", () => {
        expect(validateImportPayload({ xml: VALID_XML, title: 1 }).ok).toBe(
            false,
        )
        expect(validateImportPayload({ xml: VALID_XML, source: {} }).ok).toBe(
            false,
        )
    })

    it("slices overlong title/source to 80 chars", () => {
        const result = validateImportPayload({
            xml: VALID_XML,
            title: "t".repeat(200),
            source: "s".repeat(200),
        })
        expect(result.ok).toBe(true)
        if (result.ok) {
            expect(result.payload.title?.length).toBe(80)
            expect(result.payload.source?.length).toBe(80)
        }
    })
})

describe("buildImportedSession", () => {
    const opts = {
        fallbackTitle: "Imported diagram",
        messageText: "Diagram imported from mcp.",
        now: 1700000000000,
        id: "test-id",
    }

    it("builds a session with the payload xml as diagram and snapshot", () => {
        const session = buildImportedSession({ xml: VALID_XML }, opts)
        expect(session.id).toBe("test-id")
        expect(session.title).toBe("Imported diagram")
        expect(session.createdAt).toBe(opts.now)
        expect(session.updatedAt).toBe(opts.now)
        expect(session.diagramXml).toBe(VALID_XML)
        expect(session.xmlSnapshots).toEqual([[0, VALID_XML]])
    })

    it("prefers the payload title over the fallback", () => {
        const session = buildImportedSession(
            { xml: VALID_XML, title: "Custom" },
            opts,
        )
        expect(session.title).toBe("Custom")
    })

    it("stores the import message as an assistant message", () => {
        const session = buildImportedSession({ xml: VALID_XML }, opts)
        expect(session.messages).toHaveLength(1)
        const message = session.messages[0]
        expect(message.role).toBe("assistant")
        expect(message.parts[0]).toEqual({
            type: "text",
            text: opts.messageText,
        })
    })

    it("generates an id when not provided", () => {
        const session = buildImportedSession(
            { xml: VALID_XML },
            {
                fallbackTitle: "x",
                messageText: "y",
            },
        )
        expect(session.id).toBeTruthy()
    })
})
