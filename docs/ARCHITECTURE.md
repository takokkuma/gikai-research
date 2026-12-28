# アーキテクチャ設計

## 全体構成

本システムは、**サイト本体（React SPA）** と **自治体データ（静的JSON）** を完全に分離し、新しい市区町村を追加するときにサイト本体のコードを書き換えずに済む設計になっています。

- **リポジトリ**: `takokkuma/gikai-research`（パブリック）
- **公開URL**: `https://takokkuma.github.io/gikai-research/`（GitHub Actions 経由で GitHub Pages デプロイ）
- **Google Drive (`GikaiResearch/`)**: 議事録全文（`.json.gz`）、公式PDF・HTML原本、調査メモのアーカイブ保管庫（リポジトリ肥大化を防止）

## ディレクトリ構造

```text
gikai-research/
├── .agents/skills/gikai-add-municipality/   # 別会話から市区町村を追加・更新するためのスキル
├── .github/workflows/
│   ├── ci.yml                               # PR / push 時のJSONスキーマ検証・型チェック・ビルド
│   └── deploy-pages.yml                     # main マージ後の GitHub Pages 自動デプロイ
├── docs/
│   ├── ARCHITECTURE.md                      # 本ドキュメント
│   └── ADD_MUNICIPALITY.md                  # 市区町村追加・差分更新の手順書
├── public/data/
│   ├── cities.json                          # 登録自治体一覧インデックス
│   └── <slug>/
│       ├── overview.json                    # 1ページ目（概要・財政・直近のトピック）
│       └── minutes.json                     # 2ページ目（議会議事録の分析）
├── schemas/
│   ├── cities.schema.json
│   ├── overview.schema.json
│   └── minutes.schema.json
├── scripts/
│   ├── collectors/
│   │   ├── base.py                          # レート制限・リトライ・HTML除去
│   │   ├── kaigiroku_net.py                 # ssp.kaigiroku.net (DiscussNet Premium) 対応
│   │   ├── dbsr_jp.py                       # *.dbsr.jp 向けアダプタ基盤（429対策）
│   │   └── pdf_downloader.py                # PDF/HTML取得・テキスト抽出
│   ├── collect_asaka.py                     # 朝霞市の収集スクリプト例
│   ├── extract_topics_scaffold.py           # 議事録を質疑ブロックに分割
│   ├── upload_to_drive.sh                   # 生データの Google Drive バックアップ
│   ├── validate_data.py                     # JSONスキーマ・クロスチェック検証
│   └── requirements.txt
└── src/
    ├── components/                          # Layout / グラフ / フィルタ / カード / モーダル
    ├── constants/taxonomy.ts                # 共通8カテゴリ・4スタンス定義
    ├── hooks/useMunicipalityData.ts         # BASE_URL 対応JSONフェッチフック
    ├── pages/                               # HomePage / OverviewPage / MinutesPage
    └── types/municipality.ts                # スキーマ準拠の型定義
```

## ルーティングとGitHub Pages対応

- `HashRouter` を採用し、以下の直リンクURLが GitHub Pages 上で404にならない構成です。
  - `#/` — 自治体一覧トップページ
  - `#/<slug>` — 1ページ目（概要・財政・直近のトピック）
  - `#/<slug>/minutes` — 2ページ目（議会議事録の分析）
    - クエリパラメータ同期: `?q=...&category=...&session=...&meeting=...&stance=...&sort=...&item=<id>`
- `vite.config.ts` で `base: '/gikai-research/'`、データ読み込みは `${import.meta.env.BASE_URL}data/...` を使用します。

## 共通カテゴリ（8種）と市のスタンス（4種）

| key | 表示名 | 主な対象 |
| --- | --- | --- |
| `community` | 地域・自治会・防災 | 町内会・自治会、防犯、避難所、災害対策、地域活動 |
| `education` | 教育・学校 | 小中学校、教職員働き方、給食、ICT教育、生涯学習 |
| `childcare` | 子育て・若者 | 保育園、学童、児童相談、出産・子育て支援 |
| `welfare` | 福祉・医療・介護 | 高齢者福祉、介護、障がい福祉、国保、地域医療 |
| `urban` | まちづくり・インフラ・交通 | 道路、駅周辺、デマンド交通・バス、公共施設、基地跡地 |
| `environment` | 環境・ごみ・公園 | ごみ処理、火葬場、脱炭素、公園・緑地 |
| `finance` | 財政・行政運営・DX | 予算・決算、ふるさと納税、職員体制、生成AI・窓口DX |
| `economy` | 産業・観光・文化・スポーツ | 商工業・農業、観光、イベント、図書館・体育施設 |

- 市のスタンス: `advancing`（推進・実施予定）／ `considering`（検討・調査中）／ `cautious`（慎重・現状維持）／ `ongoing`（継続・運用中）
