import re
from typing import Dict, List, Optional
from models import Category, ClassEntity, Level, Resource, Sublevel

def compute_record_hash(res: Resource) -> str:
    """Computes a deterministic hash to detect metadata changes."""
    import hashlib
    raw = f"{res.id}|{res.title}|{res.isbn}|{res.file_url}|{res.cover_image_url}|{sorted(res.class_ids)}|{sorted(res.category_ids)}"
    return hashlib.sha256(raw.encode('utf-8')).hexdigest()

class LibraryQueryEngine:
    def __init__(self, levels: List[Level], sublevels: List[Sublevel], classes: List[ClassEntity], categories: List[Category], resources: List[Resource]):
        self.levels = levels
        self.sublevels = sublevels
        self.classes = classes
        self.categories = categories
        self.resources = resources
        
        self.class_by_id = {c.id: c for c in classes}
        self.class_by_code = {c.class_code.lower(): c for c in classes}
        self.level_by_id = {l.id: l for l in levels}
        self.level_by_name = {l.level_name.lower(): l for l in levels}
        self.cat_by_id = {c.id: c for c in categories}
        self.cat_by_name = {c.category_name.lower(): c for c in categories}

    def filter(
        self,
        query: Optional[str] = None,
        class_filter: Optional[str] = None,
        level_filter: Optional[str] = None,
        category_filter: Optional[str] = None,
    ) -> List[Resource]:
        """
        Executes multi-criteria filtering matching the verified REB library logic.
        """
        matched = self.resources

        # 1. Full text search on title / author / isbn
        if query:
            q_norm = query.strip().lower()
            matched = [
                r for r in matched
                if q_norm in r.title.lower()
                or (r.author_name and q_norm in r.author_name.lower())
                or (r.isbn and q_norm in r.isbn.lower())
            ]

        # 2. Level filter (e.g. 'secondary', 'primary', or level ID)
        if level_filter:
            lvl_str = str(level_filter).strip().lower()
            target_level_id = None
            if lvl_str.isdigit():
                target_level_id = int(lvl_str)
            elif lvl_str in self.level_by_name:
                target_level_id = self.level_by_name[lvl_str].id

            if target_level_id:
                # Find all classes that belong to this level
                valid_class_ids = {c.id for c in self.classes if c.level_id == target_level_id}
                matched = [r for r in matched if any(cid in valid_class_ids for cid in r.class_ids)]

        # 3. Class filter (e.g. 'P2', 'S4', or class ID)
        if class_filter:
            cls_str = str(class_filter).strip().lower()
            target_class_id = None
            if cls_str.isdigit():
                target_class_id = int(cls_str)
            elif cls_str in self.class_by_code:
                target_class_id = self.class_by_code[cls_str].id

            if target_class_id:
                matched = [r for r in matched if target_class_id in r.class_ids]

        # 4. Category filter (e.g. 'mathematics', 'physics', or category ID)
        if category_filter:
            cat_str = str(category_filter).strip().lower()
            target_cat_id = None
            if cat_str.isdigit():
                target_cat_id = int(cat_str)
            elif cat_str in self.cat_by_name:
                target_cat_id = self.cat_by_name[cat_str].id

            if target_cat_id:
                matched = [r for r in matched if target_cat_id in r.category_ids]

        return matched

