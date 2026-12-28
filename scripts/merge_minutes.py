#!/usr/bin/env python3
"""Merge analyzed per-session JSON files into public/data/<slug>/minutes.json."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    if len(sys.argv) < 5:
        print(
            "Usage: merge_minutes.py <slug> <city_name> <period_label> <analyzed_dir> [last_updated]",
            file=sys.stderr,
        )
        return 1

    slug = sys.argv[1]
    city_name = sys.argv[2]
    period_label = sys.argv[3]
    analyzed_dir = Path(sys.argv[4])
    last_updated = sys.argv[5] if len(sys.argv) >= 6 else "2026-12-28"

    session_files = sorted(analyzed_dir.glob("*.json"))
    if not session_files:
        print(f"ERROR: no JSON files in {analyzed_dir}", file=sys.stderr)
        return 1

    sessions = []
    items = []
    for path in session_files:
        payload = json.loads(path.read_text(encoding="utf-8"))
        sessions.append(payload["session"])
        items.extend(payload["items"])

    # Sort sessions newest first and items newest date first
    sessions.sort(key=lambda s: s["session_id"], reverse=True)
    items.sort(key=lambda it: (it["date"], it["id"]), reverse=True)

    out_path = ROOT / "public" / "data" / slug / "minutes.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    merged = {
        "schema_version": "1.0",
        "city_slug": slug,
        "city_name": city_name,
        "period_label": period_label,
        "last_updated": last_updated,
        "sessions": sessions,
        "items": items,
    }
    out_path.write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Merged {len(sessions)} sessions, {len(items)} items -> {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
