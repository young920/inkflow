# Sequence

**Best for:** request/response flows, protocol exchanges, multi-actor interactions over time, API call traces, incident reconstructions, auth/token refresh paths with branching.
**Draw.io approach:** actor boxes in a top row, dashed vertical lifeline edges below each actor, horizontal message edges between lifelines (time flows top to down), narrow activation-bar rectangles on lifelines, and combined-fragment container rectangles for alt/opt/loop.

## Layout rules
- Actor boxes (120x32) in a row at y=40, evenly spaced: for N actors, x centers at roughly 400/N intervals (e.g. 3 actors at x=80, 340, 600).
- Lifelines: dashed vertical edges from each actor bottom (y=72) down to y=520, style edgeStyle=none;endArrow=none;dashed=1;dashPattern=4 3.
- Activation bars: 12xW rectangles centered on the lifeline (offset x = actor center - 6), muted fill, spanning the interval the actor holds control; stack/nest for nested calls.
- Messages: horizontal edges between lifelines, strictly increasing y downward. First message at y~120; at least 24px between consecutive message y-levels.
- Self-messages: a short rectangular loop edge (waypoints right of the lifeline) back to the same activation bar; label right of the loop.
- Return messages MUST be dashed (dashPattern=4 3) with filled arrowhead; async/fire-and-forget uses endArrow=open and dashed.
- Combined fragment: one rectangle frame (parent="1") spanning only the participating lifelines, inset 12px from outermost lifeline centers; label tab "ALT"/"OPT"/"LOOP" as a small rect at the frame's top-left.
- alt frames: max 2 regions separated by a dashed horizontal hairline edge across the frame; guard labels like [token valid] as small text under the tab.
- Complexity budget: max 5 lifelines, max 12 messages, max 1 fragment (2 only if single-region opt/loop), max 1 fragment nesting level, max 2 accent elements (prefer 1).

## Styles
- Actor box: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontStyle=1;`
- External actor: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F1F1F0;strokeColor=#9BA0AC;strokeWidth=1;fontSize=12;fontStyle=1;`
- Activation bar: `rounded=0;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#4f5d75;strokeWidth=1;`
- Lifeline (edge): `edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;dashed=1;dashPattern=4 3;`
- Sync call: `edgeStyle=none;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=block;fontSize=10;`
- Return (dashed, filled head): `edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=block;dashed=1;dashPattern=4 3;fontSize=10;`
- Async (open head): `edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=open;dashed=1;dashPattern=4 3;fontSize=10;`
- Headline success: `edgeStyle=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=block;fontSize=10;` (max 1-2 messages)
- Fragment frame: `rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#bfc0c0;strokeWidth=1;verticalAlign=top;fontSize=10;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="a1" value="Client" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="80" y="40" width="120" height="32" as="geometry"/>
</mxCell>
<mxCell id="a2" value="Auth API" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="340" y="40" width="120" height="32" as="geometry"/>
</mxCell>
<mxCell id="ll1" value="" style="edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;dashed=1;dashPattern=4 3;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="140" y="72" as="sourcePoint"/><mxPoint x="140" y="520" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="act1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#4f5d75;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="134" y="120" width="12" height="80" as="geometry"/>
</mxCell>
<mxCell id="m1" value="POST /login" style="edgeStyle=none;html=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=block;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="146" y="132" as="sourcePoint"/><mxPoint x="394" y="132" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="m2" value="token" style="edgeStyle=none;html=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=block;dashed=1;dashPattern=4 3;fontSize=10;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="394" y="184" as="sourcePoint"/><mxPoint x="146" y="184" as="targetPoint"/></mxGeometry>
</mxCell>
```

## Pitfalls
- Message arrow pointing upward - it reverses time; message y must strictly increase downward.
- Return messages drawn solid - returns are always dashed with a filled arrowhead; async gets endArrow=open instead.
- Fragment frame covering actors or non-participating lifelines - the frame spans only the participating lifelines, inset 12px.
- Free-floating if/else arrow clusters with no fragment frame - branching requires an ALT/OPT frame with guards.
- Coral/accent on both alt branches, or on many messages - accent stays on one headline success message.
