# オフラインデプロイ

`embed.diagrams.net` の代わりに draw.io をセルフホストすることで、Next AI Draw.io をオフライン環境にデプロイできます。

**注:** `NEXT_PUBLIC_DRAWIO_BASE_URL` は**ビルド時**の変数です。これを変更する場合は、Docker イメージの再ビルドが必要です。

## Docker Compose のセットアップ

1. リポジトリをクローンし、`.env` ファイルに API キーを定義します。
2. `docker-compose.yml` を作成します。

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

3. `docker compose up -d` を実行し、`http://localhost:3000` にアクセスします。

## 設定と重要な警告

**`NEXT_PUBLIC_DRAWIO_BASE_URL` は、ユーザーのブラウザからアクセスできる必要があります。**

| シナリオ | URL の値 |
|----------|-----------|
| ローカルホスト | `http://localhost:8080` |
| リモート/サーバー | `http://YOUR_SERVER_IP:8080` |

**`http://drawio:8080` のような Docker 内部のエイリアスは絶対に使用しないでください。** ブラウザはこれらを名前解決できません。

## デスクトップアプリ（Electron）

デスクトップアプリは `NEXT_PUBLIC_DRAWIO_BASE_URL` を**使用しません**。`app/[lang]/page.tsx` がアプリ自身のローカルサーバー上の `/drawio/index.html` を確認し、存在すればそれを使います——キャンバスはネットワークなしで描画できます。

オフラインバンドルを取得します（公式 `draw.war` リリース成果物、展開後約 115 MB）：

```bash
npm run fetch:drawio
```

この手順は `npm run electron:prepare` に組み込まれており、すべての `npm run dist:*` から呼ばれます。冪等であり、失敗してもビルドは中断しません（その場合 `embed.diagrams.net` CDN にフォールバックします）。`DRAWIO_VERSION=v28.1.2` でバージョン固定、`DRAWIO_WAR_URL` でダウンロードURLを完全に差し替えできます。

`public/drawio/` は gitignore 対象です——サードパーティコードなので、コミットせずビルド時に取得します。

> **注意：** e2e テストはこのバンドルに依存します。ない場合、キャンバスを待つテストは CDN にフォールバックするためタイムアウトします。
