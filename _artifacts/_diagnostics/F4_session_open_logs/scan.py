import os, sys, glob, json, time
base = os.path.expanduser('~/.claude/projects/c--Projects-NSCM/')
pats = {
    'hook_cmd': 'check-vm-doc-style',
    'hook_warn': '[문장 규칙 경고]',
    'harness_screen': '[Harness] 화면',
    'r13': '"R13"',
    'trace_all': 'trace_all',
    'syn_check_opt': '--syn-check',
}
files = sorted(glob.glob(base + '*.jsonl'))
tot = sum(os.path.getsize(f) for f in files)
out = open(sys.argv[1], 'w', encoding='utf-8')
out.write(f'files={len(files)} bytes={tot} scan_start={time.strftime("%F %T")}\n')
hits = {k: [] for k in pats}
for fn in files:
    with open(fn, encoding='utf-8', errors='replace') as f:
        for i, ln in enumerate(f, 1):
            for k, p in pats.items():
                if p in ln:
                    ts = ''
                    j = ln.find('"timestamp":"')
                    if j >= 0:
                        ts = ln[j + 13:j + 37]
                    typ = ''
                    j = ln.find('"type":"')
                    if j >= 0:
                        typ = ln[j + 8:j + 30].split('"')[0]
                    k2 = ln.find(p)
                    hits[k].append((ts, os.path.basename(fn)[:8], i, typ, ln[max(0, k2 - 200):k2 + 300].replace('\n', ' ')))
for k, v in hits.items():
    out.write(f'\n#### {k} count={len(v)}\n')
    v.sort()
    for h in v[:8] + (v[-8:] if len(v) > 16 else v[8:]):
        out.write(f'{h[0]} {h[1]}:{h[2]} {h[3]} | {h[4]}\n')
out.write(f'scan_end={time.strftime("%F %T")}\n')
out.close()
