"""Idempotent PDF-to-Typesense ingestion for NSS Digital Library.

Only PDFs already mirrored locally are processed. This avoids downloading or
redistributing materials without authorization. Scanned pages are reported as
`no_extractable_text`; OCR is intentionally a separate authorized pipeline.
"""

import argparse
import hashlib
import json
import logging
import os
import sqlite3
import sys
from pathlib import Path
from time import time
from typing import Any

import typesense

from models import init_db
from search_schema import DOCUMENTS_COLLECTION, DOCUMENTS_SCHEMA, PAGES_COLLECTION, PAGES_SCHEMA
from search_text import chunk_page, detect_language, extract_pages

logger = logging.getLogger("NssSearchIngest")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")


def sha256_file(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def typesense_client() -> typesense.Client:
    host = os.environ.get("TYPESENSE_HOST")
    key = os.environ.get("TYPESENSE_ADMIN_KEY")
    if not host or not key:
        raise RuntimeError("TYPESENSE_HOST and TYPESENSE_ADMIN_KEY are required.")
    return typesense.Client({
        "nodes": [{"host": host, "port": os.environ.get("TYPESENSE_PORT", "443"), "protocol": os.environ.get("TYPESENSE_PROTOCOL", "https")}],
        "api_key": key,
        "connection_timeout_seconds": 10,
    })


def ensure_collections(client: typesense.Client) -> None:
    existing = {collection["name"] for collection in client.collections.retrieve()}
    for schema in (DOCUMENTS_SCHEMA, PAGES_SCHEMA):
        if schema["name"] not in existing:
            client.collections.create(schema)
            logger.info("Created Typesense collection %s", schema["name"])


def resources(conn: sqlite3.Connection) -> list[sqlite3.Row]:
    conn.row_factory = sqlite3.Row
    return conn.execute("""
      SELECT r.*, GROUP_CONCAT(DISTINCT c.class_code) AS levels,
             GROUP_CONCAT(DISTINCT cat.category_name) AS tags
      FROM reb_resources r
      LEFT JOIN reb_resource_classes rc ON rc.resource_id = r.id
      LEFT JOIN reb_classes c ON c.id = rc.class_id
      LEFT JOIN reb_resource_categories rcat ON rcat.resource_id = r.id
      LEFT JOIN reb_categories cat ON cat.id = rcat.category_id
      WHERE r.is_active = 1 AND r.local_file_path IS NOT NULL
      GROUP BY r.id
    """).fetchall()


def to_levels(raw: str | None) -> list[str]:
    values = [value.strip() for value in (raw or "").split(",") if value.strip()]
    return values or ["General"]


def document_record(row: sqlite3.Row, page_count: int, language: str) -> dict[str, Any]:
    resource_id = int(row["id"])
    return {
        "id": f"document-{resource_id}", "resource_id": resource_id, "title": row["title"],
        "author": row["author_name"] or "", "subject": (row["tags"] or "General").split(",")[0],
        "levels": to_levels(row["levels"]), "year": int(row["created_at_remote"] or 0),
        "document_type": "textbook", "language": language, "tags": [tag.strip() for tag in (row["tags"] or "").split(",") if tag.strip()],
        "page_count": page_count, "summary": row["description"] or "", "cover_url": row["cover_image_url"] or "",
        "download_url": row["file_url"] or "", "visibility": "published", "updated_at": int(time()),
    }


def ingest_resource(client: typesense.Client, conn: sqlite3.Connection, row: sqlite3.Row, force: bool) -> dict[str, Any]:
    resource_id = int(row["id"]); path = row["local_file_path"]
    if not path or not Path(path).is_file():
        return {"resource_id": resource_id, "status": "failed", "reason": "local_pdf_missing"}
    source_hash = sha256_file(path)
    state = conn.execute("SELECT source_hash, status FROM search_ingestion_state WHERE resource_id = ?", (resource_id,)).fetchone()
    if not force and state and state[0] == source_hash and state[1] == "indexed":
        return {"resource_id": resource_id, "status": "unchanged"}
    try:
        pages = extract_pages(path)
        all_text = " ".join(pages[:8])
        language = detect_language(all_text)
        document = document_record(row, len(pages), language)
        client.collections[DOCUMENTS_COLLECTION].documents.upsert(document)
        client.collections[PAGES_COLLECTION].documents.delete({"filter_by": f"resource_id:={resource_id}"})
        page_records: list[dict[str, Any]] = []
        for page_number, page_text in enumerate(pages, start=1):
            for chunk_number, content in enumerate(chunk_page(page_text), start=1):
                page_records.append({
                    "id": f"page-{resource_id}-{page_number}-{chunk_number}", "resource_id": resource_id,
                    "page_number": page_number, "chunk_number": chunk_number, "title": document["title"],
                    "subject": document["subject"], "levels": document["levels"], "year": document["year"],
                    "document_type": document["document_type"], "language": language, "headings": "", "content": content,
                    "visibility": "published",
                })
        if page_records:
            client.collections[PAGES_COLLECTION].documents.import_(page_records, {"action": "upsert"})
        status = "indexed" if page_records else "no_extractable_text"
        with conn:
            conn.execute("""INSERT INTO search_ingestion_state(resource_id, source_hash, page_count, status, error_message)
                         VALUES (?, ?, ?, ?, NULL)
                         ON CONFLICT(resource_id) DO UPDATE SET source_hash=excluded.source_hash, indexed_at=CURRENT_TIMESTAMP,
                         page_count=excluded.page_count, status=excluded.status, error_message=NULL""", (resource_id, source_hash, len(pages), status))
        return {"resource_id": resource_id, "status": status, "pages": len(pages), "chunks": len(page_records)}
    except Exception as error:
        with conn:
            conn.execute("""INSERT INTO search_ingestion_state(resource_id, source_hash, page_count, status, error_message)
                         VALUES (?, ?, 0, 'failed', ?) ON CONFLICT(resource_id) DO UPDATE SET status='failed', error_message=excluded.error_message""", (resource_id, source_hash, str(error)[:1000]))
        return {"resource_id": resource_id, "status": "failed", "reason": str(error)}


def main() -> None:
    parser = argparse.ArgumentParser(description="Index authorized mirrored NSS library PDFs into Typesense")
    parser.add_argument("--db-path", default="data/library.db")
    parser.add_argument("--force", action="store_true", help="Re-index files even when their SHA-256 is unchanged")
    parser.add_argument("--report", default="data/search-ingestion-report.json")
    args = parser.parse_args()
    conn = init_db(args.db_path); client = typesense_client(); ensure_collections(client)
    report = [ingest_resource(client, conn, row, args.force) for row in resources(conn)]
    Path(args.report).parent.mkdir(parents=True, exist_ok=True)
    Path(args.report).write_text(json.dumps(report, indent=2), encoding="utf-8")
    counts = {status: sum(item["status"] == status for item in report) for status in ("indexed", "unchanged", "no_extractable_text", "failed")}
    logger.info("Ingestion complete: %s. Report: %s", counts, args.report)
    if counts["failed"]: sys.exit(1)


if __name__ == "__main__":
    main()
