# -*- coding: utf-8 -*-
"""묶음5 Docs 반영(개선안 20261202234728_SELF_2). 프로젝트 자료 경로 = ROOT(vibe_ctx.project_root()), 도구 자산 경로 = TOOLS(vibe_ctx.tools_root()).
분류 = p4/root_usage.csv class 열(project, core). import 실패 = 종전 계산. 줄 끝(CRLF/LF) 유지. 종전 줄 1건 일치 때만 바꿈.
사용: python -u apply.py [--dry]
"""
import os, sys
sys.stdout.reconfigure(encoding='utf-8')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
DOCS = os.path.join(REPO, 'tools', 'Docs')
TAG = '# 2026-12-03 VMO 20261202234728_SELF_2: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()(NSCM = 종전 tools/Docs/../.. 와 그 아래 tools). import 실패 = 종전 계산'
FILE = 'os.path.abspath(__file__)'


def block(extra_try=(), extra_exc=()):
    return [
        TAG,
        "_HARNESS_DIR = os.path.join(os.path.dirname(os.path.dirname(%s)), 'Harness')" % FILE,
        'try:',
        '    if _HARNESS_DIR not in sys.path:',
        '        sys.path.append(_HARNESS_DIR)',
        '    import vibe_ctx as _vc',
        '    ROOT = _vc.project_root()',
        '    TOOLS = _vc.tools_root()',
    ] + ['    ' + x for x in extra_try] + [
        'except Exception:',
        "    ROOT = os.path.abspath(os.path.join(os.path.dirname(%s), '..', '..'))" % FILE,
        '    TOOLS = os.path.dirname(os.path.dirname(%s))' % FILE,
    ] + ['    ' + x for x in extra_exc]


NEST = "os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))"
DS_OLD_B = "        sys.path.insert(0, os.path.join(%s, 'tools', 'Docs')); import doc_style; doc_style.before_save(wb)" % NEST
DS_NEW_B = "        sys.path.insert(0, os.path.join(TOOLS, 'Docs')); import doc_style; doc_style.before_save(wb)"
VER_OLD = "sys.path.insert(0, os.path.join(%s, 'tools', 'Harness', 'verify'))  # asis_variant" % NEST
VER_NEW = "sys.path.insert(0, os.path.join(TOOLS, 'Harness', 'verify'))  # asis_variant"
HR = "HERE = os.path.dirname(os.path.abspath(__file__))"
HR_ROOT = HR + "; ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))"
R_FILE = "ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))"


def ds_after(var):
    return ("        sys.path.insert(0, os.path.join(%s, 'tools', 'Docs')); import doc_style; doc_style.after_save(%s)" % (NEST, var),
            ["        sys.path.insert(0, os.path.join(TOOLS, 'Docs')); import doc_style; doc_style.after_save(%s)" % var])


PLAN = {
    'doc_style.py': [
        ("ROOT = os.path.dirname(os.path.dirname(HERE))", block()),
        ("    vm = os.path.join(ROOT, 'tools', 'VibeManager')", ["    vm = os.path.join(TOOLS, 'VibeManager')"]),
    ],
    'make_docs.py': [
        (VER_OLD, block() + [VER_NEW]),
        (HR_ROOT, [HR]),
        (DS_OLD_B, [DS_NEW_B]),
        ds_after('out'),
    ],
    'make_testcases.py': [
        (HR_ROOT, [HR] + block()),
        (VER_OLD, [VER_NEW]),
        ("        self.users = read_json(os.path.join(ROOT, 'tools', 'E2E', 'users.json'), {}) or {}",
         ["        self.users = read_json(os.path.join(TOOLS, 'E2E', 'users.json'), {}) or {}"]),
        ("RULE_NAME = {r['rule_id']: r['name'] for r in read_csv(os.path.join(ROOT, 'tools', 'Harness', 'verify', 'detect_rules.csv'))}",
         ["RULE_NAME = {r['rule_id']: r['name'] for r in read_csv(os.path.join(TOOLS, 'Harness', 'verify', 'detect_rules.csv'))}"]),
        (DS_OLD_B, [DS_NEW_B]),
        ds_after('p'),
    ],
    'md2xlsx.py': [
        (HR_ROOT, [HR] + block()),
        (DS_OLD_B, [DS_NEW_B]),
        ds_after('out'),
    ],
    'ops_manual.py': [
        ("ROOT = um.ROOT", ["ROOT = um.ROOT  # 2026-12-03 VMO 20261202234728_SELF_2: 프로젝트 루트, 도구 폴더 = user_manual 이 vibe_ctx 로 해석", "TOOLS = um.TOOLS"]),
        ("sys.path.insert(0, os.path.join(ROOT, 'tools', 'Analysis'))", ["sys.path.insert(0, os.path.join(TOOLS, 'Analysis'))"]),
    ],
    'ops_struct.py': [
        ("import os, re, csv, glob", ["import os, re, csv, glob, sys"]),
        (R_FILE, block()),
        ("TOBE_RULES = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'tobe_rule_registry.csv')",
         ["TOBE_RULES = os.path.join(TOOLS, 'Harness', 'rules', 'tobe_rule_registry.csv')"]),
    ],
    'ops_tobe.py': [
        (R_FILE, block()),
        ("sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))", ["sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))"]),
        ("sys.path.insert(0, os.path.join(ROOT, 'tools', 'Analysis'))", ["sys.path.insert(0, os.path.join(TOOLS, 'Analysis'))"]),
    ],
    'screen_status.py': [
        (R_FILE, block(['HARNESS_FILE = _vc.harness_file()'], ["HARNESS_FILE = os.path.join(TOOLS, 'Harness', 'harness.json')"])),
        ("        with open(os.path.join(ROOT, 'tools', 'Harness', 'harness.json'), encoding='utf-8-sig') as f:",
         ["        with open(HARNESS_FILE, encoding='utf-8-sig') as f:"]),
        ("        sys.path.insert(0, os.path.join(ROOT, 'tools', 'Harness', 'verify'))",
         ["        sys.path.insert(0, os.path.join(TOOLS, 'Harness', 'verify'))"]),
    ],
    'ui_design.py': [
        ("ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))", block()),
        ("sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'DbConn'), os.path.join(ROOT, 'tools', 'Harness', 'verify')]",
         ["sys.path[:0] = [HERE, os.path.join(TOOLS, 'DbConn'), os.path.join(TOOLS, 'Harness', 'verify')]"]),
        ("    for r in rcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'map_screen.csv')):",
         ["    for r in rcsv(os.path.join(TOOLS, 'Harness', 'rules', 'map_screen.csv')):"]),
        ("        rc, ev = run([sys.executable, os.path.join(ROOT, 'tools', 'Harness', 'verify', 'prereq.py'), sid, '--docs', '--asis', asis], 7200)",
         ["        rc, ev = run([sys.executable, os.path.join(TOOLS, 'Harness', 'verify', 'prereq.py'), sid, '--docs', '--asis', asis], 7200)"]),
        ("            rc, ev = run([sys.executable, os.path.join(ROOT, 'tools', 'DbConn', 'export_tobe_meta.py')], 1800)",
         ["            rc, ev = run([sys.executable, os.path.join(TOOLS, 'DbConn', 'export_tobe_meta.py')], 1800)"]),
        ("    return next((r for r in rcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'vmw_screen_rules.csv')) if (r.get('id') or '').upper() == sid and r.get('rule') in ('exclude', 'alias')), None)",
         ["    return next((r for r in rcsv(os.path.join(TOOLS, 'Harness', 'rules', 'vmw_screen_rules.csv')) if (r.get('id') or '').upper() == sid and r.get('rule') in ('exclude', 'alias')), None)"]),
        ("    return next((r for r in rcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'ui_design_split.csv')) if (r.get('id') or '').upper() == sid), None)",
         ["    return next((r for r in rcsv(os.path.join(TOOLS, 'Harness', 'rules', 'ui_design_split.csv')) if (r.get('id') or '').upper() == sid), None)"]),
    ],
    'ui_design_lookup.py': [
        ("    tmp = tempfile.mkdtemp(prefix='udlookup_'); oroot, oenv = U.ROOT, os.environ.get('UIDESIGN_DIR')",
         ["    tmp = tempfile.mkdtemp(prefix='udlookup_'); oroot, oenv = U.ROOT, os.environ.get('UIDESIGN_DIR')",
          "    otools = U.TOOLS; U.TOOLS = os.path.join(tmp, 'tools')  # 2026-12-03 VMO 20261202234728_SELF_2: 도구 폴더도 임시 폴더로(종전 U.ROOT/tools 와 같음)"]),
        ("        U.ROOT = oroot", ["        U.ROOT = oroot; U.TOOLS = otools"]),
    ],
    'user_manual.py': [
        (R_FILE, block()),
        ("sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))", ["sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))"]),
        ("        with open(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'vmw_screen_rules.csv'), encoding='utf-8-sig') as fh:",
         ["        with open(os.path.join(TOOLS, 'Harness', 'rules', 'vmw_screen_rules.csv'), encoding='utf-8-sig') as fh:"]),
        ("SPLIT_CSV = ('tools', 'Harness', 'rules', 'ui_design_split.csv')", ["SPLIT_CSV = ('Harness', 'rules', 'ui_design_split.csv')  # TOOLS 기준"]),
        ("        with open(os.path.join(ROOT, *SPLIT_CSV), encoding='utf-8-sig', newline='') as fh:",
         ["        with open(os.path.join(TOOLS, *SPLIT_CSV), encoding='utf-8-sig', newline='') as fh:"], 2),
        ("    p = os.path.join(ROOT, *SPLIT_CSV)", ["    p = os.path.join(TOOLS, *SPLIT_CSV)"]),
        ("        sys.path.insert(0, os.path.join(ROOT, 'tools', 'Docs')); import doc_style",
         ["        sys.path.insert(0, os.path.join(TOOLS, 'Docs')); import doc_style"]),
    ],
    'vm_intro.py': [
        (R_FILE, block()),
        ("VM = os.path.join(ROOT, 'tools', 'VibeManager')", ["VM = os.path.join(TOOLS, 'VibeManager')"]),
        ("    tr = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'tobe_rule_registry.csv')",
         ["    tr = os.path.join(TOOLS, 'Harness', 'rules', 'tobe_rule_registry.csv')"]),
        ("        sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))", ["        sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))"]),
    ],
}

dry = '--dry' in sys.argv
bad = 0
for fn, reps in PLAN.items():
    p = os.path.join(DOCS, fn)
    raw = open(p, 'rb').read()
    txt = raw.decode('utf-8')
    eol = '\r\n' if b'\r\n' in raw else '\n'
    cr0 = raw.count(b'\r')
    if '20261202234728_SELF_2' in txt:
        print('[이미 반영] %s' % fn)
        continue
    lines = txt.split(eol)
    n = 0
    for rep in reps:
        old, new = rep[0], rep[1]
        want = rep[2] if len(rep) > 2 else 1
        idx = [i for i, l in enumerate(lines) if l == old]
        if len(idx) != want:
            print('[불일치] %s 일치 %d줄(기대 %d): %s' % (fn, len(idx), want, old[:100]))
            bad += 1
            continue
        for i in reversed(idx):
            lines[i:i + 1] = new
            n += 1
    data = eol.join(lines).encode('utf-8')
    if eol == '\n' and b'\r' in data:
        print('[CR 섞임] %s' % fn); bad += 1; continue
    if not dry and not bad:
        open(p, 'wb').write(data)
    print('%s %s 바꿈 %d곳 · 줄 끝 %s · CR %d → %d' % ('[시험]' if dry or bad else '[반영]', fn, n, 'CRLF' if eol == '\r\n' else 'LF', cr0, data.count(b'\r')))
print('불일치 %d' % bad)
sys.exit(1 if bad else 0)
