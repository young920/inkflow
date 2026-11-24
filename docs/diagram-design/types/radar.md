# Radar / Spider

**Best for:** comparing 3–5 entities across 3–5 quantitative criteria on a single normalized 0–N scale — capability matrices, product evaluations, scorecards.
**Draw.io approach:** spokes and grid rings drawn as hairline edges from a center point; each series is a closed chain of edges through its computed vertices; vertex dots only on the focal series.

## Layout rules
- Canvas 800x600. Center (400, 300), outer radius R=160. N axes (3–5), equally spaced, first axis at the top going clockwise: for axis i of N, angle = −90° + 360°·i/N; vertex = (400 + R·cos, 300 + R·sin). Above 5 axes → split or use a table.
- Axis spokes: edges from center (400,300) to each outer vertex, endArrow=none strokeColor=#bfc0c0 strokeWidth=1 — no arrowheads.
- Five concentric grid rings at 0.2/0.4/0.6/0.8/1.0 of R, drawn as closed chains of edges connecting the ring vertices on each axis (rings are polygons, not circles). Use strokeColor=#bfc0c0 for all.
- Axis labels: one word per spoke, placed ~16px outside the outer ring along the axis vector; fontSize=10–11 bold fontColor=#2d3142. Top/bottom labels centered; right-side labels left-aligned; left-side labels right-aligned.
- Scale ticks (e.g. 2 4 6 8 10) ONLY on the first (top) axis, fontSize=10 fontColor=#4f5d75, just left of the axis.
- Series: 3–5 series max. For value v on scale S, vertex = center + (v/S)·(outer vertex − center). Each series is a closed chain of edges through its vertices (last vertex connects back to the first), endArrow=none. Focal series strokeColor=#bf4520 strokeWidth=1.5; non-focal use series palette (#7c8f6f, #5e7a9b, #b8915a, #9c6b50) strokeWidth=1. Optionally simulate area weight with a low-opacity flat fill behind the focal chain (fillColor=#F2E7E4 on an inner ellipse is NOT faithful — prefer the chain alone, or stack fillOpacity on a series-colored ellipse matched to the polygon bounds).
- Vertex dots ONLY on the focal series: 8x8 ellipses fillColor=#bf4520 at each vertex. Non-focal series: stroke only.
- Drawing order: rings → spokes → labels → ticks → non-focal series → focal series → focal dots → legend. Legend: horizontal strip at bottom, 16x8 rect swatch per entity + name. All axes must share one normalized 0–N scale starting at 0.

## Styles
- Spoke / ring edge: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Focal series edge: `endArrow=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;`
- Non-focal series edge: `endArrow=none;html=1;strokeColor=#7c8f6f;strokeWidth=1;`
- Focal vertex dot: `ellipse;html=1;fillColor=#bf4520;strokeColor=none;` (w=8,h=8)
- Axis label: `text;html=1;fontSize=10;fontStyle=1;fontColor=#2d3142;align=center;`
- Scale tick: `text;html=1;fontSize=10;fontColor=#4f5d75;align=right;`
- Legend swatch: `rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;strokeColor=none;` (w=16,h=8)
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<!-- Center (400,300), R=160, N=5. Outer vertices: (400,140) (552,252) (494,429) (306,429) (248,252) -->
<mxCell id="spoke0" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="400" y="300" as="sourcePoint"/><mxPoint x="400" y="140" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="spoke1" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="400" y="300" as="sourcePoint"/><mxPoint x="552" y="252" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="ring0" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="400" y="204" as="sourcePoint"/><mxPoint x="471" y="271" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="ring1" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="471" y="271" as="sourcePoint"/><mxPoint x="436" y="378" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="axl0" value="Throughput" style="text;html=1;fontSize=10;fontStyle=1;fontColor=#2d3142;align=center;" vertex="1" parent="1">
  <mxGeometry x="336" y="116" width="128" height="16" as="geometry"/>
</mxCell>
<mxCell id="tick1" value="8" style="text;html=1;fontSize=10;fontColor=#4f5d75;align=right;" vertex="1" parent="1">
  <mxGeometry x="360" y="184" width="24" height="14" as="geometry"/>
</mxCell>
<mxCell id="fs1" value="" style="endArrow=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="400" y="156" as="sourcePoint"/><mxPoint x="537" y="257" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="fd1" value="" style="ellipse;html=1;fillColor=#bf4520;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="396" y="152" width="8" height="8" as="geometry"/>
</mxCell>
```

## Pitfalls
- More than 5 series or more than 5 axes — mush; split into two charts or a table.
- Axes on inconsistent native scales without normalizing to 0–N first — radar compares shapes, not absolute values.
- Zero-baseline tricks (inner ring starting above 0) — the grid starts at 0.
- Dots on every series — only the focal carries dots.
- 2-series radar (a bar chart is clearer) or non-quantitative axes (e.g. "color" mixed with "speed").
- Using all 5 palette hues — only as many as there are non-focal entities.
