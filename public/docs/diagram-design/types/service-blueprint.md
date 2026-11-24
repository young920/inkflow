# Service Blueprint

**Best for:** showing how a service actually runs across a few stages - what the customer does, what they can see, and what stays hidden. The line of visibility (customer/frontstage above it, backstage/support below it) is the load-bearing element.
**Draw.io approach:** stages as equal columns (left to right in narrative order), layers as labeled rows (top to bottom), one action cell per stage per layer. NO arrows anywhere - stage order IS the sequence; a heavy horizontal line of visibility separates onstage from hidden work.

## Layout rules
- Max 6 stage columns; use 5 for the standard canvas: columns of 132px with 8px gutters after a 96px left label margin: col_left(i) = 96 + i x 140.
- Left margin: layer labels, uppercase, horizontal only (NEVER rotated), fontSize=10, fontColor=#4f5d75, right-aligned at x=88.
- Row order top to bottom (row heights): Physical evidence (optional, 48) / Customer actions (required, 64) / line of interaction / Frontstage actions (required, 64) / LINE OF VISIBILITY / Backstage actions (required, 64) / line of internal interaction / Support processes (optional, 48). Start rows at y=88 (stage headers at y=40).
- Lines of interaction (customer/frontstage gap and backstage/support gap): thin horizontal edges, strokeColor=#bfc0c0, strokeWidth=1, endArrow=none, spanning x=96..776.
- LINE OF VISIBILITY: heavier horizontal edge in the frontstage/backstage gap: strokeColor=#2d3142, strokeWidth=2, endArrow=none. It spans the full plot width and must sit exactly between frontstage and backstage rows.
- Cells: one rect per stage per layer, column-width x row height, rx=4. One action per cell, centered (fontSize=11); a second line allowed for a system or wait (e.g. "dunning-job · 4h", fontSize=9, fontColor=#4f5d75) via &#10;. Empty required cells are allowed only with an explicit "-" printed as the cell text.
- Fills: customer and frontstage cells: fillColor=#ffffff, strokeColor=#2d3142. Backstage and support cells: light tint fillColor=#F4F4F3 (or #E4E6E8) with strokeColor=#4f5d75 - the below-the-line band reads as hidden work.
- Focal cell: at most ONE - the failure, wait, or handoff the figure exists to show, usually on/below the visibility line: fillColor=#F2E7E4, strokeColor=#bf4520, text accent. Everything else stays neutral.
- Stage header per column: fontSize=12, fontStyle=1, fontColor=#2d3142, centered, with a matching data-stage concept (header text = the stage name; all cells in that column relate to it).
- Legend after a hairline: three keys in order - visibility line, backstage layer, focal cell.

## Styles
- Stage header: `text;html=1;align=center;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#2d3142;`
- Layer label: `text;html=1;align=right;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;`
- Customer/frontstage cell: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;`
- Backstage/support cell: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#4f5d75;strokeWidth=1;fontSize=11;`
- Focal cell: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontStyle=1;fontColor=#bf4520;`
- Hairline (interaction / internal interaction): `edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;`
- Line of visibility: `edgeStyle=none;html=1;strokeColor=#2d3142;strokeWidth=2;endArrow=none;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="hd2" value="Hit the limit" style="text;html=1;align=center;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="376" y="40" width="132" height="20" as="geometry"/>
</mxCell>
<mxCell id="cust2" value="Retry payment" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;" vertex="1" parent="1">
  <mxGeometry x="376" y="152" width="132" height="64" as="geometry"/>
</mxCell>
<mxCell id="vis" value="" style="edgeStyle=none;html=1;strokeColor=#2d3142;strokeWidth=2;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="96" y="264" as="sourcePoint"/><mxPoint x="776" y="264" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="back2" value="dunning-job timeout&#10;dunning-job · 4h" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontStyle=1;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="376" y="272" width="132" height="64" as="geometry"/>
</mxCell>
<mxCell id="labB" value="BACKSTAGE" style="text;html=1;align=right;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="8" y="288" width="80" height="20" as="geometry"/>
</mxCell>
```

## Pitfalls
- No visibility line, or one placed in the wrong gap - it sits exactly between frontstage and backstage rows, spans the full plot, strokeWidth=2.
- Arrows crossing layers - that is Swimlane; a blueprint is a census with zero connectors.
- Sentiment curve on a blueprint - that is a Journey map; split the figures.
- Empty required layers with no "-" / "Not applicable" text - every stage needs customer, frontstage, and backstage cells, even when the answer is "not applicable".
- Accent on every failing cell - one focal cell max; the rest of the grid is census.

## Variants
- **Physical evidence row:** optional 48px top row for what the customer touches (invoice, app screen) - same treatment as frontstage cells.
