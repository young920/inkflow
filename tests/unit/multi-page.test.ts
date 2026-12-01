import { describe, expect, it } from "vitest"
import {
    appendDiagramPage,
    countDiagramPages,
    validateMxCellStructure,
} from "@/lib/utils"

const BOX = (id: string, x: number, y: number) =>
    `<mxCell id="${id}" value="Box ${id}" style="rounded=1;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="120" height="60" as="geometry"/></mxCell>`

function singlePageMxfile(pageName = "Page-1", cells = ""): string {
    return `<mxfile><diagram name="${pageName}" id="page-1"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`
}

describe("countDiagramPages", () => {
    it("returns 0 for empty input", () => {
        expect(countDiagramPages("")).toBe(0)
        expect(countDiagramPages("   ")).toBe(0)
    })

    it("counts pages in a multi-page mxfile", () => {
        const xml = singlePageMxfile() + ""
        const twoPage = xml.replace(
            "</mxfile>",
            `<diagram name="Page-2" id="page-2"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/></root></mxGraphModel></diagram></mxfile>`,
        )
        expect(countDiagramPages(twoPage)).toBe(2)
    })

    it("returns 1 for a single-page mxfile", () => {
        expect(countDiagramPages(singlePageMxfile())).toBe(1)
    })

    it("returns 1 for bare mxGraphModel or mxCell content", () => {
        expect(
            countDiagramPages("<mxGraphModel><root></root></mxGraphModel>"),
        ).toBe(1)
        expect(countDiagramPages(BOX("a", 0, 0))).toBe(1)
    })
})

describe("appendDiagramPage", () => {
    it("creates Page-2 on an empty canvas (empty base becomes mxfile)", () => {
        const { result, error } = appendDiagramPage(
            "",
            "Architecture",
            BOX("a1", 40, 40),
        )
        expect(error).toBeNull()
        expect(result).toContain('name="Architecture"')
        expect(result).toContain("<mxfile")
        expect(countDiagramPages(result)).toBe(2)
        expect(result).toContain('id="a1"')
    })

    it("preserves existing page content when appending", () => {
        const base = singlePageMxfile("Main", BOX("old", 20, 20))
        const { result, error } = appendDiagramPage(
            base,
            "Second",
            BOX("new", 40, 40),
        )
        expect(error).toBeNull()
        expect(result).toContain('id="old"')
        expect(result).toContain('id="new"')
        expect(result).toContain('name="Main"')
        expect(result).toContain('name="Second"')
        expect(countDiagramPages(result)).toBe(2)
    })

    it("appends to bare (non-mxfile) current XML by wrapping first", () => {
        const base = `<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${BOX("x", 0, 0)}</root></mxGraphModel>`
        const { result, error } = appendDiagramPage(base, "", BOX("y", 40, 40))
        expect(error).toBeNull()
        expect(countDiagramPages(result)).toBe(2)
        expect(result).toContain('id="x"')
        expect(result).toContain('id="y"')
    })

    it("dedupes duplicate page names with a numeric suffix", () => {
        const base = singlePageMxfile("Main", BOX("old", 20, 20))
        const first = appendDiagramPage(base, "Notes", BOX("a", 40, 40))
        expect(first.error).toBeNull()
        const second = appendDiagramPage(
            first.result,
            "Notes",
            BOX("b", 40, 40),
        )
        expect(second.error).toBeNull()
        expect(second.result).toContain('name="Notes"')
        expect(second.result).toContain('name="Notes 2"')
        expect(countDiagramPages(second.result)).toBe(3)
    })

    it("generates unique page ids", () => {
        let current = singlePageMxfile("A", BOX("a", 20, 20))
        for (const name of ["B", "C", "D"]) {
            const next = appendDiagramPage(current, name, BOX(name, 40, 40))
            expect(next.error).toBeNull()
            current = next.result
        }
        const ids = [...current.matchAll(/id="(page-[\w-]+)"/g)].map(
            (m) => m[1],
        )
        expect(new Set(ids).size).toBe(4)
    })

    it("rejects invalid page XML", () => {
        const { error } = appendDiagramPage(
            singlePageMxfile(),
            "Bad",
            '<mxCell id="broken" value="unescaped < char"',
        )
        expect(error).toBeTruthy()
    })

    it("rejects page XML with no shapes", () => {
        const { error } = appendDiagramPage(
            singlePageMxfile(),
            "Empty",
            '<mxGraphModel><root><mxCell id="0"/></root></mxGraphModel>',
        )
        expect(error).toBeTruthy()
    })

    it("escapes XML special characters in page names", () => {
        const { result, error } = appendDiagramPage(
            "",
            'Quote " & <tag>',
            BOX("a", 40, 40),
        )
        expect(error).toBeNull()
        // Re-parseable: serializer must have escaped the attribute value
        const doc = new DOMParser().parseFromString(result, "text/xml")
        expect(doc.querySelector("parsererror")).toBeNull()
        const diagram = doc.querySelectorAll("diagram")[1]
        expect(diagram?.getAttribute("name")).toBe('Quote " & <tag>')
    })

    it("does not duplicate structural cells (0/1) into the new page root", () => {
        const { result } = appendDiagramPage("", "P2", BOX("a", 40, 40))
        const doc = new DOMParser().parseFromString(result, "text/xml")
        const diagrams = doc.querySelectorAll("diagram")
        const page2Root = diagrams[1].querySelector("root")
        const zeros = [...(page2Root?.children || [])].filter(
            (c) => c.getAttribute("id") === "0",
        ).length
        const ones = [...(page2Root?.children || [])].filter(
            (c) => c.getAttribute("id") === "1",
        ).length
        expect(zeros).toBe(1)
        expect(ones).toBe(1)
    })
})

describe("validateMxCellStructure multi-page", () => {
    it("accepts a valid multi-page mxfile (per-page id 0/1 no false positive)", () => {
        const base = singlePageMxfile("P1", BOX("a", 20, 20))
        const { result, error } = appendDiagramPage(
            base,
            "P2",
            BOX("b", 40, 40),
        )
        expect(error).toBeNull()
        expect(validateMxCellStructure(result)).toBeNull()
    })

    it("reports errors with the offending page name", () => {
        // Page 2 contains a duplicate id inside its own page
        const page2WithDup = `<mxfile><diagram name="Good" id="page-1"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/></root></mxGraphModel></diagram><diagram name="Broken" id="page-2"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${BOX("dup", 0, 0)}${BOX("dup", 100, 100)}</root></mxGraphModel></diagram></mxfile>`
        const err = validateMxCellStructure(page2WithDup)
        expect(err).toContain("Broken")
    })

    it("still validates single-page mxfiles as before", () => {
        expect(validateMxCellStructure(singlePageMxfile())).toBeNull()
    })
})
