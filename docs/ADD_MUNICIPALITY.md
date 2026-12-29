# 市区町村の追加・差分更新ガイド

別会話の Antigravity から新しい市区町村（例：埼玉県川越市など）を追加したり、既存自治体の新しい定例会分を追記したりするための手順です。カスタムスキル `gikai-add-municipality` が登録されているため、通常は「〇〇市を追加して」「〇〇市の令和7年・8年の議事録を含めて追加して」と依頼するだけで実行できます。

## モードA：新規市区町村を追加する

1. **公式データソースを特定**
   - 自治体公式HP（人口・世帯・年齢別人口・総合計画・施政方針・最新更新日の会派名簿）
   - 財政資料（最新年度当初予算概要、前年度・**前々年度**の一般会計決算書・歳入歳出決算資料［前年比確定値用］、主要な施策の成果説明書、基金現在高一覧、委託料全件明細PDFの有無、決算カード、ふるさと納税影響、自治体独自の財政白書／広報紙）
   - 議会議事録検索システムの種類を判別：
     - `ssp.kaigiroku.net`（DiscussNet Premium）→ `scripts/collectors/kaigiroku_net.py` をそのまま利用
     - `*.dbsr.jp`（川越市など）→ `scripts/collectors/dbsr_jp.py` を使用。HTTP 429 (`Too Many Requests`) が出た場合はアクセス制限を回避せず、Google Drive（`GikaiResearch/<slug>/raw_minutes/`）への手動保存・アップロード運用に切り替える（公式URL付き Markdown / HTML / PDF / TXT 等）
     - その他（独自HTML・PDF公開等）→ 個別収集スクリプトを追加

2. **対象期間の議事録・公式資料を収集**
   - デフォルトは直近1年分（定例会4回分）。複数年・全検索可能会期を指定された場合は定例会・臨時会すべてを対象とし、未公開の最新定例会はモードB差分更新対象として明記する。
   - 収集物は `/tmp/gikai_raw/<slug>/` に出力し、Gitにはコミットしない。
   - Google Drive 共有APIプロジェクトで HTTP 403 `rateLimitExceeded` が起きる場合は、逐次実行＋指数バックオフリトライでダウンロード／アップロードする。

3. **Google Drive へ生データを保管**
   - `bash scripts/upload_to_drive.sh <slug> /tmp/gikai_raw/<slug>`（必要に応じてリトライ付き逐次アップロードを使用）
   - `GikaiResearch/<slug>/raw_minutes/`、`official_docs/`、`docs/<slug>_research_memo.md` に保管

4. **公開JSON生成**
   - `public/data/<slug>/overview.json`：一次資料の実数値のみ使用（CID文字化けPDFは `pymupdf` でPNG化して視覚確認）。`fiscal.has_fiscal_detail: true` を設定。
   - `public/data/<slug>/fiscal_detail.json`：`schemas/fiscal_detail.schema.json` 準拠で歳入（款→項・自主/依存財源前年比）・歳出目的別（4階層・主要施策の成果）・性質別・節別×款別（実節数）・基金現在高・予備費・委託料明細を1円単位で照合して作成（`0` プレースホルダを残さない）。
     - 見開き事項別明細PDFは `find_tables()` の `bbox` 実測・上端 `y0` マッチングで結合し、結合ヘッダー行や基金表の千円未満切捨て端数差は確認のうえ `meta.basis_note` に注記する。
     - 委託先業者別の全件明細PDFが未公開の場合は `outsourcing: []`（件数・金額 `0`）とし、`FiscalDrilldownDrawer.tsx` の未公開案内・節12（委託料）誘導ボタンを使用する。
   - `public/data/<slug>/minutes.json`：会期ごとに並列 `self` サブエージェントへ分割して分析（1年4定例会で80〜150件、2年7定例会＋2臨時会で250〜320件目安）。話者名の先頭記号（`◯`）・空白・敬称を除いて公式会派名簿と照合し、全件に `plain_title` / `plain_explanation` / `summary_3lines` / `glossary` を付与する。
   - `public/data/cities.json`：新自治体エントリを追加し、`minutes_count` を実件数と一致させる。

5. **検証・ブラウザ確認・PR作成**
   - `python3 scripts/validate_data.py`（全スキーマ・`minutes_count`・`fiscal_detail.json` 1円照合・exit 0 を確認）
   - `npm run build`（型チェック・本番ビルド成功を確認）
   - `overview.json` の `recent_topics[*].related_minutes_filter` が実データにヒットすることを確認
   - プレビューサーバーを一時起動し、`browser` サブエージェントで新自治体（概要・財政ドリルダウン全タブ［委託料未公開時表示含む］・議事録一覧/検索/モーダル）と既存自治体（`#/asaka` 等）のリグレッションを確認
   - フィーチャーブランチ（例：`feat/add-<slug>`）にコミット・プッシュし、PRを作成（GraphQL 403時は `gh api -X POST repos/takokkuma/gikai-research/pulls`）

## モードB：既存自治体の新定例会を差分追加する

1. 対象定例会の `council_id` またはアップロード済みファイルのみを追加収集し、Google Drive の `GikaiResearch/<slug>/raw_minutes/` に追加アップロード
2. 新定例会分を分析（約20〜45件）し、`public/data/<slug>/minutes.json` の `sessions` と `items` に追記（既存 `id` と重複しないこと）
3. `public/data/cities.json` の `minutes_count` / `minutes_period` / `last_updated`（必要に応じて `overview.json`・`fiscal_detail.json` の最新数値・トピックも）を更新
4. `python3 scripts/validate_data.py` と `npm run build` を通し、PR（例：`feat/update-<slug>-<YYYY-MM>`）を作成

## 共通UI・品質・中立性ルール（必須）

- **既存UI標準（朝霞市 PR #2〜#5・川越市対応）**:
  - 検索入力はローカル状態＋IME変換ガード付き（`FilterBar.tsx` / `MinutesPage.tsx`）
  - 議事録カードは `plain_title`（主見出し）＋ `plain_explanation`（本文）、詳細モーダルは元 `title` をサブタイトル表示し、市民向けの順序でセクション表示
  - 財政詳細ドリルダウンは動的節数表示・委託料未公開時の案内＆節12誘導に対応（`FiscalDrilldownDrawer.tsx`）
- 質問した議員名（会派）・答弁した市側の役職を事実として明記し、論評・批判・推奨は書かない（除斥・取消し・討論結果も中立記述）
- すべての `items` に実在の公式議事録URL（`https://`）と `plain_title`・`plain_explanation`・`summary_3lines`・`glossary`・`department`・`related_plan`・`timeline`・`city_stance_note` を設定する
- 生データJSON／Markdown・ダウンロードPDF／Excelは `.gitignore` で除外し、Gitにはコミットしない
