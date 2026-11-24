# User Journey Map

**Best for:** what a person does across the stages of an experience and how it feels at each one - the sentiment curve is the load-bearing element; without a nameable feeling per stage, use Process or Timeline instead.
**Draw.io approach:** a vertical stack - stage header columns on top, a sentiment "curve" built from positioned dots and connecting edge segments over reference hairlines, then labelled content rows (ACTIONS, TOUCHPOINTS), with pain-marker tags under the trough stage.

## Layout rules
- One persona per map. Max 6 stages; use 5 for the standard canvas: 5 columns of 140px width with 12px gutters, starting at x=100 (after a 100px left label margin): col_left(i) = 100 + i x 152.
- Stage headers: per column, an uppercase eyebrow text "STAGE 1" (fontSize=10, fontColor=#4f5d75) at y=24 over the stage name (fontSize=12, fontStyle=1, fontColor=#2d3142) at y=40, both centered on the column.
- Sentiment band: y=72..232 (160px tall). Three horizontal reference hairline edges (endArrow=none, strokeColor=#bfc0c0) at y=80 (HIGH), y=152 (NEUTRAL), y=224 (LOW); level labels (fontSize=10, fontColor=#4f5d75) right-aligned in the left margin. Sentiment values are ORDINAL: HIGH / MED-HIGH / NEUTRAL / MED-LOW / LOW - never numeric scores, never emoji.
- Sentiment curve: one 12x12 dot (ellipse) per stage at the snapped level's hairline y (interpolate for MED-* levels); dot x = column center. Connect consecutive dots with straight edge segments (strokeColor=#4f5d75, strokeWidth=1.5). This is a data curve, not a connector - no orthogonal routing needed for it.
- Trough stage (the lowest dot): its dot AND its incoming segment use accent (#bf4520). This is accent element one.
- Content rows below: y=240 onwards. Row label (uppercase, fontSize=10, fontColor=#4f5d75) in the left margin; ACTIONS row: one short line per stage (fontSize=11, fontColor=#2d3142); TOUCHPOINTS row: fontSize=10, fontColor=#5a6580. Optional third row same treatment. Hairline edges separate rows, spanning from x=100 to the last column's right edge.
- Pain markers: max 2, only on the trough stage(s) - a small tag rect (120x20, fillColor=#F2E7E4, strokeColor=#bf4520, dashed, dashPattern=4 4) under that stage's actions cell with the friction named (fontSize=9). Accent element two.
- Full-width hairline edge above the bottom, then a legend strip: three keys - sentiment line, trough highlight, pain-marker tag.

## Styles
- Stage eyebrow / row label: `text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;` (row labels use align=left)
- Stage name: `text;html=1;align=center;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#2d3142;`
- Sentiment dot: `ellipse;html=1;fillColor=#2d3142;strokeColor=none;` - wait: use muted `ellipse;html=1;fillColor=#4f5d75;strokeColor=none;`
- Trough dot: `ellipse;html=1;fillColor=#bf4520;strokeColor=#bf4520;`
- Curve segment: `edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=1.5;endArrow=none;` (trough segment: strokeColor=#bf4520)
- Reference hairline: `edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;`
- Action text: `text;html=1;align=center;verticalAlign=top;fontSize=11;fontColor=#2d3142;whiteSpace=wrap;`
- Touchpoint text: `text;html=1;align=center;verticalAlign=top;fontSize=10;fontColor=#5a6580;whiteSpace=wrap;`
- Pain marker tag: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;dashed=1;dashPattern=4 4;fontSize=9;fontColor=#bf4520;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="s2h" value="STAGE 2" style="text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="176" y="24" width="140" height="16" as="geometry"/>
</mxCell>
<mxCell id="s2n" value="Hit the limit" style="text;html=1;align=center;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="176" y="40" width="140" height="20" as="geometry"/>
</mxCell>
<mxCell id="hl1" value="" style="edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="100" y="80" as="sourcePoint"/><mxPoint x="760" y="80" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="dot2" value="" style="ellipse;html=1;fillColor=#bf4520;strokeColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="240" y="218" width="12" height="12" as="geometry"/>
</mxCell>
<mxCell id="seg2" value="" style="edgeStyle=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="96" y="146" as="sourcePoint"/><mxPoint x="246" y="224" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="pain2" value="No self-serve upgrade" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;dashed=1;dashPattern=4 4;fontSize=9;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="176" y="316" width="140" height="20" as="geometry"/>
</mxCell>
```

## Pitfalls
- No sentiment curve, or all-flat sentiment - if you cannot name a feeling per stage, this is a Process/Timeline diagram.
- Numeric sentiment axis (0-100 scores) or emoji markers - sentiment is five named ordinal levels on hairlines.
- More than 6 stages or two personas overlaid - split into two journeys; one curve per map.
- Pain markers on every stage - max 2, only at the trough; if nothing is un-marked, nothing is focal.
- Rotated (vertical) row labels - row labels stay horizontal in the left margin.

## Variants
- **Third content row:** a metric or owner row with the same treatment as TOUCHPOINTS (fontSize=10, fontColor=#5a6580) - max 3 content rows total.
