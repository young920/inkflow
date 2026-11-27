/**
 * External diagram import — shared validation and session construction.
 *
 * External tools (the MCP server, scripts, other apps) push draw.io XML to
 * the desktop app's local import endpoint; the renderer turns each accepted
 * payload into a regular history session the user can open and edit.
 */

import { nanoid } from "nanoid"
import type { ChatSession } from "@/lib/session-storage"

/** Reject payloads larger than this — diagrams are text, 2 MB is generous */
export const MAX_IMPORT_XML_BYTES = 2 * 1024 * 1024

const MAX_TITLE_LENGTH = 80
const MAX_SOURCE_LENGTH = 80

export interface ExternalImportPayload {
    xml: string
    title?: string
    source?: string
}

export type ImportValidation =
    | { ok: true; payload: ExternalImportPayload }
    | { ok: false; error: string }

/**
 * Validate an untrusted import body (from the local HTTP endpoint).
 * Accepts draw.io mxGraphModel documents only — Excalidraw scenes and
 * arbitrary XML are rejected so a bad push can never corrupt a session.
 */
export function validateImportPayload(body: unknown): ImportValidation {
    if (typeof body !== "object" || body === null) {
        return { ok: false, error: "Body must be a JSON object" }
    }
    const { xml, title, source } = body as Record<string, unknown>

    if (typeof xml !== "string" || xml.trim().length === 0) {
        return { ok: false, error: "xml is required and must be a string" }
    }
    if (xml.length > MAX_IMPORT_XML_BYTES) {
        return {
            ok: false,
            error: `xml exceeds the ${MAX_IMPORT_XML_BYTES}-byte limit`,
        }
    }
    if (!xml.includes("<mxGraphModel")) {
        return { ok: false, error: "xml must be an mxGraphModel document" }
    }
    if (title !== undefined && typeof title !== "string") {
        return { ok: false, error: "title must be a string" }
    }
    if (source !== undefined && typeof source !== "string") {
        return { ok: false, error: "source must be a string" }
    }

    const cleanTitle =
        typeof title === "string"
            ? title.trim().slice(0, MAX_TITLE_LENGTH) || undefined
            : undefined
    const cleanSource =
        typeof source === "string"
            ? source.trim().slice(0, MAX_SOURCE_LENGTH) || undefined
            : undefined

    return {
        ok: true,
        payload: { xml, title: cleanTitle, source: cleanSource },
    }
}

/**
 * Build a history session from a validated import payload.
 * Pure — callers pass localized fallback strings and may pin id/now in tests.
 */
export function buildImportedSession(
    payload: ExternalImportPayload,
    opts: {
        fallbackTitle: string
        messageText: string
        now?: number
        id?: string
    },
): ChatSession {
    const now = opts.now ?? Date.now()
    const id = opts.id ?? nanoid()
    return {
        id,
        title: payload.title || opts.fallbackTitle,
        createdAt: now,
        updatedAt: now,
        messages: [
            {
                id: `${id}-import`,
                role: "assistant",
                parts: [{ type: "text", text: opts.messageText }],
            },
        ],
        xmlSnapshots: [[0, payload.xml]],
        diagramXml: payload.xml,
    }
}
