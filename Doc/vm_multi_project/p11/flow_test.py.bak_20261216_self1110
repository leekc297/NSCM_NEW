# -*- coding: utf-8 -*-
"""P11 시험 흐름 전체(개선안 20261205162011_SELF, 플랜 6절 505줄 완료 조건)

원천 문서 → 요구 원장 → 개발 → 원장 → 판정 → CheckList 문서 6단계를 시험 프로젝트 3화면(TST0001~TST0003)에 돌리고
단계별 산출 파일, 행 수, 판정 분포(PASS, FAIL, 대상 아님, 미검증)와 대상 아님 행 중 CheckList '미검증' 시트에 들어간 행 수를 적는다.
앱을 띄우지 않는 시험 프로젝트라 E2E 행은 미검증으로 둔다(결정 K2, Doc/verify/_TWO_SCREENS_DECISIONS.md 567줄).

시험 프로젝트
  원본 %TEMP%\\vm_p11_project(kind greenfield)를 %TEMP%\\vmo_flow_run 에 새로 복사하고 앞 판 산출 폴더(Doc/spec, 요구 원장 폴더, Doc/verify,
  Doc/UI_CHECKLIST, Doc/gen)를 비운 뒤 시작. VIBE_PROJECT 와 현재 폴더 = 사본. 끝나면 사본을 지움(--keep 이면 남김)
  원천 문서 = Doc/vm_multi_project/p11/sample_src 의 Markdown 3개 → 사본 Doc/spec_doc(Excel 표본은 같은 화면이라 뺌, tobe_confirm.json excludedSource)
  요구 원장 폴더 = 사본 project.json paths.specLedger, 없으면 <paths.doc>/spec(맥락 해석기 expectDir 와 같은 값)

단계와 도구(run_verify.py 순서에서 AI 호출, DB 실행, E2E 실행을 뺌)
  1 원천 문서   sample_src 복사, 화면별 파일, sha256, 줄 수
  2 요구 원장   spec_build.py --project <사본> <원천> --out <요구 원장 폴더>
                spec_project.py --project <사본> --spec <요구 원장 폴더> --out <요구 원장 폴더>/screens --test-confirm(시험용 자동 확정)
  3 개발        tools/Harness/gen.js <화면>(골격 생성 Doc/gen/<화면>, --apply 없음)
  4 원장        gen_expect.py <화면> → ledger.py <화면> → mapping_trace.py <화면> --to-ledger
  5 판정        judge.py <화면> --no-db
  6 CheckList  make_verify_docs.py <화면>
보강 실행
  단계가 아래 원인으로 멈추면 원래 실행 결과를 적고, 원인만 비켜 한 번 더 돌려 뒤 단계를 잰다. 보강 내용은 결과 JSON gaps 에 남김
  - gen.js '생성 팩 그리드 … 틀 없음': 사본 tobe_stack.json grid 를 제안 others 의 wijmo-flexgrid 로 바꿔 생성 → 원래 값으로 되돌림
  - ModuleNotFoundError doc_archive: 저장소 tools/Docs 를 PYTHONPATH 에 넣어 다시 실행(도구가 tools 경로를 프로젝트 폴더 기준으로 찾음)

집계
  대상 아님 행 = 원장(verify_ledger.csv) result NA
  naCountedAsUnverified = 대상 아님 행 중 CheckList '미검증' 시트 '검증 ID' 에 있는 행 수(3화면 합). 기대 0
  e2eUnverified = 판정 방법에 E2E 가 있는 행 중 미검증(ERROR, NOT_RUN, 빈 값) 행 수(결정 K2)
종료 코드 1 = naCountedAsUnverified > 0, 또는 산출 없는 단계·화면 있음, 또는 NSCM 저장소에 시험 화면 경로가 새로 생김

사용
  python -u Doc/vm_multi_project/p11/flow_test.py            결과 → Doc/vm_multi_project/p11/flow_test.json
  python -u Doc/vm_multi_project/p11/flow_test.py --keep     사본 폴더 남김
  python -u Doc/vm_multi_project/p11/flow_test.py --selftest 집계 함수 자기 시험
"""
import csv, datetime, glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'flow_test.json')
SRC_PROJ = os.path.join(tempfile.gettempdir(), 'vm_p11_project')
WORK = os.path.join(tempfile.gettempdir(), 'vmo_flow_run')
SAMPLE = os.path.join(HERE, 'sample_src')
SCREENS = ['TST0001', 'TST0002', 'TST0003']
TIMEOUT = 300
PY = sys.executable
GEN = os.path.join(REPO, 'tools', 'packs', 'spec', 'doc-spec', 'gen')
VER = os.path.join(REPO, 'tools', 'Harness', 'verify')
STEPS = ['원천 문서', '요구 원장', '개발', '원장', '판정', 'CheckList 문서']
UNVERIFIED = ('ERROR', 'NOT_RUN', '')
CLEAR_DIRS = ['Doc/spec', 'Doc/verify', 'Doc/UI_CHECKLIST', 'Doc/gen', 'Doc/spec_doc']


def rel(p):
    return os.path.relpath(p, WORK).replace('\\', '/') if p.startswith(WORK) else p


def short_cmd(c):
    return ' '.join(rel(x) if os.path.isabs(x) and x.startswith(WORK) else (os.path.basename(x) if os.path.isabs(x) else x) for x in c)


def run(cmd, env_add=None):
    env = dict(os.environ, VIBE_PROJECT=WORK, PYTHONIOENCODING='utf-8', PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1')
    env.update(env_add or {})
    t0 = time.time()
    try:
        p = subprocess.run(cmd, cwd=WORK, env=env, stdin=subprocess.DEVNULL, capture_output=True, timeout=TIMEOUT)
        rc, out, timed = p.returncode, (p.stdout + p.stderr).decode('utf-8', 'replace'), False
    except subprocess.TimeoutExpired as e:
        rc, out, timed = None, ((e.stdout or b'') + (e.stderr or b'')).decode('utf-8', 'replace'), True
    lines = [l.rstrip() for l in out.splitlines() if l.strip()]
    return {'cmd': short_cmd(cmd), 'rc': rc, 'timeout': timed, 'sec': round(time.time() - t0, 1),
            'tail': [l[:300] for l in lines[-4:]], '_out': out}


def ok(r):
    return r['rc'] == 0 and not r['timeout'] and 'Traceback' not in r['_out']


def strip(r):
    return {k: v for k, v in r.items() if not k.startswith('_')}


def read_csv(p):
    if not os.path.isfile(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def count_by(rows, key):
    out = {}
    for r in rows:
        k = r.get(key) or ''
        out[k] = out.get(k, 0) + 1
    return dict(sorted(out.items()))


def files_in(d):
    if not os.path.isdir(d):
        return []
    return sorted(os.path.relpath(os.path.join(r, f), d).replace('\\', '/') for r, _, fs in os.walk(d) for f in fs)


def sha(p):
    with open(p, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def result_dist(rows):
    """PASS, FAIL, 대상 아님(NA), 미검증(ERROR, NOT_RUN, 빈 값), 그 밖(판정필요, WARN 등)"""
    d = {'PASS': 0, 'FAIL': 0, '대상 아님': 0, '미검증': 0, '그 밖': 0}
    other = {}
    for r in rows:
        v = r.get('result') or ''
        if v in ('PASS', 'FAIL'):
            d[v] += 1
        elif v == 'NA':
            d['대상 아님'] += 1
        elif v in UNVERIFIED:
            d['미검증'] += 1
        else:
            d['그 밖'] += 1
            other[v] = other.get(v, 0) + 1
    d['그 밖 내역'] = other
    return d


def na_in_unverified(ledger_rows, unv_ids):
    """대상 아님(NA) 행 중 미검증 시트에 있는 행 id 목록"""
    s = set(unv_ids)
    return [r['row_id'] for r in ledger_rows if (r.get('result') or '') == 'NA' and r.get('row_id') in s]


def e2e_unverified(ledger_rows):
    return [r['row_id'] for r in ledger_rows if 'E2E' in (r.get('method') or '') and (r.get('result') or '') in UNVERIFIED]


def sheet_ids(xlsx, sheet):
    """CheckList 시트의 '검증 ID' 열 값. (시트 있음, id 목록, 데이터 행 수)"""
    import openpyxl
    wb = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    try:
        if sheet not in wb.sheetnames:
            return False, [], 0
        ids, col, n = [], None, 0
        for row in wb[sheet].iter_rows(values_only=True):
            if col is None:
                if row and '검증 ID' in row:
                    col = list(row).index('검증 ID')
                continue
            if any(v not in (None, '') for v in row):
                n += 1
                if col < len(row) and row[col]:
                    ids.append(str(row[col]).strip())
        return True, ids, n
    finally:
        wb.close()


def sheet_rows(xlsx):
    import openpyxl
    wb = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    try:
        return {n: max(0, (wb[n].max_row or 0) - 1) for n in wb.sheetnames}
    finally:
        wb.close()


def nscm_tst_paths():
    found = set()
    for base in ('Doc/verify', 'Doc/asisfacts/screens', 'Doc/gen', 'Doc/tobefacts', 'Doc/e2e/specs', 'Doc/UI_CHECKLIST', 'Doc/spec', 'Doc/spec_src', 'Doc/UI_TEST(SCP&SSP)'):
        d = os.path.join(REPO, base)
        if os.path.isdir(d):
            found |= {base + '/' + n for n in os.listdir(d) if any(s in n.upper() for s in SCREENS)}
    return found


def ledger_rel(pj):
    """요구 원장 폴더 = paths.specLedger, 없으면 <paths.doc>/spec(vibe-ctx.js specLedgerDirOf, expectDir 와 같은 값)"""
    ps = (pj or {}).get('paths') or {}
    if ps.get('specLedger'):
        return ps['specLedger'].replace('\\', '/')
    return ((ps.get('doc') or 'Doc').replace('\\', '/').rstrip('/')) + '/spec'


def last_line(out):
    ls = [l.strip() for l in (out or '').splitlines() if l.strip()]
    return ls[-1][:300] if ls else ''


def prepare():
    shutil.rmtree(WORK, ignore_errors=True)
    shutil.copytree(SRC_PROJ, WORK)
    pj = json.load(open(os.path.join(WORK, 'vibe', 'project.json'), encoding='utf-8-sig'))
    spec_rel = ledger_rel(pj)
    for d in CLEAR_DIRS + [spec_rel]:
        shutil.rmtree(os.path.join(WORK, d), ignore_errors=True)
    os.makedirs(os.path.join(WORK, 'Doc', 'spec_doc'))
    for n in sorted(os.listdir(SAMPLE)):
        if n.lower().endswith('.md'):
            shutil.copy2(os.path.join(SAMPLE, n), os.path.join(WORK, 'Doc', 'spec_doc', n))
    return pj, spec_rel, os.path.join(WORK, spec_rel)


def run_with_fallback(cmd, gaps, step, screen, fb_env=None):
    """원래 실행 → doc_archive 모듈 없음이면 PYTHONPATH 보강 1회"""
    r = run(cmd)
    tool = os.path.relpath(cmd[2], REPO).replace('\\', '/') if len(cmd) > 2 and os.path.isabs(cmd[2]) else cmd[0]
    if ok(r):
        r['status'] = '정상'
        if "No module named 'doc_archive'" in r['_out']:
            gaps.append({'step': step, 'screen': screen, 'tool': tool,
                         'cause': "경고 줄 '%s'(종료 코드 0, 판정 계속)" % next(l.strip() for l in r['_out'].splitlines() if 'doc_archive' in l)[:200],
                         'workaround': '없음(경고만)', 'first_rc': r['rc'], 'second_rc': None})
        return r
    if "No module named 'doc_archive'" in r['_out']:
        r2 = run(cmd, {'PYTHONPATH': os.path.join(REPO, 'tools', 'Docs')})
        r2['status'] = '보강 실행' if ok(r2) else '실패'
        r2['first'] = strip(r)
        gaps.append({'step': step, 'screen': screen, 'tool': tool,
                     'cause': "ModuleNotFoundError: No module named 'doc_archive'(도구가 tools/Docs 를 프로젝트 폴더 기준으로 찾음)",
                     'workaround': 'PYTHONPATH=<저장소>/tools/Docs 로 다시 실행', 'first_rc': r['rc'], 'second_rc': r2['rc']})
        return r2
    r['status'] = '실패'
    return r


def gen_config():
    """시험 프로젝트 vibe/harness.json 에 gen.js 가 쓰는 경로 키가 없으면 사본 안 경로로 채운 설정 파일. 키가 다 있으면 None"""
    need = {'genOutDir': os.path.join(WORK, 'Doc', 'gen'), 'feRoot': os.path.join(WORK, 'fe'),
            'tobeOutDir': os.path.join(WORK, 'Doc', 'tobefacts'), 'analysisRoot': os.path.join(WORK, 'Doc')}
    hf = os.path.join(WORK, 'vibe', 'harness.json')
    try:
        h = json.load(open(hf, encoding='utf-8-sig')) or {}
    except (OSError, ValueError):
        h = {}
    miss = [k for k in need if not h.get(k)]
    if not miss:
        return None, []
    h.update({k: need[k] for k in miss})
    f = os.path.join(WORK, 'vibe', '_flow_gen_harness.json')
    with open(f, 'w', encoding='utf-8') as o:
        json.dump(h, o, ensure_ascii=False, indent=1)
    return f, miss


def run_gen(sid, gaps):
    """원래 실행 → 그리드 틀 없음이면 사본 grid 를 wijmo-flexgrid 로 → 경로 키 없음이면 --config 사본 경로. 원인마다 gaps 1건"""
    base = ['node', os.path.join(REPO, 'tools', 'Harness', 'gen.js'), sid]
    first = run(base)
    if ok(first):
        first['status'] = '정상'
        return first
    f = os.path.join(WORK, 'vibe', 'tobe_stack.json')
    raw = open(f, encoding='utf-8-sig').read()
    swapped, orig = False, ''
    if '틀 없음' in first['_out']:
        js = json.loads(raw)
        it = next((x for x in js.get('items', []) if x.get('key') == 'grid'), None)
        if it and 'wijmo-flexgrid' in (it.get('others') or []):
            orig, it['value'], swapped = it.get('value'), 'wijmo-flexgrid', True
            with open(f, 'w', encoding='utf-8') as h:
                json.dump(js, h, ensure_ascii=False, indent=2)
    # 경로 키 보강 = 첫 실행 출력에 path.join(undefined) 오류(ERR_INVALID_ARG_TYPE)가 있을 때만
    cfg, miss = gen_config() if 'ERR_INVALID_ARG_TYPE' in first['_out'] else (None, [])
    cmd = base + (['--config', cfg] if cfg else [])
    try:
        r2 = run(cmd) if (swapped or cfg) else first
    finally:
        if swapped:
            with open(f, 'w', encoding='utf-8') as h:
                h.write(raw)
    if r2 is first:
        first['status'] = '실패'
        gaps.append({'step': '개발', 'screen': sid, 'tool': 'tools/Harness/gen.js',
                     'cause': last_line(first['_out']) or '출력 없음(종료 코드 %s)' % first['rc'],
                     'workaround': '없음', 'first_rc': first['rc'], 'second_rc': None})
        return first
    r2['status'] = '보강 실행' if ok(r2) else '실패'
    r2['first'] = strip(first)
    if swapped:
        gaps.append({'step': '개발', 'screen': sid, 'tool': 'tools/Harness/gen.js:29',
                     'cause': '생성 팩 그리드 %s(tobe_stack.json 확정값) 틀 없음. templates.js 는 wijmo-flexgrid 만 만듦' % orig,
                     'workaround': '사본 tobe_stack.json grid 를 제안 others 값 wijmo-flexgrid 로 바꿔 생성, 생성 뒤 원래 값으로 되돌림',
                     'first_rc': first['rc'], 'second_rc': r2['rc']})
    if cfg:
        gaps.append({'step': '개발', 'screen': sid, 'tool': 'tools/Harness/gen.js:234',
                     'cause': '시험 프로젝트 vibe/harness.json 에 %s 없음 → path.join(undefined) TypeError ERR_INVALID_ARG_TYPE' % ', '.join(miss),
                     'workaround': '--config 사본 vibe/_flow_gen_harness.json(빠진 키를 사본 안 경로로 채움)',
                     'first_rc': first['rc'], 'second_rc': r2['rc']})
    return r2


def step_status(rs):
    st = [x['status'] for x in rs]
    return '실패' if '실패' in st else ('보강 실행' if '보강 실행' in st else '정상')


def flow():
    gaps = []
    pj, spec_rel, spec_dir = prepare()
    src_dir = os.path.join(WORK, 'Doc', 'spec_doc')
    res = {s: {} for s in SCREENS}
    common = {}

    # 1 원천 문서
    src_files = sorted(os.listdir(src_dir))
    for s in SCREENS:
        fs = [n for n in src_files if n.upper().startswith(s)]
        res[s]['원천 문서'] = {'status': '정상' if fs else '실패', 'tool': 'sample_src 복사',
                           'files': ['Doc/spec_doc/' + n for n in fs],
                           'rows': {n: sum(1 for _ in open(os.path.join(src_dir, n), encoding='utf-8-sig')) for n in fs},
                           'sha256': {n: sha(os.path.join(src_dir, n)) for n in fs}}

    # 2 요구 원장(화면 공통 실행 1회)
    r_build = run([PY, '-u', os.path.join(GEN, 'spec_build.py'), '--project', WORK, src_dir, '--out', spec_dir])
    r_build['status'] = '정상' if ok(r_build) else '실패'
    r_proj = run([PY, '-u', os.path.join(GEN, 'spec_project.py'), '--project', WORK, '--spec', spec_dir,
                  '--out', os.path.join(spec_dir, 'screens'), '--test-confirm'])
    r_proj['status'] = '정상' if ok(r_proj) else '실패'
    common['요구 원장'] = [strip(r_build), strip(r_proj)]
    ledgers = ['screens.csv', 'controls.csv', 'grid_columns.csv', 'actions.csv', 'validations.csv', 'data.csv', 'rules.csv']
    for s in SCREENS:
        by_file = {}
        for lf in ledgers:
            rows = [r for r in read_csv(os.path.join(spec_dir, lf)) if s in re.split(r'[;,|\s]+', (r.get('screen_id') or '').upper())]
            if rows:
                by_file[lf] = count_by(rows, 'row_status')
        pdir = os.path.join(spec_dir, 'screens', s)
        proj_files = [f for f in files_in(pdir)]
        proj_rows = {f: len(read_csv(os.path.join(pdir, f))) for f in proj_files if f.endswith('.csv')}
        has = bool(by_file) and any(v for v in proj_rows.values())
        res[s]['요구 원장'] = {'status': ('실패' if not has else step_status([r_build, r_proj])), 'tool': 'spec_build.py, spec_project.py --test-confirm',
                           'ledger_rows_by_status': by_file,
                           'files': [spec_rel + '/screens/%s/%s' % (s, f) for f in proj_files],
                           'rows': {f: n for f, n in proj_rows.items() if n}}

    for s in SCREENS:
        # 3 개발
        rg = run_gen(s, gaps)
        gdir = os.path.join(WORK, 'Doc', 'gen', s)
        gf = files_in(gdir)
        res[s]['개발'] = {'status': rg['status'] if gf else '실패', 'tool': 'tools/Harness/gen.js', 'runs': [strip(rg)],
                         'files': ['Doc/gen/%s/%s' % (s, f) for f in gf], 'rows': {'files': len(gf)}}
        # 4 원장
        r4 = [run_with_fallback([PY, '-u', os.path.join(VER, 'gen_expect.py'), s], gaps, '원장', s),
              run_with_fallback([PY, '-u', os.path.join(VER, 'ledger.py'), s], gaps, '원장', s),
              run_with_fallback([PY, '-u', os.path.join(VER, 'mapping_trace.py'), s, '--to-ledger'], gaps, '원장', s)]
        lp = os.path.join(WORK, 'Doc', 'verify', s, 'verify_ledger.csv')
        led = read_csv(lp)
        res[s]['원장'] = {'status': step_status(r4) if led else '실패', 'tool': 'gen_expect.py, ledger.py, mapping_trace.py --to-ledger',
                         'runs': [strip(x) for x in r4], 'files': ['Doc/verify/%s/%s' % (s, f) for f in files_in(os.path.dirname(lp))],
                         'rows': {'verify_ledger.csv': len(led)}, 'source_dist': count_by(led, 'source')}
        # 5 판정
        r5 = run_with_fallback([PY, '-u', os.path.join(VER, 'judge.py'), s, '--no-db'], gaps, '판정', s)
        led = read_csv(lp)
        dist = result_dist(led)
        e2e_u = e2e_unverified(led)
        res[s]['판정'] = {'status': r5['status'] if led else '실패', 'tool': 'judge.py --no-db', 'runs': [strip(r5)],
                         'files': ['Doc/verify/%s/verify_ledger.csv' % s], 'rows': {'verify_ledger.csv': len(led)},
                         'result_dist': dist, 'na_rows': [r['row_id'] for r in led if r.get('result') == 'NA'],
                         'na_by_tobe_ref': count_by([r for r in led if r.get('result') == 'NA'], 'tobe_ref'),
                         'e2e_rows': sum(1 for r in led if 'E2E' in (r.get('method') or '')), 'e2e_unverified': len(e2e_u)}
        # 6 CheckList 문서
        r6 = run_with_fallback([PY, '-u', os.path.join(VER, 'make_verify_docs.py'), s], gaps, 'CheckList 문서', s)
        cl = sorted(glob.glob(os.path.join(WORK, 'Doc', 'UI_CHECKLIST', '%s_*_CheckList_v*.xlsx' % s)), key=os.path.getmtime)
        ai = sorted(glob.glob(os.path.join(WORK, 'Doc', 'UI_CHECKLIST', '%s_*_ActionItemList_v*.xlsx' % s)), key=os.path.getmtime)
        x6 = {'status': r6['status'] if cl else '실패', 'tool': 'make_verify_docs.py', 'runs': [strip(r6)],
              'files': [rel(f) for f in cl[-1:] + ai[-1:]]}
        if cl:
            has_u, unv_ids, unv_n = sheet_ids(cl[-1], '미검증')
            na_u = na_in_unverified(led, unv_ids)
            cc = os.path.join(WORK, 'Doc', 'verify', s, 'checklist_counts.json')
            x6.update({'rows': sheet_rows(cl[-1]), 'unverified_sheet': has_u, 'unverified_rows': unv_n,
                       'unverified_ids_read': len(unv_ids), 'na_in_unverified': na_u,
                       'e2e_in_unverified': len(set(e2e_u) & set(unv_ids)),
                       'checklist_counts': json.load(open(cc, encoding='utf-8-sig')) if os.path.isfile(cc) else None})
        res[s]['CheckList 문서'] = x6
    return pj, spec_rel, common, res, gaps


def selftest():
    led = [{'row_id': 'a', 'result': 'NA', 'method': 'STATIC'}, {'row_id': 'b', 'result': 'NA', 'method': 'E2E'},
           {'row_id': 'c', 'result': 'ERROR', 'method': 'E2E'}, {'row_id': 'd', 'result': 'PASS', 'method': 'META'},
           {'row_id': 'e', 'result': '', 'method': 'E2E smoke'}, {'row_id': 'f', 'result': '판정필요', 'method': 'STATIC'},
           {'row_id': 'g', 'result': 'FAIL', 'method': 'STATIC'}, {'row_id': 'h', 'result': 'NOT_RUN', 'method': 'META'}]
    d = result_dist(led)
    cases = [
        ('분포 PASS', d['PASS'], 1), ('분포 FAIL', d['FAIL'], 1), ('분포 대상 아님', d['대상 아님'], 2),
        ('분포 미검증 = ERROR, NOT_RUN, 빈 값', d['미검증'], 3), ('분포 그 밖', d['그 밖 내역'], {'판정필요': 1}),
        ('대상 아님 중 미검증 시트 행', na_in_unverified(led, ['b', 'c', 'x']), ['b']),
        ('대상 아님 중 미검증 시트 행 없음', na_in_unverified(led, ['c', 'e']), []),
        ('E2E 미검증 행', e2e_unverified(led), ['c', 'e']),
        ('단계 상태 실패 우선', step_status([{'status': '정상'}, {'status': '실패'}, {'status': '보강 실행'}]), '실패'),
        ('단계 상태 보강', step_status([{'status': '정상'}, {'status': '보강 실행'}]), '보강 실행'),
        ('단계 6개', len(STEPS), 6), ('화면 3개', len(SCREENS), 3),
        ('ok: Traceback 은 실패', ok({'rc': 0, 'timeout': False, '_out': 'Traceback (most recent call last):'}), False),
        ('ok: rc 0', ok({'rc': 0, 'timeout': False, '_out': 'x'}), True),
        ('요구 원장 폴더 = specLedger', ledger_rel({'paths': {'spec': 'Doc/spec_src', 'specLedger': 'Doc/req'}}), 'Doc/req'),
        ('요구 원장 폴더 = <doc>/spec', ledger_rel({'paths': {'spec': 'Doc/spec_src', 'doc': 'Doc'}}), 'Doc/spec'),
        ('요구 원장 폴더 = doc 없음', ledger_rel({}), 'Doc/spec'),
        ('마지막 출력 줄', last_line('a\n요구 원장 없음: X\n\n'), '요구 원장 없음: X'),
    ]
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
    if not os.path.isfile(os.path.join(SRC_PROJ, 'vibe', 'project.json')):
        print('시험 프로젝트 없음: %s (개선안 20261205162009_SELF 가 만든 폴더)' % SRC_PROJ)
        return 2
    t0 = time.time()
    started = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    before = nscm_tst_paths()
    pj, spec_rel, common, res, gaps = flow()
    new_nscm = sorted(nscm_tst_paths() - before)
    missing = ['%s %s' % (s, st) for s in SCREENS for st in STEPS if not res[s].get(st, {}).get('files')]
    failed = ['%s %s' % (s, st) for s in SCREENS for st in STEPS if res[s].get(st, {}).get('status') == '실패']
    na_u = {s: res[s]['CheckList 문서'].get('na_in_unverified', []) for s in SCREENS}
    tot = {'PASS': 0, 'FAIL': 0, '대상 아님': 0, '미검증': 0, '그 밖': 0}
    for s in SCREENS:
        for k in tot:
            tot[k] += res[s]['판정']['result_dist'][k]
    summary = {
        'steps': STEPS, 'screens': SCREENS,
        'step_status': {s: {st: res[s][st]['status'] for st in STEPS} for s in SCREENS},
        'step_files': {s: {st: len(res[s][st].get('files', [])) for st in STEPS} for s in SCREENS},
        'missing_outputs': missing, 'failed_steps': failed,
        'ledger_rows': {s: res[s]['판정']['rows']['verify_ledger.csv'] for s in SCREENS},
        'result_dist': {s: {k: v for k, v in res[s]['판정']['result_dist'].items()} for s in SCREENS},
        'result_dist_total': tot,
        'na_rows': sum(len(res[s]['판정']['na_rows']) for s in SCREENS),
        'unverified_sheet_rows': {s: res[s]['CheckList 문서'].get('unverified_rows') for s in SCREENS},
        'naCountedAsUnverified': sum(len(v) for v in na_u.values()),
        'naCountedAsUnverified_ids': na_u,
        'e2e_rows': {s: res[s]['판정']['e2e_rows'] for s in SCREENS},
        'e2eUnverified': sum(res[s]['판정']['e2e_unverified'] for s in SCREENS),
        'e2e_in_unverified_sheet': sum(res[s]['CheckList 문서'].get('e2e_in_unverified', 0) for s in SCREENS),
        'gaps': len(gaps), 'nscm_writes': new_nscm,
    }
    for s in SCREENS:
        print('%s  %s' % (s, ' → '.join('%s %s(%d)' % (st, res[s][st]['status'], len(res[s][st].get('files', []))) for st in STEPS)))
        print('       원장 %d행 · 분포 %s · 미검증 시트 %s행 · 대상 아님 중 미검증 %d' % (
            summary['ledger_rows'][s], json.dumps({k: v for k, v in res[s]['판정']['result_dist'].items() if k != '그 밖 내역'}, ensure_ascii=False),
            summary['unverified_sheet_rows'][s], len(na_u[s])))
    for g in gaps:
        print('  보강 %s %s %s: %s' % (g['step'], g['screen'], g['tool'], g['cause'][:120]))
    print('naCountedAsUnverified %d · 대상 아님 %d · E2E 미검증 %d · 산출 없는 단계 %d · 실패 단계 %d · 보강 %d · NSCM 쓰기 %d · %.1f초' % (
        summary['naCountedAsUnverified'], summary['na_rows'], summary['e2eUnverified'], len(missing), len(failed), len(gaps), len(new_nscm), time.time() - t0))
    doc = {
        'proposal': '20261205162011_SELF',
        'generator': 'Doc/vm_multi_project/p11/flow_test.py',
        'started_at': started, 'finished_at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'sec': round(time.time() - t0, 1),
        'project': {'root': '%TEMP%\\vm_p11_project', 'copy': '%TEMP%\\vmo_flow_run', 'kind': pj.get('kind'), 'spec_dir': spec_rel,
                    'source': 'Doc/vm_multi_project/p11/sample_src *.md → 사본 Doc/spec_doc'},
        'decision': {'K2': '앱을 띄우지 않는 시험 프로젝트라 E2E 행은 미검증(Doc/verify/_TWO_SCREENS_DECISIONS.md 567줄)'},
        'excluded': {'criteria_build.py': 'AI 호출 단계', 'run_verify E2E, gen-e2e.js': '앱 미기동(결정 K2)', 'coverage.py': 'AS-IS 4축 커버리지(신규 프로젝트 기준 아님)',
                     'judge DB 대조': '--no-db(DB 실행 없음)'},
        'rule': {'대상 아님': '원장 result NA', '미검증': '원장 result ERROR, NOT_RUN, 빈 값',
                 'naCountedAsUnverified': '대상 아님 행 중 CheckList 미검증 시트 검증 ID 에 있는 행 수(3화면 합)',
                 'exit': '종료 코드 1 = naCountedAsUnverified > 0, 산출 없는 단계, NSCM 쓰기'},
        'summary': summary,
        'gaps': gaps,
        'common_runs': common,
        'screens': res,
    }
    with open(OUT, 'w', encoding='utf-8', newline='\n') as h:
        json.dump(doc, h, ensure_ascii=False, indent=1)
    print('결과 → %s' % os.path.relpath(OUT, REPO).replace('\\', '/'))
    if '--keep' not in argv:
        shutil.rmtree(WORK, ignore_errors=True)
        print('사본 폴더 삭제: %s %s' % (WORK, '남음' if os.path.exists(WORK) else '없음'))
    return 1 if (summary['naCountedAsUnverified'] or missing or new_nscm) else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
