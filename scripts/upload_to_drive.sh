#!/usr/bin/env bash
set -euo pipefail

# Upload raw collected data for a municipality to Google Drive (GikaiResearch/).
# Usage: bash scripts/upload_to_drive.sh asaka /tmp/gikai_raw/asaka

CITY_SLUG="${1:?Usage: upload_to_drive.sh <city_slug> <raw_dir>}"
RAW_DIR="${2:?Usage: upload_to_drive.sh <city_slug> <raw_dir>}"
ROOT_FOLDER_ID="${GIKAI_DRIVE_ROOT_ID:-1lYdhKNz5s9YLU7CLOLWyKNBzd2d7GeQ8}"

mkdir_or_get() {
  local name="$1"
  local parent="$2"
  local existing
  existing=$(gdrive readonly ls "$parent" --json | jq -r --arg n "$name" '.[] | select(.name == $n) | .id' | head -n 1 || true)
  if [[ -n "$existing" ]]; then
    echo "$existing"
  else
    gdrive mutate mkdir "$name" --parent "$parent" >/dev/null
    gdrive readonly ls "$parent" --json | jq -r --arg n "$name" '.[] | select(.name == $n) | .id' | head -n 1
  fi
}

upload_if_missing() {
  local file="$1"
  local parent="$2"
  local fname
  fname="$(basename "$file")"
  local existing
  existing=$(gdrive readonly ls "$parent" --json | jq -r --arg n "$fname" '.[] | select(.name == $n) | .id' | head -n 1 || true)
  if [[ -n "$existing" ]]; then
    echo "  [update] $fname ($existing)"
    gdrive mutate update "$existing" "$file" >/dev/null
  else
    echo "  [upload] $fname"
    gdrive mutate upload "$file" --parent "$parent" >/dev/null
  fi
}

echo "Ensuring Drive folder structure under GikaiResearch ($ROOT_FOLDER_ID)..."
CITY_ID="$(mkdir_or_get "$CITY_SLUG" "$ROOT_FOLDER_ID")"
RAW_MIN_ID="$(mkdir_or_get "raw_minutes" "$CITY_ID")"
DOCS_ID="$(mkdir_or_get "official_docs" "$CITY_ID")"
MEMO_DIR_ID="$(mkdir_or_get "docs" "$ROOT_FOLDER_ID")"

echo "Uploading raw minutes bundles (.json.gz)..."
for f in "$RAW_DIR"/raw_minutes/*.json.gz; do
  [[ -e "$f" ]] || continue
  upload_if_missing "$f" "$RAW_MIN_ID"
done

echo "Uploading official PDFs and HTML docs..."
for f in "$RAW_DIR"/official_docs/*.pdf "$RAW_DIR"/official_docs/*.html; do
  [[ -e "$f" ]] || continue
  upload_if_missing "$f" "$DOCS_ID"
done

if [[ -f "$RAW_DIR/${CITY_SLUG}_research_memo.md" ]]; then
  echo "Uploading research memo..."
  upload_if_missing "$RAW_DIR/${CITY_SLUG}_research_memo.md" "$MEMO_DIR_ID"
fi

echo "Drive upload complete for $CITY_SLUG."
