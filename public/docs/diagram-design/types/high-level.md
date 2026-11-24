# High-Level

**Best for:** end-to-end data stack overviews — ingestion → storage → query → analytics → visualization — deployed on a container orchestrator (Kubernetes, ECS, Nomad), with phase headers, a deployment boundary, and cross-cutting concerns.
**Draw.io approach:** a phase header band across the top, a solid cluster container holding the components, a dashed external source zone on the left, and full-width cross-cutting bars below. Node x-centers align to their phase header column.

## Layout rules
- Phase header: 4-6 phase chips across the top at y=16, h=28; widths divide the usable width evenly (min 120px each). Each chip is a small dark rect with an uppercase label (fontSize=10, fontColor=#f5f5f5, fill alternate #2d3142 / #3d4460).
- External source zone: dashed container at x=40 y=72 w=180 h=320, fill=none, strokeColor=#bfc0c0, dashed=1; dashPattern=6 3. Max 4 source nodes inside, 160x64, stride 80px.
- Cluster boundary: solid container x=240 y=72 w=500 h=320, fillColor=#ececec strokeColor=#4f5d75. K8s/orchestrator label bottom-left.
- Component nodes: w=152 h=80, centered on their phase column x (node x = phase_center - 76). If a phase holds K nodes, stack them with 16px gaps starting y=120.
- Exactly ONE focal node (the storage hub / central surface): accent-tint fill + accent stroke. Every edge touching it is an accent edge.
- Orchestration bar: full-cluster-width strip inside the cluster top, h=44, at cluster-relative y=12. Its edges (triggers) exit bottom at each target's center x and drop straight into the target top — vertical lines, no bends, dashed.
- Cross-cutting bars (identity, observability): full-width strips BELOW the cluster, h=40, stride 44px, no edges at all. Each pairs with a right-side vertical label strip if used; never draw them inside the cluster.
- Right vertical strip for cross-cutting concerns: x=760 w=28, divided evenly among concerns; labels only, no edges.
- Edges: right-of-source → left-of-target (exitX=1,exitY=0.5 → entryX=0,entryY=0.5), max 2 bends. Fan-out to N targets on one side: stagger entry/exit y by 0.3/0.5/0.7.
- Max 3 outgoing edges per node unless it is the focal hub.

## Styles
- Phase chip: `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;fontColor=#f5f5f5;fontSize=10;fontStyle=1;`
- Phase chip (even): `rounded=0;whiteSpace=wrap;html=1;fillColor=#3d4460;strokeColor=none;fontColor=#f5f5f5;fontSize=10;fontStyle=1;`
- Cluster container: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#4f5d75;fontSize=10;fontColor=#5a6580;`
- Source zone (dashed): `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=none;strokeColor=#bfc0c0;dashed=1;dashPattern=6 3;fontSize=10;fontColor=#5a6580;`
- Component node: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;`
- Focal node (exactly one): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontColor=#2d3142;`
- Orchestration bar: `rounded=1;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#5a6580;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Cross-cutting bar: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#4f5d75;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Trigger edge (bar → node): `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;exitX=0.5;exitY=1;entryX=0.5;entryY=0;`
- Focal edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Read-back edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="ph1" value="INGESTION" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;fontColor=#f5f5f5;fontSize=10;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="240" y="16" width="120" height="28" as="geometry"/>
</mxCell>
<mxCell id="cluster" value="" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="240" y="72" width="500" height="320" as="geometry"/>
</mxCell>
<mxCell id="nifi" value="NiFi&#10;COLL" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;" vertex="1" parent="cluster">
  <mxGeometry x="76" y="48" width="152" height="80" as="geometry"/>
</mxCell>
<mxCell id="minio" value="MinIO · focal&#10;STORE" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;" vertex="1" parent="cluster">
  <mxGeometry x="76" y="144" width="152" height="80" as="geometry"/>
</mxCell>
<mxCell id="ef" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;" edge="1" parent="1" source="nifi" target="minio">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Phase header omitted — it is the legend mapping columns to functional phases.
- Node centers not aligned under their phase chip — breaks the banner-as-legend contract.
- Cross-cutting bar (identity) drawn inside the cluster boundary — it applies to everything and must span the full width.
- Orchestration triggers drawn solid — bar-originating edges are always dashed.
- More than one focal node, or a fan-out of 4+ edges without introducing a hub.
