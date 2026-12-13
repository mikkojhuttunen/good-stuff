#!/usr/bin/env python3
"""Build a searchable contents index (Markdown) from a compiled lecture-slide PDF.
Only text is extracted: section titles with page ranges, and the first statement of every slide. No figures.
Usage: tools/course-index.py SLIDES.pdf OUT.md "Course title" SOURCE_NAME
Needs pdftotext (poppler) and pypdf."""
import re, subprocess, sys, unicodedata
import pypdf

pdf, out, title, source = sys.argv[1:5]
norm = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', s)).strip()
r = pypdf.PdfReader(pdf)
n = len(r.pages)
text = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True).stdout.split('\f')[:n]

rows = []
for i, t in enumerate(text, 1):
    lines = [norm(l) for l in t.splitlines() if l.strip()]
    if not lines:
        rows.append((i, '', '')); continue
    head = re.sub(r'\s*\d+$', '', lines[0]).strip()
    first = next((l.lstrip('➤●-•* ').strip() for l in lines[1:] if len(l) > 12 and not l.isdigit()), '')
    rows.append((i, head, first[:140]))

# merge pages into sections by header
sections = []
for i, h, f in rows:
    if sections and sections[-1][0] == h: sections[-1][2] = i
    else: sections.append([h, i, i])

with open(out, 'w', encoding='utf-8') as o:
    o.write(f'# {title}: contents index\n\n')
    o.write(f'Generated from the compiled slide deck `{source}` ({n} pages) by `tools/course-index.py`. '
            'Text only: section titles with slide ranges, then the first statement of each slide, for searching. '
            'The slides themselves (with figures) are not in this repository; page numbers refer to that deck.\n\n')
    o.write('## Sections\n\n| Slides | Section |\n|---|---|\n')
    for h, a, b in sections:
        o.write(f'| {a}' + (f'–{b}' if b != a else '') + f' | {h or "(untitled)"} |\n')
    o.write('\n## Slide by slide\n\n')
    for i, h, f in rows:
        o.write(f'- {i}. {h}' + (f': {f}' if f else '') + '\n')
print(out, n, 'pages', len(sections), 'sections')
