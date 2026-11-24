# Layer Stack

**Best for:** OSI model, CSS cascade, context hierarchy, tech stack, abstraction layers, memory hierarchy.
**Draw.io approach:** horizontal full-width bands stacked vertically as a column of rectangles (no containers, no edges). Each band is one mxCell with a left-aligned index tag, a layer name, and a right-side note encoded in its label or as a separate small text cell.

## Layout rules
- 4-6 layers total, stacked top to bottom. Every layer: same x, same width.
- Layer height 56-72px (pick one and hold it); width 640-720px inside the 800-wide canvas. Start at x=80 y=48; each layer at y = 48 + k*(height+0) — bands touch, separated by their stroke.
- Each row reads left-to-right: index tag (`L3`, `07`, `APPLICATION`) at the far left, layer name slightly right of center-left (fontSize=14, bold), note/sublabel on the far right (fontSize=10, fontColor=#5a6580).
- Encode the three parts with one combined label using HTML breaks: `&lt;b&gt;L3 — Transport&lt;/b&gt;&lt;br&gt;&lt;font color=&quot;#5a6580&quot; size=&quot;1&quot;&gt;end-to-end delivery&lt;/font&gt;` with align=left, spacingLeft=16, spacingRight=16, verticalAlign=middle — or use one band rect + two small text cells parented to it.
- Border between layers: 1px hairline strokeColor=#bfc0c0. Outer silhouette: strokeWidth=1 strokeColor=#2d3142 on the outermost edges (achieve by keeping per-band strokes uniform; optionally wrap all bands in one thin container rect with fill=none).
- Fills: EITHER alternating subtle shades (#ffffff / #ececec) OR all white with hairline dividers. Pick one and hold it — never mix.
- Direction indicator on the LEFT margin outside the stack: small vertical arrow + label (`abstraction ↑`, `packets ↓`) at x=40, fontSize=10, fontColor=#5a6580.
- Accent on exactly ONE focal layer: accent stroke + accent-tint fill (#F2E7E4 / #bf4520). All other layers ink/muted.
- No edges between layers. Layer order carries the hierarchy.

## Styles
- Layer band (default): `rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;strokeWidth=1;fontSize=14;fontColor=#2d3142;align=left;spacingLeft=16;`
- Layer band (alt shade, for alternation): `rounded=0;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#bfc0c0;strokeWidth=1;fontSize=14;fontColor=#2d3142;align=left;spacingLeft=16;`
- Focal layer (exactly one): `rounded=0;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=14;fontColor=#2d3142;align=left;spacingLeft=16;`
- Right-side note text: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=right;fontSize=10;fontColor=#5a6580;`
- Index tag text: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=left;fontSize=10;fontStyle=1;fontColor=#5a6580;`
- Direction arrow (edge without endpoints): `edgeStyle=none;html=1;strokeColor=#5a6580;strokeWidth=1;endArrow=classic;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="dir" value="abstraction ↓" style="rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=left;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="16" y="48" width="56" height="64" as="geometry"/>
</mxCell>
<mxCell id="l4" value="L4 — Application&lt;br&gt;&lt;font style=&quot;font-size:10px&quot; color=&quot;#5a6580&quot;&gt;HTTP · gRPC&lt;/font&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;strokeWidth=1;fontSize=14;fontColor=#2d3142;align=left;spacingLeft=16;verticalAlign=middle;" vertex="1" parent="1">
  <mxGeometry x="80" y="48" width="640" height="64" as="geometry"/>
</mxCell>
<mxCell id="l3" value="L3 — Transport&lt;br&gt;&lt;font style=&quot;font-size:10px&quot; color=&quot;#5a6580&quot;&gt;TCP · QUIC&lt;/font&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#bfc0c0;strokeWidth=1;fontSize=14;fontColor=#2d3142;align=left;spacingLeft=16;verticalAlign=middle;" vertex="1" parent="1">
  <mxGeometry x="80" y="112" width="640" height="64" as="geometry"/>
</mxCell>
<mxCell id="lfocal" value="L2 — Data link · the pay-rent layer&lt;br&gt;&lt;font style=&quot;font-size:10px&quot; color=&quot;#5a6580&quot;&gt;Ethernet · Wi-Fi&lt;/font&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=14;fontColor=#2d3142;align=left;spacingLeft=16;verticalAlign=middle;" vertex="1" parent="1">
  <mxGeometry x="80" y="176" width="640" height="64" as="geometry"/>
</mxCell>
```

## Pitfalls
- Layers that aren't actually hierarchical (stages of a process) — use swimlane or architecture instead.
- Skipped numbering (missing L4 between L3 and L5) without explanation.
- Every layer a different color — hierarchy becomes invisible; use two alternating shades at most plus one accent.
- Inconsistent layer heights without a reason.
- Adding arrows between layers — adjacency already encodes the order.
