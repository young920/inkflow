# Sankey / Flow-Quantity

**Best for:** showing where a quantity goes as it splits and merges across a small number of stages - CI compute budgets, funnel-adjacent volume flows, cost or headcount allocation. Band thickness carries data.
**Draw.io approach:** exactly 3 stage columns of thin vertical node bars (height proportional to quantity); flows are thick unfilled edges between bar sides whose strokeWidth encodes the quantity (draw.io has no filled bezier ribbons, so thickness-as-stroke is the faithful translation). No arrowheads ever - left-to-right column order implies direction.

## Layout rules
- Exactly 3 stage columns, left to right; above 3, split into two linked diagrams. Max 8 nodes, max 12 flows.
- Column x positions: col1 bars at x=120, col2 at x=380, col3 at x=640. Node bars: width=12, vertical rects; height = quantity x scale k, rounded to 4px. Stack bars within a column with 32px gaps, vertically centered around y=300; total within y 60..540.
- Scale: pick ONE px-per-unit constant k for the whole diagram (e.g. k = 0.02 px/unit). Apply to every node AND every flow thickness. Never a different scale per column. Minimum rendered flow thickness: 4px - fold anything smaller into an "other" flow.
- Invariant: each column's node heights sum to the same total; every node's outgoing (or incoming) flow thicknesses sum to that node's own height. A Sankey that does not balance reads as an error.
- Flows: horizontal edges from source bar right side (exitX=1) to target bar left side (entryX=0) with endArrow=none, strokeWidth = thickness (clamped 4..24; for thicker flows use 2-3 parallel offset edges or note the value in the label). Edge strokeColor=#4f5d75 at default; never diagonal-free styling required - straight or gently curved (curved=1) is fine.
- Node ordering minimizes crossings: order nodes within each column so converging/diverging flows keep a consistent top-to-bottom sequence. Reorder rather than letting ribbons tangle; ribbons crossing more than once is a bug.
- Labels: node name (fontSize=12, fontStyle=1) + quantity (fontSize=10, fontColor=#4f5d75) beside each bar - col1 labels to the left (align=right), col2 labels in the gutter above its bar (align=center), col3 labels to the right (align=left).
- Column headers: uppercase eyebrow text (fontSize=10, fontColor=#4f5d75) centered above each column, e.g. "SOURCE / STAGE / OUTCOME".
- Accent budget: ONE focal path (the editorial story) - its edges use strokeColor=#bf4520, strokeWidth=1.5..2. A focal path spanning multiple ribbon segments still counts as ONE accent element. Never per-flow rainbow coloring.
- Legend strip at bottom: swatch rects matching the flow treatments plus an optional italic note.

## Styles
- Node bar: `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;`
- Flow edge (normal): `edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=8;endArrow=none;opacity=40;` (strokeWidth = quantity thickness, 4..24; opacity 30-45)
- Flow edge (focal path): `edgeStyle=none;html=1;strokeColor=#bf4520;strokeWidth=8;endArrow=none;opacity=60;`
- Node name: `text;html=1;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#2d3142;`
- Quantity sublabel: `text;html=1;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;`
- Column header: `text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;`
- Legend swatch: `rounded=0;whiteSpace=wrap;html=1;fillColor=#4f5d75;strokeColor=none;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="h1" value="CI COMPUTE BUDGET" style="text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="60" y="56" width="132" height="16" as="geometry"/>
</mxCell>
<mxCell id="n1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="120" y="180" width="12" height="240" as="geometry"/>
</mxCell>
<mxCell id="l1" value="CI minutes&#10;12,000" style="text;html=1;align=right;verticalAlign=middle;fontSize=11;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="24" y="270" width="90" height="40" as="geometry"/>
</mxCell>
<mxCell id="f1" value="" style="edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=8;endArrow=none;opacity=40;exitX=1;exitY=0.3;entryX=0;entryY=0.25;" edge="1" parent="1" source="n1" target="n2">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="n2" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="380" y="196" width="12" height="104" as="geometry"/>
</mxCell>
```

## Pitfalls
- Ribbon thickness not scaled consistently - one px-per-unit constant for the whole diagram; a bar that disagrees with its printed number destroys the type's premise.
- Arrowheads on flows - never; direction is implied by column order (endArrow=none).
- Flows stacked at the same attach offset - every flow gets its own offset range within the node height, consistent top-to-bottom.
- Ribbons thinner than 4px - merge into an "other" flow instead of drawing a sliver.
- Using Sankey for a simple funnel or plain step sequence - if nothing splits, merges, or varies in thickness, use Pyramid/Process instead.

## Variants
- **Two linked Sankeys:** when 3 columns cannot hold the story, draw an overview (stage 1 -> 2) plus a detail (stage 2 -> 3) diagram with matching node names.
