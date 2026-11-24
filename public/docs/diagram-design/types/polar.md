# Polar Chart

**Best for:** one quantitative series across 4–8 categories whose clockwise order is meaningful — e.g. demand by UTC window.
**Draw.io approach:** concentric grid rings as true ellipses (fill=none), category spokes as hairline edges, and each value as a radius-proportional edge ("lollipop") from the center with a constant-size endpoint marker ellipse.

## Layout rules
- Canvas 800x600. Center (400, 280), outer radius R=160. First category at twelve o'clock, clockwise: for category i of N, angle = −90° + 360°·i/N degrees; point at radius r = R·v/max: (400 + r·cos, 280 + r·sin).
- 4–8 categories in meaningful clockwise order (never sorted by value). One series only. Scale min is exactly 0 — truncated radial scales are invalid.
- Grid rings: five concentric ellipses at r = 32, 64, 96, 128, 160 (geometry x = 400−r, y = 280−r, w=h=2r), fillColor=none strokeColor=#bfc0c0 strokeWidth=1.
- Category spokes: edges from center to each outer ring vertex, endArrow=none strokeColor=#bfc0c0 strokeWidth=1, no arrowheads.
- Value rays: edge from center (400,280) to the scaled endpoint. Non-focal: strokeColor=#4f5d75 strokeWidth=1. Focal (max one category): strokeColor=#bf4520 strokeWidth=1.5. Endpoint markers: 8x8 ellipses (r=4) matching the ray color (focal 10x10, r=5), strokeColor=#2d3142 optional. No filled wedges or sectors anywhere — only the ray length encodes the value.
- v=0: no ray, no marker; keep the spoke and print "0".
- Ring labels (20/40/60/80/100) on the FIRST (top) axis only, fontSize=10 fontColor=#4f5d75. Category labels horizontal and upright outside the outer ring at R+28 (centered within ±15° of vertical, left-aligned on the right half, right-aligned on the left half), fontSize=11 bold fontColor=#2d3142. Numeric value label per category at R+44, fontSize=10 fontColor=#4f5d75 — include the unit in the subtitle, not per label.
- Legend/source note at the bottom. State the scale; the chart must read in grayscale.

## Styles
- Grid ring: `ellipse;html=1;fillColor=none;strokeColor=#bfc0c0;strokeWidth=1;`
- Spoke: `endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;`
- Value ray: `endArrow=none;html=1;strokeColor=#4f5d75;strokeWidth=1;`
- Focal ray: `endArrow=none;html=1;strokeColor=#bf4520;strokeWidth=1.5;`
- Marker: `ellipse;html=1;fillColor=#4f5d75;strokeColor=none;` (w=8,h=8); focal marker fillColor=#bf4520 (w=10,h=10)
- Category label: `text;html=1;fontSize=11;fontStyle=1;fontColor=#2d3142;align=center;`
- Ring/numeric label: `text;html=1;fontSize=10;fontColor=#4f5d75;align=center;`
- Title: `text;html=1;fontSize=14;fontStyle=1;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- Comments are documentation only: draw.io strips them on import — never rely on them in output. -->
<!-- Center (400,280), R=160, N=8. Spoke endpoints (top, NE, E, SE, S, ...): (400,120) (513,167) (560,280) (513,393) (400,440) -->
<mxCell id="ring160" value="" style="ellipse;html=1;fillColor=none;strokeColor=#bfc0c0;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="240" y="120" width="320" height="320" as="geometry"/>
</mxCell>
<mxCell id="ring96" value="" style="ellipse;html=1;fillColor=none;strokeColor=#bfc0c0;strokeWidth=1;" vertex="1" parent="1">
  <mxGeometry x="304" y="184" width="192" height="192" as="geometry"/>
</mxCell>
<mxCell id="sp0" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="400" y="280" as="sourcePoint"/><mxPoint x="400" y="120" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="sp1" value="" style="endArrow=none;html=1;strokeColor=#bfc0c0;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="400" y="280" as="sourcePoint"/><mxPoint x="513" y="167" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="ray1" value="" style="endArrow=none;html=1;strokeColor=#4f5d75;strokeWidth=1;" edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="400" y="280" as="sourcePoint"/><mxPoint x="436" y="235" as="targetPoint"/>
  </mxGeometry>
</mxCell>
<mxCell id="ray1m" value="" style="ellipse;html=1;fillColor=#4f5d75;strokeColor=none;" vertex="1" parent="1">
  <mxGeometry x="432" y="231" width="8" height="8" as="geometry"/>
</mxCell>
<mxCell id="cat1" value="00-03" style="text;html=1;fontSize=11;fontStyle=1;fontColor=#2d3142;align=center;" vertex="1" parent="1">
  <mxGeometry x="360" y="92" width="80" height="16" as="geometry"/>
</mxCell>
<mxCell id="num1" value="32" style="text;html=1;fontSize=10;fontColor=#4f5d75;align=center;" vertex="1" parent="1">
  <mxGeometry x="368" y="108" width="64" height="14" as="geometry"/>
</mxCell>
```

## Pitfalls
- Filled wedges, sectors, donut hubs, or gradient bands — area must never encode magnitude; only ray length does.
- Truncated scale (min not 0), or a missing value coerced to zero (ask/omit instead).
- Multiple series on one polar chart (use Radar) or more than 8 categories (use Line).
- Tangent/rotated category labels — labels stay horizontal.
- Sorting categories by value — the clockwise order is the meaning.
- More than one accent category; accent only directs attention.
