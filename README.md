# Inkflow · 墨流

<div align="center">

**AI 图表工作台 —— 需求文档投进去，专业图表画出来**

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Next.js](https://img.shields.io/badge/Next.js-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.x-61dafb)](https://react.dev/)
[![Electron](https://img.shields.io/badge/Electron-Desktop-47848f)](https://www.electronjs.org/)

</div>

Inkflow（墨流）是一个 AI 驱动的图表生成工具：用自然语言描述或直接投喂需求文档，AI 分析内容后自动在画布上绘制专业图表，边画边验证。支持 **draw.io** 与 **Excalidraw** 双画布、**52 种**内置图表类型设计系统，提供 **Windows 桌面应用**与 **Web 版**两种形态。

> 本项目 fork 自 [DayuanJiang/next-ai-draw-io](https://github.com/DayuanJiang/next-ai-draw-io)（Apache-2.0），在其基础上进行了大规模产品化改造。上游的英文/[中文](./docs/cn/README_CN.md)/[日文](./docs/ja/README_JA.md)文档仍然可用。

---

## 核心特性

### 🖥️ 两种形态

| 形态 | 说明 |
|---|---|
| **桌面 App（推荐）** | Electron 打包，Windows 一键安装。画布、52 篇图表知识指南、UI 全部本地化，离线可用；AI 走自配网关 |
| **Web 版** | Next.js 应用，可部署到 Cloudflare Workers / Vercel，支持按天限流配额 |

### 🎨 双画布引擎

- **draw.io 模式** — 生成标准 mxGraph XML，可编辑、可导出 .drawio / PNG / SVG，支持多页图表
- **Excalidraw 模式** — 手绘风格画布，适合草图与头脑风暴
- 两种模式随时切换，图表内容不丢失

### 📐 52 种图表类型设计系统

内置图表知识库（蒸馏自 [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) 的 52 篇类型指南）：流程图、时序图、泳道图、ER 图、状态机、甘特图、鱼骨图、组织架构图、沃德利地图、服务蓝图……

在提示词里写英文类型 id（如 `swimlane`、`service-blueprint`、`wardley`），AI 会自动加载该类型的专业布局指南（配色 token、节点排布、连线规则），输出远比泛泛而谈的"画个图"规范。

### 📚 提示词库

输入框内置 10 套面向「需求文档 → 图表」场景的提示词模板：全套需求分析、AI 自选图表、泳道审批流、系统交互时序、单据状态机、组织架构、项目甘特、鱼骨归因、思维导图梳理等。每条都内化了质量规则：明确类型 id、节点数上限（防截断）、逐张绘制（配合验图）、中文标注。

### ✅ 画完自动验图

每张图画完都会自动截图送视觉模型审查（布局重叠、配色对比度、标注完整性），不合格自动重画——**逐张验证后才进入下一张**，多图任务不会带着坏图往下走。

### 🔄 其他工程能力

- **多图会话** — 一次对话中途可发起新图；draw.io 真分页 / Excalidraw 横向追加
- **模型 fallback 链** — 主模型失败自动切换备用模型（首块前无感重试，≤3 级）
- **流式过程透明化** — 阶段感知的进度提示（思考中 / 正在加载指南 / 正在实时绘制，实时显示 XML 字符数）
- **断流看门狗** — 静默超时自动重试一次，再失败才报连接中断
- **暗色模式** — 全套暗色图表配色 token，对比度符合无障碍契约
- **外部导入桥** — MCP 工具 `send_to_inkflow` 可把外部生成的 XML 直接送进 Inkflow 历史会话（Claude Code 画图 → 落 Inkflow 查看/编辑）

<div align="center">

![GCP Architecture Diagram](./public/gcp_demo.svg)

*GCP 架构图示例*

</div>

---

## 快速开始

### 桌面版（Windows）

```bash
npm install
npm run fetch:drawio   # 拉取 draw.io 离线画布资源
npm run dist:win       # 打包 Windows 安装包（release/ 目录）
```

安装后在设置中配置 AI 提供商（任何 OpenAI 兼容网关均可，支持 Anthropic / Google / DeepSeek / SiliconFlow 等多提供商映射）。

### Web 版

```bash
npm install
npm run dev            # http://localhost:3000
```

环境变量通过 `.env.local` 配置：`AI_PROVIDER`、`OPENAI_API_KEY`、`OPENAI_BASE_URL` 等（提供商 → 环境变量的映射见 `electron/main/config-manager.ts`）。模型 key 永远不要提交到仓库。

### MCP Server

```bash
npx @next-ai-drawio/mcp-server@latest
```

提供 `display_diagram`（在浏览器实时预览）、`get_diagram_type_guide`（加载类型知识）等工具，可集成到 Claude Code 等客户端。

### 测试

```bash
npm run test           # 单元测试（vitest）
npm run test:e2e       # 端到端测试（Playwright）
```

---

## 架构一瞥

```
需求文档/自然语言
      │
      ▼
  AI 服务端（Node runtime，流式 tool call）
      │  get_diagram_type_guide ──→ 52 类型知识（public/docs）
      ▼
  display_diagram / display_excalidraw
      │
      ▼
  画布渲染（draw.io iframe / Excalidraw canvas）
      │
      ▼
  VLM 截图验证 ──不通过──→ 自动重画
      │通过
      ▼
  多图会话保存（IndexedDB）
```

主要目录：

| 路径 | 内容 |
|---|---|
| `components/` | 聊天面板、输入区、提示词库、图表类型画廊、模型配置 |
| `electron/` | 桌面壳、配置中心、外部导入服务 |
| `lib/` | 系统提示词、流式叙述、看门狗、会话存储 |
| `packages/mcp-server/` | MCP 工具服务 |
| `public/docs/diagram-design/` | 52 类型指南 + 设计规范 |
| `tests/` | 单元测试 + Playwright e2e |

---

## 致谢

- [DayuanJiang/next-ai-draw-io](https://github.com/DayuanJiang/next-ai-draw-io) — 本项目的基础底座（Apache-2.0）
- [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) — 52 类型图表设计知识（MIT，已蒸馏为内置指南）
- [draw.io](https://github.com/jgraph/drawio) 与 [Excalidraw](https://github.com/excalidraw/excalidraw) — 画布引擎

## License

[Apache-2.0](./LICENSE)
