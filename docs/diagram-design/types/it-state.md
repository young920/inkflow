# IT Current State

**Best for:** the *before* picture of a modernization proposal — the legacy IT landscape grouped by phase (Collection → Processing → Dissemination), with pain-points flagged, file-based hand-offs labelled (CSV / Excel / Email / Copy), and pre-platform tooling visible.
**Draw.io approach:** 2-4 zone containers left-to-right (or top-to-bottom), component boxes stacked inside each zone, hand-off-labelled orthogonal edges, and optional full-width footer bars below for cross-cutting concerns.

## Layout rules
- 2-4 zones ordered along the flow axis. Horizontal (default): zone containers x=40/264/488 (w=200, 20px gap), y=80, h=360.
- 1-5 components per zone. Component box: 160x56 (168x68 when the sublabel wraps to 2 lines). Vertical gap inside a zone: 32px. First child y=32 (below the zone label).
- Zone name uppercase ≤14 chars, rendered via the container's verticalAlign=top label, fontSize=10, fontColor=#5a6580.
- Component kinds: standard = white fill + ink stroke; focal (≤2, the pain-points) = accent-tint fill + accent stroke; external = external fill + dashed stroke.
- Max 16 components total and max 5 per zone — split into two diagrams above that.
- Connectors: exit right (exitX=1,exitY=0.5) and enter left for horizontal flow; vertical line (exit bottom/entry top) for same-zone adjacent rows. Label = hand-off format (CSV, EMAIL, EXCEL, COPY, LOAD) ≤8 chars, uppercase, at the connector start.
- Cross-zone connectors route through the gap between zones (use an Array waypoint at corridor x), never diagonally.
- Backward references (right-to-left) only when one endpoint is external, and dashed.
- Footer bars: max 3, below zones at y=470+, full canvas width minus margins, h=56, container fill #ececec stroke #bfc0c0 — no connectors may touch them.
- Optional legend strip at bottom: small swatch rect + label per style actually used (data flow / pain-point / external / bottleneck).

## Styles
- Zone container: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;`
- Standard component: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;`
- Focal pain-point (≤2): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontColor=#2d3142;`
- External component: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F1F1F0;strokeColor=#9BA0AC;strokeWidth=1;dashed=1;dashPattern=4 3;fontSize=12;`
- Data-flow edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#2e5aa8;`
- Pain-point edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;dashed=1;dashPattern=4 3;fontSize=10;`
- Neutral edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;`
- Footer bar: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=middle;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=12;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="z1" value="COLLECTION" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="40" y="80" width="200" height="360" as="geometry"/>
</mxCell>
<mxCell id="apps" value="ASP.NET Apps&#10;migration portals" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;" vertex="1" parent="z1">
  <mxGeometry x="20" y="128" width="160" height="56" as="geometry"/>
</mxCell>
<mxCell id="drive" value="Shared Drive&#10;no version control" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;" vertex="1" parent="1">
  <mxGeometry x="284" y="112" width="168" height="68" as="geometry"/>
</mxCell>
<mxCell id="e1" value="EMAIL" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#2e5aa8;" edge="1" parent="1" source="apps" target="drive">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Diagonal arrows — always rounded orthogonal elbows; route cross-zone edges through the zone gap with waypoints.
- Edge labels sitting mid-line without contrast: keep labels near the source end, offset above the segment.
- Using focal accent for every painful thing — focal is ≤2 narrative pain-points; flag secondary pain with a muted rust tone instead of a third accent.
- A footer bar wired to one component — footers are layer-wide concerns with no connectors.
- Mixing orientations: pick horizontal or vertical zones for the whole diagram.
