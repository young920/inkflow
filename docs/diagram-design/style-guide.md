# Diagram Design System (draw.io adaptation)

Distilled from the diagram-design skill (cathrynlavery/diagram-design, MIT). Apply these rules to EVERY diagram for a clean, publication-quality look. Per-type layout recipes live in `docs/diagram-design/types/<type>.md` — look them up with the get_diagram_type_guide tool.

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
