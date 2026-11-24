# Heatmap

**Best for:** cross-tabulated data where *which row × column combination stands out* is the story — scanning a full matrix at once (CI failure rate by service and sprint, ticket volume by team and week, confusion matrix).
**Draw.io approach:** a grid of small filled rectangles, one per row × column cell, colored on a sequential ramp; row labels right-aligned in a left gutter, column labels centered above each column.

## Layout rules
- Canvas 800x600. Plot area: left gutter 128px for row labels, top 64 for column labels, right 32, bottom 80 for a legend strip.
- Cell size: 80 wide x 40 tall, gap 4 (pitch 84 x 44). Max grid ~8 columns x 10 rows within the band; smaller grids scale cells up (keep cells ≥ 64x32).
- Row labels: right-aligned text ending 8px left of the first cell column, fontSize=10 fontColor=#5a6580. Column labels centered above each column, same style. Row count 3–7, column count 3–8.
- Cell fill ramp (low → high): #F2E7E4 → #E8B49B → #bf4520, mapped monotonically to value. Pick 4–6 discrete steps; never a gradient fill. Example 5 steps: #F2E7E4, #F1D0BC, #E8B49B, #D98E6F, #bf4520.
- Focal cell: at most ONE, the cell the title is about (not automatically the max): fillColor=#bf4520 strokeColor=#bf4520 strokeWidth=1; all other cells strokeColor=none (or hairline #bfc0c0).
- Optional value text inside each cell: fontSize=10 centered; use fontColor=#2d3142 on light ramp steps and fontColor=#F2E7E4 (or white) on dark steps (#D98E6F and darker).
- Legend strip at the bottom: 5–6 small ramp swatch rects (16x12 each, 4px apart) labeled LOW → HIGH, fontSize=10 fontColor=#5a6580. No continuous gradient bar.
- Title: fontSize=14 fontStyle=1 fontColor=#2d3142. Include every row and column; note exclusions in a source-note text.

## Styles
- Heat cell (ramp step k): `rounded=0;whiteSpace=wrap;html=1;fillColor=#E8B49B;strokeColor=none;` — swap fillColor per ramp step
- Focal cell: `rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;strokeColor=#bf4520;strokeWidth=1;`
- Cell value text: `text;html=1;fontSize=10;fontColor=#2d3142;align=center;verticalAlign=middle;` (or fontColor=#F2E7E4 on dark cells)
- Row/column label: `text;html=1;fontSize=10;fontColor=#5a6580;`
- Legend swatch: `rounded=0;whiteSpace=wrap;html=1;fillColor=#E8B49B;strokeColor=#bfc0c0;strokeWidth=1;` (w=16,h=12)
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="title" value="CI failures by service × sprint" style="text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="128" y="16" width="400" height="20" as="geometry"/>
</mxCell>
<mxCell id="c11" value="4" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=none;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="128" y="64" width="80" height="40" as="geometry"/>
</mxCell>
<mxCell id="c12" value="12" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#E8B49B;strokeColor=none;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="212" y="64" width="80" height="40" as="geometry"/>
</mxCell>
<mxCell id="cf" value="47" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;strokeColor=#bf4520;fontSize=10;fontColor=#F2E7E4;" vertex="1" parent="1">
  <mxGeometry x="380" y="108" width="80" height="40" as="geometry"/>
</mxCell>
<mxCell id="rl1" value="auth" style="text;html=1;fontSize=10;fontColor=#5a6580;align=right;" vertex="1" parent="1">
  <mxGeometry x="48" y="76" width="72" height="16" as="geometry"/>
</mxCell>
<mxCell id="cl1" value="S1" style="text;html=1;fontSize=10;fontColor=#5a6580;align=center;" vertex="1" parent="1">
  <mxGeometry x="148" y="44" width="40" height="16" as="geometry"/>
</mxCell>
<mxCell id="leg1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bfc0c0;" vertex="1" parent="1">
  <mxGeometry x="128" y="520" width="16" height="12" as="geometry"/>
</mxCell>
```

## Pitfalls
- A hue per row or per column — the ramp carries "how much", the label carries "which category"; hue maps neither.
- Multi-hue diverging ramps (blue–white–red) on unsigned data — use the single sequential ramp.
- Accent on more than one cell, or accenting the automatic max instead of the cell the story is about.
- A continuous gradient color bar instead of discrete LOW→HIGH swatches — the ramp is comparative, not a precise lookup; the printed cell value carries the number.
- Rows/columns quietly dropped — name everything included and disclose exclusions in the source note.
- Rotating or translating cells off the 4px grid; bake positions into x/y directly.
