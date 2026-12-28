#!/usr/bin/env python3
"""Split raw session minutes into structured question/agenda digests for analysis."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

RAW_DIR = Path("/tmp/gikai_raw/asaka/raw_minutes")
DIGEST_DIR = Path("/tmp/gikai_raw/asaka/digests")

DATE_MAP_RE = re.compile(r"(\d{1,2})月(\d{1,2})日")
YEAR_RE = re.compile(r"令和\s*(\d+|元)\s*年")
REIWA_TO_GREGORIAN = {1: 2019, 2: 2020, 3: 2021, 4: 2022, 5: 2023, 6: 2024, 7: 2025, 8: 2026, 9: 2027}


def infer_year(council_name: str, session_id: str) -> int:
    m = YEAR_RE.search(council_name)
    if m:
        raw = m.group(1)
        ry = 1 if raw == "元" else int(raw)
        return REIWA_TO_GREGORIAN.get(ry, int(session_id[:4]))
    return int(session_id[:4])


def infer_date(schedule_name: str, year: int, session_id: str) -> str:
    m = DATE_MAP_RE.search(schedule_name)
    if m:
        month, day = int(m.group(1)), int(m.group(2))
        return f"{year:04d}-{month:02d}-{day:02d}"
    return f"{session_id}-01"


def build_digest_for_session(raw_path: Path) -> dict[str, Any]:
    data = json.loads(raw_path.read_text(encoding="utf-8"))
    sid = data["session_id"]
    label = data["label"]
    council_summaries: list[dict[str, Any]] = []
    compact_chunks: list[dict[str, Any]] = []

    for council in data["councils"]:
        cid = council["council_id"]
        cname = council["council_name"]
        kind = council["meeting_kind"]
        year = infer_year(cname, sid)

        sched_info = []
        for sched in council["schedules"]:
            sc_id = sched["schedule_id"]
            sc_name = sched["name"]
            if sc_name == "目次":
                continue
            dt = infer_date(sc_name, year, sid)
            url = sched["source_url"]
            minutes = sched["minutes"]

            # Group entries into readable blocks separated by △ agenda markers or questioner speeches
            blocks: list[dict[str, Any]] = []
            current_topic = ""
            current_entries: list[dict[str, Any]] = []

            def flush_block() -> None:
                if not current_entries:
                    return
                total_len = sum(len(e["body"]) for e in current_entries)
                if total_len < 120:
                    return
                speakers = []
                seen_sp = set()
                for e in current_entries:
                    t = e["title"]
                    if t and t not in ("（名簿）",) and e["minute_type_code"] not in (1, 2, 3):
                        if t not in seen_sp:
                            seen_sp.add(t)
                            speakers.append(t)
                joined = "\n".join(e["body"] for e in current_entries)
                blocks.append(
                    {
                        "council_id": cid,
                        "council_name": cname,
                        "meeting_type": kind,
                        "schedule_id": sc_id,
                        "schedule_name": sc_name,
                        "date": dt,
                        "source_url": url,
                        "first_minute_id": current_entries[0]["minute_id"],
                        "last_minute_id": current_entries[-1]["minute_id"],
                        "topic_heading": current_topic,
                        "speakers": speakers,
                        "char_count": len(joined),
                        "text": joined,
                    }
                )

            for m in minutes:
                mtype = m.get("minute_type") or ""
                code = m.get("minute_type_code")
                title = m.get("title") or ""
                body = m.get("body") or ""

                # Skip TOC and attendance list
                if code in (1, 2) or title == "（名簿）":
                    continue

                if code == 3 or mtype.startswith("△"):
                    # Start a new topic block
                    flush_block()
                    current_topic = title
                    current_entries = [m]
                    continue

                # Also split inside General Questions (一般質問) when a new numbered council member takes the podium
                if (
                    kind == "plenary"
                    and ("一般質問" in current_topic or "市政に対する質問" in current_topic)
                    and "議員" in title
                    and ("番" in body[:40] or "登壇" in body[:60] or len(current_entries) > 10)
                    and current_entries
                    and not any(x.get("title") == title for x in current_entries[-4:])
                ):
                    # Split only if body looks like a new speaker starting (greeting or item number)
                    if any(kw in body[:120] for kw in ("質問いたします", "質問します", "一般質問", "登壇", "通告")):
                        flush_block()
                        current_entries = [m]
                        continue

                current_entries.append(m)

            flush_block()
            compact_chunks.extend(blocks)
            sched_info.append(
                {
                    "schedule_id": sc_id,
                    "schedule_name": sc_name,
                    "date": dt,
                    "blocks": len(blocks),
                    "total_chars": sum(b["char_count"] for b in blocks),
                }
            )

        council_summaries.append(
            {
                "council_id": cid,
                "council_name": cname,
                "meeting_type": kind,
                "schedules": sched_info,
            }
        )

    # Save full text blocks index separately + concise overview
    return {
        "session_id": sid,
        "label": label,
        "councils": council_summaries,
        "blocks_count": len(compact_chunks),
        "blocks": compact_chunks,
    }


def main() -> int:
    DIGEST_DIR.mkdir(parents=True, exist_ok=True)
    for raw_path in sorted(RAW_DIR.glob("*_raw.json")):
        digest = build_digest_for_session(raw_path)
        sid = digest["session_id"]
        out_path = DIGEST_DIR / f"{sid}_blocks.json"
        out_path.write_text(json.dumps(digest, ensure_ascii=False), encoding="utf-8")

        # Also emit lightweight index without full body text so agents can plan reads cleanly
        index_blocks = [
            {
                "idx": i,
                "meeting_type": b["meeting_type"],
                "council_name": b["council_name"],
                "council_id": b["council_id"],
                "schedule_id": b["schedule_id"],
                "date": b["date"],
                "first_minute_id": b["first_minute_id"],
                "topic_heading": b["topic_heading"],
                "speakers": b["speakers"][:8],
                "char_count": b["char_count"],
                "head": b["text"][:160].replace("\n", " "),
            }
            for i, b in enumerate(digest["blocks"])
        ]
        idx_path = DIGEST_DIR / f"{sid}_index.json"
        idx_path.write_text(
            json.dumps(
                {
                    "session_id": sid,
                    "label": digest["label"],
                    "councils": digest["councils"],
                    "blocks_count": len(index_blocks),
                    "blocks": index_blocks,
                },
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )
        print(f"[{sid}] {digest['blocks_count']} blocks -> {out_path} & {idx_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
