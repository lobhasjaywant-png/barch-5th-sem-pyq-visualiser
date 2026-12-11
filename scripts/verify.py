import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

EXPECTED_SUBJECTS = {
    'building-construction.html': 12,
    'theory-of-structures.html': 18,
    'hvac-mobility-fire.html': 17,
    'energy-systems-renewables.html': 12,
    'estimating-costing.html': 15,
    'history-of-architecture.html': 12,
}

REQUIRED_FILES = [
    'index.html',
    'styles.css',
    'annotate.js',
    'core.js',
    'favicon.svg',
    'manifest.webmanifest',
    'package.json',
    'README.md',
    '.nojekyll',
    '.gitignore',
    'netlify.toml',
    'vercel.json',
]

errors = []

for fn in REQUIRED_FILES:
    p = os.path.join(BASE_DIR, fn)
    if not os.path.exists(p):
        errors.append(f'Missing required repo file: {fn}')
    elif fn != '.nojekyll' and os.path.getsize(p) == 0:
        errors.append(f'Empty required repo file: {fn}')

css_path = os.path.join(BASE_DIR, 'styles.css')
with open(css_path, 'r', encoding='utf-8') as f:
    css = f.read()

if 'transition: all' in css or 'transition:all' in css:
    errors.append('styles.css contains forbidden `transition: all`')
if 'JetBrains Mono' in css:
    errors.append('styles.css contains forbidden `JetBrains Mono`')
if '@media (prefers-reduced-motion: reduce)' not in css:
    errors.append('styles.css missing @media (prefers-reduced-motion: reduce)')
if '@media (hover: hover) and (pointer: fine)' not in css:
    errors.append('styles.css missing @media (hover: hover) and (pointer: fine)')

has_node = shutil.which('node') is not None

def check_js(code, label):
    if not has_node:
        return
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as tf:
        tf.write(code)
        tpath = tf.name
    try:
        res = subprocess.run(['node', '--check', tpath], capture_output=True, text=True)
        if res.returncode != 0:
            errors.append(f'JS syntax error in {label}: {res.stderr.strip()}')
    finally:
        os.remove(tpath)

with open(os.path.join(BASE_DIR, 'core.js'), 'r', encoding='utf-8') as f:
    check_js(f.read(), 'core.js')
for extra_js in ('est-story.js', 'hoa-story.js', 'tos-story.js', 'hvac-story.js', 'sw.js'):
    ep = os.path.join(BASE_DIR, extra_js)
    if os.path.exists(ep):
        with open(ep, 'r', encoding='utf-8') as ef:
            check_js(ef.read(), extra_js)

with open(os.path.join(BASE_DIR, 'index.html'), 'r', encoding='utf-8') as f:
    idx_html = f.read()
for i, sc in enumerate(re.findall(r'<script(?:\s+[^>]*)?>(.*?)</script>', idx_html, re.S)):
    if sc.strip():
        check_js(sc, f'index.html script #{i+1}')

links = re.findall(r'href="([^"]+\.html)"', idx_html)
for lk in links:
    if not os.path.exists(os.path.normpath(os.path.join(BASE_DIR, lk))):
        errors.append(f'Broken link in index.html: {lk}')

total_qids = 0
total_svgs = 0
total_imgs = 0

for fname, expected_count in EXPECTED_SUBJECTS.items():
    fpath = os.path.join(BASE_DIR, fname)
    if not os.path.exists(fpath):
        errors.append(f'Missing subject file: {fname}')
        continue
    if f'./{fname}' not in links and fname not in links:
        errors.append(f'index.html missing link to {fname}')

    with open(fpath, 'rb') as fb:
        raw_bytes = fb.read()
    if raw_bytes.startswith(b'\xef\xbb\xbf'):
        errors.append(f'{fname}: contains UTF-8 BOM')
    html = raw_bytes.decode('utf-8')

    if re.search(r'[\x80-\x9f]', html):
        errors.append(f'{fname}: contains C1 control characters')
    for moji in ('â–¶', 'Â·', 'â€“', 'â€”', 'âˆ’', 'Ã—', 'â‰¤', 'â‰¥', 'âœ“', 'â†', 'âˆ', 'â‚'):
        if moji in html:
            errors.append(f'{fname}: contains UTF-8 mojibake sequence {moji!r}')
    if html.count('<main') != 1 or html.count('</main>') != 1:
        errors.append(f'{fname}: expected exactly 1 <main> and 1 </main>, found {html.count("<main")}/{html.count("</main>")}')
    no_script_html = re.sub(r'<script\b.*?</script>', '', html, flags=re.S)
    escaped_tags = re.findall(r'&lt;(/?(?:main|caption|br|div|aside|section|article|table|nav))\b', no_script_html, re.I)
    if escaped_tags:
        errors.append(f'{fname}: contains accidentally escaped HTML5 tags: {escaped_tags[:5]}')

    # Verify all local ./assets/img/... files exist on disk
    for img_rel in re.findall(r'src="(\./assets/img/[^"]+)"', html):
        total_imgs += 1
        img_abs = os.path.normpath(os.path.join(BASE_DIR, img_rel[2:]))
        if not os.path.exists(img_abs) or os.path.getsize(img_abs) == 0:
            errors.append(f'{fname}: missing or empty local image {img_rel}')

    cards = re.split(r'(?=<article[^>]+class="[^"]*q-card)', html)
    qids = []
    for c in cards:
        mq = re.search(r'data-qid="([^"]+)"', c)
        if not mq:
            continue
        qid = mq.group(1)
        qids.append(qid)

        has_img = bool(re.search(r'<img\b[^>]+src="\./assets/img/', c))
        msvg = re.search(r'<svg\b([^>]*)>(.*?)</svg>', c, re.S)
        visual_opt = 'data-visual-optional="true"' in c
        if not msvg and not has_img and not visual_opt:
            errors.append(f'{fname} {qid}: missing both <svg> and local <img> visual')
            continue
        mh2 = re.search(r'<div class="q-prompt"[^>]*>.*?<h2[^>]*>(.*?)</h2>', c, re.S)
        h2_txt = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', mh2.group(1))).strip() if mh2 else ''
        if not mh2 or h2_txt == qid or len(h2_txt) < 5:
            errors.append(f'{fname} {qid}: missing or raw-QID .q-prompt h2')
        if 'btn-recall' not in c or 'btn-revise' not in c:
            errors.append(f'{fname} {qid}: missing .btn-recall or .btn-revise in .q-actions')
        if msvg:
            total_svgs += 1
            attrs, inner = msvg.group(1), msvg.group(2)
            if 'role="img"' not in attrs or 'aria-labelledby=' not in attrs:
                errors.append(f'{fname} {qid}: <svg> missing role="img" or aria-labelledby')
            inner_stripped = inner.lstrip()
            if not inner_stripped.startswith('<title'):
                errors.append(f'{fname} {qid}: <title> is not the first child of <svg>')
            if '<desc' not in inner_stripped[:400]:
                errors.append(f'{fname} {qid}: missing <desc> near start of <svg>')

    total_qids += len(qids)
    if len(qids) != expected_count:
        errors.append(f'{fname}: expected {expected_count} cards, found {len(qids)}')

    for i, sc in enumerate(re.findall(r'<script(?:\s+[^>]*)?>(.*?)</script>', html, re.S)):
        if sc.strip():
            check_js(sc, f'{fname} script #{i+1}')

    print(f'{fname}: {len(qids)}/{expected_count} cards | Visuals & Accessible SVGs OK')

intel_path = os.path.join(BASE_DIR, 'data', 'exam_intel.json')
if not os.path.exists(intel_path):
    errors.append('Missing data/exam_intel.json (run scripts/build_exam_intel.py)')
else:
    with open(intel_path, 'r', encoding='utf-8') as f:
        intel = json.load(f)
    if intel.get('totalQuestions') != total_qids:
        errors.append(f'exam_intel.json totalQuestions={intel.get("totalQuestions")} != {total_qids}')

print(f'\nVerified {total_qids} questions, {total_svgs} accessible SVGs, {total_imgs} local images | Node JS check: {has_node}')
if errors:
    print('ERRORS:')
    for e in errors:
        print(' -', e)
    sys.exit(1)
for fn_chk in EXPECTED_SUBJECTS:
    t_chk = open(os.path.join(BASE_DIR, fn_chk), encoding='utf-8').read()
    if 'id="guideToc"' in t_chk:
        chs = re.findall(r'class="[^"]*\bchapter\b[^"]*"[^>]*\bid="ch-', t_chk)
        assert len(chs) > 0, f"{fn_chk}: #guideToc exists but no .chapter[id] elements found!"

print('ALL REPO CHECKS PASSED!')
