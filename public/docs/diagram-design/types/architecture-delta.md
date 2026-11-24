# Architecture Delta

**Best for:** explaining a migration or integration change through two synchronized topology snapshots — which components and relationships are ADDED, REMOVED, CHANGED, MOVED, or REWIRED between Before and After.
**Draw.io approach:** two identical-size container panels side by side ("Before" and "After") plus a narrow center change ledger. Copy Before coordinates into After unchanged; only moved components shift position.

## Layout rules
- Three panels, reading order Before · Changes · After. Panels share the same width/height: e.g. Before at x=40 w=280 h=400, After at x=520 w=280 h=400, ledger column x=340 w=170 between them.
- Keep the mental map stable: every retained node keeps the same relative position in both panels. Do NOT re-run layout on the After panel — apparent movement without a MOVED entry is a lie.
- Budget: max 8 unique components, 10 unique relationships, 8 ledger entries across the whole comparison. A retained node counts once, not once per panel.
- Name snapshots with meaningful versions or dates in the container labels (verticalAlign=top).
- Node IDs must be the same string in both panels ("orders-api"). Print the stable ID plus the human-readable name in the node label.
- Change marks: ADDED = solid accent stroke (#bf4520) node; REMOVED = dashed muted stroke node, present only in Before; CHANGED = accent stroke + "old -> new" ledger text; MOVED = node at a different position in After, ledger entry naming the relocation; REWIRED = edge whose source/target changed, with old -> new endpoints in the ledger.
- Every change gets exactly one ledger entry: a small text cell "ADDED order-queue — durable buffer" at x=348, 40px tall rows, fontColor=#2d3142, fontSize=10. Never describe unchanged objects.
- Edges removed in After: draw dashed in Before only. Edges added: draw solid accent in After only. Retained edges: same routing in both panels (they may reroute to reach a moved node without being REWIRED).
- Split migrations larger than budget into per-subsystem diagrams; never drop edges to fit.

## Styles
- Snapshot container: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=12;fontColor=#2d3142;`
- Unchanged component: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;`
- Added component: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;`
- Removed component: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#9BA0AC;dashed=1;dashPattern=4 3;fontSize=12;fontColor=#5a6580;`
- Changed component: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;`
- Retained edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Added edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;`
- Removed edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#9BA0AC;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;`
- Ledger entry: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=left;fontSize=10;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="before" value="Before · v1" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=12;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="40" y="60" width="280" height="420" as="geometry"/>
</mxCell>
<mxCell id="ordersB" value="orders-api: v1 · direct dispatch" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;" vertex="1" parent="before">
  <mxGeometry x="40" y="60" width="200" height="48" as="geometry"/>
</mxCell>
<mxCell id="after" value="After · v2" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=12;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="520" y="60" width="280" height="420" as="geometry"/>
</mxCell>
<mxCell id="ordersA" value="orders-api: v2 · enqueue" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;" vertex="1" parent="after">
  <mxGeometry x="40" y="60" width="200" height="48" as="geometry"/>
</mxCell>
<mxCell id="led1" value="CHANGED orders&#10;Direct dispatch -> enqueue" style="rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=left;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="344" y="120" width="164" height="40" as="geometry"/>
</mxCell>
```

## Pitfalls
- Two independently arranged snapshots that manufacture apparent movement — copy coordinates, change only what the story moves.
- A ledger that says only "updated" without naming the object and the concrete difference.
- Color-only change encoding: every state must also differ by stroke treatment (solid vs dashed vs accent) so it survives greyscale.
- Substituting an ADDED edge for a REWIRED edge to avoid explaining endpoint identity — write old -> new endpoints instead.
- Treating the comparison as an executable migration plan; ordering, rollback and downtime need another diagram.
