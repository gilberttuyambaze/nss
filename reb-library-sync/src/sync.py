import argparse
import logging
import os
import sqlite3
import sys
from datetime import datetime
from typing import Dict, Set

from client import RebClient
from filters import compute_record_hash
from models import Category, ClassEntity, Level, Resource, Sublevel, init_db

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("SyncPipeline")

class Synchronizer:
    def __init__(self, db_path: str = "data/library.db", mode: str = "catalogue", media_dir: str = "data/media"):
        self.db_path = db_path
        self.mode = mode.lower()
        self.media_dir = media_dir
        self.conn = init_db(self.db_path)
        
        if self.mode == "mirror":
            os.makedirs(os.path.join(self.media_dir, "pdfs"), exist_ok=True)
            os.makedirs(os.path.join(self.media_dir, "covers"), exist_ok=True)

    def run(self):
        logger.info(f"Starting Synchronization Pipeline in Mode: '{self.mode.upper()}'")
        if self.mode == "mirror":
            logger.warning(
                "[LEGAL / AUTHORIZATION NOTICE] Mode 'mirror' downloads remote PDF assets. "
                "Ensure your organization has explicit permission, licensing, or authorization "
                "from the Rwanda Basic Education Board (REB) before redistributing copyright materials."
            )

        with RebClient() as client:
            # 1. Fetch Taxonomy
            levels, sublevels, classes, categories = client.init_session_and_fetch_taxonomy()
            self._sync_taxonomy(levels, sublevels, classes, categories)

            # 2. Fetch All Resources
            resources = client.fetch_all_resources()
            logger.info(f"Processing {len(resources)} remote resources...")

            # 3. Synchronize Resources
            stats = self._sync_resources(client, resources)

            logger.info(
                f"Sync Completed: {stats['inserted']} Inserted, {stats['updated']} Updated, "
                f"{stats['unchanged']} Unchanged, {stats['deactivated']} Deactivated."
            )

    def _sync_taxonomy(self, levels: list, sublevels: list, classes: list, categories: list):
        logger.info("Upserting taxonomy records into SQLite...")
        with self.conn:
            # Levels
            for l in levels:
                self.conn.execute("INSERT OR REPLACE INTO reb_levels (id, level_name) VALUES (?, ?)", (l.id, l.level_name))
            
            # Sublevels
            for s in sublevels:
                self.conn.execute("INSERT OR REPLACE INTO reb_sublevels (id, level_id, sublevel_name) VALUES (?, ?, ?)", (s.id, s.level_id, s.sublevel_name))
            
            # Classes
            for c in classes:
                self.conn.execute("INSERT OR REPLACE INTO reb_classes (id, sublevel_id, class_name, class_code) VALUES (?, ?, ?, ?)", (c.id, c.sublevel_id, c.class_name, c.class_code))

            # Categories
            for cat in categories:
                self.conn.execute("INSERT OR REPLACE INTO reb_categories (id, category_name, parent_category_id, description) VALUES (?, ?, ?, ?)", (cat.id, cat.category_name, cat.parent_category_id, cat.description))

            # Seed Authors
            self.conn.execute("INSERT OR IGNORE INTO reb_authors (id, author_name) VALUES (1, 'Rwanda Basic Education Board (REB)')")
            self.conn.execute("INSERT OR IGNORE INTO reb_authors (id, author_name) VALUES (2, 'REB / Partner Publisher')")

        logger.info("Taxonomy synchronized.")

    def _sync_resources(self, client: RebClient, resources: list) -> Dict[str, int]:
        stats = {"inserted": 0, "updated": 0, "unchanged": 0, "deactivated": 0}
        remote_ids: Set[int] = set()

        # Query existing hashes from database
        cursor = self.conn.cursor()
        cursor.execute("SELECT id, record_hash, is_active FROM reb_resources")
        existing_records = {row[0]: {"hash": row[1], "active": row[2]} for row in cursor.fetchall()}

        for res in resources:
            remote_ids.add(res.id)
            current_hash = compute_record_hash(res)
            res.record_hash = current_hash

            local_pdf_path = None
            local_cover_path = None

            # Ensure author exists in foreign key table
            if res.author_id:
                with self.conn:
                    self.conn.execute(
                        "INSERT OR IGNORE INTO reb_authors (id, author_name) VALUES (?, ?)",
                        (res.author_id, res.author_name or f"Author {res.author_id}")
                    )

            # Mode B: Optional Mirroring
            if self.mode == "mirror":
                # Only download if not already cached
                if res.file_url:
                    ext = ".pdf" if ".pdf" in res.file_url else ".bin"
                    pdf_target = os.path.join(self.media_dir, "pdfs", f"resource_{res.id}{ext}")
                    if not os.path.exists(pdf_target):
                        logger.info(f"Mode Mirror: Downloading PDF for resource #{res.id} ({res.title})...")
                        success = client.download_file_chunked(res.file_url, pdf_target)
                        if success:
                            local_pdf_path = pdf_target
                    else:
                        local_pdf_path = pdf_target

                if res.cover_image_url:
                    cover_target = os.path.join(self.media_dir, "covers", f"cover_{res.id}.jpg")
                    if not os.path.exists(cover_target):
                        success = client.download_file_chunked(res.cover_image_url, cover_target)
                        if success:
                            local_cover_path = cover_target
                    else:
                        local_cover_path = cover_target

            # Check status
            if res.id not in existing_records:
                # INSERT
                with self.conn:
                    self.conn.execute("""
                        INSERT INTO reb_resources (
                            id, title, isbn, author_id, author_name, description,
                            file_url, cover_image_url, content_hash, local_file_path,
                            local_cover_path, is_active, created_at_remote, last_synced_at, record_hash
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, CURRENT_TIMESTAMP, ?)
                    """, (
                        res.id, res.title, res.isbn, res.author_id, res.author_name, res.description,
                        res.file_url, res.cover_image_url, res.content_hash, local_pdf_path,
                        local_cover_path, res.created_at, current_hash
                    ))
                    self._update_relationships(res)
                stats["inserted"] += 1
            else:
                existing = existing_records[res.id]
                if existing["hash"] != current_hash or existing["active"] == 0:
                    # UPDATE
                    with self.conn:
                        self.conn.execute("""
                            UPDATE reb_resources SET
                                title = ?, isbn = ?, author_id = ?, author_name = ?,
                                description = ?, file_url = ?, cover_image_url = ?,
                                content_hash = ?, local_file_path = COALESCE(?, local_file_path),
                                local_cover_path = COALESCE(?, local_cover_path), is_active = 1,
                                created_at_remote = ?, last_synced_at = CURRENT_TIMESTAMP, record_hash = ?
                            WHERE id = ?
                        """, (
                            res.title, res.isbn, res.author_id, res.author_name,
                            res.description, res.file_url, res.cover_image_url,
                            res.content_hash, local_pdf_path, local_cover_path,
                            res.created_at, current_hash, res.id
                        ))
                        self._update_relationships(res)
                    stats["updated"] += 1
                else:
                    # UNCHANGED -> Touch last_synced_at
                    with self.conn:
                        self.conn.execute("UPDATE reb_resources SET last_synced_at = CURRENT_TIMESTAMP WHERE id = ?", (res.id,))
                    stats["unchanged"] += 1

        # Detect disappeared resources (Soft Delete)
        for existing_id in existing_records:
            if existing_id not in remote_ids and existing_records[existing_id]["active"] == 1:
                with self.conn:
                    self.conn.execute("UPDATE reb_resources SET is_active = 0, last_synced_at = CURRENT_TIMESTAMP WHERE id = ?", (existing_id,))
                stats["deactivated"] += 1
                logger.info(f"Resource #{existing_id} is no longer present on REB. Marked as inactive.")

        return stats

    def _update_relationships(self, res: Resource):
        # Update class bridge
        self.conn.execute("DELETE FROM reb_resource_classes WHERE resource_id = ?", (res.id,))
        for cid in res.class_ids:
            self.conn.execute("INSERT OR IGNORE INTO reb_resource_classes (resource_id, class_id) VALUES (?, ?)", (res.id, cid))

        # Update category bridge (Ensure missing category placeholder exists to satisfy FK constraint)
        self.conn.execute("DELETE FROM reb_resource_categories WHERE resource_id = ?", (res.id,))
        for cat_id in res.category_ids:
            self.conn.execute("INSERT OR IGNORE INTO reb_categories (id, category_name) VALUES (?, ?)", (cat_id, f"Category {cat_id}"))
            self.conn.execute("INSERT OR IGNORE INTO reb_resource_categories (resource_id, category_id) VALUES (?, ?)", (res.id, cat_id))

def main():
    parser = argparse.ArgumentParser(description="Synchronize Rwanda Basic Education Board (REB) Library")
    parser.add_argument("--mode", choices=["catalogue", "mirror"], default="catalogue", help="Sync mode: 'catalogue' (metadata only) or 'mirror' (download PDFs)")
    parser.add_argument("--db-path", default="data/library.db", help="Path to SQLite database file")
    parser.add_argument("--media-dir", default="data/media", help="Directory to store mirrored files (Mode B)")
    args = parser.parse_args()

    os.makedirs(os.path.dirname(args.db_path) if os.path.dirname(args.db_path) else ".", exist_ok=True)
    sync = Synchronizer(db_path=args.db_path, mode=args.mode, media_dir=args.media_dir)
    sync.run()

if __name__ == "__main__":
    main()

