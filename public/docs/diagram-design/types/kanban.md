# Kanban Board

**Best for:** a snapshot of work-in-progress by state - what is queued, what is moving, what is stuck, and where the WIP limit is being breached. A state census, NOT a flow: no connectors at all.
**Draw.io approach:** up to 5 vertical column containers of equal width; cards are child rectangles inside each column with state-specific fill/stroke treatments. Zero edges anywhere - if the diagram needs an arrow, use Swimlane or Process instead.

## Layout rules
- Max 5 columns of equal width (148-156px each), 16px gutters: column k at x = 24 + k x (col_w + 16). Total width must stay within 800; 5 columns x 152 + gutters = 808 - use 148px columns (24 + 5x148 + 4x16 = 808; use x start 12).
- Column containers: `swimlane;horizontal=1;startSize=28;` with fillColor=#F4F4F3 and NO strong border (strokeColor=#bfc0c0). Header: column name in the title (fontSize=12, fontStyle=1, fontColor=#2d3142) plus a right-anchored WIP chip.
- WIP chip: a small rectangular tag (32x16, rounded arcSize=4 - NEVER a pill) holding "n/limit" (fontSize=10). Queue/terminal columns show a bare count. Every in-process column states a limit.
- Cards: child rects parented to the column, width = col_w - 16, height 56, 12px vertical gap, first card at relative y=32 (below the 28px header). Content: title (fontSize=11, fontStyle=1) + sublabel "TICKET-ID · owner" (fontSize=9, fontColor=#5a6580) via &#10; line break.
- Card states (fill / stroke): default = #ffffff / #2d3142 solid; blocked = #F3ECE9 / #D98A6E dashed (dashPattern=4 4) with a 4px accent bar on the left edge; waiting/external = #F4F4F3 / #9BA0AC dashed (dashPattern=4 3); done = #EBEBEA / #4f5d75 solid.
- Blocked card's accent bar: a 4x56 rect at the card's left edge, fillColor=#bf4520, strokeColor=none.
- Accent budget (max 2): the over-limit WIP chip (strokeColor=#bf4520, fontColor=#bf4520) counts as one; one or two blocked cards count as the other. Do not spend accent anywhere else.
- Max 4 cards per column, max 12 cards total. Over budget: aggregate into one count card ("+14 more").
- Cap the Done column; note the archive point in a sublabel or footnote.

## Styles
- Column container: `swimlane;html=1;startSize=28;fillColor=#F4F4F3;strokeColor=#bfc0c0;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#2d3142;`
- WIP chip: `rounded=1;arcSize=25;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#9BA0AC;strokeWidth=1;fontSize=10;fontColor=#4f5d75;`
- WIP chip (over limit): `rounded=1;arcSize=25;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bf4520;strokeWidth=1;fontSize=10;fontColor=#bf4520;`
- Card (default): `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontStyle=1;align=left;spacingLeft=8;`
- Card (blocked): `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F3ECE9;strokeColor=#D98A6E;strokeWidth=1;dashed=1;dashPattern=4 4;fontSize=11;fontStyle=1;align=left;spacingLeft=8;`
- Card (waiting/external): `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#9BA0AC;strokeWidth=1;dashed=1;dashPattern=4 3;fontSize=11;fontStyle=1;align=left;spacingLeft=8;`
- Card (done): `rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=11;fontStyle=1;align=left;spacingLeft=8;`
- Card sublabel: `text;html=1;align=left;verticalAlign=top;fontSize=9;fontColor=#5a6580;`

## Minimal skeleton
```xml
<!-- draw.io strips XML comments - never rely on them in generated output. -->
<mxCell id="col2" value="In progress" style="swimlane;html=1;startSize=28;fillColor=#F4F4F3;strokeColor=#bfc0c0;strokeWidth=1;fontSize=12;fontStyle=1;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="200" y="40" width="148" height="480" as="geometry"/>
</mxCell>
<mxCell id="wip2" value="4/3" style="rounded=1;arcSize=25;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bf4520;strokeWidth=1;fontSize=10;fontColor=#bf4520;" vertex="1" parent="col2">
  <mxGeometry x="104" y="6" width="36" height="16" as="geometry"/>
</mxCell>
<mxCell id="card2" value="AVA-214&#10;billing retry" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#F3ECE9;strokeColor=#D98A6E;strokeWidth=1;dashed=1;dashPattern=4 4;fontSize=10;fontStyle=1;align=left;spacingLeft=8;" vertex="1" parent="col2">
  <mxGeometry x="8" y="36" width="132" height="56" as="geometry"/>
</mxCell>
<mxCell id="bar2" value="" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#bf4520;strokeColor=none;" vertex="1" parent="col2">
  <mxGeometry x="8" y="36" width="4" height="56" as="geometry"/>
</mxCell>
<mxCell id="sub2" value="AVA-214 · nadia" style="text;html=1;align=left;verticalAlign=top;fontSize=9;fontColor=#5a6580;" vertex="1" parent="col2">
  <mxGeometry x="20" y="64" width="110" height="16" as="geometry"/>
</mxCell>
```

## Pitfalls
- Drawing arrows between cards - a board shows state, not flow; if flow must be visible, use Swimlane or Process.
- In-process columns without WIP limits - the limit is half the point; only entry queue and terminal columns show a bare count.
- More than 4 cards per column - aggregate into one count card ("+14 more") instead of scrolling off canvas.
- Pill-shaped WIP tags - the chip is a rectangle at arcSize matching rx=2...4, not a rounded pill badge.
- Accenting every blocked card - one or two blocked cards plus the over-limit chip is the entire 2-accent budget.

## Variants
- **Full board framing:** wrap the whole board in one outer container rect (fillColor=#F4F4F3) with a title and a footer strip of summary text cells; keep the 5-column grid inside unchanged.
