# Line Chart

**Best for:** continuous trends over time or a sequential index — signups over weeks, revenue by month, latency over releases. Direction and rate of change between points is the message.
**Draw.io approach:** the series is a single edge with intermediate waypoints (one mxPoint per data point); axes and gridlines are hairline edges; focal-series points are small filled ellipses on the vertices.

## Layout rules
- Canvas 800x600. Plot area: left 64, bottom 60, top 40, right 40 → plot band x 64–760, baseline y=480, top y=40.
- 4–12 data points per series, evenly spaced in x. X labels centered under each point x, fontSize=10 fontColor=#5a6580.
- X-axis: horizontal edge y=480 x 64→760; Y-axis: vertical edge x=64 y 40→480; both endArrow=none strokeColor=#2d3142 strokeWidth=1. 4–6 horizontal gridlines: edges endArrow=none strokeColor=#bfc0c0 strokeWidth=1.
- Series: one edge per series, endArrow=none, straight routing, waypoints at (x, y) of each data point. Focal series strokeColor=#bf4520 strokeWidth=1.5; non-focal strokeColor from series palette (#7c8f6f, #5e7a9b, #b8915a, #9c6b50) strokeWidth=1. Max 5 series; apply palette in order.
- Vertex dots only on the focal series: 8x8 ellipses (r=4) fillColor=#bf4520 strokeColor=none at each waypoint. Non-focal series: line only, no dots.
- Optional area fill (focal only): a filled rectangle is NOT usable — skip the area, or approximate with a very low-opacity accent rectangle spanning only where the trend is roughly flat. Default: no fill.
- Legend: horizontal strip at the bottom; each key is a 16x8 rectangle in the series fill/stroke color plus the entity name (fontSize=10 fontColor=#2d3142). Title: fontSize=14 fontStyle=1 fontColor=#2d3142.

## Styles
- Focal series line: `endArrow=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;` (edge with Array as="points" waypoints)
- Non-focal series line: `endArrow=none;html=1;strokeColor=#7c8f6f;strokeWidth=1;`
- Focal vertex dot: `ellipse;html=1;fillColor=#bf4520;strokeColor=none;` (w=8,h=8)
- Axis: `endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;`
- Gridline: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Axis tick label: `text;html=1;fontSize=10;fontColor=#5a6580;align=center;`
- Legend swatch: `rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;strokeColor=none;` (w=16,h=8)
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="title" value="Latency by release" style="text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="64" y="16" width="300" height="20" as="geometry"/>
</mxCell>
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
<mxCell id="s1" value="" style="endArrow=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="96" y="400" as="sourcePoint"/><mxPoint x="720" y="140" as="targetPoint"/>
    <Array as="points"><mxPoint x="252" y="330"/><mxPoint x="408" y="360"/><mxPoint x="564" y="220"/></Array>
  </mxGeometry>
</mxCell>
<mxCell id="s1d1" value="" style="ellipse;html=1;fillColor=#bf4520;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="92" y="396" width="8" height="8" as="geometry"/>
</mxCell>
<mxCell id="s2" value="" style="endArrow=none;html=1;strokeColor=#7c8f6f;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="96" y="440" as="sourcePoint"/><mxPoint x="720" y="420" as="targetPoint"/>
    <Array as="points"><mxPoint x="252" y="430"/><mxPoint x="408" y="435"/><mxPoint x="564" y="425"/></Array>
  </mxGeometry>
</mxCell>
<mxCell id="xl1" value="R1" style="text;html=1;fontSize=10;fontColor=#5a6580;align=center;" vertex="1" parent="1">
  <mxGeometry x="76" y="492" width="40" height="14" as="geometry"/>
</mxCell>
```

## Pitfalls
- More than 5 series — visual mush; reduce or split into two charts.
- Series not starting at a shared zero baseline (unless explicitly annotated).
- Smoothed curves when the data is sampled — straight segments between waypoints are honest.
- Dots on every series (only the focal gets dots when there are 3+ series).
- Connecting discontinuous segments without a visual gap.

## Variants
- **Slopegraph:** exactly two states, 4–10 series, two vertical axis rules (edges at x≈240 and x≈560, y 40→440); each series is one straight edge between its two endpoints with dots at both ends (focal 8x8, others 6x6 ellipses); every endpoint prints name + value; NO gridlines; one accent series, others muted strokes; both axes must share scale and units.
- **Ridgeline:** one distribution per series; 3–12 baseline hairlines on a fixed 48–64px pitch, each ridge drawn as a chained-edge outline closing on its baseline; one accent ridge, others muted strokes; one shared amplitude for all ridges — state it in a source note.
- **Streamgraph:** 3–24 periods, 2–6 layers stacked symmetrically about a hidden midline (y≈240); draw each layer as a closed chain of edges; do NOT paint the midline; no y-axis or gridlines; totals live in the legend.
- **Bump chart:** 3–6 snapshots as vertical axis rules; series rank lines on a fixed row pitch (e.g. 56px, y = 88 + 56 × (rank−1)); dots at every vertex; straight segments, never curves; state the ranking key in a footnote.
