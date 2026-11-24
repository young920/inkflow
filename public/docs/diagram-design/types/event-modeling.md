# Event Modeling

**Best for:** showing how commands, resulting domain events, and read models relate across ordered business stages. Horizontal axis is scenario order (not elapsed time unless a measured axis is supplied).
**Draw.io approach:** numbered stages as columns left to right, with three fixed horizontal lanes - COMMAND on top, EVENT in the middle, READ MODEL below. Within each stage: emits edge (command -> event), projects edge (event -> read model).

## Layout rules
- Max 6 stages; the overview uses exactly one command, one event, and one read model per stage. Split richer scenarios into overview + detail views instead of shrinking labels.
- Three lane bands: COMMAND lane y=80..160, EVENT lane y=240..320, READ MODEL lane y=400..480. Draw lane labels ("COMMAND", "EVENT", "READ MODEL") as uppercase text (fontSize=10, fontColor=#4f5d75) at the left margin x=8..72, or use light swimlane containers (fillColor=#F4F4F3) per lane.
- Stage columns: for n stages, stage width 104px with 16px gutters: stage i at x = 96 + i x 120. Stage header: "STAGE n" (fontSize=10, fontColor=#4f5d75) plus stage name (fontSize=11, fontStyle=1, fontColor=#2d3142) at y=32..64, centered on the column. Stage order is scenario order - do NOT space stages proportionally to time.
- Command node (per stage, top lane): 104x56 rounded rect, fill #ffffff, stroke #2d3142, fontSize=10, fontStyle=1, named as an IMPERATIVE ("Submit payment").
- Event node (middle lane): 104x56 rounded rect, fill #F2E7E4 only if focal - default fill #ffffff, stroke #2d3142. Named in PAST TENSE ("Payment submitted") - a fact that occurred, never a future instruction.
- Read model node (bottom lane): 104x56 rounded rect, fill #F4F4F3, stroke #4f5d75, fontSize=10 - a view/projection ("Payment history"), not another event.
- Emits edge: vertical orthogonal edge from command bottom (exitX=0.5;exitY=1) to event top (entryX=0.5;entryY=0), strokeColor=#2e5aa8, strokeWidth=1, endArrow=block, labeled "emits" (fontSize=9) only where the relation needs naming.
- Projects edge: vertical orthogonal edge from event bottom to read model top, strokeColor=#4f5d75, strokeWidth=1, endArrow=block, labeled "projects". Draw these links ONLY when supplied by the source - if a link is unknown, leave the gap (optionally a dashed edge or a "?" label), never silently connect unrelated nodes.
- Cross-stage causality (event -> next command) may be drawn as a horizontal orthogonal edge in the event lane when the source supplies it.
- Accent budget (max 2): at most one focal stage's event node (fill #F2E7E4, stroke #bf4520) and/or one focal link. Event/link labels must carry meaning without color.

## Styles
- Command node: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontStyle=1;`
- Event node: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontStyle=1;`
- Event node (focal): `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontStyle=1;`
- Read model node: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;`
- Lane container: `swimlane;html=1;startSize=20;fillColor=#F4F4F3;strokeColor=#bfc0c0;strokeWidth=1;fontSize=10;fontStyle=1;fontColor=#4f5d75;`
- Emits edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=block;exitX=0.5;exitY=1;entryX=0.5;entryY=0;fontSize=9;`
- Projects edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=block;exitX=0.5;exitY=1;entryX=0.5;entryY=0;fontSize=9;`
- Unknown link (gap): `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#9BA0AC;strokeWidth=1;endArrow=block;dashed=1;dashPattern=4 3;fontSize=9;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="st1h" value="STAGE 1 · Checkout" style="text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="96" y="32" width="104" height="20" as="geometry"/>
</mxCell>
<mxCell id="cmd1" value="Submit payment" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="96" y="92" width="104" height="56" as="geometry"/>
</mxCell>
<mxCell id="evt1" value="Payment submitted" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="96" y="252" width="104" height="56" as="geometry"/>
</mxCell>
<mxCell id="rm1" value="Payment history" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;" vertex="1" parent="1">
  <mxGeometry x="96" y="412" width="104" height="56" as="geometry"/>
</mxCell>
<mxCell id="em1" value="emits" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=block;exitX=0.5;exitY=1;entryX=0.5;entryY=0;fontSize=9;" edge="1" parent="1" source="cmd1" target="evt1">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="pr1" value="projects" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=block;exitX=0.5;exitY=1;entryX=0.5;entryY=0;fontSize=9;" edge="1" parent="1" source="evt1" target="rm1">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Commands and events in the same lane, or an event named as a future instruction - command lane on top (imperative), event lane in the middle (past tense), read model below.
- Stage spacing presented as elapsed time - stage order is scenario order; no measured time axis unless the data supplies one.
- Silently connecting unrelated marks - draws emits/projects links only when supplied; label unknown gaps instead.
- A read model shown as proof of persistence or delivery guarantee - it is a view/projection, nothing more.
- A generic producer-broker-consumer flow renamed as event modeling - without commands and projections it is a data-flow diagram, not this type.
