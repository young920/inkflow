# Fishbone / Ishikawa (root-cause)

**Best for:** structured root-cause analysis - one observed effect, causes grouped by category, sub-causes hanging off each category. The standard artefact of an incident post-mortem.
**Draw.io approach:** a horizontal spine edge running left to right into an effect box on the right; diagonal bone edges at 60 degrees alternating above/below the spine, each ending in a category tag box; short horizontal tick edges carry sub-cause labels. The 60-degree diagonals are this type's defining grammar (an explicit exception to orthogonal routing).

## Layout rules
- Spine: horizontal edge at y=300 from x=32 to the effect box's left edge, strokeColor=#2d3142, strokeWidth=1.5, endArrow=classic.
- Effect box: 160x64 rect at (620, 268), rx=8, fill #F2E7E4, stroke #bf4520, holding the OBSERVED EFFECT statement (a symptom/measurement - never a solution). The effect box is accent element one.
- Bones: max 5 categories. Bone k attaches to the spine at attach_x(k) = 600 - 120 - k x 120 (k=1..5, right to left: 480, 360, 240, 120, 0). Odd k above, even k below.
- Bone geometry: diagonal edge from the attach point to the far endpoint at dx = -72, dy = -126 (above) or +126 (below) - a 60-degree angle. Use point-to-point edges (mxPoint sourcePoint/targetPoint), NOT orthogonal edgeStyle. Stroke #2d3142, strokeWidth=1.
- Category tag at each bone's outer end: small rect 112x28 (rx=4, NOT a pill), fill #ffffff, stroke #2d3142, fontSize=11, fontStyle=1, centered on the far endpoint.
- Sub-cause ticks: short horizontal edges (24-32px, endArrow=none, strokeColor=#5a6580) branching off each bone at fractions m/6 along it (m = 2,4 for two ticks; m = 3 for one); tick positions: tick_x = attach_x - 12 x m, tick_y = 300 -/+ 21 x m. Label sits past the open end (fontSize=9, fontColor=#5a6580). Max 3 sub-causes per bone, 18 total.
- Root-cause bone (exactly one): its bone edge strokeColor=#bf4520, strokeWidth=1.5, and its category tag uses fill #F2E7E4, stroke #bf4520. Accent element two. Every other bone, tag, and tick stays ink/muted/soft.
- Draw order: spine -> bones -> ticks -> tag boxes -> effect box -> legend. Lines before boxes so fills cap line ends.
- Name categories from the actual investigation - never paste an empty 6M template.

## Styles
- Spine: `edgeStyle=none;html=1;strokeColor=#2d3142;strokeWidth=1.5;endArrow=classic;`
- Bone: `edgeStyle=none;html=1;strokeColor=#2d3142;strokeWidth=1;endArrow=none;` (NO edgeStyle=orthogonal - diagonals are the grammar)
- Root-cause bone: `edgeStyle=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=none;`
- Sub-cause tick: `edgeStyle=none;html=1;strokeColor=#5a6580;strokeWidth=1;endArrow=none;`
- Category tag: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontStyle=1;`
- Root-cause tag: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontStyle=1;fontColor=#bf4520;`
- Effect box: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontStyle=1;`
- Sub-cause label: `text;html=1;align=right;verticalAlign=middle;fontSize=9;fontColor=#5a6580;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="spine" value="" style="edgeStyle=none;html=1;strokeColor=#2d3142;strokeWidth=1.5;endArrow=classic;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="32" y="300" as="sourcePoint"/><mxPoint x="616" y="300" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="bone1" value="" style="edgeStyle=none;html=1;strokeColor=#2d3142;strokeWidth=1;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="480" y="300" as="sourcePoint"/><mxPoint x="408" y="174" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="tag1" value="Data" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontStyle=1;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="352" y="146" width="112" height="28" as="geometry"/>
</mxCell>
<mxCell id="tick1" value="" style="edgeStyle=none;html=1;strokeColor=#5a6580;strokeWidth=1;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="456" y="258" as="sourcePoint"/><mxPoint x="428" y="258" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="sc1" value="stale sample" style="text;html=1;align=right;verticalAlign=middle;fontSize=9;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="348" y="250" width="76" height="16" as="geometry"/>
</mxCell>
<mxCell id="effect" value="Checkout p99 4.2s" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="620" y="268" width="160" height="64" as="geometry"/>
</mxCell>
```

## Pitfalls
- Routing bones orthogonally - the 60-degree diagonals are the defining grammar; only bones and ticks may be diagonal.
- More than one accented root cause, or an effect box phrased as a fix - one root-cause bone + the effect box is the whole 2-accent budget; the effect states what was SEEN.
- A bone with zero sub-causes, or sub-causes that restate the category - delete the bone or the redundant tick.
- Empty 6M template categories - name categories from the actual investigation, not the generic checklist.
- Using fishbone for a chronology of failures - a sequence of events is a Timeline/Sequence; fishbone is causes of ONE effect.
