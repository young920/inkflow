# Venn / Set Overlap

**Best for:** intersection of concepts/domains, shared attributes between categories, "where A meets B", ikigai-style frames (desirable × feasible × viable).
**Draw.io approach:** large translucent ellipses overlapping each other; set labels outside, intersection labels inside the overlaps; one focal intersection accented.

## Layout rules
- Canvas 800x600. Prefer 2 or 3 circles; avoid 4+ (use a matrix instead).
- Two sets: centers (320, 300) and (480, 300), radius 120 → ellipses w=h=240 at (200,180) and (360,180). Three sets: centers (400, 220), (320, 360), (480, 360), radius 130, so all three pairwise overlaps exist. Keep circle centers and radii on the 4px grid.
- Circle stroke: 1px hairline per set — ink #2d3142, muted #4f5d75, or soft #5a6580. Fill: very low-opacity flat tint per set via fillOpacity: ink set `fillColor=#2d3142;fillOpacity=4`, muted set `fillColor=#4f5d75;fillOpacity=5`, soft set `fillColor=#5a6580;fillOpacity=4`. Tints visually compound in overlap regions (draw.io composites translucent fills).
- Radii equal when sets are comparable; proportional when sets are genuinely different in size — never fake equal sizes.
- Set labels OUTSIDE the circles, never crossing a stroke: fontSize=12–14 bold fontColor=#2d3142, optional sublabel fontSize=10 fontColor=#4f5d75 beneath.
- Intersection labels INSIDE each overlap region, centered: fontSize=12 bold fontColor=#2d3142. For small overlaps, add a short leader edge (endArrow=none strokeColor=#bfc0c0 strokeWidth=1) to a label in clear space.
- Coral accent on exactly ONE focal intersection ("the sweet spot"): place a small accent-tint ellipse (fillColor=#F2E7E4 strokeColor=#bf4520 strokeWidth=1, ~64–80px wide) behind the focal intersection label, or render the label text in fontColor=#bf4520. Never accent more than one overlap.
- Title fontSize=14 fontStyle=1 fontColor=#2d3142 top-left.

## Styles
- Set circle (ink): `ellipse;html=1;fillColor=#2d3142;fillOpacity=4;strokeColor=#2d3142;strokeWidth=1;`
- Set circle (muted): `ellipse;html=1;fillColor=#4f5d75;fillOpacity=5;strokeColor=#4f5d75;strokeWidth=1;`
- Set circle (soft): `ellipse;html=1;fillColor=#5a6580;fillOpacity=4;strokeColor=#5a6580;strokeWidth=1;`
- Set label: `text;html=1;fontSize=13;fontStyle=1;fontColor=#2d3142;align=center;`
- Intersection label: `text;html=1;fontSize=12;fontStyle=1;fontColor=#2d3142;align=center;verticalAlign=middle;`
- Focal intersection halo: `ellipse;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;`
- Leader: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="setA" value="" style="ellipse;html=1;fillColor=#2d3142;fillOpacity=4;strokeColor=#2d3142;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="200" y="180" width="240" height="240" as="geometry"/>
</mxCell>
<mxCell id="setB" value="" style="ellipse;html=1;fillColor=#4f5d75;fillOpacity=5;strokeColor=#4f5d75;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="360" y="180" width="240" height="240" as="geometry"/>
</mxCell>
<mxCell id="labA" value="Desirable" style="text;html=1;fontSize=13;fontStyle=1;fontColor=#2d3142;align=center;" vertex="1" parent="1">
  <mxGeometry x="240" y="140" width="120" height="18" as="geometry"/>
</mxCell>
<mxCell id="labB" value="Feasible" style="text;html=1;fontSize=13;fontStyle=1;fontColor=#2d3142;align=center;" vertex="1" parent="1">
  <mxGeometry x="460" y="140" width="120" height="18" as="geometry"/>
</mxCell>
<mxCell id="onlyA" value="Wants it, cannot build" style="text;html=1;fontSize=11;fontColor=#2d3142;align=center;" vertex="1" parent="1">
  <mxGeometry x="236" y="280" width="120" height="32" as="geometry"/>
</mxCell>
<mxCell id="focalHalo" value="" style="ellipse;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="344" y="256" width="112" height="88" as="geometry"/>
</mxCell>
<mxCell id="focalLab" value="The sweet spot" style="text;html=1;fontSize=12;fontStyle=1;fontColor=#bf4520;align=center;verticalAlign=middle;" vertex="1" parent="1">
  <mxGeometry x="344" y="288" width="112" height="24" as="geometry"/>
</mxCell>
```

## Pitfalls
- Unlabeled regions — the reader cannot tell which set is which.
- Circles that don't actually overlap when overlap is the point.
- Equal-sized circles for obviously different sets — dishonest.
- Accent on multiple overlap regions — the focal signal dies.
- Labels sitting on top of circle strokes, or set labels placed inside their circles.
- 4+ circles where 2–3 would do — use a matrix instead.
