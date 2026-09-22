import http.cookiejar
import json
import logging
import re
import ssl
import time
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

from models import Category, ClassEntity, Level, Resource, Sublevel

logger = logging.getLogger("RebClient")

BASE_URL = "https://elearning.reb.rw"
INDEX_URL = f"{BASE_URL}/local/reblibrary/index.php"
AJAX_URL = f"{BASE_URL}/lib/ajax/service.php"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "application/json, text/javascript, */*; q=0.01",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
    "Referer": INDEX_URL,
    "Origin": BASE_URL,
}

def extract_sha256_hash_from_url(url: str) -> Optional[str]:
    """Extracts the 64-char SHA256 key from a download URL."""
    match = re.search(r'resources%2F([a-f0-9]{64})%2F|resources/([a-f0-9]{64})/', url)
    if match:
        return match.group(1) or match.group(2)
    return None

class RebClient:
    def __init__(self, request_delay: float = 0.5, max_retries: int = 3):
        self.request_delay = request_delay
        self.max_retries = max_retries
        self.sesskey: Optional[str] = None
        self.ctx = ssl.create_default_context()
        self.ctx.check_hostname = False
        self.ctx.verify_mode = ssl.CERT_NONE
        
        self.cookie_jar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(self.cookie_jar),
            urllib.request.HTTPSHandler(context=self.ctx)
        )
        self._cached_taxonomy: Optional[Tuple[List[Level], List[Sublevel], List[ClassEntity], List[Category]]] = None

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        pass

    def init_session_and_fetch_taxonomy(self) -> Tuple[List[Level], List[Sublevel], List[ClassEntity], List[Category]]:
        """
        Loads index.php to:
        1. Acquire MoodleSession cookie and sesskey.
        2. Parse data-levels, data-sublevels, data-classes, data-categories directly from DOM.
        """
        logger.info("Connecting to REB Library and acquiring session tokens [REDACTED]...")
        for attempt in range(1, self.max_retries + 1):
            try:
                time.sleep(self.request_delay)
                req = urllib.request.Request(INDEX_URL, headers={'User-Agent': HEADERS['User-Agent']})
                with self.opener.open(req, timeout=30) as resp:
                    if resp.status == 429:
                        logger.warning("HTTP 429 Too Many Requests. Backing off for 60 seconds...")
                        time.sleep(60)
                        continue
                    if resp.status != 200:
                        raise RuntimeError(f"Index page returned HTTP {resp.status}")

                    html = resp.read().decode('utf-8', errors='ignore')

                    # Extract sesskey safely
                    sesskey_match = re.search(r'"sesskey":"([^"]+)"', html)
                    if not sesskey_match:
                        raise ValueError("Failed to extract 'sesskey' from index.php HTML")

                    self.sesskey = sesskey_match.group(1)
                    logger.info("Session established successfully (Tokens: [REDACTED])")

                    # Parse taxonomy JSON embedded in DOM
                    m_levels = re.search(r'data-levels=[\'"](.*?)[\'"]\s+data-sublevels', html, re.DOTALL)
                    m_sublevels = re.search(r'data-sublevels=[\'"](.*?)[\'"]\s+data-classes', html, re.DOTALL)
                    m_classes = re.search(r'data-classes=[\'"](.*?)[\'"]\s+data-categories', html, re.DOTALL)
                    m_categories = re.search(r'data-categories=[\'"](.*?)[\'"]\s+data-is-admin', html, re.DOTALL)

                    levels_data = json.loads(m_levels.group(1)) if m_levels else []
                    sublevels_data = json.loads(m_sublevels.group(1)) if m_sublevels else []
                    classes_data = json.loads(m_classes.group(1)) if m_classes else []
                    categories_data = json.loads(m_categories.group(1)) if m_categories else []

                    levels = [Level(id=int(item['id']), level_name=item['level_name']) for item in levels_data]
                    sublevels = [Sublevel(id=int(item['id']), level_id=int(item['level_id']), sublevel_name=item['sublevel_name']) for item in sublevels_data]
                    classes = [ClassEntity(
                        id=int(item['id']),
                        sublevel_id=int(item['sublevel_id']),
                        class_name=item['class_name'],
                        class_code=item['class_code'],
                        level_id=int(item['level_id']) if item.get('level_id') else None,
                        level_name=item.get('level_name'),
                        sublevel_name=item.get('sublevel_name')
                    ) for item in classes_data]
                    categories = [Category(
                        id=int(item['id']),
                        category_name=item['category_name'],
                        parent_category_id=int(item['parent_category_id']) if item.get('parent_category_id') else None,
                        description=item.get('description')
                    ) for item in categories_data]

                    self._cached_taxonomy = (levels, sublevels, classes, categories)
                    logger.info(f"Parsed Taxonomy: {len(levels)} Levels, {len(sublevels)} Sublevels, {len(classes)} Classes, {len(categories)} Categories")
                    return self._cached_taxonomy

            except Exception as e:
                logger.warning(f"Session acquisition attempt {attempt}/{self.max_retries} failed: {e}")
                if attempt == self.max_retries:
                    raise
                time.sleep(2 ** attempt)

    def fetch_all_resources(self) -> List[Resource]:
        """Calls local_reblibrary_get_all_resources via Moodle AJAX."""
        if not self.sesskey:
            self.init_session_and_fetch_taxonomy()

        methodname = "local_reblibrary_get_all_resources"
        payload = [{"index": 0, "methodname": methodname, "args": {}}]
        data_bytes = json.dumps(payload).encode('utf-8')
        url = f"{AJAX_URL}?sesskey={self.sesskey}&info={methodname}"

        for attempt in range(1, self.max_retries + 1):
            try:
                time.sleep(self.request_delay)
                req = urllib.request.Request(url, data=data_bytes, headers=HEADERS, method='POST')
                with self.opener.open(req, timeout=30) as resp:
                    if resp.status == 429:
                        logger.warning("HTTP 429 Rate Limit. Backing off for 60s...")
                        time.sleep(60)
                        continue
                    if resp.status != 200:
                        raise RuntimeError(f"HTTP {resp.status} on {methodname}")

                    raw_json = resp.read().decode('utf-8', errors='ignore')
                    data = json.loads(raw_json)
                    item = data[0]
                    if item.get("error"):
                        errcode = item.get("exception", {}).get("errorcode")
                        if errcode == "servicerequireslogin":
                            logger.info("Session expired, refreshing session...")
                            self.init_session_and_fetch_taxonomy()
                            url = f"{AJAX_URL}?sesskey={self.sesskey}&info={methodname}"
                            continue
                        raise RuntimeError(f"Moodle error: {item.get('exception')}")

                    raw_resources = item.get("data", [])
                    if isinstance(raw_resources, str):
                        raw_resources = json.loads(raw_resources)

                    resources = []
                    for r in raw_resources:
                        class_ids = [int(cid) for cid in r.get("class_ids", []) if str(cid).isdigit()]
                        category_ids = [int(cat) for cat in r.get("category_ids", []) if str(cat).isdigit()]
                        file_url = r.get("file_url", "")
                        content_hash = extract_sha256_hash_from_url(file_url)

                        res_obj = Resource(
                            id=int(r["id"]),
                            title=r.get("title", "").strip(),
                            isbn=r.get("isbn") or "",
                            author_id=int(r["author_id"]) if r.get("author_id") else 1,
                            author_name=r.get("author_name") or "Rwanda Basic Education Board (REB)",
                            description=r.get("description") or "",
                            file_url=file_url,
                            cover_image_url=r.get("cover_image_url") or "",
                            created_at=int(r["created_at"]) if r.get("created_at") else None,
                            class_ids=class_ids,
                            category_ids=category_ids,
                            content_hash=content_hash,
                            is_active=True
                        )
                        resources.append(res_obj)

                    logger.info(f"Successfully fetched {len(resources)} resources via AJAX")
                    return resources

            except Exception as e:
                logger.warning(f"Fetch resources attempt {attempt}/{self.max_retries} failed: {e}")
                if attempt == self.max_retries:
                    raise
                time.sleep(2 ** attempt)

    def download_file_chunked(self, url: str, target_path: str) -> bool:
        """Downloads a resource or cover image with streaming chunks (Mode B only)."""
        try:
            time.sleep(self.request_delay)
            req = urllib.request.Request(url, headers={'User-Agent': HEADERS['User-Agent']})
            with urllib.request.urlopen(req, context=self.ctx, timeout=60) as resp:
                if resp.status != 200:
                    logger.error(f"Download failed with HTTP {resp.status} for {url}")
                    return False
                with open(target_path, "wb") as f:
                    while True:
                        chunk = resp.read(65536)
                        if not chunk:
                            break
                        f.write(chunk)
            return True
        except Exception as e:
            logger.error(f"Exception during file download: {e}")
            return False

