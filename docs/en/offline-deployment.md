# Offline Deployment

Deploy Next AI Draw.io offline by self-hosting draw.io to replace `embed.diagrams.net`.

**Note:** `NEXT_PUBLIC_DRAWIO_BASE_URL` is a **build-time** variable. Changing it requires rebuilding the Docker image.

## Docker Compose Setup

1. Clone the repository and define API keys in `.env`.
2. Create `docker-compose.yml`:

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

3. Run `docker compose up -d` and open `http://localhost:3000`.

## Configuration & Critical Warning

**The `NEXT_PUBLIC_DRAWIO_BASE_URL` must be accessible from the user's browser.**

| Scenario | URL Value |
|----------|-----------|
| Localhost | `http://localhost:8080` |
| Remote/Server | `http://YOUR_SERVER_IP:8080` |

**Do NOT use** internal Docker aliases like `http://drawio:8080`; the browser cannot resolve them.

## Desktop App (Electron)

The desktop app does not use `NEXT_PUBLIC_DRAWIO_BASE_URL`. Instead, `app/[lang]/page.tsx` probes `/drawio/index.html` on the app's own local server and uses it when present, so the canvas renders with no network at all.

Fetch the bundle (the official `draw.war` release artifact, ~115 MB unpacked):

```bash
npm run fetch:drawio
```

This runs automatically as part of `npm run electron:prepare`, which every `npm run dist:*` script invokes. It is idempotent, tolerates failure (the app then falls back to `embed.diagrams.net`), and can be pinned with `DRAWIO_VERSION=v28.1.2` or overridden entirely with `DRAWIO_WAR_URL`.

`public/drawio/` is gitignored — it is third-party code, vendored at build time rather than committed.

> **Note:** the e2e suite depends on this bundle. Without it, any test that waits on the canvas will time out, because the app falls back to the CDN.

