"""묶음1 a~e: 모듈 맨 앞 ROOT 계산 줄 → vibe_ctx 머리 3줄. 줄 끝(CRLF/LF) 유지, 바이트 쓰기
python -u transform.py [--write]
"""
import os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = r'C:\Projects\NSCM'
WRITE = '--write' in sys.argv
files = [l.strip() for l in open(os.path.join(HERE, 'files.txt'), encoding='utf-8') if l.strip()]

ROOT_RE = re.compile(r"ROOT = os\.path\.abspath\(os\.path\.join\((?:HERE|os\.path\.dirname\(__file__\)|os\.path\.dirname\(os\.path\.abspath\(__file__\)\)), '\.\.', '\.\.', '\.\.'\)\)")
OLD = "os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))"
HARNESS_PARENT = "os.path.dirname(os.path.dirname(os.path.abspath(__file__)))"
LOAD_H = {'combo_oracle.py', 'criteria_build.py', 'dedup_general.py', 'dedup_screen.py'}
HFILE = {'e2e_shard.py', 'eg_chain.py'}


def header(name):
    imp = 'project_root as _vc_root'
    exc = ''
    tail = []
    if name in LOAD_H:
        imp += ', load_harness as _vc_harness'
        exc = "; _vc_harness = lambda: json.load(open(os.path.join(ROOT, 'tools', 'Harness', 'harness.json'), encoding='utf-8-sig'))"
    if name in HFILE:
        imp += ', harness_file as _vc_hfile'
        exc = "; _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')"
        tail = ['_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)']
    return ['try:',
            f'    import sys; sys.path.append({HARNESS_PARENT}); from vibe_ctx import {imp}; ROOT = _vc_root()',
            f'except Exception: ROOT = {OLD}{exc}'] + tail


report = []
for f in files:
    p = os.path.join(REPO, f)
    b = open(p, 'rb').read()
    nl = b'\r\n' if b.count(b'\r\n') > 0 else b'\n'
    crlf_n = b.count(b'\r\n')
    lf_n = b.count(b'\n')
    text = b.decode('utf-8')
    lines = text.split(nl.decode())
    name = os.path.basename(f)
    hits = [i for i, l in enumerate(lines) if not l.startswith((' ', '\t')) and ROOT_RE.search(l)]
    if not hits:
        report.append((f, 'ROOT 줄 없음(모듈 맨 앞)'))
        continue
    if len(hits) > 1:
        report.append((f, f'ROOT 줄 {len(hits)}개 — 손으로'))
        continue
    i = hits[0]
    l = lines[i]
    parts = [s.strip() for s in l.split('; ')]
    k = [j for j, s in enumerate(parts) if ROOT_RE.fullmatch(s.split('  #')[0].strip())]
    if len(k) != 1:
        report.append((f, '줄 나누기 실패 ' + l))
        continue
    k = k[0]
    comment = ''
    if '  #' in parts[k]:
        comment = parts[k][parts[k].index('  #'):]
    before, after = parts[:k], parts[k + 1:]
    new = []
    if before:
        new.append('; '.join(before))
    new += header(name)
    if comment:
        new[-1 - (1 if name in HFILE else 0)] += comment
    if after:
        new.append('; '.join(after))
    # align_check: ROOT 전에 ROOT 기준 경로를 쓰는 줄 → 머리를 그 줄 앞으로
    if name == 'align_check.py':
        j16 = [j for j, x in enumerate(lines) if x.startswith("sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '_artifacts', '_diagnostics'))")]
        assert len(j16) == 1 and j16[0] < i and not before and not after
        del lines[i]
        lines[j16[0]] = "sys.path.insert(0, os.path.join(ROOT, '_artifacts', '_diagnostics'))"
        lines[j16[0]:j16[0]] = new
    else:
        lines[i:i + 1] = new
    out = nl.decode().join(lines).encode('utf-8')
    report.append((f, f'줄 {i + 1}: {l[:90]} → {len(new)}줄'))
    if WRITE:
        open(p, 'wb').write(out)
        b2 = open(p, 'rb').read()
        if nl == b'\r\n':
            assert b2.count(b'\r\n') == b2.count(b'\n'), f
        else:
            assert b2.count(b'\r\n') == 0, f
    else:
        if f.endswith(('a1_live.py', 'align_check.py', 'e2e_shard.py', 'combo_oracle.py', 'asis_layout.py')):
            s = max(0, i - 3)
            print('-----', f)
            print('\n'.join(lines[s:s + len(new) + 6]))
for f, m in report:
    print(f, '|', m)
print('파일', len(report), '변환', sum(1 for _, m in report if m.startswith('줄 ')), 'WRITE' if WRITE else 'DRY')
