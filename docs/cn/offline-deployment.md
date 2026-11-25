# 离线部署

通过自托管 draw.io 来替代 `embed.diagrams.net`，从而离线部署 Next AI Draw.io。

**注意：** `NEXT_PUBLIC_DRAWIO_BASE_URL` 是一个**构建时**变量。修改它需要重新构建 Docker 镜像。

## Docker Compose 设置

1. 克隆仓库并在 `.env` 文件中定义 API 密钥。
2. 创建 `docker-compose.yml`：

```yaml
services:
  drawio:
    image: jgraph/drawio:latest
    ports: ["8080:8080"]
  next-ai-draw-io:
    build:
      context: .
      args:
        - NEXT_PUBLIC_DRAWIO_BASE_URL=http://localhost:8080
    ports: ["3000:3000"]
    env_file: .env
    depends_on: [drawio]
```

3. 运行 `docker compose up -d` 并打开 `http://localhost:3000`。

## 配置与重要警告

**`NEXT_PUBLIC_DRAWIO_BASE_URL` 必须是用户浏览器可访问的地址。**

| 场景 | URL 值 |
|----------|-----------|
| 本地主机 (Localhost) | `http://localhost:8080` |
| 远程/服务器 | `http://YOUR_SERVER_IP:8080` |

**切勿使用** Docker 内部别名（如 `http://drawio:8080`），因为浏览器无法解析它们。

## 桌面应用（Electron）

桌面应用**不使用** `NEXT_PUBLIC_DRAWIO_BASE_URL`。`app/[lang]/page.tsx` 会探测应用自己本地服务上的 `/drawio/index.html`，存在就用它——画布完全不需要联网。

拉取离线包（官方 `draw.war` release 产物，解压后约 115 MB）：

```bash
npm run fetch:drawio
```

这一步已内置在 `npm run electron:prepare` 中，而所有 `npm run dist:*` 都会调用它。它是幂等的，失败也不会中断构建（此时回退到 `embed.diagrams.net` CDN）。可用 `DRAWIO_VERSION=v28.1.2` 固定版本，或用 `DRAWIO_WAR_URL` 完全替换下载地址。

`public/drawio/` 已被 gitignore——这是第三方代码，构建时按需拉取，不进仓库。

> **注意：** e2e 测试依赖这个包。没有它，任何等待画布的测试都会超时，因为应用会回退到 CDN。
