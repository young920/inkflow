# Architecture

**Best for:** system overviews, data-flow diagrams, integration maps, infra topology.
**Draw.io approach:** tier zones as draw.io containers (parented children), primary flow left-to-right or top-to-bottom, orthogonal edges with explicit fixed connection points. Focal nodes get accent; zone boundaries are container rects, not extra swimlanes.

## Layout rules
- Group components by tier or trust boundary (frontend → backend → data; public → private). One container per tier, max 3 flat zones per diagram.
- Primary flow runs left-to-right OR top-to-bottom. Pick one and hold it across every edge.
- Canvas budget: containers within x 0-800 / y 0-600. Container: x=40 y=40 w=220 h=400 for a 3-zone horizontal flow; 16px gap between zones minimum.
- Node boxes: 160x40 standard, 160x56 when carrying a sublabel. Gap between sibling nodes inside a container: 16px vertical, 12px horizontal.
- Children are mxCells with parent=<container id>; their x/y are relative to the container's origin.
- Zone label sits at the container top (verticalAlign=top, align=left, spacingLeft=8); leave 16px between label and first child (first child y >= 16).
- Reserved coordinate band x 660-780 stays empty when a right-side cross-cutting strip is used; never overlap containers.
- Edge routing: orthogonalEdgeStyle; when destination is above/below source, exit the side facing the destination's column and enter target's top/bottom (exitY=0.5/entryY=0 or 1). When flow is horizontal, exit right (exitX=1,exitY=0.5) and enter left (entryX=0,entryY=0.5).
- When one node fans out to N targets, stagger exit/entry points: exitY = 0.3, 0.5, 0.7 (min 12px apart). Waypoints route around containers, not through them.
- Dashed connectors (optional/async/return) use the same routing grammar as solid ones; bridge the dashed one if two edges cross.

## Styles
- Tier/zone container: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;`
- Standard component: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;`
- Focal node (1-2 max): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontColor=#2d3142;`
- External system: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F1F1F0;strokeColor=#9BA0AC;strokeWidth=1;`
- Trust-boundary container (dashed): `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=none;strokeColor=#bfc0c0;dashed=1;dashPattern=4 4;`
- Edge default: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- API/external edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Dashed edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="zone1" value="FRONTEND" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="40" y="80" width="220" height="400" as="geometry"/>
</mxCell>
<mxCell id="web" value="Web App" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;" vertex="1" parent="zone1">
  <mxGeometry x="30" y="32" width="160" height="40" as="geometry"/>
</mxCell>
<mxCell id="zone2" value="BACKEND" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="288" y="80" width="220" height="400" as="geometry"/>
</mxCell>
<mxCell id="api" value="API Gateway" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontColor=#2d3142;" vertex="1" parent="zone2">
  <mxGeometry x="30" y="32" width="160" height="40" as="geometry"/>
</mxCell>
<mxCell id="e1" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;" edge="1" parent="1" source="web" target="api">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Accenting every important box — hierarchy collapses; accent is for at most 1-2 focal nodes.
- Bidirectional arrows when one direction is obvious from context.
- Child coordinates given in absolute canvas values while parented to a container — children of a container use container-relative geometry.
- Forgetting exitX/exitY/entryX/entryY: draw.io then picks arbitrary ports and arrows grow out of corners.
- Flattening two containment levels into one container label (VNET · SNET-APP); nest containers instead — the hierarchy is the claim.
