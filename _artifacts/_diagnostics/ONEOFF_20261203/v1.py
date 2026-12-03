import sys, os
p = 'C:/Projects/NSCM/Doc/verify/_REPORT_session_open_oneoff_20261201.md'
if not os.path.exists(p):
    print('파일 없음 · 표 행 0'); sys.exit(1)
L = open(p, encoding='utf-8').read().split('\n')
i = next(k for k, l in enumerate(L) if l.startswith('## 3.'))
rows = []
hdr = None
for l in L[i + 1:]:
    if l.startswith('## '):
        break
    if not l.startswith('|'):
        continue
    c = [x.strip() for x in l.strip().strip('|').split('|')]
    if hdr is None:
        hdr = c; continue
    if set(''.join(c)) <= set('-: '):
        continue
    rows.append(c)
ki = hdr.index('근거')
empty = [r[0] for r in rows if len(r) <= ki or not r[ki]]
bad_cols = [r[0] for r in rows if len(r) != len(hdr)]
print(f'표 행 수 {len(rows)} · 근거 칸 빈 행 {len(empty)} {empty} · 칸 수 어긋난 행 {len(bad_cols)} {bad_cols} · 번호 {[r[0] for r in rows]}')
sys.exit(0 if len(rows) == 11 and not empty and not bad_cols else 1)
