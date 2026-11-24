# DP Integration

**Best for:** the integration topology of a data platform — which source systems plug in, which consumer surfaces plug out, and which protocol each one speaks. Hub-and-spoke layout wrapped in an explicit Data Platform zone; no time/phase axis.
**Draw.io approach:** a source column on the left, a platform container in the center holding bars and node rows, a consumer column on the right, and full-width footer bars below for layer-wide services (identity, observability). Every wire is labelled with its protocol.

## Layout rules
- Canvas plan: source column x=24 w=160, platform zone x=224 w=480, consumer column x=632 w=160, all within x 0-800.
- Side columns: 0-6 nodes each, 160x64, vertical stride 88px (24px gap), starting y=80. Sources connect right→left-of-target; consumers are connected from platform components' right edges.
- Platform zone: container x=224 y=64 w=480 h=340, fillColor=#ececec strokeColor=#4f5d75, uppercase label at top ("DATA PLATFORM").
- Platform rows (top→bottom): `bar` = full-zone-width strip h=44 (focal bars h=56); `row` = 3 nodes of 140x64 evenly spaced with 16px gaps. Typical shape: query bar on top, 3-node row (ingest / store / notebook) in the middle, scheduler bar at the bottom.
- Focal components: EXACTLY 2 — the storage hub (MinIO/S3) and the federation/query engine (Trino). Everything else stays ink/muted.
- Sources/consumers: external fill/stroke styling. Do NOT collapse 3+ distinct sources into one node — the number of surfaces is the claim (14-20 nodes total is expected for this type).
- Edge styles: primary (focal-touching + every query-engine→consumer edge) = solid accent; secondary = solid muted; federated query = dashed link blue; trigger (bar-originating) = dashed muted, unlabelled.
- Fan-out staggering: one engine → 4 consumers exits at exitY 0.25/0.42/0.58/0.75 so arrowheads don't overlap.
- Protocol labels on every primary/secondary/federated edge (JDBC, SFTP, IMAP, FILE, ODBC, HTTPS, REST, WRITE, READ), fontSize=10.
- Footer bars: identity/observability/backup, full width below the zone, h=56. Each connects UP to the zone's bottom EDGE with one dashed accent "AUTH" line — never to a specific component.
- Max 2 custom-colored components beyond the focals (security red #D98A6E-tinted, observability, etc. via the security/optional styles).

## Styles
- Platform zone: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#4f5d75;fontSize=11;fontColor=#2d3142;fontStyle=1;`
- Platform bar: `rounded=1;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#5a6580;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Focal bar: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontColor=#2d3142;`
- Platform node: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Focal node (exactly 2): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;`
- Source/consumer node: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F1F1F0;strokeColor=#9BA0AC;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Primary edge (focal + serve-flow): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#2d3142;`
- Secondary edge: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;fontSize=10;`
- Federated edge: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#2e5aa8;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;fontSize=10;fontColor=#2e5aa8;`
- Trigger edge: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;exitX=0.5;exitY=1;entryX=0.5;entryY=0;`
- Auth line (footer → zone bottom): `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1;dashed=1;dashPattern=5 4;endArrow=classic;exitX=0.5;exitY=0;entryX=0.5;entryY=1;fontSize=10;fontColor=#bf4520;`
- Footer bar: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=11;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="zone" value="DATA PLATFORM" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#4f5d75;fontSize=11;fontColor=#2d3142;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="224" y="64" width="480" height="340" as="geometry"/>
</mxCell>
<mxCell id="trino" value="Trino · SQL" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;" vertex="1" parent="zone">
  <mxGeometry x="16" y="28" width="448" height="56" as="geometry"/>
</mxCell>
<mxCell id="db" value="Databases&#10;SQL · MariaDB" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F1F1F0;strokeColor=#9BA0AC;strokeWidth=1;fontSize=11;" vertex="1" parent="1">
  <mxGeometry x="24" y="80" width="160" height="64" as="geometry"/>
</mxCell>
<mxCell id="edb" value="FEDERATE" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#2e5aa8;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#2e5aa8;" edge="1" parent="1" source="db" target="trino">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="ad" value="Active Directory&#10;LDAP · SSO · RBAC" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=11;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="24" y="440" width="768" height="56" as="geometry"/>
</mxCell>
```

## Pitfalls
- One bus arrow from "sources" to "the platform" — every wire carries its protocol label; that is how integration teams read it.
- Per-tool color coding inside the zone — only the 2 focal accents earn accent, plus ≤2 custom colors.
- Footer/identity drawn inside the zone, or wired to one specific tool — it gates the whole layer from outside via one AUTH line to the zone bottom edge.
- Phase chevrons across the top — those belong to high-level.
- Custom-colored connectors — edge style is topology-driven, never inherited from node color.
