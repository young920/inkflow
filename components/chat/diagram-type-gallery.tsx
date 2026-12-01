"use client"

import { ChevronDown, ChevronUp } from "lucide-react"
import { useState } from "react"
import { createPortal } from "react-dom"
import { getAssetUrl } from "@/lib/base-path"

interface DiagramTypeGroup {
    category: string
    types: { id: string; label: string; prompt: string }[]
}

// 52 supported types from the Diagram Design System.
// Labels are bilingual (zh/en) so the gallery works without touching i18n dicts.
// Prompts stay English — the AI always replies in the user's language.
const TYPE_GROUPS: DiagramTypeGroup[] = [
    {
        category: "系统与数据 Systems & Data",
        types: [
            {
                id: "architecture",
                label: "架构图 Architecture",
                prompt: "Create an architecture diagram for a system with nested scopes (e.g. a web app with CDN, API gateway, services, and database). Use the Diagram Design System style.",
            },
            {
                id: "architecture-delta",
                label: "架构变更 Delta",
                prompt: "Create an architecture delta diagram showing Before and After topologies side by side, with a Changes ledger (added/removed/moved).",
            },
            {
                id: "deployment",
                label: "部署图 Deployment",
                prompt: "Create a deployment diagram showing where a service runs: zones, hosts, containers, replicas and ports.",
            },
            {
                id: "er",
                label: "ER 图 ER Model",
                prompt: "Create an ER diagram for an e-commerce domain: users, orders, products, payments — with fields and relationships.",
            },
            {
                id: "db-schema",
                label: "数据库 Schema",
                prompt: "Create a database schema diagram with physical tables, column types, primary/foreign keys and indexes.",
            },
            {
                id: "uml-class",
                label: "UML 类图",
                prompt: "Create a UML class diagram for a plugin system: abstract base class, concrete implementations, and composition relationships.",
            },
            {
                id: "dependency",
                label: "依赖图 Dependency",
                prompt: "Create a dependency graph of microservices showing fan-in/fan-out and one cycle.",
            },
            {
                id: "layers",
                label: "分层图 Layers",
                prompt: "Create a layer stack diagram for an application: UI, API, business logic, data access, storage.",
            },
            {
                id: "data-flow",
                label: "数据流 Data Flow",
                prompt: "Create a data flow diagram showing how an order moves through ingestion, validation, processing, and storage, with the roles responsible at each step.",
            },
            {
                id: "dp-security-matrix",
                label: "权限矩阵 Security Matrix",
                prompt: "Create a security matrix diagram: rows = roles, columns = resources, cells show access levels.",
            },
        ],
    },
    {
        category: "流程与流转 Processes & Flows",
        types: [
            {
                id: "flowchart",
                label: "流程图 Flowchart",
                prompt: "Create a flowchart for a user login process with decision branches (valid/invalid credentials, account lockout).",
            },
            {
                id: "sequence",
                label: "时序图 Sequence",
                prompt: "Create a sequence diagram of an OAuth token refresh flow between user, client, auth server and API, including an invalid-token branch.",
            },
            {
                id: "state",
                label: "状态机 State",
                prompt: "Create a state machine diagram for an order: created, paid, shipped, delivered, cancelled, refunded — with guards.",
            },
            {
                id: "swimlane",
                label: "泳道图 Swimlane",
                prompt: "Create a swimlane diagram for a refund process across Customer, Support, Finance and Warehouse lanes with handoffs.",
            },
            {
                id: "timeline",
                label: "时间线 Timeline",
                prompt: "Create a timeline diagram of a product launch: 6 milestones from planning to post-launch review.",
            },
            {
                id: "gantt",
                label: "甘特图 Gantt",
                prompt: "Create a Gantt chart for a website rebuild project: design, frontend, backend, testing, launch — with dependencies.",
            },
            {
                id: "kanban",
                label: "看板 Kanban",
                prompt: "Create a kanban board with Backlog / In Progress / Review / Done columns, WIP limits, and one blocked item.",
            },
            {
                id: "journey",
                label: "用户旅程 Journey",
                prompt: "Create a user journey map for online grocery shopping across 5 stages, with actions, touchpoints and an emotion curve.",
            },
            {
                id: "fishbone",
                label: "鱼骨图 Fishbone",
                prompt: "Create a fishbone diagram analyzing why deployments are slow, grouped by People / Process / Tools / Environment.",
            },
            {
                id: "sankey",
                label: "桑基图 Sankey",
                prompt: "Create a Sankey diagram showing marketing budget splitting into channels and merging into conversions.",
            },
            {
                id: "git-graph",
                label: "Git 分支图",
                prompt: "Create a git graph showing a release flow: main, develop, feature branches, a hotfix, and a release merge.",
            },
            {
                id: "loop",
                label: "增长飞轮 Loop",
                prompt: "Create a loop (flywheel) diagram for a content platform: creators → content → viewers → engagement → creators, with a hub accumulating state.",
            },
        ],
    },
    {
        category: "层级与关系 Hierarchy & Relationships",
        types: [
            {
                id: "tree",
                label: "树图 Tree",
                prompt: "Create a tree diagram of a decision tree for loan approval.",
            },
            {
                id: "org-chart",
                label: "组织架构 Org Chart",
                prompt: "Create an org chart for a 20-person startup: CEO, 4 leads, and their teams with escalation paths.",
            },
            {
                id: "nested",
                label: "嵌套包含 Nested",
                prompt: "Create a nested containment diagram of an organization: company → departments → teams.",
            },
            {
                id: "pyramid",
                label: "金字塔/漏斗 Funnel",
                prompt: "Create a funnel diagram of a sales pipeline: visits → signups → trials → paid → retained.",
            },
            {
                id: "venn",
                label: "维恩图 Venn",
                prompt: "Create a Venn diagram comparing Frontend, Backend and DevOps skill sets.",
            },
        ],
    },
    {
        category: "分析与对比 Analysis & Comparison",
        types: [
            {
                id: "quadrant",
                label: "四象限 Quadrant",
                prompt: "Create a quadrant diagram positioning 6 competing products by market fit (x) vs technical depth (y), with a focal product.",
            },
            {
                id: "wardley",
                label: "沃德利地图 Wardley",
                prompt: "Create a Wardley map for an e-commerce platform: value chain vs evolution (genesis → commodity), marking what to build vs buy.",
            },
            {
                id: "radar",
                label: "雷达图 Radar",
                prompt: "Create a radar chart comparing 3 programming languages across 5 criteria: performance, ecosystem, learning curve, safety, tooling.",
            },
            {
                id: "bar",
                label: "柱状图 Bar",
                prompt: "Create a bar chart comparing monthly revenue across 6 product lines, highlighting the top one.",
            },
            {
                id: "line",
                label: "折线图 Line",
                prompt: "Create a line chart showing DAU trends for 3 products over 12 months.",
            },
            {
                id: "heatmap",
                label: "热力图 Heatmap",
                prompt: "Create a heatmap of commit activity: rows = days of week, columns = hours of day, fill encodes intensity.",
            },
            {
                id: "treemap",
                label: "矩形树图 Treemap",
                prompt: "Create a treemap of a marketing budget split across channels where relative size tells the story.",
            },
            {
                id: "waterfall",
                label: "瀑布图 Waterfall",
                prompt: "Create a waterfall chart bridging Q1 revenue to Q2 revenue by signed contributions (new, expansion, churn).",
            },
        ],
    },
    {
        category: "空间 Spatial",
        types: [
            {
                id: "exploded",
                label: "拆解图 Exploded",
                prompt: "Create an exploded axonometric diagram of a coffee machine teardown: parts pulled apart along one axis with assembly order labels.",
            },
            {
                id: "axonometric-plan",
                label: "平面布局 Plan",
                prompt: "Create an axonometric plan of an office floor: rooms, desks, meeting areas seen from above at an angle.",
            },
        ],
    },
]

const PREVIEW_WIDTH = 360
const PREVIEW_EST_HEIGHT = 300
const PREVIEW_GAP = 8
const VIEWPORT_MARGIN = 8

interface PreviewState {
    id: string
    label: string
    top: number
    left: number
}

function TypeChip({
    id,
    label,
    prompt,
    onPick,
    onHoverStart,
    onHoverEnd,
}: {
    id: string
    label: string
    prompt: string
    onPick: (prompt: string) => void
    onHoverStart: (id: string, label: string, el: HTMLElement) => void
    onHoverEnd: () => void
}) {
    return (
        <button
            onClick={() => onPick(prompt)}
            onMouseEnter={(e) => onHoverStart(id, label, e.currentTarget)}
            onMouseLeave={onHoverEnd}
            className="px-2.5 py-1.5 text-xs rounded-full border border-border/60 bg-card hover:bg-accent/50 hover:border-primary/30 hover:text-primary transition-all duration-150 text-muted-foreground whitespace-nowrap"
        >
            {label}
        </button>
    )
}

export default function DiagramTypeGallery({
    setInput,
    onPick,
    minimal = false,
}: {
    setInput: (input: string) => void
    /** Optional override: called with the picked prompt instead of setInput */
    onPick?: (prompt: string) => void
    minimal?: boolean
}) {
    const [expanded, setExpanded] = useState(!minimal)
    const [preview, setPreview] = useState<PreviewState | null>(null)
    const groups = expanded ? TYPE_GROUPS : TYPE_GROUPS.slice(0, 2)

    const handleHoverStart = (id: string, label: string, el: HTMLElement) => {
        const rect = el.getBoundingClientRect()
        // Prefer placing the preview to the right of the chip; fall back to
        // the left when there isn't enough room.
        let left = rect.right + PREVIEW_GAP
        if (left + PREVIEW_WIDTH > window.innerWidth - VIEWPORT_MARGIN) {
            left = Math.max(
                VIEWPORT_MARGIN,
                rect.left - PREVIEW_WIDTH - PREVIEW_GAP,
            )
        }
        let top = rect.top
        if (top + PREVIEW_EST_HEIGHT > window.innerHeight - VIEWPORT_MARGIN) {
            top = Math.max(
                VIEWPORT_MARGIN,
                window.innerHeight - PREVIEW_EST_HEIGHT - VIEWPORT_MARGIN,
            )
        }
        setPreview({ id, label, top, left })
    }

    const handleHoverEnd = () => setPreview(null)

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    52 图表类型 · Diagram Types
                </p>
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary transition-colors"
                >
                    {expanded ? (
                        <>
                            收起 <ChevronUp className="w-3 h-3" />
                        </>
                    ) : (
                        <>
                            更多类型 <ChevronDown className="w-3 h-3" />
                        </>
                    )}
                </button>
            </div>
            <div className="space-y-2">
                {groups.map((group) => (
                    <div key={group.category} className="space-y-1.5">
                        <p className="text-[11px] text-muted-foreground/70 px-1">
                            {group.category}
                        </p>
                        <div className="flex flex-wrap gap-1.5 px-1">
                            {group.types.map((t) => (
                                <TypeChip
                                    key={t.id}
                                    id={t.id}
                                    label={t.label}
                                    prompt={t.prompt}
                                    onPick={(p) => {
                                        if (onPick) {
                                            onPick(p)
                                        } else {
                                            setInput(p)
                                        }
                                        setExpanded(false)
                                        setPreview(null)
                                    }}
                                    onHoverStart={handleHoverStart}
                                    onHoverEnd={handleHoverEnd}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            {preview &&
                typeof document !== "undefined" &&
                createPortal(
                    <div
                        className="fixed z-[100] pointer-events-none rounded-xl border border-border bg-card shadow-xl overflow-hidden"
                        style={{
                            top: preview.top,
                            left: preview.left,
                            width: PREVIEW_WIDTH,
                        }}
                    >
                        <img
                            src={getAssetUrl(
                                `/examples/types/${preview.id}.png`,
                            )}
                            alt={preview.label}
                            className="w-full h-auto block bg-white"
                        />
                        <div className="px-3 py-1.5 text-[11px] text-muted-foreground border-t border-border/60 bg-card">
                            {preview.label}
                        </div>
                    </div>,
                    document.body,
                )}
        </div>
    )
}
