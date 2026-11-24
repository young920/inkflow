# Scatter Plot

**Best for:** correlation and distribution — two continuous variables plotted against each other. Use when the relationship (or its absence) is the message, or to identify clusters, outliers, and high/low performers.
**Draw.io approach:** two axis edges plus faint gridlines form the frame; every point is a small ellipse placed by its (x, y); optional trend line is a dashed hairline edge.

## Layout rules
- Canvas 800x600. Plot area: left 64, bottom 60, top 40, right 40 → plot band x 64–760, y 40–480. X-axis edge at y=480, Y-axis edge at x=64, both endArrow=none strokeColor=#2d3142 strokeWidth=1.
- 4–6 gridlines per axis at equal intervals: edges endArrow=none strokeColor=#bfc0c0 strokeWidth=1 (optionally dashed=1).
- 5–30 points. Standard point: 10x10 ellipse (r=5), fillColor=#4f5d75 fillOpacity=20, strokeColor=#4f5d75. Focal point: 12x12 ellipse (r=6), fillColor=#bf4520 fillOpacity=15, strokeColor=#bf4520. Max 1–2 accent points.
- Point labels: at most 2–3 (focal + notable outliers), fontSize=10 fontColor=#2d3142, placed beside the point; never label all points.
- Trend line (only if visually obvious): single edge endArrow=none strokeColor=#2d3142 dashed=1 dashPattern=4 3, from lower-left toward upper-right region.
- Optional quadrant dividers: dashed edges at median x and y, strokeColor=#bfc0c0; quadrant labels fontSize=10 fontColor=#5a6580 in each corner.
- Axis tick labels fontSize=10 fontColor=#5a6580; title fontSize=14 fontStyle=1 fontColor=#2d3142.

## Styles
- Point: `ellipse;html=1;fillColor=#4f5d75;fillOpacity=20;strokeColor=#4f5d75;` (w=10,h=10)
- Focal point: `ellipse;html=1;fillColor=#bf4520;fillOpacity=15;strokeColor=#bf4520;` (w=12,h=12)
- Axis: `endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;`
- Gridline: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Trend line: `endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;dashed=1;dashPattern=4 3;`
- Point label: `text;html=1;fontSize=10;fontColor=#2d3142;align=left;`
- Tick label: `text;html=1;fontSize=10;fontColor=#5a6580;align=center;`
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="xax" value="" style="endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="64" y="480" as="sourcePoint"/><mxPoint x="760" y="480" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="yax" value="" style="endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="64" y="40" as="sourcePoint"/><mxPoint x="64" y="480" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="g1" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="64" y="260" as="sourcePoint"/><mxPoint x="760" y="260" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="p1" value="" style="ellipse;html=1;fillColor=#4f5d75;fillOpacity=20;strokeColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="200" y="380" width="10" height="10" as="geometry"/>
</mxCell>
<mxCell id="p2" value="" style="ellipse;html=1;fillColor=#bf4520;fillOpacity=15;strokeColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="520" y="140" width="12" height="12" as="geometry"/>
</mxCell>
<mxCell id="p2l" value="Payments" style="text;html=1;fontSize=10;fontColor=#2d3142;align=left;" vertex="1" parent="1">
  <mxGeometry x="536" y="138" width="90" height="16" as="geometry"/>
</mxCell>
<mxCell id="trend" value="" style="endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;dashed=1;dashPattern=4 3;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="96" y="440" as="sourcePoint"/><mxPoint x="700" y="120" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="tick" value="200" style="text;html=1;fontSize=10;fontColor=#5a6580;align=center;" vertex="1" parent="1">
  <mxGeometry x="195" y="492" width="40" height="14" as="geometry"/>
</mxCell>
```

## Pitfalls
- More than 30 points without clustering — mush; bin or use the beeswarm variant.
- A forced trend line on genuinely scattered data — dishonest.
- Labels on every point (label focal + 1–2 outliers only).
- Ad-hoc bubble size on a plain scatter — if a third value matters, use the bubble variant.
- Axes that include zero when the range is tiny and far from it (or omit zero when absolute position matters).

## Variants
- **Bubble:** third value as area: radius r = K·√value, one K for the whole figure (e.g. largest bubble ≈ 80px diameter); 5–15 items; draw largest first so small bubbles stay visible; every bubble keeps a muted stroke (fillOpacity 14–35, fainter on larger); one accent bubble max; label focal + 2–3 outliers only; area encodes the value, never radius-linear sizing; state the scale in a footnote.
- **Beeswarm:** one 8x8 ellipse per item (20–300 dots) on a single horizontal value axis, dodged up/down to avoid overlap (packing only, no meaning in the vertical offset); all non-focal dots identical fill (#2d3142 fillOpacity=55); at most one accent dot; label ≤6 dots; never move a dot along the value axis to open space.
- **Box plot:** horizontal only, 3–8 rows; per row a 32px-tall box rect (left=q1, right=q3) with a vertical median edge inside, whisker hairline edges with 16px caps, outliers as 8x8 ellipses strictly outside whiskers; non-focal rows fillColor=#4f5d75 fillOpacity=15 strokeColor=#4f5d75, focal row accent treatment; 160px left margin for row labels; never truncate the value axis.
