# Schedule Network

**Best for:** which precedence chain determines completion, and where the slack is - activity-on-node boxes when task durations and finish-to-start dependencies are supplied.
**Draw.io approach:** one box per task arranged in precedence-rank columns (rank = longest predecessor chain, left to right); each box carries a fixed labelled schedule grid (name, DUR, ES/EF, LS/LF, TF, status). Critical tasks get heavier ink borders; critical edges get heavier strokes. No time axis - box width and spacing never encode elapsed time.

## Layout rules
- Input must be a connected DAG of 2-8 tasks, max 12 directed links, max 5 precedence ranks, positive durations, finish-to-start, zero lag. Reject calendars, deadlines, PERT estimates, zero-duration milestones rather than guessing.
- Compute: ES = max(predecessors' EF) (0 at starts); EF = ES + duration; project finish = max terminal EF; LF = min(successors' LS) (project finish at ends); LS = LF - duration; TF = LS - ES. Exactly the zero-float tasks are CRITICAL. An edge is critical only if both endpoints are critical AND EF(source) = ES(target) - a shortcut between critical tasks is NOT a critical edge. Preserve all tied critical branches.
- Task box: 176 x 120, rx=4. Rank columns: tasks of one rank share x; column spacing = box width + 48 (i.e. 224px pitch). First column x=24; keep within x 0-800 by shrinking pitch to 4px multiples if needed. Rank y-centering: distribute ranks vertically within y 100-480.
- Fixed text grid inside each box (all values printed, never rounded): name at +8,+8 (fontSize=12, fontStyle=1); "DUR n u" at +8,+28; "ES n" +8,+52 / "EF n" +88,+52; "LS n" +8,+72 / "LF n" +88,+72; "TF n" +8,+92; "CRITICAL"/"FLOAT" at +8,+104 (fontSize=10, fontColor=#4f5d75). Use &#10; newlines in one label or separate text cells.
- Critical boxes: strokeWidth=1.5, strokeColor=#2d3142. Non-critical: strokeWidth=1, strokeColor=#4f5d75. Do not spend accent on every critical task.
- Edges: from source right edge (exitX=1;exitY=0.5) to target left edge (entryX=0;entryY=0.5), orthogonal single bend (waypoint at mid-x). Critical edges: strokeColor=#2d3142, strokeWidth=1.5. Others: strokeColor=#4f5d75, strokeWidth=1. Ports at least 12px apart when fanning.
- Three summary labels (root level, rootless text cells): "PROJECT FINISH <n> <unit>" top-left; "ILLUSTRATIVE SCHEDULE · <unit> · FINISH-TO-START · ZERO LAG" bottom; "Task widths and spacing are not proportional to time." bottom.
- Max 8 tasks / 12 links - split dense views rather than abbreviate.

## Styles
- Task box (critical): `rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1.5;verticalAlign=top;fontSize=12;fontColor=#2d3142;spacingLeft=8;spacingTop=4;`
- Task box (float): `rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#4f5d75;strokeWidth=1;verticalAlign=top;fontSize=12;fontColor=#2d3142;spacingLeft=8;spacingTop=4;`
- Critical edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#2d3142;strokeWidth=1.5;endArrow=block;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Float edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=block;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Summary label: `text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="A" value="A: Scope&#10;DUR 2 days&#10;ES 0 · EF 2&#10;LS 0 · LF 2&#10;TF 0&#10;CRITICAL" style="rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1.5;verticalAlign=top;fontSize=11;fontColor=#2d3142;spacingLeft=8;" vertex="1" parent="1">
  <mxGeometry x="24" y="200" width="176" height="120" as="geometry"/>
</mxCell>
<mxCell id="C" value="C: Build&#10;DUR 3 days&#10;ES 2 · EF 5&#10;LS 3 · LF 6&#10;TF 1&#10;FLOAT" style="rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#4f5d75;strokeWidth=1;verticalAlign=top;fontSize=11;fontColor=#2d3142;spacingLeft=8;" vertex="1" parent="1">
  <mxGeometry x="248" y="352" width="176" height="120" as="geometry"/>
</mxCell>
<mxCell id="eAC" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=block;exitX=1;exitY=0.5;entryX=0;entryY=0.5;" edge="1" parent="1" source="A" target="C">
  <mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="224" y="260"/></Array></mxGeometry>
</mxCell>
<mxCell id="fin" value="PROJECT FINISH 9 days" style="text;html=1;align=left;verticalAlign=middle;fontSize=12;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="24" y="32" width="240" height="24" as="geometry"/>
</mxCell>
<mxCell id="note" value="Task widths and spacing are not proportional to time." style="text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="24" y="556" width="360" height="20" as="geometry"/>
</mxCell>
```

## Pitfalls
- A generic dependency graph labelled "critical path" without duration/float cells - the schedule grid IS the type.
- Treating every edge between critical tasks as critical - the edge is critical only when both endpoints are critical AND EF(source) = ES(target).
- Hidden or missing values next to visible labels - all eight fields (name, DUR, ES, EF, LS, LF, TF, status) must print and match the recomputed values.
- Box widths or spacing scaled to durations - there is no time axis; geometry is rank-based, not time-proportional.
- Confusing total float with free float, or drawing zero-duration milestones - both out of scope.
