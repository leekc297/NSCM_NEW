import sys, os, re, json, glob, io
ROOT = r'C:\Projects\NSCM'
OUTF = sys.argv[1]; SHOW = len(sys.argv) > 2
SRC = os.path.join(ROOT, 'tools', 'Docs', 'make_docs.py')
code = open(SRC, encoding='utf-8').read()
code = code[:code.index('\nfor ID in IDS:')]
sys.argv = [SRC, 'XXXX']
os.chdir(ROOT)
g = {'__file__': SRC, '__name__': 'make_docs_m'}
exec(compile(code, SRC, 'exec'), g)
ids = sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob(os.path.join(ROOT, 'Doc', 'asisfacts', 'agent', '*', 'business_analysis.md')))
# 줄 번호 표기 후보(넓게): N줄, 파일/Designer:N, 함수 / N, 함수/N, L 번호
PATS = {
    'N줄': re.compile(r'\d{2,}(?:\s*[~,\-–]\s*\d+)*\s*줄'),
    '파일:N': re.compile(r'[A-Za-z_][\w.]*\s*:\s*\d{2,}'),
    '함수 / N': re.compile(r'[A-Za-z_]\w*\s*/\s*\d{2,}\b'),
    'L번호': re.compile(r'\bL\d{2,}\b'),
}
out = {}
for ID in ids:
    S = g['Src'](ID)
    res = {}
    for kind, wb, sh in (('design', g['build_design'](S), '7.VALIDATION'), ('analysis', g['build_analysis'](S), '3.VALIDATION취합')):
        cells = [str(c.value) for row in wb[sh].iter_rows() for c in row if c.value not in (None, '')]
        res[kind] = cells
    out[ID] = res
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), OUTF), 'w', encoding='utf-8'), ensure_ascii=False)
_log = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), OUTF + '.txt'), 'w', encoding='utf-8')
def print(*a): _log.write(' '.join(str(x) for x in a) + '\n'); sys.stdout.write(' '.join(str(x) for x in a) + '\n') if a and a[0] == 'screens' else None
tot = {k: 0 for k in PATS}
for ID, r in out.items():
    for kind, cells in r.items():
        for t in cells:
            for k, p in PATS.items():
                for m in p.finditer(t):
                    tot[k] += 1
                    if SHOW: print(ID, kind, k, '|', t[max(0, m.start()-30):m.end()+20].replace('\n', ' '))
print('screens', len(out), 'counts', tot, 'total', sum(tot.values()))
