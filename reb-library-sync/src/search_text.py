"""Safe, deterministic text extraction and page-aware chunking."""

import re
import unicodedata
from pathlib import Path
from typing import Iterator

from langdetect import DetectorFactory, detect
from pypdf import PdfReader

DetectorFactory.seed = 0
TOKEN_PATTERN = re.compile(r"\S+")
WHITESPACE_PATTERN = re.compile(r"\s+")


def normalize_text(value: str) -> str:
    """Normalize Unicode/whitespace without discarding accents from source text."""
    value = unicodedata.normalize("NFKC", value or "")
    return WHITESPACE_PATTERN.sub(" ", value).strip()


def extract_pages(pdf_path: str) -> list[str]:
    reader = PdfReader(pdf_path)
    return [normalize_text(page.extract_text() or "") for page in reader.pages]


def detect_language(text: str, fallback: str = "en") -> str:
    if len(text.strip()) < 30:
        return fallback
    try:
        code = detect(text[:4000])
        return {"en": "en", "fr": "fr", "rw": "rw"}.get(code, fallback)
    except Exception:
        return fallback


def chunk_page(text: str, size: int = 420, overlap: int = 60) -> Iterator[str]:
    """Yield word chunks, preserving a page number in the caller's record."""
    tokens = TOKEN_PATTERN.findall(text)
    if not tokens:
        return
    start = 0
    while start < len(tokens):
        yield " ".join(tokens[start:start + size])
        if start + size >= len(tokens):
            break
        start += size - overlap
