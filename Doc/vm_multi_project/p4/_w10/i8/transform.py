"""묶음1 f~l(개선안 20261202234724_SELF): 모듈 맨 앞 ROOT 계산 줄 → vibe_ctx 머리. 항목 7 transform.py 와 같은 틀.
harness.json 을 읽는 6개 파일은 _harness_path()(= vibe_ctx harness_file, 자기 시험이 ROOT 를 바꾸면 종전 경로)로 바꿈.
줄 끝(CRLF/LF) 유지, 바이트 쓰기.  python -u transform.py [--write]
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
HFILE = {'gen_param_map.py', 'impl_engine.py', 'judge.py', 'ledger.py', 'llm_call.py', 'llm_review.py'}
H_OLD = ["P('tools', 'Harness', 'harness.json')", "os.path.join(ROOT, 'tools', 'Harness', 'harness.json')"]
SKIP = {'g2_asis.py', 'gen_expect.py', 'gen_expect_recall.py', 'judge_e4f1_selftest.py', 'judge_lockfile_selftest.py', 'judge_popup_selftest.py'}
GAG_OLD = "        root = " + OLD
GAG_NEW = ["        try:",
           f"            sys.path.append({HARNESS_PARENT}); from vibe_ctx import project_root as _vc_root; root = _vc_root()",
           f"        except Exception: root = {OLD}"]


def header(name):
    imp = 'project_root as _vc_root'
    exc = ''
    tail = []
    if name in HFILE:
        imp += ', harness_file as _vc_hfile'
        exc = "; _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')"
        tail = ['_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)',
                "def _harness_path(): return _vc_hfile() if ROOT == _ROOT0 else os.path.join(ROOT, 'tools', 'Harness', 'harness.json')  # harness.json = vibe_ctx harness_file()(개선안 20261202234724_SELF)"]
    return ['try:',
            f'    import sys; sys.path.append({HARNESS_PARENT}); from vibe_ctx import {imp}; ROOT = _vc_root()',
            f'except Exception: ROOT = {OLD}{exc}'] + tail


report = []
for f in files:
    name = os.path.basename(f)
    if name in SKIP:
        report.append((f, '바꾸지 않음(형제 import 또는 다른 모듈 ROOT)'))
        continue
    p = os.path.join(REPO, f)
    b = open(p, 'rb').read()
    nl = b'\r\n' if b.count(b'\r\n') > 0 else b'\n'
    text = b.decode('utf-8')
    lines = text.split(nl.decode())
    if name == 'grid_absent_guard.py':
        k = [i for i, l in enumerate(lines) if l == GAG_OLD]
        assert len(k) == 1, f
        lines[k[0]:k[0] + 1] = GAG_NEW
        report.append((f, f'줄 {k[0] + 1}: 함수 안 root → 3줄'))
    else:
        hits = [i for i, l in enumerate(lines) if not l.startswith((' ', '\t')) and ROOT_RE.search(l)]
        if len(hits) != 1:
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
        assert '  #' not in parts[k], f
        before, after = parts[:k], parts[k + 1:]
        new = []
        if before:
            new.append('; '.join(before))
        new += header(name)
        if after:
            new.append('; '.join(after))
        lines[i:i + 1] = new
        nh = 0
        if name in HFILE:
            for j in range(i + len(new), len(lines)):
                for o in H_OLD:
                    if o in lines[j]:
                        nh += lines[j].count(o)
                        lines[j] = lines[j].replace(o, '_harness_path()')
        report.append((f, f'줄 {i + 1}: {l[:80]} → {len(new)}줄, harness 경로 {nh}곳'))
    out = nl.decode().join(lines).encode('utf-8')
    if WRITE:
        open(p, 'wb').write(out)
        b2 = open(p, 'rb').read()
        if nl == b'\r\n':
            assert b2.count(b'\r\n') == b2.count(b'\n'), f
        else:
            assert b2.count(b'\r\n') == 0, f
for f, m in report:
    print(f, '|', m)
print('파일', len(report), '변환', sum(1 for _, m in report if m.startswith('줄 ')), 'WRITE' if WRITE else 'DRY')
