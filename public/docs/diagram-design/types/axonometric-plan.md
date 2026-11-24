# Axonometric Plan

**Best for:** one floor or one site seen from above at an angle, with what stands on it — office floor with rooms and furniture, campus with buildings and roads, warehouse zones, store layout.
**Draw.io approach:** one large `shape=isoRectangle` plate at the bottom; walls, furniture, and buildings are `shape=isoCube` boxes standing on it; flat floor tints/roads are thin isoRectangles on the plate; rooms named by horizontal tag rectangles placed on open floor or on roofs.

## Layout rules
- Canvas 800x600. Plate: one `shape=isoRectangle` centered, e.g. 480x280 at (160, 200) — everything stands on it, nothing extends past its edge. Plate fill #E3E8EE strokeColor=#2d3142 strokeWidth=1.
- Walls: low, thin isoCube boxes (thick footprint, short height) so no wall hides a room behind it; doors are gaps in a wall. Walls meet without overlapping — one runs through the junction, the other stops at its face.
- Furniture and buildings: isoCube boxes of mutually consistent (to-scale) heights; two footprints never overlap. Buildings taller, furniture short.
- Flat marks: roads, paths, and room floor tints are very thin isoRectangle shapes lying on the plate (or a 4px-high isoCube), fill `#2d3142 fillOpacity=7` (or a palette tint like #E7E5EA for a room floor), strokeColor=none. A road may carry a dashed centre edge (endArrow=none strokeColor=#bfc0c0 dashed=1 dashPattern=6 5).
- Paint order: plate first, then flat marks, then every box back-to-front (a box paints before another when it lies entirely behind it and their outlines overlap). Never sort by position alone — long walls would cover furniture in front of them.
- Tags: one per room/building — a small backing rect (fillColor=none strokeColor=#bfc0c0 strokeWidth=1, height 32, width rounded to 4px) holding the name fontSize=12 bold fontColor=#2d3142 over an optional sublabel fontSize=10 fontColor=#4f5d75. A room's tag sits on open floor inside the room; a building's tag sits on its roof. Tags paint AFTER every box (add them last so walls never cut them), never overlap each other, one or two words per name — no leader lines, no numbered key.
- Focal element: ONE room or building gets accent — focal room: floor tint `fillColor=#F2E7E4` and accent tag (strokeColor=#bf4520); focal building: `fillColor=#F2E7E4 strokeColor=#bf4520`. Furniture inside a focal room stays neutral.
- No shadows, gradients, or glow; flat fills only.

## Styles
- Plate: `shape=isoRectangle;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E3E8EE;strokeColor=#2d3142;strokeWidth=1;`
- Wall / furniture / building box: `shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E7E5EA;strokeColor=#2d3142;strokeWidth=1;`
- Focal box: `shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;`
- Floor tint / road: `shape=isoRectangle;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#2d3142;fillOpacity=7;strokeColor=none;`
- Room floor (focal): `shape=isoRectangle;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=none;`
- Road centre line: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;dashed=1;dashPattern=6 5;`
- Tag backing: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#bfc0c0;strokeWidth=1;`
- Tag name: `text;html=1;fontSize=12;fontStyle=1;fontColor=#2d3142;align=center;verticalAlign=middle;`
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<mxCell id="title" value="Office floor" style="text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="160" y="32" width="300" height="20" as="geometry"/>
</mxCell>
<mxCell id="plate" value="" style="shape=isoRectangle;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E3E8EE;strokeColor=#2d3142;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="160" y="200" width="480" height="280" as="geometry"/>
</mxCell>
<mxCell id="roomA" value="" style="shape=isoRectangle;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="260" y="180" width="160" height="110" as="geometry"/>
</mxCell>
<mxCell id="wall1" value="" style="shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E7E5EA;strokeColor=#2d3142;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="260" y="172" width="160" height="28" as="geometry"/>
</mxCell>
<mxCell id="desk1" value="" style="shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E7E5EA;strokeColor=#2d3142;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="290" y="220" width="56" height="32" as="geometry"/>
</mxCell>
<mxCell id="tagA" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#bf4520;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="320" y="230" width="120" height="32" as="geometry"/>
</mxCell>
<mxCell id="tagAn" value="Workspace" style="text;html=1;fontSize=12;fontStyle=1;fontColor=#2d3142;align=center;verticalAlign=middle;" vertex="1" parent="1">
  <mxGeometry x="320" y="230" width="120" height="32" as="geometry"/>
</mxCell>
<mxCell id="bldg1" value="" style="shape=isoCube;isoAngle=26.57;whiteSpace=wrap;html=1;fillColor=#E7E5EA;strokeColor=#2d3142;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="480" y="240" width="120" height="72" as="geometry"/>
</mxCell>
```

## Pitfalls
- Full-height walls hiding rooms behind them — walls stay cut at desk height.
- Boxes overlapping on the plate, or any box hanging past the plate edge.
- Painting order wrong: long walls drawn over furniture in front of them (sort back-to-front, not by position alone).
- Tags tilted onto the floor plane, overlapping tags, or a numbered key under the figure — tags stay horizontal, painted last.
- Accent on a focal room AND its furniture — accent marks exactly one thing.
- Gradients, shadows, or glow on the plate or boxes — flat fills only.
