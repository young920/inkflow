# UML Class Diagram

**Best for:** the static structure of an object model — classes, what they own, what they inherit, and what they merely depend on. The distinguishing content is the operations compartment and the typed relationship vocabulary (the arrowheads carry meaning). Use only when operations or inheritance/composition semantics are the point; use ER for entities and cardinality.
**Draw.io approach:** class boxes as single mxCells with verticalAlign=top, align=left, overflow=fill and HTML labels dividing name/attributes/operations compartments; relationships use draw.io's UML arrow types (block, open, diamond, dashed).

## Layout rules
- Class box: 180-220 wide, rounded=0, height follows content — never pad to uniform height. Three compartments separated by `&lt;hr&gt;` in the HTML label:
  1. Name — centered, bold (use `&lt;p align=&quot;center&quot;&gt;&lt;b&gt;Name&lt;/b&gt;&lt;/p&gt;`), 12px.
  2. Attributes — one line each, left-aligned, 10px: `+ name: Type` (+ public, - private, # protected).
  3. Operations — one line each, 10px: `+ method(arg): Return`.
- Omit an empty compartment entirely (interface with no attributes skips it).
- Interface: stereotype line `«interface»` above the name. Abstract class: italic name (`&lt;i&gt;Name&lt;/i&gt;`).
- Attribute/operation lines are single combined strings — not the two-column field/type layout ER uses.
- Max 7 classes, max 8 relationships, max 5 members per compartment (overflow becomes a `…` line). Treat 4-5 classes as the normal size.
- Lay out so relationships resolve to straight lines or single-elbow routes; a diagram where every edge bridges is over budget — split by package.
- Fanned attach points ≥12px apart when several relationships share an edge; route around non-endpoint boxes with waypoints.
- Accent: the class being implemented/extended gets accent-tint fill + accent stroke; its inbound inheritance/realization edges count as ONE additional accent element (2 total).

## Styles
- Class box: `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;overflow=fill;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontColor=#2d3142;`
- Focal class (implemented/extended): `rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;overflow=fill;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;`
- Inheritance (solid + hollow triangle): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#2d3142;strokeWidth=1;endArrow=block;endFill=0;exitX=0.5;exitY=1;entryX=0.5;entryY=0;`
- Realization (dashed + hollow triangle): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#2d3142;strokeWidth=1;dashed=1;dashPattern=5 4;endArrow=block;endFill=0;`
- Composition (filled diamond at OWNER end): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#2d3142;strokeWidth=1;endArrow=diamondThin;endFill=1;endSize=10;`
- Aggregation (hollow diamond at OWNER end): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#2d3142;strokeWidth=1;endArrow=diamondThin;endFill=0;endSize=10;`
- Association (open arrow, multiplicity at BOTH ends): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=open;endFill=0;fontSize=9;fontColor=#2d3142;`
- Dependency (dashed + open arrow): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=open;endFill=0;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="base" value="&lt;p align=&quot;center&quot;&gt;&lt;b&gt;Repository&lt;/b&gt;&lt;/p&gt;&lt;hr&gt;+ findById(id): Entity&lt;br&gt;+ save(e: Entity): void&lt;hr&gt;+ flush(): void" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;overflow=fill;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="300" y="60" width="200" height="120" as="geometry"/>
</mxCell>
<mxCell id="impl" value="&lt;p align=&quot;center&quot;&gt;&lt;b&gt;SqlOrderRepo&lt;/b&gt;&lt;/p&gt;&lt;hr&gt;- db: Connection&lt;hr&gt;+ findById(id): Order&lt;br&gt;+ save(o: Order): void" style="rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;overflow=fill;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="300" y="260" width="200" height="120" as="geometry"/>
</mxCell>
<mxCell id="inh" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#2d3142;strokeWidth=1;endArrow=block;endFill=0;exitX=0.5;exitY=0;entryX=0.5;entryY=1;" edge="1" parent="1" source="impl" target="base">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
<mxCell id="dep" value="uses" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=open;endFill=0;exitX=0;exitY=0.5;entryX=1;entryY=0.5;fontSize=9;" edge="1" parent="1" source="impl" target="dbconn">
  <mxGeometry relative="1" as="geometry"/>
</mxCell>
```

## Pitfalls
- Getters and setters listed as operations — noise; show behavior that matters.
- Every attribute and method dumped in — a class diagram is an argument, not a header file.
- Composition and aggregation used interchangeably — the filled diamond means the part dies with the whole.
- Association arrows with no multiplicity at either end.
- Drawing a class diagram when there is no inheritance and no operations — that is ER.
- Boxes padded to equal height or stereotype guillemets on everything.
