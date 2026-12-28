# 市区町村の追加・差分更新ガイド

別会話の Antigravity から新しい市区町村（例：埼玉県川越市）を追加したり、既存自治体の新しい定例会分を追記したりするための手順です。カスタムスキル `gikai-add-municipality` が登録されているため、通常は「埼玉県川越市を追加して」と依頼するだけで実行できます。

## モードA：新規市区町村を追加する

1. **公式データソースを特定**
   - 自治体公式HP（人口・世帯・年齢別人口・総合計画・施政方針）
   - 財政資料（最新年度当初予算概要、前年度決算概要、決算カード、ふるさと納税影響、自治体独自の財政白書）
   - 議会の議員名簿・会派名簿
   - 議会議事録検索システムの種類を判別：
     - `ssp.kaigiroku.net`（DiscussNet Premium）→ `scripts/collectors/kaigiroku_net.py` をそのまま利用
     - `*.dbsr.jp`（川越市など）→ `scripts/collectors/dbsr_jp.py` を使用（HTTP 429 発生時は待機時間を延ばすか、ブラウザサブエージェント等で取得・Drive保存）
     - その他（独自HTML・PDF公開等）→ 個別収集スクリプトを追加

2. **直近1年分（定例会4回分）を収集**
   - `scripts/collect_<slug>.py` を作成し、`/tmp/gikai_raw/<slug>/` に出力（Gitにはコミットしない）
   - 本会議＋主要常任委員会を収集し、`scripts/extract_topics_scaffold.py` 相当で質疑ブロックに分割

3. **Google Drive へ生データを保管**
   - `bash scripts/upload_to_drive.sh <slug> /tmp/gikai_raw/<slug>`
   - `GikaiResearch/<slug>/raw_minutes/`、`official_docs/`、`docs/<slug>_research_memo.md` に保管

4. **公開JSON生成**
   - `public/data/<slug>/overview.json`（一次資料の実数値のみ使用。CID文字化けPDFは `pymupdf` でPNG化して視覚確認）
   - `public/data/<slug>/minutes.json`（定例会ごとに分割して分析、1年分で80〜150件規模。本会議広く＋常任委員会厳選）
   - `public/data/cities.json` に新自治体エントリを追加（`minutes_count` を実件数と一致させる）

5. **検証・PR作成**
   - `python3 scripts/validate_data.py`（exit 0 を確認）
   - `npm run build`（型チェック・本番ビルド成功を確認）
   - フィーチャーブランチ（例：`feat/add-<slug>`）にコミット・プッシュし、PR を作成
   - PR の CI 通過・レビュー・マージ後、GitHub Actions で自動デプロイ

## モードB：既存自治体の新定例会を差分追加する

1. 対象定例会の `council_id` だけを追加収集し、Google Drive の `GikaiResearch/<slug>/raw_minutes/` に追加アップロード
2. 新定例会分を分析（約20〜35件）し、`public/data/<slug>/minutes.json` の `sessions` と `items` に追記（既存 `id` と重複しないこと）
3. `public/data/cities.json` の `minutes_count` / `minutes_period` / `last_updated`（必要に応じて `overview.json` の最新数値・トピックも）を更新
4. `python3 scripts/validate_data.py` と `npm run build` を通し、PR（例：`feat/update-<slug>-<YYYY-MM>`）を作成

## 品質・中立性ルール（必須）

- 質問した議員名（会派）・答弁した市側の役職を事実として明記し、論評・批判・推奨は書かない
- すべての `items` に実在の公式議事録URL（`https://`）と `plain_title`（高校生向けのやさしい件名）・`plain_explanation`（高校生向け解説）・`glossary`・`department`・`related_plan`・`timeline` を設定する
- 生データJSON・ダウンロードPDFは `.gitignore` で除外し、Gitにはコミットしない
