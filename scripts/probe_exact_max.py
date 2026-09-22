import urllib.request
import re
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
headers = {'User-Agent': 'Mozilla/5.0'}

for cid in range(2530, 2545):
    url = f'https://elearning.reb.rw/course/view.php?id={cid}'
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=5) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            m = re.search(r'<title>(.*?)</title>', html, re.I)
            t = m.group(1).strip() if m else ''
            print(f"ID {cid}: HTTP {resp.getcode()} | {t}")
    except urllib.error.HTTPError as e:
        print(f"ID {cid}: HTTP {e.code}")
    except Exception as e:
        print(f"ID {cid}: {e}")

