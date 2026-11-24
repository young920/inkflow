# Wardley Map

**Best for:** positioning the components of a value chain against how evolved (commoditised) each one is — what to build, what to buy, what is about to move. A strategy artefact, not an architecture diagram.
**Draw.io approach:** a Y axis (visibility) and X axis (evolution in four bands) of hairline edges; components are small circle ellipses placed by position; dependency links are straight no-arrow edges; evolution arrows are short dashed accent edges pointing right.

## Layout rules
- Canvas 800x600. Plot area: x 96–720, y 72–440; legend strip at y≈500 after a hairline rule.
- Y axis — value chain: vertical edge x=96 from y=72 to y=440, endArrow=none strokeColor=#bfc0c0. Axis labels stacked as separate horizontal text lines flanking the endpoints: "Visible to the user" near the top, "Invisible" near the bottom (fontSize=10 fontColor=#5a6580). NEVER rotated/vertical text; never numeric ticks on this axis (visibility is ordinal).
- X axis — evolution: horizontal edge y=440 from x=96 to x=720, same style. Four bands separated by THREE dashed vertical hairlines (edges endArrow=none strokeColor=#bfc0c0 dashed=1 dashPattern=4 4, from y=72 to y=440) at x≈252, 408, 564. Band labels along the bottom, uppercase fontSize=10 fontColor=#4f5d75: Genesis | Custom-built | Product | Commodity.
- Components: 12x12 ellipses (r=6), fillColor=none strokeColor=#2d3142 strokeWidth=1, placed in a band and at a visibility height. Label centered 12px above the dot, fontSize=12 bold fontColor=#2d3142; optional sublabel 8px below, fontSize=10 fontColor=#4f5d75, used sparingly.
- Dependency links: straight edges (edgeStyle=none) from a component to the component it depends on, endArrow=none strokeColor=#4f5d75 strokeWidth=1 — NO arrowheads. These links may run diagonally (the one exception to orthogonal routing); position IS the data. Max 12 links. Every component must have at least one link.
- Movement arrow (max 2): short dashed edge from the dot's right edge toward the next band, endArrow=block endFill=1 strokeColor=#bf4520 dashed=1 dashPattern=5 4. Arrows ONLY point right (evolution moves toward commodity). No on-arrow label needed — the legend's "Evolving" key names it; an on-arrow label is allowed only for a timeframe/driver the arrow cannot express.
- Focal rule: accent appears on at most 2 elements — the moving component's dot (fillColor=#F2E7E4 strokeColor=#bf4520) and its arrow, or two moving components sharing those 2 slots.
- Legend: hairline rule edge, then keys: component dot, dependency link, "Evolving" (accent dot + dashed accent arrow). Max 9 components.

## Styles
- Component dot: `ellipse;html=1;fillColor=none;strokeColor=#2d3142;strokeWidth=1;` (w=12,h=12)
- Focal/moving dot: `ellipse;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;` (w=12,h=12)
- Dependency link: `edgeStyle=none;endArrow=none;html=1;strokeColor=#4f5d75;strokeWidth=1;`
- Movement arrow: `edgeStyle=none;endArrow=block;endFill=1;html=1;strokeColor=#bf4520;strokeWidth=1;dashed=1;dashPattern=5 4;`
- Axis: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Band separator: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;dashed=1;dashPattern=4 4;`
- Band label: `text;html=1;fontSize=10;fontColor=#4f5d75;align=center;`
- Component name: `text;html=1;fontSize=12;fontStyle=1;fontColor=#2d3142;align=center;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="xax" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="96" y="440" as="sourcePoint"/><mxPoint x="720" y="440" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="sep1" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;dashed=1;dashPattern=4 4;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="252" y="72" as="sourcePoint"/><mxPoint x="252" y="440" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="band1" value="GENESIS" style="text;html=1;fontSize=10;fontColor=#4f5d75;align=center;" vertex="1" parent="1">
  <mxGeometry x="136" y="452" width="120" height="16" as="geometry"/>
</mxCell>
<mxCell id="vis1" value="Visible to the user" style="text;html=1;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="104" y="56" width="160" height="16" as="geometry"/>
</mxCell>
<mxCell id="c1" value="" style="ellipse;html=1;fillColor=none;strokeColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="300" y="160" width="12" height="12" as="geometry"/>
</mxCell>
<mxCell id="c1n" value="Agent harness" style="text;html=1;fontSize=12;fontStyle=1;fontColor=#2d3142;align=center;" vertex="1" parent="1">
  <mxGeometry x="244" y="140" width="124" height="16" as="geometry"/>
</mxCell>
<mxCell id="c2" value="" style="ellipse;html=1;fillColor=none;strokeColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="430" y="300" width="12" height="12" as="geometry"/>
</mxCell>
<mxCell id="dep1" value="" style="edgeStyle=none;endArrow=none;html=1;strokeColor=#4f5d75;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="306" y="172" as="sourcePoint"/><mxPoint x="436" y="300" as="targetPoint"/>
  </mxGeometry>
</mxCell>
```

## Pitfalls
- Treating the x axis as a numeric maturity score — evolution is four qualitative bands; place components in a band, not at "6.5".
- A component with no dependency link — wire it in or delete it.
- Left-pointing movement arrows — evolution only moves toward commodity.
- Using the map as an architecture diagram — no request/response direction, no protocols, no runtime topology.
- Rotated (writing-mode) axis text, numeric y-axis ticks, or more than 2 movement arrows.
