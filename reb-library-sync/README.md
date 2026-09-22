# REB Library Sync (`reb-library-sync`)

A production-ready Python synchronization client and local metadata store for the **Rwanda Basic Education Board (REB) E-Learning Library** (`https://elearning.reb.rw/local/reblibrary/index.php`).

---

## Features
- **Zero Third-Party Dependencies Required**: Built using Python 3 standard library (`urllib.request`, `http.cookiejar`, `sqlite3`, `dataclasses`).
- **Automated Session Handshake**: Fetches `index.php` to acquire `MoodleSession` cookie and `sesskey` token automatically.
- **Redacted Logging**: Protects sensitive session tokens and headers (all tokens logged as `[REDACTED]`).
- **Resilient Retry Policy**: Exponential backoff with graceful handling for HTTP 429 (Rate Limits).
- **Two Operating Modes**:
  - **Mode A (`catalogue`)**: Default. Syncs metadata and remote download URLs into SQLite without downloading 20MB+ PDF files.
  - **Mode B (`mirror`)**: Optional. Downloads PDF files and cover images into `data/media/` for offline caching with explicit licensing notices.
- **Change Detection & Soft Deletion**: Detects modified resources via deterministic SHA-256 record hashing and marks removed items as `is_active = 0`.

---

## Directory Structure
```
reb-library-sync/
├── data/
│   ├── library.db          # SQLite Database
│   └── media/              # (Optional) Mirrored PDFs and covers
├── src/
│   ├── client.py           # REB API client & session manager
│   ├── filters.py          # Query & filtering engine
│   ├── models.py           # Dataclasses & SQLite DDL
│   └── sync.py             # CLI runner & sync pipeline
├── requirements.txt
└── README.md
```

---

## Quickstart

### 1. Run Metadata Synchronization (Mode A - Catalogue)
```bash
cd reb-library-sync
python3 src/sync.py --mode catalogue --db-path data/library.db
```

### 2. Run with File Mirroring (Mode B - Mirror)
> **Note**: Requires explicit authorization or licensing before redistributing educational assets.
```bash
python3 src/sync.py --mode mirror --db-path data/library.db --media-dir data/media
```

---

## Database Queries & Examples

### Query Resources with Grade & Category
```sql
SELECT 
    r.id,
    r.title,
    c.class_code,
    c.class_name,
    cat.category_name,
    r.file_url
FROM reb_resources r
LEFT JOIN reb_resource_classes rc ON r.id = rc.resource_id
LEFT JOIN reb_classes c ON rc.class_id = c.id
LEFT JOIN reb_resource_categories rcat ON r.id = rcat.resource_id
LEFT JOIN reb_categories cat ON rcat.category_id = cat.id
WHERE r.is_active = 1
ORDER BY c.id, r.title;
```

### Search Books by Title or Category
```sql
SELECT id, title, author_name, file_url 
FROM reb_resources 
WHERE title LIKE '%Mathematics%' AND is_active = 1;
```

