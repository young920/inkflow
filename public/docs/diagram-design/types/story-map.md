# User Story Map

**Best for:** the Jeff Patton user story map - "what is the whole story, and where do we cut the first release?" Narrative order runs left to right (backbone activities), priority runs top to bottom (release slices). The release cut line is the editorial point.
**Draw.io approach:** wide activity header cards in a top backbone row, smaller step cards beneath them, then horizontal release-slice bands containing story cards; a full-width accent release-cut line under the MVP band.

## Layout rules
- Max 5 backbone activities: wide header cards 140x48, rx=8, fill #ECECEC, stroke #4f5d75, at y=48; card i at x = 108 + i x 148 (12px gutters; 100px left margin reserved for slice labels). Narrative order left to right - NOT priority order.
- Each activity card: eyebrow "ACTIVITY n" (fontSize=9, fontColor=#4f5d75) above the activity name (fontSize=11, fontStyle=1, fontColor=#2d3142) via &#10;.
- Walking skeleton row: directly under each activity at y=112, its user steps as smaller cards (140x32, rx=4, fill #ffffff, stroke #2d3142, fontSize=10). One or two per activity; reserve vertical room for two (row height 76) so bottoms align.
- Release slices: horizontal bands below the skeleton, each a full-width lane with an uppercase label in the 100px left margin ("MVP", "RELEASE 2", "LATER" - outcome names, never dates like "Q3"). Max 3 slices. Band background alternates #F4F4F3 / none; band height 64.
- Story cards inside slices: sit in their activity's column, 140x40, rx=4, fill #ffffff, stroke #2d3142; title (fontSize=10, fontStyle=1) + sublabel "RPT-114 · 3pt" (fontSize=9, fontColor=#5a6580). Max 4 cards per slice, 12 total. Whenever any slice has a gap, add dashed column-separator edges (strokeColor=#bfc0c0, dashed=1, dashPattern=4 4, endArrow=none) from under the backbone to the bottom of the last slice, drawn before the cards.
- Release cut line: a full-width horizontal edge (endArrow=none, strokeColor=#bf4520, strokeWidth=1.5) immediately under the MVP band, with a "RELEASE CUT" label (fontSize=9, fontColor=#bf4520) near its right end. Accent element one.
- Riskiest story card (accent element two): fill #F2E7E4, stroke #bf4520 dashed (dashPattern=4 4), plus a small "RISK" tag rect (36x16, rx=4, fillColor=#F2E7E4, strokeColor=#bf4520, fontSize=8). Nothing else on the map is accent.
- Legend strip at the bottom: default story card, risky card treatment, release-cut line.

## Styles
- Backbone activity card: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;fontColor=#2d3142;`
- Skeleton step card: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;`
- Story card: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontStyle=1;align=left;spacingLeft=8;`
- Risky story card: `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1;dashed=1;dashPattern=4 4;fontSize=10;fontStyle=1;align=left;spacingLeft=8;`
- Story sublabel: `text;html=1;align=left;verticalAlign=top;fontSize=9;fontColor=#5a6580;`
- Slice band (alternate fill): `rounded=0;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=none;`
- Slice label: `text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;`
- Column separator: `edgeStyle=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;endArrow=none;dashed=1;dashPattern=4 4;`
- Release cut line: `edgeStyle=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=none;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="act1" value="ACTIVITY 1&#10;Find the data" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ececec;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="108" y="48" width="140" height="48" as="geometry"/>
</mxCell>
<mxCell id="slice1" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="100" y="188" width="660" height="64" as="geometry"/>
</mxCell>
<mxCell id="lab1" value="MVP" style="text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=#4f5d75;" vertex="1" parent="1">
  <mxGeometry x="8" y="208" width="84" height="20" as="geometry"/>
</mxCell>
<mxCell id="story1" value="Saved views" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontStyle=1;align=left;spacingLeft=8;" vertex="1" parent="1">
  <mxGeometry x="116" y="200" width="124" height="40" as="geometry"/>
</mxCell>
<mxCell id="cut" value="" style="edgeStyle=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=none;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry"><mxPoint x="100" y="260" as="sourcePoint"/><mxPoint x="760" y="260" as="targetPoint"/></mxGeometry>
</mxCell>
<mxCell id="cutlab" value="RELEASE CUT" style="text;html=1;align=right;verticalAlign=middle;fontSize=9;fontColor=#bf4520;" vertex="1" parent="1">
  <mxGeometry x="620" y="264" width="140" height="16" as="geometry"/>
</mxCell>
```

## Pitfalls
- No release cut line - a map without the cut is a backlog in a grid; the cut is the whole point.
- Backbone ordered by priority instead of narrative sequence - columns are the story in the order the user experiences it.
- Story cards that are internal features ("Refactor the charting service") - cards must be user-visible outcomes.
- Slices named by date ("Q3", "Q4") - name slices by outcome (MVP / RELEASE 2 / LATER).
- State columns or a sentiment curve added - that turns it into Kanban or Journey; a story map has neither.

## Variants
- **Count card:** when one activity's slice overflows, aggregate into a single "n more" card instead of listing every item.
