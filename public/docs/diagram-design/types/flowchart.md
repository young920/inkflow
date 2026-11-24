# Flowchart

**Best for:** decision logic, algorithms, user-facing branching flows ("Should I...?"), onboarding routing, support-triage trees.
**Draw.io approach:** a top-to-bottom orthogonal flow built from mxCell rectangles, ellipse, and rhombus nodes connected by labeled orthogonal edges. Shape encodes node type; color stays neutral except on the happy path.

## Layout rules
- Flow runs top to bottom. Start node near y=40, end node near y=560; keep every node inside x 0-800 / y 0-600.
- Node shapes carry type, not fill color: ellipse = start/end, rectangle = step, rhombus = decision, small 8x8 ellipse = merge point where branches rejoin.
- Step rectangles: width 160, height 40. Decision diamonds: width 120-160, height 60-80. Vertical gap between stacked nodes: 40-48px; horizontal gap between parallel branches: 60-80px.
- Decision diamonds have at most 3 outgoing edges. Conventional exits: Yes to the right (exitX=1, exitY=0.5), No below (exitX=0.5, exitY=1) - but label EVERY outgoing edge regardless (put "Yes"/"No" in the edge value).
- Use a small filled dot (ellipse 8x8, fillColor=#2d3142) as the merge target when two branches rejoin, then continue from it.
- Keep max 3 levels of branching; refactor 4+ exits into nested diamonds.
- If two edges must cross, route one with a waypoint (Array as="points") around the obstacle rather than a raw crossing.
- Accent #bf4520 on the happy path OR the single most consequential decision - never on every decision. At most 1-2 accent elements.

## Styles
- Start/End: `ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;`
- Process step: `rounded=1;arcSize=12;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;`
- Decision: `rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;`
- Focal (happy path / key decision): `rounded=1;arcSize=12;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;`
- Merge dot: `ellipse;html=1;fillColor=#2d3142;strokeColor=none;`
- Edge default: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;fontSize=10;`
- Accent edge (happy path): `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;fontSize=10;`

## Minimal skeleton
```xml
<!-- Note: draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="1" value="Start" style="ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;" vertex="1" parent="1">
  <mxGeometry x="320" y="40" width="160" height="48" as="geometry"/>
</mxCell>
<mxCell id="2" value="Valid input?" style="rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;" vertex="1" parent="1">
  <mxGeometry x="320" y="136" width="160" height="72" as="geometry"/>
</mxCell>
<mxCell id="3" value="Show error" style="rounded=1;arcSize=12;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;" vertex="1" parent="1">
  <mxGeometry x="600" y="156" width="160" height="40" as="geometry"/>
</mxCell>
<mxCell id="4" value="No" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;" edge="1" parent="1" source="2" target="3">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="5" value="Yes" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=0.5;exitY=1;entryX=0.5;entryY=0;fontSize=10;" edge="1" parent="1" source="2" target="6">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="6" value="Continue" style="rounded=1;arcSize=12;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;" vertex="1" parent="1">
  <mxGeometry x="320" y="256" width="160" height="40" as="geometry"/>
</mxCell>
```

## Pitfalls
- Using fill color to signal node type - shape (ellipse/rect/rhombus) already does that; keep fills neutral.
- Decision diamond with 4+ exits - refactor into nested diamonds instead.
- Unlabeled decision branches - always put "Yes"/"No" (or the condition) in the edge value.
- Every decision accented - accent only the happy path or the one most consequential decision (1-2 elements max).
- Free-form diagonal edges - use edgeStyle=orthogonalEdgeStyle with explicit exitX/exitY/entryX/entryY.
