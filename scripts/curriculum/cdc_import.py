#!/usr/bin/env python3
"""Build source-linked structured syllabus data from the official CDC catalogue.

Raw PDFs stay in /tmp and are never committed. The importer emits concise topic and
outcome records with PDF-page provenance; it does not mirror official publications.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import json
import re
import subprocess
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup

ROOT = Path('/tmp/syllabus-fetch')
PDF = ROOT / 'pdfs'
TEXT = ROOT / 'text'
OCR = ROOT / 'ocr'
BASE = 'https://library.cdcrepository.info/'
PROJECT_OUTPUT = Path(__file__).parent / 'cdc-syllabus-import.json'
COMMON = {
    'the', 'and', 'of', 'topic', 'outcome', 'outcomes', 'sub', 'general',
    'specific', 'competence', 'competences', 'grade', 'form', 'syllabus',
    'learning', 'teacher', 'learner', 'learners', 'content', 'knowledge',
    'skills', 'values', 'activities', 'assessment', 'republic', 'ministry',
    'education', 'curriculum',
}


def decode_line(line: str) -> str:
    """Decode the +29 embedded-font mapping used by several CDC PDFs."""
    if not line.strip():
        return line
    decoded = ''.join(chr(ord(c) + 29) if 3 <= ord(c) <= 97 else c for c in line)
    words = re.findall(r'[a-z]{2,}', decoded.lower())
    common = sum(word in COMMON for word in words)
    controls = sum(ord(c) < 32 and c not in '\t\n\r' for c in line)
    lowercase = sum(c.islower() for c in decoded)
    original_words = set(re.findall(r'[a-z]{2,}', line.lower()))
    if ((controls >= 1 and lowercase >= 2)
            or (common >= 1 and not (original_words & COMMON))
            or (len(words) >= 3 and lowercase / max(1, len(decoded.strip())) > .35
                and not (original_words & COMMON))):
        return decoded
    return line


def catalogue() -> dict[int, dict]:
    session = requests.Session()
    session.headers['User-Agent'] = 'Mozilla/5.0 Synapse Curriculum Research'
    resources: dict[int, dict] = {}
    for page in range(1, 7):
        response = session.get(BASE + 'browse.php', params={'level': 'syllabi', 'page': page}, timeout=90)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, 'html.parser')
        for anchor in soup.select('a[href*="resource.php?id="]'):
            match = re.search(r'id=(\d+)', anchor.get('href', ''))
            if match:
                rid = int(match.group(1))
                resources[rid] = {
                    'id': rid,
                    'url': f'{BASE}resource.php?id={rid}',
                    'download_url': f'{BASE}resource.php?download=1&id={rid}',
                }
    if len(resources) != 69:
        raise RuntimeError(f'Expected 69 CDC catalogue entries, found {len(resources)}')
    return resources


def fetch_resource(item: tuple[int, dict]) -> dict:
    rid, resource = item
    for attempt in range(4):
        try:
            session = requests.Session()
            session.headers['User-Agent'] = 'Mozilla/5.0 Synapse Curriculum Research'
            page = session.get(resource['url'], timeout=90)
            page.raise_for_status()
            soup = BeautifulSoup(page.text, 'html.parser')
            heading = soup.select_one('h1') or soup.select_one('title')
            title = heading.get_text(' ', strip=True).split('|')[0].strip()
            text = soup.get_text('\n', strip=True)

            def field(name: str) -> str:
                match = re.search(rf'\n{name}\n([^\n]+)', text)
                return match.group(1).strip() if match else ''

            resource.update(title=title, level=field('Level'), subject=field('Subject'))
            path = PDF / f'{rid}.pdf'
            if not path.exists() or path.stat().st_size < 1000:
                response = session.get(resource['download_url'], timeout=240)
                response.raise_for_status()
                if not response.content.startswith(b'%PDF'):
                    raise ValueError(f'Not a PDF: {response.headers.get("content-type")}')
                path.write_bytes(response.content)
            resource['bytes'] = path.stat().st_size
            raw_path = TEXT / f'{rid}.txt'
            if not raw_path.exists():
                subprocess.run(['pdftotext', '-layout', str(path), str(raw_path)], check=True, timeout=120)
            raw = raw_path.read_text(errors='replace')
            resource['characters'] = len(raw)
            resource['pages'] = raw.count('\f')
            print(f"{rid}: {resource['subject']} ({resource['level']}), {resource['pages']} pages", flush=True)
            return resource
        except Exception as error:
            resource['error'] = repr(error)
            print(f'Retry {rid} ({attempt + 1}): {error!r}', flush=True)
            time.sleep(2 * (attempt + 1))
    return resource


def download() -> None:
    for folder in (PDF, TEXT, OCR):
        folder.mkdir(parents=True, exist_ok=True)
    resources = catalogue()
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
        output = list(executor.map(fetch_resource, resources.items()))
    (ROOT / 'resources.json').write_text(json.dumps(sorted(output, key=lambda row: row['id']), indent=2, ensure_ascii=False))
    failed = [row['id'] for row in output if 'bytes' not in row]
    if failed:
        raise RuntimeError(f'Failed resources: {failed}')
    normalize()
    print(f'Downloaded and normalized {len(output)} official documents.', flush=True)


def normalize() -> None:
    for path in TEXT.glob('*.txt'):
        pages = path.read_text(errors='replace').split('\f')
        output = []
        for index, page in enumerate(pages, 1):
            lines = [decode_line(line).replace('\x00', '') for line in page.splitlines()]
            output.append({'page': index, 'text': '\n'.join(lines), 'extraction': 'pdf-text'})
        (TEXT / f'{path.stem}.json').write_text(json.dumps(output, ensure_ascii=False))


def ocr_page(args: tuple[int, int]) -> tuple[int, str]:
    rid, page = args
    target = OCR / f'{rid}-{page}'
    text_target = OCR / f'{rid}-{page}.txt'
    if text_target.exists() and text_target.stat().st_size > 200:
        return page, text_target.read_text(errors='replace')
    image = str(target) + '.png'
    try:
        resolution = '200' if rid == 251 else '125'
        mode = '6' if rid == 251 else '3'
        subprocess.run([
            'pdftoppm', '-f', str(page), '-l', str(page), '-r', resolution, '-gray',
            '-singlefile', '-png', str(PDF / f'{rid}.pdf'), str(target),
        ], check=True, timeout=90, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        result = subprocess.run([
            'tesseract', image, 'stdout', '--psm', mode,
        ], check=True, timeout=90, capture_output=True, text=True)
        text_target.write_text(result.stdout)
        return page, result.stdout
    except Exception as error:
        print(f'OCR warning {rid} page {page}: {error!r}', flush=True)
        return page, ''
    finally:
        Path(image).unlink(missing_ok=True)


def ocr_scanned() -> None:
    """OCR only documents whose assessment tables are image-only."""
    scanned_resources = (242, 244, 251, 323, 356)
    jobs = []
    for rid in scanned_resources:
        pages = json.loads((TEXT / f'{rid}.json').read_text())
        for page in pages:
            # Front matter already has reliable embedded text; completed OCR is reusable.
            if page['page'] >= 8 and page['text'].strip() and page.get('extraction') != 'ocr-reviewed':
                jobs.append((rid, page['page']))
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        results = list(executor.map(ocr_page, jobs))
    grouped: dict[int, dict[int, str]] = {rid: {} for rid in scanned_resources}
    for (rid, _), (_, text) in zip(jobs, results):
        grouped[rid][_] = text
    for rid, page_text in grouped.items():
        path = TEXT / f'{rid}.json'
        pages = json.loads(path.read_text())
        for page in pages:
            replacement = page_text.get(page['page'], '')
            if len(replacement) > 200 and (rid in (244, 251) or len(replacement) > len(page['text']) * 1.25):
                page['text'] = replacement
                page['extraction'] = 'ocr-reviewed'
        path.write_text(json.dumps(pages, ensure_ascii=False))
    print(f'OCR complete for {len(jobs)} scanned pages.', flush=True)


def inspect_headings() -> None:
    for rid in (219, 229, 239, 242):
        pages = json.loads((TEXT / f'{rid}.json').read_text())
        print(f'\n===== RESOURCE {rid} =====')
        for page in pages:
            text = page['text']
            hits = [line.strip() for line in text.splitlines() if re.search(
                r'(?i)(english language|zambian languages?|pre.?mathematics|pre.?science|creative|technology studies|commerce|principles of accounts|activities for daily living|level i+i?|syllabus)',
                line,
            )]
            if hits:
                print(page['page'], ' | '.join(hits[:4])[:450])


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('stage', choices=('download', 'normalize', 'ocr', 'inspect'))
    args = parser.parse_args()
    {'download': download, 'normalize': normalize, 'ocr': ocr_scanned, 'inspect': inspect_headings}[args.stage]()


if __name__ == '__main__':
    main()
