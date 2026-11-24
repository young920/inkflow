# Data Flow

**Best for:** visualising how data moves through a pipeline across organisational roles — who initiates, who processes, who publishes, who consumes. Use when the reader must see who does what at each stage of a data pipeline with typed payloads, not just technical components.
**Draw.io approach:** a role-swimlane grid (1-4 horizontal lanes x 1-6 step columns) with a step-header chip row on top; nodes only in cells a role actually participates in; one labelled focal cross-role arrow.

## Layout rules
- Label column: x=24 w=120 (role names, uppercase, two lines). Step columns: 1-6 columns, slot width ~112px, starting x=144. All within x 0-800.
- Step header chips: at the top of each column, y=16, 32x16 pill with the step number, plus the step label below (y=40, fontSize=10, uppercase). Exactly ONE focal step chip: accent fill.
- Lanes: horizontal bands h=80 each, starting y=56. Lane label = role name in the left column (fontSize=10, uppercase, fontColor=#5a6580). Alternate lane tint: even lanes get fillColor=#ececec background rects.
- Nodes: 100x64, one per (lane, step) where the role participates — empty cells render NOTHING (no placeholder). Node x = step_center - 50, y = lane_top + 8.
- Node content: title (fontSize=10, bold), sublabel (fontSize=9, fontColor=#5a6580), tool line (fontSize=9, fontColor=#5a6580), and two small data-type chips at the bottom corners: input chip bottom-left, output chip bottom-right (16x10, tiny uppercase code: WB/DB/TB/FL/LS).
- Exactly one focal node (accent stroke + accent-tint fill) — the node receiving the focal handoff.
- Arrows: single-bend orthogonal only. Same-lane: exit right (exitX=1,exitY=0.5) → enter left (entryX=0,entryY=0.5). Same-step cross-lane: vertical line, exit bottom → entry top. Cross-lane cross-step: exit right, horizontal past source, then drop vertically into target top.
- Focal arrow: exactly one, solid accent, labelled with the payload (e.g. "anon data"); all other arrows unlabelled.
- Budget: max 4 lanes, 6 steps, 1 labelled arrow, 2 data chips per node. More → split into two diagrams.
- Data-type chips use the series palette: WB=#6e6479, DB=#5e7a9b, TB=#b8915a, FL=#9c6b50 (LS=#4a7c59 if needed).

## Styles
- Lane background (even lanes): `rounded=0;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#bfc0c0;`
- Step chip: `rounded=1;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#5a6580;fontSize=10;fontColor=#2d3142;fontStyle=1;`
- Focal step chip (exactly one): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#bf4520;fontStyle=1;`
- Node: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontColor=#2d3142;`
- Focal node (exactly one): `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;`
- Data-type chip: `rounded=1;whiteSpace=wrap;html=1;fillColor=#5e7a9b;strokeColor=none;fontColor=#ffffff;fontSize=8;fontStyle=1;`
- Standard arrow: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`
- Trigger arrow (dashed governance): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;exitX=0.5;exitY=1;entryX=0.5;entryY=0;`
- Focal arrow (exactly one, labelled): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;fontSize=10;fontColor=#bf4520;`
- Published-output arrow: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#2e5aa8;strokeWidth=1;endArrow=classic;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="laneEng" value="DATA ENGINEERS" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;fontStyle=1;verticalAlign=top;" vertex="1" parent="1">
  <mxGeometry x="24" y="136" width="720" height="80" as="geometry"/>
</mxCell>
<mxCell id="nStore" value="Raw Store&#10;raw landing zones&#10;MinIO raw&#10;&lt;font color=&quot;#5e7a9b&quot;&gt;DB&lt;/font&gt; → &lt;font color=&quot;#5e7a9b&quot;&gt;DB&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=9;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="256" y="144" width="100" height="64" as="geometry"/>
</mxCell>
<mxCell id="nModel" value="Explore &amp; Model&#10;anon → insights&#10;JupyterHub&#10;&lt;font color=&quot;#b8915a&quot;&gt;TB&lt;/font&gt; → &lt;font color=&quot;#9c6b50&quot;&gt;FL&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=9;" vertex="1" parent="1">
  <mxGeometry x="480" y="144" width="100" height="64" as="geometry"/>
</mxCell>
<mxCell id="focalArrow" value="anon data" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#bf4520;" edge="1" parent="1" source="nStage" target="nModel">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Placeholder boxes in empty cells — if a role doesn't participate in a step, leave the cell empty.
- More than one labelled arrow — only the focal cross-role handoff gets a label.
- Diagonal arrows — always horizontal-first then vertical, single right-angle bend.
- Accent on more than one node + one step + one arrow — focal budget is exactly that trio.
- Recoloring arrows to match a node's concern color — arrows are topology-driven; pick an arrow style instead.
