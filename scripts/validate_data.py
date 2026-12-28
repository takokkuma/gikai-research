#!/usr/bin/env python3
"""Validate all public/data JSON files against schemas and cross-field rules."""

from __future__ import annotations

import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parent.parent
SCHEMAS_DIR = ROOT / "schemas"
DATA_DIR = ROOT / "public" / "data"

VALID_CATEGORIES = {
    "community",
    "education",
    "childcare",
    "welfare",
    "urban",
    "environment",
    "finance",
    "economy",
}
VALID_STANCES = {"advancing", "considering", "cautious", "ongoing"}


def load_json(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def validate_schema(data: dict, schema_name: str, label: str, errors: list[str]) -> None:
    schema = load_json(SCHEMAS_DIR / schema_name)
    validator = Draft202012Validator(schema)
    for err in sorted(validator.iter_errors(data), key=lambda e: list(e.path)):
        path = ".".join(str(p) for p in err.path) or "(root)"
        errors.append(f"[{label}] schema error at {path}: {err.message}")


def validate_all() -> int:
    errors: list[str] = []
    cities_path = DATA_DIR / "cities.json"
    if not cities_path.exists():
        print(f"ERROR: missing {cities_path}", file=sys.stderr)
        return 1

    cities_data = load_json(cities_path)
    validate_schema(cities_data, "cities.schema.json", "cities.json", errors)

    seen_slugs: set[str] = set()
    for city in cities_data.get("cities", []):
        slug = city.get("slug", "")
        if slug in seen_slugs:
            errors.append(f"[cities.json] duplicate slug: {slug}")
        seen_slugs.add(slug)

        overview_path = DATA_DIR / slug / "overview.json"
        minutes_path = DATA_DIR / slug / "minutes.json"

        if not overview_path.exists():
            errors.append(f"[{slug}] missing {overview_path}")
            continue
        if not minutes_path.exists():
            errors.append(f"[{slug}] missing {minutes_path}")
            continue

        overview = load_json(overview_path)
        minutes = load_json(minutes_path)

        validate_schema(overview, "overview.schema.json", f"{slug}/overview.json", errors)
        validate_schema(minutes, "minutes.schema.json", f"{slug}/minutes.json", errors)

        # Cross-checks for overview
        meta = overview.get("meta", {})
        if meta.get("slug") != slug:
            errors.append(f"[{slug}/overview.json] meta.slug '{meta.get('slug')}' != '{slug}'")
        if not str(meta.get("disclaimer", "")).strip():
            errors.append(f"[{slug}/overview.json] empty disclaimer")

        for topic in overview.get("recent_topics", []):
            cat = topic.get("category")
            if cat not in VALID_CATEGORIES:
                errors.append(f"[{slug}/overview.json] invalid topic category: {cat}")
            flt = topic.get("related_minutes_filter", {})
            if flt.get("category") and flt["category"] not in VALID_CATEGORIES:
                errors.append(
                    f"[{slug}/overview.json] invalid related_minutes_filter.category: {flt['category']}"
                )

        # Cross-checks for minutes
        if minutes.get("city_slug") != slug:
            errors.append(
                f"[{slug}/minutes.json] city_slug '{minutes.get('city_slug')}' != '{slug}'"
            )

        items = minutes.get("items", [])
        if city.get("minutes_count") != len(items):
            errors.append(
                f"[{slug}] cities.json minutes_count ({city.get('minutes_count')}) != "
                f"minutes.json items length ({len(items)})"
            )

        session_ids = {s.get("session_id") for s in minutes.get("sessions", [])}
        seen_ids: set[str] = set()
        cat_counts: dict[str, int] = {}
        stance_counts: dict[str, int] = {}
        meeting_counts: dict[str, int] = {}

        for item in items:
            item_id = item.get("id", "")
            if item_id in seen_ids:
                errors.append(f"[{slug}/minutes.json] duplicate item id: {item_id}")
            seen_ids.add(item_id)

            sid = item.get("session_id")
            if sid not in session_ids:
                errors.append(f"[{slug}/minutes.json] item {item_id} references unknown session_id: {sid}")

            cat = item.get("category")
            if cat not in VALID_CATEGORIES:
                errors.append(f"[{slug}/minutes.json] item {item_id} invalid category: {cat}")
            cat_counts[cat] = cat_counts.get(cat, 0) + 1

            stance = item.get("city_stance")
            if stance not in VALID_STANCES:
                errors.append(f"[{slug}/minutes.json] item {item_id} invalid city_stance: {stance}")
            stance_counts[stance] = stance_counts.get(stance, 0) + 1

            mt = item.get("meeting_type", "")
            meeting_counts[mt] = meeting_counts.get(mt, 0) + 1

            src_url = item.get("source", {}).get("url", "")
            if not src_url.startswith("https://"):
                errors.append(f"[{slug}/minutes.json] item {item_id} source.url must start with https://: {src_url}")

            summary_lines = item.get("summary_3lines", [])
            if len(summary_lines) != 3 or any(not str(line).strip() for line in summary_lines):
                errors.append(f"[{slug}/minutes.json] item {item_id} summary_3lines must have 3 non-empty lines")

        print(
            f"Summary [{slug}]: {len(items)} items | sessions={len(session_ids)} | "
            f"meetings={meeting_counts} | categories={dict(sorted(cat_counts.items()))} | "
            f"stances={dict(sorted(stance_counts.items()))}"
        )

        # Optional fiscal_detail.json validation & exact-yen reconciliation
        fiscal_detail_path = DATA_DIR / slug / "fiscal_detail.json"
        if fiscal_detail_path.exists():
            fd = load_json(fiscal_detail_path)
            validate_schema(fd, "fiscal_detail.schema.json", f"{slug}/fiscal_detail.json", errors)
            if fd.get("meta", {}).get("city_slug") != slug:
                errors.append(
                    f"[{slug}/fiscal_detail.json] meta.city_slug != '{slug}'"
                )
            totals = fd.get("totals", {})
            rev_sum = sum(g.get("r7_yen", 0) for g in fd.get("revenue", {}).get("overview_groups", []))
            if rev_sum != totals.get("revenue_r7_yen"):
                errors.append(
                    f"[{slug}/fiscal_detail.json] revenue groups sum ({rev_sum}) != totals.revenue_r7_yen ({totals.get('revenue_r7_yen')})"
                )
            exp_sum = sum(g.get("r7_yen", 0) for g in fd.get("expenditure_purpose", {}).get("overview_groups", []))
            if exp_sum != totals.get("expenditure_r7_yen"):
                errors.append(
                    f"[{slug}/fiscal_detail.json] expenditure groups sum ({exp_sum}) != totals.expenditure_r7_yen ({totals.get('expenditure_r7_yen')})"
                )
            setsu_sum = sum(s.get("actual_r7_yen", 0) for s in fd.get("expenditure_nature", {}).get("setsu_breakdown", []))
            if setsu_sum != totals.get("expenditure_r7_yen"):
                errors.append(
                    f"[{slug}/fiscal_detail.json] setsu sum ({setsu_sum}) != totals.expenditure_r7_yen ({totals.get('expenditure_r7_yen')})"
                )
            itaku_list = fd.get("outsourcing", [])
            itaku_sum = sum(it.get("amount_yen", 0) for it in itaku_list)
            if itaku_sum != totals.get("outsourcing_total_yen") or len(itaku_list) != totals.get("outsourcing_count"):
                errors.append(
                    f"[{slug}/fiscal_detail.json] outsourcing sum/count mismatch: {itaku_sum}/{len(itaku_list)}"
                )
            ach_list = fd.get("achievements", [])
            if len(ach_list) != totals.get("achievement_count"):
                errors.append(
                    f"[{slug}/fiscal_detail.json] achievement count mismatch: {len(ach_list)} != {totals.get('achievement_count')}"
                )
            print(
                f"FiscalDetail [{slug}]: rev={rev_sum:,} | exp={exp_sum:,} | "
                f"projects={totals.get('project_count')} | achievements={len(ach_list)} | "
                f"outsourcing={len(itaku_list)} ({itaku_sum:,} yen)"
            )

    if errors:
        print("\nVALIDATION FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("\nVALIDATION PASSED: all schemas and cross-checks succeeded.")
    return 0


if __name__ == "__main__":
    raise SystemExit(validate_all())
