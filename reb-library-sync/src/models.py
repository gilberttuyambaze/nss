import sqlite3
from typing import List, Optional, Dict, Any
from dataclasses import dataclass, field

# SQLite DDL Schema
SQL_SCHEMA = """
CREATE TABLE IF NOT EXISTS reb_levels (
    id INTEGER PRIMARY KEY,
    level_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reb_sublevels (
    id INTEGER PRIMARY KEY,
    level_id INTEGER NOT NULL,
    sublevel_name TEXT NOT NULL,
    FOREIGN KEY (level_id) REFERENCES reb_levels(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reb_classes (
    id INTEGER PRIMARY KEY,
    sublevel_id INTEGER NOT NULL,
    class_name TEXT NOT NULL,
    class_code TEXT NOT NULL,
    FOREIGN KEY (sublevel_id) REFERENCES reb_sublevels(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reb_categories (
    id INTEGER PRIMARY KEY,
    category_name TEXT NOT NULL,
    parent_category_id INTEGER,
    description TEXT,
    FOREIGN KEY (parent_category_id) REFERENCES reb_categories(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reb_authors (
    id INTEGER PRIMARY KEY,
    author_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reb_resources (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    isbn TEXT,
    author_id INTEGER,
    author_name TEXT,
    description TEXT,
    file_url TEXT NOT NULL,
    cover_image_url TEXT,
    content_hash TEXT,
    local_file_path TEXT,
    local_cover_path TEXT,
    is_active INTEGER DEFAULT 1,
    created_at_remote INTEGER,
    last_synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    record_hash TEXT NOT NULL,
    FOREIGN KEY (author_id) REFERENCES reb_authors(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reb_resource_classes (
    resource_id INTEGER NOT NULL,
    class_id INTEGER NOT NULL,
    PRIMARY KEY (resource_id, class_id),
    FOREIGN KEY (resource_id) REFERENCES reb_resources(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES reb_classes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reb_resource_categories (
    resource_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    PRIMARY KEY (resource_id, category_id),
    FOREIGN KEY (resource_id) REFERENCES reb_resources(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES reb_categories(id) ON DELETE CASCADE
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_res_title ON reb_resources(title);
CREATE INDEX IF NOT EXISTS idx_res_active ON reb_resources(is_active);
CREATE INDEX IF NOT EXISTS idx_res_cls_class ON reb_resource_classes(class_id);
CREATE INDEX IF NOT EXISTS idx_res_cat_category ON reb_resource_categories(category_id);

-- Search ingestion manifest. The source hash is derived from the actual PDF,
-- so re-runs do not extract or index a document unless its content changes.
CREATE TABLE IF NOT EXISTS search_ingestion_state (
    resource_id INTEGER PRIMARY KEY,
    source_hash TEXT NOT NULL,
    indexed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    page_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    error_message TEXT,
    FOREIGN KEY (resource_id) REFERENCES reb_resources(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_search_ingestion_status ON search_ingestion_state(status);
"""

def init_db(db_path: str = "data/library.db") -> sqlite3.Connection:
    conn = sqlite3.connect(db_path)
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.executescript(SQL_SCHEMA)
    conn.commit()
    return conn

# Domain Data Models (Zero external dependencies)
@dataclass
class Level:
    id: int
    level_name: str

@dataclass
class Sublevel:
    id: int
    level_id: int
    sublevel_name: str

@dataclass
class ClassEntity:
    id: int
    sublevel_id: int
    class_name: str
    class_code: str
    level_id: Optional[int] = None
    level_name: Optional[str] = None
    sublevel_name: Optional[str] = None

@dataclass
class Category:
    id: int
    category_name: str
    parent_category_id: Optional[int] = None
    description: Optional[str] = None

@dataclass
class Author:
    id: int
    author_name: str

@dataclass
class Resource:
    id: int
    title: str
    isbn: Optional[str] = ""
    author_id: Optional[int] = None
    author_name: Optional[str] = "Rwanda Basic Education Board (REB)"
    description: Optional[str] = ""
    file_url: str = ""
    cover_image_url: Optional[str] = ""
    created_at: Optional[int] = None
    class_ids: List[int] = field(default_factory=list)
    category_ids: List[int] = field(default_factory=list)
    record_hash: Optional[str] = None
    content_hash: Optional[str] = None
    is_active: bool = True
