import json
import re
import csv
from datetime import datetime, timezone

JSON_PATH = '/home/gilbert/Documents/Project/nss/src/data/rebMoodleCoursesDiscovery.json'
CSV_PATH = '/home/gilbert/Documents/Project/nss/src/data/rebMoodleCoursesDiscovery.csv'

with open(JSON_PATH, 'r', encoding='utf-8') as f:
    data = json.load(f)

courses = data.get('courses', [])
resources = data.get('resources', [])

# Load SOURCE A
SOURCE_A_PATH = '/home/gilbert/Documents/Project/nss/src/data/rebBooks.json'
with open(SOURCE_A_PATH, 'r', encoding='utf-8') as f:
    source_a_data = json.load(f)

source_a_titles = {b.get('title', '').strip().lower(): b for b in source_a_data}
source_a_files = {b.get('file_url', '').strip(): b for b in source_a_data if b.get('file_url')}

def classify_text(text, fallback_class=''):
    t_lower = text.lower()
    
    # Check specific secondary class tokens
    if re.search(r'\b(s4|senior 4|senior four|grade 10)\b', t_lower):
        return 'S4', 'Advanced Level', 'A Level'
    if re.search(r'\b(s5|senior 5|senior five|grade 11)\b', t_lower):
        return 'S5', 'Advanced Level', 'A Level'
    if re.search(r'\b(s6|senior 6|senior six|grade 12)\b', t_lower):
        return 'S6', 'Advanced Level', 'A Level'
    if re.search(r'\b(s1|senior 1|senior one|grade 7)\b', t_lower):
        return 'S1', 'Ordinary Level', 'O Level'
    if re.search(r'\b(s2|senior 2|senior two|grade 8)\b', t_lower):
        return 'S2', 'Ordinary Level', 'O Level'
    if re.search(r'\b(s3|senior 3|senior three|grade 9)\b', t_lower):
        return 'S3', 'Ordinary Level', 'O Level'
        
    # Check primary
    if re.search(r'\b(p1|primary 1|primary one)\b', t_lower):
        return 'P1', 'Primary', 'Lower Primary'
    if re.search(r'\b(p2|primary 2|primary two)\b', t_lower):
        return 'P2', 'Primary', 'Lower Primary'
    if re.search(r'\b(p3|primary 3|primary three)\b', t_lower):
        return 'P3', 'Primary', 'Lower Primary'
    if re.search(r'\b(p4|primary 4|primary four)\b', t_lower):
        return 'P4', 'Primary', 'Upper Primary'
    if re.search(r'\b(p5|primary 5|primary five)\b', t_lower):
        return 'P5', 'Primary', 'Upper Primary'
    if re.search(r'\b(p6|primary 6|primary six)\b', t_lower):
        return 'P6', 'Primary', 'Upper Primary'
        
    # Check nursery / pre-primary
    if re.search(r'\b(n1|nursery 1|baby class)\b', t_lower):
        return 'N1', 'Pre-primary', 'Pre-primary'
    if re.search(r'\b(n2|nursery 2|middle class)\b', t_lower):
        return 'N2', 'Pre-primary', 'Pre-primary'
    if re.search(r'\b(n3|nursery 3|top class)\b', t_lower):
        return 'N3', 'Pre-primary', 'Pre-primary'
        
    if 'advanced level' in t_lower or 'a level' in t_lower or 'a-level' in t_lower:
        return fallback_class or 'S4', 'Advanced Level', 'A Level'
    if 'ordinary level' in t_lower or 'o level' in t_lower or 'o-level' in t_lower:
        return fallback_class or 'S1', 'Ordinary Level', 'O Level'
    if 'primary' in t_lower:
        return fallback_class or 'P1', 'Primary', 'Primary'
        
    return fallback_class, 'Secondary', 'General'

# Re-classify all resources based on activity name, course name, and filename
for r in resources:
    full_info = f"{r.get('activity_name', '')} {r.get('filename', '')} {r.get('course_name', '')}"
    cls, lvl, sublvl = classify_text(full_info, r.get('class', ''))
    
    # Subject detection refinement
    f_lower = full_info.lower()
    subject = r.get('subject', '')
    if 'computer science' in f_lower: subject = 'Computer Science'
    elif 'ict' in f_lower or 'computing' in f_lower: subject = 'ICT'
    elif 'subsidiary math' in f_lower or 'sub math' in f_lower: subject = 'Subsidiary Mathematics'
    elif 'advanced math' in f_lower or 'advanced core math' in f_lower: subject = 'Advanced Mathematics'
    elif 'mathematics' in f_lower or 'math' in f_lower: subject = 'Mathematics'
    elif 'physics' in f_lower: subject = 'Physics'
    elif 'chemistry' in f_lower: subject = 'Chemistry'
    elif 'biology' in f_lower: subject = 'Biology'
    elif 'geography' in f_lower: subject = 'Geography'
    elif 'history' in f_lower: subject = 'History & Citizenship'
    elif 'economics' in f_lower: subject = 'Economics'
    elif 'entrepreneurship' in f_lower: subject = 'Entrepreneurship'
    elif 'literature' in f_lower: subject = 'Literature in English'
    elif 'english' in f_lower: subject = 'English'
    elif 'kinyarwanda' in f_lower or 'ikinyarwanda' in f_lower: subject = 'Kinyarwanda'
    elif 'french' in f_lower or 'français' in f_lower: subject = 'French'
    elif 'kiswahili' in f_lower: subject = 'Kiswahili'
    elif 'general studies' in f_lower: subject = 'General Studies & Communication'
    elif 'physical education' in f_lower or 'sports' in f_lower: subject = 'Physical Education & Sports'
    
    r['class'] = cls
    r['level'] = lvl
    r['sublevel'] = sublvl
    r['subject'] = subject

# Re-classify courses based on their resources
for c in courses:
    c_res = [r for r in resources if r['course_id'] == c['course_id']]
    if c_res:
        # Most frequent class among resources
        classes = [r['class'] for r in c_res if r['class']]
        if classes:
            c['class'] = max(set(classes), key=classes.count)
            c['level'] = c_res[0]['level']
            c['sublevel'] = c_res[0]['sublevel']
            c['subject'] = c_res[0]['subject']

# Recalculate statistics
pdf_resources = [r for r in resources if r.get('mime_type') == 'application/pdf' or r.get('file_url', '').lower().endswith('.pdf') or 'pdf' in r.get('filename', '').lower()]
book_activities = [r for r in resources if str(r.get('module_type', '')).lower() in ('book', 'mod_book')]
other_files = [r for r in resources if r not in pdf_resources and r not in book_activities and r.get('file_url', '').startswith('https://elearning.reb.rw/pluginfile.php')]
video_resources = [r for r in resources if 'video' in r.get('activity_name', '').lower() or 'mp4' in r.get('file_url', '').lower() or 'youtube' in r.get('file_url', '').lower()]
other_resources = [r for r in resources if r not in pdf_resources and r not in book_activities and r not in other_files and r not in video_resources]

courses_with_pdfs = set(r['course_id'] for r in pdf_resources)
valid_courses = [c for c in courses]

s4_courses = [c for c in courses if c.get('class') == 'S4']
s5_courses = [c for c in courses if c.get('class') == 'S5']
s6_courses = [c for c in courses if c.get('class') == 'S6']

s4_resources = [r for r in resources if r.get('class') == 'S4']
s5_resources = [r for r in resources if r.get('class') == 'S5']
s6_resources = [r for r in resources if r.get('class') == 'S6']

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

class_counts = {
    'N1': len([r for r in resources if r.get('class') == 'N1']),
    'N2': len([r for r in resources if r.get('class') == 'N2']),
    'N3': len([r for r in resources if r.get('class') == 'N3']),
    'P1': len([r for r in resources if r.get('class') == 'P1']),
    'P2': len([r for r in resources if r.get('class') == 'P2']),
    'P3': len([r for r in resources if r.get('class') == 'P3']),
    'P4': len([r for r in resources if r.get('class') == 'P4']),
    'P5': len([r for r in resources if r.get('class') == 'P5']),
    'P6': len([r for r in resources if r.get('class') == 'P6']),
    'S1': len([r for r in resources if r.get('class') == 'S1']),
    'S2': len([r for r in resources if r.get('class') == 'S2']),
    'S3': len([r for r in resources if r.get('class') == 'S3']),
    'S4': len([r for r in resources if r.get('class') == 'S4']),
    'S5': len([r for r in resources if r.get('class') == 'S5']),
    'S6': len([r for r in resources if r.get('class') == 'S6']),
}

# Update JSON
data['summary_statistics'] = {
    'total_moodle_resources': len(resources),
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
}
data['courses'] = courses
data['resources'] = resources

with open(JSON_PATH, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

# Update CSV
csv_fields = [
    'courseId', 'courseName', 'courseUrl', 'categoryId', 'categoryName',
    'level', 'sublevel', 'class', 'sectionName', 'activityName',
    'moduleType', 'cmid', 'instanceId', 'resourceUrl', 'fileUrl',
    'filename', 'mimeType', 'fileSize', 'publicAccess', 'source', 'discoveredAt'
]

with open(CSV_PATH, 'w', encoding='utf-8', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=csv_fields)
    writer.writeheader()
    for r in resources:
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

print("Refinement completed successfully!")
print(f"Total Resources: {len(resources)}")
print(f"PDFs: {len(pdf_resources)}")
print(f"S4: {class_counts['S4']}, S5: {class_counts['S5']}, S6: {class_counts['S6']}")
print(f"S1: {class_counts['S1']}, S2: {class_counts['S2']}, S3: {class_counts['S3']}")

