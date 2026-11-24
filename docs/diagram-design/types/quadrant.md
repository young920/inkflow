# Quadrant

**Best for:** prioritization (Impact × Effort), positioning (Reach × Frequency), portfolio maps, 2×2 decision frames.
**Draw.io approach:** two crossing axis edges (endArrow=none) through the canvas center; items are small filled ellipses with nearby text labels; the consultant variant replaces dots with four named scenario rectangles around the cross.

## Layout rules
- Canvas 800x600. Axis cross through center: horizontal edge y=300 from x=120 to x=680; vertical edge x=400 from y=100 to y=500. strokeColor=#2d3142, strokeWidth=1, endArrow=none.
- Leave 60–80px inside each canvas edge so single-word axis labels fit beyond the tips. Axis labels: one word, UPPERCASE, fontSize=10, fontColor=#5a6580, placed ~12–20px beyond the tip, flanking the axis — never sitting on the axis line. Never label at the midpoint. No arrows glyphs, no "HIGH/LOW".
- Items: 8x8 ellipses (r=4), fillColor=#2d3142, positioned in quadrants at least 16px from both axes. Labels 8–10px from the dot, fontSize=10–12, fontColor=#2d3142; never let a label cross an axis line.
- Focal item: the "do first" item (usually top-right) takes fillColor=#bf4520. Max ~12 items; cluster or split beyond that.
- Consultant variant (2×2 scenario matrix): four equal rectangles (e.g. 200x140) with a 40–48px gap from the cross — the axes pass between cells, not through them. Axes double-ended: endArrow=block AND startArrow=block, strokeColor=#2d3142. Cell corner tags "01 · DIM-A / DIM-B" (uppercase, fontSize=8, fontColor=#4f5d75) must match the axis words exactly. Exactly one focal cell: fillColor=#F2E7E4, strokeColor=#bf4520; cell title fontSize=12 bold, description fontSize=10 fontColor=#4f5d75.

## Styles
- Axis: `endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;` (edge with explicit sourcePoint/targetPoint)
- Double-ended axis (consultant): `endArrow=block;endFill=1;startArrow=block;startFill=1;html=1;strokeColor=#2d3142;strokeWidth=1;`
- Item dot: `ellipse;html=1;fillColor=#2d3142;strokeColor=none;` (w=8,h=8)
- Focal dot: `ellipse;html=1;fillColor=#bf4520;strokeColor=none;` (w=8,h=8)
- Item label: `text;html=1;fontSize=10;fontColor=#2d3142;align=left;verticalAlign=middle;`
- Axis label: `text;html=1;fontSize=10;fontColor=#5a6580;` (single word, uppercase)
- Consultant cell (non-focal): `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=6;strokeColor=#4f5d75;`
- Focal cell: `rounded=0;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="axH" value="" style="endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="120" y="300" as="sourcePoint"/><mxPoint x="680" y="300" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="axV" value="" style="endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="400" y="100" as="sourcePoint"/><mxPoint x="400" y="500" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="axL1" value="IMPACT" style="text;html=1;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="668" y="272" width="80" height="16" as="geometry"/>
</mxCell>
<mxCell id="axL2" value="EFFORT" style="text;html=1;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="404" y="88" width="80" height="16" as="geometry"/>
</mxCell>
<mxCell id="item1" value="" style="ellipse;html=1;fillColor=#bf4520;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="548" y="160" width="8" height="8" as="geometry"/>
</mxCell>
<mxCell id="item1L" value="Quick win" style="text;html=1;fontSize=10;fontColor=#2d3142;align=left;" vertex="1" parent="1">
  <mxGeometry x="560" y="156" width="100" height="16" as="geometry"/>
</mxCell>
<mxCell id="item2" value="" style="ellipse;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="220" y="200" width="8" height="8" as="geometry"/>
</mxCell>
```

## Pitfalls
- Four quadrants filled with different colors — position and labels do the work; extra color noise weakens it. Keep the background empty.
- Items sitting on an axis line (ambiguous quadrant) or labels crossing the axis.
- Missing or verbose axis names: one word per tip, no glyphs, no HIGH/LOW modifiers.
- More than one accent item — accent marks only the "do first" element.
- Consultant variant: corner tags disagreeing with axis labels, unnamed cells ("Scenario 1"), or dots inside cells (if position matters, use the standard quadrant instead).
