# -*- coding: utf-8 -*-
"""묶음6 그 밖 폴더 반영(개선안 20261202234731_SELF_2). 프로젝트 자료 경로 = ROOT(vibe_ctx.project_root()), 도구 자산 경로 = TOOLS(vibe_ctx.tools_root()),
harness.json = HARNESS_FILE(vibe_ctx.harness_file()). 형제 import(자기 폴더, 같은 도구 폴더 안 파일) 는 그대로. import 실패 = 종전 계산.
줄 끝(CRLF/LF) 유지. 종전 줄이 기대 건수만큼 일치할 때만 바꿈.
사용: python -u apply.py [--dry]
"""
import os, sys
sys.stdout.reconfigure(encoding='utf-8')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
KEY = '20261202234731_SELF_2'
TAG = '# 2026-12-03 VMO %s: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()%s(NSCM = 종전 값). import 실패 = 종전 계산'


def tools_expr(depth):
    """depth = tools 아래 폴더 깊이(tools/X/f.py = 1, tools/X/Y/f.py = 2)"""
    e = '_vc_os.path.abspath(__file__)'
    for _ in range(depth + 1):
        e = '_vc_os.path.dirname(%s)' % e
    return e


def block(depth, root_old=None, harness=False):
    """root_old = 종전 ROOT 식(None 이면 ROOT 를 만들지 않음)"""
    te = tools_expr(depth)
    L = [TAG % (KEY, ', harness.json = vibe_ctx.harness_file()' if harness else ''),
         'import os as _vc_os, sys as _vc_sys',
         "_HARNESS_DIR = _vc_os.path.join(%s, 'Harness')" % te,
         'try:',
         '    if _HARNESS_DIR not in _vc_sys.path:',
         '        _vc_sys.path.append(_HARNESS_DIR)',
         '    import vibe_ctx as _vc']
    if root_old:
        L.append('    ROOT = _vc.project_root()')
    L.append('    TOOLS = _vc.tools_root()')
    if harness:
        L.append('    HARNESS_FILE = _vc.harness_file()')
    L.append('except Exception:')
    if root_old:
        L.append('    ROOT = ' + root_old)
    L.append('    TOOLS = ' + te)
    if harness:
        L.append("    HARNESS_FILE = _vc_os.path.join(TOOLS, 'Harness', 'harness.json')")
    return L


R2F = "os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))"
R3F = "os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))"
R2H = "os.path.abspath(os.path.join(HERE, '..', '..'))"
R3H = "os.path.abspath(os.path.join(HERE, '..', '..', '..'))"
HR = 'HERE = os.path.dirname(os.path.abspath(__file__))'
DB_ABS = r"sys.path.insert(0, r'c:\Projects\NSCM\tools\DbConn')"
DB_NEW = "sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))"
DB_NEW_NOOS = "sys.path.insert(0, _vc_os.path.join(TOOLS, 'DbConn'))"
QJ = "    q = json.load(io.open(os.path.join(ROOT, 'tools', 'VibeManager', 'quick.json'), encoding='utf-8-sig'))"
QJ_NEW = "    q = json.load(io.open(os.path.join(TOOLS, 'VibeManager', 'quick.json'), encoding='utf-8-sig'))"
DBR = "    sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))"
DBR_NEW = "    sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))"
SP_DD = "sys.path[:0] = [os.path.join(ROOT, 'tools', 'Docs'), os.path.join(ROOT, 'tools', 'DbConn')]"
SP_DD_NEW = "sys.path[:0] = [os.path.join(TOOLS, 'Docs'), os.path.join(TOOLS, 'DbConn')]"

A = 'tools/Analysis/'
P = A + 'ssp_it_precheck/'
PLAN = {
    A + 'asis_batch_facts.py': [
        ("OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'Doc', 'asisfacts', 'db', 'batch')",
         block(1, "os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))") +
         ["OUT = os.path.join(ROOT, 'Doc', 'asisfacts', 'db', 'batch')"]),
    ],
    A + 'lookup_migrate/lookup_migrate.py': [
        ('ROOT = ' + R3F, block(2, R3F)),
        (QJ, [QJ_NEW]),
        (DBR, [DBR_NEW]),
    ],
    A + 'perf_check/perf_check.py': [
        ('ROOT = ' + R3F, block(2, R3F)),
        (QJ.replace('    q = ', '    q = '), [QJ_NEW]),
        (DBR, [DBR_NEW]),
    ],
    A + 'ssp_batch_vt/fetch_facts.py': [
        (HR + '; ROOT = ' + R3H, [HR] + block(2, R3H)),
        (SP_DD, [SP_DD_NEW]),
    ],
    A + 'ssp_batch_vt/vt.py': [
        (HR + '; ROOT = ' + R3H, [HR] + block(2, R3H)),
        (SP_DD, [SP_DD_NEW]),
    ],
    A + 'ssp_batch_vt/fix6_gen.py': [
        (r"OUT = r'c:\Projects\NSCM\_artifacts\_deploy_packages\SSP_BATCH_FIX6_CLOUD_20261130\A_DB'",
         block(2, R3F) + ["OUT = os.path.join(ROOT, '_artifacts', '_deploy_packages', 'SSP_BATCH_FIX6_CLOUD_20261130', 'A_DB')"]),
    ],
    A + 'ssp_flow.py': [
        (HR + '; ROOT = ' + R2H, [HR] + block(1, R2H)),
        ("sys.path.insert(0, os.path.join(ROOT, 'tools', 'Harness', 'verify'))", ["sys.path.insert(0, os.path.join(TOOLS, 'Harness', 'verify'))"]),
    ],
    A + 'ssp_master.py': [(HR + '; ROOT = ' + R2H, [HR] + block(1, R2H))],
    A + 'ssp_ref.py': [(HR + '; ROOT = ' + R2H, [HR] + block(1, R2H))],
    A + 'ssp_ref_extract.py': [(HR + '; ROOT = ' + R2H, [HR] + block(1, R2H))],
    A + 'ssp_shipplan.py': [(HR + '; ROOT = ' + R2H, [HR] + block(1, R2H))],
    A + 'verify_query/verify_query.py': [
        ('ROOT = ' + R3H, block(2, R3H)),
        ("        sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))", ["        sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))"]),
        ("    sys.path.insert(0, os.path.join(ROOT, 'tools', 'Analysis', 'perf_check'))", ["    sys.path.insert(0, os.path.join(TOOLS, 'Analysis', 'perf_check'))"]),
        (DBR, [DBR_NEW], 2),
    ],
    P + 'sqlplus_dryrun.py': [("ROOT = r'c:\\Projects\\NSCM'", block(2, R3F))],
    'tools/CommonSync/common_sync.py': [('ROOT = ' + R2H, block(1, R2H))],
    'tools/CommonSync/screen_sync.py': [
        (HR + '; ROOT = ' + R2H, [HR] + block(1, R2H, harness=True)),
        ("sys.path.insert(0, os.path.join(ROOT, 'tools', 'Harness', 'verify'))", ["sys.path.insert(0, os.path.join(TOOLS, 'Harness', 'verify'))"]),
        ("        scope = json.load(open(os.path.join(ROOT, 'tools', 'Harness', 'harness.json'), encoding='utf-8')).get('repairScope') or 'DB_FE'",
         ["        scope = json.load(open(HARNESS_FILE, encoding='utf-8')).get('repairScope') or 'DB_FE'"]),
    ],
    'tools/Env/fe_gen_i18n.py': [('ROOT = ' + R2F, block(1, R2F))],
    'tools/Recon/xlsx_to_csv.py': [
        (r"doc = sys.argv[sys.argv.index('--doc') + 1] if '--doc' in sys.argv else r'C:\Projects\NSCM\Doc'",
         block(1, "os.path.dirname(os.path.dirname(HERE))") +
         ["doc = sys.argv[sys.argv.index('--doc') + 1] if '--doc' in sys.argv else os.path.join(ROOT, 'Doc')"]),
    ],
    'tools/AsisLocal/asis_env_check.py': [
        ('ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))',
         block(1, 'os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))')),
    ],
    'tools/CloudPkg/cloud_pkg.py': [
        ('ROOT = ' + R2H, block(1, R2H, harness=True)),
        ("sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))", ["sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))"]),
        ("sys.path.insert(0, os.path.join(ROOT, 'tools', 'CommonSync'))", ["sys.path.insert(0, os.path.join(TOOLS, 'CommonSync'))"]),
        ("    cmd = [sys.executable, os.path.join(ROOT, 'tools', 'CommonSync', 'common_sync.py'), '--upload-prepare', '--fe', FE_ROOT,",
         ["    cmd = [sys.executable, os.path.join(TOOLS, 'CommonSync', 'common_sync.py'), '--upload-prepare', '--fe', FE_ROOT,"]),
        ("        with open(os.path.join(ROOT, 'tools', 'Harness', 'harness.json'), encoding='utf-8-sig') as f:",
         ["        with open(HARNESS_FILE, encoding='utf-8-sig') as f:"]),
    ],
}
# ssp_it_precheck 절대 경로 DbConn(os import 없는 파일은 _vc_os 사용)
for fn, has_os in (('dbeaver_test.py', 1), ('gen_cutoff_sql.py', 1), ('gen_kpi_br_diag.py', 0), ('gen_kpi_sql.py', 0), ('gen_sql_files.py', 1),
                   ('invalid_diag.py', 1), ('lookup_emptyconv.py', 0), ('lookup_group.py', 0), ('lookup_merge_verify.py', 0),
                   ('lookup_rowdiff.py', 0), ('lookup_scan.py', 1), ('lookup_ssp_target.py', 1), ('lookup_writers.py', 0),
                   ('planid_check.py', 1), ('vq_asis_test.py', 1), ('vq_test.py', 1)):
    PLAN[P + fn] = [(DB_ABS, block(2) + [DB_NEW if has_os else DB_NEW_NOOS])]

JS = {
    'tools/Recon/recon.js': [
        ("const cfg = JSON.parse(fs.readFileSync(opt('--config', path.join(__dirname, '..', 'Harness', 'harness.json')), 'utf8').replace(/^\ufeff/, ''));",
         ["// 2026-12-03 VMO %s: harness.json 기본 경로 = vibe-ctx.harnessFile()(NSCM = 종전 tools/Harness/harness.json). 해석 실패 = 종전 경로" % KEY,
          "const HARNESS_JSON = (() => { try { return require(path.join(__dirname, '..', 'VibeManager', 'vibe-ctx')).harnessFile(); } catch (_) { return path.join(__dirname, '..', 'Harness', 'harness.json'); } })();",
          "const cfg = JSON.parse(fs.readFileSync(opt('--config', HARNESS_JSON), 'utf8').replace(/^\ufeff/, ''));"]),
    ],
}
PLAN.update(JS)

dry = '--dry' in sys.argv
bad = 0
outs = {}
for fn, reps in PLAN.items():
    p = os.path.join(REPO, fn)
    raw = open(p, 'rb').read()
    txt = raw.decode('utf-8')
    eol = '\r\n' if b'\r\n' in raw else '\n'
    cr0 = raw.count(b'\r')
    if KEY in txt:
        print('[이미 반영] %s' % fn)
        continue
    lines = txt.split(eol)
    n = 0
    fbad = 0
    for rep in reps:
        old, new = rep[0], rep[1]
        want = rep[2] if len(rep) > 2 else 1
        idx = [i for i, l in enumerate(lines) if l == old]
        if len(idx) != want:
            print('[불일치] %s 일치 %d줄(기대 %d): %s' % (fn, len(idx), want, old[:110]))
            fbad += 1
            continue
        for i in reversed(idx):
            lines[i:i + 1] = new
            n += 1
    data = eol.join(lines).encode('utf-8')
    if eol == '\n' and b'\r' in data:
        print('[CR 섞임] %s' % fn); fbad += 1
    bad += fbad
    outs[p] = data
    print('%s %s 바꿈 %d곳 · 줄 끝 %s · CR %d → %d' % ('[시험]' if dry else '[준비]', fn, n, 'CRLF' if eol == '\r\n' else 'LF', cr0, data.count(b'\r')))
if not dry and not bad:
    for p, data in outs.items():
        open(p, 'wb').write(data)
    print('[반영] %d파일 씀' % len(outs))
print('대상 %d파일 · 불일치 %d' % (len(PLAN), bad))
sys.exit(1 if bad else 0)
