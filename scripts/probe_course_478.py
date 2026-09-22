import urllib.request
import urllib.parse
import json
import re
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

headers = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
}

def fetch_url(url):
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=15) as resp:
            return resp.getcode(), resp.read().decode('utf-8', errors='ignore'), resp.geturl()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', errors='ignore'), url
    except Exception as e:
        return 0, str(e), url

print("Testing course 478...")
code, html, final_url = fetch_url('https://elearning.reb.rw/course/view.php?id=478')
print(f"Course 478: HTTP {code}, Final URL: {final_url}, HTML length: {len(html)}")

title_match = re.search(r'<title>(.*?)</title>', html, re.IGNORECASE)
print(f"Title: {title_match.group(1) if title_match else 'No title'}")

# Check course heading
h1_match = re.search(r'<h1[^>]*>(.*?)</h1>', html, re.IGNORECASE | re.DOTALL)
if h1_match:
    print(f"H1: {re.sub('<[^<]+?>', '', h1_match.group(1)).strip()}")

# Check for sesskey and Moodle config
sesskey_match = re.search(r'"sesskey":"([^"]+)"', html)
print(f"Sesskey found: {sesskey_match.group(1) if sesskey_match else 'No sesskey'}")

# Check for core_courseformat_get_state or M.cfg
mcfg_match = re.search(r'M\.cfg\s*=\s*(\{.*?\});', html)
if mcfg_match:
    print(f"M.cfg found (len {len(mcfg_match.group(1))})")

# Check course index
print("\nTesting course index...")
code_idx, html_idx, final_url_idx = fetch_url('https://elearning.reb.rw/course/index.php')
print(f"Course Index: HTTP {code_idx}, Final URL: {final_url_idx}, HTML length: {len(html_idx)}")
title_idx = re.search(r'<title>(.*?)</title>', html_idx, re.IGNORECASE)
print(f"Index Title: {title_idx.group(1) if title_idx else 'No title'}")

