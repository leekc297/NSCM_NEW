#!/usr/bin/env python3
"""make_testcases — 단위테스트(TestCases4) 를 '실제 사용자 흐름' 으로 재구성해 생성한다 (2026-10-27 사용자 지시).

  python tools/Docs/make_testcases.py <ID> [<ID> ...] [--out Doc/단위테스트]
  (make_docs.py 의 단위테스트 단계도 이 모듈을 쓴다 — build(ID) → (Workbook, 요약))

흐름 (테스트 시트 안의 순서 = 사용자가 화면을 쓰는 순서)
  1 디자인 → 2 조회조건 → 3 조회 → 4 INSERT(신규행 · 컬럼별) → 5 UPDATE(기존행 · 컬럼별 · 행 조건별)
  → 6 저장 검증·DB 반영 → 7 DELETE → 8 팝업 → 9 권한·Division CASCADE→CRUD → 10 공통·기타
시트 구성
  0.개요 · 테스트 시트(Division 별 작업이 필요한 화면 = Division 계열별 시트 / 아니면 '테스트' 1장)
  · 권한·Division 매트릭스 · 권한·Division 차이 목록 · 자동검증 전용 · 커버리지 대조
열 = 팀 TestCases4 34열 유지 + 앞쪽 신규 7열(흐름·세부 흐름·대상 구분·대상·행 구분·Division·권한) + 끝 3열(자동검증 결과·근거·원장 ID)

원천 (없으면 해당 축은 '원천 없음' 으로 정직 표기 — 빈 시트 금지)
  Doc/asisfacts/screens/<ID>/  grid_effective · edit_expect · cell_rules · lock_rules · combo_src · actions · sort_rules · controls
                               · dbmeta_dbo_TB_FX_GroupMenuAuth (AS-IS 권한 C/R/U/D)
  Doc/tobefacts/db/            menu · sheet_columns · proc_meta · btn_auth · user_group · user_group_menu · division · msg_master
  Doc/gen/<ID>/                search_cond.json · msg_map.json
  Doc/verify/<ID>/             verify_ledger.csv (정합검증 원장 — 자동검증 결과 연결) · mapping_trace.csv (대조표 행 설명)
  tools/E2E/users.json         권한·Division 대표 사용자
"""
import sys, os, re, csv, json, glob, datetime, collections
HERE = os.path.dirname(os.path.abspath(__file__))
# 2026-12-03 VMO 20261202234728_SELF_2: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()(NSCM = 종전 tools/Docs/../.. 와 그 아래 tools). import 실패 = 종전 계산
_HARNESS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'Harness')
try:
    if _HARNESS_DIR not in sys.path:
        sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    ROOT = _vc.project_root()
    TOOLS = _vc.tools_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
    TOOLS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
sys.path.insert(0, os.path.join(TOOLS, 'Harness', 'verify'))  # asis_variant
from asis_variant import is_main  # 2026-11-09 T172: variant 'only' 화면(SSP 등 180) = 현행 — 판정 단일 원천

TODAY = datetime.date.today().strftime('%Y-%m-%d')
# 2026-12-11 VMO 20261201195718_SELF: 문서 생성 업무 입력값(Doc/gen/<ID>/_doc_inputs.json 의 author, date)을 작성 표시에 씀. 파일이 없으면 종전처럼 TODAY, 작성자 없음
def doc_inputs(ID):
    """(작성일, 작성자). 파일이 없거나 값이 비면 (TODAY, ''). make_docs.doc_inputs 와 같은 규칙"""
    f = os.path.join(ROOT, 'Doc', 'gen', ID, '_doc_inputs.json')
    if not os.path.isfile(f): return TODAY, ''
    try:
        d = json.load(open(f, encoding='utf-8-sig'))
    except Exception as e:
        print(f'[{ID}] [WARN] 문서 입력값 파일 읽기 실패, 작성일 {TODAY}, 작성자 빈칸으로 씀: {e}'); return TODAY, ''
    return (str(d.get('date') or '').strip() or TODAY), str(d.get('author') or '').strip()
FONT_NAME = '맑은 고딕'
BASE_F = Font(name=FONT_NAME, size=10); BOLD_F = Font(name=FONT_NAME, size=10, bold=True)
TITLE_F = Font(name=FONT_NAME, size=14, bold=True, color='1F4E79')
HDR_FILL = PatternFill('solid', fgColor='1F4E78'); HDR_F = Font(name=FONT_NAME, size=10, bold=True, color='FFFFFF')
NEW_HDR_FILL = PatternFill('solid', fgColor='7030A0')      # 신규 열 헤더(팀 양식 열과 구분)
BODY_FILL = PatternFill('solid', fgColor='FDE9D9'); FLOW_FILL = PatternFill('solid', fgColor='DDEBF7')
RES_FILL = {'PASS': PatternFill('solid', fgColor='E2F0D9'), 'FAIL': PatternFill('solid', fgColor='F8D7DA'), '판정필요': PatternFill('solid', fgColor='FFF2CC'),
            'NA': PatternFill('solid', fgColor='EDEDED'), '미검증': PatternFill('solid', fgColor='FFFFFF')}
GAP_FILL = PatternFill('solid', fgColor='FFE699')
WRAP = Alignment(wrap_text=True, vertical='top'); CENTER = Alignment(horizontal='center', vertical='center', wrap_text=True)
THIN = Border(*[Side(style='thin', color='B0B0B0')] * 4)

# ── 열 정의 ────────────────────────────────────────────────────────────────────
TEAM_HEADERS = ['No', '테스트ID', '시나리오 ID', '', '', '시나리오', '구분', '타임라인', '스케줄\n(주기)', '단계', '버전타입', '화면 ID', '테스트명', '점검\n구분', '테스트데이터', '예상결과',
                'As-IS Image ', 'TGT 테이블', 'TGT Measure', 'SRC 테이블', 'SRC Measure/원천', '설명', '삭제/복사구간', '비고', '실행절차', 'JOB (Full Name)', '프로시저 (Full Name)',
                '건수\n(As-Is/MSSQL)', '검증방법\n(As-Is/MSSQL)', '건수\n(To-Be/Oracle)', '검증방법\n(To-Be/Oracle)', '결과\n(P/F)', '실행일', '수행자']
TEAM_WIDTHS = [5, 18, 10, 3, 3, 22, 6, 8, 8, 8, 8, 10, 40, 8, 34, 52, 8, 24, 18, 24, 26, 30, 10, 34, 46, 24, 30, 10, 16, 10, 30, 8, 10, 10]
NEW_FRONT = [('흐름', 14), ('세부 흐름', 16), ('대상 구분', 12), ('대상', 26), ('행 구분', 12), ('Division', 10), ('권한(역할)', 22)]
NEW_TAIL = [('자동검증 결과', 11), ('자동검증 근거', 60), ('원장 ID', 22)]
HEADERS = TEAM_HEADERS[:2] + [h for h, _ in NEW_FRONT] + TEAM_HEADERS[2:] + [h for h, _ in NEW_TAIL]
WIDTHS = TEAM_WIDTHS[:2] + [w for _, w in NEW_FRONT] + TEAM_WIDTHS[2:] + [w for _, w in NEW_TAIL]
NEW_COLS = set(range(3, 3 + len(NEW_FRONT))) | set(range(len(HEADERS) - len(NEW_TAIL) + 1, len(HEADERS) + 1))
COL = {h: i + 1 for i, h in enumerate(HEADERS) if h}

FLOWS = [('DS', '1 디자인'), ('SC', '2 조회조건'), ('SR', '3 조회'), ('IN', '4 INSERT'), ('UP', '5 UPDATE'), ('SV', '6 저장 검증·DB 반영'),
         ('DL', '7 DELETE'), ('PU', '8 팝업'), ('RD', '9 권한·Division CASCADE→CRUD'), ('ET', '10 공통·기타')]
FLOW_NAME = dict(FLOWS); FLOW_ORDER = {k: i for i, (k, _) in enumerate(FLOWS)}
STAGE = {'DS': '조회', 'SC': '조회', 'SR': '조회', 'IN': '입력', 'UP': '수정', 'SV': '저장', 'DL': '삭제', 'PU': '조회', 'RD': '권한', 'ET': '조회'}

# 표준 권한 (2026-10-27 사용자 지시) — SCP 5종 · SSP 3종. 그 외 도메인 = 메뉴 접근(user_group_menu) 권한 그룹
STD_ROLES = {'SCP': ['SCP Planner', 'SCP Tester', 'SCM Viewer', 'ADMIN', 'SCM PI Admin'], 'SSP': ['SSP ADMIN', 'SSP Planner', 'SSP Viewer']}
EDIT_TP = {'S': ('N', 'N'), 'O': ('Y', 'Y'), 'M': ('Y', 'Y'), 'IO': ('Y', 'N'), 'IM': ('Y', 'N')}   # (신규행, 기존행) — column-lookup-meta-standard §2.1
AUDIT_COLS = {'CREATED_BY': '로그인 사용자 ID', 'CREATION_DATE': '저장 시각', 'LAST_UPDATED_BY': '로그인 사용자 ID', 'LAST_UPDATE_DATE': '저장 시각'}
SYS_ROLES_RE = re.compile(r'admin', re.I)


# ── 원천 읽기 ──────────────────────────────────────────────────────────────────
def read_csv(p):
    if not os.path.exists(p): return []
    with open(p, encoding='utf-8-sig', newline='') as f: return list(csv.DictReader(f))
def read_json(p, default=None):
    try: return json.load(open(p, encoding='utf-8-sig'))
    except Exception: return default
def up(s): return (s or '').strip().upper()
def fam(d): return (d or '').split('_')[0]

def clean_expr(s):
    """AS-IS C# 조건식을 사람이 읽을 수 있게 — 컬럼 참조만 남긴다(원문은 '설명' 열에 그대로)"""
    s = s or ''
    s = re.sub(r'siMain\.ActiveSheet\.GetText\(\s*\w+\s*,\s*siMain\.GetColumnIndex\(DefColumns\.(\w+)\)\)(\.ToString\(\))?', r'[\1]', s)
    s = re.sub(r'siMain\.(Get(Text|Value))\(\s*\w+\s*,\s*siMain\.GetColumnIndex\(DefColumns\.(\w+)\)\)(\.ToString\(\))?', r'[\3]', s)
    s = re.sub(r'siMain\.GetColumnIndex\(DefColumns\.(\w+)\)', r'[\1]', s)
    s = re.sub(r'DefColumns\.(\w+)', r'[\1]', s)
    s = s.replace('▸', ' → ').replace('string.IsNullOrEmpty', '빈값').replace('String.IsNullOrEmpty', '빈값')
    return re.sub(r'\s+', ' ', s).strip()

# 2026-12-03 개선안 20261201110038_SELF: 시험 문서 문장의 원천 파일 이름(.csv)을 업무 말로 바꿈. 경로째 지움
CSV_WORD = {
    'verify_ledger': '정합검증 원장', 'mapping_trace': '대조표 행 설명', 'i18n_lang': '언어 전환 측정 기록', 'check_maturity': '검사 확정 목록',
    'search_cond': '조회조건 기준표', 'files': '파일 목록', 'actions': '액션 목록', 'controls': '컨트롤 목록', 'grid_effective': '그리드 컬럼 목록',
    'cell_rules': '셀 입력 규칙', 'lock_rules': '잠금 규칙', 'sort_rules': '조회 정렬 규칙', 'combo_src': '콤보 원천표', 'edit_expect': '편집 기대',
    'col_alias': '컬럼 별칭표', 'expected_source_rank': '기대원천 순위표', 'sheet_columns': '컬럼 메타', 'proc_meta': 'SP 배선 메타',
    'btn_auth': '버튼 권한 메타', 'user_group_menu': '메뉴 권한 메타', 'dbmeta_dbo_TB_FX_GroupMenuAuth': 'AS-IS 권한 메타',
    'n1_migration_gap_keys': '이관 누락 키 목록', 'endpoints': '호출 SP 목록', 'detect_rules': '검사 규칙 목록',
}
CSV_RE = re.compile(r'(?<![A-Za-z0-9_])(?:[A-Za-z0-9_.<>*-]+/)*([A-Za-z0-9_<>*-]+?)(\.order)?\.csv\b', re.I)
def biz_words(s):
    if not isinstance(s, str) or '.csv' not in s.lower(): return s
    def rep(m):
        if m.group(2): return '정렬 골든'
        return CSV_WORD.get(m.group(1)) or (m.group(1).replace('_', ' ') + ' 목록')
    return CSV_RE.sub(rep, s)

def cols_in(text, known):
    return [c for c in dict.fromkeys(re.findall(r'[A-Z][A-Z0-9_]{2,}', up(text))) if c in known]


class Screen:
    def __init__(self, ID):
        self.ID = ID; self.domain = re.match(r'[A-Z]+', ID).group(0)
        sys.path.insert(0, HERE); import ui_design  # 화면ID, 사내 메뉴 ID, AS-IS ID 대응은 ui_design_split.csv 1곳(R309). 산출물 이름은 화면ID 그대로
        mid = ((ui_design.split_rule(ID) or {}).get('meta_id') or ID).upper()
        aid = ui_design.asis_id_of(ID)[0] or ID  # 대응이 없으면 화면ID
        P = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', aid); D = os.path.join(ROOT, 'Doc', 'tobefacts', 'db'); G = os.path.join(ROOT, 'Doc', 'gen', ID)
        V = os.path.join(ROOT, 'Doc', 'verify', ID)
        self.pack = P  # AS-IS 자료 폴더(AS-IS ID 기준). endpoints.csv, is_main 도 같은 폴더를 씀
        self.src_used = []
        def rc(path, label):
            rows = read_csv(path)
            self.src_used.append((label, os.path.relpath(path, ROOT).replace('\\', '/'), len(rows) if os.path.exists(path) else '없음'))
            return rows
        self.grid_eff = rc(os.path.join(P, 'grid_effective.csv'), 'AS-IS 컬럼 Division 별 표시')
        self.edit_expect = rc(os.path.join(P, 'edit_expect.csv'), 'AS-IS 컬럼 편집 기대(신규행·기존행)')
        self.cell_rules = rc(os.path.join(P, 'cell_rules.csv'), 'AS-IS 셀 입력 규칙')
        self.lock_rules = rc(os.path.join(P, 'lock_rules.csv'), 'AS-IS 잠금 규칙')
        self.combo_src = rc(os.path.join(P, 'combo_src.csv'), 'AS-IS 콤보 원천')
        self.actions = rc(os.path.join(P, 'actions.csv'), 'AS-IS 액션(이벤트 처리 문장)')
        self.sort_rules = rc(os.path.join(P, 'sort_rules.csv'), 'AS-IS 조회 정렬')
        self.controls = rc(os.path.join(P, 'controls.csv'), 'AS-IS 컨트롤')
        self.asis_acl = rc(os.path.join(P, 'dbmeta_dbo_TB_FX_GroupMenuAuth.csv'), 'AS-IS 권한(C/R/U/D)')
        menu = read_csv(os.path.join(D, 'menu.csv'))
        self.sheet_cols = [r for r in rc(os.path.join(D, 'sheet_columns.csv'), 'TO-BE 컬럼 메타') if up(r.get('program_id')) == mid]
        self.proc_meta = [r for r in rc(os.path.join(D, 'proc_meta.csv'), 'TO-BE SP 배선') if up(r.get('menu_id')) == mid and r.get('use_yn', 'Y') != 'N']
        self.btn_auth = [r for r in rc(os.path.join(D, 'btn_auth.csv'), 'TO-BE 버튼 권한') if up(r.get('mnu_id')) == mid and r.get('use_yn', 'Y') != 'N']
        self.group_menu = [r for r in rc(os.path.join(D, 'user_group_menu.csv'), 'TO-BE 메뉴 권한') if up(r.get('mnu_id')) == mid]
        self.groups = {r['user_gr_id']: r for r in read_csv(os.path.join(D, 'user_group.csv')) if r.get('user_gr_id') not in ('-', '')}
        self.divisions = [r for r in read_csv(os.path.join(D, 'division.csv')) if r.get('valid_yn', 'Y') == 'Y']
        self.msg_master = {up(r.get('msg_id') or r.get('msg_cd') or ''): r for r in read_csv(os.path.join(D, 'msg_master.csv'))}
        self.search_cond = read_json(os.path.join(G, 'search_cond.json'), {}) or {}
        self.msg_map = {m['asis']: m for m in (read_json(os.path.join(G, 'msg_map.json'), {}) or {}).get('map', [])}
        self.ledger = rc(os.path.join(V, 'verify_ledger.csv'), '정합검증 원장')
        self.trace = {r['row_id']: r for r in read_csv(os.path.join(V, 'mapping_trace.csv'))}
        self.users = read_json(os.path.join(TOOLS, 'E2E', 'users.json'), {}) or {}
        # 2026-10-27: 명부 영역 분리 — SCP·SSP 화면은 areas.SCP/SSP, 그 외(DM UI·공통 UI)는 areas.DM. 구 구조(최상위 divisions/admins)도 읽는다
        ar = self.users.get('areas') or {}
        self.roster_area = 'SCP' if ID.startswith('SCP') else 'SSP' if ID.startswith('SSP') else 'DM'
        self.roster = ar.get(self.roster_area) or ar.get('DM') or self.users
        mrow = next((m for m in menu if up(m.get('mnu_id')) == mid), None)
        self.name = (mrow or {}).get('mnu_desc') or ID
        path, cur, seen = [], mrow, set()
        while cur and cur.get('mnu_id') not in seen:
            seen.add(cur.get('mnu_id')); path.insert(0, cur.get('mnu_desc') or cur.get('mnu_id')); upm = cur.get('uppr_mnu_id'); cur = next((m for m in menu if m.get('mnu_id') == upm), None)
        self.menu_path = ' > '.join(path)
        # 프로시저
        self.proc_by_btn = collections.defaultdict(list)
        for r in self.proc_meta: self.proc_by_btn[up(r.get('btn'))].append(f"{r.get('proc') or r.get('proc_nm')}")
        self.sheets = list(dict.fromkeys(r.get('sheet') for r in self.proc_meta if r.get('sheet'))) or list(dict.fromkeys(r.get('sheet_name') for r in self.sheet_cols))
        self.main_sheet = (self.sheet_cols[0].get('sheet_name') if self.sheet_cols else (self.sheets[0] if self.sheets else 'main'))
        self.tgt_tables = self._write_tables()
        self._columns(); self._division_axis(); self._roles()

    # 저장 대상 테이블 — AS-IS endpoints objects(쓰기) 기준
    def _write_tables(self):
        acc = collections.OrderedDict()
        for e in read_csv(os.path.join(self.pack, 'endpoints.csv')):
            for tok in re.split(r'[,\s]+', e.get('objects') or ''):
                if ':' not in tok: continue
                op, name = tok.split(':', 1); name = name.strip()
                if not re.fullmatch(r'[A-Za-z][A-Za-z0-9_.]{2,}', name or ''): continue
                if op.upper() in ('INSERT', 'UPDATE', 'DELETE', 'MERGE'): acc.setdefault(name, set()).add(op.upper())
        return acc

    def _columns(self):
        """메인 그리드 컬럼 = TO-BE 메타(정렬순) ∪ AS-IS 편집 기대 — 한쪽에만 있으면 격차로 표기"""
        tobe = {}
        for r in sorted(self.sheet_cols, key=lambda r: (r.get('sheet_name') or '', float(r.get('sort_order_no') or 0))):
            if (r.get('sheet_name') or '') != self.main_sheet: continue
            tobe.setdefault(up(r['column_name']), r)
        ee = {up(r['column']): r for r in self.edit_expect}
        cr = {}
        for r in self.cell_rules: cr.setdefault(up(r['column']), r)
        self.asis_vis = {}
        main_asis_sheet = None
        if self.grid_eff:
            cnt = collections.Counter(r['sheet'] for r in self.grid_eff)
            # AS-IS 메인 시트 = TO-BE 메인 시트명과 같은 이름(대소문자 무시) 우선, 없으면 컬럼 교집합이 가장 큰 시트
            main_asis_sheet = next((s for s in cnt if up(s) == up(self.main_sheet)), None) or max(cnt, key=lambda s: len({up(r['column']) for r in self.grid_eff if r['sheet'] == s} & set(tobe)))
            for r in self.grid_eff:
                if r['sheet'] == main_asis_sheet: self.asis_vis[up(r['column'])] = r
        self.asis_main_sheet = main_asis_sheet
        self.popup_grids = sorted({r['sheet'] for r in self.grid_eff} - {main_asis_sheet}) if self.grid_eff else []
        names = list(tobe) + [c for c in ee if c not in tobe] + [c for c in self.asis_vis if c not in tobe and c not in ee]
        self.cols = []
        for c in names:
            t = tobe.get(c); e = ee.get(c); a = self.asis_vis.get(c)
            tp = (t or {}).get('input_tp_cd') or ''
            self.cols.append({
                'name': c, 'label': (t or {}).get('column_label_name') or (a or {}).get('label') or c,
                'tobe': t, 'asis_edit': e, 'asis_vis': a, 'cell': cr.get(c), 'tp': tp,
                'tobe_new': EDIT_TP.get(tp, ('?', '?'))[0] if t else '-', 'tobe_old': EDIT_TP.get(tp, ('?', '?'))[1] if t else '-',
                'visible_tobe': (t or {}).get('visible_flag') == 'Y',
                'visible_asis': (e or {}).get('asis_visible', '') == 'Y' if e else bool(a),
                'required': bool(t and (t.get('column_label_name') or '').rstrip().endswith('*')) or tp in ('IM', 'M'),
                'ctrl': (t or {}).get('cell_control_object_type_code') or '',
            })
        self.known_cols = {c['name'] for c in self.cols}
        self.grid_combo = collections.defaultdict(list)
        for r in self.combo_src:
            if r.get('target_kind') == 'GRID': self.grid_combo[up(r['target'])].append(r)

    def _division_axis(self):
        """Division 별 작업 필요 판정 — ① 컬럼 표시가 Division 계열마다 다름 ② AS-IS 분기가 특정 Division 코드를 비교"""
        # Division 후보에서 빠지는 계열 — ① combo_src 필터 ② 콤보 원천 SP 의 해당 코드 분기 본문(ATTRIBUTE3 <> 'EE' 등, 예 UP_FX_GetCommonDataList 'MyDivision')
        excl = set(); codes = set()
        for r in self.combo_src:
            if r.get('target_kind') == 'SEARCH' and re.search(r'division', r.get('target', '') + r.get('code', ''), re.I):
                excl |= set(re.findall(r"ATTRIBUTE3\s*<>\s*'(\w+)'", r.get('filters', '')))
                if r.get('code'): codes.add(r['code'])
        if not codes:
            for r in self.actions: codes |= set(re.findall(r'"(MyDivision\w*|Division\w*)"', r.get('raw', '')))
        self.div_src_note = ''
        for code in sorted(codes):
            for f in glob.glob(os.path.join(ROOT, 'Doc', 'asisfacts', 'db', 'modules', 'dbo.UP_FX_GetCommonDataList*.sql')):
                txt = open(f, encoding='utf-8-sig', errors='replace').read()
                m = re.search(r"@Code\s*=\s*'" + re.escape(code) + r"'(.{0,3000}?)(?:\bIF\s+@Code\b|\Z)", txt, re.S | re.I)
                if not m: continue
                body = '\n'.join(l for l in m.group(1).split('\n') if not l.strip().startswith('--'))
                found = set(re.findall(r"ATTRIBUTE3\s*<>\s*'(\w+)'", body))
                if found: excl |= found; self.div_src_note = f"{os.path.basename(f)} '{code}' 분기 ATTRIBUTE3 <> {', '.join(sorted(found))}"
        self.div_excluded = sorted(excl)
        fams = list(dict.fromkeys(fam(d['division_id']) for d in self.divisions))
        self.families = [f for f in fams if f not in excl] or ['40', '81', '82']
        self.div_reasons = []
        if self.grid_eff:
            divcols = [k for k in self.grid_eff[0] if k not in ('sheet', 'sheet_rule', 'column', 'label', 'source')]
            roots = [f for f in self.families if f in divcols]
            for r in self.grid_eff:
                vals = {f: (r.get(f) or '').replace('→', '').strip() for f in roots}
                norm = {f: asis_state(v) for f, v in vals.items()}
                if len(set(norm.values())) > 1:
                    self.div_reasons.append(('컬럼 표시', f"{r['sheet']}.{r['column']}", ' · '.join(f'{f}={v}' for f, v in norm.items())))
        lit = collections.defaultdict(set)
        for r in self.actions:
            for m in re.finditer(r'(\w*[Dd]ivision\w*)\s*(?:==|!=|\.Equals\(|\.Contains\()\s*"(\w+)"', r.get('guard', '') + ' ' + r.get('raw', '')):
                if fam(m.group(2)) in self.families or m.group(2) in self.families:
                    lit[(r['method'], m.group(2))].add(r['line'])
        for (meth, code), lines in sorted(lit.items()):
            self.div_reasons.append(('AS-IS 분기', f'{meth} (Division = {code})', f"줄 {', '.join(sorted(lines, key=int)[:6])}"))
        self.split = bool(self.div_reasons)
        self.div_literal_actions = lit

    def _roles(self):
        std = STD_ROLES.get(self.domain)
        menu_groups = [r['user_gr_id'] for r in self.group_menu if r.get('use_yn') == 'Y']
        self.roles = std or menu_groups or sorted({r['user_gr_id'] for r in self.btn_auth})
        self.extra_roles = [g for g in menu_groups if g not in self.roles]
        self.btn_by_role = collections.defaultdict(set)
        for r in self.btn_auth: self.btn_by_role[up(r['user_gr_id'])].add(up(r.get('mnu_btn_cd')) + ('' if (r.get('sht_nm') or '') == self.main_sheet or not r.get('sht_nm') else f"@{r.get('sht_nm')}"))
        self.acl = {up(r['GroupID']): r for r in self.asis_acl}
        self.menu_on = {up(r['user_gr_id']): r.get('use_yn') for r in self.group_menu}
        self.buttons = sorted({up(r.get('mnu_btn_cd')) for r in self.btn_auth} | ({'INSERT', 'SAVE', 'DELETE'} if any(a.get('BasicACLC') == '1' for a in self.asis_acl) else set()))

    def search_order(self):
        """조회조건 목록 — ① 조회조건 기준표 적용본(search_cond.json) ② AS-IS 콤보 원천 ③ TO-BE E2E 계획 fields ④ AS-IS 조회 패널 컨트롤"""
        if getattr(self, '_order', None) is not None: return self._order
        o = self.search_cond.get('order') or []
        src = '조회조건 기준표(search_cond.json)'
        if not o:
            seen = []
            for r in self.combo_src:
                if r.get('target_kind') == 'SEARCH' and r['target'] not in [x['ctl'] for x in seen]:
                    seen.append({'ctl': r['target'], 'label': r['label'], 'tobe': r['label'], 'seq': len(seen) + 1, 'usage': 'USE'})
            o, src = seen, 'AS-IS 콤보 원천(combo_src)'
        if not o:
            plan = read_json(os.path.join(ROOT, 'Doc', 'gen', self.ID, 'e2e_plan.json'), {}) or {}
            fl = plan.get('fields') or []
            o = [{'ctl': f.get('name') or f.get('key') or f.get('label'), 'label': f.get('label') or f.get('name'), 'tobe': f.get('label') or f.get('name'), 'seq': i + 1, 'usage': 'USE'} for i, f in enumerate(fl) if (f.get('label') or f.get('name'))]
            src = 'TO-BE E2E 계획 fields(e2e_plan.json)'
        if not o:
            pat = re.compile(r'(UsrCheckedList|UsrCombo|UsrTextBox|UsrDate|DateEdit|UsrRadio|UsrCheck|TextEdit|ComboBox)', re.I)
            cur = [c for c in self.controls if is_main(c, self.pack) and pat.search(c.get('type') or '') and re.match(r'(clb|cbo|txt|dtp|dte|rdo|chk)', c.get('name') or '', re.I)]
            o = [{'ctl': c['name'], 'label': re.sub(r'^(clb|cbo|txt|dtp|dte|rdo|chk)', '', c['name'], flags=re.I), 'tobe': re.sub(r'^(clb|cbo|txt|dtp|dte|rdo|chk)', '', c['name'], flags=re.I), 'seq': i + 1, 'usage': 'USE'} for i, c in enumerate(cur)]
            src = 'AS-IS 조회 컨트롤(controls.csv — 라벨은 컨트롤명 기준, 화면 라벨 확인 필요)'
        self._order, self.search_src = o, (src if o else '원천 없음')
        return o
    @property
    def test_mode(self):
        m = ((self.users.get('screens') or {}).get(self.ID) or {}).get('mode')
        return m if m in ('single', 'admin', 'division') else 'single'
    @property
    def test_mode_src(self):
        return 'users.json screens 지정' if ((self.users.get('screens') or {}).get(self.ID) or {}).get('mode') else '기본 — 화면 미지정'
    def single_account(self, family):
        """기본 계정 1개 — 영역 ADMIN(users.json admins '<도메인> ADMIN'), 없으면 영역 PLANNER(divisions[계열])"""
        adm = (self.roster.get('admins') or {})
        area = {'DMF': 'DM ADMIN', 'SCP': 'SCP ADMIN', 'SSP': 'SSP ADMIN'}.get(self.domain, f'{self.domain} ADMIN')
        for k, v in adm.items():
            if up(k) == up(area) and v: return 'ADMIN', (v[0] if isinstance(v, list) else v)
        for f in [family] + self.families:   # SCP·SSP 목록 — ADMIN 역할(그룹 'ADMIN' / 'SSP ADMIN') 이 Division 별로 들어 있다
            for k, v in ((self.roster.get('divisions') or {}).get(f) or {}).items():
                if v and up(k) in ('ADMIN', up(area)): return k, v
        plan = {'DMF': 'DM Planner', 'SCP': 'SCP Planner', 'SSP': 'SSP Planner'}.get(self.domain, 'Planner')
        for f in [family] + self.families:
            for k, v in ((self.roster.get('divisions') or {}).get(f) or {}).items():
                if up(k) == up(plan): return plan, v
        return '', ''
    def role_btns(self, role):
        return {b for b in self.btn_by_role.get(up(role), set()) if '@' not in b}
    def role_acl(self, role):
        a = self.acl.get(up(role))
        if not a: return None
        return {'C': a.get('BasicACLC') == '1', 'R': a.get('BasicACLR') == '1', 'U': a.get('BasicACLU') == '1', 'D': a.get('BasicACLD') == '1'}
    def rep_user(self, role, family):
        divs = self.roster.get('divisions') or {}
        for k, v in (divs.get(family) or {}).items():
            if up(k) == up(role): return v
        adm = self.roster.get('admins') or {}
        for k, v in adm.items():
            if up(k) == up(role) or (up(role) == 'ADMIN' and up(k) == f'{self.domain} ADMIN'):
                return v[0] if isinstance(v, list) and v else v
        return ''

    def msg(self, asis_id):
        m = self.msg_map.get(asis_id)
        if m: return f"{m.get('tobe') or '?'} : {m.get('tobeText') or m.get('asisText') or ''}" + ('' if m.get('sameId') else f' (AS-IS {asis_id})')
        mm = self.msg_master.get(up(asis_id))
        if mm: return f"{asis_id} : {mm.get('msg_text_ko') or mm.get('msg_ko') or mm.get('msg_desc') or ''}"
        return f'{asis_id} : (문구 원천 없음 — 사내 MSG 등록 확인)'


# ── 원장 연결 ──────────────────────────────────────────────────────────────────
class Ledger:
    def __init__(self, S):
        self.S = S; self.rows = [r for r in S.ledger]; self.used = collections.defaultdict(set)   # row_id → {TC_ID}
        self.by_col = collections.defaultdict(list); self.by_cond = collections.defaultdict(list); self.by_rule = collections.defaultdict(list); self.by_trace = collections.defaultdict(list)
        conds = {up(c.get('ctl')): c for c in S.search_cond.get('order', [])}
        for r in self.rows:
            if r['rule_id'] == 'X-LOC': continue
            self.by_rule[r['rule_id']].append(r)
            tgt = r.get('target', ''); cnd = r.get('condition', '')
            info = {}
            if cnd.startswith('{'):
                try: info = json.loads(cnd)
                except Exception: info = {}
            if info.get('et') == 'ROW' or re.match(r'D\d{2}-\d+-\d+', tgt) or (r['source'] == 'TRACE' and info.get('et') == 'ENTRY'):
                self.by_trace[info.get('name') or tgt.split(' ')[0]].append(r); continue
            if r['area'] == '조회조건' or info.get('et') == 'CTRL' or tgt.startswith('조회조건'):
                lab = re.sub(r'^조회조건\s*', '', tgt).split(' / ')[0].strip()
                self.by_cond[up(lab)].append(r)
                for lb in (info.get('labels') or []): self.by_cond[up(lb)].append(r)
                continue
            cs = cols_in(tgt.split('(')[0] if '(' in tgt else tgt, S.known_cols) or [up(x) for x in (info.get('labels') or []) if up(x) in S.known_cols]
            for c in cs: self.by_col[c].append(r)
    def take(self, rows, tc):
        out = []
        seen = set()
        for r in rows:
            if r['row_id'] in seen: continue
            seen.add(r['row_id']); self.used[r['row_id']].add(tc); out.append(r)
        return out
    def col(self, c, rules=None, cond=None):
        return [r for r in self.by_col.get(c, []) if (rules is None or r['rule_id'] in rules) and (cond is None or cond(r))]
    def cond_rows(self, labels, rules=None):
        acc = []
        for l in labels: acc += [r for r in self.by_cond.get(up(l), []) if rules is None or r['rule_id'] in rules]
        return acc
    @staticmethod
    def verdict(rows):
        if not rows: return '미검증', ''
        res = [r['result'] for r in rows]
        v = 'FAIL' if 'FAIL' in res else '판정필요' if '판정필요' in res else 'PASS' if 'PASS' in res else 'NA'
        order = {'FAIL': 0, '판정필요': 1, 'PASS': 2, 'NA': 3}
        ev = []
        for r in sorted(rows, key=lambda r: order.get(r['result'], 9))[:4]:
            ev.append(f"[{r['result']} {r['rule_id']}] {(r.get('evidence') or r.get('expected') or '')[:220]}")
        cnt = collections.Counter(res)
        head = ' · '.join(f'{k} {v}' for k, v in cnt.items())
        return v, f'{head}\n' + '\n'.join(ev)


# ── TC 생성 ────────────────────────────────────────────────────────────────────
class TCB:
    def __init__(self, S, L, div=None):
        self.S, self.L, self.div = S, L, div; self.tcs = []; self.seq = collections.Counter()
    def add(self, flow, sub, kind, target, title, expect, steps, pre='', inp='', rowtype='', role='', msg='', check='(정상)', ledger=(), basis='', desc='',
            tgt='', tgt_col='', src='', src_detail='', proc='', verify='', gap=False):
        self.seq[flow] += 1
        tid = f"TC-{self.S.ID}-{('D' + self.div + '-') if self.div else ''}{flow}{self.seq[flow]:03d}"
        lrows = self.L.take(list(ledger), tid)
        v, ev = Ledger.verdict(lrows)
        self.tcs.append(dict(id=tid, flow=flow, sub=sub, kind=kind, target=target, rowtype=rowtype, div=self.div or (self.cur_div if hasattr(self, 'cur_div') else '전체'), role=role or '공통(메뉴 권한 보유)',
                             title=title, expect=expect, steps=steps, pre=pre, inp=inp, msg=msg, check=check, basis=basis, desc=desc, tgt=tgt, tgt_col=tgt_col, src=src,
                             src_detail=src_detail, proc=proc, verify=verify, auto=v, auto_ev=ev, lids=', '.join(r['row_id'] for r in lrows), gap=gap))
        return tid


def msg_of(S, raw):
    m = re.search(r'MSG\d+', raw or '')
    return S.msg(m.group(0)) if m else (raw or '')[:60]


def asis_state(v):
    """AS-IS grid_effective 값 → 표시 / 선택(개인화 선택 시 표시) / 숨김(공란 = 해당 Division 에 없음)"""
    v = (v or '').replace('→', ' ').strip()
    if not v or '숨김' in v: return '숨김'
    if '선택' in v: return '선택'
    return '표시'


def tobe_state(c, family):
    t = c['tobe']
    if not tobe_vis(c, family): return '숨김'
    return '선택' if (t.get('default_flag') == 'N') else '표시'


def div_cond_result(cond, family):
    """'해제 when … Division … == "81"' 같은 Division 리터럴 조건을 계열 하나에 대해 풀어 본다 → '편집 가능'/'편집 불가'/''"""
    if not family or not cond: return ''
    for seg in cond.split(' | '):
        m = re.match(r'\s*(해제|잠금) when (.*)', seg)
        if not m or not re.search(r'[Dd]ivision', m.group(2)): continue
        lits = re.findall(r'==\s*"(\w+)"', m.group(2))
        if not lits: continue
        neg = m.group(2).strip().startswith('else of')
        hit = any(fam(x) == family or x == family for x in lits)
        if neg: hit = not hit
        unlock = (m.group(1) == '해제')
        return '편집 가능' if (hit == unlock) else '편집 불가'
    return ''


def tobe_vis(c, family):
    """TO-BE 표시 — visible_flag=Y 이고 DIVISION_ID 토큰이 비었거나 해당 계열 포함 (hook #92 column-division-id-visibility)"""
    t = c['tobe']
    if not t or t.get('visible_flag') != 'Y': return False
    toks = [x.strip() for x in (t.get('division_id') or '').split(',') if x.strip() and x.strip() not in ('-', '/')]
    return not toks or not family or any(fam(x) == family for x in toks)


def vis_text(S, c, family):
    a = c['asis_vis']; av = '표시'
    if a and family and family in a: av = asis_state(a.get(family))
    elif a is None and c['asis_edit'] is not None: av = '표시' if c['visible_asis'] else '숨김'
    return av


def build_flows(S, L, div=None):
    """한 테스트 시트(전체 또는 Division 계열 하나)의 TC 를 흐름 순서로 만든다"""
    B = TCB(S, L, div); B.cur_div = div or '전체'
    fam_ = div or (S.families[0] if S.families else '')
    divtxt = f'Division {div} 계열 조회 상태' if div else 'Division = 권한 내 임의 1개(전 Division 동일 동작)'
    get_proc = ', '.join(S.proc_by_btn.get('SEARCH', [])); save_proc = ', '.join(S.proc_by_btn.get('SAVE', []))
    tgt = ', '.join(S.tgt_tables) or (save_proc and f'{save_proc} 저장 대상') or '-'
    cols = S.cols
    vis_cols = [c for c in cols if (tobe_vis(c, div) or vis_text(S, c, fam_) != '숨김')]

    # ── 1 디자인 ──
    B.add('DS', '화면 진입', '화면', S.name, f'{S.name} 메뉴 진입·화면 구성',
          [f'메뉴 경로 = {S.menu_path}', '조회조건 영역 → 버튼 영역 → 그리드 순서의 화면 구성이 화면설계서(디자인)와 같다', '조회 전 그리드 = 빈 상태(A10)', '탭 제목 = 화면명'],
          ['메뉴에서 화면을 연다', '화면 전체 배치를 디자인과 비교한다'], pre=f'{divtxt} / 메뉴 권한 보유 사용자',
          ledger=L.by_rule.get('A10', []) + L.by_rule.get('H4', []) + L.by_rule.get('J4', []) + [r for r in L.by_rule.get('G4', []) if r['area'] == '화면'], basis='O2 디자인')
    B.add('DS', '그리드 헤더', '그리드', S.main_sheet, '그리드 헤더 구성(행 수·병합·높이)·코너 No.',
          ['헤더 행 수·병합 범위 = AS-IS (H3)', '다단 헤더 높이 표준', '좌상단 코너 = No.'], ['조회 실행 전/후 헤더를 확인한다'], pre=divtxt,
          ledger=[r for r in L.by_rule.get('H3', []) if not cols_in(r['target'], S.known_cols)], basis='O1 AS-IS · O2 표준')
    for c in vis_cols:
        t = c['tobe'] or {}; cell = c['cell'] or {}
        fmt = []
        if cell.get('cell_type') == 'NUMBER': fmt.append(f"숫자 · 소수 {cell.get('decimals') or 0}자리" + (' · 천단위 구분' if cell.get('separator') == 'Y' else ''))
        if 'Date' in c['ctrl'] or cell.get('cell_type') in ('DATE', 'DATETIME'): fmt.append('날짜 형식')
        av = vis_text(S, c, fam_)
        expect = [f"헤더 라벨 = '{c['label']}'" + (' (필수 표시 *)' if c['required'] else ''),
                  f"표시 여부{f' (Division {div})' if div else ''} = {tobe_state(c, div)} (TO-BE 메타" + (f" DIVISION_ID={t.get('division_id')}" if t.get('division_id') not in (None, '', '-') else '') + f") · AS-IS {av}" + (' ⚠ 불일치' if t and tobe_state(c, div) != av else '') + ('  ※ 선택 = 기본 숨김 · 컬럼 설정에서 선택 시 표시' if '선택' in (av, tobe_state(c, div)) else ''),
                  f"기본 폭 = {t.get('column_width') or '-'}px (헤더 문구 이상)", f"셀 배경 = 편집 가능 셀 노랑 / 불가 흰색(신규행·기존행 각각 편집 규칙 따름)"]
        if fmt: expect.append('표시 형식 = ' + ' / '.join(fmt))
        if S.grid_combo.get(c['name']): expect.append('코드 컬럼은 Name(또는 AS-IS 와 같은 표시값)으로 표시(A2)')
        gap = bool(t) and tobe_state(c, div) != av
        if not t: expect.append('⚠ TO-BE 메타에 컬럼 없음 — AS-IS 에만 존재')
        B.add('DS', '컬럼 표시', '그리드 컬럼', f"{c['name']} ({c['label']})", f"[{c['label']}] 컬럼 헤더·표시·폭·정렬·형식", expect,
              ['조회 실행', f"[{c['label']}] 컬럼 헤더·값 정렬·형식·배경색을 확인한다"], pre=divtxt,
              ledger=L.col(c['name'], {'H1', 'H2', 'H3', 'H5', 'H8', 'H9', 'A2', 'A5', 'I3'}), basis='O1 AS-IS 표시 · O2 디자인 표준', gap=gap or not t,
              desc=f"TO-BE INPUT_TP_CD={c['tp'] or '-'} · CELL={c['ctrl'] or '-'}")
    B.add('DS', '다국어', '화면', S.name, '다국어(KO/EN) 라벨·메시지·콤보 표시',
          ['KO/EN 사용자 각각 라벨·버튼·메시지·콤보 항목 언어 일치', "'_' 폴백(미등록 라벨) 노출 0"], ['KO 사용자로 화면 확인', 'EN 사용자로 같은 화면 확인'], pre=divtxt,
          ledger=L.by_rule.get('I1', []) + L.by_rule.get('I2', []) + L.by_rule.get('I4', []), basis='O2 다국어 표준')

    # ── 2 조회조건 ──
    order = S.search_order()
    srch = {r['target']: r for r in S.combo_src if r.get('target_kind') == 'SEARCH'}
    for cnd in order:
        if cnd.get('usage') not in (None, 'USE'): continue
        ctl, lab = cnd['ctl'], cnd.get('tobe') or cnd.get('label')
        labs = [lab, cnd.get('label') or '', ctl]
        src_ = srch.get(ctl, {})
        is_div = bool(re.search(r'division', ctl, re.I))
        parent = 'Division' if 'DIVISION_ID' in (src_.get('filters') or '') and not is_div else ''
        srctxt = f"{src_.get('sp') or ''} {src_.get('code') or ''}".strip() or '원천 미확인'
        B.add('SC', '표시·기본값', '조회조건', lab, f"조회조건 [{lab}] 위치·라벨·기본값",
              [f"순서 {cnd.get('seq')} · 라벨 '{lab}'", '높이·크기 표준(36px)', '화면 진입 시 기본값 = AS-IS 초기값' + (' · 권한 Division 1개면 자동 선택' if is_div else '')],
              ['화면을 연다', f'[{lab}] 위치·라벨·초기값을 확인한다'], pre=divtxt, ledger=L.cond_rows(labs, {'H5', 'G4', 'G6', 'G7', 'SC1'}), basis='O2 조회조건 기준표(CR-071) · O1 AS-IS 초기값')
        if src_:
            B.add('SC', '후보 목록', '조회조건', lab, f"조회조건 [{lab}] 후보 목록",
                  ['후보에 빈 행·중복 없음', f'후보 집합 = AS-IS 원천({srctxt})' + (' + 사용자 권한 Division 필터' if is_div else '') + (f" · 필터 {clean_expr(src_.get('filters'))[:80]}" if src_.get('filters') else ''),
                   '정렬 = 원천 정렬', 'ALL·다중선택 사양 = AS-IS'], ['후보 목록을 연다', '목록·순서를 원천 결과와 비교한다'], pre=divtxt,
                  ledger=L.cond_rows(labs, {'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7'}), src_detail=srctxt, basis='O1 AS-IS 콤보 원천')
        if parent or is_div:
            B.add('SC', 'CASCADE', '조회조건', lab, f"조회조건 [{lab}] CASCADE" + (f" — 상위 {parent}" if parent else ' — 하위 조건 재구성'),
                  ([f'상위 [{parent}] 변경 → [{lab}] 후보가 선택 Division 의 값으로 재구성 · 선택값 초기화(ALL)'] if parent else ['[Div] 변경 → Division 필터를 쓰는 하위 조건(' + ', '.join(o.get('tobe') or o.get('label') for o in order if 'DIVISION_ID' in (srch.get(o['ctl'], {}).get('filters') or '')) + ') 후보 재구성']) +
                  ['CASCADE 후 조회 → 결과가 바뀐 조건을 만족'], ['상위 조건을 다른 값으로 바꾼다', '하위 조건 후보·값을 확인한다', '조회'], pre=divtxt,
                  ledger=L.cond_rows(labs, {'C1', 'C4'}), basis='O1 AS-IS SetChangeControl')
        B.add('SC', '결과 반영', '조회조건', lab, f"조회조건 [{lab}] 값 변경 → 조회 결과 반영",
              ['값 1개 선택 후 조회 → 결과 행 전체가 조건 만족', 'ALL → 특정값 → ALL 재조회 시 건수 복원', '텍스트 조건은 콤마 다중·대소문자 무시(해당 시)'],
              [f'[{lab}] 를 다른 값으로 바꿔 조회', '결과 행의 해당 컬럼 값을 확인', 'ALL 로 되돌려 재조회'], pre=divtxt,
              ledger=L.cond_rows(labs, {'G1', 'G2', 'G8'}) + L.cond_rows(labs), basis='O1 AS-IS 조회 결과')
    B.add('SC', '조회조건 저장', '조회조건', '조회조건 전체', '조회조건 저장·새 탭 복원',
          ['조회조건 저장 후 새 탭에서 복원(기간 조건은 저장 안 됨)'], ['조건 설정 → 저장', '새 탭으로 화면을 연다'], pre=divtxt, ledger=L.by_rule.get('G3', []), basis='O2 공통 표준')

    # ── 3 조회 ──
    req = [r for r in S.actions if 'checkRequiredOfSearch' in (r.get('target', '') + r.get('raw', ''))]
    B.add('SR', '필수 조건', '조회', S.name, '조회 필수 조건 검증', ['필수 조회조건 미입력 시 필수 메시지·조회 안 함' if req else '필수 조회조건 없음 — 조건 없이 조회 가능'],
          ['필수 조건을 비우고 조회'], pre=divtxt, check='(예외)', ledger=L.by_rule.get('E3', [])[:0], basis='O1 AS-IS checkRequiredOfSearch' if req else 'O1')
    B.add('SR', '조회 실행', '조회', S.name, '조회 건수·키 = AS-IS 동일 조건',
          ['같은 조건 AS-IS 건수와 일치(차이 행 0)', '코드 컬럼 표시값 = Name/AS-IS 표시', '재조회 시 전 시트 초기화 후 재채움', '조회·저장 SQL 오류 0'],
          ['조회조건 설정', '조회', 'AS-IS 동일 조건 건수와 비교'], pre=divtxt, proc=get_proc,
          ledger=L.by_rule.get('A1', []) + L.by_rule.get('A2', []) + L.by_rule.get('A3', []) + L.by_rule.get('A4', []) + L.by_rule.get('A7', []) + L.by_rule.get('A8', []) + L.by_rule.get('A9', []) + L.by_rule.get('F4', []),
          verify='AS-IS(MSSQL) 동일 조건 SP 건수 ↔ TO-BE 화면 건수', basis='O1 AS-IS 조회')
    for i, sr in enumerate(S.sort_rules, 1):
        if sr.get('kind') != 'SQL': continue
        B.add('SR', '결과 정렬', '조회', sr.get('sp'), f"결과 정렬 — {clean_expr(sr.get('guard')) or '기본'}",
              [f"행 순서 = {sr.get('keys') or sr.get('note') or '원천 순서'}" if sr.get('keys') else (sr.get('note') or 'ORDER BY 없음 — 임의 정렬 추가 금지')],
              ['해당 조건으로 조회', '행 순서를 확인'], pre=divtxt, inp=clean_expr(sr.get('guard')),
              ledger=[r for r in L.by_rule.get('A6', []) if (sr.get('sp') or '') in r['target'] and (clean_expr(sr.get('guard'))[:20] in clean_expr(r['condition']) or not sr.get('guard'))], basis='O1 AS-IS ORDER BY')
    B.add('SR', '그리드 조작', '공통 기능', S.name, 'Sort·Filter·컬럼 설정·Excel·Copy',
          ['Sort/Filter 적용·해제 시 전체 복원', '컬럼 설정 Default·저장 후 새 탭 유지', 'Excel = Name 표시·헤더 병합·틀고정', 'Ctrl 다중선택·Copy'],
          ['조회 후 공통 버튼(Sort·Filter·Column Setting·Excel)을 차례로 실행'], pre=divtxt,
          ledger=L.by_rule.get('K1', []) + L.by_rule.get('K2', []) + L.by_rule.get('K3', []) + L.by_rule.get('H7', []), basis='O2 공통 표준')
    B.add('SR', '성능', '조회', S.name, '조회 응답시간', ['조회 응답시간 기준 이내'], ['최대 범위로 조회'], pre=divtxt, ledger=L.by_rule.get('L1', []) + L.by_rule.get('L2', []), basis='O3')

    # ── 4 INSERT / 5 UPDATE — 컬럼별 ──
    defaults = collections.defaultdict(list)
    for r in S.actions:
        if re.search(r'Insert', r['method'], re.I) and r['kind'] in ('GRID_SET', 'VALUE_SET'):
            for cc in cols_in(r.get('raw', ''), S.known_cols)[:1]: defaults[cc].append(r)
    can_ins = 'INSERT' in S.buttons or any(re.search(r'Insert', r['method']) for r in S.actions)
    ins_msgs = [r for r in S.actions if re.search(r'Insert', r['method'], re.I) and r['kind'] == 'MESSAGE']
    if can_ins:
        B.add('IN', '행 추가', '버튼', 'INSERT', '신규행 추가(Insert) — 위치·초기 상태·전제조건',
              ['조회 전/후 Insert 동작 = AS-IS 전제조건', '신규행 위치·CRUD 상태 표시(신규)', '필터·Sort 상태에서도 Insert 정상'] +
              [f"조건 [{clean_expr(m['guard'])}] 이면 {msg_of(S, m['raw'])}" for m in ins_msgs],
              ['(조회 전) Insert', '조회 후 Insert', 'Filter 적용 상태에서 Insert'], pre=divtxt + ' / INSERT 권한 보유',
              ledger=L.by_rule.get('D4', []) + L.by_rule.get('D6', []) + L.by_rule.get('F5', []), msg='\n'.join(S.msg(re.search(r'MSG\d+', m['raw']).group(0)) for m in ins_msgs if re.search(r'MSG\d+', m['raw'])) or '없음',
              basis='O1 AS-IS InsertButton')
    for mode, flow in (('new', 'IN'), ('old', 'UP')):
        if mode == 'new' and not can_ins: continue
        rowlbl = '신규행' if mode == 'new' else '기존행'
        for c in cols:
            e = c['asis_edit'] or {}
            asis = e.get('new_row' if mode == 'new' else 'existing_row') or '-'
            cond = clean_expr(e.get('new_row_cond' if mode == 'new' else 'existing_cond'))
            tobe = c['tobe_new'] if mode == 'new' else c['tobe_old']
            if not tobe_vis(c, div) and vis_text(S, c, fam_) == '숨김' and asis in ('N', '-'): continue
            exp_edit = {'Y': '편집 가능', 'N': '편집 불가(잠금)', 'COND': f'조건부 — {cond}', '-': 'AS-IS 기대 없음'}.get(asis, asis)
            gap = (asis in ('Y', 'N') and tobe in ('Y', 'N') and asis != tobe)
            dres = div_cond_result(cond, div) if asis == 'COND' else ''
            if dres: exp_edit += f' → Division {div} 에서는 {dres}'
            expect = [f'{rowlbl} 편집 = {exp_edit} (AS-IS)', f"TO-BE 메타 INPUT_TP_CD={c['tp'] or '-'} → {rowlbl} {'편집 가능' if tobe == 'Y' else '편집 불가' if tobe == 'N' else '미정'}" + (' ⚠ AS-IS 와 불일치' if gap else '')]
            cell = c['cell'] or {}
            editable = asis in ('Y', 'COND') or (asis == '-' and tobe == 'Y')
            if editable:
                ed = c['ctrl'] or cell.get('cell_type') or 'TEXT'
                expect.append(f'에디터 = {ed}')
                if cell.get('cell_type') == 'NUMBER':
                    expect.append(f"숫자 입력: 소수 {cell.get('decimals') or 0}자리" + (f" · 최소 {cell['min']}" if cell.get('min') else '') + (f" · 최대 {cell['max']}" if cell.get('max') else '') + ' · 문자·초과 자릿수 입력 차단')
                if 'Date' in c['ctrl'] or cell.get('cell_type') in ('DATE', 'DATETIME'): expect.append('잘못된 날짜(예 2026-10-33) 입력 거부')
                if cell.get('max_length'): expect.append(f"최대 길이 {cell['max_length']}")
                if cell.get('uppercase') == 'Y': expect.append('대문자 변환')
                gc = S.grid_combo.get(c['name'])
                if gc:
                    g0 = gc[0]; expect.append(f"콤보 후보 = AS-IS 원천 {g0.get('sp') or ''} {g0.get('code') or ''}".rstrip() + (' · 선택 Division 으로 필터' if 'DIVISION_ID' in (g0.get('filters') or '') else '') + ' · 빈 행·중복 없음 · 후보 외 값 입력 차단')
                if c['required']: expect.append('필수 — 비우고 저장 시 필수 메시지')
            if mode == 'new' and defaults.get(c['name']):
                expect.append('신규행 기본값 = ' + ' / '.join(clean_expr(d['raw'])[:80] for d in defaults[c['name']][:2]))
            if c['name'] in AUDIT_COLS: expect.append(f"편집 불가 · 저장 후 = {AUDIT_COLS[c['name']]}")
            led = L.col(c['name'], {'D1', 'D5', 'E1', 'E2', 'E5', 'E6', 'B1', 'B2', 'B3', 'B4', 'C2', 'D4', 'J3'},
                        cond=lambda r: (rowlbl in (r.get('condition') or '') or rowlbl in (r.get('evidence') or '')) or (r['rule_id'] not in ('D1',)))
            B.add(flow, f'{rowlbl} 컬럼 입력', '그리드 컬럼', f"{c['name']} ({c['label']})", f"{rowlbl} [{c['label']}] 편집·입력 규칙", expect,
                  ([f'Insert 로 {rowlbl} 추가'] if mode == 'new' else ['조회 후 기존행 선택']) + [f"[{c['label']}] 셀을 편집/입력 시도", '허용·차단·후보·형식을 확인'],
                  pre=divtxt + (' / INSERT 권한 보유' if mode == 'new' else ' / SAVE 권한 보유'), rowtype=rowlbl, ledger=led, gap=gap or not c['tobe'],
                  basis='O1 AS-IS 잠금·셀 규칙' + (' · AS-IS ' + (e.get('ref') or '')[:80] if e.get('ref') else ''), desc=f"AS-IS {rowlbl}={asis}" + (f' 조건 원문: {cond}' if cond else ''))
            if editable or c['name'] in AUDIT_COLS or (mode == 'new' and defaults.get(c['name'])):
                val = AUDIT_COLS.get(c['name']) or ('입력값' if editable else '기본값/자동값')
                B.add(flow, f'{rowlbl} 저장 반영', '그리드 컬럼', f"{c['name']} ({c['label']})", f"{rowlbl} [{c['label']}] 저장 후 화면·DB 값",
                      [f'저장 1회로 반영(변경 감지 오탐 없음)', f'재조회 화면 값 = {val}', f'DB 원장 {tgt} 의 {c["name"]} = {val} (자동 재설정·중복 없음)'],
                      ([f'{rowlbl} 추가 후 [{c["label"]}] 입력'] if mode == 'new' else [f'기존행 [{c["label"]}] 값 변경']) + ['저장', '재조회', 'DB 원장 값 확인'],
                      pre=divtxt + ' / SAVE 권한 보유', rowtype=rowlbl, tgt=tgt, tgt_col=c['name'], proc=save_proc,
                      ledger=L.col(c['name'], {'F1', 'F2', 'F3', 'F6', 'F8'}), verify=f'SELECT {c["name"]} FROM {next(iter(S.tgt_tables), "<원장>")} WHERE <저장한 행 키>', basis='O3 기능 무결성(DB 반영)')
    # 셀 연쇄 (CASCADE) — AS-IS 셀 이벤트에서 다른 컬럼 값을 바꾸는 문장
    casc = collections.OrderedDict()
    for r in S.actions:
        if not re.search(r'ComboSel|Change|Pasted|EditModeOff|EditChange|LeaveCell|ButtonClicked', r['method'], re.I): continue
        if r['kind'] not in ('GRID_SET', 'VALUE_SET', 'GRID_COMBO', 'LIST_REBIND'): continue
        tg = cols_in(r.get('raw', ''), S.known_cols)
        if not tg: continue
        trig = [x for x in cols_in(r.get('guard', ''), S.known_cols) if x != tg[0]]
        paste = bool(re.search(r'Pasted', r['method'], re.I))
        key = (tuple(trig[:2]), tg[0], paste)
        casc.setdefault(key, []).append(r)
    for (trig, tcol, paste), rs in casc.items():
        kind = '셀 콤보 후보 재구성' if any(r['kind'] in ('GRID_COMBO', 'LIST_REBIND') for r in rs) else '자동 채움'
        trigtxt = ' · '.join(trig) or '상위 셀'
        B.add('IN', '셀 CASCADE' + (' (붙여넣기)' if paste else ''), '셀 CASCADE', f'{trigtxt} → {tcol}', f"{'붙여넣기로 ' if paste else ''}[{trigtxt}] 변경 → [{tcol}] {kind}",
              [f'[{trigtxt}] 를 목록에서 선택' + (' (Ctrl+V 붙여넣기)' if paste else '') + f' → [{tcol}] {kind} = AS-IS', '무변경 편집 종료 시 CASCADE 미발동(C6)', 'CASCADE 결과가 저장까지 유지'],
              [f'신규행/기존행에서 [{trigtxt}] 값을 ' + ('붙여넣기' if paste else '목록에서 선택'), f'[{tcol}] 값·후보 확인', '저장 후 재조회'],
              pre=divtxt, rowtype='신규행·기존행', inp=clean_expr(rs[0].get('raw'))[:120],
              ledger=[x for x in L.col(tcol, {'C2', 'C3', 'C6', 'F3'})] + [x for t in trig for x in L.col(t, {'C2', 'C6'})], basis=f"O1 AS-IS {rs[0]['method']}", desc=clean_expr(rs[0].get('guard'))[:200])
    # 행 조건부 잠금 — lock_rules (guard 가 있는 것)
    for r in S.lock_rules:
        cs_ = [x for x in (r.get('columns') or '').split(';') if x]
        if not r.get('guard') and r.get('scope') != 'ROW': continue
        flow = 'IN' if re.search(r'Insert', r['method'], re.I) else 'UP'
        g = clean_expr(r.get('guard'))
        B.add(flow, '행 조건 잠금', '행 조건', ', '.join(cs_) or r.get('api'), f"행 조건 [{g[:60]}] → {', '.join(cs_)} {'잠금' if r.get('locked') == 'Y' else '해제' if r.get('locked') == 'N' else r.get('locked')}",
              [f"조건 충족 행만 {', '.join(cs_)} {'편집 불가' if r.get('locked') == 'Y' else '편집 가능'}", '조건 미충족 행은 반대 상태', '조건 데이터가 없으면 데이터 준비 후 확인'],
              ['조건을 만족하는 행과 만족하지 않는 행을 각각 찾는다', '해당 컬럼 편집을 시도'], pre=divtxt, rowtype='조건 충족 행 / 미충족 행', inp=g[:150],
              ledger=[x for cc in cs_ for x in L.col(up(cc), {'D3'})], basis=f"O1 AS-IS {r['method']}:{r['line']}", desc=r.get('raw', '')[:200])

    # ── 6 저장 검증·DB 반영 ──
    for c in cols:
        if c['required'] and (tobe_vis(c, div) or (vis_text(S, c, fam_) != '숨김' and c['asis_edit'])):
            B.add('SV', '필수 입력', '그리드 컬럼', f"{c['name']} ({c['label']})", f"[{c['label']}] 비우고 저장 → 필수 메시지",
                  ['저장 중단 · 필수 입력 메시지(해당 컬럼명 포함)', 'DB 반영 없음'], ['신규행 추가', f"[{c['label']}] 만 비우고 나머지 입력", '저장'], pre=divtxt + ' / SAVE 권한 보유',
                  check='(예외)', msg=S.msg('MSG00041') if 'MSG00041' in S.msg_map else '필수 입력 메시지', ledger=L.col(c['name'], {'E3'}), basis='O1 AS-IS checkRequiredOfSpread')
    for r in S.actions:
        if r['kind'] != 'MESSAGE' or not re.search(r'Save', r['method'], re.I): continue
        m = re.search(r'MSG\d{5}', r.get('raw', ''))
        g = clean_expr(r.get('guard')); last = g.split(' → ')[-1] if g else ''
        args = re.search(r'new object\[\]\s*\{([^}]*)\}', r.get('raw', ''))
        cc = cols_in(r.get('guard', ''), S.known_cols)
        ok = bool(re.search(r'"S"|성공|Success', r.get('guard', '')))
        B.add('SV', '저장 성공' if ok else '업무 검증', '메시지', m.group(0) if m else r['target'], f"저장 {'성공' if ok else '검증'} — {last[:70] or r['raw'][:60]}",
              [f'조건 [{last}] 이면 메시지 표시' + ('' if ok else ' · 저장 중단 · DB 반영 없음')] + ([f'메시지 인자 = {args.group(1).strip()}'] if args else []) + (['성공 후 재조회 · DB 반영(F1)'] if ok else []),
              ['조건을 만족하도록 값 입력' + (f" ({', '.join(cc)})" if cc else ''), '저장'], pre=divtxt + ' / SAVE 권한 보유', check='(정상)' if ok else '(예외)',
              msg=S.msg(m.group(0)) if m else clean_expr(r.get('raw'))[:80], inp=last[:150], proc=save_proc,
              ledger=[x for x in L.by_rule.get('E4', []) if m and m.group(0) in (x['target'] + x['expected'])] + ([x for x in L.by_rule.get('F1', [])] if ok else []),
              basis=f"O1 AS-IS {r['method']}:{r['line']}", desc=r.get('raw', '')[:200])
    B.add('SV', '저장 공통', '저장', S.name, '저장 1회·변경 없음·실패 표출',
          ['변경 없이 저장 → 변경 없음 안내(오탐 없음)', '1회 저장으로 반영', 'SP 오류 시 사용자 문구로 표출(허위 성공 없음)', 'CRUD 상태 표시 정합'],
          ['변경 없이 저장', '값 변경 후 저장 1회', '오류 유발 값으로 저장'], pre=divtxt + ' / SAVE 권한 보유', proc=save_proc,
          ledger=L.by_rule.get('F2', []) + L.by_rule.get('F5', []) + L.by_rule.get('F7', []) + L.by_rule.get('H10', []) + L.by_rule.get('E4', []), basis='O3')

    # ── 7 DELETE ──
    if 'DELETE' in S.buttons or any(re.search(r'Delete', r['method']) for r in S.actions):
        dmsg = [r for r in S.actions if re.search(r'Delete', r['method'], re.I) and r['kind'] == 'MESSAGE']
        B.add('DL', '저장행 삭제', '버튼', 'DELETE', '기존행 삭제 → 저장 → DB 삭제',
              ['선택 행 삭제 표시 → 저장 → 재조회에 없음', f'DB 원장 {tgt} 에서 삭제(또는 AS-IS 와 같은 논리 삭제)'] + [f"조건 [{clean_expr(m['guard'])}] 이면 {m['raw'][:60]}" for m in dmsg],
              ['기존행 선택', 'Delete', '저장', '재조회·DB 확인'], pre=divtxt + ' / DELETE 권한 보유', proc=save_proc, tgt=tgt, ledger=[r for r in L.rows if r['rule_id'] != 'X-LOC' and re.search(r'Delete|삭제', r['target'] + r['expected'])] , basis='O1 AS-IS Delete')
        B.add('DL', '신규행 삭제', '버튼', 'DELETE', '저장 전 신규행 삭제', ['저장 전 신규행은 즉시 제거 · 저장 시 서버 호출 없음'], ['Insert 로 행 추가', 'Delete'], pre=divtxt, basis='O1')

    # ── 8 팝업 ──
    pops = collections.OrderedDict()
    for r in S.actions:
        if r['kind'] != 'POPUP': continue
        m = re.search(r'new\s+([\w.]+)\s*\(', r.get('raw', '')) or re.search(r'(\w+)\.(Form_Load|ShowDialog|Show)', r.get('raw', ''))
        key = (r['method'], m.group(1) if m else r['target'])
        pops.setdefault(key, []).append(r)
    for (meth, cls), rs in pops.items():
        if cls in ('GSCM.Windows.Forms.UI.Prog', 'prg'): continue
        args = next((re.search(r'Form_Load\s*\((.*)\)', x['raw']).group(1) for x in rs if 'Form_Load' in x.get('raw', '') and re.search(r'Form_Load\s*\((.*)\)', x['raw'])), '')
        trig = clean_expr(rs[0].get('guard'))
        B.add('PU', '팝업', '팝업', cls.split('.')[-1], f"팝업 {cls.split('.')[-1]} — {meth}",
              [f'열기 조건 = {trig or meth}', f'전달 인자 = {args}' if args else '전달 인자 = AS-IS 와 동일', '팝업 결과가 인자로 필터됨(전체 조회 아님)', 'OK → 선택값 메인 반영 / CLOSE → 변경 없음', '팝업 그리드 No. 컬럼·건수 표시'],
              ['메인에서 팝업을 연다', '팝업 조회·선택', 'OK 후 메인 값 확인'], pre=divtxt, inp=args[:150],
              ledger=[x for x in L.rows if x['area'] == '팝업' or x['rule_id'] in ('G5', 'H6', 'M3', 'M4')], basis=f"O1 AS-IS {meth}")
    for pg in S.popup_grids:
        n = len([r for r in S.grid_eff if r['sheet'] == pg])
        B.add('PU', '팝업 그리드', '팝업', pg, f"팝업 그리드 '{pg}' 컬럼 구성", [f'컬럼 {n}개 = AS-IS 구성(라벨·순서·표시)'], ['팝업을 연다', '컬럼 구성을 비교'], pre=divtxt, basis='O1 AS-IS 그리드')

    # ── 9 권한·Division CASCADE → CRUD ──
    #   2026-10-27 사용자 지시: 기본 = ADMIN 또는 PLANNER 계정 1개(single). 권한×Division 전수는 화면 지정(users.json screens[ID].mode=division) 시만
    fams = [div] if div else S.families
    divcasc = [o.get('tobe') or o.get('label') for o in S.search_order() if 'DIVISION_ID' in (srch.get(o['ctl'], {}).get('filters') or '')]
    gridcasc = [c for c, gs in S.grid_combo.items() if any('DIVISION_ID' in (g.get('filters') or '') for g in gs)]
    if S.test_mode != 'division':
        role, user = S.single_account(fams[0])
        btn = S.role_btns(role) if role else set(); crud = [b for b in ('INSERT', 'SAVE', 'DELETE') if b in btn]
        B.cur_div = fams[0]
        B.add('RD', 'CASCADE→CRUD', '계정 1개', f"{role or '계정 미등록'} × {fams[0]}", f"[{role or 'ADMIN/PLANNER'}] 1개 계정 — 조회조건 CASCADE → 조회 → CRUD",
              [f'[Div] 후보 = 계정 권한 Division · 1개면 자동 선택',
               ('하위 조회조건 ' + ', '.join(divcasc) + ' 후보 = 선택 Division 값으로 재구성') if divcasc else '하위 조회조건 Division CASCADE 없음',
               f"버튼 = {', '.join(sorted(btn)) or '없음'}",
               (f"Insert → 셀 {', '.join(gridcasc) or ''} 후보 = 선택 Division 필터 → 저장 → 수정 → 삭제, 단계마다 DB 반영" if crud else 'CRUD 버튼 없음 — 조회까지만')],
              [f"{user or '계정(미등록)'} 로 로그인", '[Div] 후보·자동선택 확인 → 하위 조회조건 확인 → 조회', 'Insert → 셀 CASCADE → 저장 → 수정 → 삭제 → 각 단계 DB 확인'],
              pre=f"테스트 모드 {S.test_mode}({S.test_mode_src}) · 권한 {role or '-'} · 계정 {user or f'미등록 — tools/E2E/users.json areas.{S.roster_area}'}", role=role or '-',
              ledger=L.by_rule.get('J1', []) + L.by_rule.get('J2', []) + L.by_rule.get('J3', []) + L.by_rule.get('K4', []) if fams[0] == S.families[0] else [],
              gap=not user, basis='기본 테스트 계정 1개(2026-10-27 지시)', proc=get_proc + (' / ' + save_proc if crud else ''))
        if S.test_mode == 'admin':
            B.add('RD', '권한 없음', '계정 1개', '메뉴 권한 없는 사용자', '메뉴 권한 없는 사용자 — 접근·버튼 차단', ['메뉴 미노출 또는 버튼·편집 차단'], ['권한 없는 계정으로 로그인', '메뉴·화면 확인'],
                  pre="테스트 모드 admin(화면 지정)", role='권한 없음', check='(예외)', basis='users.json screens mode=admin')
        B.cur_div = div or '전체'
        return B
    for role in S.roles:
        btn = S.role_btns(role); acl = S.role_acl(role); on = S.menu_on.get(up(role))
        for f in fams:
            user = S.rep_user(role, f)
            crud = [b for b in ('INSERT', 'SAVE', 'DELETE') if b in btn]
            mism = []
            if acl:
                for k, b in (('C', 'INSERT'), ('U', 'SAVE'), ('D', 'DELETE')):
                    if acl[k] != (b in btn): mism.append(f"{b}: AS-IS {'허용' if acl[k] else '불가'} ↔ TO-BE {'허용' if b in btn else '불가'}")
            expect = [f"메뉴 접근 = {'가능' if on == 'Y' else '불가(메뉴 미노출)' if on else '권한 행 없음(미노출)'}",
                      f'[Div] 후보 = 사용자 권한 Division(계열 {f}) · 1개면 자동 선택',
                      ('하위 조회조건 ' + ', '.join(divcasc) + ' 후보 = 선택 Division 값으로 재구성') if divcasc else '하위 조회조건 Division CASCADE 없음',
                      '조회 → 결과는 권한 Division 데이터만',
                      (f"버튼 = {', '.join(sorted(btn)) or '없음'}"),
                      (f"CRUD 가능: {', '.join(crud)} → 신규행 {', '.join(gridcasc) or '셀'} 후보 = 선택 Division 필터 → 저장·수정·삭제 DB 반영" if crud else 'CRUD 불가: Insert/Save/Delete 버튼 미노출 · 셀 편집 불가')]
            if mism: expect.append('⚠ AS-IS 권한과 불일치 — ' + ' / '.join(mism))
            B.cur_div = f
            B.add('RD', 'CASCADE→CRUD', '권한×Division', f'{role} × {f}', f'[{role}] · Division {f} — 조회조건 CASCADE → 조회 → CRUD',
                  expect, [f"{('대표 사용자 ' + user) if user else '대표 사용자(미등록)'} 로 로그인", '화면 진입 → [Div] 후보·자동선택 확인', '하위 조회조건 후보 확인 후 조회',
                           ('Insert → 셀 콤보 CASCADE 확인 → 저장 → 수정 → 삭제 → 각 단계 DB 확인' if crud else '셀 편집·버튼 노출이 막혀 있는지 확인')],
                  pre=f"권한 {role} / Division {f} / 대표 사용자 {user or f'미등록 — tools/E2E/users.json areas.{S.roster_area} 등록 필요'}", role=role,
                  ledger=([x for x in L.by_rule.get('J1', [])] + [x for x in L.by_rule.get('J2', [])] + [x for x in L.by_rule.get('J3', [])] + [x for x in L.by_rule.get('K4', [])]) if role == S.roles[0] and f == fams[0] else [],
                  gap=bool(mism) or not user, basis='TO-BE btn_auth · user_group_menu · AS-IS GroupMenuAuth · unit_auth', proc=get_proc + (' / ' + save_proc if crud else ''))
        B.cur_div = div or '전체'

    # ── 원장 잔여 (대조표 행·결함·확정 규칙 등) → 흐름 배정 ──
    return B


def flow_for(text):
    t = text or ''
    if re.search(r'Insert', t, re.I): return 'IN'
    if re.search(r'Edit|ComboSel|Change|Pasted|Leave|Cell(Click|DoubleClick)|LockRange|Lock', t, re.I): return 'UP'
    if re.search(r'Save', t, re.I): return 'SV'
    if re.search(r'Delete', t, re.I): return 'DL'
    if re.search(r'Popup|PopUp|\bP\b|Dialog', t): return 'PU'
    if re.search(r'Search|Find|GetData|Query', t, re.I): return 'SR'
    if re.search(r'^§1|clb|cbo|txt|조회조건', t): return 'SC'
    if re.search(r'Init|Load|Create|Layout|Form_', t, re.I): return 'DS'
    return 'ET'

RULE_NAME = {r['rule_id']: r['name'] for r in read_csv(os.path.join(TOOLS, 'Harness', 'verify', 'detect_rules.csv'))}
RULE_FLOW = {'A': 'SR', 'B': 'SC', 'C': 'IN', 'D': 'UP', 'E': 'SV', 'F': 'SV', 'G': 'SC', 'H': 'DS', 'I': 'DS', 'J': 'RD', 'K': 'SR', 'L': 'SR', 'M': 'ET', 'N': 'ET'}

def add_leftovers(B, L):
    """아직 TC 에 연결되지 않은 원장 행 → 대조표 행은 행 단위 TC, 그 외는 (출처·대상) 단위 TC"""
    S = B.S
    for rid, rows in L.by_trace.items():
        rows = [r for r in rows if not L.used.get(r['row_id'])]
        if not rows: continue
        tr = S.trace.get(rid, {}); summ = re.sub(r'`[^`]*`', '', tr.get('summary') or rid).strip()
        fams_ = collections.Counter(r['rule_id'][0] for r in rows if r['rule_id'] and not r['rule_id'].startswith(('X-', 'DB-', 'SC', 'G03', 'K-')))
        flow = RULE_FLOW.get(fams_.most_common(1)[0][0], 'ET') if fams_ else flow_for(summ + ' ' + rid)
        B.add(flow, 'AS-IS 대조 항목', 'GAP 행', rid, f'AS-IS 대조 — {summ[:70]}',
              [f"GAP '{summ[:120]}' 의 동작이 화면에서 AS-IS 와 같다", '검사: ' + ', '.join(f"{x} {RULE_NAME.get(x, '')}".strip() for x in sorted({r['rule_id'] for r in rows}))],
              ['GAP 행의 AS-IS 동작을 화면에서 재현'], pre='Division 무관(GAP 항목)', ledger=rows, basis=f"GAP {tr.get('source') or ''} {tr.get('section') or ''}".strip())
    grp = collections.OrderedDict()
    for r in L.rows:
        if r['rule_id'] == 'X-LOC' or L.used.get(r['row_id']): continue
        grp.setdefault((r['source'], r['target'], r['rule_id'][0] if r['rule_id'] else 'X'), []).append(r)
    for (src, tgt, fam_), rows in grp.items():
        flow = RULE_FLOW.get(fam_, 'ET') if src not in ('DEFECT', 'CONFIRMED') else RULE_FLOW.get(fam_, 'ET')
        r0 = rows[0]
        sub = {'DEFECT': '결함 원장 재현', 'CONFIRMED': '확정 규칙', 'ASIS': 'AS-IS 동작', 'SP': 'SP 결과', 'COLUMN': '컬럼 검사', 'SEARCH': '조회조건 검사', 'RULE_SCREEN': '화면 규칙', 'TRACE': 'GAP 검사'}.get(src, src)
        rn = ' · '.join(dict.fromkeys(RULE_NAME.get(x['rule_id'], x['rule_id']) for x in rows))
        B.add(flow, sub, src, tgt[:60], f"{sub} — [{tgt.split(' / ')[0][:40]}] {rn[:60]}", [x['expected'][:200] for x in rows[:4]], ['기대 결과 조건을 만족하는 상태를 만들어 확인'],
              pre=(r0.get('condition') or '')[:150] if not (r0.get('condition') or '').startswith('{') else '', ledger=rows, basis=', '.join(sorted({x['oracle'] for x in rows})) + (f" · 결함 {', '.join(sorted({x['defect_ref'] for x in rows if x.get('defect_ref')}))}" if any(x.get('defect_ref') for x in rows) else ''))


# ── 출력 ───────────────────────────────────────────────────────────────────────
def write_tc_sheet(wb, title, S, tcs):
    ws = wb.create_sheet(title[:31])
    for i, h in enumerate(HEADERS, 1):
        c = ws.cell(1, i, h); c.fill = NEW_HDR_FILL if i in NEW_COLS else HDR_FILL; c.font = HDR_F; c.alignment = CENTER; c.border = THIN
    ws.row_dimensions[1].height = 34; ws.freeze_panes = ws.cell(2, COL['테스트명'] - 0).coordinate if False else 'C2'
    tcs = sorted(tcs, key=lambda t: (FLOW_ORDER[t['flow']], t['_i']))
    r = 1; cur = None
    for n, t in enumerate(tcs, 1):
        r += 1
        steps = t['steps'] if isinstance(t['steps'], list) else [t['steps']]
        vals = {
            'No': n, '테스트ID': t['id'], '흐름': FLOW_NAME[t['flow']], '세부 흐름': t['sub'], '대상 구분': t['kind'], '대상': t['target'], '행 구분': t['rowtype'] or '-',
            'Division': t['div'], '권한(역할)': t['role'], '시나리오 ID': f"{S.ID}-{t['flow']}", '시나리오': f"UI 상세 ({S.name}) — {FLOW_NAME[t['flow']]}", '구분': 'UI', '타임라인': '주중',
            '단계': STAGE[t['flow']], '화면 ID': S.ID, '테스트명': ('⚠ ' if t['gap'] else '') + t['title'], '점검\n구분': t['check'],
            '테스트데이터': '\n'.join(x for x in [t['pre'], ('입력: ' + t['inp']) if t['inp'] else ''] if x),
            '예상결과': '\n'.join('• ' + x for x in t['expect'] if x), 'TGT 테이블': t['tgt'], 'TGT Measure': t['tgt_col'], 'SRC 테이블': ', '.join(S.proc_by_btn.get('SEARCH', [])) if t['flow'] in ('SR', 'SC') else '',
            'SRC Measure/원천': t['src_detail'], '설명': t['desc'], '비고': ('표시 메시지: ' + t['msg'] + '\n' if t['msg'] else '') + ('근거: ' + t['basis'] if t['basis'] else ''),
            '실행절차': '\n'.join(f'{i}) {s}' for i, s in enumerate(steps, 1)), 'JOB (Full Name)': f'{S.name} 화면({S.ID})', '프로시저 (Full Name)': t['proc'],
            '검증방법\n(To-Be/Oracle)': t['verify'], '자동검증 결과': t['auto'], '자동검증 근거': t['auto_ev'], '원장 ID': t['lids'],
        }
        for i, h in enumerate(HEADERS, 1):
            v_ = vals.get(h, '') if h else ''
            if isinstance(v_, str): v_ = biz_words(ILLEGAL_CHARACTERS_RE.sub('', v_))  # 2026-11-10 SSP0024: 원장 근거 문구의 제어 문자(Excel 금지) 제거 — 글자 외 의미 변화 없음
            c = ws.cell(r, i, v_); c.font = BASE_F; c.alignment = WRAP; c.border = THIN
            c.fill = GAP_FILL if (t['gap'] and h == '테스트명') else RES_FILL.get(t['auto'], BODY_FILL) if h == '자동검증 결과' else (FLOW_FILL if i in NEW_COLS else BODY_FILL)
    for i, w in enumerate(WIDTHS, 1): ws.column_dimensions[get_column_letter(i)].width = w
    ws.auto_filter.ref = f'A1:{get_column_letter(len(HEADERS))}{max(r, 2)}'
    ws.sheet_view.zoomScale = 85
    return ws


class Plain:
    def __init__(self, ws, widths):
        self.ws, self.r = ws, 0
        for i, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(i)].width = w
        ws.sheet_view.showGridLines = False
    def title(self, t, sub=''):
        self.r += 1; self.ws.cell(self.r, 1, t).font = TITLE_F
        if sub: self.r += 1; c = self.ws.cell(self.r, 1, sub); c.font = Font(name=FONT_NAME, size=9, color='595959')
        self.r += 1
    def hdr(self, cells):
        self.r += 1
        for i, v in enumerate(cells, 1): c = self.ws.cell(self.r, i, v); c.fill = HDR_FILL; c.font = HDR_F; c.alignment = CENTER; c.border = THIN
    def row(self, cells, fill=None):
        self.r += 1
        for i, v in enumerate(cells, 1):
            c = self.ws.cell(self.r, i, biz_words(v)); c.font = BASE_F; c.alignment = WRAP; c.border = THIN
            if fill: c.fill = fill
    def gap(self): self.r += 1


def build(ID):
    S = Screen(ID)
    if not S.cols and not S.ledger: return None, {'reason': '원천 없음(컬럼 메타·정합검증 원장 둘 다 없음)'}
    L = Ledger(S)
    sheets = []
    if S.split:
        for f in S.families:
            B = build_flows(S, L, f); sheets.append((f'Div{f}', B))
        common = TCB(S, L, None); common.cur_div = '전체'   # Division 무관 원장 잔여(대조표 행·결함·확정 규칙) = 별도 공통 시트
        add_leftovers(common, L)
        if common.tcs: sheets.append(('공통', common))
    else:
        B = build_flows(S, L, None); add_leftovers(B, L); sheets.append(('테스트', B))
    for _, B in sheets:
        for i, t in enumerate(B.tcs): t['_i'] = i

    wb = openpyxl.Workbook(); wb.remove(wb.active)
    allt = [t for _, B in sheets for t in B.tcs]
    # 0.개요
    ov = Plain(wb.create_sheet('0.개요'), [26, 70, 18, 18, 18, 18])
    dd, da = doc_inputs(S.ID)
    ov.title(f'{S.ID} {S.name} — 단위테스트', f'작성 {dd}' + (f', 작성자 {da}' if da else '') + ' · 실제 사용자 흐름(디자인 → 조회조건 → 조회 → INSERT → UPDATE → 저장 → DELETE → 팝업 → 권한·Division) 순 · 정합검증 원장의 자동검증 결과를 행마다 연결')
    for k, v in [('화면', f'{S.ID} {S.name}'), ('메뉴 경로', S.menu_path), ('TO-BE 배선', '\n'.join(f"{r.get('sheet')}/{r.get('btn')} → {r.get('proc')}" for r in S.proc_meta) or '원천 없음'),
                 ('저장 대상 테이블', ', '.join(f"{t}({'/'.join(sorted(o))})" for t, o in S.tgt_tables.items()) or '원천 없음'),
                 ('시트 구성', ('Division 별 시트 — ' + ', '.join(n for n, _ in sheets)) if S.split else "단일 시트 '테스트' — Division 별 별도 작업 없음"),
                 ('Division 판정 근거', '\n'.join(f'[{a}] {b} — {c}' for a, b, c in S.div_reasons[:30]) + (f'\n… 외 {len(S.div_reasons) - 30}건(권한·Division 차이 목록 시트)' if len(S.div_reasons) > 30 else '') if S.split else
                  f"컬럼 표시가 Division 계열({', '.join(S.families)})마다 같고, AS-IS 에 특정 Division 코드 분기 없음 → Division 은 데이터 필터·권한 축으로만 작용(권한·Division CASCADE→CRUD 흐름에서 계열별 확인)"),
                 ('조회조건 원천', S.search_src),
                 ('대상 Division 계열', ', '.join(S.families) + (f" (제외: {', '.join(S.div_excluded)} — AS-IS Division 콤보 원천 {S.div_src_note or '필터'})" if S.div_excluded else ' (Division 콤보 원천에서 제외 계열 확인 안 됨 — 전 계열)')),
                 ('테스트 계정', f"모드 {S.test_mode} ({S.test_mode_src}) — " + ({'single': '기본: ADMIN 또는 PLANNER 계정 1개', 'admin': 'ADMIN + 메뉴 권한 없는 사용자', 'division': '권한 × Division 별 대표 계정(화면 지정)'}[S.test_mode])
                  + ' · 권한×Division 전수 검증은 사용자가 화면을 지정할 때만(users.json screens[ID].mode=division)'),
                 ('권한 참고(매트릭스·차이 목록)', ', '.join(S.roles) + (f'  (표준 {S.domain} 권한 — 2026-10-27 지시)' if S.domain in STD_ROLES else '') + (f"\n참고(메뉴 접근 있는 그 외 그룹): {', '.join(S.extra_roles)}" if S.extra_roles else ''))]:
        ov.row([k, v]); ov.ws.cell(ov.r, 1).font = BOLD_F
    ov.gap(); ov.hdr(['흐름', '시트별 TC 수'] + [n for n, _ in sheets][:4])
    for k, nm in FLOWS:
        ov.row([nm, sum(1 for t in allt if t['flow'] == k)] + [sum(1 for t in B.tcs if t['flow'] == k) for _, B in sheets][:4])
    ov.row(['합계', len(allt)] + [len(B.tcs) for _, B in sheets][:4], fill=FLOW_FILL)
    ov.gap(); ov.hdr(['자동검증 결과', 'TC 수'])
    for k, v in collections.Counter(t['auto'] for t in allt).most_common(): ov.row([k, v], fill=RES_FILL.get(k))
    ov.row(['⚠ 격차 표시 TC', sum(1 for t in allt if t['gap'])], fill=GAP_FILL)
    ov.gap(); ov.hdr(['열', '뜻'])
    for k, v in [('흐름 ~ 권한(역할)', '신규 열(보라 헤더) — 사용자 흐름·검사 대상·행 구분(신규행/기존행/조건 행)·Division·권한'),
                 ('팀 양식 열', '기존 TestCases4 34열 그대로 — 결과(P/F)·실행일·수행자는 사람이 기록'),
                 ('자동검증 결과', '정합검증 원장의 연결 행 판정 — FAIL > 판정필요 > PASS > NA · 미검증 = 연결 원장 없음(사람 확인 필수)'),
                 ('⚠ 테스트명', 'AS-IS ↔ TO-BE 메타 불일치·TO-BE 메타 부재·대표 사용자 미등록 등 격차 — 확인 우선'),
                 ('원천', '\n'.join(f'{a} ({c}행)' for a, b, c in S.src_used))]:
        ov.row([k, v]); ov.ws.cell(ov.r, 1).font = BOLD_F
    ov.gap(); ov.row(['한계', '• 실데이터 의존 값(콤보 실목록·건수)은 값 대신 비교 기준으로 적었다 — 실제 값은 테스트 시점 실사용자로 확인\n'
                       '• 대표 사용자 미등록 권한·Division 은 ⚠ 표시(후속: 권한별·Division별 대표 사용자 등록)\n'
                       '• AS-IS 조건식은 원문을 단순화해 표시 — 원문은 설명 열\n'
                       '• 정합검증 원장이 없는 화면은 자동검증 결과가 전부 미검증'])
    ov.ws.cell(ov.r, 1).font = BOLD_F

    for name, B in sheets: write_tc_sheet(wb, name, S, B.tcs)

    # 권한·Division 매트릭스
    pm = Plain(wb.create_sheet('권한·Division 매트릭스'), [18, 10, 12, 16, 30, 12] + [16] * len(S.families) + [40])
    pm.title('권한 × Division 매트릭스', 'TO-BE 메뉴·버튼 권한(user_group_menu·btn_auth) ↔ AS-IS 권한(TB_FX_GroupMenuAuth C/R/U/D) · 대표 사용자 = tools/E2E/users.json areas.' + S.roster_area)
    pm.hdr(['권한', '메뉴 접근', 'AS-IS C/R/U/D', 'TO-BE CRUD 버튼', 'TO-BE 버튼 전체', '일치'] + [f'대표 사용자 {f}' for f in S.families] + ['비고'])
    for role in S.roles + S.extra_roles:
        acl = S.role_acl(role); btn = S.role_btns(role)
        aclt = '/'.join(k if acl[k] else '-' for k in 'CRUD') if acl else '권한 행 없음'
        crud = ', '.join(b for b in ('INSERT', 'SAVE', 'DELETE') if b in btn) or '없음'
        mism = [f"{b}" for k, b in (('C', 'INSERT'), ('U', 'SAVE'), ('D', 'DELETE')) if acl and acl[k] != (b in btn)]
        reps = [S.rep_user(role, f) or '미등록' for f in S.families]
        note = ('⚠ 불일치: ' + ', '.join(mism) + ' (AS-IS 기준 확인)') if mism else ''
        if S.groups.get(role, {}).get('use_yn') == 'N': note += ' · 권한 그룹 사용 안 함(use_yn=N)'
        if role in S.extra_roles: note += ' · 표준 권한 외(참고)'
        pm.row([role, S.menu_on.get(up(role)) or '-', aclt, crud, ', '.join(sorted(S.btn_by_role.get(up(role), set()))) or '없음', 'O' if not mism and acl else ('X' if mism else '-')] + reps + [note.strip(' ·')],
               fill=GAP_FILL if mism or 'N' == S.groups.get(role, {}).get('use_yn') else None)

    # 권한·Division 차이 목록
    dd = Plain(wb.create_sheet('권한·Division 차이 목록'), [8, 18, 40, 60, 30])
    dd.title('권한·Division 별로 이벤트·액션이 달라지는 지점', '테스트 시 권한·Division 을 바꿔 가며 확인할 항목 — 관련 TC 는 테스트 시트에서 대상 열로 찾는다')
    dd.hdr(['No', '축', '대상', '차이', '근거'])
    n = 0; seen_d = set()
    def drow(axis, tgt, diff, basis):
        nonlocal n
        if (axis, tgt, diff) in seen_d: return
        seen_d.add((axis, tgt, diff)); n += 1; dd.row([n, axis, tgt, diff, basis])
    for b in ('INSERT', 'SAVE', 'DELETE', 'SEARCH'):
        yes = [r for r in S.roles if b in S.role_btns(r)]; no = [r for r in S.roles if b not in S.role_btns(r)]
        if yes and no: drow('권한 · 버튼', b, f"가능: {', '.join(yes)}\n불가(버튼 미노출): {', '.join(no)}", 'TO-BE btn_auth')
        elif not yes: drow('권한 · 버튼', b, f'표준 권한 전체 불가({", ".join(no)})', 'TO-BE btn_auth')
    for r in S.roles:
        acl = S.role_acl(r); btn = S.role_btns(r)
        if acl:
            for k, b in (('C', 'INSERT'), ('U', 'SAVE'), ('D', 'DELETE')):
                if acl[k] != (b in btn): drow('권한 · AS-IS 불일치', f'{r} / {b}', f"AS-IS {'허용' if acl[k] else '불가'} ↔ TO-BE {'허용' if b in btn else '불가'}", 'TB_FX_GroupMenuAuth ↔ btn_auth')
    for a, b, c in S.div_reasons: drow('Division · ' + a, b, c, 'grid_effective · actions')
    for r in S.combo_src:
        if 'DIVISION_ID' in (r.get('filters') or '') and r.get('target_kind') in ('SEARCH', 'GRID'):
            drow('Division · 후보 필터', f"{'조회조건' if r['target_kind'] == 'SEARCH' else '셀'} {r['target']}", f"후보 = {r.get('sp')} {r.get('code')} 를 선택 Division 으로 필터 → Division 마다 후보가 다름", f"AS-IS {r.get('ref', '')[:60]}")
    for r in S.edit_expect:
        for k in ('new_row_cond', 'existing_cond'):
            if re.search(r'Division', r.get(k) or '', re.I): drow('Division · 편집', r['column'], f"{'신규행' if k == 'new_row_cond' else '기존행'} {clean_expr(r[k])}", f"AS-IS {r.get('ref', '')[:60]}")
    for r in S.actions:
        if r['kind'] in ('VALIDATE', 'BRANCH', 'RETURN') and re.search(r'Auth|NowGroupID|IsAdmin', r.get('raw', '') + r.get('guard', '')):
            drow('권한 · AS-IS 분기', r['method'], clean_expr((r.get('guard') or '') + ' → ' + (r.get('raw') or ''))[:200].lstrip(' →'), f"AS-IS actions {r['method']}:{r['line']}")
    if n == 0: dd.row(['-', '없음', '-', '권한·Division 별로 달라지는 지점 없음(원천 기준)', '-'])

    # 자동검증 전용
    au = Plain(wb.create_sheet('자동검증 전용'), [14, 10, 34, 50, 10, 60])
    au.title('자동검증 전용 원장 행', '사람이 화면에서 재현하는 항목이 아닌 정적 검사(GAP 구현 위치 실존 X-LOC) — 결과만 참고')
    au.hdr(['원장 ID', '규칙', '대상', '기대', '결과', '근거'])
    xl = [r for r in L.rows if r['rule_id'] == 'X-LOC']
    for r in xl: au.row([r['row_id'], r['rule_id'], r['target'][:80], r['expected'][:150], r['result'], (r.get('evidence') or '')[:200]], fill=RES_FILL.get(r['result']))
    if not xl: au.row(['-', '-', '-', '해당 없음', '-', '-'])

    # 커버리지 대조
    cv = Plain(wb.create_sheet('커버리지 대조'), [44, 14, 14, 14, 50])
    cv.title('커버리지 대조', '원천 항목 수 ↔ TC 수 — 미반영 0 이어야 통과')
    cv.hdr(['원천 축', '원천 수', 'TC 반영', '미반영', '비고'])
    led_total = len(L.rows); led_tc = sum(1 for r in L.rows if L.used.get(r['row_id'])); led_x = len(xl)
    miss_led = [r['row_id'] for r in L.rows if r['rule_id'] != 'X-LOC' and not L.used.get(r['row_id'])]
    div_sheets = [n for n, _ in sheets if n != '공통']
    conds = [o for o in S.search_order() if o.get('usage') in (None, 'USE')]
    save_msgs = [r for r in S.actions if r['kind'] == 'MESSAGE' and re.search(r'Save', r['method'], re.I)]
    locks = [r for r in S.lock_rules if r.get('guard') or r.get('scope') == 'ROW']
    can_ins = 'INSERT' in S.buttons or any(re.search(r'Insert', r['method']) for r in S.actions)
    rd = [t for t in allt if t['flow'] == 'RD']
    per_sheet = []   # 컬럼·조건·메시지·잠금 축은 테스트 시트마다 대조(Division 시트는 그 계열 표시 기준)
    for sname, B in sheets:
        if sname == '공통': continue
        dv = B.div; fm = dv or (S.families[0] if S.families else '')
        tg = lambda flow, kind: {t['target'].split(' ')[0] for t in B.tcs if t['flow'] == flow and t['kind'] == kind}
        keep = lambda c, k: not (not tobe_vis(c, dv) and vis_text(S, c, fm) == '숨김' and ((c['asis_edit'] or {}).get(k) or '-') in ('N', '-'))
        need_ds = {c['name'] for c in S.cols if tobe_vis(c, dv) or vis_text(S, c, fm) != '숨김'}
        need_in = {c['name'] for c in S.cols if keep(c, 'new_row')} if can_ins else set()
        need_up = {c['name'] for c in S.cols if keep(c, 'existing_row')}
        got_ds, got_in, got_up = tg('DS', '그리드 컬럼'), tg('IN', '그리드 컬럼'), tg('UP', '그리드 컬럼')
        sc_t = {t['target'] for t in B.tcs if t['flow'] == 'SC' and t['kind'] == '조회조건'}
        cl = {(o.get('tobe') or o.get('label')) for o in conds}
        n_msg = sum(1 for t in B.tcs if t['flow'] == 'SV' and t['kind'] == '메시지'); n_lock = sum(1 for t in B.tcs if t['sub'] == '행 조건 잠금')
        sfx = f' [{sname}]'
        per_sheet += [
            ('그리드 컬럼 — 디자인(표시)' + sfx, len(need_ds), len(need_ds & got_ds), len(need_ds - got_ds), ', '.join(sorted(need_ds - got_ds)) or '숨김 컬럼은 표시 TC 대상 아님'),
            ('그리드 컬럼 — INSERT(신규행)' + sfx, len(need_in), len(need_in & got_in), len(need_in - got_in), ', '.join(sorted(need_in - got_in)) or ('' if can_ins else 'Insert 기능 없음')),
            ('그리드 컬럼 — UPDATE(기존행)' + sfx, len(need_up), len(need_up & got_up), len(need_up - got_up), ', '.join(sorted(need_up - got_up))),
            ('조회조건' + sfx, len(cl), len(cl & sc_t), len(cl - sc_t), f'원천: {S.search_src}'),
            ('AS-IS 저장 메시지' + sfx, len(save_msgs), n_msg, max(0, len(save_msgs) - n_msg), ''),
            ('AS-IS 행 조건 잠금' + sfx, len(locks), n_lock, max(0, len(locks) - n_lock), ''),
        ]
    div_sheets = [n for n, _ in sheets if n != '공통']
    for row in [
        ('정합검증 원장 행 (전체)', led_total, led_tc, len(miss_led), f'자동검증 전용(X-LOC) {led_x}행은 별도 시트 · 미반영 = ' + (', '.join(miss_led[:10]) or '없음')),
        (f'권한 × Division (테스트 모드 {S.test_mode})', (len(S.roles) * len(S.families)) if S.test_mode == 'division' else len(div_sheets) * (2 if S.test_mode == 'admin' else 1),
         len(rd), max(0, ((len(S.roles) * len(S.families)) if S.test_mode == 'division' else len(div_sheets) * (2 if S.test_mode == 'admin' else 1)) - len(rd)),
         f"{S.test_mode_src} · 계정 미등록 {sum(1 for t in rd if '미등록' in t['pre'])}건" + ('' if S.test_mode == 'division' else ' · 권한×Division 전수는 화면 지정 시만(매트릭스 시트는 참고)')),
    ] + per_sheet:
        cv.row(list(row), fill=None if row[3] == 0 else PatternFill('solid', fgColor='F8D7DA'))
    summary = {'sheets': [n for n, _ in sheets], 'tc': len(allt), 'by_flow': {FLOW_NAME[k]: sum(1 for t in allt if t['flow'] == k) for k, _ in FLOWS},
               'auto': dict(collections.Counter(t['auto'] for t in allt)), 'gap': sum(1 for t in allt if t['gap']), 'split': S.split,
               'ledger': (led_total, led_tc, led_x, len(miss_led)), 'name': S.name}
    return wb, summary


def safe_name(n):
    n = re.sub(r'[\\/:*?"<>|]+', '', n).replace(' ', '').replace('(', '').replace(')', '').replace('.', '')
    return n[:40]

def next_version(folder, prefix):
    # 2026-10-28: old/ 까지 세어 이전 버전을 옮긴 뒤에도 번호가 이어진다(tools/Docs/doc_archive.py)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import doc_archive
    return doc_archive.next_version(folder, prefix)

def save(wb, ID, name, out):
    os.makedirs(out, exist_ok=True)
    prefix = f'{ID}_{safe_name(name) or ID}_TestCases4'
    p = os.path.join(out, f'{prefix}_v{next_version(out, prefix)}.0.xlsx')
    try:  # 2026-11-13 문장 규칙 4·7 — 저장 직전 기호 정리(줄표·장식 기호·가운뎃점 나열) + '설명' 칸 개조식. 사용자 기입 칸은 그대로
        sys.path.insert(0, os.path.join(TOOLS, 'Docs')); import doc_style; doc_style.before_save(wb)
    except Exception as _e: print('[문장 규칙] ERROR 저장 전 정리 못함:', _e)
    wb.save(p)
    try:  # 2026-11-13 문장 규칙(수식어·아는 주어·번역투) 검사 — 보고만 하고 문서 생성은 막지 않는다(tools/Docs/doc_style.py)
        sys.path.insert(0, os.path.join(TOOLS, 'Docs')); import doc_style; doc_style.after_save(p)
    except Exception as _e: print('[문장 규칙] ERROR 검사 못함:', _e)
    import doc_archive; doc_archive.archive_previous(p)  # 같은 UI 의 이전 버전 → <폴더>/old/ (2026-10-28 사용자)
    return p


def cli_arg_error(a):
    """실행 인자 검사. 모르는 옵션이나 값 없는 --out 이면 오류 문구, 정상이면 ''"""
    i = 0
    while i < len(a):
        x = a[i]
        if x == '--out':
            if i + 1 >= len(a) or a[i + 1].startswith('--'): return '--out 값 없음'
            i += 2; continue
        if x.startswith('-') and x not in ('--help', '-h'): return f'모르는 옵션 {x}'
        i += 1
    return ''


if __name__ == '__main__':
    args = sys.argv[1:]; out = os.path.join(ROOT, 'Doc', '단위테스트')
    # 2026-12-10 VMO 20261202071254_SELF_2: 사용법에 없는 옵션, 값 없는 --out 이면 문서를 만들지 않고 사용법만 출력(--help, -h 만이면 0, 그 밖 2)
    err = cli_arg_error(args)
    if err: print(f'인자 오류: {err}'); print(__doc__); sys.exit(2)
    if any(x in ('--help', '-h') for x in args): print(__doc__); sys.exit(0)
    if '--out' in args: i = args.index('--out'); out = args[i + 1]; args = args[:i] + args[i + 2:]
    ids = [a.upper() for a in args if not a.startswith('--')]
    if not ids: sys.exit(__doc__)
    for ID in ids:
        wb, sm = build(ID)
        if wb is None: print(f'[{ID}] 생략 — {sm["reason"]}'); continue
        p = save(wb, ID, sm['name'], out)
        print(f"[{ID}] {os.path.relpath(p, ROOT)} — TC {sm['tc']} · 시트 {', '.join(sm['sheets'])} · Division 분리 {'예' if sm['split'] else '아니오'}")
        print(f"   흐름별 {sm['by_flow']}")
        print(f"   자동검증 {sm['auto']} · ⚠격차 {sm['gap']} · 원장 {sm['ledger'][0]}행(TC 연결 {sm['ledger'][1]} · 자동전용 {sm['ledger'][2]} · 미반영 {sm['ledger'][3]})")
