#!/usr/bin/env python3
"""Collect Asaka City assembly minutes (recent 4 regular sessions) and official docs.

Outputs everything under /tmp/gikai_raw/asaka/ (never committed to git).
"""

from __future__ import annotations

import gzip
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from collectors.base import PoliteSession  # noqa: E402
from collectors.kaigiroku_net import KaigirokuNetCollector  # noqa: E402
from collectors.pdf_downloader import download_and_extract  # noqa: E402

OUT_DIR = Path("/tmp/gikai_raw/asaka")
MINUTES_DIR = OUT_DIR / "raw_minutes"
DOCS_DIR = OUT_DIR / "official_docs"

TENANT_ID = 217
TENANT_SLUG = "asaka"

SESSIONS = [
    {
        "session_id": "2025-12",
        "label": "令和7年12月定例会（第4回）",
        "councils": [
            (1104, "令和7年12月 定例会（第4回）本会議", "plenary"),
            (1109, "令和7年12月 総務常任委員会", "committee"),
            (1106, "令和7年12月 建設常任委員会", "committee"),
            (1108, "令和7年12月 民生常任委員会", "committee"),
            (1107, "令和7年12月 教育環境常任委員会", "committee"),
        ],
    },
    {
        "session_id": "2026-03",
        "label": "令和8年3月定例会（第1回）",
        "councils": [
            (1112, "令和8年3月 定例会（第1回）本会議", "plenary"),
            (1120, "令和8年3月 総務常任委員会", "committee"),
            (1117, "令和8年3月 建設常任委員会", "committee"),
            (1119, "令和8年3月 民生常任委員会", "committee"),
            (1118, "令和8年3月 教育環境常任委員会", "committee"),
        ],
    },
    {
        "session_id": "2026-06",
        "label": "令和8年6月定例会（第2回）",
        "councils": [
            (1131, "令和8年6月 定例会（第2回）本会議", "plenary"),
            (1140, "令和8年6月 総務常任委員会", "committee"),
            (1139, "令和8年6月 民生常任委員会", "committee"),
            (1138, "令和8年6月 教育環境常任委員会", "committee"),
        ],
    },
    {
        "session_id": "2026-09",
        "label": "令和8年9月定例会（第3回）",
        "councils": [
            (1142, "令和8年9月 定例会（第3回）本会議", "plenary"),
            (1147, "令和8年9月 総務常任委員会", "committee"),
            (1144, "令和8年9月 建設常任委員会", "committee"),
            (1146, "令和8年9月 民生常任委員会", "committee"),
            (1145, "令和8年9月 教育環境常任委員会", "committee"),
        ],
    },
]

OFFICIAL_DOCS = [
    ("asaka_zaisei_r8", "https://www.city.asaka.lg.jp/uploaded/attachment/114131.pdf"),
    ("asaka_kessan_gaiyo_r7", "https://www.city.asaka.lg.jp/uploaded/attachment/112719.pdf"),
    ("asaka_yosan_gaiyo_r8", "https://www.city.asaka.lg.jp/uploaded/attachment/112019.pdf"),
    ("asaka_yosan_jigyo_r8", "https://www.city.asaka.lg.jp/uploaded/attachment/107762.pdf"),
    ("asaka_shiseihoushin_r8", "https://www.city.asaka.lg.jp/soshiki/2/shiseihoushin08.html"),
    ("asaka_6ji_sogo", "https://www.city.asaka.lg.jp/soshiki/2/6jisougoukeikaku.html"),
    ("asaka_giinmeibo", "https://www.city.asaka.lg.jp/site/shigikai/giinmeibo.html"),
    ("asaka_iinkaimeibo", "https://www.city.asaka.lg.jp/site/shigikai/iinkaimeibo2023.html"),
    ("asaka_furusato_tax", "https://www.city.asaka.lg.jp/soshiki/7/gnsuwske.html"),
    ("asaka_pop_index", "https://www.city.asaka.lg.jp/life/4/30/240/"),
    ("saitama_census_r7", "https://www.pref.saitama.lg.jp/a0206/news/page/news2026092901.html"),
]


def main() -> int:
    MINUTES_DIR.mkdir(parents=True, exist_ok=True)
    DOCS_DIR.mkdir(parents=True, exist_ok=True)

    collector = KaigirokuNetCollector(tenant_id=TENANT_ID, tenant_slug=TENANT_SLUG, min_interval=0.35)
    manifest: dict = {"tenant_id": TENANT_ID, "tenant_slug": TENANT_SLUG, "sessions": [], "docs": []}

    for sess in SESSIONS:
        sid = sess["session_id"]
        print(f"=== Collecting session {sid}: {sess['label']} ===", flush=True)
        bundles = []
        total_entries = 0
        for cid, cname, kind in sess["councils"]:
            print(f"  -> Fetching council {cid} ({kind}): {cname}", flush=True)
            bundle = collector.fetch_council_bundle(cid, cname, kind)
            count = sum(len(s["minutes"]) for s in bundle["schedules"])
            total_entries += count
            print(f"     schedules={len(bundle['schedules'])}, entries={count}", flush=True)
            bundles.append(bundle)

        session_payload = {
            "session_id": sid,
            "label": sess["label"],
            "councils": bundles,
        }
        raw_path = MINUTES_DIR / f"{sid}_raw.json"
        gz_path = MINUTES_DIR / f"{sid}_raw.json.gz"
        raw_text = json.dumps(session_payload, ensure_ascii=False)
        raw_path.write_text(raw_text, encoding="utf-8")
        with gzip.open(gz_path, "wt", encoding="utf-8") as gf:
            gf.write(raw_text)

        manifest["sessions"].append(
            {
                "session_id": sid,
                "label": sess["label"],
                "raw_path": str(raw_path),
                "gz_path": str(gz_path),
                "councils_count": len(bundles),
                "entries_count": total_entries,
                "gz_bytes": gz_path.stat().st_size,
            }
        )

    print("=== Downloading official documents ===", flush=True)
    http = PoliteSession(min_interval=0.4, timeout=60.0)
    for basename, url in OFFICIAL_DOCS:
        try:
            print(f"  -> {basename}: {url}", flush=True)
            info = download_and_extract(url, DOCS_DIR, basename, http=http)
            print(f"     bytes={info['bytes']}, pages={info['pages']}, chars={info['chars']}", flush=True)
            manifest["docs"].append({"basename": basename, **info})
        except Exception as exc:
            print(f"     ERROR: {exc}", file=sys.stderr, flush=True)
            manifest["docs"].append({"basename": basename, "url": url, "error": str(exc)})

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"=== Done! Manifest written to {manifest_path} ===", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
