# Bar / Column Chart

**Best for:** comparing discrete quantities across categories or time intervals — one numeric value per category, where the comparison between bars is the message (or, in the dumbbell variant, exactly two values whose difference is the message).
**Draw.io approach:** vertical plot frame made of hairline edges (endArrow=none) for axis and gridlines; each bar is a thin rectangle standing on the baseline; value labels are small texts above bar tops.

## Layout rules
- Canvas 800x600. Plot area: left 64 (y-axis labels), bottom 60 (x-axis labels), top 40, right 40 → plot band x 64–760, baseline y=480, top y=40.
- 4–8 bars. Bar width ≥ 50% of column pitch (gap never exceeds bar): e.g. 6 bars on a 96px pitch, width 56, starting at x=96.
- Baseline (x-axis): horizontal edge y=480 from x=64 to x=760, strokeColor=#2d3142, strokeWidth=1, endArrow=none. Y-axis line: vertical edge x=64 from y=40 to y=480, same style.
- 4–6 horizontal gridlines: edges endArrow=none strokeColor=#bfc0c0 strokeWidth=1 (optionally dashed=1) spanning the plot width at equal intervals.
- Y-axis tick labels: right-aligned text fontSize=10 fontColor=#5a6580 ending ~8px left of x=64. X-axis category labels centered under each bar, fontSize=10–12 fontColor=#2d3142.
- Value label above each bar top (8px gap), fontSize=10, fontColor=#4f5d75; focal bar's label in fontColor=#bf4520.
- Y scale always starts at 0. One focal bar max: fillOpacity≈12 accent fill + accent stroke; all others muted-tint fill + muted stroke.
- Title: text fontSize=14 fontStyle=1 fontColor=#2d3142 top-left.

## Styles
- Bar (default): `rounded=0;whiteSpace=wrap;html=1;fillColor=#4f5d75;fillOpacity=15;strokeColor=#4f5d75;`
- Focal bar: `rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;fillOpacity=12;strokeColor=#bf4520;`
- Axis / baseline: `endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;`
- Gridline: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Tick label: `text;html=1;fontSize=10;fontColor=#5a6580;align=right;`
- Category label: `text;html=1;fontSize=10;fontColor=#2d3142;align=center;`
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="base" value="" style="endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="64" y="480" as="sourcePoint"/><mxPoint x="760" y="480" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="grid1" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="64" y="260" as="sourcePoint"/><mxPoint x="760" y="260" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="b1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#4f5d75;fillOpacity=15;strokeColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="96" y="320" width="56" height="160" as="geometry"/>
</mxCell>
<mxCell id="b1v" value="42" style="text;html=1;fontSize=10;fontColor=#4f5d75;align=center;" vertex="1" parent="1">
  <mxGeometry x="96" y="304" width="56" height="14" as="geometry"/>
</mxCell>
<mxCell id="b2" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;fillOpacity=12;strokeColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="192" y="200" width="56" height="280" as="geometry"/>
</mxCell>
<mxCell id="b2v" value="73" style="text;html=1;fontSize=10;fontColor=#bf4520;align=center;" vertex="1" parent="1">
  <mxGeometry x="192" y="184" width="56" height="14" as="geometry"/>
</mxCell>
<mxCell id="b2c" value="Mar" style="text;html=1;fontSize=10;fontColor=#2d3142;align=center;" vertex="1" parent="1">
  <mxGeometry x="180" y="492" width="80" height="16" as="geometry"/>
</mxCell>
```

## Variants
- **Grouped bars:** two bars per category side by side; primary series accent, secondary series-1 (#7c8f6f); max 2 groups.
- **Stacked bars:** segments stacked to a total, focal segment in accent, others muted tints (#E3E8EE, #E7E5EA); print the total above each stack.
- **Dumbbell:** horizontal rows, two dots per row on one shared scale joined by a hairline. Row label right-aligned at left margin; connector edge strokeColor=#2d3142 strokeWidth=1; reference end = hollow ellipse (fillColor=none, strokeColor=#4f5d75), focal end = solid accent ellipse (fillColor=#bf4520, strokeColor=#2d3142). Accent repeats on every row (it marks the series, not a focal row). 4–8 rows, pitch 48–88px. Never truncate the value axis; label both endpoints with real values.

## Pitfalls
- More than 8 bars without grouping — illegible; group into periods or split.
- Truncated y-axis (not starting at 0) — distorts the comparison.
- Accent on more than one bar.
- 3-D extrusion, shadows, gradients — flat fills only.
- Category labels rotated steeply; prefer short labels or a horizontal layout.
