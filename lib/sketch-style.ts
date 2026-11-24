// Hand-drawn (sketch) style post-processing.
//
// Guarantees AI-generated XML renders hand-drawn when the draw.io sketch UI
// is active, regardless of model compliance:
// - every mxCell style gets sketch=1 (sketch=0 is stripped)
// - labels containing CJK characters get a handwriting font that actually
//   covers Chinese (Excalifont has no CJK glyphs and would silently fall
//   back to a plain sans-serif font)

const CJK_REGEX = /[㐀-䶿一-鿿]/
const SKETCH_FONT_CJK = "KaiTi"

/** Decode numeric character references (&#27721;) so entity-encoded labels are detected */
function decodeNumericEntities(text: string): string {
    return text.replace(/&#(\d+);/g, (_m, code: string) =>
        String.fromCodePoint(Number(code)),
    )
}

export function containsCjk(text: string): boolean {
    return CJK_REGEX.test(decodeNumericEntities(text))
}

/**
 * Force hand-drawn rendering on draw.io XML.
 * Idempotent: safe to run on already-sketchy XML.
 */
export function applySketchStyle(xml: string): string {
    return xml.replace(/<mxCell\b[^>]*>/g, (cellTag) => {
        const valueMatch = cellTag.match(/\bvalue="([^"]*)"/)
        const hasCjk = valueMatch ? containsCjk(valueMatch[1]) : false

        return cellTag.replace(/\bstyle="([^"]*)"/, (_m, style: string) => {
            let s = style.replace(/sketch=0;/g, "")
            if (!/(^|;)sketch=1;/.test(s)) {
                s = `sketch=1;${s}`
            }
            if (hasCjk) {
                if (/fontFamily=[^;]*;/.test(s)) {
                    s = s.replace(
                        /fontFamily=[^;]*;/,
                        `fontFamily=${SKETCH_FONT_CJK};`,
                    )
                } else {
                    s = `fontFamily=${SKETCH_FONT_CJK};${s}`
                }
            }
            return `style="${s}"`
        })
    })
}
