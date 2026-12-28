"""Collector adapter for DiscussNet Premium (ssp.kaigiroku.net) systems."""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from .base import PoliteSession, RawMinuteEntry, RawSchedule, clean_html_text, normalize_space

BASE_API = "https://ssp.kaigiroku.net/dnp/search"


class KaigirokuNetCollector:
    """Fetches councils, schedules, and minutes from ssp.kaigiroku.net JSON endpoints."""

    def __init__(self, tenant_id: int, tenant_slug: str, min_interval: float = 0.35):
        self.tenant_id = tenant_id
        self.tenant_slug = tenant_slug
        self.http = PoliteSession(min_interval=min_interval)

    def permalink(self, council_id: int, schedule_id: int) -> str:
        return (
            f"https://ssp.kaigiroku.net/tenant/{self.tenant_slug}/"
            f"MinuteView.html?council_id={council_id}&schedule_id={schedule_id}"
        )

    def _post_json(self, path: str, data: dict[str, Any]) -> dict[str, Any]:
        url = f"{BASE_API}/{path}"
        resp = self.http.post(url, data=data)
        resp.encoding = "utf-8"
        return resp.json()

    def get_view_years(self) -> list[dict[str, Any]]:
        payload = self._post_json("councils/get_view_years", {"tenant_id": self.tenant_id})
        return payload.get("view_years", [])

    def list_councils(self, view_year: int) -> list[dict[str, Any]]:
        payload = self._post_json(
            "councils/index",
            {"tenant_id": self.tenant_id, "view_years": str(view_year)},
        )
        results: list[dict[str, Any]] = []
        for group in payload.get("councils", []):
            for vy in group.get("view_years", []):
                for ctype in vy.get("council_type", []):
                    meta = {
                        "type1": ctype.get("council_type_name1"),
                        "type2": ctype.get("council_type_name2"),
                        "type3": ctype.get("council_type_name3"),
                        "type4": ctype.get("council_type_name4"),
                    }
                    for c in ctype.get("councils", []):
                        results.append(
                            {
                                "council_id": c["council_id"],
                                "name": normalize_space(c.get("name", "")),
                                "raw_name": c.get("name", ""),
                                **meta,
                            }
                        )
        return results

    def get_schedules(self, council_id: int) -> list[dict[str, Any]]:
        # Note: minutes/get_schedule returns the schedule list reliably (not get_schedule_all).
        payload = self._post_json(
            "minutes/get_schedule",
            {"tenant_id": self.tenant_id, "council_id": council_id},
        )
        return payload.get("council_schedules", [])

    def get_minutes(self, council_id: int, schedule_id: int) -> list[RawMinuteEntry]:
        payload = self._post_json(
            "minutes/get_minute",
            {
                "tenant_id": self.tenant_id,
                "council_id": council_id,
                "schedule_id": schedule_id,
            },
        )
        url = self.permalink(council_id, schedule_id)
        entries: list[RawMinuteEntry] = []
        for m in payload.get("tenant_minutes", []):
            entries.append(
                RawMinuteEntry(
                    council_id=council_id,
                    schedule_id=schedule_id,
                    minute_id=m.get("minute_id"),
                    title=normalize_space(m.get("title") or ""),
                    minute_type=m.get("minute_type") or "",
                    minute_type_code=m.get("minute_type_code"),
                    body=clean_html_text(m.get("body") or ""),
                    source_url=url,
                )
            )
        return entries

    def fetch_council_bundle(self, council_id: int, council_name: str, meeting_kind: str) -> dict[str, Any]:
        """Fetch table of contents (schedule_id=1) plus all schedules for one council."""
        schedules_meta = self.get_schedules(council_id)
        schedules: list[dict[str, Any]] = []

        # Attempt schedule_id=1 (often table of contents, omitted from get_schedule)
        seen_ids = {int(s["schedule_id"]) for s in schedules_meta}
        try:
            toc_entries = self.get_minutes(council_id, 1)
            if toc_entries and 1 not in seen_ids:
                schedules.append(
                    asdict(
                        RawSchedule(
                            council_id=council_id,
                            schedule_id=1,
                            name="目次",
                            source_url=self.permalink(council_id, 1),
                            minutes=toc_entries,
                        )
                    )
                )
        except Exception:
            pass

        for s in schedules_meta:
            sid = int(s["schedule_id"])
            sname = normalize_space(s.get("name", f"schedule_{sid}"))
            entries = self.get_minutes(council_id, sid)
            schedules.append(
                asdict(
                    RawSchedule(
                        council_id=council_id,
                        schedule_id=sid,
                        name=sname,
                        source_url=self.permalink(council_id, sid),
                        minutes=entries,
                    )
                )
            )

        return {
            "tenant_id": self.tenant_id,
            "tenant_slug": self.tenant_slug,
            "council_id": council_id,
            "council_name": council_name,
            "meeting_kind": meeting_kind,
            "schedules": schedules,
        }
