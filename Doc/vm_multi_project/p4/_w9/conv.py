# 개선안 20261202234725_SELF 작업용 변환(항목 7·8 과 같은 머리 줄 틀). 사용: python -u conv.py [--dry]
import os, re, sys
ROOT = r'C:\Projects\NSCM'
DRY = '--dry' in sys.argv
fs = open(os.path.join(ROOT, 'Doc/vm_multi_project/p4/B1/_w9_list.txt'), encoding='utf-8').read().split()
SKIP = {'pattern_coverage.py', 'scenario_env.py'}  # 다른 모듈 ROOT(ER.ROOT) 사용, 항목 7 doc_patterns.py 와 같은 처리

X = r"(?:HERE|_HERE_|os\.path\.dirname\(__file__\)|os\.path\.dirname\(os\.path\.abspath\(__file__\)\))"
ROOTX = r"os\.path\.(?:abspath|normpath)\(os\.path\.join\(" + X + r", '\.\.', '\.\.', '\.\.'\)\)"
# 1) 단독 줄  2) HERE 한 줄 + ROOT (+ 뒤 문장)
R_ALONE = re.compile(r"^(?P<v>ROOT|_ROOT_) = " + ROOTX + r"(?P<rest>(?:; .*)?)$")
R_ONE = re.compile(r"^(?P<h>(?:HERE|_HERE_) = os\.path\.dirname\(os\.path\.abspath\(__file__\)\)); (?P<v>ROOT|_ROOT_) = " + ROOTX + r"(?P<rest>(?:; .*)?)$")
HREAD = re.compile(r"os\.path\.join\(ROOT, 'tools', 'Harness', 'harness\.json'\)|P\('tools', 'Harness', 'harness\.json'\)")
R_PATH = re.compile(r"^PATH = os\.path\.abspath\(os\.path\.join\(os\.path\.dirname\(__file__\), '\.\.', 'harness\.json'\)\)$")
HDR = "    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); "


def root_block(v, hf):
    imp = 'from vibe_ctx import project_root as _vc_root' + (', harness_file as _vc_hfile' if hf else '')
    out = ['try:', HDR + imp + '; %s = _vc_root()' % v,
           "except Exception: %s = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))" % v
           + ("; _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')" if hf else '')]
    if hf:
        out += ['_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)',
                "def _harness_path(): return _vc_hfile() if ROOT == _ROOT0 else os.path.join(ROOT, 'tools', 'Harness', 'harness.json')  # harness.json = vibe_ctx harness_file()(개선안 20261202234725_SELF)"]
    return out


rep = []
for f in fs:
    name = f.split('/')[-1]
    p = os.path.join(ROOT, f)
    raw = open(p, 'rb').read()
    crlf = b'\r\n' in raw
    nl = '\r\n' if crlf else '\n'
    text = raw.decode('utf-8')
    bom = text.startswith('\ufeff')
    if bom:
        text = text[1:]
    lines = text.split(nl)
    if name in SKIP:
        rep.append((name, 'skip', 0, 0, 0)); continue
    code_reads = [i for i, l in enumerate(lines) if HREAD.search(l) and not l.lstrip().startswith('#')]
    hf = bool(code_reads)
    new, nroot, nread, npath = [], 0, 0, 0
    for i, l in enumerate(lines):
        m1 = R_ONE.match(l)
        m2 = None if m1 else R_ALONE.match(l)
        mp = R_PATH.match(l)
        if m1 or m2:
            m = m1 or m2
            v = m.group('v')
            if m1:
                new.append(m1.group('h'))
            new += root_block(v, hf and v == 'ROOT')
            rest = m.group('rest')
            if rest:
                new.append(rest[2:])
            nroot += 1
            continue
        if mp:
            new += ['try:', HDR + 'from vibe_ctx import harness_file as _vc_hfile; PATH = _vc_hfile()  # harness.json = vibe_ctx harness_file()(개선안 20261202234725_SELF)',
                    "except Exception: PATH = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'harness.json'))"]
            npath += 1
            continue
        if i in code_reads:
            l2, k = HREAD.subn('_harness_path()', l)
            nread += k
            l = l2
        if name == 'test_unverified_gate.py' and l == "sys.path.insert(0, r'c:\\Projects\\NSCM\\tools\\Harness\\verify')":
            l = 'sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))'
            nroot += 1
        new.append(l)
    if hf and not any('_harness_path():' in x for x in new):
        print('ERROR harness read without ROOT block', name)
    out = ('\ufeff' if bom else '') + nl.join(new)
    orig = raw.decode('utf-8')
    if out != orig and not DRY:
        open(p, 'wb').write(out.encode('utf-8'))
    rep.append((name, 'changed' if out != orig else 'same', nroot, nread, npath))
for r in rep:
    print('%-28s %-7s root=%d hread=%d path=%d' % r)
print('changed', sum(1 for r in rep if r[1] == 'changed'), '/', len(rep))
