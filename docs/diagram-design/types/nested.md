# Nested Containment

**Best for:** hierarchy through containment — scope boundaries, trust zones, folder nesting, blast radius. Outer = broader, inner = more specific.
**Draw.io approach:** 3-5 nested container rects (parent/child mxCells) with consistent inset padding, each level labeled at its top-left, stroke weight and fill opacity stepping up inward toward the focal innermost level.

## Layout rules
- 3-5 levels, nested via parent/child mxCells (each inner container parented to the next outer one; children use container-relative coordinates).
- Consistent inset padding at every level: 24-32px horizontal, 32-36px vertical. E.g. L1 at (40,40,560,500), L2 at (28,32,504,436) relative, L3 at (28,32,448,372) relative. Unaligned nesting looks accidental.
- Each level labeled at the top-left via verticalAlign=top, align=left, spacingLeft=8, spacingTop=4: uppercase eyebrow text (fontSize=8-10, fontColor=#5a6580, e.g. "ORGANIZATION", "REGION", "VPC", "SUBNET").
- Stroke hierarchy stepping inward: outermost strokeColor=#bfc0c0 → #9BA0AC → #4f5d75 → #2d3142 → accent at the innermost focal level. 1-2 accent elements max.
- Fills step up in opacity from outer to inner: outer #ececec (lightest) → #F4F4F3 → white → accent-tint #F2E7E4 at the innermost focal. Inner fills must not hide children (keep fills light; children painted on top naturally).
- Optional scope-content glyph (a small folded-corner "file" rect) inside each level at its bottom-left corner, 24x24, fill #F1F1F0 stroke #9BA0AC — hints at what the scope holds.
- Italic callout asides (1-2 max): small text cells, fontStyle=2 (italic), fontSize=10, fontColor=#5a6580, placed in a corner of a level, e.g. "blast radius of a leaked key".
- No edges in a containment diagram — hierarchy is expressed purely by nesting. If you need arrows between nodes, use architecture instead.
- Max 6 levels — beyond that information disappears inward.

## Styles
- Level 1 (outermost): `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;`
- Level 2: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fillColor=#F4F4F3;strokeColor=#9BA0AC;fontSize=10;fontColor=#5a6580;`
- Level 3: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fillColor=#ffffff;strokeColor=#4f5d75;fontSize=10;fontColor=#5a6580;`
- Level 4 (innermost / focal): `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#2d3142;`
- Security/trust scope variant: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#F3ECE9;strokeColor=#D98A6E;dashed=1;dashPattern=4 4;fontSize=10;fontColor=#2d3142;`
- Content glyph: `rounded=0;whiteSpace=wrap;html=1;fillColor=#F1F1F0;strokeColor=#9BA0AC;strokeWidth=1;fontSize=9;fontColor=#2d3142;`
- Callout aside: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;fontSize=10;fontColor=#5a6580;fontStyle=2;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="org" value="ORGANIZATION" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="40" y="40" width="560" height="500" as="geometry"/>
</mxCell>
<mxCell id="vpc" value="VPC · PROD" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fillColor=#F4F4F3;strokeColor=#9BA0AC;fontSize=10;fontColor=#5a6580;" vertex="1" parent="org">
  <mxGeometry x="28" y="32" width="504" height="436" as="geometry"/>
</mxCell>
<mxCell id="snet" value="SUBNET · APP" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fillColor=#ffffff;strokeColor=#4f5d75;fontSize=10;fontColor=#5a6580;" vertex="1" parent="vpc">
  <mxGeometry x="28" y="32" width="448" height="372" as="geometry"/>
</mxCell>
<mxCell id="sg" value="SECURITY GROUP · API" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#2d3142;" vertex="1" parent="snet">
  <mxGeometry x="28" y="32" width="392" height="308" as="geometry"/>
</mxCell>
<mxCell id="node" value="api-server" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;" vertex="1" parent="sg">
  <mxGeometry x="28" y="32" width="160" height="40" as="geometry"/>
</mxCell>
```

## Pitfalls
- More than 6 levels — information disappears inward.
- Irregular padding between levels — keep the same inset at every level.
- Content inside rings that isn't part of the hierarchy (unrelated nodes) — use a sibling diagram.
- Accent on multiple levels — hierarchy collapses; accent the innermost focal level only.
- Adding arrows between levels — containment diagrams carry hierarchy by nesting alone.
- Dark opaque container fills hiding children — keep fills light (#ececec and lighter tints).
