# Loop

**Best for:** reinforcing cycles, flywheels, feedback loops, operating loops - anything where the last step feeds the first and a shared hub accumulates state. Work advances clockwise around the ring while each pass writes durable state back to one common center.
**Draw.io approach:** stations placed on a circle around one dark hub (computed by equal-angle trigonometry); solid curved edges form the clockwise ring between adjacent stations; dashed straight spokes point inward from each station to the hub - the dashed write-backs are the defining signal.

## Layout rules
- 5-8 stations plus exactly ONE hub (two hubs = two diagrams). At most one station may be focal.
- Hub center C = (400, 300). Station count N; ring radius R = 200. Station size 160x64, hub size 200x104. Station k (0-indexed): theta = -90deg + k x (360/N); center = (400 + R cos(theta), 300 + R sin(theta)); top-left = center - (80, 32), rounded to 4px. Station 0 sits at the top, then clockwise.
- Reference geometry for N=6, R=200: stations at top (320,68), upper-right (493,168), lower-right (493,368), bottom (320,468), lower-left (147,368), upper-left (147,168). Hub at (300,248) 200x104.
- Ring flow: solid curved edges (curved=1, edgeStyle=none) between adjacent stations k -> k+1, INCLUDING a closing edge from the last station back to station 0. Give each ring edge one or two waypoints on the station circle (at radius R from C, between the two stations) so the arcs read as one continuous circle. Clockwise only; arrowheads land on the destination station edge. All ring arcs use the same radius - never mix straight orthogonal segments into the ring.
- Write-back spokes: dashed straight edges (edgeStyle=none, strokeColor=#5a6580, dashed=1, dashPattern=4 3, endArrow=block) from each station's inner edge pointing at the hub, stopping just outside the hub boundary (entryX/entryY on the hub edge nearest the station). A solid spoke destroys the flow-vs-write-back distinction.
- Spoke labels optional: uppercase small text (fontSize=9, fontColor=#5a6580) beside the spoke with a 6-10px gap; label a curated subset only.
- Station order is semantic: stations[0] at top, clockwise; the last MUST connect back to station 0 - if the return is false, use a Flowchart.
- Hub is accumulated state (memory, standards, policy) - not a seventh step. One name + one short sublabel, white text on ink fill.
- Hub copy: name (fontSize=12, fontStyle=1, fontColor=#ffffff) + sublabel (fontSize=10, fontColor=#ffffff). Draw order: ring edges, spokes, stations, hub last.

## Styles
- Station: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontStyle=1;`
- Station sublabel: `text;html=1;align=center;verticalAlign=middle;fontSize=10;fontColor=#5a6580;`
- Focal station: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontStyle=1;fontColor=#bf4520;`
- Hub: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#ffffff;`
- Ring flow edge: `edgeStyle=none;curved=1;html=1;strokeColor=#4f5d75;strokeWidth=1.5;endArrow=classic;`
- Write-back spoke: `edgeStyle=none;html=1;strokeColor=#5a6580;strokeWidth=1;endArrow=block;dashed=1;dashPattern=4 3;`
- Spoke label: `text;html=1;align=center;verticalAlign=middle;fontSize=9;fontColor=#5a6580;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="st0" value="Capture&#10;signals in" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="320" y="68" width="160" height="64" as="geometry"/>
</mxCell>
<mxCell id="st2" value="Decide&#10;human approves" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontStyle=1;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="493" y="368" width="160" height="64" as="geometry"/>
</mxCell>
<mxCell id="hub" value="Shared memory&#10;one record, every loop" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#ffffff;" vertex="1" parent="1">
  <mxGeometry x="300" y="248" width="200" height="104" as="geometry"/>
</mxCell>
<mxCell id="ring0" value="" style="edgeStyle=none;curved=1;html=1;strokeColor=#4f5d75;strokeWidth=1.5;endArrow=classic;exitX=1;exitY=0.5;entryX=0.5;entryY=0;" edge="1" parent="1" source="st0" target="st1">
  <mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="560" y="120"/></Array></mxGeometry>
</mxCell>
<mxCell id="spoke0" value="" style="edgeStyle=none;html=1;strokeColor=#5a6580;strokeWidth=1;endArrow=block;dashed=1;dashPattern=4 3;exitX=0.5;exitY=1;entryX=0.5;entryY=0;" edge="1" parent="1" source="st0" target="hub">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Two hubs - two accumulated states are two systems; draw two diagrams.
- Solid spokes - write-backs must be dashed at reduced emphasis or they read as primary flow.
- Mixed arc + orthogonal ring segments - every ring segment is a curved arc of the same radius; the ring must read as one continuous circle.
- Ring connectors crossing the hub - increase R or split; never thread flow through shared state.
- Accent on multiple stations, or more than 8 stations - one focal station max; split into overview + detail above 8.
