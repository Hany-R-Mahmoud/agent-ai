"""Resolve the usual bench-merge conflicts by keeping both sides (ours first).
Usage: merge-bench.py <build folder>. Handles en.json, ch2-key-points.json, benches/index.js, index.html, stills.mjs
and any other file with conflict blocks (keep both). Validates JSON files after."""
import json
import re
import subprocess
import sys

bf = sys.argv[1]
files = subprocess.run(['git', '-C', bf, 'diff', '--name-only', '--diff-filter=U'], capture_output=True, text=True).stdout.split()
pat = re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', re.S)
SEP = '        ]\n      },\n      {\n'


def resolve(path, ours, theirs):
    if path.endswith('.json'):
        if theirs.lstrip().startswith('"id"'):
            return ours + SEP + theirs
        o = ours.rstrip('\n')
        if o and not o.rstrip().endswith((',', '{', '[')):
            o += ','
        return o + '\n' + theirs
    return ours + theirs


def rebuild_registry(text):
    """benches/index.js: comments, unique imports, one plugins object holding every entry seen."""
    comments = [l for l in text.splitlines() if l.startswith('//') and 'One plugin per line' not in l]
    imports = []
    for l in text.splitlines():
        if l.startswith('import ') and l not in imports:
            imports.append(l)
    entries = []
    for body in re.findall(r'export const plugins = \{(.*?)\};', text, re.S):
        for e in re.split(r'[,\n]', body):
            e = e.strip()
            if e and e not in entries:
                entries.append(e)
    return ('\n'.join(comments) + '\n' + '\n'.join(imports) + '\n\n'
            + '// One plugin per line, so parallel bench branches merge without a conflict here.\n'
            + 'export const plugins = {\n' + ''.join(f'  {e},\n' for e in entries) + '};\n')


for f in files:
    p = f'{bf}/{f}'
    text = open(p, encoding='utf-8').read()
    n = len(pat.findall(text))
    text = pat.sub(lambda m: resolve(f, m.group(1), m.group(2)), text)
    if f.endswith('benches/index.js'):
        text = rebuild_registry(text)
    if f.endswith('index.html'):
        text = ''.join(l for l in text.splitlines(True) if 'art/slots.css' not in l)  # removed by slice-look
    open(p, 'w', encoding='utf-8').write(text)
    msg = ''
    if f.endswith('.json'):
        try:
            json.loads(text)
            msg = ' json ok'
        except Exception as e:  # noqa: BLE001
            msg = f' JSON ERROR {e}'
    print(f'{f}: {n} blocks{msg}')
