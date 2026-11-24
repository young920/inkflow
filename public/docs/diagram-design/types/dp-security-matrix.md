# DP Security Matrix

**Best for:** documenting per-role/per-component access permissions for a data platform — a grid where each row is a platform component and each column is a role/AD group; each cell holds a permission value (Admin / Full / R/W / Read / SELECT / No access) with a visual category matching the permission level. One focal cell flags the critical access rule.
**Draw.io approach:** pure cell grid — a component-label column on the left, dark role banners across the top, permission cells at every intersection. NO connectors or arrows anywhere.

## Layout rules
- Grid geometry (4 roles x 8 components fits the 800x600 canvas): component label column x=12 w=180; role columns x=220 + j*140 (w=124, 12px gap).
- Header row: y=48 h=44. Component header cell: white fill, two-line label ("Component" bold / "vs. AD group" sublabel). Role banners: ink fill (#2d3142), role name in white fontSize=10 bold + group code in white fontSize=8 (use HTML `&lt;br&gt;` in the label).
- Data rows: start y=100, h=32, stride 36 (4px gap). Component label cell: white fill, strokeColor=#bfc0c0, name left-aligned (spacingLeft=8, fontSize=10), optional right-aligned hint in the same label ("Keycloak · SSO").
- Value cells: one per role x component, 124x32, rx=4, strokeColor=#bfc0c0, centered value text fontSize=10.
- Cell levels (closed vocabulary, drives fill/text):
  - `full` (Admin/Full): fill #2d3142 at low prominence → use fillColor=#E4E6E8, fontColor=#2d3142, bold.
  - `rw` (R/W): white fill, fontColor=#2d3142.
  - `read` (Read/SELECT/Login): fill #EBEBEA, fontColor=#4f5d75.
  - `none` (No access): fill none/#ffffff, fontColor=#5a6580.
  - Omitted cells render as `none` with the default label "No access".
- Focal cell: EXACTLY one (or zero) — accent stroke 1.5, accent-tint fill #F2E7E4, accent bold text, optional second line sub ("sole consumer access"). It calls out the diagram's central security claim.
- Custom color overrides: per-cell only (≤2 beyond focal); never whole-row or whole-column tints.
- Legend strip below the grid: hairline divider + one swatch (14x12) per level actually used, with labels, fontSize=9, ~120px stride.
- Budget: max 6 roles, max 14 components. Above that split into two matrices. viewBox stays within 800x600 — 8 components x 4 roles fits; 14 components needs h≈ 100 + 14*36 + legend ≈ 640 → reduce stride to 32.

## Styles
- Role banner: `rounded=1;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;fontColor=#ffffff;fontSize=10;fontStyle=1;`
- Component label cell: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;align=left;spacingLeft=8;fontSize=10;fontColor=#2d3142;`
- Cell full: `rounded=1;whiteSpace=wrap;html=1;fillColor=#E4E6E8;strokeColor=#bfc0c0;fontSize=10;fontColor=#2d3142;fontStyle=1;`
- Cell rw: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;fontSize=10;fontColor=#2d3142;`
- Cell read: `rounded=1;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#bfc0c0;fontSize=10;fontColor=#4f5d75;`
- Cell none: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;fontSize=10;fontColor=#5a6580;`
- Focal cell (exactly one): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#bf4520;fontStyle=1;`
- Legend swatch: `rounded=1;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#bfc0c0;` (match the level it represents)

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="hdrC" value="Component&lt;br&gt;&lt;font style=&quot;font-size:8px&quot; color=&quot;#5a6580&quot;&gt;vs. AD group&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="12" y="48" width="180" height="44" as="geometry"/>
</mxCell>
<mxCell id="hdrR0" value="Data Consumers&lt;br&gt;&lt;font style=&quot;font-size:8px&quot;&gt;DL-DataConsumers&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#2d3142;strokeColor=none;fontColor=#ffffff;fontSize=10;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="596" y="48" width="124" height="44" as="geometry"/>
</mxCell>
<mxCell id="lblAgg" value="Trino · aggregated" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#bfc0c0;align=left;spacingLeft=8;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="12" y="280" width="180" height="32" as="geometry"/>
</mxCell>
<mxCell id="cellFocal" value="SELECT only&lt;br&gt;&lt;font style=&quot;font-size:8px&quot;&gt;sole consumer access&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#bf4520;fontStyle=1;" vertex="1" parent="1">
  <mxGeometry x="596" y="280" width="124" height="32" as="geometry"/>
</mxCell>
```

## Pitfalls
- More than one focal cell — focal marks THE critical access rule.
- Connectors anywhere — the matrix is value-driven; arrows belong in DP integration or process diagrams.
- Freeform level values — the vocabulary is full/rw/read/none; put free-form text in the cell value.
- Whole-row or whole-column color tints — they collapse the matrix into a list; tint per cell only.
- Using "No access" as a placeholder for unknown permission — none means no access.
