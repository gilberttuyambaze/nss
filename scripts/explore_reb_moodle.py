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

def fetch_url(url, post_data=None, custom_headers=None):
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

def get_session_and_sesskey():
    # Fetch course 478 to get MoodleSession and sesskey
    code, html, final_url, resp_headers = fetch_url('https://elearning.reb.rw/course/view.php?id=478')
    cookie_header = resp_headers.get('Set-Cookie', '')
    moodle_session = ''
    m = re.search(r'MoodleSession=([^;]+)', cookie_header)
    if m:
        moodle_session = m.group(1)
    
    sesskey = ''
    m2 = re.search(r'"sesskey":"([^"]+)"', html)
    if m2:
        sesskey = m2.group(1)
        
    return moodle_session, sesskey, html

print("Initializing session...")
session, sesskey, html_478 = get_session_and_sesskey()
print(f"MoodleSession: {'FOUND' if session else 'NONE'}")
print(f"Sesskey: {'FOUND' if sesskey else 'NONE'}")

# Parse course 478 HTML
soup = BeautifulSoup(html_478, 'html.parser')
page_title = soup.find('title')
print(f"Course 478 Title: {page_title.text.strip() if page_title else 'N/A'}")
h1 = soup.find('h1')
print(f"Course 478 H1: {h1.text.strip() if h1 else 'N/A'}")

# Check breadcrumbs
breadcrumb = soup.find('nav', {'aria-label': re.compile(r'breadcrumb|navigation', re.I)}) or soup.find('ol', class_='breadcrumb')
if breadcrumb:
    items = [li.text.strip() for li in breadcrumb.find_all(['li', 'a']) if li.text.strip()]
    print(f"Breadcrumb: {' > '.join(items)}")

# Check category
cat_link = soup.find('a', href=re.compile(r'/course/index\.php\?categoryid=\d+'))
if cat_link:
    print(f"Category link: {cat_link.get('href')} -> {cat_link.text.strip()}")

# Test core_courseformat_get_state AJAX
if sesskey:
    ajax_url = f"https://elearning.reb.rw/lib/ajax/service.php?sesskey={sesskey}&info=core_courseformat_get_state"
    payload = json.dumps([{
        "index": 0,
        "methodname": "core_courseformat_get_state",
        "args": {
            "courseid": 478
        }
    }])
    code, ajax_resp, _, _ = fetch_url(
        ajax_url, 
        post_data=payload, 
        custom_headers={
            'Content-Type': 'application/json',
            'Cookie': f'MoodleSession={session}' if session else ''
        }
    )
    print(f"\nAJAX core_courseformat_get_state (id 478): HTTP {code}")
    try:
        data = json.loads(ajax_resp)
        if isinstance(data, list) and len(data) > 0 and 'data' in data[0]:
            state_data = json.loads(data[0]['data'])
            print("AJAX State returned keys:", list(state_data.keys()))
            if 'course' in state_data:
                print("Course in state:", state_data['course'])
            if 'section' in state_data:
                print(f"Sections count in state: {len(state_data['section'])}")
            if 'cm' in state_data:
                print(f"Course modules (cm) count: {len(state_data['cm'])}")
                print("Sample cm:", state_data['cm'][:3] if len(state_data['cm']) > 0 else [])
        else:
            print("AJAX raw response:", ajax_resp[:300])
    except Exception as e:
        print(f"Error parsing AJAX state: {e}")
        print("Raw AJAX resp:", ajax_resp[:300])

