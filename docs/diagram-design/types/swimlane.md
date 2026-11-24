# Swimlane

**Best for:** cross-functional processes, RACI-style flows, vendor handoffs, multi-team shipping workflows.
**Draw.io approach:** draw.io's native swimlane shapes as horizontal lanes (one per actor/team), with step rectangles parented inside each lane and orthogonal edges crossing lane boundaries at handoff points.

## Layout rules
- Use horizontal swimlane containers: one per actor/team, each `style="swimlane;html=1;..."`. Lane size: width 760, height 100-120 (the swimlane title bar takes ~24px of that height).
- Stack lanes vertically: lane k at y = 40 + k x (lane height). Keep total height within 600; for 4+ lanes use height 96-104 per lane.
- Put lane labels in the swimlane title (value attribute), textStyle uppercase, fontColor=#2d3142, fontStyle=1. A lane without a label is an anti-pattern.
- Process steps: rectangles 140-160 wide x 40-44 tall, placed INSIDE their owning lane (parent = lane id; child coordinates are relative to the lane). A step drawn across two lanes is wrong - pick one owner.
- First step at relative x=24; space steps ~200px apart horizontally so flow reads left to right.
- Arrows show flow and connect steps across lanes; handoffs (edges crossing lane boundaries) are the most important edges - accent #bf4520 on the single handoff that introduces the most coupling or latency (1-2 accent elements max).
- Do not force equal step count per lane; a lane with one step is fine. Leave empty lane space empty.
- Reorder steps so flow is mostly left-to-right; arrows that snake back and forth mean the ordering is wrong.
- Children of a lane use coordinates relative to the lane's top-left corner - do not use absolute page coordinates for parented steps.

## Styles
- Lane: `swimlane;html=1;startSize=24;fillColor=#ececec;strokeColor=#bfc0c0;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#2d3142;horizontal=1;`
- Step in lane: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;`
- Focal step: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;`
- Handoff edge (accent): `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;fontSize=10;`
- Normal flow edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;fontSize=10;`
- Always set explicit exitX/exitY/entryX/entryY so handoffs cross lane boundaries cleanly (e.g. exitX=1;exitY=0.5 on the source step, entryX=0;entryY=0.5 on the target).

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="lane1" value="SUPPORT" style="swimlane;html=1;startSize=24;fillColor=#ececec;strokeColor=#bfc0c0;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#2d3142;horizontal=1;" vertex="1" parent="1">
  <mxGeometry x="24" y="40" width="752" height="112" as="geometry"/>
</mxCell>
<mxCell id="lane2" value="ENGINEERING" style="swimlane;html=1;startSize=24;fillColor=#ececec;strokeColor=#bfc0c0;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#2d3142;horizontal=1;" vertex="1" parent="1">
  <mxGeometry x="24" y="152" width="752" height="112" as="geometry"/>
</mxCell>
<mxCell id="s1" value="Receive ticket" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;" vertex="1" parent="lane1">
  <mxGeometry x="32" y="36" width="150" height="44" as="geometry"/>
</mxCell>
<mxCell id="s2" value="Triage bug" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;" vertex="1" parent="lane2">
  <mxGeometry x="240" y="36" width="150" height="44" as="geometry"/>
</mxCell>
<mxCell id="h1" value="handoff" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;" edge="1" parent="1" source="s1" target="s2">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Lanes without labels - every swimlane must identify its actor in the title.
- A step drawn spanning two lanes - the step belongs to exactly one owner lane.
- Arrows snaking back and forth across lanes - reorder steps so the flow is mostly straight left-to-right.
- Absolute coordinates for parented steps - children of a swimlane use lane-relative geometry; mixing the two misplaces nodes.
- Accents everywhere - only the most consequential handoff (1-2 elements) gets accent treatment.

## Variants
- **Vertical columns:** the same grammar rotated 90 degrees - lanes stacked horizontally as columns with `horizontal=0` on the swimlane style; use when actors are few (2-3) and steps are many.
