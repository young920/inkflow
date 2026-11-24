# Tree / Hierarchy

**Best for:** org charts, dependency trees, taxonomy, file trees, decision breakdowns, skill trees — one-parent hierarchies with no cycles and no shared dependencies.
**Draw.io approach:** root at top center, children fanning out below in tiers, connected by orthogonal bus connectors (parent drop → horizontal bus → child drops). Draw connectors before nodes conceptually; in draw.io set explicit exit/entry points so elbows land on top edges.

## Layout rules
- Root at top center (or at left with children to the right for wide trees). Max depth 4 (root + 3 tiers), max breadth 5 per level.
- Node size: 140-180 wide x 40-52 tall, rounded=1. Pick at most 2 widths for the whole tree. Tier y positions: root y=40, tier1 y=160, tier2 y=280, tier3 y=400 (120px between tiers).
- Horizontal placement: center siblings under their parent. For a parent at cx with 3 children of width 160 and 40px gaps: child x = cx - 160 - 20, cx - 80, cx + 80 (centers). Keep the whole layout within x 0-800.
- Connectors are orthogonal, NEVER diagonal: parent exits bottom-center (exitX=0.5,exitY=1), a horizontal bus runs between tiers (waypoint at mid-y), and each child enters top-center (entryX=0.5,entryY=0). Draw.io handles this with orthogonalEdgeStyle; give one shared bus waypoint per tier when children of one parent span a wide range: Array point at (parent_cx, mid_y).
- Bus detail: parent drops to mid-y (waypoint), then per-child edge enters the child's top. Multiple children share the bus — set each child edge's entryX=0.5,entryY=0 and give the edge a waypoint at (child_cx, mid_y) so the horizontal run is shared.
- Leaf indicator: thinner visual weight — fill #EBEBEA stroke #4f5d75 (vs internal nodes white + #2d3142), or let terminal position do the work.
- Accent on exactly ONE node: the root OR the critical leaf — never both.
- Max 9-12 nodes total for legibility; 5+ levels deep → split the page.
- For human-team hierarchies where ownership matters (who owns what, invocation paths), use the org-chart type instead.

## Styles
- Root / internal node: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;fontStyle=1;`
- Node with sublabel: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=middle;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Leaf node: `rounded=1;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Focal node (root OR critical leaf, exactly one): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontStyle=1;`
- Sublabel text: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;fontSize=9;fontColor=#5a6580;`
- Tree connector: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;exitX=0.5;exitY=1;entryX=0.5;entryY=0;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="root" value="Product" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="320" y="40" width="160" height="48" as="geometry"/>
</mxCell>
<mxCell id="eng" value="Engineering" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="160" y="160" width="160" height="48" as="geometry"/>
</mxCell>
<mxCell id="des" value="Design" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="480" y="160" width="160" height="48" as="geometry"/>
</mxCell>
<mxCell id="leaf" value="Data team" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=11;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="120" y="280" width="160" height="48" as="geometry"/>
</mxCell>
<mxCell id="e1" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;exitX=0.5;exitY=1;entryX=0.5;entryY=0;" edge="1" parent="1" source="root" target="eng">
  <mxGeometry relative="1" as="geometry">
    <Array as="points">
      <mxPoint x="400" y="120"/>
    </Array>
  </mxGeometry>
</mxCell>
```

## Pitfalls
- Diagonal connector lines — always the orthogonal parent-drop → bus → child-drop pattern.
- Skipped levels (parent connected to grandchild with no middle node).
- Nodes of wildly varying widths — pick at most 2 widths.
- Accent on root AND a leaf — exactly one focal node.
- Tree 5+ levels deep on one page — split it.
- Using a tree for data with multi-parent nodes or cycles — that is a dependency graph.
