---
name: gikai-add-municipality
description: 埼玉県川越市などの市区町村を gikai-research ポータルに新規追加、または既存自治体の新定例会議事録を差分更新する手順。別会話で「〇〇市を追加して」「〇〇市の最新定例会を更新して」と依頼されたときに使う。
---

# gikai-research 市区町村追加・差分更新スキル

対象リポジトリ: `takokkuma/gikai-research`
Google Drive アーカイブ先 (`GikaiResearch/`): Folder ID `1lYdhKNz5s9YLU7CLOLWyKNBzd2d7GeQ8`
公開URL: `https://takokkuma.github.io/gikai-research/`

## 絶対に守る原則

1. **一次資料のみ根拠にする**: 数値（人口・高齢化率・予算・決算・指標・ふるさと納税）・議員名・会派・発言日・URLはすべて実際に取得した公式資料／議事録から取る。推測・創作や `0` プレースホルダの放置は厳禁。
2. **政治的中立・出典必須**: 論評・批判・推奨を書かず、質問議員名（会派）と市側答弁役職を事実として明記（議決・除斥・発言取消し・賛否討論も客観的事実のみ記述）。全レコードに `https://` で始まる公式URLと高校生向けのやさしい件名（`plain_title`）・解説（`plain_explanation`）・免責注記を付ける。
3. **生データは Git にコミットしない**: 数MBの議事録全文JSON／Markdownや公式PDF／Excelは `/tmp/gikai_raw/<slug>/` に保存し、Google Drive（`GikaiResearch/<slug>/`）のみに保管する。
4. **PRフローで公開**: `main` には直接プッシュせず、フィーチャーブランチ（`feat/add-<slug>` または `feat/update-<slug>-<YYYY-MM>`）でコミット・プッシュしてPRを作成する。
5. **アクセス制限を回避しない**: `dbsr.jp` 等で HTTP 429 (`Too Many Requests`) が出た場合は、回避・迂回せずユーザーと合意のうえ Google Drive 経由の手動アップロード運用に切り替える。

---

## 既存UIの共通仕様（朝霞市 PR #2〜#5・川越市対応で整備済み）

自治体追加時は以下の既存UI・スキーマ仕様をそのまま満たすデータを用意する：
- **検索入力のIME対応（PR #2）**: `FilterBar.tsx` / `MinutesPage.tsx` がローカル入力状態＋IME変換ガードを持つ。
- **やさしい解説とモーダル順（PR #3）**: 議事録カード本文に `plain_explanation` を表示し、詳細モーダルは市民にわかりやすい順でセクション表示する。
- **やさしい件名（PR #4）**: `minutes.json` の各レコードに `plain_title` を必須設定。カード・モーダルでは `plain_title` を主見出し、元の `title` をサブタイトルとして表示する。
- **財政詳細ドリルダウン（PR #5＋川越市改修）**: `overview.json` の `fiscal.has_fiscal_detail: true` と合わせて `public/data/<slug>/fiscal_detail.json` を用意すると、歳入（款→項・自主/依存財源前年比）・歳出目的別（4階層・主要施策の成果）・性質別＆節別×款別・委託料明細タブが有効になる。
  - 節数はハードコードせず動的表示（朝霞25節・川越27節など自治体ごとの実節数に対応）。
  - 委託先業者別の全件明細PDFが公式資料上未公開の自治体では `outsourcing: []`（`outsourcing_count: 0`, `outsourcing_total_yen: 0`）とすれば、UI側が「未公開」表示と節12（委託料）への誘導ボタンを自動で出す。

---

## モードA：新規市区町村を追加する

### 1. 事前確認・ブランチ作成
- リポジトリがクローンされていなければクローンし、`git checkout -b feat/add-<slug>` を作成する（`<slug>` はローマ字小文字、例: `kawagoe`）。
- `schemas/*.schema.json`（`cities`, `overview`, `minutes`, `fiscal_detail`）と `scripts/validate_data.py` の仕様を確認する。
- 議事録の調査範囲を確認する。**デフォルトは直近1年分（定例会4回分）**だが、ユーザーから複数年・全検索可能会期等の指定があれば全対象会期（定例会・臨時会）を確定し、未公開の最新定例会はモードB差分更新対象として明記する。

### 2. 公式データソース調査
以下を Web 検索・HTML取得で確認する:
- 公式HPトップURL、人口統計（直近5年推移・世帯数・年齢3区分/高齢化率）、都道府県最新の国勢調査確報（県平均高齢化率比較用）
- 財政資料（最新当初予算概要、前年度および**前々年度**の一般会計決算書・歳入歳出決算資料［前年比較の確定値用］、主要な施策の成果説明書、基金現在高一覧、委託料全件明細の有無、決算カード［普通会計］、広報紙の決算概要、ふるさと納税影響）
- 総合計画・施政方針・市長氏名/任期・議会定数/会派名簿（最新更新日）・議会要覧
- 議会議事録検索システムの方式:
  - **`ssp.kaigiroku.net` (DiscussNet Premium)**: `tenant/<slug>/js/tenant.js` から `tenant_id` を取得し、`scripts/collectors/kaigiroku_net.py` をそのまま使用（**注意**: `minutes/get_schedule_all` ではなく `minutes/get_schedule` を使うこと。`schedule_id=1` 目次も別途試行すること）。
  - **`*.dbsr.jp` (川越市など)**: `scripts/collectors/dbsr_jp.py` を使う。**注意**: HTTP 429 (`Too Many Requests`) が出ることがあるため、リクエスト間隔を長め（2.5秒以上）に設定する。それでも HTTP 429 が解消しない場合は**回避せず**、Google Drive に `GikaiResearch/<slug>/raw_minutes/` フォルダを作成し、ユーザーへ保存形式（Markdown / HTML / PDF / TXT、各ファイルに公式 `https://...dbsr.jp/...` URLを含める）と対象定例会・常任委員会の一覧を案内してアップロードを依頼する。
  - **その他方式**: 丁寧なレート制限・リトライを備えた新アダプタを `scripts/collectors/` に追加する。

### 3. 収集・テキスト抽出・PDF視覚確認・Driveバックアップ
- 収集データおよび公式PDF/Excel/HTMLを `/tmp/gikai_raw/<slug>/` に保存する（`scripts/collect_asaka.py` 参考、または Drive 手動アップロード分からダウンロード）。
- **Google Drive API レート制限対策**: 共有APIプロジェクトは毎分クエリ上限（HTTP 403 `rateLimitExceeded`）に当たることがあるため、大量ファイルの `gdrive` ダウンロード／アップロードは逐次実行（0.35〜0.6秒ウェイト）＋指数バックオフリトライ（最大6回）で行う。
- **PDF解析の注意点**:
  - `pypdf` / `pymupdf` テキスト抽出でCID文字化けする表（歳出性質別・節別×款別クロス表など）は、`pymupdf` でPNGに変換して `view_file` で視覚確認し、正確な数値を取る。
  - 見開き形式の歳出事項別明細PDFは、`find_tables()` のセル `bbox` 実測と上端 `y0` マッチングで左頁・右頁を結合し、ヘッダー行と結合された目（例: 労働総務費等）は該当ページPNGを確認して個別補完する。
  - 基金現在高表などで各行が千円未満切捨てのため行合計と公式合計欄に端数差（例: 8千円）がある場合は、`assert` で差を確認したうえで `meta.basis_note` に原資料注記を明記する。
  - Pythonスクリプトで `assert` を入れ、歳入合計・歳出合計・款合計・項合計・節合計・前年度確定値合計が1円単位で公式決算書と完全一致することを検証する。
- **議事録の会期分割**:
  - 定例会ごとに `session_id`（臨時会を含む場合は `<YYYY-MM>-rinji`）で整理し、常任委員会は該当定例会へ紐付ける。
  - 話者名の先頭記号（`◯` など）・全角/半角空白・敬称（`議員`/`委員`/`委員長` 等）を正規化し、公式会派名簿と照合して未マップ・表記揺れをゼロにする。
  - 原本の明らかな誤記や発言取消し・日跨ぎ質問（開始日の `url`/`schedule_id`/`minute_id` を採用し、本文に両日を明記）は事実どおり注記する。
- 収集メモ `/tmp/gikai_raw/<slug>/<slug>_research_memo.md` を作成し、Drive へ保管（`bash scripts/upload_to_drive.sh <slug> /tmp/gikai_raw/<slug>`、レート制限時は逐次＋リトライ付きスクリプトで `GikaiResearch/docs/`・`official_docs/`・`raw_minutes/` へ保存）。

### 4. JSONデータ生成
- **`public/data/<slug>/overview.json`**: `schemas/overview.schema.json` 準拠で作成（人口推移・財政内訳・経年推移・4指標の家計たとえ解説・ふるさと納税・直近トピック4〜5件・`fiscal.has_fiscal_detail: true`）。`recent_topics[*].related_minutes_filter` は `minutes.json` 生成後に実ヒット件数があることを確認する。
- **`public/data/<slug>/fiscal_detail.json`**: `schemas/fiscal_detail.schema.json` 準拠で作成。
  - 歳入（款・項・自主/依存財源）・歳出目的別（款→項→目→事業）・性質別・節別×款別（実節数）・主要な施策の成果・基金現在高・予備費充当・目的税サマリを1円単位で照合して収録。
  - 前年度（例: R6）確定値も公式決算書から取得し、`revenue.overview_groups` / `categories` / `items` / `autonomous_summary` / `expenditure_purpose.overview_groups` / `setsu_breakdown` / `nature` に実差分・前年比を入れる（`0` プレースホルダにしない）。
  - 委託料の委託先別・全件明細PDFが未公開の場合は `outsourcing: []`（`outsourcing_total_yen: 0`, `outsourcing_count: 0`）とし、`meta.basis_note` に明記する。
  - （委託料PDFがある場合は全件抽出し、節12や公式合計と件数・金額一致を確認する。）
- **議事録分析 `public/data/<slug>/minutes.json`**:
  - コンテキスト溢れと要約の粗雑化を防ぐため、**会期ごと（定例会4〜7回＋臨時会）に並列 `self` サブエージェントへ分割**し、`/tmp/gikai_raw/<slug>/analyzed/<session_id>.json` を出力させる（1年4定例会で80〜150件、2年7定例会＋2臨時会で250〜320件目安）。
  - 本会議（代表質問・一般質問・予算/決算/重要条例・討論・採決）は広く網羅し、常任委員会は4委員会等から市民生活・地域・教育・福祉・財政に影響が大きい審議・請願・報告を収録。
  - 共通8カテゴリ（`community`, `education`, `childcare`, `welfare`, `urban`, `environment`, `finance`, `economy`）と4スタンス（`advancing`, `considering`, `cautious`, `ongoing`）を厳守。
  - 全項目に `plain_title`、`plain_explanation`、`summary_3lines`（3行固定）、`glossary`、`department`、`related_plan`、`timeline`、`city_stance_note`、照合済み `questioner`（`name`/`faction`）、`respondents`、実在 `https://` `source.url`（`council_id`/`schedule_id`/整数 `minute_id`）を付与。
  - 全セッションを統合して重複ない連番ID（`<slug>-<session_id>-001` 等）を付与し、`public/data/<slug>/minutes.json` を出力。
- **`public/data/cities.json`**: 新自治体エントリを追加し、`minutes_count` を `items` 件数と完全一致させる。

### 5. 検証・ブラウザ確認・PR作成
```bash
python3 scripts/validate_data.py
npm run build
```
- `validate_data.py` で全スキーマ・`cities.json` 件数一致・`fiscal_detail.json` の1円単位照合・委託料/成果件数一致を確認。
- `overview.json` の `recent_topics[*].related_minutes_filter` が実データでヒットすること、URL・`minute_id`・会派に不正がないことを確認。
- `npx vite preview --host 127.0.0.1 --port 4173 --strictPort` を `IsDaemon: true` で一時起動し、`browser` サブエージェント（`Model: "flash"`）で以下を確認（終了後にタスクを停止）:
  - ポータルホームに新自治体・既存自治体が表示されること
  - `#/<slug>` の概要・グラフ・指標・財政ドリルダウン全タブ（歳入前年比、目的別4階層・成果、性質別・動的節数・節12、委託料タブ［公開件数または未公開案内＋節12誘導ボタン］）
  - `#/<slug>/minutes` の件数・全会期フィルタ・キーワード検索・カード `plain_title`/`plain_explanation`・モーダル詳細・公式URL
  - 既存自治体（`#/asaka` 等）へのリグレッションがないこと
- `git status` で生データ・PDF・Excel・作業用JSONが含まれていないことを確認し、コミット・プッシュ。
- `gh pr create`（GraphQL 403時は `gh api -X POST repos/takokkuma/gikai-research/pulls` にフォールバック）で PR を作成し、`gh pr checks` で CI 通過を確認してユーザーへ報告する。

---

## モードB：既存自治体の新定例会を差分更新する

1. `git checkout -b feat/update-<slug>-<YYYY-MM>` を作成。
2. 新しく公開された定例会（本会議＋常任委員会）の `council_id` / ファイルのみ収集（`dbsr.jp` 429時はモードAと同様にユーザーへ Drive アップロード依頼）し、Google Drive の `GikaiResearch/<slug>/raw_minutes/` に追加保管。
3. 新定例会分のみ分析して既存 `items` 末尾IDと重複しない連番IDを付与し、`public/data/<slug>/minutes.json` の `sessions`・`items`・`period_label`・`last_updated` を更新。
4. `public/data/cities.json` の `minutes_count`・`minutes_period`・`last_updated` を更新（新年度の予算/決算・`fiscal_detail.json`・トピック変更があれば `overview.json` も更新）。
5. `python3 scripts/validate_data.py` → `npm run build` → 必要に応じてブラウザ確認 → コミット・プッシュ・PR作成。
