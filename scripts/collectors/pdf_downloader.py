"""Download official municipal PDFs and HTML pages and extract plain text."""

from __future__ import annotations

from pathlib import Path

from pypdf import PdfReader

from .base import PoliteSession, clean_html_text


def download_and_extract(
    url: str,
    dest_dir: Path,
    basename: str,
    http: PoliteSession | None = None,
) -> dict[str, str | int]:
    """Download a PDF or HTML resource and save both raw file and extracted .txt."""
    dest_dir.mkdir(parents=True, exist_ok=True)
    client = http or PoliteSession(min_interval=0.5, timeout=60.0)
    resp = client.get(url)

    is_pdf = url.lower().endswith(".pdf") or "application/pdf" in resp.headers.get("Content-Type", "")
    ext = ".pdf" if is_pdf else ".html"
    raw_path = dest_dir / f"{basename}{ext}"
    txt_path = dest_dir / f"{basename}.txt"

    raw_path.write_bytes(resp.content)

    if is_pdf:
        reader = PdfReader(str(raw_path))
        pages_text: list[str] = []
        for idx, page in enumerate(reader.pages, start=1):
            t = page.extract_text() or ""
            pages_text.append(f"--- PAGE {idx} ---\n{t}")
        extracted = "\n\n".join(pages_text)
        page_count = len(reader.pages)
    else:
        resp.encoding = resp.apparent_encoding or "utf-8"
        extracted = clean_html_text(resp.text)
        page_count = 1

    txt_path.write_text(extracted, encoding="utf-8")
    return {
        "url": url,
        "raw_path": str(raw_path),
        "txt_path": str(txt_path),
        "bytes": len(resp.content),
        "pages": page_count,
        "chars": len(extracted),
    }
