# Unit Grid (Waffle)

**Best for:** one bounded whole expressed as equal, discrete units: completion, capacity, survey responses, inventory. The canonical waffle shows an exact count out of 100.
**Draw.io approach:** a 10 × 10 grid of equal small rectangles; filled vs empty cells carry the count by number, not by color; at most one accent (focal) completed cell.

## Layout rules
- Canvas 800x600. Exactly 100 cells in a 10 × 10 grid: each cell 20x20 with a 4px gutter (pitch 24), grid total 236x236. Center it, e.g. grid origin (240, 120) — grid spans x 240–476, y 120–356. Cell (r, c) at x = 240 + 24c, y = 120 + 24r.
- Every cell is one rect of identical size — no fractional, scaled, or merged cells.
- Cells fill in reading order: left → right, top → bottom. Rows and columns carry NO category meaning (that is the future punch-card variant).
- Filled cells: fillColor=#2d3142 strokeColor=none. Empty cells: fillColor=#E7E5EA strokeColor=#bfc0c0 strokeWidth=1. At most ONE focal completed cell: fillColor=#bf4520 strokeColor=none — accent is editorial emphasis, never a bigger or partial unit.
- Count text near the grid: e.g. "64% · 64 complete · 36 remaining" (fontSize=14 bold fontColor=#2d3142 above the grid, or beside it); unit stated in a source note (fontSize=10 fontColor=#5a6580). The grid must be readable in grayscale.
- If the percentage is not a whole number, either round and SAY the display is rounded, or pick a denominator of exactly 100 units — never use partial fills or area-sized marks to recover precision.
- Legend block below the grid: swatch rects for complete / remaining / focal, with labels fontSize=10 fontColor=#4f5d75. Title: fontSize=14 fontStyle=1 fontColor=#2d3142.

## Styles
- Filled cell: `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;`
- Empty cell: `rounded=0;whiteSpace=wrap;html=1;fillColor=#E7E5EA;strokeColor=#bfc0c0;strokeWidth=1;`
- Focal cell: `rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;strokeColor=none;`
- Count text: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;align=left;`
- Source note: `text;html=1;fontSize=10;fontColor=#5a6580;align=left;`
- Legend swatch: `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;` (w=12,h=12)
- Legend label: `text;html=1;fontSize=10;fontColor=#4f5d75;align=left;`
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<!-- 10x10 grid, origin (240,120), cell 20x20, pitch 24. Cell index i: row=i div 10, col=i mod 10. -->
<mxCell id="title" value="Release readiness" style="text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="240" y="72" width="300" height="20" as="geometry"/>
</mxCell>
<mxCell id="count" value="64% · 64 complete · 36 remaining" style="text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;align=left;" vertex="1" parent="1">
  <mxGeometry x="512" y="120" width="260" height="20" as="geometry"/>
</mxCell>
<mxCell id="cell0" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="240" y="120" width="20" height="20" as="geometry"/>
</mxCell>
<mxCell id="cell1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="264" y="120" width="20" height="20" as="geometry"/>
</mxCell>
<mxCell id="cell63" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="312" y="264" width="20" height="20" as="geometry"/>
</mxCell>
<mxCell id="cell64" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#E7E5EA;strokeColor=#bfc0c0;" vertex="1" parent="1">
  <mxGeometry x="336" y="264" width="20" height="20" as="geometry"/>
</mxCell>
<mxCell id="src" value="1 unit = 1 release check" style="text;html=1;fontSize=10;fontColor=#5a6580;align=left;" vertex="1" parent="1">
  <mxGeometry x="512" y="148" width="200" height="14" as="geometry"/>
</mxCell>
```

## Pitfalls
- Partial, merged, oversized, or differently shaped cells — one mark must equal one unit.
- Rainbow status fills or multiple accent cells — count carries the value; color only emphasizes one editorial cell.
- Rows/columns treated as categories (that is a different variant); grids for denominators other than 100 without saying so.
- Rounding 63.4% to 64 cells without disclosing the rounding.
- Gradients, heatmap ramps, 3-D, or shadows on cells — flat fills only.
- Filling in a non-reading order without explaining it.
