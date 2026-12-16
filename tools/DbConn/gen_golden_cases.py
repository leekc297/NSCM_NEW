# -*- coding: utf-8 -*-
"""
gen_golden_cases — 화면별 골든 케이스 초안 생성 (As-is SP ↔ To-Be PKG.PROC 짝 + 파라미터)
  입력: Doc\asisfacts\screens\<ID>\endpoints.csv (SP), Doc\asisfacts\db\db_params.csv, Doc\tobefacts\db\proc_meta.csv(있으면), param_defaults.json
  출력: Doc\golden\golden_cases.csv  (screen, case_id, asis_sp, tobe_proc, params(json), match, note)
  이미 있는 파일의 사용자 수정(params/tobe_proc 수동 지정)은 case_id 기준으로 보존한다.
  python gen_golden_cases.py [DMF0003 ...]
"""
import sys as _sys
try: _sys.stdout.reconfigure(encoding='utf-8', errors='replace'); _sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
import sys, os, csv, json, re
# 2026-12-03 VMO 20261202071254_SELF: 옵션 없음. '-' 로 시작하는 인자는 종전에 화면ID 로 쓰여 golden_cases.csv 를 다시 썼음
#   → 쓰기 전에 사용법만 출력하고 2 로 끝냄. --help, -h = 사용법 0
_bad = [x for x in sys.argv[1:] if x.startswith('-') and x not in ('--help', '-h')]
if _bad:
    print(f"사용법에 없는 옵션: {' '.join(_bad)} (옵션 없음, 인자 = 화면ID)\n{__doc__}", file=sys.stderr); sys.exit(2)
if '--help' in sys.argv[1:] or '-h' in sys.argv[1:]:
    print(__doc__); sys.exit(0)
HERE =os.path.dirname(os.path.abspath(__file__))
# 2026-12-03 VMO 20261202234728_SELF: harness.json 경로 = tools/Harness/vibe_ctx.py(NSCM = 종전 tools/Harness/harness.json). import 실패 = 종전 계산
sys.path.append(os.path.join(os.path.dirname(HERE), 'Harness'))
try:
    import vibe_ctx as _vc
    HARNESS_JSON = _vc.harness_file()
except Exception:
    HARNESS_JSON = os.path.join(os.path.dirname(HERE), 'Harness', 'harness.json')
HARNESS_DIR = os.path.dirname(HARNESS_JSON)
sys.path.insert(0, os.path.join(HARNESS_DIR, 'verify'))  # asis_variant
from asis_variant import is_main  # 2026-11-09 T172: variant 'only' 화면(SSP 등 180) = 현행 — 판정 단일 원천
H = json.load(open(HARNESS_JSON, encoding='utf-8-sig'))
try:  # 2026-12-16 VMO 20261213154425_SELF: 경로 키 상대 값 = 프로젝트 루트 기준 절대 경로
    H = _vc.abs_harness_paths(H, _vc.project_root())
except (NameError, AttributeError):
    pass
ASIS, TOBE = H['asisOutDir'], H['tobeOutDir']
OUT_DIR = os.path.join(os.path.dirname(H['genOutDir']), 'golden')
DEFAULTS = {k.lower(): v for k, v in json.load(open(os.path.join(HERE, 'param_defaults.json'), encoding='utf-8-sig')).items() if not k.startswith('_')}

def rcsv(p):
    if not os.path.exists(p): return []
    with open(p, encoding='utf-8-sig', newline='') as f: return list(csv.DictReader(f))

params = {}
for r in rcsv(os.path.join(ASIS, 'db', 'db_params.csv')):
    if r['type'].strip() == 'P' and r['is_output'] == '0':
        params.setdefault(r['object_name'].upper(), []).append((int(r['parameter_id']), r['param_name'].lstrip('@'), r['data_type']))
proc_meta = rcsv(os.path.join(TOBE, 'db', 'proc_meta.csv'))
tobe_by_menu = {}
for r in proc_meta:
    if r.get('proc'): tobe_by_menu.setdefault(r['menu_id'].upper(), set()).add(r['proc'])
tobe_all = {r['proc'] for r in proc_meta if r.get('proc')}
# 메타 CSV 가 없을 때 폴백: To-Be 패키지 소스(06_Packages/*.sql) 의 PROCEDURE 선언에서 PKG.PROC 목록을 얻는다
PKG_DIR = H.get('tobePkgDir') or os.path.join(os.path.dirname(os.path.dirname(ASIS)), 'To-be_v2_converted', '06_Packages')
if os.path.isdir(PKG_DIR):
    for fn in os.listdir(PKG_DIR):
        if not fn.lower().endswith('.sql'): continue
        txt = open(os.path.join(PKG_DIR, fn), encoding='utf-8-sig', errors='ignore').read()
        pkg = re.search(r'PACKAGE\s+(?:BODY\s+)?(?:SCM_MGR\.)?(PKG_\w+)', txt, re.I)
        if not pkg: continue
        for m in re.finditer(r'^\s*PROCEDURE\s+(\w+)', txt, re.I | re.M):
            tobe_all.add(f'{pkg.group(1).upper()}.{m.group(1).upper()}')

def norm(s): return re.sub(r'[^A-Z0-9]', '', s.upper())
# 2026-11-19 SSP0014 미검증 해소(T358): 이름이 다른 짝(SSP0014_GET_SHIPMENT_MODEL_PIC → P_SSP0014_GET_MODEL_PIC)은 이름 비교로 못 찾아 '미매칭' → A1·A6 미검증.
#   차등 검증 짝 원장 tools/Harness/rules/sp_pair.csv(명세·수동 지정 근거)를 먼저 본다 · kind 도 그 원장 값 우선
SP_PAIR = {}
for _r in rcsv(os.path.join(HARNESS_DIR, 'rules', 'sp_pair.csv')):
    if _r.get('tobe_proc'): SP_PAIR[(_r.get('menu_id', '').upper(), _r.get('asis_sp', '').upper())] = _r
def match_tobe(sp, menu):
    """As-is SP 이름 → To-Be PKG.PROC 후보: sp_pair.csv 짝 > 같은 메뉴 등록분 우선, 이름 토큰 동일(P_ 접두 제거) > 포함"""
    pr = SP_PAIR.get((menu.upper(), sp.upper()))
    if pr: return pr['tobe_proc'], 'sp_pair'
    n = norm(sp)
    pool = list(tobe_by_menu.get(menu, [])) + list(tobe_all)
    for p in pool:
        last = p.split('.')[-1]
        if norm(re.sub(r'^P_', '', last)) == n: return p, 'exact'
    for p in pool:
        if n in norm(p): return p, 'contains'
    return '', 'none'

screens = sys.argv[1:] or sorted(d for d in os.listdir(os.path.join(ASIS, 'screens')) if os.path.isdir(os.path.join(ASIS, 'screens', d)))
os.makedirs(OUT_DIR, exist_ok=True)
out_path = os.path.join(OUT_DIR, 'golden_cases.csv')
keep = {r['case_id']: r for r in rcsv(out_path) if r.get('manual') == 'Y'}
# 다른 화면의 기존 케이스는 유지한다(2026-10-28: DMF0004 생성이 SCP0007 케이스 5건을 지워 골든/A1/A6/A7 판정 근거가 사라진 사고)
rows = [r for r in rcsv(out_path) if r.get('screen') not in screens]
for sc in screens:
    sps = []
    for r in rcsv(os.path.join(ASIS, 'screens', sc, 'endpoints.csv')):
        m = re.match(r'^SP\s+(\S+)', r.get('sp_or_sql', '') or '')
        # 2026-11-25 T548 (SCP0005 T-c65db01b A1 SCP0005_GET_DISTRIBUTION_HISTORY_ROUTEID 골든 케이스 없음): 공유(shared) 팝업 원문의 SP 는 is_main 이 빼서 케이스가 생기지 않았다.
        #   차등 검증 짝 원장 sp_pair.csv 에 이 화면 짝으로 등록된 SP(화면 경로 근거 있음)는 shared 여도 케이스를 만든다 · legacy 는 그대로 제외
        _shared_paired = m and r.get('variant') == 'shared' and (sc.upper(), m.group(1).split('.')[-1].upper()) in SP_PAIR
        if m and r.get('status') == 'MATCH' and (is_main(r, os.path.join(ASIS, 'screens', sc)) or _shared_paired):
            sp = m.group(1).split('.')[-1]
            if sp not in sps: sps.append(sp)
    for sp in sps:
        cid = f'{sc}:{sp}'
        if cid in keep: rows.append(keep[cid]); continue
        ps = sorted(params.get(sp.upper(), []))
        pj = {name: DEFAULTS.get(name.lower(), '') for _, name, _ in ps}
        tobe, how = match_tobe(sp, sc)
        unresolved = [k for k, v in pj.items() if v == '']
        # T358: 이름 안 글자로 찾던 탓에 'MODEL' 의 'DEL' 을 저장으로 봤다(SSP0014_GET_SHIPMENT_MODEL_PIC kind=SAVE) → '_' 로 나뉜 낱말 단위 · sp_pair kind 우선
        _pk = (SP_PAIR.get((sc.upper(), sp.upper())) or {}).get('kind', '')
        kind = _pk if _pk in ('GET', 'SAVE') else 'SAVE' if re.search(r'(?:^|_)(SAVE|INS|INSERT|UPD|UPDATE|DEL|DELETE|UPLOAD|SET|CREATE|COPY|CONFIRM)(?:_|$)', sp, re.I) else 'GET'
        rows.append({'screen': sc, 'case_id': cid, 'kind': kind, 'asis_sp': sp, 'tobe_proc': tobe, 'match': how,
                     'params': json.dumps(pj, ensure_ascii=False), 'manual': '',
                     'note': ('' if not unresolved else '파라미터 값 없음: ' + ','.join(unresolved)) + ('' if tobe else ' / To-Be proc 미매칭(proc_meta.csv 필요 또는 수동 지정)')})
with open(out_path, 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['screen', 'case_id', 'kind', 'asis_sp', 'tobe_proc', 'match', 'params', 'manual', 'note']); w.writeheader(); w.writerows(rows)
n_t = sum(1 for r in rows if r['tobe_proc']); n_p = sum(1 for r in rows if '파라미터 값 없음' not in r['note'])
print(f"골든 케이스 {len(rows)}건 → {out_path}  (To-Be 매칭 {n_t} / 파라미터 완비 {n_p} / 수동보존 {len(keep)})")
