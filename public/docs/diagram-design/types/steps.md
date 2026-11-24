# Steps

**Best for:** a short, ordered sequence of stages where the order is the claim - methods, playbooks, onboarding paths, launch checklists, "how it works" explainers.
**Draw.io approach:** one horizontal segmented rail (thin rectangles) with a circular medallion per stage sitting on it, number above, title and one-two-line description below. No arrows - the rail itself expresses order.

## Layout rules
- 3-7 steps, left to right, centered in the canvas. For n steps: stage width = min(224, floor(560 / n) rounded down to 4); rail runs from x = (800 - n*stage_w)/2 to (800 + n*stage_w)/2.
- Rail segments: each stage owns one stage_w x 16 rect at y=280, alternating fill #E4E6E8 and #ECECEC to make segmentation visible. Segments touch end to end - no gaps.
- Focal rail segment (exactly one stage): fill #F2E7E4 with accent stroke #bf4520.
- Medallion: ellipse 72x72 centered on its segment at y=252 (center y=288); fill #ffffff, stroke #2d3142 strokeWidth=1; the opaque fill masks the rail beneath. Focal medallion: fill #F2E7E4, stroke #bf4520.
- Inside medallion: optional 24x24 icon or the stage number; keep it simple - a number text (fontSize=12, fontStyle=1) centered works.
- Number label above: two-digit "01".."07", fontSize=10, fontColor=#4f5d75 (accent #bf4520 for focal), centered at stage_cx, y=180; a 1x32 vertical rule line from y=196 to y=232 below it (accent for focal).
- Title under medallion: fontSize=12, fontStyle=1, fontColor=#2d3142, centered at y=340.
- Description: fontSize=10, fontColor=#5a6580, max 2 short lines (<=26 chars each), centered at y=364 and y=380.
- NO arrows between stages - the rail already says "next". NO rainbow coloring - one hue across all stages, accent only on the focal stage.

## Styles
- Rail segment: `rounded=0;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=none;`
- Rail segment (focal): `rounded=0;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;`
- Medallion: `ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontStyle=1;`
- Medallion (focal): `ellipse;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontStyle=1;fontColor=#bf4520;`
- Number label: `text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;`
- Guide rule (edge, no arrow): `edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;`
- Title: `text;html=1;align=center;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#2d3142;`
- Description: `text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#5a6580;whiteSpace=wrap;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="r1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="200" y="280" width="176" height="16" as="geometry"/>
</mxCell>
<mxCell id="r2" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="376" y="280" width="176" height="16" as="geometry"/>
</mxCell>
<mxCell id="r3" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="552" y="280" width="176" height="16" as="geometry"/>
</mxCell>
<mxCell id="m2" value="02" style="ellipse;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontStyle=1;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="428" y="252" width="72" height="72" as="geometry"/>
</mxCell>
<mxCell id="t2" value="Build" style="text;html=1;align=center;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="376" y="336" width="176" height="20" as="geometry"/>
</mxCell>
<mxCell id="d2" value="Gather evidence from&#10;customers and operators" style="text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#5a6580;whiteSpace=wrap;" vertex="1" parent="1">
  <mxGeometry x="376" y="356" width="176" height="36" as="geometry"/>
</mxCell>
```

## Pitfalls
- Rainbow stage bands with no categorical meaning - all stages share the neutral treatment; accent only on the focal stage.
- Arrowheads between adjacent segments - the left-to-right rail already encodes order; arrows duplicate it.
- Paragraphs under each stage - two short lines is the ceiling; rewrite copy rather than shrink font.
- Unequal rail segments or gaps between them - segments touch end to end at identical y, width, height.
- Using Steps for dated events (use Timeline), branching decisions (Flowchart), or actor handoffs (Swimlane/Process).
