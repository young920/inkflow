# SBGN

**Best for:** a biological process as a bipartite species/process graph — a signalling cascade, metabolic map, or cleavage pathway — where each reaction is a process node, each molecule is a species node, and every arc has a role (consumption, production, reversible, modulation). The reader must see what is consumed, what is produced, and inside which compartment.
**Draw.io approach:** compartment container first, then species (rounded rects) and process (small squares) alternating — never species-to-species or process-to-process — with orthogonal arcs whose arrowheads encode the arc role.

## Layout rules
- Bipartite is the hard rule: every arc connects a species to a process. Species = macromolecule (rounded rect 144x64, rx=16). Process = square 32x32. Never attach two species directly or two processes directly.
- Compartment first: one zone container (e.g. "cytosol") drawn before nodes — x=32 y=56 w=720 h=480, fillColor=#ececec strokeColor=#4f5d75, uppercase label top-left (fontSize=10, fontColor=#5a6580). Max 1 compartment in the canonical budget.
- Primary flow left → right: substrates on the left, processes in the middle, products on the right. Process squares centered on the flow axis (e.g. cx=360, y=axis-16).
- Species at x=64-200 (inputs) and x=480-680 (outputs), vertically fanned: first at flow axis y, others ±64px. Fan-in to a shared product uses a vertical trunk waypoint — never stack two production arcs on one y.
- Arc roles via arrowheads: consumption (species → process) and production (process → species) use filled classic arrows; reversible = two-headed (endArrow=classic;startArrow=classic); modulation = open circle → use `endArrow=oval` or `endArrow=open`. Greyscale must still tell the roles apart — shape, not color, distinguishes them.
- Orthogonal connectors, rounded=1; no diagonals. Arcs must start on the source glyph's edge and end on the target glyph's edge (explicit exitX/exitY/entryX/entryY). Arcs never cross, touch, or end on one another; if forced, bridge the less important arc with a hop waypoint.
- 1 focal: the species or process the figure exists to show (accent-tint + accent stroke); at most 2 accent elements in all. Every arc stays ink/muted.
- Budget: ≤7 macromolecules, ≤6 processes, ≤1 compartment, ≤2 source/sink glyphs, ≤16 arcs. Source/sink = small ellipse (24x24) representing "empty set" — a flow that comes from/goes to outside the map.
- More species → split the map (overview of pools, then one reaction family).

## Styles
- Compartment: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#4f5d75;fontSize=10;fontColor=#5a6580;fontStyle=1;`
- Macromolecule (species): `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;arcSize=40;`
- Focal species (exactly 1-2 accent elements): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;arcSize=40;`
- Process node: `rounded=0;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#2d3142;strokeWidth=1;`
- Consumption arc: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Production arc: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Reversible arc: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;startArrow=classic;`
- Modulation arc: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=oval;endFill=0;`
- Source/sink glyph: `ellipse;whiteSpace=wrap;html=1;fillColor=#F1F1F0;strokeColor=#9BA0AC;strokeWidth=1;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="cyt" value="CYTOSOL" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#4f5d75;fontSize=10;fontColor=#5a6580;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="32" y="56" width="720" height="480" as="geometry"/>
</mxCell>
<mxCell id="bcar" value="B-carotene" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;arcSize=40;" vertex="1" parent="cyt">
  <mxGeometry x="48" y="180" width="144" height="64" as="geometry"/>
</mxCell>
<mxCell id="v1" value="v1" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#2d3142;strokeWidth=1;fontSize=9;" vertex="1" parent="cyt">
  <mxGeometry x="328" y="196" width="32" height="32" as="geometry"/>
</mxCell>
<mxCell id="b10" value="B-apo-10&#39;-carotenal" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;arcSize=40;" vertex="1" parent="cyt">
  <mxGeometry x="480" y="180" width="160" height="64" as="geometry"/>
</mxCell>
<mxCell id="c1" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;" edge="1" parent="cyt" source="bcar" target="v1">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="p1" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;" edge="1" parent="cyt" source="v1" target="b10">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- A species-to-species arrow with no process node — that hides the reaction and is a flowchart, not SBGN.
- Color as the only distinction between consumption and modulation — the arrowhead shapes must differ.
- A database or architecture box used as a macromolecule.
- Flattening the compartment into a caption — the compartment is a real container glyph.
- Two production arcs landing on the same y of one target — fan them with a trunk or staggered entry points.
