import urllib.request
import urllib.parse
import json
import re
import ssl
import sys
import time
from bs4 import BeautifulSoup

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

headers = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
}

def fetch(url, post_data=None, custom_headers=None):
    h = dict(headers)
    if custom_headers:
        h.update(custom_headers)
    data = post_data.encode('utf-8') if isinstance(post_data, str) else post_data
    req = urllib.request.Request(url, data=data, headers=h)
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=20) as resp:
            content = resp.read().decode('utf-8', errors='ignore')
            return resp.getcode(), content, resp.geturl(), resp.headers
    except urllib.error.HTTPError as e:
        content = e.read().decode('utf-8', errors='ignore')
        return e.code, content, url, e.headers
    except Exception as e:
        return 0, str(e), url, {}

# 1. Let's inspect category 32 (Advanced Level) and its subcategories
print("=== Inspecting Category 32 (Advanced Level) ===")
code, html, final_url, _ = fetch('https://elearning.reb.rw/course/index.php?categoryid=32')
soup = BeautifulSoup(html, 'html.parser')

subcats = soup.find_all('a', href=re.compile(r'/course/index\.php\?categoryid=\d+'))
print(f"Subcategories found in cat 32: {len(subcats)}")
for a in subcats:
    print(f"  Subcat: {a.text.strip()} -> {a.get('href')}")

courses = soup.find_all('a', href=re.compile(r'/course/view\.php\?id=\d+'))
print(f"Courses directly listed in cat 32: {len(courses)}")
for a in courses:
    print(f"  Course: {a.text.strip()} -> {a.get('href')}")

# 2. Check all categories under Advanced Level (e.g. S4, S5, S6, Science, Humanities, etc.)
# Let's inspect each subcategory link
for a in subcats:
    href = a.get('href')
    m = re.search(r'categoryid=(\d+)', href)
    if not m or m.group(1) == '32':
        continue
    cat_id = m.group(1)
    cat_name = a.text.strip()
    c_code, c_html, _, _ = fetch(f'https://elearning.reb.rw/course/index.php?categoryid={cat_id}')
    c_soup = BeautifulSoup(c_html, 'html.parser')
    c_sub = c_soup.find_all('a', href=re.compile(r'/course/index\.php\?categoryid=\d+'))
    c_courses = c_soup.find_all('a', href=re.compile(r'/course/view\.php\?id=\d+'))
    print(f"\n--- Category {cat_id}: {cat_name} ---")
    print(f"  Nested subcats: {len(c_sub)}")
    for sub in c_sub:
        if f'categoryid={cat_id}' not in sub.get('href'):
            print(f"    Nested: {sub.text.strip()} -> {sub.get('href')}")
    print(f"  Courses found: {len(c_courses)}")
    for crs in c_courses:
        print(f"    Course: {crs.text.strip()} -> {crs.get('href')}")

# 3. Check what happens if we probe IDs around 478: 470 to 520
print("\n=== Probing course IDs 470 to 520 ===")
for cid in range(470, 521):
    url = f'https://elearning.reb.rw/course/view.php?id={cid}'
    res_code, res_html, res_url, _ = fetch(url)
    if res_code == 200:
        s = BeautifulSoup(res_html, 'html.parser')
        t = s.find('title')
        title_str = t.text.strip() if t else 'Unknown'
        # Check if it redirected to login or error
        if 'login' in res_url:
            print(f"Course {cid}: Login required ({title_str})")
        elif 'error' in title_str.lower() or 'not found' in title_str.lower() or 'invalid' in title_str.lower():
            print(f"Course {cid}: Error page ({title_str})")
        else:
            h1 = s.find('h1')
            h1_str = h1.text.strip() if h1 else ''
            # Check body classes for category
            body_tag = s.find('body')
            body_cls = body_tag.get('class', []) if body_tag else []
            cat_cls = [c for c in body_cls if 'category-' in c]
            print(f"Course {cid}: VALID! Title: {h1_str or title_str} | Cat: {cat_cls}")
    elif res_code == 303 or res_code == 302:
        print(f"Course {cid}: Redirected ({res_code}) -> {res_url}")
    elif res_code == 404:
        print(f"Course {cid}: 404 Not Found")
    else:
        print(f"Course {cid}: HTTP {res_code}")

