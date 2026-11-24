# Waterfall Chart

**Best for:** how a start total becomes an end total through signed contributions — budget bridge, headcount deltas, P&L walk. Every bar anchors the total or bridges one running level to the next.
**Draw.io approach:** vertical bars like a column chart, but bridge bars FLOAT between consecutive running-total levels; horizontal hairline edges ("carries") connect each bar to the next at the shared level.

## Layout rules
- Canvas 800x600. Plot band x 64–760, baseline y=480, top y=40 (same frame as bar chart). Left→right narrative order: start total, signed bridges, optional subtotal, end total.
- 3–8 bars total, at most one subtotal. Bar width ≥ 50% of pitch: e.g. width 56 on an 88px pitch starting x=88.
- Totals anchor: full-height rect from baseline y=480 up to their value, fill `#2d3142 fillOpacity=8` + strokeColor=#2d3142 — the heaviest marks.
- Bridges float: an increase rises FROM the previous running level (top = new level, bottom = old level); a decrease falls from it (top = old level, bottom = new level). Increase: fillColor=#4f5d75 fillOpacity=15 strokeColor=#4f5d75. Decrease: hollow — fillColor=none strokeColor=#4f5d75. Sign is carried by fill weight AND the signed printed label, never by hue.
- Focal bridge (≤1, optional): fillColor=#bf4520 fillOpacity=12 strokeColor=#bf4520 with accent value label; its sign treatment is replaced, geometry unchanged.
- Carry edge between every adjacent bar pair at the running-total level: from right edge of one bar to left edge of the next, endArrow=none strokeColor=#2d3142 strokeWidth=1. Without carries the chart is wrong.
- Y scale starts at the domain floor (0 when values are non-negative); never truncate.
- Value labels fontSize=10 fontColor=#4f5d75 (focal #bf4520): totals and increases 8px ABOVE the bar top; decreases 12px BELOW the bar bottom; deltas print explicit sign (+64 / −38), totals unsigned. Y-axis + 4–6 faint gridlines as in bar chart. Category labels under each bar, fontSize=10 fontColor=#2d3142. Legend: one key per treatment used (total / increase / decrease / focal).

## Styles
- Total bar: `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=8;strokeColor=#2d3142;strokeWidth=1;`
- Increase bridge: `rounded=0;whiteSpace=wrap;html=1;fillColor=#4f5d75;fillOpacity=15;strokeColor=#4f5d75;strokeWidth=1;`
- Decrease bridge (hollow): `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#4f5d75;strokeWidth=1;`
- Focal bridge: `rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;fillOpacity=12;strokeColor=#bf4520;strokeWidth=1;`
- Carry: `endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;`
- Gridline: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Value label: `text;html=1;fontSize=10;fontColor=#4f5d75;align=center;`
- Category label: `text;html=1;fontSize=10;fontColor=#2d3142;align=center;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="total1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=8;strokeColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="88" y="272" width="56" height="208" as="geometry"/>
</mxCell>
<mxCell id="total1v" value="240" style="text;html=1;fontSize=10;fontColor=#4f5d75;align=center;" vertex="1" parent="1">
  <mxGeometry x="88" y="256" width="56" height="14" as="geometry"/>
</mxCell>
<mxCell id="carry1" value="" style="endArrow=none;html=1;strokeColor=#2d3142;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="144" y="272" as="sourcePoint"/><mxPoint x="176" y="272" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="inc1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#4f5d75;fillOpacity=15;strokeColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="176" y="220" width="56" height="52" as="geometry"/>
</mxCell>
<mxCell id="inc1v" value="+64" style="text;html=1;fontSize=10;fontColor=#4f5d75;align=center;" vertex="1" parent="1">
  <mxGeometry x="176" y="204" width="56" height="14" as="geometry"/>
</mxCell>
<mxCell id="dec1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="264" y="280" width="56" height="36" as="geometry"/>
</mxCell>
<mxCell id="dec1v" value="-38" style="text;html=1;fontSize=10;fontColor=#4f5d75;align=center;" vertex="1" parent="1">
  <mxGeometry x="264" y="320" width="56" height="14" as="geometry"/>
</mxCell>
<mxCell id="cat1" value="FY25 base" style="text;html=1;fontSize=10;fontColor=#2d3142;align=center;" vertex="1" parent="1">
  <mxGeometry x="76" y="492" width="80" height="16" as="geometry"/>
</mxCell>
```

## Pitfalls
- A floating bridge with no carry edge — the carry is the claim that the total is conserved across the gap.
- Sign by hue alone (green up / red down) — use fill weight (tint vs hollow), geometry, and signed labels.
- Truncated value axis — inflates every bridge.
- More than one subtotal; mixing units mid-walk.
- Start + every signed bridge must equal each subtotal and the end total exactly — a waterfall that doesn't add up is wrong, not approximately right. Zero bridges are dropped, never drawn.
