# Process

**Best for:** sequential business processes with multiple actors/divisions where the reader needs to see who does what, what data enters and leaves each step, and which tools are used - not just step order. Responsibility audits, data-quality gate reviews, cross-divisional handoff maps.
**Draw.io approach:** a swimlane-style grid - one horizontal lane container per actor, a numbered step-header chip row at the top, and per-cell node rectangles (role badge + title + data-in/out sublabels). Edges are single-bend orthogonal arrows: exit RIGHT, enter TOP/BOTTOM.

## Layout rules
- Max 6 lanes (actors) x 12 step columns. Lane width 740, lane height 68-72; stack lanes from y=72 (label column on the left is skipped in draw.io - put lane names in the swimlane titles instead).
- Step header chips: small rounded rects (24x20, pill) at y=32, one per step column, centered over each column; step label under the chip as small text (fontSize=10, fontColor=#4f5d75). Column pitch: (740 - 48) / n_steps, min 88px.
- Nodes: 100x56 rectangles centered in their (lane, step) cell; coordinates relative to the lane container. Empty cells render NOTHING - no placeholder box.
- Node content: the lane's 3-letter key as a tiny badge text (fontSize=9, fontColor=#5a6580), title fontSize=11 (fontStyle=1), sub line "in -> out" or tool name fontSize=9 fontColor=#5a6580. Keep title to one line or drop the sub labels.
- Edges: single-bend right-angle only. Source exits at RIGHT edge midpoint (exitX=1;exitY=0.5); target enters at TOP (exitY down-lane) or BOTTOM edge midpoint (entryX=0.5;entryY=0 or 1). NO diagonals, NO left-side entry, NO top/bottom exit on the source.
- Same-lane adjacent-step edges: straight horizontal from right edge to left edge.
- Edge kinds: normal = solid muted; focal-in/focal-out = accent solid (edges touching the one focal node); trigger = dashed muted (orchestration/override). Arrows are unlabelled by default; label only non-step concepts (re-test loop, escalation).
- Focal slots (exactly one each, or ask): one focal step (header chip accented), one focal node (accent border), one focal arrow set (edges into/out of that node in accent).
- Optional per-node color override: cap at 3 custom-colored nodes; never color arrows or focal elements from the override.

## Styles
- Lane container: `swimlane;html=1;startSize=20;fillColor=#ececec;strokeColor=#bfc0c0;strokeWidth=1;fontSize=11;fontStyle=1;fontColor=#2d3142;`
- Step header chip (default): `rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#5a6580;strokeWidth=1;fontSize=10;`
- Step header chip (focal): `rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#bf4520;`
- Node (default): `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#4f5d75;strokeWidth=1;fontSize=11;fontStyle=1;`
- Node (focal): `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontStyle=1;`
- Normal edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;`
- Focal edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;`
- Trigger edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;dashed=1;dashPattern=4 3;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="chip3" value="3" style="rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="400" y="32" width="24" height="20" as="geometry"/>
</mxCell>
<mxCell id="laneF" value="FIELD SERVICES" style="swimlane;html=1;startSize=20;fillColor=#ececec;strokeColor=#bfc0c0;strokeWidth=1;fontSize=11;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="24" y="220" width="752" height="72" as="geometry"/>
</mxCell>
<mxCell id="n3" value="Collect&#10;tasks -> records · tablet" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontStyle=1;" vertex="1" parent="laneF">
  <mxGeometry x="352" y="8" width="100" height="56" as="geometry"/>
</mxCell>
<mxCell id="e2" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;exitX=1;exitY=0.5;entryX=0.5;entryY=0;" edge="1" parent="1" source="n2" target="n3">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="e4" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;dashed=1;dashPattern=4 3;exitX=1;exitY=0.5;entryX=0.5;entryY=1;" edge="1" parent="1" source="n3" target="n1">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Variants
- **Data-type chips:** encode payload format as a 2-letter code in the node sub line (LS list, DB dataset, TB table, FL file, WB web). Skip the input mention on the first step's nodes and the output on the last step's.
- **Legend strip:** when edge kinds or colors exceed plain "normal", add a small legend row (swatch + label cells) at the bottom.

## Pitfalls
- Placeholder boxes in empty cells - an actor not participating in a step leaves the cell empty.
- Diagonal arrows - every connector has exactly one right-angle bend (exit right, enter top/bottom).
- All arrows the same style - orchestration triggers must be dashed to differ from data hand-offs.
- Two focal nodes or two focal steps - pick the single most critical operation; more than one dilutes the signal.
- Over 6 lanes or 12 steps - split into overview + detail diagrams.
