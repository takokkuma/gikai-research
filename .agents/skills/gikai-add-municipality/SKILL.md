---
name: gikai-add-municipality
description: 埼玉県川越市などの市区町村を gikai-research ポータルに新規追加、または既存自治体の新定例会議事録を差分更新する手順。別会話で「〇〇市を追加して」「〇〇市の最新定例会を更新して」と依頼されたときに使う。
---

# gikai-research 市区町村追加・差分更新スキル

対象リポジトリ: `takokkuma/gikai-research`
Google Drive アーカイブ先 (`GikaiResearch/`): Folder ID `1lYdhKNz5s9YLU7CLOLWyKNBzd2d7GeQ8`
公開URL: `https://takokkuma.github.io/gikai-research/`

## 絶対に守る原則

1. **一次資料のみ根拠にする**: 数値（人口・高齢化率・予算・決算・指標・ふるさと納税）・議員名・会派・発言日・URLはすべて実際に取得した公式資料／議事録から取る。推測・創作は厳禁。
2. **政治的中立・出典必須**: 論評・批判・推奨を書かず、質問議員名（会派）と市側答弁役職を事実として明記。全レコードに `https://` で始まる公式URLと高校生向けのやさしい件名（`plain_title`）・解説（`plain_explanation`）・免責注記を付ける。
3. **生データは Git にコミットしない**: 数MBの議事録全文JSONや公式PDFは `/tmp/gikai_raw/<slug>/` に保存し、`scripts/upload_to_drive.sh` で Google Drive のみに保管する。
4. **PRフローで公開**: `main` には直接プッシュせず、フィーチャーブランチ（`feat/add-<slug>` または `feat/update-<slug>-<YYYY-MM>`）でコミット・プッシュしてPRを作成する。

---

## モードA：新規市区町村を追加する

### 1. 事前確認・ブランチ作成
- リポジトリがクローンされていなければクローンし、`git checkout -b feat/add-<slug>` を作成する（`<slug>` はローマ字小文字、例: `kawagoe`）。
- `schemas/*.schema.json` と `scripts/validate_data.py` の仕様を確認する。

### 2. 公式データソース調査
以下を Web 検索・HTML取得で確認する:
- 公式HPトップURL、人口統計（直近5年推移・世帯数・年齢3区分/高齢化率）、都道府県最新の国勢調査確報（県平均高齢化率比較用）
- 財政資料（最新当初予算概要、前年度一般会計決算概要、決算カード［普通会計］、財政白書、ふるさと納税影響）
- 総合計画・施政方針・市長氏名/任期・議会定数/会派名簿
- 議会議事録検索システムの方式:
  - **`ssp.kaigiroku.net` (DiscussNet Premium)**: `tenant/<slug>/js/tenant.js` から `tenant_id` を取得し、`scripts/collectors/kaigiroku_net.py` をそのまま使用（**注意**: `minutes/get_schedule_all` ではなく `minutes/get_schedule` を使うこと。`schedule_id=1` 目次も別途試行すること）。
  - **`*.dbsr.jp` (川越市など)**: `scripts/collectors/dbsr_jp.py` を使う。**注意**: HTTP 429 (`Too Many Requests`) が出ることがあるため、リクエスト間隔を長め（2.5秒以上）に設定する。ブロックが解消しない場合は `browser` サブエージェント等でページ単位収集または手動取得PDF/HTMLを Drive に置いて解析する。
  - **その他方式**: 丁寧なレート制限・リトライを備えた新アダプタを `scripts/collectors/` に追加する。

### 3. 収集・テキスト抽出・Driveバックアップ
- `scripts/collect_<slug>.py`（`scripts/collect_asaka.py` を参考）を作成・実行し、直近1年分（定例会4回分）の **本会議＋主要常任委員会** および公式PDF/HTMLを `/tmp/gikai_raw/<slug>/` に保存。
- `pypdf` で文字化けするCIDフォントPDFがある場合は、`pymupdf` でPNGに変換して `view_file` 等で視覚確認し、正確な数値を読む。
- `scripts/extract_topics_scaffold.py` 相当でセッション別ブロック（`<session_id>_blocks.json` / `<session_id>_index.json`）に分割。
- 収集メモ `/tmp/gikai_raw/<slug>/<slug>_research_memo.md` を作成し、Drive へ保管:
  ```bash
  bash scripts/upload_to_drive.sh <slug> /tmp/gikai_raw/<slug>
  ```

### 4. JSONデータ生成
- `public/data/<slug>/overview.json` を `schemas/overview.schema.json` に準拠して作成（人口推移・財政内訳・経年推移・4指標の家計たとえ解説・ふるさと納税・直近トピック4〜5件）。
- **議事録分析（目標: 80〜150件）**: コンテキスト溢れと要約の粗雑化を防ぐため、**定例会4回分を4つの並列 `self` サブエージェントに分割**して `/tmp/gikai_raw/<slug>/analyzed/<session_id>.json` を出力させる。
  - 本会議（一般質問・代表質問・施政方針等）は主要テーマを広く網羅
  - 常任委員会は市民生活・地域（町内会/防災）・教育（学校/教職員）・財政に影響が大きい重要議案・請願・質疑を厳選
  - 共通8カテゴリ（`community`, `education`, `childcare`, `welfare`, `urban`, `environment`, `finance`, `economy`）と4スタンス（`advancing`, `considering`, `cautious`, `ongoing`）を厳守
  - 町内会・学校関係者の実務判断に役立つ `department`, `related_plan`, `timeline`, `city_stance_note` を具体的に記載
- 4セッションを統合して `public/data/<slug>/minutes.json` を出力し、`public/data/cities.json` に新自治体エントリを追加（`minutes_count` を `items` 件数と完全一致させる）。

### 5. 検証・ブラウザ確認・PR作成
```bash
python3 scripts/validate_data.py
npm run build
```
- プレビューサーバーを一時起動し、`browser` サブエージェントで `#/<slug>` と `#/<slug>/minutes` の表示・グラフ・絞り込み・モーダルを確認。
- `git status` で生データやPDFが含まれていないことを確認してコミット・プッシュ。
- `gh pr create`（GraphQL 403時は `gh api -X POST repos/takokkuma/gikai-research/pulls` にフォールバック）で PR を作成し、`gh pr checks` で CI 通過を確認してユーザーへ報告する。

---

## モードB：既存自治体の新定例会を差分更新する

1. `git checkout -b feat/update-<slug>-<YYYY-MM>` を作成。
2. 新しく公開された定例会（本会議＋常任委員会）の `council_id` のみ収集し、Google Drive の `GikaiResearch/<slug>/raw_minutes/` に追加アップロード（`upload_to_drive.sh` は既存ファイルを上書き更新／新規追加可能）。
3. 新定例会分のみ分析して既存 `items` 末尾IDと重複しない連番IDを付与し、`public/data/<slug>/minutes.json` の `sessions`・`items`・`period_label`・`last_updated` を更新。
4. `public/data/cities.json` の `minutes_count`・`minutes_period`・`last_updated` を更新（新年度の予算/決算やトピック変更があれば `overview.json` も更新）。
5. `python3 scripts/validate_data.py` → `npm run build` → コミット・プッシュ・PR作成。
