"""AS-IS 그리드 잠금 규칙 전개 + 컬럼별 편집 기대표 (v2 — 2026-10-30 SCP0111 D1 전면 UNKNOWN 계기 · 검사기 결함 T11)

  python tools/Harness/verify/facts_lockrules.py <AS-IS ID> [--class <메인 클래스명>]

산출 (Doc/asisfacts/screens/<ID>/):
  lock_rules.csv   AS-IS GRID_LOCK 액션 1건 = 1행 — 범위를 AS-IS 컬럼 순서로 전개 · 가드를 정규형 조건(cond)으로 · 잠금 인자가 변수면 lock_expr
  edit_expect.csv  컬럼별 기대 — 신규행 / 기존행(편집모드) 각각 Y(편집 가능) · N(잠금) · COND(조건부 — *_rules 에 순서 있는 규칙 JSON) · UNKNOWN(해석 실패 사유)

AS-IS 동작 근거(프레임워크):
  · 조회 직후 LockColumn(0, Max, true) = 전체 잠금(조회 모드) — TO-BE 는 편집 모드가 없어(사용자 결정 2026-10-30) **편집 모드 ON** 상태를 기대로 삼는다
  · EditButton 경로: SwitchLock() 로 전체 해제 후 LockColumn/LockRange 를 **원문 순서대로** 적용 → 기존행 기대 = 규칙 목록을 순서대로 평가한 마지막 상태(기본 편집 가능)
  · InsertButton 경로(InsertRow 등 CALL_LOCAL 피호출 포함): siMain.Insert() 가 신규행 전체 해제 → 그 뒤 LockRange(insCell, …) 만 잠금 → 신규행 기대
v2 해석(화면 독립 — 화면 리터럴 없음):
  · 컬럼 상수 접두 = 화면 코드의 Def* 클래스 전부(DefColumns·DefMain·…) — 종전 DefColumns 고정이 SCP0111(DefMain) 전 잠금을 UNRESOLVED 로 만들었다
  · GetColumnIndex(변수): 같은 메서드의 변수 정의를 따라간다 — dtX.Rows[..][Def*.YYYYMM] 이고 dtX = Data.Common(Data.Type.CalendarMonth…) 이면 런타임 컬럼 패밀리 '<DYNAMIC:CalendarMonth>'(facts_dyncols 와 같은 키)
  · 가드 정규형: GROUP==\"ADMIN\"(NowGroupID 변수) · DIV!=\"82\"(Division 콤보 변수) · COL(SEQ_FLAG)[1:2]==\"6\"(GetValue(iRow, …Def*.COL)… + Substring) · COL(SELF)==\"\"(잠그는 바로 그 셀 값) ·
    TRUE 로 접는 것 = null 검사 · IsEditMode(편집 모드 ON 가정) · IsLock==false · 행/달력 for 루프 · 'else of (X)' = !(X) · 그 밖 = RAW(원문) — 평가 불가 표식(판정은 ERROR, FAIL 아님)
  · 잠금 인자가 변수(!isEdit)면 그 변수의 대입(값 true 인 가드)을 따라 조건으로 전개한다
"""
import argparse
import csv
import json
import os
import re
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from asis_live import dead_methods, _src_path  # noqa: E402
from facts_combosrc import strip_comments  # noqa: E402
from asis_variant import is_main, is_cur  # 2026-11-09 T172: variant 'only' 화면(SSP 등 180) = 현행 — 판정 단일 원천

try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
RX_DEFCOL = re.compile(r'\bDef\w+\.([A-Za-z_][A-Za-z0-9_]*)')  # 2026-11-12 T265: 이름 전체(종전 [A-Z0-9_]+ 는 EditFlag 를 E 로 잘랐다) — 값은 Resolver.defcol() 로
RX_TABLE_FAMILY = re.compile(r'Data\.Common\(\s*Data\.Type\.(\w+)')
RX_GROUP_SRC = re.compile(r'NowGroupID|GroupID"\]|UserGroup', re.I)
RX_DIV_SRC = re.compile(r'Division|DIVISION', re.I)
# 2026-11-28 VMO 20261128025848_SELF: 프레임워크 신규 행 해제 호출 = Insert() 와 Insert2(int).
# DMF0020 InsertRow:1997 siMain.Insert2(n) · SpreadInfo.cs:8994~8998 Insert2(int) 가 Insert():8570~8574 와 같은 범위를 Locked=false 로 풂. InsertRow 는 불일치
RX_FW_INSERT = re.compile(r'\.Insert2?\s*$')
# 시작 칸 이동 판정(skip_cover)이 잠금 문장을 찾는 앞줄 수. 2026-11-29 T732(VMO 20261129094559_SELF): 30 → 80
#   (DMF0003_MktFcst EditButton:1201 LockRange(iRow, iStartCol, iRow, iResultCol2, true) → :1252 iStartCol = iResultCol2, 51줄 거리. 사이 1218~1231 주석)
SKIP_COVER_LINES = 80
# 2026-12-01 VMO 20261130224534_SELF_2: 시작 칸 '칸 + 변수'의 변수를 0 이상으로 채택하는 조회 칸. 아래 기준을 모두 채운 칸만 등록함
#   ① 값 출처가 조회 SP 의 칸이고 SP 원문(Doc/asisfacts/db/modules)에 NULL 을 0 으로 바꾸는 식(rx)이 있음. 생성 때마다 다시 확인하고 없으면 채택하지 않음
#   ② AS-IS 개발 DB 조회에서 출처 칸이 정수형이고 음수 0행. 조회 시각과 행 수를 basis 에 적음
#   ③ 화면 코드에 그 칸에 값을 쓰는 문장(SetValue, SetText, .Value =, .Text =)이 없음. 변수 대입은 nonneg_var 가 확인
#   DB 제약이 없으면 하한으로만 쓰고 범위는 근사(LOOP~). 음수가 확인되면 행을 지움. 운영 DB 값은 미확인
#   '칸 + 변수 + 1' 이므로 변수가 -1 이어도 시작은 같은 칸이고 -2 이하부터 고정 칸에 닿음
NONNEG_COLS = {('DMF0045', 'SHIP_FROZEN'): {
    'sp': 'dbo.DMF0045_GET_SHIPMENT_REQUEST', 'rx': r'ISNULL\(\s*FZ\.SHIP_FROZEN\s*,\s*0\s*\)\s*AS\s+SHIP_FROZEN',
    'basis': '2026-11-30 22:40 AS-IS 개발 DB SCM_MST_SITE VALID_YN=Y 2,723행(int) 음수 0행, CHECK 제약 없음'},
    # 2026-12-03 VMO 20261203042219_SELF: SSP0046_ShipmentRequest.cs EditButton:563·574 = DMF0045 EditButton 과 같은 코드(iStartCol + SHIP_FROZEN + 1)
    ('SSP0046', 'SHIP_FROZEN'): {
    'sp': 'dbo.SSP0046_GET_SHIPMENT_REQUEST', 'rx': r'FN_GET_ANL_SHIP_FROZEN_DAY_CNT\]?\(.*\bAS\s+SHIP_FROZEN',
    'basis': 'SP :1904 함수 반환, FN_GET_ANL_SHIP_FROZEN_DAY_CNT.sql:21~53 W 구간 >= 1, 그 밖 SCM_MST_SITE.SHIP_FROZEN(DMF0045 basis 음수 0행) 또는 0'}}


def nonneg_cols(sid, root=None):
    """NONNEG_COLS 중 화면 sid 의 칸(기준 ①을 지금 SP 원문으로 확인한 것)"""
    out = set()
    for (s, c), b in NONNEG_COLS.items():
        if s != sid:
            continue
        try:
            with open(os.path.join(root or ROOT, 'Doc', 'asisfacts', 'db', 'modules', b['sp'] + '.sql'), encoding='utf-8', errors='replace') as f:
                lines = [x.split('--')[0] for x in f]
        except OSError:
            continue
        if any(re.search(b['rx'], x, re.I) for x in lines):
            out.add(c)
    return out


# 2026-11-26 T685 조회 결과 존재 가드(ds.Tables[n].Rows.Count > 0 · ds.Tables[n] != null) · 2026-11-28 T721 마지막 행 값 가드
# (ds.Tables[n].Rows[ds.Tables[n].Rows.Count - 1]["COL"].ToString() != "" · 3번째 묶음이 잡히면 같은 가드 안 바인딩 경로만 TRUE)
RX_DATA_EXISTS = re.compile(r'RAW\(\s*(\w+)\.Tables\[(\d+)\](?:\.Rows\.Count\s*>\s*0|\s*!=\s*null|(\.Rows\[\s*\1\.Tables\[\2\]\.Rows\.Count\s*-\s*1\s*\]\[\s*"\w+"\s*\]\.ToString\(\)\s*!=\s*(?:""|[Ss]tring\.Empty)))\s*\)')
_FW_CONST = None


# 2026-12-03 VMO 20261201183138_SELF(SSP0020 FindData_Main:307 'if (dsBinding.Tables[1].Rows.Count > 0 && isReLoad == false)'):
#   메서드 bool 매개변수(기본값 상수)를 그 기본값과 비교한 원자. 인자 없이 부르는 호출이 원문에 있고(조회 경로 · SSP0020 cs:116·750·894 FindData_Main())
#   잠금이 같은 가드 안 바인딩 뒤에 있으면(바인딩된 행은 이 가드가 참일 때만 생김) 기본값으로 평가해 참이면 TRUE 로 접는다. 거짓이면 그대로 둔다(다른 경로 인자 미확인)
_RX_PARAM_ATOM = re.compile(r'RAW\(\s*(!?)\s*(\w+)\s*(?:(==|!=)\s*(true|false)\s*)?\)')


def method_bool_defaults(src_text, method):
    """원문에서 메서드 선언의 bool 매개변수 기본값 {이름: True/False} · 인자 없는 호출 수. 선언이 없거나 2개 이상이면 ({}, 0)"""
    decl = [m_ for m_ in re.finditer(r'(?:^|\n)[ \t]*(?:(?:private|public|protected|internal|static|async|override|virtual)\s+)*[\w<>\[\],.]+\s+' + re.escape(method) + r'\s*\(([^)]*)\)\s*(?=\{|\n)', src_text)]
    if len(decl) != 1:
        return {}, 0
    ps = {}
    for p_ in decl[0].group(1).split(','):
        mp = re.fullmatch(r'\s*bool\s+(\w+)\s*=\s*(true|false)\s*', p_)
        if mp:
            ps[mp.group(1)] = mp.group(2) == 'true'
    calls = len(re.findall(r'(?<![\w.])' + re.escape(method) + r'\s*\(\s*\)', src_text))
    return ps, calls


def param_default_fold(cond, defaults, calls):
    """RAW(p == false) · RAW(!p) · RAW(p) · RAW(p != true) 원자 중 p 가 기본값 매개변수이고 인자 없는 호출이 있으면 기본값으로 평가 · 참인 원자만 TRUE"""
    if not cond or 'RAW(' not in cond or not defaults or calls < 1:
        return cond

    def f(mm):
        neg, p, op, lit = mm.group(1), mm.group(2), mm.group(3), mm.group(4)
        if p not in defaults or (neg and op):
            return mm.group(0)
        v = defaults[p]
        if op:
            v = (v == (lit == 'true')) if op == '==' else (v != (lit == 'true'))
        elif neg:
            v = not v
        return 'TRUE' if v else mm.group(0)
    new = _RX_PARAM_ATOM.sub(f, cond)
    return cond if new == cond else spec_sheet(new, None)


# 2026-12-10 VMO 20261209232524_SELF(SSP0200 FindData_Main:1555~1570): 조회 결과 행 루프 안 지역 변수 비교 뒤 표 전체 칸 잠금
#   1555 siMain.Query(ds, true) · 1560 foreach (DataRow r in ds.Tables[0].Rows) · 1563 operation = r["OPERATION_GROUP"].SafeString() · 1564 if (operation == "E") · 1570 siMain.LockColumn(0, Max, true)
#   LockColumn 은 행과 상관없이 표 전체를 잠그므로 조회 결과에 E 행이 1건이라도 있으면 잠김 = EXISTS(OPERATION_GROUP=="E")(condeval EXISTS).
#   조건 4개가 모두 맞을 때만 바꾼다: ① 잠금 API = LockColumn ② 같은 메서드 앞줄 같은 컨트롤 GRID_BIND 값 (ds) · (ds.Tables[0]) (뒤 bool 인자 허용) · 바인딩 가드가 루프 바깥 가드와 같거나 그 앞
#   ③ 가드 끝 2마디 = 'foreach (DataRow r in ds.Tables[0].Rows) ▸ if (v == "lit")' ④ v 대입이 루프 시작 ~ 잠금 줄 사이에 r["COL"](SafeString·ToString 허용) 정의 1개뿐
def row_loop_exists(cond, guard, src_lines, ln, api, binds):
    """binds = [(바인딩 가드, 바인딩 값)] · src_lines = 주석 뺀 원문 줄(1줄 = 0번) · ln = 잠금 줄 번호"""
    if api != 'LockColumn' or not cond or 'RAW(' not in cond or not src_lines:
        return cond
    segs = [s_.strip() for s_ in (guard or '').split(' ▸ ')]
    if len(segs) < 2:
        return cond
    mf = re.fullmatch(r'foreach\s*\(\s*DataRow\s+(\w+)\s+in\s+(\w+)\.Tables\[0\]\.Rows\s*\)', segs[-2])
    mi = re.fullmatch(r'if\s*\(\s*(\w+)\s*==\s*"([^"]*)"\s*\)', segs[-1])
    if not mf or not mi:
        return cond
    rv, ds = mf.groups(); v, lit = mi.groups()
    outer = ' ▸ '.join(segs[:-2])
    rx_bv = re.compile(r'\(\s*' + re.escape(ds) + r'(?:\.Tables\[0\])?\s*(?:,\s*(?:true|false)\s*)?\)')
    if not any(rx_bv.fullmatch((bv or '').strip()) and (not bg or bg == outer or outer.startswith(bg + ' ▸ ')) for bg, bv in binds):
        return cond
    rx_fe = re.compile(r'\bforeach\s*\(\s*DataRow\s+' + re.escape(rv) + r'\s+in\s+' + re.escape(ds) + r'\.Tables\[0\]\.Rows\s*\)')
    fl = next((i for i in range(min(ln, len(src_lines)) - 1, -1, -1) if rx_fe.search(src_lines[i])), None)
    if fl is None:
        return cond
    body = '\n'.join(src_lines[fl:ln])
    defs = re.findall(r'\b(?:string|var)\s+' + re.escape(v) + r'\s*=\s*' + re.escape(rv) + r'\s*\[\s*"(\w+)"\s*\](?:\.SafeString\(\)|\.ToString\(\))?\s*;', body)
    sets = re.findall(r'\b' + re.escape(v) + r'\s*(?:=(?!=)|\+=)', body)
    if len(defs) != 1 or len(sets) != 1:
        return cond
    new = re.sub(r'RAW\(\s*' + re.escape(v) + r'\s*==\s*"' + re.escape(lit) + r'"\s*\)', lambda _m: f'EXISTS({defs[0]}=="{lit}")', cond)
    return cond if new == cond else spec_sheet(new, None)


def fw_consts():
    """T542(2026-11-25 SCP0005 FACT-c0e149fc): 프레임워크 CAppSetting 의 `public const string X = "v";` 상수(CAppSetting.cs:149~151 FlagM·FlagI·FlagD) → {'CAppSetting.X': '"v"'}
    종전엔 StringY·StringN 두 개만 코드에 적어 'action != CAppSetting.FlagI' 가 RAW 였다. 원문을 읽는다(하드코딩 없음 · 파일 없으면 빈 표)"""
    global _FW_CONST
    if _FW_CONST is None:
        _FW_CONST = {}
        fp = os.path.join(ROOT, 'GSCM', '01.Framework', 'GSCM.Windows.Forms', 'Utility', 'CAppSetting.cs')
        try:
            txt = open(fp, encoding='utf-8-sig', errors='replace').read()
        except OSError:
            txt = ''
        for k, v in re.findall(r'\bpublic\s+const\s+string\s+(\w+)\s*=\s*"([^"]*)"\s*;', txt):
            _FW_CONST.setdefault(f'CAppSetting.{k}', f'"{v}"')
        # 2026-11-26 T674(DMF0003 EditButton:1248 등 27원자 'GetText(iRow, …StringAction) == CAppSetting.StringI'): 'public static string StringI { get { return m_sI; } }'
        #   + 'private readonly static string m_sI = "I";' 형태 속성도 필드 값으로 푼다(CAppSetting.cs:105~113 · 618~640)
        fld = dict(re.findall(r'\b(?:private|internal|public)\s+(?:readonly\s+)?static\s+(?:readonly\s+)?string\s+(\w+)\s*=\s*"([^"]*)"\s*;', txt))
        for k, f_ in re.findall(r'\bpublic\s+static\s+string\s+(\w+)\s*\{\s*get\s*\{\s*return\s+(\w+)\s*;\s*\}\s*\}', txt):
            if f_ in fld:
                _FW_CONST.setdefault(f'CAppSetting.{k}', f'"{fld[f_]}"')
    return _FW_CONST
EXP_COLS = ['column', 'asis_visible', 'new_row', 'existing_row', 'new_row_cond', 'existing_cond', 'ambiguous', 'ref', 'control', 'sheet']
LOCK_COLS = ['method', 'line', 'api', 'scope', 'locked', 'lock_expr', 'columns', 'expand', 'cond', 'guard', 'control', 'raw', 'file', 'variant']
# 2026-11-27 T688: file = 잠금 문장 파일(확장자 없음) · variant = 'Y' 면 메뉴 기준 클래스가 아닌 다른 현행 본체 클래스의 문장(edit_expect 계산에는 안 씀 · 원장 ASIS 행 조건 평가용)


RX_DYN_NAME = re.compile(r'"[A-Za-z_]*[A-Za-z]_"\s*\+')  # T758: 칸 이름 = 접두 문자열 + 값(기간 동적 칸)


def list_index(expr):
    """T758: 목록 원소 식 'list[x]' → 목록 이름, 아니면 ''(list_EDIT_Week[x] · list_EDIT_Month[0])"""
    m = re.fullmatch(r'([A-Za-z_]\w*)\[\s*\w+\s*\]', (expr or '').strip())
    return m.group(1) if m else ''


def own_if(lines, i):
    """T764: 줄 i(1부터)의 문장을 바로 감싼 if·else if 의 조건(한 줄 조건만). 바로 바깥이 if 가 아니거나 못 읽으면 ''. 반환 (조건, if 줄)"""
    def head(k):
        while k >= 1 and not lines[k - 1].strip():
            k -= 1
        m = re.fullmatch(r'\s*(?:\}\s*)?(?:else\s+)?if\s*\((.*)\)\s*\{?\s*', lines[k - 1]) if k >= 1 else None
        return (m.group(1).strip(), k) if m and Resolver._balanced(m.group(1)) else ('', 0)
    p = i - 1
    while p >= 1 and not lines[p - 1].strip():
        p -= 1
    if p < 1:
        return '', 0
    t = lines[p - 1].strip()
    if not t.endswith(('{', ';', '}')):  # 중괄호 없는 머리(if · else · for)가 바로 위 줄
        return head(p)
    d = 0
    for k in range(p, max(0, p - 120), -1):
        d += lines[k - 1].count('}') - lines[k - 1].count('{')
        if d < 0:
            return head(k if lines[k - 1].strip() != '{' else k - 1)
    return '', 0


def list_dyn_start(lines, lists, order, base):
    """T764(DMF0021 EditButton:1005 · DMF0021_SalesPlan.cs:774~918 list_EDIT_Week, list_EDIT_Month): 목록의 모든 Add 줄을 바로 감싼 if 가
    'GetColumnTag(<Add 변수>).IndexOf("<접두>_") == 0' 을 && 조건으로 갖고 그 접두로 시작하는 정적 칸이 order 에 없으면 목록에는 기간 동적 칸만 있음 → len(order).
    한 곳이라도 어긋나면 base(종전 시작)"""
    names = '|'.join(map(re.escape, lists))
    n = 0
    for i, s in enumerate(lines, 1):
        if re.search(r'(?<![\w.])(?:' + names + r')\.(?:AddRange|Insert|InsertRange)\(', s):
            return base
        ms = re.search(r'(?<![\w.])(?:' + names + r')\s*=(?!=)\s*([^;]+);', s)
        if ms and not re.match(r'new\s+List<int>\(\s*\)$', ms.group(1).strip()) and re.sub(r'\.ToList\(\)$', '', ms.group(1).strip()) not in lists:
            return base
        if not re.search(r'(?<![\w.])(?:' + names + r')\.Add\(', s):
            continue
        m = re.fullmatch(r'\s*(?:' + names + r')\.Add\(\s*([A-Za-z_]\w*)\s*\);\s*', s)
        if not m:
            return base
        v = re.escape(m.group(1))
        cond, k = own_if(lines, i)
        px = [x.group(1) for c in Resolver._split(cond, '&&') for x in [re.fullmatch(r'[\w.]+\.GetColumnTag\(\s*' + v + r'\s*\)\.IndexOf\(\s*"(\w+_)"\s*\)\s*==\s*0', c.strip())] if x] if cond and len(Resolver._split(cond, '||')) == 1 else []
        if not px or any(c.upper().startswith(px[0].upper()) for c in order):
            return base
        if any(re.search(r'(?<![\w.])' + v + r'\s*(?:[-+]?=(?!=)|\+\+|--)|(?:\+\+|--|\b(?:ref|out)\s+)' + v + r'\b', l) for l in lines[k:i - 1]):
            return base  # 검사 뒤 변수를 옮김
        n += 1
    return len(order) if n else base


def end_after_start(guard, start, end):
    """T758: 가드에 '시작식 < 끝변수' 또는 '시작식 == 끝변수' 가 있는가(끝 칸이 시작 칸보다 앞서지 않는 근거 · DMF0021 InsertRow:3275)"""
    e = re.match(r'\s*([A-Za-z_]\w*)\s*(?:-\s*1\s*)?$', end or '')
    if not e:
        return False
    z = lambda t: re.sub(r'\s+', '', t)
    g = z(guard or '')
    # 부정(else of) 조각은 근거가 아님
    g = '▸'.join(p for p in g.split('▸') if not p.startswith('elseof'))
    return any(z(start) + op + e.group(1) + t in g for op in ('<', '==') for t in (')', '&&', '||'))


SPEC_MARK = 'lock_rules file 일치(T688)'


def consumer_file_aware(root=None):
    """T688·T689 출력 켜짐 조건: 잠금 규칙을 줄 번호로 찾는 시험(Doc/e2e/specs/_trace.spec.ts condOfLine · D3 조건부 잠금 시험)이 file 칸까지 맞출 때만.
    줄 번호만 맞추면 다른 파일의 같은 줄 규칙으로 평가된다(DMF0042 D3 ASIS 294행 기준 다른 파일 규칙 8 → 104 · 11-27 10:5x 모의). 시험 파일에 SPEC_MARK 문구가 2곳 이상이면 켬"""
    sp = os.path.join(root or ROOT, 'Doc', 'e2e', 'specs', '_trace.spec.ts')
    try:
        return open(sp, encoding='utf-8', errors='replace').read().count(SPEC_MARK) >= 2
    except OSError:
        return False


def cond_out(rows):
    """T689: 파일에 쓸 잠금 행. 가드가 있는데 정규형이 항상 참으로 접힌 문장의 빈 cond 를 TRUE 로(내부 계산 값은 그대로)"""
    return [({**l, 'cond': 'TRUE'} if not (l.get('cond') or '').strip() and (l.get('guard') or '').strip() and l.get('api') not in ('SwitchLock', 'SetLockFlag') else l) for l in rows]


def lock_id(r):
    """잠금 문장 식별 = (파일, 줄, 컨트롤, 원문). 2026-11-30 T753(개선안 20261130091445_SELF): 줄 번호만 보면 다른 파일의 같은 줄 문장이 빠짐(DMF0042 InsertRow:1275, 1279)"""
    return (r.get('file') or '', str(r.get('line')), r.get('control') or '', r.get('raw') or '')


def merge_variant(main_rows, extra):
    """메인 잠금 행 + 다른 본체 클래스 잠금 행(extra = [(클래스, 행 목록)]) → (붙일 행, 같은 문장이라 뺀 행 수)
    lock_id 네 값이 같은 행만 뺌. file 이 빈 행은 종전처럼 줄 번호로 봄(소비자 _trace.spec condOfLine, judge.lock_rule_file_ok 가 file 빈 행을 줄 번호로 찾음)"""
    ids = {lock_id(r) for r in main_rows}
    nofile = {str(r.get('line')) for r in main_rows if not r.get('file')}
    lines = {str(r.get('line')) for r in main_rows}
    add, dup = [], 0
    for _cls, rows in extra:
        for r in rows:
            ln, k = str(r.get('line')), lock_id(r)
            if k in ids or ln in nofile or (not r.get('file') and ln in lines):
                dup += 1; continue
            ids.add(k); lines.add(ln)
            if not r.get('file'):
                nofile.add(ln)
            add.append({**r, 'variant': 'Y'})
    return add, dup


def lock_sig(api, argc):
    """프레임워크 잠금 함수 오버로드(GSCM.Windows.Forms/Class/SpreadInfo.cs:6910-7154 · 2026-11-11 원문 확인) → (컬럼 인자 위치들, 잠금 여부 인자 위치) 또는 None
      LockColumn·LockColumn2 : (c1, pLock) · (c1, c2, pLock) · (c1, c2, pLock, isAlternatingRow)
      LockRange·2·3          : (cell, c1, c2, pLock) · (r1, c1, r2, c2, pLock) · (…, pLock, bChangeBackColor) · (…, pLock, ForeColor, BackColor)"""
    a = re.sub(r'\d+$', '', api or '')
    if a == 'LockColumn':
        return {2: ([0], 1), 3: ([0, 1], 2), 4: ([0, 1], 2)}.get(argc)
    if a == 'LockRange':
        return {4: ([1, 2], 3), 5: ([1, 3], 4), 6: ([1, 3], 4), 7: ([1, 3], 4)}.get(argc)
    return None


def title_digits(titles):
    """VMO 20261201181728_SELF_2: 제목 SP 저장 결과 행 묶음(메인 시트) → {접두: 숫자 자릿수 집합}. 칸 이름이 '접두_숫자' 인 것만(M_20261001 → M_: {8} · DMF0020_GET_SPREAD_TITLE.csv M_ 28행, W_ 140행)"""
    out = {}
    for rows in titles or []:
        for r in rows:
            m = re.fullmatch(r'([A-Za-z]+_)(\d+)', (r.get('COLUMN_NAME') or '').strip())
            if m:
                out.setdefault(m.group(1).upper(), set()).add(len(m.group(2)))
    return out


def read_csv(p):
    if not os.path.exists(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


class Resolver:
    """메인 클래스 원문의 메서드별 변수 정의 → 가드·인자의 정규형 조건 해석"""

    def __init__(self, src_lines, spans, acts):
        self.lines = src_lines  # 1-based 접근은 lines[i-1]
        self.spans = spans      # (cls, meth) → (lo, hi)
        self.guard_of_line = {(a['class'], a['method'], int(a['line'] or 0)): a.get('guard', '') for a in acts if a.get('line')}
        self.unresolved = []
        self.control = ''  # 지금 해석 중인 잠금의 스프레드 컨트롤(siMain·siExcept) — 시트/컨트롤 상태 가드를 접는 기준
        self.line = 0      # 지금 해석 중인 문장 줄(불리언 플래그 변수는 그 앞의 대입만)
        # VMO 20261201181728_SELF_2: 기간 칸 접두 → 숫자 자릿수 집합(제목 SP 저장 결과 Doc/asisfacts/db/grid · main 이 채움). 1종인 접두만 NUM 원자에 씀
        self.title_digits = {}
        # T542(2026-11-25 SCP0005 FACT-c0e149fc): `string action = siMain.GetText(i, 0);`(cs:1285) 의 0번 칸 = 행 상태 칸(CRUD_TYPE).
        #   근거 = 시트 머리를 메타로 만드는 SetSheetHeaderColumn(si, n)·CreateSheetHeaderColumn 이 InitSheet(ColumnCount=0) 바로 뒤 AddActionTextBox 로
        #   StringAction 칸을 첫 칸으로 넣는다(SpreadInfo.cs:1350~1351 · 1852~1855 · 3765). 이 호출이 없는 화면은 0번 칸을 풀지 않는다
        # T680: SetSheetHeaderColumnSCP(si, n, …) 도 InitSheet 뒤 AddActionTextBox(SpreadInfo.cs:2878 · 2892) — SCP0104 :2163
        self.action_col0 = any(re.search(r'\.(?:SetSheetHeaderColumn\(\s*\w+\s*,\s*\d+\s*\)|SetSheetHeaderColumnSCP\(\s*\w+\s*,\s*\d+\s*,|CreateSheetHeaderColumn\()', l_) for l_ in src_lines)

    def member_returns(self, name):
        """2026-11-26 T680(SCP0104 _fixed_column_idx · _fixed_column_name · GetCurrEditType): 같은 파일의 속성 getter·메서드가 돌려주는 식 [(줄, 식, 가드)].
        'return 지역변수;' 면 그 변수의 대입식(초기값 ""·-1·0·null·string.Empty 제외)을 모은다. 가드 = 원문에서 감싼 블록 조건(source_guard). 못 찾으면 []"""
        rx_decl = re.compile(r'^\s*(?:(?:private|public|protected|internal|static|override|virtual|async)\s+)+[\w<>\[\],.]+\s+' + re.escape(name) + r'\s*(?:\([^;]*\))?\s*\{?\s*$')
        for i, ln in enumerate(self.lines, 1):
            if not rx_decl.match(ln):
                continue
            body, d, started = [], 0, False
            for j in range(i, min(i + 120, len(self.lines) + 1)):
                l_ = self.lines[j - 1]
                d += l_.count('{') - l_.count('}')
                started = started or '{' in l_
                body.append((j, l_))
                if started and d <= 0:
                    break
            rets = [(j, m_.group(1).strip()) for j, l_ in body for m_ in [re.search(r'\breturn\s+([^;]+);', l_)] if m_]
            out = []
            for j, ex in rets:
                if re.fullmatch(r'[A-Za-z_]\w*', ex) and ex not in ('true', 'false', 'null'):
                    for k, l_ in body:
                        m_ = re.search(r'(?:^|[;{\s])' + re.escape(ex) + r'\s*=(?!=)\s*([^;]+);', l_)
                        if m_ and m_.group(1).strip() not in ('""', '-1', '0', 'null', 'string.Empty', 'String.Empty'):
                            out.append((k, m_.group(1).strip(), self.source_guard((None, None), k).split('▸')[-1].strip()))
                else:
                    out.append((j, ex, self.source_guard((None, None), j).split('▸')[-1].strip()))
            return out
        return []

    def method_of_line(self, line):
        """줄을 감싼 메서드 이름(선언 줄을 거슬러 찾음, 400줄)"""
        for i in range(line, max(0, line - 400), -1):
            m_ = re.match(r'^\s*(?:(?:private|public|protected|internal|static|override|virtual|async)\s+)+[\w<>\[\],.]+\s+(\w+)\s*\([^;]*\)\s*$', self.lines[i - 1])
            if m_:
                return m_.group(1)
        return ''

    def ctx_bool(self, meth, prop, depth=3, seen=None):
        """T680: 메서드 meth 가 불릴 때 불리언 속성 prop 의 값 — 호출 줄을 감싼 가드에 'if (prop)' 이면 True · 'else of (prop)' 이면 False.
        가드에 없으면 호출한 메서드로 거슬러 올라감(depth). 호출 경로마다 값이 다르거나 못 정하면 None"""
        seen = seen or set()
        if depth < 0 or not meth or meth in seen:
            return None
        seen = seen | {meth}
        vals = set()
        rxp = r'(?:this\.)?' + re.escape(prop)
        for i, ln in enumerate(self.lines, 1):
            if not re.search(r'(?<![\w.])' + re.escape(meth) + r'\s*\(', ln) or re.match(r'^\s*(?:(?:private|public|protected|internal|static|override|virtual|async)\s+)+', ln):
                continue
            segs = [s_.strip() for s_ in self.source_guard((None, None), i).split('▸')]
            v = None
            for s_ in reversed(segs):
                if re.fullmatch(r'if \(' + rxp + r'\)', s_) or re.fullmatch(r'else of \(!' + rxp + r'\)', s_):
                    v = True; break
                if re.fullmatch(r'else of \(' + rxp + r'\)', s_) or re.fullmatch(r'if \(!' + rxp + r'\)', s_):
                    v = False; break
            if v is None:
                v = self.ctx_bool(self.method_of_line(i), prop, depth - 1, seen)
            if v is None:
                return None
            vals.add(v)
        return vals.pop() if len(vals) == 1 else None

    def member_pick(self, key, name):
        """T680: 속성·메서드 반환식 1개 — 후보가 하나면 그것, 'if (P)' / else 로 갈리면 잠금 메서드(key[1])의 호출 경로에서 P 값을 정해 고른다. 못 고르면 None"""
        rets = self.member_returns(name)
        if len({r_[1] for r_ in rets}) == 1:
            return rets[0][1]
        conds = set()
        for _, ex, g in rets:
            m_ = re.fullmatch(r'(if|else of) \((!?)(?:this\.)?(\w+)\)', g)
            if not m_:
                return None
            conds.add(m_.group(3))
        if len(conds) != 1:
            return None
        p_ = conds.pop()
        v = self.ctx_bool(key[1] if key else '', p_)
        if v is None:
            return None
        for _, ex, g in rets:
            m_ = re.fullmatch(r'(if|else of) \((!?)(?:this\.)?(\w+)\)', g)
            truth = (m_.group(1) == 'if') != bool(m_.group(2))
            if truth == v:
                return ex
        return None

    def field_ctrl(self, name, depth=2):
        """T675: 파일 전체에서 name 에 대입한 식이 모두 같은 조회조건 컨트롤(cbo·clb·rdo·cmb·usr X.ControlValues)로 이어지면 그 컨트롤 이름, 아니면 None.
        식이 다른 변수(+ .ToString())면 depth 만큼 따라감. 빈 값 초기화는 뺌. 주석 줄은 보지 않음"""
        if depth < 0 or not re.fullmatch(r'[A-Za-z_]\w*', name or ''):
            return None
        rx = re.compile(r'(?:^|[;{(\s])(?:(?:string|String|object|var)\s+)?' + re.escape(name) + r'\s*=(?!=)\s*(.+?);')
        ctls = set()
        for ln in self.lines:
            s = ln.split('//')[0]
            for m in rx.finditer(s):
                ex = m.group(1).strip()
                if re.fullmatch(r'(?:string|String)\.Empty|""|null', ex):
                    continue
                mc = re.search(r'\b((?:cbo|clb|rdo|cmb|usr)\w+)\.(?:ControlValues|SelectedValue|ControlValue)\b', ex)
                if mc:
                    ctls.add(mc.group(1)); continue
                mv = re.fullmatch(r'([A-Za-z_]\w*)(?:\.ToString\(\))?', ex)
                sub = self.field_ctrl(mv.group(1), depth - 1) if mv and mv.group(1) != name else None
                if not sub:
                    return None
                ctls.add(sub)
        return next(iter(ctls)) if len(ctls) == 1 else None

    def const_value(self, name):
        """같은 파일의 문자열·정수 상수 값 — `public static string S_Status_C = "C";` · `const string X = "v";` · `static readonly int N = 3;`
        이름은 `Cls.NAME` 또는 `NAME`. 같은 이름이 서로 다른 값으로 여러 번 정의돼 있으면(중첩 클래스마다 다른 값) 풀지 않는다(None). 2026-11-12 T263"""
        short = name.split('.')[-1]
        if not re.fullmatch(r'[A-Za-z_]\w*', short):
            return None
        cache = self.__dict__.setdefault('_const_cache', {})
        if short not in cache:
            rx = re.compile(r'\b(?:public|private|internal|protected)?\s*(?:static\s+readonly|static|const|readonly)\s+(?:readonly\s+)?(?:string|int|String)\s+' + re.escape(short) + r'\s*=\s*("[^"]*"|-?\d+)\s*;')
            vals = set()
            for ln in self.lines:
                s = ln.split('//')[0]
                m = rx.search(s)
                if m:
                    vals.add(m.group(1))
            cache[short] = vals.pop() if len(vals) == 1 else None
        # 2026-11-26 T676(DMF0003_1 'DefColumns.Measure = "MEASURE"' · 'DefColumnsLabel.Measure = "Measure"'): 같은 이름이 구조체마다 다른 값이면
        #   참조에 적힌 구조체(DefColumns.Measure 의 DefColumns) 블록 안 정의를 쓴다. 종전 = 풀지 않음 → 칸 이름이 'Measure' 로 남아 DMF0003 편집 기대 15칸이 엉뚱한 이름
        if cache[short] is None and '.' in name:
            cls = name.split('.')[-2]
            ck = f'{cls}.{short}'
            if ck not in cache:
                cache[ck] = None
                rx_c = re.compile(r'\b(?:struct|class)\s+' + re.escape(cls) + r'\b')
                rx = re.compile(r'\b(?:public|private|internal|protected)?\s*(?:static\s+readonly|static|const|readonly)\s+(?:readonly\s+)?(?:string|int|String)\s+' + re.escape(short) + r'\s*=\s*("[^"]*"|-?\d+)\s*;')
                for i, ln in enumerate(self.lines):
                    if not rx_c.search(ln.split('//')[0]):
                        continue
                    depth = 0; started = False; vals = set()
                    for ln2 in self.lines[i:]:
                        s = ln2.split('//')[0]
                        m = rx.search(s)
                        if m and started and depth == 1:
                            vals.add(m.group(1))
                        for ch in s:
                            if ch == '{':
                                depth += 1; started = True
                            elif ch == '}':
                                depth -= 1
                        if started and depth <= 0:
                            break
                    if len(vals) == 1:
                        cache[ck] = vals.pop()
                    break
            return cache[ck]
        return cache[short]

    def toggle_enter_pre(self, key, var):
        """상태 토글 변수 var 의 '편집 모드 진입 분기' 조건 값 — `if (var == false) { … var = true; }` 이면 False.
        메서드 안에서 `if (… var == X …)` 블록이 var 에 !X 를 대입하는 구조를 찾아, 대입 값이 true 인(= 편집 모드로 들어가는) 분기의 X 를 돌려준다.
        그런 구조가 없거나 서로 어긋나면 None(접지 않는다). 2026-11-12 T264"""
        rx_if = re.compile(r'\bif\s*\(\s*(?:this\.)?' + re.escape(var) + r'\s*==\s*(true|false)\s*\)')
        rx_as = re.compile(r'(?:this\.)?\b' + re.escape(var) + r'\s*=\s*(true|false)\s*;')
        ml = self.method_lines(key)
        found = set()
        for idx, (i, ln) in enumerate(ml):
            m = rx_if.search(ln.split('//')[0])
            if not m:
                continue
            depth = 0; started = False
            for _, l2 in ml[idx:]:
                s = l2.split('//')[0]
                for ch in s:
                    if ch == '{':
                        depth += 1; started = True
                    elif ch == '}':
                        depth -= 1
                ma = rx_as.search(s)
                if started and ma and depth >= 1:
                    if (ma.group(1) == 'true') != (m.group(1) == 'true') and ma.group(1) == 'true':
                        found.add(m.group(1) == 'true')
                if started and depth <= 0:
                    break
        return found.pop() if len(found) == 1 else None

    def defcol(self, name):
        """컬럼 상수 멤버 이름 → 컬럼 이름. 대문자·숫자·밑줄만이면 그대로(대부분 이름 = 값). 섞여 있으면 같은 파일 상수 값(EditFlag = "EDIT_FLAG") · 못 찾으면 이름 그대로. T265"""
        # 2026-11-20 T390(SSP0014 FACT-a7e4b62c): 대문자 이름도 원문 상수 값이 우선 — `const string DIVISION = "DIVISION_ID"`(cs:77) 을 이름 그대로 써
        #   LockColumn(DIVISION, NICK_NAME) 범위가 메타 순서에서 안 풀려 ENDPOINTS(양 끝만)로 적히고 없는 칸 DIVISION 이 생겼다
        v = self.const_value(name)
        if v and v.startswith('"') and re.fullmatch(r'"[A-Za-z0-9_]+"', v):
            return v.strip('"')
        return name.split('.')[-1]  # T676: 'DefColumns.X' 로 받아도 못 풀면 멤버 이름만

    def method_lines(self, key):
        lo, hi = self.spans.get(key, (0, 0))
        return [(i, self.lines[i - 1]) for i in range(max(lo, 1), min(hi, len(self.lines)) + 1)]

    def switched_before_check(self, key, cond):
        """VMO 20261203042219_SELF_2: 메서드 안에서 검사식 cond 가 있는 줄(지금 문장 줄 이하 중 마지막, 줄 정보 없으면 첫 줄) 앞에
        주석 뺀 '<ctl>.SwitchLock()'(인자 없음) 호출이 있는가(DMF0045 EditButton:444 → :453)"""
        sq_ = re.sub(r'\s+', '', cond)
        ml_ = [(i, t.split('//')[0]) for i, t in self.method_lines(key)]
        hits_ = [i for i, t in ml_ if sq_ in re.sub(r'\s+', '', t)]
        if not hits_:
            return False
        upto_ = [i for i in hits_ if not self.line or i <= self.line]
        ck_ = (upto_[-1] if self.line else upto_[0]) if upto_ else hits_[0]
        return any(re.search(r'\b[\w.]+\.SwitchLock\(\s*\)', t) for i, t in ml_ if i < ck_)

    def added_row_check(self, key, cond, ctl):
        """VMO 20261203042220_SELF: 검사식 cond('<ctl>.GetMaxRowIndex() > 0')가 추가된 행을 다루는 자리에 있는가.
        GetMaxRowIndex() = sv.RowCount - 1(SpreadInfo.cs:6670~6673). 검사는 조회 행이 있을 때만 재므로(T264 ①) 조회 행 1개 이상 + 추가 행 1개 = RowCount >= 2 라 참.
        ① 메서드 안 검사 줄 앞에 주석 뺀 '<ctl>.Insert(' 호출이 있음(DMF0045 InsertRow:988 → :1013 · SSP0046 InsertRow:1005 → :1029)
        ② 검사 줄을 감싸는 if, else if 조건에 'GetText(<행>, <ctl>.GetColumnIndex(CAppSetting.StringAction)) == CAppSetting.StringI' 가 && 절로 있음
           (DMF0003_1_MktFcst.cs EditButton:1242 → :1245 · DMF0003_MktFcst.cs :1136 → :1139). || 가 섞이거나 '!' 로 부정한 조건, else 쪽은 아님"""
        sq_ = re.sub(r'\s+', '', cond)
        ml_ = [(i, t.split('//')[0]) for i, t in self.method_lines(key)]
        hits_ = [i for i, t in ml_ if sq_ in re.sub(r'\s+', '', t)]
        if not hits_:
            return False
        upto_ = [i for i in hits_ if not self.line or i <= self.line]
        ck_ = (upto_[-1] if self.line else upto_[0]) if upto_ else hits_[0]
        rxi_ = re.compile(r'(?<![\w.])' + re.escape(ctl) + r'\.Insert\(')
        if any(rxi_.search(t) for i, t in ml_ if i < ck_):
            return True
        rxs_ = re.compile(r'(?:[\w.]+\.)?GetText\(\s*\w+\s*,\s*' + re.escape(ctl)
                          + r'\.GetColumnIndex\(\s*CAppSetting\.StringAction\s*\)\s*\)\s*==\s*CAppSetting\.StringI')

        def bare_(p):
            p = p.strip()
            while p.startswith('(') and p.endswith(')') and self._balanced(p[1:-1]):
                p = p[1:-1].strip()
            return p
        for g_ in self.source_guard(key, ck_).split('▸'):
            mg_ = re.fullmatch(r'\s*(?:if|else if)\s*\((.*)\)\s*', g_, re.S)
            if mg_ and '||' not in mg_.group(1) and any(rxs_.fullmatch(bare_(p)) for p in self._split(mg_.group(1), '&&')):
                return True
        return False

    def skip_cover(self, key, v, ln_, ex_):
        """2026-11-27 T686(DMF0003 EditButton:1334 'iStartCol = iResultCol2' · 바로 앞 :1308 'LockRange(iRow, iStartCol, iRow, iResultCol2, true)'):
        시작 변수 v 를 w 로 옮기는 대입(ln_ 줄) 앞, 같은 블록 SKIP_COVER_LINES 줄 안에서 옮기기 전 구간 [v, w] 를 이미 잠갔는가(true).
        참이면 그 뒤 v 부터 도는 잠금(Y) 문장의 결과는 옮기기 전 v 부터 돈 것과 같다"""
        w_ = (ex_ or '').strip()
        if not re.fullmatch(r'[A-Za-z_]\w*', w_):
            return False
        rx_ = re.compile(r'\.LockRange2?\(\s*\w+\s*,\s*' + re.escape(v) + r'\s*,\s*\w+\s*,\s*' + re.escape(w_) + r'\s*,\s*true\s*\)')
        prev_ = [t for i, t in self.method_lines(key) if ln_ - SKIP_COVER_LINES <= i < ln_]
        hit_ = [k for k, t in enumerate(prev_) if rx_.search(t)]
        if not hit_:
            return False
        bal_ = 0
        for t in prev_[hit_[-1] + 1:]:  # 잠금 줄과 대입 줄이 같은 블록(사이 중괄호 균형 0, 중간에 음수로 내려가지 않음)
            bal_ += t.count('{') - t.count('}')
            if bal_ < 0:
                return False
        return bal_ == 0

    def _cond_text(self, i):
        """줄 i 에서 시작하는 if/else if/for/while 의 괄호 조건 전체(여러 줄) → (키워드, 조건문)"""
        text = ''
        for k in range(i, min(i + 12, len(self.lines) + 1)):
            text += self.lines[k - 1].strip() + ' '
            m = re.match(r'\s*(?:\}\s*)?(else\s+if|if|for|foreach|while)\s*\((.*)', text)
            if m:
                body, d, out = m.group(2), 1, ''
                for ch in body:
                    if ch == '(': d += 1
                    elif ch == ')':
                        d -= 1
                        if d == 0: return m.group(1), out.strip()
                    out += ch
        return '', ''

    def source_guard(self, key, line):
        """원문에서 줄 line 을 감싸는 블록들의 조건(바깥 → 안쪽) — actions.csv 의 guard 가 '…' 로 잘렸을 때 쓴다.
        else 블록은 'else of (<짝 if 조건>)'. 조건을 못 읽은 블록은 'RAW(?)'"""
        lo, _ = self.spans.get(key, (0, 0))
        lo = max(1, min(lo, line) - 1)
        # 메서드 시작(선언 줄)까지 거슬러 올라가도록 lo 를 넉넉히 잡는다
        lo = max(1, lo - 400)
        segs, d, i = [], 0, line - 1
        while i >= lo:
            ln = self.lines[i - 1]
            d += ln.count('}'); d -= ln.count('{')
            if d < 0:
                d = 0
                # 블록을 여는 줄 — 조건은 이 줄 또는 바로 위 비어있지 않은 줄
                j = i
                RX_HEAD = re.compile(r'^\s*(\}\s*)?(else\s+if|else|if|for|foreach|while|try|finally|catch|switch)\b')
                while j >= lo and not RX_HEAD.match(self.lines[j - 1]):
                    s_ = self.lines[j - 1].strip()
                    if j != i and (s_.endswith(';') or s_.endswith('}') or s_.endswith('{')):
                        break  # 문장 경계 — 조건 없는 블록(메서드 본문 등)
                    j -= 1
                head = self.lines[j - 1].strip() if j >= lo and RX_HEAD.match(self.lines[j - 1]) else ''
                pv = j - 1
                while pv >= lo and not self.lines[pv - 1].strip():
                    pv -= 1
                if re.match(r'^(\}\s*)?else\b(?!\s+if)', head) and not head.startswith('}') and pv >= lo and not self.lines[pv - 1].rstrip().endswith('}'):
                    # 2026-11-26 T678(DMF0042 EditButton:589 'if (…IndexOf("M_") != 0) 한 문장; else {…}'): 중괄호 없는 if 의 else — 짝 if = else 와 들여쓰기가 같은 가장 가까운 if 줄
                    ind = len(self.lines[j - 1]) - len(self.lines[j - 1].lstrip())
                    k = pv
                    while k >= lo:
                        l2 = self.lines[k - 1]
                        if l2.strip() and len(l2) - len(l2.lstrip()) == ind and re.match(r'^\s*(\}\s*)?(else\s+)?if\s*\(', l2):
                            kw, ct = self._cond_text(k)
                            segs.append(f'else of ({ct})' if ct else 'else of (RAW(?))'); break
                        if l2.strip() and len(l2) - len(l2.lstrip()) < ind:
                            segs.append('else of (RAW(?))'); break
                        k -= 1
                    else:
                        segs.append('else of (RAW(?))')
                elif re.match(r'^(\}\s*)?else\b(?!\s+if)', head):
                    # 짝 if: else 앞의 '}' 로 닫힌 블록의 여는 줄을 찾아 그 if 조건
                    dd, k = 0, j - (0 if head.startswith('}') else 1)
                    while k >= lo:
                        l2 = self.lines[k - 1]
                        dd += l2.count('}'); dd -= l2.count('{')
                        if dd <= 0 and ('{' in l2 or k < j):
                            if dd <= 0 and '{' in l2:
                                kk = k
                                while kk >= lo and not re.search(r'\bif\s*\(', self.lines[kk - 1]) and self.lines[kk - 1].strip() in ('{', ''):
                                    kk -= 1
                                # T678(DMF0042 EditButton:653~658): 여러 줄 조건의 닫는 ')' 줄에 멈추면 if 줄까지 더 올라간다(15줄 · 문장 경계에서 멈춤)
                                k3 = kk
                                while k3 >= max(lo, kk - 15) and not re.search(r'\bif\s*\(', self.lines[k3 - 1]):
                                    s3 = self.lines[k3 - 1].strip()
                                    if k3 != kk and (s3.endswith(';') or s3.endswith('}') or s3.endswith('{')):
                                        break
                                    k3 -= 1
                                if k3 >= lo and re.search(r'\bif\s*\(', self.lines[k3 - 1]):
                                    kk = k3
                                kw, ct = self._cond_text(kk)
                                segs.append(f'else of ({ct})' if ct else 'else of (RAW(?))'); break
                        k -= 1
                    else:
                        segs.append('else of (RAW(?))')
                elif re.match(r'^(\}\s*)?(else\s+if|if|for|foreach|while)\b', head):
                    kw, ct = self._cond_text(j)
                    segs.append(f'{kw} ({ct})' if ct else 'RAW(?)')
                elif re.match(r'^(\}\s*)?(try|finally|catch|switch)\b', head):
                    segs.append(head.split('(')[0].strip('} '))
                elif re.search(r'\)\s*$', head) and re.search(r'^\s*(?:' + r'(?:public|private|protected|internal|static|override|virtual)\s+' + r')+', head):
                    break  # 메서드 선언에 닿음
                i = j
            i -= 1
        return ' ▸ '.join(reversed(segs))

    def var_defs(self, key, name):
        """[(line, expr)] — 메서드 안에서 name 에 대입한 식(선언 포함)"""
        rx = re.compile(r'^\s*(?:(?:string|int|bool|object|var|double|decimal|long|DataTable|DataRow)\s+)?' + re.escape(name) + r'\s*=(?!=)\s*(.+?);\s*$')
        out = []
        for i, ln in self.method_lines(key):
            m = rx.match(ln)
            if m:
                out.append((i, m.group(1).strip()))
        return out

    def nonneg_var(self, key, name, cols):
        """VMO 20261130224534_SELF_2(DMF0045 EditButton:449~533 FrozenCnt): 변수 name 이 0 이상인가.
        메서드 안 대입이 전부 ① 0 이상 정수 ② Convert.ToInt*(x.GetValue(행, x.GetColumnIndex(Def.C)).ToString()) 이고 C 가 cols 에 있음
        ③ for (int j = s; …; j++) 본문 안의 j - s(본문에서 j, s 를 다시 대입하지 않음) 일 때만"""
        al = self.assigns(key, name)
        ml = dict(self.method_lines(key))
        code = {i: t.split('//')[0] for i, t in ml.items()}
        n_ = re.escape(name)
        if not al or any(re.search(r'(?<![\w.])' + n_ + r'\s*(?:[+\-*/%]=|--|\+\+)|(?:--|\+\+)\s*' + n_ + r'\b', t) for t in code.values()):
            return False
        for ln, ex in al:
            if ex is None:
                return False
            if re.fullmatch(r'\d+', ex):
                continue
            m = re.fullmatch(r'Convert\.ToInt(?:16|32|64)\(\s*(\w+)\.GetValue\(\s*\w+\s*,\s*\1\.GetColumnIndex\(\s*(Def\w*\.(\w+))\s*\)\s*\)(?:\.ToString\(\))?\s*\)', ex)
            if m:
                w_ = re.compile(r'\bSet(?:Value|Text)\b|\.(?:Value|Text)\s*=(?!=)')
                if self.defcol(m.group(2)).upper() not in cols or any(re.search(r'\b' + m.group(3) + r'\b', t) and w_.search(t) for t in (z.split('//')[0] for z in self.lines)):
                    return False
                continue
            m = re.fullmatch(r'([A-Za-z_]\w*)\s*-\s*([A-Za-z_]\w*)', ex)
            if not m:
                return False
            j, s = re.escape(m.group(1)), re.escape(m.group(2))
            hd = next((i for i in range(ln - 1, min(code) - 1, -1) if re.search(r'\bfor\s*\(', code[i])), 0)
            if not hd or not re.search(r'\bfor\s*\(\s*int\s+' + j + r'\s*=\s*' + s + r'\s*;[^;]*;\s*' + j + r'\+\+\s*\)', code[hd]):
                return False
            d, seen = 0, False  # 대입 줄이 for 본문 중괄호 안인가
            for i in range(hd, ln):
                d += code[i].count('{') - code[i].count('}'); seen = seen or d > 0
                if seen and d <= 0:
                    return False
            if not seen:
                return False
            # 본문 전체에서 j, s 를 다시 바꾸면 채택하지 않음
            for i in range(hd + 1, max(code) + 1):
                if re.search(r'(?<![\w.])(?:' + j + '|' + s + r')\s*(?:[+\-*/%]?=(?![=>])|--|\+\+)|(?:--|\+\+|\b(?:ref|out)\s+)(?:' + j + '|' + s + r')\b', code[i]):
                    return False
                if i >= ln:
                    d += code[i].count('{') - code[i].count('}')
                    if d <= 0:
                        break
        return True

    def var_tag_is_locked_col(self, key, name):
        """T693: 지금 잠금 문장(self.line) 앞 마지막 name 대입이 'x.Columns[j].Tag(.ToString())' 이고 j 가 잠금 문장의 칸 인자(Lock*(행, j, …) 2번째)와 같은가"""
        if not self.line:
            return False
        ds = [(i, ex) for i, ex in self.var_defs(key, name) if i < self.line]
        if not ds:
            return False
        st = self.lines[self.line - 1] if 0 < self.line <= len(self.lines) else ''
        # T731(DMF0021 InsertRow:3315 · ComboSelChange:4966·4970·5079·5115): 'x.GetColumnTag(j)'(SpreadInfo.cs:6536~6544 = Columns[j].Tag) 대입 —
        #   잠금 문장이 LockRange(2)(행, j, 행, j, …) 로 시작·끝 칸이 둘 다 j 일 때만. 대입 줄 뒤 주석은 뗌
        mg_ = re.fullmatch(r'\w+\.GetColumnTag\(\s*(\w+)\s*\)', ds[-1][1].split('//')[0].strip().rstrip(';').strip())
        if mg_:
            j_ = re.escape(mg_.group(1))
            return bool(re.search(r'LockRange2?\(\s*[^,()]+,\s*' + j_ + r'\s*,\s*[^,()]+,\s*' + j_ + r'\s*,', st.split('//')[0]))
        m = re.fullmatch(r'[\w.]+\.Columns\[\s*(\w+)\s*\]\.Tag(?:\.ToString\(\))?', ds[-1][1])
        if not m:
            return False
        return bool(re.search(r'Lock\w*\(\s*\w+\s*,\s*' + re.escape(m.group(1)) + r'\s*,', st))

    def assigns(self, key, name):
        """주석 뗀 대입 줄 [(줄, 식)](선언 형 제한 없음 · ref·out 전달 포함). 식이 여러 줄이면 None"""
        out = []
        for i, ln in self.method_lines(key):
            s = ln.split('//')[0]
            if re.search(r'\b(?:ref|out)\s+' + re.escape(name) + r'\b', s):
                out.append((i, None))
            for m in re.finditer(r'(?<![\w.])' + re.escape(name) + r'\s*[+\-*/]?=(?![=>])\s*([^;]*)(;?)', s):
                out.append((i, m.group(1).strip() if m.group(2) else None))
        return out

    def switch_case(self, key, name, vals):
        """VMO 20261202064324_SELF(DMF0082_FcstNPrice_Mgmt.cs:9211 string sMeasure = string.Empty · :9218 sMeasure = siMain.GetValue(iRow, …GetColumnIndex(DefColumns.Measure)).ToString() · :9258 switch (sMeasure)):
        가드 조각 'switch (name) case "v1": case "v2":' → COL(X)=="v1" || COL(X)=="v2"(case 는 상수 일치 · 묶인 case 는 OR).
        name 의 메서드 안 대입에서 빈 값 초기화("" · string.Empty)를 뺀 대입식이 1종이고 여러 줄 · ref · out 이 아니며, origin 결과가 ToUpper 없는 COL(이름) 전체일 때만. 그 밖은 ''"""
        real = [e for _, e in self.assigns(key, name) if e is None or e.strip() not in ('""', 'string.Empty', 'String.Empty')]
        if not real or any(e is None for e in real) or len(set(real)) != 1:
            return ''
        kind, L, up = self.origin(key, real[0])
        if kind != 'COL' or up or not re.fullmatch(r'COL\(\w+\)', L) or L == 'COL(SELF)':
            return ''
        return ' || '.join(f'{L}=="{v}"' for v in vals)

    def lock_stmt(self):
        """VMO 20261201181728_SELF_2: 지금 잠금 문장(self.line) → (컨트롤, 함수, 인자 목록) 또는 None. 인자는 짝 맞는 괄호 안 최상위 쉼표로 나눔"""
        st = self.lines[self.line - 1].split('//')[0] if 0 < self.line <= len(self.lines) else ''
        m = re.search(r'(?<![\w.])(\w+)\.(Lock(?:Column|Range)\d?)\(', st)
        if not m:
            return None
        d, cur, args = 1, '', []
        for ch in st[m.end():]:
            if ch == '(':
                d += 1
            elif ch == ')':
                d -= 1
                if d == 0:
                    args.append(cur.strip())
                    return (m.group(1), m.group(2), [x for x in args if x != ''] if args == [''] else args)
            if ch == ',' and d == 1:
                args.append(cur.strip()); cur = ''
            else:
                cur += ch
        return None

    def colpos_range_guard(self, a):
        """VMO 20261202064323_SELF_2: 원자 a 가 'X.GetColumnIndex(A) > X.GetColumnIndex(B) + 1' 이고 지금 잠금 문장이 같은 X 의
        LockRange/LockRange2(r, X.GetColumnIndex(B) + 1, r, X.GetColumnIndex(A) - 1, …) 이며 own_if 가 돌려준 바로 바깥 if 조건(|| 없음)의 && 절에 a 가 있으면 True.
        비교는 공백을 뺀 글자로 함(DMF0049_Sales_ETC_Reports.cs:417~419 · 1066~1068)"""
        ns = lambda s: re.sub(r'\s+', '', s or '')
        m = re.fullmatch(r'(\w+)\.GetColumnIndex\(([^()]+)\)>\1\.GetColumnIndex\(([^()]+)\)\+1', ns(a))
        if not m or not self.line:
            return False
        ls = self.lock_stmt()
        if not ls or ls[0] != m.group(1) or ls[1] not in ('LockRange', 'LockRange2') or len(ls[2]) < 5:
            return False
        r1, c1, r2, c2 = (ns(x) for x in ls[2][:4])
        x_, A_, B_ = m.groups()
        if r1 != r2 or c1 != f'{x_}.GetColumnIndex({B_})+1' or c2 != f'{x_}.GetColumnIndex({A_})-1':
            return False
        cond, _k = own_if(self.lines, self.line)
        if not cond or '||' in cond:
            return False
        parts, d, cur = [], 0, ''
        s = cond
        i = 0
        while i < len(s):
            ch = s[i]
            d += (ch == '(') - (ch == ')')
            if d == 0 and s.startswith('&&', i):
                parts.append(cur); cur = ''; i += 2; continue
            cur += ch; i += 1
        parts.append(cur)
        def strip_par(t):
            t = t.strip()
            while t.startswith('(') and t.endswith(')') and self._balanced(t[1:-1]):
                t = t[1:-1].strip()
            return ns(t)
        return ns(a) in [strip_par(p) for p in parts]

    def locks_one_col(self, c, ctl=None):
        """VMO 20261201181728_SELF_2: 지금 잠금 문장이 칸 c 한 칸만 잠그는가(lock_sig 의 칸 인자가 모두 c · ctl 을 주면 컨트롤도 같아야 함).
        근거 SpreadInfo.cs:6921~6940 LockColumn(c1, c2, pLock) = Columns[c1, c2] · 6977~6987 LockColumn2(c1, c2, pLock) = Columns[c1, c2].Locked ·
        7056~7065 LockRange · 7072~7079 LockRange2(r1, c1, r2, c2, pLock) = Cells[r1, c1, r2, c2].Locked.
        LockRange·LockRange2 = 5인자, 행 인자 두 개가 같은 변수, 잠금 여부가 true·false 글자일 때만(행 변수가 다르면 아님).
        LockColumn = 3·4인자(종전 T746 정규식과 같음). LockColumn2 = 3인자이고 잠금 여부 true 일 때만(VMO 20261203051830_SELF 종전 유지 · 4인자 6998~7020 은 아님).
        LockRange 6인자 이상 · LockRange3 은 아님"""
        ls = self.lock_stmt()
        if not ls:
            return False
        ctl_, api, args = ls
        if ctl and ctl_ != ctl:
            return False
        if len(args) not in {'LockColumn': (3, 4), 'LockColumn2': (3,), 'LockRange': (5,), 'LockRange2': (5,)}.get(api, ()):
            return False
        sig = lock_sig(api, len(args))
        if not sig or any(args[i] != c for i in sig[0]):
            return False
        if api == 'LockColumn2':
            return args[sig[1]] == 'true'
        if api.startswith('LockRange'):
            return bool(re.fullmatch(r'\w+', args[0])) and args[0] == args[2] and args[sig[1]] in ('true', 'false')
        return True

    def weekmon_var(self, key, v):
        """T746: 변수 v 가 당일 주 월요일(yyyyMMdd)인가. v·월요일 변수 대입이 메서드에 1개씩이고 순서가 월요일 → v → 잠금일 때만(DMF0003_MktFcst.cs:953~954)"""
        vs = self.assigns(key, v)
        mv = re.fullmatch(r'(\w+)\.ToString\(\s*"yyyyMMdd"\s*\)', vs[0][1] or '') if len(vs) == 1 and vs[0][0] < self.line else None
        ds = self.assigns(key, mv.group(1)) if mv else []
        return len(ds) == 1 and ds[0][0] < vs[0][0] and bool(re.fullmatch(
            r'DateTime\.Today\.AddDays\(\s*Convert\.ToInt32\(\s*DayOfWeek\.Monday\s*\)\s*-\s*Convert\.ToInt32\(\s*DateTime\.Today\.DayOfWeek\s*\)\s*\)', ds[0][1] or ''))

    def week_monday_lock(self, key, v, ctl, c):
        """T746: 변수 v 가 당일 주 월요일(yyyyMMdd)이고 잠금 문장이 ctl 의 칸 c 한 칸 잠금인가(DMF0003_MktFcst.cs:953~954 · 969).
        VMO 20261201013017_SELF: 한 칸 LockRange(DMF0003_MktFcst.cs:2960·2989). VMO 20261203051830_SELF: LockColumn2(c, c, true)(DMF0020_SalesFuturePrice.cs:1002).
        VMO 20261201181728_SELF_2: 칸 판정을 locks_one_col 1개로 모음. LockColumn2 3인자 · LockRange2 5인자 한 칸도 DATE·MONTH 두 분기에서 같게 인정(SpreadInfo.cs:6977~6987, 7072~7079)"""
        return self.locks_one_col(c, ctl) and self.weekmon_var(key, v)

    def one_assign(self, key, name):
        """VMO 20261201181728_SELF_2: 잠금 문장 앞의 대입 (줄, 식) 1개. 메서드 안 대입이 1개, 또는 '형 name = string.Empty(또는 "")' 선언 뒤 같은 블록 안 대입 1개(SSP0060 EditButton:2760·2771 sConfirmDay)일 때만.
        ref·out 전달, 여러 줄 식, 잠금 뒤 대입, 그 밖 2개 이상은 None"""
        al = self.assigns(key, name)
        if not al or any(ex is None for _, ex in al) or any(i >= self.line for i, _ in al):
            return None
        if len(al) == 1:
            return al[0]
        if len(al) != 2 or not re.fullmatch(r'string\.Empty|""', al[0][1]):
            return None
        ml = dict(self.method_lines(key))
        if not re.match(r'^\s*(?:string|var)\s+' + re.escape(name) + r'\s*=', ml.get(al[0][0], '')):
            return None
        d = 0
        for i in range(al[0][0] + 1, al[1][0] + 1):
            t = (ml.get(i) or '').split('//')[0]
            d += t.count('{') - t.count('}')
            if d < 0:  # 선언 블록을 벗어난 뒤의 대입
                return None
        return al[1]

    def search_param(self, key, w):
        """T738: 변수 w 가 조회조건 값(GetCheckedListValue)이면 조회 파라미터 이름(p_ 뗌), 아니면 ''.
        조회 파라미터 = 같은 파일에서 그 컨트롤 값을 GetCheckedListValue 로 담은 p_ 변수를 같은 이름으로 Parameters["p_x"] 에 싣는 이름(1종일 때만)"""
        lc_ = self.local_ctrl(key, w)
        if not lc_ or lc_[1] != 'CHECKED':
            return ''
        rx_v = re.compile(r'(?<![\w.])(p_\w+)\s*=(?!=)\s*CString\.GetCheckedListValue\(\s*\w+\s*,\s*' + re.escape(lc_[0]) + r'\.ControlValues\b')
        code = [ln.split('//')[0] for ln in self.lines]
        pv = {m.group(1) for s in code for m in rx_v.finditer(s)}
        names = {m.group(1) for s in code for m in re.finditer(r'\.Parameters\[\s*"(p_\w+)"\s*\]\s*=(?!=)\s*(\w+)\s*;', s) if m.group(1) == m.group(2) and m.group(1) in pv}
        return names.pop()[2:] if len(names) == 1 else ''

    def checked_param(self, ctl):
        """T831: 체크박스 ctl 의 값을 실은 조회 파라미터 → (키(p_ 뗌), 켜짐 값, 꺼짐 값) 또는 None.
        같은 파일 주석 뗀 줄에서 ctl.Checked 를 쓰는 Parameters["p_x"] 대입이 1종이고 모양이
        Parameters["p_x"] = (ctl.Checked == true) ? "값1" : "값2"; 일 때만(DMF0043_Contribute_Main.cs:294)"""
        rx_any = re.compile(r'\.Parameters\[\s*"p_\w+"\s*\]\s*=(?!=)[^;]*(?:(?<![\w.])|(?<=this\.))' + re.escape(ctl) + r'\.Checked\b')
        rx_ok = re.compile(r'\.Parameters\[\s*"p_(\w+)"\s*\]\s*=(?!=)\s*\(\s*(?:this\.)?' + re.escape(ctl)
                           + r'\.Checked\s*==\s*true\s*\)\s*\?\s*"([^"]*)"\s*:\s*"([^"]*)"\s*;')
        code = [ln.split('//')[0] for ln in self.lines]
        hits = [s for s in code if rx_any.search(s)]
        found = set()
        for s in hits:
            m = rx_ok.search(s)
            if not m:
                return None  # 삼항 모양이 다른 대입이 있음
            found.add(m.groups())
        return found.pop() if len(found) == 1 else None

    def guard_prefix(self, key, base):
        """잠금 문장 가드에서 base(칸 이름 식)의 접두 검사 'base.IndexOf("P_") == 0' 이 && 로만 묶인 if 조각에 있으면 P_, 아니면 ''(else of · || · ! 조각은 근거 아님)"""
        g = self.guard_of_line.get((key[0], key[1], self.line), '') or self.source_guard(key, self.line)
        rx = re.compile(r'(?<![\w.])' + re.escape(base) + r'\.IndexOf\(\s*"([A-Za-z0-9]+_)"\s*\)\s*==\s*0')
        found = set()
        for seg in (g or '').split('▸'):
            seg = seg.strip()
            if not seg.startswith('if') or '||' in seg or '!' in re.sub(r'!=', '', seg):
                continue
            found |= set(rx.findall(seg))
        return found.pop() if len(found) == 1 else ''

    def period_side(self, key, e, depth=0, at=0):
        """VMO 20261201181728_SELF_2: 기간 비교 한 변의 출처 → (출처, 접두, 자릿수, 자른 범위) 또는 None.
        출처 SELF = 잠그는 칸 이름(GetColumnTag(c) · 잠금 칸 Tag 를 담은 변수 · Replace("P_", "") · Substring 포함) · WEEKMON = 이번 주 월요일 yyyyMMdd ·
        YEAR = 오늘의 해(DateTime.Now.Year) · SRCH(키) = 조회 요청 날짜 · COL(X) = 같은 행 칸 값.
        자릿수 = 날짜 함수(GetDateFromYYYYMMDD) 8 · 자른 범위 길이 · 접두 칸의 제목 SP 자릿수(1종일 때만) · WEEKMON 8 · YEAR 4. 모르면 None.
        대입 2개 이상 · ref · out · GetColumnTag(c + 1) · GetColumnTag(e.Column) · 목록 원소 · 조회 결과 값은 None(종전 RAW)"""
        e = e.strip()
        while e.startswith('(') and e.endswith(')') and self._balanced(e[1:-1]):
            e = e[1:-1].strip()
        if depth > 4 or not e:
            return None
        m = re.fullmatch(r'CString\.GetDateFromYYYYMMDD\((.+)\)', e)
        if m and self._balanced(m.group(1)):
            s = self.period_side(key, m.group(1), depth + 1, at)
            if not s or (s[2] is not None and s[2] != 8):
                return None
            return (s[0], s[1], 8, s[3])
        m = re.fullmatch(r'(?:int\.Parse|Int32\.Parse|Convert\.ToInt32)\((.+)\)', e)
        if m and self._balanced(m.group(1)):
            return self.period_side(key, m.group(1), depth + 1, at)
        m = re.fullmatch(r'(.+)\.ToString\(\)', e)
        if m and self._balanced(m.group(1)) and not re.search(r'GetValue\(', m.group(1)):
            return self.period_side(key, m.group(1), depth + 1, at)
        if re.fullmatch(r'DateTime\.(?:Now|Today)\.Year', e):
            return ('YEAR', '', 4, None)
        # 자르기·접두 떼기 1개
        base, op = e, None
        m = re.fullmatch(r'(.+?)\.Replace\(\s*"([A-Za-z0-9]+_)"\s*,\s*""\s*\)', e)
        if m:
            base, op = m.group(1), ('REP', m.group(2))
        else:
            m = re.fullmatch(r'(.+?)\.Substring\(\s*(\d+)\s*,\s*(\d+)\s*\)', e)
            if m:
                base, op = m.group(1), ('CUT', int(m.group(2)), int(m.group(2)) + int(m.group(3)))
            else:
                m = re.fullmatch(r'(\w+)\.Substring\(\s*(\d+)\s*,\s*(\w+)\.Length\s*-\s*(\d+)\s*\)', e)
                if m and m.group(1) == m.group(3) and m.group(2) == m.group(4):
                    base, op = m.group(1), ('CUT', int(m.group(2)), None)
                elif m:
                    return None
        if op and not self._balanced(base):
            return None
        # 잠그는 칸 이름
        mt = re.fullmatch(r'(?:(\w+)\.)?GetColumnTag\(\s*(\w+)\s*\)', base)
        is_self = bool(mt and self.locks_one_col(mt.group(2), mt.group(1)))
        if not is_self and re.fullmatch(r'\w+', base) and self.var_tag_is_locked_col(key, base):
            # 칸 이름을 자른 대입(at) 뒤 잠금 전에 칸 이름 변수를 다시 대입하면 아님(T738 date_search_param 과 같음)
            is_self = not (at and any(at < i_ < self.line for i_, _ in self.assigns(key, base)))
            # 칸 이름 변수의 칸 번호(Columns[j].Tag · GetColumnTag(j))도 한 칸 잠금(locks_one_col)일 때만. var_tag_is_locked_col 자체는 종전대로 둠
            lt_ = [ex_ for i_, ex_ in self.var_defs(key, base) if i_ < self.line]
            mj_ = re.search(r'(?:Columns\[\s*(\w+)\s*\]\.Tag|GetColumnTag\(\s*(\w+)\s*\))', lt_[-1] if lt_ else '')
            is_self = is_self and bool(mj_) and self.locks_one_col(mj_.group(1) or mj_.group(2))
        if is_self:
            pfx = op[1] if op and op[0] == 'REP' else self.guard_prefix(key, base)
            cut = (op[1], op[2]) if op and op[0] == 'CUT' else None
            if op and op[0] == 'REP' and pfx != (self.guard_prefix(key, base) or pfx):
                return None  # 가드 접두와 떼는 접두가 다름
            if cut and pfx and cut == (len(pfx), None):
                cut = None
            if cut and cut[1] is None and not pfx:
                return (('SELF', '', None, cut))  # 길이를 모르는 자르기 = 날짜 함수가 8자리를 정할 때만 씀
            if cut and cut[1] is not None:
                return ('SELF', pfx, cut[1] - cut[0], cut)
            if not pfx:
                return None
            ds_ = self.title_digits.get(pfx) or set()
            return ('SELF', pfx, next(iter(ds_)) if len(ds_) == 1 else None, None)
        if op and op[0] == 'REP':
            return None
        # 이번 주 월요일 · 조회 요청 날짜 · 같은 행 칸 값 · 1개 대입 변수
        if re.fullmatch(r'\w+', base):
            if self.weekmon_var(key, base):
                s = ('WEEKMON', '', 8, None)
            elif self.search_param(key, base):
                s = (f'SRCH({self.search_param(key, base)})', '', None, None)
            else:
                oa_ = self.one_assign(key, base)
                if oa_ is None or op:
                    s = None
                    if oa_ is not None and op:
                        s0 = self.period_side(key, oa_[1], depth + 1, oa_[0])
                        s = s0 if s0 and s0[0] != 'SELF' else None
                else:
                    return self.period_side(key, oa_[1], depth + 1, oa_[0])
        else:
            k_, L_, up_ = self.origin(key, base)
            s = (L_, '', None, None) if k_ == 'COL' and not up_ and re.fullmatch(r'COL\(\w+\)', L_) and not op else None
        if not s:
            return None
        if op and op[0] == 'CUT':
            if op[2] is None or s[3]:
                return None
            if s[2] is not None and op[2] > s[2]:
                return None
            return (s[0], '', op[2] - op[1], (op[1], op[2]))
        return s

    def period_atom(self, key, a):
        """VMO 20261201181728_SELF_2: 기간 비교 원자 'L op R'(<, <=, >, >=) 에서 한 변이 SELF 이고 다른 변이 출처를 알면 'NUM(SELF…)op NUM(출처…)', 아니면 None.
        정수 비교(int.Parse · Convert.ToInt32)와 날짜 비교(GetDateFromYYYYMMDD, yyyyMMdd 8자리)를 같게 숫자 크기로 평가함(condeval.ts NUM)"""
        d, q, i = 0, False, 0
        pos = None
        while i < len(a):
            ch = a[i]
            if ch == '"':
                q = not q
            elif not q:
                if ch == '(':
                    d += 1
                elif ch == ')':
                    d -= 1
                elif d == 0 and ch in '<>' and a[i + 1:i + 2] != ch:
                    if pos is not None:
                        return None
                    pos = (i, a[i:i + 2] if a[i + 1:i + 2] == '=' else ch)
                    i += len(pos[1]); continue
            i += 1
        if pos is None:
            return None
        L = self.period_side(key, a[:pos[0]]); R = self.period_side(key, a[pos[0] + len(pos[1]):])
        if not L or not R or (L[0] == 'SELF') == (R[0] == 'SELF'):
            return None
        op = pos[1]
        if R[0] == 'SELF':
            L, R, op = R, L, {'<': '>', '>': '<', '<=': '>=', '>=': '<='}[op]
        if L[2] is None or R[2] is None:
            return None
        f = lambda s: s[0] + (f'[{s[3][0]}:{"" if s[3][1] is None else s[3][1]}]' if s[3] else '')
        return f'NUM({f(L)}:{L[1]}:{L[2]}){op}NUM({f(R)}:{R[2]})'

    def local_ctrl(self, key, name):
        """T754(개선안 20261130091446_SELF): 메서드 안 대입이 1개이고 잠금 문장보다 앞이며 조회조건 컨트롤 값이면 (컨트롤, 형태), 아니면 None.
        형태 DIRECT = X.ControlValues 그대로(DMF0003_1_MktFcst.cs:2693) · CHECKED = GetCheckedListValue(표, X.ControlValues, true)(SSP0060 curPlanDate).
        ref·out 전달, 대입 2개 이상, 여러 줄 식은 assigns 가 세므로 풀지 않음"""
        ws = self.assigns(key, name)
        if len(ws) != 1 or not ws[0][1] or (self.line and ws[0][0] >= self.line):
            return None
        m = re.fullmatch(r'((?:cbo|clb|rdo|cmb|usr)\w+)\.(?:ControlValues|SelectedValue|ControlValue)(?:\.ToString\(\))?', ws[0][1])
        if m:
            return (m.group(1), 'DIRECT')
        m = re.fullmatch(r'CString\.GetCheckedListValue\(\s*\w+\s*,\s*(\w+)\.ControlValues\s*,\s*true\s*\)', ws[0][1])
        return (m.group(1), 'CHECKED') if m else None

    def origin(self, key, text, self_col=''):
        """T754: 식 1개의 값 출처 → (종류, 정규형, ToUpper 여부). 비교·포함·null·날짜 원자가 같이 씀.
        종류 TAG_SELF 잠그는 칸 이름(GetColumnTag(변수) · 잠금 칸 Tag 를 담은 변수) · COL 칸 값 · SRCH 조회조건 · DIV · GROUP · '' 모름.
        GetColumnTag(e.Column) 은 잠그는 칸이라는 근거가 없어 TAG_SELF 로 보지 않음. 정규형은 lhs 결과(Substring 은 [a:b])"""
        t = text.strip(); up = False
        m = re.fullmatch(r'(.+)\.ToUpper\(\)', t)
        if m:
            t, up = m.group(1), True
        if re.fullmatch(r'(?:\w+\.)?GetColumnTag\(\s*\w+\s*\)', t) or (re.fullmatch(r'\w+', t) and self.var_tag_is_locked_col(key, t)):
            return ('TAG_SELF', 'SELF', up)
        L = self.lhs(key, t, self_col)
        k = re.match(r'COL|SRCH|DIV|GROUP', L)
        return (k.group(0) if k else '', L, up)

    def not_null_src(self, key, name):
        """T754: name 이 조회조건 값이고 null 이 될 대입이 없는가(local_ctrl 1개 대입 · 필드는 파일에 null 대입 없음 + field_ctrl 이 컨트롤 1개)"""
        if self.var_defs(key, name) or self.assigns(key, name):
            return bool(self.local_ctrl(key, name))
        rx = re.compile(r'(?<![\w.])' + re.escape(name) + r'\s*=(?!=)\s*null\b|\b(?:ref|out)\s+' + re.escape(name) + r'\b')
        return not any(rx.search(ln.split('//')[0]) for ln in self.lines) and bool(self.field_ctrl(name))

    def date_search_param(self, key, v, w):
        """T738: 날짜 비교 좌변 변수 v 가 잠그는 칸 이름의 날짜(T.Substring(2, T.Length - 2))이고 우변 변수 w 가 조회조건 값이면 조회 파라미터 이름(p_ 뗌), 아니면 ''.
        조회 파라미터 = 같은 파일에서 그 컨트롤 값을 GetCheckedListValue 로 담은 p_ 변수를 같은 이름으로 Parameters["p_x"] 에 싣는 이름(1종일 때만)"""
        if not self.line:
            return ''
        assigns = lambda name: self.assigns(key, name)
        vs =[d for d in assigns(v) if d[0] < self.line]
        mv = re.fullmatch(r'(\w+)\.Substring\(\s*2\s*,\s*(\w+)\.Length\s*-\s*2\s*\)', vs[-1][1] or '') if vs else None
        if not mv or mv.group(1) != mv.group(2) or self.origin(key, mv.group(1))[0] != 'TAG_SELF':
            return ''
        ts = [d for d in assigns(mv.group(1)) if d[0] < self.line]
        if not ts or ts[-1][0] >= vs[-1][0]:  # 칸 이름을 날짜로 자른 뒤 다시 대입함
            return ''
        return self.search_param(key, w)  # VMO 20261201181728_SELF_2: 조회 파라미터 찾기를 period_side 와 같이 씀

    def table_family(self, key, tbl):
        for _, ex in self.var_defs(key, tbl):
            m = RX_TABLE_FAMILY.search(ex)
            if m:
                return m.group(1)
        return ''

    def col_arg(self, key, arg):
        """GetColumnIndex(…) 안의 식 → ('COL', NAME) · ('DYN', family) · ('RAW', text)"""
        arg = arg.strip()
        if arg == 'CAppSetting.StringAction':
            return ('COL', 'CRUD_TYPE')  # 프레임워크 행 상태 칸(2026-11-02 DMF0005)
        if arg == '0' and self.action_col0:
            return ('COL', 'CRUD_TYPE')  # T542: 0번 칸 = 행 상태 칸(__init__ action_col0 근거)
        m = RX_DEFCOL.search(arg)
        if m:
            return ('COL', self.defcol(m.group(0)))  # T676: 구조체 이름까지 넘김(같은 멤버 이름이 구조체마다 다른 값)
        ms = re.fullmatch(r'"([A-Za-z0-9_]+)"', arg)  # 2026-11-11 T245: GetColumnIndex("TO_SITE_SOLDTO_CODE") — 컬럼 이름을 문자열로 직접 준 형태(SSP0015 InsertRow:7861)
        if ms:
            return ('COL', ms.group(1).upper())
        if re.fullmatch(r'\w+', arg):
            defs = self.var_defs(key, arg)
            before = [d for d in defs if d[0] < self.line] if self.line else []
            for _, ex in (before[-1:] if before else defs):  # 잠금 문장 바로 앞의 마지막 대입(iCol 을 문장마다 다시 쓰는 DMF0003 EditButton 1067~1220)
                mt = re.search(r'(\w+)\.Rows\[[^\]]*\]\s*\[\s*Def\w+\.(\w+)\s*\]', ex)
                if mt:
                    fam = self.table_family(key, mt.group(1))
                    if fam:
                        return ('DYN', fam)
                mt2 = RX_DEFCOL.search(ex)
                if mt2:
                    return ('COL', self.defcol(mt2.group(0)))  # T676
        return ('RAW', arg)

    def atom(self, key, a, self_col=''):
        """가드 원자 1개 → 정규형. 접을 수 있으면 'TRUE'"""
        a = a.strip()
        # 2026-11-26 T673: 가드 문자열에 'else if (조건)' 이 통째로 원자로 들어온 경우(DMF0042 EditButton:611·631) — 안쪽 조건만 해석
        mei_ = re.fullmatch(r'else\s+if\s*\((.*)\)', a, re.S)
        if mei_ and self._balanced(mei_.group(1)):
            return self.expr(key, mei_.group(1), self_col)
        while a.startswith('(') and a.endswith(')') and self._balanced(a[1:-1]):
            a = a[1:-1].strip()
        if not a:
            return 'TRUE'
        # `x.Equals("lit")` → `x == "lit"` (SCP0041 status.Equals("HOLD") · status = GetText(iRow, GetColumnIndex(DefPack.DIR)) → COL(DIR)=="HOLD")
        a = re.sub(r'^(\w+(?:\.\w+)*)\.Equals\(\s*("[^"]*")\s*\)$', r'\1 == \2', a)
        a = re.sub(r'^!\s*(\w+(?:\.\w+)*)\.Equals\(\s*("[^"]*")\s*\)$', r'\1 != \2', a)
        # 포커스 탭 인덱스 가드 — 잠금 규칙은 그 탭의 시트(메인 시트) 기준으로 해석하므로 '== n' 은 TRUE, '!= n' 은 FALSE(2026-10-31 SCP0041 iFocusTabIndex == 1 = Pack Hold Stock 탭)
        mt_ = re.fullmatch(r'\w*TabIndex\w*\s*(==|!=)\s*\d+', a)
        if mt_:
            return 'TRUE' if mt_.group(1) == '==' else 'FALSE'
        # 2026-11-26 T684: EditButton 안의 행 상태 칸(StringAction) 표시 검사 = 편집 모드 토글. 숨김(Visible == false)이면 편집 모드로 들어가는 분기다
        #   (SpreadInfo.cs:9830~9831 SwitchLock 과 같은 모델 · DMF0082 EditButton:1570 'sv.Columns[xCol1].Visible == false' · xCol1 = sv.Columns[CAppSetting.StringAction].Index :1568)
        #   잠금 기대는 편집 모드에 들어간 뒤 상태라 이 분기는 TRUE, else(편집 모드 해제)는 FALSE
        mv_ = re.fullmatch(r'[\w.]+\.Columns\[\s*([\w.]+)\s*\]\.Visible\s*(==|!=)\s*(true|false)', a)
        # VMO 20261203042219_SELF_2: 'X.Columns.Get(<ix>).Visible' 형도 받는다. <ix> = 'X.GetColumnFromTag(null, CAppSetting.StringAction).Index' 이면 행 상태 칸
        #   (DMF0045 EditButton:453 'fps.ActiveSheet.Columns.Get(fps.ActiveSheet.GetColumnFromTag(null, CAppSetting.StringAction).Index).Visible == false' · SSP0046 :471)
        mg_ = None if mv_ else re.fullmatch(r'[\w.]+\.Columns\.Get\(\s*(.+?)\s*\)\.Visible\s*(==|!=)\s*(true|false)', a)
        if (mv_ or mg_) and key and key[1] == 'EditButton':
            m_ = mv_ or mg_
            ix_ = m_.group(1)
            if mg_:
                is_act = bool(re.fullmatch(r'[\w.]+\.GetColumnFromTag\(\s*null\s*,\s*CAppSetting\.StringAction\s*\)\.Index', ix_))
            else:
                is_act = ix_ == 'CAppSetting.StringAction'
                if not is_act and re.fullmatch(r'\w+', ix_):
                    ds_ = self.var_defs(key, ix_)
                    is_act = len(ds_) == 1 and bool(re.fullmatch(r'[\w.]+\.Columns\[\s*CAppSetting\.StringAction\s*\]\.Index', ds_[0][1].strip()))
            if is_act:
                hid_ = (m_.group(2) == '==') == (m_.group(3) == 'false')  # 검사가 참인 분기 = 칸이 숨겨진 상태
                # VMO 20261203042219_SELF_2: 검사 줄 앞에 '<ctl>.SwitchLock()' 호출(주석 뺀 줄)이 있으면 전환 뒤 상태를 보는 검사다.
                #   SwitchLock 은 숨김이면 보이게 + 잠금 해제 + IsEditMode=true, 보이면 숨김 + 잠금(SpreadInfo.cs:9655~9683).
                #   그래서 전환 뒤 숨김 = 수정 모드 끝 = FALSE, 보임 = TRUE(DMF0045 EditButton:444 SwitchLock → :453 검사 · 주석 :452 'F2를 눌러서 Edit 를 종료했을 경우').
                #   전환 호출이 없으면 종전 T684 방향(전환 전 검사 · DMF0082 EditButton:1570 · :1567 은 주석이라 뺌)
                if self.switched_before_check(key, a):
                    hid_ = not hid_
                return 'TRUE' if hid_ else 'FALSE'
        # 동적 컬럼 루프 필터(태그 접두) — 컬럼 전개(<DYNAMIC:…>)가 이미 대상을 정했으므로 조건으로는 항상 참(2026-10-31 SCP0096 SetLockSumColumn)
        mtag = re.fullmatch(r'(?:\w+\.)?GetColumnTag\(\s*\w+\s*\)\.IndexOf\(\s*"(\w+_?)"\s*\)\s*==\s*0', a)
        if mtag:
            return f'SELF~"^{mtag.group(1)}"'  # 동적 binding 접두 조건 — 전 패밀리가 아니라 그 접두 컬럼만(2026-10-31 SCP0096 M_/W_ 합계 컬럼)
        # 2026-11-26 T679(DMF0042 EditButton:587 'GetColumnTag(iCol).IndexOf("M_") != 0' · DMF0003 EditButton:1094 'IndexOf("W_") != -1' ·
        #   DMF0044 EditButton:358 'GetValue(iRow, …MEASURE).ToString().IndexOf("RTF") >= 0'): 접두(== 0 · != 0) · 포함(!= -1 · >= 0 · > -1 · == -1 · < 0)
        #   검사를 태그면 SELF~ · 칸 값이면 COL(X)~ 정규식 원자로(condeval.ts). 그 밖 비교 값은 RAW 유지
        mix = re.fullmatch(r'(.+?)\.IndexOf\(\s*"([A-Za-z0-9_ ]+)"\s*\)\s*(==|!=|>=|>|<)\s*(-?\d+)', a)
        if mix:
            kind_ = {('==', 0): ('^', True), ('!=', 0): ('^', False), ('!=', -1): ('', True), ('>=', 0): ('', True),
                     ('>', -1): ('', True), ('==', -1): ('', False), ('<', 0): ('', False)}.get((mix.group(3), int(mix.group(4))))
            if kind_:
                rx_ = kind_[0] + mix.group(2)
                # T731(VMO 20261129094558_SELF · DMF0006 EditButton:294 · DMF0020 EditButton:1181): 칸 값 ToUpper() 포함·접두 검사 = 대소문자 무시(T724 와 같은 글자 묶음)
                #   비교 값에 소문자가 있으면 ToUpper 결과에 없음(긍정 FALSE · 부정 TRUE). 좌변이 칸 값(COL)이 아니면 종전 처리
                # T693: 칸 j Tag 를 담은 변수의 접두 검사 = 잠그는 칸 자신(SSP0060 EditButton:2769·2775·2785) — origin TAG_SELF
                k_, L_, up_ = self.origin(key, mix.group(1), self_col)
                whole_ = k_ == 'COL' and re.fullmatch(r'COL\(\w+\)', L_)  # 칸 값 일부([a:b])는 정규식 원자 대상 아님
                if up_ and whole_:
                    lit_ = mix.group(2)
                    if lit_ != lit_.upper():
                        return 'FALSE' if kind_[1] else 'TRUE'
                    at_ = f'{L_}~"{kind_[0]}' + ''.join(f'[{c}{c.lower()}]' if c.isalpha() else c for c in lit_) + '"'
                elif up_:
                    at_ = ''  # ToUpper 한 칸 이름·조회조건은 종전대로 평가 불가
                else:
                    at_ = f'SELF~"{rx_}"' if k_ == 'TAG_SELF' else f'{L_}~"{rx_}"' if whole_ else ''
                if at_:
                    return at_ if kind_[1] else f'!({at_})'
        # T738(VMO 20261129165757_SELF · SSP0060 EditButton:2777): 잠그는 칸 이름의 날짜 ↔ 조회 요청 날짜 비교 = DATE 원자(condeval.ts). 조건이 하나라도 안 맞으면 RAW 유지
        mdt_ = re.fullmatch(r'CString\.GetDateFromYYYYMMDD\(\s*(\w+)\s*\)\s*(>=|<=|>|<)\s*CString\.GetDateFromYYYYMMDD\(\s*(\w+)\s*\)', a)
        if mdt_:
            pn_ = self.date_search_param(key, mdt_.group(1), mdt_.group(3))
            if pn_:
                return f'DATE(SELF){mdt_.group(2)}DATE(SRCH({pn_}))'
        # T746(VMO 20261129230813_SELF · DMF0003_MktFcst EditButton:969·1096 · DMF0003_1_MktFcst EditButton:1067·1202): 이번 주 월요일 > 잠그는 칸 이름의 날짜 = DATE 원자
        mwk_ = re.fullmatch(r'int\.Parse\(\s*(\w+)\s*\)\s*>\s*int\.Parse\(\s*(\w+)\.GetColumnTag\(\s*(\w+)\s*\)\.Replace\(\s*"D_"\s*,\s*""\s*\)\s*\)', a)
        if mwk_ and self.week_monday_lock(key, *mwk_.groups()):
            return 'DATE(SELF)<DATE(WEEKMON)'
        # VMO 20261201013017_SELF(DMF0003_1_MktFcst.cs:1172·2221 · DMF0003_MktFcst.cs:1066·2958): 이번 주 월요일의 yyyyMM > M_ 칸 이름의 6자리(dbo.DMF0003_GET_SPREAD_TITLE.sql:212, 327) = MONTH 원자
        mmo_ = re.fullmatch(r'int\.Parse\(\s*(\w+)\.Substring\(\s*0\s*,\s*6\s*\)\s*\)\s*>\s*int\.Parse\(\s*(\w+)\.GetColumnTag\(\s*(\w+)\s*\)\.Replace\(\s*"M_"\s*,\s*""\s*\)\s*\)', a)
        if mmo_ and self.week_monday_lock(key, *mmo_.groups()):
            return 'MONTH(SELF)<MONTH(WEEKMON)'
        # VMO 20261202064323_SELF_2(DMF0049 EditButton:417~419 · InsertRow:1066~1068): 'X.GetColumnIndex(A) > X.GetColumnIndex(B) + 1' 가 바로 바깥 if 의 && 절이고
        #   지금 잠금 문장이 X.LockRange(r, X.GetColumnIndex(B) + 1, r, X.GetColumnIndex(A) - 1, …)(LockRange2 포함)이면 잠그는 칸 c 가 B+1 <= c <= A-1 이라 A > B+1 성립 → TRUE.
        #   시작·끝 칸 · 컨트롤 · 행 변수가 다르거나 바깥 if 에 || 가 있거나 그 절이 없으면 종전대로(else 쪽 :423 · :1072 끝 칸 GetMaxColumnIndex 는 RAW 유지)
        if self.colpos_range_guard(a):
            return 'TRUE'
        # VMO 20261201181728_SELF_2: 그 밖 기간 비교 = 양변 출처(period_side) → NUM 원자(DMF0020 EditButton:980 W_ · DMF0042 iThisYear > iValue · SSP0060 EditButton:2778 CONFIRM_DAY)
        if re.search(r'[<>]', a) and not re.search(r'&&|\|\|', a):
            pa_ = self.period_atom(key, a)
            if pa_:
                return pa_
        # T724(VMO LOCKFACTS DMF0021_SalesPlan.cs:971·1043·1067): 칸 값 ToUpper() 비교 = 대소문자 무시 일치 · condeval 정규식 플래그 없음(condeval.ts:72~76)이라 글자 묶음으로 씀
        #   비교 값에 소문자가 있으면 ToUpper 결과와 같을 수 없음('==' FALSE · '!=' TRUE). 좌변이 칸 값(COL)이 아니면 종전 처리
        mup_ = re.fullmatch(r'(.+?)\.ToUpper\(\)\s*(==|!=)\s*"([A-Za-z0-9_ ]*)"', a)
        if mup_:
            k_, L_, _up = self.origin(key, mup_.group(1), self_col)
            if k_ == 'COL' and re.fullmatch(r'COL\(\w+\)', L_):
                lit_, eq_ = mup_.group(3), mup_.group(2) == '=='
                if lit_ != lit_.upper():
                    return 'FALSE' if eq_ else 'TRUE'
                rx_ = '^' + ''.join(f'[{c}{c.lower()}]' if c.isalpha() else c for c in lit_) + '$'
                at_ = f'{L_}~"{rx_}"'
                return at_ if eq_ else f'!({at_})'
        # VMO 20261203042220_SELF: 추가된 행 자리의 '<ctl>.GetMaxRowIndex() > 0'(>= 1) = 참. 근거 SpreadInfo.cs:6670 GetMaxRowIndex() = RowCount - 1 ·
        #   DMF0045 InsertRow:988 Insert() → :1013 검사 · DMF0003_1_MktFcst EditButton:1241 'I' 분기 → :1246 검사. 조건(added_row_check)이 안 맞거나 '> 1' 등은 RAW 유지
        mgx_ = re.fullmatch(r'((?:this\.)?\w+)\.GetMaxRowIndex\(\)\s*(?:>\s*0|>=\s*1)', a)
        if mgx_ and self.added_row_check(key, a, mgx_.group(1)):
            return 'TRUE'
        # 2026-11-12 T264 ① 행 수 조건 — 검사는 조회 행이 있을 때만 잰다
        mr_ =re.fullmatch(r'(?:\w+(?:\(\d+\)|\[\d+\])?\.)+(?:Rows\.Count|RowCount)\s*(>|>=|==|!=|<=)\s*(\d+)', a)
        if mr_ and re.search(r'ActiveSheet|Sheet\(\d+\)|Sheets\[', a):
            op_, n_ = mr_.group(1), int(mr_.group(2))
            if n_ == 0:
                return {'>': 'TRUE', '!=': 'TRUE', '==': 'FALSE', '<=': 'FALSE', '>=': 'TRUE'}[op_]
        # ② 편집 모드 플래그 변수 — TO-BE 는 조회 즉시 편집 모드(CR-084·CR-093)
        me_ = re.fullmatch(r'(!?)\s*(?:this\.)?((?:b|is|_b|m_b)?_?[Ee]dit_?[Mm]ode)\s*(?:(==|!=)\s*(true|false))?', a)
        if me_:
            want_ = True                      # 이 원자가 참이 되는 변수 값
            if me_.group(3):
                want_ = (me_.group(3) == '==') == (me_.group(4) == 'true')
            if me_.group(1):
                want_ = not want_
            pre_ = self.toggle_enter_pre(key, me_.group(2))   # 편집 모드로 들어가는 분기의 '들어가기 전 값'(원문 구조로 확인) · 못 찾으면 None
            if pre_ is not None:
                return 'TRUE' if want_ == pre_ else 'FALSE'
        # ③ 편집 권한 플래그 변수 — 계정에 따라 다르므로 평가 가능한 원자로 내보낸다(평가기 문맥 auth)
        ma_ = re.fullmatch(r'(!?)\s*(?:this\.)?(?:b|is|_b|m_b)?_?[Ee]dit_?[Aa]uth\s*(?:(==|!=)\s*(true|false))?', a)
        if ma_:
            pos_ = True
            if ma_.group(2):
                pos_ = (ma_.group(2) == '==') == (ma_.group(3) == 'true')
            if ma_.group(1):
                pos_ = not pos_
            return 'AUTH' if pos_ else '!(AUTH)'
        # ④ 다중 시트 컨트롤(siDetail 등)의 활성 시트 조건 — 컨트롤 이름으로 접지 못하는 경우 시트 이름 상수값으로 내보낸다
        msh_ = re.fullmatch(r'(?:\w+\.)?ActiveSheet\.SheetName\s*(==|!=)\s*((?:\w+\.)*sht\w+)', a)
        if msh_:
            cv0_ = self.const_value(msh_.group(2))
            if cv0_ and cv0_.startswith('"'):
                return f'SHEET{msh_.group(1)}{cv0_}'  # 시트 이름 상수값으로 — 컨트롤 이름(siDetail ↔ shtDetail)이 우연히 같아도 다중 시트일 수 있어 접지 않는다
            suf0_ = re.sub(r'^(si|spd)', '', self.control or '', flags=re.I).lower()
            if suf0_:  # 상수값을 못 풀면 종전 규칙(컨트롤 이름 ↔ 시트 상수 이름)으로
                same0_ = msh_.group(2).split('.')[-1][3:].lower() == suf0_
                return 'TRUE' if same0_ == (msh_.group(1) == '==') else 'FALSE'
        # 접는 것(TRUE)
        if re.fullmatch(r'string\.IsNullOrEmpty\(\s*\w+\s*\)', a):
            # T460(2026-11-20 SCP0005 FACT-a3f92559·FACT-3d955bfe): 변수가 그리드 칸 값(string strFromCity = siMain.GetValue(i, nFromCityName).ToString())이면 COL(X)==""
            #   (cs:1301~1305 CheckValid). 그 밖(세션 그룹·Division 값)은 종전대로 비어 있지 않다고 본다
            L0_ = self.lhs(key, re.search(r'\(\s*(\w+)\s*\)', a).group(1), self_col)
            if L0_ and L0_.startswith('COL('):
                return f'{L0_}==""'
            return 'FALSE'  # 세션 값(그룹·Division)은 비어 있지 않다고 본다 → '!string.IsNullOrEmpty(x)' 는 expr 의 부정으로 TRUE
        if re.search(r'\b(spd\w+|si\w+|fps|spreadInfo)\s*!=\s*null\b', a) or re.search(r'IsLock\([^)]*\)\s*==\s*false', a) \
                or re.search(r'\.IsEditMode\s*==\s*true', a) or re.fullmatch(r'(try|finally|else)', a):
            return 'TRUE'
        # 2026-11-26 T671(SCP0104 SetLockColumnsAllAssign·AllSOP 8문장 미해석): ① this.IsEditModes[키] = 편집 모드 플래그 — IsEditMode == true 와 같게 참
        #   (TO-BE 룰 CR-084·093 편집 버튼 없음·조회 즉시 상시 편집) ② 행 수 변수(RowCount·GetMaxRowIndex()+1 대입) > 0 = 참(행이 있을 때만 평가)
        #   ③ 칸 위치 변수(GetColumnIndex 대입) != -1 = 참(잠그는 칸이 시트에 있음). 대입식을 메서드 안에서 확인한 변수만
        if re.fullmatch(r'(?:this\.)?IsEditModes\s*\[[^\]]+\]', a):
            return 'TRUE'
        # 2026-11-26 T672(DMF0003 26 · DMF0005 3 문장 RAW(IsEditMode == true)): 폼 속성 IsEditMode 를 점 없이 쓴 형태 — 위 '.IsEditMode == true' 와 같은 처리
        #   · '!x.IsLock(시트)' = 'IsLock(...) == false' 와 같음 · 'x.GetColumnIndex(Def.X) != -1' = 잠그는 칸이 시트에 있음(T671 ③ 과 같음)
        mie_ = re.fullmatch(r'(!\s*)?(?:this\.)?IsEditMode(?:\s*(==|!=)\s*(true|false))?', a)
        if mie_:
            pos_ = (mie_.group(2) != '!=') == (mie_.group(3) != 'false')
            return 'TRUE' if pos_ != bool(mie_.group(1)) else 'FALSE'
        if re.fullmatch(r'!\s*(?:spd\w+|si\w+|_si\w+|spreadInfo)\.IsLock\([^()]*\)', a):
            return 'TRUE'
        if re.fullmatch(r'(?:spd\w+|si\w+|_si\w+|spreadInfo)\.GetColumnIndex\([^()]*\)\s*(?:!=\s*-1|>=\s*0|>\s*-1)', a):
            return 'TRUE'
        # T674: '> 0' 도 칸 존재 — 0번 칸은 프레임워크 행 상태 칸(StringAction · SpreadInfo.cs:1350~1351)이라 업무 칸은 1번부터(DMF0003 EditButton:1248~1256 6원자)
        #   행 상태 칸 자신(StringAction)을 묻는 경우는 제외
        if re.fullmatch(r'(?:spd\w+|si\w+|_si\w+|spreadInfo)\.GetColumnIndex\((?!\s*CAppSetting\.StringAction)[^()]*\)\s*>\s*0', a):
            return 'TRUE'
        # 2026-11-26 T674(DMF0003·DMF0005 16원자 RAW(!siMain.IsLock(siMain.SheetName))): expr 가 '!' 를 떼고 넘긴 단독 'x.IsLock(시트)' — 편집 모드에서 거짓
        #   (위 'IsLock(...) == false' = 참과 같은 처리 · T672 의 '!' 포함 형태는 expr 를 거치면 닿지 않았음)
        if re.fullmatch(r'(?:spd\w+|si\w+|_si\w+|spreadInfo)\.IsLock\([^()]*\)', a):
            return 'FALSE'
        # T674: 조회조건 컨트롤 값을 담은 변수의 null 검사(sDivision != null · DMF0003 spdMain_ComboSelChange:2527 5원자) = 참(세션·조회조건 값은 비어 있지 않다고 보는 종전 처리와 같음)
        mnn_ = re.fullmatch(r'(\w+)\s*!=\s*null', a)
        if mnn_ and any(re.search(r'\b(?:cbo|clb|rdo|cmb|usr)\w+\.(?:ControlValues|SelectedValue|ControlValue)', ex) for _, ex in self.var_defs(key, mnn_.group(1))):
            return 'TRUE'
        # T754: 조회조건 값을 담은 필드(SCP0007 strSel_Division · cs:79 string.Empty, :541 division.ToString())도 같은 처리
        if mnn_ and self.not_null_src(key, mnn_.group(1)):
            return 'TRUE'
        # T694(VMO 20261127130639_SELF_2): SpreadInfo.GetValue 는 null → string.Empty(SpreadInfo.cs:7645~7646) · .ToString()·문자열 상수 대입만 있으면 != null 참
        #   (DMF0003 spdMain_ComboSelChange:2471·2477 · DMF0082 :8203·8213). 대입 중 하나라도 다른 식이면 종전대로 RAW
        if mnn_:
            defs_ = self.var_defs(key, mnn_.group(1))
            if defs_ and all(re.fullmatch(r'(?:\w+\.)+Get(?:Value|Text)\(.*\)\.ToString\(\)|CAppSetting\.String\w+|[Ss]tring\.Empty|"[^"]*"', ex.strip()) for _, ex in defs_):
                return 'TRUE'
        mv_ = re.fullmatch(r'(\w+)\s*(>\s*0|>=\s*1|!=\s*0)', a)
        if mv_ and any(re.search(r'\.RowCount(?!\w)|GetMaxRowIndex\(\)\s*\+\s*1', ex) for _, ex in self.var_defs(key, mv_.group(1))):
            return 'TRUE'
        mv_ = re.fullmatch(r'(\w+)\s*(!=\s*-1|>=\s*0|>\s*-1)', a)
        if mv_ and any(re.fullmatch(r'[\w.]+\.GetColumnIndex\([^()]*\)', ex) for _, ex in self.var_defs(key, mv_.group(1))):
            return 'TRUE'
        if re.search(r'\.IsEditMode\s*==\s*false', a):
            return 'FALSE'
        # T714(VMO 20261128144513_SELF): 같은 그리드의 SheetName 과 ActiveSheet.SheetName 비교 = 자기 비교
        #   SpreadInfo.cs:714~736 ActiveSheet·SheetName 이 같은 this.sv(DMF0045 InsertRow:985). 좌우 그리드 변수가 다르면 종전대로 둠
        msn_ = re.fullmatch(r'(\w+)\.SheetName\s*(==|!=)\s*(\w+)\.ActiveSheet\.SheetName', a)
        if msn_ and msn_.group(1) == msn_.group(3):
            return 'TRUE' if msn_.group(2) == '==' else 'FALSE'
        # 시트·컨트롤 상태 가드 —지금 잠그는 컨트롤(siMain ↔ spdMain · shtMain) 기준으로 접는다(SCP0020 fps.Name == "spdMain" · ActiveSheetIndex == 0 · SheetName == SpdSheet.shtMain)
        suf = re.sub(r'^(si|spd)', '', self.control or '', flags=re.I).lower()
        ms_ = re.fullmatch(r'(?:\w+\.)?ActiveSheetIndex\s*(==|!=)\s*(\d+)', a)
        if ms_:
            main_ = ms_.group(2) == '0'
            return 'TRUE' if (main_ == (suf in ('main', ''))) == (ms_.group(1) == '==') else 'FALSE'
        ms_ = re.fullmatch(r'fps\.Name(?:\.Equals\(|\s*(==|!=)\s*)\s*(?:"(\w+)"|(\w+)\.Name)\)?', a)
        if ms_ and suf:
            tgt = (ms_.group(2) or ms_.group(3) or '').lower()
            same = re.sub(r'^(si|spd)', '', tgt) == suf
            return 'TRUE' if same == (ms_.group(1) != '!=') else 'FALSE'
        # T719(SCM0007 EditButton:295~312 · InsertRow:774~794 · cs:60~63 · :179 · Designer.cs:131): 활성 스프레드 이름 ↔ 시트 이름 상수(SpdSheet.siCategory = "Category")
        #   잠그는 컨트롤의 바인딩 '<control> = GetSheetInfo(<X>.Name' 의 X 와 상수값을 비교함. 컨트롤 이름 접미어로는 Sel_Receiver ↔ siSelReceiver 밑줄 차이를 못 맞춤
        #   상수값·바인딩 중 하나라도 못 찾거나 바인딩이 둘 이상 다르면 종전대로 RAW
        mfc_ = re.fullmatch(r'fps\.Name\s*(==|!=)\s*((?:\w+\.)+\w+)', a)
        if mfc_ and self.control:
            cv1_ = self.const_value(mfc_.group(2))
            rxb_ = re.compile(r'(?<![\w.])' + re.escape(self.control) + r'\s*=\s*GetSheetInfo\(\s*(\w+)\.Name\b')
            bx_ = {mb1_.group(1) for ln in self.lines for mb1_ in [rxb_.search(ln.split('//')[0])] if mb1_}
            if cv1_ and cv1_.startswith('"') and len(bx_) == 1:
                same1_ = cv1_[1:-1] == next(iter(bx_))
                return 'TRUE' if same1_ == (mfc_.group(1) == '==') else 'FALSE'
        ms_ = re.fullmatch(r'(?:\w+\.SheetName|_?s?\w*SheetName)\s*(==|!=)\s*SpdSheet\.sht(\w+)', a)
        if ms_ and suf:
            same = ms_.group(2).lower() == suf
            return 'TRUE' if same == (ms_.group(1) == '==') else 'FALSE'
        # 2026-12-03 T831(VMO 20261202064323_SELF · DMF0043_Contribute_Main.cs:193 if (usrHis.Checked == false), :294 p_his 대입):
        #   체크박스 값 비교 = 그 값을 실은 조회 파라미터 값 비교. 대입이 1종일 때만 SRCH(키)=="값", 아니면 아래 종전 처리(RAW)
        mck_ = re.fullmatch(r'(?:this\.)?(\w+)\.Checked\s*==\s*(true|false)', a)
        if mck_:
            cp_ = self.checked_param(mck_.group(1))
            if cp_:
                return f'SRCH({cp_[0]})=="{cp_[1] if mck_.group(2) == "true" else cp_[2]}"'
        # `식 == true/false` → 식 / !(식)
        mb_ = re.fullmatch(r'(.+?)\s*(==|!=)\s*(true|false)', a)
        if mb_ and not re.search(r'\.IsEditMode$|IsLock\(', mb_.group(1)):
            inner_ = self.expr(key, mb_.group(1), self_col); pos_ = (mb_.group(2) == '==') == (mb_.group(3) == 'true')
            if not inner_.startswith('RAW('):
                return inner_ if pos_ else ('FALSE' if inner_ == 'TRUE' else 'TRUE' if inner_ == 'FALSE' else f'!({inner_})')
        # String.IsNullOrEmpty(si.GetText(iRow, si.GetColumnIndex(Def*.X))) → COL(X)==""
        mn_ = re.fullmatch(r'[Ss]tring\.IsNullOrEmpty\(\s*((?:\w+\.)+Get(?:Text|Value)\(.*\)(?:\.ToString\(\))?)\s*\)', a)
        if mn_:
            L_ = self.lhs(key, mn_.group(1), self_col)
            if L_:
                return f'{L_}==""'
        # 불리언 플래그 변수(isMultiChildItem) 단독
        if re.fullmatch(r'\w+', a):
            bv = self.bool_var(key, a, self.line)
            if bv is not None:
                return bv
        m = re.fullmatch(r'(.+?)\s*(==|!=)\s*(.+)', a)
        if m and not re.search(r'\(.*\)\s*$', m.group(1)) or (m and re.fullmatch(r'[\w.]+\([^=]*\)(?:\.ToString\(\))?', m.group(1).strip())) \
                or (m and re.fullmatch(r'UserInfoContext\.Current\[\s*"\w+"\s*\](?:\.ToString\(\))?', m.group(1).strip())) \
                or (m and re.fullmatch(r'\([\w.]+\)\.Substring\(\s*\d+\s*,\s*\d+\s*\)', m.group(1).strip())):  # T267: 세션 그룹 직접 비교 · VMO 20261128084239_SELF: 괄호 감싼 컨트롤 앞자리(DMF0021 cs:1041)
            lhs, op, rhs = m.group(1).strip(), m.group(2), m.group(3).strip()
            rhs = '""' if rhs in ('string.Empty', 'String.Empty') else rhs
            rhs = {'CAppSetting.StringY': '"Y"', 'CAppSetting.StringN': '"N"'}.get(rhs, rhs)  # 프레임워크 상수(2026-11-02 EDIT_FLAG=="Y" 가 전부 RAW 였음)
            rhs = fw_consts().get(rhs, rhs)  # T542: CAppSetting const(FlagI·FlagM·FlagD)
            if not re.fullmatch(r'"[^"]*"|-?\d+', rhs) and re.fullmatch(r'(?:\w+\.)*[A-Za-z_]\w*', rhs):  # 2026-11-12 T263: 우변이 같은 파일 상수(Shipment_Status.S_Status_C = "C")
                cv_ = self.const_value(rhs)
                if cv_ is not None:
                    rhs = cv_
            L = self.lhs(key, lhs, self_col)
            if L and re.fullmatch(r'"[^"]*"|-?\d+', rhs):
                return f'{L}{op}{rhs}'
        self.unresolved.append(a)
        return f'RAW({a})'

    def lhs(self, key, lhs, self_col):
        """비교 좌변 → GROUP · DIV · COL(NAME) · COL(NAME)[a:b] · COL(SELF)"""
        # 2026-11-28 VMO 20261128084239_SELF(DMF0021 cs:1041·1044 '(clbDivision.ControlValues).Substring(0, 2) == "81"' 14원자):
        #   '(X).Substring(a, b)' 의 X 가 균형 괄호면 괄호를 벗겨 'X.Substring(a, b)' 로 다시 해석함
        mp_ = re.fullmatch(r'\((.+)\)\.Substring\(\s*(\d+)\s*,\s*(\d+)\s*\)', lhs.strip())
        if mp_ and self._balanced(mp_.group(1)):
            return self.lhs(key, f'{mp_.group(1).strip()}.Substring({mp_.group(2)}, {mp_.group(3)})', self_col)
        # 가드 안의 직접 GetText/GetValue(…GetColumnIndex(Def*.COL)…) (SCP0020 siMain.ActiveSheet.GetText(i, …INPUT_STATUS…).ToString() == "M")
        mi = re.fullmatch(r'(?:\w+\.)+Get(?:Text|Value)\(\s*[\w.]+\s*,\s*\w+\.GetColumnIndex\(\s*([^)]+)\)\s*\)(?:\.ToString\(\))?(?:\.Substring\(\s*(\d+)\s*,\s*(\d+)\s*\))?', lhs)
        if mi:
            kind, nm = self.col_arg(key, mi.group(1))
            sl0 = f'[{mi.group(2)}:{int(mi.group(2)) + int(mi.group(3))}]' if mi.group(2) else ''
            return f'COL({nm}){sl0}' if kind == 'COL' else f'COL(SELF){sl0}' if kind == 'DYN' else ''
        if self.action_col0 and re.fullmatch(r'(?:\w+\.)+Get(?:Text|Value)\(\s*[\w.]+\s*,\s*0\s*\)(?:\.ToString\(\))?', lhs):
            return 'COL(CRUD_TYPE)'  # T680: 0번 칸 = 행 상태 칸(SCP0104 GetCurrEditType :3915 _siAssign.GetText(rowIdx, 0))
        mu_ = re.fullmatch(r'UserInfoContext\.Current\[\s*"(\w+)"\s*\](?:\.ToString\(\))?', lhs)
        if mu_ and re.search(r'GROUP', mu_.group(1), re.I):
            return 'GROUP'
        # 2026-11-26 T673(DMF0003·DMF0042 원자 88 'cboBucketType.ControlValues == BucketType.Daily' · DMF0003 10 'clbDivision.ControlValues == "81"'):
        #   조회조건 컨트롤 값을 변수 없이 바로 비교 — Division 컨트롤 = DIV · 그 밖의 조회조건 컨트롤 = SRCH(컨트롤) (검사기가 조회 요청 본문 값으로 평가 · condeval.ts)
        mc_ = re.fullmatch(r'((?:cbo|clb|rdo|cmb|usr)\w+)\.(?:ControlValues|SelectedValue|ControlValue)(?:\.ToString\(\))?(?:\.Substring\(\s*(\d+)\s*,\s*(\d+)\s*\))?', lhs)
        if mc_:
            sl_ = f'[{mc_.group(2)}:{int(mc_.group(2)) + int(mc_.group(3))}]' if mc_.group(2) else ''
            if RX_DIV_SRC.search(mc_.group(1)):
                return 'DIV' + sl_
            return '' if sl_ else f'SRCH({mc_.group(1)})'  # 조회조건 값 일부 비교는 평가기(SRCH)에 없음 → 평가 불가 유지
        # 2026-11-26 T675(SCP0007 InsertButton:411 16원자 'strSel_InputStatus == "R"'): 조회 때 다른 메서드에서 조회조건 값을 저장해 둔 필드
        #   (strSel_InputStatus = p_input_status.ToString() · p_input_status = GetCheckedListValue(dtInputStatus, cboInputStatus.ControlValues, true)).
        #   파일 전체 대입을 2단계까지 따라가 모두 같은 조회조건 컨트롤이면 SRCH(컨트롤)·DIV. 빈 값 초기화(string.Empty·""·null)는 셈에서 뺌
        if re.fullmatch(r'\w+', lhs) and not self.var_defs(key, lhs):
            ctl_ = self.field_ctrl(lhs)
            if ctl_:
                return 'DIV' if RX_DIV_SRC.search(ctl_) else f'SRCH({ctl_})'
        ms = re.fullmatch(r'(\w+)\.Substring\(\s*(\d+)\s*,\s*(\d+)\s*\)', lhs)
        base, sl = (ms.group(1), f'[{ms.group(2)}:{int(ms.group(2)) + int(ms.group(3))}]') if ms else (lhs, '')
        if not re.fullmatch(r'\w+', base):
            return ''
        defs = self.var_defs(key, base)
        # 2026-11-28 VMO 20261128084239_SELF(DMF0049 cs:983 'gsDivision_id.Substring(0, 2) == "81"' 12원자 · 대입 :63 "" · :600 clbDivision.SelectedValue.ToString() 만):
        #   메서드 안 대입이 없고 파일 전체 대입이 Division 조회조건 컨트롤 하나로 이어지면 DIV[a:b]. Division 이 아닌 컨트롤은 '' 유지(SRCH 에 범위 비교 없음)
        if sl and not defs:
            ctl_ = self.field_ctrl(base)
            if ctl_ and RX_DIV_SRC.search(ctl_):
                return 'DIV' + sl
        for _, ex in defs:
            if RX_GROUP_SRC.search(ex):
                return 'GROUP' + sl
            mg = re.search(r'Get(?:Value|Text)\(\s*[\w.]+\s*,\s*\w+\.GetColumnIndex\(\s*([^)]+)\)\s*\)', ex)  # T267: 행 인자 e.Row
            mg = mg or re.search(r'Get(?:Value|Text)\(\s*[\w.]+\s*,\s*(\w+)\s*\)', ex)  # T460: 칸 번호 변수(nFromCityName = …GetColumnIndex(Def*.X)) — col_arg 가 변수 대입을 따라감
            if mg:
                kind, nm = self.col_arg(key, mg.group(1))
                if kind == 'COL':
                    return f'COL({nm}){sl}'
                if kind == 'DYN':
                    return f'COL(SELF){sl}'
            if RX_DIV_SRC.search(ex) and re.search(r'ControlValues|SelectedValue|GetCheckedListValue|SelectedItem', ex):
                return 'DIV' + sl
            md = re.fullmatch(r'(\w+)\.Substring\(\s*(\d+)\s*,\s*(\d+)\s*\)', ex)  # 파생 변수(packFlag = seqFlag.Substring(0,1))
            if md:
                inner = self.lhs(key, md.group(1), self_col)
                if inner and inner.startswith('COL('):
                    return f"{inner.split('[')[0]}[{md.group(2)}:{int(md.group(2)) + int(md.group(3))}]"
            # T680: 같은 파일 메서드 호출 값(SCP0104 editType = GetCurrEditType(rowIdx) · 반환 = _siAssign.GetText(rowIdx, 0)) — 반환식 1개를 좌변으로 다시 해석
            mm_ = re.fullmatch(r'([A-Za-z_]\w*)\(\s*[\w.]*\s*\)', ex)
            if mm_ and not sl:
                pk_ = self.member_pick(key, mm_.group(1))
                if pk_ and pk_ != ex:
                    inner = self.lhs(key, pk_, self_col)
                    if inner:
                        return inner
        # T754(DMF0003_1_MktFcst.cs:2693 string sBucketType = cboBucketType.ControlValues · 6원자): 대입 1개뿐인 지역 변수 = SRCH(컨트롤) · Division 컨트롤 = DIV
        #   일부 비교([a:b])는 SRCH 에 없어 평가 불가 유지. 위에서 이미 풀린 값은 그대로
        lc_ = self.local_ctrl(key, base)
        if lc_ and lc_[1] == 'DIRECT':
            return 'DIV' + sl if RX_DIV_SRC.search(lc_[0]) else '' if sl else f'SRCH({lc_[0]})'
        return ''

    def expr(self, key, text, self_col=''):
        """가드 절(괄호·&&·||·!) → 정규형 식(원자별 정규화, TRUE 접기)"""
        t = text.strip()
        if t.startswith('if (') and t.endswith(')'):
            t = t[4:-1].strip()
        while t.startswith('(') and t.endswith(')') and self._balanced(t[1:-1]):
            t = t[1:-1].strip()
        m = re.fullmatch(r'else of \((.*)\)', t)
        if m:
            inner = self.expr(key, m.group(1), self_col)
            if inner.startswith('!(') and inner.endswith(')') and self._balanced(inner[2:-1]):
                return inner[2:-1]  # T679: else of (!X) = X (이중 부정 정리)
            return 'TRUE' if inner == 'FALSE' else 'FALSE' if inner == 'TRUE' else f'!({inner})'
        if re.match(r'^(for|foreach|while)\b', t):
            return 'TRUE'
        # VMO 20261202064324_SELF: switch (칸 값 변수) 문자열 case 묶음 = COL(칸)=="값" 의 OR(default · 상수 아닌 case 는 RAW 유지)
        msw_ = re.fullmatch(r'switch\s*\(\s*(\w+)\s*\)\s*((?:case\s+"[^"\\]*"\s*:\s*)+)', t)
        if msw_:
            sw_ = self.switch_case(key, msw_.group(1), re.findall(r'case\s+"([^"\\]*)"', msw_.group(2)))
            if sw_:
                return sw_
        parts = self._split(t, '||')
        if len(parts) > 1:
            # T725(VMO LOCKFACTS DMF0006_CustomerModelMapping.cs:1067·1046): 같은 값 X != "" || X != null = 항상 참
            if len(parts) == 2:
                mo_ = [re.fullmatch(r'\(?\s*([\w.]+)\s*!=\s*(""|null|[Ss]tring\.Empty)\s*\)?', p.strip()) for p in parts]
                if all(mo_) and mo_[0].group(1) == mo_[1].group(1) and (mo_[0].group(2) == 'null') != (mo_[1].group(2) == 'null'):
                    return 'TRUE'
            xs = [self.expr(key, p, self_col) for p in parts]
            if any(x == 'TRUE' for x in xs): return 'TRUE'
            xs = [x for x in xs if x != 'FALSE']
            return ' || '.join(f'({x})' if ' && ' in x else x for x in xs) if xs else 'FALSE'
        parts = self._split(t, '&&')
        if len(parts) > 1:
            xs = [self.expr(key, p, self_col) for p in parts]
            if any(x == 'FALSE' for x in xs): return 'FALSE'
            xs = [x for x in xs if x != 'TRUE']
            return ' && '.join(f'({x})' if ' || ' in x else x for x in xs) if xs else 'TRUE'
        if t.startswith('!') and not t.startswith('!='):
            inner = self.expr(key, t[1:], self_col)
            if inner == 'TRUE': return 'FALSE'
            if inner == 'FALSE': return 'TRUE'
            if inner.startswith('RAW('): return f'RAW({t})'
            return f'!({inner})'
        return self.atom(key, t, self_col)

    def _if_conds(self, key, line):
        """메서드 안 줄 line 앞의 if, else if 조건 원문 목록(줄 순서 · 같은 조건 1번). 메서드 범위가 없으면 줄 앞 400줄"""
        lo, _ = self.spans.get(key, (0, 0))
        if not lo or lo > line:
            lo = max(1, line - 400)
        ck = (lo, line)
        cache = self.__dict__.setdefault('_ifc_cache', {})
        if ck not in cache:
            out = []
            for i in range(lo, min(line, len(self.lines) + 1)):
                if re.match(r'^\s*(?:\}\s*)?(?:else\s+)?if\s*\(', self.lines[i - 1]):
                    kw, ct = self._cond_text(i)
                    if ct and ct not in out:
                        out.append(ct)
            cache[ck] = out
        return cache[ck]

    def full_guard(self, key, guard_path, line):
        """VMO 20261201181728_SELF: actions.csv 가드에서 '…' 로 잘린 조각만 원문 조건으로 채운다. 조각의 개수, 순서, if 와 else of 구분은 그대로 둔다.
        종전 source_guard 로 가드 전체를 바꾸면 중괄호 없는 if(DMF0042_3 InsertRow:1409~1410)와 else if 앞 갈래 부정(DMF0044 EditButton:331~363 ·
        DMF0005 EditButton:801~807)이 빠졌다. 채우는 값 = 메서드 안 그 줄 앞 if, else if 조건 중 공백을 뗀 앞부분이 같은 것 1개.
        2개 이상이면 그 줄을 감싸는 source_guard 조각 중 앞부분이 같은 것 1개. 그래도 못 정하면 그 조각은 잘린 채 둔다(RAW 원자)"""
        if '…' not in (guard_path or '') or not line:
            return guard_path
        nsp = lambda s_: re.sub(r'\s+', '', s_)
        sg_conds = None
        out = []
        for s in guard_path.split('▸'):
            m = re.fullmatch(r'\s*(if|else of)\s*\((.*)…\s*\)\s*', s, re.S)
            pre = nsp(m.group(2)) if m else ''
            if not pre:
                out.append(s.strip()); continue
            hit = list(dict.fromkeys(c for c in self._if_conds(key, line) if nsp(c).startswith(pre)))
            if len(hit) != 1:
                if sg_conds is None:
                    sg_conds = [mm.group(1) for mm in (re.fullmatch(r'(?:if|else if|else of)\s*\((.*)\)', g_.strip(), re.S) for g_ in self.source_guard(key, line).split('▸')) if mm]
                hit = list(dict.fromkeys(c for c in sg_conds if nsp(c).startswith(pre) and '…' not in c))
            out.append(f'{m.group(1)} ({hit[0]})' if len(hit) == 1 else s.strip())
        return ' ▸ '.join(out)

    def guard(self, key, guard_path, self_col='', line=0):
        if '…' in (guard_path or '') and line:  # 추출기가 긴 조건을 잘랐다 → 잘린 조각만 원문 조건으로 채운다(VMO 20261201181728_SELF · 종전 source_guard 전체 교체)
            guard_path = self.full_guard(key, guard_path, line)
        parts =[self.expr(key, g, self_col) for g in (guard_path or '').split('▸')]
        parts = [p for p in parts if p and p != 'TRUE']
        if any(p == 'FALSE' for p in parts):
            return 'FALSE'
        return ' && '.join(f'({p})' if ' || ' in p else p for p in parts)

    def bool_var(self, key, name, line):
        """불리언 플래그 변수 → '참이 되는 조건' 정규형(대입 true 의 가드 OR). 정의 없으면 None"""
        conds = []
        for i, ex in self.var_defs(key, name):
            if i >= line:
                continue
            if ex.strip() == 'true':
                keep = self.line; self.line = i  # 플래그 대입 가드 안의 또 다른 플래그는 그 줄 기준으로
                g = self.guard(key, self.guard_of_line.get((key[0], key[1], i), '') or self.source_guard(key, i), line=i)
                self.line = keep
                conds.append(g or 'TRUE')
            elif ex.strip() != 'false':
                # T680: 대입이 1개뿐이고 비교식이면 그 식이 값(SCP0104 SetLockColumnsAllAssign:3983 isInsertMode = (editType != "I")) — 평가 불가 원자가 남으면 종전대로 None
                defs_ = [d_ for d_ in self.var_defs(key, name) if d_[0] < line]
                if len(self.var_defs(key, name)) == 1 and len(defs_) == 1 and re.search(r'==|!=|<|>', ex):
                    v_ = self.expr(key, ex)
                    if v_ and 'RAW(' not in v_:
                        return v_
                return None
        if not conds:
            return 'FALSE' if self.var_defs(key, name) else None
        if any(c == 'TRUE' for c in conds):
            return 'TRUE'
        return ' || '.join(f'({c})' if ' && ' in c else c for c in conds)

    @staticmethod
    def _balanced(s):
        d = 0
        for ch in s:
            d += ch == '('; d -= ch == ')'
            if d < 0: return False
        return d == 0

    @staticmethod
    def _split(s, op):
        out, d, cur, i = [], 0, '', 0
        while i < len(s):
            ch = s[i]
            if ch == '(': d += 1
            elif ch == ')': d -= 1
            if d == 0 and s.startswith(op, i):
                out.append(cur); cur = ''; i += len(op); continue
            cur += ch; i += 1
        out.append(cur)
        return [x for x in out if x.strip()]


def dyn_tail(l, locks):
    """T738(VMO 20261129165757_SELF · SSP0060 EditButton:2763 LockColumn(DIVISION_ID, siMain.GetMaxColumnIndex(), true)): 마지막 칸까지 잠그는 열 잠금은
    동적 기간 칸도 잠근다(SpreadInfo.cs:6921~6928 Columns[c1, c2].Locked). 범위 전개는 메타 칸에서 끝나므로 같은 메서드·컨트롤의 뒤 줄에서 푸는 동적 칸 이름을 돌려줌.
    lock_rules.csv 의 columns 와 범위 경계는 바꾸지 않는다(편집 기대 계산에만 씀)"""
    if l.get('api') != 'LockColumn' or l.get('locked') != 'Y' or l.get('expand') != 'RANGE':
        return []
    m = re.search(r'\.LockColumn\s*\((.*)\)\s*$', l.get('raw') or '', re.S)
    args = [x.strip() for x in Resolver._split(m.group(1), ',')] if m else []
    if len(args) != 3 or not re.fullmatch(re.escape(l.get('control') or '') + r'\.GetMaxColumnIndex\(\s*\)', args[1]):
        return []
    have = set((l.get('columns') or '').split(';'))
    out = []
    for k in locks:
        if k.get('method') == l.get('method') and k.get('control') == l.get('control') and int(k.get('line') or 0) > int(l.get('line') or 0) \
                and k.get('expand') == 'DYNAMIC' and k.get('locked') == 'N':
            for c in (k.get('columns') or '').split(';'):
                if c and c not in have and c not in out:
                    out.append(c)
    return out


def same_lock_branches(locks, R, cls):
    """T746(VMO 20261129230813_SELF · SSP0060 EditButton:2785·2789 · DMF0008 FindData_SubSalesSite:1211·1218): if (X) 와 else 가 같은 잠금 문장이면
    X 와 관계없이 잠금 결과가 같다 → 두 행의 조건 끝 RAW 원자 A · !(A) 를 뺀다. 조건이 하나라도 다르면 그대로 둔다.
    같은 if 의 두 갈래인지는 두 줄 사이 원문에 else 1개 · if 0개로 확인. 반환 = 고친 (메서드, 줄, 줄)"""
    out = []

    def segs(l):
        g = l.get('guard') or ''
        if '…' in g:  # VMO 20261201181728_SELF: 잘린 조각만 채움(종전 source_guard 전체 교체)
            g = R.full_guard((cls, l['method']), g, int(l['line'] or 0))
        return [] if '…' in g else [s.strip() for s in g.split('▸')]
    for m in dict.fromkeys(l['method'] for l in locks):
        ls = sorted((l for l in locks if l['method'] == m), key=lambda l: int(l['line'] or 0))
        for p, q in zip(ls, ls[1:]):
            if any(p.get(k) != q.get(k) for k in ('control', 'file', 'raw', 'locked', 'lock_expr', 'columns', 'expand')):
                continue
            cp, cq = ([s.strip() for s in Resolver._split(l.get('cond') or '', '&&')] for l in (p, q))
            if not cp or not cq or cp[:-1] != cq[:-1] or not re.fullmatch(r'RAW\(.+\)', cp[-1], re.S) or not Resolver._balanced(cp[-1][4:-1]) or cq[-1] != f'!({cp[-1]})':
                continue
            gp, gq = segs(p), segs(q)
            mi = re.fullmatch(r'if \((.+)\)', gp[-1], re.S) if gp else None
            if not mi or not gq or gp[:-1] != gq[:-1] or gq[-1] != f'else of ({mi.group(1)})':
                continue
            mid = '\n'.join(s.split('//')[0] for s in R.lines[int(p['line']):int(q['line']) - 1])
            if len(re.findall(r'\belse\b', mid)) != 1 or re.search(r'\bif\b', mid):
                continue
            p['cond'] = q['cond'] = ' && '.join(cp[:-1])
            out.append((m, p['line'], q['line']))
    return out


def _nrm_sheet(s):
    return re.sub(r'[^a-z0-9가-힣]', '', (s or '').lower())


def spec_sheet(cond, sheet, atom=None):
    """정규형 조건의 SHEET=="X" · SHEET!="X" 원자를 시트 sheet 기준 참·거짓으로 접는다(2026-11-26 T658 다중 시트 편집 기대).
    결과: '' = 항상 참 · 'FALSE' = 이 시트에서 성립 안 함 · 그 밖 = 남은 조건. 다른 원자는 그대로 둔다
    atom(원자) = 'TRUE'·'FALSE'·None(그대로) — T755 행 상태·시트 번호 원자를 같은 방식으로 접는다"""
    def ss(t):
        t = (t or '').strip()
        if not t or t == 'TRUE':
            return 'TRUE'
        if t == 'FALSE':
            return 'FALSE'
        while t.startswith('(') and t.endswith(')') and Resolver._balanced(t[1:-1]):
            t = t[1:-1].strip()
        for op, absorb, unit in (('||', 'TRUE', 'FALSE'), ('&&', 'FALSE', 'TRUE')):
            ps = Resolver._split(t, op)
            if len(ps) > 1:
                xs = [ss(p) for p in ps]
                if absorb in xs:
                    return absorb
                xs = [x for x in xs if x != unit]
                if not xs:
                    return unit
                if len(xs) == 1:
                    return xs[0]
                other =' && ' if op == '||' else ' || '
                return f' {op} '.join(f'({x})' if other in x else x for x in xs)
        if t.startswith('!(') and t.endswith(')') and Resolver._balanced(t[2:-1]):
            x = ss(t[2:-1])
            return 'FALSE' if x == 'TRUE' else 'TRUE' if x == 'FALSE' else f'!({x})'
        m = re.fullmatch(r'SHEET\s*(==|!=)\s*"([^"]*)"', t)
        if m and sheet is not None:  # T685: sheet=None 이면 SHEET 원자는 두고 TRUE·FALSE 만 접는다
            same = _nrm_sheet(m.group(2)) == _nrm_sheet(sheet)
            return 'TRUE' if same == (m.group(1) == '==') else 'FALSE'
        return (atom(t) if atom else None) or t
    r = ss(cond)
    return '' if r == 'TRUE' else r


def crud_fold(rules, new_row):
    """T755(개선안 20261126153056_SELF): 편집 기대는 신규 행(행 상태 I)과 기존 행(I 아님)을 나눠 잰다 → COL(CRUD_TYPE)==·!="I" 원자는 행 구분으로 값이 정해진다
    (SCP0104 SetLockColumnsAllAssign:3985 isInsertMode = editType != "I"). "I" 밖의 값(M·D) 비교는 사용 중 바뀌므로 그대로 둔다"""
    def at(t):
        m = re.fullmatch(r'COL\(CRUD_TYPE\)\s*(==|!=)\s*"I"', t)
        return None if not m else 'TRUE' if (m.group(1) == '==') == new_row else 'FALSE'
    out = []
    for r in rules:
        g = spec_sheet(r['g'], None, at) if 'CRUD_TYPE' in r['g'] else r['g']
        if g != 'FALSE':
            out.append({**r, 'g': g})
    return out


def meta_new_row(itp):
    """T755: TO-BE 메타 INPUT_TP_CD → 신규 행 편집 기대(S 잠금 · IM, IO, M, O 편집). 사용자가 메타를 정본으로 정한 시트(tools/Harness/rules/edit_meta_rule.csv)에만 씀"""
    return {'S': 'N', 'IM': 'Y', 'IO': 'Y', 'M': 'Y', 'O': 'Y'}.get((itp or '').strip().upper(), '')


def sheet_index_values(lines, name_of, enum_values):
    """T755: 시트 번호 속성이 구분 속성 하나로 갈리는 화면(SCP0104 _sheet_idx cs:2044~2057 · GetSheetInfo(spdAssign.Name, _sheet_idx))
    → {정규화 시트 이름: (구분 속성, 그 시트가 열리는 구분 값 집합)}. 원문에서 하나라도 못 찾으면 {}
    name_of(식) = AddSheet 시트 인자 → 시트 이름 · enum_values(형식 이름) = {상수: 정수}"""
    code = [l_.split('//')[0] for l_ in lines]
    props = {m.group(2) for l_ in code for m in [re.search(r'GetSheetInfo\(\s*(\w+)\.Name\s*,\s*([A-Za-z_]\w*)\s*\)', l_)] if m}
    if len(props) != 1:
        return {}
    i = next((k for k, l_ in enumerate(code) if re.match(r'\s*private\s+int\s+' + re.escape(next(iter(props))) + r'\s*$', l_)), None)
    if i is None:
        return {}
    body, d = [], 0
    for l_ in code[i + 1:i + 40]:
        body.append(l_); d += l_.count('{') - l_.count('}')
        if d <= 0 and '{' in ''.join(body):
            break
    m = re.fullmatch(r'\{\s*get\s*\{\s*if\s*\(([^()]+)\)\s*\{\s*return\s+(\d+);\s*\}\s*else\s*\{\s*return\s+(\d+);\s*\}\s*\}\s*\}', ' '.join(' '.join(body).split()))
    if not m:
        return {}
    ats = [re.fullmatch(r'\s*(\w+)\s*==\s*(\w+)\.(\w+)\s*', a_) for a_ in m.group(1).split('||')]
    if not all(ats) or len({(a_.group(1), a_.group(2)) for a_ in ats}) != 1:
        return {}
    vals = enum_values(ats[0].group(2))
    if not vals or any(a_.group(3) not in vals for a_ in ats):
        return {}
    yes = {vals[a_.group(3)] for a_ in ats}
    by_idx = {int(m.group(2)): yes, int(m.group(3)): set(vals.values()) - yes}
    out, seq = {}, {}
    for l_ in code:
        for ma in re.finditer(r'\bAddSheet\(\s*(\w+)\s*,\s*([\w.]+|"[^"]*")', l_):
            k = seq.setdefault(ma.group(1), 0); seq[ma.group(1)] += 1
            nm = name_of(ma.group(2))
            if not nm or k not in by_idx:
                return {}
            out[_nrm_sheet(nm)] = (ats[0].group(1), by_idx[k])
    return out


def sheet_value_atom(idx, sheet):
    """T755: 시트 sheet 에서 RAW(구분 속성 ==·!= 정수) 원자의 값(구분 값 집합이 전부 같은 답일 때만)"""
    ent = idx.get(_nrm_sheet(sheet))

    def at(t):
        m = re.fullmatch(r'RAW\((\w+)\s*(==|!=)\s*(\d+)\)', t)
        if not ent or not m or m.group(1) != ent[0] or not ent[1]:
            return None
        hit = {v == int(m.group(3)) for v in ent[1]}
        return None if len(hit) != 1 else 'TRUE' if hit.pop() == (m.group(2) == '==') else 'FALSE'
    return at


def asis_enum(name):
    """AS-IS 공용 클래스 파일의 'struct 이름 { public static int X = n; … }' 값. 정의가 없거나 서로 다르면 {}"""
    found = []
    for base in _enum_files():
        lines = strip_comments(open(base, encoding='utf-8-sig', errors='replace').read()).split('\n')
        for i, l_ in enumerate(lines):
            if not re.search(r'\b(?:struct|class|enum)\s+' + re.escape(name) + r'\s*$', l_.rstrip()):
                continue
            v, d = {}, 0
            for l2 in lines[i + 1:i + 60]:
                d += l2.count('{') - l2.count('}')
                m = re.search(r'\b(?:static|const)\s+int\s+(\w+)\s*=\s*(\d+)\s*;', l2)
                if m:
                    v[m.group(1)] = int(m.group(2))
                if d <= 0 and '}' in l2:
                    break
            found.append(v)
    return found[0] if found and all(x == found[0] for x in found) else {}


def _enum_files():
    import glob
    r = _src_path('06.UIL')
    return sorted(glob.glob(os.path.join(r, '*Common*', 'Class', '*.cs'))) if r and os.path.isdir(r) else []


def csproj_compiles(proj, fname):
    """csproj(proj = GSCM 기준 상대 경로)의 <Compile Include> 에 파일 fname 이 있으면 True · csproj 를 못 읽으면 None(판단 안 함)"""
    p = _src_path(proj) if proj else ''
    if not p:
        return None
    try:
        txt = open(p, encoding='utf-8-sig', errors='replace').read()
    except OSError:
        return None
    base = os.path.dirname(proj.replace('\\', '/'))
    want = os.path.normcase(fname.replace('\\', '/'))
    for inc in re.findall(r'<Compile\s+Include\s*=\s*"([^"]+)"', txt):
        if os.path.normcase(os.path.normpath(os.path.join(base, inc.replace('\\', '/'))).replace('\\', '/')) == want:
            return True
    return False


def copy_drop(acts, main_cls, main_files, file_rows, compiled=csproj_compiles):
    """2026-11-27 T696: 화면 본체와 같은 클래스인데 공용 프로젝트(variant shared)에 있고 csproj 에 Compile 되지 않는 사본 파일의 행을 뺀다.
    근거: DMF0021 'DMF0021_SalesPlan - 복사본.cs' = GSCM.DM.Plan.UIL.csproj:245 에 'DMF0021_SalesPlan.cs' 만 있음(사본 미포함) · 사본 cs:36 클래스 = 본체 cs:65 클래스.
      종전엔 사본 잠금 58행(721·1738 등)이 본체 규칙과 섞여 편집 기대 70+70칸 UNKNOWN. FP00629 '_Ref.cs' 도 같은 경우(GSCM.FP.Planning.UIL.csproj:146 본체만 Compile).
    csproj 를 못 읽으면(None) 빼지 않는다. 반환 = (남은 행, 뺀 파일 집합)"""
    drop = set()
    for f in file_rows:
        fn = f.get('file') or ''
        if (f.get('variant') or '').strip() != 'shared' or fn in main_files or not fn.endswith('.cs'):
            continue
        if not any(x['file'] == fn and x['class'] == main_cls for x in acts):
            continue
        if compiled(f.get('project') or '', fn) is False:
            drop.add(fn)
    return ([x for x in acts if not (x['class'] == main_cls and x['file'] in drop)], drop)


def file_of(acts, cls):
    """(메서드, 줄) → 파일 기본 이름. 순서대로 덮음: 전체 행 → 클래스 cls 행 → 클래스 cls 의 GRID_LOCK 행.
    2026-11-29 T745(VMO 20261129230812_SELF): 종전엔 클래스를 보지 않아 뒤에 나온 파일이 남음. lock_rules 1,415행 중 104행의 file 이 잠금 문장 없는 파일
    (DMF0003 17 · DMF0005 17 · DMF0020 9 · DMF0042 61). 원문: DMF0003_1_MktFcst.cs:1067 · DMF0003_MktFcst.cs:969 가 EditButton 의 Daily(D_) 잠금인데
    DMF0003_MktFcst, DMF0003_T_MktFcst 로 적힘"""
    out = {}
    for rows in (acts, [x for x in acts if x.get('class') == cls], [x for x in acts if x.get('class') == cls and x.get('kind') == 'GRID_LOCK']):
        out.update({(x.get('method'), str(x.get('line'))): os.path.basename(x.get('file') or '').replace('.cs', '') for x in rows})
    return out


def span_cols(order, si, ei, fams):
    """칸 위치 범위 si~ei(정수 또는 'LAST' 계열) → 칸 목록. 정적 칸 뒤 = 동적 칸"""
    if isinstance(ei, int) and si >= len(order):
        return [f'<DYNAMIC:{f_}>' for f_ in fams] or ['<DYNAMIC:LOOP>']  # 정적 칸 뒤 = 동적 칸
    if isinstance(ei, int):
        return order[si:ei + 1]
    # 빈 목록 = 시작이 정적 칸 끝 뒤(DMF0003 Measure+1 = 기간 동적 칸만) · 동적 칸 사실(dyn_columns.csv) 없음 — 정적 칸에는 해당 없음
    return (order[si:] + [f'<DYNAMIC:{f_}>' for f_ in fams]) or ['<DYNAMIC:LOOP>']


def div_orders(rows, ms, order, sid, sheet):
    """T763(VMO 20261130181533_SELF · DMF0049_Sales_ETC_Reports.cs InsertRow:988 FCST_TYPE~MEASURE, EditButton:409·419): 제목 SP 가 사업부마다 다른 정렬로 칸을 낸다
    (dbo.DMF0049_GET_SPREAD_TITLE: 40 = SORT_ORDER_NO, 81 계열 = ATTRIBUTE2, 82 = ATTRIBUTE3). 저장 결과 rows(Doc/asisfacts/db/grid/<제목 SP>.csv)로 사업부 묶음별 정적 칸 순서를 만든다.
    ms = 메인 시트 메타 행(SHEET_COLUMNS), order = SORT_ORDER_NO 순서(대문자). 반환 [(사업부들, 칸 순서, 사업부 조건)], 아래 조건 중 하나라도 아니면 [] (종전 해석)
      (a) 정적 칸의 상대 순서가 order 와 다른 사업부가 있음
      (b) VALID_YN=Y 이고 DIVISION_ID 가 있는 칸이 그 DIVISION_ID 의 사업부마다 저장 결과에 있음(정적 칸이 하나도 없는 EE 계열 결과는 뺌).
          사용자가 칸을 고르는 DMF0021, 일부 칸만 나오는 DMF0042 는 (b) 불충족
    정렬값이 같은 칸(82 의 SCM_SITE_ID, VERSION_NO = 500)은 저장 결과 행 순서"""
    known = set(order)
    by = {}
    for r in rows:
        if (r.get('SHEET_NAME') or '') == sheet and (r.get('_program_id') or '') in (sid, ''):
            by.setdefault(r.get('_program_id') or '', {}).setdefault(r.get('_division') or '', []).append((r.get('COLUMN_NAME') or '').upper())
    by = by.get(sid) or by.get('') or {}
    seqs = {d: [c for c in dict.fromkeys(v) if c in known] for d, v in by.items()}
    for m in ms:
        if (m.get('VALID_YN') or '') != 'Y':
            continue
        for d in (x.strip() for x in (m.get('DIVISION_ID') or '').split(',')):
            if not d or (d in seqs and not seqs[d]):
                continue
            if m['COLUMN_NAME'].upper() not in seqs.get(d, []):
                return []
    groups = {}
    for d, s in seqs.items():
        if d and s:
            groups.setdefault(tuple(s), []).append(d)
    if all(list(s) == [c for c in order if c in set(s)] for s in groups):
        return []
    out = []
    for s, ds in groups.items():
        p = ds[0][:2]
        if len(ds) == 1:
            cond = f'DIV=="{ds[0]}"'
        elif all(d[:2] == p for d in ds) and not any(d[:2] == p for d in by if d not in ds):
            cond = f'DIV[0:2]=="{p}"'
        else:
            cond = '(' + ' || '.join(f'DIV=="{d}"' for d in ds) + ')'
        out.append((tuple(ds), list(s), cond))
    return out


def div_ok(cond, div):
    """T763: 잠금 조건의 && 조각 중 사업부 원자(부정 포함)가 사업부 div 에서 성립하는가. 사업부 원자가 아닌 조각은 보지 않음"""
    for t in Resolver._split(cond or '', '&&'):
        m = re.fullmatch(r'(!\()?DIV(?:\[(\d+):(\d+)\])?\s*(==|!=)\s*"([^"]*)"(\))?', t.strip())
        if not m or bool(m.group(1)) != bool(m.group(6)):
            continue
        v = div[int(m.group(2)):int(m.group(3))] if m.group(2) else div
        if ((v == m.group(5)) == (m.group(4) == '==')) == bool(m.group(1)):
            return False
    return True


def div_union(base, parts):
    """T763: 사업부 묶음별 칸 범위의 합집합. base = 종전 칸 목록, parts = [(칸 순서, 사업부 조건, 칸 목록 또는 None(그 사업부에 끝 칸이 없음))]
    반환 (칸 목록, {칸: 사업부 조건}). 칸이 있는 묶음 전부에서 범위에 들면 조건 없음, 일부에서만 들면 그 묶음 조건. 어느 묶음에도 없는 칸은 종전 값을 둠"""
    res = [p for p in parts if p[2]]
    if not res:
        return base, {}
    seen = {c for s, _, _ in res for c in s}
    st = [c for c in base if not c.startswith('<') and c not in seen]
    dy = []
    for _, _, cols in res:
        for c in cols:
            t = dy if c.startswith('<') else st
            if c not in t:
                t.append(c)
    only = {}
    for c in st + dy:
        inn = [d for _, d, cols in res if c in cols]
        hav = [d for s, d, _ in parts if c in s or c.startswith('<')]
        if inn and len(inn) < len(hav):
            only[c] = inn[0] if len(inn) == 1 else '(' + ' || '.join(inn) + ')'
    return st + dy, only


def main():
    if '--selftest' in sys.argv:
        return selftest()
    ap = argparse.ArgumentParser()
    ap.add_argument('asis_id')
    ap.add_argument('--class', dest='cls', default='')
    ap.add_argument('--popup-out', dest='popup_out', default='')  # 2026-11-30 T755: 선택 팝업 클래스 시트의 편집 기대를 이 경로에 씀(--lock-out 과 같이)
    ap.add_argument('--lock-out', dest='lock_out', default='')  # 2026-11-27 T688: 잠금 규칙만 이 경로에 쓰고 끝(화면 사실 파일은 안 씀)
    a = ap.parse_args()
    # 2026-11-26 T673: 'DMF0005/' 처럼 끝에 경로 기호가 붙은 인자 — 종전엔 오류 없이 빈 사실로 계산해 그 화면 파일을 덮어씀(17:30·17:55 사고 · 27화면) → 기호 제거 · 형식 아니면 중단
    sid = re.sub(r'[\\/\s]+$', '', a.asis_id.strip()).upper()
    if not re.fullmatch(r'[A-Z][A-Z0-9_]*', sid):  # GSCM_BASECODE 같은 폴더 이름도 허용
        print(f'[ERROR] 화면 ID 형식 아님: {a.asis_id!r}'); return 2
    sdir = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', sid)
    if not os.path.exists(os.path.join(sdir, 'files.csv')):
        print(f'[ERROR] AS-IS 사실 없음: {sdir}/files.csv — pack 먼저'); return 2
    cur_files = {f['file'] for f in read_csv(os.path.join(sdir, 'files.csv')) if is_cur(f)}
    dead = dead_methods(sid)  # 실행되지 않는 AS-IS 메서드의 잠금은 사실 아님(2026-10-30 asis_live)
    acts = [x for x in read_csv(os.path.join(sdir, 'actions.csv')) if (not cur_files or x['file'] in cur_files) and (x['class'], x['method']) not in dead]
    main_files = {f['file'] for f in read_csv(os.path.join(sdir, 'files.csv')) if is_main(f, sdir) and f['file'].endswith('.cs') and not f['file'].endswith('.Designer.cs')}
    cnt = {}
    for x in acts:
        if x['file'] in main_files:
            cnt[x['class']] = cnt.get(x['class'], 0) + 1
    main_cls = a.cls or (max(cnt, key=cnt.get) if cnt else next((x['class'] for x in acts if x['class'].upper().startswith(sid + '_') and 'Popup' not in x['class']), ''))
    # T696: 같은 클래스 사본(DMF0021 복사본.cs csproj:245 미포함 · FP00629 _Ref.cs) = 빌드되지 않는 파일 → 잠금 사실에서 뺌
    acts, _copy = copy_drop(acts, main_cls, main_files, read_csv(os.path.join(sdir, 'files.csv')))
    if _copy:
        print(f"  csproj 에 없는 같은 클래스 사본 {len(_copy)}파일 뺌: {', '.join(sorted(os.path.basename(f.replace(chr(92), '/')) for f in _copy))}")
    meta =[m for m in read_csv(os.path.join(sdir, 'dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv')) if (m.get('PROGRAM_ID') or '').upper() == sid and m.get('VALID_YN', 'Y') != 'N']
    sheets = {}
    for m in meta:
        sheets.setdefault(m['SHEET_NAME'], []).append(m)
    main_sheet = max(sheets, key=lambda s: len(sheets[s])) if sheets else ''
    ms = sorted(sheets.get(main_sheet, []), key=lambda m: float(m.get('SORT_ORDER_NO') or 0))
    order = [m['COLUMN_NAME'].upper() for m in ms]
    if not order:  # 메타 없는 화면 — 코드 선언 순(grid_columns_asis.csv)
        order = [c['column'].upper() for c in read_csv(os.path.join(sdir, 'grid_columns_asis.csv')) if c.get('source') == 'CODE' and re.fullmatch(r'[A-Z0-9_]+', c.get('column') or '')]
    sort_no = {m['COLUMN_NAME'].upper(): m.get('SORT_ORDER_NO') for m in ms}
    visible = {m['COLUMN_NAME'].upper(): m.get('VISIBLE_FLAG', 'Y') for m in ms}

    # 원문·메서드 범위(변수 해석용)
    main_file = next((x['file'] for x in acts if x['class'] == main_cls and x['file'] in main_files), '')
    src = _src_path(main_file) if main_file else ''
    src_lines = strip_comments(open(src, encoding='utf-8-sig', errors='replace').read()).split('\n') if src and os.path.exists(src) else []
    # T763: 사업부마다 칸 순서가 다른 화면(DMF0049 cs:254 제목 SP). 화면이 부르는 제목 SP 중 저장 결과에 메인 시트 행이 있는 것이 1개일 때만 씀
    _base_order = list(order)
    _titles = []
    for sp_ in sorted(set(re.findall(r'"(?:\w+\.)?(\w*SPREAD_TITLE\w*)"', '\n'.join(src_lines)))):
        rs_ = [r for r in read_csv(os.path.join(ROOT, 'Doc', 'asisfacts', 'db', 'grid', sp_ + '.csv')) if (r.get('SHEET_NAME') or '') == main_sheet and (r.get('_program_id') or '') in (sid, '')]
        if rs_:
            _titles.append(rs_)
    _dorders = div_orders(_titles[0], ms, order, sid, main_sheet) if ms and len(_titles) == 1 else []
    _div_only = {}  # 잠금 문장 → {칸: 사업부 조건}
    _div_base = {}  # 잠금 문장 → 종전 칸 목록(ambiguous 표시는 종전 범위 경계로)
    absent = []     # 이 사업부 순서에 없는 끝 칸(사업부 전개 때만 봄)
    if _dorders:
        print('  사업부별 칸 순서(T763): ' + ' / '.join(f"{d_} {len(s_)}칸" for _, s_, d_ in _dorders))
    spans = {}
    for x in acts:
        k = (x['class'], x['method']); ln = int(x['line'] or 0)
        lo, hi = spans.get(k, (ln, ln)); spans[k] = (min(lo, ln), max(hi, ln))
    R = Resolver(src_lines, spans, acts)
    R.title_digits = title_digits(_titles)  # VMO 20261201181728_SELF_2
    # 2026-11-18 SCP0111 D3(cs:622~642): 'V = Data.Common(Data.Type.LookupCommon, false, "TYPE"); for (…) { b = V.Rows[i]["NAME"]…; if (a == b) flag = true }' 존재 검사가
    #   RAW(V != null) && RAW(V.Rows.Count > 0) && RAW(a == b) 로 남아 평가 불가였다 → INLOOKUP(<a 의 정규형>,"TYPE","NAME") 원자(condeval · lookups.json 값 목록)
    lookup_types = set()

    def lookup_fix(key, cond, ln0):
        for V in sorted(set(re.findall(r'RAW\((\w+) != null\)', cond))):
            m = re.search(r'RAW\(' + re.escape(V) + r' != null\) && RAW\(' + re.escape(V) + r'\.Rows\.Count > 0\) && RAW\((\w+) == (\w+)\)', cond)
            if not m:
                continue
            dv = [d for d in R.var_defs(key, V) if d[0] < ln0] or [(i_, re.sub(r'^\s*DataTable\s+' + re.escape(V) + r'\s*=\s*', '', l_).rstrip(';').strip()) for i_, l_ in R.method_lines(key) if re.match(r'^\s*DataTable\s+' + re.escape(V) + r'\s*=', l_) and i_ < ln0]
            ml = re.search(r'Data\.Common\(\s*Data\.Type\.LookupCommon\w*\s*,\s*\w+\s*,\s*"([^"]+)"', dv[-1][1]) if dv else None
            if not ml:
                continue
            a_, b_ = m.group(1), m.group(2)
            fld = None
            for x_, y_ in ((a_, b_), (b_, a_)):
                for i_, l_ in R.method_lines(key):
                    mm = re.search(r'\b' + re.escape(y_) + r'\s*=\s*' + re.escape(V) + r'\.Rows\[\w+\]\["(\w+)"\]', l_)
                    if mm:
                        fld = (x_, mm.group(1)); break
                if fld: break
            if not fld:
                continue
            e_ = R.expr(key, f'{fld[0]} == "__Z__"', '')
            mc_ = re.match(r'^(COL\(\w+\))=="__Z__"$', e_ or '')
            if not mc_:
                continue
            lookup_types.add(ml.group(1))
            cond = cond.replace(m.group(0), f'INLOOKUP({mc_.group(1)},"{ml.group(1)}","{fld[1]}")')
        return cond
    # T542(2026-11-25 SCP0005 FACT-c0e149fc·FACT-75a752a0): 색 문장을 감싼 for/foreach/while 본문 안, 그 문장 앞의 `if (C) continue;` · `if (C) { …; break; }` 는
    #   그 행에서 색 문장을 건너뛰게 한다(CheckValid cs:1286~1287 행 상태 I·M·D 아님 continue · cs:1293~1298 PRIORITY<1 break → cs:1305·1313 미실행).
    #   종전 cond 는 색 문장 자신의 guard 만 읽었다 → 같은 루프 본문·앞 줄의 FLOW(continue·break) 마다 '!(그 FLOW 만의 if 조건)' 을 cond 앞에 붙인다.
    #   한계: break 는 뒤 행까지 끝내지만 행 단위 cond 로는 '앞 행에서 break 됨'을 적을 수 없다(그 행 자신의 조건만). switch 안 break 는 루프 탈출 아님 → 제외
    def enclosing_loop(ln):
        """줄 ln 을 감싸는 가장 안쪽 for/foreach/while 블록의 머리 줄(못 찾거나 메서드 경계면 0)"""
        d = 0
        for i in range(min(ln, len(src_lines) + 1) - 1, max(0, ln - 800), -1):
            s_ = src_lines[i - 1]
            for j in range(len(s_) - 1, -1, -1):
                ch = s_[j]
                if ch == '}':
                    d += 1
                elif ch == '{':
                    if d:
                        d -= 1
                        continue
                    head, k = s_[:j].strip(), i
                    while not head and k > 1:
                        k -= 1
                        head = src_lines[k - 1].strip()
                    if re.match(r'^(?:\}\s*)?(?:for|foreach|while)\s*\(', head):
                        return k
                    if re.search(r'\)\s*$', head) and re.match(r'^(?:(?:public|private|protected|internal|static|override|virtual|async)\s+)+', head):
                        return 0
        return 0

    def flow_guards(key, x, ln0):
        """색 문장 x(줄 ln0)를 같은 루프 반복에서 건너뛰게 하는 앞선 continue·break 의 부정 조건 목록(정규형)"""
        lp = enclosing_loop(ln0)
        if not lp:
            return []
        out = []
        keep = R.line
        for f in acts:
            if f['class'] != x['class'] or f['method'] != x['method'] or f.get('kind') != 'FLOW':
                continue
            mfl = re.fullmatch(r'(continue|break)\s*;?', (f.get('target') or '').strip())
            fl = int(f['line'] or 0)
            if not mfl or not (lp < fl < ln0) or enclosing_loop(fl) != lp:
                continue
            gf, gx = f.get('guard') or '', x.get('guard') or ''
            if '…' in gf or '…' in gx:  # VMO 20261201181728_SELF: 두 가드 모두 actions.csv 조각 구조를 두고 잘린 조각만 채움
                gf, gx = R.full_guard(key, gf, fl), R.full_guard(key, gx, ln0)
            sf = [g_.strip() for g_ in gf.split('▸') if g_.strip()]
            sc = [g_.strip() for g_ in gx.split('▸') if g_.strip()]
            k = 0
            while k < len(sf) and k < len(sc) and sf[k] == sc[k]:
                k += 1
            extra = sf[k:]
            if not extra or any(re.match(r'(?:for|foreach|while)\b', g_) for g_ in extra):
                continue  # 같은 블록의 무조건 FLOW(뒤 문장 도달 불가 · 원문 이상) 또는 안쪽 루프 FLOW — 대상 아님
            if mfl.group(1) == 'break' and any(re.match(r'(?:switch|case)\b', g_) for g_ in sf):
                continue  # switch 의 break
            R.line = fl
            g = R.guard(key, ' ▸ '.join(extra), '', line=fl)
            R.line = keep
            if g == 'FALSE':
                continue
            out.append('FALSE' if g in ('', 'TRUE') else f'!({g})')
        return out

    def with_flow(key, x, ln0, cond):
        fg = flow_guards(key, x, ln0)
        if not fg:
            return cond
        parts = fg + ([cond] if cond and cond != 'TRUE' else [])
        if 'FALSE' in parts:
            return 'FALSE'
        return ' && '.join(f'({p_})' if ' || ' in p_ and not (p_.startswith('!(') and Resolver._balanced(p_[2:-1]) and p_.endswith(')')) else p_ for p_ in parts)
    # 진입점 경로(actions_entries): EditButton 경로 메서드 = 기존행 규칙 · InsertButton 경로 메서드 = 신규행 규칙
    ents = read_csv(os.path.join(sdir, 'actions_entries.csv'))
    chain = lambda entry: {r['method'] for r in ents if r.get('entry') == entry and r.get('class') == main_cls} | {entry}
    edit_chain, insert_chain = chain('EditButton'), chain('InsertButton')
    insert_unlocks_row = any(x['method'] in insert_chain and x['class'] == main_cls and RX_FW_INSERT.search(x['target'] or '') and x.get('kind') != 'CALL_LOCAL' for x in acts)
    # 2026-11-26 T682(DMF0082 InsertRow:2520 'this.Insert()' = 화면 자체 Insert(cs:9292)): 프레임워크 SpreadInfo.Insert 가 아니므로 신규행 해제를 그 본문으로 판단한다.
    #   본문에 분기 밖 '.Locked = false' 가 있어야 해제(DMF0082 는 :9403 주석 처리 · 해제는 'if (c == null)' 첫 행 분기 :9331 뿐 → 해제 안 함)
    _local_ins = [x for x in acts if x['method'] in insert_chain and x['class'] == main_cls and x.get('kind') == 'CALL_LOCAL' and re.fullmatch(r'(?:this\.)?Insert', (x['target'] or '').strip())]
    if _local_ins and not insert_unlocks_row:
        _decl = [i for i, l_ in enumerate(src_lines, 1) if re.match(r'^\s*public\s+[\w.]+\s+Insert\s*\(\s*\)\s*$', l_)]
        if _decl:
            _d, _st, _unl = 0, False, False
            for _i in range(_decl[0], min(_decl[0] + 200, len(src_lines) + 1)):
                _l = src_lines[_i - 1]
                _d += _l.count('{') - _l.count('}'); _st = _st or '{' in _l
                if re.search(r'\.Locked\s*=\s*false\s*;', _l):
                    _g = [s_ for s_ in R.source_guard((None, None), _i).split('▸') if re.match(r'\s*(if|else)', s_.strip())]
                    if not _g:
                        _unl = True
                if _st and _d <= 0:
                    break
            insert_unlocks_row = _unl
    has_insert_button = any(x['method'] == 'InsertButton' and x['class'] == main_cls for x in acts)  # 화면에 InsertButton 자체가 없으면 신규행 시나리오 없음(2026-10-31 SCP0041)
    # 2026-11-19 미검증 해소(SCP0028 D1 15행 '[잠금 해석 실패] InsertButton 경로에 siMain.Insert() 없음'): InsertButton 경로의 메서드가 호출만 있고
    #   실행 문장이 0(SCP0028 InsertButton → InsertRow() · InsertRow 본문 비어 있음 cs:571)이면 AS-IS 는 신규 행을 만들지 않는다 → 해석 실패가 아니라 신규행 시나리오 없음(NONE).
    #   기준 = tools/E2E/lib/newrow.ts asisInsertNoop 과 같은 규칙(CALL_LOCAL·RETURN·BRANCH·LOCAL 외 문장 0)
    _ins_body = [x for x in acts if x['method'] in insert_chain and x['class'] == main_cls and x.get('kind') not in ('CALL_LOCAL', 'RETURN', 'BRANCH', 'LOCAL')]
    # T758(DMF0014 InsertRow:788~792): 안내 문구(MESSAGE)만 띄우고 끝나는 Insert 도 신규 행을 만들지 않는다(tools/E2E/lib/newrow.ts asisInsertNoop 과 같은 규칙)
    insert_noop = has_insert_button and not [x for x in _ins_body if x.get('kind') != 'MESSAGE']

    _dyn_rows = read_csv(os.path.join(sdir, 'dyn_columns.csv')) if os.path.exists(os.path.join(sdir, 'dyn_columns.csv')) else []

    def dyn_family_by_tag(key, var):
        """잠금 문장 앞 같은 메서드 안에 'GetColumnTag(var).IndexOf("P_") == 0' 가드가 있으면 접두 P_ 에 맞는 동적 패밀리 이름(없으면 '')"""
        pref = None; alias = set()
        for i, ln in R.method_lines(key):
            if R.line and i > R.line: break
            m = re.search(r'GetColumnTag\(\s*' + re.escape(var) + r'\s*\)\.IndexOf\(\s*"([A-Za-z]+_?)"\s*\)\s*==\s*0', ln)
            if m: pref = m.group(1)
            # 2026-11-11 T246: 태그를 지역 변수에 담아 검사하는 형태 — sColName = <ctl>.ActiveSheet.Columns[j].Tag… / GetColumnTag(j) … if (sColName.IndexOf("D_") == 0 | StartsWith("D_"))
            ma = re.search(r'\b(\w+)\s*=\s*[\w.]*(?:Columns\[\s*' + re.escape(var) + r'\s*\]\.Tag|GetColumnTag\(\s*' + re.escape(var) + r'\s*\))', ln)
            if ma: alias.add(ma.group(1))
            for al in alias:
                m2 = re.search(r'\b' + re.escape(al) + r'\.(?:IndexOf\(\s*"([A-Za-z]+_?)"\s*\)\s*==\s*0|StartsWith\(\s*"([A-Za-z]+_?)"\s*\))', ln)
                if m2: pref = m2.group(1) or m2.group(2)
        if not pref: return ''
        for d in _dyn_rows:
            try:
                if re.match(d.get('binding_regex') or '', pref + '202601'): return re.sub(r'^<DYNAMIC:|>$', '', d.get('family_id') or '')
            except re.error: continue
        return ''

    # 2026-11-26 T665(사용자 '루프 변수 잠금 786칸도 해석'): 칸 인자가 루프 변수·시작 변수(iCol·j·iStartCol·xCol1·intEndIdx2 …)라 RAW 로 남던 잠금 문장
    #   (DMF0003 EditButton:1067 'for (int iCol = siMain.GetColumnIndex(DefColumns.Measure) + 1; iCol <= siMain.GetMaxColumnIndex(); iCol++)' 안의 LockColumn(iCol, iCol, true) 등 66건)이
    #   UNRESOLVED 가 되어 화면 전체 기존행·신규행 기본값을 UNKNOWN 으로 만들었다(루프 밖 고정 칸까지). 원문 루프 머리·대입식으로 칸 위치를 푼다:
    #   GetColumnIndex(C)[±n] = 메타 순서 위치 · 숫자 상수 · GetMaxColumnIndex()/ColumnCount-1/Columns.Count-1 = 끝 · 변수 = 가장 가까운 앞선 for 머리(시작·끝) 또는 앞선 대입식
    #   끝이 끝(Max)이 아니거나 끝 변수를 못 풀면 범위는 시작~끝으로 넓히되 근사 표시(cond 에 RAW 원자 → 그 칸은 평가 불가 = 미검증, 허위 판정 없음)
    _dyn_fams = sorted({re.sub(r'^<DYNAMIC:|>$', '', d.get('family_id') or '') for d in _dyn_rows} - {''})
    RX_END = re.compile(r'.*(?:GetMaxColumnIndex\(\)|(?:ColumnCount|Columns\.Count)\s*-\s*1)')

    def str_defs(key, v, lines=False):
        """변수 v 의 대입식 — 잠금 줄에서 메서드 머리까지 거슬러(가장 가까운 것) · 없으면 클래스 전체 대입(값이 하나일 때만). lines=True 면 [(줄, 식)]"""
        rx_ = re.compile(r'(?:^|[;{(]|\s)(?:(?:int|string|var|String)\s+)?' + re.escape(v) + r'\s*=(?!=)\s*([^;]+);')
        ln0 = R.line or 0
        for i in range(min(ln0 - 1, len(src_lines)), max(0, ln0 - 400), -1):
            s_ = src_lines[i - 1]
            if i < ln0 and re.match(r'\s*(?:public|private|protected|internal)\b[^;=]*\)\s*\{?\s*$', s_):
                break
            m_ = rx_.search(s_)
            if m_:
                return [(i, m_.group(1).strip())] if lines else [m_.group(1).strip()]
        allv = [(i, m_.group(1).strip()) for i, s_ in enumerate(src_lines, 1) for m_ in [rx_.search(s_)] if m_ and m_.group(1).strip() not in ('""', '0', 'null')]
        if len({x_[1] for x_ in allv}) == 1:
            return allv[:1] if lines else [allv[0][1]]
        if not lines and allv:
            return [x_[1] for x_ in allv]
        return []

    skip_cover = R.skip_cover  # T686 판정(Resolver · 시험 대상)

    def var_lb(key, v, seen, drop0=False):
        """변수 v 의 칸 위치 하한 = 메서드 안 모든 대입식·for 머리 시작식의 최솟값(순환 참조는 건너뜀 — 루프 변수는 커지기만 한다).
        풀지 못하는 대입이 하나라도 있으면 None. 대입이 여럿이면 근사(True). DMF0003 iStartCol = Measure+1 · = iResultCol2(= iStartCol · = iCol)"""
        seen = seen | {v}
        defs_ = R.var_defs(key, v)
        exprs = [ex for _, ex in defs_]
        for _, ln in R.method_lines(key):
            mh = re.search(r'\bfor\s*\(\s*(?:int\s+)?' + re.escape(v) + r'\s*=\s*([^;]+);', ln)
            if mh:
                exprs.append(mh.group(1).strip())
        if not exprs:
            exprs = str_defs(key, v)
        if drop0:  # 부른 줄(R.line)보다 앞선 대입만 · 0 은 뺌
            exprs = [ex for i_, ex in defs_ if i_ < R.line and ex.strip() != '0']
        leaves = []
        for ex in exprs:
            ex = ex.strip()
            if re.fullmatch(r'[A-Za-z_]\w*', ex):
                if ex in seen:
                    continue
                r_ = var_lb(key, ex, seen)
            else:
                r_ = loop_pos(key, ex, 3)
            if not r_ or r_[0] not in ('P', 'PLOOP'):
                return None
            leaves.append(r_[1] if r_[0] == 'P' else r_[1][0])
        if not leaves:
            return None
        approx_ = len(set(leaves)) > 1 or len(exprs) > 1
        # 2026-11-27 T686: 옮기는 대입마다 skip_cover 면 최솟값부터 돈 것과 같다(잠금 Y 문장만)
        if approx_ and getattr(R, 'cur_locked', '') == 'Y' and len(defs_) == len(exprs):
            mn_ = min(leaves)
            if all(lf_ == mn_ or skip_cover(key, v, ln_, ex_) for (ln_, ex_), lf_ in zip(defs_, leaves)):
                approx_ = False
        return ('P', min(leaves), approx_)

    def foreach_list_pos(key, v, depth):
        """2026-11-26 T681(DMF0082 SetLockRange:9261~9276 'foreach (int idx in list_Edit_Target_Idx)' · list_Edit_Target_Idx = list_EDIT_Month/Week/Day.ToList()):
        foreach 정수 변수 → 목록에 넣는(.Add(iCol)) 모든 곳의 for 시작 위치 최솟값부터 끝까지('PLOOP', 근사). 넣는 곳 하나라도 못 풀면 None"""
        hd_ = None
        for i, ln in R.method_lines(key):
            if R.line and i > R.line:
                break
            m_ = re.search(r'\bforeach\s*\(\s*(?:int|var)\s+' + re.escape(v) + r'\s+in\s+(\w+)\s*\)', ln)
            if m_:
                hd_ = m_.group(1)
        if not hd_:
            return None
        lists_, todo_ = set(), [hd_]
        while todo_:
            l_ = todo_.pop()
            if l_ in lists_ or len(lists_) > 8:
                continue
            lists_.add(l_)
            for _, ex in R.var_defs(key, l_) + [(0, m2_.group(1)) for s_ in src_lines for m2_ in [re.search(r'(?<![\w.])' + re.escape(l_) + r'\s*=(?!=)\s*([^;]+);', s_)] if m2_]:
                mt_ = re.fullmatch(r'(\w+)(?:\.ToList\(\))?', ex.strip())
                if mt_ and mt_.group(1) != l_:
                    todo_.append(mt_.group(1))
        return list_starts(key, lists_, depth)

    def list_starts(key, lists_, depth):
        """목록(lists_)에 넣는(.Add(iCol)) 모든 곳의 for 시작 위치 최솟값부터 끝까지('PLOOP', 근사). 하나라도 못 풀면 None (T681 · T758 에서 목록 원소 식과 같이 씀)"""
        starts = []
        keep = R.line
        for i, s_ in enumerate(src_lines, 1):
            ma_ = re.search(r'(?<![\w.])(' + '|'.join(map(re.escape, lists_)) + r')\.Add\(\s*(\w+)\s*\)', s_)
            if not ma_:
                continue
            iv_ = ma_.group(2)
            hdr_ = None
            for k in range(i - 1, max(0, i - 120), -1):
                mh_ = re.search(r'\bfor\s*\(\s*(?:int\s+)?' + re.escape(iv_) + r'\s*=\s*([^;]+);', src_lines[k - 1])
                if mh_:
                    hdr_ = mh_.group(1); break
            if not hdr_:
                return None
            R.line = i
            st_ = loop_pos(key, hdr_, depth + 1)
            if re.fullmatch(r'[A-Za-z_]\w*', hdr_) and re.search(r'(?<![\w.])' + re.escape(hdr_) + r'\s*>\s*0\b', '▸'.join(p for p in R.source_guard((None, None), i).split('▸') if not p.strip().startswith('else of'))):
                # T758(DMF0021 EditButton:908~917): 시작 변수 > 0 가드 안 → 0 대입은 이 줄에 오지 않음. 줄이는 대입(-= · --)이 있으면 못 풂
                dec_ = any(re.search(r'(?<![\w.])' + re.escape(hdr_) + r'\s*(?:-=|--)', l_.split('//')[0]) for _, l_ in R.method_lines(key))
                st_ = None if dec_ else var_lb(key, hdr_, set(), drop0=True)
            R.line = keep
            if not st_ or st_[0] != 'P':
                return None
            starts.append(st_[1])
        if not starts:
            return None
        st0_ = min(starts)
        if list_dyn_start(src_lines, lists_, _base_order, -1) >= 0:  # T764: 접두 검사는 사업부 구분 없는 전체 칸 순서로
            st0_ = len(order)
        return ('PLOOP', (st0_, True), True)

    def last_assign_sure(key, v, before):
        """T755(SCP0104_CAPA_Line.cs:801~803 colIdxCHK = -1 뒤 = GetColumnIndex(DefColumns.CHK)): 잠금 문장 앞 마지막 대입이 분기·반복 밖이면 앞선 대입은 남지 않는다.
        조건: 메서드 대입 2개, 첫 대입 = -1 초기값, 마지막 대입 줄을 감싼 if·else·for 없음, 잠금 문장 뒤 다시 대입 없음"""
        al = R.assigns(key, v)
        if len(al) != 2 or len(before) != 2 or al[0][1] != '-1' or al[1][0] != before[1][0] or al[1][0] >= R.line:
            return False
        return not any(re.match(r'(?:if|else|for|foreach|while|switch|try|catch)\b', z.strip()) for z in R.source_guard((None, None), al[1][0]).split('▸') if z.strip())

    approx_lines = set()  # T758: 종전 UNRESOLVED 를 근사로 푼 잠금 문장 줄
    _nonneg_cols = nonneg_cols(sid)  # 시작 칸 하한에 쓰는 0 이상 조회 칸(NONNEG_COLS 기준)

    def off_order(c):
        """T763: 메인 시트 칸인데 지금 순서(사업부별)에는 없음 = 그 사업부 그리드에 없는 칸"""
        return any(z in _base_order for z in (c, c.upper())) and not any(z in order for z in (c, c.upper()))

    def pos_of(c):
        """칸 이름 → 지금 순서의 위치. 없으면 정적 칸 뒤(종전과 같음)"""
        if off_order(c):
            absent.append(c)
        return ('P', order.index(c), False) if c in order else ('P', len(order), False)

    def loop_pos(key, expr, depth=0):
        """칸 위치 식 → ('P', 메타 순서 위치, 근사) · ('PLAST', None, 근사) · ('PLOOP', (시작 위치, 끝까지 도는가), 근사) · None(못 풂)"""
        e = (expr or '').strip()
        while e.startswith('(') and e.endswith(')') and Resolver._balanced(e[1:-1]):
            e = e[1:-1].strip()
        if RX_END.fullmatch(e):
            return ('PLAST', None, False)
        # 행 상태 칸(메타 칸 앞 0번 · SpreadInfo AddActionTextBox) — DMF0082 EditButton:1568 xCol1 = sv.Columns[CAppSetting.StringAction].Index
        if re.fullmatch(r'[\w.]+\.Columns\[\s*CAppSetting\.StringAction\s*\]\.Index|[\w.]+\.GetColumnFromTag\(\s*null\s*,\s*CAppSetting\.StringAction\s*\)\.Index', e):
            return ('P', -1, False)
        m = re.fullmatch(r'(.+?)\s*([+-])\s*(\d+)', e)
        if m:
            b = loop_pos(key, m.group(1), depth + 1)
            n = int(m.group(3)) * (1 if m.group(2) == '+' else -1)
            if not b:
                return None
            if b[0] == 'P':
                return ('P', b[1] + n, b[2])
            if b[0] == 'PLOOP':
                return ('PLOOP', (b[1][0] + n, b[1][1] and n >= 0), b[2])
            return ('PLAST', None, True)  # 끝 ± n — 끝 근처(근사)
        mg = re.fullmatch(r'\w+\.GetColumnIndex\((.*)\)', e)
        if mg and RX_DYN_NAME.match(mg.group(1).strip()):
            # T758(DMF0049 EditButton:435 GetColumnIndex("M_" + nowYYYYMM) · DMF0020 EditButton:1151 "W_" + sLastWeek): 기간 동적 칸 1개. 몇 번째인지는 조회 값이라 근사
            approx_lines.add(R.line)
            return ('P', len(order), True)
        if mg and re.fullmatch(r'[A-Za-z_]\w*', mg.group(1).strip()) and not mg.group(1).strip().startswith('Def'):
            sv_ = str_defs(key, mg.group(1).strip())
            if sv_ and all(re.match(r'"[A-Za-z_]*[A-Za-z]_"\s*\+', s_) for s_ in sv_):
                return ('P', len(order), False)  # 접두 문자열로 만든 칸 이름(DMF0082 this_YYYYMM = "M_" + …) = 기간 동적 칸
            if sv_ and len(set(sv_)) == 1 and re.fullmatch(r'"[A-Za-z0-9_]+"', sv_[0]):
                c0_ = sv_[0].strip('"').upper()
                return pos_of(c0_)
            if not sv_ and not R.var_defs(key, mg.group(1).strip()):
                # T680: 칸 이름이 속성(SCP0104 _fixed_column_name = isPageSOP ? ELTR_LN_TP_CD : DUMMY_YN) — 호출 경로로 고른 반환식.
                #   칸 번호를 구한 시트 컨트롤이 잠그는 컨트롤과 다르면(SetLockColumnsAllSOP:4048 _siSop 잠금에 _siAssign 칸 번호) 위치를 옮길 근거가 없어 풀지 않음
                pk_ = R.member_pick(key, mg.group(1).strip())
                ctl_ = e.split('.GetColumnIndex')[0].split('.')[-1]
                if not pk_ or (R.control and ctl_ != R.control):
                    return None
                md2_ = re.fullmatch(r'Def\w*\.\w+', pk_)
                if not md2_:
                    return None
                c_ = R.defcol(pk_).upper()
                return pos_of(c_)
        if mg:
            md_ = re.fullmatch(r'Def\w*\.(\w+)', mg.group(1).strip())  # 원문 식은 대소문자 섞인 상수 이름(DefColumns.Measure)이 남아 있다 — 상수 값으로
            ca = ('COL', R.defcol(md_.group(0)).upper()) if md_ and re.fullmatch(r'[A-Za-z0-9_]+', R.defcol(md_.group(0))) else R.col_arg(key, mg.group(1))  # T676: 구조체 이름까지
            if ca[0] != 'COL':
                return None
            c_ = ca[1] if ca[1] in order else ca[1].upper()
            # 기준 칸이 이 칸 순서(시트)에 없음 = 다른 시트 컨트롤의 칸(SSP0021 siMain MEASURE ↔ 메인 시트 Shipment Plan Detail) — 이 시트 정적 칸에는 해당 없음
            return pos_of(c_)
        if re.fullmatch(r'\d+', e):
            return ('P', int(e), False)
        if list_index(e) and depth < 4:
            approx_lines.add(R.line)
            return list_starts(key, {list_index(e)}, depth)  # T758
        if re.fullmatch(r'[A-Za-z_]\w*', e) and depth < 4:
            best = None
            for i, ln in R.method_lines(key):
                if R.line and i > R.line:
                    break
                mh = re.search(r'\bfor\s*\(\s*(?:int\s+)?' + re.escape(e) + r'\s*=\s*([^;]+);\s*' + re.escape(e) + r'\s*(<=|<)\s*([^;]+);', ln)
                if mh:
                    best = mh
            if best:
                st = loop_pos(key, best.group(1), depth + 1)
                if (not st or st[0] != 'P') and re.fullmatch(r'[A-Za-z_]\w*', best.group(1).strip()):
                    st = var_lb(key, best.group(1).strip(), {e})  # 시작 변수의 대입이 여럿(DMF0003 :1336 iStartCol) — 하한
                if not st or st[0] != 'P':
                    return None
                end = best.group(3).strip()
                last_ok = (best.group(2) == '<=' and bool(RX_END.fullmatch(end))) or (best.group(2) == '<' and bool(re.fullmatch(r'.*(?:ColumnCount|Columns\.Count)', end)))
                return ('PLOOP', (st[1], last_ok), st[2])
            fe_ = foreach_list_pos(key, e, depth)
            if fe_:
                return fe_
            defs = R.var_defs(key, e)
            before = [d for d in defs if d[0] < R.line] if R.line else defs
            if not before:
                before = str_defs(key, e, lines=True)  # 사실 범위 앞의 대입(SCP0104 :3965) · 클래스 필드 대입
            if not before:
                pk_ = R.member_pick(key, e)  # T680: 칸 번호 속성(SCP0104 _fixed_column_idx { get { res = _siAssign.GetColumnIndex(_fixed_column_name); } })
                if pk_:
                    return loop_pos(key, pk_, depth + 1)
            if before and getattr(R, 'cur_locked', '') == 'Y':  # T686: 잠금 구간을 건너뛰려 옮긴 대입은 빼고 그 앞 대입으로
                while len(before) > 1 and skip_cover(key, e, before[-1][0], before[-1][1]):
                    before = before[:-1]
            if before:
                b = loop_pos(key, before[-1][1], depth + 1)
                if b and len({x_[1] for x_ in before}) > 1 and not last_assign_sure(key, e, before):
                    b = (b[0], b[1], True)  # 앞선 대입이 여럿(분기마다 다름) — 마지막 것으로 근사
                if not b and depth < 3:
                    b = var_lb(key, e, set())
                return b
        return None

    def foreach_cols(key, cols_arg):
        """2026-11-26 T681(DMF0082 InsertRow:2751 'foreach (string sColName in arrEditColList) LockRange2(r, GetColumnIndex(sColName), r2, GetColumnIndex(sColName), false, …)'):
        칸 인자 양 끝이 같은 foreach 변수의 GetColumnIndex 이고, 그 목록이 Def 칸 상수만으로 만든 문자열 Split(',') · 배열 초기화면 그 칸 목록. 아니면 None"""
        if len(cols_arg) != 2 or cols_arg[0].replace(' ', '') != cols_arg[1].replace(' ', ''):
            return None
        mv_ = re.fullmatch(r'[\w.]+\.GetColumnIndex\(\s*([A-Za-z_]\w*)\s*\)', cols_arg[0].strip())
        if not mv_:
            return None
        v_ = mv_.group(1)
        arr_ = None
        for i, ln in R.method_lines(key):
            if R.line and i > R.line:
                break
            mf_ = re.search(r'\bforeach\s*\(\s*(?:string|var)\s+' + re.escape(v_) + r'\s+in\s+(\w+)\s*\)', ln)
            if mf_:
                arr_ = (i, mf_.group(1))
        if not arr_:
            return None

        def text_of(name, upto, depth=0):
            """변수 name 의 문자열 식(여러 줄 '+' 이어 쓰기 포함, 앞쪽 마지막 대입)"""
            if depth > 2:
                return None
            hit = None
            for i, ln in R.method_lines(key):
                if i >= upto:
                    break
                if re.search(r'(?:^|[\s;{])(?:(?:string|var|String)(?:\[\])?\s+)?' + re.escape(name) + r'\s*=(?!=)', ln):
                    hit = i
            if not hit:
                return None
            t_ = ''
            for k in range(hit, min(hit + 15, upto)):
                t_ += ' ' + R.lines[k - 1].strip()
                if t_.rstrip().endswith(';'):
                    break
            m_ = re.search(re.escape(name) + r'\s*=(?!=)\s*(.+);\s*$', t_)
            return m_.group(1).strip() if m_ else None
        ex_ = text_of(arr_[1], arr_[0])
        if not ex_:
            return None
        ms_ = re.fullmatch(r'(\w+)\.Split\(\s*\'(.)\'\s*\)', ex_)
        if ms_:
            body_ = text_of(ms_.group(1), arr_[0])
            if not body_:
                return None
            parts_ = re.findall(r'\$"([^"]*)"', body_)
            if not parts_ or re.sub(r'\$"[^"]*"|\+|\s', '', body_):
                return None  # 보간 문자열 이어 붙이기 말고 다른 식이 섞임
            items_ = ''.join(parts_).split(ms_.group(2))
        else:
            mb_ = re.fullmatch(r'new\s+string\s*\[\s*\]\s*\{(.*)\}', ex_)
            if not mb_:
                return None
            items_ = [x_.strip() for x_ in mb_.group(1).split(',') if x_.strip()]
        out = []
        for it in items_:
            it = it.strip()
            mi_ = re.fullmatch(r'\{\s*(Def\w*\.\w+)\s*\}|(Def\w*\.\w+)', it)
            if not mi_:
                return None
            c_ = R.defcol(mi_.group(1) or mi_.group(2)).upper()
            if c_ in order:  # 이 시트 칸 순서에 없는 이름(다른 시트 칸)은 뺀다
                out.append(c_)
        return out or None

    def expand(key, arg_text, self_hint='', api_hint=''):
        if api_hint == 'SetLockAllRows':  # T665: SheetUtils.SetLockAllRows(si, true) — 시트 전 행·전 칸(SCP0104 SetLockColumnsAllAssign:4009 · SetLockColumnsAllSOP:4042)
            return list(order), 'ALL'
        """LockColumn/LockRange 의 컬럼 인자 → (컬럼 목록, 전개 방식). 동적 패밀리는 '<DYNAMIC:Family>'"""
        inner = arg_text.strip()
        if inner.startswith('(') and inner.endswith(')'):
            inner = inner[1:-1]
        args = Resolver._split(inner, ',')
        args = [x.strip() for x in args]
        # 2026-11-11 T244: 컬럼 인자 위치 = 프레임워크 오버로드 서명(lock_sig). 서명에 없는 인자 수만 종전 추정(마지막 = 잠금 여부)으로
        sg = lock_sig(api_hint, len(args))
        if sg:
            cols_arg = [args[i] for i in sg[0]]
        else:
            cols_arg = args[:-1]
            if len(cols_arg) == 4:
                cols_arg = [cols_arg[1], cols_arg[3]]
            elif len(cols_arg) == 3:
                cols_arg = [cols_arg[1], cols_arg[2]]
        fl_ = foreach_cols(key, cols_arg)
        if fl_:
            return fl_, 'LIST'
        ends = []
        for x in cols_arg:
            x0_ = x
            if len(ends) == 1 and len(ends[0]) == 3 and ends[0][0] == 'P' and R.line and end_after_start(R.source_guard(key, R.line), cols_arg[0], x):
                approx_lines.add(R.line)
                ends.append(('PLAST', None, True)); continue  # T758: 끝 칸은 시작 칸 뒤(가드 근거) · 어디까지인지는 조회 값이라 근사. 0 초기값 대입으로 바꿔 읽지 않음
            # 루프 변수 + 'GetColumnTag(x).IndexOf("M_") == 0' 가드 → 태그 접두에 맞는 동적 패밀리(2026-10-31 SCP0096 SetLockSumColumn:408 LockColumn(iCol))
            if re.fullmatch(r'\w+', x) and not re.fullmatch(r'\d+', x):
                fam_ = dyn_family_by_tag(key, x)
                if fam_:
                    ends.append(('DYN', fam_)); continue
            # 지역 변수면 잠금 문장 앞의 마지막 대입식으로 치환(iColStart = 0 · iColEnd = siMain.ActiveSheet.ColumnCount - 1 — 2026-10-31 SCP0041 EditButton:281 전 시트 LockRange)
            if re.fullmatch(r'\w+', x) and not re.fullmatch(r'\d+', x):
                defs = R.var_defs(key, x); before = [d for d in defs if d[0] < R.line] if R.line else []
                src = (before[-1:] or defs[-1:])
                if src and re.fullmatch(r'0|\w+\.ActiveSheet\.ColumnCount\s*-\s*1|\w+\.ColumnCount\s*-\s*1|\w+\.GetMaxColumnIndex\(\)', src[0][1].strip()):
                    x = src[0][1].strip()
            if re.fullmatch(r'0', x):
                ends.append(('FIRST', '')); continue
            if re.fullmatch(r'\d+', x) and int(x) < len(order):  # 2026-11-11 T245: 열 번호 상수(LockRange(i, 1, i, Max, …) — SSP0200 EditButton:819) = 메타 순서의 그 위치 컬럼
                ends.append(('COL', order[int(x)])); continue
            if re.search(r'ColumnCount\s*-\s*1|GetMaxColumnIndex\(\)', x):
                ends.append(('LAST', '')); continue
            mg = re.search(r'GetColumnIndex\((.*)\)\s*$', x)
            # VMO 20261130224534_SELF_2(DMF0045 EditButton:545, 556 'iStartCol + FrozenCnt + 1'): 시작 칸만 하한으로 풂(끝 칸에는 쓰지 않음). 범위는 근사
            ml_ = re.fullmatch(r'([A-Za-z_]\w*)\s*\+\s*([A-Za-z_]\w*)((?:\s*\+\s*\d+)?)', x0_) if not ends and len(cols_arg) == 2 else None
            if ml_ and _nonneg_cols and R.nonneg_var(key, ml_.group(2), _nonneg_cols):
                lb_ = loop_pos(key, ml_.group(1))
                if lb_ and lb_[0] == 'P' and not lb_[2]:
                    approx_lines.add(R.line)
                    ends.append(('P', lb_[1] + int(ml_.group(3).strip(' +') or 0), True)); continue
            ca_ = R.col_arg(key, mg.group(1) if mg else x)
            if re.fullmatch(r'[A-Za-z_]\w*', x0_) and ca_[0] == 'COL':  # T665: 변수 = 'GetColumnIndex(C) + 1' 대입이면 +1 까지(종전 해석은 C 로 읽음 · DMF0003 iStartCol)
                lp0_ = loop_pos(key, x0_)
                if lp0_ and lp0_[0] in ('P', 'PLOOP'):
                    ends.append(lp0_); continue
            # T682(DMF0082 SetLockRange:9253 'GetColumnIndex(DefColumns.MEASURE) + 1'): 식이 '… + 1' 로 끝나면 위 mg 가 안 걸려(끝이 ')' 아님) MEASURE 로 읽었다 — ± 검사는 식 전체로
            #   칸 이름이 이 시트 칸 순서에 없으면(SSP0015 EditButton:1963 siDetail AVAILABLE_YN) 위치 계산 근거가 없어 종전(칸 이름 끝점) 해석을 유지
            if ca_[0] == 'RAW' or (re.search(r'GetColumnIndex\(.*\)\s*[+-]\s*\d+\s*$', x) and not (ca_[0] == 'COL' and ca_[1] not in order and ca_[1].upper() not in order)):  # T665: 못 푼 칸 인자 · 'GetColumnIndex(C) + 1' 처럼 ± 가 붙은 식
                lp_ = loop_pos(key, x0_)
                if lp_:
                    ends.append(lp_); continue
            ends.append(ca_)
        if not ends:
            return [], 'UNRESOLVED'
        absent.extend(e_[1] for e_ in ends if e_[0] == 'COL' and off_order(e_[1]))  # T763
        if len(ends) == 1:
            ends = ends * 2
        if any(len(e_) == 3 for e_ in (ends[0], ends[-1])):  # T665 루프·위치 해석
            def _st(e_):
                k_ = e_[0]
                return e_[1] if k_ == 'P' else e_[1][0] if k_ == 'PLOOP' else 0 if k_ == 'FIRST' else (order.index(e_[1]) if k_ == 'COL' and e_[1] in order else order.index(e_[1].upper()) if k_ == 'COL' and e_[1].upper() in order else None)
            def _en(e_):
                k_ = e_[0]
                return e_[1] if k_ == 'P' else ('LAST' if e_[1][1] else 'LAST~') if k_ == 'PLOOP' else 'LAST' if k_ in ('PLAST', 'LAST') else (order.index(e_[1]) if k_ == 'COL' and e_[1] in order else 0 if k_ == 'FIRST' else 'LAST~')
            si_, ei_ = _st(ends[0]), _en(ends[-1])
            if re.search(r'GetColumnIndex\(\s*"[A-Za-z_]*[A-Za-z]_"\s*\+', cols_arg[-1]):
                ei_ = 'LAST~'  # T758: 끝 = 기간 동적 칸 중 하나 → 정적 칸 끝까지와 동적 칸(근사)
            if si_ is None or si_ < 0:
                return [], 'UNRESOLVED'
            approx_ = any(len(e_) == 3 and e_[2] for e_ in (ends[0], ends[-1])) or ei_ == 'LAST~'
            cs_ = span_cols(order, si_, ei_, _dyn_fams)
            if not cs_:
                return [], 'UNRESOLVED'
            return cs_, 'LOOP~' if approx_ else 'LOOP'
        (k1, v1), (k2, v2) = ends[0], ends[-1]
        if k1 == 'DYN' or k2 == 'DYN':
            if k1 == k2 == 'DYN' or (k1 == 'DYN' and k2 == 'DYN'):
                return [f'<DYNAMIC:{v1}>'], 'DYNAMIC'
            if k1 == 'DYN': return [f'<DYNAMIC:{v1}>'], 'DYNAMIC'
            return [f'<DYNAMIC:{v2}>'], 'DYNAMIC'
        if k1 == 'FIRST' and k2 == 'LAST':
            return list(order), 'ALL'
        if 'RAW' in (k1, k2):
            return [], 'UNRESOLVED'
        s = order[0] if k1 == 'FIRST' else v1
        e = order[-1] if k2 == 'LAST' else v2
        if s in order and e in order:
            i, j = order.index(s), order.index(e)
            return order[i:j + 1], 'RANGE' if i != j else 'ONE'
        return sorted({v for k, v in (ends[0], ends[-1]) if k == 'COL'}), 'ENDPOINTS'

    # 2026-11-26 T685: 조회 결과 존재 가드(ds.Tables[n].Rows.Count > 0 · ds.Tables[n] != null)가 그 표를 그리드에 바인딩한 블록의 잠금을 감싸면
    #   기존 행이 있는 상황(편집 기대를 재는 상황)에서는 참이다 → TRUE 로 접는다. 바인딩 = 같은 메서드·같은 컨트롤의 앞선 GRID_BIND 로
    #   ① 같은 가드 안(가드 끝 마디가 그 표를 검사 · SSP0015 FindData_WHstock:3892 siDetail.Query(dsDetail) · dsDetail = ds.Tables[1].Copy()) 또는
    #   ② 바깥 가드에서 그 데이터셋(0번 표) · 그 표를 직접 바인딩(SCP0041 FindData_Main:678 siMain.Query(ds) 뒤 :682 'if (ds.Tables[0].Rows.Count > 0)')
    # T721(VMO 20261128213507_SELF 의 T720 · 번호 중복으로 바꿈)(DMF0020 FindData:1384~1406 · DMF0021 :1584~1592 · DMF0048 :725~735 마지막 행 MEASURE 값 가드 안 Query 바인딩 뒤 전 칸 잠금)
    #   마지막 행 값 가드(3번째 묶음)는 ① 같은 가드 안 바인딩 경로에서만 TRUE 로 접는다. ② 바깥 가드 경로에는 적용하지 않는다
    _RX_DX = RX_DATA_EXISTS

    def data_exists_fix(x, ctl, cond):
        if not cond or 'RAW(' not in cond:
            return cond
        ln_ = int(x['line'] or 0); lg = (x.get('guard') or '').strip()
        binds = [b for b in acts if b['kind'] == 'GRID_BIND' and b['method'] == x['method'] and b['class'] == x['class'] and (b['target'] or '').split('.')[0] == ctl and int(b['line'] or 0) < ln_]

        def ok(ds, n, last_row=False):
            for b in binds:
                bg = (b.get('guard') or '').strip(); bv = (b.get('value') or '').strip()
                if bg == lg and lg and re.search(re.escape(ds) + r'\.Tables\[' + n + r'\]', lg.split(' ▸ ')[-1]):
                    return True
                if last_row:
                    continue
                if bg == '' or lg == bg or lg.startswith(bg + ' ▸ '):
                    if (n == '0' and re.fullmatch(r'\(\s*' + re.escape(ds) + r'\s*\)', bv)) or re.match(r'\(\s*' + re.escape(ds) + r'\.Tables\[' + n + r'\]', bv):
                        return True
            return False
        new = _RX_DX.sub(lambda mm: 'TRUE' if ok(mm.group(1), mm.group(2), mm.group(3) is not None) else mm.group(0), cond)
        if new == cond:
            return cond
        return spec_sheet(new, None)

    # 2026-12-03 VMO 20261201183138_SELF: 기본값 매개변수 원자(SSP0020 FindData_Main:307 isReLoad == false) · 같은 가드 안 같은 컨트롤 바인딩 뒤 잠금만
    _src_text = '\n'.join(src_lines)
    _pd_cache = {}

    def param_fix(x, ctl, cond):
        if not cond or 'RAW(' not in cond or x.get('file') != main_file:
            return cond
        ln_ = int(x['line'] or 0); lg = (x.get('guard') or '').strip()
        if not lg or not any(b['kind'] == 'GRID_BIND' and b['method'] == x['method'] and b['class'] == x['class'] and (b['target'] or '').split('.')[0] == ctl
                             and int(b['line'] or 0) < ln_ and (b.get('guard') or '').strip() == lg for b in acts):
            return cond
        if x['method'] not in _pd_cache:
            _pd_cache[x['method']] = method_bool_defaults(_src_text, x['method'])
        return param_default_fold(cond, *_pd_cache[x['method']])

    locks = []
    lock_src = {}
    for x in sorted((x for x in acts if x['kind'] == 'GRID_LOCK' and x['class'] == main_cls), key=lambda x: int(x['line'] or 0)):
        tgt, val, m = x['target'], x['value'], x['method']
        key = (x['class'], m)
        ctl = tgt.split('.')[0]
        # 2026-11-26 T683: 정적 도구 클래스 호출(SheetUtils.SetLockAllRows(_siSop, true))의 컨트롤 = 첫 인자. 종전엔 'SheetUtils' 가 컨트롤이 되어 시트별 기대에서 빠졌다
        if re.fullmatch(r'\w*Utils?', ctl):
            _a0 = re.match(r'\s*\(\s*(?:this\.)?(\w+)\s*,', val or '')
            if _a0:
                ctl = _a0.group(1)
        if tgt.endswith('SwitchLock'):
            locks.append({'method': m, 'line': x['line'], 'api': 'SwitchLock', 'scope': 'MODE', 'locked': 'TOGGLE', 'lock_expr': '', 'columns': '', 'expand': '', 'cond': '', 'guard': x['guard'], 'control': ctl, 'raw': tgt + val})
            continue
        # 2026-11-26 T684: SetLockFlag(시트명, bool) 은 시트별 잠금 플래그(ht)만 바꾸고 칸 Locked 는 바꾸지 않는다(SpreadInfo.cs:9809~9823 · 플래그는 IsLock() 으로 머리글 체크박스·편집 진입 검사에만 쓰임 BaseForm.cs:2769·2868).
        #   종전엔 칸 범위를 못 정한 잠금 문장(UNRESOLVED)으로 들어가 DMF0082 기존 행 45칸을 UNKNOWN 으로 만들었다 → 칸 잠금 문장에서 뺀다(FLAG)
        if tgt.endswith('SetLockFlag'):
            locks.append({'method': m, 'line': x['line'], 'api': 'SetLockFlag', 'scope': 'MODE', 'locked': 'FLAG', 'lock_expr': '', 'columns': '', 'expand': 'FLAG', 'cond': '', 'guard': x['guard'], 'control': ctl, 'raw': tgt + val})
            continue
        if val.rstrip().endswith('…') and src_lines:
            # 2026-11-11 T245: 문장 사실의 값 칸이 길이 제한으로 잘린 경우(…) — 원문에서 그 줄부터 괄호가 닫힐 때까지 다시 읽는다(SSP0060 InsertRow:2553 '…, tr…')
            ln0 = int(x['line'] or 0)
            chunk = ' '.join(s_.strip() for s_ in src_lines[max(ln0 - 1, 0):ln0 + 6])
            i0 = chunk.find(tgt.split('.')[-1] + '(')
            if i0 >= 0:
                j0 = i0 + len(tgt.split('.')[-1]); depth = 0
                for k0 in range(j0, len(chunk)):
                    if chunk[k0] == '(':
                        depth += 1
                    elif chunk[k0] == ')':
                        depth -= 1
                        if depth == 0:
                            val = chunk[j0:k0 + 1]
                            break
        _args = [a_.strip() for a_ in Resolver._split(val.strip()[1:-1] if val.strip().startswith('(') else val, ',')] if val.strip() else []
        _sg = lock_sig(tgt.split('.')[-1], len(_args))
        last = (_args[_sg[1]] if _sg else (_args[-1] if _args else ''))  # 잠금 여부 인자 — 서명 위치(6·7인자의 마지막은 색·배경 플래그다)
        R.control = ctl; R.line = int(x['line'] or 0)
        lock_expr = ''
        if last in ('true', 'false'):
            locked = 'Y' if last == 'true' else 'N'
        else:
            neg = last.startswith('!'); vn = last.lstrip('!').strip()
            cond_true = R.bool_var(key, vn, int(x['line'] or 0)) if re.fullmatch(r'\w+', vn) else None
            if cond_true is None:
                locked = 'EXPR'; lock_expr = f'RAW({last})'; R.unresolved.append(last)
            else:
                locked = 'EXPR'; lock_expr = (f'!({cond_true})' if neg else cond_true) if cond_true not in ('TRUE', 'FALSE') else ({'TRUE': 'N' if neg else 'Y', 'FALSE': 'Y' if neg else 'N'}[cond_true])
                if lock_expr in ('Y', 'N'):
                    locked, lock_expr = lock_expr, ''
        R.cur_locked = locked  # T686: 잠금(Y) 문장만 시작 칸 이동 근사를 풀 수 있다
        cols, how = expand(key, val, api_hint=tgt.split('.')[-1])
        if tgt.endswith('LockColumn'):
            scope = 'ALL_ROWS'
        else:
            row_arg = val.strip().lstrip('(').split(',')[0].strip()
            scope = 'NEW_ROW' if m in insert_chain or row_arg == 'insCell' else 'ROW_COND'
        self_col = cols[0] if how == 'DYNAMIC' else ''
        cond = R.guard(key, x['guard'], self_col, line=int(x['line'] or 0))
        cond = lookup_fix(key, cond, int(x['line'] or 0))
        cond = data_exists_fix(x, ctl, cond)
        cond = param_fix(x, ctl, cond)
        if x.get('file') == main_file:  # VMO 20261209232524_SELF: 행 루프 지역 변수 비교 뒤 LockColumn = EXISTS(SSP0200 FindData_Main:1570)
            cond = row_loop_exists(cond, x['guard'], src_lines, int(x['line'] or 0), tgt.split('.')[-1],
                                   [((b.get('guard') or '').strip(), b.get('value') or '') for b in acts if b['kind'] == 'GRID_BIND' and b['method'] == x['method'] and b['class'] == x['class']
                                    and (b['target'] or '').split('.')[0] == ctl and int(b['line'] or 0) < int(x['line'] or 0)])
        # T763: 사업부마다 칸 순서가 다른 화면 = 사업부 순서마다 다시 전개해 합집합(DMF0049 InsertRow:988 = 81 순서에서만 FCST_TYPE 이 MEASURE 앞)
        if _dorders and how in ('RANGE', 'LOOP', 'LOOP~'):
            parts, hows, keep_ = [], [how], order
            for divs_, seq_, dc_ in _dorders:
                if not any(div_ok(cond, d_) for d_ in divs_):
                    continue
                order = seq_; del absent[:]
                c2_, h2_ = expand(key, val, api_hint=tgt.split('.')[-1])
                order = keep_
                good_ = h2_ in ('RANGE', 'ONE', 'LOOP', 'LOOP~') and not absent
                parts.append((seq_, dc_, c2_ if good_ else None))
                if good_:
                    hows.append(h2_)
            base_ = cols
            cols, only_ = div_union(base_, parts)
            if set(cols) == set(base_):
                cols = base_
            if 'LOOP~' in hows:
                how = 'LOOP~'
            lk_ = (m, x['line'], tgt + val)
            if cols != base_:
                _div_base[lk_] = base_
            if only_:
                _div_only[lk_] = only_
        if how == 'LOOP~':  # T665 칸 범위 근사 — 이 규칙은 평가 불가(미검증)로 남긴다
            cond = (cond + ' && ' if cond and cond != 'TRUE' else '') + 'RAW(루프 칸 범위 근사)'
        locks.append({'method': m, 'line': x['line'], 'api': tgt.split('.')[-1], 'scope': scope, 'locked': locked, 'lock_expr': lock_expr, 'columns': ';'.join(cols), 'expand': how,
                      'cond': cond, 'guard': x['guard'], 'control': ctl, 'raw': tgt + val})
        lock_src[(m, x['line'], tgt + val)] = (key, val, tgt.split('.')[-1])  # T658: 시트별 칸 범위 재전개용

    # 2026-11-26 T683: 칸을 못 정한 잠금(Y) 문장이라도 같은 메서드에서 바로 앞에 같은 컨트롤 전 칸 잠금(Y)이 있고 그 사이에 다른 잠금·호출 문장이 없으면
    #   어느 칸을 가리키든 이미 잠긴 칸을 다시 잠그는 문장이다 → 결과 무변화(NOOP)로 보고 미해석 문장에서 뺀다
    #   (SCP0104 SetLockColumnsAllSOP:4042 SetLockAllRows(_siSop, true) 뒤 :4048 _siSop.LockRange2(0, _fixed_column_idx, …, true) · _fixed_column_idx 는 _siAssign 칸 번호)
    _gs = lambda g_: (g_ or '').strip()
    for l in locks:
        if l['expand'] not in ('UNRESOLVED', '') or l['locked'] != 'Y' or l['api'] == 'SwitchLock':
            continue
        ln_ = int(l['line'] or 0)
        prev = [p for p in locks if p['method'] == l['method'] and p['control'] == l['control'] and int(p['line'] or 0) < ln_]
        if not prev:
            continue
        p = max(prev, key=lambda p: int(p['line'] or 0))
        if not (p['expand'] == 'ALL' and p['locked'] == 'Y' and (p.get('cond') or '') in ('', 'TRUE')):
            continue
        pg, lg = _gs(p['guard']), _gs(l['guard'])
        if not (pg == '' or lg == pg or lg.startswith(pg + ' ▸ ')):
            continue
        pl = int(p['line'] or 0)
        if any(a['method'] == l['method'] and a['class'] == main_cls and pl < int(a['line'] or 0) < ln_ and a['kind'] not in ('BRANCH', 'EXPR', 'UI_MISC', 'VAR') for a in acts):
            continue
        l['expand'] = 'NOOP'; l['columns'] = ''
        l['cond'] = (l['cond'] + ' · ' if l['cond'] else '') + f"NOOP({p['method']}:{p['line']} 전 칸 잠금 직후 재잠금)"

    base = os.path.basename((acts[0]['file'] if acts else '')).replace('.cs', '')
    # 2026-11-09 T176: 근거 파일명 = 그 잠금 문장(메서드·줄)의 실제 파일 — 종전엔 첫 동작 행의 파일(팝업)을 일괄로 써서 본 화면 EditButton:223 이 'ItembyDivisionPopup:223' 으로 표기됐다
    _fof = file_of(acts, main_cls)
    fbase = lambda l: _fof.get((l.get('method'), str(l.get('line'))), base)
    for l in locks:
        l['file'] = fbase(l)
    same_lock_branches(locks, R, main_cls)  # T746: NOOP 계산 뒤 · 파일 이름이 정해진 뒤
    # 2026-11-27 T689: 가드가 있는데 정규형이 항상 참으로 접힌 문장('GetColumnIndex(Def.X) != -1' 등 · DMF0042 48행)의 cond 가 빈 값이라
    #   소비자(_trace.spec condOfLine · D3 조건부 잠금 시험)가 '규칙 없음'으로 읽고 옛 패턴 해석기로 넘어가 '조건 계산 불가' ERROR(DMF0042 D3 113행) → 파일에는 TRUE 로 쓴다(cond_out · 내부 계산 값은 그대로)
    if a.lock_out:
        with open(a.lock_out, 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.DictWriter(f, fieldnames=LOCK_COLS)
            w.writeheader()
            w.writerows(cond_out(locks) if consumer_file_aware() else locks)
        print(f'  잠금 규칙 {len(locks)}건(클래스 {main_cls}) → {a.lock_out}')
        if a.popup_out:
            # T755(SCP0104_CAPA_Line.cs:799~808 · SCP0104_CAPA_Line_Assign_Model.cs:1057~1066): 편집·Insert 버튼이 없는 선택 팝업 = 조회 결과를 바인딩한 메서드 안의 전 칸 잠금과 그 뒤 잠금 문장이 최종 상태
            #   대상 조건: EditButton·InsertButton 없음, 그 컨트롤 Insert 호출 없음, 같은 메서드에 바인딩(GRID_BIND)과 조건 없는 전 칸 잠금. 하나라도 아니면 그 시트는 만들지 않음
            prow = []
            mine = [x for x in acts if x['class'] == main_cls]
            spd_of, si_of = {}, {}
            for l_ in (z.split('//')[0] for z in src_lines):
                for ma in re.finditer(r'\bAddSheet\(\s*(\w+)\s*,\s*([\w.]+|"[^"]*")', l_):
                    sv = ma.group(2) if ma.group(2).startswith('"') else (R.const_value(ma.group(2)) or '')
                    if sv.startswith('"'):
                        spd_of.setdefault(_nrm_sheet(sv.strip('"')), set()).add(ma.group(1))
                for ma in re.finditer(r'\b(\w+)\s*=\s*(?:this\.)?GetSheetInfo\(\s*(\w+)\.Name\b', l_):
                    si_of.setdefault(ma.group(2), set()).add(ma.group(1))
            no_btn = not any(x['method'] in ('EditButton', 'InsertButton') for x in mine)
            for S in sorted(sheets):
                ctls = {si for spd in spd_of.get(_nrm_sheet(S), set()) for si in si_of.get(spd, set())}
                if not no_btn or len(ctls) != 1 or any(RX_FW_INSERT.search(x['target'] or '') and (x['target'] or '').split('.')[0] in ctls for x in mine):
                    continue
                ctl = next(iter(ctls))
                heads = [l for l in locks if l['control'] == ctl and l['api'] == 'SetLockAllRows' and l['locked'] == 'Y' and l['cond'] in ('', 'TRUE')
                         and any(x['kind'] == 'GRID_BIND' and x['method'] == l['method'] and (x['target'] or '').split('.')[0] == ctl for x in mine)]
                if len(heads) != 1:
                    continue
                ms2 = sorted(sheets[S], key=lambda m: float(m.get('SORT_ORDER_NO') or 0))
                order = [m['COLUMN_NAME'].upper() for m in ms2]
                sort_no = {m['COLUMN_NAME'].upper(): m.get('SORT_ORDER_NO') for m in ms2}
                st = {c: ('N', [f"잠금 ({heads[0]['method']}:{heads[0]['line']})"]) for c in order}
                for l in sorted((l for l in locks if l['method'] == heads[0]['method'] and l['control'] == ctl and int(l['line'] or 0) > int(heads[0]['line'] or 0)), key=lambda l: int(l['line'] or 0)):
                    src_ = lock_src.get((l['method'], l['line'], l['raw']))
                    R.control = ctl; R.line = int(l['line'] or 0); R.cur_locked = l['locked']
                    cs2, how2 = expand(src_[0], src_[1], api_hint=src_[2]) if src_ else ([], 'UNRESOLVED')
                    g_ = [z.strip() for z in (l['cond'] or '').split(' && ') if z.strip() not in ('', 'TRUE', 'RAW(루프 칸 범위 근사)')]
                    ok_ = l['locked'] in ('Y', 'N') and how2 not in ('UNRESOLVED', '', 'LOOP~') and not g_
                    for c in (cs2 if ok_ else order):
                        if c in st:
                            st[c] = (('N' if l['locked'] == 'Y' else 'Y') if ok_ else 'UNKNOWN', st[c][1] + [f"{'잠금' if l['locked'] == 'Y' else '해제'} ({l['method']}:{l['line']})" if ok_ else f"해석 못 한 잠금 문장 {l['method']}:{l['line']}"])
                for c in order:
                    prow.append({'column': c, 'asis_visible': next((m.get('VISIBLE_FLAG', 'Y') for m in ms2 if m['COLUMN_NAME'].upper() == c), ''), 'new_row': 'NONE', 'existing_row': st[c][0],
                                 'new_row_cond': '선택 팝업 그리드(편집·Insert 버튼 없음 · 신규행 시나리오 없음)', 'existing_cond': ' | '.join(st[c][1]), 'ambiguous': '',
                                 'ref': f"기존행 {fbase(heads[0])}:{heads[0]['line']} {heads[0]['api']}", 'control': '', 'sheet': S})
            with open(a.popup_out, 'w', encoding='utf-8-sig', newline='') as f:
                w = csv.DictWriter(f, fieldnames=EXP_COLS); w.writeheader(); w.writerows(prow)
        return 0
    # 2026-11-27 T688: 현행 본체 파일이 여럿인 화면(DMF0042 DMF0042_BizPlan·_1·_3, DMF0003 _MktFcst·_1)은 잠금 규칙을 동작 수가 가장 많은 클래스 1개에서만 만들어
    #   다른 클래스 잠금 문장의 원장 ASIS D3 행이 '조건 계산 불가' ERROR 로 남았다(DMF0042 167행). 다른 클래스는 같은 계산을 --class 로 따로 돌려 variant=Y 로 붙인다
    extra = []
    popup_rows = {}  # T755: 시트 → [(클래스, 행 목록)]
    _fa = consumer_file_aware()
    if not _fa:
        cond_out_ = lambda rows: rows
        print(f'  [대기] 다른 본체 클래스 잠금 규칙·항상 참 TRUE 표기(T688·T689) 꺼짐: _trace.spec.ts 에 \'{SPEC_MARK}\' 표시 2곳 없음(줄 번호만 맞추면 다른 파일 규칙으로 평가)')
    else:
        cond_out_ = cond_out
    if not a.cls and _fa:
        import subprocess, tempfile
        _others = sorted({x['class'] for x in acts if x['kind'] == 'GRID_LOCK' and x['file'] in main_files and x['class'] != main_cls and 'Popup' not in x['class']})
        for oc in _others:
            tf = os.path.join(tempfile.gettempdir(), f'lockrules_{sid}_{oc}_{os.getpid()}.csv')
            tp = tf[:-4] + '_popup.csv'
            pr = subprocess.run([sys.executable, os.path.abspath(__file__), sid, '--class', oc, '--lock-out', tf, '--popup-out', tp], capture_output=True, text=True, encoding='utf-8', errors='replace')
            if pr.returncode == 0 and os.path.exists(tf):
                extra.append((oc, read_csv(tf)))
                os.remove(tf)
                if os.path.exists(tp):
                    for r_ in read_csv(tp):
                        popup_rows.setdefault(r_['sheet'], {}).setdefault(oc, []).append(r_)
                    os.remove(tp)
            else:
                print(f'  [경고] 다른 본체 클래스 {oc} 잠금 규칙 계산 실패 rc={pr.returncode}: {(pr.stdout + pr.stderr)[-200:]}')
    add_v, dup_v = merge_variant(locks, extra)
    out1 = os.path.join(sdir, 'lock_rules.csv')
    with open(out1, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=LOCK_COLS)
        w.writeheader()
        w.writerows(cond_out_(locks))
        w.writerows(cond_out_(add_v))
    if extra:
        print(f"  다른 본체 클래스 잠금 규칙 {', '.join(c + ' ' + str(len(r)) + '건' for c, r in extra)} → variant=Y {len(add_v)}건 붙임 · 같은 문장이라 뺌 {dup_v}건")

    def rules_of(lk):
        """잠금 문장 1건 → 규칙 목록 [{g, lock(Y/N), ref}] (잠금 인자가 조건식이면 2규칙)"""
        ref = f"{lk['method']}:{lk['line']}"
        g = lk['cond']
        if g == 'FALSE':
            return []
        if lk['locked'] in ('Y', 'N'):
            return [{'g': g, 'lock': lk['locked'], 'ref': ref}]
        le = lk['lock_expr']
        j = lambda a, b: a if not b else b if not a else f'{a} && ({b})'
        return [{'g': j(g, le), 'lock': 'Y', 'ref': ref}, {'g': j(g, f'!({le})'), 'lock': 'N', 'ref': ref}]

    def build_exp(locks, ins=None, div=True, ctl_dyn=False):
        """잠금 문장 집합 → 컬럼별 기대(통합 또는 스프레드 컨트롤별). ins = (신규행 기대, 사유) — 시트별 기대에서 Insert 대상 컨트롤이 아닌 시트(T658)
        div = 메인 시트 사업부 조건(T763)을 붙일지(다른 시트는 False)"""
        def rules_c(l, c):
            d_ = _div_only.get((l['method'], l['line'], l['raw']), {}).get(c) if div else None
            return [{**r, 'g': d_ if not r['g'] else f"{d_} && ({r['g']})" if ' || ' in r['g'] else f"{d_} && {r['g']}"} for r in rules_of(l)] if d_ else rules_of(l)
        edit_locks = [l for l in locks if l['method'] in edit_chain and l['api'] not in ('SwitchLock', 'SetLockFlag')]
        new_locks = [l for l in locks if l['scope'] == 'NEW_ROW']
        edit_unlocks_all = any(l['method'] in edit_chain and l['api'] == 'SwitchLock' for l in locks)
        unres_edit = [l for l in edit_locks if l['expand'] in ('UNRESOLVED', '')]
        unres_new = [l for l in new_locks if l['expand'] in ('UNRESOLVED', '')]
        search_locks_all = any(l['scope'] == 'ALL_ROWS' and l['expand'] == 'ALL' and l['locked'] == 'Y' and l['method'] not in edit_chain for l in locks)
        no_edit_button = not any(l['method'] in edit_chain for l in locks)
        # 편집 버튼(SwitchLock) 모델이 아니고 조회 후 전체 잠금도 없으면 프레임워크 기본(해제) — 명시 LockColumn 규칙만 적용(2026-10-31 SCP0096 UNKNOWN 12)
        d_exist = 'Y' if edit_unlocks_all and not unres_edit else ('N' if no_edit_button and search_locks_all else 'Y' if not unres_edit and not search_locks_all else 'UNKNOWN')
        # 2026-11-26 T664(SSP0015 siMain 'EditButton SwitchLock 없음' UNKNOWN 70칸 · 전 화면 254칸): 편집 모드 경로에 조건 없는 전 칸 잠금(EditButton:1788 LockRange2(0, 0, RowCount-1, ColCount-1, true))이
        #   있으면 편집 모드의 기본 상태는 잠금이다 → 기존행 기본 N, 뒤따르는 해제(WH_IN 행 등)는 칸별 규칙(COND)으로 계산. 해석 못 한 편집 잠금 문장이 있으면 종전대로 UNKNOWN
        edit_lock_all = any(l['expand'] == 'ALL' and l['locked'] == 'Y' and not (l.get('cond') or '').strip() for l in edit_locks)
        if d_exist == 'UNKNOWN' and not edit_unlocks_all and edit_lock_all and not unres_edit:
            d_exist = 'N'
        # T665: 조회 뒤 전 칸 잠금(search_locks_all)이 있고 편집 모드 경로에 모드 전환(SwitchLock·SetLockFlag)이 없으면 편집 모드에서도 잠긴 채 — 해제 문장만 칸별 규칙(SSP0021 siMain EditButton:2399)
        search_lock_kept = d_exist == 'UNKNOWN' and not edit_unlocks_all and search_locks_all and not unres_edit and not any(l['method'] in edit_chain and l['api'] == 'SwitchLock' for l in locks)  # T684: SetLockFlag 은 칸 잠금을 바꾸지 않아 조회 뒤 잠금이 그대로 남는다
        if search_lock_kept:
            d_exist = 'N'
        d_new = 'Y' if insert_unlocks_row and not unres_new else ('NONE' if not has_insert_button or insert_noop else 'UNKNOWN')
        why_exist = ('EditButton SwitchLock 없음 · 조회 후 전체 잠금 없음 → 기본 편집 가능(명시 잠금 규칙만)' if d_exist == 'Y' and not edit_unlocks_all else '') if d_exist == 'Y' else ((('편집 모드 경로의 조건 없는 전 칸 잠금 → 기본 잠금(해제는 칸별 규칙) · ' + ' · '.join(f"{l['method']}:{l['line']}" for l in edit_locks if l['expand'] == 'ALL' and l['locked'] == 'Y' and not (l.get('cond') or '').strip())[:80]) if edit_lock_all and not no_edit_button else '조회 후 전체 잠금 · 편집 모드 전환(SwitchLock) 없음 → 기본 잠금(해제는 칸별 규칙)' if search_lock_kept else '조회 후 전체 잠금 · EditButton 없음(조회 전용 화면)') if d_exist == 'N' else 'EditButton SwitchLock 없음(편집 모드 모델 아님)' if not edit_unlocks_all else '해석 못 한 잠금: ' + ' · '.join(f"{l['method']}:{l['line']} {l['raw'][:60]}" for l in unres_edit[:3]))
        why_new = '' if d_new == 'Y' else ('AS-IS InsertButton 없음(신규행 시나리오 없음)' if not has_insert_button else f"AS-IS InsertButton 경로({','.join(sorted(insert_chain))}) 실행 문장 0(신규행 시나리오 없음)") if d_new == 'NONE' else (('화면 자체 Insert() 가 신규 행을 풀지 않음(분기 밖 Locked = false 없음) · 신규 행 기본 잠금 상태 미확인' if _local_ins else 'InsertButton 경로에 siMain.Insert() 없음') if not insert_unlocks_row else '해석 못 한 잠금: ' + ' · '.join(f"{l['method']}:{l['line']} {l['raw'][:60]}" for l in unres_new[:3]))
        if ins:
            d_new, why_new = ins
        exp = {}

        def ent(c):
            return exp.setdefault(c, {'column': c, 'new_row': d_new, 'existing_row': d_exist, 'new_row_cond': why_new, 'existing_cond': why_exist, 'new_rules': [], 'existing_rules': [], 'ref': ''})
        for c in order:
            ent(c)
        # 2026-12-02 T809(SSP0005 FACT-c716dc87, V-4c0fb1d3): 동적 칸에 걸리는 잠금 문장이 없고 편집 모드 경로에 SwitchLock 이 있으면 동적 칸도 풀린다.
        #   조건: 기본 기대가 Y · 동적 칸 묶음 1개 · 이 화면 잠금 문장에 동적 칸 이름이 하나도 없음 · 편집 경로 문장이 전부 정적 칸 범위(RANGE, LIST)이고 끝 칸까지(GetMaxColumnIndex, ColumnCount) 가는 문장 없음
        if ctl_dyn and d_exist == 'Y' and edit_unlocks_all and len(_dyn_fams) == 1 and not any('<DYNAMIC' in (l.get('columns') or '') for l in locks) \
                and all(l['expand'] == 'RANGE' and not re.search(r'GetMaxColumnIndex|ColumnCount|Columns\.Count', l.get('raw') or '') for l in edit_locks):
            e_ = ent(f'<DYNAMIC:{_dyn_fams[0]}>')
            sw_ = next((l for l in locks if l['method'] in edit_chain and l['api'] == 'SwitchLock'), None)
            e_['ref'] = f"기존행 {fbase(sw_)}:{sw_['line']} SwitchLock(동적 칸 잠금 문장 없음)"; e_['existing_cond'] = ''
        for l in edit_locks:
            for c in [c for c in l['columns'].split(';') if c] + dyn_tail(l, edit_locks):  # T738 마지막 칸까지 잠금 = 동적 칸 포함
                e = ent(c); e['existing_rules'] += rules_c(l, c); e['ref'] = (e['ref'] + ' | ' if e['ref'] else '') + f"기존행 {fbase(l)}:{l['line']} {l['api']}"
        # 2026-11-16(SSP0020 D1 허위 FAIL 8행 · cs:294·307): 조회 결과를 바인딩한 바로 그 블록에서 컬럼 범위를 잠그고(전 컬럼 잠금이 아니라 search_locks_all 에 안 걸림)
        #   EditButton 경로가 SwitchLock 으로 풀지 않으면 그 컬럼은 조회된 모든 행에서 잠긴 채다 → 기존행 잠금 규칙으로 넣는다.
        #   '같은 블록' = 같은 메서드·같은 guard 의 GRID_BIND 문장이 있다(행 수 > 0 같은 guard 는 바인딩의 전제라 행 조건이 아니다). 전 컬럼 잠금(ALL)은 종전 규칙(d_exist)이 맡는다
        if not edit_unlocks_all:
            bind_guards = {(x['method'], x.get('guard', '')) for x in acts if x.get('kind') == 'GRID_BIND'}
            for l in locks:
                if l['scope'] == 'ALL_ROWS' and l['locked'] == 'Y' and l['method'] not in edit_chain and l['expand'] not in ('UNRESOLVED', '', 'ALL') and (l['method'], l.get('guard', '')) in bind_guards:
                    for c in [c for c in l['columns'].split(';') if c and c.upper() != 'CHK']:   # 행 선택용 CHK 는 잠겨 있어도 CellClick 처리기가 값을 뒤집는다(선택 가능) — 편집 기대에서 뺀다
                        e = ent(c); e['existing_rules'] += [{'g': (_div_only.get((l['method'], l['line'], l['raw']), {}).get(c) or '') if div else '', 'lock': 'Y', 'ref': f"{l['method']}:{l['line']} 조회 결과 바인딩 블록의 잠금 · EditButton 해제 없음"}]
                        e['ref'] = (e['ref'] + ' | ' if e['ref'] else '') + f"기존행 {fbase(l)}:{l['line']} {l['api']}(조회 후 잠금)"
        for l in new_locks:
            for c in [c for c in l['columns'].split(';') if c]:
                e = ent(c); e['new_rules'] += rules_c(l, c); e['ref'] = (e['ref'] + ' | ' if e['ref'] else '') + f"신규행 {fbase(l)}:{l['line']} {l['api']}"
        # 접기: 규칙이 전부 무조건이면 마지막 규칙의 상태 · 조건 규칙이 하나라도 있으면 COND(JSON) · RAW 만 있으면 COND 이되 평가 불가 표식
        for c, e in exp.items():
            for k, rk, ck in (('existing_row', 'existing_rules', 'existing_cond'), ('new_row', 'new_rules', 'new_rules_cond')):
                rs = e[rk] = crud_fold(e[rk], k == 'new_row')  # T755
                # T758(DMF0021 TEAM_INCHARGE · DMF0020 DEPT_NAME_KO): AS-IS 메타 칸 순서에 없는 칸은 근사 범위(LOOP~) 잠금에 들어가는지 정할 수 없음(T758 로 새로 근사한 문장만. 그 전부터 근사인 문장은 종전 값)
                if c not in order and not c.startswith('<') and e[k] != 'NONE' and any(l['expand'] == 'LOOP~' and int(l['line'] or 0) in approx_lines for l in (edit_locks if k == 'existing_row' else new_locks)):
                    e[k] = 'UNKNOWN'
                    e['existing_cond' if k == 'existing_row' else 'new_row_cond'] = 'AS-IS 메타 칸 순서에 없는 칸(근사 범위 잠금 포함 여부 미확인)'
                    continue
                # 2026-11-26 T682: 기본 상태만 모르는 UNKNOWN(해석 못 한 잠금 문장은 없음)이고 이 칸의 마지막 규칙이 조건 없는 문장이면
                #   기본 상태와 관계없이 그 문장이 최종 상태다(DMF0082 InsertRow:2751 편집 칸 9개 해제 · 화면 자체 Insert 가 신규 행을 풀지 않아 기본은 미확인)
                if e[k] == 'UNKNOWN' and rs and not rs[-1]['g'] and not (unres_new if k == 'new_row' else unres_edit):
                    e[k] = 'N' if rs[-1]['lock'] == 'Y' else 'Y'
                    e[ck if ck != 'new_rules_cond' else 'new_row_cond'] = f"{'잠금' if rs[-1]['lock'] == 'Y' else '해제'} ({rs[-1]['ref']}) · 마지막 문장이 조건 없음(기본 상태 미확인과 무관)"
                    continue
                if e[k] == 'UNKNOWN' or not rs:
                    if e[k] != 'UNKNOWN' and not rs: e[ck if ck != 'new_rules_cond' else 'new_row_cond'] = ''
                    continue
                if all(not r['g'] for r in rs):
                    e[k] = 'N' if rs[-1]['lock'] == 'Y' else 'Y'
                    e[ck if ck != 'new_rules_cond' else 'new_row_cond'] = ' | '.join(f"{'잠금' if r['lock'] == 'Y' else '해제'} ({r['ref']})" for r in rs)
                else:
                    e[k] = 'COND'
                    e[ck if ck != 'new_rules_cond' else 'new_row_cond'] = 'RULES:' + json.dumps(rs, ensure_ascii=False)
        return exp

    _sname = lambda t: t.strip('"') if t.startswith('"') else (R.const_value(t) or '').strip('"')
    _sidx = sheet_index_values(src_lines, _sname, asis_enum) if src_lines else {}

    def on_sheet(l, S):
        """T755: 시트 번호로 정해지는 구분 속성 원자(RAW(_division_type == 0))를 시트 S 기준으로 접은 잠금 문장 · 성립 안 하면 None"""
        if not _sidx or 'RAW(' not in (l['cond'] or ''):
            return l
        c_ = spec_sheet(l['cond'], None, sheet_value_atom(_sidx, S))
        return None if c_ == 'FALSE' else dict(l, cond=c_)
    _ml = [z for z in (on_sheet(l, main_sheet) for l in locks) if z]
    exp = build_exp(_ml, ctl_dyn=len({l.get('control') for l in locks if l.get('control')}) == 1)  # T809 잠금 컨트롤 1개인 화면만
    controls = sorted({l.get('control', '') for l in locks if l.get('control')})
    # 헬퍼 매개변수 이름 컨트롤(SetLockSumColumn(SpreadInfo spreadInfo) 류)은 필드 컨트롤의 별칭 — 가장 많이 쓰인 필드 컨트롤로 합친다(2026-10-31 SCP0096 'spreadInfo' 가 별도 컨트롤로 갈라져 UNKNOWN)
    _GENERIC_CTL = re.compile(r'^(spreadInfo|spread|si|sp|fps|fpSpread|spd|grid|sheet)$', re.I)
    _cnt = {}
    for l in locks:
        c0 = l.get('control') or ''
        if c0 and not _GENERIC_CTL.match(c0): _cnt[c0] = _cnt.get(c0, 0) + 1
    if _cnt:
        _main_ctl = max(_cnt, key=_cnt.get)
        for l in locks:
            if l.get('control') and _GENERIC_CTL.match(l['control']): l['control'] = _main_ctl
        controls = {l['control'] for l in locks if l.get('control')}
    exp_ctl = {ctl: build_exp([l for l in [z for z in (on_sheet(l, main_sheet) for l in locks) if z] if l.get('control') == ctl]) for ctl in controls} if len(controls) > 1 else {}
    out2 = os.path.join(sdir, 'edit_expect.csv')
    bounds = set()
    for l in locks:
        cs = [c for c in l['columns'].split(';') if c]
        if cs:
            cs = _div_base.get((l['method'], l['line'], l['raw']), cs)  # T763: ambiguous 표시는 종전 범위 경계 그대로
        if l['expand'] == 'RANGE' and cs:
            bounds.update({sort_no.get(cs[0]), sort_no.get(cs[-1])})
    with open(out2, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['column', 'asis_visible', 'new_row', 'existing_row', 'new_row_cond', 'existing_cond', 'ambiguous', 'ref', 'control', 'sheet'])
        w.writeheader()
        for ctl, ex in [('', exp)] + sorted(exp_ctl.items()):
            # T763 → 2026-12-03 VMO 20261201083438_SELF: 사업부별 전개로 새로 생긴 동적 칸 행도 쓴다(DMF0044 EditButton:337, 359 잠금 = 동적 칸 · 50 → 51행). 종전 dyn_old 조건은 그 행을 뺐음
            for c in order + [k for k in ex if k not in order]:
                r = {k: v for k, v in ex[c].items() if k in ('column', 'new_row', 'existing_row', 'new_row_cond', 'existing_cond', 'ref')}
                r['asis_visible'] = visible.get(c, '')
                r['control'] = ctl
                r['sheet'] = main_sheet  # 잠금 규칙이 해석된 시트(메타 컬럼 순서의 원천) — 다른 시트의 같은 이름 컬럼에는 적용하지 않는다(2026-10-31 SCP0041 Osp Stock.QTY ← Pack Hold 규칙)
                peers = [o for o in order if o != c and sort_no.get(o) == sort_no.get(c)]
                r['ambiguous'] = f"정렬번호 {sort_no.get(c)} 동률({','.join(peers)}) — 범위 경계 포함 여부 확정 불가" if peers and sort_no.get(c) in bounds else ''
                w.writerow(r)
    # 2026-11-26 T658(사용자 '다중 시트 편집 기대도 시트별로 보완'): 편집 기대가 메인 시트 1개만 있어 다중 시트 화면 10개의 다른 시트 칸 D1 455행이
    #   'AS-IS 편집 기대 없음' 미검증으로 남았다(SSP0015 Hold stock·W/H stock 등). 메인 밖 시트마다 원문 근거로 기대를 만든다.
    #   시트 ↔ 잠금 컨트롤 = 원문 `AddSheet(spdX, 시트)` + `siY = GetSheetInfo(spdX.Name, …)`(못 이으면 그 시트는 만들지 않음)
    #   잠금 문장 = 그 컨트롤의 문장만 · 조건의 SHEET 원자는 그 시트 기준으로 접음(성립 안 하면 제외) · 칸 범위(ALL·RANGE)는 그 시트 메타 순서로 다시 전개
    #   Insert 대상 컨트롤이 이 시트 컨트롤이 아니면 신규행 시나리오 없음(NONE). 결과는 edit_expect_sheets.csv(소비처 = ledger.py ee_for) — edit_expect.csv 는 그대로
    sheet_log = []
    _code = [l_.split('//')[0] for l_ in src_lines]
    _spd_of_sheet, _si_of_spd = {}, {}
    for l_ in _code:
        for ma in re.finditer(r'\bAddSheet\(\s*(\w+)\s*,\s*([\w.]+|"[^"]*")', l_):
            sv = ma.group(2) if ma.group(2).startswith('"') else (R.const_value(ma.group(2)) or '')
            if sv.startswith('"'):
                _spd_of_sheet.setdefault(_nrm_sheet(sv.strip('"')), set()).add(ma.group(1))
        for ma in re.finditer(r'\b(\w+)\s*=\s*(?:this\.)?GetSheetInfo\(\s*(\w+)\.Name\b', l_):
            _si_of_spd.setdefault(ma.group(2), set()).add(ma.group(1))
    _ins_ctl = {x['target'].split('.')[0] for x in acts if x['method'] in insert_chain and x['class'] == main_cls and RX_FW_INSERT.search(x['target'] or '')}
    _keep = (order, sort_no, visible)
    with open(os.path.join(sdir, 'edit_expect_sheets.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['column', 'asis_visible', 'new_row', 'existing_row', 'new_row_cond', 'existing_cond', 'ambiguous', 'ref', 'control', 'sheet'])
        w.writeheader()
        for S in sorted(sheets):
            if _nrm_sheet(S) == _nrm_sheet(main_sheet):
                continue
            ctls = {si for spd in _spd_of_sheet.get(_nrm_sheet(S), set()) for si in _si_of_spd.get(spd, set())}
            if not ctls and len(popup_rows.get(S, {})) == 1:
                oc_, rows_ = next(iter(popup_rows[S].items()))
                w.writerows(rows_)
                sheet_log.append(f'{S}: {len(rows_)}칸 · 선택 팝업 클래스 {oc_}(T755)')
                continue
            if not ctls:
                sheet_log.append(f'{S}: 시트 ↔ 잠금 컨트롤 대응 없음(AddSheet·GetSheetInfo) — 만들지 않음')
                continue
            ms2 = sorted(sheets[S], key=lambda m: float(m.get('SORT_ORDER_NO') or 0))
            order = [m['COLUMN_NAME'].upper() for m in ms2]
            sort_no = {m['COLUMN_NAME'].upper(): m.get('SORT_ORDER_NO') for m in ms2}
            visible = {m['COLUMN_NAME'].upper(): m.get('VISIBLE_FLAG', 'Y') for m in ms2}
            locks_s = []
            for l in locks:
                if l.get('control') not in ctls:
                    continue
                l = on_sheet(l, S)  # T755
                if l is None:
                    continue
                c2 = spec_sheet(l['cond'], S)
                if c2 == 'FALSE':
                    continue
                l2 = dict(l, cond=c2)
                if l['locked'] == 'EXPR' and l['lock_expr']:
                    le2 = spec_sheet(l['lock_expr'], S)
                    if le2 == '':
                        l2['locked'], l2['lock_expr'] = 'Y', ''
                    elif le2 == 'FALSE':
                        l2['locked'], l2['lock_expr'] = 'N', ''
                    else:
                        l2['lock_expr'] = le2
                src_ = lock_src.get((l['method'], l['line'], l['raw']))
                if src_ and l['expand'] not in ('DYNAMIC', 'NOOP'):  # T683 NOOP 은 칸을 다시 정하지 않는다
                    R.control = l['control']; R.line = int(l['line'] or 0); R.cur_locked = l['locked']
                    cs2, how2 = expand(src_[0], src_[1], api_hint=src_[2])
                    l2['columns'], l2['expand'] = ';'.join(cs2), how2
                locks_s.append(l2)
            ins = None
            if has_insert_button and not insert_noop and not (_ins_ctl & ctls):
                ins = ('NONE', f"AS-IS InsertButton 경로 Insert 대상({','.join(sorted(_ins_ctl)) or '없음'})이 이 시트 컨트롤({','.join(sorted(ctls))})이 아님(신규행 시나리오 없음)")
            ex_s = build_exp(locks_s, ins, div=False)
            bnd = set()
            for l in locks_s:
                cs = [c for c in l['columns'].split(';') if c]
                if l['expand'] == 'RANGE' and cs:
                    bnd.update({sort_no.get(cs[0]), sort_no.get(cs[-1])})
            for c in order + [k for k in ex_s if k not in order]:
                r = {k: v for k, v in ex_s[c].items() if k in ('column', 'new_row', 'existing_row', 'new_row_cond', 'existing_cond', 'ref')}
                r['asis_visible'] = visible.get(c, ''); r['control'] = ''; r['sheet'] = S
                peers = [o for o in order if o != c and sort_no.get(o) == sort_no.get(c)]
                r['ambiguous'] = f"정렬번호 {sort_no.get(c)} 동률({','.join(peers)}) — 범위 경계 포함 여부 확정 불가" if peers and sort_no.get(c) in bnd else ''
                w.writerow(r)
            sheet_log.append(f"{S}: {len(order)}칸 · 컨트롤 {','.join(sorted(ctls))} · 잠금 문장 {len(locks_s)}")
    order, sort_no, visible = _keep
    # 2026-11-18 SCP0111 H2 SetBGColor2 미검증: 조건부 배경색 문장도 잠금과 같은 가드 정규형으로 전개 → color_rules.csv(E2E _trace 'H2 조건부 배경색' 이 행 값·계정 그룹·Division 으로 계산해 대조)
    #   색 인자가 변수면 같은 메서드에서 문장 앞 마지막 대입 묶음을 읽는다 — 'if (… IsEditMode …)' 쪽 대입 = 편집 모드 색(TO-BE 는 상시 편집 모드 · CR-084/093), else 쪽 = 조회 모드 색
    color_rows = []
    rx_col = re.compile(r'Color\.FromArgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)|Color\.(\w+)')
    for x in sorted((x for x in acts if x['kind'] == 'GRID_STYLE' and x['class'] == main_cls and re.search(r'\.(SetBGColor2?|SetBackColor|SetCellColor)$', x['target'] or '')), key=lambda x: int(x['line'] or 0)):
        key = (x['class'], x['method']); ln0 = int(x['line'] or 0); R.control = x['target'].split('.')[0]; R.line = ln0
        _args = [a_.strip() for a_ in Resolver._split(x['value'].strip()[1:-1] if x['value'].strip().startswith('(') else x['value'], ',')]
        carg = _args[-1] if _args else ''
        edit_c = view_c = ''
        m0 = rx_col.search(carg)
        if m0:
            edit_c = view_c = (f'rgb({m0.group(1)},{m0.group(2)},{m0.group(3)})' if m0.group(1) else m0.group(4))
        elif re.fullmatch(r'\w+', carg):
            mode = ''
            for i, ln in R.method_lines(key):
                if i >= ln0: break
                kw, ctext = R._cond_text(i)
                if kw in ('if', 'else if'): mode = 'edit' if re.search(r'IsEditMode\s*(==\s*true)?\s*$', ctext) else ('view' if re.search(r'IsEditMode\s*==\s*false|!\s*[\w.]*IsEditMode', ctext) else '')
                elif re.match(r'\s*(\}\s*)?else\b(?!\s+if)', ln): mode = {'edit': 'view', 'view': 'edit'}.get(mode, '')
                ma = re.search(r'\b' + re.escape(carg) + r'\s*=(?!=)\s*([^;]+);', ln)
                if ma:
                    mc = rx_col.search(ma.group(1)); cv = (f'rgb({mc.group(1)},{mc.group(2)},{mc.group(3)})' if mc and mc.group(1) else (mc.group(4) if mc else f'RAW({ma.group(1).strip()[:40]})'))
                    if re.match(r'\s*\w+\s+' + re.escape(carg) + r'\s*=', ln): edit_c = view_c = cv  # 선언(기본값) — 뒤의 분기 대입이 덮는다
                    elif mode == 'edit': edit_c = cv
                    elif mode == 'view': view_c = cv
                    else: edit_c = view_c = cv
        cols, how = expand(key, x['value'], api_hint='SetBGColor')
        cond = R.guard(key, x['guard'], cols[0] if how == 'DYNAMIC' else '', line=ln0)
        cond = lookup_fix(key, cond, ln0)
        cond = with_flow(key, x, ln0, cond)  # T542: 앞선 continue·break 가드
        # 존재 검사 'V = DBUtils.Filter(T, "A = '" + v + "' AND B = 'lit'", …); if (V != null && V.Rows.Count > 0)' — T 가 조회 결과 전체(T = ds.Tables[0])면 EXISTS(A==COL(..) && B=="lit") 로 바꾼다(condeval EXISTS)
        for V in sorted(set(re.findall(r'RAW\((\w+) != null\)', cond))):
            if f'RAW({V}.Rows.Count > 0)' not in cond: continue
            dv = [d for d in R.var_defs(key, V) if d[0] < ln0]
            mf = re.match(r'DBUtils\.Filter\(\s*(\w+)\s*,\s*(.+?)\s*(?:,\s*true\s*)?\)$', dv[-1][1]) if dv else None
            if not mf or not any(re.search(r'\b(?:this\.)?' + re.escape(mf.group(1)) + r'\s*=\s*\w+\.Tables\[0\]', l_) for l_ in src_lines): continue
            txt = ''; ok_ = True
            for tok in [t_.strip() for t_ in Resolver._split(mf.group(2), '+')]:
                if re.fullmatch(r'"[^"]*"', tok): txt += tok[1:-1]
                elif re.fullmatch(r'\w+', tok):
                    e_ = R.expr(key, f'{tok} == "__Z__"', '')
                    mc_ = re.match(r'^(COL\(\w+\))=="__Z__"$', e_ or '')
                    if not mc_: ok_ = False; break
                    txt += '\x00' + mc_.group(1) + '\x00'
                else: ok_ = False; break
            cls_ = [re.match(r"^\s*(\w+)\s*=\s*'(?:\x00(COL\(\w+\))\x00|([^'\x00]*))'\s*$", c_) for c_ in re.split(r'\s+AND\s+', txt.strip(), flags=re.I)] if ok_ else []
            if not cls_ or not all(cls_): continue
            ex_ = 'EXISTS(' + ' && '.join(f'{c_.group(1)}=={c_.group(2)}' if c_.group(2) else f'{c_.group(1)}=="{c_.group(3)}"' for c_ in cls_) + ')'
            cond = cond.replace(f'RAW({V} != null) && RAW({V}.Rows.Count > 0)', ex_)
        color_rows.append({'method': x['method'], 'line': x['line'], 'api': x['target'].split('.')[-1], 'columns': ';'.join(cols), 'expand': how, 'color_edit': edit_c, 'color_view': view_c,
                           'cond': cond, 'ref': f"{fbase({'method': x['method'], 'line': x['line']})}:{x['line']}", 'raw': x['raw'][:300]})
    # T566(2026-11-25 SCP0005 FACT 색 규칙 1행): 셀 속성 대입 `Cells[iRow, iCol].BackColor = colorLink;`(cs:569, switch(GetColumnTag(iCol)) case "ROUTE_ID" 안 · colorLink = Color.Yellow cs:71)
    #   를 SetBGColor 계열만 읽어 기록하지 않았다. 열 인자가 GetColumnIndex(Def.X) 면 X, 루프 변수면 그 변수의 태그(GetColumnTag·Columns[v].Tag)를 고르는 switch case / if == 리터럴이 칸이다.
    #   칸을 고르는 가드 절은 조건에서 뺀다(행 조건 아님). 색 변수는 메서드 안 앞선 대입 → 파일 전체 대입(값이 하나일 때만) 순서로 푼다. 칸을 못 정하면 기록하지 않는다(추측 금지)
    rx_bc = re.compile(r'\.Cells\[\s*[^,\]]+,\s*(.+?)\s*\]\.BackColor$')
    for x in sorted((x for x in acts if x['kind'] == 'GRID_SET' and x['class'] == main_cls and rx_bc.search(x['target'] or '')), key=lambda x: int(x['line'] or 0)):
        key = (x['class'], x['method']); ln0 = int(x['line'] or 0); R.control = x['target'].split('.')[0]; R.line = ln0
        cexpr = rx_bc.search(x['target']).group(1)
        segs = [g_.strip() for g_ in (x['guard'] or '').split('▸') if g_.strip()]
        mcol = re.search(r'GetColumnIndex\(\s*(?:' + r'\w+\.)?"?(\w+)"?\s*\)', cexpr)
        cols_bc = [R.defcol(mcol.group(1))] if mcol else []
        if not cols_bc and re.fullmatch(r'\w+', cexpr) and '…' not in (x['guard'] or ''):
            tagv = {cexpr}
            for _i, _ln in R.method_lines(key):
                if _i >= ln0: break
                ma_ = re.search(r'\b(\w+)\s*=\s*[\w.]*(?:GetColumnTag\(\s*' + re.escape(cexpr) + r'\s*\)|Columns\[\s*' + re.escape(cexpr) + r'\s*\]\.Tag)', _ln)
                if ma_: tagv.add(ma_.group(1))
            keep = []
            for g_ in segs:
                ms_ = re.match(r'switch\s*\(\s*(\w+)\s*\)\s*((?:case\s+"\w+"\s*:\s*)+)$', g_)
                mi_ = re.match(r'(?:if|else if)\s*\(\s*(\w+)\s*==\s*"(\w+)"\s*\)$', g_)
                if ms_ and ms_.group(1) in tagv: cols_bc += re.findall(r'case\s+"(\w+)"', ms_.group(2))
                elif mi_ and mi_.group(1) in tagv: cols_bc.append(mi_.group(2))
                else: keep.append(g_)
            segs = keep
        if not cols_bc:
            continue
        val = (x['value'] or '').strip(); cv = ''
        mc_ = rx_col.search(val)
        if mc_:
            cv = f'rgb({mc_.group(1)},{mc_.group(2)},{mc_.group(3)})' if mc_.group(1) else mc_.group(4)
        elif re.fullmatch(r'\w+', val):
            loc = [d for d in R.var_defs(key, val) if d[0] < ln0]
            defs_ = [loc[-1][1]] if loc else sorted({m_.group(1).strip() for l_ in src_lines for m_ in [re.search(r'\b' + re.escape(val) + r'\s*=(?!=)\s*([^;]+);', l_)] if m_})
            if len(defs_) == 1:
                mc_ = rx_col.search(defs_[0])
                cv = (f'rgb({mc_.group(1)},{mc_.group(2)},{mc_.group(3)})' if mc_.group(1) else mc_.group(4)) if mc_ else f'RAW({defs_[0][:40]})'
            else:
                cv = f'RAW({val})'
        cond = with_flow(key, x, ln0, lookup_fix(key, R.guard(key, ' ▸ '.join(segs), '', line=ln0), ln0))  # T542: 앞선 continue·break 가드
        color_rows.append({'method': x['method'], 'line': x['line'], 'api': 'BackColor', 'columns': ';'.join(c_.upper() for c_ in cols_bc), 'expand': 'ONE' if len(cols_bc) == 1 else 'LIST',
                           'color_edit': cv, 'color_view': cv, 'cond': cond, 'ref': f"{fbase({'method': x['method'], 'line': x['line']})}:{x['line']}", 'raw': (x['raw'] or '')[:300]})
    out3 = os.path.join(sdir, 'color_rules.csv')
    with open(out3, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['method', 'line', 'api', 'columns', 'expand', 'color_edit', 'color_view', 'cond', 'ref', 'raw'])
        w.writeheader(); w.writerows(color_rows)
    nres = sum(1 for l in locks if l['expand'] in ('UNRESOLVED', ''))
    print(f'{sid}: 잠금 규칙 {len(locks)}건(미해석 {nres}) → {out1}')
    print(f'  조건부 배경색 규칙 {len(color_rows)}건 → {out3}')
    # INLOOKUP 원자가 쓰는 공통 코드 값 — TO-BE LookupCommon 콤보 SQL(SCM_ADM_CMBO_SQL_M 'LookupCommon': CODE=SEGMENT1 · NAME=SEGMENT2 · VALID_YN='Y')과 같은 조건으로 읽는다
    if lookup_types:
        lk = {}
        try:
            sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))
            from dbconn import connect
            with connect('tobe') as cx:
                cur = cx.cursor()
                for t in sorted(lookup_types):
                    cur.execute("SELECT B.SEGMENT1, B.SEGMENT2 FROM SCM_ADM_LOOKUP_MASTER A JOIN SCM_ADM_LOOKUP_MASTER_DETAIL B ON A.LOOKUP_TYPE = B.LOOKUP_TYPE AND B.VALID_YN = 'Y' WHERE A.LOOKUP_TYPE = :t AND A.VALID_YN = 'Y' ORDER BY B.DISPLAY_SEQ", t=t)
                    rs = cur.fetchall()
                    lk[t] = {'CODE': [str(r[0] or '').strip() for r in rs], 'NAME': [str(r[1] or '').strip() for r in rs]}
        except Exception as e:  # noqa: BLE001 — DB 접속 실패는 값 없음(INLOOKUP 평가 불가 = 미검증)으로 남긴다
            print(f'  [경고] 공통 코드 값 조회 실패({e}) — INLOOKUP 평가 불가')
        if lk:
            out4 = os.path.join(sdir, 'lookups.json')
            json.dump({'source': 'TO-BE SCM_ADM_LOOKUP_MASTER_DETAIL(LookupCommon: CODE=SEGMENT1 · NAME=SEGMENT2 · VALID_YN=Y)', 'types': lk}, open(out4, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            print('  공통 코드 ' + ', '.join(k + ' ' + str(len(v['NAME'])) + '건' for k, v in lk.items()) + f' → {out4}')
    print(f'  편집 기대 {len(exp)}컬럼 → {out2} (메인 시트 {main_sheet}, 클래스 {main_cls}, Insert 경로 .Insert {"있음" if insert_unlocks_row else "없음"}, 기존행 기본 {exp[order[0]]["existing_row"] if order and order[0] in exp else "-"})')
    if sheet_log:
        print(f'  시트별 편집 기대(메인 밖 {len(sheet_log)}시트) → edit_expect_sheets.csv: ' + ' | '.join(sheet_log))
    if R.unresolved:
        print('  평가 불가 원자(RAW): ' + ' · '.join(sorted(set(R.unresolved))[:8]))
    return 0


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        print('PASS' if c else 'FAIL', n); ok = ok and bool(c)
    A = 'SHEET=="Shipment Confirm Detail" && COL(SHIPMENT_STATUS)=="C"'
    chk('T658 다른 시트 조건 = 성립 안 함', spec_sheet(A, 'Hold stock') == 'FALSE')
    chk('VMO 20261128025848_SELF siMain.Insert2 = 신규 행 해제 호출', bool(RX_FW_INSERT.search('siMain.Insert2')))
    chk('VMO 20261128025848_SELF siMain.Insert = 신규 행 해제 호출', bool(RX_FW_INSERT.search('siMain.Insert')))
    chk('VMO 20261128025848_SELF siMain.InsertRow = 불일치', not RX_FW_INSERT.search('siMain.InsertRow'))
    _ad, _dp = merge_variant([{'line': '10'}, {'line': '20'}], [('C1', [{'line': '20', 'm': 'x'}, {'line': '30', 'm': 'y'}]), ('C2', [{'line': '30', 'm': 'z'}, {'line': '40', 'm': 'w'}])])
    import tempfile as _tf
    _td = _tf.mkdtemp(); os.makedirs(os.path.join(_td, 'Doc', 'e2e', 'specs'))
    _sp = os.path.join(_td, 'Doc', 'e2e', 'specs', '_trace.spec.ts')
    open(_sp, 'w', encoding='utf-8').write('// ' + SPEC_MARK + '\n')
    _one = consumer_file_aware(_td)
    open(_sp, 'a', encoding='utf-8').write('// ' + SPEC_MARK + '\n')
    chk('T688 시험 파일 표시 1곳 = 꺼짐 · 2곳 = 켬 · 파일 없음 = 꺼짐', _one is False and consumer_file_aware(_td) is True and consumer_file_aware(os.path.join(_td, 'x')) is False)
    chk('T689 가드 있고 항상 참 = TRUE · 가드 없음·SwitchLock = 빈 값 유지', [r['cond'] for r in cond_out([{'cond': '', 'guard': 'if (a)', 'api': 'LockRange'}, {'cond': '', 'guard': '', 'api': 'LockRange'}, {'cond': '', 'guard': 'if (b)', 'api': 'SwitchLock'}, {'cond': 'COL(X)==1', 'guard': 'if (c)', 'api': 'LockRange'}])] == ['TRUE', '', '', 'COL(X)==1'])
    chk('T688 file 빈 행 = 메인·앞 클래스와 줄 겹치면 뺌 · 나머지 variant=Y', [(r['line'], r['m'], r['variant']) for r in _ad] == [('30', 'y', 'Y'), ('40', 'w', 'Y')] and _dp == 2)
    _lr = lambda f, ln, c='siMain', raw='': {'file': f, 'line': ln, 'control': c, 'raw': raw or f'{f}:{ln}'}
    _vm = lambda m, *ex: (lambda x: ([(r['file'], r['line']) for r in x[0]], x[1]))(merge_variant(m, [(f'C{i}', e) for i, e in enumerate(ex)]))
    _M = [_lr('DMF0042_BizPlan', '1275'), _lr('DMF0042_BizPlan', '1279'), _lr('DMF0042_BizPlan', '577')]
    chk('T753 파일 다름 = 같은 줄이어도 유지(DMF0042 InsertRow:1275, 1279, EditButton:577)', _vm(_M, [_lr('DMF0042_1_BizPlan', x) for x in ('1275', '1279', '577')]) == ([('DMF0042_1_BizPlan', x) for x in ('1275', '1279', '577')], 0))
    chk('T753 네 값 같음 = 뺌(메인, 앞 클래스)', _vm(_M, [_lr('DMF0042_BizPlan', '577')], [_lr('B', '9')], [_lr('B', '9')]) == ([('B', '9')], 2))
    chk('T753 같은 파일 같은 줄, 원문이나 컨트롤 다름 = 유지(T745)', _vm(_M, [_lr('DMF0042_BizPlan', '577', raw='다른 문장'), _lr('DMF0042_BizPlan', '1275', c='siExcept')]) == ([('DMF0042_BizPlan', '577'), ('DMF0042_BizPlan', '1275')], 0))
    chk('T753 한쪽 file 이 비면 줄 번호로 봄', _vm([_lr('', '5')], [_lr('A', '5')]) == ([], 1) and _vm([_lr('A', '5')], [_lr('', '5')]) == ([], 1))
    _fr = [{'file': 'P\\A - 복사본.cs', 'variant': 'shared', 'project': 'P\\P.csproj'}, {'file': 'P\\Pop.cs', 'variant': 'shared', 'project': 'P\\P.csproj'},
           {'file': 'P\\B.cs', 'variant': 'shared', 'project': 'P\\Q.csproj'}, {'file': 'F\\A.cs', 'variant': 'current', 'project': 'F\\A.csproj'}]
    _ac = [{'file': 'F\\A.cs', 'class': 'A'}, {'file': 'P\\A - 복사본.cs', 'class': 'A'}, {'file': 'P\\Pop.cs', 'class': 'Pop'}, {'file': 'P\\B.cs', 'class': 'A'}]
    _kept, _dr = copy_drop(_ac, 'A', {'F\\A.cs'}, _fr, compiled=lambda pj, fn: None if pj.endswith('Q.csproj') else fn.endswith('Pop.cs'))
    chk('T696 csproj 에 없는 같은 클래스 사본만 뺌 · 다른 클래스·csproj 못 읽음은 유지', _dr == {'P\\A - 복사본.cs'} and [x['file'] for x in _kept] == ['F\\A.cs', 'P\\Pop.cs', 'P\\B.cs'])
    chk('T696 실제 csproj = DMF0021 본체 Compile 있음 · 복사본 없음(AS-IS 소스 없으면 건너뜀)', not _src_path('06.UIL\\GSCM.DM.Plan.UIL\\GSCM.DM.Plan.UIL.csproj') or csproj_compiles('06.UIL\\GSCM.DM.Plan.UIL\\GSCM.DM.Plan.UIL.csproj', '06.UIL\\GSCM.DM.Plan.UIL\\DMF0021_SalesPlan.cs') is True and csproj_compiles('06.UIL\\GSCM.DM.Plan.UIL\\GSCM.DM.Plan.UIL.csproj', '06.UIL\\GSCM.DM.Plan.UIL\\DMF0021_SalesPlan - 복사본.cs') is False)
    chk('T658 같은 시트 조건 = SHEET 원자만 빠짐', spec_sheet(A, 'Shipment Confirm Detail') == 'COL(SHIPMENT_STATUS)=="C"')
    B = '!(SHEET=="Shipment Confirm Detail") && SHEET=="Stock Detail" && (COL(A)=="D" || COL(B)=="-")'
    chk('T658 else 분기(부정) + 같은 시트', spec_sheet(B, 'Stock Detail') == 'COL(A)=="D" || COL(B)=="-"')
    chk('T658 else 분기 + 다른 시트', spec_sheet(B, 'Hold stock') == 'FALSE')
    chk('T658 SHEET 없는 조건 = 그대로', spec_sheet('COL(X)=="Y" && GROUP=="A"', 'S') == 'COL(X)=="Y" && GROUP=="A"')
    chk('T658 빈 조건 = 항상', spec_sheet('', 'S') == '')
    chk('T658 != 원자', spec_sheet('SHEET!="Hold stock"', 'Hold stock') == 'FALSE' and spec_sheet('SHEET!="Hold stock"', 'W/H stock') == '')
    chk('T658 || 한쪽 성립 = 항상', spec_sheet('SHEET=="A" || COL(X)=="1"', 'A') == '')
    chk('T658 시트 이름 공백·기호 무시', spec_sheet('SHEET=="W/H stock"', 'W/H Stock') == '')
    # T678: 중괄호 없는 if 의 else · 여러 줄 조건 if 의 else → 짝 if 조건
    src = ['void M()', '{', '    for (int iCol = 0; iCol < 9; iCol++)', '    {',
           '        if (a == "1")', '        {', '            if (b == "2")', '                X(1);', '            else', '            {',
           '                Y(2);', '            }', '        }', '        if ((c == "3")', '            && d == "4"', '            )', '        {',
           '            Z(3);', '        }', '        else', '        {', '            W(4);', '        }', '    }', '}']
    R_ = Resolver(src, {('C', 'M'): (1, len(src))}, [])
    g11 = R_.source_guard(('C', 'M'), 11)
    chk('T678 중괄호 없는 if 의 else = 그 if 조건', g11.endswith('if (a == "1") ▸ else of (b == "2")') if '▸' in g11 else g11.endswith('else of (b == "2")'))
    g22 = R_.source_guard(('C', 'M'), 22)
    chk('T678 여러 줄 조건 if 의 else = 조건 전체', 'else of ((c == "3") && d == "4")' in g22 and 'RAW(?)' not in g22)
    # VMO 20261201181728_SELF: full_guard = actions.csv 조각 구조를 두고 잘린 조각만 원문 조건으로 채움
    chk('full_guard T678 표본: 중괄호 없는 if 의 else 잘린 조각 = 그 if 조건',
        R_.full_guard(('C', 'M'), 'for (iCol < 9) ▸ if (a == "1") ▸ else of (b == …)', 11) == 'for (iCol < 9) ▸ if (a == "1") ▸ else of (b == "2")')
    chk('full_guard T678 표본: 여러 줄 조건 else 잘린 조각 = 조건 전체',
        R_.full_guard(('C', 'M'), 'for (iCol < 9) ▸ else of ((c == "3") && d…)', 22) == 'for (iCol < 9) ▸ else of ((c == "3") && d == "4")')
    s42 = ['void InsertRow()', '{', '    if ((sMeasure == "BizPlanPrice_Cur") || (sMeasure == "SalesAmt_USD"))', '    {', '        X();', '    }', '    else', '    {',
           '        for (int iCol = 0; iCol <= n; iCol++)', '        {', '            if (cboBucketType.ControlValues == BucketType.Monthly)', '            {',
           '                if (siMain.GetColumnTag(iCol).IndexOf("M_") != 0)', '                    siMain.LockRange(iRowNo, iCol, iRowNo, iCol, true);', '            }',
           '            else if (cboBucketType.ControlValues == BucketType.Yearly)', '            {', '                if (siMain.GetColumnTag(iCol).IndexOf("Y_") != 0)',
           '                    siMain.LockRange(iRowNo, iCol, iRowNo, iCol, true);', '            }', '            if (iCol >= 1)', '            {',
           '                if (iThisYear > iValue)', '                    siMain.LockRange(iRowNo, iCol, iRowNo, iCol, true);', '            }', '        }', '    }', '}']
    R42 = Resolver(s42, {('C', 'InsertRow'): (1, len(s42))}, []); k42 = ('C', 'InsertRow')
    EL42, FL42 = 'else of ((sMeasure == "BizPlanPrice_Cur") || (sMeas…)', 'else of ((sMeasure == "BizPlanPrice_Cur") || (sMeasure == "SalesAmt_USD"))'
    p14 = EL42 + ' ▸ for (iCol <= n) ▸ if (cboBucketType.ControlValues == BucketType.Monthly) ▸ if (siMain.GetColumnTag(iCol).IndexOf("M_") != 0)'
    p19 = EL42 + ' ▸ for (iCol <= n) ▸ else of (cboBucketType.ControlValues == BucketType.Monthly) ▸ if (cboBucketType.ControlValues == BucketType.Yearly) ▸ if (siMain.GetColumnTag(iCol).IndexOf("Y_") != 0)'
    p24 = EL42 + ' ▸ for (iCol <= n) ▸ if (iCol >= 1) ▸ if (iThisYear > iValue)'
    chk('full_guard DMF0042_3 InsertRow:1410 표본: 잘린 else of 만 채움 · 중괄호 없는 if 조각 유지 → !(SELF~"^M_")',
        R42.full_guard(k42, p14, 14) == p14.replace(EL42, FL42) and R42.guard(k42, p14, line=14).endswith('!(SELF~"^M_")'))
    chk('full_guard DMF0042_3 InsertRow:1446 표본: else if 앞 갈래 부정 · 중괄호 없는 if 유지 → !(SELF~"^Y_")',
        R42.full_guard(k42, p19, 19) == p19.replace(EL42, FL42) and R42.guard(k42, p19, line=19).endswith('!(SELF~"^Y_")'))
    chk('full_guard DMF0042_3 InsertRow:1470 표본: 기간 비교 조각 유지 → RAW(iThisYear > iValue)', R42.guard(k42, p24, line=24).endswith('RAW(iThisYear > iValue)'))
    chk('full_guard 대조(종전 결함 재현): source_guard 는 중괄호 없는 if, else if 앞 갈래 부정을 잃음',
        'IndexOf("M_")' not in R42.source_guard(k42, 14) and 'iThisYear' not in R42.source_guard(k42, 24) and 'else of (cboBucketType.ControlValues == BucketType.Monthly)' not in R42.source_guard(k42, 19))
    s44 = ['void EditButton()', '{', '    if (siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString() == "LOC")', '    {', '        A();', '    }',
           '    else if (siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString().IndexOf("RTF") >= 0',
           '        || siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString() == "Business_Plan")', '    {', '        B();', '    }', '    else', '    {',
           '        if (sDivision == "40" && siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.EDIT_FLAG3)).ToString() == "Y")', '        {',
           '            siMain.LockRange(iRow, 0, iRow, siMain.GetMaxColumnIndex(), true);', '        }', '        else',
           '            siMain.LockRange(iRow, 0, iRow, 1, true);', '    }', '}']
    R44 = Resolver(s44, {('C', 'EditButton'): (1, len(s44))}, []); k44 = ('C', 'EditButton')
    LOC44 = 'else of (siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString() == "LOC")'
    RTF44 = 'siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString().IndexOf("RTF") >= 0 || siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString() == "Business_Plan"'
    p16 = LOC44 + ' ▸ else of (siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString().IndexOf("RTF") >= 0 || siMain.GetValue(iRow,…) ▸ if (sDivision == "40" && siMain.GetValue(iRow, siMain.GetCol…)'
    g16 = R44.full_guard(k44, p16, 16)
    chk('full_guard DMF0044 EditButton:358·359 표본: 앞 갈래 부정(LOC) 유지 · 잘린 RTF 조각 = 여러 줄 조건 전체',
        g16.split(' ▸ ')[:2] == [LOC44, f'else of ({RTF44})'] and len(g16.split(' ▸ ')) == 3 and '…' not in g16)
    chk('full_guard DMF0044 EditButton:358 표본: 정규형에 !(COL(MEASURE)=="LOC")', '!(COL(MEASURE)=="LOC")' in R44.guard(k44, p16, line=16) and 'LOC' not in R44.source_guard(k44, 16))
    p19b = LOC44 + ' ▸ else of (siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString().IndexOf("RTF") >= 0 || siMain.GetValue(iRow,…) ▸ else of (sDivision == "40" && siMain.GetValue(iRow, siMain.GetCol…)'
    chk('full_guard DMF0005 EditButton:806 표본: 중괄호 없는 else 의 잘린 조각 = 짝 if 조건(else of 유지)',
        R44.full_guard(k44, p19b, 19).endswith('else of (sDivision == "40" && siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.EDIT_FLAG3)).ToString() == "Y")')
        and R44.guard(k44, p19b, line=19).endswith('!(RAW(sDivision == "40") && COL(EDIT_FLAG3)=="Y")'))
    s21 = ['void EditButton()', '{', '    if (a == 1 && bAuth == true)', '    {', '        siMain.LockRange(i, j, i, k, true);', '    }', '}']
    R21 = Resolver(s21, {('C', 'EditButton'): (1, len(s21))}, [])
    chk('full_guard DMF0021 EditButton:1096 표본: 끝 조각 else of (IsEditMode) 와 조각 수 유지',
        R21.full_guard(('C', 'EditButton'), 'if (a == 1 && bA…) ▸ else of (IsEditMode)', 5) == 'if (a == 1 && bAuth == true) ▸ else of (IsEditMode)')
    s03 = ['void M()', '{', '    if (x == 1 && y == 2)', '    {', '        A();', '    }', '    if (x == 1 && y == 3)', '    {', '        siMain.LockColumn(0, 0, true);', '    }',
           '    siMain.LockColumn(1, 1, true);', '}']
    R03 = Resolver(s03, {('C', 'M'): (1, len(s03))}, [])
    chk('full_guard 후보 2개(DMF0003 spdMain_ComboSelChange:3573 유형) = 그 줄을 감싸는 조건 쪽', R03.full_guard(('C', 'M'), 'if (x == 1 && y…)', 9) == 'if (x == 1 && y == 3)')
    chk('full_guard 대조: 후보 2개이고 감싸는 조건 없음 · 앞부분 같은 조건 없음 = 잘린 채 둠 · 잘리지 않은 가드 = 그대로',
        R03.full_guard(('C', 'M'), 'if (x == 1 && y…)', 11) == 'if (x == 1 && y…)' and R03.full_guard(('C', 'M'), 'if (zz == 1…)', 9) == 'if (zz == 1…)'
        and R03.full_guard(('C', 'M'), 'if (x == 1 && y == 3)', 9) == 'if (x == 1 && y == 3)')
    # T679: IndexOf 접두·포함 검사
    chk('T679 태그 IndexOf != 0 = 접두 아님', R_.atom(('C', 'M'), 'siMain.GetColumnTag(iCol).IndexOf("M_") != 0') == '!(SELF~"^M_")')
    chk('T679 태그 IndexOf != -1 = 포함', R_.atom(('C', 'M'), 'siMain.GetColumnTag(iCol).IndexOf("W_") != -1') == 'SELF~"W_"')
    # T724: 칸 값 ToUpper() 비교(DMF0021_SalesPlan.cs:971)
    s724 = ['struct DefColumns {', 'public static string MEASURE = "MEASURE";', '}']
    R724 = Resolver(s724, {('C', 'M'): (1, len(s724))}, [])
    v724 = 'siMain.GetValue(i, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString().ToUpper()'
    x724 = 'COL(MEASURE)~"^[Rr][Tt][Ff]_[Ss][Yy][Ss]_[Rr][Pp]$"'
    chk('T724 칸 값 ToUpper() == 대문자 상수 = 대소문자 무시 일치 · != 는 부정',
        R724.atom(('C', 'M'), v724 + ' == "RTF_SYS_RP"') == x724 and R724.atom(('C', 'M'), v724 + ' != "RTF_SYS_RP"') == f'!({x724})')
    chk('T724 비교 값에 소문자 = 거짓 · != 는 참', R724.atom(('C', 'M'), v724 + ' == "Rtf"') == 'FALSE' and R724.atom(('C', 'M'), v724 + ' != "Rtf"') == 'TRUE')
    chk('T724 대조: 칸 값이 아닌 좌변 = RAW 유지', R724.atom(('C', 'M'), 'popItem.ItemClassName.ToUpper() == "X"').startswith('RAW('))
    # T831(VMO 20261202064323_SELF · DMF0043_Contribute_Main.cs:193, 294): 체크박스 값 비교 = 조회 파라미터 값 비교
    def a831(extra, cond='usrHis.Checked == false'):
        s_ = ['void M()', '{', '    if (' + cond + ')', '    {', '        siMain.LockColumn(0, 1, true);', '    }'] + extra + ['}']
        return Resolver(s_, {('C', 'M'): (1, len(s_))}, []).atom(('C', 'M'), cond)
    P831 = '    request.Parameters["p_his"] = (usrHis.Checked == true) ? "Y" : "N";'
    chk('T831 대입 1종: == false = SRCH(his)=="N" · == true = SRCH(his)=="Y"',
        a831([P831]) == 'SRCH(his)=="N"' and a831([P831], 'usrHis.Checked == true') == 'SRCH(his)=="Y"' and a831([P831, P831]) == 'SRCH(his)=="N"')
    chk('T831 대조: 대입 없음 · 2종 · 주석 줄 · 다른 컨트롤 · 삼항 모양 다름 = RAW 유지', all(x.startswith('RAW(') for x in (
        a831([]), a831([P831, P831.replace('p_his', 'p_his2')]), a831(['    //' + P831.strip()]),
        a831([P831.replace('usrHis', 'usrOther')]), a831([P831, '    request.Parameters["p_x"] = usrHis.Checked ? "1" : "0";']),
        a831([P831.replace('(usrHis.Checked == true)', '(usrHis.Checked == false)')]))))
    # T725: 같은 값 X != "" || X != null(DMF0006_CustomerModelMapping.cs:1067)
    chk('T725 같은 값 != "" || != null = 참', R_.expr(('C', 'M'), 'popItem.ItemID != "" || popItem.ItemID != null') == 'TRUE')
    chk('T725 대조: 다른 값 = RAW 유지', 'RAW(' in R_.expr(('C', 'M'), 'a.X != "" || b.X != null'))
    chk('T725 대조: && = RAW 유지', 'RAW(' in R_.expr(('C', 'M'), 'a.X != "" && a.X != null'))
    # VMO 20261202064324_SELF: switch (칸 값 변수) case(DMF0082_FcstNPrice_Mgmt.cs:9211, 9218, 9258)
    GV_ = 'siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString()'
    def sw_(g, asg=None, extra=()):
        asg = ['        sM = ' + GV_ + ';'] if asg is None else asg
        s_ = ['void M()', '{', '    string sM = string.Empty;', '    for (iRow = 0; iRow <= iEnd; iRow++)', '    {'] + asg + list(extra) + ['        switch (sM)', '        {', '        }', '    }', '}']
        return Resolver(s_, {('C', 'M'): (1, len(s_))}, []).expr(('C', 'M'), g)
    chk('SWITCH case 1개 = COL(MEASURE)=="LOC"', sw_('switch (sM) case "LOC":') == 'COL(MEASURE)=="LOC"')
    chk('SWITCH case 3개 = OR · 가드 조각은 괄호', sw_('switch (sM) case "A": case "B": case "C":') == 'COL(MEASURE)=="A" || COL(MEASURE)=="B" || COL(MEASURE)=="C"'
        and Resolver(['void M()', '{', '    string sM = string.Empty;', '    sM = ' + GV_ + ';', '}'], {('C', 'M'): (1, 5)}, []).guard(('C', 'M'), 'for (iRow <= iEnd) ▸ switch (sM) case "A": case "B":') == '(COL(MEASURE)=="A" || COL(MEASURE)=="B")')
    r_sw = [sw_('switch (e.Type) case FarPoint.Win.Spread.Model.SheetDataModelEventType.CellsUpdated:'),
            sw_('switch (sM) case "A":', extra=['        sM = "X";']),
            sw_('switch (sM) case "A":', extra=['        Set(ref sM);']),
            sw_('switch (sM) case "A":', extra=['        Get(out sM);']),
            sw_('switch (sM) default:'),
            sw_('switch (sM) case "A": default:'),
            sw_('switch (sM) case "A":', asg=['        sM = ' + GV_ + '.ToUpper();']),
            sw_('switch (sM) case "A":', asg=['        sM = cboX.ControlValues;']),
            sw_('switch (sM) case "A":', asg=[])]
    chk('SWITCH 대조: e.Type · 대입 2종 · ref · out · default · ToUpper · 칸 값 아님 · 대입 없음 = RAW 유지', all(x_.startswith('RAW(') for x_ in r_sw) or print(r_sw))
    # T714: 같은 그리드 시트 이름 자기 비교
    chk('T714 같은 그리드 SheetName == ActiveSheet.SheetName = 참', R_.atom(('C', 'M'), 'siMain.SheetName == siMain.ActiveSheet.SheetName') == 'TRUE')
    chk('T714 같은 그리드 SheetName != ActiveSheet.SheetName = 거짓', R_.atom(('C', 'M'), 'siMain.SheetName != siMain.ActiveSheet.SheetName') == 'FALSE')
    chk('T714 다른 그리드 비교 = RAW 유지', 'RAW(' in R_.atom(('C', 'M'), 'siMain.SheetName == siSub.ActiveSheet.SheetName'))
    # T719: 활성 스프레드 이름 ↔ 시트 이름 상수(GetSheetInfo 바인딩 기준 · SCM0007)
    s719 = ['struct SpdSheet {', 'public static string siCategory = "Category";', 'public static string siSelReceiver = "Sel_Receiver";', '}',
            'siCategory = GetSheetInfo(Category.Name, 0);', 'siSelReceiver = GetSheetInfo(Sel_Receiver.Name, 0);']
    R719 = Resolver(s719, {('C', 'M'): (1, 6)}, [])
    R719.control = 'siCategory'
    chk('T719 잠그는 컨트롤 siCategory · fps.Name == SpdSheet.siCategory = 참', R719.atom(('C', 'M'), 'fps.Name == SpdSheet.siCategory') == 'TRUE')
    R719.control = 'siSelReceiver'
    chk('T719 잠그는 컨트롤 siSelReceiver · siCategory 비교 = 거짓 · siSelReceiver 비교 = 참(밑줄 차이)',
        R719.atom(('C', 'M'), 'fps.Name == SpdSheet.siCategory') == 'FALSE' and R719.atom(('C', 'M'), 'fps.Name == SpdSheet.siSelReceiver') == 'TRUE')
    # T721: 마지막 행 값 가드(DMF0020 FindData:1406 · DMF0021 :1592 · DMF0048 :735 원문 cond 세 건 같은 문자열)
    c720 = 'RAW(ds.Tables[0].Rows[ds.Tables[0].Rows.Count - 1]["MEASURE"].ToString() != "")'
    m720 = RX_DATA_EXISTS.fullmatch(c720)
    chk('T721 마지막 행 MEASURE 값 가드 = 매치 · 마지막 행 묶음', bool(m720) and m720.group(1) == 'ds' and m720.group(2) == '0' and m720.group(3) is not None)
    m720b = RX_DATA_EXISTS.fullmatch('RAW(ds.Tables[0].Rows.Count > 0)')
    chk('T721 대조: Rows.Count > 0 = 매치 · 마지막 행 묶음 아님(종전 T685)', bool(m720b) and m720b.group(3) is None)
    chk('T721 대조: 다른 표 마지막 행 · 첫 행 · 다른 비교 = 매치 안 됨',
        not RX_DATA_EXISTS.fullmatch('RAW(ds.Tables[0].Rows[ds.Tables[1].Rows.Count - 1]["MEASURE"].ToString() != "")')
        and not RX_DATA_EXISTS.fullmatch('RAW(ds.Tables[0].Rows[0]["MEASURE"].ToString() != "")')
        and not RX_DATA_EXISTS.fullmatch('RAW(ds.Tables[0].Rows[ds.Tables[0].Rows.Count - 1]["MEASURE"].ToString() == "")'))
    # T685 표본(VMO 20261201183138_SELF): 조회 결과 존재 가드 원자 · TRUE 로 접은 뒤 남는 원자(SSP0020 FindData_Main:297·307)
    m685 = [RX_DATA_EXISTS.fullmatch(s_) for s_ in ('RAW(dsBinding.Tables[1].Rows.Count > 0)', 'RAW(ds.Tables[0] != null)')]
    chk('T685 Rows.Count > 0 · != null = 매치(데이터셋 이름, 표 번호)', all(m685) and [(m_.group(1), m_.group(2)) for m_ in m685] == [('dsBinding', '1'), ('ds', '0')])
    chk('T685 대조: Rows.Count > 1 · == null = 매치 안 됨', not RX_DATA_EXISTS.fullmatch('RAW(ds.Tables[0].Rows.Count > 1)') and not RX_DATA_EXISTS.fullmatch('RAW(ds.Tables[0] == null)'))
    chk('T685 접기: TRUE && 남은 원자 = 남은 원자 · 전부 TRUE = 빈 값(항상)', spec_sheet('TRUE && RAW(isReLoad == false)', None) == 'RAW(isReLoad == false)' and spec_sheet('TRUE && TRUE', None) == '')
    # VMO 20261201183138_SELF: 기본값 매개변수 원자(SSP0020 FindData_Main(bool isReLoad = false) · cs:116 FindData_Main() · cs:354 FindData_Main(true))
    s_pd = 'void Init()\n{\n    FindData_Main();\n}\nprivate async void FindData_Main(bool isReLoad = false)\n{\n    if (x) { }\n}\nvoid Save()\n{\n    FindData_Main(true);\n}'
    d_pd = method_bool_defaults(s_pd, 'FindData_Main')
    chk('기본값 매개변수: 선언 기본값 · 인자 없는 호출 1건(인자 있는 호출은 안 셈)', d_pd == ({'isReLoad': False}, 1))
    chk('기본값 매개변수: == false · != true · !p = TRUE 로 접힘',
        [param_default_fold(c_, *d_pd) for c_ in ('RAW(isReLoad == false)', 'RAW(isReLoad != true)', 'RAW(!isReLoad)')] == ['', '', ''])
    chk('기본값 매개변수: 다른 원자와 && = 다른 원자만 남음', param_default_fold('RAW(a == b) && RAW(isReLoad == false)', *d_pd) == 'RAW(a == b)')
    chk('기본값 매개변수 대조: 기본값과 다른 비교(== true · p) = RAW 유지(FALSE 로 접지 않음)',
        [param_default_fold(c_, *d_pd) for c_ in ('RAW(isReLoad == true)', 'RAW(isReLoad)')] == ['RAW(isReLoad == true)', 'RAW(isReLoad)'])
    chk('기본값 매개변수 대조: 인자 없는 호출 없음 · 매개변수 아닌 변수 = RAW 유지',
        param_default_fold('RAW(isReLoad == false)', {'isReLoad': False}, 0) == 'RAW(isReLoad == false)'
        and param_default_fold('RAW(bFlag == false)', *d_pd) == 'RAW(bFlag == false)'
        and method_bool_defaults(s_pd.replace('FindData_Main();', 'FindData_Main(false);'), 'FindData_Main')[1] == 0)
    # VMO 20261209232524_SELF: 행 루프 지역 변수 비교 뒤 LockColumn = EXISTS(SSP0200 FindData_Main:1555~1570)
    s_rl = ['void FindData_Main()', '{', '  siMain.Query(ds, true);', '  foreach(DataRow r in ds.Tables[0].Rows)', '  {', '    string model = r["ITEM_ID"].SafeString();',
            '    string operation = r["OPERATION_GROUP"].SafeString();', '    if(operation == "E")', '    {', '      siMain.LockColumn(0, siMain.GetMaxColumnIndex(), true);', '    }', '  }', '}']
    g_rl = 'try ▸ foreach (DataRow r in ds.Tables[0].Rows) ▸ if (operation == "E")'
    b_rl = [('try', '(ds, true)')]
    chk('행 루프 EXISTS: SSP0200 형 = EXISTS(OPERATION_GROUP=="E") · 대조(LockRange · 바인딩 없음 · 다른 표 · 루프 안 재대입) = RAW 유지',
        row_loop_exists('RAW(operation == "E")', g_rl, s_rl, 10, 'LockColumn', b_rl) == 'EXISTS(OPERATION_GROUP=="E")'
        and row_loop_exists('RAW(operation == "E")', g_rl, s_rl, 10, 'LockRange', b_rl) == 'RAW(operation == "E")'
        and row_loop_exists('RAW(operation == "E")', g_rl, s_rl, 10, 'LockColumn', [('try', '(ds.Tables[1])')]) == 'RAW(operation == "E")'
        and row_loop_exists('RAW(operation == "E")', g_rl.replace('Tables[0]', 'Tables[1]'), s_rl, 10, 'LockColumn', b_rl) == 'RAW(operation == "E")'
        and row_loop_exists('RAW(operation == "E")', g_rl, s_rl[:8] + ['    operation = "X";'] + s_rl[9:], 10, 'LockColumn', b_rl) == 'RAW(operation == "E")')
    chk('T679 else of (!X) = X', R_.expr(('C', 'M'), 'else of (siMain.GetColumnTag(iCol).IndexOf("M_") != 0)') == 'SELF~"^M_"')
    # T693·T694(VMO 20261127130640_SELF · 20261127130639_SELF_2)
    s93 = ['void EditButton()', '{', '  for (int j = 0; j < 9; j++)', '  {', '    sColName = siMain.ActiveSheet.Columns[j].Tag.ToString();', '    siMain.LockRange(i, j, i, j, false);', '    siSub1.LockColumn(0, 12, true);', '  }', '}']
    R93 = Resolver(s93, {('C', 'EditButton'): (1, len(s93))}, [])
    R93.line = 6; a93 = R93.atom(('C', 'EditButton'), 'sColName.IndexOf("D_") == 0')
    R93.line = 7; b93 = R93.atom(('C', 'EditButton'), 'sColName.IndexOf("D_") == 0')
    chk('T693 칸 j Tag 변수 접두 검사 = SELF~ · 다른 칸 잠금 문장은 RAW 유지', a93 == 'SELF~"^D_"' and b93.startswith('RAW('))
    # T731(VMO 20261129094558_SELF): 칸 값 ToUpper().IndexOf · GetColumnTag(i) 를 담은 변수(DMF0006 EditButton:294 · DMF0021 InsertRow:3315)
    s731 = ['struct DefColumns {', 'public static string MEASURE = "MEASURE";', '}', 'void M()', '{', '    string sMeasure = siMain.GetText(iRow, siMain.GetColumnIndex(DefColumns.MEASURE));', '}']
    R731 = Resolver(s731, {('C', 'M'): (4, 7)}, [])
    x731 = 'COL(MEASURE)~"[Kk][Rr][Ww]"'
    chk('T731 칸 값 변수 ToUpper().IndexOf >= 0 · > -1 = 대소문자 무시 포함 · < 0 은 부정 · == 0 은 접두',
        [R731.atom(('C', 'M'), 'sMeasure.ToUpper().IndexOf("KRW") ' + o) for o in ('>= 0', '> -1', '< 0', '== 0')] == [x731, x731, f'!({x731})', 'COL(MEASURE)~"^[Kk][Rr][Ww]"'])
    chk('T731 비교 값에 소문자 = 포함 검사 거짓 · 부정은 참', R731.atom(('C', 'M'), 'sMeasure.ToUpper().IndexOf("Krw") >= 0') == 'FALSE' and R731.atom(('C', 'M'), 'sMeasure.ToUpper().IndexOf("Krw") < 0') == 'TRUE')
    chk('T731 대조: 칸 값이 아닌 좌변 = RAW 유지', R731.atom(('C', 'M'), 'popItem.ItemClassName.ToUpper().IndexOf("MODULE") >= 0').startswith('RAW('))
    s731b = ['void M()', '{', '    string sValue = a.GetColumnTag(i);// a.GetValue(a.ActiveRowIndex, i).ToString();', '    a.LockRange(a.ActiveRowIndex, i, a.ActiveRowIndex, i, true);', '    a.LockRange(a.ActiveRowIndex, i, a.ActiveRowIndex, k, true);', '    a.LockRange(a.ActiveRowIndex, k, a.ActiveRowIndex, i, true);', '}']
    R731b = Resolver(s731b, {('C', 'M'): (1, 7)}, [])
    def a731(ln):
        R731b.line = ln
        return R731b.atom(('C', 'M'), 'sValue.IndexOf("D_") >= 0')
    chk('T731 GetColumnTag(i) 변수 + LockRange(행, i, 행, i) = SELF~', a731(4) == 'SELF~"D_"')
    chk('T731 대조: 시작·끝 칸이 다르면 RAW 유지', a731(5).startswith('RAW(') and a731(6).startswith('RAW('))
    # T758: 기간 동적 칸 이름 · 목록 원소 · 끝 칸 근거
    chk('T758 접두 문자열 + 값 = 동적 칸 이름 · 상수 이름과 변수는 아님', bool(RX_DYN_NAME.match('"M_" + nowYYYYMM')) and bool(RX_DYN_NAME.match('"W_" + sLastWeek')) and not RX_DYN_NAME.match('"MEASURE"') and not RX_DYN_NAME.match('sCol + "M_"'))
    chk('T758 목록 원소 식 = 목록 이름 · 함수 호출과 변수는 아님', [list_index(x) for x in ('list_EDIT_Week[x]', 'list_EDIT_Month[0]', 'a.b[x]', 'f(x)', 'j')] == ['list_EDIT_Week', 'list_EDIT_Month', '', '', ''])
    _g56 = 'if (a) ▸ if (i_EditStartCol > 0 && siMain.GetColumnIndex(DefColumns.MEASURE) + 1 < i_EditStartCol)'
    chk('T758 끝 칸 근거 = 가드의 시작 < 끝 · 시작 == 끝', end_after_start(_g56, 'siMain.GetColumnIndex(DefColumns.MEASURE) + 1', 'i_EditStartCol - 1') and end_after_start(_g56.replace('1 <', '1 =='), 'siMain.GetColumnIndex(DefColumns.MEASURE) + 1', 'i_EditStartCol'))
    chk('T758 대조: else 쪽 · 다른 변수 · 다른 시작 칸 = 근거 아님', not end_after_start(_g56.replace('if (i_', 'else of (i_'), 'siMain.GetColumnIndex(DefColumns.MEASURE) + 1', 'i_EditStartCol') and not end_after_start(_g56, 'siMain.GetColumnIndex(DefColumns.MEASURE) + 1', 'iOther') and not end_after_start(_g56, 'siMain.GetColumnIndex(DefColumns.X) + 1', 'i_EditStartCol'))
    # T764(VMO 20261130181534_SELF · DMF0021_SalesPlan.cs:774~918): 기간 칸만 담은 목록의 시작 = 정적 칸 뒤
    s764 = ['for (int iCol = iStartCol; iCol <= siMain.GetMaxColumnIndex(); iCol++)', '{',
            '  if (siMain.GetColumnTag(iCol).IndexOf("M_") == 0 && siMain.GetColumnIndex(m) > 0 && siMain.GetColumnIndex(m) <= iCol)', '  {', '    lm.Add(iCol);', '  }',
            '  else if (int.Parse(sPeriod[0].Substring(0, 6)) > 1)', '  {', '    if (siMain.GetColumnTag(iCol).IndexOf("M_") == 0)', '      lm.Add(iCol);', '  }', '}']
    o764 = ['MEASURE', 'DMS_SALES', 'DMS_CUSTOMER']
    f764 = lambda lines, o=o764, l={'lm'}: list_dyn_start(lines, l, o, 1)
    chk('T764 Add 앞 if 가 IndexOf("M_") == 0 인 목록(중괄호 · else if 안 중첩) = 정적 칸 뒤', f764(s764) == 3)
    chk('T764 대조: 조건 없는 Add 가 섞임 · else 바로 안 Add · 목록 대입 · AddRange = 종전', [f764(s764[:-1] + x + ['}']) for x in (['  lm.Add(iCol);'], ['  if (siMain.GetColumnTag(iCol).IndexOf("M_") == 0)', '  {', '    if (a)', '      x();', '    else', '      lm.Add(iCol);', '  }'], ['  lm = other;'], ['  lm.AddRange(other);'])] == [1] * 4)
    chk('T764 대조: 접두로 시작하는 정적 칸(M_TOTAL)이 있음 = 종전', f764(s764, o764 + ['M_TOTAL']) == 1)
    chk('T764 대조: || 조건 · 부정 · 다른 변수 · >= 0 · 변수 이동 = 종전', [f764(['if (' + c + ')', '{'] + x + ['  lm.Add(iCol);', '}']) for c, x in (
        ('si.GetColumnTag(iCol).IndexOf("M_") == 0 || a', []), ('!(a && si.GetColumnTag(iCol).IndexOf("M_") == 0 && b)', []), ('si.GetColumnTag(j).IndexOf("M_") == 0', []),
        ('si.GetColumnTag(iCol).IndexOf("M_") >= 0', []), ('si.GetColumnTag(iCol).IndexOf("M_") == 0', ['  iCol++;']))] == [1] * 5 and f764(['if (si.GetColumnTag(iCol).IndexOf("M_") == 0)', '{', '  lm.Add(iCol);', '}']) == 3)
    s764b = ['if (siMain.GetColumnTag(iCol).IndexOf("M_") == 0)', '{', '  sMonthCol = siMain.GetColumnTag(iCol);', '  if (int.Parse(a) <= int.Parse(sMonthCol.Replace("M_", "")))', '  {', '    lm.Add(iCol);', '  }', '}',
             'list_Edit_Target_Idx = lm.ToList();']
    chk('T764 대조: DMF0082 SetLockRange 표본(foreach 목록 · 접두 검사가 바로 바깥 if 가 아님 :9081~9087) = 종전', f764(s764b, l={'list_Edit_Target_Idx', 'lm'}) == 1)
    # T755(개선안 20261126153056_SELF): 행 상태 접기 · 시트 번호 구분
    _r55 = [{'g': 'COL(CRUD_TYPE)!="I"', 'lock': 'Y', 'ref': 'a'}, {'g': '!(COL(CRUD_TYPE)!="I")', 'lock': 'N', 'ref': 'a'}, {'g': 'COL(X)=="1" && COL(CRUD_TYPE)=="I"', 'lock': 'Y', 'ref': 'b'}]
    chk('T755 기존 행 = 행 상태 I 아님(SCP0104 :3985 잠금만)', crud_fold(_r55, False) == [{'g': '', 'lock': 'Y', 'ref': 'a'}])
    chk('T755 신규 행 = 행 상태 I(:3985 해제 · 다른 조건은 남김)', crud_fold(_r55, True) == [{'g': '', 'lock': 'N', 'ref': 'a'}, {'g': 'COL(X)=="1"', 'lock': 'Y', 'ref': 'b'}])
    chk('T755 대조: M·D 비교는 그대로', crud_fold([{'g': 'COL(CRUD_TYPE)!="M"', 'lock': 'Y', 'ref': 'a'}], False)[0]['g'] == 'COL(CRUD_TYPE)!="M"')
    s755 = ['this.AddSheet(spdA, SHEETS.ASSEMBLY, SHEETS.ASSEMBLY, 3, 1, 35);', 'this.AddSheet(spdA, SHEETS.ELTR, SHEETS.ELTR, 3, 1, 35);', 'si = GetSheetInfo(spdA.Name, _sheet_idx);', 'private int _sheet_idx', '{', 'get', '{',
            'if (_division_type == DivisionType.CELL || _division_type == DivisionType.MODULE_PACK)', '{', 'return 0;', '}', 'else', '{', 'return 1;', '}', '}', '}', '']
    _en = lambda n: {'ELTR': 0, 'CELL': 1, 'MODULE_PACK': 2} if n == 'DivisionType' else {}
    _ix = sheet_index_values(s755, lambda t: t.split('.')[-1], _en)
    chk('T755 시트 번호 속성 → 시트별 구분 값(SCP0104 cs:2044~2065)', _ix == {'assembly': ('_division_type', {1, 2}), 'eltr': ('_division_type', {0})})
    chk('T755 RAW(_division_type == 0) = ELTR 참 · ASSEMBLY 거짓 · 다른 속성·값 여럿 = 그대로', sheet_value_atom(_ix, 'ELTR')('RAW(_division_type == 0)') == 'TRUE' and sheet_value_atom(_ix, 'ASSEMBLY')('RAW(_division_type == 0)') == 'FALSE'
        and sheet_value_atom(_ix, 'ELTR')('RAW(x == 0)') is None and sheet_value_atom(_ix, 'ASSEMBLY')('RAW(_division_type == 1)') is None and sheet_value_atom(_ix, 'LINE')('RAW(_division_type == 0)') is None)
    chk('T755 대조: 상수 값을 모르거나 else 가 없으면 풀지 않음', sheet_index_values(s755, lambda t: t.split('.')[-1], lambda n: {}) == {} and sheet_index_values(s755[:11] + ['}', '}', ''], lambda t: t.split('.')[-1], _en) == {})
    chk('T755 메타 신규 행 = S 잠금 · IM, IO, M, O 편집 · 그 밖 빈 값', [meta_new_row(x) for x in ('S', 'IM', 'IO', 'M', 'O', '', 'X')] == ['N', 'Y', 'Y', 'Y', 'Y', '', ''])
    # T755 시험 입력: SCP0104 수작업 139행(2026-11-16 사람이 읽은 값) ↔ 자동 해석. 원장은 수작업 파일을 읽지 않음. 파일이 없으면 건너뜀
    _mp = os.path.join(ROOT, 'Doc', 'verify', 'SCP0104', 'edit_expect_manual.csv'); _sd = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', 'SCP0104')
    _man = read_csv(_mp)
    if _man and os.path.exists(os.path.join(_sd, 'edit_expect_sheets.csv')):
        _n = lambda x: re.sub(r'[^a-z0-9]', '', (x or '').lower())
        _ss = {(_n(r['sheet']), r['column'].upper()): r for r in read_csv(os.path.join(_sd, 'edit_expect_sheets.csv'))}
        _ee = {r['column'].upper(): r for r in read_csv(os.path.join(_sd, 'edit_expect.csv')) if r['control'] == '_siAssign'}
        _itp = {(_n(r['sheet_name']), r['column_name'].upper()): r['input_tp_cd'] for r in read_csv(os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv')) if r.get('program_id') == 'SCP0104' and r.get('valid_yn', 'Y') != 'N'}
        _mr = {_n(r['sheet_name']) for r in read_csv(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'edit_meta_rule.csv')) if r['menu_id'] == 'SCP0104'}
        _bad = []
        for r in _man:
            k_ = (_n(r['sheet']), r['column'].upper()); x_ = _ss.get(k_) or (_ee.get(k_[1]) if k_[0] == 'eltr' else None) or {}
            got_ = (meta_new_row(_itp.get(k_)) if k_[0] in _mr else x_.get('new_row'), x_.get('existing_row'))
            if got_ != (r['new_row'], r['existing_row']):
                _bad.append((r['sheet'], r['column'], got_))
        chk(f'T755 SCP0104 수작업 {len(_man)}행 = 자동 해석 + 메타 정본 시트(불일치 {len(_bad)} {_bad[:3]})', not _bad)
    # T754(개선안 20261130091446_SELF): 값 출처 함수 origin
    def a754(a, *body, line=0, fields=()):
        src_ = list(fields) + ['void M()', '{'] + list(body) + ['    siMain.LockColumn(0, 12, true);', '}']
        R_4 = Resolver(src_, {('C', 'M'): (len(fields) + 1, len(src_))}, []); R_4.line = line or len(src_) - 1
        return R_4.atom(('C', 'M'), a)
    B4 = '    string sBucketType = cboBucketType.ControlValues;'
    chk('T754 지역 변수 조회조건 1개 대입 = SRCH · Division 컨트롤 = DIV', a754('sBucketType == "DAILY"', B4) == 'SRCH(cboBucketType)=="DAILY"' and a754('d == "81"', '    string d = clbDivision.ControlValues;') == 'DIV=="81"')
    chk('T754 대조: 대입 2개 · ref 전달 · 잠금 뒤 대입 · 앞자리 비교 = RAW 유지', all(x.startswith('RAW(') for x in (
        a754('sBucketType == "DAILY"', B4, '    sBucketType = "X";'), a754('sBucketType == "DAILY"', B4, '    F(ref sBucketType);'),
        a754('sBucketType == "DAILY"', B4, line=2), a754('sBucketType.Substring(0, 2) == "DA"', B4))))
    F4 = ['private String strSel_Division = string.Empty;', 'object division = CString.GetCheckedListValue(dt, clbDivision.ControlValues);', 'strSel_Division = division.ToString();']
    chk('T754 조회조건 값을 담은 필드 != null = 참(SCP0007 strSel_Division)', a754('strSel_Division!=null', fields=F4) == 'TRUE')
    chk('T754 대조: 필드에 null 대입이 있거나 컨트롤로 안 이어지면 RAW 유지', a754('strSel_Division!=null', fields=F4 + ['strSel_Division = null;']).startswith('RAW(') and a754('strX != null', fields=['string strX = Foo();']).startswith('RAW('))
    chk('T754 대조: GetColumnTag(e.Column) 변수 = 잠그는 칸 아님(DMF0003_1_MktFcst.cs:2694) · Length 비교 = RAW 유지', a754('sColName.IndexOf("D_") == 0', '    string sColName = siMain.GetColumnTag(e.Column);').startswith('RAW(')
        and a754('siMain.GetColumnTag(e.Column).IndexOf("D_") == 0').startswith('RAW(') and a754('strSel_Division.Length==2', fields=F4).startswith('RAW('))
    chk('T754 대조: ToUpper 한 칸 이름 포함 검사 = RAW 유지', a754('siMain.GetColumnTag(i).ToUpper().IndexOf("D_") == 0').startswith('RAW('))
    # T738(VMO 20261129165757_SELF): 잠그는 칸 날짜 ↔ 조회 요청 날짜 · 마지막 칸까지 잠금의 동적 칸(SSP0060 EditButton:2725~2789)
    def a738(w2='', tag='j', par2='', v2='', t2=''):
        s_ = ['void EditButton()', '{', '  string cur = CString.GetCheckedListValue(dtPlanDate, cboPlanDate.ControlValues, true);', w2 or '  x();',
              '  for (int j = 0; j < 9; j++)', '  {', '    string sYmd = string.Empty; //체크', f'    sCol = siMain.ActiveSheet.Columns[{tag}].Tag.ToString();', '    sYmd = sCol.Substring(2, sCol.Length - 2);',
              v2 or t2 or '    x();', '    siMain.LockRange(i, j, i, j, false);', '  }', '}',
              'void Find()', '{', '  object p_plan_start_yyyymmdd;', '  p_plan_start_yyyymmdd = CString.GetCheckedListValue(dtPlanDate, cboPlanDate.ControlValues);',
              '  request.Parameters["p_plan_start_yyyymmdd"] = p_plan_start_yyyymmdd;', par2 and '  p_other = CString.GetCheckedListValue(dtPlanDate, cboPlanDate.ControlValues);', par2, '}']
        R_8 = Resolver(s_, {('C', 'EditButton'): (1, 13), ('C', 'Find'): (14, 21)}, [])
        R_8.line = 11
        return R_8.atom(('C', 'EditButton'), 'CString.GetDateFromYYYYMMDD(sYmd) >= CString.GetDateFromYYYYMMDD(cur)')
    chk('T738 칸 이름 날짜 >= 조회 날짜 = DATE 원자', a738() == 'DATE(SELF)>=DATE(SRCH(plan_start_yyyymmdd))')
    chk('T738 대조: 조회 날짜 변수 대입 2개(주석 붙은 줄 · ref 전달 포함) = RAW 유지', a738(w2='  cur = "20260101"; // 시험').startswith('RAW(') and a738(w2='  Set(ref cur);').startswith('RAW('))
    chk('T738 대조: 잠그는 칸과 다른 칸의 이름 = RAW 유지', a738(tag='k').startswith('RAW('))
    chk('T738 대조: 파라미터 이름 2종 = RAW 유지', a738(par2='  request.Parameters["p_other"] = p_other;').startswith('RAW('))
    chk('T738 대조: 날짜 변수 · 칸 이름을 다시 대입 = RAW 유지', a738(v2='    sYmd = other;').startswith('RAW(') and a738(t2='    sCol = siMain.ActiveSheet.Columns[j].Tag.ToString();').startswith('RAW('))
    # T746(VMO 20261129230813_SELF): 이번 주 월요일 ↔ 잠그는 칸 날짜(DMF0003_MktFcst.cs:953~969) · if·else 양쪽 같은 잠금(SSP0060 EditButton:2782~2790)
    MON = 'DateTime.Today.AddDays(Convert.ToInt32(DayOfWeek.Monday) - Convert.ToInt32(DateTime.Today.DayOfWeek))'

    def a746(mon=MON, x='x();', fmt='yyyyMMdd', tag='iCol', lock='siMain.LockColumn(iCol, iCol, true);', cond=None):
        s_ = ['void EditButton()', '{', f'  DateTime dt = {mon};', f'  string s = dt.ToString("{fmt}");', f'  {x}', f'  {lock}', '}']
        R_6 = Resolver(s_, {('C', 'EditButton'): (1, len(s_))}, [])
        R_6.line = 6
        return R_6.atom(('C', 'EditButton'), cond or f'int.Parse(s) > int.Parse(siMain.GetColumnTag({tag}).Replace("D_", ""))')
    chk('T746 이번 주 월요일 > 잠그는 칸 날짜 = DATE 원자', a746() == 'DATE(SELF)<DATE(WEEKMON)')
    chk('T746 대조: 대입 2개(날짜 변수 · 월요일 변수 · ref · out 전달) = RAW 유지', all(a746(x=x_).startswith('RAW(') for x_ in ('s = "20260101";', 'dt = DateTime.Today;', 'Set(ref s);', 'Set(out dt);')))
    chk('T746 대조: 다른 요일 식 · 다른 날짜 형식 = RAW 유지', a746(mon='DateTime.Today').startswith('RAW(') and a746(mon=MON.replace('Monday', 'Sunday')).startswith('RAW(') and a746(fmt='yyyyMM').startswith('RAW('))
    chk('T746 대조: GetColumnTag(iCol + 1) = RAW 유지', a746(tag='iCol + 1').startswith('RAW('))
    chk('T746 대조: LockColumn 칸 다름 · 다른 컨트롤 · LockRange = RAW 유지', all(a746(lock=k_).startswith('RAW(') for k_ in ('siMain.LockColumn(iCol, k, true);', 'siMain.LockColumn(k, iCol, true);', 'siSub.LockColumn(iCol, iCol, true);', 'siMain.LockRange(0, iCol, 9, iCol, true);')))
    # VMO 20261201013017_SELF: M_ 월 칸(DMF0003_MktFcst.cs:1066·2958) · 한 칸 LockRange(2960·2989)
    LR1 = 'siMain.LockRange(iRow, iCol, iRow, iCol, true);'
    MC = 'int.Parse(s.Substring(0, 6)) > int.Parse(siMain.GetColumnTag(iCol).Replace("M_", ""))'
    chk('T765 이번 주 월요일 yyyyMM > M_ 칸 = MONTH 원자(LockColumn · 한 칸 LockRange)', a746(cond=MC) == a746(cond=MC, lock=LR1) == 'MONTH(SELF)<MONTH(WEEKMON)')
    chk('T765 한 칸 LockRange(true · false) = DATE 원자', a746(lock=LR1) == a746(lock=LR1.replace('true', 'false')) == 'DATE(SELF)<DATE(WEEKMON)')
    chk('T765 대조: LockRange 행 다름 · 끝 칸 다름 · 시작 칸 다름 · LockRange2 행 다름 · 인자 6개 · 다른 컨트롤 = RAW 유지', all(a746(cond=c_, lock=k_).startswith('RAW(') for c_ in (None, MC) for k_ in (
        'siMain.LockRange(iRow, iCol, iRow2, iCol, true);', 'siMain.LockRange(iRow, iCol, iRow, k, true);', 'siMain.LockRange(iRow, k, iRow, iCol, true);', 'siMain.LockRange2(iRow, iCol, iRow2, iCol, true);',
        'siMain.LockRange(iRow, iCol, iRow, iCol, true, x);', 'siSub.LockRange(iRow, iCol, iRow, iCol, true);')))
    # VMO 20261201181728_SELF_2: 칸 판정 locks_one_col 1개. LockRange2(r, c, r, c, pLock) 5인자 = Cells[r1, c1, r2, c2].Locked(SpreadInfo.cs:7072~7079) → 한 칸 LockRange 와 같게 해석
    LR2 = 'siMain.LockRange2(iRow, iCol, iRow, iCol, true);'
    chk('T765 한 칸 LockRange2(행 변수 같음) = DATE · MONTH 원자(SpreadInfo.cs:7072~7079)', a746(lock=LR2) == 'DATE(SELF)<DATE(WEEKMON)' and a746(cond=MC, lock=LR2) == 'MONTH(SELF)<MONTH(WEEKMON)')
    # VMO 20261203051830_SELF: DMF0020_SalesFuturePrice.cs:1002 LockColumn2(iCol, iCol, true) 한 칸 = MONTH 원자
    # VMO 20261201181728_SELF_2: LockColumn2(c, c, true) 3인자 = Columns[c1, c2].Locked(SpreadInfo.cs:6977~6987) → DATE 분기도 같게 해석
    LC2 = 'siMain.LockColumn2(iCol, iCol, true);'
    chk('T765 이번 주 월요일 yyyyMM > M_ 칸 + LockColumn2 한 칸 = MONTH 원자(DMF0020 EditButton:1002)', a746(cond=MC, lock=LC2) == 'MONTH(SELF)<MONTH(WEEKMON)')
    chk('T765 LockColumn2 한 칸 DATE 분기 = DATE 원자(SpreadInfo.cs:6977~6987)', a746(lock=LC2) == 'DATE(SELF)<DATE(WEEKMON)')
    chk('T765 대조: LockColumn2 4인자 · 칸 다름 · false · 다른 컨트롤 = RAW 유지', all(a746(cond=MC, lock=k_).startswith('RAW(') for k_ in (
        'siMain.LockColumn2(iCol, iCol, true, x);', 'siMain.LockColumn2(iCol, k, true);', 'siMain.LockColumn2(k, iCol, true);', 'siMain.LockColumn2(iCol, iCol, false);', 'siSub.LockColumn2(iCol, iCol, true);')))
    chk('T765 대조: Substring(0, 4) · iCol + 1 · == · >= · 접두 D_ · W_ = RAW 유지', all(a746(cond=c_).startswith('RAW(') for c_ in (
        MC.replace('(0, 6)', '(0, 4)'), MC.replace('GetColumnTag(iCol)', 'GetColumnTag(iCol + 1)'), MC.replace(' > ', ' == '), MC.replace(' > ', ' >= '), MC.replace('"M_"', '"D_"'), MC.replace('"M_"', '"W_"'))))
    # VMO 20261202064323_SELF_2: 칸 위치 검사 'M_ 현재월 > MEASURE + 1' 이 바로 바깥 if 의 && 절이고 잠금 범위가 MEASURE+1 ~ M_현재월-1(DMF0049_Sales_ETC_Reports.cs:417~419 · 1066~1068) = TRUE
    A49 = 'siMain.GetColumnIndex("M_" + nowYYYYMM) > siMain.GetColumnIndex(DefColumns.MEASURE) + 1'
    IF49 = 'if (siMain.GetColumnIndex("M_" + nowYYYYMM) > 0 && ' + A49 + ')'
    LK49 = 'siMain.LockRange(iRow, siMain.GetColumnIndex(DefColumns.MEASURE) + 1, iRow, siMain.GetColumnIndex("M_" + nowYYYYMM) - 1, true);'

    def a49(cond=IF49, lock=LK49, atom_=A49):
        s_ = ['void EditButton()', '{', '  ' + cond, '  {', '    ' + lock, '  }', '}']
        R_9 = Resolver(s_, {('C', 'EditButton'): (1, len(s_))}, [])
        R_9.line = 5
        return R_9.atom(('C', 'EditButton'), atom_)
    chk('SELF_2 DMF0049 EditButton:419 모양(LockRange · LockRange2) = TRUE', a49() == 'TRUE' and a49(lock=LK49.replace('LockRange(', 'LockRange2(')) == 'TRUE')
    r49_ = [a49(lock=LK49.replace('siMain.GetColumnIndex("M_" + nowYYYYMM) - 1', 'siMain.GetMaxColumnIndex()')),
            a49(lock=LK49.replace('siMain.GetColumnIndex(DefColumns.MEASURE) + 1', 'siMain.GetColumnIndex(DefColumns.MEASURE)')),
            a49(lock=LK49.replace('siMain.', 'siSub.')),
            a49(lock=LK49.replace(', iRow, siMain.GetColumnIndex("M_"', ', iRow2, siMain.GetColumnIndex("M_"')),
            a49(cond='if (siMain.GetColumnIndex("M_" + nowYYYYMM) > 0)'),
            a49(cond='if (siMain.GetColumnIndex("M_" + nowYYYYMM) > 0 || ' + A49 + ')'),
            a49(cond='if (bFlag && ' + A49 + ' || x > 1)')]
    chk('SELF_2 대조: 끝 칸 GetMaxColumnIndex · 시작 칸 MEASURE · 컨트롤 다름 · 행 다름 · 바깥 if 다른 조건 · || 포함 = RAW 유지', all(x_.startswith('RAW(') for x_ in r49_) or print(r49_))
    chk('T765 대조: 대입 2개 · ref 전달 = RAW 유지(월 칸 · 한 칸 LockRange)', all(a746(x=x_, cond=c_, lock=LR1).startswith('RAW(') for c_ in (None, MC) for x_ in ('s = "20260101";', 'dt = DateTime.Today;', 'Set(ref s);')))
    # VMO 20261201181728_SELF_2: 양변 출처 period_side → NUM 원자
    def n746(cond, body=(), lock='siMain.LockColumn2(iCol, iCol, true);', td=None, guard='if (siMain.GetColumnTag(iCol).IndexOf("W_") == 0)'):
        s_ = ['void EditButton()', '{', f'  DateTime dt = {MON};', '  string s = dt.ToString("yyyyMMdd");'] + [f'  {b}' for b in body] + [f'  {lock}', '}']
        R_n = Resolver(s_, {('C', 'EditButton'): (1, len(s_))}, [{'class': 'C', 'method': 'EditButton', 'line': str(len(s_) - 1), 'guard': guard}])
        R_n.line = len(s_) - 1
        R_n.title_digits = {'W_': {8}, 'M_': {8}} if td is None else td
        return R_n.atom(('C', 'EditButton'), cond)
    W8 = 'int.Parse(s) > int.Parse(siMain.GetColumnTag(iCol).Replace("W_", ""))'
    chk('NUM 이번 주 월요일 > W_ 칸(제목 SP W_ 8자리 1종) = NUM 원자(DMF0020 EditButton:978~980)', n746(W8) == 'NUM(SELF:W_:8)<NUM(WEEKMON:8)')
    chk('NUM 대조: W_ 자릿수 2종 · 제목 SP 없음 · 가드 접두 다름 · GetColumnTag(iCol + 1) · 칸 다름 · 월요일 변수 대입 2개 = RAW 유지', all(x_.startswith('RAW(') for x_ in (
        n746(W8, td={'W_': {6, 8}}), n746(W8, td={}), n746(W8, guard='if (siMain.GetColumnTag(iCol).IndexOf("M_") == 0)'), n746(W8.replace('(iCol)', '(iCol + 1)')),
        n746(W8, lock='siMain.LockColumn2(iCol, k, true);'), n746(W8, body=('s = "20260101";',)))))
    Y4 = ('Int32 iValue = Convert.ToInt32(siMain.GetColumnTag(iCol).Substring(2, 4));', 'Int32 iThisYear = DateTime.Now.Year;')
    LRY = 'siMain.LockRange(iRow, iCol, iRow, iCol, true);'
    chk('NUM 오늘의 해 > 칸 이름[2:6] = NUM 원자(DMF0042_BizPlan.cs:675~680)', n746('iThisYear > iValue', Y4, LRY, guard='') == 'NUM(SELF[2:6]::4)<NUM(YEAR:4)')
    chk('NUM 대조: 해 변수 대입 2개 · ref · GetColumnTag(e.Column) · 범위 LockRange · 목록 원소 = RAW 유지', all(x_.startswith('RAW(') for x_ in (
        n746('iThisYear > iValue', Y4 + ('iThisYear = 2020;',), LRY, guard=''), n746('iThisYear > iValue', Y4 + ('F(ref iValue);',), LRY, guard=''),
        n746('iThisYear > iValue', (Y4[0].replace('(iCol)', '(e.Column)'), Y4[1]), LRY, guard=''), n746('iThisYear > iValue', Y4, 'siMain.LockRange(0, iCol, 9, iCol, true);', guard=''),
        n746('iThisYear > iValue', (Y4[0], 'Int32 iThisYear = lst[0];'), LRY, guard=''))))
    # SSP0060 EditButton:2758~2789: string.Empty 선언 뒤 같은 블록 대입 1개 · 같은 행 칸 값(CONFIRM_DAY)
    S60 = ['string sColName = string.Empty;', 'string sYmd = string.Empty;', 'string sConfirmDay = string.Empty;', 'for (int j = 0; j < 9; j++)', '{',
           'sColName = siMain.ActiveSheet.Columns[j].Tag.ToString();', 'sYmd = sColName.Substring(2, sColName.Length - 2);',
           'sConfirmDay = siMain.GetValue(i, siMain.GetColumnIndex(DefColumns.CONFIRM_DAY)).ToString();']
    C60 = 'CString.GetDateFromYYYYMMDD(sYmd) <= CString.GetDateFromYYYYMMDD(sConfirmDay)'
    G60 = 'for (j < 9) ▸ if (sColName.IndexOf("D_") == 0)'
    chk('NUM 잠그는 칸 날짜 <= 같은 행 칸 값(CONFIRM_DAY) = NUM 원자(SSP0060 EditButton:2778)', n746(C60, S60, 'siMain.LockRange(i, j, i, j, false);', td={}, guard=G60) == 'NUM(SELF:D_:8)<=NUM(COL(CONFIRM_DAY):8)')
    chk('NUM 대조: 선언 블록 밖 대입 · 대입 3개 · 행 다름 LockRange2 = RAW 유지', all(x_.startswith('RAW(') for x_ in (
        n746(C60, ['string sConfirmDay = string.Empty;', '}', '{'] + S60[3:], 'siMain.LockRange(i, j, i, j, false);', td={}, guard=G60),
        n746(C60, S60 + ['sConfirmDay = "20260101";'], 'siMain.LockRange(i, j, i, j, false);', td={}, guard=G60),
        n746(C60, S60, 'siMain.LockRange2(i, j, i2, j, false);', td={}, guard=G60))))

    def b746(d2=None, mid=None, src=None, cut=False):
        s_ = ['void M()', '{', '  if (A == 1)', '  {', '    if (F(x))', '    {', '      si.LockRange(i, j, i, j, false);', '    }', '    else', '    {', '      si.LockRange(i, j, i, j, false);', '    }', '  }', '}']
        s_[8] = src or s_[8]
        o_ = 'if (A == …) ▸ ' if cut else 'if (A == 1) ▸ '
        l1 = {'method': 'M', 'line': '7', 'control': 'si', 'file': 'F', 'raw': 'si.LockRange(i, j, i, j, false)', 'locked': 'N', 'lock_expr': '', 'columns': 'X', 'expand': 'ONE', 'cond': 'COL(A)=="1" && RAW(F(x))', 'guard': o_ + 'if (F(x))'}
        l2 = dict(l1, line='11', cond='COL(A)=="1" && !(RAW(F(x)))', guard=o_ + 'else of (F(x))')
        l2.update(d2 or {})
        ls_ = [l1, l2] + ([dict(l1, line='9', **mid)] if mid is not None else [])
        c_ = (l1['cond'], l2['cond'])
        same_lock_branches(ls_, Resolver(s_, {('C', 'M'): (1, len(s_))}, []), 'C')
        return 'SAME' if (l1['cond'], l2['cond']) == c_ else (l1['cond'], l2['cond'])
    chk('T746 if·else 양쪽 같은 잠금 = 끝 원자만 제거 · 잘린 가드는 원문으로 확인', b746() == ('COL(A)=="1"',) * 2 == b746(cut=True))
    chk('T746 대조: raw · 잠금 여부 · 칸 · 컨트롤 · 파일 다름 = 유지', all(b746(d2=d_) == 'SAME' for d_ in ({'raw': 'si.LockRange(i, k, i, k, false)'}, {'locked': 'Y'}, {'columns': 'Y'}, {'control': 'si2'}, {'file': 'G'})))
    chk('T746 대조: 사이에 다른 잠금(같은 · 다른 컨트롤) = 유지', b746(mid={'raw': 'si.LockColumn(0, 1, true)'}) == 'SAME' and b746(mid={'control': 'siSub'}) == 'SAME')
    chk('T746 대조: 바깥 가드 다름 · 마지막 가드 다름 · 앞 조건 다름 = 유지', all(b746(d2=d_) == 'SAME' for d_ in ({'guard': 'if (B == 1) ▸ else of (F(x))'}, {'guard': 'if (A == 1) ▸ else of (G(x))'}, {'cond': 'COL(A)=="2" && !(RAW(F(x)))'})))
    chk('T746 대조: 사이에 다른 if(같은 if 의 두 갈래가 아님) = 유지', b746(src='    if (F(x)) { } else') == 'SAME')
    l738 = {'method': 'EditButton', 'line': '10', 'api': 'LockColumn', 'locked': 'Y', 'expand': 'RANGE', 'columns': 'A;B', 'control': 'siMain', 'raw': 'siMain.LockColumn(siMain.GetColumnIndex(DefColumns.A), siMain.GetMaxColumnIndex(), true)'}
    u738 = {'method': 'EditButton', 'line': '20', 'api': 'LockRange', 'locked': 'N', 'expand': 'DYNAMIC', 'columns': '<DYNAMIC:LOOP>', 'control': 'siMain', 'raw': ''}
    chk('T738 마지막 칸까지 잠금 + 뒤 줄 동적 칸 해제 = 그 동적 칸(해제 2건이어도 1개)', dyn_tail(l738, [l738, u738, dict(u738, line='21')]) == ['<DYNAMIC:LOOP>'])
    chk('T738 대조: 앞 줄 해제 · 동적 칸 잠금 · 다른 컨트롤 · 다른 메서드 = 더하지 않음',
        not any(dyn_tail(l738, [l738, dict(u738, **d_)]) for d_ in ({'line': '5'}, {'locked': 'Y'}, {'control': 'siSub'}, {'method': 'FindData'})))
    chk('T738 대조: 끝 칸이 마지막 칸이 아님 · 다른 컨트롤의 마지막 칸 · 해제 문장 · 전 칸 = 더하지 않음',
        not any(dyn_tail(dict(l738, **d_), [u738]) for d_ in ({'raw': 'siMain.LockColumn(siMain.GetColumnIndex(DefColumns.A), siMain.GetColumnIndex(DefColumns.B), true)'},
                                                               {'raw': 'siMain.LockColumn(siMain.GetColumnIndex(DefColumns.A), siSub.GetMaxColumnIndex(), true)'}, {'locked': 'N'}, {'expand': 'ALL'})))
    s94 = ['void M()', '{', '    string sDivision = CAppSetting.StringALL;', '    sDivision = siMain.GetValue(e.Row, e.Column).ToString();', '}']
    s94b = ['void M()', '{', '    string sDivision = CAppSetting.StringALL;', '    sDivision = dr["X"] as string;', '}']
    a94 = Resolver(s94, {('C', 'M'): (1, len(s94))}, []).atom(('C', 'M'), 'sDivision != null')
    b94 = Resolver(s94b, {('C', 'M'): (1, len(s94b))}, []).atom(('C', 'M'), 'sDivision != null')
    chk('T694 GetValue().ToString()·문자열 상수 대입만 = != null 참 · 다른 대입 섞이면 RAW', a94 == 'TRUE' and b94.startswith('RAW('))
    # T732(VMO 20261129094559_SELF): 시작 칸 이동 판정 줄 수 창(DMF0003_MktFcst EditButton:1201~1252, 51줄 거리)
    def s732(mid, gap=51):
        """잠금 줄(2번째 블록) → 대입 줄 거리 gap. mid = 잠금 바로 다음 줄들"""
        return ['void M()', '{', '    if (w > v)', '    {', '        si.LockRange(r, v, r, w, true);'] + mid + ['        x();'] * (gap - 1 - len(mid)) + ['        v = w;', '    }', '}']
    def c732(mid, gap=51, ex='w'):
        s_ = s732(mid, gap)
        R7 = Resolver(s_, {('C', 'M'): (1, len(s_))}, [])
        return R7.skip_cover(('C', 'M'), 'v', s_.index('        v = w;') + 1, ex)
    chk('T732 51줄 거리 · 사이 블록 열고 닫음(균형 0) = 근사 풀림', c732(['        if (a)', '        {', '        }']) is True)
    chk('T732 대조: 사이에 블록이 닫힘 · 닫고 다시 엶 = 근사 유지', c732(['    }']) is False and c732(['    }', '    {']) is False)
    chk('T732 대조: 51줄 거리 · 옮긴 값 이름이 다름 = 근사 유지', c732([], ex='z') is False)
    chk('T732 창 경계: 80줄 = 풀림 · 81줄 = 근사 유지', c732([], 80) is True and c732([], 81) is False)
    # T680: 속성 반환식 + 호출 경로의 불리언 속성 값
    src2 =['        private string colName', '        {', '            get', '            {', '                string res = "";',
            '                if (isPage)', '                {', '                    res = DefColumns.A_COL;', '                }', '                else',
            '                {', '                    res = DefColumns.B_COL;', '                }', '                return res;', '            }', '        }',
            '        protected override void EditButton()', '        {', '            if (isPage)', '            {', '                LockP();',
            '            }', '            else', '            {', '                LockQ();', '            }', '        }',
            '        private void LockQ()', '        {', '            si.LockRange2(0, 0, 9, si.GetColumnIndex(colName), true);', '        }']
    R2 = Resolver(src2, {('C', 'LockQ'): (28, 31)}, [])
    chk('T680 속성 getter 반환식 후보 2개', len(R2.member_returns('colName')) == 2)
    chk('T680 호출 경로 else of (isPage) → isPage=False', R2.ctx_bool('LockQ', 'isPage') is False)
    chk('T680 호출 경로로 고른 반환식', R2.member_pick(('C', 'LockQ'), 'colName') == 'DefColumns.B_COL')
    # T684: EditButton 안의 행 상태 칸 숨김 검사 = 편집 모드 진입(TRUE) · 다른 메서드는 해석하지 않음
    src3 = ['        protected override void EditButton()', '        {', '            int xCol1 = sv.Columns[CAppSetting.StringAction].Index;',
            '            if (sv.Columns[xCol1].Visible == false)', '            {', '            }', '        }']
    R3 = Resolver(src3, {('C', 'EditButton'): (1, 7), ('C', 'Other'): (1, 7)}, [])
    chk('T684 EditButton Action 칸 숨김 = 편집 모드 진입', R3.atom(('C', 'EditButton'), 'sv.Columns[xCol1].Visible == false') == 'TRUE')
    chk('T684 else = 편집 모드 해제', R3.expr(('C', 'EditButton'), 'else of (sv.Columns[xCol1].Visible == false)') == 'FALSE')
    chk('T684 EditButton 밖은 종전(RAW)', 'RAW(' in R3.atom(('C', 'Other'), 'sv.Columns[xCol1].Visible == false'))
    # VMO 20261203042219_SELF_2: Columns.Get(GetColumnFromTag(…StringAction).Index) 형 + 전환(SwitchLock) 뒤 검사 = 방향 뒤집힘(DMF0045 EditButton:444 → :453)
    g_ = 'fps.ActiveSheet.Columns.Get(fps.ActiveSheet.GetColumnFromTag(null, CAppSetting.StringAction).Index).Visible'
    src4 = ['        protected override void EditButton()', '        {', '            siMain.SwitchLock();',
            '            if (' + g_ + ' == false)', '            {', '            }', '            if (' + g_ + ' == true)', '            {', '            }', '        }']
    R4 = Resolver(src4, {('C', 'EditButton'): (1, 10), ('C', 'Other'): (1, 10)}, [])
    chk('SELF_2 전환 뒤 Visible == false = 수정 모드 끝(FALSE)', R4.atom(('C', 'EditButton'), g_ + ' == false') == 'FALSE')
    chk('SELF_2 전환 뒤 Visible == true = 수정 모드(TRUE)', R4.atom(('C', 'EditButton'), g_ + ' == true') == 'TRUE')
    chk('SELF_2 전환 뒤 else of (Visible == false) = TRUE', R4.expr(('C', 'EditButton'), 'else of (' + g_ + ' == false)') == 'TRUE')
    src5 = ['        protected override void EditButton()', '        {', '            //siMain.SwitchLock(); 대신',
            '            if (' + g_ + ' == false)', '            {', '            }', '            siMain.SwitchLock();', '        }']
    R5 = Resolver(src5, {('C', 'EditButton'): (1, 8)}, [])
    chk('SELF_2 전환 없는(주석·검사 뒤) Columns.Get 형 = T684 방향(TRUE)', R5.atom(('C', 'EditButton'), g_ + ' == false') == 'TRUE')
    chk('SELF_2 EditButton 밖 Columns.Get 형 = RAW', 'RAW(' in R4.atom(('C', 'Other'), g_ + ' == false'))
    # VMO 20261203042220_SELF: 추가된 행 자리의 GetMaxRowIndex() > 0 = 참(DMF0045 InsertRow:988 → :1013 · DMF0003_1 EditButton:1241 → :1246)
    gm_ = 'siMain.GetMaxRowIndex() > 0'
    sgi = ['void InsertRow()', '{', '    // siMain.Insert(); 주석', '    FarPoint.Win.Spread.Cell insCell = siMain.Insert();', '    int iRow = siMain.ActiveRowIndex;',
           '    if (' + gm_ + ')', '    {', '        siMain.LockRange(iRow, 1, iRow, 1, true);', '    }', '}']
    Rgi = Resolver(sgi, {('C', 'InsertRow'): (1, len(sgi))}, []); Rgi.line = 8
    chk('SELF GetMaxRowIndex Insert() 뒤 = TRUE', Rgi.atom(('C', 'InsertRow'), gm_) == 'TRUE')
    sgs = ['void EditButton()', '{', '    if (siMain.GetValue(iRow, 1).ToString() != CAppSetting.StringY)', '    {',
           '        if (string.IsNullOrEmpty(siMain.GetText(iRow, siMain.GetColumnIndex(CAppSetting.StringAction))))', '            x();',
           '        else if (siMain.GetText(iRow, siMain.GetColumnIndex(CAppSetting.StringAction)) == CAppSetting.StringI && IsEditMode == true)', '        {',
           '            #region 칼럼', '            if (' + gm_ + ')', '            {', '                siMain.LockRange(iRow, 1, iRow, 1, true);', '            }', '        }', '    }', '}']
    Rgs = Resolver(sgs, {('C', 'EditButton'): (1, len(sgs))}, []); Rgs.line = 12
    chk('SELF GetMaxRowIndex StringI 분기 안 = TRUE', Rgs.atom(('C', 'EditButton'), gm_) == 'TRUE')
    sgn = ['void EditButton()', '{', '    // siMain.Insert();', '    if (siMain.GetText(iRow, siMain.GetColumnIndex(CAppSetting.StringAction)) == CAppSetting.StringU)', '    {',
           '        if (' + gm_ + ')', '        {', '            siMain.LockRange(iRow, 1, iRow, 1, true);', '        }', '    }', '}']
    Rgn = Resolver(sgn, {('C', 'EditButton'): (1, len(sgn))}, []); Rgn.line = 8
    chk('SELF GetMaxRowIndex Insert()·StringI 둘 다 없음 = RAW', 'RAW(' in Rgn.atom(('C', 'EditButton'), gm_))
    sg1 = [t.replace('> 0', '> 1') for t in sgi]
    Rg1 = Resolver(sg1, {('C', 'InsertRow'): (1, len(sg1))}, []); Rg1.line = 8
    chk("SELF GetMaxRowIndex '> 1' = RAW", 'RAW(' in Rg1.atom(('C', 'InsertRow'), 'siMain.GetMaxRowIndex() > 1'))
    # VMO 20261128084239_SELF: Division 값 앞 두 자리 비교(DMF0049 cs:983 필드 · DMF0021 cs:1041 괄호 감싼 컨트롤)
    sdv = ['private string gsDivision_id = "";', 'void Q()', '{', '  gsDivision_id = clbDivision.SelectedValue.ToString();', '}', 'void InsertRow()', '{', '}']
    Rdv = Resolver(sdv, {('C', 'InsertRow'): (6, 8)}, [])
    chk('DIV 앞 두 자리 = 조회조건 저장 필드', Rdv.lhs(('C', 'InsertRow'), 'gsDivision_id.Substring(0, 2)', '') == 'DIV[0:2]')
    chk('DIV 앞 두 자리 = 괄호 감싼 컨트롤', Rdv.lhs(('C', 'InsertRow'), '(clbDivision.ControlValues).Substring(0, 2)', '') == 'DIV[0:2]')
    chk('DIV 앞 두 자리 = 괄호 감싼 비교 원자', Rdv.atom(('C', 'InsertRow'), '(clbDivision.ControlValues).Substring(0, 2) == "81"') == 'DIV[0:2]=="81"')
    sdx = sdv[:4] + ['  gsDivision_id = dr["X"].ToString();'] + sdv[4:]
    Rdx = Resolver(sdx, {('C', 'InsertRow'): (7, 9)}, [])
    chk('대조: 다른 식이 섞인 필드 = 해석 안 함', Rdx.lhs(('C', 'InsertRow'), 'gsDivision_id.Substring(0, 2)', '') == '')
    # T745(VMO 20261129230812_SELF): 같은 메서드:줄이 여러 파일에 있을 때 근거 파일(앞 행 = 잠금을 계산한 클래스, 뒤 행 = 다른 클래스)
    f745 = lambda cls, ln, kind='GRID_LOCK', m='EditButton': {'file': f'Plan/{cls}.cs', 'class': cls, 'method': m, 'line': ln, 'kind': kind}
    a745 = [f745('A_1', '1067'), f745('A_1', '1070'), f745('A', '1067'), f745('A', '1070', 'EXPR'), f745('A', '969'), f745('A_T', '969', 'VAR')]
    k745 = lambda cls, ln: file_of(a745, cls).get(('EditButton', ln))
    chk('T745 같은 메서드·줄이 두 클래스에 있으면 그 클래스 파일', [k745('A_1', '1067'), k745('A_1', '1070'), k745('A', '1067'), k745('A', '969')] == ['A_1', 'A_1', 'A', 'A'])
    chk('T745 대조: 그 클래스에 없는 줄 = 종전(뒤에 나온 파일) · 모르는 줄 = 없음', k745('A_1', '969') == 'A_T' and k745('X', '1067') == 'A' and k745('A', '1') is None)
    p745 = [{**f745('A', '10'), 'file': 'P/A.Lock.cs'}, {**f745('A', '10', 'EXPR'), 'file': 'P/A.cs'}]
    chk('T745 같은 클래스 두 파일 = 잠금 문장이 있는 파일', file_of(p745, 'A') == {('EditButton', '10'): 'A.Lock'})
    # T763(VMO 20261130181533_SELF · DMF0049 제목 SP): 사업부 순서 2종 표본(40 = SORT 순서, 81 = ATTRIBUTE2 순서)
    s81 = 'FCST_TYPE PLANT_SITE_ID ITEM_ID NICK_NAME SCM_SITE_ID PRODUCT_GROUP CELL_PER_CAR MODULE_PER_CAR MODEL_TYPE INCOTERMS CURRENCY VERSION_NO MEASURE'.split()
    o763 = 'DIVISION_ID CUST_REPORT PRODUCT_GROUP ITEM_ID NICK_NAME CURRENCY SCM_SITE_ID VERSION_NO MEASURE FCST_TYPE PLANT_SITE_ID CELL_PER_CAR MODULE_PER_CAR MODEL_TYPE INCOTERMS'.split()
    d40 = [c for c in o763 if c == 'CUST_REPORT' or o763.index(c) <= o763.index('MEASURE')]
    d81 = ['DIVISION_ID'] + s81
    m763 = [{'COLUMN_NAME': c, 'VALID_YN': 'Y', 'DIVISION_ID': ','.join(([] if c not in d40 else ['40']) + ([] if c not in d81 else ['81', '81_UC']))} for c in o763]
    r763 = [{'_program_id': 'S', '_division': d, 'SHEET_NAME': 'M', 'COLUMN_NAME': c} for d, v in (('40', d40), ('81', d81), ('81_UC', d81), ('EE', [])) for c in v + ['M_202610']]
    g763 = div_orders(r763, m763, o763, 'S', 'M')
    chk('T763 사업부 묶음 2개와 조건(정적 칸 없는 EE 결과는 뺌)', [(d, c) for d, _, c in g763] == [(('40',), 'DIV=="40"'), (('81', '81_UC'), 'DIV[0:2]=="81"')] and [s for _, s, _ in g763] == [d40, d81])
    sp763 = lambda cond, f: div_union(f(o763), [(s, c, f(s)) for ds, s, c in g763 if any(div_ok(cond, d) for d in ds)])
    after = lambda o: span_cols(o, o.index('MEASURE') + 1, 'LAST', [])
    rng = lambda o: span_cols(o, o.index('FCST_TYPE'), o.index('MEASURE'), []) if 'FCST_TYPE' in o else None
    chk('T763 MEASURE+1 = 동적 칸만(종전은 MEASURE 뒤 정적 6칸)', sp763('', after) == (['<DYNAMIC:LOOP>'], {}) and len(after(o763)) == 6)
    chk('T763 FCST_TYPE~MEASURE = 13칸, 조건 없음(종전 0칸)', sp763('DIV[0:2]=="81"', rng) == (s81, {}) and rng(o763) == [])
    part = sp763('', lambda o: o[:o.index('NICK_NAME') + 1])
    chk('T763 일부 사업부에서만 범위에 드는 칸 = 그 사업부 조건 · 전부면 조건 없음', part[1].get('PRODUCT_GROUP') == 'DIV=="40"' and not {'DIVISION_ID', 'ITEM_ID', 'NICK_NAME', 'CUST_REPORT', 'FCST_TYPE'} & set(part[1]) and 'FCST_TYPE' in part[0])
    chk('T763 사업부 원자 = 맞는 사업부만', [div_ok(c, '81_UC') for c in ('DIV[0:2]=="81"', '!(DIV=="40")', 'DIV!="40" && RAW(a(b) == 1)', 'DIV=="40"', '!(DIV[0:2]=="81") && DIV=="82"')] == [True, True, True, False, False])
    chk('T763 조건 (b) 불충족(칸 1개 빠짐 · 사업부 결과 없음) = 종전', div_orders([r for r in r763 if (r['_division'], r['COLUMN_NAME']) != ('81', 'INCOTERMS')], m763, o763, 'S', 'M') == []
        and div_orders([r for r in r763 if r['_division'] != '81_UC'], m763, o763, 'S', 'M') == [])
    chk('T763 조건 (a) 불충족(순서 같음) · 다른 시트 = 종전', div_orders([r for r in r763 if r['_division'] == '40'], [m for m in m763 if m['DIVISION_ID'] == '40'], o763, 'S', 'M') == [] and div_orders(r763, m763, o763, 'S', 'X') == [])
    chk('T763 끝 칸이 없는 사업부뿐이면 종전 값', div_union(['A'], [(['B'], 'DIV=="1"', None)]) == (['A'], {}))
    # VMO 20261130224534_SELF_2: DMF0045 EditButton:449~533 FrozenCnt 0 이상 판정(표본 = 원문 줄)
    GV = 'F = Convert.ToInt16(siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.ShipFrozen)).ToString());'

    def nn(gv=GV, loop='for (int j = s; j < siMain.ActiveSheet.ColumnCount; j++)', sub='F = j - s;', x='x();', pre='', cols=('SHIP_FROZEN',), brace=True):
        s_ = ['public static string ShipFrozen = "SHIP_FROZEN";', 'void E()', '{', '  int F = 0;', '  ' + gv, '  ' + loop] + (['  {', '    ' + sub, '    ' + x, '  }'] if brace else ['    ' + sub]) + ['  ' + (pre or 'y();'), '  siMain.LockRange(iRow, s + F + 1, iRow, siMain.GetMaxColumnIndex(), true);', '}']
        return Resolver(s_, {('C', 'E'): (2, len(s_))}, []).nonneg_var(('C', 'E'), 'F', set(cols))
    chk('0 이상 변수 = 0 · 등록 조회 칸 · j - s(j 는 s 부터 커짐)', nn())
    chk('0 이상 변수 대조: 등록하지 않은 칸 · 다른 식 · 칸에 값을 쓰는 문장', not nn(cols=()) and not nn(gv='F = Foo();') and not nn(pre='siMain.SetValue(iRow, siMain.GetColumnIndex(DefColumns.ShipFrozen), -1);'))
    chk('0 이상 변수 대조: -= · -- · ref 전달 · 음수 대입', not any(nn(pre=p_) for p_ in ('F -= 1;', 'F--;', '--F;', 'G(ref F);', 'F = -1;')))
    chk('0 이상 변수 대조: for 시작 다름 · j-- · 중괄호 없음 · 본문에서 j, s 변경 · for 밖 대입', not any((
        nn(loop='for (int j = 0; j < n; j++)'), nn(loop='for (int j = s; j > 0; j--)'), nn(brace=False), nn(x='s = s + 5;'), nn(x='j -= 3;'), nn(sub='x();', pre='F = j - s;'))))
    _t5 = _tf.mkdtemp(); os.makedirs(os.path.join(_t5, 'Doc', 'asisfacts', 'db', 'modules'))

    def nc(body, sid_='DMF0045'):
        with open(os.path.join(_t5, 'Doc', 'asisfacts', 'db', 'modules', 'dbo.DMF0045_GET_SHIPMENT_REQUEST.sql'), 'w', encoding='utf-8') as f_:
            f_.write(body)
        return nonneg_cols(sid_, _t5)
    chk('0 이상 칸 = SP 원문에 ISNULL(FZ.SHIP_FROZEN,0) 이 있을 때만(주석 · 다른 화면 · 파일 없음 = 채택 안 함)', nc("SET @m = ',ISNULL(FZ.SHIP_FROZEN,0) AS SHIP_FROZEN '") == {'SHIP_FROZEN'}
        and not nc('-- ,ISNULL(FZ.SHIP_FROZEN,0) AS SHIP_FROZEN') and not nc(',FZ.SHIP_FROZEN AS SHIP_FROZEN') and not nc('ISNULL(FZ.SHIP_FROZEN,0) AS SHIP_FROZEN', 'DMF0049')
        and not nonneg_cols('DMF0045', os.path.join(_t5, 'none')))
    chk('0 이상 칸 SSP0046 = 실제 SP 원문 :1904 FN_GET_ANL_SHIP_FROZEN_DAY_CNT(…) AS SHIP_FROZEN', nonneg_cols('SSP0046') == {'SHIP_FROZEN'})
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
