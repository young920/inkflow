# Treemap

**Best for:** part-of-whole where the *relative sizes are the story* — disk/bundle usage, budget breakdowns, market share. "What dominates, and by how much?"
**Draw.io approach:** a set of nested-free rectangles tiled inside one plot band, sized proportionally to their share (squarified: sort descending, lay rows against the shorter side), labels inside each cell.

## Layout rules
- Canvas 800x600. Plot band x 40–760, y 40–440; legend strip at y≈470 (rule edge, LEGEND text, swatch keys).
- 4–8 cells. Past 8, merge the tail into one explicit "Other" cell and name its contents in a source note.
- Squarified layout — never simple stripes: sort cells descending, fill rows against the shorter side of the remaining rectangle so aspect ratios stay near 1.
- Cell areas proportional to share; snap edges to the 4px grid and keep a 4px gutter between cells; keep every cell within a few percent of its true share (check relative error, worst on the smallest cell).
- Fill: rank-ordered ramp of ink at descending opacity via fillOpacity — largest cell `fillColor=#2d3142;fillOpacity=16`, then 12, 8, 5 (or similar monotone ramp). One accent cell max — the editorially focal one, not automatically the largest: `fillColor=#bf4520;fillOpacity=16;strokeColor=#bf4520`.
- Stroke: all cells strokeColor=#2d3142 strokeOpacity=30 strokeWidth=1 (draw.io: append `strokeOpacity=30`); focal cell strokeColor=#bf4520 strokeWidth=1 (or 1.5).
- Labels inside the cell, 16px in from top-left: name fontSize=12–14 (bold) fontColor=#2d3142, value/share fontSize=10 fontColor=#4f5d75 on the next line. Tiers: large cells name + value + share; medium name + value; small cells a short abbreviation; slivers (<32px wide) NO text — identify by position in the legend. Never shrink a cell to fit its label.
- State the encoding in a source note (`AREA = POPULATION`); if rounded parts may not sum to the printed total, say so.

## Styles
- Cell (ramp step): `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=12;strokeColor=#2d3142;strokeOpacity=30;strokeWidth=1;`
- Focal cell: `rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;fillOpacity=16;strokeColor=#bf4520;strokeWidth=1;`
- Cell name: `text;html=1;fontSize=13;fontStyle=1;fontColor=#2d3142;align=left;verticalAlign=top;`
- Cell value: `text;html=1;fontSize=10;fontColor=#4f5d75;align=left;`
- Legend swatch: `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=16;strokeColor=#2d3142;strokeOpacity=30;` (w=16,h=8)
- Source note: `text;html=1;fontSize=10;fontColor=#5a6580;align=right;`
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="title" value="Bundle usage" style="text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="40" y="12" width="300" height="20" as="geometry"/>
</mxCell>
<mxCell id="cellA" value="App shell&#10;4.2 MB · 59%" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=16;strokeColor=#2d3142;strokeOpacity=30;strokeWidth=1;fontSize=13;fontStyle=1;fontColor=#2d3142;verticalAlign=top;align=left;spacing=8;" vertex="1" parent="1">
  <mxGeometry x="40" y="40" width="428" height="240" as="geometry"/>
</mxCell>
<mxCell id="cellB" value="Vendor&#10;1.6 MB" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=12;strokeColor=#2d3142;strokeOpacity=30;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#2d3142;verticalAlign=top;align=left;spacing=8;" vertex="1" parent="1">
  <mxGeometry x="472" y="40" width="288" height="140" as="geometry"/>
</mxCell>
<mxCell id="cellF" value="Payments&#10;0.8 MB · 11%" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;fillOpacity=16;strokeColor=#bf4520;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#2d3142;verticalAlign=top;align=left;spacing=8;" vertex="1" parent="1">
  <mxGeometry x="472" y="184" width="288" height="96" as="geometry"/>
</mxCell>
<mxCell id="cellTail" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=5;strokeColor=#2d3142;strokeOpacity=30;" vertex="1" parent="1">
  <mxGeometry x="40" y="284" width="428" height="156" as="geometry"/>
</mxCell>
<mxCell id="src" value="AREA = BUNDLE BYTES · OTHER = MISC CHUNKS" style="text;html=1;fontSize=10;fontColor=#5a6580;align=right;" vertex="1" parent="1">
  <mxGeometry x="440" y="448" width="320" height="14" as="geometry"/>
</mxCell>
```

## Pitfalls
- Stripe layout instead of squarified — long thin cells defeat area comparison.
- More than 8 cells without an "Other" bucket — unlabelable slivers.
- Rainbow fills (a hue per cell) — destroys the rank reading; use the single ink-opacity ramp plus one accent.
- Nesting more than two levels deep, or 3-D/shadowed cells.
- A stated total the cells contradict by more than display rounding, without disclosure.

## Variants
- **Marimekko:** two-way part-of-whole on the same plot band. Column width = category share of the whole (3–8 columns, constant 4px gutters); each column is one full-height rect per series segment, tiled top to bottom with NO gaps — segment height = series share within that column (2–5 series, one fixed top-to-bottom series order in every column). Ramp runs per series (fillOpacity 16 / 10 / 5 on ink), one accent segment max. Labels inside segments (name + amount · share); column captions under the plot (`web · 31%`, fontSize=10 fontColor=#5a6580). Absent series = omitted, never zero-height. Never widen a column or pad a segment to fit a label.
