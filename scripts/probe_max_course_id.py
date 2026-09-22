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
        with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            final_url = resp.geturl()
            if 'login' in final_url or 'login' in html[:500]:
                return cid, 'LOGIN', '', ''
            m_t = re.search(r'<title>(.*?)</title>', html, re.I)
            title = m_t.group(1).strip() if m_t else ''
            m_cat = re.search(r'category-(\d+)', html)
            cat = m_cat.group(1) if m_cat else ''
            if 'error' in title.lower() or 'not found' in title.lower() or 'invalid' in title.lower():
                return cid, 'INVALID', title, cat
            return cid, 'VALID', title, cat
    except urllib.error.HTTPError as e:
        return cid, f'HTTP_{e.code}', '', ''
    except Exception as e:
        return cid, 'ERROR', str(e), ''

test_ids = [2000, 2100, 2200, 2300, 2400, 2500, 2600, 2700, 2800, 2900, 3000, 3500, 4000, 5000, 10000]

with ThreadPoolExecutor(max_workers=15) as executor:
    futures = {executor.submit(check_course, cid): cid for cid in test_ids}
    for f in as_completed(futures):
        cid, status, title, cat = f.result()
        print(f"Course {cid}: {status} | {title[:40]}")

