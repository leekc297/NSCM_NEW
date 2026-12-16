# -*- coding: utf-8 -*-
"""대조표 ↔ 검증 추적표 v2 — 대조표의 모든 행을 '검증 대상'으로 보고, 행마다 해야 할 검사를 카탈로그로 정해 결과를 단다 (2026-10-26)

  python tools/Harness/verify/mapping_trace.py <MENU_ID> [--asis <AS-IS ID>] [--to-ledger]

  사용자 지시(2026-10-26):
    "대조표에 있다면 정적이던 동적이던 무엇인가를 해야 한다는 의미 — 그렇다면 검증 대상에 포함되어야 한다"
    "아직 검사기가 없다면 구현이 안 되어 있을 수도 있으므로, 구현을 위한 엔진과 검증 엔진이 추가되어야 한다"
  → '검증 불필요' 분류는 두지 않는다. 제외·해당없음 행도 '사유·근거가 있는지(X-REASON)' 를 검사한다.

  대조표 2종(전 행)
    ① FE 대조표  nscm-fe/features/**/pages/<page>/__asis-mapping__.md — 표의 모든 행
    ② AS-IS 액션 대조표  Doc/asisfacts/screens/<AS-IS>/actions.csv — 진입점(클래스.메서드) 1행 + 모든 문장 1행(LOCAL·EXPR·BRANCH 포함)
  검사 카탈로그
    mapping_checks.csv     행 유형(상태·FE 패턴·진입점 이름·액션 종류) → 검사 ID 목록
    mapping_checkdefs.csv  검사 ID → 층·대상 단위(subject)·검사기 구현 여부(impl)·방법·검사기·검사 방법(how)
  검사 인스턴스 = (검사 ID, 대상) — 대상 단위: SCREEN 화면 · ELEM 조회조건/컬럼/버튼/팝업/메시지 · SP 프로시저 · ENTRY 진입점 · ROW 대조표 행
    여러 대조표 행이 같은 인스턴스를 공유한다(예: Form_Load 의 cboX 초기값 문장 3개 → G6|COND:cboX 1개)
  결과(인스턴스): PASS · FAIL · WARN · REVIEW(판정필요) · ERROR · NA
    · 증거 없음 + 검사기 있음(impl=Y)  → NOT_RUN  "검사기 있음 — 이 대상 실행 필요"
    · 증거 없음 + 검사기 없음(impl=N)  → TODO     "검사기 미구현 — 검증 엔진 구현 대상(how)"
    · 대조표 상태 미구현 행의 유형 검사 → BLOCKED "구현 후 검증" (X-NOTIMPL = FAIL 이 구현 엔진 대상으로 남는다)
  행 판정: FAIL(인스턴스 하나라도 FAIL) · 검증완료(전부 PASS/NA) · 미구현(대조표 상태) · 미검증(나머지 — 사유 = NOT_RUN/TODO/REVIEW/WARN/ERROR/BLOCKED)
  증거 원천: 정합검증 원장 Doc/verify/<ID>/verify_ledger.csv(규칙 ID 정확 일치 + 대상 일치) · E2E 요약 Doc/e2e/results/_summary.csv
           · 하네스 게이트 Doc/gen/<ID>/CHECK.md(G03·SC*·I18N* 만 — M*·기타 G0* 는 증거 아님) · 시노님 검사 syn_check.csv · 정적 검사(이 스크립트)
  --to-ledger: 원장에 연결 행이 없는 인스턴스를 source=TRACE 행으로 편입(rule_id=검사 ID) — 검증 엔진(_trace.spec.ts @trace)이 실행하고
               judge.py 가 결과를 반입한다. 이전 TRACE 행의 E2E·수동 판정은 보존. 정합검증서 미검증 시트·보완대상목록(FAIL)에 그대로 남는다.
  산출: Doc/verify/<ID>/mapping_trace.csv(행) · mapping_trace_checks.csv(행 × 인스턴스) · mapping_trace_instances.csv · mapping_trace.md · mapping_trace_summary.json
"""
import argparse, csv, json, os, re, sys, collections, datetime, hashlib, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # 2026-11-09 T174: python -I 실행 시에도 같은 폴더 asis_variant 를 찾도록(import 보다 먼저)
from asis_variant import is_main, is_cur, main_files  # 2026-11-09 T172: variant 'only' 화면(SSP 등 180) = 현행 — 판정 단일 원천
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
DOC = os.path.join(ROOT, 'Doc')
csv.field_size_limit(10 ** 8)


# 2026-12-05 개선안 20261205161949_SELF: 기대값 원천 = 맥락 해석기 expectDir(플랜 3.8.1, 결정 K1).
#   전환(NSCM) = Doc/asisfacts(종전 글자 그대로). 신규(greenfield, generative) = 요구 원장 투영 <spec>/screens/<ID>(spec_project.py),
#   대조표(__asis-mapping__.md) 대신 요구 원장 행 id(source_id)와 원천 위치(file:section)로 추적
def _expect_ctx():
    kind, paths, exp = 'conversion', {}, ''
    try:
        from vibe_ctx import resolve as _vc_resolve, NEW_KINDS as _vc_new
        c = _vc_resolve(cwd=ROOT, workspace_folders=[ROOT])
        pj = c.get('project') or {}
        kind = pj.get('kind') or 'conversion'
        paths = pj.get('paths') if isinstance(pj.get('paths'), dict) else {}
        exp = pj.get('expectDir') or ''
        return kind, kind in _vc_new, paths, exp
    except Exception:
        return kind, False, paths, exp


KIND, IS_NEW, _PJ_PATHS, _CTX_EXPECT = _expect_ctx()
if IS_NEW and _PJ_PATHS.get('doc'):
    DOC = _PJ_PATHS['doc'] if os.path.isabs(_PJ_PATHS['doc']) else os.path.join(ROOT, _PJ_PATHS['doc'])
if IS_NEW:
    # expectDir(<doc>/spec, 개선안 20261213091430_SELF)에 screens 가 없으면 spec_build.py 기본 출력 <doc>/spec 의 투영을 씀
    _cands = [d for d in (_CTX_EXPECT, os.path.join(DOC, 'spec')) if d]
    EXPECT_BASE = next((d for d in _cands if os.path.isdir(os.path.join(d, 'screens'))), _cands[0])
else:
    EXPECT_BASE = os.path.join(DOC, 'asisfacts')
SCREENS_DIR = os.path.join(EXPECT_BASE, 'screens')
SRC_LABEL = '요구 원천' if IS_NEW else 'AS-IS 원문'


def fdir(asis=None):
    """화면 기대값 폴더. 전환 = Doc/asisfacts/screens/<AS-IS ID>, 신규 = <요구 원장>/screens/<화면 ID>"""
    return os.path.join(SCREENS_DIR, asis or asis_id())
_SELFTEST = '--selftest' in sys.argv  # 2026-11-12 T261: 자기 시험은 화면 인자 없이 돈다(모듈 최상위가 인자를 먼저 읽으므로 여기서 가른다)
if _SELFTEST:
    sys.argv = [sys.argv[0], 'SELFTEST']
ap = argparse.ArgumentParser(); ap.add_argument('menu'); ap.add_argument('--asis', default='')
ap.add_argument('--to-ledger', action='store_true', help='원장 연결 행이 없는 검사 인스턴스를 원장 source=TRACE 행으로 편입(검증 엔진 실행 대상)')
a = ap.parse_args(); MENU = a.menu.upper()

LAYERS = ['DESIGN', 'GEN', 'COMBO', 'CASCADE', 'EDIT', 'CRUD', 'POPUP', 'COMMON', 'AUTH', 'DB']
LNAME = {'DESIGN': '정적 디자인', 'GEN': '동적 생성·조회', 'COMBO': '콤보 후보', 'CASCADE': 'Cascade', 'EDIT': '편집·검증', 'CRUD': 'CRUD', 'POPUP': '팝업', 'COMMON': '공통 기능', 'AUTH': '권한', 'DB': 'DB 실행·접근'}
norm = lambda s: re.sub(r'[^0-9a-z가-힣]', '', str(s or '').lower())
rdcsv = lambda p: list(csv.DictReader(open(p, encoding='utf-8-sig'))) if os.path.exists(p) else []
CLEAN = lambda v: re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', ' ', str(v))  # Excel 금지 제어문자(대조표 원문) — 정합검증서 생성 실패 방지

CHECKS = rdcsv(os.path.join(HERE, 'mapping_checks.csv'))
DEFS = {r['check']: r for r in rdcsv(os.path.join(HERE, 'mapping_checkdefs.csv'))}
for _t in CHECKS: _t['rx'] = re.compile(_t['pattern'], re.I)
split = lambda s: [x for x in (s or '').split(';') if x]

# 대상 단위별 호환 요소 — 조회조건 전용 검사가 그리드 컬럼에 붙지 않게(2026-10-26 v1 실측 과대귀속)
ELEM_OK = {
    'COND': {'G1', 'G4', 'G6', 'C1', 'C4', 'B1', 'B2', 'B3', 'B4', 'B6', 'H5', 'E4', 'G5', 'H6', 'M4'},
    'COL': {'A5', 'B1', 'B2', 'B3', 'B4', 'C2', 'C3', 'C6', 'D1', 'D3', 'D4', 'D5', 'E1', 'E2', 'E3', 'E4', 'E5', 'H2', 'H3', 'H5', 'G5', 'H6', 'M4'},
    'PCOL': {'A5', 'B1', 'B2', 'B3', 'B4', 'C2', 'C3', 'C6', 'D1', 'D3', 'D4', 'D5', 'E1', 'E2', 'E3', 'E4', 'E5', 'H2', 'H3', 'H5', 'G5', 'H6', 'M4'},  # 팝업 내부 그리드 컬럼 — 팝업을 연 상태에서만 검사(M3 시나리오)
    'BTN': {'H6', 'G5', 'M3', 'M4', 'G4'},
    'POPUP': {'H6', 'G5', 'M3', 'M4'},
    'MSG': {'E4', 'I1'},
}
RX_COND = re.compile(r'\b(?:cbo|clb|txt|chk|rdo|rgrp|drp|dt|usr)[A-Z][A-Za-z0-9_]*')
RX_BTN = re.compile(r'\bbtn[A-Z][A-Za-z0-9_]*')
RX_SP = re.compile(r'\b(?:PKG_[A-Z0-9_]+(?:\.[A-Z0-9_]+)?|P_[A-Z0-9_]{4,}|UP_[A-Z0-9_]+|FN_[A-Z0-9_]+|[A-Z][A-Z0-9]{3,}_(?:GET|SAVE|SET|INS|UPD|DEL|CHK|CHECK)[A-Z0-9_]*)\b')
RX_MSG = re.compile(r'\bMSG\d{5}\b')
RX_CS = re.compile(r'\b([A-Za-z0-9_]+\.cs):(\d+)')
NOT_COND = re.compile(r'^(usrButtonList|usrConditionPanel\w*|usrLayoutControl\w*|dtMy\w*|dt[A-Z]\w*All|dtCustomer\w*)$')
_REBIND_KINDS = {'LIST_REBIND', 'LIST_BIND', 'LIST_CLEAR', 'COMBO_DATA', 'VALUE_CLEAR', 'STATE_RESET'}



_UC02 = None
def _uc02_hits():
    """공용 SearchArea, SubTitle 의 편집 중 조회 확인창 실재(파일:라인). 둘 다 있어야 구현으로 본다(2026-11-17)."""
    global _UC02
    if _UC02 is None:
        _UC02 = []
        for rel in ('packages/shared/src/components/organisms/search-area/SearchArea.tsx', 'packages/shared/src/components/organisms/sub-title/SubTitle.tsx'):
            try:
                for i, ln in enumerate(open(os.path.join(ROOT, 'nscm-fe', *rel.split('/')), encoding='utf-8'), 1):
                    if re.search(r"confirmIfDirtyKey\([^)]*'search'\)", ln): _UC02.append(rel.split('/')[-1] + ':' + str(i)); break
            except OSError:
                pass
        if len(_UC02) < 2: _UC02 = []
    return _UC02

def cond_written(x, tok):
    """C1·C4 하위 조건 = 핸들러가 값·후보를 '바꾸는' 컨트롤만(2026-10-29 SCP0020 T-c99d4565 판정오류 — 읽기만 한 상위 cboDivision 을 하위로 잡음).
    쓰기 = 재바인딩 문장(setListBox 등)의 인자 · 속성 대입(X.ControlValues = …) · X.Set*/Clear*/Init*… 호출 · Set*/Clear*/Bind*…(…, X, …) 헬퍼 인자.
    읽기(GetCheckedListValue(…, X.ControlValues) · if (X.ControlValues …))는 상위 입력이지 하위가 아니다. 전 화면 1,005 핸들러 감사에서 쓰기 누락 0 확인"""
    t = re.escape(tok); raw = x.get('raw', '')
    if x['kind'] in _REBIND_KINDS and re.search(r'\b' + t + r'\b', f"{x['target']} {x['value']}"): return True
    if re.search(r'\b' + t + r'(?:\.\w+)*\s*(?<![=!<>])=(?!=)', raw): return True
    if re.search(r'\b' + t + r'(?:\.\w+)*\.(?:Set|Clear|Init|Reset|Bind|Fill|Load|Refresh|Add|Remove|DataBind)\w*\s*\(', raw): return True
    return bool(re.search(r'\b(?!Get)\w*(?:set|Set|clear|Clear|bind|Bind|fill|Fill|init|Init|load|Load|refresh|Refresh)\w*\s*\([^()]*\b' + t + r'\b(?!\s*\.)', raw))


tail =lambda s: re.sub(r'^(P_|UP_|SP_)', '', s.split('.')[-1].upper())
ENGINE_CHECKS = {'H3', 'E3', 'M3', 'F5', 'F3', 'J1', 'H4', 'A6', 'A10', 'X-REOPEN', 'K4', 'G6', 'C1', 'C4', 'D6', 'D3', 'E4', 'M4', 'H5', 'A5', 'H2', 'D1', 'D5', 'E1', 'D4', 'C3', 'C2', 'C6', 'F4'}  # 검증 엔진 Doc/e2e/specs/_trace.spec.ts 구현 검사
E = None  # 요소 사전(main 에서 채움 — engine_condition 이 하위 조건 라벨을 찾는다)
RES = {'PASS': 'PASS', 'FAIL': 'FAIL', 'NOT_RUN': 'NOT_RUN', '판정필요': 'REVIEW', 'NA': 'NA', 'ERROR': 'ERROR', 'OK': 'PASS', 'WARN': 'WARN', 'REVIEW': 'REVIEW'}


_FE_IDX = {}


def fe_find_basename(name):
    """nscm-fe 전체(node_modules·dist 제외)에서 파일 이름으로 찾기 — 상대 경로 끝 일치 실패 시 이동 여부 판정용"""
    if not _FE_IDX:
        base = os.path.join(ROOT, 'nscm-fe')
        for dp, dns, fns in os.walk(base):
            dns[:] = [x for x in dns if x not in ('node_modules', 'dist', '.turbo', 'coverage')]
            for fn in fns:
                if fn.endswith(('.ts', '.tsx', '.scss', '.css', '.json')):
                    _FE_IDX.setdefault(fn, []).append(os.path.relpath(os.path.join(dp, fn), ROOT).replace(chr(92), '/'))
    return _FE_IDX.get(name, [])


def file_text(f, srcs):
    """대조표 구현 위치의 파일 본문 — 페이지 소스(경로 끝 일치) → nscm-fe 기준 경로(packages/·features/·apps/web/) 순. 없으면 None"""
    f = f.replace(chr(92), '/').lstrip('./')
    hit = [k for k in srcs if k == f or k.endswith('/' + f) or (('/' not in f) and (k.split('/')[-1] == f or k.split('/')[-1].endswith('.' + f)))]  # 'constants.ts' = <page>.constants.ts 약칭
    if hit: return srcs[hit[0]]
    for base in ('nscm-fe', 'nscm-fe/apps/web', 'nscm-fe/apps/web/src', 'nscm-fe/packages', 'nscm-fe/features'):
        p = os.path.join(ROOT, base, f)
        if os.path.isfile(p):
            try: return open(p, encoding='utf-8').read()
            except Exception: return ''
    if '/' in f:  # 경로 앞부분 생략(components/X.tsx 등) — 페이지 소스 끝 일치는 위에서 실패, 전 features 에서 끝 일치 1건이면 인정
        return None
    return None


_IDF_STOP = {'callProc', 'useState', 'useEffect', 'useCallback', 'useMemo', 'useRef', 'setState', 'onClick', 'undefined', 'false', 'true', 'null'}


def loc_by_identifier(text, srcs):
    """대조표 행 서술의 코드 식별자 → 화면 소스(파일:라인)·TO-BE 프로시저 목록에서 실재 확인(2026-11-17 SCP0111 X-LOC).
    반환 (찾음 ['이름→파일:라인' …], 못 찾음 ['이름' …]) · 식별자가 없으면 None"""
    t = str(text or '')
    toks = []
    for m in re.findall(r'`([^`]+)`', t):
        toks += re.findall(r'[A-Za-z_][A-Za-z0-9_]{4,}', m)
    toks += re.findall(r'\b[a-z]+[A-Z][A-Za-z0-9]{2,}\b', t)  # camelCase(handleSave · isDuplicateInsertRow · callSaveIntegrationPsi)
    toks += re.findall(r'\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+){1,}\b', t)  # 상수·프로시저(INSERT_KEY_COLS · P_SCP0111_SAVE_PSI_ADMIN)
    seen, ids = set(), []
    for k in toks:
        if k in seen or k in _IDF_STOP or len(k) < 5: continue
        # 코드 식별자 모양만(일반 단어 return·current·Record·Basic·Visible 등이 근거로 잡히던 것 — SCP0104 R-18 실측 2026-11-17):
        #   camelCase · 밑줄 포함 · 대문자 2개 이상 PascalCase(TabWrapper·MainTitle) · JS/TS 예약어·기본 타입 제외
        if not (re.search(r'[a-z][A-Z]', k) or '_' in k or len(re.findall(r'[A-Z]', k)) >= 2): continue
        if k in ('return', 'Partial', 'Record', 'Promise', 'ReadonlyArray', 'string', 'number', 'boolean'): continue
        seen.add(k); ids.append(k)
    found, miss = [], []
    allsrc = list((srcs or {}).items())
    def where(rx):
        for fp, body in allsrc:
            m = re.search(rx, body) if isinstance(body, str) else None
            if m: return f"{fp.split('/')[-1]}:{body.count(chr(10), 0, m.start()) + 1}"
        return None
    # 버튼 표: TO-BE hotkeyConfig 키(search= · save= · delete= …) → 화면 소스의 'key:' 위치 · '(제거)' = 그 키가 화면 hotkeyConfig 에 없음 · '(공용) Excel' = SubTitle excelFileName
    for k in dict.fromkeys(re.findall(r'\b(search|save|insert|delete|excel|edit)\s*=', t)):
        w = where(rf'\b{k}\s*:')
        (found if w else miss).append(f'{k}:→{w}' if w else f'{k}:')
    if re.search(r'\(제거\)', t):
        for b in dict.fromkeys(re.findall(r'\b([A-Z][a-z]+)Button\b', t)):
            k = b.lower()
            w = where(rf'\b{k}\s*:\s*(?!false)')
            if w: miss.append(f'{k}: 제거라 했으나 {w} 에 있음')
            else: found.append(f'{b}Button 제거 확인(화면 hotkeyConfig 에 {k}: 없음)')
    if re.search(r'\(공용\)\s*Excel', t, re.I):
        w = where(r'excelFileName\s*=')
        (found if w else miss).append(f'공용 SubTitle Excel(excelFileName)→{w}' if w else '공용 SubTitle excelFileName')
    if not ids and not found and not miss: return None
    procs = known_procs()
    for k in ids:
        if re.match(r'^(PKG_|P_|UP_|SP_)', k) and (k.upper() in procs or k.upper().split('.')[-1] in procs):
            found.append(f'{k}→TO-BE 프로시저(proc_meta)'); continue
        hit = None
        for fp, body in (srcs or {}).items():
            i = body.find(k) if isinstance(body, str) else -1
            if i >= 0: hit = f"{k}→{fp.split('/')[-1]}:{body.count(chr(10), 0, i) + 1}"; break
        (found if hit else miss).append(hit or k)
    return found, miss


_KNOWN_PROCS = None


def known_procs():
    """TO-BE proc_meta 의 프로시저 꼬리 이름 — 'P_' 로 시작하는 토큰이 진짜 프로시저인지 가리는 기준(2026-10-29)"""
    global _KNOWN_PROCS
    if _KNOWN_PROCS is None:
        _KNOWN_PROCS = {r['proc'].split('.')[-1].upper() for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv')) if r.get('proc')}
    return _KNOWN_PROCS


_COMMENTED_ONLY = None


def commented_only_sps():
    """2026-11-19 미검증 해소(SCP0096 T-52a2cd25·T-e1d6f057): AS-IS 문장 원문 칸은 여러 줄을 한 줄로 합쳐 주석 호출('//var req = new FoxDataRequest("SCP.SCP0019_GET_WORKING_TIME")')까지 담는다.
    AS-IS 사실팩 commented_calls.csv(주석 안 호출)에만 있고 endpoints.csv(현행 호출)에 없는 SP 이름 = 이 화면이 부르지 않는 SP → 추출에서 뺀다"""
    global _COMMENTED_ONLY
    if _COMMENTED_ONLY is None:
        d = fdir()
        try:
            com = {(c.get('key') or c.get('candidate') or '').split('.')[-1].upper() for c in rdcsv(os.path.join(d, 'commented_calls.csv')) if is_main(c, d)}
            live = {m.group(1).split('.')[-1].upper() for e in rdcsv(os.path.join(d, 'endpoints.csv')) if is_main(e, d)
                    for m in [re.match(r'^SP\s+(\S+)', e.get('sp_or_sql') or '')] if m}
        except Exception:
            com, live = set(), set()
        _COMMENTED_ONLY = {x for x in com - live if x}
    return _COMMENTED_ONLY


def sp_tokens(text):
    """SP·엔드포인트 이름 — 추출기 말줄임('…')으로 잘린 이름 제외 · 그리드 컬럼명(ROUTE_CHK 처럼 _CHK 로 끝나는 컬럼)은 SP 가 아니다(2026-10-26 F4 오판)"""
    cols = set(E.cols) if E else set()
    out = []
    for m in RX_SP.finditer(text):
        if text[m.end():m.end() + 1] == '…': continue
        tok = m.group(0).split('.')[-1]
        if tok in cols: continue
        if re.fullmatch(r'PKG_[A-Z0-9_]+', m.group(0)): continue  # 2026-11-06(SCP0016 18번): 멤버 없는 패키지명(PKG_SCP0016 '미배포' 비고)은 SP 가 아니다
        # 'P_…' 는 TO-BE 프로시저 접두이지만 패키지명(P_SCM0002)·바인드 변수(@P_BUCKET·P_FROM_SITE)도 같은 모양이다 → 동사 세그먼트(_GET/_SAVE…)가 있거나 proc_meta 에 있는 것만 SP (2026-10-29 SCP0100 F4 허위 FAIL 5건)
        if tok.startswith('P_') and not re.search(r'_(GET|SAVE|SET|INS|UPD|DEL|CHK|CHECK|PROC|EXEC|CALC|GEN|MAKE|LOAD|SYNC|UPLOAD|DOWN)', tok) and tok.upper() not in known_procs(): continue
        if text[max(0, m.start() - 1):m.start()] == '@': continue
        if tok.upper() in commented_only_sps(): continue  # AS-IS 주석 안 호출만 있는 SP(2026-11-19)
        out.append(tok)
    return list(dict.fromkeys(out))


_ASIS_SRC_TXT = None
_SITE_TYPES_DONE = False
_RX_SITE_TYPE = re.compile(r'\[\s*"SITE_TYPE"\s*\]')
SITE_TYPES_MAX_AGE_H = 24


def ensure_site_types():
    """2026-11-26 개선안 20261126153056_SELF_2(규칙 R241): D3, C2 사이트 표본 site_types.json 생성기.
    AS-IS 화면 원문(현행 파일 + 여는 팝업)에 SITE_TYPE 분기(drs["SITE_TYPE"])가 있는 화면만 TO-BE SCM_MST_SITE 를 읽어
    Doc/verify/<화면>/site_types.json 을 씀. 형식 = 종전 SCP0007 수작업 파일과 같음(sites: SCM_SITE_ID → type, osp, valid, div) + gen(시각, 원천, 행 수).
    파일의 gen.at 이 SITE_TYPES_MAX_AGE_H 시간 안이면 그대로 씀. gen 없는 수작업 파일은 다시 만듦. DB 조회 실패 = 기존 파일 유지, 원인 출력(판정은 종전과 같음).
    한 실행에 1번만 봄. 반환 = 파일 경로(없으면 '')"""
    global _SITE_TYPES_DONE
    stp = os.path.join(DOC, 'verify', MENU, 'site_types.json')
    if _SITE_TYPES_DONE:
        return stp if os.path.exists(stp) else ''
    _SITE_TYPES_DONE = True
    _asis_calls_sp('')  # AS-IS 원문 읽기(_ASIS_SRC_TXT 채움)
    if not _ASIS_SRC_TXT or not _RX_SITE_TYPE.search(_ASIS_SRC_TXT):
        return stp if os.path.exists(stp) else ''
    old = {}
    try:
        old = json.load(open(stp, encoding='utf-8'))
    except Exception:
        old = {}
    at = ((old.get('gen') or {}).get('at') or '') if isinstance(old, dict) else ''
    try:
        if at and (datetime.datetime.now() - datetime.datetime.strptime(at, '%Y-%m-%d %H:%M:%S')).total_seconds() < SITE_TYPES_MAX_AGE_H * 3600:
            return stp
    except ValueError:
        pass
    try:
        sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))
        from dbconn import connect
        with connect('tobe') as cx:
            cur = cx.cursor()
            cur.execute("SELECT SCM_SITE_ID, SITE_TYPE, NVL(OSP_YN, 'N'), NVL(VALID_YN, 'N'), DIVISION_ID FROM SCM_MST_SITE WHERE SCM_SITE_ID IS NOT NULL ORDER BY DIVISION_ID, SCM_SITE_ID")
            rows = cur.fetchall()
    except Exception as e:
        print(f'[site_types] TO-BE SCM_MST_SITE 조회 실패, 기존 파일 유지({"있음" if old else "없음"}): {str(e)[:200]}')
        return stp if os.path.exists(stp) else ''
    sites = {}
    for sid, typ, osp, valid, div in rows:
        sites[str(sid)] = {'type': typ or '', 'osp': osp or 'N', 'valid': valid or 'N', 'div': '' if div is None else str(div)}
    os.makedirs(os.path.dirname(stp), exist_ok=True)
    tmp = stp + '.tmp'
    json.dump({'sites': sites, 'gen': {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'src': 'TO-BE SCM_MST_SITE', 'rows': len(rows), 'sites': len(sites), 'by': 'mapping_trace.ensure_site_types'}},
              open(tmp, 'w', encoding='utf-8'), ensure_ascii=False)
    os.replace(tmp, stp)
    print(f'[site_types] {MENU} site_types.json 생성: SCM_MST_SITE {len(rows)}행, 사이트 {len(sites)}개')
    return stp


def be_only_verdict(tail_name, be_locs, wired, asis_mods, asis_uses):
    """T785 판정(순수): BE 매퍼만 부르고 PROC_M 배선·AS-IS 모듈·AS-IS 호출이 0 이면 사유 문구 · 아니면 ''"""
    if not be_locs or wired or asis_mods or asis_uses:
        return ''
    return f"TO-BE 공용 SP — BE 매퍼 호출 {be_locs[0]} · PROC_M 배선 0 · AS-IS DB 모듈과 호출 목록에 {tail_name} 0건 → 같은 인자로 실행할 AS-IS SP 짝 없음(결과 비교 대상 아님)"


def be_only_sp(name):
    """T785: SP 이름 → be_only_verdict 사유. 재료(PROC_M · AS-IS 모듈 목록 · 호출 목록)를 못 읽으면 ''(종전)"""
    t = (name or '').split('.')[-1].upper(); bare = re.sub(r'^(?:PR?_)', '', t)
    try:
        import sort_check as _sc
        locs = [x[0] for x in _sc.be_mapper_calls(name)]
        pmx = rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv'))
        mods = glob.glob(os.path.join(EXPECT_BASE, 'db', 'modules', '*.sql'))
        use = open(os.path.join(EXPECT_BASE, 'endpoint_usage.csv'), encoding='utf-8-sig', errors='ignore').read().upper()
    except Exception:
        return ''
    if not pmx or not mods or not use:
        return ''
    wired = [r for r in pmx if (r.get('proc') or '').upper().split('.')[-1] == t]
    am = [f for f in mods if os.path.basename(f)[:-4].split('.')[-1].upper() in (t, bare)]
    return be_only_verdict(t, locs, wired, am, re.search(r'(?<![A-Z0-9_])(?:' + re.escape(t) + '|' + re.escape(bare) + r')(?![A-Z0-9_])', use))


def _asis_calls_sp(name):
    """2026-11-20 T491: AS-IS 화면 소스(files.csv 현행) + 화면이 'new XxxPopup(' 으로 여는 팝업 소스에 이 SP 이름(패키지·'P_' 접두 뺀 꼬리)이 있는가.
    소스를 못 읽으면 True(판단 근거 없음 = 종전 동작)"""
    global _ASIS_SRC_TXT
    if _ASIS_SRC_TXT is None:
        txt = ''
        try:
            d = fdir()
            for r in rdcsv(os.path.join(d, 'files.csv')):
                if not is_main(r, d): continue
                p = next((q for q in (os.path.join(ROOT, 'GSCM', r.get('file', '')), os.path.join(ROOT, 'GSCM_20260512', r.get('file', ''))) if os.path.isfile(q)), '')
                if p: txt += open(p, encoding='utf-8', errors='ignore').read()
            for pc in sorted(set(re.findall(r'new\s+(\w*Popup\w*)\s*\(', txt))):
                g = glob.glob(os.path.join(ROOT, 'GSCM', '06.UIL', '**', pc + '.cs'), recursive=True)
                if g: txt += open(g[0], encoding='utf-8', errors='ignore').read()
        except Exception:
            txt = ''
        _ASIS_SRC_TXT = txt
    if not _ASIS_SRC_TXT:
        return True
    t = re.sub(r'^P_', '', (name or '').split('.')[-1].upper())
    return not t or t in _ASIS_SRC_TXT.upper()


def asis_id():
    if a.asis: return a.asis.upper()
    for r in rdcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'map_screen.csv')):
        if r.get('tobe_id', '').upper() == MENU: return r['asis_id'].upper()
    return MENU


_PM_ALL = None
_ASIS_SPS = None


def resolve_call_proc(name):
    """SP 이름(대조표·AS-IS 엔드포인트) → TO-BE call-proc 배선(proc_meta 행 목록, 해석 경로).
    BE 해석 경로(PKG_NSCM_UI_COMM.PR_GET_PROC_INFO_LIST = BTN_MPG ⨝ API_M → PROC_M)와 같은 키를 모두 본다.
    2026-10-29 SCP0111 F4 허위 '배선 없음' 6건 계기 — 대조표가 SP 를 API_ID(P_SCP0111_GET)로 적은 경우와
    TO-BE 프로시저명이 AS-IS 보다 줄어든 경우(SCP0111_SAVE_INTEGRATION_PSI_ADMIN → P_SCP0111_SAVE_PSI_ADMIN)를 못 찾았다.
      ① 프로시저명 일치  ② API_ID 일치  ③ 골든 케이스 asis_sp→tobe_proc  ④ P_ 접두·_OSP 접미 정규화
      ⑤ 토큰 부분집합 1:1 — 같은 화면·같은 동사(GET/SAVE…)의 TO-BE 프로시저 중 토큰이 AS-IS 토큰의 부분집합이고,
         이 화면의 다른 AS-IS SP 가 이름 그대로 차지한 프로시저를 뺀 뒤 후보가 정확히 1개일 때만(추측 배정 금지)."""
    global _PM_ALL, _ASIS_SPS
    if _PM_ALL is None:
        _PM_ALL = [r for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv')) if r.get('proc')]
    nm_t = name.split('.')[-1].upper()
    pm = [r for r in _PM_ALL if r['proc'].split('.')[-1].upper() == nm_t]
    if pm: return pm, ''
    pm = [r for r in _PM_ALL if tail(r['proc']) == tail(name)]  # 종전 A6 기준(P_/UP_/SP_ 접두 무시) 유지
    if pm: return pm, ''
    pm = [r for r in _PM_ALL if (r.get('api_id') or '').upper() == nm_t]
    if pm: return pm, f"API_ID {nm_t} → {', '.join(sorted({r['proc'] for r in pm}))}"
    tobe = {tail(g.get('tobe_proc') or '-') for g in rdcsv(os.path.join(DOC, 'golden', 'golden_cases.csv')) if g.get('screen', '').upper() == MENU and tail(g.get('asis_sp') or '-') == tail(name) and g.get('tobe_proc')}
    pm = [r for r in _PM_ALL if tail(r['proc']) in tobe]
    if pm: return pm, f"골든 매핑 {nm_t} → {', '.join(sorted({r['proc'] for r in pm}))}"
    nz = lambda x: re.sub(r'^P_', '', x.upper()).replace('_OSP', '')
    mine = [r for r in _PM_ALL if r['menu_id'].upper() == MENU]
    pm = [r for r in mine if nz(r['proc'].split('.')[-1]) == nz(nm_t)]
    if pm: return pm, f"이름 매핑 {nm_t} → {', '.join(sorted({r['proc'] for r in pm}))}"
    toks = lambda x: [t for t in nz(x.split('.')[-1]).split('_') if t and not re.fullmatch(r'[A-Z]{2,4}\d{3,4}', t)]
    at = toks(nm_t)
    if len(at) < 2: return [], ''
    if _ASIS_SPS is None:
        try:
            eps = rdcsv(os.path.join(fdir(), 'endpoints.csv'))
        except Exception:
            eps = []
        _ASIS_SPS = {nz(m.group(0).split('.')[-1]) for e in eps if is_main(e, fdir())
                     for m in re.finditer(r'[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)?', e.get('sp_or_sql') or '')}
    taken = {nz(p) for p in _ASIS_SPS} - {nz(nm_t)}
    cands = {r['proc'] for r in mine
             if (pt := toks(r['proc'])) and pt[0] == at[0] and set(pt) <= set(at) and nz(r['proc'].split('.')[-1]) not in taken}
    if len(cands) != 1: return [], ''
    pm = [r for r in mine if r['proc'] in cands]
    return pm, f"토큰 매핑 {nm_t} → {next(iter(cands))}(같은 화면·같은 동사·유일 후보)"


def _fe_feature_dirs():
    """FE features 폴더 후보. 전환(NSCM) = nscm-fe/features. 신규 = project.json paths.fe 아래 src/features, features(20261205161949_SELF)"""
    if not IS_NEW:
        return [os.path.join(ROOT, 'nscm-fe', 'features')]
    fe = _PJ_PATHS.get('fe') or 'fe'
    fe = fe if os.path.isabs(fe) else os.path.join(ROOT, fe)
    return [d for d in (os.path.join(fe, 'src', 'features'), os.path.join(fe, 'features')) if os.path.isdir(d)]


def find_page():
    for base in _fe_feature_dirs():
        d = _find_page_in(base)
        if d: return d
    return None


def _find_page_in(base):
    for feat in os.listdir(base):
        pd = os.path.join(base, feat, 'src', 'pages')
        if not os.path.isdir(pd): continue
        for page in os.listdir(pd):
            d = os.path.join(pd, page)
            for f in os.listdir(d) if os.path.isdir(d) else []:
                if f.endswith('.constants.ts'):
                    try:
                        if re.search(r"MENU_ID\s*=\s*'%s'" % MENU, open(os.path.join(d, f), encoding='utf-8').read()): return d
                    except Exception: pass
    return None


def page_sources(page):
    out = {}
    if not page: return out
    for dp, _, fs in os.walk(page):
        for f in fs:
            if f.endswith(('.ts', '.tsx', '.scss')):  # 테스트 파일도 구현 위치로 인용됨(X-LOC)
                p = os.path.join(dp, f)
                try: out[os.path.relpath(p, page).replace('\\', '/')] = open(p, encoding='utf-8').read()
                except Exception: pass
    return out


# ── 대조표 파싱 ──
# 2026-12-03 20261202063739_SELF_2(SCP0020 tact-time 대조표 12줄 '미이식 (design 01 §1 dead)', 머리글에 상태 열 없음): 대체 정규식에 '미이식'이 없어
#   상태가 빈 값 → X-LOC 로 갔다. 기존 정규식에 맞는 칸이 하나도 없을 때만 둘째 칸 이후의 '미이식'·'이식 안 함' 칸을 상태로 쓴다(앞뒤 ** 뗌)
RX_ST_FALLBACK = re.compile(r'^(구현|미구현|제외|해당 ?없음|부분|완료|OK|N/A)')
RX_ST_NOPORT = re.compile(r'^(?:\*\*)?(미이식|이식 ?안 ?함)')


def row_status(cells, st_i):
    if st_i is not None and st_i < len(cells): return cells[st_i]
    st = next((c for c in cells if RX_ST_FALLBACK.match(c)), '')
    if st: return st
    return next((c.replace('**', '').strip() for c in cells[1:] if RX_ST_NOPORT.match(c)), '')


def parse_mapping(page):
    """__asis-mapping__.md 의 모든 표 행 — (섹션, 헤더, 행). 상태 열은 헤더 '상태' 또는 값으로, 구현 위치 열은 헤더 '구현 위치'·'위치' 로 찾는다"""
    p = os.path.join(page, '__asis-mapping__.md'); rows = []
    if not os.path.exists(p): return rows, None
    sec, head = '', None
    h2 = ''  # 2026-11-20 T401: 상위 제목(## …) — '위 번호표의 서술본' 부록 아래 표(### A·B·C)는 본표 행을 다시 적은 것
    for ln, line in enumerate(open(p, encoding='utf-8'), 1):
        s = line.rstrip('\n')
        if s.startswith('#'):
            sec = s.lstrip('#').strip(); head = None
            if len(s) - len(s.lstrip('#')) <= 2: h2 = sec
            continue
        if not s.startswith('|'): head = None if not s.strip() else head; continue
        cells = [c.strip() for c in s.strip().strip('|').split('|')]
        if all(re.fullmatch(r':?-{2,}:?', c or '--') for c in cells): continue
        if head is None: head = cells; continue
        if len(cells) < 2: continue
        st_i = next((i for i, h in enumerate(head) if '상태' in h or h.lower() in ('status', '판정')), None)
        loc_i = next((i for i, h in enumerate(head) if '구현 위치' in h or h.strip() in ('위치', 'TO-BE', 'To-Be 위치')), None)
        why_i = next((i for i, h in enumerate(head) if '사유' in h), None)
        status = row_status(cells, st_i)
        rows.append({'line': ln, 'section': sec, 'id': cells[0][:60], 'text': ' '.join(cells), 'status': status, 'label': (cells[1] if len(cells) > 1 else '')[:160],
                     'loc': cells[loc_i] if loc_i is not None and loc_i < len(cells) else '', 'has_loc': loc_i is not None, 'why': cells[why_i] if why_i is not None and why_i < len(cells) else '', 'src': 'FE 대조표',
                     'restate': bool(re.search(r'서술본', f'{sec} {h2}')),
                     'asis_basis': next((cells[i] for i, h in enumerate(head) if re.search(r'AS-IS\s*근거', h) and i < len(cells)), None)})
    # 2026-11-20 T400(SSP0014 T-59a6ad00 X-LOC '2 · SwitchLock'): 부록 표마다 번호가 1부터 다시 시작해 같은 행 ID('1'·'2'·'13-14')가 여러 표에 있었다 →
    #   행 사전(rmap)이 마지막 표 행으로 덮여 A표 2행(btnItemId, 상태 매핑)의 X-LOC 를 C표 2행(SwitchLock) 글로 판정했다. 겹치는 ID 는 표 제목 머리(A·B·C 또는 줄 번호)를 붙여 가른다
    cnt = collections.Counter(r['id'] for r in rows)
    for r in rows:
        if cnt[r['id']] > 1:
            m = re.match(r'^([A-Z]|\d+)\.\s', r['section'])
            r['id'] = f"{m.group(1) if m else 'L' + str(r['line'])}#{r['id']}"[:60]
    cnt2 = collections.Counter(r['id'] for r in rows)
    for r in rows:
        if cnt2[r['id']] > 1: r['id'] = f"L{r['line']}#{r['id']}"[:60]  # 같은 표 안에서도 겹치면(부록 B 의 '+' 3행) 줄 번호로
    return rows, p


_GC = {}
def gridcols():
    """AS-IS 그리드 컬럼 선언 사실(facts_gridcols.py → grid_columns_asis.csv): 살아 있는 코드 선언(CODE, Roslyn 주석 제외) + 메타(META) + 프레임워크 기본값 인용.
    반환 {'CODE': {col: row}, 'META': {col: row}} — 2026-10-27 사용자 요청(정합검증용 AS-IS 정적 사실 추가 취합)."""
    if _GC: return _GC
    out = {'CODE': {}, 'META': {}}
    p = os.path.join(fdir(), 'grid_columns_asis.csv')
    if not os.path.exists(p):
        try:
            import subprocess, sys as _sys; subprocess.run([_sys.executable, '-X', 'utf8', os.path.join(HERE, 'facts_gridcols.py'), asis_id()], check=False, capture_output=True)
        except Exception as ex: print(f'[WARN] facts_gridcols 실행 실패: {ex}')
    for r in rdcsv(p):
        out.setdefault(r.get('source', ''), {}).setdefault(r.get('column', ''), r)
    _GC.update(out); return _GC


def gc_of(col, popup):
    """컬럼의 AS-IS 선언 행 — 팝업은 코드 선언(CODE) 우선, 메인 시트는 메타(META) 우선. 없으면 None"""
    g = gridcols(); order = ('CODE', 'META') if popup else ('META', 'CODE')
    for k in order:
        r = g.get(k, {}).get(col)
        if r and (k == 'META' or (popup == bool(re.search(r'popup', r.get('class', ''), re.I)))): return r
    for k in order:
        if g.get(k, {}).get(col): return g[k][col]
    return None


_FPM = {}
def asis_fpmerge():
    """AS-IS 컬럼 선언 Add*Column("라벨", DefColumns.X, FPMerge.Policy, …) 의 병합 정책 — {('main'|'popup'): {COL: 'Restricted'|'None'|'Always'}}.
    액션 추출(actions.csv)에는 이 선언 문장이 없어 files.csv 의 .cs 원문을 직접 읽는다(2026-10-27 H3: PRIORITY 등 FPMerge.None 컬럼을 SmartMerge 대상으로 오판)."""
    if _FPM: return _FPM
    out = {'main': {}, 'popup': {}, 'combo_main': set(), 'combo_popup': set()}
    try:
        for f in rdcsv(os.path.join(fdir(), 'files.csv')):
            rel = f.get('file', '')
            if not rel.endswith('.cs') or rel.endswith('.Designer.cs'): continue
            pth = next((q for q in (os.path.join(ROOT, 'GSCM', rel), os.path.join(ROOT, 'GSCM_20260512', rel)) if os.path.exists(q)), '')
            if not pth: continue
            src = open(pth, encoding='utf-8', errors='ignore').read()
            try:
                from facts_combosrc import strip_comments; src = strip_comments(src)  # /* */ 블록 주석 안 선언은 실행되지 않는 코드(2026-10-27 SCP0007 메인 Add*Column 31줄)
            except Exception: pass
            kind = 'popup' if re.search(r'popup', os.path.basename(rel), re.I) else 'main'
            for ln in src.splitlines():
                if ln.strip().startswith('//'): continue
                mm = re.search(r'Add\w*Column\(\s*"[^"]*"\s*,\s*Def[A-Z]\w*\.([A-Z0-9_]+)\s*,\s*FPMerge\.(\w+)', ln)
                if mm: out[kind].setdefault(mm.group(1), mm.group(2))
                mc = re.search(r'AddComboColumn\(\s*"[^"]*"\s*,\s*Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', ln)
                if mc: out['combo_' + kind].add(mc.group(1))
    except Exception as ex:
        print(f'[WARN] FPMerge 원문 읽기 실패: {ex}')
    _FPM.update(out); return _FPM


def parse_actions(asis):
    """AS-IS 액션 대조표 — (클래스, 메서드) 진입점 1행 + 모든 문장 1행. 같은 메서드명이라도 클래스가 다르면(팝업 클래스) 다른 진입점"""
    acts = rdcsv(os.path.join(fdir(asis), 'actions.csv'))
    if not acts: return [], {}, ''
    main_cls = collections.Counter(r['class'] for r in acts).most_common(1)[0][0]
    sys.path.insert(0, HERE); from asis_live import dead_methods
    dead = dead_methods(asis)  # 실행되지 않는 메서드(진입점 미연결 + 원문 호출 0) — 문장은 AS-IS 사실 아님(2026-10-30 SCP0041 SaveData F4 허위 FAIL)
    by = collections.OrderedDict()
    for r in acts: by.setdefault((r['class'], r['method']), []).append(r)
    rows = []
    for (cls, meth), rs in by.items():
        fb = os.path.basename(rs[0]['file'].replace('\\', '/'))
        eid = f'{cls}.{meth}'
        kinds = collections.Counter(r['kind'] for r in rs)
        dw = dead.get((cls, meth), '')
        rows.append({'line': rs[0]['line'], 'section': 'AS-IS 진입점', 'id': f'ACT:{eid}', 'entry': eid, 'cls': cls, 'meth': meth, 'popup': cls != main_cls, 'kind': 'ENTRY',
                     'text': f'{eid} ' + ' '.join(f"{r['target']} {r['value'][:80]}" for r in rs)[:3000], 'status': '', 'src': 'AS-IS 액션',
                     'cs': [f"{fb}:{r['line']}" for r in rs], 'detail': f'문장 {len(rs)}: ' + ', '.join(f'{k} {v}' for k, v in kinds.most_common(6)), 'dead': dw})
        for r in rs:
            rows.append({'line': r['line'], 'section': f"AS-IS 문장 {r['kind']}", 'id': f"ACT:{eid}:{r['line']}:{r['stmt_no']}", 'entry': eid, 'cls': cls, 'meth': meth, 'popup': cls != main_cls, 'kind': r['kind'],
                         'text': f"{r['target']} {r['value'][:300]} {r['endpoint']} {r['guard'][:200]}", 'status': '', 'src': 'AS-IS 액션', 'cs': [f"{fb}:{r['line']}"],
                         'detail': f"{r['kind']} {r['raw'][:160]}", 'raw': r['raw'], 'endpoint': r['endpoint'], 'guard': r['guard'], 'dead': dw})
    return rows, by, main_cls


# ── 행 → 검사 ID ──
# T558(2026-11-25 SCP0005 X-NOTIMPL 1행): 상태 '미구현(신설 금지)' = 만들지 않기로 한 행(제외). X-NOTIMPL(구현 대상 FAIL)로 보내면 W9 가 사유와 무관하게 FAIL 을 썼다 → X-REASON(사유 근거 검사)로
# 2026-12-03 20261202042754_INC(SSP0005 대조표 79줄 T-9c47fb04): 상태 '해당 없음'(띄어쓰기)이 X-LOC 로 갔다 → '해당 ?없음'
RX_EXCL_ST = re.compile(r'^(제외|해당 ?없음|N/A|없음|미이식|이식 ?안 ?함|불필요|삭제|dead|미구현\s*\(\s*(?:신설|이식)\s*금지)', re.I)
RX_EXCL_SEC = re.compile(r'이식하지 않|미이식|데드코드|잔재|무발동|제외 목록')


def is_excl(r):
    """제외·해당없음 행 — 상태 값 또는 섹션 제목('⑦ 이식하지 않은 것' 등)으로 판정 → 사유 근거 검사(X-REASON)"""
    return bool(RX_EXCL_ST.match(r.get('status', '')) or (r.get('src') == 'FE 대조표' and RX_EXCL_SEC.search(r.get('section', '')) and not re.match(r'^(구현|완료|부분)', r.get('status', ''))))


def checks_for(r):
    if r['src'] == 'FE 대조표':
        st = r['status']
        if is_excl(r): return ['X-REASON'], ''
        cs = []
        for t in CHECKS:
            if t['scope'] == 'FE' and t['type'] != 'GENERIC' and t['rx'].search(f"{r['section']} {r['text']}"): cs += split(t['checks'])
        if not cs: cs = ['X-ROW']
        cs = list(dict.fromkeys(cs))
        if re.match(r'^미구현', st): return ['X-NOTIMPL'] + cs, 'BLOCKED'
        return ['X-LOC'] + cs, ''
    # AS-IS 액션
    ent = [t for t in CHECKS if t['scope'] == 'ACT' and t['type'] != 'A_GENERIC' and t['rx'].search(r['meth'])]
    cs = [c for t in ent for c in split(t['checks'])] or ['X-ROW']
    if r['popup']: cs += ['M3']
    if r['kind'] != 'ENTRY':
        cs += [c for t in CHECKS if t['scope'] == 'ACTKIND' and t['pattern'] == r['kind'] for c in split(t['checks'])]
    return list(dict.fromkeys(cs)), ''


# ── 요소(대상) 사전 ──
class Elems:
    def __init__(self, asis, acts):
        sd = fdir(asis)
        self.lab = collections.defaultdict(list)  # 요소 이름 → 화면 라벨 후보
        props = rdcsv(os.path.join(sd, 'props.csv'))
        item_of = {r['value'].replace('this.', ''): r['target'].replace('this.', '') for r in props if r.get('prop') == 'Control'}
        text_of = {r['target'].replace('this.', ''): r['value'].strip('"') for r in props if r.get('prop') == 'Text'}
        for ctl, item in item_of.items():
            t = text_of.get(item) or text_of.get(ctl)
            if t and not re.match(r'^(layoutControlItem|lci)\d*$', t, re.I): self.lab[ctl].append(t.rstrip('*'))
        self.conds = set()
        for c in rdcsv(os.path.join(sd, 'controls.csv')):
            n = c.get('name', '')
            if RX_COND.fullmatch(n) and not NOT_COND.match(n): self.conds.add(n)
            b = re.sub(r'^(cbo|clb|txt|chk|btn|rdo|rgrp|drp|usr|dt|num|mrp)', '', n)
            if b and b != n: self.lab[n].append(re.sub(r'([a-z0-9])([A-Z])', r'\1 \2', b))
        self.sc_excl = {}  # AS-IS 조회조건 컨트롤 → (usage, 사유) — 기준표가 USE 가 아닌 것으로 정한 조건(TO-BE 룰 CR-071: 기준표 정의 조건만 사용)
        for r in rdcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'search_cond.csv')):
            if r.get('menu_id', '').upper() != MENU: continue
            for ctl, labs in list(self.lab.items()):
                if any(norm(l) == norm(r['asis_name']) for l in labs):
                    if r.get('tobe_name') not in ('', '-'): self.lab[ctl].append(r['tobe_name'])
                    # 보류(REVIEW·COMMON_REVIEW·SUNSET_REVIEW)는 AS-IS 그대로 생성 대상이라 제외 아님(40_SEARCH_COND §1)
                    if (r.get('usage') or 'USE') in ('DROP', 'SUNSET', 'NOT_MIGRATED', 'MERGED', 'BUTTON_AREA', 'BUTTON', 'IN_CALENDAR', 'COLUMN_PERSONAL', 'COMMON_BUTTON'): self.sc_excl[ctl] = (r.get('usage'), (r.get('usage_reason') or r.get('tobe_note') or r.get('change') or '').strip())
        pf = os.path.join(DOC, 'e2e', 'specs', f'{MENU}.plan.json')
        if os.path.exists(pf):
            for f in json.load(open(pf, encoding='utf-8')).get('fields', []):
                if f.get('asis'): self.lab[f['asis']] += list(f.get('labels') or [f.get('label', '')]); self.conds.add(f['asis'])
        self.cols = {}  # 컬럼 → 헤더 라벨
        for r in rdcsv(os.path.join(DOC, 'verify', MENU, 'verify_ledger.csv')):
            ct_ = col_of_target(r.get('target', '')) if r.get('source') == 'COLUMN' else None   # 2026-11-13 T295: 대소문자 섞인 컬럼 이름을 끝까지 읽는다
            if ct_: self.cols[ct_[0]] = ct_[1]
        _ledger_cols = set(self.cols)  # T359: 원장 COLUMN 행 칸(그리드 칸) — 상수 이름 대응은 이 칸으로 가는 것만
        for rs in acts.values():
            for r in rs:
                for m in re.finditer(r'Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', r['raw'] + ' ' + r['value']): self.cols.setdefault(m.group(1), '')  # '…' = 추출기 말줄임(잘린 이름 제외)
        # 2026-11-19 SSP0014 미검증 해소(T359): AS-IS 칸 상수 이름 ≠ 칸 이름(SSP0014 cs:77 'const string DIVISION = "DIVISION_ID"')이면 상수 이름을 칸으로 써
        #   그리드에서 못 찾음(A5·H5 'DIVISION' 미검증). 원문 상수 값(facts_cellclear.const_map)으로 칸 이름을 바꾸고, 대조표 글에 상수 이름이 나오면 그 칸으로 잇는다
        self.col_alias = {}
        try:
            from facts_cellclear import const_map
            for f in {r.get('file', '') for rs in acts.values() for r in rs if (r.get('file') or '').endswith('.cs')}:
                for k, v in const_map(f.replace(chr(92), '/')).items():
                    if k != v and k in self.cols and k not in _ledger_cols and v in _ledger_cols: self.col_alias.setdefault(k, v)
        except Exception as e:
            print(f'[cols] 상수 값 읽기 실패: {str(e)[:120]}')
        for k, v in self.col_alias.items():
            lab = self.cols.pop(k, ''); self.cols[v] = self.cols.get(v) or lab
        self.main_cls = collections.Counter(r['class'] for rs in acts.values() for r in rs).most_common(1)[0][0] if acts else ''
        self.popups = {c for c, _ in acts} - {self.main_cls} if acts else set()
        # W5(2026-10-26): 검증 엔진이 컬럼 대상 검사에 쓰는 AS-IS·TO-BE 사실 — 라벨·표시(Division 별)·편집 기대·셀 규칙·TO-BE 메타
        self.tobe = {r['column_name']: r for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'sheet_columns.csv')) if r.get('program_id', '').upper() == MENU}
        # 2026-11-17(SSP0020 H9 허위 이탈: Delegate LAST_UPDATED_BY 150 ↔ Delegated List 100 이 한 사전에 덮임): 시트별 메타 폭 — 검사기가 보이는 그리드의 컬럼 구성으로 시트를 골라 대조한다
        self.tobe_w_sheet = {}
        for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'sheet_columns.csv')):
            if r.get('program_id', '').upper() == MENU and r.get('column_width'): self.tobe_w_sheet.setdefault(r.get('sheet_name', ''), {})[r['column_name']] = r['column_width']
        # grid_effective·grid_rule 은 시트별 행 — 같은 컬럼명이 팝업 시트(Distribution Route)에도 있어 뒤 행이 메인 시트 행을 덮어썼다(2026-10-26 FROM_CITY 'City' 오판) → 메인 시트(TO-BE 메타와 가장 많이 겹치는 시트) 우선
        def by_main(rows):
            cnt = collections.Counter(r.get('sheet', '') for r in rows if r.get('column') in self.tobe)
            ms = cnt.most_common(1)[0][0] if cnt else ''
            out = {r['column']: r for r in rows if r.get('sheet', '') == ms}
            for r in rows: out.setdefault(r['column'], r)
            return out, ms
        self.geff_all = rdcsv(os.path.join(sd, 'grid_effective.csv')); self.grule_all = rdcsv(os.path.join(sd, 'grid_rule.csv'))
        self.geff, self.main_sheet = by_main(self.geff_all)
        self.grule, _ = by_main(self.grule_all)
        self.eexp = pick_edit_expect(rdcsv(os.path.join(sd, 'edit_expect.csv')))  # 2026-11-13 T289: 주 시트 행 우선 · 값이 갈리면 AMBIG(종전 = 마지막 행)
        self.eexp_legacy = {r['column']: r for r in rdcsv(os.path.join(sd, 'edit_expect.csv'))}  # T289 보정: D1 이 아닌 검사의 조건 해시 보존용(종전 값 · 그 검사들은 읽지 않음)
        # 2026-11-25 T579-a(U1 T540 후속): cell_rules.csv 는 (시트, 칸) 단위 · 팝업 시트가 맨 뒤 — 칸 이름 dict 가 마지막(팝업 시트) 행을 골랐다 → 칸의 첫 행(주 시트 먼저) · (시트, 칸) 조회는 crule_sc
        self.crule, self.crule_sc = {}, {}
        for r in rdcsv(os.path.join(sd, 'cell_rules.csv')):
            self.crule.setdefault(r['column'], r); self.crule_sc.setdefault(((r.get('sheet') or '').strip().upper(), r['column']), r)
        self.combo_targets = {r.get('target') or '' for r in rdcsv(os.path.join(sd, 'combo_src.csv'))} - {''}  # T271
        # 팝업 클래스 문장에만 나오고 이 화면 TO-BE 시트에도 없는 컬럼 = 팝업 내부 그리드 컬럼(메인 그리드에서 찾으면 오판)
        by_cls = collections.defaultdict(set)
        for rs in acts.values():
            for r in rs:
                for m in re.finditer(r'Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', r['raw'] + ' ' + r['value']): by_cls[r['class']].add(m.group(1))
        main_cols = by_cls.get(self.main_cls, set()) | set(self.tobe) | {c for c in self.cols if self.cols.get(c)}
        self.popup_cols = {c for cls, cs in by_cls.items() if cls != self.main_cls for c in cs} - main_cols
        # 팝업을 여는 셀(트리거) = POPUP 문장이 있는 메서드의 guard 'e.Column == …DefColumns.X' — G5·H6 는 이 컬럼에만 붙는다(인자 컬럼 전체에 붙이던 과대귀속 수정)
        self.trigger_cols = set()
        for (cls, meth), rs in acts.items():
            if cls != self.main_cls or not any(r['kind'] == 'POPUP' for r in rs): continue
            for r in rs:
                for m in re.finditer(r'e\.Column\s*==\s*\w+\.GetColumnIndex\(\s*Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', r['guard'] + ' ' + r['raw']): self.trigger_cols.add(m.group(1))
        # 2026-11-25 T573(SCP0005 H6·G5 T-7eacee67·T-e425f595·T-3beee65f·T-a391f109): trigger_cols 는 팝업 메서드 모든 문장의 guard 에서 칸을 모아,
        #   바깥 조건(cs:1112~1116 FROM_CITY·FROM_COUNTRY·TO_CITY·TO_COUNTRY)에 없는 안쪽 조건 칸(FROM_CITY_NAME·TO_CITY_NAME, cs:1123·1127 — 도달 불가)까지 '팝업을 여는 칸'으로 셌다.
        #   팝업 사실(E02 facts · facts_popup.py T568 = 호출 줄을 감싼 가장 안쪽 e.Column 조건, 잘린 조건은 원문 재독)의 CELL 트리거 칸을 정본으로 쓴다. 사실 파일이 없으면 None(종전 동작)
        self.popup_open_cols, self.popup_open_ref = None, ''
        try:
            _fj = json.load(open(os.path.join(DOC, 'verify', '_parallel', 'E02', 'facts', f'{asis}.json'), encoding='utf-8'))
            _cc = [c_ for c_ in (_fj.get('calls') or []) if c_ and (c_.get('trigger') or {}).get('kind') == 'CELL' and re.sub(r'\.cs$', '', (c_.get('asis_ref') or '').split(':')[0]) == self.main_cls]
            if _cc:
                self.popup_open_cols = {c_['trigger'].get('column') for c_ in _cc if c_['trigger'].get('column')}
                self.popup_open_ref = ' · '.join(sorted({c_.get('asis_ref') or '' for c_ in _cc}))[:120]
        except (OSError, ValueError):
            pass
        # 2026-11-20 T403(SSP0014 T-a5fcd2ff H6 · T-049a5854 M4): 팝업을 여는 메서드 안에서 값만 읽혀 팝업 인자로 넘어가는 조회조건(clbFromSite.ControlValues → Form_Load 인자)은
        #   팝업을 열지도, 팝업 선택값을 받지도 않는다 → H6(팝업 표준)·M4(선택값 반영) 대상이 아니다. 그 팝업을 여는 컨트롤(이벤트 등록 대상)로 대상을 옮긴다. G5(인자)는 그대로
        self.popup_arg_only = {}
        _ev_h = collections.defaultdict(set)
        for ev in rdcsv(os.path.join(sd, 'events.csv')):
            if (ev.get('op') or '+=') == '+=' and ev.get('handler'): _ev_h[(ev.get('handler') or '').strip()].add((ev.get('target') or '').replace('this.', '').split('.')[0])
        for (cls, meth), rs in acts.items():
            if not any(r['kind'] == 'POPUP' for r in rs): continue
            trig = {t for t in _ev_h.get(meth, set()) if t}
            recv = {(r.get('target') or '').replace('this.', '').split('.')[0] for r in rs if r['kind'] == 'VALUE_SET'}
            refs = {m.group(0) for r in rs for m in RX_COND.finditer(r.get('raw') or '') if m.group(0) in self.conds}
            for cnd in refs - trig - recv:
                if trig: self.popup_arg_only.setdefault(cnd, set()).update(trig)
        for (cls, meth), rs in acts.items():  # 다른 팝업 메서드에서 트리거·수신 컨트롤이면 인자 전용 아님
            if not any(r['kind'] == 'POPUP' for r in rs): continue
            for t in _ev_h.get(meth, set()) | {(r.get('target') or '').replace('this.', '').split('.')[0] for r in rs if r['kind'] == 'VALUE_SET'}: self.popup_arg_only.pop(t, None)
        # 2026-11-20 T480: 요소의 팝업 연결 판단 재료(AS-IS 메인 클래스 문장, 현행 이벤트, 컨트롤 선언, 정적 팝업 인자 대조 AS-IS 행)
        self.acts = acts
        self.events_cur = [ev for ev in rdcsv(os.path.join(sd, 'events.csv')) if is_cur(ev)]
        self.ctl_decl = collections.defaultdict(list)
        for r in rdcsv(os.path.join(sd, 'controls.csv')):
            if is_cur(r): self.ctl_decl[r.get('name', '')].append(r)
        self.prop_get = {}   # 메인 클래스 속성 getter 원문(팝업 인자가 속성을 거쳐 컨트롤 값을 읽는 경우)
        try:
            for f in sorted(main_files(sd) or []):
                p = next((q for q in (os.path.join(ROOT, 'GSCM', f), os.path.join(ROOT, 'GSCM_20260512', f)) if os.path.isfile(q)), '')
                if p.lower().endswith('.cs') and not p.lower().endswith('.designer.cs'):
                    src = open(p, encoding='utf-8-sig', errors='ignore').read()
                    for m in re.finditer(r'\b(\w+)\s*\{\s*get\s*\{(.{0,600}?)\}\s*(?:set\b|\})', src, re.S): self.prop_get.setdefault(m.group(1), m.group(2))
        except Exception:
            self.prop_get = {}
        self.popup_args_asis = [r for r in rdcsv(os.path.join(DOC, 'verify', MENU, 'popup_args.csv')) if r.get('side') == 'ASIS']
        # 콤보 SQL ID(plan.json comboId) → 조회조건 컨트롤 — FE 대조표 행이 SQL_ID 만 적은 경우 조건 요소로 잇는다
        self.combo_of = {}
        if os.path.exists(pf):
            for f in json.load(open(pf, encoding='utf-8')).get('fields', []):
                if f.get('comboId') and f.get('asis'): self.combo_of[f['comboId']] = f['asis']
        # 호출 그래프(CALL_LOCAL) — 진입점이 간접 호출하는 SP 까지 잇는다(FindButton → FindData_Main → SP)
        self.callees = collections.defaultdict(set)
        for (cls, meth), rs in acts.items():
            for r in rs:
                if r['kind'] == 'CALL_LOCAL': self.callees[f'{cls}.{meth}'].add(f"{cls}.{r['target']}")
        # 조건 컨트롤 이벤트 핸들러 → 조건 컨트롤(events.csv) — 핸들러 본문의 GRID_CLEAR 문장(ClearDataSource 등)에는 컨트롤 이름이 없어 C4 요소를 못 찾던 결함(2026-10-30 SCP0111 Plan Date 그리드 초기화 미검출)
        #   CALL_LOCAL 피호출 메서드(SetChangedPeriod 등)도 같은 조건 컨트롤에 귀속
        self.handler_cond = {}
        for ev in rdcsv(os.path.join(sd, 'events.csv')):
            tgt = (ev.get('target') or '').replace('this.', '').split('.')[0]; h = (ev.get('handler') or '').strip()
            if h and tgt in self.conds and (ev.get('op') or '+=') == '+=': self.handler_cond.setdefault(h, tgt)
        for (cls, meth), rs in acts.items():
            if meth in self.handler_cond:
                for r in rs:
                    if r['kind'] == 'CALL_LOCAL': self.handler_cond.setdefault(r['target'], self.handler_cond[meth])

    def of(self, text):
        out = []
        for m in RX_COND.finditer(text):
            n = m.group(0)
            if n in self.conds or (not NOT_COND.match(n) and n in self.lab): out.append(('COND', n))
        for cid, ctl in self.combo_of.items():
            if re.search(r'(?<![A-Za-z0-9_])' + re.escape(cid) + r'(?![A-Za-z0-9_])', text): out.append(('COND', ctl))
        for m in RX_BTN.finditer(text):
            b = m.group(0).split('_')[0]  # btnFromSrch_Click(메서드) → btnFromSrch(컨트롤)
            if b not in ('btnButtonList',): out.append(('BTN', b))
        for c in self.cols:
            if re.search(r'(?<![A-Za-z0-9_])' + re.escape(c) + r'(?![A-Za-z0-9_])', text): out.append(('COL', c))
        for k, v in getattr(self, 'col_alias', {}).items():  # T359: 상수 이름으로 적힌 칸 → 실제 칸 이름
            if re.search(r'(?<![A-Za-z0-9_])' + re.escape(k) + r'(?![A-Za-z0-9_])', text): out.append(('COL', v))
        for p in self.popups:
            if p in text: out.append(('POPUP', p))
        for m in RX_MSG.finditer(text): out.append(('MSG', m.group(0)))
        return list(dict.fromkeys(out))

    def popup_link(self, check, et, name):
        """T480: popup_linkage 를 이 화면 사실로 부른다"""
        return popup_linkage(check, et, name, self.acts, self.main_cls, self.events_cur, self.ctl_decl, self.popup_args_asis, self.trigger_cols, self.prop_get)

    def aliases(self, et, n):
        if et == 'COND': return [n] + self.lab.get(n, [])
        if et in ('COL', 'PCOL'): return [n] + ([self.cols[n]] if self.cols.get(n) else [])
        return [n]


# ── 증거 ──
def ev_ledger():
    rows = rdcsv(os.path.join(DOC, 'verify', MENU, 'verify_ledger.csv'))
    # 2026-11-16: 원문 대조 판정(Doc/verify/<ID>/static_verdicts.csv)을 TRACE 행에 먼저 입힌다 — 원장은 실행마다 다시 만들어져 이 시점엔 judge 가 붙인 '[정적 판정]' 문구가 없다.
    #   입혀 두어야 아래 요소 집계(행·진입점 집계)가 그 판정을 쓴다(main 의 '[정적 판정]' 우선 처리). FAIL 행은 fail_override=Y 일 때만
    try:
        sv = {x['row_id']: x for x in rdcsv(os.path.join(DOC, 'verify', MENU, 'static_verdicts.csv')) if (x.get('row_id') or '').strip() and not x['row_id'].startswith('re:')}
        for r in rows:
            v = sv.get(r.get('row_id'))
            if r.get('source') == 'TRACE' and v and v.get('result') in ('PASS', 'FAIL', 'NA') and (v.get('basis') or '').strip() and not (r.get('result') == 'FAIL' and (v.get('fail_override') or '').upper() != 'Y'):
                r['result'] = v['result']; r['evidence'] = ('[정적 판정] ' + v['basis'])[:1500]; r['tobe_ref'] = '정적 판정(원문 대조)'
    except Exception:
        pass
    return [r for r in rows if r.get('source') not in ('MAPPING', 'TRACE')], {r['row_id']: r for r in rows if r.get('source') == 'TRACE'}


def e2e_stale_kinds():
    """20261201163041_SELF: e2e_suite.json 에 갱신 안 됨으로 적힌 E2E 종류(e2e_suite_ingest.not_fresh, T770). 파일이 없거나 못 읽으면 빈 집합(종전)"""
    try:
        with open(os.path.join(DOC, 'verify', MENU, 'e2e_suite.json'), encoding='utf-8') as f:
            suite = json.load(f)
    except (OSError, ValueError):
        return set()
    try:
        from e2e_suite_ingest import not_fresh
    except Exception:
        not_fresh = lambda rec: rec.get('fresh') is False
    return {k for k, v in suite.items() if isinstance(v, dict) and not_fresh(v)} if isinstance(suite, dict) else set()


def ev_e2e(elems):
    """E2E 요약 어노테이션 → (검사 ID, 대상 단위, 이름/라벨, 결과, 출처). 갱신 안 된 종류의 지난 행은 쓰지 않음(20261201163041_SELF, 미측정으로 남김)"""
    out = []
    import e2e_paths  # 2026-11-06: 화면별 요약(Doc/e2e/results/<ID>/_summary.csv) 우선 · 없으면 공용 색인
    stale = e2e_stale_kinds()
    for r in [x for x in rdcsv(e2e_paths.summary_path(MENU)) if x.get('menu_id', '').upper() == MENU and (x.get('kind') or '') not in stale]:
        kind, st = r.get('kind', ''), r.get('status', '')
        stres = 'PASS' if st == 'PASS' else ('FAIL' if st == 'FAIL' else 'NOT_RUN')
        for part in (r.get('annotations') or '').split(' || '):
            t, _, desc = part.partition(': '); t = t.strip()
            if t in ('cond', 'common'):
                m = re.match(r'\[(\w+)\]\s*(.+?)\((\w+)\)\s*—', desc)
                if not m: continue
                v, name, k2 = m.groups(); res = RES.get(v, v)
                if t == 'cond':
                    chk = {'popup': 'H6', 'design': 'G4', 'order': 'SC1', 'gone': 'SC1'}.get(k2, 'G1')
                    if k2 == 'order': res = 'NA'  # 2026-11-09 CR-098(사용자 지시 · SCP0084): 조회조건 순서는 판정 대상 제외 — 실측 문구는 desc 로 참고 보존
                    out.append((chk, 'SCREEN' if chk == 'SC1' else 'COND', name, res, f'E2E smoke cond {k2}', desc[:90]))
                else:
                    chk = 'K-SA' if re.search(r'search ?area', name, re.I) else 'G3' if re.search(r'condition|reset', name, re.I) else 'H7' if re.search(r'excel', name, re.I) \
                        else 'K1' if re.search(r'sort|filter', name, re.I) else 'K2' if re.search(r'column|measure', name, re.I) else 'K4'
                    out.append((chk, 'SCREEN', name, res, f'E2E smoke common {name}', desc[:90]))
            elif t == 'crud': out.append(('F1', 'SCREEN', '', test_status_for('crud', stres, r.get('errors', ''), desc), f'E2E {kind}', desc[:90]))   # 2026-11-13 T296
            elif t == 'labels': out.append(('G4', 'COND*', desc, 'FAIL' if re.search(r'누락 [1-9]', desc) else 'PASS', f'E2E {kind} labels', desc[:90]))  # 라벨 어노테이션 자체 결과(테스트 전체 FAIL 을 조건마다 귀속하지 않는다 — 2026-10-26 오귀속 12건)
            elif t == 'columns': out.append(('A5', 'COL*', desc, 'FAIL' if not re.search(r'누락 0', desc) else 'PASS', f'E2E {kind} columns', desc[:90]))
            elif t == 'dynamic': out.append(('A8', 'SCREEN', '', stres, f'E2E {kind} dynamic', desc[:90]))
            elif t == 'i18n': out.append(('I2', 'SCREEN', '', 'PASS' if desc.startswith("'_' 노출 0") else 'FAIL', f'E2E {kind} i18n', desc[:90]))
            elif t in ('access', 'buttons', 'authcrud'): out.append(('J2', 'SCREEN', '', test_status_for(t, stres, r.get('errors', ''), desc), f'E2E {kind} {t}', desc[:90]))   # 2026-11-13 T296
            elif t == 'calls':
                try:
                    for sheet, btn, status, *_ in json.loads(desc): out.append(('F4', 'CALL', f'{sheet}|{btn}', 'PASS' if int(status) < 400 else 'FAIL', f'E2E {kind} call-proc', f'{sheet}/{btn} HTTP {status}'))
                except Exception: pass
            elif t == 'dberr':
                out.append(('F4', 'DBERR', desc, 'FAIL' if re.search(r'BE 5xx [1-9]', desc) else 'WARN', f'E2E {kind} dberr', desc[:100]))
    return out


def ev_gates(page=None):
    out = []
    chk = os.path.join(DOC, 'gen', MENU, 'CHECK.md')
    if not os.path.exists(chk) and page and os.path.isdir(page):
        # 2026-11-19 SSP0014 미검증 해소(T357): 하네스 생성기를 거치지 않은 화면은 게이트 결과(Doc/gen/<ID>/CHECK.md)가 없어 G03-WIRE 가 '실행 경로 없음' 미검증 —
        #   게이트 check.js 를 화면 폴더에 읽기 전용으로 1회 돌려 결과를 만든다(--final 아님 · tsc·eslint 안 돌림 · 화면 파일 쓰기 없음 · 결과는 Doc/gen/<ID>/CHECK.md)
        try:
            import subprocess
            subprocess.run(['node', os.path.join(ROOT, 'tools', 'Harness', 'check.js'), '--page', page, '--id', MENU], cwd=ROOT, capture_output=True, timeout=180)
        except Exception as e:  # node 없음·시간 초과 = 종전처럼 결과 없음(G03-WIRE 미검증 유지)
            print(f'[gates] check.js 실행 실패: {str(e)[:120]}')
    if os.path.exists(chk):
        for line in open(chk, encoding='utf-8'):
            m = re.match(r'-\s*(BLOCK|WARN|PASS|OK)\s+(\w+)\s+(.*)', line.strip())
            if not m: continue
            lv, code, msg = m.groups()
            c = 'G03-WIRE' if code == 'G03' else 'SC1' if code.startswith('SC') else 'I1' if code.startswith('I18N') else ''
            if c: out.append((c, 'BLOCK' if lv == 'BLOCK' else lv, f'게이트 {code}', msg[:90]))  # M*·기타 G0*·H0* 는 생성 품질 게이트 — 대조표 행 증거 아님
    return out


def judge(rs):
    if not rs: return None
    if 'FAIL' in rs: return 'FAIL'
    if 'ERROR' in rs: return 'ERROR'
    if 'PASS' in rs: return 'WARN' if 'WARN' in rs else 'PASS'
    for v in ('WARN', 'REVIEW', 'NOT_RUN'):
        if v in rs: return v
    return 'NA' if all(x == 'NA' for x in rs) else 'NOT_RUN'


def _asis_popup_facts():
    """AS-IS 화면 팝업 사실, (팝업 파일 수, 화면이 여는 비프레임워크 폼 목록). files.csv(POPUP_RX) · actions.csv kind=POPUP 의 'new X(' (GSCM.Windows.Forms.* 프레임워크 폼 제외)"""
    from asis_variant import POPUP_RX
    d = fdir()
    nf = sum(1 for f in rdcsv(os.path.join(d, 'files.csv')) if POPUP_RX.search(f.get('file') or ''))
    forms = set()
    for a in rdcsv(os.path.join(d, 'actions.csv')):
        if a.get('kind') != 'POPUP':
            continue
        for m in re.finditer(r'new\s+([A-Za-z_][A-Za-z0-9_.]*)\s*\(', a.get('raw') or ''):
            if not m.group(1).startswith('GSCM.Windows.Forms.') and m.group(1).split('.')[-1] not in ('ProgressForm', 'MessageBox'):
                forms.add(m.group(1))
    return nf, sorted(forms)


def _asis_empty_btns():
    """AS-IS 본문 없는 버튼 재정의 {ACL 글자: '파일:줄 메서드'}, menu_auth_sync.empty_overrides 와 같은 규칙"""
    from menu_auth_sync import empty_overrides
    out = {}
    for f in sorted(main_files(fdir()) or []):
        rel = f.replace(chr(92), '/')
        p = next((q for q in (os.path.join(ROOT, 'GSCM', rel), os.path.join(ROOT, 'GSCM_20260512', rel)) if os.path.exists(q)), '')
        if p and p.lower().endswith('.cs'):
            out.update(empty_overrides(open(p, encoding='utf-8-sig', errors='ignore').read(), os.path.basename(p)))
    return out


def restate_main(r, rmap):
    """T401: 부록 서술본 행(r['restate']) → 같은 AS-IS 요소를 적은 본표 행 ID 목록. 요소 이름(6자 이상 식별자)과 cs 줄 번호(3자리 이상)가 둘 다 맞는 행만. 없으면 []"""
    if not r.get('restate'): return []
    names = set(re.findall(r'[A-Za-z_][A-Za-z0-9_]{5,}', r.get('label') or ''))
    nums = set(re.findall(r'(?<!\d)(\d{3,5})(?!\d)', re.sub(r'^\S+', '', r['text'])))
    if not names or not nums: return []
    return [k for k, x in rmap.items() if x.get('src') == 'FE 대조표' and not x.get('restate') and k != r['id']
            and any(re.search(r'(?<![A-Za-z0-9_])' + re.escape(n) + r'(?![A-Za-z0-9_])', x['text']) for n in names)
            and any(re.search(r'(?<!\d)' + n + r'(?!\d)', x['text']) for n in nums)]


def _asis_unplaced(names):
    """T404: AS-IS Designer.cs 에서 생성(this.X = new …)만 되고 화면에 배치되지 않은 컨트롤 — Controls.Add(this.X) · 레이아웃 항목 .Control = this.X 가 Designer·본문 어디에도 없음.
    names 중 미배치로 확인된 이름과 근거 파일:줄 목록"""
    out = []
    try:
        for f in sorted(main_files(fdir()) or []):
            rel = f.replace(chr(92), '/')
            if not rel.lower().endswith('.cs') or rel.lower().endswith('.designer.cs'): continue
            base = next((q for q in (os.path.join(ROOT, 'GSCM', rel), os.path.join(ROOT, 'GSCM_20260512', rel)) if os.path.exists(q)), '')
            dz = base[:-3] + '.Designer.cs' if base else ''
            if not dz or not os.path.exists(dz): continue
            dsrc = open(dz, encoding='utf-8-sig', errors='ignore').read(); msrc = open(base, encoding='utf-8-sig', errors='ignore').read()
            for n in names:
                mnew = re.search(r'this\.' + re.escape(n) + r'\s*=\s*new\b', dsrc)
                if not mnew: continue
                placed = re.search(r'(?:Controls\.Add|Controls\.AddRange)\([^)]*\b' + re.escape(n) + r'\b|\.Control\s*=\s*this\.' + re.escape(n) + r'\b', dsrc + '\n' + msrc)
                if not placed: out.append(f"{n}({os.path.basename(dz)}:{dsrc[:mnew.start()].count(chr(10)) + 1} 생성 · Controls.Add·레이아웃 배치 0)")
    except Exception:
        return []
    return out


def loc_reason(r, srcs):
    """T402(SSP0014 T-5700543e·T-c2147bc2): 해당없음·제외 행의 구현 위치 칸이 '공용 컴포넌트가 맡음'을 가리키면 그 파일에서 AS-IS 동작 이름의 낱말(SmartColMerge → Merge)을 찾아 확인.
    확인되면 근거 문자열(파일:줄) · 못 하면 ''. 대조표 줄 번호가 실제와 다르면 근거에 함께 적는다(대조표 갱신 대상)"""
    loc = r.get('loc') or ''
    files = re.findall(r'([A-Za-z0-9_.\-/@]+\.(?:tsx?|scss))(?::(\d+)(?:\s*[-~]\s*(\d+))?)?', loc)
    if not files: return ''
    STOP = {'Smart', 'Set', 'Get', 'Col', 'Column', 'Cell', 'Spread', 'Init', 'Button', 'Data', 'Main', 'Find', 'Sheet'}
    words = [w for nm in re.findall(r'[A-Z][A-Za-z0-9]{5,}', r.get('label') or '') for w in re.findall(r'[A-Z][a-z0-9]+', nm) if w not in STOP and len(w) >= 4]
    for f, l1, l2 in files:
        body = file_text(f, srcs)
        if body is None: continue
        lines = body.split(chr(10))
        for w in words:
            stem = w.lower()[:-1] if w.lower().endswith('e') else w.lower()
            hit = [i + 1 for i, s in enumerate(lines) if stem in s.lower() and not s.strip().startswith(('//', '*', '/*', 'import ', 'export {', '} from'))]
            if hit:
                stale = f" · 대조표 줄 {l1}~{l2 or l1} 는 실제 {hit[0]}줄과 다름(대조표 갱신 대상)" if l1 and not (int(l1) <= hit[0] <= int(l2 or l1)) else ''
                return f"구현 위치 {os.path.basename(f)}:{hit[0]} '{lines[hit[0] - 1].strip()[:60]}'(AS-IS {w} 동작){stale}"
    return ''


def reason_fact(rid, why):
    """2026-11-19 미검증 해소(SCP0096 X-REASON T-af133d05·T-15cf757f): 제외·해당없음 사유가 키워드(RX_REASON)에 안 걸려도 주장 자체를 AS-IS 사실로 확인되면 근거.
    ① 팝업 없음(MODAL 행) = AS-IS 팝업 파일 0 · 화면이 여는 폼은 프레임워크 폼뿐 ② 신규행 Insert 없음 = AS-IS InsertButton 재정의 본문 없음. 확인 못 하면 ''"""
    try:
        if rid.startswith('MODAL:') and re.search(r'팝업|모달', why) and re.search(r'없', why):
            nf, forms = _asis_popup_facts()
            if nf == 0 and not forms:
                return 'AS-IS 팝업 화면 0(files.csv 팝업 파일 0 · actions.csv 화면 열기 문장은 프레임워크 폼만)'
        if re.search(r'Insert|신규행', why) and re.search(r'없음|NO-OP|부재', why):
            e = _asis_empty_btns()
            if 'C' in e:
                return f"AS-IS {e['C']} 본문 없음(신규행 추가 동작 없음)"
        if re.search(r'미배치|렌더\s*안\s*함|배치(?:되지)?\s*않|not placed', why, re.I):
            # 2026-11-20 T404(SSP0014 T-7274bbb1 usrButton1): '미배치 컨트롤' 주장 = Designer.cs 생성만 있고 Controls.Add·레이아웃 배치 없음을 원문에서 확인
            un = _asis_unplaced(sorted(set(re.findall(r'\b[a-z][a-z]*[A-Z][A-Za-z0-9]*\b', why))))
            if un:
                return 'AS-IS 미배치 컨트롤 ' + ', '.join(un)[:200]
        # T558(2026-11-25 SCP0005 X-NOTIMPL T-86a9a3c4): 'dead 콤보(A/B/…)' 주장 = 괄호 안 이름마다 AS-IS 원문에서 사용 0 을 확인(주석 제외)
        if re.search(r'dead|사문|미사용|신설\s*금지', why, re.I):
            dd = _asis_dead_tokens(why)
            if dd:
                return dd
        # T558(2026-11-25 SCP0005 X-REASON T-a48010ce): 'Column/Measure 설정 … Reset' 요소의 '미해당' 주장 = AS-IS 컬럼 설정 기능(TitleSet·btnColumn) 0 · 런타임 Measure 컬럼(dyn_columns.csv) 0 을 확인
        if re.search(r'Measure', why) and re.search(r'컬럼\s*(?:추가|설정)|Column', why) and re.search(r'미해당|해당\s*없|Measure\s*0|없음', why):
            ms = _asis_no_measure()
            if ms:
                return ms
        # 2026-11-25 T575-b(SCP0005 X-REASON T-40117668 UC-06 'Key-in 조회조건 콤마 다중입력'): '직접 입력 조건은 AS-IS 도 콤마 다중 아님' 주장 = AS-IS 조회 SP 원문에서
        #   직접 입력 칸(TextBox 계열)이 넘기는 인자 중 콤마 분해(String_Split 류) 대상이 0 인지 확인. 키워드 사유(RX_REASON)가 없어 '대조표 근거 없음' FAIL 이었다
        if re.search(r'콤마|comma|,\s*다중', why, re.I) and re.search(r'다중|multi', why, re.I) and re.search(r'단일|LIKE|아님|없', why, re.I):
            ck = _asis_comma_keyin()
            if ck:
                return ck
    except Exception:
        return ''
    return ''


def _asis_main_code():
    """AS-IS 본체 .cs(Designer 제외) 원문 → [(파일명, 주석 지운 본문, 원문)]"""
    out = []
    for f in sorted(main_files(fdir()) or []):
        rel = f.replace(chr(92), '/')
        if not rel.lower().endswith('.cs') or rel.lower().endswith('.designer.cs'): continue
        p = next((q for q in (os.path.join(ROOT, 'GSCM', rel), os.path.join(ROOT, 'GSCM_20260512', rel)) if os.path.exists(q)), '')
        if not p: continue
        raw = open(p, encoding='utf-8-sig', errors='ignore').read()
        code = re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), raw, flags=re.S)
        code = re.sub(r'//[^\n]*', '', code)
        out.append((os.path.basename(p), code, raw))
    return out


def _asis_dead_tokens(text):
    """T558: 괄호 안 '/' 로 나눈 이름이 전부 AS-IS 에서 쓰이지 않으면 근거 문자열, 하나라도 쓰이거나 확인 못 하면 ''.
    식별자(dtFromCountry) = 주석 뺀 본문에 선언 1회뿐 · 낱말(Division) = 컨트롤 이름에 없음 + 그 낱말이 든 메서드 호출 0(정의 줄 제외)"""
    m = re.search(r'\(([^()]{3,200})\)', text or '')
    toks = [t.strip() for t in re.split(r'[/,·]', m.group(1)) if t.strip()] if m else []
    if not toks or any(not re.fullmatch(r'[A-Za-z][A-Za-z0-9_]{2,}', t) for t in toks): return ''
    srcs = _asis_main_code()
    if not srcs: return ''
    ctl = [x.get('name') or '' for x in rdcsv(os.path.join(fdir(), 'controls.csv'))]
    if not ctl: return ''
    ev = []
    for t in toks:
        if re.fullmatch(r'[a-z][a-z0-9]*[A-Z][A-Za-z0-9_]*', t):
            n_raw = sum(len(re.findall(r'(?<![A-Za-z0-9_])' + re.escape(t) + r'(?![A-Za-z0-9_])', raw)) for _, _, raw in srcs)
            n_code = sum(len(re.findall(r'(?<![A-Za-z0-9_])' + re.escape(t) + r'(?![A-Za-z0-9_])', code)) for _, code, _ in srcs)
            if n_raw == 0 or n_code > 1: return ''
            ev.append(f"{t} 선언 1·사용 0(주석 {n_raw - n_code})")
        else:
            if any(t.lower() in c.lower() for c in ctl): return ''
            calls = []
            for fb, code, _ in srcs:
                for mm in re.finditer(r'(?<![A-Za-z0-9_.])([A-Za-z_]\w*' + re.escape(t) + r'\w*)\s*\(', code, re.I):
                    ls = code.rfind('\n', 0, mm.start()) + 1
                    if re.match(r'\s*(?:private|public|protected|internal)\b', code[ls:mm.start()]): continue  # 정의 줄
                    calls.append(f"{fb}:{code.count(chr(10), 0, mm.start()) + 1}")
            if calls: return ''
            ev.append(f"{t} 컨트롤 0·호출 0")
    return f'{SRC_LABEL} 사용 없음 ' + ' · '.join(ev)[:220]


def _asis_comma_keyin():
    """T575-b: AS-IS 조회 메서드(FindData*·Search*)가 부르는 GET SP 원문(Doc/asisfacts/db/modules)에서 콤마 분해 함수(String_Split·UF_FX_STRING_SPLIT·FN_SPLIT*)에 넘기는 @인자와
    직접 입력 칸(TextBox 계열 컨트롤 → 지역 변수 → 같은 이름 @인자)을 대조. 직접 입력 인자가 1개 이상 SP 에 쓰이고 그중 분해 대상 0 이면 근거 문자열, 아니면 ''"""
    d = fdir()
    eps = [e for e in rdcsv(os.path.join(d, 'endpoints.csv')) if re.match(r'(FindData|Search)', e.get('member') or '') and re.search(r'\bSP\s+(\w*GET\w*)', e.get('sp_or_sql') or '')]
    if not eps: return ''
    ctl = {(c.get('class'), c.get('name')): c.get('type') or '' for c in rdcsv(os.path.join(d, 'controls.csv'))}
    acts = rdcsv(os.path.join(d, 'actions.csv'))
    ev, keyin_all, split_all = [], [], []
    for e in eps:
        sp = re.search(r'\bSP\s+(\w+)', e['sp_or_sql']).group(1)
        fp = os.path.join(EXPECT_BASE, 'db', 'modules', f'dbo.{sp}.sql')
        if not os.path.exists(fp): return ''
        lines = open(fp, encoding='utf-8-sig', errors='ignore').read().split('\n')
        body = [re.sub(r'--.*$', '', ln) for ln in lines]
        split_p = {m.group(1).lower(): i + 1 for i, ln in enumerate(body) for m in re.finditer(r'(?:String_Split|UF_FX_STRING_SPLIT|FN_SPLIT\w*|SPLIT\w*)\s*\(\s*@(\w+)', ln, re.I)}
        keyin = []
        for a in acts:
            if a.get('class') != e.get('class') or a.get('method') != e.get('member'): continue
            m = re.match(r'\s*(?:string\s+)?(\w+)\s*=\s*(\w+)\.(Text|EditValue|ControlValues|Value)\b', a.get('raw') or '')
            if not m: continue
            typ = ctl.get((e.get('class'), m.group(2)), '')
            uses = [i + 1 for i, ln in enumerate(body) if re.search(r'@' + re.escape(m.group(1)) + r'\b', ln, re.I) and not re.search(r'NVARCHAR|VARCHAR|INT\b|EXEC\s', ln, re.I)]
            if not uses: continue
            if re.search(r'TextBox|TextEdit|MultiLine|UsrText', typ, re.I): keyin.append((m.group(2), m.group(1), uses))
            elif m.group(1).lower() in split_p: split_all.append(f"@{m.group(1)}({m.group(2)} {typ.split('.')[-1]}) {os.path.basename(fp)}:{split_p[m.group(1).lower()]}")
        if any(v.lower() in split_p for _, v, _ in keyin): return ''
        keyin_all += [(c, v, u, os.path.basename(fp)) for c, v, u in keyin]
    if not keyin_all: return ''
    return ('AS-IS 직접 입력 조건의 SP 인자 콤마 분해 0 — ' + ' · '.join(f"{c}→@{v} {f}:{','.join(map(str, u[:3]))}" for c, v, u, f in keyin_all)[:260]
            + ' · 콤마 분해 인자 ' + (', '.join(split_all)[:160] or '없음'))


def _asis_no_measure():
    """T558: AS-IS 컬럼 설정 기능(actions.csv TitleSet·btnColumn) 0건이고 런타임 Measure 컬럼(dyn_columns.csv) 0행이면 근거 문자열"""
    d = fdir()
    acts = rdcsv(os.path.join(d, 'actions.csv'))
    if not acts or not os.path.exists(os.path.join(d, 'dyn_columns.csv')): return ''
    if any(re.search(r'TitleSet|btnColumn', (a.get('raw') or '') + (a.get('target') or '')) for a in acts): return ''
    if rdcsv(os.path.join(d, 'dyn_columns.csv')): return ''
    return f"AS-IS 컬럼 설정 기능(TitleSet·btnColumn) 0건(actions.csv {len(acts)}행) · 런타임 Measure 컬럼 0(dyn_columns.csv)"


RX_REASON = re.compile(r'대체|이동|공통|룰|rule|hook|#\d+|지시|결정|AS-IS (?:미사용|주석|dead)|미사용|주석|디자이너|레이아웃|컨테이너|리소스|서버측|프레임워크|동일 사유|위와 동일|대응 요소 없|구조로|흡수|불필요|조회 전용|dead|개념 자체가 없|단일 뷰|단일 그리드|탭 자체|시트 1개|무의미|읽기 ?전용|read-?only|Enabled\s*=\s*false|disabled|기준표|search_cond|SC1|SC2|BUTTON_AREA|IN_CALENDAR|COLUMN_PERSONAL|COMMON_BUTTON', re.I)

# 2026-11-20 T470(SSP0005 X-REASON 17행 · AI 검토 검사기오판): '사유' 머리글이 없는 표(# | AS-IS | 근거 | TO-BE | 상태)는 사유가 TO-BE 칸에 있다.
#   ① AS-IS 원문 줄 인용(cs:N · dsn:N)과 함께 적힌 미이식 근거 주장(사문·도달 불가·빈 본문·여백·인프라 대응물 없음·결함 재현 금지·축 치환) = AS-IS 원문 근거
#   ② 다른 행 참조('E03 동일 근거' · 'E04 미이식에 포함' · '(E03 사문)') 또는 TO-BE 칸이 '동일'로 시작 = 참조 행(없으면 같은 표 바로 앞 행)의 근거를 상속. 참조 행도 근거가 없으면 상속하지 않는다
RX_ASIS_CITE = re.compile(r'(?<![A-Za-z0-9_])(?:cs|dsn)\s*:\s*\d+')
RX_CLAIM = re.compile(r'사문|도달\s*불가|빈\s*본문|본문(?:이)?\s*(?:비어|공란)|실효\s*로직\s*0|(?:이후|한\s*번도)\s*(?:한\s*번도\s*)?쓰이지\s*않|여백|인프라|대응물\s*없|결함\s*재현\s*금지|복제\s*금지|축\s*(?:치환|폐기)')
RX_ROWREF = re.compile(r'(?<![A-Za-z0-9_])([A-Z]{1,2}\d{2})(?![A-Za-z0-9_])\s*(?:\(|와|과|의)?\s*(?:동일|미이식에\s*포함|에\s*포함|사문|본문\s*공란)')


def reason_claim(r, rmap, depth=0):
    """T470 — 근거 문자열 또는 ''(근거 없음). r = 대조표 행(parse_mapping), rmap = 행 사전"""
    if depth > 4 or not r: return ''
    txt = f"{r.get('why', '')} {r.get('loc', '')} {r.get('text', '')}"
    if RX_ASIS_CITE.search(txt):
        m = RX_CLAIM.search(f"{r.get('why', '')} {r.get('loc', '')}") or RX_CLAIM.search(r.get('text', ''))
        if m: return f"{SRC_LABEL} 근거 '{m.group(0)}' · {RX_ASIS_CITE.search(txt).group(0)}"
    if depth == 0 and RX_REASON.search(f"{r.get('why', '')} {r.get('text', '')}") and len(norm(r.get('why') or r.get('text'))) >= 8: return ''  # 종전 경로가 판정
    ref = None
    for m in RX_ROWREF.finditer(f"{r.get('why', '')} {r.get('loc', '')}"):
        if m.group(1) != r.get('id') and m.group(1) in rmap: ref = rmap[m.group(1)]; break
    if ref is None and re.match(r'^\s*동일(?:$|[.\s(—-])', (r.get('loc') or r.get('why') or '').strip()):
        prev = [x for x in rmap.values() if x.get('section') == r.get('section') and x.get('line', 0) < r.get('line', 0)]
        ref = max(prev, key=lambda x: x.get('line', 0)) if prev else None
    if ref is None: return ''
    sub = reason_claim(ref, rmap, depth + 1)
    if not sub and RX_REASON.search(f"{ref.get('why', '')} {ref.get('text', '')}"): sub = f"사유 '{(ref.get('why') or ref.get('loc') or '')[:60]}'"
    return f"{ref.get('id')} 근거 상속 — {sub}" if sub else ''




_LBL_ALIAS_CACHE = {}


def label_alias_map(mid):
    """TO-BE 라벨 별칭(CR-092 SCP·SSP Valid→Active, 2026-10-30) — {정규화 AS-IS 라벨: 정규화 TO-BE 라벨}. 정본 tools/Harness/rules/label_alias.csv"""
    if mid in _LBL_ALIAS_CACHE:
        return _LBL_ALIAS_CACHE[mid]
    out = _LBL_ALIAS_CACHE.setdefault(mid, {})
    pth = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'label_alias.csv')
    if not os.path.exists(pth):
        return out
    sf = lambda v: re.sub(r'[^0-9a-z가-힣]', '', re.sub(r'\*', '', v or '').lower())
    with open(pth, encoding='utf-8-sig', newline='') as f:
        for x in csv.DictReader(f):
            ss = [t.strip().upper() for t in (x.get('scope') or 'ALL').split(';') if t.strip()]
            if 'ALL' in ss or mid in ss or any(len(t) == 3 and mid.startswith(t) for t in ss):
                out[sf(x.get('asis_label'))] = sf(x.get('tobe_label'))
    return out

def spec_rows(sid):
    """신규 프로젝트(20261205161949_SELF): 요구 원장 투영 <spec>/screens/<ID>/actions.csv 행 → 추적 행.
    행 id = 요구 원장 행 id(actions.csv source_id), 원천 위치 = sources.csv file:section(투영 file:line).
    투영 행과 원장 행은 (target, event=method, seq=stmt_no) 로 잇는다. 못 이으면 id = 화면:event:seq, 원천 '원천 없음'"""
    proj = rdcsv(os.path.join(fdir(sid), 'actions.csv'))
    idx = {}
    for r in rdcsv(os.path.join(EXPECT_BASE, 'actions.csv')):
        if (r.get('screen_id') or '').strip().upper() != sid: continue
        idx.setdefault(((r.get('target') or '').strip(), (r.get('event') or '').strip(), (r.get('seq') or '').strip()), []).append(r)
    rows, seen = [], collections.Counter()
    for i, p in enumerate(proj, 1):
        k = ((p.get('target') or '').strip(), (p.get('method') or '').strip(), (p.get('stmt_no') or '').strip())
        cand = idx.get(k) or []
        lr = cand.pop(0) if cand else {}
        rid = (lr.get('source_id') or '').strip() or f"{sid}:{k[1]}:{k[2] or i}"
        seen[rid] += 1
        if seen[rid] > 1: rid = f'{rid}#{seen[rid]}'
        fl = (p.get('file') or '').replace('\\', '/')
        loc = f"{os.path.basename(fl)}:{p.get('line') or ''}" if fl else '원천 없음'
        rows.append({'line': i, 'section': f"요구 원장 {p.get('kind') or ''}".strip(), 'id': f'REQ:{rid}', 'req_id': rid, 'loc': loc, 'src': '요구 원장',
                     'status': '', 'kind': p.get('kind') or '', 'entry': '', 'cs': [loc],
                     'label': f"{k[0]} {k[1]} {p.get('kind') or ''}".strip()[:160],
                     'text': f"{k[0]} {k[1]} {p.get('kind') or ''} {p.get('endpoint') or ''} {p.get('guard') or ''} {p.get('meaning') or ''}".strip(),
                     'raw': p.get('raw') or '', 'endpoint': p.get('endpoint') or '', 'guard': p.get('guard') or '',
                     'detail': f"{SRC_LABEL} {loc} · {(p.get('raw') or '')[:160]}"})
    return rows


def main_spec():
    """신규 프로젝트 추적: 요구 원장 행마다 동작 재현 검사(X-ROW) 1개. 원장 증거 = asis_ref 에 행 id 또는 원천 위치가 있는 원장 행.
    산출 파일, 원장 편입(--to-ledger)은 전환과 같은 함수(to_ledger, summarize)를 씀"""
    sid = MENU; page = find_page()
    rows = spec_rows(sid)
    led, _ = ev_ledger()
    ORDER = {'FAIL': 0, 'ERROR': 1, 'WARN': 2, 'REVIEW': 3, 'NOT_RUN': 4, 'PASS': 5, 'NA': 6}
    inst = collections.OrderedDict(); links = {}
    for r in rows:
        key = f"X-ROW|ROW:{r['id']}"
        pat = re.compile(r'(?<![A-Za-z0-9_])' + re.escape(r['req_id']) + r'(?![A-Za-z0-9_])')
        hits = [(RES.get(x['result'], x['result']), f"원장 {x['row_id']} {x['source']}") for x in led
                if pat.search(x.get('asis_ref') or '') or (r['loc'] != '원천 없음' and r['loc'] in (x.get('asis_ref') or ''))]
        rs = [h[0] for h in hits]
        res = min(rs, key=lambda v: ORDER.get(v, 4)) if rs else 'NOT_RUN'
        why = (f"요구 원장 {r['req_id']} 원장 증거 {len(hits)}건 — " + ' · '.join(f'{k}:{v}' for k, v in collections.Counter(rs).most_common())) if hits \
            else f"요구 원장 {r['req_id']} 동작 재현 미실행 · {SRC_LABEL} {r['loc']}"
        inst[key] = {'key': key, 'check': 'X-ROW', 'et': 'ROW', 'name': r['id'], 'display': r['label'], 'rows': [r['id']], 'hits': hits,
                     'static': None, 'cs': [r['loc']], 'result': res, 'why': why, 'layer': DEFS.get('X-ROW', {}).get('layer', 'GEN'),
                     'asis_ref': f"{r['req_id']} · {r['loc']}"[:200]}
        links[r['id']] = [key]
    rmap = {r['id']: r for r in rows}
    out = []
    for r in rows:
        rs = [inst[k]['result'] for k in links[r['id']]]
        v = 'FAIL' if 'FAIL' in rs else ('검증완료' if rs and all(x in ('PASS', 'NA') for x in rs) else '미검증')
        out.append({'menu_id': MENU, 'source': r['src'], 'section': r['section'][:60], 'row_id': r['id'], 'line': r['line'], 'status': r['status'], 'verdict': v,
                    'checks': ' '.join(f"X-ROW={x}" for x in rs), 'result_counts': ' '.join(f'{k}:{n}' for k, n in collections.Counter(rs).most_common()),
                    'instances': ' '.join(links[r['id']]), 'summary': CLEAN(r['detail'][:340])})
    od = os.path.join(DOC, 'verify', MENU); os.makedirs(od, exist_ok=True)
    if a.to_ledger: to_ledger(inst, od, rmap)
    wcsv(os.path.join(od, 'mapping_trace.csv'), out)
    wcsv(os.path.join(od, 'mapping_trace_checks.csv'), [{'row_id': rid, 'source': rmap[rid]['src'], 'check': inst[k]['check'], 'instance': k, 'result': inst[k]['result']} for rid, ks in links.items() for k in ks])
    icols = ['key', 'trace_row', 'check', 'layer', 'et', 'name', 'display', 'impl', 'result', 'why', 'rows', 'cs']
    wcsv(os.path.join(od, 'mapping_trace_instances.csv'), [{'key': d['key'], 'trace_row': trace_id(d['key']), 'check': d['check'], 'layer': d['layer'], 'et': d['et'], 'name': d['name'], 'display': d['display'],
                                                         'impl': DEFS.get(d['check'], {}).get('impl', ''), 'result': d['result'], 'why': CLEAN(d['why']), 'rows': len(d['rows']), 'cs': ' '.join(dict.fromkeys(d['cs']))[:300]} for d in inst.values()], icols)
    summarize(out, inst, od, sid, page, None, 0, len(rows))
    if not rows: print(f'[INFO] {MENU}: 요구 원장 투영 actions 0행({fdir(sid)}) — 확정 행이 없거나 투영 전(spec_project.py)')
    return 0


def main():
    if IS_NEW: return main_spec()  # 20261205161949_SELF: 신규 프로젝트 = 요구 원장 추적
    asis = asis_id(); page = find_page(); srcs = page_sources(page)
    acts_rows, acts, main_cls = parse_actions(asis)
    global E
    E = Elems(asis, acts)
    led, trace_led = ev_ledger()
    e2e = ev_e2e(E); gates = ev_gates(page)
    syn = [r for r in rdcsv(os.path.join(DOC, 'verify', MENU, 'syn_check.csv')) if r.get('kind') != 'NOTE']
    pm_all = [r for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv')) if r.get('proc')]
    pm = [r for r in pm_all if r.get('menu_id', '').upper() == MENU]
    tail = lambda s: re.sub(r'^(P_|UP_|SP_)', '', s.split('.')[-1].upper())
    # 같은 화면 PROC_M 우선, 없으면 다른 화면(공용 팝업 — 예 SCP0005 Distribution Route) PROC_M
    proc_of = lambda sp: next((r['proc'] for r in pm if tail(r['proc']) == tail(sp)), '') or next((r['proc'] for r in pm_all if tail(r['proc']) == tail(sp)), '')

    mrows, mpath = parse_mapping(page) if page else ([], None)
    rows = mrows + acts_rows
    entry_sp = collections.defaultdict(set)
    for r in acts_rows:
        for t in sp_tokens(f"{r.get('endpoint', '')} {r['text']}"): entry_sp[r['entry']].add(t)
    # 간접 호출(CALL_LOCAL 3단계) — FindButton → FindData_Main → SP 처럼 진입점 자체에 ENDPOINT 가 없는 경우
    for ek in list(entry_sp.keys()) + [e for e in E.callees]:
        seen, stack = set(), list(E.callees.get(ek, []))
        while stack:
            cal = stack.pop()
            if cal in seen or len(seen) > 30: continue
            seen.add(cal); entry_sp[ek] |= entry_sp.get(cal, set()); stack += list(E.callees.get(cal, []))
    led_by_cs = collections.defaultdict(list)
    for x in led:
        if x['source'] == 'ASIS':
            for m in RX_CS.finditer(x.get('asis_ref', '')): led_by_cs[f'{m.group(1)}:{m.group(2)}'].append(x)

    inst = collections.OrderedDict()  # key → dict(check, subj, et, name, rows[], hits[], static)

    def add_inst(key, check, et, name, row, display=None):
        d = inst.setdefault(key, {'key': key, 'check': check, 'et': et, 'name': name, 'display': display or name, 'rows': [], 'hits': [], 'static': None, 'cs': []})
        d['rows'].append(row['id']); d['cs'] += row.get('cs', [])[:5]
        return key

    links = collections.defaultdict(list)  # row id → [inst key]
    blocked_rows = set()
    # 대조표 '미구현' 행 중 W9 실측(X-NOTIMPL E2E) 이 PASS 인 행 = 이미 구현됨 → 종속 검사 차단 해제(2026-10-27 사용자: 확인 없이 FAIL 처리 금지)
    impl_ok = set()
    try:
        for q in rdcsv(os.path.join(DOC, 'verify', MENU, 'verify_ledger.csv')):
            if q.get('source') == 'TRACE' and q.get('rule_id') == 'X-NOTIMPL' and q.get('result') == 'PASS' and re.match(r'^(E2E|수동)', q.get('tobe_ref', '')): impl_ok.add(q.get('asis_ref', ''))
    except Exception: pass
    for r in rows:
        cs, blocked = checks_for(r)
        if blocked and r['id'] not in impl_ok: blocked_rows.add(r['id'])
        els = E.of(r['text'] if r['src'] == 'FE 대조표' else f"{r['text']} {r.get('raw', '')}")
        own = []
        # 원장 ASIS 행이 이 문장 위치(file.cs:line)에 있으면 그 규칙도 이 행의 검사(원장이 아는 구체 검사 우선)
        if r['src'] == 'AS-IS 액션' and r['kind'] != 'ENTRY':
            for x in led_by_cs.get(r['cs'][0], []):
                k = f"{x['rule_id']}|LEDGER:{x['row_id']}"; own.append(add_inst(k, x['rule_id'], 'LEDGER', x['target'], r)); inst[k]['hits'].append((RES.get(x['result'], x['result']), f"원장 {x['row_id']}"))
        inherited = set()
        if r['src'] == 'AS-IS 액션' and r['kind'] != 'ENTRY':
            ent = [t for t in CHECKS if t['scope'] == 'ACT' and t['type'] != 'A_GENERIC' and t['rx'].search(r['meth'])]
            inherited = {c for t in ent for c in split(t['checks'])}
        for c in cs:
            d = DEFS.get(c, {'subject': 'ROW'}); sj = d['subject']
            if c in ('X-LOC', 'X-REASON', 'X-NOTIMPL') or sj == 'ROW':
                own.append(add_inst(f'{c}|ROW:{r["id"]}', c, 'ROW', r['id'], r)); continue
            if sj == 'SCREEN':
                own.append(add_inst(f'{c}|SCREEN', c, 'SCREEN', MENU, r, f'{MENU} 화면')); continue
            if sj == 'ENTRY':
                ek = r.get('entry') or r['id']; own.append(add_inst(f'{c}|ENTRY:{ek}', c, 'ENTRY', ek, r)); continue
            if sj == 'SP':
                sps = [x for x in sp_tokens(re.sub(r'\s+IF\s+@[A-Za-z0-9_]+', ' ', f"{r.get('endpoint', '')} {r['text']}")) if not x.startswith('@')] or (sorted(entry_sp.get(r.get('entry'), [])) if r['src'] == 'AS-IS 액션' else [])
                if sps:
                    for sp in dict.fromkeys(sps):
                        tp = proc_of(sp) or sp
                        own.append(add_inst(f'{c}|SP:{tp.split(".")[-1]}', c, 'SP', tp, r))
                elif c not in inherited:
                    own.append(add_inst(f'{c}|{"ENTRY:" + r["entry"] if r.get("entry") else "ROW:" + r["id"]}', c, 'ENTRY' if r.get('entry') else 'ROW', r.get('entry') or r['id'], r))
                continue
            els2 = [('PCOL', n) if et == 'COL' and n in E.popup_cols else (et, n) for et, n in els]
            if c in ('C1', 'C4') and r['src'] == 'AS-IS 액션' and r.get('meth') in E.handler_cond and not any(et == 'COND' for et, _ in els2):
                els2 = els2 + [('COND', E.handler_cond[r['meth']])]  # 조건 변경 핸들러(또는 그 피호출) 안의 문장 → 그 조건 컨트롤의 C1/C4 요소(2026-10-30)
            ok = [(et, n) for et, n in els2 if c in ELEM_OK.get(et, set())]
            if c == 'D4' and r['src'] == 'AS-IS 액션' and r.get('meth') != 'InsertButton':
                ok = [(et, n) for et, n in ok if et not in ('COL', 'PCOL')]  # 신규행 기본값은 InsertButton 의 SetValue 만 — 다른 진입점의 SetValue 는 연쇄(C3)·팝업 반영(M4)
            if c in ('G5', 'H6') and r['src'] == 'AS-IS 액션':
                ok = [(et, n) for et, n in ok if et != 'COL' or n in E.trigger_cols]  # 팝업 검사는 팝업을 여는 셀에만 — 인자로 넘기는 컬럼 전체에 붙이지 않는다
            if c in ('H6', 'M4') and ok and any(et == 'COND' and n in E.popup_arg_only for et, n in ok):
                # T403: 팝업 인자로만 읽힌 조회조건 → 그 팝업을 여는 컨트롤로(대상이 이미 있으면 중복 없음). 옮길 대상이 없으면 이 검사를 붙이지 않는다(인자 판정은 G5)
                ok2 = []
                for et, n in ok:
                    if et == 'COND' and n in E.popup_arg_only: ok2 += [(et2, n2) for t in sorted(E.popup_arg_only[n]) for et2, n2 in E.of(t) if n2 == t and c in ELEM_OK.get(et2, set())]
                    else: ok2.append((et, n))
                ok = list(dict.fromkeys(ok2))
                if not ok: continue
            if ok:
                for et, n in ok: own.append(add_inst(f'{c}|{et}:{n}', c, et, n, r, ' / '.join(dict.fromkeys(E.aliases(et, n)))[:80]))
            elif c in inherited:
                pass  # 진입점에서 물려받은 요소 검사인데 이 문장에 요소가 없음 → 진입점 행이 맡는다
            elif r.get('entry'):
                # 문장 종류 검사인데 대상 요소가 없음(예: request.CommandTimeout UI_PROP) → 요소 검사를 할 수 없다 = 진입점 동작 재현(X-ROW)으로 검증
                own.append(add_inst(f'X-ROW|ENTRY:{r["entry"]}', 'X-ROW', 'ENTRY', r['entry'], r))
            else:
                own.append(add_inst(f'{c}|ROW:{r["id"]}', c, 'ROW', r['id'], r))
        if not own and r.get('entry'):
            # 문장 자체에 붙는 검사가 없음 = 진입점 동작으로 검증 — 진입점의 화면·진입점 단위 인스턴스를 공유한다
            ecs, _ = checks_for({**r, 'kind': 'ENTRY'})
            for c in ecs:
                sj = DEFS.get(c, {}).get('subject', 'ROW')
                own.append(add_inst(f'{c}|SCREEN', c, 'SCREEN', MENU, r, f'{MENU} 화면') if sj == 'SCREEN' else add_inst(f'{c}|ENTRY:{r["entry"]}', c, 'ENTRY', r['entry'], r))
        links[r['id']] = list(dict.fromkeys(own))

    # ── 인스턴스 증거 연결 ──
    def lmatch(x, d):
        if x['rule_id'] != d['check']: return False
        et = d['et']
        if et == 'SCREEN': return x['source'] in ('RULE_SCREEN', 'CONFIRMED', 'DEFECT', 'GENERAL') or x.get('area') == '화면'
        if et == 'COND':
            if x['source'] != 'SEARCH': return False
            t = norm(re.sub(r'^조회조건\s*', '', x['target']))
            return any(norm(al) == t for al in E.aliases('COND', d['name']))
        if et == 'COL':
            if x['source'] == 'COLUMN': return bool(re.match(r'^[^.]+\.' + re.escape(d['name']) + r'\b', x['target']))
            return x['source'] == 'ASIS' and bool(re.search(r'(?<![A-Z0-9_])' + re.escape(d['name']) + r'(?![A-Z0-9_])', f"{x['target']} {x['condition']}"))
        if et == 'SP': return x['source'] == 'SP' and tail(x['target']) == tail(d['name'])
        if et == 'ENTRY': return x['source'] == 'ASIS' and x.get('asis_ref', '').rstrip().endswith(d['name'].split('.', 1)[-1]) and d['name'].split('.')[0] in x.get('asis_ref', '')
        if et in ('BTN', 'POPUP', 'MSG'): return x['source'] == 'ASIS' and d['name'] in f"{x['target']} {x['condition']} {x['asis_ref']}"
        return False

    # 2026-11-20 T495(SCP0028 M4 T-ba663c76·T-c5782dcb · H6 T-a239a7e1 '검증 엔진이 실행됐으나 판정하지 못함'): 팝업 전용 검사기(eg_popup)가 원장에 남긴 실측
    #   ('<ID> 팝업 <팝업 클래스> COND:<라벨>|BTN:<글자> <항목>')을 추적 요소에 잇지 않았다. 조회조건 = 라벨 별칭 일치 · 버튼 = AS-IS 클릭 처리 메서드가 'new <팝업>(' 으로 여는 팝업 클래스 일치
    _egp = []
    for x in led:
        # 2026-11-25 T574: CELL 트리거('… 팝업 <클래스> CELL:<칸> <항목>')도 읽는다 — 셀 더블클릭 팝업 실측이 COL 요소(H6·G5·M4)에 이어지지 않아 NOPATH(SCP0005 T-709cb183·T-7be01876 TO_CITY)
        m_ = re.match(r'^\S+ 팝업 (\S+) (COND|BTN|CELL):(.+) ([A-Z][A-Z0-9_]*)$', (x.get('target') or '').strip()) if x.get('source') == 'RULE_SCREEN' and (x.get('row_id') or '').startswith('EG-') else None
        if m_: _egp.append((x['rule_id'], m_.group(1), m_.group(2), m_.group(3).strip(), m_.group(4), x))
    _btn_pop = {}
    if _egp:
        _sd = fdir()
        _h2c = {}
        for e_ in rdcsv(os.path.join(_sd, 'events.csv')):
            if is_cur(e_) and e_.get('handler'): _h2c.setdefault(e_['handler'], set()).add(re.sub(r'^this\.', '', e_.get('target') or ''))
        for a_ in rdcsv(os.path.join(_sd, 'actions.csv')):
            for pc in re.findall(r'new\s+(\w+)\s*\(', a_.get('raw') or ''):
                for c_ in _h2c.get(a_.get('method') or '', ()): _btn_pop.setdefault(c_, set()).add(pc)
    # 2026-11-25 T575: 조건 컨트롤 → {버튼: 팝업 클래스} — 팝업을 여는 클릭 처리 메서드 안에서 값을 읽거나(인자) 되받는(대입) 조회조건
    _cond_pop = {}
    if _egp:
        _pm = collections.defaultdict(set)
        for a_ in rdcsv(os.path.join(_sd, 'actions.csv')):
            for pc in re.findall(r'new\s+(\w+)\s*\(', a_.get('raw') or ''): _pm[a_.get('method') or ''].add(pc)
        for a_ in rdcsv(os.path.join(_sd, 'actions.csv')):
            m0 = a_.get('method') or ''
            if not _pm.get(m0) or not _h2c.get(m0): continue
            for cn in E.conds:
                if re.search(r'(?<![A-Za-z0-9_])' + re.escape(cn) + r'(?![A-Za-z0-9_])', f"{a_.get('raw') or ''} {a_.get('target') or ''}"):
                    for b_ in _h2c[m0]: _cond_pop.setdefault(cn, {}).setdefault(b_, set()).update(_pm[m0])

    for d in inst.values():
        if d['et'] == 'LEDGER': continue
        for x in led:
            if lmatch(x, d): d['hits'].append((RES.get(x['result'], x['result']), f"원장 {x['row_id']} {x['source']}"))
        if _egp and (d['et'] in ('COND', 'BTN') or (d['et'] == 'COL' and DEFS.get(d['check'], {}).get('layer') == 'POPUP')):
            for rule_, pcls, tk, tn, item, x in _egp:
                if rule_ != d['check']: continue
                if (d['et'] == 'COND' and tk == 'COND' and any(norm(al) == norm(tn) for al in E.aliases('COND', d['name']))) or (d['et'] == 'BTN' and pcls in _btn_pop.get(d['name'], ())) or (d['et'] == 'COL' and tk == 'CELL' and norm(tn) == norm(d['name'])):  # T574 셀 더블클릭 팝업 = 그 칸
                    d['hits'].append((RES.get(x['result'], x['result']), f"원장 {x['row_id']} 팝업 실측 {pcls} {tk}:{tn} {item}"))
        for chk, sj, name, res, src, note in e2e:
            if chk != d['check']: continue
            if sj == 'SCREEN' and d['et'] == 'SCREEN': d['hits'].append((res, src))
            elif sj == 'COND' and d['et'] == 'COND' and any(norm(al) == norm(name) for al in E.aliases('COND', d['name'])):
                # 원장(SEARCH 행)에 검증 엔진/사람의 확정 판정(PASS/FAIL/NA)이 있으면 smoke 의 건수 차이 WARN 은 정보일 뿐 — 실측이 정본(2026-10-26: G1 멀티선택 PASS 가 smoke WARN 에 덮이던 결함)
                if res in ('REVIEW', 'WARN') and any(h[1].startswith('원장 ') and h[0] in ('PASS', 'FAIL', 'NA') for h in d['hits']): continue
                d['hits'].append((res, src))
            elif sj == 'COND*' and d['et'] == 'COND':
                # 2026-11-13 T276: 라벨 요약 FAIL 은 누락 목록에 이름이 있는 조건에만(종전 = 화면의 모든 조건에 FAIL)
                lh_ = label_summary_hit(res, name, E.aliases('COND', d['name']))
                if lh_: d['hits'].append((lh_, src + (' — 누락 라벨' if lh_ == 'FAIL' else '')))
            elif sj == 'COL*' and d['et'] == 'COL': d['hits'].append(('FAIL' if res == 'FAIL' and d['name'] in name else 'PASS' if res == 'PASS' else 'REVIEW', src))
            elif sj == 'CALL' and d['et'] == 'SP':
                sheet, btn = name.split('|', 1)
                p = next((r['proc'] for r in pm if r['sheet'] == sheet and r['btn'] == btn), '')
                if p and tail(p) == tail(d['name']): d['hits'].append((res, src))
            elif sj == 'DBERR' and d['et'] == 'SP' and tail(d['name']) in name.upper(): d['hits'].append((res, src))
        if d['check'] == 'A1' and d['et'] == 'SP':
            # 2026-12-02 T803(SSP0005 T-85585e48 'P_SSP0005_GET 골든 비교 케이스 없음'): 대조표의 API 등록 이름은 프로시저가 아니다 → proc_meta 의 그 API 프로시저(한 개일 때만)로 골든 결과를 찾는다
            _api1 = {tail(r['proc']) for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv')) if (r.get('api_id') or '').upper() == d['name'].split('.')[-1].upper() and r.get('proc') and (r.get('menu_id') or '').upper() == MENU}
            _api1 = _api1 if len(_api1) == 1 else set()
            for g in rdcsv(__import__('e2e_paths').golden_path(MENU)):  # 2026-11-06 화면 폴더 골든 요약 우선
                if g.get('screen', '').upper() == MENU and (tail(g.get('asis_sp', '') or '-') == tail(d['name']) or tail(g.get('tobe_proc', '') or '-') in _api1):
                    v = (g.get('verdict') or g.get('result') or '').upper()
                    # 데이터 원천이 다르다(AS-IS dev MSSQL vs TO-BE Oracle) — 행수·값 차이는 FAIL 이 아니라 해석 필요(REVIEW), 컬럼 집합 차이는 구조 결함(FAIL)
                    ar, tr_ = int(g.get('asis_rows') or -1), int(g.get('tobe_rows') or -1)
                    zs_ = golden_zero_side(ar, tr_); zero = zs_ == 'TOBE'  # 2026-11-13 T297: TO-BE 만 0행일 때 FAIL(10-26). AS-IS 만 0행이면 CR-101 로 판정필요
                    res = 'PASS' if v == 'PASS' else 'FAIL' if (v in ('COLS', 'ERR') or zero) else 'NA' if (v == 'SKIP' and g.get('kind') == 'SAVE') else 'REVIEW'
                    note = (' — 저장 SP 는 골든(조회 결과 비교) 대상 아님: DB 반영은 CRUD 실저장(F1)·BE 오류(F4)로 판정' if (v == 'SKIP' and g.get('kind') == 'SAVE') else ' — TO-BE 만 0건(조회 불가)' if zero else ' — AS-IS 만 0건, TO-BE 는 조회됨: 데이터 차이로 보고 판정필요(TO-BE 룰 CR-101)' if zs_ == 'ASIS' else ' — 같은 조건 건수 차이(AS-IS dev DB ≠ TO-BE DB) 해석 필요' if v in ('ROWS', 'DIFF') else ' — 컬럼 집합 차이' if v == 'COLS' else ' — 실행 오류' if v == 'ERR' else ' — 파라미터 미정' if v == 'SKIP' else '')
                    if g.get('common_rows'): note += f" · 데이터 기준: 공통 {g['common_rows']}행 / AS-IS 전용 {g.get('asis_only', '')} / TO-BE 전용 {g.get('tobe_only', '')} (환경 데이터 차이 — 같은 행의 값은 A7, 순서는 A6 에서 대조)"
                    d['hits'].append((res, f"golden {v} AS-IS {ar}행 ↔ TO-BE {tr_}행: Doc/golden/{MENU}/{g.get('asis_sp', '')}.md{note}"))
        if d['check'] == 'G5' and d['et'] == 'COND':
            # 2026-11-20 T406(SSP0014 T-3a730d4a): 조회조건이 AS-IS 팝업 호출 인자로 넘어가는 경우의 G5 는 정적 팝업 인자 대조(popup_args.csv AS-IS 축 · 인자 출처에 이 조건)가 판정 재료.
            #   종전엔 COND 대상 G5 를 실행하는 경로가 없어 NOPATH. 사람 확인(W7) 표시 행은 REVIEW 로 둔다(판정을 낮추지 않음)
            for x in rdcsv(os.path.join(DOC, 'verify', MENU, 'popup_args.csv')):
                if x.get('side') != 'ASIS' or not re.search(r'(?<![A-Za-z0-9_])' + re.escape(d['name']) + r'(?![A-Za-z0-9_])', x.get('asis_source') or ''): continue
                v = (x.get('verdict') or '').upper(); nt = x.get('note') or ''
                res = v if v in ('PASS', 'FAIL', 'ERROR') else ('REVIEW' if v == 'NA' and '사람 확인' in nt else 'NA' if v == 'NA' else 'REVIEW')
                d['hits'].append((res, f"정적 팝업 인자 대조 {x.get('asis_ref', '')[:60]} {x.get('asis_param', '')}: {nt[:200]}"))
        if _egp and d['et'] == 'COND' and not d['hits'] and DEFS.get(d['check'], {}).get('layer') == 'POPUP':
            # 2026-11-25 T575(SCP0005 H6 T-cdb32d07 txtFromCountry · T-117d4f08 txtToCountry 'smoke 실행 필요'): AS-IS 에서 이 조건은 버튼 클릭 처리(btnFromSrch_Click cs:337~351)가
            #   값을 읽어 팝업 인자로 넘기고 팝업 선택값을 되받는다 — 팝업은 버튼이 연다. 이 조건 자체의 실측이 없을 때만 그 버튼이 연 팝업의 실측(eg_popup BTN:<버튼>)을 잇는다(다른 증거가 있으면 덮지 않음)
            for rule_, pcls, tk, tn, item, x in _egp:
                if rule_ == d['check'] and tk == 'BTN' and pcls in _cond_pop.get(d['name'], {}).get(tn, ()):
                    d['hits'].append((RES.get(x['result'], x['result']), f"원장 {x['row_id']} 팝업 실측 {pcls} {tk}:{tn} {item} (조건 {d['name']} 을 읽고 채우는 버튼 {tn} 의 팝업)"))
        if d['check'] in ('G5', 'H6') and d['et'] == 'COL' and not d['hits'] and E.popup_open_cols is not None and d['name'] in E.trigger_cols and d['name'] not in E.popup_open_cols:
            # 2026-11-25 T573: 안쪽 조건에만 있는 칸 — AS-IS 는 이 칸 더블클릭으로 팝업을 열지 않는다(바깥 조건 칸만 엶) → 팝업 표준·인자 검사 대상 아님(원문 근거 NA)
            _rx_in = re.compile(r'e\.Column\s*==\s*\w+\.GetColumnIndex\(\s*Def[A-Z]\w*\.' + re.escape(d['name']) + r'(?![A-Za-z0-9_])')
            _in_ln = sorted({int(r_['line']) for (c_, m_), rs_ in E.acts.items() if c_ == E.main_cls for r_ in rs_ if str(r_.get('line') or '').isdigit() and _rx_in.search((r_.get('guard') or '') + ' ' + (r_.get('raw') or ''))})
            d['static'] = ('NA', f"AS-IS 팝업을 여는 칸 = [{', '.join(sorted(E.popup_open_cols))}](팝업 사실 E02 · 호출 {E.popup_open_ref}) · {d['name']} 은 바깥 조건을 통과한 뒤의 안쪽 분기 조건에만 있음(그 조건 아래 문장 {E.main_cls}.cs:{','.join(map(str, _in_ln[:6]))}) → 이 칸 더블클릭은 AS-IS 팝업을 열지 않음 · {d['check']} 대상 아님")
        if d['check'] == 'A1' and d['et'] == 'SP' and not d['hits'] and not _asis_calls_sp(d['name']):
            # 2026-11-20 T491(SCP0028 T-18793b28 A1 P_SCM0002_GET_MATERIAL_BY_DIVISION '골든 비교 케이스 없음'): AS-IS 화면·화면이 여는 팝업 소스 어디에도 없는 SP(TO-BE 에서만 부름)는
            #   같은 결과를 낼 AS-IS SP 가 없어 결과 비교 대상이 아니다. 같은 대조표 행에 AS-IS 가 부르는 SP 의 A1 요소가 있으면 차이는 그 행이 판정 → NA. 없으면 종전대로 REVIEW
            _sib = [x['name'] for x in inst.values() if x is not d and x['check'] == 'A1' and x['et'] == 'SP' and set(x['rows']) & set(d['rows']) and _asis_calls_sp(x['name'])]
            if _sib:
                d['static'] = ('NA', f"TO-BE 에서만 부르는 SP — AS-IS 화면·팝업 소스에 {d['name'].split('.')[-1]} 호출 없음 · 같은 대조표 행의 AS-IS SP {', '.join(sorted(set(_sib)))[:120]} 요소가 결과 차이를 판정")
        if d['check'] == 'A1' and d['et'] == 'SP' and not d['hits'] and not d.get('static') and not _asis_calls_sp(d['name']):
            # T785(2026-12-01 SCP0028 T-85737798 PR_GET_MNU_BTN_AUTH): 화면 서버 호출(PROC_M)에 없고 BE 매퍼만 부르는 TO-BE 공용 SP 이며 AS-IS DB 모듈·호출 목록에도 같은 이름이 없으면
            #   같은 인자로 실행할 AS-IS SP 가 없다 → 결과 비교 대상 아님. 근거 하나라도 없으면 종전대로 REVIEW
            _bo = be_only_sp(d['name'])
            if _bo: d['static'] = ('NA', _bo)
        if d['check'] == 'A1' and d['et'] == 'SP' and not d['hits'] and not d.get('static'):
            d['static'] = ('REVIEW', f"골든 비교 케이스 없음({d['name']} — 팝업·보조 SP 는 golden_cases.csv 에 FE 실전송 파라미터로 케이스 추가 필요)")
        if d['check'] == 'A6' and d['et'] == 'SP':
            for s in rdcsv(os.path.join(DOC, 'verify', MENU, 'sort_check.csv')):
                if tail(s['sp']) == tail(d['name']) or tail(s.get('tobe_proc', '') or '-') == tail(d['name']):
                    d['hits'].append(({'PASS': 'PASS', 'FAIL': 'FAIL', 'NA': 'NA'}.get(s['verdict'], 'REVIEW'), f"정렬대조 {s['verdict']} {s['note'][:50]}"))
            # 실측 순서(golden.py 2026-10-28): 같은 인자의 AS-IS·TO-BE 결과에서 공통·유일 행의 상대 순서 — ORDER BY 가 같아도 실제 순서가 다르면 FAIL
            no_order = any((tail(s['sp']) == tail(d['name']) or tail(s.get('tobe_proc', '') or '-') == tail(d['name'])) and s['verdict'] == 'NA' for s in rdcsv(os.path.join(DOC, 'verify', MENU, 'sort_check.csv')))
            for g in rdcsv(__import__('e2e_paths').golden_path(MENU)):  # 2026-11-06 화면 폴더 골든 요약 우선
                if no_order or g.get('screen', '').upper() != MENU or (g.get('order') or '') not in ('PASS', 'DIFF'): continue
                if tail(g.get('asis_sp', '') or '-') == tail(d['name']) or tail(g.get('tobe_proc', '') or '-') == tail(d['name']):
                    d['hits'].append(('PASS' if g['order'] == 'PASS' else 'FAIL', f"실측 순서대조 {g['order']} 공통 {g.get('common_rows', '')}행(Doc/golden/{MENU}/{g.get('asis_sp', '')}.order.csv)"))
            # 2026-11-25 T606(SCP0005 T-f0f809e9·T-2f7778bd·T-336fa068 팝업·셀 이벤트 SP): judge T605 와 같은 재료를 요소 증거에도 싣는다 — 대소문자·NULL 위치 대조(sort_ci.csv ·
            #   CR-075 ③ 비바인딩 룩업 NA 포함)와 공통 2행 미만 골든 순서(NA · 순서 비교 대상 아님). 둘 다 PASS/FAIL 을 새로 만들지 않는다(sort_ci 는 PASS·NA 행만 · 판정필요 행은 싣지 않음)
            _nm6 = {tail(d['name'])} | {tail(s.get('tobe_proc') or '-') for s in rdcsv(os.path.join(DOC, 'verify', MENU, 'sort_check.csv')) if tail(s['sp']) == tail(d['name'])} | ({tail(sp_pair_tobe(d['name']))} if sp_pair_tobe(d['name']) else set())
            _has6 = any(h[1].startswith('정렬대조 ') for h in d['hits'])   # 정적 대조가 있는 요소에만(이 두 재료만으로 요소 결과가 정해지지 않게)
            for x in (rdcsv(os.path.join(DOC, 'verify', MENU, 'sort_ci.csv')) if _has6 else []):
                if tail(x.get('proc') or '-') in _nm6 and x.get('result') in ('PASS', 'NA'):   # sort_ci 판정필요는 EG 행이 판정 — 요소 결과를 바꾸지 않게 싣지 않음
                    d['hits'].append((x['result'], f"대소문자·NULL 대조 {x['result']} {(x.get('why') or '')[:90]}(sort_ci.csv)"))
            for g in (rdcsv(__import__('e2e_paths').golden_path(MENU)) if _has6 else []):
                if g.get('screen', '').upper() != MENU or (g.get('order') or 'NA') != 'NA' or (g.get('kind') or '').upper() == 'SAVE' or not (g.get('common_rows') or '').isdigit() or int(g['common_rows']) >= 2: continue
                if tail(g.get('asis_sp', '') or '-') in _nm6 or tail(g.get('tobe_proc', '') or '-') in _nm6:
                    d['hits'].append(('NA', f"실측 순서대조 NA 공통 {g['common_rows']}행 — 2행 미만이라 순서 비교 대상 아님(순서는 정적 대조)(Doc/golden/{MENU}/{g.get('asis_sp', '')}.order.csv)"))
        if d['check'] == 'A6' and d['et'] == 'SP': d['hits'] = a6_measured_wins(d['hits'])   # 2026-11-13 T291: 양쪽 실행 순서가 같으면 문장 대조 FAIL 은 참고
        if d['check'] == 'DB-SYN' and d['et'] == 'SP':
            # 이 화면 syn_check 에 없는 SP(공용 팝업 — 타 화면 PKG)는 다른 화면의 syn_check.csv 에서 찾는다
            syn_x = syn if any(tail(s['name']) == tail(d['name']) for s in syn) else [s for f in glob.glob(os.path.join(DOC, 'verify', '*', 'syn_check.csv')) for s in rdcsv(f) if s.get('kind') == 'PROC' and tail(s['name']) == tail(d['name'])]
            # 2026-11-12 T273: AS-IS SP 이름 → 짝 표의 TO-BE PROC 로 다시 찾는다(이 화면 짝 우선 · 없으면 다른 화면의 같은 AS-IS SP 짝)
            # 2026-11-17 사용자(SCP0111 미검증 → 0): 대조표의 'API `P_SCP0111_SAVE`' 같은 API 등록 ID 는 프로시저가 아니다 — proc_meta api_id → 그 API 의 프로시저 시노님 결과
            done_ = False
            if not any(tail(s['name']) == tail(d['name']) for s in syn_x):
                api_p = [r['proc'] for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv')) if (r.get('api_id') or '').upper() == d['name'].split('.')[-1].upper() and r.get('proc')]
                if api_p:
                    for s in [s for s in syn if s.get('kind') == 'PROC' and tail(s['name']) == tail(api_p[0])][:1]:
                        d['hits'].append(('PASS' if s['verdict'] == 'OK' else 'FAIL' if s['verdict'] in ('SYN_MISSING', 'PRIV_MISSING', 'TARGET_MISSING', 'INVALID') else 'REVIEW', f"시노님검사 {s['verdict']} (API {d['name']} → {api_p[0]} · proc_meta)"))
                    syn_x = []; done_ = True
                # AS-IS SP 인데 짝 표가 'TO-BE 대응 없음'(manual · tobe_proc 빈 값)으로 정한 경우 — TO-BE 가 부르지 않으므로 시노님 검사 대상 아님(근거 = 짝 표 비고의 원문 위치)
                none_ = [r for r in rdcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'sp_pair.csv')) if (r.get('menu_id') or '').upper() == MENU and (r.get('asis_sp') or '').upper() == d['name'].split('.')[-1].upper() and (r.get('source') or '') == 'manual' and not r.get('tobe_proc') and 'TO-BE 대응 없음' in (r.get('note') or '')]
                if none_ and not api_p:
                    d['hits'].append(('NA', f"시노님 검사 대상 아님 — 짝 표: {none_[0]['note'][:140]}")); syn_x = []; done_ = True
            if not any(tail(s['name']) == tail(d['name']) for s in syn_x) and not done_:
                tb_ = sp_pair_tobe(d['name'])
                if not tb_:
                    # 2026-12-02 T804(SSP0005 T-6f1c508f SAVE SP '실행 경로 없음'): 짝 표에 없으면 인자 번역표(param_map.csv)가 이 화면 프로시저 하나에만 잇는 짝을 쓴다
                    _pm4 = {r['tobe_proc'] for r in rdcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'param_map.csv')) if tail(r.get('asis_sp') or '-') == tail(d['name']) and r.get('tobe_proc') and r.get('status') == 'OK'} & {r['proc'] for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv')) if (r.get('menu_id') or '').upper() == MENU and r.get('proc')}
                    tb_ = _pm4.pop() if len(_pm4) == 1 else ''
                if tb_:
                    syn_p = [s for s in syn if s.get('kind') == 'PROC' and tail(s['name']) == tail(tb_)] or [s for f in glob.glob(os.path.join(DOC, 'verify', '*', 'syn_check.csv')) for s in rdcsv(f) if s.get('kind') == 'PROC' and tail(s['name']) == tail(tb_)][:1]
                    for s in syn_p:
                        d['hits'].append(('PASS' if s['verdict'] == 'OK' else 'FAIL' if s['verdict'] in ('SYN_MISSING', 'PRIV_MISSING', 'TARGET_MISSING', 'INVALID') else 'REVIEW', f"시노님검사 {s['verdict']} (짝 {tb_})"))
                    syn_x = []
            for s in syn_x:
                if tail(s['name']) == tail(d['name']) or (tail(s['name'].split('.')[0]) == tail(d['name'].split('.')[0]) and s['kind'] == 'PROC'):
                    d['hits'].append(('PASS' if s['verdict'] == 'OK' else 'FAIL' if s['verdict'] in ('SYN_MISSING', 'PRIV_MISSING', 'TARGET_MISSING', 'INVALID') else 'REVIEW', f"시노님검사 {s['verdict']}"))
        if d['check'] == 'DB-SYN' and d['et'] == 'SCREEN' and syn:
            bad = [s for s in syn if s['verdict'] != 'OK']
            d['hits'].append(('FAIL' if bad else 'PASS', f'시노님검사 {len(syn)}건 중 문제 {len(bad)}'))
        if d['et'] == 'SCREEN':
            for c, lv, src, msg in gates:
                # 2026-11-18 SCP0111 T-34703d0c: G03 'AS-IS 이벤트 … 매핑표 §2 에 없음' 경고 = FE 매핑 문서의 이벤트 목록 누락 — 사용자 판정(11-18 CheckList 의견 'TO BE RULE 로 오류 아님')으로
                #   판정 대상 아님(NA). 이벤트 동작 자체는 X-ROW 진입점 행에서 판정한다. (같은 날 FAIL 로 바꿨던 것을 사용자 판정으로 되돌림)
                if c == d['check']: d['hits'].append(('FAIL' if lv == 'BLOCK' else 'NA' if (c == 'G03-WIRE' and lv == 'WARN' and '매핑표' in msg) else 'WARN' if lv == 'WARN' else 'PASS', f'{src} {msg[:60]}' + (' — 매핑 문서 이벤트 누락은 판정 제외(사용자 판정 2026-11-18 SCP0111 · 동작은 X-ROW 행)' if c == 'G03-WIRE' and lv == 'WARN' and '매핑표' in msg else '')))
            if d['check'] == 'G03-WIRE' and not any(c == 'G03-WIRE' for c, _, _, _ in gates) and os.path.exists(os.path.join(DOC, 'gen', MENU, 'CHECK.md')): d['hits'].append(('PASS', '게이트 G03 경고 0 — AS-IS 이벤트(this.Load·spdMain.* 등) 전부 매핑표 §2 에 연결(check.js 실행 결과 CHECK.md)'))

    # ── 정적 검사기(이 스크립트) ──
    rmap = {r['id']: r for r in rows}
    alltxt = '\n'.join(srcs.values())
    for d in inst.values():
        c = d['check']
        # 조회조건 기준표(TO-BE 룰 CR-071): 기준표가 제외·이동한 AS-IS 조회조건 컨트롤의 조건 검사 = 검사 대상 아님(NA) — AS-IS 조건이 조회영역에 없는 것은 결함이 아니다
        if d['et'] == 'COND' and d['name'] in getattr(E, 'sc_excl', {}) and c in ('G4', 'G1', 'G2', 'G6', 'SC1', 'C1', 'C4', 'B1', 'B2', 'B4', 'B6', 'H5', 'K-SA'):
            u, why_ = E.sc_excl[d['name']]; d['static'] = ('NA', f"기준표 제외({u}{': ' + why_[:60] if why_ else ''}) — SCP·SSP 조회조건은 기준표(search_cond.csv) 정의 조건만 사용(TO-BE 룰 CR-071) → AS-IS 조건 {d['name']} 미구현은 결함 아님"); continue
        if c == 'X-NOTIMPL' and d['name'] == 'COMMON:UC-02' and _uc02_hits():
            # 2026-11-17 사용자의견(SCP0104 v27 조치 5번 'TO-BE 도 확인 창 동작 - 오류아님'): 대조표 '미구현'은 작성 시점 기록.
            #   공용 조회 경로(SearchArea 조회 버튼, SubTitle F5)가 편집 중 조회 확인창(confirmIfDirtyKey 'search' = MSG00704)을 띄우면 구현됨(전 화면 공통)
            d['static'] = ('PASS', "공용 조회 경로가 편집 중 조회 확인창(MSG00704)을 띄움: " + ', '.join(_uc02_hits()) + " confirmIfDirtyKey(dirtyKey, 'search'). 대조표 상태 '미구현'은 작성 시점 기록")
        elif c == 'X-NOTIMPL':
            rr = rmap.get(d['name'], {}); d['static'] = ('FAIL', f"대조표 {d['name']} '{(rr.get('label') or rr.get('text') or '')[:90]}' 의 상태가 '미구현' — 사유: {(rr.get('why') or '(사유 미기재)')[:260]} → AS-IS 의 이 동작이 TO-BE 화면에 없음 = 구현 필요(FAIL · 구현 엔진 대기열)")
        elif c == 'X-REASON':
            r = rmap[d['name']]; why = f"{r.get('why', '')} {r['text']}"
            ref = re.search(r'(D\d\d-\w+-\d+)\s*(?:과|와|의)?\s*동일', r.get('why') or '')
            inh = None
            if ref and ref.group(1) in rmap and (rmap[ref.group(1)].get('why') or '').strip(): inh = (ref.group(1), rmap[ref.group(1)]['why'])
            elif re.search(r'위와\s*동일|동일\s*사유', r.get('why') or ''):
                ids = [k for k in rmap if k.startswith('D00-') and rmap[k].get('section') == r.get('section')]
                if r['id'] in ids:
                    for k in reversed(ids[:ids.index(r['id'])]):
                        w = (rmap[k].get('why') or '').strip()
                        if w and not re.search(r'위와\s*동일|동일\s*사유', w): inh = (k, w); break
            if inh: d['static'] = ('PASS', f"사유 상속({inh[0]}): {inh[1][:120]}")
            elif reason_fact(r['id'], why): d['static'] = ('PASS', f"사유 주장 AS-IS 사실 확인: {reason_fact(r['id'], why)} · 사유 {(r.get('why') or '')[:60]}")
            elif loc_reason(r, srcs): d['static'] = ('PASS', f"사유 주장 TO-BE 확인: {loc_reason(r, srcs)} · 사유 {(r.get('why') or '')[:60]}")  # T402 구현 위치 칸 읽기
            elif reason_claim(r, rmap): d['static'] = ('PASS', f"사유 근거(T470): {reason_claim(r, rmap)[:160]}")
            # 2026-11-19 사용자('사람 확인으로 넘길 항목 중 일반 항목은 권장안으로 처리 · 필요할 때만 판정필요 · 미검증으로 남으면 안 됨'):
            #   근거 없는 제외·해당없음 = AS-IS 동작(대조표 요소)을 근거 없이 뺀 것 → 조치 대상(FAIL)으로 추출. 권장 조치 = AS-IS 동작 구현, 미이식이 맞으면 대조표 사유에 근거(룰·지시·이동 위치) 보강
            else: d['static'] = ('PASS', f"사유 있음: {r.get('why', '')[:60]}") if RX_REASON.search(why) and len(norm(r.get('why') or r['text'])) >= 8 else ('FAIL', f"[대조표 근거 없음] 요소 '{(r.get('label') or r['text'] or '')[:60]}' 제외 사유 '{(r.get('why') or '')[:80]}' 에 룰·지시·{SRC_LABEL}·이동 위치 근거 없음 · 권장 조치: AS-IS 동작 구현, 미이식이 맞으면 대조표 사유에 근거 보강")
        elif c == 'X-LOC':
            r = rmap[d['name']]; loc = r.get('loc', '') or r['text']  # 위치 열이 없는 표는 행 전체에서 파일 참조를 찾는다
            files = re.findall(r'([A-Za-z0-9_.\-/@]+\.(?:tsx?|scss|sql|java|xml))(?::(\d+)(?:\s*[-~]\s*(\d+))?)?', loc)
            # 2026-11-17 사용자(SCP0111 미검증 250 → 0): 파일 참조가 없어도 행에 적힌 코드 식별자(handleSave · isDuplicateInsertRow · INSERT_KEY_COLS ·
            #   P_SCP0111_SAVE_PSI_ADMIN 등)를 화면 소스·TO-BE 프로시저 목록에서 실제로 찾아 구현 위치를 확인한다(SCP0111 X-LOC 20행이 '기입 필요' 미검증이던 것)
            idf = loc_by_identifier(r['text'] + ' ' + (r.get('loc') or ''), srcs) if not files else None
            rmain = restate_main(r, rmap) if not files else []
            if not files and idf and idf[0]:
                d['static'] = ('PASS', f"구현 식별자 확인 {len(idf[0])}/{len(idf[0]) + len(idf[1])}: " + ', '.join(idf[0])[:150] + (f" · 못 찾음 {', '.join(idf[1])[:60]}" if idf[1] else ''))
            elif rmain:
                # 2026-11-20 T401(SSP0014 T-add9b00e·T-f989ac6c): 부록 '위 번호표의 서술본' 표 행 = 본표 행을 다시 적은 것. 구현 위치·사유 판정은 본표 행이 한다(같은 AS-IS 요소 이름·cs 줄 번호로 짝 확인)
                d['static'] = ('NA', f"부록 서술본 행 — 본표 {', '.join(rmain)[:80]} 가 같은 AS-IS 요소(이름·cs 줄 일치)의 구현 위치·사유를 판정 · 섹션 '{r.get('section', '')[:50]}'")
            elif not files and r.get('asis_basis') is not None and re.fullmatch(r'[\s—–\-]*', r.get('asis_basis') or '') and re.search(r'AS-IS\s*(?:무관|없음|대응\s*없음)', r['text']):
                # 2026-11-20 T401(SSP0014 T-cb6154c3 'B-1~B-7 해당없음(AS-IS 무관)'): AS-IS 근거 칸 '—' + 'AS-IS 무관' 표기 행 = AS-IS 요소가 없는 TO-BE 보강 이력 → AS-IS 요소 구현 위치 검사 대상 아님
                d['static'] = ('NA', f"AS-IS 요소 없음 — 행의 AS-IS 근거 칸 '{(r.get('asis_basis') or '')[:10]}' · 'AS-IS 무관' 표기(TO-BE 보강 이력) · AS-IS 요소의 구현 위치 검사 대상 아님")
            elif not files:
                d['static'] = ('NA', '대조표 기록 보강 대상(화면 오류 아님): 상태 구현인데 구현 위치(파일:라인) 칸이 비어 있음 — 구현 여부는 같은 행의 다른 검사로 판정') if r.get('has_loc') else                               ('REVIEW', '이 표에 구현 위치 열이 없고 행에도 파일 참조 없음 — 구현 위치 기입(대조표 서술 보강) 필요' + (f" (행의 식별자 {', '.join(idf[1])[:80]} 를 화면 소스·프로시저 목록에서 못 찾음)" if idf and idf[1] else ''))
            else:
                bad = []; moved = []
                for f, l1, l2 in files:
                    body = file_text(f, srcs)
                    if body is None:
                        if f.endswith(('.sql', '.java', '.xml')): continue  # DB·BE 산출물은 이 검사 범위 밖(syn_check·F4 가 본다)
                        # 파일이 공용(shared/packages)으로 옮겨졌거나 대조표가 상대 경로를 줄여 적은 경우 — 이름으로 nscm-fe 전체를 찾아 실존하면 이동으로 본다(2026-10-29 SCP0020 DataGrid.tsx·ItemSearchModal.tsx 허위 FAIL)
                        mv = fe_find_basename(os.path.basename(f))
                        if mv: moved.append(f"{f}→{mv[0]}"); continue
                        bad.append(f'{f} 없음'); continue
                    n = body.count(chr(10)) + 1
                    if l1 and int(l2 or l1) > n: bad.append(f'{f}:{l1}-{l2 or l1} > {n}줄')
                d['static'] = ('FAIL', '구현 위치 실존 안 함: ' + ', '.join(bad)[:120]) if bad else ('PASS', f'구현 위치 실존 {len(files)}곳' + (f" (이동 {len(moved)}: {', '.join(moved)[:100]})" if moved else ''))
        elif c == 'E3' and d['et'] in ('COL', 'PCOL'):
            col = d['name']; gr = E.grule.get(col, {}); tb = E.tobe.get(col, {})
            if d['et'] == 'PCOL': gr = next((r for r in E.grule_all if r.get('column') == col and r.get('sheet', '') != E.main_sheet), gr); tb = {}
            if not gr and not tb: d['static'] = None
            else:
                areq = '*' in (gr.get('label') or ''); t = '*' in (tb.get('column_label_name') or '') or tb.get('input_tp_cd') == 'IM'
                star_free = lambda s: re.sub(r'[^0-9a-z가-힣]', '', re.sub(r'\*', '', s or '').lower())
                if not gr: d['static'] = ('REVIEW', f'AS-IS 필수 표시(grid_rule 라벨 *) 정보 없음 — TO-BE 필수={t}')
                elif areq != t and star_free(gr.get('label')) and (star_free(gr.get('label')) == star_free(tb.get('column_label_name'))
                                                                  or label_alias_map(MENU).get(star_free(gr.get('label'))) == star_free(tb.get('column_label_name'))):  # CR-092 별칭(Valid→Active)도 같은 라벨로 본다
                    # TO-BE 룰 CR-077(사용자 2026-10-29 SCP0020 조치 필요 6번): TO-BE 는 라벨 '*' 를 빼도 오류 아님 — '*' 를 뺀 문구가 같으면 PASS
                    d['static'] = ('PASS', f"필수 표시 AS-IS {'*' if areq else '-'}('{gr.get('label', '')}') ↔ TO-BE {'*' if t else '-'}('{tb.get('column_label_name', '')}' INPUT_TP_CD={tb.get('input_tp_cd', '')}) — TO-BE 룰 CR-077: '*' 를 뺀 라벨 문구 일치 → 오류 아님")
                else: d['static'] =('PASS' if areq == t else 'FAIL', f"필수 표시 AS-IS {'*' if areq else '-'}('{gr.get('label', '')}') ↔ TO-BE {'*' if t else '-'}('{tb.get('column_label_name', '')}' INPUT_TP_CD={tb.get('input_tp_cd', '')})" + ('' if areq == t else ' — 필수 여부 불일치(저장 검증 checkRequiredOfSpread 대상 차이)'))
        elif c == 'H10' and d['et'] == 'SCREEN' and srcs:
            raw = [k for k, v in srcs.items() if raw_browser_dialog(v)]   # 2026-11-13 T294: 주석·지역 선언 도우미 제외
            std = re.search(r'useMessage|showMessage|openAlert|useAlert|useConfirm|MessageBox|useDialog|alertMessage|messageCode', alltxt)
            d['static'] = ('FAIL', f'표준 메시지 대신 브라우저 alert/confirm 직접 호출: {", ".join(raw)[:100]}') if raw else ('PASS', '브라우저 alert/confirm 직접 호출 0 · 공용 메시지 API 사용') if std else ('REVIEW', '메시지 호출 자체가 없음 — AS-IS 메시지 발생 조건(E4)과 대조 필요')

    # ── 실행되지 않는 AS-IS 코드(asis_live.dead_methods) 에서만 나온 검사 = 대상 아님 ──
    #   2026-10-30 SCP0041 조치 필요 3번: SaveButton 의 '// SaveData();' 주석 → SaveData 본문 SCP0040_SAVE_CHARACTERISTIC_CAPA 를 F4 로 잡아 'PROC_M 배선 없음' FAIL
    #   → FE 대조표 행 집계(D00-3-013·015·[R3]) 3건까지 증폭(T4·T5). 살아있는 문장이 한 행이라도 있으면 그대로 검사한다(SP 공유 등)
    for d in inst.values():
        drs = [rmap.get(rid, {}) for rid in d['rows']]
        if drs and all(x.get('dead') for x in drs):
            d['static'] = ('NA', f"검사 대상 아님 — {drs[0]['dead']}")
            d['hits'] = []  # 이전 E2E·원장 판정(같은 죽은 코드 근거)은 쓰지 않는다
            d['dead'] = drs[0]['dead'][:200]  # 2026-10-30: 조건 JSON "dead" 로 실어 검증 엔진(_trace/_verify)·judge E2E 반입이 이 행을 측정·덮어쓰기하지 않게(SCP0041 SCP0040 F4 가 14:38 E2E 로 다시 FAIL 되던 원인)

    # 2026-11-20 T480: G5, H6, M4 요소 검사는 AS-IS 사실로 팝업 연결이 있는 요소에만. 연결 없음이 사실로 확인되면 NA(근거 = AS-IS 파일:줄, 찾은 이벤트), 재료 없으면 종전대로
    for d in inst.values():
        if d['check'] not in ('G5', 'H6', 'M4') or d['et'] not in ('COND', 'COL', 'BTN') or d['static']: continue
        st_, why_, ref_ = E.popup_link(d['check'], d['et'], d['name'])
        if st_ is False:
            d['static'] = ('NA', why_); d['hits'] = []
            if ref_: d['asis_ref'] = ref_   # 대조표 행 이름(팝업 클래스 줄 인용) 대신 AS-IS 메인 사실 위치

    # ── 인스턴스 결과 ──
    for d in inst.values():
        rs = [h[0] for h in d['hits']]
        if d['static']: rs.append(d['static'][0])
        tr = trace_led.get(trace_id(d['key']))
        # 2026-11-16(SSP0020 집계 행 20건이 하위 판정을 따라오지 않음): 이 요소의 원장 행에 원문 대조 판정('[정적 판정]')이나 사용자 판정이 있으면 그 판정이 다른 증거(골든 요약의 '케이스 없음'·정적 대조 REVIEW 등)보다 우선한다.
        #   종전엔 원장 행만 바뀌고 요소의 hits 는 그대로라 행·진입점 집계가 예전 REVIEW·ERROR 를 계속 셌다
        # 2026-11-17(SCP0104 UC-02 원판정 고착): 사용자판정은 judge 가 매 실행 다시 얹는다 — 이 요소에 검사기 자신의 정적 결론(d['static'])이 있으면 그것이 원판정이다
        if tr and tr.get('result') in ('PASS', 'FAIL', 'NA') and ((tr.get('evidence') or '').startswith('[정적 판정]') or ((tr.get('evidence') or '').startswith('[사용자판정]') and not d['static'])):
            _r0 = RES.get(tr['result'], tr['result']); d['hits'] = [(_r0, f"실측[{tr['row_id']}]: {(tr.get('evidence') or '')[:400]}")]; d['static'] = None; rs = [_r0]
        elif tr and tr.get('result') not in ('', 'NOT_RUN') and not d['static'] and (tr.get('tobe_ref') or '') not in ('', 'STATIC mapping_trace') and not (tr.get('evidence') or '').startswith(('행 집계', '진입점 집계', '실측[')) and '구현 후 검증' not in (tr.get('evidence') or '') and not re.match(r'^(검증엔진|실측\[T-[0-9a-f]+\]: 검증엔진)', tr.get('evidence') or ''): rs.append(RES.get(tr['result'], tr['result'])); d['hits'].append((RES.get(tr['result'], tr['result']), f"실측[{tr['row_id']}]: {(tr.get('evidence') or '')[:400]}"))  # '검증엔진 T-…' 만 적으면 사용자가 판단할 수 없다(2026-10-26) — 실측 문장을 그대로
        j = judge(rs)
        na71_ = cr071_na(d['hits']) if d['et'] == 'COND' and not d['static'] else ''   # 2026-11-13 T286: 기준표 제외(CR-071) 판정이 다른 증거의 FAIL 보다 우선
        if na71_ and j not in (None, 'NA'):
            j = 'NA'; d['static'] = ('NA', na71_[:400])
        # 2026-11-19 미검증 해소(SCP0096 G1|COND:cboDayWeek·cboInputValue): 기준표 제외(CR-071 · 버튼 영역 이동) 정적 NA 가 있어도
        #   E2E @trace 가 조회영역에서 칸을 못 찾은 ERROR 가 judge() 에서 이겼다(T286 은 정적 판정이 없을 때만 적용) → 기준표 제외 정적 NA 를 우선
        if d['static'] and d['static'][0] == 'NA' and str(d['static'][1]).startswith('기준표 제외(') and j not in (None, 'NA'):
            j = 'NA'
        df = DEFS.get(d['check'], {})
        if j is None or j == 'NOT_RUN':
            runners = set(split(df.get('runner', 'verify').replace('|', ';')))
            # smoke 는 화면·조회조건·SP 호출(+A5 컬럼 목록)만 본다 — 그리드 컬럼·진입점 단위 대상은 smoke 로 실행되지 않는다
            if 'smoke' in runners and not (d['et'] in ('SCREEN', 'COND', 'SP') or (d['check'] == 'A5' and d['et'] == 'COL')): runners.discard('smoke')
            if d['et'] not in ('SCREEN',) and d['check'] in ('F1',): runners.discard('crud')
            linked = any(h[1].startswith('원장 ') for h in d['hits']) or d['et'] == 'LEDGER'
            if all(rid in blocked_rows for rid in d['rows']) and d['check'] != 'X-NOTIMPL':
                bl = [rid for rid in d['rows'] if rid in rmap][:2]
                j, why = 'BLOCKED', '선행 미구현에 종속 — ' + ' / '.join(f"대조표 {rid} '{(rmap[rid].get('label') or '')[:60]}'({(rmap[rid].get('why') or '')[:110]})" for rid in bl) + f" — 이 {d['check']} 검사는 그 기능이 구현된 뒤 검증(같은 결함의 종속 항목)"
            elif d['check'] in ('B1', 'B2', 'B3', 'B4') and not d['hits'] and combo_applicable(d['et'], d['name'], (E.crule.get(d['name'].split(' / ')[0].strip(), {}) or {}).get('cell_type', ''), E.combo_targets, set(E.geff))[0] is False:
                # 2026-11-12 T271: 콤보가 아닌 대상에 붙은 콤보 검사 — 사실 근거로 해당없음(종전 = '실행 경로 없음')
                j, why = 'NA', '실측: ' + d['name'].split(' / ')[0].strip() + ' 은 콤보 검사 대상 아님 — ' + combo_applicable(d['et'], d['name'], (E.crule.get(d['name'].split(' / ')[0].strip(), {}) or {}).get('cell_type', ''), E.combo_targets, set(E.geff))[1]
            elif d['et'] == 'SP' and not d['hits'] and _sp_unused(d['name']):
                # 2026-11-18 미검증 해소(SCP0096 DM0003 DB-SYN): 짝 표가 'AS-IS 결과 미사용'(source=unused)으로 정한 SP — 이 화면 동작에 쓰이지 않아 시노님·권한·정렬 검사 대상 아님
                j, why = 'NA', f"실측: {d['name']} 은 AS-IS 결과 미사용 SP — 짝 표: {_sp_unused(d['name'])[:200]}"
            elif d['et'] == 'SP' and not d['hits'] and _sp_other_menu(d):
                # 2026-11-18 미검증 해소(SCP0096 P_SCP0019_GET_WORKING_TIME F4·A6): 대조표가 다른 화면 PROC 를 이 화면 구현으로 적었고 이번 실행 호출 기록에도 없다 — 대조표 기재 확인 대상
                j, why = 'NOPATH', f"[대조표 오기 의심] {d['name']} — 배선 메뉴 {_sp_other_menu(d)} · 이 화면 실행 중 호출 0건(Doc/verify/{MENU}/sqllog_calls.json) · 대조표 해당 행의 구현 위치 확인"
            elif df.get('impl') != 'Y': j, why = 'TODO', f"검사기 미구현 — 검증 엔진 구현 대상: {df.get('how', '?')}"
            elif runners & {'trace', 'smoke', 'crud', 'auth', 'meta'} or linked:
                j, why = 'NOT_RUN', f"검사기 있음({df.get('checker', '')}) — 실행 필요: " + ('원장 행 실행(@verify)' if linked else '·'.join(sorted(runners & {'trace', 'smoke', 'crud', 'auth', 'meta'})))
            else:
                # 검사기(@verify)는 원장 행만 실행한다 — 이 대상(유형·단위)의 원장 행을 ledger.py 가 만들지 않으면 영원히 실행되지 않는다(실행 경로 없음)
                j, why = 'NOPATH', f"검사기({df.get('checker', '')})는 있으나 이 대상({d['et']})을 실행하는 경로 없음 — 검증 엔진 연결 필요(@trace 또는 ledger.py 항목 생성)"
        else:
            why = (d['static'][1] if d['static'] else '') or ' / '.join(dict.fromkeys(h[1] for h in d['hits']))[:200]
        d['result'], d['why'] = j, why
        d['layer'] = df.get('layer', 'GEN')

    # ── 행·진입점 단위 집계 (2026-10-26 사용자: "검사할 것이 없으면 검사 대상 아님, 아니면 검사 대상") ──
    #   요소 검사(subject ELEM/SP)가 ROW·ENTRY 단위로 붙은 인스턴스 = 그 행/진입점이 가리키는 요소들의 같은 검사 결과를 집계한다
    #   (예: 'spdMain FpSpread' 행의 H5 = 전 컬럼 H5 의 최악값 · SetCityCode 진입점의 C3 = 그 메서드 문장이 세팅하는 컬럼들의 C3)
    #   X-ROW(진입점 동작 재현) = 그 진입점 문장에 붙은 모든 검사의 집계 · 검사 대상 동작이 없는 진입점(지역 변수·로그·흐름 제어만) = NA
    ORDER = {'FAIL': 0, 'ERROR': 1, 'WARN': 2, 'REVIEW': 3, 'BLOCKED': 4, 'NOPATH': 5, 'TODO': 6, 'NOT_RUN': 7, 'PASS': 8, 'NA': 9}
    worst = lambda rs: min(rs, key=lambda x: ORDER.get(x, 5)) if rs else None
    elem_by_check = collections.defaultdict(list)
    for d in inst.values():
        if d['et'] in ('COL', 'PCOL', 'COND', 'BTN', 'POPUP', 'MSG', 'SP', 'LEDGER'): elem_by_check[d['check']].append(d)
    rows_of_entry = collections.defaultdict(set)
    for rid in rmap:
        if rid.startswith('ACT:'):
            parts = rid.split(':')
            if len(parts) >= 2: rows_of_entry[parts[1]].add(rid)
    inst_by_row = collections.defaultdict(list)
    for d in inst.values():
        for rid in d['rows']: inst_by_row[rid].append(d)
    NOCHECK_KINDS = {'LOCAL', 'EXPR', 'RETURN', 'LOG', 'FLOW', 'RESOURCE', 'STATE', 'FLAG', 'UI_MISC', 'CALL_LOCAL', 'CALL_EXT', 'BRANCH', 'DATA_OP', 'EVENT_WIRE', 'UI_PROP', 'THROW'}
    for d in [*inst.values(), *inst.values()]:  # 2회 순회 — 멤버(ENTRY 집계 등)가 뒤에서 확정되는 순서 의존 제거(2026-10-26: X-ROW 가 아직 NOT_RUN 인 멤버를 집계해 REVIEW 로 남던 결함)
        # 2026-11-17 SCP0104(X-ROW 집계 23행 'NOT_RUN:3'): 1회차에서 집계한 행은 결과가 ERROR 로 바뀌어 2회차 조건(미정 결과만)에 걸려 다시 계산되지 않았다 —
        #   하위 집계(같은 진입점의 C2·C3·C6 ENTRY 집계)가 1회차 뒤에 확정되는 순서라 2회차에서 다시 집계해야 한다 → 1회차에 집계한 행은 2회차에도 다시 계산
        if (d['result'] not in ('NOT_RUN', 'NOPATH', 'TODO', 'REVIEW', 'WARN') and not d.get('_aggd')) or d['et'] not in ('ROW', 'ENTRY'): continue  # 행·진입점 단위는 요소 결과 집계가 정본
        d['_aggd'] = True
        df = DEFS.get(d['check'], {})
        if d['check'] == 'X-ROW':
            ent = d['name']
            others = [o for rid in rows_of_entry.get(ent, set()) for o in inst_by_row.get(rid, []) if o is not d and o['check'] != 'X-ROW' and o['et'] != 'ROW']
            others = list({o['key']: o for o in others}.values())
            if others:
                rs = [o['result'] for o in others]; w = worst(rs)
                d['result'] = 'ERROR' if w in ('NOT_RUN', 'TODO', 'NOPATH') else w  # 2026-11-26 T660: 검사 경로 없음(NOPATH)도 재지 못한 것 = 미검증(ERROR) — 종전 NA(NOPATH 가 NOT_RUN 보다 앞이라 미실행 검사가 섞여도 NA · 증거 '미실행 검사가 남아' 와 결과 어긋남) · 미실행 집계 = 미검증(ERROR) — 판정필요는 A1 만(2026-10-28)
                d['why'] = f"진입점 집계 {len(others)}검사 — " + ' · '.join(f'{k}:{v}' for k, v in collections.Counter(rs).most_common()) + ('' if w not in ('NOT_RUN', 'NOPATH', 'TODO') else ' (미실행 검사가 남아 미검증)')
                d['agg'] = [o['key'] for o in others][:40]
            else:
                kinds = {rmap[rid].get('kind') for rid in rows_of_entry.get(ent, set()) if rid in rmap}
                if kinds and kinds <= NOCHECK_KINDS:
                    d['result'], d['why'] = 'NA', f"검사 대상 아님 — 진입점 문장이 {'/'.join(sorted(kinds))}(지역 변수·분기·호출·흐름 제어)만으로 화면에 드러나는 동작이 없다. 호출되는 메서드의 검사가 그 동작을 본다"
                else:
                    if not kinds: d['result'], d['why'] = 'NA', '검사 대상 아님 — 이 진입점에 연결된 문장·요소 검사가 없다(대조표 행만 있고 AS-IS 문장 추출 0)'
                    else: d['result'], d['why'] = 'REVIEW', f"진입점 동작 재현 시나리오 필요 — 문장 종류 {'/'.join(sorted(kinds))[:80]}, 연결된 요소 검사 없음"
            continue
        if df.get('subject') not in ('ELEM', 'SP'): continue
        pool = elem_by_check.get(d['check'], [])
        if d['et'] == 'ENTRY':
            rids = rows_of_entry.get(d['name'], set())
            scoped = [o for o in pool if set(o['rows']) & rids]
            pool = scoped or pool
        if not pool:
            d['result'], d['why'] = 'NA', f"검사 대상 아님 — 이 화면에 {d['check']} 를 적용할 요소(컬럼·조회조건·SP)가 없다"
            continue
        rs = [o['result'] for o in pool]; w = worst(rs)
        d['result'] = 'ERROR' if w in ('NOT_RUN', 'TODO', 'NOPATH') else w  # 2026-11-26 T660: 검사 경로 없음(NOPATH)도 재지 못한 것 = 미검증(ERROR) — 종전 NA(NOPATH 가 NOT_RUN 보다 앞이라 미실행 검사가 섞여도 NA · 증거 '미실행 검사가 남아' 와 결과 어긋남) · 미실행 집계 = 미검증(ERROR) — 판정필요는 A1 만(2026-10-28)
        lab = (rmap.get(d['name'], {}).get('label') or '') if d['et'] == 'ROW' else ''
        bad = [o for o in pool if o['result'] in ('FAIL', 'REVIEW')]
        d['why'] = f"{'진입점' if d['et'] == 'ENTRY' else '행'} 집계 — 대조표 {d['name']}{(' ' + repr(lab[:50])) if lab else ''} 의 {d['check']} {len(pool)}요소: " + ' · '.join(f'{k}:{v}' for k, v in collections.Counter(rs).most_common()) + ((' · FAIL 요소: ' + '; '.join(f"{o.get('display', '')[:30]} — {CLEAN(o.get('why') or '')[:80]}" for o in bad[:4])) if bad else '') + ('' if w not in ('NOT_RUN', 'NOPATH', 'TODO') else ' (미실행 요소가 남아 미검증)')
        d['agg'] = [o['key'] for o in pool][:40]
    # 대조표가 '제외/해당없음' 으로 결정한 AS-IS 동작(예: EditButton 토글 어포던스 미이식) — 그 메서드 문장의 원장 ASIS 행은 검사 대상 아님(NA, 대조표 사유 인용)
    excl_rows = [r for r in rmap.values() if r.get('src') == 'FE 대조표' and is_excl(r)]
    for d in inst.values():
        if d['et'] != 'LEDGER' or d['result'] not in ('NOT_RUN', 'NOPATH', 'TODO'): continue
        meth = ''
        for h in d['hits']:
            m = re.search(r'원장 (V-[0-9a-f]+)', h[1])
            if m:
                x = next((y for y in led if y['row_id'] == m.group(1)), None)
                if x: meth = (re.search(r'\.(\w+)\s*$', x.get('asis_ref', '').split('·')[0].strip()) or [None, ''])[1] or meth
        if not meth: continue
        hit = next((r for r in excl_rows if re.search(r'(?<![A-Za-z0-9_])' + re.escape(meth) + r'(?![A-Za-z0-9_])', r['text'])), None)
        if hit: d['result'], d['why'] = 'NA', f"검사 대상 아님 — 대조표 {hit['id']} 가 {meth} 를 '{hit['status']}'(사유: {(hit.get('why') or hit['text'])[:90]})"
    # 최종 스윕 — 검증 엔진(@trace)이 이미 돌았는데(원장에 E2E @trace 판정 존재) 결과가 없는 trace 대상 = 엔진이 처리하지 못한 유형 → 사유 있는 판정필요(NOT_RUN 으로 남기지 않는다)
    engine_ran = any((x.get('tobe_ref') or '').startswith('E2E @trace') for x in trace_led.values())
    for d in inst.values():
        if d['result'] != 'NOT_RUN' or not engine_ran: continue
        df = DEFS.get(d['check'], {})
        if 'trace' in (df.get('runner') or '') and not any(h[1].startswith('원장 ') for h in d['hits']):
            d['result'], d['why'] = 'REVIEW', f"검증 엔진이 실행됐으나 이 대상({d['et']} {d['name'][:30]})을 판정하지 못함 — {df.get('how', '')[:60]} 시나리오 수동 확인 또는 엔진 확장"

    # ── 행 판정 ──
    out = []
    for r in rows:
        ks = links[r['id']]; rs = [inst[k]['result'] for k in ks]
        if re.match(r'^미구현', r['status']): v = '미구현'
        elif r.get('dead') and all(x == 'NA' for x in rs): v = '해당없음'  # 실행되지 않는 AS-IS 메서드 문장(asis_live) — 사유는 summary 에
        elif 'FAIL' in rs: v = 'FAIL'
        elif rs and all(x in ('PASS', 'NA') for x in rs): v = '해당없음' if is_excl(r) else '검증완료'  # 해당없음 = 사유 근거 검사(X-REASON) PASS
        else: v = '미검증'
        cnt = collections.Counter(rs)
        out.append({'menu_id': MENU, 'source': r['src'], 'section': r['section'][:60], 'row_id': r['id'], 'line': r['line'], 'status': r['status'], 'verdict': v,
                    'checks': ' '.join(f"{inst[k]['check']}={inst[k]['result']}" for k in ks)[:600], 'result_counts': ' '.join(f'{k}:{n}' for k, n in cnt.most_common()),
                    'instances': ' '.join(ks)[:600], 'summary': CLEAN(((f"[실행 안 됨] {r['dead'][:120]} · " if r.get('dead') else '') + (r.get('detail') or r['text']))[:340])})
    od = os.path.join(DOC, 'verify', MENU); os.makedirs(od, exist_ok=True)
    if a.to_ledger: to_ledger(inst, od, rmap)
    wcsv(os.path.join(od, 'mapping_trace.csv'), out)
    wcsv(os.path.join(od, 'mapping_trace_checks.csv'), [{'row_id': rid, 'source': rmap[rid]['src'], 'check': inst[k]['check'], 'instance': k, 'result': inst[k]['result']} for rid, ks in links.items() for k in ks])
    icols = ['key', 'trace_row', 'check', 'layer', 'et', 'name', 'display', 'impl', 'result', 'why', 'rows', 'cs']
    wcsv(os.path.join(od, 'mapping_trace_instances.csv'), [{'key': d['key'], 'trace_row': trace_id(d['key']), 'check': d['check'], 'layer': d['layer'], 'et': d['et'], 'name': d['name'], 'display': d['display'],
                                                         'impl': DEFS.get(d['check'], {}).get('impl', ''), 'result': d['result'], 'why': CLEAN(d['why']), 'rows': len(d['rows']), 'cs': ' '.join(dict.fromkeys(d['cs']))[:300]} for d in inst.values()], icols)
    summarize(out, inst, od, asis, page, mpath, len(mrows), len(acts_rows))
    return 0


def trace_id(key):
    return 'T-' + hashlib.md5(f'{MENU}|{key}'.encode('utf-8')).hexdigest()[:8]


def wcsv(p, rows, cols=None):
    cols = cols or (list(rows[0].keys()) if rows else ['row_id'])
    with open(p, 'w', encoding='utf-8-sig', newline='') as fp:
        w = csv.DictWriter(fp, fieldnames=cols); w.writeheader(); [w.writerow(x) for x in rows]


FAM = {'GEN': 'G', 'DESIGN': 'H', 'COMBO': 'B', 'CASCADE': 'C', 'EDIT': 'D', 'CRUD': 'F', 'POPUP': 'M', 'COMMON': 'K', 'AUTH': 'J', 'DB': 'F'}
AXIS = {'A': '3', 'B': '3', 'C': '2', 'D': '4', 'E': '4', 'F': '4', 'G': '3', 'H': '1', 'I': '1', 'J': '5', 'K': '3', 'L': '3', 'M': '4', 'N': '2'}


def msg_mapper():
    """AS-IS 메시지 ID → (TO-BE ID, 문구) — impl_engine.msg_mapper 와 같은 규칙(문구 일치)"""
    try:
        sys.path.insert(0, HERE); from impl_engine import msg_mapper as _mm; return _mm()
    except Exception:
        return lambda mid: ('', '')


RX_ECOL = re.compile(r'e\.Column\s*==\s*\w+\.GetColumnIndex\(\s*Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])')
RX_ICOL = re.compile(r'\b\w+\s*==\s*\w+\.GetColumnIndex\(\s*Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])')


def cascade_src(r, rmap, depth=0):
    """연쇄 문장의 원천 컬럼 — ① guard 체인 가장 안쪽 'e.Column == …DefColumns.X'('else of' 제외) ② 'i == GetColumnIndex(X)' ③ guard 의 str 변수를 같은 메서드에서 GetText/GetValue(X) 로 세팅
       ④ 이 메서드를 CALL_LOCAL 로 부르는 호출자의 guard(SetCityCode 처럼 핸들러에서 호출되는 보조 메서드) — _verify.spec resolveSrc 와 같은 규칙"""
    segs = [s.strip() for s in (r.get('guard') or '').split('▸')]
    inner = [s for s in segs if 'e.Column' in s and not s.startswith('else of')]
    m = RX_ECOL.search(inner[-1]) if inner else None
    if m: return m.group(1)
    m = RX_ICOL.search(' '.join(s for s in segs if not s.startswith('else of')))
    if m: return m.group(1)
    same = [x for x in rmap.values() if x.get('src') == 'AS-IS 액션' and x.get('kind') != 'ENTRY' and x.get('cls') == r.get('cls') and x.get('meth') == r.get('meth')]
    for v in set(re.findall(r'\bstr[A-Z_][A-Za-z0-9_]*\b', r.get('guard') or '')):
        for x in same:
            if re.match(r'^' + re.escape(v) + r'\s*=', x.get('raw', '')) and re.search(r'Def[A-Z]\w*\.', x.get('raw', '')):  # 2026-11-17: DefColumns 고정 → Def* 클래스 전부(SCP0111 DefMain)
                m = re.search(r'Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', x['raw'])
                if m: return m.group(1)
    if depth < 2:
        callers = [x for x in rmap.values() if x.get('src') == 'AS-IS 액션' and x.get('kind') == 'CALL_LOCAL' and x.get('cls') == r.get('cls') and re.match(r'^' + re.escape(r.get('meth', '')) + r'\s*\(', x.get('raw', ''))]
        for x in callers:
            s = cascade_src(x, rmap, depth + 1)
            if s: return s
    return ''


def combo_applicable(et, name, cell_type, combo_targets, grid_cols=None):
    """콤보 검사(B1·B2·B3·B4)가 이 대상에 해당하는가 → (True|False|None, 근거). None = 사실 부족(판정 안 함). T271
    cell_type = cell_rules.csv 의 그 컬럼 셀 유형('' = 사실 없음) · combo_targets = combo_src.csv 의 target 집합"""
    nm = (name or '').split(' / ')[0].strip()
    if nm in combo_targets:
        return True, 'combo_src.csv 에 AS-IS 콤보 원천 있음'
    if et in ('COL', 'PCOL'):
        ct = (cell_type or '').upper()
        # 2026-11-18 미검증 해소(SCP0096 COLUMN_NAME·DAY_CODE B3·B4 '실행 경로 없음'): AS-IS 그리드 컬럼(grid_effective)도 셀 규칙도 콤보 원천도 없는 이름 = 데이터 테이블 컬럼(GetDayOfWeek 의 dt.Select 등) — 콤보 아님
        if not ct and grid_cols and nm not in grid_cols and not re.match(r'^(<DYNAMIC|[A-Z]{1,2}_?[0-9]{6,8}$)', nm):  # 사실 파일이 비었거나 동적 칸이면 판정 안 함
            return False, f"AS-IS 그리드 컬럼 아님(grid_effective.csv {len(grid_cols)}개·cell_rules.csv 에 없음) · combo_src.csv 에 콤보 원천 없음 — 데이터 테이블 컬럼"
        if not ct:
            return None, ''
        if 'COMBO' in ct:
            return True, f'cell_rules.csv 셀 유형 {cell_type}'
        return False, f"AS-IS 셀 유형 {cell_type}(cell_rules.csv) · combo_src.csv 에 콤보 원천 없음"
    if et == 'COND':
        if re.match(r'(drp|dtp|dte|chk|txt|rdo|rb|lbl|btn|spn|num)[A-Z_]', nm):
            return False, f"AS-IS 조회조건 컨트롤 {nm} = 콤보류 아님(이름 접두) · combo_src.csv 에 콤보 원천 없음"
        return None, ''
    return None, ''


_SP_UNUSED = None
_SQL_CALLED = None


def _sp_unused(name):
    """2026-11-18: 짝 표 source=unused(AS-IS 결과 미사용) 인 이 화면 AS-IS SP 면 그 note · 아니면 ''"""
    global _SP_UNUSED
    if _SP_UNUSED is None:
        _SP_UNUSED = {(r.get('asis_sp') or '').upper(): r.get('note') or '' for r in rdcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'sp_pair.csv'))
                      if (r.get('menu_id') or '').upper() == MENU.upper() and r.get('source') == 'unused'}
    return _SP_UNUSED.get((name or '').split('.')[-1].upper(), '')


def _sp_other_menu(d):
    """2026-11-18: 추적 요소 SP 의 배선(callProc)이 모두 다른 메뉴이고 이번 실행 호출 기록(sqllog_calls.json)에 없으면 그 메뉴 목록 · 아니면 ''"""
    global _SQL_CALLED
    try:
        pm, _via = resolve_call_proc(d.get('name') or '')  # F4·A6 조건 생성과 같은 배선 해석
    except Exception:
        pm = []
    menus = sorted({(r.get('menu_id') or '').upper() for r in pm if (r.get('menu_id') or '')})
    if not menus or MENU.upper() in menus:
        return ''
    if _SQL_CALLED is None:
        try:
            _SQL_CALLED = {str(c.get('proc') or '').upper() for c in (json.load(open(os.path.join(ROOT, 'Doc', 'verify', MENU, 'sqllog_calls.json'), encoding='utf-8')).get('calls') or [])}
        except (OSError, ValueError):
            _SQL_CALLED = None
    if not _SQL_CALLED or (d.get('name') or '').upper() in _SQL_CALLED:
        return ''
    return ','.join(menus)


_SP_PAIR = None


def sp_pair_tobe(asis_sp, rows=None, menu=None):
    """짝 표(tools/Harness/rules/sp_pair.csv)에서 AS-IS SP 의 TO-BE PROC — 이 화면 행 우선 · 없으면 다른 화면의 같은 AS-IS SP 가 모두 같은 TO-BE 를 가리킬 때만. 없으면 ''. T273"""
    global _SP_PAIR
    if rows is None:
        if _SP_PAIR is None:
            _SP_PAIR = rdcsv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'sp_pair.csv'))
        rows = _SP_PAIR
    menu = (menu if menu is not None else MENU).upper()
    nm = (asis_sp or '').split('.')[-1].upper()
    mine = [r['tobe_proc'] for r in rows if (r.get('asis_sp') or '').upper() == nm and (r.get('menu_id') or '').upper() == menu and r.get('tobe_proc')]
    if mine:
        return mine[0]
    oth = {r['tobe_proc'] for r in rows if (r.get('asis_sp') or '').upper() == nm and r.get('tobe_proc')}
    return oth.pop() if len(oth) == 1 else ''


def a6_measured_wins(hits):
    """A6 증거 목록 → 문장 대조 FAIL 을 실측 PASS 로 덮은 새 목록(조건이 안 맞으면 그대로). T291
    조건: '실측 순서대조 PASS 공통 N행'(N ≥ 2)이 있고 '실측 순서대조 DIFF' 가 없다."""
    ok = [h for h in hits if h[1].startswith('실측 순서대조 PASS')]
    if not ok or any(h[1].startswith('실측 순서대조 DIFF') for h in hits):
        return hits
    n = max([int(m.group(1)) for h in ok for m in [re.search(r'공통 (\d+)행', h[1])] if m] or [0])
    if n < 2:
        return hits
    out = []
    for res, src in hits:
        if res == 'FAIL' and src.startswith('정렬대조 FAIL'):
            out.append(('PASS', f"[문장 대조는 다름 — 실측 순서 일치(공통 {n}행)로 판정] {src}"))
        else:
            out.append((res, src))
    return out


# 2026-11-20 T480(SCP0028 G5 3행, H6 3행, M4 5행 'AI 검토 검사기오판'): FE 대조표 '팝업' 행(EVT_POPUP 낱말 일치)에 적힌 요소 이름만 보고 G5, H6, M4 를 붙였다.
#   팝업 클래스 안 같은 이름 컨트롤(clbFromSite, clbToSite), 저장 인자로만 쓰는 숨김 컬럼, 팝업을 열고 재조회만 하는 버튼까지 대상이 됐고 asis_ref 에 팝업 클래스 줄이 들어갔다.
#   AS-IS 메인 클래스 사실(actions.csv, events.csv, controls.csv, popup_args.csv, 속성 getter 원문)로 요소의 팝업 연결을 확인한다.
#   연결 없음이 사실로 확인될 때만 NA. 재료가 없거나 팝업 클래스에만 선언된 요소, 컬럼 조건 없이 셀 팝업이 열리는 화면은 None(종전 동작)
_RX_FW_FORM = re.compile(r'^(GSCM\.Windows\.Forms\.|System\.Windows\.Forms\.)|(^|\.)(ProgressForm|MessageBox)$')
_RX_GRID_EV = re.compile(r'Cell|ButtonClicked|EditMode|EditChange|LeaveCell', re.I)
_RX_DATA_WRITE = re.compile(r'\b(SetValue|SetText)\s*\(|\bdr\w*\s*\[|\.Rows\s*\[[^\]]*\]\s*\[[^\]]*\]\s*=|\.Cells\s*\[')
_RX_ECOL_DEF = re.compile(r'e\.Column\s*==\s*\w+\.GetColumnIndex\(\s*Def[A-Z]\w*\.([A-Z0-9_]+)\s*\)')
_RX_POP_ARGS = re.compile(r'(?:\bForm_Load|\bInit\w*|\bnew\s+[A-Za-z_][\w.]*)\s*\(([^;]*)\)')
_RX_IDENT = re.compile(r'[A-Za-z_]\w*')


def popup_linkage(check, et, name, acts, main_cls, events, ctl_decl=None, popup_args=(), trigger_cols=(), prop_get=None):
    """T480: AS-IS 사실로 본 요소의 팝업 연결 → (상태, 근거, AS-IS 위치).
    상태 True = 연결 있음, False = 연결 없음(근거 문장 있음), None = 판단 재료 없음(종전 동작 유지).
    acts = {(클래스, 메서드): [actions.csv 행]}, events = 현행 events.csv 행, ctl_decl = {컨트롤: [controls.csv 행(전 클래스)]},
    popup_args = popup_args.csv AS-IS 행, prop_get = {속성 이름: getter 원문}(메인 클래스)"""
    meths = {m: rs for (c, m), rs in (acts or {}).items() if c == main_cls and rs}
    if not meths or et not in ('COND', 'COL', 'BTN') or check not in ('G5', 'H6', 'M4'):
        return None, '', ''
    ctl_decl = ctl_decl or {}; prop_get = prop_get or {}
    fb = os.path.basename((next(iter(meths.values()))[0].get('file') or '').replace(chr(92), '/'))
    wb = lambda t: re.compile(r'(?<![A-Za-z0-9_])' + re.escape(t) + r'(?![A-Za-z0-9_])')
    if et in ('COND', 'BTN'):
        decl = ctl_decl.get(name) or []
        if decl and not any(x.get('class') == main_cls for x in decl):
            return None, f"{name} 은 팝업 클래스({decl[0].get('class', '')}) 요소", ''   # 팝업 안 요소는 그 팝업 기준 검사(종전 동작)

    def pop_rows(rs):
        out = []
        for r in rs:
            if r.get('kind') != 'POPUP': continue
            m = re.search(r'new\s+([A-Za-z_][\w.]*)\s*\(', r.get('raw') or '')
            if (m and not _RX_FW_FORM.search(m.group(1))) or (not m and re.search(r'\.(ShowDialog|Form_Load)\s*\(', r.get('raw') or '')): out.append(r)
        return out
    direct = {m: v for m, v in ((m, pop_rows(rs)) for m, rs in meths.items()) if v}
    callees = {m: [(r.get('target') or '', r.get('value') or '') for r in rs if r.get('kind') == 'CALL_LOCAL'] for m, rs in meths.items()}

    def reach(m):
        seen, stack = set(), [(m, 0)]
        while stack:
            x, dp = stack.pop()
            if x in seen or x not in meths or dp > 4: continue
            seen.add(x); stack += [(t, dp + 1) for t, _ in callees.get(x, [])]
        return seen
    reach_of = {m: reach(m) for m in meths}
    ctx = {m for m in meths if reach_of[m] & set(direct)}   # 팝업을 열거나 팝업 여는 메서드를 부르는 메서드
    where = lambda ms: ', '.join(f"{x}({fb}:{direct[x][0].get('line', '')})" for x in sorted(ms) if x in direct)[:220]
    opened = where(direct) or '없음'

    def popname(ms):
        out = []
        for x in sorted(ms):
            if x not in direct: continue
            cl = re.findall(r'new\s+([A-Za-z_][\w.]*)', ' '.join(r.get('raw') or '' for r in meths[x])) or [x]
            out.append(f"{cl[0].split('.')[-1]}({fb}:{direct[x][0].get('line', '')})")
        return ', '.join(out)[:220]

    def handlers(ctl):
        hs = {(e.get('handler') or '').strip() for e in events if (e.get('op') or '+=') == '+=' and re.sub(r'^this\.', '', e.get('target') or '').split('.')[0] == ctl}
        hs |= {m for m in meths if m.startswith(ctl + '_')}
        return sorted(h for h in hs if h)

    def arg_closure():
        """팝업 인자(Form_Load, Init, new 팝업(…))에 쓰인 식별자 + 그 값의 출처(지역 변수 대입, 메인 메서드 본문, 속성 getter) 3단계"""
        rows_ctx = [r for m in ctx for r in meths[m]]
        seen = set()
        for m in direct:
            for r in meths[m]:
                for am in _RX_POP_ARGS.finditer(r.get('raw') or ''): seen |= set(_RX_IDENT.findall(am.group(1)))
        assigns = collections.defaultdict(list)
        for rs in meths.values():
            for r in rs:
                mm = re.match(r'^\s*(?:[\w<>\[\],.]+\s+)?(?:this\.)?(\w+)\s*=(?!=)\s*(.+)$', r.get('raw') or '')
                if mm: assigns[mm.group(1)].append(mm.group(2))
        for r in rows_ctx:
            mm = re.match(r'^\s*(?:[\w<>\[\],.]+\s+)?(\w+)\s*=(?!=)\s*(.+)$', r.get('raw') or '')
            if mm: assigns[mm.group(1)].append(mm.group(2))
        front = set(seen)
        for _ in range(4):
            nxt = set()
            for t in front:
                for rhs in assigns.get(t, []): nxt |= set(_RX_IDENT.findall(rhs))
                if t in prop_get: nxt |= set(_RX_IDENT.findall(prop_get[t]))
                if t in meths and t not in direct: nxt |= {w for r in meths[t] for w in _RX_IDENT.findall(r.get('raw') or '')}
            front = nxt - seen; seen |= nxt
            if not front: break
        return seen

    def chain_writes(h):
        """h 와 h 가 닿는 팝업 여는 메서드의 값 대입 문장 + 팝업 반환값(팝업 변수, 그 값을 받은 변수)을 인자로 받는 화면 메서드의 값 대입 문장"""
        ch = reach_of.get(h, set()); ops = [m for m in ch if m in direct]
        pv = {mm.group(1) for m in ops for r in direct[m] for mm in re.finditer(r'(\w+)\.(?:ShowDialog|Form_Load)\s*\(', r.get('raw') or '')}
        pv |= {mm.group(1).split('.')[-1] for m in ops for r in direct[m] for mm in re.finditer(r'new\s+([A-Za-z_][\w.]*)\s*\(', r.get('raw') or '')}
        tn = set(pv)
        for _ in range(3):
            for m in ch:
                for r in meths[m]:
                    mm = re.match(r'^\s*(?:[\w<>\[\],.]+\s+)?(\w+)\s*=(?!=)\s*(.+)$', r.get('raw') or '')
                    if mm and any(wb(t).search(mm.group(2)) for t in tn): tn.add(mm.group(1))
        cnt = {h} | set(ops); stack = list(cnt)
        while stack:
            m = stack.pop()
            for t, v in callees.get(m, []):
                if t in meths and t not in cnt and (any(wb(x).search(v) for x in tn) or any(wb(x).search(' '.join(r.get('raw') or '' for r in meths[t])) for x in pv)):
                    cnt.add(t); stack.append(t)
        w = [(m, r) for m in sorted(cnt) for r in meths[m] if r.get('kind') in ('VALUE_SET', 'GRID_SET') or (r.get('kind') == 'DATA_OP' and _RX_DATA_WRITE.search(r.get('raw') or ''))]
        return w, sorted(cnt - {h} - set(ops)), ops

    def grid_cols(m, depth=0):
        """셀 이벤트 m 이 팝업을 여는 컬럼 → (컬럼 집합, 컬럼을 못 정함). guard 가장 안쪽 e.Column 조건이 '==' 일 때만 컬럼으로 본다"""
        cols, unk = set(), False
        for r in meths.get(m, []):
            if not (r in direct.get(m, []) or (r.get('kind') == 'CALL_LOCAL' and (r.get('target') or '') in ctx)): continue
            segs = [s for s in re.split(r'\s*▸\s*', r.get('guard') or '') if 'e.Column' in s]
            if segs:
                s = segs[-1]
                cs = set(_RX_ECOL_DEF.findall(s))
                if s.strip().startswith('else of') or '!=' in s or '…' in s or not cs: unk = True; continue
                cols |= cs
            elif r.get('kind') == 'CALL_LOCAL' and depth < 3:
                c2, u2 = grid_cols(r.get('target') or '', depth + 1); cols |= c2; unk = unk or u2 or not c2
            else:
                unk = True
        return cols, unk

    if et == 'COND':
        hs = handlers(name)
        op = [h for h in hs if h in ctx]
        if op: return True, f"{name} 이벤트 처리 {op[0]} 가 팝업을 엶", ''
        refs = sorted(m for m in ctx if any(wb(name).search(r.get('raw') or '') for r in meths[m]))
        if refs: return True, f"팝업 여는 메서드 {refs[0]} 본문이 {name} 을 읽거나 씀", ''
        if name in arg_closure(): return True, f"{name} 값이 팝업 인자로 넘어감", ''
        pa = [x for x in popup_args if wb(name).search(f"{x.get('asis_source', '')} {x.get('asis_arg', '')}")]
        if pa: return True, f"popup_args.csv AS-IS {pa[0].get('asis_ref', '')}", ''
        dc = next((x for x in ctl_decl.get(name) or [] if x.get('class') == main_cls), None)
        if not dc: return None, f"{name} 컨트롤 선언 미확인(controls.csv)", ''
        dpos = f"{os.path.basename((dc.get('file') or '').replace(chr(92), '/'))}:{dc.get('line', '')}"
        why = (f"검사 대상 아님: AS-IS 팝업 연결 없음. {name}({(dc.get('type') or '').split('.')[-1]}, {dpos}) 이벤트 처리 {', '.join(hs) or '0건'}(events.csv), "
               f"메인 클래스 팝업 여는 메서드 {opened} 본문과 팝업 인자 출처에 {name} 0건, popup_args.csv AS-IS 행 0건")
        return False, why, f"{dpos} {name}, 팝업 여는 메서드 {opened}"[:200]

    if et == 'COL':
        if name in set(trigger_cols): return True, f"{name} 셀 이벤트가 팝업을 엶(guard e.Column == {name})", ''
        if check == 'G5':
            pa = [x for x in popup_args if wb(name).search(f"{x.get('asis_source', '')} {x.get('asis_arg', '')}")]
            if pa: return True, f"popup_args.csv AS-IS {pa[0].get('asis_ref', '')}", ''
        grid_h = sorted({(e.get('handler') or '').strip() for e in events if (e.get('handler') or '').strip() in ctx and _RX_GRID_EV.search(f"{e.get('event', '')} {e.get('handler', '')}")})
        gcols = set()
        for h in grid_h:
            cs, unk = grid_cols(h)
            if unk: return None, f"셀 이벤트 {h} 가 팝업을 여는 컬럼을 guard 로 못 정함", ''
            gcols |= cs
        if name in gcols: return True, f"{name} 셀 이벤트가 팝업을 엶", ''
        if check == 'M4':
            ws = [wr for h in sorted(ctx) for wr in chain_writes(h)[0]]
            if any(wb(name).search(r.get('raw') or '') for _, r in ws): return True, f"팝업 뒤 {name} 값 대입", ''
            if any(r.get('kind') != 'VALUE_SET' and not re.search(r'Def[A-Z]\w*\.\w+|"[A-Z0-9_]+"', r.get('raw') or '') for _, r in ws):
                return None, '팝업 뒤 셀 대입 문장의 컬럼을 못 읽음', ''
        why = (f"검사 대상 아님: AS-IS 팝업 연결 없음. {name} 칸에서 팝업을 여는 셀 이벤트 0건(셀 이벤트 처리 {', '.join(grid_h) or '0건'}, 팝업을 여는 컬럼 {', '.join(sorted(gcols)) or '없음'}, 메인 클래스 팝업 여는 메서드 {opened})"
               + (f", 팝업 뒤 {name} 값 대입 0건" if check == 'M4' else '') + (", popup_args.csv AS-IS 행 0건" if check == 'G5' else ''))
        return False, why, f"{fb} {name}, 팝업 여는 메서드 {opened}"[:200]

    # BTN
    hs = handlers(name)
    if not hs: return None, f"{name} 클릭 처리 미확인(events.csv)", ''
    op = [h for h in hs if h in ctx]
    if not op:
        why = f"검사 대상 아님: AS-IS 팝업 연결 없음. {name} 클릭 처리 {', '.join(hs)} 와 그 호출 메서드에 팝업 열기 0건(메인 클래스 팝업 여는 메서드 {opened})"
        return False, why, f"{fb} {', '.join(hs)}"[:200]
    if check != 'M4': return True, f"{name} 클릭 처리 {op[0]} 가 팝업을 엶", ''
    res = [(h, chain_writes(h)) for h in op]
    if any(w for _, (w, _, _) in res): return True, f"{name} 팝업 뒤 값 대입", ''
    for h in op:   # 팝업이 화면, 그리드를 받아 직접 채우면 이 문장들로는 판단 못 함
        for m in reach_of[h] & set(direct):
            for r in meths[m]:
                for am in _RX_POP_ARGS.finditer(r.get('raw') or ''):
                    if re.search(r'\bthis\b|\bsi[A-Z]\w*|\bspd[A-Z]\w*|\bgrd[A-Z]\w*|\b[sS]heet\w*', am.group(1)):
                        return None, f"팝업 인자로 화면, 그리드를 넘김({m} {fb}:{r.get('line', '')})", ''
    h0, (_, passed, ops) = res[0]
    why = (f"검사 대상 아님: AS-IS 팝업 선택값 반영 없음. {name} 클릭 처리 {h0} 가 팝업 {popname(ops)} 을 연 뒤 셀, 컨트롤 값 대입(VALUE_SET, GRID_SET) 0건"
           + (f", 팝업 반환값은 {', '.join(passed)} 호출 인자로만 씀(재조회)" if passed else ''))
    return False, why, f"{fb} {h0}, 팝업 {popname(ops)}"[:200]


def m4_popups(acts, main_cls):
    """AS-IS 팝업 핸들러 → [{handler, trigger, targets, popup}]. 트리거 = 팝업 문장(kind=POPUP) guard 의 가장 안쪽 'e.Column == …DefColumns.X'. T307
    팝업 guard 에 컬럼 조건이 없으면 그 팝업은 내지 않는다(종전: 핸들러의 첫 e.Column 조건 = 다른 분기의 컬럼을 집었다)."""
    pop = []
    for h in sorted({x['method'] for x in acts if x['class'] == main_cls and x['kind'] == 'POPUP'}):
        own = [y for y in acts if y['method'] == h]
        calls = {y['target'] for y in own if y['kind'] == 'CALL_LOCAL'}
        body = own + [y for y in acts if y['method'] in calls]
        tg = sorted({(m.group(1) or m.group(2)) for y in body if y['kind'] in ('GRID_SET', 'DATA_OP') for m in re.finditer(r'(?:SetValue|SetText)\([^;]*?Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])|dr\[Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', y['raw'])})
        seen = set()
        for y in own:
            if y['kind'] != 'POPUP':
                continue
            segs = [z for z in re.split(r'\s*▸\s*', y.get('guard') or '') if not z.strip().startswith('else of')]   # T309: else 조각의 컬럼은 이 팝업의 조건이 아니다
            ms = RX_ECOL.findall(' ▸ '.join(segs))
            if not ms or ms[-1] in seen:
                continue
            seen.add(ms[-1])
            new_row = any(re.search(r'==\s*"I"|==\s*(?:\w+\.)*FlagI\b', z) for z in segs)   # T309: 신규 행에서만 열리는 팝업
            pop.append({'handler': h, 'trigger': ms[-1], **({'newRow': True} if new_row else {}), 'targets': tg[:30], 'popup': y['target'] if 'new ' in (y.get('target') or '') else next((z['target'] for z in body if z['kind'] == 'POPUP' and 'new ' in z['target']), '')})
    return pop


def golden_zero_side(asis_rows, tobe_rows):
    """차등 검증 행 수에서 한쪽만 0행인 쪽 → 'TOBE' | 'ASIS' | ''. T297"""
    if asis_rows < 0 or tobe_rows < 0:
        return ''
    if tobe_rows == 0 and asis_rows > 0:
        return 'TOBE'
    if asis_rows == 0 and tobe_rows > 0:
        return 'ASIS'
    return ''


RX_OPFAIL = re.compile(r'Test timeout of|TimeoutError|Timeout \d+ms exceeded|has been closed|마커 행 저장|재조회 후 신규 행|마커 행 정리|SAVE call-proc 없음')


def test_status_for(kind, stres, errors, desc):
    """E2E 테스트 전체 상태를 화면 단위 검사 결과로 옮길 때, 시험 조작이 성립하지 않은 FAIL 은 ERROR(미검증)로 돌린다. T296"""
    if stres != 'FAIL':
        return stres
    if kind == 'crud':
        return 'ERROR' if re.search(r'inserted=N|Insert 후 행 증가 없음|예외:', desc or '') else 'FAIL'
    errs = [e.strip() for e in (errors or '').split('||') if e.strip()]
    if errs and all(RX_OPFAIL.search(e) for e in errs):
        return 'ERROR'
    return 'FAIL'


def col_of_target(target):
    """원장 COLUMN 행의 대상 '<시트>.<컬럼> (<라벨>)' → (컬럼, 라벨) | None. 컬럼 이름은 대소문자 섞임 허용. T295"""
    m = re.match(r'^[^.]+\.([A-Za-z0-9_]+)(?![A-Za-z0-9_.])(?:\s*\((.*?)\*?\))?', target or '')
    return (m.group(1), (m.group(2) or '').rstrip('*')) if m else None


def raw_browser_dialog(src):
    """FE 소스 한 파일에 브라우저 전역 alert/confirm 직접 호출이 있는가. 주석은 걷어내고, 파일이 alert/confirm 을 지역 이름으로 선언·구조분해·인자로 받으면 그 이름의 호출은 제외. T294"""
    s = re.sub(r'/\*.*?\*/', ' ', src or '', flags=re.S)
    s = '\n'.join(re.sub(r'(?<![:\'"`])//.*$', '', ln) for ln in s.split('\n'))
    if re.search(r'window\.(?:alert|confirm)\s*\(', s):
        return True
    local = set()
    for m in re.finditer(r'(?:const|let|var|function)\s+(alert|confirm)\b|[{,]\s*(alert|confirm)\s*(?=[,}:=])|\(\s*(?:[\w$]+\s*(?::[^,)]*)?,\s*)*(alert|confirm)\s*(?=[:,)])', s):
        local.add(m.group(1) or m.group(2) or m.group(3))
    for m in re.finditer(r'(?<![\w.$])(alert|confirm)\s*\(', s):
        if m.group(1) not in local:
            return True
    return False


def edit_expect_for(check, col, picked, legacy):
    """검사 조건에 실을 편집 기대 — D1 만 새 선택(pick_edit_expect), 그 밖은 종전 값(조건 해시 보존 · 그 검사들은 이 값을 읽지 않는다). T289 보정"""
    return (picked if check == 'D1' else legacy).get(col, {})


def pick_edit_expect(rows):
    """edit_expect.csv 행들 → {컬럼: 기대 행}. 주 시트(파일 첫 행의 sheet) 행을 우선하고, 그 안에서 new_row·existing_row 가 갈리면 그 칸을 'AMBIG' 으로 둔다. T289
    실제 파일은 같은 컬럼이 컨트롤별(control '' = 전체 합침 · siMain · siSub …)로 여러 행이고 sheet 값은 모두 같다 → 컨트롤마다 기대가 다른 컬럼은 AMBIG 이 된다
    (추적 검사는 화면에 보이는 그리드 하나를 재므로 어느 컨트롤의 기대인지 정할 수 없다 — 컨트롤별 판정은 정합검증(@verify) COLUMN 행이 한다)."""
    if not rows:
        return {}
    main = (rows[0].get('sheet') or '')
    by = {}
    for r in rows:
        by.setdefault(r.get('column') or '', []).append(r)
    out = {}
    for col, rs in by.items():
        if not col:
            continue
        pick = [r for r in rs if (r.get('sheet') or '') == main] or rs
        base = dict(pick[0])
        for k in ('new_row', 'existing_row'):
            vals = {(r.get(k) or '') for r in pick}
            if len(vals) > 1:
                base[k] = 'AMBIG'
                base['ambiguous'] = ((base.get('ambiguous') or '') + f" {k} 값이 행마다 다름({'/'.join(sorted(vals))})").strip()
        out[col] = base
    return out


def cr071_na(hits):
    """증거 목록에서 기준표 제외(TO-BE 룰 CR-071) '검사 대상 아님' 판정 문구를 찾는다 → 문구 | ''. T286"""
    for res, src in hits:
        if res == 'NA' and 'CR-071' in (src or '') and '검사 대상 아님' in (src or ''):
            return src
    return ''


def label_summary_hit(res, desc, aliases):
    """조회조건 라벨 요약 한 줄(일치 n / 누락 n: a, b / 제외 n: c(...); d(...))을 조건 하나에 귀속 → 'PASS' | 'FAIL' | None(이 요약으로 판정 안 함). T276"""
    if res == 'PASS':
        return 'PASS'
    if res != 'FAIL':
        return None
    m = re.search(r'누락 \d+:\s*(.*?)(?:\s*/\s*제외|$)', desc or '')
    if not m:
        return None
    key = lambda s: re.sub(r'[\s*]+', '', (s or '').lower())
    miss = {key(z) for z in m.group(1).split(',') if key(z)}
    return 'FAIL' if any(key(al) in miss for al in aliases) else None


def e4_scope(msgs, d):
    """E4 검사 단위(d)에 속한 AS-IS MESSAGE 문장만 남긴다(T261). MSG·ENTRY·COL·PCOL 은 호출부가 따로 거른다 — 여기선 그대로 돌려준다.
    LEDGER(원장 행 — 이름이 메시지 ID) = 그 ID 가 원문에 있는 문장 / COND(조회조건 컨트롤) = guard·원문이 그 컨트롤을 참조하는 문장 /
    ROW(대조표 행) = 그 행의 원문 위치(cs '파일:줄')와 같은 줄의 문장. 맞는 문장이 없으면 빈 목록(→ e4None = 이 대상에 AS-IS 메시지 없음)."""
    et = d.get('et'); name = (d.get('name') or '').split(' / ')[0].strip()
    if et == 'LEDGER':
        if re.fullmatch(r'MSG\d{3,}|[A-Z]{2,}\d{4,}', name):
            return [x for x in msgs if re.search(r'(?<![A-Z0-9])' + re.escape(name) + r'(?![0-9])', x.get('raw') or '')]
        return []
    if et == 'COND':
        if not re.fullmatch(r'[A-Za-z_]\w*', name):
            return []
        rx = re.compile(r'(?<![A-Za-z0-9_])' + re.escape(name) + r'(?![A-Za-z0-9_])')
        return [x for x in msgs if rx.search((x.get('guard') or '') + ' ' + (x.get('raw') or ''))]
    if et == 'ROW':
        lines = set()
        for c in d.get('cs') or []:
            m = re.search(r':(\d+)$', str(c))
            if m:
                lines.add(m.group(1))
        return [x for x in msgs if str(x.get('line') or '') in lines] if lines else []
    return msgs


def selftest():
    """판정 변이 입증 — python mapping_trace.py --selftest"""
    _m = [{'raw': 'GMessageBox("MSG00007", null)', 'guard': 'if (fps != null)', 'line': '2155'},
          {'raw': 'GMessageBox("MSG00098", null)', 'guard': 'if (drpPeriod.FromDate > drpPeriod.ToDate)', 'line': '300'},
          {'raw': 'GMessageBox("MSG000070", null)', 'guard': '', 'line': '9'}]
    ln = lambda r: [x['line'] for x in r]
    cases = [('LEDGER 메시지 ID = 그 문장만', ln(e4_scope(_m, {'et': 'LEDGER', 'name': 'MSG00098'})) == ['300']),
             ('LEDGER ID 앞부분만 같은 다른 ID 제외', ln(e4_scope(_m, {'et': 'LEDGER', 'name': 'MSG00007'})) == ['2155']),
             ('LEDGER 이름이 메시지 ID 가 아니면 0', e4_scope(_m, {'et': 'LEDGER', 'name': 'Period 필수'}) == []),
             ('COND = 그 컨트롤을 참조하는 문장만', ln(e4_scope(_m, {'et': 'COND', 'name': 'drpPeriod / Period'})) == ['300']),
             ('COND 참조 없음 = 0', e4_scope(_m, {'et': 'COND', 'name': 'chkSum'}) == []),
             ('ROW = 원문 줄이 같은 문장만', ln(e4_scope(_m, {'et': 'ROW', 'name': 'D00-2-014', 'cs': ['SSP0060_ShipmentPlan.cs:2155']})) == ['2155']),
             ('ROW 원문 위치 없음 = 0', e4_scope(_m, {'et': 'ROW', 'name': 'type-check / lint', 'cs': []}) == []),
             ('MSG·COL 은 그대로', len(e4_scope(_m, {'et': 'MSG', 'name': 'MSG00007'})) == 3)]
    ct_ = {'FCST_TYPE', 'clbResultType'}
    cases += [('T271 콤보 원천 있는 컬럼 = 대상', combo_applicable('COL', 'FCST_TYPE', 'TEXT', ct_)[0] is True),
              ('T271 셀 유형 COMBO = 대상', combo_applicable('COL', 'X', 'COMBO', ct_)[0] is True),
              ('T271 셀 유형 DATE·원천 없음 = 대상 아님', combo_applicable('COL', 'SHIPMENT_DATE', 'DATE', ct_)[0] is False),
              ('T271 셀 유형 사실 없음 = 판정 안 함', combo_applicable('COL', 'UNKNOWN_COL', '', ct_)[0] is None),
              ('T271 조회조건 기간 컨트롤 = 대상 아님', combo_applicable('COND', 'drpPeriod / Period', '', ct_)[0] is False),
              ('T271 조회조건 콤보 원천 있음 = 대상', combo_applicable('COND', 'clbResultType', '', ct_)[0] is True),
              ('T271 조회조건 cbo 접두·원천 없음 = 판정 안 함', combo_applicable('COND', 'cboPlanDate', '', ct_)[0] is None),
              ('T271 버튼 등 다른 대상 = 판정 안 함', combo_applicable('BTN', 'btnX', '', ct_)[0] is None)]
    pr_ = [{'menu_id': 'A', 'asis_sp': 'SP_X', 'tobe_proc': 'PKG_A.P_X'}, {'menu_id': 'B', 'asis_sp': 'SP_X', 'tobe_proc': 'PKG_B.P_X'}, {'menu_id': 'C', 'asis_sp': 'SP_Y', 'tobe_proc': ''},
           {'menu_id': 'B', 'asis_sp': 'SP_Z', 'tobe_proc': 'PKG_B.P_Z'}, {'menu_id': 'D', 'asis_sp': 'SP_Z', 'tobe_proc': 'PKG_B.P_Z'}]
    cases += [('T273 이 화면 짝 우선', sp_pair_tobe('SP_X', pr_, 'B') == 'PKG_B.P_X'),
              ('T273 다른 화면 짝이 갈리면 빈 값', sp_pair_tobe('SP_X', pr_, 'Z') == ''),
              ('T273 다른 화면 짝이 하나로 모이면 그 값', sp_pair_tobe('SP_Z', pr_, 'Z') == 'PKG_B.P_Z'),
              ('T273 짝이 비어 있으면 빈 값', sp_pair_tobe('SP_Y', pr_, 'C') == ''),
              ('T273 스키마 접두 무시', sp_pair_tobe('dbo.SP_Z', pr_, 'B') == 'PKG_B.P_Z')]
    ds_ = '펼침=true 일치 15 / 누락 2: Request No, Item Id / 제외 2: Date(dtDate: As-is 숨김); Change Type(cboChangeType: As-is 숨김)'
    cases += [('T276 누락 목록의 라벨 = FAIL', label_summary_hit('FAIL', ds_, ['txtItemId', 'Item Id', 'Item']) == 'FAIL'),
              ('T276 누락 목록에 없는 조건 = 판정 안 함', label_summary_hit('FAIL', ds_, ['clbDivision_ID', 'Div', 'Division']) is None),
              ('T276 제외 목록의 조건 = 판정 안 함', label_summary_hit('FAIL', ds_, ['dtDate', 'Date']) is None),
              ('T276 필수 표시 * 는 떼고 비교', label_summary_hit('FAIL', '펼침=false 일치 6 / 누락 1: Division*', ['clbDivision', 'Division']) == 'FAIL'),
              ('T276 요약 PASS = PASS', label_summary_hit('PASS', '펼침=false 일치 7 / 누락 0: ', ['x']) == 'PASS'),
              ('T276 누락 문구 없는 FAIL = 판정 안 함', label_summary_hit('FAIL', '요약 없음', ['x']) is None),
              ('T276 부분 문자열은 일치로 보지 않음', label_summary_hit('FAIL', '일치 1 / 누락 1: Item Id', ['Item']) is None)]
    cases += [('T286 CR-071 검사 대상 아님 문구 찾음', cr071_na([('FAIL', 'E2E smoke labels — 누락 라벨'), ('NA', "실측[T-1]: 조회조건 'resulttype' 은 기준표 대상이 아님 — TO-BE 룰 CR-071(기준표 정의 조건만) → 검사 대상 아님")]) != ''),
              ('T286 결과가 NA 가 아니면 찾지 않음(변이)', cr071_na([('FAIL', 'CR-071 검사 대상 아님 이라는 낱말만 있는 FAIL 증거')]) == ''),
              ('T286 CR-071 없는 해당없음은 찾지 않음', cr071_na([('NA', '검사 대상 아님 — 다른 사유')]) == ''),
              ('T286 증거 없음', cr071_na([]) == '')]
    ee_ = [{'column': 'A', 'new_row': 'N', 'existing_row': 'COND', 'sheet': 'Main'}, {'column': 'A', 'new_row': 'N', 'existing_row': 'COND', 'sheet': 'Main'},
           {'column': 'A', 'new_row': 'Y', 'existing_row': 'COND', 'sheet': 'Sub'}, {'column': 'B', 'new_row': 'Y', 'existing_row': 'N', 'sheet': 'Main'},
           {'column': 'B', 'new_row': 'N', 'existing_row': 'N', 'sheet': 'Main'}, {'column': 'C', 'new_row': 'Y', 'existing_row': 'Y', 'sheet': 'Sub'}]
    pe_ = pick_edit_expect(ee_)
    cases += [('T289 주 시트 행이 보조 시트 행을 이김(종전 = 마지막 행)', pe_['A']['new_row'] == 'N'),
              ('T289 같은 시트에서 값이 갈리면 AMBIG', pe_['B']['new_row'] == 'AMBIG' and pe_['B']['existing_row'] == 'N'),
              ('T289 주 시트 행이 없는 컬럼은 있는 행 사용', pe_['C']['new_row'] == 'Y'),
              ('T289 빈 파일', pick_edit_expect([]) == {})]
    h6_ = [('PASS', '원장 V-1 SP'), ('FAIL', "정렬대조 FAIL 1번째 키부터 다름: AS-IS ['SORT_ORDER_NO']"), ('PASS', '실측 순서대조 PASS 공통 452행(Doc/golden/X/Y.order.csv)')]
    cases += [('T291 실측 순서 일치면 문장 대조 FAIL 은 판정에서 빠짐', all(r != 'FAIL' for r, _ in a6_measured_wins(h6_))),
              ('T291 문구는 남는다', any('문장 대조는 다름' in s for _, s in a6_measured_wins(h6_))),
              ('T291 실측 DIFF 가 있으면 그대로(변이)', a6_measured_wins(h6_ + [('FAIL', '실측 순서대조 DIFF 공통 49행')]) == h6_ + [('FAIL', '실측 순서대조 DIFF 공통 49행')]),
              ('T291 실측 없으면 그대로', a6_measured_wins(h6_[:2]) == h6_[:2]),
              ('T291 공통 1행 실측은 근거로 쓰지 않음', a6_measured_wins([h6_[1], ('PASS', '실측 순서대조 PASS 공통 1행')])[0][0] == 'FAIL')]
    pk_ = {'A': {'new_row': 'AMBIG'}}; lg_ = {'A': {'new_row': 'Y'}}
    cases += [('T289b D1 은 새 선택', edit_expect_for('D1', 'A', pk_, lg_)['new_row'] == 'AMBIG'),
              ('T289b 다른 검사는 종전 값(조건 해시 보존)', edit_expect_for('H5', 'A', pk_, lg_)['new_row'] == 'Y' and edit_expect_for('A5', 'A', pk_, lg_)['new_row'] == 'Y'),
              ('T289b 없는 컬럼은 빈 값', edit_expect_for('D1', 'Z', pk_, lg_) == {})]
    cases += [('T294 전역 alert 호출 = 검출', raw_browser_dialog("if (x) { alert('저장 실패'); }") is True),
              ('T294 window.confirm = 검출', raw_browser_dialog("const { confirm } = useMsg(); if (window.confirm('삭제?')) go();") is True),
              ('T294 줄 주석 안의 낱말 = 검출 아님', raw_browser_dialog("// 합>999 면 0 리셋 + alert(차단).\nconst a = 1;") is False),
              ('T294 블록 주석 안의 낱말 = 검출 아님', raw_browser_dialog("/* confirm(취소) 시 원복 */ const a = 1;") is False),
              ('T294 구조분해한 도우미 호출 = 검출 아님', raw_browser_dialog("const { alert } = useScreenMessage();\nreturn alert(MSG.REQUIRED_FIELD, 'Line.');") is False),
              ('T294 선언한 도우미 호출 = 검출 아님', raw_browser_dialog("const alert = (id: string, d: string) => show(id, d);\nalert(MSG.X, 'y');") is False),
              ('T294 인자로 받은 도우미 호출 = 검출 아님', raw_browser_dialog("export const v = (rows: Row[], alert: Fn) => { return alert(MSG.X); };") is False),
              ('T294 alert 만 지역이면 전역 confirm 은 검출(변이)', raw_browser_dialog("const { alert } = useMsg(); if (confirm('x')) alert(MSG.X);") is True),
              ('T294 URL 의 // 는 주석이 아님', raw_browser_dialog("const u = 'http://a/b'; alert('x');") is True)]
    cases += [('T295 대소문자 섞인 컬럼 이름을 끝까지', col_of_target('Shipment Plan Detail.Expected_Shipping_Date (Expected Shipping Date)') == ('Expected_Shipping_Date', 'Expected Shipping Date')),
              ('T295 대문자 컬럼은 종전과 같음', col_of_target('BOD.DIVISION_ID (Div*)') == ('DIVISION_ID', 'Div')),
              ('T295 라벨 없는 대상', col_of_target('main.ITEM_ID') == ('ITEM_ID', '')),
              ('T295 점이 더 이어지는 대상은 컬럼으로 읽지 않음', col_of_target('Request Info.CAppSetting.StringAction (A)') is None),
              ('T295 한 글자로 자르지 않는다(변이)', (col_of_target('X.One_SEGMENT_COST (Pick Up Cost)') or ('', ''))[0] != 'O')]
    cases += [('T296 Insert 가 행을 못 만든 crud = 미검증', test_status_for('crud', 'FAIL', '', 'mode=insert inserted=N saved=N · Insert 후 행 증가 없음') == 'ERROR'),
              ('T296 예외로 끝난 crud = 미검증', test_status_for('crud', 'FAIL', '', 'inserted=Y saved=N saveCalls=0 · 예외: TimeoutError: locator.click') == 'ERROR'),
              ('T296 저장했는데 재조회에 없는 crud = FAIL(변이)', test_status_for('crud', 'FAIL', 'Error: 재조회 후 신규 행 존재', 'inserted=Y saved=Y found=N') == 'FAIL'),
              ('T296 시간 초과뿐인 auth = 미검증', test_status_for('access', 'FAIL', 'TimeoutError: locator.click: Timeout 20000ms exceeded.', '') == 'ERROR'),
              ('T296 다른 단언 오류가 섞인 authcrud = FAIL(변이)', test_status_for('authcrud', 'FAIL', 'Error: [a] 대표 Division 40 가 Division 후보에 있음 || Error: [a] 허용 계정 마커 행 저장', '') == 'FAIL'),
              ('T296 오류 문구 없는 FAIL = FAIL', test_status_for('buttons', 'FAIL', '', '') == 'FAIL'),
              ('T296 PASS 는 그대로', test_status_for('crud', 'PASS', '', 'inserted=N') == 'PASS')]
    _A = lambda m, k, g='', raw='', tgt='': {'class': 'C', 'method': m, 'kind': k, 'guard': g, 'raw': raw, 'target': tgt}
    _acts = [_A('H', 'GRID_SET', 'if (e.Column == siDetail.GetColumnIndex(DefColumns.SHIPMENT_DATE))', 'siDetail.SetValue(r, siDetail.GetColumnIndex(DefColumns.SHIPMENT_WEEK), w)'),
             _A('H', 'POPUP', 'if (e.Column == siDetail.GetColumnIndex(DefColumns.ERP_SO_NO)) ▸ if (x != "")', 'p.ShowDialog()', 'new OrderDetailPopup'),
             _A('N', 'GRID_SET', 'if (e.Column == siMain.GetColumnIndex(DefColumns.FIGURE))', ''),
             _A('N', 'POPUP', 'if (sMeasure == "WH_IN")', '', 'new CommentPopup')]
    _m4 = m4_popups(_acts, 'C')
    cases += [('T307 트리거 = 팝업 문장 guard 의 컬럼(ERP_SO_NO)', [x['trigger'] for x in _m4 if x['handler'] == 'H'] == ['ERP_SO_NO']),
              ('T307 다른 분기의 첫 컬럼(SHIPMENT_DATE)을 트리거로 쓰지 않는다(변이)', all(x['trigger'] != 'SHIPMENT_DATE' for x in _m4)),
              ('T307 팝업 guard 에 컬럼 조건이 없으면 내지 않는다(FIGURE 아님)', not [x for x in _m4 if x['handler'] == 'N']),
              ('T307 대상 칸은 핸들러 전체의 SetValue 컬럼', _m4[0]['targets'] == ['SHIPMENT_WEEK']),
              ('T307 중첩 guard 는 가장 안쪽 컬럼', m4_popups([_A('K', 'POPUP', 'if (e.Column == s.GetColumnIndex(DefColumns.A_COL)) ▸ if (e.Column == s.GetColumnIndex(DefColumns.B_COL))', '', 'new P')], 'C')[0]['trigger'] == 'B_COL'),
              ('T307 다른 클래스의 팝업은 제외', m4_popups(_acts, 'OTHER') == [])]
    _g24 = 'if (siMain.IsLock(x) == false) ▸ if (siMain.GetText(e.Row, siMain.GetColumnIndex(CAppSetting.StringAction)) == CAppSetting.FlagI) ▸ else of (e.Column == siMain.GetColumnIndex(DefColumns.PLANT_SITE_ID)) ▸ if (e.Column == siMain.GetColumnIndex(DefColumns.MATERIAL_ID))'
    _p24 = m4_popups([_A('S', 'POPUP', _g24, '', 'new P')], 'C')
    cases += [('T309 else 조각을 건너뛰고 MATERIAL_ID', [x['trigger'] for x in _p24] == ['MATERIAL_ID']),
              ('T309 FlagI 조건이면 newRow', _p24[0].get('newRow') is True),
              ('T309 action == "I" 조건이면 newRow', m4_popups([_A('S', 'POPUP', 'if (e.Column == s.GetColumnIndex(DefColumns.ITEM_ID)) ▸ if (action == "I")', '', 'new P')], 'C')[0].get('newRow') is True),
              ('T309 신규 행 조건이 없으면 newRow 없음(변이)', 'newRow' not in _m4[0]),
              ('T309 else 조각에만 컬럼이 있으면 내지 않는다', m4_popups([_A('S', 'POPUP', 'else of (e.Column == s.GetColumnIndex(DefColumns.X_COL))', '', 'new P')], 'C') == [])]
    cases += [('T297 TO-BE 만 0행 = TOBE(FAIL 유지)', golden_zero_side(12, 0) == 'TOBE'),
              ('T297 AS-IS 만 0행 = ASIS(판정필요)', golden_zero_side(0, 90) == 'ASIS'),
              ('T297 둘 다 0행 = 해당 없음', golden_zero_side(0, 0) == ''),
              ('T297 행 수 미상(-1) = 해당 없음', golden_zero_side(-1, 0) == ''),
              ('T297 둘 다 행 있음 = 해당 없음', golden_zero_side(3, 5) == '')]
    # 2026-12-03 20261202042754_INC: 상태 '해당 없음'(띄어쓰기)도 제외 행(X-REASON)
    cases += [('INC 상태 해당없음 = 제외 행', is_excl({'status': '해당없음', 'src': 'FE 대조표', 'section': ''})),
              ('INC 상태 해당 없음(띄어쓰기) = 제외 행', is_excl({'status': '해당 없음 (공용 처리)', 'src': 'FE 대조표', 'section': ''})),
              ('INC 해당 없음 행 = X-REASON 만', checks_for({'status': '해당 없음', 'src': 'FE 대조표', 'section': '', 'text': ''})[0] == ['X-REASON']),
              ('INC 상태 해당 사항 있음 = 제외 아님(변이)', not is_excl({'status': '해당 사항 있음', 'src': 'FE 대조표', 'section': ''}))]
    # 2026-11-20 T401: 부록 서술본 행 ↔ 본표 행(요소 이름 + cs 줄 번호 둘 다 일치)
    _rm = {'D00-3-001': {'src': 'FE 대조표', 'text': 'D00-3-001 §3 SmartColMerge / 223 (InitSpread 초기병합)', 'restate': False},
           'D00-3-014': {'src': 'FE 대조표', 'text': 'D00-3-014 §3 SmartColMerge / 622 (TopChange 재병합)', 'restate': False},
           'D00-3-002': {'src': 'FE 대조표', 'text': 'D00-3-002 §3 SwitchLock / 272', 'restate': False}}
    cases += [('T401 서술본 행 = 이름·줄 같은 본표 행', restate_main({'id': 'C#1', 'restate': True, 'label': 'SmartColMerge(InitSpread)', 'text': '1 SmartColMerge(InitSpread) 223 공용 DataGrid 병합'}, _rm) == ['D00-3-001']),
              ('T401 줄 번호 다르면 짝 아님', restate_main({'id': 'C#9', 'restate': True, 'label': 'SmartColMerge(X)', 'text': '9 SmartColMerge(X) 999 병합'}, _rm) == []),
              ('T401 서술본 아닌 표 = 짝 찾지 않음', restate_main({'id': 'X', 'restate': False, 'label': 'SmartColMerge(InitSpread)', 'text': '1 SmartColMerge(InitSpread) 223'}, _rm) == [])]
    _x = lambda i, ln, loc, txt: {'id': i, 'section': '1. controls', 'line': ln, 'why': '', 'loc': loc, 'text': f'{i} {txt} {loc}'}
    _r5 = {'E03': _x('E03', 1, '미이식 — 사문 확정. cs:253 이 D_ 아닌 행 건너뜀', '`SpdMain_CellDoubleClick` cs:834'), 'P08': _x('P08', 2, '미이식(E03 사문)', '`SpdMain_CellDoubleClick` cs:834'),
           'C10': _x('C10', 3, '여백 전용 — 대응물 없음', '`emptySpaceItem1` dsn:420-426'), 'C11': _x('C11', 4, '동일', '`emptySpaceItem2` dsn:348'),
           'Z01': _x('Z01', 5, '미이식', '`foo` cs:12'), 'Z02': _x('Z02', 6, '사문', '`foo`'), 'Z03': _x('Z03', 7, 'Z01 동일', '`bar` cs:9')}
    cases += [('T470 AS-IS 줄 인용 + 사문 주장 = 근거', reason_claim(_r5['E03'], _r5).startswith('AS-IS 원문 근거')),
              ('T470 다른 행 참조(E03 사문) = 상속', reason_claim(_r5['P08'], _r5) != ''),
              ('T470 여백 + dsn 인용 = 근거', reason_claim(_r5['C10'], _r5) != ''),
              ('T470 TO-BE 칸 동일 = 앞 행 상속', reason_claim(_r5['C11'], _r5).startswith('C10 근거 상속')),
              ('T470 주장 없는 미이식 = 근거 없음', reason_claim(_r5['Z01'], _r5) == ''),
              ('T470 AS-IS 줄 인용 없는 주장 = 근거 없음', reason_claim(_r5['Z02'], _r5) == ''),
              ('T470 근거 없는 행 참조 = 상속 안 함', reason_claim(_r5['Z03'], _r5) == '')]
    # 2026-11-20 T480: 요소 팝업 연결(AS-IS 메인 클래스 사실). True = 연결, False = 연결 없음(NA 근거), None = 판단 재료 없음
    _R = lambda m, k, raw, tgt='', val='', g='', ln='1', c='M': {'class': c, 'method': m, 'kind': k, 'raw': raw, 'target': tgt, 'value': val, 'guard': g, 'line': ln, 'file': 'X.cs'}
    _pa = collections.defaultdict(list)
    for _r in [_R('btnItem_Click', 'LOCAL', 'string sItem = txtItem.Text;'), _R('btnItem_Click', 'POPUP', 'new ItemPopup()', ln='10'),
               _R('btnItem_Click', 'POPUP', 'pop.Form_Load(true, division, sItem)'), _R('btnItem_Click', 'POPUP', 'pop.ShowDialog()'),
               _R('btnItem_Click', 'LOCAL', 'string division = cboDiv.ControlValues;'),
               _R('btnItem_Click', 'VALUE_SET', 'txtItem.Text = pop.ItemID', 'txtItem.Text'),
               _R('btnInput_Click', 'POPUP', 'new BatchPopup()', ln='20'), _R('btnInput_Click', 'POPUP', 'pop.Form_Load("I", sDiv.ToString())'),
               _R('btnInput_Click', 'POPUP', 'pop.ShowDialog()'), _R('btnInput_Click', 'LOCAL', 'string divList = pop.GetDivList;'),
               _R('btnInput_Click', 'CALL_LOCAL', 'FindInput(divList)', 'FindInput', '(divList)'),
               _R('FindInput', 'DATA_OP', 'request.Parameters["p_div"] = divList'), _R('FindInput', 'GRID_BIND', 'siMain.Query(ds)'),
               _R('FindData', 'POPUP', 'new GSCM.Windows.Forms.UI.ProgressForm()'), _R('FindData', 'LOCAL', 'object p = clbFromSite.ControlValues;'),
               _R('spdMain_CellDoubleClick', 'POPUP', 'new RoutePopup()', g='if (e.Column == siMain.GetColumnIndex(DefColumns.ROUTE_ID))', ln='30'),
               _R('spdMain_CellDoubleClick', 'GRID_SET', 'siMain.SetText(e.Row, siMain.GetColumnIndex(DefColumns.PRIORITY), dr["P"])', g='if (e.Column == siMain.GetColumnIndex(DefColumns.ROUTE_ID))'),
               _R('btnSrch_Click', 'POPUP', 'new CityPopup()', c='P'), _R('btnSrch_Click', 'POPUP', 'p.ShowDialog()', c='P')]:
        _pa[(_r['class'], _r['method'])].append(_r)
    _ev = [{'target': f'this.{t}', 'event': e, 'handler': h, 'op': '+='} for t, e, h in [('btnItem', 'Click', 'btnItem_Click'), ('btnInput', 'Click', 'btnInput_Click'), ('spdMain', 'CellDoubleClick', 'spdMain_CellDoubleClick'), ('btnSrch', 'Click', 'btnSrch_Click'), ('btnRefresh', 'Click', 'FindData')]]
    _cd = {n: [{'class': c, 'name': n, 'type': 'GSCM.Windows.Forms.Controls.' + t, 'file': 'X.Designer.cs', 'line': '5'}] for n, c, t in [('clbFromSite', 'M', 'UsrCheckedList'), ('txtItem', 'M', 'TextBox'), ('cboDiv', 'M', 'UsrCombo'), ('btnItem', 'M', 'UsrButton'), ('btnInput', 'M', 'UsrButton'), ('btnSrch', 'P', 'UsrButton'), ('btnRefresh', 'M', 'UsrButton')]}
    _pl = lambda ck, et, n, cd=_cd, pa=(): popup_linkage(ck, et, n, _pa, 'M', _ev, cd, pa, set())[0]
    cases += [('T480 체크 목록 조건, 이벤트, 팝업 인자, 참조 0 = 연결 없음', _pl('G5', 'COND', 'clbFromSite') is False and _pl('H6', 'COND', 'clbFromSite') is False),
              ('T480 진행창(ProgressForm)만 여는 메서드의 참조는 팝업 연결 아님', _pl('M4', 'COND', 'clbFromSite') is False),
              ('T480 팝업 인자로 넘어가는 조건(지역 변수 경유) = 연결', _pl('G5', 'COND', 'cboDiv') is True),
              ('T480 팝업 선택값을 받는 조건 = 연결', _pl('M4', 'COND', 'txtItem') is True),
              ('T480 popup_args.csv 에 있는 조건 = 연결', _pl('G5', 'COND', 'clbFromSite', pa=[{'asis_source': 'clbFromSite.ControlValues'}]) is True),
              ('T480 컨트롤 선언 없음 = 판단 재료 없음', _pl('G5', 'COND', 'clbNoDecl') is None),
              ('T480 팝업 클래스에만 선언된 버튼 = 종전 동작', _pl('H6', 'BTN', 'btnSrch') is None),
              ('T480 팝업 열고 재조회만 하는 버튼 M4 = 연결 없음', _pl('M4', 'BTN', 'btnInput') is False),
              ('T480 팝업 여는 버튼 G5, H6 = 연결', _pl('G5', 'BTN', 'btnInput') is True and _pl('H6', 'BTN', 'btnInput') is True),
              ('T480 팝업 뒤 컨트롤에 값 대입하는 버튼 M4 = 연결', _pl('M4', 'BTN', 'btnItem') is True),
              ('T480 팝업 안 여는 버튼 = 연결 없음', _pl('H6', 'BTN', 'btnRefresh') is False),
              ('T480 셀 팝업 트리거 컬럼 = 연결', _pl('H6', 'COL', 'ROUTE_ID') is True),
              ('T480 셀 팝업 뒤 값 대입 컬럼 M4 = 연결', _pl('M4', 'COL', 'PRIORITY') is True),
              ('T480 저장 인자로만 쓰는 컬럼 = 연결 없음', _pl('G5', 'COL', 'TRANS_MODE_CODE') is False and _pl('M4', 'COL', 'TRANS_MODE_CODE') is False),
              ('T480 컬럼 조건 없이 셀 팝업이 열리면 = 판단 재료 없음', popup_linkage('H6', 'COL', 'X_COL', {('M', 'spdMain_CellDoubleClick'): [_R('spdMain_CellDoubleClick', 'POPUP', 'new P()', g='else of (e.Column == siMain.GetColumnIndex(DefColumns.A))')]}, 'M', _ev, _cd)[0] is None),
              ('T480 AS-IS 문장 없음 = 판단 재료 없음', popup_linkage('G5', 'COND', 'clbFromSite', {}, 'M', _ev, _cd)[0] is None),
              ('T480 NA 근거에 파일:줄 인용', 'X.Designer.cs:5' in popup_linkage('G5', 'COND', 'clbFromSite', _pa, 'M', _ev, _cd)[1] and popup_linkage('G5', 'COND', 'clbFromSite', _pa, 'M', _ev, _cd)[1].startswith('검사 대상 아님'))]
    _nh = None  # 상태 열 없는 표(머리글 '영역|AS-IS|To-Be|파일')
    cases += [('SELF_2 상태 열 없는 표 미이식 칸 = 제외 행', row_status(['usrLayoutControl1', 'layoutControlGroup1 (orphan dead)', '미이식 (design 01 §1 dead)', '-'], _nh) == '미이식 (design 01 §1 dead)'
               and is_excl({'status': row_status(['a', 'b', '미이식 (design 01 §1 dead)', '-'], _nh), 'src': 'FE 대조표', 'section': ''})),
              ('SELF_2 ** 굵은 표시 뗌', row_status(['a', 'b', '**미이식** (dead)'], _nh) == '미이식 (dead)'),
              ('SELF_2 같은 표 구현 칸 행 = 종전 상태', row_status(['a', '미이식 메모', '구현 (x.tsx:3)'], _nh) == '구현 (x.tsx:3)'),
              ('SELF_2 첫 칸 미이식 = 대상 아님', row_status(['미이식', 'b', 'c'], _nh) == ''),
              ('SELF_2 상태 열 있는 표 = 종전', row_status(['a', '미이식 (dead)', '구현'], 2) == '구현' and row_status(['a', 'b', ''], 2) == '')]
    bad = 0
    for n, ok in cases:
        print(('PASS ' if ok else 'FAIL ') + 'T261 ' + n)
        bad += (not ok)
    print(f'selftest {len(cases) - bad}/{len(cases)}')
    return 1 if bad else 0


def engine_condition(d, rmap):
    """검증 엔진(_trace.spec.ts) 입력 — 대상·AS-IS 기대(문장 원문)를 JSON 으로. 기대를 원문에서 못 정하면 실측만 남기고 판정필요"""
    rows = [rmap[i] for i in d['rows'] if i in rmap]
    raws = [r.get('raw', '') for r in rows if r.get('raw')]
    j = {'et': d['et'], 'name': d['name'], 'labels': list(dict.fromkeys([x for x in d['display'].split(' / ') if x]))[:6]}
    if d.get('dead'): j['dead'] = d['dead']  # 실행되지 않는 AS-IS 코드에서만 나온 검사 — 하류(검증 엔진·judge)가 측정·반입하지 않는다(JSON 앞쪽에 둬 절단되지 않게)
    j['popup'] = bool(rows) and all(r.get('popup') for r in rows if r.get('src') == 'AS-IS 액션') and any(r.get('src') == 'AS-IS 액션' for r in rows)  # 공용 팝업 클래스 안 대상 — 메인 화면에서 찾지 않는다
    c = d['check']
    srows = [r for r in rows if r.get('src') == 'AS-IS 액션' and r.get('kind') != 'ENTRY']
    if d['et'] in ('COL', 'PCOL'):
        col = d['name']
        if c in ('C2', 'C3', 'C6'):
            gcr0 = gc_of(col, d['et'] == 'PCOL' or bool(j.get('popup')))
            j['asisCombo'] = bool(gcr0) and (gcr0.get('cell_type', '').lower().startswith(('fpcombobox', 'combo')))
            if gcr0: j['asisCellSrc'] = f"{gcr0.get('source')} {gcr0.get('cell_type')}{(' ' + gcr0.get('combo_data_type')) if gcr0.get('combo_data_type') else ''} ({gcr0.get('ref', '')[:60]})"  # AS-IS 도 이 컬럼을 콤보로 선언(예 VMI_YN dtValidYN) → 값 대입 + 사용자 선택 가능 · JSON 앞쪽(3000자 절단 전)에 둔다
        tb = E.tobe.get(col, {}); ge = E.geff.get(col, {}); gr = E.grule.get(col, {}); ee = edit_expect_for(d['check'], col, E.eexp, E.eexp_legacy); cr = E.crule.get(col, {})
        if d['et'] == 'PCOL':
            # 팝업 내부 그리드 컬럼 — 팝업 시트(메인 시트 아닌) 행의 라벨·표시 사실 + 팝업을 여는 트리거 셀(메인 그리드)
            pge = next((r for r in E.geff_all if r.get('column') == col and r.get('sheet', '') != E.main_sheet), {})
            ge = pge or ge; gr = next((r for r in E.grule_all if r.get('column') == col and r.get('sheet', '') != E.main_sheet), gr)
            j['popupSheet'] = pge.get('sheet', ''); j['trigger'] = sorted(E.trigger_cols)[:2]
            pm_pop = [r for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'sheet_columns.csv')) if r.get('column_name') == col and r.get('program_id', '').upper() != MENU]
            tb = next((r for r in pm_pop if 'route' in r.get('sheet_name', '').lower() or 'distribution' in r.get('sheet_name', '').lower()), pm_pop[0] if pm_pop else {})
        j['tobeMeta'] = {k: tb.get(k, '') for k in ('column_label_name', 'visible_flag', 'input_tp_cd', 'cell_control_object_type_code') if tb}
        j['asisLabel'] = (ge.get('label') or gr.get('label') or '').rstrip('*')
        j['asisVisible'] = {k: v for k, v in ge.items() if re.fullmatch(r'[0-9A-Z_]{2,6}', k or '')} if ge else {}
        if ee: j['editExpect'] = {k: ee.get(k, '') for k in ('new_row', 'existing_row', 'new_row_cond', 'existing_cond', 'ambiguous')}
        if cr: j['cellRule'] = {k: cr.get(k, '') for k in ('cell_type', 'decimals', 'min', 'max', 'max_length')}
        own = [r for r in srows if re.search(r'Def[A-Z]\w*\.' + re.escape(col) + r'(?![A-Z0-9_])', r.get('raw', ''))]
        j['raws'] = [f"{r.get('meth', '')}:{r['line']} {r.get('raw', '')[:140]}" + (f" [{r.get('guard', '')[:120]}]" if r.get('guard') else '') for r in own[:6]]
        j['asisRequired'] = '*' in (gr.get('label') or ''); j['tobeRequired'] = '*' in (tb.get('column_label_name') or '') or tb.get('input_tp_cd') == 'IM'
        if c == 'H3':
            gcr = gc_of(col, d['et'] == 'PCOL' or bool(j.get('popup')))
            fp = (gcr or {}).get('merge_policy') or next((mm.group(1) for r in own for mm in [re.search(r'FPMerge\.(\w+)', r.get('raw', ''))] if mm), '') or (lambda fpm: fpm.get(col, 'None' if fpm else ''))(asis_fpmerge()['popup' if (d['et'] == 'PCOL' or j.get('popup')) else 'main'])
            j['mergeSrc'] = (gcr or {}).get('merge_src') or ('AS-IS 문장 FPMerge 인자' if fp else '선언 없음(FarPoint 기본 None)')  # 근거 출처(코드 선언 라인 / 메타 + 프레임워크 기본값 인용)
            j['merge'] = fp if fp in ('Restricted', 'Always') else '' if fp == 'None' else ('SmartMerge' if any('SmartColMerge' in r.get('raw', '') for r in srows) or any('SmartColMerge' in r.get('text', '') for r in rows) else '')  # 컬럼 선언의 FPMerge 가 1순위(Restricted=왼쪽 컬럼 병합 범위 안에서만 · None=병합 없음)  # AS-IS 기본 MergeOption.SmartMerge(공백 제외 동일 인접값 세로 병합 — SpreadInfo.cs:12345)
            j['asisWidth'] = gr.get('width', '')
        if c in ('C2', 'C3', 'C6'):
            srcs = []
            assign = [r for r in own if re.search(r'SetValue\(|SetText\(|dr\[Def[A-Z]\w*\.' + re.escape(col) + r'[^\]]*\]\s*=|\[Def[A-Z]\w*\.' + re.escape(col) + r'\]\s*=', r.get('raw', ''))] if c == 'C3' else own
            for r in assign:
                s = cascade_src(r, rmap)
                if s and s != col: srcs.append(s)
            j['src'] = list(dict.fromkeys(srcs))[:3]
            if c == 'C3' and not assign and own: j['noAssign'] = True  # 값 대입 문장이 없다(잠금·스타일만) — 연쇄 채움 검사 대상 아님
            if c == 'C3' and assign and not j['src']:
                # 2026-11-19 SSP0014 미검증 해소(T356): 값 대입 문장이 전부 '자기 칸' 대입이면 다른 칸에서 이어지는 연쇄가 아니다 —
                #   ① 자기 칸 더블클릭 팝업 선택값 대입(guard 'e.Column == X' 이 자기 칸 · 같은 메서드에 ShowDialog · SSP0014 cs:649 USER_ID = item.UserID) = 'popup'(팝업 선택값 반영은 M4·G5)
                #   ② 자기 칸 값을 읽어 표시 값으로 바꾸는 조회 후 처리(guard 가 자기 칸 GetValue 만 읽음 · e.Column 없음 · cs:358 'W' → 'Warranty') = 'transform'(표시값은 A2·H5)
                #   종전엔 '연쇄 원천 컬럼 해석 불가' 판정필요(9행)
                def _self_kind(r):
                    g = r.get('guard') or ''
                    refs = set(re.findall(r'Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', g))
                    if 'e.Column' in g:
                        if cascade_src(r, rmap) != col: return ''
                        same = [x for x in rmap.values() if x.get('src') == 'AS-IS 액션' and x.get('cls') == r.get('cls') and x.get('meth') == r.get('meth')]
                        if any('ShowDialog' in (x.get('raw') or '') for x in same): return 'popup'
                        # 2026-11-19 SCP0005 미검증 해소(T367): 자기 칸 값을 고정 값으로 되돌리고 같은 메서드가 메시지를 띄우면 입력 거부(값 검증) — 다른 칸 연쇄 아님
                        #   (SCP0005 cs:1005~1028 합계 999 초과 → MSG00209 + 바꾼 칸 "0"). 검증 메시지 판정은 E4 행
                        if re.search(r'=\s*"[^"]*"\s*;?\s*$|,\s*"[^"]*"\s*\)\s*;?\s*$', (r.get('raw') or '').strip()) and any(re.search(r'MessageBox|GMessageBox|ShowMessage', (x.get('raw') or '') + ' ' + (x.get('val') or x.get('value') or '')) for x in same):
                            return 'reject'
                        return ''
                    return 'transform' if refs == {col} and re.search(r'Get(?:Value|Text)\(', g) else ''
                kinds = {_self_kind(r) for r in assign}
                if kinds and '' not in kinds:
                    j['selfAssign'] = '/'.join(sorted(kinds))
                    j['raws'] = [f"{r.get('meth', '')}:{r['line']} {r.get('raw', '')[:140]}" + (f" [{r.get('guard', '')[:120]}]" if r.get('guard') else '') for r in assign[:6]]
            if c == 'C3' and not own:
                # 2026-11-18 SCP0111 LINE_ID C3(cs:1781 'dtLine = DBUtils.Filter(…)' — 이 컬럼 상수가 없는 문장에서 만든 행): 화면 전체 AS-IS 문장 중 이 컬럼에 값을 대입하는 문장이 없고
                #   후보 설정(SetCombo*)·읽기만 있으면 연쇄 채움 대상 아님 → noAssign(근거 = 그 문장들)
                _all = [x for x in rmap.values() if x.get('src') == 'AS-IS 액션' and re.search(r'Def[A-Z]\w*\.' + re.escape(col) + r'(?![A-Z0-9_])', x.get('raw', ''))]
                _asg = [x for x in _all if re.search(r'SetValue\(|SetText\(|dr\[Def[A-Z]\w*\.' + re.escape(col) + r'[^\]]*\]\s*=(?!=)|\[Def[A-Z]\w*\.' + re.escape(col) + r'\]\s*=(?!=)', x.get('raw', ''))]
                if _all and not _asg:
                    j['noAssign'] = True
                    j['raws'] = [f"{x.get('meth', '')}:{x.get('line', '')} {x.get('raw', '')[:140]}" for x in _all[:6]]
            # 2026-11-17 사용자(SCP0111 미검증 → 0): C2(후보 재구성)·C6(무변경 종료 시 연쇄 미발동)도 AS-IS 가 이 컬럼에 값·후보를 쓰는 문장이 하나도 없으면
            #   (GetValue/GetText 로 읽기만 — _defaultDataModel_Changed 수량 검증 등) 연쇄 대상이 아니다 → noAssign(검사 엔진 NA · 근거 = 아래 raws 원문)
            wr_rx = re.compile(r'(?:SetValue|SetText)\([^;]*?Def[A-Z]\w*\.' + re.escape(col) + r'\)\s*\)?\s*,|SetCombo\w*\([^;]*?Def[A-Z]\w*\.' + re.escape(col) + r'\b|\[Def[A-Z]\w*\.' + re.escape(col) + r'[^\]]*\]\s*=(?!=)')
            writes = [r for r in own if wr_rx.search(r.get('raw', ''))]
            if c in ('C2', 'C6') and own and not writes: j['noAssign'] = True
            # 2026-11-19 SCP0005 미검증 해소(T368): AS-IS 가 이 칸에 쓰는 문장이 값 대입(SetValue·SetText·[..]=)뿐이고 후보 설정(SetCombo·CellType·Items·DataSource)이 없으면
            #   원천 값에 따라 '후보'가 바뀌는 규칙이 아니다(SCP0005 cs:1045~1061 Trans Mode → DAYS_*='Y'·포트 칸 '-') → C2 대상 아님(값 채움은 C3). 근거 = 대입 문장 원문
            if c == 'C2' and writes and not any(re.search(r'SetCombo|CellType|\.Items\b|DataSource|ComboBox', r.get('raw', '')) for r in writes):
                j['valueOnly'] = True
                j['raws'] = [f"{r.get('meth', '')}:{r['line']} {r.get('raw', '')[:140]}" for r in writes[:4]]
            if c == 'C2' and not j['src'] and writes:
                # 원천이 'e.Column == X' 가 아니라 같은 메서드에서 읽은 행 값인 경우(spdMain_CellClick 이 PLANT_ID·OPERATION_GROUP 으로 LINE_ID 후보 재구성 cs:1770~1790)
                meths = {(r.get('cls'), r.get('meth')) for r in writes}
                rd_rx = re.compile(r'Get(?:Value|Text)\([^;]*?Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])')
                reads = [m.group(1) for x in rmap.values() if x.get('src') == 'AS-IS 액션' and (x.get('cls'), x.get('meth')) in meths for m in rd_rx.finditer(x.get('raw', '') + ' ' + (x.get('guard') or ''))]
                j['src'] = [s for s in dict.fromkeys(reads) if s != col][:3]
                if j['src']: j['srcBy'] = '같은 메서드에서 읽은 행 값(후보 재구성 조건)'
            if c == 'C3' and j['src']:
                # 2026-11-09 T173(SSP0025 12·14번 허위 FAIL): 원천 변경 시 AS-IS 가 이 컬럼을 ""(빈 값)로 비우기만 하는 경우(SpdMain_ComboSelChange:688·689
                #   DIVISION_ID 변경 → SITE_DESCRIPTION·ITEM_ID = "") '연쇄 자동 채움' 을 기대하면 TO-BE 빈 값이 FAIL 로 나온다 → 기대 = 원천 변경 뒤 대상 비움
                tgt_rx = re.compile(r'(?:SetValue|SetText)\([^;]*?Def[A-Z]\w*\.' + re.escape(col) + r'\)\s*,\s*(?:""|string\.Empty|String\.Empty)\s*\)')
                from_src = [r for r in assign if cascade_src(r, rmap) in j['src']]
                if from_src and all(tgt_rx.search(r.get('raw', '')) for r in from_src):
                    j['clearOnly'] = True
            if any(x in E.trigger_cols for x in j['src']): j['viaPopup'] = True  # 원천이 팝업을 여는 셀 — 값은 팝업 선택으로 채워진다(M4)
            if c == 'C3':
                # 팝업 선택 행(dr["필드"]) → 이 컬럼 대응 · 고정값("Y") — AS-IS SetRoute: ROUTE_VALID←VALID_YN · DIS_TOTAL_LEAD_TIME←LT_SUM · TRANSPORT_MODE←TRANSPORT_MODE_NAME · BOD_VALID←"Y"
                # (2026-10-28: 이름이 달라 E2E 가 '팝업 데이터에 해당 항목 없음' NA 로 빠지던 결함 — 실측 가능하게)
                pm = {}
                for r in assign:
                    if not re.search(r'DoubleClick|SetRoute|Popup|Dialog', r.get('meth') or ''): continue  # 팝업 선택 반영 문장만(InsertButton 기본값 등 다른 대입은 D4 몫 — 2026-10-28 TO_YYYYMMDD 허위 FAIL)
                    for mm_ in re.finditer(r'Def[A-Z]\w*\.' + re.escape(col) + r'\)\s*\)?\s*,\s*(?:dr\["(\w+)"\]|"([^"]*)")', r.get('raw', '')):
                        pm[col] = mm_.group(1) if mm_.group(1) else '=' + (mm_.group(2) or '')
                if pm: j['popMap'] = pm
        if c == 'D4':
            lits = [m.group(1) for r in own if r.get('meth') == 'InsertButton' for m in re.finditer(r'SetValue\([^;]*?Def[A-Z]\w*\.' + re.escape(col) + r'\)\s*,\s*("[^"]*"|-?\d+(?:\.\d+)?|true|false)\s*\)', r.get('raw', ''))]
            j['d4'] = [x.strip('"') for x in lits][:3]
            j['d4expr'] = [r.get('raw', '')[:100] for r in own if r.get('meth') == 'InsertButton' and 'SetValue' in r.get('raw', '') and not lits][:2]
        if c == 'D5':
            rawtxt = ' '.join(r.get('raw', '') for r in own)
            j['d5'] = 'COMBO' if re.search(r'SetCellTypeCombo|ComboBoxCellType', rawtxt) else 'IMAGE' if 'SetImageCell' in rawtxt else 'DATE' if re.search(r'DateTimeCellType|DateCellType', rawtxt) else 'NUMBER' if re.search(r'NumberCellType|SetReNumerCellType', rawtxt) else 'CHECK' if 'CheckBoxCellType' in rawtxt else (cr.get('cell_type') or ('TEXT' if (tb.get('cell_control_object_type_code') in ('', 'FPText', None) or not tb) else {'FPComboBox': 'COMBO', 'FPNumber': 'NUMBER', 'FPDateText': 'DATE', 'FPDateTime': 'DATE', 'FPModal': 'POPUP', 'FPCheckBox': 'CHECK', 'FPText': 'TEXT'}.get(tb.get('cell_control_object_type_code', ''), 'TEXT')))
            j['d5Src'] = 'AS-IS 문장' if re.search(r'CellType|SetCellTypeCombo|SetImageCell', rawtxt) else ('cell_rules' if cr.get('cell_type') else 'AS-IS 기본(TextCellType)/TO-BE 메타')
    # W4(2026-10-26) 신규 검사기 입력 — D3 행 조건 잠금 · E4 업무 검증 메시지 · M4 팝업 선택값 반영
    if c == 'D3' and d['et'] in ('COL', 'PCOL', 'LEDGER'):
        col = d['name'].split(',')[0]
        j['d3'] = [{'meth': r['method'], 'line': r['line'], 'locked': r['locked'], 'guard': r['guard'][:400], 'cols': r['columns']} for r in rdcsv(os.path.join(fdir(), 'lock_rules.csv')) if r.get('scope') == 'ROW_COND' and r.get('variant') != 'Y' and col in (r.get('columns') or '').split(';')][:8]  # T688 variant 행(다른 본체 클래스)은 ASIS 행 평가용
        j['d3None'] = not j['d3']  # 이 컬럼에 행 조건 잠금 규칙 없음 → D3 해당없음(D1 이 판정)
    if c == 'E4':
        acts = rdcsv(os.path.join(fdir(), 'actions.csv'))
        mm = msg_mapper()
        msgs = [x for x in acts if x['kind'] == 'MESSAGE' and (d['et'] != 'MSG' or d['name'] in x['raw']) and (d['et'] not in ('ENTRY',) or f"{x['class']}.{x['method']}" == d['name'])]
        # 2026-11-12 T261: LEDGER·COND·ROW 는 대상에 속한 메시지 문장만(종전 = 화면 전 메시지 → 전부 첫 메시지의 판정을 물려받음)
        msgs = e4_scope(msgs, d)
        if d['et'] in ('COL', 'PCOL'): msgs = [x for x in msgs if re.search(r'Def[A-Z]\w*\.' + re.escape(d['name']) + r'(?![A-Z0-9_])', x['guard'] + ' ' + ' '.join(y['raw'] for y in acts if y['method'] == x['method'] and y['kind'] in ('LOCAL', 'FLAG') and re.search(r'\b(s|str)[A-Z]\w*\s*=', y['raw'])))]
        out = []
        for x in msgs[:8]:
            vars_ = {}
            for y in acts:
                if y['method'] != x['method'] or y['kind'] not in ('LOCAL', 'FLAG'): continue
                m = re.match(r'^\s*(?:string\s+)?(\w+)\s*=\s*.*?Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', y['raw'])
                if m: vars_[m.group(1)] = m.group(2)
            mid = (re.search(r'MSG\d{5}', x['raw']) or [None])[0] if re.search(r'MSG\d{5}', x['raw']) else ''
            tobe, txt = mm(mid) if mid else ('', '')
            out.append({'meth': x['method'], 'line': x['line'], 'msg': mid, 'tobe': tobe, 'text': txt[:120], 'args': (re.search(r'new object\[\]\s*\{([^}]*)\}', x['raw']) or [None, ''])[1][:80], 'guard': x['guard'][:400], 'vars': {k: v for k, v in vars_.items() if k in x['guard']}})
        j['e4'] = out
        j['e4None'] = not out  # 이 대상에 연결된 AS-IS 메시지 문장 없음 → E4 해당없음
    if c == 'M4' and d['et'] in ('COL', 'PCOL', 'ROW', 'BTN'):
        acts = rdcsv(os.path.join(fdir(), 'actions.csv'))
        # 팝업을 여는 핸들러(CellDoubleClick 등)와 그 핸들러가 호출하는 메서드(SetRoute)에서 팝업 뒤 SetValue 되는 컬럼 = 선택값 반영 대상
        j['m4'] = m4_popups(acts, E.main_cls)[:3]   # 2026-11-14 T307: 트리거 = 팝업 문장 guard 의 컬럼
    if d['et'] == 'SCREEN' and c == 'H4':
        j['widths'] = {col: {'asis': gr.get('width', ''), 'tobe': E.tobe.get(col, {}).get('column_width', '')} for col, gr in E.grule.items() if gr.get('width')}
    if c == 'J1':
        j['divisions'] = sorted({r.get('division_id', '') for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'division.csv')) if r.get('division_id')})[:30]
    if c in ('D3', 'C2') and d['et'] in ('COL', 'LEDGER'):
        stp = ensure_site_types()  # TO site 의 SITE_TYPE 분기(strTO_SITE_TYPE) — TO-BE SCM_MST_SITE 표본(개선안 20261126153056_SELF_2: 원문에 분기가 있는 화면마다 생성)
        if stp and os.path.exists(stp):
            by = collections.defaultdict(list)
            for k, v in json.load(open(stp, encoding='utf-8')).get('sites', {}).items():
                if v.get('valid') == 'Y': by[v.get('type', '')].append(k)
            j['siteSamples'] = {t: sorted(v)[:400] for t, v in by.items() if t in ('PLANT', 'SALES', 'CORP')}
    if c == 'G6' and d['et'] == 'COND':
        ctl = d['name']
        kind = next((x.get('type', '') for x in rdcsv(os.path.join(fdir(), 'controls.csv')) if x.get('name') == ctl), '')
        j['ctlType'] = kind.split('.')[-1]
        j['allFlag'] = any(re.search(r'setListBox\([^)]*' + re.escape(ctl) + r'\s*,\s*true', x) for x in (j.get('raws') or []))
    if c == 'H8' and d['et'] == 'COL':
        cr = E.crule.get(d['name'], {}); j['cellRule'] = {k: cr.get(k, '') for k in ('cell_type', 'decimals', 'separator', 'min', 'max')}
    if c == 'H9' or (c == 'H4' and d['et'] == 'SCREEN'):
        j['metaWidth'] = {col: tb.get('column_width', '') for col, tb in E.tobe.items() if tb.get('column_width')}
        if len(getattr(E, 'tobe_w_sheet', {})) > 1: j['metaWidthBySheet'] = E.tobe_w_sheet
    if c == 'E4':
        # actions.csv 에 지역 변수 선언이 없으면 AS-IS .cs 원문에서 메서드 본문을 잘라 변수→컬럼을 뽑는다
        src_cache = {}
        for e in j.get('e4', []):
            if e.get('vars'): continue
            meth = e.get('meth', '')
            for f in rdcsv(os.path.join(fdir(), 'files.csv')):
                rel = f.get('file', '')
                if not rel.endswith('.cs') or rel.endswith('.Designer.cs'): continue
                if rel not in src_cache:
                    pth = next((q for q in (os.path.join(ROOT, 'GSCM', rel), os.path.join(ROOT, 'GSCM_20260512', rel)) if os.path.exists(q)), '')
                    src_cache[rel] = open(pth, encoding='utf-8', errors='ignore').read() if pth else ''
                src = src_cache[rel]
                m = re.search(r'\b' + re.escape(meth) + r'\s*\([^)]*\)\s*\{', src)
                if not m: continue
                body = src[m.end(): m.end() + 60000]
                vars_ = {}
                for mm in re.finditer(r'\b(\w+)\s*=\s*[^;]*?Def[A-Z]\w*\.([A-Z0-9_]+)(?![A-Za-z0-9_…])', body): vars_.setdefault(mm.group(1), mm.group(2))
                for mm in re.finditer(r'\b(dt\w+)\s*=\s*Convert\.ToDateTime\(\s*(\w+)\s*\)', body):
                    if mm.group(2) in vars_: vars_[mm.group(1)] = vars_[mm.group(2)]
                e['vars'] = {k: v for k, v in vars_.items() if k in (e.get('guard') or '')}
                if e['vars']: break
    if d['et'] == 'ENTRY' and c == 'A5':
        ms = E.main_sheet
        j['asisCols'] = sorted(col for col, ge in E.geff.items() if (not ms or ge.get('sheet', '') == ms) and col not in E.popup_cols)  # AS-IS 유효 그리드 컬럼(메인 시트) — TO-BE 그리드 바인딩과 집합 비교
        j['asisVisible'] = {col: {k: v for k, v in ge.items() if re.fullmatch(r'[0-9A-Z_]{2,6}', k or '')} for col, ge in E.geff.items()}
    if d['et'] == 'SP' and c == 'A6':
        srs = [r for r in rdcsv(os.path.join(fdir(), 'sort_rules.csv')) if r['kind'] == 'SQL' and tail(r['sp']) == tail(d['name']) and (r.get('depth') or '0') == '0']
        j['sort'] = [{'guard': r['guard'][:200], 'keys': [k.strip() for k in r['keys'].split(',') if k.strip()]} for r in srs if r['keys']][:4]
        j['sortNone'] = bool(srs) and not any(r['keys'] for r in srs)
        pm, via = resolve_call_proc(d['name'])  # F4 와 같은 배선 해석(API_ID·축약명 포함)
        if via: j['callProcVia'] = via
        j['callProc'] = [{'menu': r['menu_id'], 'sheet': r['sheet'], 'btn': r['btn']} for r in sorted(pm, key=lambda r: (r['menu_id'] or '').upper() != MENU.upper())][:4]  # 2026-11-18: 공통 PROC 는 여러 화면 배선 — 이 화면 배선을 앞에 두고 자른다(SCP0096 달력 SP 허위 FAIL)
    if d['et'] == 'SP' and c == 'F4':
        # 배선 해석 = resolve_call_proc(프로시저명·API_ID·골든·정규화·토큰 1:1) — 2026-10-29 SCP0020 GET_TACT_TIME_EXCEPT · SCP0111 API_ID/축약명 허위 '배선 없음'
        pm, via = resolve_call_proc(d['name'])
        if via: j['callProcVia'] = via
        j['callProc'] = [{'menu': r['menu_id'], 'sheet': r['sheet'], 'btn': r['btn']} for r in sorted(pm, key=lambda r: (r['menu_id'] or '').upper() != MENU.upper())][:4]  # 2026-11-18: 공통 PROC 는 여러 화면 배선 — 이 화면 배선을 앞에 두고 자른다(SCP0096 달력 SP 허위 FAIL)
    if c == 'A10':
        acts = rdcsv(os.path.join(fdir(), 'actions.csv'))
        # 2026-11-09 T173(SSP0025 13번 허위 FAIL): 팝업 파일(SSP0025_ItembyDivisionPopup.cs Form_Load:182 FindData)의 로드 조회를 화면 진입 자동 조회로 잡았다
        #   — actions.csv 는 variant 칸이 없어 is_main 행 판정이 항상 참 → 화면 본체 파일 집합(main_files)으로 거른다
        _mf = main_files(fdir())
        auto = [x for x in acts if (not _mf or x.get('file', '') in _mf) and re.match(r'^(Form_Load|InitControls|DefineProperty|OnLoad|Init\w*)$', x['method']) and x['kind'] in ('CALL_LOCAL', 'CALL_EXT') and re.match(r'^(FindButton|FindData\w*|Search\w*|Retrieve\w*)$', x['target'])]
        j['auto'] = [f"{x['method']}:{x['line']} {x['raw'][:60]} [{x['guard'][:60]}]" for x in auto]
    elif c in ('G6',):
        j['raws'] = [x[:160] for x in raws if d['name'] in x][:8]
    elif c in ('C1', 'C4'):
        acts = rdcsv(os.path.join(fdir(), 'actions.csv'))
        hs = {x['value'].replace('+=', '').strip() for x in acts if x['kind'] == 'EVENT_WIRE' and re.sub(r'^this\.', '', x['target']).startswith(d['name'] + '.')}
        # Designer 연결은 events.csv 에 'this.컨트롤' 로 있다 — 이걸 안 보면 핸들러·하위 조건이 전부 비어 C1 이 재요청 여부만 판정했다(2026-11-02 DMF0005 EG084)
        hs |= {e['handler'] for e in rdcsv(os.path.join(fdir(), 'events.csv')) if re.sub(r'^this\.', '', e.get('target') or '') == d['name'] and e.get('handler') and is_cur(e)}
        body = [x for x in acts if x['method'] in hs]
        calls = {x['target'] for x in body if x['kind'] == 'CALL_LOCAL'}
        body += [x for x in acts if x['method'] in calls]
        j['handlers'] = sorted(hs)
        seen = {m.group(0) for x in body for m in RX_COND.finditer(f"{x['target']} {x['value']}") if m.group(0) != d['name'] and not NOT_COND.match(m.group(0)) and m.group(0) in E.conds}  # 화면 조건 컨트롤만(dtFromSite 같은 DataTable 변수 제외)
        j['children'] = sorted(c2 for c2 in seen if any(cond_written(x, c2) for x in body))  # 값·후보를 바꾸는 컨트롤만 — 읽기만 한 컨트롤(상위 입력)은 parents
        j['parents'] = sorted(seen - set(j['children']))
        # 하위 후보 재구성 경로: 핸들러 체인에 DB 호출(ENDPOINT)이 없으면 메모리 필터(DBUtils.Filter·Select) — TO-BE 도 클라이언트 필터면 콤보 재요청 0건이 정상(2026-10-29 SCP0020)
        j['rebindVia'] = 'db' if any(x['kind'] == 'ENDPOINT' for x in body) else 'memory'
        j['childLabels'] = {c: list(dict.fromkeys(E.aliases('COND', c)))[:6] for c in j['children']}  # 하위 조건의 화면 라벨 후보(검증 엔진이 칸을 찾는다)
        j['clear'] = [f"{x['method']}:{x['line']} {x['raw'][:80]}" for x in body if x['kind'] == 'GRID_CLEAR' or re.search(r'RowCount\s*=\s*0|DataSource\s*=\s*null|\.Clear\(|ClearSheet|ClearSpread|ClearDataSource|RemoveRows\(|Rows\.Clear|InitSpread', x['raw'])]
        # 초기화 뒤 같은 핸들러 체인이 즉시 재조회(FindData·SearchButton·Search*·Retrieve*)하면 기대는 '초기화 후 즉시 재조회' — TO-BE 자동 재조회가 정상(2026-10-30 SCP0100 CboBucketType: SetGridClear(); … FindData())
        j['requery'] = [f"{x['method']}:{x['line']} {x['target']}" for x in body if x['kind'] in ('CALL_LOCAL', 'CALL_BASE') and re.match(r'^(FindData|SearchButton|Search\w*|Retrieve\w*|Inquiry\w*|GetData\w*|LoadData\w*)$', x['target'] or '')]
    elif c == 'D6':
        acts = rdcsv(os.path.join(fdir(), 'actions.csv'))
        ins = [x for x in acts if x['method'] == 'InsertButton' and re.search(r'\.Insert\(|AddRows?\(|AddNew', x['raw'])]
        j['insert'] = [f"{x['line']} {x['raw'][:80]}" for x in ins]
    elif c == 'K4':
        acts = rdcsv(os.path.join(fdir(), 'actions.csv'))
        main = collections.Counter(x['class'] for x in acts).most_common(1)[0][0] if acts else ''
        ms = {x['method'] for x in acts if x['class'] == main}
        excl = [r for r in rmap.values() if r.get('src') == 'FE 대조표' and re.match(r'^(제외|해당 ?없음)', r.get('status', ''))]
        j['excluded'] = sorted({b for b, m in (('Edit', 'EditButton'), ('Insert', 'InsertButton'), ('Delete', 'DeleteButton'), ('Save', 'SaveButton'), ('Search', 'FindButton')) if any(m in r['text'] for r in excl)} | {'Edit'})  # 대조표가 제외로 결정한 버튼 + Edit(CR-093: TO-BE 는 편집 모드 버튼 없이 셀 직접 편집 — 사용자 결정 2026-10-30)
        j['buttons'] = [b for b, m in (('Search', 'FindButton'), ('Insert', 'InsertButton'), ('Delete', 'DeleteButton'), ('Save', 'SaveButton'), ('Edit', 'EditButton'), ('Excel', 'ExcelButton'), ('Print', 'PrintButton')) if m in ms]
        j['custom'] = sorted({m.group(1) for x in acts if 'ButtonList' in x['method'] for m in re.finditer(r'"([A-Za-z][A-Za-z ]{1,30})"', x['raw'])})
    if 'editExpect' in j: j['editExpect'] = {k: (v[:400] if isinstance(v, str) else v) for k, v in j['editExpect'].items()}
    s = json.dumps(j, ensure_ascii=False)
    # 원장 셀 상한 3000자 — 문자열을 자르면 JSON 이 깨지므로(2026-10-26 실측) 덜 중요한 키부터 줄이거나 뺀다
    # 2026-11-20 T520(SCP0028 A5 T-fc9d26c9): ENTRY 행 asisVisible(컬럼 18 × Division 14)이 아래 ('asisVisible', 4) 단계에서 앞 4컬럼만 남아
    #   TO_SITE·TRANS_MODE_CODE(메타 VISIBLE_FLAG N) 숨김 정보가 빠지고 _trace.spec A5 가 표시 컬럼으로 셈(AS-IS 17 ↔ TO-BE 15 허위 차이).
    #   → 자르기 전에 손실 없이 줄인다: 전 Division 값이 같은 컬럼은 문자열 하나로(소비자 _trace.spec visOf 가 문자열·dict 둘 다 읽음).
    #   그래도 길어 잘리면 asisVisCut=True 를 남겨 소비자가 잘린 정보로 판정하지 않게 한다(측정 경로 없음 ERROR)
    if isinstance(j.get('asisVisible'), dict) and len(s) > 3000:
        _av = j['asisVisible']
        if all(isinstance(v, dict) for v in _av.values()):
            j['asisVisible'] = {col: (next(iter(set(v.values()))) if len(set(v.values())) == 1 else v) if isinstance(v, dict) and v else v for col, v in _av.items()}
        s = json.dumps(j, ensure_ascii=False)
    _av_n = len(j['asisVisible']) if isinstance(j.get('asisVisible'), dict) else -1
    for step in (('raws', 2), ('asisVisible', 4), ('siteSamples', 2), ('e4', 3), ('d3', 3), ('m4', 2), ('widths', None), ('metaWidth', None), ('d4expr', 0), ('raws', 0), ('editExpect', None), ('asisVisible', None), ('childLabels', None), ('tobeMeta', None), ('siteSamples', None), ('e4', None), ('d3', None), ('m4', None), ('src', None), ('labels', 3)):
        if len(s) <= 3000: break
        k, n = step
        if k not in j: continue
        if n is None: j.pop(k)
        elif isinstance(j[k], list): j[k] = j[k][:n]
        elif isinstance(j[k], dict): j[k] = {kk: j[k][kk] for kk in list(j[k])[:n]}
        s = json.dumps(j, ensure_ascii=False)
    if _av_n >= 0 and j.get('et') == 'ENTRY' and (not isinstance(j.get('asisVisible'), dict) or len(j['asisVisible']) < _av_n):
        j['asisVisCut'] = True; s = json.dumps(j, ensure_ascii=False)  # T520 — 잘린 숨김 정보로 A5 를 판정하지 않는다
    if len(s) > 3000: s = json.dumps({**{'et': j.get('et'), 'name': j.get('name'), 'labels': j.get('labels', [])[:3], 'truncated': True}, **{k: j[k] for k in ('dead', 'popup', 'asisCombo', 'merge', 'viaPopup', 'popMap', 'd5Src', 'd5', 'noAssign', 'selfAssign', 'valueOnly', 'clearOnly', 'allFlag', 'ctlType', 'asisLabel', 'asisVisCut') if k in j}}, ensure_ascii=False)  # 작은 판정 키는 폴백에도 남긴다(2026-10-27 VMI_YN asisCombo 누락)
    return s


def to_ledger(inst, od, rmap):
    """원장 연결 행이 없는 인스턴스 → 원장 source=TRACE 행(rule_id=검사 ID). 재실행 시 교체하되 E2E·수동 판정은 보존"""
    p = os.path.join(od, 'verify_ledger.csv')
    if not os.path.exists(p):
        print(f'[INFO] 원장 없음({p}) — 편입 생략(run_verify 의 ledger 단계 후 실행)'); return
    with open(p, encoding='utf-8-sig') as fp:
        rd = csv.DictReader(fp); cols = rd.fieldnames; old = list(rd)
    prev = {r['row_id']: r for r in old if r.get('source') == 'TRACE'}
    keep = [r for r in old if r.get('source') not in ('MAPPING', 'TRACE')]
    add = []
    for d in inst.values():
        # linked = 요소 실측(RULE_SCREEN·SEARCH·COLUMN·ASIS·SP·MSG 원장 행)만 — GENERAL/DEFECT/CONFIRMED 행은 소비자(상속)라 연결로 치지 않는다
        #   (2026-10-30 T14: judge 가 GENERAL K4 를 판정한 뒤 2차 --to-ledger 가 'linked' 로 보고 측정된 TRACE K4 FAIL 행을 버리던 되먹임)
        linked = d['et'] == 'LEDGER' or any(h[1].startswith('원장 ') and not re.search(r'\b(GENERAL|DEFECT|CONFIRMED)\b', h[1]) for h in d['hits'])
        rid0 = trace_id(d['key']); pr0 = prev.get(rid0, {})
        measured_now = bool(pr0) and pr0.get('result') in ('PASS', 'FAIL', 'NA', 'ERROR', '판정필요') and re.match(r'^(E2E|수동(?! 사용자판정))', pr0.get('tobe_ref', '')) and not re.match(r'^(실측\[T-[0-9a-f]+\]: )?(검증엔진|선행 대조표 |행 집계|진입점 집계|대조표 상태 미구현|선행 미구현에 종속)', pr0.get('evidence') or '')
        # 원장에 그 검사 행이 이미 있으면 건너뛴다 — 단 검증 엔진(@trace) 구현 검사인데 원장 행이 전부 미실행이면 엔진이 실행하도록 TRACE 행을 만든다(SEARCH C1 Div 등)
        # A6 는 정적 대조(원장 SP 행)와 E2E 실측(TRACE 행)이 별개 증거 — 둘 다 남긴다 · 이번 실행에 실측된 TRACE 행은 어떤 경우에도 버리지 않는다(T14)
        if linked and d['check'] != 'A6' and not measured_now and not (d['check'] in ENGINE_CHECKS and all(h[0] == 'NOT_RUN' for h in d['hits'] if h[1].startswith('원장 '))): continue
        df = DEFS.get(d['check'], {}); fam = d['check'][0] if re.match(r'^[A-N]\d', d['check']) else FAM.get(df.get('layer', 'GEN'), 'G')
        rid = trace_id(d['key']); pr = prev.get(rid, {})
        res = d['static'][0] if d['static'] else ('NOT_RUN' if d['result'] in ('NOT_RUN', 'NOPATH', 'TODO', 'BLOCKED') else d['result'])
        if d['result'] == 'BLOCKED': res = 'FAIL'  # 선행 미구현(W1) 에 종속 — 사용자 지시(2026-10-26): 미구현 = FAIL, 종속 검사도 FAIL(구현 후 자동 재검증, W8)
        res = {'REVIEW': '판정필요', 'WARN': '판정필요'}.get(res, res)
        ev = d['static'][1] if d['static'] else d['why']
        tobe = ''
        pev = pr.get('evidence') or ''
        # 2026-11-17: '수동 사용자판정' 은 judge 가 매 실행 다시 얹는다 — 이전 행을 실측으로 보존하면 검사기 원판정이 갱신되지 않는다(SCP0104 UC-02 회귀 보고 원판정 FAIL 고착)
        measured = pr.get('result') not in (None, '', 'NOT_RUN') and re.match(r'^(E2E|수동(?! 사용자판정))', pr.get('tobe_ref', '')) and not re.match(r'^(실측\[T-[0-9a-f]+\]: )?(검증엔진|선행 대조표 |행 집계|진입점 집계|대조표 상태 미구현|선행 미구현에 종속)', pev) and not (pr.get('tobe_ref', '').startswith('수동') and not pev.startswith('[사용자판정]')) \
            and pr.get('tobe_ref', '') != '수동 사용자판정(CheckList)'  # 파생 증거·해제된 사용자판정은 보존 대상 아님(2026-10-27) · CheckList 사용자판정은 judge 가 매번 다시 반입 — 여기서 보존하면 검사기 자신의 판정(원판정)이 다시 계산되지 않아 회귀 오라클이 무력화됨(2026-10-30 T12)
        cond_now = CLEAN(engine_condition(d, rmap)); cond_prev = pr.get('condition') or ''
        if measured and cond_prev and cond_prev != cond_now and not (pr.get('tobe_ref', '').startswith('수동')) and not d.get('dead'):  # dead = 정적 결론(검사 대상 아님)이 우선 — 재측정 대상이 아니다(2026-10-30)
            # 2026-10-29(재발 방지): 검사 조건(배선·라벨·대상)이 바뀌었으면 옛 E2E 판정은 그 조건의 것 — 보존하지 않고 재측정 대상으로(미실행). 옛 FAIL 이 조치 필요에 남던 원인
            measured = False; ev = f"[재측정 필요] 검사 조건 변경(이전 판정 {pr.get('result')} 보류: {(pr.get('evidence') or '')[:160]})"; res = 'NOT_RUN'
        if measured and (not d['static'] or d['check'] == 'X-NOTIMPL'):
            res, ev, tobe = pr['result'], pr.get('evidence', ''), pr['tobe_ref']  # 검증 엔진·사람 판정 보존 — X-NOTIMPL(대조표 미구현) 도 W9 실측이 있으면 실측이 정답(2026-10-27 사용자: 확인 없이 FAIL 처리하면 보완 불가)
            if d['check'] == 'X-NOTIMPL':
                rr = rmap.get(d['name'], {}); ev = (f"[대조표 {d['name']} '{(rr.get('label') or '')[:70]}' 상태 '미구현' — 실측으로 판정] " + ev)[:1400]
                if res == 'PASS': ev = (ev + ' ⇒ 대조표 상태가 실측과 다름(이미 구현됨) — 대조표 상태 갱신 대상')[:1500]
        elif d['result'] == 'BLOCKED':
            # 선행 미구현 종속 행 — 그 미구현 행의 W9 실측이 있으면 실측 결과를 상속(실측 PASS 면 종속 검사도 막히지 않음 → 다음 실행에서 정상 실행되게 NOT_RUN)
            srcs = [(rid, prev.get(trace_id(f'X-NOTIMPL|ROW:{rid}'), {})) for rid in d['rows'] if rid in rmap]
            srcs = [(rid, q) for rid, q in srcs if q.get('result') in ('PASS', 'FAIL', 'NA') and re.match(r'^(E2E|수동)', q.get('tobe_ref', ''))]
            if srcs:
                rid0, q0 = srcs[0]; res = 'NOT_RUN' if q0['result'] == 'PASS' else q0['result']
                ev = (f"선행 대조표 {rid0} '{(rmap[rid0].get('label') or '')[:60]}' 실측 결과 상속({q0['result']}): {q0.get('evidence', '')[:700]}")[:1500]; tobe = q0.get('tobe_ref', '')
        add.append({**{c: '' for c in cols}, 'row_id': rid, 'source': 'TRACE', 'family': fam, 'rule_id': d['check'], 'axis': AXIS.get(fam, ''), 'area': '대조표',
                    'target': CLEAN(f"{d['display'][:80]}" if d['et'] != 'ROW' else f"{d['name']} · {(rmap.get(d['name'], {}).get('label') or rmap.get(d['name'], {}).get('section', ''))[:70]}"),
                    'condition': CLEAN(engine_condition(d, rmap)), 'oracle': 'O1', 'expected': CLEAN(f"{df.get('how', '')} — 대조표 {len(d['rows'])}행" + (f" · 요지: {rmap[d['name']].get('label', '')[:120]}" + (f" · 사유: {rmap[d['name']].get('why', '')[:160]}" if rmap[d['name']].get('why') else '') if d['et'] == 'ROW' and d['name'] in rmap else '')),
                    'asis_ref': CLEAN(d.get('asis_ref') or ' '.join(dict.fromkeys(d['cs']))[:200] or ' '.join(d['rows'][:3])[:200]), 'method': df.get('method', 'E2E'),  # T480 asis_ref
                    'result': res, 'evidence': CLEAN(ev[:900]), 'tobe_ref': tobe or ('STATIC mapping_trace' if d['static'] else ''),
                    'note': f"impl={df.get('impl', '?')} · {df.get('checker', '')[:60]} · key={d['key'][:80]}"})
    with open(p, 'w', encoding='utf-8-sig', newline='') as fp:
        w = csv.DictWriter(fp, fieldnames=cols); w.writeheader(); [w.writerow(r) for r in keep + add]
    c = collections.Counter(r['rule_id'] for r in add)
    print(f'원장 편입: TRACE {len(add)}행(원장 연결 없던 검사 인스턴스) — ' + ' '.join(f'{k}:{v}' for k, v in c.most_common(12)) + f' → {p}')


def summarize(out, inst, od, asis, page, mpath, n_fe, n_act):
    cnt = collections.Counter(x['verdict'] for x in out)
    by_check = collections.defaultdict(collections.Counter); by_layer = collections.defaultdict(collections.Counter)
    for d in inst.values():
        by_check[d['check']][d['result']] += 1; by_layer[LNAME.get(d['layer'], d['layer'])][d['result']] += 1
    reasons = collections.Counter()
    for x in out:
        if x['verdict'] == '미검증':
            for kv in x['checks'].split(' '):
                v = kv.split('=', 1)[-1]
                if v and v not in ('PASS', 'NA'): reasons[v] += 1
    todo = {k: sum(c.values()) for k, c in by_check.items() if c.get('TODO')}
    summ = {'version': 2, 'menu_id': MENU, 'asis_id': asis, 'generated': datetime.datetime.now().isoformat(timespec='seconds'), 'mapping_file': os.path.relpath(mpath, ROOT) if mpath else '',
            'rows': len(out), 'fe_rows': n_fe, 'action_rows': n_act, 'fe_page': os.path.relpath(page, ROOT) if page else '', 'fe_mapping_missing': bool(page) and not mpath,
            'verdict': dict(cnt), 'instances': len(inst), 'instance_result': dict(collections.Counter(d['result'] for d in inst.values())),
            'by_layer': {k: dict(v) for k, v in by_layer.items()}, 'by_check': {k: dict(v) for k, v in sorted(by_check.items())}, 'todo_checks': todo, 'unverified_reasons': dict(reasons)}
    json.dump(summ, open(os.path.join(od, 'mapping_trace_summary.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ST = ['PASS', 'FAIL', 'WARN', 'REVIEW', 'ERROR', 'NA', 'NOT_RUN', 'NOPATH', 'TODO', 'BLOCKED']
    L = [f'# 대조표 ↔ 검증 추적표 v2 — {MENU} (AS-IS {asis}) · {summ["generated"]}', '',
         '> 대조표의 **모든 행이 검증 대상**이다(제외·해당없음 행 = 사유 근거 검사 X-REASON). 행마다 카탈로그(`mapping_checks.csv`)가 정한 검사를 대상 단위 인스턴스로 묶어 판정한다.',
         '> **NOT_RUN** = 검사기 있음·이 대상 미실행 · **TODO** = 검사기 미구현(검증 엔진 구현 대상) · **BLOCKED** = 대조표 상태 미구현(구현 엔진 대상 — 구현 후 검증) · REVIEW = 판정필요', '',
         f"- 대상: FE 대조표 {n_fe}행{' (' + summ['mapping_file'] + ')' if mpath else ' (없음)'} · AS-IS 액션 {n_act}행(진입점 + 전 문장) = **{len(out)}행** → 검사 인스턴스 **{len(inst)}개**",
         '- 행 판정: ' + ' · '.join(f'{k} {v}' for k, v in cnt.most_common()),
         '- 인스턴스 결과: ' + ' · '.join(f'{k} {v}' for k, v in collections.Counter(d['result'] for d in inst.values()).most_common()), '',
         '## 검사별', '', '| 검사 | 층 | 검사기 | ' + ' | '.join(ST) + ' | 방법 |', '|---' * (len(ST) + 4) + '|']
    for k in sorted(by_check, key=lambda k: (LAYERS.index(DEFS.get(k, {}).get('layer', 'GEN')) if DEFS.get(k, {}).get('layer', 'GEN') in LAYERS else 99, k)):
        df = DEFS.get(k, {}); c = by_check[k]
        L.append(f"| {k} | {LNAME.get(df.get('layer', ''), '')} | {'있음' if df.get('impl') == 'Y' else '**미구현**'} | " + ' | '.join(str(c.get(s, 0)) for s in ST) + f" | {df.get('how', '')[:60]} |")
    L += ['', '## 층별', '', '| 층 | ' + ' | '.join(ST) + ' |', '|---' * (len(ST) + 1) + '|']
    for k in [LNAME[x] for x in LAYERS]:
        c = by_layer.get(k, {}); L.append(f'| {k} | ' + ' | '.join(str(c.get(s, 0)) for s in ST) + ' |')
    L += ['', '## FAIL 인스턴스', ''] + [f"- {d['key']} — {d['why'][:160]} (대조표 {len(d['rows'])}행)" for d in inst.values() if d['result'] == 'FAIL'][:300]
    L += ['', '## TODO — 검증 엔진 구현 대상(검사기 없음)', ''] + [f"- {k}: {v}개 — {DEFS.get(k, {}).get('how', '')}" for k, v in sorted(todo.items(), key=lambda x: -x[1])]
    L += ['', '## NOT_RUN — 검사기 있음·실행 필요(상위 200)', ''] + [f"- {d['key']} — {d['why'][:120]}" for d in inst.values() if d['result'] == 'NOT_RUN'][:200]
    open(os.path.join(od, 'mapping_trace.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f"{MENU}: 대조표 {len(out)}행(FE {n_fe} · 액션 {n_act}) → 인스턴스 {len(inst)} — 행 " + ' · '.join(f'{k} {v}' for k, v in cnt.most_common())
          + ' | 인스턴스 ' + ' · '.join(f'{k} {v}' for k, v in collections.Counter(d['result'] for d in inst.values()).most_common()) + f" → Doc/verify/{MENU}/mapping_trace.md")


if __name__ == '__main__':
    if _SELFTEST:
        sys.exit(selftest())
    sys.exit(main())
