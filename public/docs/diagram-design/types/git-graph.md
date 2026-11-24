# Git Graph

**Best for:** branching models, release and hotfix flows, backports, explaining rebase versus merge - what happened on which branch, with time reading left to right and a merge existing only as a commit that has two parents.
**Draw.io approach:** one horizontal lane rail per branch (main on top), commits as dots on a shared column grid, orthogonal elbow edges for branch-off (vertical-then-horizontal) and merge (horizontal-then-vertical); merge dots carry two incoming edges. No arrowheads - the grid already says "later".

## Layout rules
- 2-5 lanes, main/trunk FIRST (top). Lane y positions: 3 or fewer lanes at y=200, 300, 400 (100px pitch); 4-5 lanes at y=160, 232, 304, 376, 448 (72px pitch minimum). Rail from first to last commit on that lane.
- Branch labels: lane name text (fontSize=10, fontColor=#4f5d75) at the rail start, left of the first commit, vertically centered on the rail. Rails share one muted stroke - NEVER a rainbow of lane colors.
- Commits: 4-16, on a shared column grid. Column pitch: start at 88px, shrink to fit (last commit x <= 776): col_pitch = min(88, floor((776 - 120) / max_col) rounded down to 4). Commit dot: ellipse 16x16, fill #2d3142, at (col_x, lane_y). Two commits must NOT share a lane and column. Empty columns keep the same pitch - no stretching.
- Merge commit: same dot plus a thin outline ring (24x24 ellipse, fill none, stroke #4f5d75) around it, and it is the ONLY vertex with two incoming edges, from earlier columns on different lanes. A merge drawn as a plain line with no merge dot is wrong grammar.
- Branch-off edge: leave the parent AT the parent's column: vertical first, then horizontal on the child lane (waypoint at (parent_col_x, child_lane_y)). Dropping after a run along the parent rail reads as branching from an empty column.
- Merge edge: run along the SOURCE lane first, then vertical into the merge dot at the merge column (waypoint at (merge_col_x, source_lane_y)).
- Edge rules: orthogonal single elbows only (edgeStyle=orthogonalEdgeStyle or explicit waypoints); no diagonal; no segment collinear with a lane it is not drawing; no right-to-left; two connectors may meet at a commit but not share a run. Cut a release branch from a LATER main commit than the feature merge so verticals do not overlap.
- Most commits unlabelled - name only merges, the hotfix, and tags. Tag: small outlined label (rect 56x20, fill #ffffff, stroke #4f5d75, fontSize=9) above the tagged commit, centered on its column.
- Focal commits: at most TWO (typically the hotfix and the tagged release), fill #bf4520. Rails, other dots, and connectors stay ink/muted.
- Edges drawn under dots: emit edge mxCells before vertex mxCells (or rely on draw.io edge-under-vertex rendering).

## Styles
- Lane rail: `edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;`
- Commit dot: `ellipse;html=1;fillColor=#2d3142;strokeColor=none;`
- Focal commit dot: `ellipse;html=1;fillColor=#bf4520;strokeColor=none;`
- Merge ring: `ellipse;html=1;fillColor=none;strokeColor=#4f5d75;strokeWidth=1;`
- Connector: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;` (merge/branch edges with explicit Array waypoints)
- Lane label: `text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;`
- Tag chip: `rounded=1;arcSize=25;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#4f5d75;strokeWidth=1;fontSize=9;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="railM" value="" style="edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="120" y="200" as="sourcePoint"/><mxPoint x="520" y="200" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="labM" value="main" style="text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="64" y="192" width="48" height="16" as="geometry"/>
</mxCell>
<mxCell id="c0" value="" style="ellipse;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="112" y="192" width="16" height="16" as="geometry"/>
</mxCell>
<mxCell id="c1" value="" style="ellipse;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="192" y="292" width="16" height="16" as="geometry"/>
</mxCell>
<mxCell id="m1" value="" style="ellipse;html=1;fillColor=#bf4520;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="352" y="192" width="16" height="16" as="geometry"/>
</mxCell>
<mxCell id="m1ring" value="" style="ellipse;html=1;fillColor=none;strokeColor=#4f5d75;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="348" y="188" width="24" height="24" as="geometry"/>
</mxCell>
<mxCell id="br1" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;exitX=0.5;exitY=1;entryX=0.5;entryY=1;" edge="1" parent="1" source="c0" target="c1">
  <mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="120" y="300"/></Array></mxGeometry>
</mxCell>
```

## Pitfalls
- Drawing a merge as a plain line with no merge commit - a merge exists only as a dot with two parents on earlier columns, different lanes.
- Branch-off leaving after a run along the parent rail - the elbow must turn vertical at the parent's own column.
- Rainbow lane colors - branch identity is the name at the rail start; all rails share one muted stroke.
- Labeling every commit - the grid already orders them; label only merges, hotfix, tags.
- More than two accent (focal) commits, or coral on a whole lane - two focal dots max.
