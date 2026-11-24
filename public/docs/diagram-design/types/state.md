# State Machine

**Best for:** finite state logic - order status, auth state, connection lifecycle, form wizard, job queue status - and lifecycle phase maps (one subject's progress, waits, retries, cancellation, outcomes).
**Draw.io approach:** rounded-rectangle states laid out along the dominant flow direction (left-to-right or top-down), connected by curved or orthogonal labeled edges; filled-dot start and ringed-dot end markers.

## Layout rules
- States are rounded rectangles (arcSize ~8), width 120-160, height 40-48.
- Start marker: small filled dot (ellipse 12x12, fillColor=#2d3142, strokeColor=none). End marker: ringed dot - ellipse 16x16 with white fill, ink stroke, plus inner filled 10x10 dot (or use ellipse;perimeter=rhombus style trick; simplest is outer ellipse strokeColor=#2d3142 + inner filled ellipse).
- Orient along the dominant flow: left-to-right states at same y, columns spaced 120-160px apart; top-down stacks spaced 60-80px apart.
- Every transition edge is labeled `event [guard] / action` (omit sections you do not need) in the edge value, fontSize=10, fontColor=#4f5d75.
- Self-loops: an edge from the state back to itself with waypoints arcing above the state (for horizontal flows) or beside it.
- Transitions should not cross - rearrange states before accepting crossings.
- Max transitions ≈ 2 x state count; if you exceed it you probably have two state machines - split.
- "From any state" behavior (e.g. global error catch): do NOT draw edges from every state - use one annotation edge from a wildcard text label, or one dashed edge into the error state labeled `* → on timeout`.
- Accent #bf4520 on exactly one state the reader should notice - typically the error state or happy completion.

## Styles
- State: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;`
- Focal state (error / happy completion): `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;`
- Start dot: `ellipse;html=1;fillColor=#2d3142;strokeColor=none;`
- End ring: `ellipse;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;` + inner `ellipse;html=1;fillColor=#2d3142;strokeColor=none;`
- Transition edge: `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;fontSize=10;fontColor=#4f5d75;`
- Curved transition (optional): `edgeStyle=none;curved=1;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;fontSize=10;`
- Wildcard annotation edge (from-any-state): `edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;dashed=1;dashPattern=4 3;fontSize=10;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="s" value="" style="ellipse;html=1;fillColor=#2d3142;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="40" y="58" width="12" height="12" as="geometry"/>
</mxCell>
<mxCell id="st1" value="Idle" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;" vertex="1" parent="1">
  <mxGeometry x="96" y="40" width="120" height="48" as="geometry"/>
</mxCell>
<mxCell id="st2" value="Running" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;" vertex="1" parent="1">
  <mxGeometry x="280" y="40" width="120" height="48" as="geometry"/>
</mxCell>
<mxCell id="st3" value="Failed" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;" vertex="1" parent="1">
  <mxGeometry x="280" y="176" width="120" height="48" as="geometry"/>
</mxCell>
<mxCell id="e1" value="start [config ok]" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#4f5d75;" edge="1" parent="1" source="s" target="st1">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="e2" value="run / init" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#4f5d75;" edge="1" parent="1" source="st1" target="st2">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="e3" value="crash [retries > 3]" style="edgeStyle=orthogonalEdgeStyle;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=0.5;exitY=1;entryX=0.5;entryY=0;fontSize=10;fontColor=#4f5d75;" edge="1" parent="1" source="st2" target="st3">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Variants
- **Lifecycle phase map:** one subject moving through 4-5 primary phases with separate wait/recovery band and terminal-outcome band; use a light container (fillColor=#F4F4F3, dashed) per band and place phase states inside it. Use this when waits/retries/outcomes are the story; use plain state machine for dense event/guard logic.

## Pitfalls
- Unlabeled transitions - the whole point is WHAT triggers each transition; always label with `event [guard] / action`.
- "From any state" drawn as edges from every state - use one dashed wildcard annotation instead.
- More transitions than states x 2 - split into two machines.
- Curved/looping edges with no waypoints - always supply Array as="points" waypoints so self-loops arc cleanly above the state.
- Accenting several states - one focal state only (error or happy completion).
