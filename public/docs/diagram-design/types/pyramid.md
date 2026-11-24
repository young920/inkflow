# Pyramid / Funnel

**Best for:** hierarchy of needs, prioritization ranks, value pyramids, conversion funnels, content importance stacks.
**Draw.io approach:** 4–6 stacked trapezoid shapes (draw.io `shape=trapezoid`), widths decreasing toward the apex (pyramid, point up) or toward the bottom (funnel, point down); labels centered inside each layer.

## Layout rules
- Canvas 800x600. Centered on x=400. 4–6 layers, each 56–64px tall, stacked with no gap (hairline stroke separates them). Total block e.g. y 120–440.
- Pick ONE orientation: pyramid (apex up — narrow top = most important/rarest) or funnel (apex down — narrow bottom = conversion/smallest group). Never mix.
- Widths decrease linearly from base to apex (pyramid) or top to bottom (funnel). For real funnel data widths must be honest — proportional to count/percentage, not decorative equal steps.
- Each layer is one trapezoid shape. draw.io trapezoid narrows at the TOP by default (use for pyramid layers); for funnel layers add `flipV=1` so it narrows at the bottom. Control the slope with `size=` (ratio 0.10–0.30 per layer, increasing toward the apex).
- Each layer carries: name centered inside (fontSize=12–14 bold fontColor=#2d3142, embedded in the shape value with a line break, or as a separate text node), optional sublabel (fontSize=10 fontColor=#4f5d75), and an optional side annotation to the right of the layer (e.g. funnel drop-off `−40%`, fontSize=10 fontColor=#4f5d75, left-aligned at x≈600).
- Fill: pick ONE treatment — (a) subtle graded tints using flat palette fills (e.g. base #E3E8EE → mid #E7E5EA → upper #F1E9DD), or (b) all cells `fillColor=none` (or uniform tint) with hairline dividers. Do not mix.
- Stroke: 1px between layers strokeColor=#bfc0c0; outer silhouette 1px strokeColor=#4f5d75.
- Accent on ONE layer only: pyramid apex, funnel conversion layer, or the critical bottleneck — fillColor=#F2E7E4 strokeColor=#bf4520 (text may take fontColor=#bf4520).
- Optional left-margin axis arrow: vertical edge (endArrow=block) with an uppercase label (`RARER`, `DROP-OFF`, fontSize=10 fontColor=#5a6580).

## Styles
- Pyramid layer: `shape=trapezoid;whiteSpace=wrap;html=1;size=0.18;fillColor=#E3E8EE;strokeColor=#bfc0c0;strokeWidth=1;fontSize=13;fontStyle=1;fontColor=#2d3142;`
- Funnel layer (same, flipped): `shape=trapezoid;whiteSpace=wrap;html=1;flipV=1;size=0.18;fillColor=#E3E8EE;strokeColor=#bfc0c0;strokeWidth=1;fontSize=13;fontStyle=1;fontColor=#2d3142;`
- Focal layer: `shape=trapezoid;whiteSpace=wrap;html=1;size=0.12;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;fontSize=13;fontStyle=1;fontColor=#bf4520;`
- Side annotation: `text;html=1;fontSize=10;fontColor=#4f5d75;align=left;`
- Axis arrow: `endArrow=block;endFill=1;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Axis label: `text;html=1;fontSize=10;fontColor=#5a6580;`
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<!-- Pyramid: widths 480 (base) → 360 → 240 → 120 (apex), layers 80px tall, centered x=400 -->
<mxCell id="title" value="Support priorities" style="text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="160" y="72" width="300" height="20" as="geometry"/>
</mxCell>
<mxCell id="L1" value="Good" style="shape=trapezoid;whiteSpace=wrap;html=1;size=0.12;fillColor=#E3E8EE;strokeColor=#bfc0c0;strokeWidth=1;fontSize=13;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="160" y="360" width="480" height="80" as="geometry"/>
</mxCell>
<mxCell id="L2" value="Fast" style="shape=trapezoid;whiteSpace=wrap;html=1;size=0.16;fillColor=#E7E5EA;strokeColor=#bfc0c0;strokeWidth=1;fontSize=13;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="220" y="280" width="360" height="80" as="geometry"/>
</mxCell>
<mxCell id="L3" value="Cheap" style="shape=trapezoid;whiteSpace=wrap;html=1;size=0.22;fillColor=#F1E9DD;strokeColor=#bfc0c0;strokeWidth=1;fontSize=13;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="280" y="200" width="240" height="80" as="geometry"/>
</mxCell>
<mxCell id="L4" value="All three" style="shape=trapezoid;whiteSpace=wrap;html=1;flipV=1;size=0.12;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;fontSize=13;fontStyle=1;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="340" y="120" width="120" height="80" as="geometry"/>
</mxCell>
<mxCell id="ax" value="" style="endArrow=block;endFill=1;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="120" y="440" as="sourcePoint"/><mxPoint x="120" y="120" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="axl" value="RARER" style="text;html=1;fontSize=10;fontColor=#5a6580;align=center;" vertex="1" parent="1">
  <mxGeometry x="96" y="96" width="60" height="16" as="geometry"/>
</mxCell>
```

## Pitfalls
- 7+ layers — illegible; compress or split.
- Pyramid for non-hierarchical data (use a tree or bar chart).
- Dishonest widths — fake equal spacing when funnel drops are unequal.
- Accent on the base layer — dilutes the "apex = rare" signal.
- Mixing pyramid and funnel orientations on one diagram.
