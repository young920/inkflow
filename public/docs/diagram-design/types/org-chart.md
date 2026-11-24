# Org Chart / Responsibility Map

**Best for:** human teams, agent teams, support escalation maps, role ownership, routing maps — any hierarchy where the reader must know *who owns what*, not just parent → child structure. Swimlanes explain process; org charts explain ownership.
**Draw.io approach:** root/front-door node at top center, department tier aligned below it, specialist tier under that, orthogonal bus connectors, and node treatments that distinguish the front door, active owners, gaps, and approval gates.

## Layout rules
- Root owner or front door at top center: x=320 y=40 w=160 h=52. Exactly one accent node — the person/team/agent that receives ambiguous work.
- Tier 1 (departments/pods/queues): horizontally aligned at y=160, w=160 h=52, evenly spaced (e.g. cx at 160/400/640 → x = cx-80). Max 5 direct reports under one parent; more → group under pod nodes.
- Tier 2 (responsible owners/specialists): y=280, 140x48 each, 16-24px gaps. More than 8 specialists → introduce pod grouping nodes.
- Node content answers three things (HTML label): 1) Name (fontSize=11, bold), 2) How to invoke — Slack handle/queue/prefix (fontSize=9, fontColor=#5a6580), 3) Scope — 2-4 terse ownership words (fontSize=9, fontColor=#5a6580). Format: `&lt;b&gt;Data On-call&lt;/b&gt;&lt;br&gt;#data-oncall&lt;br&gt;pipelines · alerts`.
- Connectors: orthogonal — parent exits bottom-center (exitX=0.5,exitY=1) → bus at mid-y (waypoint) → child enters top-center (entryX=0.5,entryY=0). No diagonals.
- Node treatments by role:
  - Front door/command center: focal (accent-tint + accent stroke), exactly 1.
  - Team/pod/department: white fill + ink stroke.
  - Individual active owner: store treatment (fill #EBEBEA stroke #4f5d75).
  - Gap / not-yet-live owner: dashed optional treatment — show them, never hide them; missing routes are operationally important.
  - Approval gate: security treatment (fill #F3ECE9 stroke #D98A6E dashed), visually separate from the reporting hierarchy.
- Escalation/approval rules go in a small side callout (2 max) or a footer strip — not as extra org nodes.
- Budget: max 12 visible org nodes, max depth 4 tiers, max 5 direct reports per parent, max 1 accent node, max 2 callouts. More → overview org chart + per-pod detail charts.

## Styles
- Front door (focal, exactly one): `rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=11;fontColor=#2d3142;`
- Team / pod / department: `rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=11;fontColor=#2d3142;`
- Active owner: `rounded=1;whiteSpace=wrap;html=1;fillColor=#EBEBEA;strokeColor=#4f5d75;strokeWidth=1;fontSize=10;fontColor=#2d3142;`
- Gap / needs setup: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#9BA0AC;dashed=1;dashPattern=4 3;fontSize=10;fontColor=#5a6580;`
- Approval gate: `rounded=1;whiteSpace=wrap;html=1;fillColor=#F3ECE9;strokeColor=#D98A6E;dashed=1;dashPattern=4 4;fontSize=10;fontColor=#2d3142;`
- Callout aside: `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=none;align=left;fontSize=9;fontColor=#5a6580;fontStyle=2;`
- Reporting connector: `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;exitX=0.5;exitY=1;entryX=0.5;entryY=0;`
- Escalation connector (dashed, to an approval gate): `edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#D98A6E;strokeWidth=1;dashed=1;dashPattern=4 3;endArrow=classic;exitX=1;exitY=0.5;entryX=0;entryY=0.5;`

## Minimal skeleton
```xml
<!-- draw.io strips comments; never rely on them in generated output -->
<mxCell id="front" value="&lt;b&gt;Front Desk&lt;/b&gt;&lt;br&gt;#help&lt;br&gt;triage all tickets" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F2E7E4;strokeColor=#bf4520;strokeWidth=1.5;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="320" y="40" width="160" height="52" as="geometry"/>
</mxCell>
<mxCell id="infra" value="&lt;b&gt;Infra Pod&lt;/b&gt;&lt;br&gt;#infra-support&lt;br&gt;uptime · deploys" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2d3142;strokeWidth=1;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="120" y="160" width="160" height="52" as="geometry"/>
</mxCell>
<mxCell id="sec" value="&lt;b&gt;Security Gate&lt;/b&gt;&lt;br&gt;approval &gt; prod writes" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F3ECE9;strokeColor=#D98A6E;dashed=1;dashPattern=4 4;fontSize=10;fontColor=#2d3142;" vertex="1" parent="1">
  <mxGeometry x="600" y="280" width="160" height="48" as="geometry"/>
</mxCell>
<mxCell id="gap" value="&lt;b&gt;SRE On-call&lt;/b&gt;&lt;br&gt;not yet wired" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F4F4F3;strokeColor=#9BA0AC;dashed=1;dashPattern=4 3;fontSize=10;fontColor=#5a6580;" vertex="1" parent="1">
  <mxGeometry x="140" y="280" width="140" height="48" as="geometry"/>
</mxCell>
<mxCell id="e1" value="" style="edgeStyle=orthogonalEdgeStyle;html=1;rounded=1;strokeColor=#4f5d75;strokeWidth=1;endArrow=none;exitX=0.5;exitY=1;entryX=0.5;entryY=0;" edge="1" parent="1" source="front" target="infra">
  <mxGeometry relative="1" as="geometry">
    <Array as="points">
      <mxPoint x="400" y="120"/>
    </Array>
  </mxGeometry>
</mxCell>
```

## Pitfalls
- Drawing every person/agent as an identical box — it hides the front door, specialists, gaps, and escalation paths.
- Cramming full job descriptions into nodes — keep scope to 2-4 terse words; detail goes to summary cards below.
- Showing unavailable/not-yet-wired agents as normal active owners — use the dashed gap treatment.
- Repeating Slack handles in body paragraphs when a node sublabel can carry the invocation path.
- Floating legends inside the org area — use a bottom legend strip.
- Using a swimlane when the real question is "who does what?" — swimlanes are process, org charts are ownership.
