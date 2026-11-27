# Diagram Design System (draw.io adaptation)

Distilled from the diagram-design skill (cathrynlavery/diagram-design, MIT). Apply these rules to EVERY diagram for a clean, publication-quality look. Per-type layout recipes are available via the get_diagram_type_guide tool.

## Core principles

1. **One accent.** Use the accent color on at most 1-2 focal elements per diagram. Everything else is ink/muted. Two accents erase the focal signal. Never use a rainbow palette.
2. **Thin strokes, no shadows, no gradients.** strokeWidth=1 (1.5 for emphasis). Flat fills only.
3. **Three text roles:** node names (fontSize=12, bold, ink), sublabels (fontSize=10, soft), annotations/arrow labels (fontSize=10, soft). Title if needed: fontSize=14, bold.
4. **Generous whitespace:** space shapes 60-120px apart; containers get padding so children never touch the border. Align to a 4px grid where practical.

## Semantic color tokens (draw.io hex values)

| Role | Hex | Use |
|---|---|---|
| ink (primary stroke + text) | `#2d3142` | Primary text, primary strokes |
| muted (secondary text, edges) | `#4f5d75` | Default edge stroke, secondary text |
| soft (sublabels) | `#5a6580` | Sublabels, boundary labels |
| rule (hairline) | `#bfc0c0` | Container borders, gridlines, axes |
| **accent (focal)** | `#bf4520` | 1-2 focal elements ONLY |
| accent-tint (focal fill) | `#F2E7E4` | Fill for accent-bordered focal boxes |
| link | `#2e5aa8` | HTTP/API calls, external arrows |
| paper-2 (container bg) | `#ececec` | Container/group background |

## Node type → treatment

| Node role | Style |
|---|---|
| Backend / process step | `fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;` |
| Store / state / database | `fillColor=#EBEBEA;strokeColor=#4f5d75;` (cylinder: `shape=cylinder3;`) |
| External / cloud | `fillColor=#F1F1F0;strokeColor=#9BA0AC;` |
| Input / user | `fillColor=#E4E6E8;strokeColor=#5a6580;` (actor: `shape=umlActor;`) |
| Optional / async | `fillColor=#F4F4F3;strokeColor=#9BA0AC;dashed=1;dashPattern=4 3;` |
| Security / boundary | `fillColor=#F3ECE9;strokeColor=#D98A6E;dashed=1;dashPattern=4 4;` |
| **Focal (1-2 max)** | `fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;` |

## Edge rules

- Default edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;`
- Always set exitX/exitY/entryX/entryY explicitly. Top-to-bottom flow: exitY=1, entryY=0. Left-to-right: exitX=1, entryX=0.
- Async / fire-and-forget: `endArrow=open;` + `dashed=1;dashPattern=4 3;`
- Return / reply: `dashed=1;dashPattern=4 3;` + filled arrow (`endArrow=classic;`)
- Route around obstacles with waypoints (`<Array as="points"><mxPoint .../></Array>`), 20-30px clearance; never cross another shape.
- Edge labels: fontSize=10, fontColor=#5a6580.

## Series palette (multi-series charts ONLY — bar/line/radar/scatter)

series-1 sage `#7c8f6f`, series-2 dusty-blue `#5e7a9b`, series-3 mustard `#b8915a`, series-4 rust `#9c6b50`, series-5 slate `#6e6479`. Flat fill approximations at low opacity: `#E6EAE2`, `#E3E8EE`, `#F1E9DD`, `#EFE3DD`, `#E7E5EA`. The accent stays reserved for the focal series.

## Containers

- Container fill must never hide children: use light fills (`#ececec` / `#f5f5f5`) with `verticalAlign=top;`
- Children are parented to the container id; container min-size = children bounds + 20px padding
- Container label: fontSize=12, bold, `fontColor=#2d3142`, or as a small tag at top-left

## Behavioral semantic patterns (9)

Apply when the user's intent matches:
1. **Bottleneck**: the constrained node gets the accent + a queue marker on its input edge
2. **Repeated stages**: identical-looking nodes for repeated phases (same fill, same size)
3. **Input→transformation→output**: input nodes use input treatment, core process uses backend treatment
4. **Policy comparison**: side-by-side panels, one column per policy, identical internal structure
5. **Secure path**: the secure route uses `strokeColor=#bf4520` (this may be the accent), alternatives muted
6. **Governance catalog**: a container per domain with uniform child cards
7. **Layered security**: concentric/nested containers, outer = outermost boundary, security treatment
8. **Traceable decomposition**: parent→child edges with ID labels (REQ-1 → REQ-1.1)
9. **Lifecycle phases**: stages in a horizontal band, current stage accented, future stages optional-treatment

## Dark theme (when the app is in dark mode)

The canvas background is dark; light fills would glare. Substitute the dark token set everywhere the light values appear. Inversion rule: light ink-on-paper flips to light-on-dark — same roles, RGB flipped; the accent shifts slightly brighter to read on dark.

| Role | Light | Dark |
|---|---|---|
| ink (primary text + strokes) | `#2d3142` | `#f5f5f5` |
| muted (secondary text, edges) | `#4f5d75` | `#bfc0c0` |
| soft (sublabels) | `#5a6580` | `#949eb2` |
| rule (hairline) | `#bfc0c0` | `#5c6274` |
| accent (focal) | `#bf4520` | `#f08a59` |
| accent-tint (focal fill) | `#F2E7E4` | `#413a44` |
| link | `#2e5aa8` | `#739fdf` |
| paper-2 (container bg) | `#ececec` | `#393e53` |

Dark node treatments: backend `fillColor=#393e53;strokeColor=#f5f5f5;` · store `fillColor=#363c50;strokeColor=#bfc0c0;` · external `fillColor=#31374a;strokeColor=#696c78;` · input `fillColor=#383f52;strokeColor=#949eb2;` · optional `fillColor=#303548;strokeColor=#5a6070;dashed=1;` · security `fillColor=#3a3440;strokeColor=#b97a5e;dashed=1;` · focal `fillColor=#413a44;strokeColor=#f08a59;strokeWidth=1.5;` · edges `strokeColor=#bfc0c0;` · dark series palette: `#9caf8f` `#82a0c0` `#d3ad7a` `#b88670` `#8d8298`.

## Contrast contract

- Text (including `soft`, `link`, `accent` used as text) must clear **4.5:1** against the fill it sits on; essential non-text marks (edges, borders, data points) **3:1** against adjacent colors.
- A token used in several roles must pass each one — accent is a stroke AND a label, so it is held to 4.5:1.
- Fills inside tinted boxes cost contrast: measure text against the tint, not the page.
- Default tokens already comply (light accent 4.7:1, soft 5.3:1, link 6.1:1 on paper; dark accent 5.2:1, link 4.8:1 on ink). If you customize colors, re-check.

## Typography

draw.io has no webfont loading here — use `fontFamily` only when it adds meaning; the default (Helvetica) is fine.

| Role | draw.io style | Usage |
|---|---|---|
| node-name | `fontSize=12;fontStyle=1;fontColor=#2d3142;` | Human-readable labels |
| sublabel | `fontSize=10;fontColor=#5a6580;` | Port, protocol, URL, field type |
| edge/arrow label | `fontSize=10;fontColor=#5a6580;` | Arrow annotations |
| title | `fontSize=14;fontStyle=1;` | Diagram title if needed |

**CJK labels (Chinese/Japanese/Korean):**
- Floor of 12px — CJK glyphs go muddy below 12px. If a name doesn't fit, shorten the name, don't shrink the type.
- Sublabels stay Latin (ports, protocols, URLs are Latin anyway); CJK in a 10px sublabel is unreadable.
- Width budget: every CJK/full-width character (including `（）「」，。：`) costs a full 1em of width; Latin characters ~0.6em. Size boxes per character, never by character count.
- Sketch mode: CJK labels use `fontFamily=KaiTi;` (Excalifont has no CJK glyphs).

## Terminal skin (opt-in alternate)

A fixed dark CLI-chrome palette for terminal-window style diagrams (dev-tool posts, CLI flows). Opt in per diagram; does not replace the default skin. Page `#0a0a0a`, window body `#141414`, titlebar `#1b1b1b`, border `#2b2b2b`, ink `#f5f5f5`, muted `#9a9a9a`, soft `#5c5c5c`, ONE accent `#ff5a36` (tint `rgba(255,90,54,0.12)`). The 1-accent rule still holds — never introduce a second hue.

## Customizing the skin

To restyle for a brand: pick **paper, ink, accent** (3 colors max — a rainbow palette erases the focal signal), map them to the semantic roles above, and keep everything else derived from those. Hard constraints:

- Every text token must clear 4.5:1 on the paper color (see contrast contract)
- ONE accent only
- Paper is warm-neutral, not pure white — pure white turns the design sterile
- Keep the serif/sans/mono role separation; don't add font families
