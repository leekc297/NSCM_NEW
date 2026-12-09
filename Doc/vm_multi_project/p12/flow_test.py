# -*- coding: utf-8 -*-
"""P12 시험 러너(개선안 20261208230533_SELF, 2026-12-09)

근거
  Doc/VM_MULTI_PROJECT_PLAN_20261202.md 506줄 P12 완료 조건 '시험 프로젝트 2개(MES 등급 S, MES 등급 L)를 생성해 G1~G8 완주'
  Doc/verify/_TWO_SCREENS_DECISIONS.md 결정 L3(폴더 %TEMP%/vm_p12_mes_s, %TEMP%/vm_p12_mes_l), L5(시험용 자동 확정),
  L8(TO-BE 기술 고정 react18-nscm, springboot35-mybatis, oracle19c, wijmo-flexgrid. 등급 차이만 비교)
  구조 = Doc/vm_multi_project/p11/flow_test.py

순서(시험 프로젝트마다)
  1 마법사 생성  tools/VibeManager/vm-project-create.js plan → apply(마법사 화면 planInput 과 같은 입력. kind generative, domain, scale, tenancy)
                 앞 판 폴더가 있으면 지우고 새로 만듦(임시 폴더 아래 vm_p12_ 로 시작하는 폴더만 지움)
  2 생성 입력    마법사가 project.json 에 쓰는 생성 입력은 domain, scale, tenancy 3개뿐(vm-project-create.js:51).
                 G1 게이트(빈 입력 0)에 필요한 나머지 5개(industry, modules, langCurrency, regulation, tobeTech)를
                 project.json generative 칸에 채움. 채운 키는 결과 gaps 에 남김
  3 생성 흐름    node tools/Harness/generative/flow.js <루트> --test-confirm --until G8 --json(cwd = 루트, VIBE_PROJECT = 루트)
  4 집계        단계(G1~G8)별 상태, 게이트, 종료 코드, 걸린 ms, 산출 파일(있음, 없음), 승인 지점 자동 확정 5곳, flow 종료 코드
               G2 화면 수, G4 표 수, G4 권한 표 수(등급 S, L 비교용 기록. 3.9.4 표 대조 판정은 이 러너 밖)
  5 NSCM 쓰기   실행 전후 NSCM 저장소의 생성 흐름 산출 경로(vibe/gen, Doc/gen_decisions.md, Doc/spec/*.csv, 화면 키 이름 폴더)를 비교. 기대 0

종료 코드 0 = 두 프로젝트 G1~G8 done, flow 종료 코드 0, 산출 파일 없음 0, 자동 확정 5곳, NSCM 쓰기 0
          1 = 위 조건 중 하나라도 어긋남 · 2 = 실행 오류(도구 없음 등)

사용
  python -u Doc/vm_multi_project/p12/flow_test.py              결과 → Doc/vm_multi_project/p12/flow_test.json
  python -u Doc/vm_multi_project/p12/flow_test.py --only S      등급 S 프로젝트만
  python -u Doc/vm_multi_project/p12/flow_test.py --clean       끝나면 시험 프로젝트 폴더 지움(기본은 남김, 결정 L3)
  python -u Doc/vm_multi_project/p12/flow_test.py --selftest    집계 함수, 마법사 생성 자기 시험(생성 흐름 실행 없음)
"""
import datetime, glob, json, os, shutil, subprocess, sys, tempfile, time

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'flow_test.json')
TMP = tempfile.gettempdir()
CREATE_JS = os.path.join(REPO, 'tools', 'VibeManager', 'vm-project-create.js')
FLOW_JS = os.path.join(REPO, 'tools', 'Harness', 'generative', 'flow.js')
MODULES_CSV = os.path.join(REPO, 'tools', 'packs', 'domain', 'mes', 'modules.csv')
TIMEOUT = 3600
STEPS = ['G1', 'G2', 'G3', 'G3B', 'G4', 'G4A', 'G5', 'G6', 'G7', 'G8']
APPROVAL_POINTS = [1, 2, 3, 4, 5]
PACKS = {'tobeFe': 'react18-nscm', 'tobeGrid': 'wijmo-flexgrid', 'tobeBe': 'springboot35-mybatis', 'tobeDb': 'oracle19c', 'devMode': 'db-first'}
CASES = [
    {'key': 'S', 'id': 'P12_MES_S', 'name': 'P12 시험 MES 등급 S', 'root': os.path.join(TMP, 'vm_p12_mes_s'), 'scale': 'S'},
    {'key': 'L', 'id': 'P12_MES_L', 'name': 'P12 시험 MES 등급 L', 'root': os.path.join(TMP, 'vm_p12_mes_l'), 'scale': 'L'},
]
# 마법사가 쓰지 않는 G1 입력(결정 L8 기술 고정, 등급만 다르게)
GEN_FILL = {'industry': '금속가공', 'langCurrency': '한국어만', 'regulation': ['없음'],
            'tobeTech': 'react18-nscm, springboot35-mybatis, oracle19c, wijmo-flexgrid'}
TENANCY = 'single'

# 단계별 꼭 있어야 하는 산출 파일(<doc> = paths.doc, <spec> = paths.spec 또는 <doc>/spec). 'glob:' = 1개 이상
STEP_FILES = {
    'G1': ['vibe/gen/g1_input.json', '<doc>/gen_decisions.md'],
    'G2': ['vibe/gen/scope.csv', 'vibe/gen/g2_scope.json'],
    'G3': ['vibe/gen/model.json'],
    'G3B': ['vibe/gen/tobe_proposal.json'],
    'G4': ['vibe/gen/db/db_design.json', 'vibe/gen/db/seed_rules.json', 'glob:vibe/gen/db/*.sql'],
    'G4A': ['vibe/gen/auth/auth_design.json', 'vibe/gen/auth/seed_auth.json', 'glob:vibe/gen/auth/*.sql'],
    'G5': ['vibe/gen/api.csv', 'vibe/gen/api_contract.json'],
    'G6': ['vibe/gen/spec_pack.json'] + ['<spec>/%s.csv' % n for n in ('screens', 'controls', 'grid_columns', 'actions', 'validations', 'data', 'rules', 'sources')],
    'G7': ['vibe/gen/build.json'],
    'G8': ['vibe/gen/test.json'],
}


def read_json(p):
    try:
        with open(p, encoding='utf-8-sig') as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def module_names(csv_path=MODULES_CSV):
    """도메인 팩 modules.csv 의 module_name(나온 순서, 중복 없음)"""
    import csv
    out = []
    with open(csv_path, encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            n = (r.get('module_name') or '').strip()
            if n and n not in out:
                out.append(n)
    return out


def screen_keys(csv_path=MODULES_CSV):
    import csv
    with open(csv_path, encoding='utf-8-sig', newline='') as f:
        return sorted({(r.get('screen_key') or '').strip().upper() for r in csv.DictReader(f) if (r.get('screen_key') or '').strip()})


def wizard_input(case):
    """마법사 화면 planInput(vm-wizard-panel.js:241) 과 같은 모양"""
    return {'root': case['root'], 'id': case['id'], 'name': case['name'], 'kind': 'generative',
            'packs': dict(PACKS), 'paths': {}, 'screenId': '',
            'domain': 'MES', 'scale': case['scale'], 'tenancy': TENANCY}


def generative_block(project, modules):
    """G1 입력 8개를 generative 칸에 둠. 있는 값(generative 칸, 최상위 칸)은 그대로, 어디에도 없는 키만 채움. (generative 칸, 채운 키 목록)"""
    g = dict(project.get('generative') or {})
    want = dict(GEN_FILL, modules=list(modules))
    filled = []
    for k in ('domain', 'industry', 'scale', 'tenancy', 'modules', 'langCurrency', 'regulation', 'tobeTech'):
        have = g.get(k, project.get(k))
        if have in (None, '', []):
            g[k] = want.get(k)
            filled.append(k)
        else:
            g[k] = have
    return g, filled


def node(args, cwd, env_add=None, timeout=TIMEOUT):
    env = dict(os.environ, PYTHONIOENCODING='utf-8', PYTHONUTF8='1')
    env.update(env_add or {})
    t0 = time.time()
    try:
        p = subprocess.run(['node'] + args, cwd=cwd, env=env, stdin=subprocess.DEVNULL, capture_output=True, timeout=timeout)
        return {'rc': p.returncode, 'out': p.stdout.decode('utf-8', 'replace'), 'err': p.stderr.decode('utf-8', 'replace'),
                'timeout': False, 'sec': round(time.time() - t0, 1)}
    except subprocess.TimeoutExpired as e:
        return {'rc': None, 'out': (e.stdout or b'').decode('utf-8', 'replace'), 'err': (e.stderr or b'').decode('utf-8', 'replace'),
                'timeout': True, 'sec': round(time.time() - t0, 1)}


def safe_root(root):
    """지워도 되는 시험 폴더: 임시 폴더 바로 아래, 이름 vm_p12_ 로 시작, 저장소 밖"""
    r = os.path.normcase(os.path.abspath(root))
    return (os.path.dirname(r) == os.path.normcase(os.path.abspath(TMP)) and os.path.basename(r).startswith('vm_p12_')
            and not r.startswith(os.path.normcase(REPO)))


def create(case):
    """마법사 엔진으로 프로젝트 생성. 결과 = { ok, summary, written, error }"""
    if os.path.exists(case['root']):
        if not safe_root(case['root']):
            return {'ok': False, 'error': '지우지 않는 폴더: %s' % case['root']}
        shutil.rmtree(case['root'], ignore_errors=True)
    js = ("const pc=require(process.argv[1]);const i=JSON.parse(process.argv[2]);"
          "const pl=pc.plan(i);const r=pc.apply(pl);"
          "console.log(JSON.stringify({written:r.written,dirsMade:r.dirsMade,summary:pc.summary(pl,r)}));")
    r = node(['-e', js, CREATE_JS, json.dumps(wizard_input(case), ensure_ascii=False)], cwd=TMP, timeout=60)
    if r['rc'] != 0:
        return {'ok': False, 'error': (r['err'] or r['out']).strip()[-400:]}
    res = json.loads(r['out'].strip().splitlines()[-1])
    res['ok'] = os.path.isfile(os.path.join(case['root'], 'vibe', 'project.json'))
    return res


def fill_generative(root):
    pj_path = os.path.join(root, 'vibe', 'project.json')
    pj = read_json(pj_path) or {}
    g, filled = generative_block(pj, module_names())
    pj['generative'] = g
    with open(pj_path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(pj, ensure_ascii=False, indent=2) + '\n')
    return pj, filled


def expand(rel, doc, spec):
    return rel.replace('<doc>', doc).replace('<spec>', spec)


def step_files(root, step, doc='Doc', spec=None):
    """(있음 목록, 없음 목록)"""
    spec = spec or doc + '/spec'
    have, miss = [], []
    for rel in STEP_FILES.get(step, []):
        if rel.startswith('glob:'):
            pat = expand(rel[5:], doc, spec)
            found = sorted(os.path.relpath(p, root).replace('\\', '/') for p in glob.glob(os.path.join(root, pat)))
            (have.extend(found) if found else miss.append(pat))
        else:
            p = expand(rel, doc, spec)
            (have if os.path.isfile(os.path.join(root, p)) else miss).append(p)
    return have, miss


def step_rows(state, root, doc='Doc', spec=None):
    """flow state.json → 단계별 행"""
    rows = []
    steps = (state or {}).get('steps') or {}
    for s in STEPS:
        x = steps.get(s) or {}
        have, miss = step_files(root, s, doc, spec)
        rows.append({'step': s, 'name': x.get('name', ''), 'status': x.get('status', '미실행'), 'gate': x.get('gate'),
                     'code': x.get('code'), 'ms': x.get('ms'), 'why': x.get('why', ''), 'files': have, 'missing': miss})
    return rows


def approvals_auto(state):
    ap = (state or {}).get('approvals') or {}
    return sorted(int(k) for k, v in ap.items() if isinstance(v, dict) and v.get('auto') is True)


def case_problems(c):
    """시험 프로젝트 1개의 어긋난 항목 목록"""
    p = []
    if not c.get('create', {}).get('ok'):
        p.append('마법사 생성 실패')
    if c.get('flow_rc') != 0:
        p.append('flow 종료 코드 %s' % c.get('flow_rc'))
    for r in c.get('steps', []):
        if r['status'] != 'done':
            p.append('%s 상태 %s' % (r['step'], r['status']))
        if r['missing']:
            p.append('%s 산출 없음 %s' % (r['step'], ', '.join(r['missing'])))
    if c.get('approvals_auto') != APPROVAL_POINTS:
        p.append('자동 확정 지점 %s' % c.get('approvals_auto'))
    return p


def nscm_snapshot(keys=None):
    """NSCM 저장소의 생성 흐름 산출 경로 → 수정 시각"""
    keys = keys if keys is not None else screen_keys()
    snap = {}

    def add(p):
        try:
            snap[os.path.relpath(p, REPO).replace('\\', '/')] = os.path.getmtime(p)
        except OSError:
            pass
    for r, _, fs in os.walk(os.path.join(REPO, 'vibe', 'gen')):
        for f in fs:
            add(os.path.join(r, f))
    for p in [os.path.join(REPO, 'Doc', 'gen_decisions.md')] + glob.glob(os.path.join(REPO, 'Doc', 'spec', '*.csv')):
        if os.path.isfile(p):
            add(p)
    for base in ('Doc/verify', 'Doc/gen', 'Doc/UI_CHECKLIST', 'Doc/tobefacts', 'Doc/spec', 'Doc/spec/screens', 'db', 'api'):
        d = os.path.join(REPO, base)
        if os.path.isdir(d):
            for n in os.listdir(d):
                if any(n.upper().startswith(k) for k in keys):
                    add(os.path.join(d, n))
    return snap


def snap_diff(before, after):
    return sorted(k for k, v in after.items() if before.get(k) != v)


def counts(root):
    g2 = read_json(os.path.join(root, 'vibe', 'gen', 'g2_scope.json')) or {}
    db = read_json(os.path.join(root, 'vibe', 'gen', 'db', 'db_design.json')) or {}
    au = read_json(os.path.join(root, 'vibe', 'gen', 'auth', 'auth_design.json')) or {}
    sc = os.path.join(root, 'vibe', 'gen', 'scope.csv')
    n_scope = max(0, sum(1 for _ in open(sc, encoding='utf-8-sig')) - 1) if os.path.isfile(sc) else None
    return {'scope_rows': n_scope, 'g2_required': g2.get('requiredCount'),
            'db_tables': len(db.get('tables') or []) if db else None,
            'auth_tables': len(au.get('tables') or []) if isinstance(au.get('tables'), list) else None}


def run_case(case):
    c = {'key': case['key'], 'id': case['id'], 'scale': case['scale'], 'root': case['root']}
    c['create'] = create(case)
    if not c['create'].get('ok'):
        c['problems'] = case_problems(c)
        return c
    pj, filled = fill_generative(case['root'])
    c['filled_keys'] = filled
    r = node([FLOW_JS, case['root'], '--test-confirm', '--until', 'G8', '--json'], cwd=case['root'], env_add={'VIBE_PROJECT': case['root']})
    c['flow_rc'] = r['rc']
    c['flow_sec'] = r['sec']
    c['flow_timeout'] = r['timeout']
    c['flow_err_tail'] = [l[:300] for l in r['err'].splitlines() if l.strip()][-5:]
    state = read_json(os.path.join(case['root'], 'vibe', 'gen', 'state.json')) or {}
    paths = pj.get('paths') or {}
    doc = paths.get('doc') or 'Doc'
    c['flow_status'] = state.get('status')
    c['blocked'] = state.get('blocked')
    c['waiting'] = state.get('waiting')
    c['steps'] = step_rows(state, case['root'], doc, paths.get('spec') or None)
    c['approvals_auto'] = approvals_auto(state)
    c['counts'] = counts(case['root'])
    c['problems'] = case_problems(c)
    return c


def selftest():
    cases = []
    s = {'steps': {'G1': {'name': '요구 인터뷰', 'status': 'done', 'gate': True, 'code': 0, 'ms': 5},
                   'G2': {'status': 'failed', 'gate': False, 'code': 1, 'why': '종료 코드 1'}},
         'approvals': {'1': {'auto': True}, '2': {'auto': False}, '3': {'auto': True}}}
    tmp = tempfile.mkdtemp(prefix='p12_flow_st_')
    try:
        os.makedirs(os.path.join(tmp, 'vibe', 'gen', 'db'))
        os.makedirs(os.path.join(tmp, 'Doc'))
        for rel in ('vibe/gen/g1_input.json', 'Doc/gen_decisions.md', 'vibe/gen/db/db_design.json', 'vibe/gen/db/01_tables.sql'):
            open(os.path.join(tmp, rel), 'w').close()
        rows = step_rows(s, tmp)
        by = {r['step']: r for r in rows}
        cases += [
            ('단계 10개 G1~G8(G3B, G4A 포함)', [r['step'] for r in rows], STEPS),
            ('G1 산출 2개 있음', (len(by['G1']['files']), by['G1']['missing']), (2, [])),
            ('G4 glob sql 있음, seed_rules 없음', (by['G4']['files'], by['G4']['missing']),
             (['vibe/gen/db/db_design.json', 'vibe/gen/db/01_tables.sql'], ['vibe/gen/db/seed_rules.json'])),
            ('G4A glob sql 없음 = 없음 목록', 'vibe/gen/auth/*.sql' in by['G4A']['missing'], True),
            ('G6 spec 기본 = Doc/spec', 'Doc/spec/screens.csv' in by['G6']['missing'], True),
            ('G6 paths.spec 지정', 'X/screens.csv' in step_rows(s, tmp, 'Doc', 'X')[7]['missing'], True),
            ('state 없는 단계 = 미실행', by['G3']['status'], '미실행'),
            ('자동 확정 지점만', approvals_auto(s), [1, 3]),
        ]
        ok_case = {'create': {'ok': True}, 'flow_rc': 0, 'approvals_auto': [1, 2, 3, 4, 5],
                   'steps': [{'step': x, 'status': 'done', 'missing': []} for x in STEPS]}
        bad_case = dict(ok_case, flow_rc=3, approvals_auto=[1, 2],
                        steps=[{'step': 'G1', 'status': 'done', 'missing': []}, {'step': 'G3', 'status': 'failed', 'missing': ['vibe/gen/model.json']}])
        cases += [
            ('완주 = 어긋남 0', case_problems(ok_case), []),
            ('막힘 = flow 코드, 상태, 산출, 확정 4건', len(case_problems(bad_case)), 4),
            ('생성 실패 = 1건 이상', '마법사 생성 실패' in case_problems({'create': {'ok': False}}), True),
            ('NSCM 쓰기 차이 = 새 경로, 바뀐 시각', snap_diff({'a': 1, 'b': 2}, {'a': 1, 'b': 3, 'c': 4}), ['b', 'c']),
            ('NSCM 쓰기 차이 없음', snap_diff({'a': 1}, {'a': 1}), []),
        ]
        pj = {'domain': 'MES', 'scale': 'L', 'tenancy': 'single'}
        g, filled = generative_block(pj, ['기준정보', '생산 실적'])
        cases += [
            ('생성 입력 8키 채움', sorted(g), sorted(['domain', 'industry', 'scale', 'tenancy', 'modules', 'langCurrency', 'regulation', 'tobeTech'])),
            ('마법사 값은 그대로, 5키만 채움', (g['scale'], sorted(filled)), ('L', sorted(['industry', 'modules', 'langCurrency', 'regulation', 'tobeTech']))),
            ('이미 있는 generative 값은 덮지 않음', generative_block({'generative': {'industry': '식품'}, 'domain': 'MES', 'scale': 'S', 'tenancy': 'single'}, ['기준정보'])[0]['industry'], '식품'),
            ('시험 프로젝트 2개 S, L', [(x['key'], x['scale']) for x in CASES], [('S', 'S'), ('L', 'L')]),
            ('시험 폴더 = 결정 L3', [os.path.basename(x['root']) for x in CASES], ['vm_p12_mes_s', 'vm_p12_mes_l']),
            ('지우는 폴더 제한: 시험 폴더', safe_root(CASES[0]['root']), True),
            ('지우는 폴더 제한: 저장소', safe_root(REPO), False),
            ('지우는 폴더 제한: 임시 폴더 다른 이름', safe_root(os.path.join(TMP, 'vmo_flow_run')), False),
            ('MES 모듈 7개', len(module_names()), 7),
        ]
        # 마법사 생성(임시 폴더, 생성 흐름 실행 없음)
        mk = {'key': 'T', 'id': 'P12_ST', 'name': 'P12 자기 시험', 'root': os.path.join(TMP, 'vm_p12_selftest'), 'scale': 'S'}
        cr = create(mk)
        pjs = read_json(os.path.join(mk['root'], 'vibe', 'project.json')) or {}
        pj2, filled2 = fill_generative(mk['root']) if cr.get('ok') else ({}, [])
        cases += [
            ('마법사 생성 project.json', cr.get('ok'), True),
            ('마법사 생성 kind, scale, domain', (pjs.get('kind'), pjs.get('scale'), pjs.get('domain')), ('generative', 'S', 'MES')),
            ('마법사 생성 TO-BE 팩 = 결정 L8', pjs.get('packs'), PACKS),
            ('generative 칸 채움 뒤 5키', sorted(filled2), sorted(['industry', 'modules', 'langCurrency', 'regulation', 'tobeTech'])),
        ]
        if os.path.isdir(mk['root']) and safe_root(mk['root']):
            shutil.rmtree(mk['root'], ignore_errors=True)
        cases.append(('자기 시험 폴더 지움', os.path.exists(mk['root']), False))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    bad = [c for c in cases if c[1] != c[2]]
    for c in cases:
        print(('PASS ' if c[1] == c[2] else 'FAIL ') + c[0], '' if c[1] == c[2] else '(%r != %r)' % (c[1], c[2]))
    print('selftest %d/%d 통과' % (len(cases) - len(bad), len(cases)))
    return 1 if bad else 0


def main(argv):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    if '--selftest' in argv:
        return selftest()
    for f in (CREATE_JS, FLOW_JS, MODULES_CSV):
        if not os.path.isfile(f):
            print('도구 없음: %s' % f)
            return 2
    only = argv[argv.index('--only') + 1].upper() if '--only' in argv and argv.index('--only') + 1 < len(argv) else None
    todo = [c for c in CASES if not only or c['key'] == only]
    t0 = time.time()
    started = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    before = nscm_snapshot()
    res = [run_case(c) for c in todo]
    nscm_writes = snap_diff(before, nscm_snapshot())
    for c in res:
        print('%s %s  생성 %s · flow 종료 코드 %s · %s초' % (c['id'], c['root'], '정상' if c['create'].get('ok') else '실패', c.get('flow_rc'), c.get('flow_sec')))
        for r in c.get('steps', []):
            print('  %-4s %-8s 게이트 %s 종료 코드 %s %sms 산출 %d 없음 %d%s' % (
                r['step'], r['status'], r['gate'], r['code'], r['ms'], len(r['files']), len(r['missing']), (' ' + r['why']) if r['why'] else ''))
        if c.get('counts'):
            print('  범위 화면 %s · DB 표 %s · 권한 표 %s · 자동 확정 %s' % (c['counts']['scope_rows'], c['counts']['db_tables'], c['counts']['auth_tables'], c.get('approvals_auto')))
        for p in c['problems']:
            print('  어긋남: %s' % p)
    probs = sum(len(c['problems']) for c in res)
    print('어긋남 %d · NSCM 쓰기 %d · %.1f초' % (probs, len(nscm_writes), time.time() - t0))
    doc = {
        'proposal': '20261208230533_SELF', 'generator': 'Doc/vm_multi_project/p12/flow_test.py',
        'started_at': started, 'finished_at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'sec': round(time.time() - t0, 1),
        'decision': {'L3': '시험 폴더 %TEMP%/vm_p12_mes_s, vm_p12_mes_l', 'L5': '승인 지점 5곳 시험용 자동 확정(--test-confirm)',
                     'L8': 'TO-BE 기술 고정, 등급만 다름'},
        'gaps': [{'step': '마법사 생성', 'tool': 'tools/VibeManager/vm-project-create.js:51',
                  'cause': '마법사가 generative 입력 중 domain, scale, tenancy 만 project.json 에 씀. G1 게이트 빈 입력 키 = ' + ', '.join(sorted({k for c in res for k in c.get('filled_keys', [])})),
                  'workaround': '러너가 project.json generative 칸에 채움'}] if any(c.get('filled_keys') for c in res) else [],
        'summary': {'cases': [c['id'] for c in res], 'problems': {c['id']: c['problems'] for c in res},
                    'step_status': {c['id']: {r['step']: r['status'] for r in c.get('steps', [])} for c in res},
                    'counts': {c['id']: c.get('counts') for c in res}, 'nscm_writes': nscm_writes},
        'cases': res,
    }
    with open(OUT, 'w', encoding='utf-8', newline='\n') as h:
        json.dump(doc, h, ensure_ascii=False, indent=1)
    print('결과 → %s' % os.path.relpath(OUT, REPO).replace('\\', '/'))
    if '--clean' in argv:
        for c in todo:
            if safe_root(c['root']):
                shutil.rmtree(c['root'], ignore_errors=True)
    return 1 if (probs or nscm_writes) else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
