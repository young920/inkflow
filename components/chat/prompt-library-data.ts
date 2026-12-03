/**
 * Prompt library content for the chat-input prompt-library dialog.
 *
 * Each entry is a ready-to-fill prompt template for the most common
 * "requirement doc → diagrams" workflows. Labels/descriptions are bilingual
 * literals (same convention as diagram-type-gallery's TYPE_GROUPS) so no
 * i18n dictionary changes are needed.
 *
 * Prompt-writing rules baked into every entry (they materially affect the
 * output quality):
 * - name the diagram type explicitly, with the English type id from the
 *   system-prompt catalog (e.g. "泳道图 swimlane") — the id makes the model
 *   deterministically load that type's get_diagram_type_guide layout recipe
 * - cap the node count (large tool-call JSON gets truncated mid-stream)
 * - ask for one diagram at a time ("逐张画") so the VLM validation loop
 *   runs per diagram
 * - "先分析再画" gets a short extraction before any canvas output
 */

export interface PromptLibraryEntry {
    /** Unique slug, stable across releases. */
    id: string
    /** Bilingual display name, e.g. "需求文档全套分析 Full Requirement Analysis". */
    name: string
    /** Bilingual 1-2 sentence description: when to use it, what it produces. */
    description: string
    /** The full prompt text filled into the chat input on pick. */
    prompt: string
}

export const PROMPT_LIBRARY: PromptLibraryEntry[] = [
    {
        id: "req-full-analysis",
        name: "需求文档全套分析 Full Requirement Analysis",
        description:
            "投喂需求文档后使用。一次产出 4 张核心图：业务流程图、时序图、系统架构图、数据流图，逐张画并自动验图。",
        prompt: `你是一名资深系统分析师。请分析我上传的需求文档，为我产出以下图表：

【图表清单】（逐张画，每画完一张确认验证通过后再画下一张）
1. 业务流程图（flowchart）—— 覆盖核心业务主流程，含判断分支
2. 核心用例时序图（sequence）—— 主要参与方之间的交互顺序
3. 系统分层架构图（layers）—— 按接入层/服务层/数据层分层，标出中间件
4. 数据流图（data-flow）—— 标出外部实体、处理过程、数据存储

【每张图的要求】
- 节点数控制在 15 个以内；超过就拆成两张
- 关键路径用强调色，其余节点中性色
- 连线不交叉、不重叠，箭头方向明确
- 中文标注，术语与文档保持一致

【先分析再画】
动手前先用 3-5 句话说明：你从文档中提取了哪些核心实体和流程、
每张图各自回答什么问题。然后开始画第 1 张。`,
    },
    {
        id: "ai-pick-types",
        name: "AI 自选 3 种图表 AI Picks 3 Diagrams",
        description:
            "不确定该画什么图时使用。AI 先推荐 3 种最适合文档的图表类型并说明理由，然后逐张画出来。",
        prompt: `请分析这份文档，从内置专业图表类型中推荐 3 种最适合呈现其内容的：
1. 先列出每种类型 + 一句话理由（它回答文档中的哪个问题），可参考类型如
   flowchart / sequence / journey / quadrant / er / service-blueprint / wardley
2. 然后逐张画出来，每画完一张等验证通过再画下一张

【约束】
- 每张图节点数 ≤ 15，超过就拆分
- 关键内容用强调色突出
- 中文标注，术语与文档一致`,
    },
    {
        id: "quick-flowchart",
        name: "极简流程图速出 Quick Flowchart",
        description:
            "单张流程图快速出图。节点少、生成快，最适合先跑通一遍「出图 → 自动验证」工作流。",
        prompt: `根据我描述的内容画一张流程图（flowchart）：
- 只保留主干步骤，节点数 ≤ 8
- 判断分支用菱形，流程用圆角矩形
- 自上而下布局，连线只带一个方向箭头
- 中文标注

我的内容是：【在此描述你的流程】`,
    },
    {
        id: "swimlane-approval",
        name: "泳道图·审批流 Swimlane Approval Flow",
        description:
            "跨角色职责流转场景（如请假/报销/工单审批）。泳道默认为申请人/直属主管/HR，可替换成你的角色。",
        prompt: `画一张审批流程泳道图（swimlane）：
- 泳道 = 申请人 / 直属主管 / HR（如需其他角色请替换）
- 流程含「驳回回路」：驳回时回到申请人修改后重新提交
- 节点数 ≤ 12，关键节点（批准/归档）用强调色
- 每个动作节点用动词开头（提交申请、审批、归档）
- 中文标注

我的审批场景是：【在此描述你的审批流程】`,
    },
    {
        id: "sequence-interaction",
        name: "时序图·系统交互 Sequence Diagram",
        description:
            "系统间调用顺序场景。默认四方参与者（用户/前端/服务/网关），含同步返回与异步回调两种消息。",
        prompt: `画一张时序图（sequence），呈现以下系统的交互过程：
- 参与者：用户 / 前端界面 / 后端服务 / 第三方网关（按需替换）
- 明确消息顺序：请求 → 处理 → 返回，异步回调用虚线
- 包含 1 条异常路径（超时或失败时的回滚/重试）
- 每条消息标注关键数据（如订单号、状态码）
- 参与者总数 ≤ 6，消息总数 ≤ 20
- 中文标注

我的交互场景是：【在此描述你的系统交互】`,
    },
    {
        id: "state-machine",
        name: "状态机图·单据生命周期 State Machine",
        description:
            "订单/工单/审批单等状态流转场景。含正常流转与异常分支（取消、超时、驳回）。",
        prompt: `画一张状态机图（state），描述以下单据的完整生命周期：
- 正常流转：创建 → 进行中 → 完成（按实际场景调整）
- 异常分支：取消 / 超时 / 驳回各自指向的目标状态
- 终态用双圈或强调色标记
- 状态数 ≤ 10，每条转换标注触发事件
- 中文标注

我的单据类型和规则是：【在此描述你的单据状态规则】`,
    },
    {
        id: "org-structure",
        name: "组织架构图 Org Chart",
        description:
            "从文档或口头描述中提取团队/部门/汇报关系，生成层级清晰的架构图。",
        prompt: `根据文档中的团队信息画一张组织架构图（org-chart）：
- 自上而下：最高负责人 → 部门 → 小组
- 同层节点按职责分组排列，节点数 ≤ 20
- 每个节点标注「角色名称」，关键岗位用强调色
- 层级间连线不交叉
- 中文标注

我的团队信息是：【在此描述或上传含团队结构的文档】`,
    },
    {
        id: "gantt-plan",
        name: "甘特图·项目排期 Gantt Schedule",
        description:
            "从需求文档的任务清单/里程碑生成时间计划。AI 会按依赖关系排布任务条。",
        prompt: `根据文档中的任务清单画一张甘特图（gantt）：
- 每个任务一行，标注任务名 + 起止时间
- 有依赖关系的任务首尾相接（前置任务完成才开始）
- 里程碑用菱形标记
- 任务总数 ≤ 15，关键里程碑用强调色
- 时间轴粒度按项目长度选择（天/周/月）
- 中文标注

我的任务清单是：【在此描述任务、工期和依赖关系】`,
    },
    {
        id: "fishbone-analysis",
        name: "鱼骨图·问题归因 Fishbone Analysis",
        description:
            "问题分析场景。按「人机料法环」五类原因展开，AI 会从文档中提取可能的归因。",
        prompt: `针对以下问题画一张鱼骨图（fishbone，因果分析图）：
- 鱼头 = 核心问题（一句话概括）
- 主刺按 5 类展开：人员 / 流程 / 技术 / 数据 / 环境
- 每根主刺下挂 2-4 条具体原因，按文档内容提取
- 原因总数 ≤ 15，可能性最高的原因用强调色标记
- 中文标注

我的问题是：【在此描述问题现象，或上传相关文档】`,
    },
    {
        id: "mindmap-doc",
        name: "思维导图·文档梳理 Mindmap Overview",
        description:
            "长文档先梳理再深化的入口：先出一张文档结构思维导图，看清全貌后再挑部分画专业图表。",
        prompt: `先把这份文档梳理成一张思维导图（自由层级布局，可参考 tree 的父子结构规则）：
- 中心节点 = 文档主题
- 一级分支 = 文档的主要章节/主题块（≤ 8 个）
- 二级分支 = 每个主题下的关键要点（每支 ≤ 5 个）
- 只提炼关键词，不搬运原文整句
- 核心主题分支用强调色
- 中文标注

梳理完成后，停下等我选择下一步：
基于哪个分支画哪种专业图表。`,
    },
]
