import json
import sqlite3
import os

db_path = "/home/gilbert/Documents/Project/nss/reb-library-sync/data/library.db"
conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row

cursor = conn.cursor()

# 1. Fetch Taxonomy
levels = [dict(r) for r in cursor.execute("SELECT * FROM reb_levels ORDER BY id").fetchall()]
sublevels = [dict(r) for r in cursor.execute("SELECT * FROM reb_sublevels ORDER BY id").fetchall()]
classes = [dict(r) for r in cursor.execute("SELECT * FROM reb_classes ORDER BY id").fetchall()]
categories = [dict(r) for r in cursor.execute("SELECT * FROM reb_categories ORDER BY id").fetchall()]

class_map = {c["id"]: c for c in classes}
sublevel_map = {s["id"]: s for s in sublevels}
level_map = {l["id"]: l for l in levels}
cat_map = {c["id"]: c for c in categories}

# Enrich classes with level & sublevel names
for c in classes:
    s = sublevel_map.get(c["sublevel_id"])
    if s:
        c["sublevel_name"] = s["sublevel_name"]
        l = level_map.get(s["level_id"])
        if l:
            c["level_id"] = l["id"]
            c["level_name"] = l["level_name"]

# 2. Fetch Resources with relations
resources_raw = [dict(r) for r in cursor.execute("SELECT * FROM reb_resources WHERE is_active = 1 ORDER BY id DESC").fetchall()]

normalized_books = []

for r in resources_raw:
    rid = r["id"]
    # Get classes
    cls_rows = cursor.execute("SELECT class_id FROM reb_resource_classes WHERE resource_id = ?", (rid,)).fetchall()
    class_ids = [row[0] for row in cls_rows]
    
    # Get categories
    cat_rows = cursor.execute("SELECT category_id FROM reb_resource_categories WHERE resource_id = ?", (rid,)).fetchall()
    category_ids = [row[0] for row in cat_rows]

    class_objs = [class_map[cid] for cid in class_ids if cid in class_map]
    cat_objs = [cat_map[cid] for cid in category_ids if cid in cat_map]

    class_names = [c["class_name"] for c in class_objs]
    class_codes = [c["class_code"] for c in class_objs]
    level_names = list(set(c.get("level_name") for c in class_objs if c.get("level_name")))
    sublevel_names = list(set(c.get("sublevel_name") for c in class_objs if c.get("sublevel_name")))
    category_names = [c["category_name"] for c in cat_objs]

    # Primary Subject
    if category_names:
        primary_subject = category_names[0]
    else:
        title_lower = r["title"].lower()
        if "math" in title_lower or "imibare" in title_lower: primary_subject = "Mathematics"
        elif "physic" in title_lower: primary_subject = "Physics"
        elif "chem" in title_lower: primary_subject = "Chemistry"
        elif "bio" in title_lower: primary_subject = "Biology"
        elif "english" in title_lower: primary_subject = "English"
        elif "kinyarwanda" in title_lower: primary_subject = "Kinyarwanda"
        elif "french" in title_lower: primary_subject = "French"
        elif "geograph" in title_lower: primary_subject = "Geography"
        elif "history" in title_lower: primary_subject = "History"
        elif "ict" in title_lower or "itumanaho" in title_lower: primary_subject = "ICT"
        else: primary_subject = "General Curriculum"

    # Education levels for NSS Library types
    nss_levels = []
    for code in class_codes:
        if code in ["S1", "S2", "S3", "S4", "S5", "S6"]:
            nss_levels.append(f"Senior {code[1]}")
    if not nss_levels:
        nss_levels = ["General"]

    book_entry = {
        "id": f"reb-{rid}",
        "reb_id": rid,
        "title": r["title"].strip(),
        "isbn": r["isbn"] or "",
        "author_id": r["author_id"] or 1,
        "author_name": r["author_name"] or "Rwanda Basic Education Board (REB)",
        "description": r["description"] or f"Official Rwanda Basic Education Board curriculum textbook for {', '.join(class_names) if class_names else 'curriculum study'}.",
        "file_url": r["file_url"],
        "cover_image_url": r["cover_image_url"] or "",
        "class_ids": class_ids,
        "class_names": class_names,
        "class_codes": class_codes,
        "category_ids": category_ids,
        "category_names": category_names,
        "levels": level_names if level_names else ["General"],
        "sublevels": sublevel_names,
        "nss_levels": nss_levels,
        "subject": primary_subject,
        "resourceType": "textbook",
        "digitalAccess": "open_access",
        "availability": "available",
        "rating": 4.9,
        "language": "Kinyarwanda" if any(k in r["title"].lower() for k in ["kinyarwanda", "ubugeni", "ibonezabuzima", "ibidukikije", "imibare", "amatungo", "ngewe"]) else "French" if "french" in r["title"].lower() else "English",
        "source": "Rwanda Basic Education Board (REB)",
        "created_at": r["created_at_remote"],
        "is_active": True,
    }
    normalized_books.append(book_entry)

os.makedirs("/home/gilbert/Documents/Project/nss/src/data", exist_ok=True)

with open("/home/gilbert/Documents/Project/nss/src/data/rebBooks.json", "w") as f:
    json.dump(normalized_books, f, indent=2)

with open("/home/gilbert/Documents/Project/nss/src/data/rebTaxonomy.json", "w") as f:
    json.dump({
        "levels": levels,
        "sublevels": sublevels,
        "classes": classes,
        "categories": categories,
        "total_books": len(normalized_books),
    }, f, indent=2)

print(f"Saved {len(normalized_books)} normalized REB books to src/data/rebBooks.json")
print("Saved taxonomy to src/data/rebTaxonomy.json")

