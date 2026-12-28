# 自治体 議会・市政リサーチポータル (`gikai-research`)

指定した市区町村の公式ホームページ・財政資料・議会議事録をもとに、まちの現状・お金の使い方・議会での議論を一般市民（高校生〜高齢者・町内会や学校関係者）向けに分かりやすく整理して GitHub Pages で公開するポータルサイトです。

- **公開URL**: https://takokkuma.github.io/gikai-research/
- **現在の収録自治体**: 埼玉県朝霞市（今後、埼玉県川越市など順次追加予定）

## ページ構成

1. **自治体一覧トップページ (`#/`)** — 収録市区町村の主要指標カードと両ページへの導線
2. **1ページ目「概要・財政・直近のトピック」 (`#/<slug>`)** — 人口・高齢化率推移、市政・議会体制、総合計画、歳入・歳出・基金/市債グラフ、家計に例えた主要財政指標、ふるさと納税影響、注目トピック
3. **2ページ目「議会議事録の分析」 (`#/<slug>/minutes`)** — 共通8カテゴリ・定例会・会議種別（本会議／常任委員会）・市のスタンス・フリーキーワード検索、詳細モーダル（3行まとめ、高校生向け解説、専門用語ミニ辞典、担当課・関連計画・今後の予定、公式議事録リンク）

## 開発・検証コマンド

```bash
# フロントエンド
npm install
npm run dev
npm run build      # tsc --noEmit && vite build

# データ検証
pip install -r scripts/requirements.txt
python3 scripts/validate_data.py
```

## 新しい市区町村を追加する

Antigravity の別会話からカスタムスキル `gikai-add-municipality`（リポジトリ内 `.agents/skills/gikai-add-municipality/SKILL.md`）を使って追加・差分更新できます。詳細は [docs/ADD_MUNICIPALITY.md](docs/ADD_MUNICIPALITY.md) と [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) をご覧ください。

## 免責事項

当サイトに掲載している要約・解説は、各市区町村の公開資料・公式議事録をもとにAI支援を活用して作成した**非公式の参考情報**です。政治的中立を保つため論評は行わず、事実ベースで整理していますが、正確な原文・最新情報は必ず各自治体の公式資料・公式会議録検索システムをご確認ください。
