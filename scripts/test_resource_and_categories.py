import urllib.request
import urllib.parse
import json
import re
import ssl
from bs4 import BeautifulSoup

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

headers = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
}

def fetch(url, post_data=None, custom_headers=None, follow_redirects=True):
    h = dict(headers)
    if custom_headers:
        h.update(custom_headers)
    data = post_data.encode('utf-8') if isinstance(post_data, str) else post_data
    
    # Custom redirect handler if we want to catch redirect location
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

# 1. Test resource 12755 redirect / file URL
print("--- 1. Testing mod/resource/view.php?id=12755 ---")
code, content, final_url, resp_headers = fetch('https://elearning.reb.rw/mod/resource/view.php?id=12755')
print(f"Resource 12755: HTTP {code}, Final URL: {final_url}")
print(f"Content-Type: {resp_headers.get('Content-Type')}, Content-Length: {resp_headers.get('Content-Length')}")
if 'pluginfile.php' in final_url:
    print(f"Direct pluginfile found: {final_url}")
else:
    # Check if html contains iframe or embed or link to pluginfile
    soup = BeautifulSoup(content, 'html.parser')
    res_obj = soup.find(['object', 'iframe', 'embed', 'a'], href=re.compile(r'pluginfile\.php')) or soup.find(['object', 'iframe', 'embed'], data=re.compile(r'pluginfile\.php')) or soup.find(['object', 'iframe', 'embed'], src=re.compile(r'pluginfile\.php'))
    if res_obj:
        print(f"Pluginfile embedded link: {res_obj}")
    else:
        links = soup.find_all('a', href=re.compile(r'pluginfile\.php'))
        print(f"Pluginfile links found in HTML: {[a.get('href') for a in links]}")

# 2. Check categories on /course/index.php
print("\n--- 2. Testing course index / categories ---")
code_cat, content_cat, final_url_cat, _ = fetch('https://elearning.reb.rw/course/index.php')
soup_cat = BeautifulSoup(content_cat, 'html.parser')
category_links = soup_cat.find_all('a', href=re.compile(r'/course/index\.php\?categoryid=\d+'))
print(f"Found {len(category_links)} category links on /course/index.php")
for a in category_links[:15]:
    print(f"  Category: {a.text.strip()} -> {a.get('href')}")

# 3. Check if courses are listed on index or category pages
courses_links = soup_cat.find_all('a', href=re.compile(r'/course/view\.php\?id=\d+'))
print(f"Found {len(courses_links)} course links on /course/index.php")
for a in courses_links[:10]:
    print(f"  Course: {a.text.strip()} -> {a.get('href')}")

# 4. Check core_course_get_courses or core_course_get_categories AJAX web service
code_sess, html_sess, _, resp_h = fetch('https://elearning.reb.rw/')
m_sess = re.search(r'"sesskey":"([^"]+)"', html_sess)
sesskey = m_sess.group(1) if m_sess else ''
cookie_h = resp_h.get('Set-Cookie', '')
m_cookie = re.search(r'MoodleSession=([^;]+)', cookie_h)
session = m_cookie.group(1) if m_cookie else ''

if sesskey:
    print(f"\n--- 3. Testing AJAX core_course_get_categories / core_course_get_courses ---")
    ajax_url = f"https://elearning.reb.rw/lib/ajax/service.php?sesskey={sesskey}&info=core_course_get_categories"
    payload = json.dumps([{
        "index": 0,
        "methodname": "core_course_get_categories",
        "args": {}
    }])
    code_ajax, ajax_resp, _, _ = fetch(ajax_url, post_data=payload, custom_headers={'Content-Type': 'application/json', 'Cookie': f'MoodleSession={session}'})
    print(f"core_course_get_categories: HTTP {code_ajax}")
    try:
        data = json.loads(ajax_resp)
        print(f"Categories returned: {len(data[0]['data']) if isinstance(data, list) and len(data) > 0 and 'data' in data[0] else data}")
    except Exception as e:
        print(f"AJAX resp: {ajax_resp[:200]}")

