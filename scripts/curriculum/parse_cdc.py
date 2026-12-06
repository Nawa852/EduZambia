#!/usr/bin/env python3
"""Parse normalized CDC pages into concise, source-linked subject-grade guides."""
from __future__ import annotations

import json
import os
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

from cdc_import import decode_line

ROOT = Path('/tmp/syllabus-fetch')
OUTPUT = Path(os.environ.get('CDC_OUTPUT', Path(__file__).parent / 'cdc-syllabus-import.json'))
CODE_RE = re.compile(r'(?<![\d.])((?:[0-6](?:-[0-6])?)(?:\.\d+){1,5})\.?(?=\s|=|$|[A-Z])')
BAD_TITLES = {
    'topic', 'sub-topic', 'sub topic', 'specific competence', 'specific competences',
    'learning activities', 'expected standard', 'expected standards', 'general outcomes',
    'specific outcomes', 'competence', 'competences', 'content', 'skills', 'values',
}
PRIMARY_ENGLISH_HEADINGS = {
    '4.1.6': 'STORIES', '4.2.1': 'LISTENING COMPREHENSION',
    '4.2.2': 'READING COMPREHENSION', '4.2.3': 'READING FLUENCY',
    '4.2.4': 'SHARED READING', '4.2.5': 'REFERENCE BOOKS',
    '4.2.6': 'EXTRACTING INFORMATION', '4.4.1': 'TENSES',
    '4.4.2': 'TYPES OF NOUNS', '4.4.7': 'SUBJECT-VERB AGREEMENT',
    '5.1.3': 'LANGUAGE IN A SOCIAL SETTING', '5.2.1': 'LISTENING COMPREHENSION',
    '5.2.3': 'READING FLUENCY', '5.2.5': 'REFERENCE BOOKS',
    '5.2.6': 'EXTRACTING INFORMATION', '5.3.5': 'SUMMARY',
    '5.4.3': 'VERBS', '5.4.4': 'PRONOUNS', '5.4.7': 'ADVERBS',
    '6.1.3': 'LANGUAGE IN A SOCIAL SETTING', '6.1.4': 'DRAMA',
    '6.1.5': 'POETRY', '6.2.1': 'LISTENING COMPREHENSION',
    '6.2.2': 'READING COMPREHENSION', '6.2.4': 'SHARED READING',
    '6.2.6': 'INTERPRETING PRINT RESOURCES', '6.3.2': 'ARGUMENTATIVE WRITING',
    '6.3.4': 'LETTER WRITING', '6.3.5': 'SUMMARY',
    '6.3.9': 'EXTRACTING INFORMATION', '6.4.2': 'NOUNS',
    '6.4.4': 'PRONOUNS', '6.4.9': 'ACTIVE AND PASSIVE VOICE',
}


def clean(text: str, limit: int = 500) -> str:
    text = unicodedata.normalize('NFKC', text).strip()
    replacements = {
        'di൵erent': 'different', 'Di൵erent': 'Different', 'di൵erently': 'differently',
        'Àuent': 'fluent', 'Àowers': 'flowers', '¿eld': 'field', 'scienti¿c': 'scientific',
        '¿nancial': 'financial', '¿rst': 'first', '¿ve': 'five', '¿nal': 'final',
        'teachers=': 'teachers', 'learners=': 'learners',
    }
    for old, new in replacements.items():
        text = text.replace(old, new)
    text = re.split(r'\s{3,}', text)[0]
    text = re.split(r'\s+-\s+(?=[A-Z])', text)[0]
    text = re.sub(r'^[=\sƔ¢®@|•·]+', '', text)
    text = re.sub(r'\s+', ' ', text).strip(' =|_–—-')
    text = re.sub(r'\.{4,}.*$', '', text).strip()
    return text[:limit].strip()


def repair_wrapped_codes(text: str, should_decode: bool = True) -> str:
    lines = [decode_line(line) if should_decode else line for line in text.splitlines()]
    output: list[str] = []
    for line in lines:
        if output and re.search(r'(?:\d+\.)+\s*$', output[-1]) and re.match(r'^\s*\.\d', line):
            output[-1] = output[-1].rstrip() + line.lstrip()[1:]
        else:
            output.append(line)
    return '\n'.join(output)


def grade_for(code: str, level: str, rid: int) -> str | None:
    first = code.split('.')[0]
    if first == '0':
        if level != 'Early Childhood Education':
            return None
        second = code.split('.')[1] if '.' in code else ''
        if second not in {'1', '2'}:
            return None
        if rid == 242:
            return 'ECE Level I (3-4 years)' if second == '1' else 'ECE Level II (5 years)'
        return 'ECE 3-4 years' if second == '1' else 'ECE 4-5 years'
    if '-' in first:
        return f'Form {first}' if level == 'O-Level' else None
    try:
        number = int(first)
    except ValueError:
        return None
    if level == 'Primary Education':
        if rid in (225, 239, 244):
            return str(number) if 1 <= number <= 3 else None
        return str(number) if 4 <= number <= 6 else None
    if level == 'O-Level':
        return f'Form {number}' if 1 <= number <= 4 else None
    if level == 'A-Level':
        return f'Form {number}' if 5 <= number <= 6 else None
    if level == 'YALE':
        return f'Level {number}' if 1 <= number <= 3 else None
    return None


def segments_for(resource: dict) -> list[tuple[int, int, str]]:
    rid = resource['id']
    if rid == 219:
        return [
            (11, 22, 'English Language'), (23, 34, 'Zambian Languages'),
            (35, 45, 'Pre-Mathematics and Science'), (46, 59, 'Creative and Technology Studies'),
            (60, 72, 'English Language'), (73, 80, 'Zambian Languages'),
            (81, 92, 'Pre-Mathematics and Science'), (93, 95, 'Creative and Technology Studies'),
        ]
    if rid == 239:
        return [
            (11, 62, 'English Language'), (63, 99, 'Zambian Languages'),
            (100, 143, 'Mathematics and Science'), (144, 165, 'Creative and Technology Studies'),
        ]
    if rid == 242:
        return [
            (9, 11, 'Activities for Daily Living (Intellectual Disability)'),
            (12, 20, 'Activities for Daily Living (Intellectual Disability)'),
            (21, 27, 'Creative and Technology Studies (Intellectual Disability)'),
            (28, 32, 'Creative and Technology Studies (Intellectual Disability)'),
            (33, 42, 'English Language (Intellectual Disability)'),
            (43, 48, 'English Language (Intellectual Disability)'),
            (49, 58, 'Zambian Languages (Intellectual Disability)'),
            (59, 64, 'Zambian Languages (Intellectual Disability)'),
            (65, 75, 'Pre-Mathematics and Science (Intellectual Disability)'),
            (76, 85, 'Pre-Mathematics and Science (Intellectual Disability)'),
        ]
    if rid == 229:
        return [(11, 38, 'Commerce'), (39, 65, 'Principles of Accounts')]
    name = resource['subject']
    overrides = {
        220: 'Mathematics I', 227: 'Mathematics II', 222: 'French Language',
        226: 'Musical Art', 244: 'English Language (Intellectual Disability)',
        257: 'Chinese Language', 273: 'Home Economics and Hospitality',
        327: 'Musical Art', 344: 'French Language and Literature', 354: 'Religious Studies',
        234: 'YALE Option 1', 235: 'YALE Option 2',
    }
    return [(9, 1000, overrides.get(rid, name))]


def slug(text: str) -> str:
    value = re.sub(r'[^A-Z0-9]+', '-', text.upper()).strip('-')
    return value[:64]


def expected_grades(resource: dict, subject: str) -> set[str]:
    rid = resource['id']
    level = resource['level']
    if rid in (219, 242):
        return {'ECE 3-4 years', 'ECE 4-5 years'} if rid == 219 else {
            'ECE Level I (3-4 years)', 'ECE Level II (5 years)',
        }
    if level == 'Primary Education':
        return {'1', '2', '3'} if rid in (225, 239, 244) else {'4', '5', '6'}
    if level == 'O-Level':
        return {f'Form {number}' for number in range(1, 5)}
    if level == 'A-Level':
        return {'Form 5', 'Form 6'}
    return set()


def grade_covers(actual: str, expected: str) -> bool:
    if actual == expected:
        return True
    match = re.fullmatch(r'Form (\d)-(\d)', actual)
    if match and expected.startswith('Form '):
        number = int(expected.split()[-1])
        return int(match.group(1)) <= number <= int(match.group(2))
    return False


def parse() -> tuple[list[dict], dict]:
    resources = json.loads((ROOT / 'resources.json').read_text())
    selected = os.environ.get('CDC_RESOURCES')
    if selected:
        selected_ids = {int(value) for value in selected.split(',')}
        resources = [resource for resource in resources if resource['id'] in selected_ids]
    grouped: dict[tuple[int, str, str], dict] = {}
    references: dict[tuple[int, str, str], dict] = {}
    unmatched: list[dict] = []
    ignored_resources = {252}  # Byte-identical duplicate of resource 245.

    for resource in resources:
        rid = resource['id']
        if rid in ignored_resources:
            continue
        pages = json.loads((ROOT / 'text' / f'{rid}.json').read_text())
        if rid not in (219, 229, 239, 242):
            for page in pages[:8]:
                for line in page['text'].splitlines():
                    if not re.search(r'\.{5,}|…{3,}', line):
                        continue
                    for match in CODE_RE.finditer(line):
                        code = match.group(1).rstrip('.')
                        grade = grade_for(code, resource['level'], rid)
                        title = clean(line[match.end():])
                        if grade and title and title.lower().strip('. ') not in BAD_TITLES:
                            references[(rid, grade, code)] = {'title': title, 'contents_page': page['page']}
        for start, end, subject in segments_for(resource):
            for page in pages:
                number = page['page']
                if number < start or number > end:
                    continue
                text = repair_wrapped_codes(page['text'], page.get('extraction') != 'ocr-reviewed')
                if rid == 251:
                    text = re.sub(r'(?<![\d.])([1-6])([1-4])\.(\d)', r'\1.\2.\3', text)
                    text = re.sub(r'(?<![\d.])([1-6])\.([1-4])(\d{1,2})\.(\d)', r'\1.\2.\3.\4', text)
                lines = text.splitlines()
                for line_index, line in enumerate(lines):
                    if re.search(r'\.{5,}|…{3,}', line):
                        continue
                    matches = list(CODE_RE.finditer(line))
                    for index, match in enumerate(matches):
                        code = match.group(1).rstrip('.')
                        parts = code.split('.')
                        if not code.startswith('0.') and any(part == '0' or (len(part) > 1 and part.startswith('0')) for part in parts):
                            continue
                        grade = grade_for(code, resource['level'], rid)
                        if not grade:
                            continue
                        next_start = matches[index + 1].start() if index + 1 < len(matches) else len(line)
                        tail = line[match.end():next_start]
                        title = clean(tail)
                        segment_count = len(code.split('.'))
                        ece = code.startswith('0.')
                        is_outcome = segment_count >= (5 if ece else 4)
                        if not is_outcome and index + 1 < len(matches):
                            continuations = []
                            for following in lines[line_index + 1:line_index + 3]:
                                candidate = clean(following[match.start():next_start])
                                if candidate and candidate.lower().strip('. ') not in BAD_TITLES:
                                    continuations.append(candidate)
                            if rid == 251 and not ece and segment_count == 3 and not title:
                                row_parts = []
                                for following in lines[line_index + 1:line_index + 4]:
                                    area = following[match.start():].strip()
                                    first_column = area.split('|')[0].strip()
                                    candidate = clean(first_column if '|' in area else (first_column.split()[0] if first_column.split() else ''))
                                    if candidate:
                                        row_parts.append(candidate)
                                if row_parts:
                                    title = row_parts[0]
                                    for continuation in row_parts[1:]:
                                        if continuation.isupper():
                                            title = clean(title + ' ' + continuation)
                                        else:
                                            break
                            elif not title and continuations:
                                title = continuations[0]
                            elif not ece and segment_count == 3 and len(title) < 25 and len(continuations) > 1:
                                title = clean(title + ' ' + continuations[1])
                        if rid == 251 and re.match(r'^\d{2,}', title):
                            continue
                        if not title or title.lower().strip('. ') in BAD_TITLES:
                            continue
                        key = (rid, subject, grade)
                        guide = grouped.setdefault(key, {
                            'resource_id': rid,
                            'name': subject,
                            'grade': grade,
                            'code': f'CDC{rid}-{slug(subject)}',
                            'framework': 'CBC_2023',
                            'level': resource['level'],
                            'verification_status': 'syllabus_verified',
                            'syllabus_url': resource['download_url'],
                            'source_url': resource['url'],
                            'source_title': resource['title'],
                            'topics': {},
                            'outcomes': {},
                        })
                        segment_count = len(code.split('.'))
                        ece = code.startswith('0.')
                        is_outcome = segment_count >= (5 if ece else 4)
                        store = guide['outcomes'] if is_outcome else guide['topics']
                        record = {'code': code, 'title': title, 'source_page': number}
                        def quality(value: str) -> float:
                            return min(len(value), 90) - value.count('=') * 12 - sum(ord(c) < 32 for c in value) * 20
                        if code not in store or quality(title) > quality(store[code]['title']):
                            store[code] = record

    subjects = []
    quality_rows = []
    for (rid, subject_name, grade), guide in sorted(grouped.items(), key=lambda item: (item[0][0], item[0][1], item[0][2])):
        all_records = list(guide['topics'].values()) + list(guide['outcomes'].values())
        desired_parents = set()
        for record in all_records:
            parts = record['code'].split('.')
            if not record['code'].startswith('0.') and len(parts) >= 3:
                desired_parents.add('.'.join(parts[:2]))
                if len(parts) >= 4:
                    desired_parents.add('.'.join(parts[:3]))
        for code in desired_parents:
            reference = references.get((rid, grade, code))
            if reference and code not in guide['topics']:
                descendants = [row['source_page'] for row in all_records if row['code'].startswith(code + '.')]
                guide['topics'][code] = {
                    'code': code, 'title': reference['title'],
                    'source_page': min(descendants) if descendants else None,
                }
        if rid == 251:
            guide['topics'] = {code: topic for code, topic in guide['topics'].items() if code != '4.4.24'}
            for code, title in PRIMARY_ENGLISH_HEADINGS.items():
                if code in guide['topics']:
                    guide['topics'][code]['title'] = title
        for code, topic in list(guide['topics'].items()):
            reference = references.get((rid, grade, code))
            if reference and (len(reference['title']) > len(topic['title']) or '=' in topic['title']):
                topic['title'] = reference['title']
                descendants = [row['source_page'] for row in all_records if row['code'].startswith(code + '.')]
                if descendants:
                    topic['source_page'] = min(descendants)
        topic_codes = set(guide['topics'])
        outcomes_by_parent: dict[str, list[dict]] = defaultdict(list)
        for outcome in guide['outcomes'].values():
            parts = outcome['code'].split('.')
            parent = None
            for length in range(len(parts) - 1, 1, -1):
                candidate = '.'.join(parts[:length])
                if candidate in topic_codes:
                    parent = candidate
                    break
            if parent:
                outcomes_by_parent[parent].append(outcome)
            else:
                unmatched.append({'resource_id': rid, 'subject': subject_name, 'grade': grade, **outcome})
        topics = []
        for sort_order, topic in enumerate(sorted(guide['topics'].values(), key=lambda row: [int(x) for x in row['code'].replace('-', '.').split('.')])):
            outcomes = outcomes_by_parent[topic['code']]
            outcomes.sort(key=lambda row: [int(x) for x in row['code'].replace('-', '.').split('.')])
            topics.append({**topic, 'sort_order': sort_order, 'outcomes': [
                {**outcome, 'sort_order': index} for index, outcome in enumerate(outcomes)
            ]})
        guide['topics'] = topics
        del guide['outcomes']
        subjects.append(guide)
        quality_rows.append({
            'resource_id': rid, 'subject': subject_name, 'grade': grade,
            'topics': len(topics), 'outcomes': sum(len(topic['outcomes']) for topic in topics),
        })

    missing = []
    for resource in resources:
        rid = resource['id']
        if rid in ignored_resources or resource['level'] == 'YALE':
            continue
        for _, _, subject in segments_for(resource):
            for expected in expected_grades(resource, subject):
                actual = [guide for guide in subjects if guide['resource_id'] == rid and guide['name'] == subject]
                if not any(grade_covers(guide['grade'], expected) and guide['topics'] for guide in actual):
                    missing.append({'resource_id': rid, 'subject': subject, 'grade': expected})

    report = {
        'source_documents': len(resources),
        'duplicate_documents_excluded': sorted(ignored_resources),
        'subject_grade_guides': len(subjects),
        'topics': sum(len(guide['topics']) for guide in subjects),
        'outcomes': sum(len(topic['outcomes']) for guide in subjects for topic in guide['topics']),
        'missing_subject_grade_guides': missing,
        'unmatched_outcomes': unmatched[:200],
        'unmatched_outcome_count': len(unmatched),
        'guides': quality_rows,
    }
    return subjects, report


def main() -> None:
    subjects, report = parse()
    OUTPUT.write_text(json.dumps({'subjects': subjects, 'quality': report}, indent=2, ensure_ascii=False))
    print(json.dumps({key: value for key, value in report.items() if key not in {'guides', 'unmatched_outcomes'}}, indent=2))
    print('\nSparse guides (fewer than 2 topics):')
    for row in report['guides']:
        if row['topics'] < 2:
            print(row)
    print(f'\nWrote {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)')


if __name__ == '__main__':
    main()
