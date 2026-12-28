"""Common utilities, rate limiting, and HTML cleanup for collectors."""

from __future__ import annotations

import html
import re
import time
from dataclasses import dataclass, field
from typing import Any

import requests
from bs4 import BeautifulSoup

DEFAULT_USER_AGENT = (
    "Mozilla/5.0 (compatible; GikaiResearchBot/1.0; +https://github.com/takokkuma/gikai-research)"
)


class PoliteSession:
    """HTTP session with fixed minimum interval and exponential backoff retries."""

    def __init__(self, min_interval: float = 0.35, timeout: float = 25.0, max_retries: int = 3):
        self.min_interval = min_interval
        self.timeout = timeout
        self.max_retries = max_retries
        self._last_request_ts = 0.0
        self.session = requests.Session()
        self.session.headers.update({"User-Agent": DEFAULT_USER_AGENT})

    def _wait(self) -> None:
        elapsed = time.monotonic() - self._last_request_ts
        if elapsed < self.min_interval:
            time.sleep(self.min_interval - elapsed)
        self._last_request_ts = time.monotonic()

    def request(self, method: str, url: str, **kwargs: Any) -> requests.Response:
        kwargs.setdefault("timeout", self.timeout)
        last_exc: Exception | None = None
        for attempt in range(1, self.max_retries + 1):
            self._wait()
            try:
                resp = self.session.request(method, url, **kwargs)
                if resp.status_code in (429, 500, 502, 503, 504) and attempt < self.max_retries:
                    backoff = (2 ** attempt) * (2.0 if resp.status_code == 429 else 1.0)
                    time.sleep(backoff)
                    continue
                resp.raise_for_status()
                return resp
            except requests.RequestException as exc:
                last_exc = exc
                if attempt >= self.max_retries:
                    raise
                time.sleep(2 ** attempt)
        assert last_exc is not None
        raise last_exc

    def get(self, url: str, **kwargs: Any) -> requests.Response:
        return self.request("GET", url, **kwargs)

    def post(self, url: str, **kwargs: Any) -> requests.Response:
        return self.request("POST", url, **kwargs)


def clean_html_text(raw_html: str) -> str:
    """Strip HTML tags and normalize whitespace while preserving line breaks."""
    if not raw_html:
        return ""
    soup = BeautifulSoup(raw_html, "html.parser")
    text = soup.get_text("\n")
    text = html.unescape(text)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t\u3000]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def normalize_space(text: str) -> str:
    """Collapse whitespace and full-width spaces."""
    return re.sub(r"[\s\u3000]+", " ", text).strip()


@dataclass
class RawMinuteEntry:
    council_id: int | str
    schedule_id: int | str
    minute_id: int | str | None
    title: str
    minute_type: str
    minute_type_code: int | None
    body: str
    source_url: str


@dataclass
class RawSchedule:
    council_id: int | str
    schedule_id: int | str
    name: str
    source_url: str
    minutes: list[RawMinuteEntry] = field(default_factory=list)
