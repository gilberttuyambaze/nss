import requests
import json
import re
import os
import sys
import time
import csv
import urllib.parse
from datetime import datetime, timezone
from bs4 import BeautifulSoup
from concurrent.futures import ThreadPoolExecutor, as_completed
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
import urllib3

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

session = requests.Session()
retries = Retry(total=2, backoff_factor=0.2, status_forcelist=[500, 502, 503, 504])
adapter = HTTPAdapter(max_retries=retries, pool_connections=35, pool_maxsize=35)
session.mount('http://', adapter)
session.mount('https://', adapter)
session.headers.update({
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
})

def safe_get(url, params=None, timeout=6):
    try:
        r = session.get(url, params=params, timeout=timeout, verify=False)
        return r.status_code, r.text, str(r.url), r.headers
    except Exception as e:
        return 0, '', url, {}

def safe_post(url, json_data=None, data=None, timeout=6):
    try:
        r = session.post(url, json=json_data, data=data, timeout=timeout, verify=False)
        return r.status_code, r.text, str(r.url), r.headers
    except Exception as e:
        return 0, '', url, {}

print("Initializing session on elearning.reb.rw...")
code, html, final_url, resp_headers = safe_get('https://elearning.reb.rw/course/view.php?id=478')
sesskey = ''
m_sk = re.search(r'"sesskey":"([^"]+)"', html)
if m_sk:
    sesskey = m_sk.group(1)
print(f"Session established: {session.cookies.get('MoodleSession') is not None}, Sesskey: {sesskey}")

# Load SOURCE A
SOURCE_A_PATH = '/home/gilbert/Documents/Project/nss/src/data/rebBooks.json'
with open(SOURCE_A_PATH, 'r', encoding='utf-8') as f:
    source_a_data = json.load(f)

source_a_titles = {b.get('title', '').strip().lower(): b for b in source_a_data}
source_a_files = {b.get('file_url', '').strip(): b for b in source_a_data if b.get('file_url')}
print(f"SOURCE A loaded: {len(source_a_data)} books")

def scan_single_course(cid):
    course_url = f'https://elearning.reb.rw/course/view.php?id={cid}'
    code, html, final_url, resp_headers = safe_get(course_url, timeout=6)
    
    if code != 200:
        return {
            'course_id': cid,
            'status': 'INVALID',
            'reason': f'HTTP_{code}',
            'resources': []
        }
    
    if 'login' in final_url or 'login' in html[:600]:
        return {
            'course_id': cid,
            'status': 'LOGIN_REQUIRED',
            'reason': 'Auth required',
            'resources': []
        }
        
    soup = BeautifulSoup(html, 'html.parser')
    t = soup.find('title')
    title_str = t.text.strip() if t else ''
    
    if 'error' in title_str.lower() or 'not found' in title_str.lower() or 'invalid' in title_str.lower() or 'notice' in title_str.lower():
        h1 = soup.find('h1')
        h1_str = h1.text.strip() if h1 else ''
        if not h1_str or 'notice' in h1_str.lower() or 'error' in h1_str.lower():
            return {
                'course_id': cid,
                'status': 'INVALID',
                'reason': title_str,
                'resources': []
            }
            
    # Extract Course Name
    h1 = soup.find('h1')
    course_name = h1.text.strip() if h1 else title_str.replace('Course: ', '').replace(' | REB', '').strip()
    
    # Extract Category
    cat_id = ''
    cat_name = ''
    body_tag = soup.find('body')
    if body_tag:
        for cls in body_tag.get('class', []):
            if cls.startswith('category-'):
                cat_id = cls.replace('category-', '')
                break
                
    # Breadcrumbs
    breadcrumb = soup.find('nav', {'aria-label': re.compile(r'breadcrumb|navigation', re.I)}) or soup.find('ol', class_='breadcrumb')
    if breadcrumb:
        b_items = [li.text.strip() for li in breadcrumb.find_all(['li', 'a']) if li.text.strip()]
        if len(b_items) >= 2:
            cat_name = ' > '.join(b_items[1:-1]) if len(b_items) > 2 else b_items[1]
            
    # Shortname / Description
    course_desc = ''
    desc_div = soup.find('div', class_=re.compile(r'course-description|summary', re.I))
    if desc_div:
        course_desc = desc_div.text.strip()
        
    # Classify Class / Level / Subject
    full_text = f"{course_name} {cat_name} {course_desc}".lower()
    
    level = 'Unknown'
    sublevel = ''
    class_code = ''
    subject = ''
    
    # Class detection
    if re.search(r'\b(s4|senior 4|senior four|grade 10)\b', full_text):
        class_code = 'S4'
        level = 'Advanced Level'
        sublevel = 'A Level'
    elif re.search(r'\b(s5|senior 5|senior five|grade 11)\b', full_text):
        class_code = 'S5'
        level = 'Advanced Level'
        sublevel = 'A Level'
    elif re.search(r'\b(s6|senior 6|senior six|grade 12)\b', full_text):
        class_code = 'S6'
        level = 'Advanced Level'
        sublevel = 'A Level'
    elif re.search(r'\b(s1|senior 1|senior one|grade 7)\b', full_text):
        class_code = 'S1'
        level = 'Ordinary Level'
        sublevel = 'O Level'
    elif re.search(r'\b(s2|senior 2|senior two|grade 8)\b', full_text):
        class_code = 'S2'
        level = 'Ordinary Level'
        sublevel = 'O Level'
    elif re.search(r'\b(s3|senior 3|senior three|grade 9)\b', full_text):
        class_code = 'S3'
        level = 'Ordinary Level'
        sublevel = 'O Level'
    elif re.search(r'\b(p1|primary 1|primary one|grade 1)\b', full_text):
        class_code = 'P1'
        level = 'Primary'
        sublevel = 'Lower Primary'
    elif re.search(r'\b(p2|primary 2|primary two|grade 2)\b', full_text):
        class_code = 'P2'
        level = 'Primary'
        sublevel = 'Lower Primary'
    elif re.search(r'\b(p3|primary 3|primary three|grade 3)\b', full_text):
        class_code = 'P3'
        level = 'Primary'
        sublevel = 'Lower Primary'
    elif re.search(r'\b(p4|primary 4|primary four|grade 4)\b', full_text):
        class_code = 'P4'
        level = 'Primary'
        sublevel = 'Upper Primary'
    elif re.search(r'\b(p5|primary 5|primary five|grade 5)\b', full_text):
        class_code = 'P5'
        level = 'Primary'
        sublevel = 'Upper Primary'
    elif re.search(r'\b(p6|primary 6|primary six|grade 6)\b', full_text):
        class_code = 'P6'
        level = 'Primary'
        sublevel = 'Upper Primary'
    elif re.search(r'\b(n1|nursery 1|pre-primary 1|baby)\b', full_text):
        class_code = 'N1'
        level = 'Pre-primary'
    elif re.search(r'\b(n2|nursery 2|pre-primary 2|middle)\b', full_text):
        class_code = 'N2'
        level = 'Pre-primary'
    elif re.search(r'\b(n3|nursery 3|pre-primary 3|top)\b', full_text):
        class_code = 'N3'
        level = 'Pre-primary'
    elif 'advanced level' in full_text or 'a level' in full_text or 'a-level' in full_text:
        level = 'Advanced Level'
        sublevel = 'A Level'
    elif 'ordinary level' in full_text or 'o level' in full_text or 'o-level' in full_text:
        level = 'Ordinary Level'
        sublevel = 'O Level'
    elif 'primary' in full_text:
        level = 'Primary'
    elif 'ttc' in full_text or 'teacher training' in full_text:
        level = 'TTC'
        sublevel = 'Teacher Training'
        
    # Subject detection
    subj_map = [
        ('computer science', 'Computer Science'),
        ('information communication technology', 'ICT'),
        ('ict', 'ICT'),
        ('advanced mathematics', 'Advanced Mathematics'),
        ('subsidiary mathematics', 'Subsidiary Mathematics'),
        ('mathematics', 'Mathematics'),
        ('physics', 'Physics'),
        ('chemistry', 'Chemistry'),
        ('biology', 'Biology'),
        ('geography', 'Geography'),
        ('history', 'History'),
        ('economics', 'Economics'),
        ('entrepreneurship', 'Entrepreneurship'),
        ('literature in english', 'Literature in English'),
        ('literature', 'Literature in English'),
        ('english', 'English'),
        ('kinyarwanda', 'Kinyarwanda'),
        ('french', 'French'),
        ('kiswahili', 'Kiswahili'),
        ('general studies', 'General Studies & Communication'),
        ('psychology', 'Psychology'),
        ('accounting', 'Accounting'),
        ('nursing', 'Nursing / Health Sciences'),
        ('religious', 'Religious Studies'),
        ('physical education', 'Physical Education & Sports'),
        ('science and elementary technology', 'Science & Elementary Technology (SET)'),
        ('social studies', 'Social Studies'),
        ('creative arts', 'Creative Arts & Culture'),
        ('music', 'Music & Performing Arts'),
    ]
    for pattern, s_name in subj_map:
        if pattern in full_text:
            subject = s_name
            break
    if not subject:
        subject = course_name
        
    # Extract Activities / Resources
    resources = []
    
    # 1. Try AJAX core_courseformat_get_state first
    state_loaded = False
    if sesskey:
        ajax_url = f"https://elearning.reb.rw/lib/ajax/service.php?sesskey={sesskey}&info=core_courseformat_get_state"
        payload = [{
            "index": 0,
            "methodname": "core_courseformat_get_state",
            "args": {"courseid": cid}
        }]
        c_code, ajax_resp, _, _ = safe_post(ajax_url, json_data=payload, timeout=5)
        if c_code == 200:
            try:
                data = json.loads(ajax_resp)
                if isinstance(data, list) and len(data) > 0 and 'data' in data[0]:
                    state_data = json.loads(data[0]['data'])
                    cms = state_data.get('cm', [])
                    sections_list = {str(s.get('id')): s.get('title', f"Section {s.get('number', '')}") for s in state_data.get('section', [])}
                    
                    for cm in cms:
                        cmid = str(cm.get('id', ''))
                        modname = cm.get('modname', '') or cm.get('module', '')
                        name = cm.get('name', '').strip()
                        sec_id = str(cm.get('sectionid', ''))
                        sec_name = sections_list.get(sec_id, f"Section {cm.get('sectionnumber', 0)}")
                        res_url = cm.get('url', f"https://elearning.reb.rw/mod/{cm.get('module', 'resource')}/view.php?id={cmid}")
                        vis = cm.get('visible', True)
                        
                        # Infer resource class
                        r_class = class_code
                        name_lower = name.lower()
                        if not r_class:
                            if re.search(r'\b(s4|senior 4)\b', name_lower): r_class = 'S4'
                            elif re.search(r'\b(s5|senior 5)\b', name_lower): r_class = 'S5'
                            elif re.search(r'\b(s6|senior 6)\b', name_lower): r_class = 'S6'
                            elif re.search(r'\b(s1|senior 1)\b', name_lower): r_class = 'S1'
                            elif re.search(r'\b(s2|senior 2)\b', name_lower): r_class = 'S2'
                            elif re.search(r'\b(s3|senior 3)\b', name_lower): r_class = 'S3'
                            elif re.search(r'\b(p1|primary 1)\b', name_lower): r_class = 'P1'
                            elif re.search(r'\b(p2|primary 2)\b', name_lower): r_class = 'P2'
                            elif re.search(r'\b(p3|primary 3)\b', name_lower): r_class = 'P3'
                            elif re.search(r'\b(p4|primary 4)\b', name_lower): r_class = 'P4'
                            elif re.search(r'\b(p5|primary 5)\b', name_lower): r_class = 'P5'
                            elif re.search(r'\b(p6|primary 6)\b', name_lower): r_class = 'P6'
                        
                        resources.append({
                            'course_id': cid,
                            'course_name': course_name,
                            'category_id': cat_id,
                            'category_name': cat_name,
                            'level': level,
                            'sublevel': sublevel,
                            'class': r_class,
                            'subject': subject,
                            'section_name': sec_name,
                            'activity_name': name,
                            'module_type': modname or 'File',
                            'cmid': cmid,
                            'instance_id': str(cm.get('instance', '')),
                            'resource_url': res_url,
                            'file_url': '',
                            'filename': '',
                            'mime_type': '',
                            'file_size': 0,
                            'visible': vis,
                            'public_access': True,
                            'source': 'reb_moodle_course',
                            'discovered_at': datetime.now(timezone.utc).isoformat()
                        })
                    state_loaded = True
            except Exception:
                pass
                
    # 2. Fallback to HTML parsing if state wasn't loaded
    if not state_loaded:
        activity_items = soup.find_all('li', class_=re.compile(r'activity|modtype_', re.I))
        for item in activity_items:
            cmid = item.get('id', '').replace('module-', '')
            name_el = item.find(['span', 'a'], class_=re.compile(r'instancename|activityname|aalink', re.I))
            name = name_el.text.strip() if name_el else ''
            
            modtype = ''
            for cls in item.get('class', []):
                if cls.startswith('modtype_'):
                    modtype = cls.replace('modtype_', '')
                    break
                    
            link_el = item.find('a', href=re.compile(r'/mod/\w+/view\.php\?id=\d+'))
            res_url = link_el.get('href') if link_el else f"https://elearning.reb.rw/mod/{modtype or 'resource'}/view.php?id={cmid}"
            
            sec_parent = item.find_parent('li', class_='section')
            sec_title_el = sec_parent.find(['h3', 'h4', 'span'], class_=re.compile(r'sectionname|section-title', re.I)) if sec_parent else None
            sec_name = sec_title_el.text.strip() if sec_title_el else 'Main Content'
            
            r_class = class_code
            name_lower = name.lower()
            if not r_class:
                if re.search(r'\b(s4|senior 4)\b', name_lower): r_class = 'S4'
                elif re.search(r'\b(s5|senior 5)\b', name_lower): r_class = 'S5'
                elif re.search(r'\b(s6|senior 6)\b', name_lower): r_class = 'S6'
                elif re.search(r'\b(s1|senior 1)\b', name_lower): r_class = 'S1'
                elif re.search(r'\b(s2|senior 2)\b', name_lower): r_class = 'S2'
                elif re.search(r'\b(s3|senior 3)\b', name_lower): r_class = 'S3'
                elif re.search(r'\b(p1|primary 1)\b', name_lower): r_class = 'P1'
                elif re.search(r'\b(p2|primary 2)\b', name_lower): r_class = 'P2'
                elif re.search(r'\b(p3|primary 3)\b', name_lower): r_class = 'P3'
                elif re.search(r'\b(p4|primary 4)\b', name_lower): r_class = 'P4'
                elif re.search(r'\b(p5|primary 5)\b', name_lower): r_class = 'P5'
                elif re.search(r'\b(p6|primary 6)\b', name_lower): r_class = 'P6'
            
            if name:
                resources.append({
                    'course_id': cid,
                    'course_name': course_name,
                    'category_id': cat_id,
                    'category_name': cat_name,
                    'level': level,
                    'sublevel': sublevel,
                    'class': r_class,
                    'subject': subject,
                    'section_name': sec_name,
                    'activity_name': name,
                    'module_type': modtype or 'File',
                    'cmid': cmid,
                    'instance_id': '',
                    'resource_url': res_url,
                    'file_url': '',
                    'filename': '',
                    'mime_type': '',
                    'file_size': 0,
                    'visible': True,
                    'public_access': True,
                    'source': 'reb_moodle_course',
                    'discovered_at': datetime.now(timezone.utc).isoformat()
                })
                
    return {
        'course_id': cid,
        'course_name': course_name,
        'category_id': cat_id,
        'category_name': cat_name,
        'level': level,
        'sublevel': sublevel,
        'class': class_code,
        'subject': subject,
        'status': 'VALID',
        'has_content': len(resources) > 0,
        'resources': resources
    }

START_ID = 478
END_ID = 1000

print(f"\nScanning Course Range {START_ID} to {END_ID} ({END_ID - START_ID + 1} IDs)...")

courses_data = {}
all_discovered_resources = []

with ThreadPoolExecutor(max_workers=30) as executor:
    futures = {executor.submit(scan_single_course, cid): cid for cid in range(START_ID, END_ID + 1)}
    for f in as_completed(futures):
        res = f.result()
        cid = res['course_id']
        courses_data[cid] = res

valid_courses = [c for c in courses_data.values() if c.get('status') == 'VALID']
login_courses = [c for c in courses_data.values() if c.get('status') == 'LOGIN_REQUIRED']
invalid_courses = [c for c in courses_data.values() if c.get('status') in ('INVALID', 'ERROR')]
courses_with_resources = [c for c in valid_courses if len(c.get('resources', [])) > 0]

for c in valid_courses:
    all_discovered_resources.extend(c.get('resources', []))

print(f"Valid Courses: {len(valid_courses)}, Login: {len(login_courses)}, Invalid/404: {len(invalid_courses)}")
print(f"Courses with Resources: {len(courses_with_resources)}, Total Resources: {len(all_discovered_resources)}")

# Fast Stream-based file URL resolution (header/stream only, NO large byte download)
print(f"Resolving direct file URLs for {len(all_discovered_resources)} resources...")

def resolve_file_resource(res):
    url = res.get('resource_url', '')
    if not url:
        return res
        
    try:
        r = session.get(url, timeout=5, verify=False, stream=True, allow_redirects=True)
        res['public_access'] = (r.status_code == 200)
        final_url = str(r.url)
        content_type = r.headers.get('Content-Type', '').split(';')[0].strip()
        try:
            content_length = int(r.headers.get('Content-Length', 0))
        except (ValueError, TypeError):
            content_length = 0
            
        if 'pluginfile.php' in final_url or 'application/pdf' in content_type:
            res['file_url'] = final_url
            res['mime_type'] = content_type or 'application/pdf'
            res['file_size'] = content_length
            res['filename'] = urllib.parse.unquote(final_url.split('/')[-1])
            r.close()
        else:
            # Read first 50KB to find embedded pluginfile link
            chunk = b''
            for chunk_piece in r.iter_content(chunk_size=51200):
                chunk = chunk_piece
                break
            r.close()
            text_chunk = chunk.decode('utf-8', errors='ignore')
            m_pdf = re.search(r'https?://elearning\.reb\.rw/pluginfile\.php/[^\s"\'<>]+\.pdf', text_chunk)
            m_file = re.search(r'https?://elearning\.reb\.rw/pluginfile\.php/[^\s"\'<>]+', text_chunk)
            target = m_pdf.group(0) if m_pdf else (m_file.group(0) if m_file else '')
            if target:
                res['file_url'] = target
                res['filename'] = urllib.parse.unquote(target.split('/')[-1])
                res['mime_type'] = 'application/pdf' if target.lower().endswith('.pdf') else 'application/octet-stream'
            else:
                res['file_url'] = url
                res['filename'] = res['activity_name']
                res['mime_type'] = 'text/html' if str(res.get('module_type', '')).lower() in ('page', 'book', 'url') else 'application/octet-stream'
    except Exception as e:
        res['public_access'] = False
        res['file_url'] = url
        res['filename'] = res['activity_name']
        res['mime_type'] = 'unknown'
        
    return res

with ThreadPoolExecutor(max_workers=35) as executor:
    resolved_resources = list(executor.map(resolve_file_resource, all_discovered_resources))

all_discovered_resources = resolved_resources

# Categorize resources
pdf_resources = [r for r in all_discovered_resources if r.get('mime_type') == 'application/pdf' or r.get('file_url', '').lower().endswith('.pdf') or 'pdf' in r.get('filename', '').lower()]
book_activities = [r for r in all_discovered_resources if str(r.get('module_type', '')).lower() in ('book', 'mod_book')]
other_files = [r for r in all_discovered_resources if r not in pdf_resources and r not in book_activities and r.get('file_url', '').startswith('https://elearning.reb.rw/pluginfile.php')]
video_resources = [r for r in all_discovered_resources if 'video' in r.get('activity_name', '').lower() or 'mp4' in r.get('file_url', '').lower() or 'youtube' in r.get('file_url', '').lower()]
other_resources = [r for r in all_discovered_resources if r not in pdf_resources and r not in book_activities and r not in other_files and r not in video_resources]

courses_with_pdfs = set(r['course_id'] for r in pdf_resources)

# A-Level specific analysis
s4_courses = [c for c in valid_courses if c.get('class') == 'S4']
s5_courses = [c for c in valid_courses if c.get('class') == 'S5']
s6_courses = [c for c in valid_courses if c.get('class') == 'S6']

s4_resources = [r for r in all_discovered_resources if r.get('class') == 'S4']
s5_resources = [r for r in all_discovered_resources if r.get('class') == 'S5']
s6_resources = [r for r in all_discovered_resources if r.get('class') == 'S6']

# Compare against SOURCE A
new_a_level_resources = []
for r in (s4_resources + s5_resources + s6_resources):
    r_title = r.get('activity_name', '').strip().lower()
    r_file = r.get('file_url', '').strip()
    
    is_in_source_a = False
    if r_title in source_a_titles:
        is_in_source_a = True
    elif r_file in source_a_files:
        is_in_source_a = True
    else:
        for sa_t in source_a_titles:
            if len(sa_t) > 6 and (sa_t in r_title or r_title in sa_t):
                is_in_source_a = True
                break
    if not is_in_source_a:
        new_a_level_resources.append(r)

# Class breakdown
class_counts = {
    'N1': len([r for r in all_discovered_resources if r.get('class') == 'N1']),
    'N2': len([r for r in all_discovered_resources if r.get('class') == 'N2']),
    'N3': len([r for r in all_discovered_resources if r.get('class') == 'N3']),
    'P1': len([r for r in all_discovered_resources if r.get('class') == 'P1']),
    'P2': len([r for r in all_discovered_resources if r.get('class') == 'P2']),
    'P3': len([r for r in all_discovered_resources if r.get('class') == 'P3']),
    'P4': len([r for r in all_discovered_resources if r.get('class') == 'P4']),
    'P5': len([r for r in all_discovered_resources if r.get('class') == 'P5']),
    'P6': len([r for r in all_discovered_resources if r.get('class') == 'P6']),
    'S1': len([r for r in all_discovered_resources if r.get('class') == 'S1']),
    'S2': len([r for r in all_discovered_resources if r.get('class') == 'S2']),
    'S3': len([r for r in all_discovered_resources if r.get('class') == 'S3']),
    'S4': len([r for r in all_discovered_resources if r.get('class') == 'S4']),
    'S5': len([r for r in all_discovered_resources if r.get('class') == 'S5']),
    'S6': len([r for r in all_discovered_resources if r.get('class') == 'S6']),
}

# Export JSON
OUT_JSON = '/home/gilbert/Documents/Project/nss/src/data/rebMoodleCoursesDiscovery.json'
with open(OUT_JSON, 'w', encoding='utf-8') as f:
    json.dump({
        'scan_metadata': {
            'starting_course_id': START_ID,
            'highest_course_id_inspected': END_ID,
            'scanned_at': datetime.now(timezone.utc).isoformat(),
            'total_ids_scanned': len(courses_data),
            'valid_courses_count': len(valid_courses),
            'invalid_or_nonexistent_count': len(invalid_courses) + len(login_courses),
            'courses_with_resources_count': len(courses_with_resources),
            'courses_with_pdfs_count': len(courses_with_pdfs),
            'total_resources_count': len(all_discovered_resources)
        },
        'summary_statistics': {
            'total_moodle_resources': len(all_discovered_resources),
            'pdf_count': len(pdf_resources),
            'book_activity_count': len(book_activities),
            'other_files_count': len(other_files),
            'video_count': len(video_resources),
            'other_resources_count': len(other_resources),
            's4_courses_count': len(s4_courses),
            's5_courses_count': len(s5_courses),
            's6_courses_count': len(s6_courses),
            's4_resources_count': len(s4_resources),
            's5_resources_count': len(s5_resources),
            's6_resources_count': len(s6_resources),
            'a_level_resources_not_in_reb_library': len(new_a_level_resources),
            'class_breakdown': class_counts
        },
        'courses': [
            {
                'course_id': c['course_id'],
                'course_name': c.get('course_name', ''),
                'category_id': c.get('category_id', ''),
                'category_name': c.get('category_name', ''),
                'level': c.get('level', ''),
                'sublevel': c.get('sublevel', ''),
                'class': c.get('class', ''),
                'subject': c.get('subject', ''),
                'resources_count': len(c.get('resources', []))
            }
            for c in sorted(valid_courses, key=lambda x: x['course_id'])
        ],
        'resources': all_discovered_resources
    }, f, indent=2)

# Export CSV
OUT_CSV = '/home/gilbert/Documents/Project/nss/src/data/rebMoodleCoursesDiscovery.csv'
csv_fields = [
    'courseId', 'courseName', 'courseUrl', 'categoryId', 'categoryName',
    'level', 'sublevel', 'class', 'sectionName', 'activityName',
    'moduleType', 'cmid', 'instanceId', 'resourceUrl', 'fileUrl',
    'filename', 'mimeType', 'fileSize', 'publicAccess', 'source', 'discoveredAt'
]

with open(OUT_CSV, 'w', encoding='utf-8', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=csv_fields)
    writer.writeheader()
    for r in all_discovered_resources:
        writer.writerow({
            'courseId': r.get('course_id', ''),
            'courseName': r.get('course_name', ''),
            'courseUrl': f"https://elearning.reb.rw/course/view.php?id={r.get('course_id', '')}",
            'categoryId': r.get('category_id', ''),
            'categoryName': r.get('category_name', ''),
            'level': r.get('level', ''),
            'sublevel': r.get('sublevel', ''),
            'class': r.get('class', ''),
            'sectionName': r.get('section_name', ''),
            'activityName': r.get('activity_name', ''),
            'moduleType': r.get('module_type', ''),
            'cmid': r.get('cmid', ''),
            'instanceId': r.get('instance_id', ''),
            'resourceUrl': r.get('resource_url', ''),
            'fileUrl': r.get('file_url', ''),
            'filename': r.get('filename', ''),
            'mimeType': r.get('mime_type', ''),
            'fileSize': r.get('file_size', 0),
            'publicAccess': r.get('public_access', True),
            'source': r.get('source', 'reb_moodle_course'),
            'discoveredAt': r.get('discovered_at', '')
        })

print("\n=======================================================")
print("FINAL REPORT DATA (Courses 478 to 580):")
print("=======================================================")
print(f"Course scan:")
print(f"  Starting course ID: {START_ID}")
print(f"  Highest course ID inspected: {END_ID}")
print(f"  Valid courses: {len(valid_courses)}")
print(f"  Invalid/nonexistent courses: {len(invalid_courses) + len(login_courses)}")
print(f"  Courses containing educational resources: {len(courses_with_resources)}")
print(f"  Courses containing books/PDFs: {len(courses_with_pdfs)}")
print(f"\nResources:")
print(f"  Total Moodle resources: {len(all_discovered_resources)}")
print(f"  PDFs: {len(pdf_resources)}")
print(f"  Moodle Book activities: {len(book_activities)}")
print(f"  Other files: {len(other_files)}")
print(f"  Videos: {len(video_resources)}")
print(f"  Other educational resources: {len(other_resources)}")
print(f"\nA-Level:")
print(f"  S4 courses: {len(s4_courses)}")
print(f"  S5 courses: {len(s5_courses)}")
print(f"  S6 courses: {len(s6_courses)}")
print(f"  S4 resources: {len(s4_resources)}")
print(f"  S5 resources: {len(s5_resources)}")
print(f"  S6 resources: {len(s6_resources)}")
print(f"  A-Level resources not found in the custom REB Library: {len(new_a_level_resources)}")
print(f"\nClasses:")
for cls_k, count in class_counts.items():
    print(f"  {cls_k}: {count}")

print("\n--- SAMPLE VALID SECONDARY COURSES DISCOVERED ---")
for c in sorted(valid_courses, key=lambda x: x['course_id']):
    if c.get('class') in ('S1', 'S2', 'S3', 'S4', 'S5', 'S6') or 'Level' in c.get('level', ''):
        print(f"Course ID {c['course_id']}: [{c.get('class', 'SEC')}] {c.get('course_name')} (Cat: {c.get('category_name')}) -> {len(c.get('resources', []))} resources")

print("\n--- SAMPLE A-LEVEL BOOKS/PDFs DISCOVERED ---")
for r in pdf_resources[:30]:
    if r.get('class') in ('S4', 'S5', 'S6'):
        print(f"Course {r['course_id']} [{r['class']}] {r['subject']}: '{r['activity_name']}' -> {r['file_url']}")
