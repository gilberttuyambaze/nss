import urllib.request
import urllib.parse
import json
import re
import ssl
from concurrent.futures import ThreadPoolExecutor, as_completed

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

headers = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
}

def check_course(cid):
    url = f'https://elearning.reb.rw/course/view.php?id={cid}'
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=12) as resp:
            code = resp.getcode()
            final_url = resp.geturl()
            html = resp.read().decode('utf-8', errors='ignore')
            if 'login' in final_url or 'login' in html[:500]:
                return cid, 'LOGIN', '', '', final_url
            m_t = re.search(r'<title>(.*?)</title>', html, re.I)
            title = m_t.group(1).strip() if m_t else ''
            m_h1 = re.search(r'<h1[^>]*>(.*?)</h1>', html, re.I | re.DOTALL)
            h1 = re.sub(r'<[^>]+>', '', m_h1.group(1)).strip() if m_h1 else ''
            m_cat = re.search(r'category-(\d+)', html)
            cat = m_cat.group(1) if m_cat else ''
            if 'error' in title.lower() or 'not found' in title.lower() or 'invalid' in title.lower():
                return cid, 'INVALID', title, cat, final_url
            return cid, 'VALID', h1 or title, cat, final_url
    except urllib.error.HTTPError as e:
        return cid, f'HTTP_{e.code}', '', '', url
    except Exception as e:
        return cid, 'ERROR', str(e), '', url

print("Probing coarse range across IDs 1 to 2000 in steps of 25...")
sample_ids = list(range(1, 2000, 25))
results = {}

with ThreadPoolExecutor(max_workers=20) as executor:
    futures = {executor.submit(check_course, cid): cid for cid in sample_ids}
    for f in as_completed(futures):
        cid, status, title, cat, url = f.result()
        results[cid] = (status, title, cat)

for cid in sorted(results.keys()):
    status, title, cat = results[cid]
    if status == 'VALID':
        print(f"ID {cid:4d}: VALID | Cat {cat} | Title: {title}")
    elif status == 'LOGIN':
        print(f"ID {cid:4d}: LOGIN REQUIRED")

# Check highest course ID by testing 1500 to 2000 more densely
print("\nChecking IDs 1500 to 1800...")
sample_high = list(range(1500, 1800, 10))
with ThreadPoolExecutor(max_workers=20) as executor:
    futures = {executor.submit(check_course, cid): cid for cid in sample_high}
    for f in as_completed(futures):
        cid, status, title, cat, url = f.result()
        if status in ('VALID', 'LOGIN'):
            print(f"High ID {cid:4d}: {status} | Cat {cat} | Title: {title}")

