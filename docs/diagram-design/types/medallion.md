# Medallion

**Best for:** a multi-tier data-storage layout where each tier is a distinct quality/access level of the same dataset — raw landing zone, anonymised, staging/cleaned, aggregated, cold archive — showing what each tier holds, who writes it, with what tool, and how data is promoted between tiers.
**Draw.io approach:** 3-6 tall tier cards in a left-to-right row, promotion arrows arcing over the top from each tier's top-center to the next tier's top-center with the transform label inside the arc, plus optional write-method cards below.

## Layout rules
- Tier cards: 172 wide x 320 tall (scaled to fit y 0-600), rx=6, in a row: tier x = 24 + i*188 (16px gap), y = 120. 3-6 tiers.
- Card structure (as one container cell with verticalAlign=top, or a rect + child text cells): title line (fontSize=12, bold), bucket name (fontSize=10, fontColor=#5a6580), then four labeled field rows — tool, format, writer, and a bottom "example" section with 1-2 concrete payload lines.
- Field rows: label fontSize=10 bold ink, value fontSize=10 fontColor=#5a6580, left-aligned, 16px inset; ~28px per label+value pair.
- Promotion arcs: curved edges between adjacent tiers, exit top-center of tier i (exitX=0.5,exitY=0) and enter top-center of tier i+1 (entryX=0.5,entryY=0), routed up over the cards via two waypoints at y = tier_y - 56 above each anchor. Labels (≤14 chars, uppercase) as edge values.
- Arc styles: normal promotion = solid muted; into the focal tier = accent; lifecycle/archive move = dashed muted.
- Promotion flows strictly left to right — never bidirectional, never backflow.
- Exactly ONE focal tier (the analytical pivot consumers query): accent styling; its bucket text and example lines render accent.
- Cold/archive tier: fill #F4F4F3 stroke #9BA0AC dashed=1;dashPattern=4 3 — reserved for retention tiers only.
- Write-method path cards (0-2): below the tier row, y = tier_y + tier_h + 24, each 340x56, white fill, containing a tag chip (SQL PATH / NOTEBOOK PATH), title and sub. Paths describe HOW data moves between tiers, never what a tier holds.
- Canvas: 5 tiers → width ≈ 24 + 5*188 = 964; keep all coordinates within x 0-800 by shrinking tier_w to 140 and gap to 12 for 5 tiers.

## Styles
- Tier card (default): `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=12;fontColor=#2d3142;spacingTop=8;spacingLeft=8;`
- Tier card (focal, exactly one): `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=12;fontColor=#2d3142;spacingTop=8;`
- Tier card (cold/archive): `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#F4F4F3;strokeColor=#9BA0AC;dashed=1;dashPattern=4 3;fontSize=12;fontColor=#5a6580;`
- Field value text: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=left;fontSize=10;fontColor=#5a6580;`
- Promotion arc (normal): `edgeStyle=none;html=1;curved=1;strokeColor=#4f5d75;strokeWidth=1.5;endArrow=classic;exitX=0.5;exitY=0;entryX=0.5;entryY=0;fontSize=10;fontColor=#4f5d75;`
- Promotion arc (into focal): `edgeStyle=none;html=1;curved=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;exitX=0.5;exitY=0;entryX=0.5;entryY=0;fontSize=10;fontColor=#bf4520;`
- Promotion arc (lifecycle): `edgeStyle=none;html=1;curved=1;strokeColor=#4f5d75;strokeWidth=1.5;dashed=1;dashPattern=4 3;endArrow=classic;exitX=0.5;exitY=0;entryX=0.5;entryY=0;`
- Path card: `rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="raw" value="Raw&#10;raw-bucket&#10;tool: NiFi&#10;format: CSV · Parquet&#10;writer: Data Engineer&#10;e.g. Q1 dump w/ PII" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontColor=#2d3142;spacingTop=6;spacingLeft=6;" vertex="1" parent="1">
  <mxGeometry x="24" y="120" width="140" height="280" as="geometry"/>
</mxCell>
<mxCell id="agg" value="Aggregated · focal&#10;aggregated-bucket&#10;tool: Trino INSERT&#10;format: Iceberg&#10;writer: Data Scientist&#10;e.g. unemployment rate" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#2d3142;spacingTop=6;spacingLeft=6;" vertex="1" parent="1">
  <mxGeometry x="384" y="120" width="140" height="280" as="geometry"/>
</mxCell>
<mxCell id="arc1" value="AGGREGATE" style="edgeStyle=none;html=1;curved=1;strokeColor=#bf4520;strokeWidth=1.5;endArrow=classic;exitX=0.5;exitY=0;entryX=0.5;entryY=0;fontSize=10;fontColor=#bf4520;" edge="1" parent="1" source="staging" target="agg">
  <mxGeometry relative="1" as="geometry">
    <Array as="points">
      <mxPoint x="304" y="48"/>
      <mxPoint x="454" y="48"/>
    </Array>
  </mxGeometry>
</mxCell>
```

## Pitfalls
- More than one focal tier — focal marks the single analytical surface.
- Cold/dashed styling on a non-archive tier.
- Bidirectional promotion arrows — promotions always flow left to right.
- Missing example payloads — every tier shows a concrete example; without it the diagram goes abstract.
- Promotion labels longer than ~14 uppercase chars ("CALCULATE & SUMMARIZE") — shorten to "AGGREGATE".
- Path cards describing tier semantics — they describe write methods only.
