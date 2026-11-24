# Timeline

**Best for:** release history, project milestones, incident timelines, roadmaps, changelog visualizations.
**Draw.io approach:** one horizontal hairline baseline across the canvas middle; event dots sit on it, labels alternate above/below connected by short drop lines; tick marks divide time intervals with date labels.

## Layout rules
- Baseline: horizontal edge (endArrow=none) from x=40 to x=760 at y=300, strokeColor=#2d3142, strokeWidth=1.
- Tick marks at time boundaries (quarters, months, sprints): short vertical edges (height 8-12) at computed x positions; date labels below at fontSize=10, fontColor=#4f5d75, e.g. "Q1", "Mar", "Sprint 4".
- Events: small filled circles (ellipse 12x12, fillColor=#2d3142) on the baseline at y=294. Space events honestly: if intervals are non-equal in time, space them non-equally - x proportional to actual dates. Do not fake linear spacing.
- Labels alternate above and below to prevent collision: above-labels at y=250, below-labels at y=340. Connect label to its dot with a 1px vertical drop line edge (endArrow=none, strokeColor=#bfc0c0).
- Major milestone (max 1-2): larger circle (16x16) with accent fill #bf4520 + bold label (fontSize=12, fontStyle=1).
- Label width: keep text nodes 120-160 wide, centered on the event x; shift y by 20px more if two labels on the same side would collide.
- If one region is too dense, break the axis visibly: insert a double-slash gap (two short diagonal edges) and continue the baseline.
- Axis must have unit labels - "what unit is this?" must be answerable from the tick labels.
- Everything within x 0-800 / y 0-600.

## Styles
- Baseline: `edgeStyle=none;html=1;strokeColor=#2d3142;strokeWidth=1;endArrow=none;`
- Tick: `edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;`
- Event dot: `ellipse;html=1;fillColor=#2d3142;strokeColor=none;`
- Milestone dot (focal): `ellipse;html=1;fillColor=#bf4520;strokeColor=#bf4520;strokeWidth=1;`
- Event label: `text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#2d3142;whiteSpace=wrap;`
- Milestone label: `text;html=1;align=center;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#bf4520;whiteSpace=wrap;`
- Date tick label: `text;html=1;align=center;verticalAlign=top;fontSize=10;fontColor=#4f5d75;`
- Drop line: `edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="base" value="" style="edgeStyle=none;html=1;strokeColor=#2d3142;strokeWidth=1;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="40" y="300" as="sourcePoint"/><mxPoint x="760" y="300" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="tick1" value="Mar" style="text;html=1;align=center;verticalAlign=top;fontSize=10;fontColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="220" y="308" width="60" height="16" as="geometry"/>
</mxCell>
<mxCell id="ev1" value="" style="ellipse;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="244" y="294" width="12" height="12" as="geometry"/>
</mxCell>
<mxCell id="drop1" value="" style="edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="250" y="294" as="sourcePoint"/><mxPoint x="250" y="270" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="lab1" value="v1.0 ships" style="text;html=1;align=center;verticalAlign=bottom;fontSize=10;fontColor=#2d3142;whiteSpace=wrap;" vertex="1" parent="1">
  <mxGeometry x="190" y="240" width="120" height="28" as="geometry"/>
</mxCell>
<mxCell id="ev2" value="" style="ellipse;html=1;fillColor=#bf4520;strokeColor=#bf4520;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="492" y="292" width="16" height="16" as="geometry"/>
</mxCell>
```

## Pitfalls
- Equal-spacing events that are not equally spaced in time - position event x proportionally to real dates.
- Missing axis unit labels - every timeline needs tick labels that answer "what unit is this?".
- Crowded labels without vertical offset - alternate above/below and add 20px y-shifts when labels collide.
- Accent on many milestones - accent stays on 1-2 major milestones; the rest are ink dots.
- Raw crossing lines - always use explicit sourcePoint/targetPoint edges with endArrow=none for baseline and drops, not styled connectors with arrowheads.
