# Gantt Chart

**Best for:** project plans and roadmaps - tasks with explicit start and end dates, grouped into phases; temporal overlap, parallel tracks, milestone sequencing at a glance.
**Draw.io approach:** a left task-name column and a right time grid; each task is a horizontal rounded bar whose x/width encode start/end; phases are background zone containers behind rows.

## Layout rules
- Left label column: x=24..224 (200px) for task names (fontSize=11, fontStyle=1). Timeline area: x=224..784.
- Timeline mapping: choose weeks-to-px scale k (e.g. 1 week = 40px). Bar x = 224 + start_week x k; bar width = (end_week - start_week) x k, rounded to 4px.
- Row height: 40px per task. Bar height 24px centered in the row (8px top padding). First row y=120 (leave y=56..112 for the time axis).
- Time axis: week/month labels (fontSize=10, fontColor=#4f5d75) above the first row at the tick x positions; a hairline separator edge (endArrow=none, strokeColor=#bfc0c0) below the labels.
- Phase grouping: a background zone rect (fillColor=#F4F4F3, strokeColor=#bfc0c0, strokeWidth=1, dashed optional) behind each phase's rows with an uppercase eyebrow label (fontSize=10, fontColor=#4f5d75) in the top-left; task rows render inside/over it.
- Focal bar: exactly ONE key deliverable bar in accent (fill #F2E7E4, stroke #bf4520, text accent). All others: muted fill #E4E6E8, stroke #4f5d75, ink text.
- Task names go in the left column (or inside the bar if it is wide, fontSize=10); NEVER put start/end dates in the bar label - they belong in the axis.
- Max 12 tasks; over that, split into sub-plans or collapse to phase-level. Max 5 parallel tracks per phase.
- Dependency arrows between tasks only when essential; use straight orthogonal edges with explicit exit/entry ports and minimal waypoints.
- Optional today/milestone marker: one vertical dashed edge (strokeColor=#4f5d75, dashPattern=4 3, endArrow=none) at the current-week x.

## Styles
- Task bar: `rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;fontStyle=1;fontColor=#2d3142;`
- Focal bar: `rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontStyle=1;fontColor=#bf4520;`
- Phase zone (container behind rows): `rounded=0;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#bfc0c0;strokeWidth=1;verticalAlign=top;fontSize=10;fontColor=#4f5d75;` (set as background - render first, or use parent/child layering)
- Task name label: `text;html=1;align=left;verticalAlign=middle;fontSize=11;fontStyle=1;fontColor=#2d3142;`
- Axis label: `text;html=1;align=center;verticalAlign=bottom;fontSize=10;fontColor=#4f5d75;`
- Axis separator: `edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;`
- Today marker: `edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;dashed=1;dashPattern=4 3;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="name1" value="Design API" style="text;html=1;align=left;verticalAlign=middle;fontSize=11;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="24" y="120" width="192" height="40" as="geometry"/>
</mxCell>
<mxCell id="bar1" value="" style="rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#4f5d75;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="264" y="128" width="160" height="24" as="geometry"/>
</mxCell>
<mxCell id="name2" value="Build core" style="text;html=1;align=left;verticalAlign=middle;fontSize=11;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="24" y="160" width="192" height="40" as="geometry"/>
</mxCell>
<mxCell id="bar2" value="Key task" style="rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontStyle=1;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="384" y="168" width="280" height="24" as="geometry"/>
</mxCell>
<mxCell id="axis" value="" style="edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="224" y="112" as="sourcePoint"/><mxPoint x="784" y="112" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="wk1" value="W1" style="text;html=1;align=center;verticalAlign=bottom;fontSize=10;fontColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="244" y="92" width="40" height="16" as="geometry"/>
</mxCell>
```

## Pitfalls
- Start/end dates inside the bar label - dates belong in the time axis; the bar carries only the task name.
- Equal visual weight on all bars - exactly one focal task bar in accent; the rest muted.
- More than 12 tasks or 5 parallel tracks per phase - split into sub-plans or collapse to phase level.
- Bars whose width disagrees with the axis scale - derive x/width strictly from the weeks-to-px constant.
- Dependency arrows drawn as free diagonals - use orthogonal edges with explicit exit/entry and waypoints, only when essential.
