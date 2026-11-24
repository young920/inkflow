# Database Schema

**Best for:** the *physical* schema — real tables, real SQL types, real constraints, real indexes, and foreign keys that connect one column to another column. The DDL made legible: migrations, database reviews, anything where the column type or ON DELETE behavior is the point.
**Draw.io approach:** table boxes with a header band plus fixed-height column rows (one combined HTML label per row), FK edges anchored to specific row positions, ON DELETE labels on each FK edge. For conceptual entity models use ER instead.

## Layout rules
- Table box: container rect 220-240 wide, verticalAlign=top, rounded=0. Structure as a header band cell + one child cell per column row.
- Header band: h=28, darker fill (#E4E6E8, stroke #2d3142), label `public.orders` (fontSize=11, bold) with a `TABLE` tag. A hairline (strokeColor=#bfc0c0) separates header from body.
- Column rows: FIXED 24px height (this is what makes connectors anchor predictably). Each row cell: column name left-aligned (fontSize=11, bold for names) + SQL type right-aligned (fontSize=9, fontColor=#5a6580) via HTML label: `&lt;b&gt;customer_id&lt;/b&gt;&amp;nbsp;&amp;nbsp;&lt;font color=&quot;#5a6580&quot;&gt;uuid · PK FK&lt;/font&gt;`.
- Constraint chips as text tags in the row: `PK`, `FK`, `UQ`, `NN` — 8px, sparingly; not on every row.
- Alternate row background: even rows fill #F4F4F3 for scannability.
- Overflow row: if more columns than budget, last row reads `+ N more columns` (fontSize=9, fontColor=#5a6580). Never truncate silently.
- Index compartment: optional final cell, hairline-topped, `INDEXES` tag + index names (fontSize=9). Only indexes that matter to the story.
- FK connectors: start at the vertical center of the source column row and end at the vertical center of the referenced column row. Compute exact y positions (e.g. row k at y = table_y + 28 + 8 + k*24 + 12). Use exitX=1,exitY=(row-relative fraction) and entryX=0 on the target row — set exit/entry as numeric fractions computed from the row position, or connect via invisible anchor points with waypoints.
- FK edge labels: `ON DELETE CASCADE` / `RESTRICT` / `SET NULL`, fontSize=9, near the edge.
- When 2+ FKs attach to the SAME row of one table edge, offset them ±8px around the row center.
- Tables in a non-default schema sit in a dashed container (fill #ececec stroke #bfc0c0 dashed 4 4) with an uppercase schema label.
- Focal (≤2 accent elements): the one destructive FK (ON DELETE CASCADE, accent edge) and the table it cascades into (accent header band only). No destructive FK → no focal element.
- Budget: max 5 tables, 8 column rows shown per table, 6 FK edges.

## Styles
- Table container: `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Header band: `rounded=0;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#2d3142;fontSize=11;fontColor=#2d3142;fontStyle=1;`
- Focal header band: `rounded=0;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontColor=#2d3142;fontStyle=1;`
- Column row (odd): `rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;align=left;spacingLeft=6;spacingRight=6;fontSize=10;fontColor=#2d3142;`
- Column row (even, shaded): `rounded=0;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#bfc0c0;align=left;spacingLeft=6;fontSize=10;fontColor=#2d3142;`
- FK edge (default): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;endFill=1;fontSize=9;fontColor=#2d3142;`
- FK edge (destructive, focal): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;fontSize=9;fontColor=#bf4520;`
- Schema group container: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ececec;strokeColor=#bfc0c0;dashed=1;dashPattern=4 4;fontSize=10;fontColor=#5a6580;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="orders" value="" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="40" y="60" width="240" height="172" as="geometry"/>
</mxCell>
<mxCell id="ordersH" value="public.orders · TABLE" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#2d3142;fontSize=11;fontColor=#2d3142;fontStyle=1;" vertex="1" parent="orders">
  <mxGeometry x="0" y="0" width="240" height="28" as="geometry"/>
</mxCell>
<mxCell id="oC1" value="&lt;b&gt;customer_id&lt;/b&gt;  &lt;font style=&quot;font-size:9px&quot; color=&quot;#5a6580&quot;&gt;uuid · PK FK&lt;/font&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;align=left;spacingLeft=6;fontSize=10;fontColor=#2d3142;" vertex="1" parent="orders">
  <mxGeometry x="0" y="28" width="240" height="24" as="geometry"/>
</mxCell>
<mxCell id="oC2" value="&lt;b&gt;total&lt;/b&gt;  &lt;font style=&quot;font-size:9px&quot; color=&quot;#5a6580&quot;&gt;numeric(12,2)&lt;/font&gt;" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#bfc0c0;align=left;spacingLeft=6;fontSize=10;fontColor=#2d3142;" vertex="1" parent="orders">
  <mxGeometry x="0" y="52" width="240" height="24" as="geometry"/>
</mxCell>
```

## Pitfalls
- Drawing every column of every table — a schema diagram is an argument about a subsystem, not a `\d+` dump.
- FK lines connecting box to box instead of column row to column row — that is ER.
- Missing SQL types — the type is half the content.
- Unlabelled FK edges — the ON DELETE behavior is what a reviewer is looking for.
- Constraint chips on every row until the chips are the noise.
