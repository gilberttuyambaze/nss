import json

JSON_PATH = '/home/gilbert/Documents/Project/nss/src/data/rebMoodleCoursesDiscovery.json'
with open(JSON_PATH, 'r', encoding='utf-8') as f:
    data = json.load(f)

resources = data['resources']

print("=== RECOVERED SECONDARY / A-LEVEL TEXTBOOKS & GUIDES (COURSES 478-580) ===")
a_level_pdfs = [r for r in resources if r.get('class') in ('S4', 'S5', 'S6') and (r.get('mime_type') == 'application/pdf' or r.get('file_url', '').lower().endswith('.pdf'))]

for r in a_level_pdfs:
    print(f"Course {r['course_id']} [{r['class']}] {r['subject']}: '{r['activity_name']}'")
    print(f"  URL: {r['file_url']}")
    print(f"  Size: {r.get('file_size', 0):,} bytes | Public: {r.get('public_access')}\n")

