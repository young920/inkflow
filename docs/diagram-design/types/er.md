# ER / Data Model

**Best for:** conceptual and logical data models, API resource relationships, domain models — anything where the story is *entities and cardinality*.
**Draw.io approach:** two-section entity boxes (header + field list via an HTML label) joined by relationship lines with cardinality labels at each end. Relationship lines join BOXES, not columns — for physical schemas with column-level FKs use db-schema instead.

## Layout rules
- Entity box: 180-220 wide, rounded=0, one mxCell with verticalAlign=top and an HTML label: `&lt;b&gt;ENTITY&lt;/b&gt; Order` header line, then `&lt;br&gt;` per field line. Height follows content — never pad to uniform height.
- Field list: one line per field, fontSize=10, prefix PK with `#` and FK with `→`, e.g. `# order_id`, `→ customer_id`, `placed_at`. Keep ≤8 fields per entity.
- Group related entities close together; lay out so most relationships are straight lines or single-elbow routes, not tangles.
- Cardinality at each end of every relationship: `1`, `N`, `0..1`, `1..*` — as edge labels placed near each end (fontSize=10). Notation must be consistent between the two ends of the same relationship.
- Optional relationship verb ("has", "belongs to") centered on the line as the edge value.
- Use UML-style ends in draw.io where semantics match: crow's-foot alternatives — plain `endArrow=classic` for N-end, `endArrow=none` for the 1-end, `startArrow` variants for zero/optional.
- Accent on the aggregate root or central entity of the model (1-2 accent elements max): accent-tint fill + accent stroke. All other entities white/ink.
- Do NOT draw an arrow for every FK on a model with dozens of relations — lay out by cluster and show the relationships that carry the story.

## Styles
- Entity box: `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=6;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Entity box (focal, aggregate root): `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=6;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontColor=#2d3142;`
- Field text (if using separate child cells instead of one HTML label): `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=left;spacingLeft=8;fontSize=10;fontColor=#4f5d75;`
- Header band variant: `rounded=0;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#2d3142;fontSize=11;fontStyle=1;fontColor=#2d3142;`
- Relationship (one-to-many): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;startArrow=none;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#2d3142;`
- Relationship (plain line, cardinality as labels only): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;startArrow=none;`
- Optional/zero-one relationship: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=none;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="customer" value="&lt;b&gt;ENTITY Customer&lt;/b&gt;&lt;hr&gt;# customer_id&lt;br&gt;name&lt;br&gt;email · UQ" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=6;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="60" y="80" width="200" height="104" as="geometry"/>
</mxCell>
<mxCell id="order" value="&lt;b&gt;ENTITY Order&lt;/b&gt;&lt;hr&gt;# order_id&lt;br&gt;→ customer_id&lt;br&gt;placed_at" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=6;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="440" y="80" width="200" height="104" as="geometry"/>
</mxCell>
<mxCell id="rel1" value="places" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=classic;startArrow=none;exitX=1;exitY=0.5;entryX=0;entryY=0.5;fontSize=10;fontColor=#2d3142;sourceLabel=1;targetLabel=N;" edge="1" parent="1" source="customer" target="order">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Drawing an arrow for every FK on a model with dozens of relations — lay out by cluster instead.
- Inconsistent cardinality notation between the two ends of the same relationship (1/N on one, 0..1 on the other).
- Fields padded to equal-height boxes — natural height by content is fine.
- Column-level detail (SQL types, constraint chips, ON DELETE) — that belongs in db-schema.
- Accent on more than the aggregate root (plus at most one more element).
- Cramped layout with entity boxes closer than 40px — cardinality labels need room at each end of the line.
