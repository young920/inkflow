# Requirement Traceability

**Best for:** answering which identified requirements come from a source, have a design element that satisfies them, and have a test or inspection that verifies them. The fixed source × requirement × design × verification trace makes an absent link visible. Use only when IDs and relationships come from supplied sources.
**Draw.io approach:** a tabular trace grid — one row per requirement, four fixed columns (Source / Requirement / Satisfied by / Verified by), solid row-separator lines, explicit "No linked element" text where a link is absent. No cross-row arrows.

## Layout rules
- One row per requirement, in stable source order. Four fixed columns:
  - Source: x=24 w=170
  - Requirement: x=210 w=180
  - Satisfied by: x=406 w=180
  - Verified by: x=602 w=170
  All within x 0-800.
- Row height 72-88px (enough for 3 lines of text per cell); first row y=80; rows stack with a solid neutral rule between them (a 1px line cell w=748 h=1, fill none stroke #bfc0c0, or alternating row backgrounds).
- Each source cell prints a source ID + citation; each requirement cell prints a stable ID + short statement; each linked cell prints its element ID + short name. The relationship type is visible in the column heading AND in the cell label ("satisfies REQ-12").
- Keep the three cells of one requirement on the same horizontal row. Never draw links across rows; never rely on color alone to imply coverage.
- If a relationship is absent in real input, show "No linked element" or "No verification" in that cell (fontSize=9, fontColor=#5a6580). Do not invent a link or leave an empty box.
- At most ONE focal row: accent marks a coverage gap or an important requirement, and the text must name the condition (e.g. "REQ-7 · unverified — no test covers the rate limit").
- Budget: max 6 requirement rows, each with one primary design link and one primary verification link. More → overview + detail, or use a table.
- Never present a design-to-test arrow as proof a test verifies the requirement; the direction is stated by the column headings.

## Styles
- Column heading: `rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;fontColor=#ffffff;fontSize=10;fontStyle=1;`
- Cell (source / requirement): `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=6;spacingTop=4;fillColor=#ffffff;strokeColor=#bfc0c0;fontSize=10;fontColor=#2d3142;`
- Cell (linked design/test): `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=6;fillColor=#F4F4F3;strokeColor=#bfc0c0;fontSize=10;fontColor=#2d3142;`
- Cell (missing link): `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=6;fillColor=#ffffff;strokeColor=#bfc0c0;dashed=1;dashPattern=4 3;fontSize=9;fontColor=#5a6580;`
- Focal row cell (≤1 row): `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=6;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#2d3142;`
- Row separator rule: `rounded=0;whiteSpace=wrap;html=1;fillColor=#bfc0c0;strokeColor=none;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="h1" value="Source" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;fontColor=#ffffff;fontSize=10;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="24" y="48" width="170" height="24" as="geometry"/>
</mxCell>
<mxCell id="h2" value="Requirement" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;fontColor=#ffffff;fontSize=10;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="210" y="48" width="180" height="24" as="geometry"/>
</mxCell>
<mxCell id="r1src" value="SRC-A1 · auth spec §3.2" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=6;fillColor=#ffffff;strokeColor=#bfc0c0;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="24" y="80" width="170" height="80" as="geometry"/>
</mxCell>
<mxCell id="r1req" value="REQ-12 · Account lockout after 5 failed attempts" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=6;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="210" y="80" width="180" height="80" as="geometry"/>
</mxCell>
<mxCell id="r1des" value="DES-4 · LoginService&#10;satisfies REQ-12" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=6;fillColor=#F4F4F3;strokeColor=#bfc0c0;fontSize=10;" vertex="1" parent="1">
  <mxGeometry x="406" y="80" width="180" height="80" as="geometry"/>
</mxCell>
<mxCell id="r1ver" value="No verification&#10;— no test covers lockout" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=6;fillColor=#ffffff;strokeColor=#bfc0c0;dashed=1;dashPattern=4 3;fontSize=9;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="602" y="80" width="170" height="80" as="geometry"/>
</mxCell>
```

## Pitfalls
- Anonymous boxes, untyped lines, or a design-to-test arrow presented as proof of verification.
- A green status or accent that hides a missing test ID or source reference — the missing cell text must say so.
- Repeating one test across requirements without checking it actually verifies each.
- Drawing arrows between rows or between cells — the trace is carried by row membership and column headings.
- Inventing links for illustrative content without labeling the example as illustrative.
