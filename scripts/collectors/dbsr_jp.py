"""Generic collector foundation for dbsr.jp (Voices / Discuss-like) assembly systems.

Note: Some dbsr.jp hosts (e.g., Kawagoe) enforce strict rate limits (HTTP 429) against
non-browser clients. This adapter uses browser-like headers, conservative delays, and
clear fallback instructions if blocked.
"""

from __future__ import annotations

import time
from typing import Any
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

from .base import clean_html_text, normalize_space


class DbsrAccessBlockedError(RuntimeError):
    """Raised when a dbsr.jp endpoint returns HTTP 429/403 even after backoff."""


class DbsrJpCollector:
    """Scaffold adapter for *.dbsr.jp council minutes sites."""

    def __init__(self, base_url: str, min_interval: float = 2.5, timeout: float = 25.0):
        self.base_url = base_url.rstrip("/") + "/"
        self.min_interval = min_interval
        self.timeout = timeout
        self._last_ts = 0.0
        self.session = requests.Session()
        self.session.headers.update(
            {
                "User-Agent": (
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
                ),
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
            }
        )

    def _get(self, path_or_url: str) -> requests.Response:
        url = urljoin(self.base_url, path_or_url)
        for attempt in range(1, 4):
            elapsed = time.monotonic() - self._last_ts
            if elapsed < self.min_interval:
                time.sleep(self.min_interval - elapsed)
            self._last_ts = time.monotonic()
            resp = self.session.get(url, timeout=self.timeout)
            if resp.status_code in (429, 403):
                if attempt < 3:
                    time.sleep(5 * attempt)
                    continue
                raise DbsrAccessBlockedError(
                    f"HTTP {resp.status_code} from {url}. "
                    "Use the browser subagent, increase delay, or collect exported HTML/PDFs "
                    "into Google Drive and parse them locally."
                )
            resp.raise_for_status()
            return resp
        raise RuntimeError(f"Unexpected retry termination for {url}")

    def fetch_top_links(self) -> list[dict[str, str]]:
        """Return candidate links from the top page for discovery."""
        resp = self._get("")
        resp.encoding = resp.apparent_encoding or "utf-8"
        soup = BeautifulSoup(resp.text, "html.parser")
        links: list[dict[str, str]] = []
        for a in soup.find_all("a", href=True):
            text = normalize_space(a.get_text())
            href = urljoin(self.base_url, a["href"])
            if text:
                links.append({"text": text, "url": href})
        return links

    def fetch_document_text(self, url: str) -> dict[str, Any]:
        """Fetch a single HTML document page and extract cleaned text."""
        resp = self._get(url)
        resp.encoding = resp.apparent_encoding or "utf-8"
        return {
            "url": url,
            "text": clean_html_text(resp.text),
        }
