# Exploded Axonometric

**Best for:** one object or system drawn in parallel projection with its parts pulled apart along one vertical axis and labelled — device teardown, unboxing, assembly order, the layers of a stack the reader should see as physical parts.
**Draw.io approach:** each part is a 3D box via draw.io's `shape=isoCube` (2:1 dimetric look, `isoAngle≈26.57`); parts stack vertically with equal gaps; labels sit in a right-hand column with horizontal leader edges; dashed trace edges run vertically through the assembled footprint.

## Layout rules
- Canvas 800x600. Object column on the left/center (x ≈ 120–520), label column to its right (x ≈ 560–760). 2–5 parts, listed bottom to top; the bottom part stays at the "assembled" position.
- Each part: one `shape=isoCube` rect. Model sizes as multiples of 4. Top faces are what the reader sees — at most two levels of detail per part (top-face inset rect, micro detail).
- Parts side-by-side in the assembled object share one exploded level and lift together.
- Gap between levels: equal for every pair, roughly `max(0.5 × top-face height, 3 × thickest part)`, rounded to 4px — e.g. 48–72px. Never shrink the gap to fit the canvas; cut a part instead.
- Explode axis: vertical only. Parts move straight up; nothing rotates, nothing slides sideways.
- Paint order: bottom part first; within a level, parts farther back first. Containers (housing/box) split: back half before contained parts, front walls after.
- Trace lines: 1–2 dashed vertical edges (endArrow=none, strokeColor=#bfc0c0, dashed=1 dashPattern=4 3) running up through the extremes of the bottom part's outline to the underside of the top part, painted before the parts.
- Labels: one per part in the right column — name fontSize=13 bold fontColor=#2d3142 above a sublabel fontSize=10 fontColor=#4f5d75; a horizontal leader edge (endArrow=none strokeColor=#4f5d75 strokeWidth=1) from the part's right extreme at mid-thickness to 12px left of the column. Leaders never bend or cross parts. Focal part's leader + sublabel in accent (#bf4520); its name stays ink. No numbered callouts, no legend.
- Focal part: exactly one, fillColor=#F2E7E4 strokeColor=#bf4520; other parts neutral (e.g. fillColor=#E3E8EE strokeColor=#2d3142) — never faded with opacity. No shadows, no gradients on faces.

## Styles
- Part (neutral): `shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E3E8EE;strokeColor=#2d3142;strokeWidth=1;`
- Focal part: `shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;`
- Top-face inset: `shape=isoRectangle;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E7E5EA;strokeColor=#2d3142;strokeWidth=1;`
- Leader: `endArrow=none;html=1;strokeColor=#4f5d75;strokeWidth=1;` (focal: strokeColor=#bf4520)
- Trace line: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;dashed=1;dashPattern=4 3;`
- Part name: `text;html=1;fontSize=13;fontStyle=1;fontColor=#2d3142;align=left;`
- Part sublabel: `text;html=1;fontSize=10;fontColor=#4f5d75;align=left;` (focal: fontColor=#bf4520)
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<!-- Three parts pulled apart vertically; equal 64px gaps between levels. -->
<mxCell id="title" value="App stack teardown" style="text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="120" y="40" width="300" height="20" as="geometry"/>
</mxCell>
<mxCell id="traceL" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;dashed=1;dashPattern=4 3;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="200" y="440" as="sourcePoint"/><mxPoint x="200" y="120" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="traceR" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;dashed=1;dashPattern=4 3;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="440" y="440" as="sourcePoint"/><mxPoint x="440" y="120" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="base" value="" style="shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E3E8EE;strokeColor=#2d3142;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="160" y="400" width="280" height="120" as="geometry"/>
</mxCell>
<mxCell id="mid" value="" style="shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E3E8EE;strokeColor=#2d3142;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="160" y="216" width="280" height="80" as="geometry"/>
</mxCell>
<mxCell id="focal" value="" style="shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="160" y="96" width="280" height="64" as="geometry"/>
</mxCell>
<mxCell id="lead1" value="" style="endArrow=none;html=1;strokeColor=#bf4520;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="444" y="128" as="sourcePoint"/><mxPoint x="560" y="128" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="lab1" value="Agent harness&#10;RUNTIME + TOOLS" style="text;html=1;fontSize=13;fontStyle=1;fontColor=#2d3142;align=left;verticalAlign=top;" vertex="1" parent="1">
  <mxGeometry x="568" y="112" width="220" height="36" as="geometry"/>
</mxCell>
```

## Pitfalls
- Hand-placed coordinates that don't respect one projection — keep a consistent isoAngle and aligned x for all parts.
- Outline-only parts with no face shading — the box flips between two readings.
- Parts rotating or exploding along two axes — vertical only, one axis.
- Unequal gaps, or a gap shrunk to fit the canvas.
- Labels on the parts, angled with a face, spread across two columns, or numbered callouts with a key.
- More than one accented part, or fading non-focal parts with opacity.
- Gradients, shadows, or glow — flat fills only.
