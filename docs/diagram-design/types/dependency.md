# Dependency Graph

**Best for:** what depends on what across packages, modules, or services — specifically when a node has MORE THAN ONE PARENT (shared dependency) or a CYCLE exists. If every node has exactly one parent and nothing points backward, use Tree instead.
**Draw.io approach:** ranked horizontal layers (rank 0 at top, deeper ranks below), orthogonal downward edges, fan-in badges, and at most one accent dashed back-edge routed around the outside to mark the cycle.

## Layout rules
- Rank rows 120px apart: rank 0 at y=48, rank 1 at y=168, rank 2 at y=288, rank 3 at y=408. Max 4 rank layers.
- Nodes: 160x56 rounded rects, rx=6. Place nodes within each rank row centered on the used width; forward edges point downward or run horizontally within a rank — never upward (except the one marked cycle).
- Fan-in badge: each node's label carries a fan-in note in the top-right, e.g. "auth-core — 4 in" via HTML label `&lt;font size=&quot;1&quot;&gt;4 in&lt;/font&gt;` or a small child text cell. The node with the highest fan-in is the structural story.
- Node treatments: internal package = white fill + ink stroke; external/third-party = fill #F1F1F0 stroke #9BA0AC with version/registry in the sublabel (`v3.23 · npm`); leaf (no outgoing edges) = fill #EBEBEA stroke #4f5d75.
- The cycle: AT MOST one back-edge pointing upward against rank order. Style: accent stroke #bf4520, dashed 4 3, routed AROUND the outside of the node stack with waypoints (never through the middle), labelled `CYCLE`. The two nodes it touches keep their normal treatment — no accent on the nodes.
- Focal budget: the 2 accent elements are the back-edge and its CYCLE label. Nothing else in a dependency graph is accent.
- Connector rules: orthogonal elbows with explicit exitX/exitY/entryX/entryY; fanned attach points ≥12px apart when multiple edges share a box edge (exitY 0.3/0.5/0.7); route around non-endpoint boxes with waypoints.
- Budget: max 9 nodes, 14 edges, 4 ranks, 1 highlighted cycle. Over budget → collapse a leaf cluster into one aggregate node labelled `+6 leaves` and say so in a caption.

## Styles
- Internal node: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;`
- External node: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F1F1F0;strokeColor=#9BA0AC;strokeWidth=1;fontSize=12;fontColor=#2d3142;`
- Leaf node: `rounded=1;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=12;`
- Forward edge: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=0.5;exitY=1;entryX=0.5;entryY=0;`
- Same-rank edge: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Cycle back-edge (the one accent element): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#bf4520;strokeWidth=1.5;dashed=1;dashPattern=4 3;endArrow=classic;fontSize=10;fontColor=#bf4520;`
- Fan-in badge text: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=right;fontSize=8;fontColor=#5a6580;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="api" value="checkout-api&#10;&lt;font style=&quot;font-size:8px&quot;&gt;2 in&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;verticalAlign=top;" vertex="1" parent="1">
  <mxGeometry x="120" y="48" width="160" height="56" as="geometry"/>
</mxCell>
<mxCell id="auth" value="auth-core&#10;&lt;font style=&quot;font-size:8px&quot;&gt;4 in&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;verticalAlign=top;" vertex="1" parent="1">
  <mxGeometry x="360" y="168" width="160" height="56" as="geometry"/>
</mxCell>
<mxCell id="utils" value="shared-utils" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=11;" vertex="1" parent="1">
  <mxGeometry x="360" y="288" width="160" height="56" as="geometry"/>
</mxCell>
<mxCell id="e1" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=0.5;exitY=1;entryX=0.5;entryY=0;" edge="1" parent="1" source="api" target="auth">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="cycle" value="CYCLE" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#bf4520;strokeWidth=1.5;dashed=1;dashPattern=4 3;endArrow=classic;fontSize=10;fontColor=#bf4520;" edge="1" parent="1" source="auth" target="api">
  <mxGeometry relative="1" as="geometry">
    <Array as="points">
      <mxPoint x="720" y="196"/>
      <mxPoint x="720" y="76"/>
    </Array>
  </mxGeometry>
</mxCell>
```

## Pitfalls
- Drawing a dependency graph when the data is a tree — use Tree instead and say so.
- Forward edges pointing upward without being the one marked cycle.
- A hairball layout with no rank ordering — rank first, always.
- Highlighting more than one cycle — pick the one that matters editorially.
- Omitting fan-in badges — where dependencies concentrate is the entire reason this type exists over a tree.
- Unlabelled external dependencies — version/registry belongs in the sublabel.
