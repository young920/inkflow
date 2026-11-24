# Deployment

**Best for:** where the software actually *runs* — hosts, VMs, pods, and managed services placed inside environment or network-boundary zones, with replica counts and versioned artifacts. Architecture answers "what talks to what"; deployment answers "what is installed on which host, in which zone, at how many replicas."
**Draw.io approach:** nested containers (zone → host node → artifact chips), orthogonal protocol-labelled edges, replica badges in node labels. If there is no placement decision to show, use architecture instead.

## Layout rules
- Three nesting levels, outermost to innermost: Zone container → infrastructure node → artifact chips.
- Zone = environment/network boundary (`prod / eu-west-1`, `edge`, `data`): container rect x=40 y=40 w=340 h=420, fillColor=#ececec, strokeColor=#bfc0c0, dashed=1;dashPattern=4 4, uppercase label at top (fontSize=10, fontColor=#5a6580). Max 3 zones.
- Infrastructure node: 160x64-72, rounded, white fill, ink stroke, with a rectangular type tag in the label: `POD`, `VM`, `MANAGED`, `CDN` (uppercase prefix line, fontSize=10). Max 6 nodes.
- Artifact chip: small rect inside the node, 128x24, fill #EBEBEA stroke #4f5d75, label "image-name  v2.4.1" — version tag is mandatory; an unversioned chip is a wasted box. Stack multiple chips with 8px gaps (parent them to the node).
- Replica badge: append to node label top line as "x3" (e.g. "POD · api-server x3"). One node per service with a badge — never one box per replica.
- Network paths: orthogonal elbows, labelled with protocol:port (`HTTPS:443`, `TLS:5432`) as the edge value, fontSize=10. Path crossing a zone boundary = link blue #2e5aa8; path inside one zone = muted #4f5d75. Async/replication paths dashed 4 3. Max 8 paths.
- Focal rule (≤2 accent elements): the single-point-of-failure node (accent-tint fill + accent stroke) and the critical path to it (accent, dashed) — e.g. the DB primary and its replication edge.
- If a schema exceeds budget (3 zones / 6 nodes / 9 chips / 8 paths), split into one deployment diagram per environment.

## Styles
- Zone container: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;dashed=1;dashPattern=4 4;fontSize=10;fontColor=#5a6580;fontStyle=1;`
- Infrastructure node (pod/vm): `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;`
- Focal node (≤1): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;`
- Artifact chip: `rounded=0;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;fontColor=#2d3142;`
- Cross-zone edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#2e5aa8;`
- In-zone edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;fontSize=10;fontColor=#4f5d75;`
- Replication edge (async, focal): `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;dashed=1;dashPattern=4 3;endArrow=classic;fontSize=10;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="prod" value="PROD · EU-WEST-1" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;dashed=1;dashPattern=4 4;fontSize=10;fontColor=#5a6580;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="40" y="40" width="340" height="420" as="geometry"/>
</mxCell>
<mxCell id="pod" value="POD · api-server x3" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;" vertex="1" parent="prod">
  <mxGeometry x="28" y="32" width="160" height="88" as="geometry"/>
</mxCell>
<mxCell id="chip1" value="api:v2.4.1" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;fontColor=#2d3142;" vertex="1" parent="pod">
  <mxGeometry x="16" y="28" width="128" height="24" as="geometry"/>
</mxCell>
<mxCell id="chip2" value="sidecar:v1.1.0" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;fontColor=#2d3142;" vertex="1" parent="pod">
  <mxGeometry x="16" y="60" width="128" height="24" as="geometry"/>
</mxCell>
<mxCell id="rds" value="MANAGED · RDS primary" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;" vertex="1" parent="prod">
  <mxGeometry x="28" y="160" width="160" height="64" as="geometry"/>
</mxCell>
<mxCell id="ep" value="TLS:5432" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#2e5aa8;" edge="1" parent="1" source="pod" target="rds">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Redrawing the logical architecture with hostnames bolted on — without zone boundaries, replica counts or versions that matter, use architecture.
- Zones that are just visual grouping with no boundary meaning.
- Artifact chips without a version tag — the version is why the diagram exists.
- One node drawn per replica instead of a single node with a "xN" badge.
- Unlabelled network paths — protocol and port are the content, not decoration.
