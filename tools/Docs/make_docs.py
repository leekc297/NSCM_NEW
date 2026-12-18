#!/usr/bin/env python3
"""make_docs: 화면 ID 하나로 사람이 보는 Excel 문서 4종을 팀 양식(hook #105, TestCases4)으로 생성한다.

  python make_docs.py <ID> [<ID> ...] [--out-design Doc/화면설계서] [--out-analysis Doc/화면분석서] [--out-test Doc/단위테스트] [--design-author 이름] [--design-only] [--rev-note 변경내용] [--first-only]

  산출 (기존 파일은 덮어쓰지 않고 버전 +1):
    Doc/화면설계서/{ID}_{Name}_화면설계서_v{N}.0.xlsx   첫 시트 개정이력 + 8시트 (개요·전체흐름·LAYOUT·조회조건·버튼·GRID·EVENT·VALIDATION·API·SP)
    Doc/화면분석서/{ID}_{Name}_UI분석서_v{N}.0.xlsx     첫 시트 개정이력 + 10시트 (개요·전체흐름·VALIDATION취합·MATRIX_Division·MATRIX_권한·MATRIX_Measure·MATRIX_Bucket·표시 숨김 규칙·SP_LOOKUP_콤보·이전소스_차이점)
    (GAP분석서: 2026-10-30 폐지, CheckList 로 대체, 생성 안 함)
    Doc/단위테스트/{ID}_{Name}_TestCases4_v{N}.0.xlsx   사용자 흐름형(make_testcases.py: 팀 34열 + 흐름·대상 열, Division 별 작업 화면만 Division 시트) · 원천 없으면 구 unit_test.md 양식
    Doc/화면분석서/{ID}_{Name}_대조표_v{N}.0.xlsx     4시트 (화면·시트·SP 대조 = Doc/recon CSV 의 이 화면 행 · AS-IS↔TO-BE 매핑 = 페이지 __asis-mapping__.md), 2026-10-21 사용자 요청

  원천: Doc/asisfacts/agent/<ID>/*.md (문서 생성 S3.agent) · Doc/asisfacts/screens/<ID>/*.csv (Fact Pack) · Doc/gap/<ID>_gap.csv
        Doc/tobefacts/db/{menu,proc_meta,proc_params,sheet_columns,sheet_measures,btn_auth,user_group}.csv · Doc/gen/<ID>/register.json
  원칙: 서식·용어는 팀이 쓰는 문서와 같게(머지 규칙 §1-E, 맑은 고딕 10, 자연어, 소스 라인번호 금지, 도구 내부 용어 금지).
        MD/CSV 가 기준이고 Excel 은 읽는 사람용 사본이다. 원천이 없는 시트는 비우지 않고 "자료 없음" 을 적는다.
"""
import sys, os, re, csv, json, datetime, glob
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
sys.path.insert(0, os.path.join(TOOLS, 'Harness', 'verify'))  # asis_variant
from asis_variant import is_main  # 2026-11-09 T172: variant 'only' 화면(SSP 등 180) = 현행 — 판정 단일 원천
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); import doc_archive  # noqa: E402
try:
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
except ImportError:
    sys.exit('openpyxl 없음. pip install openpyxl 후 다시 실행')

# ── 인자 ──────────────────────────────────────────────────────────────────────
argv = sys.argv[1:]
# 2026-12-10 VMO 20261202071254_SELF_2: 사용법에 없는 옵션, 값 없는 옵션이면 문서를 만들지 않고 사용법만 출력(--help, -h 만이면 0, 그 밖 2)
VALUE_OPTS, HELP_OPTS = ('--out-design', '--out-analysis', '--out-test', '--design-author', '--rev-note'), ('--help', '-h')
FLAG_OPTS = ('--design-only', '--first-only')  # 2026-12-16: 화면설계서만 다시 만듦(분석서, 대조표, 단위테스트 생략)
def arg_error(a):
    i = 0
    while i < len(a):
        x = a[i]
        if x in VALUE_OPTS:
            if i + 1 >= len(a) or a[i + 1].startswith('--'):
                return f'{x} 값 없음'
            i += 2; continue
        if x.startswith('-') and x not in HELP_OPTS and x not in FLAG_OPTS:
            return f'모르는 옵션 {x}'
        i += 1
    return ''
if arg_error(argv):
    print(f'인자 오류: {arg_error(argv)}'); print(__doc__); sys.exit(2)
if any(x in HELP_OPTS for x in argv):
    print(__doc__); sys.exit(0)
def opt(name, default):
    global argv
    if name in argv:
        i = argv.index(name); v = argv[i + 1]; argv = argv[:i] + argv[i + 2:]; return v
    return default
OUT_DESIGN = opt('--out-design', os.path.join(ROOT, 'Doc', '화면설계서'))
OUT_ANALYSIS = opt('--out-analysis', os.path.join(ROOT, 'Doc', '화면분석서'))
OUT_TEST = opt('--out-test', os.path.join(ROOT, 'Doc', '단위테스트'))
# 2026-12-16 사용자 지시: 화면설계서 작성자. 주면 설계서의 작성 표시, 개정이력 새 판 행, 작성자 빈칸인 앞 판 행에 씀(분석서, TestCases 는 문서 입력값 그대로)
DESIGN_AUTHOR = opt('--design-author', '').strip()
REV_NOTE = opt('--rev-note', '').strip()  # 2026-12-16: 개정이력 새 판 행 변경내용(없으면 종전 문구)
DESIGN_ONLY = '--design-only' in argv
FIRST_ONLY = '--first-only' in argv  # 2026-12-17 사용자 의견 8: 화면설계서 개정이력 = 최초 작성 1행만, 파일 이름 v1.0(이번 수정은 개정이력에 넣지 않음)
IDS = [a.upper() for a in argv if not a.startswith('--')]
if not IDS: sys.exit(__doc__)
TODAY = datetime.date.today().strftime('%Y-%m-%d')
# 2026-12-11 VMO 20261201195718_SELF: 문서 생성 업무 입력값(Doc/gen/<ID>/_doc_inputs.json 의 author, date)을 화면마다 개정이력 새 판 행과 작성 표시에 씀.
#   파일이 없는 단독 실행은 종전처럼 TODAY, 작성자 빈칸. 값은 아래 실행 반복에서 화면마다 다시 읽음
DOC_DATE, DOC_AUTHOR = TODAY, ''
def doc_inputs(ID):
    """(작성일, 작성자). 파일이 없거나 값이 비면 (TODAY, ''). make_testcases.doc_inputs 와 같은 규칙"""
    f = os.path.join(ROOT, 'Doc', 'gen', ID, '_doc_inputs.json')
    if not os.path.isfile(f): return TODAY, ''
    try:
        d = json.load(open(f, encoding='utf-8-sig'))
    except Exception as e:
        print(f'[{ID}] [WARN] 문서 입력값 파일 읽기 실패, 작성일 {TODAY}, 작성자 빈칸으로 씀: {e}'); return TODAY, ''
    return (str(d.get('date') or '').strip() or TODAY), str(d.get('author') or '').strip()
def stamp():
    """작성 표시. 작성자가 있으면 '작성 <날짜>, 작성자 <이름>'"""
    return f'작성 {DOC_DATE}' + (f', 작성자 {DOC_AUTHOR}' if DOC_AUTHOR else '')

# ── 서식 (팀 설계서 생성기 _gen_design_*.py 와 동일 계열) ────────────────────
FONT_NAME = '맑은 고딕'
BASE_F = Font(name=FONT_NAME, size=10)
TITLE_F = Font(name=FONT_NAME, size=14, bold=True, color='1F4E79')
SEC_FILL = PatternFill('solid', fgColor='1F4E79'); SEC_F = Font(name=FONT_NAME, bold=True, color='FFFFFF', size=11)
HDR_FILL = PatternFill('solid', fgColor='4472A8'); HDR_F = Font(name=FONT_NAME, bold=True, color='FFFFFF', size=10)
KEY_FILL = PatternFill('solid', fgColor='EEF3F9'); KEY_F = Font(name=FONT_NAME, bold=True, size=10)
WARN_FILL = PatternFill('solid', fgColor='FFF2CC'); BAD_FILL = PatternFill('solid', fgColor='F8D7DA'); OK_FILL = PatternFill('solid', fgColor='E2F0D9')
TC_HDR_FILL = PatternFill('solid', fgColor='1F4E78'); TC_BODY_FILL = PatternFill('solid', fgColor='FDE9D9')
WRAP = Alignment(wrap_text=True, vertical='top'); THIN = Border(*[Side(style='thin', color='B0B0B0')] * 4)

def manual_captures(sid):
    """2026-12-16 사용자: 화면설계서 LAYOUT 에 사용자 매뉴얼 캡처를 넣음. 원천 = Doc/UserManual/<모듈>/plan.json 의 그 화면 captures(매뉴얼이 쓴 그림).
    plan 에 없으면 Doc/UserManual/*/captures/<ID>.png. 반환 [(그림 경로, 모듈)]"""
    import glob as _g, json as _j
    out = []
    for pf in sorted(_g.glob(os.path.join(ROOT, 'Doc', 'UserManual', '*', 'plan.json'))):
        try:
            pl = _j.load(open(pf, encoding='utf-8'))
        except (OSError, ValueError):
            continue
        d = os.path.dirname(pf)
        for g in pl.get('groups') or []:
            for sc in g.get('screens') or []:
                if sc.get('id') == sid:
                    out += [(os.path.join(d, c), pl.get('module') or os.path.basename(d)) for c in sc.get('captures') or [] if os.path.isfile(os.path.join(d, c))]
    if not out:
        out = [(f, os.path.basename(os.path.dirname(os.path.dirname(f)))) for f in sorted(_g.glob(os.path.join(ROOT, 'Doc', 'UserManual', '*', 'captures', f'{sid}.png')))]
    if not out:  # 매뉴얼에 없는 화면(예 메뉴 꺼진 SCP Report 4화면) = manual_capture.js 로 따로 찍은 Doc/화면설계서/_captures/<ID>.png
        f = os.path.join(ROOT, 'Doc', '화면설계서', '_captures', f'{sid}.png')
        out = [(f, 'TO-BE 화면')] if os.path.isfile(f) else []
    seen = set()
    return [x for x in out if not (os.path.normcase(x[0]) in seen or seen.add(os.path.normcase(x[0])))]


def layout_capture(sb, sid, widths, show_name=True):
    """LAYOUT 시트 맨 위 '화면 캡처' 구역: 사용자 매뉴얼 캡처 그림(열 전체 폭). 없으면 '캡처 없음' 한 줄"""
    caps = manual_captures(sid)
    sb.sec('화면 캡처')
    if not caps:
        sb.text('캡처 없음(사용자 매뉴얼에 이 화면 캡처가 없음)'); sb.gap(); return 0
    from openpyxl.drawing.image import Image as XImage
    from PIL import Image as PImage
    for f, mod in caps:
        if show_name: sb.text((f"{mod} 사용자 매뉴얼 캡처: " if mod != 'TO-BE 화면' else 'TO-BE 화면 캡처(사용자 매뉴얼에 없는 화면): ') + os.path.relpath(f, ROOT).replace(os.sep, '/'))
        W, H = PImage.open(f).size; width = int(sum(widths) * 7.2); img = XImage(f); img.width = width; img.height = int(H * width / W)
        sb.r += 1; img.anchor = f'A{sb.r}'; sb.ws.add_image(img)
        left = img.height * 0.75 + 10
        while left > 0:
            h = min(400, left); sb.ws.row_dimensions[sb.r].height = h; left -= h; sb.r += 1
        sb.r -= 1
    sb.gap()
    return len(caps)


class SB:
    """시트 빌더: title / sec(섹션 바) / hdr / row(머지 규칙) / kv / text"""
    def __init__(self, ws, widths):
        self.ws, self.r, self.n = ws, 0, len(widths)
        for i, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(i)].width = w
        ws.sheet_view.showGridLines = False
    def title(self, t, sub=None):
        self.r += 1; c = self.ws.cell(self.r, 1, t); c.font = TITLE_F
        if sub: self.r += 1; s = self.ws.cell(self.r, 1, sub); s.font = Font(name=FONT_NAME, size=9, color='7F7F7F'); self._merge_left(self.r, 1)
        self.r += 1
    def sec(self, t):
        self.r += 1
        for i in range(1, self.n + 1): self.ws.cell(self.r, i).fill = SEC_FILL
        c = self.ws.cell(self.r, 1, t); c.font = SEC_F
        self.ws.merge_cells(start_row=self.r, start_column=1, end_row=self.r, end_column=self.n)
        c.alignment = Alignment(horizontal='left', vertical='center'); self.ws.row_dimensions[self.r].height = 20
    def hdr(self, cols):
        self.r += 1
        for i, v in enumerate(cols, 1):
            c = self.ws.cell(self.r, i, v); c.fill = HDR_FILL; c.font = HDR_F; c.alignment = Alignment(vertical='center', horizontal='center', wrap_text=True); c.border = THIN
        for i in range(len(cols) + 1, self.n + 1): self.ws.cell(self.r, i).fill = HDR_FILL
    def row(self, cols, fill=None):
        """값이 있는 마지막 열 이후가 전부 비면 그 열부터 끝까지 가로 머지 + 좌측 정렬 (#105 §1-E)"""
        self.r += 1; vals = list(cols) + [None] * (self.n - len(cols))
        idx = [i for i, v in enumerate(vals) if v is not None and str(v).strip()]
        for i, v in enumerate(vals, 1):
            c = self.ws.cell(self.r, i, v if v is None else str(v)); c.alignment = WRAP; c.border = THIN; c.font = BASE_F
            if fill: c.fill = fill
        if idx and idx[-1] < self.n - 1: self._merge_left(self.r, idx[-1] + 1)
    def kv(self, k, v):
        self.r += 1
        a = self.ws.cell(self.r, 1, k); a.font = KEY_F; a.fill = KEY_FILL; a.alignment = WRAP; a.border = THIN
        b = self.ws.cell(self.r, 2, '' if v is None else str(v)); b.alignment = WRAP; b.border = THIN; b.font = BASE_F
        if self.n > 2: self._merge_left(self.r, 2)
    def text(self, t, fill=None):
        self.r += 1; c = self.ws.cell(self.r, 1, t); c.alignment = WRAP; c.font = BASE_F
        if fill: c.fill = fill
        self._merge_left(self.r, 1)
    def note(self, t): self.text(t, WARN_FILL)
    def _merge_left(self, r, start_col=1):
        if self.n < 2 or start_col >= self.n: return
        self.ws.merge_cells(start_row=r, start_column=start_col, end_row=r, end_column=self.n)
        self.ws.cell(r, start_col).alignment = Alignment(horizontal='left', vertical='top', wrap_text=True)
    def gap(self): self.r += 1
    def vmerge(self, a, b, col):
        if b > a: self.ws.merge_cells(start_row=a, start_column=col, end_row=b, end_column=col)
    def grouped(self, rows, fill=None):
        """첫 칸 값이 같은 이웃 행을 세로로 묶음. 첫 칸 말고도 값이 있는 행만 받음"""
        first, prev = self.r + 1, None
        for v in rows:
            if prev is not None and v[0] != prev: self.vmerge(first, self.r, 1); first = self.r + 1
            self.row(v, fill); prev = v[0]
        if rows: self.vmerge(first, self.r, 1)

# ── 용어 (도구 내부 표기 → 읽는 사람 표기) ─────────────────────────────────────
STATUS_KO = {'COVERED': '반영 완료', 'INTENDED': '의도적 변경(반영 불필요)', 'MISSING': '미반영(조치 필요)', 'UNMAPPED': '대응 미확인', 'PARTIAL': '일부 반영'}
KIND_KO = {'control': '화면 요소', 'event': '사용자 동작', 'endpoint': '호출 SP', 'hard_column': '코드 지정 컬럼', 'sheet': '그리드 시트'}
EP_STATUS_KO = {'MATCH': '일치', 'BIZ_MATCH': '공통 데이터 일치', 'UNRESOLVED': '미확인', 'NOT_FOUND': '찾지 못함', 'COMMENTED': '주석 처리됨'}
EVENT_KO = {'Click': '클릭', 'CellDoubleClick': '셀 더블클릭', 'CellClick': '셀 클릭', 'SelectedIndexChanged': '선택 변경', 'Load': '화면 열림', 'CheckedChanged': '체크 변경',
            'TopChange': '스크롤', 'Change': '값 변경', 'ValueChanged': '값 변경', 'TextChanged': '입력 변경', 'KeyDown': '키 입력', 'ButtonClicked': '버튼 클릭',
            'ActiveSheetChanging': '시트 전환', 'EditModeOff': '편집 종료', 'ComboSelChange': '콤보 선택', 'Leave': '포커스 이동', 'FormClosing': '화면 닫기'}
CTRL_KO = [('DateRangePicker', '기간 선택'), ('DatePicker', '날짜 선택'), ('CheckedListBox', '다중 선택 목록'), ('CheckedList', '다중 선택 목록'), ('CheckedComboBox', '다중 선택 콤보'),
           ('MultiLineEditor', '여러 줄 입력'), ('MultiLineInput', '여러 줄 입력'), ('ComboBox', '콤보'), ('UsrCombo', '콤보'), ('CheckBox', '체크박스'), ('RadioButton', '선택 버튼'),
           ('Button', '버튼'), ('TextBox', '입력칸'), ('TextEdit', '입력칸'), ('SheetView', '그리드 시트'), ('Spread', '그리드'), ('Grid', '그리드'), ('Label', '라벨'),
           ('ConditionPanel', '조회조건 영역'), ('LayoutControlGroup', '배치 그룹'), ('LayoutControlItem', '배치 항목'), ('LayoutControl', '배치 영역'), ('GroupBox', '그룹 영역'),
           ('Panel', '영역'), ('TabControl', '탭'), ('SplitContainer', '분할 영역'), ('Calendar', '달력'), ('NumericUpDown', '숫자 입력')]
GRID_MARK_KO = {'기본': '표시', '숨김': '숨김', '코드추가': '코드로 추가', '코드추가?': '코드로 추가(추정)', '-': '-'}
BIZ_KO = {'fox': 'SP 호출', 'biz': '공통 데이터 조회', 'sql': '직접 SQL', 'popup': '팝업', 'excel': 'Excel', 'unknown': '미확인'}

def ctrl_kind(tp):
    tp = str(tp or '')
    for k, v in CTRL_KO:
        if k.lower() in tp.lower(): return v
    return tp.split('.')[-1] or ''
def ev_ko(e): return EVENT_KO.get(e, e)
def status_ko(s): return STATUS_KO.get(str(s).upper(), s)

_LINE_REF = re.compile(r'\s*\((?:정본\s*)?L\d[\d,\s~\-–L]*\)'); _LINE_REF2 = re.compile(r'\s*[—-]\s*L\d[\d,\s~\-–L]*(?=[\s,)]|$)')
_LINE_TOKEN = re.compile(r'(?:정본\s*)?L\d+(?:\s*[~\-–]\s*L?\d+)?'); _BACKTICK = re.compile(r'`([^`]*)`'); _BOLD = re.compile(r'\*\*([^*]*)\*\*')
def clean(t):
    """MD 1행 → 읽는 문장: 백틱·굵게·라인번호 제거, 내용 보존"""
    t = _BACKTICK.sub(r'\1', str(t or '')); t = _BOLD.sub(r'\1', t); t = _LINE_REF.sub('', t); t = _LINE_REF2.sub('', t); t = _LINE_TOKEN.sub('', t)
    t = re.sub(r'[,\s]*\)', ')', t); t = re.sub(r'\(\s*[,;]\s*', '(', t); t = re.sub(r'\(\s*\)', '', t); t = re.sub(r'\s+([,.])', r'\1', t); t = re.sub(r'\s{2,}', ' ', t)
    t = t.replace('Fact Pack', '분석 자료').replace('엔드포인트', '호출 SP').replace('핸들러', '처리 함수').replace('cascade', '연동').replace('바인딩', '표시')
    return t.strip(' ,;—-')

# ── 원천 읽기 ───────────────────────────────────────────────────────────────────
def read_csv(p):
    if not os.path.exists(p): return []
    with open(p, encoding='utf-8-sig', newline='') as fh:
        rows = list(csv.reader(fh))
    if not rows: return []
    h = rows[0]; return [dict(zip(h, r + [''] * (len(h) - len(r)))) for r in rows[1:] if any(x.strip() for x in r)]
def read_text(p): return open(p, encoding='utf-8-sig').read() if os.path.exists(p) else ''
_MSG_ID = re.compile(r'"(MSG\w+)"')
def pack_rules(pack):
    """Fact Pack 계약 파일 → (입력 확인, 계산·잠금, 팝업) 목록.
    입력 확인 = actions.csv kind MESSAGE + cell_prereq.csv · 계산·잠금 = lock_rules.csv · 팝업 = actions.csv kind POPUP 의 new 대상"""
    acts = read_csv(os.path.join(pack, 'actions.csv'))
    vals = [{'kind': '메시지', 'msg_id': (_MSG_ID.search(a.get('value') or a.get('raw') or '') or [None, ''])[1] or a.get('target', ''),
             'condition': a.get('guard') or '-', 'action': f"{a.get('method', '')}:{a.get('line', '')}"} for a in acts if a.get('kind') == 'MESSAGE']
    vals += [{'kind': '셀 선행 조건', 'msg_id': (_MSG_ID.search(c.get('msg') or '') or [None, ''])[1],
              'condition': ' · '.join(x for x in [c.get('target', '') + (f" ← {c['prereq']}" if c.get('prereq') else ''), c.get('cond', '')] if x),
              'action': c.get('ref', '')} for c in read_csv(os.path.join(pack, 'cell_prereq.csv'))]
    exprs = [{'detail': f"{l.get('method', '')}:{l.get('line', '')} {l.get('api', '')} 잠금 {l.get('columns', '') or l.get('lock_expr', '')}"
                        + (f" 조건 {l.get('cond') or l.get('lock_expr')}" if (l.get('cond') or l.get('lock_expr')) else '')}
             for l in read_csv(os.path.join(pack, 'lock_rules.csv'))]
    pops, seen = [], set()
    for a in acts:
        t = a.get('target') or ''
        if a.get('kind') == 'POPUP' and t.startswith('new '):
            nm = t[4:].strip()
            if nm and nm not in seen and not nm.endswith('ProgressForm'): seen.add(nm); pops.append({'name': nm})  # 진행 표시 창은 업무 팝업 아님
    return vals, exprs, pops

def md_sections(text):
    """MD → {'1. 제목': [lines...]} (## 단위) + 하위 ### 는 본문에 포함"""
    out, cur = {}, None
    for ln in text.replace('\r\n', '\n').split('\n'):
        m = re.match(r'^##\s+(.*)', ln)
        if m: cur = clean(m.group(1)); out[cur] = []; continue
        if cur is not None: out[cur].append(ln)
    return out
def find_sec(secs, *keys):
    for k, v in secs.items():
        if any(key in k for key in keys): return v
    return []
_MD_CELL_SEP = re.compile(r'(?<!\\)\|')
def md_row_cells(line):
    """표 1행 → 칸 목록. 역슬래시가 앞에 없는 | 에서만 나누고 칸 안의 \\| 는 | 로 되돌림(2026-12-03, SSP0019 S5 행 6칸 분리)"""
    s = line.strip()
    if s.startswith('|'): s = s[1:]
    if s.endswith('|') and not s.endswith('\\|'): s = s[:-1]
    return [c.replace('\\|', '|') for c in _MD_CELL_SEP.split(s)]
def md_tables(lines):
    """본문 줄 → [table rows(list of list)] 여러 개"""
    tables, i = [], 0
    while i < len(lines):
        if re.match(r'^\s*\|.*\|\s*$', lines[i]) and i + 1 < len(lines) and re.match(r'^\s*\|[\s:|-]+\|\s*$', lines[i + 1]):
            rows = []
            while i < len(lines) and re.match(r'^\s*\|.*\|\s*$', lines[i]):
                if not re.match(r'^\s*\|[\s:|-]+\|\s*$', lines[i]): rows.append([clean(c) for c in md_row_cells(lines[i])])
                i += 1
            tables.append(rows); continue
        i += 1
    return tables
def md_bullets(lines):
    out = []
    for ln in lines:
        s = ln.strip()
        if re.match(r'^[-*]\s+', s) or re.match(r'^\d+\.\s+', s): out.append(clean(re.sub(r'^([-*]|\d+\.)\s+', '', s)))
    return out
def md_prose(lines):
    out, in_code = [], False
    for ln in lines:
        s = ln.strip()
        if s.startswith('```'): in_code = not in_code; continue
        if in_code or not s or s.startswith('|') or s.startswith('#'): continue
        out.append(clean(re.sub(r'^([-*]|\d+\.)\s+', '', s)))
    return out
def md_codeblocks(lines):
    blocks, cur, in_code = [], [], False
    for ln in lines:
        if ln.strip().startswith('```'):
            if in_code: blocks.append(cur); cur = []
            in_code = not in_code; continue
        if in_code: cur.append(ln.rstrip())
    return blocks

class Src:
    def __init__(self, ID):
        self.ID = ID
        import ui_design  # 화면ID, 사내 메뉴 ID, AS-IS ID 대응은 ui_design_split.csv 1곳(R309). 산출물 이름은 화면ID 그대로
        mid = ((ui_design.split_rule(ID) or {}).get('meta_id') or ID).upper()
        aid = ui_design.asis_id_of(ID)[0] or ID  # 대응이 없으면 빈 값 대신 화면ID(빈 값이면 상위 폴더를 읽음)
        self.asis_id = aid  # AS-IS 실행 기록(Doc/asislive/<AS-IS ID>)도 이 값으로 찾음. 산출물 이름은 화면ID
        self.agent = os.path.join(ROOT, 'Doc', 'asisfacts', 'agent', aid); self.pack = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', aid)
        self.gen = os.path.join(ROOT, 'Doc', 'gen', ID); self.db = os.path.join(ROOT, 'Doc', 'tobefacts', 'db')
        self.md = {k: read_text(os.path.join(self.agent, k + '.md')) for k in ['analysis', 'screen_design', 'tobe_design', 'business_analysis', 'oracle_migration', 'unit_test', 'web_components', 'source_links']}
        self.sec = {k: md_sections(v) for k, v in self.md.items()}
        self.controls = read_csv(os.path.join(self.pack, 'controls.csv')); self.events = read_csv(os.path.join(self.pack, 'events.csv'))
        self.endpoints = read_csv(os.path.join(self.pack, 'endpoints.csv')); self.grid = read_csv(os.path.join(self.pack, 'grid_effective.csv'))
        # 입력 확인, 계산·잠금, 팝업 = Fact Pack 계약 파일에서 만듦. 예전 validations/expressions/popups.csv 는 Fact Pack 에 없음(2026-12-11 VMO 20261203110751_SELF)
        self.validations, self.expressions, self.popups = pack_rules(self.pack)
        self.files = read_csv(os.path.join(self.pack, 'files.csv')); self.flow = read_csv(os.path.join(self.pack, 'flow.csv'))
        self.gap = []  # 2026-10-30 GAP 분석 폐지 — Doc/gap 을 읽지 않음
        self.menu = read_csv(os.path.join(self.db, 'menu.csv')); self.proc_meta = [r for r in read_csv(os.path.join(self.db, 'proc_meta.csv')) if r.get('menu_id', '').upper() == mid]
        self.sheet_cols = [r for r in read_csv(os.path.join(self.db, 'sheet_columns.csv')) if r.get('program_id', '').upper() == mid]
        self.sheet_meas = [r for r in read_csv(os.path.join(self.db, 'sheet_measures.csv')) if (r.get('program_id') or r.get('menu_id') or '').upper() == mid]
        self.btn_auth = [r for r in read_csv(os.path.join(self.db, 'btn_auth.csv')) if r.get('mnu_id', '').upper() == mid and r.get('use_yn', 'Y') != 'N']
        self.groups = {r.get('user_gr_id'): (r.get('user_gr_nm') or r.get('user_gr_id')) for r in read_csv(os.path.join(self.db, 'user_group.csv'))}
        self.reg = json.load(open(os.path.join(self.gen, 'register.json'), encoding='utf-8-sig')) if os.path.exists(os.path.join(self.gen, 'register.json')) else {}
        pm = {r.get('proc'): r for r in read_csv(os.path.join(self.db, 'proc_params.csv'))}
        self.proc_params = {}
        for r in read_csv(os.path.join(self.db, 'proc_params.csv')): self.proc_params.setdefault(r.get('proc'), []).append(r)
        # 화면명 · 메뉴 경로
        mrow = next((m for m in self.menu if m.get('mnu_id', '').upper() == mid), None)
        self.name = (mrow or {}).get('mnu_desc') or ''
        if not self.name:
            m = re.search(r'화면명\*{0,2}:\s*\*{0,2}\s*([^\n|]+)', self.md['analysis'])
            self.name = m.group(1).strip() if m else ''
        if not self.name:
            m = re.search(r'^#\s+' + ID + r'\s+(.*?)\s*(화면|분석|설계)', self.md['analysis'] or self.md['screen_design'], re.M); self.name = m.group(1).strip() if m else ID
        path, cur, seen = [], mrow, set()
        while cur and cur.get('mnu_id') not in seen:
            seen.add(cur.get('mnu_id')); path.insert(0, cur.get('mnu_desc') or cur.get('mnu_id')); up = cur.get('uppr_mnu_id'); cur = next((m for m in self.menu if m.get('mnu_id') == up), None)
        self.menu_path = ' > '.join(path)
        self.page_dir = f"nscm-fe/features/{self.reg['feature']}/src/pages/{self.reg['pageDir']}" if self.reg.get('feature') else ''
        if self.page_dir and not os.path.isdir(os.path.join(ROOT, self.page_dir)):
            self.page_dir = ''  # register.json 의 폴더가 실제로 없음(생성 초안의 feature 추정 ≠ 실제 배치, 2026-10-28 DMF0004 demand↔master) → 인덱스로
        if not self.page_dir:  # 생성 절차(Doc/gen/<ID>/register.json) 없이 만든 UI(다른 PC 작업분 등) — TO-BE 파싱 인덱스로 페이지 폴더를 찾는다(2026-10-28)
            ix = os.path.join(ROOT, 'Doc', 'tobefacts', 'screens', '_index.csv')
            if os.path.exists(ix):
                for r in csv.DictReader(open(ix, encoding='utf-8-sig')):
                    pd_ = f"nscm-fe/features/{r.get('feature', '')}/src/pages/{r.get('page_dir', '')}"
                    if (r.get('menu_id') or '').upper() == mid and r.get('feature') and os.path.isdir(os.path.join(ROOT, pd_)):
                        self.page_dir = pd_; break
        self.cur_files = [f for f in self.files if is_main(f, self.pack)]
        self.divisions = [c for c in (self.grid[0].keys() if self.grid else []) if c not in ('sheet', 'sheet_rule', 'column', 'label', 'source')]
        self.has_agent = bool(self.md['analysis'] or self.md['screen_design'])
    def safe_name(self):
        n = re.sub(r'[\\/:*?"<>|]+', '', self.name).replace(' ', '').replace('(', '').replace(')', '').replace('.', '')
        return n[:40] or self.ID
    def ctrl_specs(self):
        """컨트롤 명세 표 → 행별 (원래 행, {name, type, label, init, req, ev, tobe} 열 번호). 열 위치는 머리글로 찾음(# 열이 앞에 있는 표가 있음, DMF0045·SSP0202)"""
        out = []
        for t in md_tables(find_sec(self.sec['screen_design'], '컨트롤 명세')):
            if not t: continue
            h = t[0]; nm = col_at(h, ('컨트롤명',), ('컨트롤',))
            if nm is None: ix = {'name': 0, 'type': 1, 'label': 2, 'init': 3, 'req': 4, 'ev': 5, 'tobe': 6}  # 머리글을 못 찾은 표는 종전 열 위치
            else: ix = {'name': nm, 'type': col_at(h, ('타입',), ('타입', '유형')), 'label': col_at(h, part=('라벨',)), 'init': col_at(h, part=('초기값',)), 'req': col_at(h, part=('필수',)), 'ev': col_at(h, part=('이벤트',)), 'tobe': col_at(h, part=('To-Be', '컴포넌트'))}
            for r in t[1:]: out.append((r, ix))
        return out
    def label_of(self, ctrl):
        for r, ix in self.ctrl_specs():
            i, j = ix['name'], ix['label']
            if r and i is not None and j is not None and i < len(r) and r[i] == ctrl and j < len(r):
                lab = (r[j] or '').strip()
                # 라벨이 '확인 필요...' 면 컨트롤명이 사라지므로 컨트롤명을 앞에 둠(20261203124922_SELF)
                if lab.startswith('확인 필요') and ctrl: return f'{ctrl}(라벨 확인 필요)'
                return r[j]
        return ''
    def endpoints_unique(self):
        seen, out = set(), []
        for e in self.endpoints:
            k = e.get('candidate') or e.get('key')
            if not k or k in seen: continue
            seen.add(k); out.append(e)
        return out
    def tables_from_objects(self):
        """objects 컬럼 'SELECT:T1, INSERT:T2' → {테이블: {읽기,쓰기}}"""
        acc = {}
        for e in self.endpoints:
            for tok in re.split(r'[,\s]+', e.get('objects') or ''):
                if ':' not in tok: continue
                op, name = tok.split(':', 1); name = name.strip()
                if not name or name.startswith('#') or name.startswith('@'): continue
                acc.setdefault(name, set()).add('읽기' if op.upper() in ('SELECT', 'REF', 'FROM', 'JOIN') else '쓰기')
        return acc

# ── 공통 블록 ───────────────────────────────────────────────────────────────────
def next_version(folder, prefix):
    # 2026-10-28: old/ 까지 세어 이전 버전을 옮긴 뒤에도 번호가 이어진다(tools/Docs/doc_archive.py)
    return doc_archive.next_version(folder, prefix)

def block_overview(sb, S, doc_kind):
    sb.title(f'{S.ID} ({S.name}) {doc_kind}', f'{stamp()} · 출처: 현행 소스 분석 자료 + 운영 메타(메뉴·SP 호출 관계·그리드 컬럼) · 열람용 사본, 변경 시 분석 자료를 먼저 갱신')
    sb.sec('1. 개요')
    sb.kv('화면 ID / 명', f'{S.ID} / {S.name}')
    sb.kv('메뉴 경로', S.menu_path or '(운영 메뉴에 미등록)')
    sb.kv('페이지 폴더', S.page_dir or '(페이지 미생성)')
    ov = md_prose(find_sec(S.sec['analysis'], '화면 개요'))
    purpose = next((x.split(':', 1)[1].strip() for x in ov if x.startswith('주요 기능') or '주요 기능' in x), '')
    domain = next((x.split(':', 1)[1].strip() for x in ov if x.startswith('도메인')), '')
    if domain: sb.kv('업무 영역', domain)
    sb.kv('화면 성격', purpose or next(iter(md_prose(find_sec(S.sec['business_analysis'], '목적'))), '') or '(문서 생성 전, 분석 자료만 반영)')
    if S.cur_files: sb.kv('현행 소스', '\n'.join(f"{f.get('file')}" for f in S.cur_files if f.get('file', '').endswith('.cs')))
    sb.kv('TO-BE SP 호출 관계', '\n'.join(f"{r.get('sheet')} / {r.get('btn')}" + (f" → {r.get('pkg') + '.' if r.get('pkg') else ''}{r.get('proc')}" if r.get('proc') else '') for r in S.proc_meta) or '(운영 SP 호출 관계 없음)')

# ── 개정이력 (첫 시트. 항목은 사용자 매뉴얼, UI 설계서와 같음. 2026-11-30 사용자 지시) ──
REV_SHEET = '개정이력'; REV_COLS = ['버전', '작성일', '변경내용', '작성자', '승인자']
def rev_sheet(wb):
    """빈 개정이력 시트. 행은 판 번호가 정해지는 save() 에서 fill_revisions 가 적음"""
    SB(wb.create_sheet(REV_SHEET), [12, 18, 90, 18, 18])
def prev_revisions(folder, prefix):
    """앞 판 문서의 개정이력 행. 파일 = 같은 폴더와 old 중 판 번호가 가장 큰 것"""
    fs = doc_archive._files([folder], prefix)
    if not fs: return []
    wb = openpyxl.load_workbook(max(fs, key=lambda f: int(doc_archive.VER.search(os.path.basename(f)).group(1))))
    if REV_SHEET not in wb.sheetnames: return []
    rows = [[str(v or '').strip() for v in (tuple(r) + ('',) * 5)[:5]] for r in wb[REV_SHEET].iter_rows(min_row=2, values_only=True)]
    return [r for r in rows if r[0] and r != REV_COLS]
def fill_revisions(wb, folder, prefix, v):
    """앞 판 행 + 새 판 행. 새 판 작성일, 작성자 = 문서 입력값(없으면 TODAY, 빈칸). 승인자는 빈칸. 앞 판에 적힌 값은 이어 적음.
    화면설계서는 옵션과 상관없이 최초 작성 1행만 씀(사용자 지시 R615, 2026-12-18)"""
    prev = prev_revisions(folder, prefix)
    if DESIGN_AUTHOR and prefix.endswith('_화면설계서'): prev = [r[:3] + [r[3] or DESIGN_AUTHOR] + r[4:] for r in prev]
    ws = wb[REV_SHEET]; n = len(REV_COLS); rows = prev + [[f'{v}.0', DOC_DATE, (REV_NOTE or '화면 소스, 메타 변경 반영') if v > 1 else '최초 작성', DOC_AUTHOR, '']]
    if prefix.endswith('_화면설계서'):
        first = next((r for r in prev if r[0] in ('1.0', '1') or r[2] == '최초 작성'), None)
        rows = [['1.0', first[1] if first else DOC_DATE, '최초 작성', (first[3] if first else '') or DOC_AUTHOR, (first[4] if first else '')]]
    c = ws.cell(1, 1, REV_SHEET); c.font = TITLE_F
    for i, h in enumerate(REV_COLS, 1):
        c = ws.cell(3, i, h); c.fill = HDR_FILL; c.font = HDR_F; c.border = THIN; c.alignment = Alignment(vertical='center', horizontal='center', wrap_text=True)
    for k, r in enumerate(rows + [[''] * n] * max(3, 15 - len(rows)), 4):  # SB.row 는 빈 뒤 열을 합치므로 칸을 따로 둠
        for i, x in enumerate(r, 1):
            c = ws.cell(k, i, x or None); c.font = BASE_F; c.border = THIN; c.alignment = WRAP if i == 3 else Alignment(horizontal='center', vertical='top', wrap_text=True)
    wb.active = wb.sheetnames.index(REV_SHEET)

def flow_steps(S):
    """업무 분석 자료의 업무 흐름 단계 [[번호, 프로세스, 설명, '현재 화면']] (block_flow 에서 분리, 2026-12-16 TO-BE 설계서도 씀)"""
    scen = find_sec(S.sec['business_analysis'], '사용자 시나리오'); flows = find_sec(S.sec['business_analysis'], '업무 흐름도')
    steps = []
    for blk in md_codeblocks(flows):
        cur = None
        for ln in blk:
            m = re.match(r'^\s*(\d+)\.\s*\[(.+?)\]\s*(.*)', ln)
            if m: cur = [m.group(1), m.group(2), clean(m.group(3)), '현재 화면']; steps.append(cur); continue
            m2 = re.match(r'^\s*→\s*(.*)', ln)
            if m2 and cur: cur[2] = (cur[2] + '\n' if cur[2] else '') + '→ ' + clean(m2.group(1))
    if not steps:
        # 2026-11-10: Agent 업무 흐름도가 '[단계명]' 들여쓰기 트리 형식이면(SSP 23화면·SCP0007/0041/0096/0100 등) 최상위 '[...]' 줄을 단계로,
        #   그 아래 들여쓴 줄 전부를 설명으로 옮긴다(줄 생략 없음). 종전에는 '1. [..]' 번호 형식만 읽어 이 시트가 비었다.
        for blk in md_codeblocks(flows):
            cur = None
            for ln in blk:
                if not ln.strip(): continue
                m = re.match(r'^\[(.+?)\]\s*(.*)$', ln)  # 들여쓰기 없는 대괄호 줄 = 단계
                if m:
                    cur = [str(len(steps) + 1), clean(m.group(1)), clean(m.group(2)), '현재 화면']; steps.append(cur); continue
                if cur is not None:
                    cur[2] = (cur[2] + '\n' if cur[2] else '') + ln.strip()
                elif ln.strip():
                    cur = [str(len(steps) + 1), '(흐름 머리말)', ln.strip(), '현재 화면']; steps.append(cur)
    if not steps:
        # 2026-11-10: 사용자 시나리오가 표('| S1 | 행위 | 처리 | 결과 | 근거 |') 형식이면 행마다 단계로
        for tb in md_tables(scen):
            if not tb or len(tb[0]) < 4: continue
            for r in tb[1:]:
                if len(r) >= 4: steps.append([r[0], r[1], '처리: ' + r[2] + '\n결과: ' + r[3], '현재 화면'])
    if not steps:
        titles = re.findall(r'^###\s+시나리오\s*(\d+)\s*[:：]\s*(.*)', S.md['business_analysis'], re.M)
        steps = [[n, clean(t), '', '현재 화면'] for n, t in titles]
    return steps

def block_flow(sb, S):
    sb.title('2. 전체 흐름', '업무 흐름에서 쓰이는 단계와, 화면이 부르는 SP, 주요 테이블, 저장 대상')
    sb.sec('A. 업무 흐름 속 위치'); sb.hdr(['단계', '프로세스', '설명', '현재 화면'])
    steps = flow_steps(S)
    if steps:
        for s in steps: sb.row(s)
    else: sb.note('업무 흐름 자료 없음. 문서 생성(S3.agent) 뒤 다시 만들면 채워짐.')
    sb.gap(); sb.sec('B. 화면이 부르는 SP'); sb.hdr(['구분', 'SP / 데이터', '하는 일', 'TO-BE 배선', '참조 테이블'])
    pm_by = {}
    for r in S.proc_meta: pm_by.setdefault((r.get('proc') or '').upper(), r)
    specs = action_specs(S)  # 2026-12-03 VMO 20261201154715_SELF: 처리, 호출 SP 열을 머리글로 찾음(번호 열이 앞에 있는 표)
    for e in S.endpoints_unique():
        cand = e.get('candidate') or ''; sp = re.sub(r'^SP\s+', '', e.get('sp_or_sql') or '')
        tobe = next((f"{r.get('sheet')}/{r.get('btn')} → {r.get('pkg')+'.' if r.get('pkg') else ''}{r.get('proc')}" for k, r in pm_by.items() if k and (k in cand.upper() or (sp and sp.upper() in k))), '')
        use = next((d['do'] for d in specs if d['sp'] and cand.split('.')[-1] in d['sp']), '')
        objs = ', '.join(sorted({tok.split(':', 1)[1] for tok in re.split(r'[,\s]+', e.get('objects') or '') if ':' in tok and not tok.split(':', 1)[1].startswith('#')}))
        sb.row([BIZ_KO.get(e.get('kind'), e.get('kind')), cand, use or EP_STATUS_KO.get(e.get('status'), e.get('status') or ''), tobe, objs])
    if not S.endpoints: sb.note('호출 SP 자료 없음')
    sb.gap(); sb.sec('C. 주요 데이터 테이블'); sb.hdr(['테이블', '읽기 / 쓰기', '비고'])
    tabs = S.tables_from_objects()
    for t, ops in sorted(tabs.items()): sb.row([t, ' / '.join(sorted(ops)), '메타(관리 설정) 테이블' if re.match(r'^(SCM_ADM|TB_FX|SHEET_)', t.upper()) else ''])
    if not tabs: sb.note('테이블 참조 자료 없음(SP 본문 미분석)')
    sb.gap(); sb.sec('D. 저장 대상 (Measure)'); sb.hdr(['항목', '내용'])
    if S.sheet_meas:
        for r in S.sheet_meas[:60]: sb.row([r.get('measure') or r.get('measure_name') or r.get('column_name') or '', ', '.join(f'{k}={v}' for k, v in r.items() if v and k not in ('program_id', 'menu_id'))][:2])
    else: sb.row(['해당 축 없음', '저장 대상 Measure 가 없음(조회 또는 단순 입력 화면).'])

# ── 취합 (2026-11-30 사용자 지시 R289: 나열하지 않고 기능, 구분별로 모음) ─────────
FUNCS = ['조회', '입력/편집', '저장', '엑셀', '팝업', '화면 공통']
MAX_LINES = 25  # 한 칸에 담는 줄 수. 넘으면 이어지는 행으로 나눔
EDIT_EVENTS = {'EditChange', 'EditModeOff', 'EditModeOn', 'EditModeStarting', 'Change', 'CellChanged', 'ClipboardPasted', 'ClipboardPasting', 'ClipboardChanged', 'ClipboardChanging',
               'DragFillBlockCompleted', 'ComboSelChange', 'ComboCloseUp', 'ButtonClicked', 'RowDragMove', 'RowDragMoveCompleted', 'SubEditorOpening', 'SubEditorClosed', 'Validating', 'Validated'}
COND_EVENTS = {'SelectedIndexChanged', 'CheckedChanged', 'ValueChanged', 'DateTimeChanged', 'OnSearchConditionChanged', 'BeforeOpenSearch', 'TextChanged', 'DropDown'}
_IDENT = re.compile(r'[A-Za-z_]\w{2,}')
def idents(t): return [x.lower() for x in _IDENT.findall(str(t or '').replace('this.', ''))]
def func_of(name, event=''):
    """동작 이름(처리 함수, 버튼, 진입점)과 이벤트 → 기능 구분. 그리드 이벤트는 이벤트 종류로, 나머지는 이름으로 가름"""
    t = str(name or '')
    if event in EDIT_EVENTS: return '입력/편집'
    if re.search(r'popup|팝업', t, re.I): return '팝업'
    if event in COND_EVENTS: return '조회'
    if event in ('', 'Click', 'ItemClicked', 'UsrButtonList_Click_Detected', 'KeyDown', 'KeyUp', 'KeyPress'):
        if re.search(r'excel|xls|엑셀|upload|download|업로드|다운로드', t, re.I): return '엑셀'
        if re.search(r'save|저장|approv|승인|reject|반려|confirm|확정', t, re.I): return '저장'
        if re.search(r'insert|delete|edit|addrow|copy|paste|행\s*추가|행\s*삭제|삭제|편집|복사|붙여넣기', t, re.I): return '입력/편집'
        if re.search(r'find|search|조회|검색|selectedindexchanged|checkedchanged|valuechanged', t, re.I): return '조회'
        if re.search(r'^\s*(cbo|clb|cmb|drp|chk|rdo)\w*', t, re.I) and re.search(r'변경|선택|체크', t): return '조회'
    return '화면 공통'
def chunks(xs):
    xs = list(xs); return [xs[i:i + MAX_LINES] for i in range(0, len(xs), MAX_LINES)] or [[]]
def uniq(xs): return list(dict.fromkeys(x for x in xs if x and x not in ('-', '—')))
def col_at(hdr, exact=(), part=()):
    for i, h in enumerate(hdr):
        if h in exact: return i
    for i, h in enumerate(hdr):
        if any(k in h for k in part): return i
    return None
def action_specs(S):
    """액션 명세 표 → 행별 {trigger, fn, do, sp, out}. 열 위치는 머리글로 찾음(번호 열이 앞에 있는 표가 있음)"""
    out = []
    for t in md_tables(find_sec(S.sec['screen_design'], '액션 명세')):
        h = t[0]; f = col_at(h, part=('처리 함수',)); ix = {'fn': f, 'do': col_at(h, ('처리',)), 'sp': col_at(h, part=('호출 SP',)), 'out': col_at(h, part=('결과',))}
        ix['trigger'] = col_at(h, part=('버튼', '이벤트', '트리거'))
        if f is None: ix = {'trigger': 0, 'fn': 1, 'do': 2, 'sp': 3, 'out': 4}  # 머리글을 못 찾은 표는 종전 열 위치
        for r in t[1:]:
            d = {k: (r[i] if i is not None and i < len(r) else '') for k, i in ix.items()}
            if any(d.values()): d['ids'] = set(idents(d['fn'])); d['tids'] = set(idents(d['trigger'])); out.append(d)
    return out
def sp_tail(sp):
    """액션 명세 호출 SP 칸 → ' → SP'. '-', 빈칸, '없음', 괄호 설명뿐인 칸('(팝업 여부 확인 필요)', '없음(클라이언트)')은 붙이지 않음. '(팝업 경유) SSP.X' 는 붙임(2026-12-13 VMO 20261211112634_SELF, SCP0020, SCP0028 Model)"""
    if re.match(r'^\s*(?:-|(?:없음)?\s*(?:\([^()]*\))?)\s*$', sp): return ''
    # 2026-12-16 VMO 20261213023834_SELF: SP 이름이 아닌 문구('–', '추출 없음', '추출 안 됨', '추출 0건', '묶음상 없음', '추출된 호출 SP 없음')는 붙이지 않음. '확인 필요' 는 ' (호출 SP 확인 필요)'
    if re.match(r'^\s*(?:[–—]|추출\s*(?:없음|안\s*됨|0\s*건)|묶음상\s*없음|추출된\s*호출\s*SP\s*없음)\s*$', sp): return ''
    if re.match(r'^\s*확인\s*필요\s*$', sp): return ' (호출 SP 확인 필요)'
    return ' → ' + sp
def act_text(act):
    """액션 명세 행 → '처리 내용 → SP'. 처리 칸에 '확인 필요' 가 이미 있으면 ' (호출 SP 확인 필요)' 를 붙이지 않음"""
    t = sp_tail(act['sp'])
    if t == ' (호출 SP 확인 필요)' and '확인 필요' in act['do']: t = ''
    return act['do'] + t
def cond_action(ev, specs, acts):
    """조회조건 컨트롤의 연결 이벤트 칸 → '동작 · 연동' 칸 문구.
    'SelectedIndexChanged → ClbDivision_SelectedIndexChanged' 표기는 화살표 뒤 처리 함수 이름을 액션 명세 ids 와 비교(2026-12-03 VMO 20261201154713_SELF).
    '(btnProject_Click이 값 대입)' 같은 괄호 설명형은 원문 그대로 둠. 종전 ev.split('_')[-1] 이 'Click이 값 대입) 시 연동' 으로 잘랐음(2026-12-11 VMO 20261203124923_SELF, DMF0045 txtProject, txtItemId)"""
    if not ev: return ''
    act = acts.get(ev)
    if act is None and re.search(r'→|->', ev):
        fid = set(idents(re.split(r'\s*(?:→|->)\s*', ev)[-1])); act = next((a for a in specs if fid & a['ids']), None)
    if act: return act_text(act)
    # 2026-12-11 VMO 20261203125919_SELF: '–'로 시작하는 칸은 이벤트 없음으로 보고 뒤 설명만 남김(괄호는 벗김). SCP0028 Operation Group '–', From Site '– (...)'
    m = re.match(r'^\s*[–—]\s*(.*)$', ev)
    if m:
        ev = m.group(1).strip()
        if not ev: return ''
        if re.match(r'^\(.*\)$', ev): ev = ev[1:-1].strip()
    # handler 꼴 식별자(btnItemId_Click 등)는 액션 명세 처리 함수와 비교해 처리 내용을 채움. 못 찾으면 원문(' 시 연동' 붙이지 않음). SCP0020, SCP0028 Model
    hs = {x.lower() for x in re.findall(r'[A-Za-z][A-Za-z0-9]*_[A-Za-z][A-Za-z0-9]*', ev)}
    if hs:
        act = next((a for a in specs if hs & a['ids']), None)
        if act: return act_text(act)
        if not re.search(r'→|->', ev): return ev.strip()
    if m: return ev
    if re.match(r'^\s*\(.*\)\s*$', ev) or re.search(r'[^\x00-\x7f]', ev): return ev.strip()  # 괄호 설명형, 한글 설명이 든 칸 = 원문
    head = re.split(r'\s*(?:→|->)\s*', ev)[0]  # 화살표 앞 이벤트 이름(화살표 없으면 칸 전체)
    return ev_ko(head.split('_')[-1]) + ' 시 연동'
def flow_rows(S):
    """기능 흐름 표 → [{entry, path, sp, status, sql}], 진입점과 경로 열이 둘 다 없는 표의 행은 따로 돌려줌. 줄 번호 열은 뺌"""
    out, raw = [], []
    for t in md_tables(find_sec(S.sec['analysis'], '기능 흐름')):
        h = t[0]; e, p = col_at(h, part=('진입점',)), col_at(h, ('경로', '호출 경로'), ('경로',)); sp = col_at(h, part=('호출 SP',)); st = col_at(h, ('상태',)); q = col_at(h, ('SP', 'SP / SQL'), ('SQL',))
        if q == sp: q = None
        known = {e, p, sp, st, q}
        skip = {i for i, x in enumerate(h) if x in ('#', 'No', '번호', 'ID') or '줄' in x}
        prev = []
        for r in t[1:]:
            r = [prev[i] if x in ('〃', '″', '상동') and i < len(prev) else x for i, x in enumerate(r)]; prev = r  # 앞 행과 같다는 표시는 앞 행 값으로 채움
            g = lambda i: r[i] if i is not None and i < len(r) else ''
            if e is None and p is None: raw.append(r); continue
            etc = [x for i, x in enumerate(r) if i not in known and i not in skip and x not in ('', '-', '—')]  # 그 밖의 열은 처리 경로 줄 끝에 붙임
            out.append({'entry': g(e) or re.split(r'\s*>\s*', g(p))[0], 'path': g(p), 'sp': g(sp), 'status': EP_STATUS_KO.get(g(st), g(st)), 'sql': g(q), 'etc': etc, 'raw': r})
    return out, raw
def event_features(S):
    """이벤트, 액션 명세, 진입점 경로 → 기능 행. 돌려줌: (기능 행, 이벤트 건수, 명세 없는 이벤트, 묶지 못한 경로 행)"""
    specs = action_specs(S); feats, by = [], {}
    def feat(key, func):
        if key not in by: by[key] = {'func': func, 'nos': [], 'tgts': [], 'evs': [], 'ids': set(), 'specs': [], 'flow': []}; feats.append(by[key])
        return by[key]
    n, loose, used = 0, [], set()
    for e in S.events:
        if not is_main(e, S.pack): continue
        n += 1; no = f'E{n:02d}'; h = e.get('handler') or ''; tgt = (e.get('target') or '').replace('this.', ''); ev = e.get('event') or ''
        tgt_l = S.label_of(tgt) or ('화면' if tgt in ('', 'this') else tgt); hid = h.lower(); tid = tgt.lower()
        m = [i for i, a in enumerate(specs) if hid and hid in a['ids']] or [i for i, a in enumerate(specs) if tid and tid != 'this' and not a['ids'] and tid in a['tids']]
        used.update(m); func = func_of(' '.join([h, tgt] + [specs[i]['trigger'] for i in m]), ev)
        f = feat(('S', func, tuple(m)) if m else ('H', func, hid or tid or no), func)
        f['nos'].append(no); f['tgts'].append(tgt_l); f['evs'].append(ev_ko(ev)); f['ids'].update(x for x in (hid,) if x); f['specs'] = [specs[i] for i in m]
        if not m: loose.append([no, tgt_l, ev_ko(ev), h])
    for i, a in enumerate(specs):  # 이벤트 자료에 없는 동작(공통 조회, 저장 버튼 등). 처리가 같은 명세는 한 행
        if i in used: continue
        func = func_of(a['trigger'] + ' ' + a['fn']); f = feat(('A', func, a['fn'], a['do'], a['sp'], a['out']), func)
        f['tgts'].append(a['trigger']); f['ids'].update(a['ids'] or a['tids'])
        if not f['specs']: f['specs'] = [a]
    flows, raw = flow_rows(S)
    for r in flows:
        ids = idents(r['entry']) + idents(re.split(r'\s*>\s*', r['path'].lstrip('> '))[0])
        hit = next((f for x in ids for f in feats if x in f['ids']), None)
        if hit is None:
            k = re.sub(r'\W+', '', r['entry']).lower()
            if not k: raw.append(r['raw']); continue
            hit = feat(('F', k), func_of(r['entry'])); hit['ids'].update(x for x in ids[:1])
            if not hit['tgts']: hit['tgts'].append(r['entry'])
        hit['flow'].append(r)
    feats.sort(key=lambda f: FUNCS.index(f['func']))
    return feats, n, loose, raw
def event_sheet(wb, S):
    sb = SB(wb.create_sheet('6.EVENT'), [12, 14, 28, 18, 44, 52, 40, 30]); sb.title('6. 사용자 동작과 처리')
    feats, n, loose, raw = event_features(S)
    if not feats: sb.note('사용자 동작 자료 없음')
    else:
        sb.sec('기능별 건수'); sb.hdr(['기능', '이벤트', '기능 행', '처리 경로'])
        for fn in FUNCS:
            fs = [f for f in feats if f['func'] == fn]
            if fs: sb.row([fn, sum(len(f['nos']) for f in fs), len(fs), sum(len(f['flow']) for f in fs)])
        sb.row(['합계', n, len(feats), sum(len(f['flow']) for f in feats)], KEY_FILL)
        sb.gap(); sb.sec('기능별 처리'); sb.hdr(['기능', '번호', '대상', '동작', '처리 내용', '처리 경로', '호출 SP', '결과 반영']); rows = []
        for f in feats:
            sp = f['specs']; bl = {}
            for r in f['flow']:  # 경로가 같은 호출은 한 줄에 모음
                note = ', '.join(x for x in uniq([r['status'], r['sql']] + r['etc']) if x not in r['sp'])
                bl.setdefault(r['path'] or r['entry'], []).append((r['sp'] or '호출 없음') + (f' ({note})' if note else ''))
            lines = [f"{k}: {', '.join(uniq(v))}" for k, v in bl.items()]
            if not lines and not sp and f['ids']: lines = ['처리 함수 ' + ', '.join(sorted(f['ids']))]
            # 번호, 대상이 칸 줄 수를 넘으면 같은 기능의 이어지는 행으로 나눔
            parts = [chunks(uniq(f['nos'])), chunks(uniq(f['tgts'])), chunks(lines)]
            for i in range(max(len(x) for x in parts)):
                g = lambda x, sep: sep.join(x[i]) if i < len(x) else ''
                rows.append([f['func'], g(parts[0], ', '), g(parts[1], '\n'), '\n'.join(uniq(f['evs'])) if not i else '', '\n'.join(uniq(a['do'] for a in sp)) if not i else '', g(parts[2], '\n'),
                             '\n'.join(uniq([a['sp'] for a in sp])) if not i else '', '\n'.join(uniq(a['out'] for a in sp)) if not i else ''])
        sb.grouped(rows)
    if loose or raw:  # 액션 명세와 잇지 못한 원본 행 보존
        ap = SB(wb.create_sheet('부록.EVENT 원본'), [10, 34, 22, 44, 44, 30]); ap.title('6.EVENT 에서 액션 명세와 잇지 못한 원본 행')
        if loose: ap.sec(f'이벤트 {len(loose)}건'); ap.hdr(['번호', '대상', '동작', '처리 함수']); [ap.row(x) for x in loose]
        if raw: ap.gap(); ap.sec(f'처리 경로 {len(raw)}건'); ap.hdr(['원본 값']); [ap.row(x) for x in raw]
    return sb
def val_rows(items):
    """[(ID, 구분, 메시지 ID, 조건, 동작)] → 구분과 메시지 ID 가 같은 항목을 1행으로. 메시지 ID 가 없으면 조건이 같은 항목끼리"""
    g = {}
    for vid, kind, msg, text, act in items:
        msg = msg or next(iter(re.findall(r'\bMSG\w*\d+\b', text)), '')
        d = g.setdefault((kind, msg, '' if msg else text), {'ids': [], 'text': [], 'act': []}); d['ids'].append(vid); d['text'].append(text); d['act'].append(act)
    kinds = list(dict.fromkeys(k[0] for k in g)); out = []
    for (kind, msg, _), d in sorted(g.items(), key=lambda x: (kinds.index(x[0][0]), not x[0][1])):
        ts = chunks(uniq(d['text'])); vs = chunks(d['ids'])
        for i in range(max(len(ts), len(vs))):
            out.append([kind, msg, len(d['ids']) if not i else '', ', '.join(vs[i]) if i < len(vs) else '', '\n'.join(ts[i]) if i < len(ts) else '', '\n'.join(uniq(d['act'])) if not i else ''])
    return out
RULE_NO = ('#', 'No', '번호', 'ID', '규칙 ID', '줄', '근거 줄')  # 번호, 줄 번호 열은 옮기지 않음
RULE_PLAIN = {'규칙', '항목', '사실', '사실 근거', '내용', '검증', '검증 내용', '상태', '비고', '구분', '시점', '대상', '판단', '확정 여부', '확정도'}  # 값만 적는 열
def rule_cell(h, v):
    if h.startswith('근거') or h == '위치':  # 함수 이름은 남기고 줄 번호만 뺌
        v = re.sub(r'\(\s*\d{2,}[\d\s,~·–-]*\)|:\d{2,}[\d\s,~·–-]*\d|\b\d{2,}(?:\s*[~·–-]\s*\d+)*\s*줄', '', v)
        v = re.sub(r'\s{2,}', ' ', re.sub(r'\s+,', ',', re.sub(r'\s*\(\s*\)', '', v))).strip(' ,'); h = h.split('(')[0]
    v = v.rstrip('.') if not v.endswith('..') else v
    return '' if v in ('', '-', '—') else v if h in RULE_PLAIN or not h else f'{h}: {v}'
def rule_items(secs, *keys):
    """제목에 keys 가 든 ## 절 → 글 줄과 표 행 목록. 표는 1행을 1건으로, ### 제목은 앞에 붙임"""
    out = []
    for title, lines in secs.items():
        if not any(k in title for k in keys): continue
        parts = [('', [])]
        for ln in lines:
            m = re.match(r'^#{3,}\s+(.*)', ln)
            if m: parts.append((re.sub(r'\s*\(.*$', '', re.sub(r'^\d[\d.\-]*\s*', '', clean(m.group(1)))), []))
            else: parts[-1][1].append(ln)
        for head, body in parts:
            xs = [x for x in md_prose(body) if x]
            for t in md_tables(body):
                hdr = t[0]; skip = {i for i, h in enumerate(hdr) if h in RULE_NO}
                for r in t[1:]:
                    xs.append(', '.join(x for x in (rule_cell(hdr[i] if i < len(hdr) else '', v) for i, v in enumerate(r) if i not in skip) if x))
            out += [f'{head}: {x}' if head else x for x in xs if x]
    return [drop_line_no(x) for x in out]
# 2026-12-03 VMO 20261201162929_SELF: 검증, 업무 규칙 글에 남은 소스 줄 번호(N줄, 파일:N, 함수 / N, 함수/N)를 뺌. 업무 숫자(폭 70, 100, 120 등)는 남김
_LN_JUL = re.compile(r'\s*(?:\d{2,}(?:\s*[~,·\-–]\s*\d+)*\s*줄\s*(?:과|와|및|,|·)\s*)*\d{2,}(?:\s*[~,·\-–]\s*\d+)*\s*줄(?:의|에서|에)?')
_LN_COLON = re.compile(r'([A-Za-z_][\w.]*):\d{2,}(?:\s*[~\-–]\s*\d+)*(?!\d)')  # 'Bucket: 10' 처럼 쌍점 뒤 띄운 값은 남김
_LN_SLASH = re.compile(r'([A-Za-z_]\w{2,})\s*/\s*\d{2,}(?:\s*/\s*\d+)*(?!\d)')
# 2026-12-11 VMO 20261203141038_SELF: '파일명 N/M', '(N 해제 / M 재등록)', '함수(N)', 'N에서' 형태 줄 번호도 뺌. 줄 번호는 3자리 이상만 보고, 한글 뒤 괄호 숫자 1개(조회(310) 등)와 Width=120, 폭 100 은 남김
# 2026-12-12 VMO 20261211114456_SELF: 구분자에 '·' 를 더함('props.csv 453·598·584')
_LN_FILE_PAIR = re.compile(r'(\b[A-Za-z_][\w.]*)\s+\d{3,}(?:\s*[/·]\s*\d{3,})+(?:\s*,\s*\d{3,}(?:\s*[/·]\s*\d{3,})+)*(?!\s*·\s*\d|[\d/])')
_LN_REREG = re.compile(r'\s*\(\s*\d{2,}\s*해제\s*/\s*\d{2,}\s*재등록\s*\)')
_LN_PAREN_ONE = re.compile(r'(?<=[A-Za-z0-9_\]])\(\s*\d{3,}(?:\s*,\s*\d{3,})*\s*\)')
_LN_PAREN_LIST = re.compile(r'(?<=\w)\(\s*\d{3,}(?:\s*/\s*\d{3,})+\s*\)')
_LN_ESEO = re.compile(r'(?<![\w.])\d{3,}에서\s*')
# 2026-12-13 VMO 20261211114454_SELF: '근거:' 바로 뒤 숫자만 / 로 이은 목록('근거: 2921 / 2925')과 '표 N/M' 을 빼고, 비게 된 '근거:' 도 뺌
# 2026-12-16 VMO 20261216160759_SELF: 번호 1개('근거: 531')와 쉼표로 이은 목록('근거: 901, 1202')도 뺌. '근거: 0건', '근거: 4-2 GetChanges' 는 남김
_LN_EVID = re.compile(r'(근거\s*:)\s*\d{3,}(?:\s*[/,]\s*\d{3,})*(?=\s*(?:$|[,;)\n]))(?:\s*,(?=\s*\S))?')
_LN_TABLE = re.compile(r'(?<![가-힣])(표)\s+\d{3,}(?:\s*/\s*\d{3,})+(?![\d/])')
_LN_EVID_EMPTY = re.compile(r'[\s,;]*근거\s*:\s*(?=$|[;)\n])')
# 2026-12-16 VMO 20261216072300_SELF: 가운뎃점으로 이은 줄 번호 괄호('(558·600)', '(398·399행)', '(:386·387)')와 '파일명 N(인자 K), N·M' 목록을 뺌. 'Rows[0·1]', '인자 3', '929·930·931 세 호출' 은 남김
_LN_PAREN_DOT = re.compile(r'\(\s*:?\s*\d{3,}(?:\s*·\s*\d{3,})+\s*행?\s*\)')
_LN_ARG_DOT = re.compile(r'(\b[A-Za-z_][\w.]*)\s+\d{3,}(\(\s*인자\s*\d+\s*\))\s*,\s*\d{3,}(?:\s*·\s*\d{3,})+(?![\d·])')
def _ln_keep(t, keep):
    """같은 칸 뒤 문장이 번호를 다시 가리키면('718의 대상', '793과 795 중') 그 줄 번호는 남김"""
    def f(m):
        for n in re.findall(r'\d{3,}', m.group(0)):
            if re.search(r'(?<!\d)' + n + r'(?:[가-힣]|\s+중)', t[:m.start()] + ' ' + t[m.end():]): return m.group(0)
        return keep(m)
    return f
def drop_line_no(t):
    t = _LN_JUL.sub('', t); t = _LN_COLON.sub(r'\1', t); t = _LN_SLASH.sub(r'\1', t)
    t = re.sub(r'\(\s*[-+]?=?\s*\)', '', t); t = re.sub(r'\(\s*[,;]\s*', '(', t); t = re.sub(r'[,\s]*\)', ')', t)
    t = _LN_PAREN_DOT.sub(_ln_keep(t, lambda m: ''), t)
    t = _LN_ARG_DOT.sub(_ln_keep(t, lambda m: m.group(1) + m.group(2)), t)
    for p, k in ((_LN_REREG, lambda m: ''), (_LN_PAREN_LIST, lambda m: ''), (_LN_PAREN_ONE, lambda m: ''), (_LN_FILE_PAIR, lambda m: m.group(1)), (_LN_ESEO, lambda m: '')):  # 'events 725(-=)/821(+=)' 은 위 괄호 정리 뒤에야 'events 725/821' 이 됨
        t = p.sub(_ln_keep(t, k), t)
    for p in (_LN_EVID, _LN_TABLE): t = p.sub(_ln_keep(t, lambda m: m.group(1)), t)
    t = _LN_EVID_EMPTY.sub('', t)
    t = re.sub(r'\s+([,.])', r'\1', t); t = re.sub(r'\s{2,}', ' ', t)
    return t.strip(' ,;')
def val_text(v): return drop_line_no(clean(v.get('condition') or v.get('detail') or v.get('text') or ''))
MAP_KINDS = [('검증, 메시지', r'validation|검증|메시지'), ('계산, 잠금 규칙', r'expression|수식|계산|잠금'), ('팝업', r'popup|팝업|모달|modal'), ('이벤트', r'event|이벤트|핸들러|트리거'), ('버튼, 단축키', r'button|버튼|hotkey|단축키'),
             ('조회조건', r'조회\s*조건|조회조건|search'), ('그리드', r'grid|그리드|컬럼|시트|sheet'), ('SP, API', r'\bapi\b|\bsp\b|pkg|procedure|lookup|토큰|배선'), ('레이아웃', r'레이아웃|layout|컨트롤'), ('점검 축', r'체크|필수|crud|self-check|요청'), ('이력, 남은 일', r'이력|미완|후속|미이관|정정|확인하지')]
def map_kind(t): return next((k for k, p in MAP_KINDS if re.search(p, t, re.I)), '기타')
MAP_STATUS = ['구현', '부분', '미구현', '제외', '해당없음', '상태 없음, 그 외']
def map_status(t):
    t = re.sub(r'^[\W_]+', '', t)
    for k, p in [('미구현', r'^(미구현|미이식|누락|missing)'), ('부분', r'^(부분|확인\s*필요|재확인|warn)'), ('제외', r'^제외'), ('해당없음', r'^해당\s*없음'), ('구현', r'^(구현|이식|covered)')]:
        if re.search(p, t, re.I): return k
    return MAP_STATUS[-1]
def mapping_sheet(sb, mapping):
    kinds = {}; cnt = {}; kind, title = '기타', ''
    for b in md_blocks_simple(mapping):
        if b[0] == 'h' and b[1] <= 2: kind, title = map_kind(b[2]), b[2]
        kinds.setdefault(kind, []).append(b)
        if b[0] == 't' and b[1]:
            i = col_at(b[1][0], ('상태',), ('상태', '판정')); c = cnt.setdefault(kind, dict.fromkeys(MAP_STATUS, 0))
            for r in b[1][1:]: c[map_status(r[i]) if i is not None and i < len(r) else MAP_STATUS[-1]] += 1
    order = [k for k, _ in MAP_KINDS] + ['기타']
    sb.sec('종류별 상태 건수'); sb.hdr(['종류'] + MAP_STATUS + ['합계'])
    for k in order:
        if k in cnt: sb.row([k] + [cnt[k][s] for s in MAP_STATUS] + [sum(cnt[k].values())])
    tot = {s: sum(c[s] for c in cnt.values()) for s in MAP_STATUS}
    sb.row(['합계'] + [tot[s] for s in MAP_STATUS] + [sum(tot.values())], KEY_FILL)
    for k in order:
        if k not in kinds: continue
        sb.gap(); sb.sec(k + (f" {sum(cnt[k].values())}건" if k in cnt else ''))
        for b in kinds[k]:
            if b[0] == 'h': sb.text(b[2], KEY_FILL)
            elif b[0] == 'p': sb.text(b[1])
            elif b[1]:
                rows = b[1]; sb.hdr(rows[0])
                for r in rows[1:]:
                    st = ' '.join(r[-2:]) if len(r) >= 2 else ''
                    sb.row(r, BAD_FILL if re.search(r'미구현|누락|MISSING', st) else (WARN_FILL if re.search(r'부분|확인필요|재확인|WARN', st) else (OK_FILL if re.search(r'^구현$|구현 \(|COVERED', st) else None)))
                sb.gap()

# ── 화면설계서 8시트 ────────────────────────────────────────────────────────────
# ── 화면설계서 TO-BE 기준 (2026-12-16 사용자 지시: 화면설계서는 TO-BE UI 기준으로 생성) ──────────────
#   원천: Doc/화면설계서/_ui/<ID>.ui.json(manual_capture.js --search 가 조회 뒤 TO-BE 화면에서 읽은 조회조건, 버튼, 그리드, 탭)
#         + 운영 메타(Doc/tobefacts/db: 메뉴, 버튼 권한, SP 호출 관계, 그리드 컬럼, 메시지, 패키지 참조 테이블 pkg_dependencies.csv)
#         + TO-BE 화면 소스 파싱(Doc/tobefacts/screens/<ID>: events, endpoints, messages, controls) + 페이지 __asis-mapping__.md(메시지 조건)
#   화면 구성 파일이 없는 화면은 종전 build_design(AS-IS 분석 자료 기준)으로 만듦
UI_DIR = os.path.join(ROOT, 'Doc', '화면설계서', '_ui')
def ui_facts(ID):
    f = os.path.join(UI_DIR, ID + '.ui.json')
    if not os.path.isfile(f): return None
    try: return json.load(open(f, encoding='utf-8'))
    except Exception as e:
        print(f'[{ID}] [WARN] 화면 구성 파일 읽기 실패, AS-IS 기준으로 만듦: {e}'); return None
def tobe_pack(ID, name): return read_csv(os.path.join(ROOT, 'Doc', 'tobefacts', 'screens', ID, name + '.csv'))
_DB_CACHE = {}
def db_csv(name):
    if name not in _DB_CACHE: _DB_CACHE[name] = read_csv(os.path.join(ROOT, 'Doc', 'tobefacts', 'db', name + '.csv'))
    return _DB_CACHE[name]
def msg_text(mid):
    """SCM_ADM_MSG_M 문구. 한국어, 없으면 영어"""
    if 'msg' not in _DB_CACHE:
        d = {}
        for r in db_csv('msg_master'): d.setdefault(r.get('msg_id'), {})[r.get('lang_cd')] = r.get('msg_nm') or ''
        _DB_CACHE['msg'] = d
    m = _DB_CACHE['msg'].get(mid) or {}
    return m.get('KO') or m.get('EN') or ''
GRID_TOOL = re.compile(r'^(Sort|Filter|Condition|Reset Condition)$', re.I)
BTN_PAT = [(r'^Search', 'SEARCH'), (r'^Insert', 'INSERT'), (r'^Delete', 'DELETE'), (r'^Save$', 'SAVE'), (r'^Excel', 'EXCEL'), (r'^Upload', 'UPLOAD'), (r'^Copy', 'COPY'), (r'^Confirm', 'CONFIRM'), (r'^Edit', 'EDIT')]
BTN_DO = {'SEARCH': '조회', 'INSERT': '행 추가', 'DELETE': '행 삭제', 'SAVE': '저장', 'EXCEL': '엑셀 내려받기', 'UPLOAD': '엑셀 올리기', 'COPY': '복사', 'CONFIRM': '확정', 'EDIT': '편집'}
INPUT_TP = {'S': '읽기 전용', 'O': '입력', 'M': '필수 입력', 'IO': '신규 행만 입력', 'IM': '신규 행만 필수 입력'}
CELL_KIND = {'FPTextBox': '문자 입력', 'FPText': '문자', 'FPNumber': '숫자', 'FPNumberText': '숫자', 'FPComboBox': '콤보', 'FPDate': '날짜', 'FPDateTime': '날짜 시각', 'FPDateText': '날짜',
             'FPDateMonth': '월', 'FPTextModal': '입력 + 팝업', 'FPModal': '팝업', 'FPCheckBox': '체크박스', 'FPButton': '버튼'}
def btn_label(t): return re.sub(r'\s*\(F\d+\)\s*$', '', t or '').strip()
def btn_code(text, codes):
    t = btn_label(text); n = re.sub(r'[^A-Z0-9]', '', t.upper())
    if n in codes: return n
    for p, c in BTN_PAT:
        if re.match(p, t, re.I): return c
    return ''
def grid_name(g, i): return g.get('title') or ('메인 그리드' if i == 0 else f'그리드 {i + 1}')
def src_at(r): return f"{os.path.basename(r.get('file') or '')}:{r.get('line')}"
def pkg_tables(S):
    """화면 SP 호출 관계의 패키지(또는 단독 SP)별 참조 테이블, 뷰. 원천 = 사내 DB 의존 관계(Doc/tobefacts/db/pkg_dependencies.csv)"""
    objs = uniq([(r.get('pkg') or (r.get('proc') or '').split('.')[0]).upper() for r in S.proc_meta if r.get('proc')])
    dep = {}
    for r in db_csv('pkg_dependencies'): dep.setdefault(r.get('name'), set()).add((r.get('referenced_name'), r.get('referenced_type')))
    return {o: sorted(dep.get(o, set())) for o in objs}
def map_rows_with(md, code):
    """페이지 대조표(__asis-mapping__.md) 표에서 code 가 나오는 행의 첫 칸(조건)"""
    out = []
    for ln in md.splitlines():
        if ln.startswith('|') and re.search(r'\b' + re.escape(code) + r'\b', ln):
            cs = [clean(x) for x in ln.strip().strip('|').split('|')]
            if cs and cs[0] and not re.fullmatch(r'-+', cs[0]): out.append(cs[0])
    return uniq(out)
EV_KO = {'beginningEdit': '셀 편집 시작(입력 가능 여부 판단)', 'prepareCellForEdit': '셀 편집기 준비', 'cellEditEnding': '셀 값 입력 확인', 'cellEditEnded': '셀 값 입력 끝(연동 값 반영)',
         'pastingCell': '붙여넣기 확인', 'pastedCell': '붙여넣기 끝(연동 값 반영)', 'formatItem': '셀 표시 서식(색, 잠금 표시)', 'updatedLayout': '그리드 표시 갱신', 'loadedRows': '행 표시 갱신',
         'dblclick': '더블클릭', 'onRowDblClick': '행 더블클릭', 'onItemCellDblClick': '셀 더블클릭', 'onPopupCellDblClick': '셀 더블클릭(팝업 열기)', 'onBodCellDblClick': '셀 더블클릭',
         'keydown': '키 입력 제한', 'onKeyDown': '키 입력 처리', 'beforeinput': '키 입력 제한', 'input': '입력 처리', 'compositionend': '한글 입력 처리', 'gotFocus': '그리드 선택',
         'onFocus': '그리드 선택', 'onGridFocus': '그리드 선택', 'scrollPositionChanged': '스크롤', 'filterApplied': '필터 적용', 'initialized': '그리드 준비', 'selectionChanged': '행 선택',
         'onRowSelect': '행 선택', 'onBodCellClick': '셀 클릭', 'click': '클릭', 'mousedown': '마우스 누름', 'onTabClick': '탭 선택', 'onDrilldown': '상세 보기 이동',
         'onClose': '팝업 닫기', 'onOpen': '팝업 열기', 'onApply': '팝업 값 적용', 'onConfirm': '확인', 'onSave': '저장', 'onSaved': '저장 뒤 처리', 'onUploaded': '올리기 뒤 처리',
         'onFileChange': '파일 선택', 'onSubmit': '제출', 'onSearch': '조회', 'onSelect': '선택', 'onChange': '값 변경', 'onClick': '클릭', 'onBlur': '입력칸 벗어남'}
COND_COMP = {'CustomDropdown': '콤보', 'Dropdown': '콤보', 'MultiDropdown': '다중 선택 콤보', 'CascadeDropdown': '연동 콤보', 'PeriodField': '기간', 'PeriodRangePicker': '기간', 'DatePicker': '날짜',
             'InputField': '입력칸', 'TextField': '입력칸', 'Checkbox': '체크박스', 'RadioGroup': '선택 버튼', 'Radio': '선택 버튼'}
def ev_group(r):
    el, e = r.get('element') or '', r.get('event') or ''
    f = os.path.basename(r.get('file') or '')
    if el in COND_COMP and ('Form' in f or 'Search' in f or 'Condition' in f): return '조회조건', COND_COMP[el], EV_KO.get(e, e)
    if el == 'Button' and ('Form' in f or 'Search' in f): return '조회조건', '찾기 버튼', '클릭(찾기 팝업 열기)'
    if el in ('SearchArea',) or e == 'onSearch': return '조회', '조회 영역', '조회'
    if re.search(r'Modal|Popup|Dialog', el): return '팝업', el, EV_KO.get(e, e)
    if el in ('g', 'g.hostElement', 'grid', 'flex', 'DataGrid') or re.search(r'Grid', el): return '그리드', '그리드', EV_KO.get(e, e)
    if el in COND_COMP: return '화면 입력', COND_COMP[el], EV_KO.get(e, e)
    return '화면', el, EV_KO.get(e, e)

def tobe_flow(S, ui, conds, btns, codes, eps, sp_of, cond_name):
    """TO-BE 화면 사용 순서. 화면 진입(초기값, 목록 불러오기) → 조회 → 입력 → 저장 → 그 밖 버튼. 원천 = 화면 구성 파일, 운영 메타, 화면 소스 호출"""
    out = []; n = lambda: str(len(out) + 1)
    init = [f"{cond_name(c)}={c.get('value')}" for c in conds if c.get('value') and cond_name(c) not in set(ui.get('auto_picked') or [])]
    loads = uniq([(r.get('args') or '').strip() for r in eps if (r.get('callee') or '') in ('useTabComboQueries', 'useTabLookupQueries')])
    if init or loads:
        out.append([n(), '화면 진입', '\n'.join(x for x in [f"조회조건 초기값: {', '.join(init)}" if init else '', f"콤보, 공통 코드 불러오기 {len(loads)}건" if loads else ''] if x)])
    req = [cond_name(c) for c in conds if c.get('required')]
    if 'SEARCH' in codes or any(re.match(r'^Search', b.get('text') or '') for b in btns):
        out.append([n(), '조회', '\n'.join(x for x in [f"필수 항목: {', '.join(req)}" if req else '', sp_of('SEARCH').replace('\n', ', ')] if x)])
    edit = [r for r in S.sheet_cols if r.get('input_tp_cd') in ('O', 'M', 'IO', 'IM') and (r.get('valid_yn') or 'Y') != 'N']
    ecols = uniq([r.get('column_label_name') or r.get('column_name') for r in edit])
    if ecols or 'INSERT' in codes or 'DELETE' in codes:
        out.append([n(), '입력', '\n'.join(x for x in [f"입력 가능 열 {len(ecols)}개: {', '.join(ecols)}" if ecols else '', '행 추가, 행 삭제 버튼 있음' if 'INSERT' in codes and 'DELETE' in codes else ('행 추가 버튼 있음' if 'INSERT' in codes else ('행 삭제 버튼 있음' if 'DELETE' in codes else ''))] if x)])
    sv = [c for c in sorted(codes) if c.startswith('SAVE')]
    if sv: out.append([n(), '저장', '\n'.join(f"{c}: {sp_of(c).replace(chr(10), ', ')}" if sp_of(c) else c for c in sv)])
    rest = [c for c in sorted(codes) if c not in ('SEARCH', 'INSERT', 'DELETE') and not c.startswith('SAVE')]
    for c in rest: out.append([n(), BTN_DO.get(c, c), sp_of(c).replace('\n', ', ') or ('화면에서 내려받음' if c == 'EXCEL' else '')])
    return out

def build_design_tobe(S, ui):
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    rev_sheet(wb)
    evs = [r for r in tobe_pack(S.ID, 'events')]; eps = [r for r in tobe_pack(S.ID, 'endpoints') if r.get('commented') != '1']
    msgs = tobe_pack(S.ID, 'messages'); ctls = tobe_pack(S.ID, 'controls')
    map_md = read_text(os.path.join(ROOT, S.page_dir, '__asis-mapping__.md')) if S.page_dir else ''
    codes = {r.get('btn') for r in S.proc_meta if r.get('btn')} | {r.get('mnu_btn_cd') for r in S.btn_auth if r.get('mnu_btn_cd')}
    conds = [c for c in ui.get('conditions') or [] if c.get('label') or c.get('value')]
    grids = ui.get('grids') or []; tabs = ui.get('tabs') or []
    btns = [b for b in ui.get('buttons') or [] if btn_label(b.get('text')) not in {ui.get('title'), ui.get('menu'), S.name}]  # 화면 제목 옆 즐겨찾기 버튼 제외
    picked = set(ui.get('auto_picked') or [])
    at = (ui.get('at') or '')[:10]
    def bloc(b):  # 버튼 위치 이름을 그리드 이름(grid_name)과 맞춤
        m = re.fullmatch(r'그리드 (\d+)', b.get('grid') or '')
        return grid_name(grids[int(m.group(1)) - 1], int(m.group(1)) - 1) if m and int(m.group(1)) <= len(grids) else (b.get('grid') or '')
    def cond_name(c): return c.get('label') or (c.get('value') or '').replace('선택 안 함 ', '').replace('선택 ', '')
    def auth_groups(code):
        gs = uniq([r.get('user_gr_id') for r in S.btn_auth if r.get('mnu_btn_cd') == code])
        return ', '.join(f"{S.groups.get(g) or g}" for g in gs)
    def sp_of(code):
        return '\n'.join(uniq(f"{r.get('sheet')}: {(r.get('pkg') + '.') if r.get('pkg') and not (r.get('proc') or '').startswith(r.get('pkg') + '.') else ''}{r.get('proc')}" for r in S.proc_meta if r.get('btn') == code and r.get('proc')))
    # 1.개요
    sb = SB(wb.create_sheet('1.개요'), [22, 70, 30])
    sb.title(f'{S.ID} ({S.name}) 화면설계서')  # 2026-12-17 사용자 의견 9: 제목 아래 회색 주석 삭제
    sb.sec('1. 개요')
    sb.kv('화면 ID / 명', f'{S.ID} / {S.name}')
    sb.kv('메뉴 경로', S.menu_path or '(운영 메뉴에 미등록)')
    sb.kv('페이지 폴더', S.page_dir or '(페이지 미생성)')
    ov = md_prose(find_sec(S.sec['analysis'], '화면 개요'))
    purpose = next((x.split(':', 1)[1].strip() for x in ov if '주요 기능' in x and ':' in x), '')
    domain = next((x.split(':', 1)[1].strip() for x in ov if x.startswith('도메인') and ':' in x), '')
    if domain: sb.kv('업무 영역', domain)
    purpose = purpose or next((x for x in md_prose(find_sec(S.sec['business_analysis'], '목적')) if x.strip()), '')
    # 2026-12-16: AS-IS 분석 문장 중 화면 클래스 이름(<ID>_<이름>), AS-IS SP 이름(<ID>_GET_.., PKG 없는 이름), '클래스' 가 든 문장은 뺌(설계서 본문 = TO-BE 이름만)
    _asis_tok = re.compile(re.escape(S.ID) + r'_[A-Za-z]\w*|클래스|Form\b|biz[:\s]|\bData\.\w+|\.cs\b|AS-?IS')
    purpose = ' '.join(x for x in re.split(r'(?<=[.다])\s+', purpose or '') if x.strip() and not _asis_tok.search(x)).strip()
    purpose = re.sub(r'^(이|본) 화면은\s*', '', purpose)
    if purpose: sb.kv('화면 개요', purpose)  # 2026-12-17 의견 9: 화면 성격 → 화면 개요, 화면 구성 행 삭제
    gs = uniq([r.get('user_gr_id') for r in S.btn_auth])
    sb.kv('사용 권한 그룹', ', '.join(f"{S.groups.get(g) or g}" for g in gs) or '(버튼 권한 등록 없음)')
    # 2026-12-17 의견 9: TO-BE SP 호출 관계 행 삭제(8.API·SP 시트에 있음)
    # 2.전체흐름
    sb = SB(wb.create_sheet('2.전체흐름'), [8, 30, 62, 50])
    sb.title('2. 전체 흐름', '화면 사용 순서, 화면이 부르는 SP, 참조 테이블, 저장 대상')
    sb.sec('A. 화면 사용 순서'); sb.hdr(['단계', '동작', '내용'])  # 2026-12-17 의견 2: 근거 열 삭제
    steps = tobe_flow(S, ui, conds, btns, codes, eps, sp_of, cond_name)
    for s in steps: sb.row(s)
    if not steps: sb.note('화면 사용 순서 자료 없음')
    sb.gap(); sb.sec('B. 화면이 부르는 SP'); sb.hdr(['시트 / 버튼', '기능', 'SP'])  # 2026-12-17 의견 2, 10, 14: 패키지 참조 테이블 수 열 삭제, TO-BE 삭제, 하는 일 → 기능
    pt = pkg_tables(S)
    for r in S.proc_meta:
        obj = (r.get('pkg') or (r.get('proc') or '').split('.')[0]).upper()
        sb.row([f"{r.get('sheet')} / {r.get('btn')}", BTN_DO.get(r.get('btn'), r.get('btn')), r.get('proc') or ''])
    if not S.proc_meta: sb.note('운영 SP 호출 관계 없음')
    sb.gap(); sb.sec('C. 주요 데이터 테이블'); sb.hdr(['패키지 / SP', '참조 테이블, 뷰'])  # 2026-12-17 의견 2, 11: 건수 열 삭제
    for o, ts in pt.items():
        tb = [f"{n}{'(뷰)' if t == 'VIEW' else ''}" for n, t in ts]
        for i, part in enumerate(chunks(tb)): sb.row([o if not i else '', ', '.join(part)])
        if not ts: sb.row([o, '(의존 관계 없음)'])
    if not pt: sb.note('SP 호출 관계가 없어 참조 테이블 없음')
    sb.gap(); sb.sec('D. 저장 대상 (Measure)'); sb.hdr(['항목', '내용'])
    if S.sheet_meas:
        for r in S.sheet_meas[:60]: sb.row([r.get('column_label_name') or r.get('column_name') or '', ', '.join(f'{k}={v}' for k, v in r.items() if v and k in ('sheet_name', 'column_name', 'small_class_label_name', 'large_class_label_name', 'division_id', 'input_tp_cd'))])
    else: sb.row(['해당 없음', '그리드 Measure 메타 등록 없음'])
    # 3.LAYOUT
    sb = SB(wb.create_sheet('3.LAYOUT'), [22, 80]); sb.title('3. 화면 구성')
    layout_capture(sb, S.ID, [22, 80], show_name=False)  # 2026-12-17 의견 12: 캡처 파일 이름 줄 삭제
    sb.hdr(['영역', '구성'])
    if conds: sb.row(['조회 영역', ', '.join(f"{cond_name(c)}({c.get('kind')}{', 필수' if c.get('required') else ''})" for c in conds)])
    if tabs: sb.row(['화면 탭', ', '.join(t.get('text') + ('(선택)' if t.get('selected') else '') for t in tabs)])
    for i, g in enumerate(grids):
        bs = [btn_label(b.get('text')) for b in btns if bloc(b) == grid_name(g, i)]
        sb.row([grid_name(g, i), '\n'.join(x for x in [f"버튼: {', '.join(bs)}" if bs else '', f"컬럼 {len(g.get('headers') or [])}개(5.GRID 참조)"] if x)])  # 2026-12-17 의견 16: 캡처 시점, 건수 삭제
    other = [btn_label(b.get('text')) for b in btns if not b.get('grid')]
    if other: sb.row(['화면 버튼', ', '.join(other)])
    # 2026-12-17 사용자 지시: 화면 설계서에 팝업을 넣지 않음. 팝업은 SCP, SSP 팝업 화면설계서(popup_book.py)에 모음
    # 4.조회조건·버튼
    sb = SB(wb.create_sheet('4.조회조건·버튼'), [22, 16, 8, 30, 36, 30]); sb.title('4. 조회조건, 버튼'); sb.sec('조회조건'); sb.hdr(['항목', '유형', '필수', '비고'])  # 2026-12-17 의견 1, 13: 캡처 시점 값 열 삭제
    for c in conds:
        sb.row([cond_name(c), c.get('kind'), '필수' if c.get('required') else '', '비활성화' if c.get('disabled') else ''])
    if not conds: sb.note('조회조건 없음')
    sb.gap(); sb.sec('버튼'); sb.hdr(['위치', '버튼', '버튼 코드', '기능', '호출 SP', '사용 권한 그룹'])  # 2026-12-17 의견 14: 하는 일 → 기능
    seen = set()
    for b in btns:
        t = btn_label(b.get('text')); code = btn_code(b.get('text'), codes)
        if GRID_TOOL.match(t): sp, do = '없음(화면 기능)', '그리드 정렬, 필터, 열 설정'
        else:
            sp = sp_of(code) if code else ''; do = BTN_DO.get(code, '')
            if not sp: sp = '없음(화면에서 내려받음)' if code == 'EXCEL' else ''
        if code: seen.add(code)
        sb.row([bloc(b) or '화면', t + (' (비활성)' if b.get('disabled') else ''), code or '-', do, sp, auth_groups(code) if code else ''])
    if not btns: sb.note('버튼 없음')
    # 2026-12-17 의견 5, 15: '메타에 등록됐고 캡처 시점 화면에 없는 버튼' 구역 삭제
    # 5.GRID  2026-12-17 사용자 의견 6, 16: '화면 소스에 정의한 열' 구역 삭제. 화면 그리드 → 메인 그리드, 캡처 시점 용어, 건수 삭제, 화면에 보인 열 → 컬럼, 컬럼 스펙 표시
    #   그리드마다 표 1개. 그리드 = 화면 그리드 머리글과 표시 이름이 가장 많이 겹치는 컬럼 메타 시트. 행 = 그 시트 컬럼 메타 전체(정렬 순서, 표시 여부 포함)
    #   + 화면에 있고 메타에 없는 컬럼(화면 소스 열 정의, 조회 기간으로 생기는 날짜, 주차 컬럼은 1행으로 묶음). 화면 그리드와 연결되지 않은 시트는 시트 이름으로 따로 적음
    GH = ['컬럼', '컬럼 ID', '입력', '셀 종류', '너비', '고정', '표시', '형식', 'Division']
    sb = SB(wb.create_sheet('5.GRID'), [24, 24, 11, 14, 8, 7, 7, 12, 18]); sb.title('5. 그리드')
    norm = lambda x: re.sub(r'[\s*]+', '', str(x or '')).lower()
    cols = [r for r in S.sheet_cols if (r.get('valid_yn') or 'Y') != 'N']
    gsrc = [r for r in tobe_pack(S.ID, 'grid_columns') if r.get('header') and not re.search(r'(Modal|Popup|Dialog)\.tsx$', r.get('file') or '')]
    fmt_of = {}
    for r in tobe_pack(S.ID, 'grid_columns'):
        if r.get('binding') and r.get('format'): fmt_of.setdefault(r.get('binding'), r.get('format'))
    DYN = re.compile(r'^(\d{4}-\d{2}(-\d{2})?|\d{4}\.\d{2}(\.\d{2})?|W\d{1,2}|\d{1,2}|D?\d{8}|M\d{1,2}|\d{1,2}월|\d{4}년)$')
    by = {}
    for r in cols: by.setdefault(r.get('sheet_name'), {}).setdefault(r.get('column_name'), []).append(r)
    def meta_row(cn, rs):
        r = rs[0]; divs = uniq([x.get('division_id') for x in rs if x.get('division_id')])
        return [r.get('column_label_name') or cn, cn, INPUT_TP.get(r.get('input_tp_cd'), r.get('input_tp_cd') or ''), CELL_KIND.get(r.get('cell_control_object_type_code'), r.get('cell_control_object_type_code') or ''),
                r.get('column_width') or '', '고정' if r.get('fixed_flag') == 'Y' else '', '표시' if any(x.get('visible_flag') == 'Y' for x in rs) else '숨김', fmt_of.get(cn, ''), ', '.join(divs) or '전체']
    def sheet_rows(sh): return [meta_row(cn, rs) for cn, rs in sorted(by.get(sh, {}).items(), key=lambda x: int(x[1][0].get('sort_order_no') or 0))]
    used = set()
    for i, g in enumerate(grids):  # 구역 제목 = 그리드 이름(첫 그리드 = 메인 그리드)
        hs = g.get('headers') or []
        score = {sh: sum(1 for h in hs if any(norm(r[0].get('column_label_name')) == norm(h) for r in cs.values())) for sh, cs in by.items() if sh not in used}
        sh = max(score, key=lambda k: score[k]) if score and max(score.values()) > 0 else None
        sb.sec(grid_name(g, i) + (f' (시트 {sh})' if sh else '')); sb.hdr(GH)
        rows = sheet_rows(sh) if sh else []
        if sh: used.add(sh)
        known = {norm(r[0]) for r in rows}
        dyn = []
        def flush():
            if dyn: rows.append([f"조회 기간 컬럼 {len(dyn)}개({dyn[0]} ~ {dyn[-1]})" if len(dyn) > 1 else dyn[0], '조회 기간으로 생성', '', '', '', '', '표시', '', '']); dyn.clear()
        for h in hs:
            if norm(h) in known: continue
            if DYN.match(str(h).strip()): dyn.append(h); continue
            flush()
            gs = next((r for r in gsrc if norm(r.get('header')) == norm(h)), None)
            rows.append([h, gs.get('binding') if gs else '', ('읽기 전용' if gs and gs.get('isReadOnly') == 'true' else ''), (gs.get('dataType') or '') if gs else '', (gs.get('width') or '') if gs else '', '', '표시', (gs.get('format') or '') if gs else '', ''])
        flush()
        for r in rows: sb.row(r)
        if not rows: sb.note('컬럼 자료 없음')
        sb.gap()
    for sh in [x for x in by if x not in used]:
        sb.sec(f'시트 {sh}'); sb.hdr(GH)
        for r in sheet_rows(sh): sb.row(r)
        sb.gap()
    if not grids and not by: sb.note('그리드 없음')
    # 6.EVENT
    sb = SB(wb.create_sheet('6.EVENT'), [12, 22, 30, 70]); sb.title('6. 사용자 동작과 처리'); sb.hdr(['구분', '대상', '동작', '처리'])  # 2026-12-16 사용자 지시: 근거(파일:줄) 열 삭제
    rows = []
    for b in btns:
        t = btn_label(b.get('text')); code = btn_code(b.get('text'), codes)
        if GRID_TOOL.match(t): continue
        rows.append(['버튼', f"{bloc(b) or '화면'} {t}", '클릭', (BTN_DO.get(code, '') + (' → ' + sp_of(code).replace('\n', ', ') if code and sp_of(code) else '')) or ''])
    grp = {}
    for r in evs:
        grp.setdefault(ev_group(r), 1)
    for (g, t, a) in grp: rows.append([g, t, a, ''])
    for r in rows: sb.row(r)
    if not rows: sb.note('사용자 동작 자료 없음')
    # 7.VALIDATION
    sb = SB(wb.create_sheet('7.VALIDATION'), [14, 90]); sb.title('7. 입력 확인과 메시지')
    req = [cond_name(c) for c in conds if c.get('required')]
    if req: sb.sec('조회 필수 항목'); sb.text(', '.join(req)); sb.gap()
    sb.sec('화면이 쓰는 메시지'); sb.hdr(['메시지 ID', '메시지'])  # 2026-12-17 의견 4, 7: AS-IS 대조 조건 열 삭제  # 조건 = 페이지 대조표 행 첫 칸(AS-IS 원문). 머리글에 AS-IS 를 넣어 대조 칸으로 둠(2026-12-16). 사용 위치 열은 2026-12-16 사용자 지시로 삭제
    mby = {}
    for r in msgs:
        if re.match(r'^MSG', r.get('code') or ''): mby.setdefault(r.get('code'), 1)  # LBL(라벨 ID) 제외
    for code in mby:
        sb.row([code, msg_text(code) or '(메시지 문구 미등록)'])
    if not mby: sb.note('화면 소스에 메시지 ID 사용 없음')
    # 8.API·SP
    sb = SB(wb.create_sheet('8.API·SP'), [30, 44, 60]); sb.title('8. SP, API 호출 관계'); sb.sec('SP 호출 관계 (운영 메타)'); sb.hdr(['시트 / 버튼', 'SP', '입력 파라미터'])
    for r in S.proc_meta:
        ps = S.proc_params.get(r.get('proc')) or []
        sb.row([f"{r.get('sheet')} / {r.get('btn')}", r.get('proc') or '', ', '.join(p.get('col_nm') for p in sorted(ps, key=lambda p: int(p.get('sort_ord') or 0)) if p.get('col_tp_cd', 'IN') != 'OUT')])
    if not S.proc_meta: sb.note('운영 SP 호출 관계 없음')
    sb.gap(); sb.sec('화면 호출'); sb.hdr(['호출', '대상'])  # 2026-12-16 사용자 지시: 근거(파일:줄) 열 삭제
    for r in uniq([(r.get('callee') or r.get('kind'), r.get('url') if r.get('url') and not r.get('url').startswith('(') else (r.get('args') or r.get('url') or '')) for r in eps]):
        sb.row(list(r))
    if not eps: sb.note('화면 소스 호출 자료 없음')
    return wb

def build_design(S):
    ui = ui_facts(S.ID)
    if ui:
        print(f'[{S.ID}] 화면설계서 = TO-BE 화면 기준(화면 구성 {os.path.relpath(os.path.join(UI_DIR, S.ID + ".ui.json"), ROOT)})')
        return build_design_tobe(S, ui)
    print(f'[{S.ID}] [WARN] 화면 구성 파일 없음, 화면설계서를 AS-IS 분석 자료 기준으로 만듦')
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    rev_sheet(wb)
    sb = SB(wb.create_sheet('1.개요'), [22, 70, 30]); block_overview(sb, S, '화면설계서')
    sb = SB(wb.create_sheet('2.전체흐름'), [8, 30, 62, 30, 36]); block_flow(sb, S)
    # 3.LAYOUT
    sb = SB(wb.create_sheet('3.LAYOUT'), [22, 80]); sb.title('3. 화면 구성')
    layout_capture(sb, S.ID, [22, 80])
    sb.hdr(['영역', '구성'])
    lay = find_sec(S.sec['screen_design'], '화면 레이아웃'); areas = []
    for blk in md_codeblocks(lay):
        cur = None
        for ln in blk:
            m = re.search(r'\[(.+?)\]\s*([\w.]*)', ln)
            if m and ('영역' in m.group(1) or '팝업' in m.group(1) or '그리드' in m.group(1) or 'Grid' in m.group(1)): cur = [clean(m.group(1)), '']; areas.append(cur); continue
            m2 = re.search(r'-\s*(.+)', ln)
            if m2 and cur: cur[1] = (cur[1] + '\n' if cur[1] else '') + clean(m2.group(1).strip('│ '))
    if not areas and S.controls:
        kids = {}
        for c in S.controls:
            if not is_main(c, S.pack): continue
            kids.setdefault(c.get('parent') or '(최상위)', []).append(f"{S.label_of(c.get('name')) or c.get('name')}({ctrl_kind(c.get('type'))})")
        for p, ks in kids.items(): areas.append([p, ', '.join(ks)])
    for a in areas: sb.row(a)
    if not areas: sb.note('레이아웃 자료 없음')
    pops = md_prose(find_sec(S.sec['screen_design'], '팝업')) or [f"{p.get('name') or p.get('popup')}" for p in S.popups]
    if pops: sb.gap(); sb.sec('팝업'); [sb.text(p) for p in pops]
    # 4.조회조건·버튼
    sb = SB(wb.create_sheet('4.조회조건·버튼'), [20, 16, 30, 44, 30]); sb.title('4. 조회조건 · 버튼'); sb.sec('조회조건'); sb.hdr(['항목', '유형', '값 출처', '동작 · 연동', '비고'])
    n = 0
    specs = action_specs(S); acts = {a['fn']: a for a in specs if a['fn']}  # 열 위치는 머리글로 찾음(번호, 화면 열이 앞에 있는 표)
    # 2026-12-11 VMO 20261203124920_SELF: controls.csv parent 를 따라 조회조건 영역(UsrConditionPanel) 아래 컨트롤만 조회조건으로 씀.
    #   SSP0202 상세 폼(panel1 > usrLayoutControl3 의 txtRequestNo~txtRejectReason 9칸)이 조회조건에 들어가던 문제. 조회조건 영역이 없는 화면, controls.csv 에 없는 이름은 종전대로 둠
    par = {c.get('name'): (c.get('parent') or '') for c in S.controls}
    cond_panels = {c.get('name') for c in S.controls if ctrl_kind(c.get('type')) == '조회조건 영역'}
    def out_of_cond(nm):
        nm = re.sub(r'[`*"]', '', str(nm or '')).split('.')[0].strip()
        if not cond_panels or nm not in par: return False
        seen = set()
        while nm in par and nm not in seen:
            seen.add(nm); nm = par[nm]
            if nm in cond_panels: return False
        return True
    for r, ix in S.ctrl_specs():  # 컨트롤 명세 열 위치도 머리글로 찾음(# 열이 앞에 있는 DMF0045·SSP0202 표)
        if len(r) < 3: continue
        g = lambda k: (r[ix[k]] if ix[k] is not None and ix[k] < len(r) else '')
        kind = ctrl_kind(g('type'))
        if kind in ('버튼', '그리드', '그리드 시트', '조회조건 영역', '배치 영역', '배치 그룹', '배치 항목', '영역', '그룹 영역', '라벨', '분할 영역', '탭'): continue
        if out_of_cond(g('name')): continue
        ev = g('ev') if g('ev') not in ('-', '') else ''
        do = cond_action(ev, specs, acts)
        sb.row([g('label') or g('name'), kind, g('tobe'), do, ('필수' if g('req') == '필수' else '') + (f' · 초기값 {g("init")}' if g('init') not in ('-', '') else '')]); n += 1
    if not n:
        for c in S.controls:
            if is_main(c, S.pack) and ctrl_kind(c.get('type')) in ('기간 선택', '날짜 선택', '다중 선택 목록', '콤보', '체크박스', '입력칸', '선택 버튼') and not out_of_cond(c.get('name')):
                sb.row([S.label_of(c.get('name')) or c.get('name'), ctrl_kind(c.get('type')), '', '', '']); n += 1
    if not n: sb.note('조회조건 자료 없음')
    sb.gap(); sb.sec('버튼'); sb.hdr(['버튼', '처리', '호출 SP', '결과 반영', '비고'])
    for a in specs: sb.row([a['trigger'], a['do'], a['sp'], a['out'], ''])
    nb = len(specs)
    if not nb:
        for c in S.controls:
            if is_main(c, S.pack) and ctrl_kind(c.get('type')) == '버튼': sb.row([c.get('name'), '', '', '', '']); nb += 1
    if not nb: sb.note('버튼 자료 없음')
    # 5.GRID
    sb = SB(wb.create_sheet('5.GRID'), [26, 24, 30, 12, 12, 12, 12, 30]); sb.title('5. 그리드')
    sheets = {}
    for g in S.grid: sheets.setdefault(g.get('sheet'), []).append(g)
    divs = [d for d in S.divisions if any((g.get(d) or '') not in ('', '-') for g in S.grid)]
    if sheets:
        for sh, rows in sheets.items():
            rule = rows[0].get('sheet_rule', ''); sb.sec(f"시트 '{sh}'" + (f", 컬럼 구성: {'관리 설정 + 코드' if '코드' in rule else '관리 설정' if 'META' in rule else rule}" if rule else ''))
            sb.hdr(['컬럼(식별자)', '표시 이름', '출처'] + divs[:4] + ['비고'])
            for g in rows: sb.row([g.get('column'), g.get('label'), '관리 설정' if g.get('source') == 'META' else '코드 지정' if g.get('source') else ''] + [GRID_MARK_KO.get(g.get(d) or '', g.get(d) or '') for d in divs[:4]] + [''])
            sb.gap()
    for t in md_tables(find_sec(S.sec['screen_design'], '그리드 명세')):
        pass
    gm = md_prose(find_sec(S.sec['screen_design'], '그리드 명세'))
    if gm: sb.sec('그리드 동작 설명'); [sb.text(x) for x in gm[:40]]
    if not sheets and not gm: sb.note('그리드 자료 없음')
    # 6.EVENT
    event_sheet(wb, S)
    # 7.VALIDATION
    sb = SB(wb.create_sheet('7.VALIDATION'), [16, 16, 8, 24, 60, 40]); sb.title('7. 입력 확인과 메시지'); sb.hdr(['구분', '메시지', '건수', 'ID', '조건', '동작'])
    items = [(clean(v.get('kind') or '화면 확인'), v.get('msg_id') or v.get('message') or '', val_text(v), clean(v.get('action') or v.get('kind') or '')) for v in S.validations]
    items += [('화면 확인', '', x, '') for x in rule_items(S.sec['screen_design'], '검증')]
    items += [('업무 규칙', '', x, '') for x in rule_items(S.sec['business_analysis'], '업무 규칙', '검증 규칙', '필수값')]
    sb.grouped(val_rows([(f'V{i:02d}',) + x for i, x in enumerate(items, 1)]))
    if not items: sb.row(['-', '', '', '', '화면 자체의 입력 확인 없음 (조회조건은 선택 사항)', ''])
    # 8.API·SP
    sb = SB(wb.create_sheet('8.API·SP'), [30, 34, 60]); sb.title('8. SP · API 호출 관계'); sb.sec('TO-BE SP 호출 관계 (운영 메타)'); sb.hdr(['시트 / 버튼', 'SP', '입력 파라미터'])
    for r in S.proc_meta:
        ps = S.proc_params.get(r.get('proc')) or []
        sb.row([f"{r.get('sheet')} / {r.get('btn')}", f"{r.get('pkg')+'.' if r.get('pkg') else ''}{r.get('proc') or ''}" if r.get('proc') else '', ', '.join(p.get('col_nm') for p in sorted(ps, key=lambda p: int(p.get('sort_ord') or 0)) if p.get('col_tp_cd', 'IN') != 'OUT')])
    if not S.proc_meta: sb.note('운영 SP 호출 관계 없음(등록 SQL 적용 전)')
    sb.gap(); sb.sec('현행 SP 와 참조 테이블'); sb.hdr(['현행 호출', 'SP', '참조 테이블'])
    for e in S.endpoints_unique(): sb.row([e.get('candidate'), re.sub(r'^SP\s+', '', e.get('sp_or_sql') or ''), ', '.join(sorted({tok.split(':', 1)[1] for tok in re.split(r'[,\s]+', e.get('objects') or '') if ':' in tok}))])
    t2 = md_tables(find_sec(S.sec['tobe_design'], '호출 API'))
    if t2: sb.gap(); sb.sec('동작별 호출 SP 후보 (설계 가이드)'); sb.hdr(t2[0][0][:3]); [sb.row(r[:3]) for r in t2[0][1:]]
    return wb

# ── UI분석서 10시트 ─────────────────────────────────────────────────────────────
def build_analysis(S):
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    rev_sheet(wb)
    sb = SB(wb.create_sheet('1.개요'), [22, 60, 40]); block_overview(sb, S, 'UI분석서')
    sb = SB(wb.create_sheet('2.전체흐름'), [8, 30, 60, 30, 36]); block_flow(sb, S)
    sb = SB(wb.create_sheet('3.VALIDATION취합'), [18, 16, 8, 24, 60, 30, 22]); sb.title('3. 입력 확인 · 메시지 취합'); sb.hdr(['구분', '메시지', '건수', 'ID', '조건 · 동작', 'TO-BE 반영', '비고'])
    items = [('A', clean(v.get('kind') or '화면 확인'), v.get('msg_id') or '', val_text(v)) for v in S.validations]
    items += [('A', '화면 확인', '', x) for x in rule_items(S.sec['screen_design'], '검증')]
    items += [('B', '업무 규칙', '', x) for x in rule_items(S.sec['business_analysis'], '업무 규칙', '검증 규칙', '필수값')]
    items += [('C', '계산 · 잠금 규칙', '', clean(e.get('detail') or e.get('expression') or e.get('text') or '')) for e in S.expressions]
    sb.grouped([r[:5] + ['', ''] for r in val_rows([(f'{p}-{i:02d}', k, m, t, '') for i, (p, k, m, t) in enumerate(items, 1)])])
    if not items: sb.row(['-', '', '', '', '입력 확인 없음(조회 조건은 선택 사항). SP 내부 확인은 PKG 본문에서 별도 확인', '', ''])
    # 4.MATRIX_Division
    sb = SB(wb.create_sheet('4.MATRIX_Division'), [26, 20, 20, 20, 20, 30]); sb.title('4. Division 별 차이')
    divs = [d for d in S.divisions if any((g.get(d) or '') not in ('', '-') for g in S.grid)][:4]
    sb.hdr(['축'] + divs + ['근거'][:1] + [''] * (4 - len(divs)))
    for sh, rows in {g.get('sheet'): None for g in S.grid}.items():
        rs = [g for g in S.grid if g.get('sheet') == sh]
        sb.row([f"그리드 '{sh}' 컬럼 수"] + [str(sum(1 for g in rs if (g.get(d) or '') not in ('', '-', '숨김'))) for d in divs] + ['관리 설정 컬럼 기준'])
    for x in md_prose(find_sec(S.sec['tobe_design'], 'Division')) + md_prose(find_sec(S.sec['web_components'], 'Division')) + md_prose(find_sec(S.sec['analysis'], 'Division')): sb.row([x])
    if not S.grid and not divs: sb.note('Division 축 없음. Division 별 차이 없음.')
    # 5.MATRIX_권한
    keys = sorted({(r.get('sht_nm') or '', r.get('mnu_btn_cd') or '') for r in S.btn_auth}); have = {(r.get('user_gr_id'), r.get('sht_nm') or '', r.get('mnu_btn_cd') or '') for r in S.btn_auth}
    pat = {}  # 권한이 같은 그룹끼리 1열, 권한 값이 같은 버튼끼리 시트별 1행 (ui_design.py rule_sheet 방식)
    for g in sorted({r.get('user_gr_id') or '' for r in S.btn_auth}): pat.setdefault(tuple((g, s, b) in have for s, b in keys), []).append(S.groups.get(g, g))
    cols = list(pat.items()); bp = {}
    for i, (s, b) in enumerate(keys): bp.setdefault((s, tuple(p[i] for p, _ in cols)), []).append(b)
    sb = SB(wb.create_sheet('5.MATRIX_권한'), [24, 34] + [22] * max(3, len(cols)) + [30]); sb.title('5. 권한 그룹별 사용 기능')
    sb.hdr(['시트', '버튼'] + [', '.join(gs) for _, gs in cols] + [''] * max(0, 3 - len(cols)) + ['비고'])
    sb.grouped([[s or '-', ', '.join(bs)] + ['Y' if x else '-' for x in bits] for (s, bits), bs in sorted(bp.items(), key=lambda x: x[0][0])])
    for x in md_prose(find_sec(S.sec['screen_design'], '권한')) + md_prose(find_sec(S.sec['tobe_design'], '권한')): sb.row([x])
    if not keys: sb.note('운영 버튼 권한 메타 없음(등록 전 또는 전 그룹 공통)')
    # 6.MATRIX_Measure
    sb = SB(wb.create_sheet('6.MATRIX_Measure'), [26, 62, 36]); sb.title('6. Measure 축'); sb.hdr(['축', '내용', 'TO-BE 방침'])
    if S.sheet_meas:
        for r in S.sheet_meas[:80]: sb.row([r.get('measure') or r.get('measure_name') or '', ', '.join(f'{k}={v}' for k, v in r.items() if v and k not in ('program_id', 'menu_id')), ''])
    else: sb.row(['해당 축 없음', 'Measure(측정치) 개념이 없음.', ''])
    # 7.MATRIX_Bucket
    sb = SB(wb.create_sheet('7.MATRIX_Bucket'), [22, 26, 22, 22, 42]); sb.title('7. 기간 · Bucket 규칙'); sb.hdr(['항목', '내용', '', '', '비고'])
    bk = md_prose(find_sec(S.sec['business_analysis'], '날짜')) + md_prose(find_sec(S.sec['business_analysis'], '버킷'))
    for x in bk: sb.row([x])
    if not bk: sb.row(['해당 축 없음', 'Bucket(일/주/월) 전환 규칙이 없음.'])
    # 8.가시성_LAYER종속
    sb = SB(wb.create_sheet('8.가시성_LAYER종속'), [26, 52, 40]); sb.title('8. 화면 요소의 표시 · 숨김 규칙'); sb.hdr(['화면 요소', '표시 규칙', '근거'])
    n8 = 0
    for c in S.controls:
        if not is_main(c, S.pack): continue
        k = ctrl_kind(c.get('type'))
        if k in ('조회조건 영역', '영역', '그룹 영역', '탭', '분할 영역'): sb.row([S.label_of(c.get('name')) or c.get('name'), f'{k}: 하위 요소를 담는 컨테이너', '화면 구성']); n8 += 1
    for x in md_prose(find_sec(S.sec['web_components'], '표시 차이')) + md_prose(find_sec(S.sec['screen_design'], '미확정')): sb.row([x]); n8 += 1
    if not n8: sb.note('표시 · 숨김 규칙 자료 없음')
    # 9.SP_LOOKUP_콤보
    sb = SB(wb.create_sheet('9.SP_LOOKUP_콤보'), [36, 72, 42]); sb.title('9. SP, 공통 데이터, 콤보'); sb.hdr(['현행 호출', '용도 · 파라미터', 'TO-BE 대응'])
    pm_by = {(r.get('proc') or '').upper(): r for r in S.proc_meta}
    for e in S.endpoints_unique():
        cand = e.get('candidate') or ''; sp = re.sub(r'^SP\s+', '', e.get('sp_or_sql') or '')
        tobe = next((f"{r.get('pkg')+'.' if r.get('pkg') else ''}{r.get('proc')} ({r.get('sheet')}/{r.get('btn')})" for k, r in pm_by.items() if k and (k in cand.upper() or (sp and sp.upper() in k))), '')
        sb.row([cand, f"{BIZ_KO.get(e.get('kind'), e.get('kind'))} · {clean(e.get('detail') or '')}".strip(' ·'), tobe])
    for t in md_tables(find_sec(S.sec['oracle_migration'], '공통코드')):
        for r in t[1:]: sb.row(r[:3])
    if not S.endpoints: sb.note('호출 자료 없음')
    # 10.이전소스_차이점
    sb = SB(wb.create_sheet('10.이전소스_차이점'), [22, 40, 40, 30]); sb.title('10. 이전 소스 대비 차이'); sb.hdr(['축', '현행', '구버전', '판정'])
    legacy = [f for f in S.files if f.get('variant') == 'legacy']
    if legacy:
        for f in S.cur_files:
            base = os.path.basename(f.get('file', '')); lg = next((l for l in legacy if os.path.basename(l.get('file', '')) == base), None)
            sb.row([base, f"{f.get('lines')}행", f"{lg.get('lines')}행" if lg else '없음', ('동일' if lg and lg.get('sha256') == f.get('sha256') else '차이 있음' if lg else '구버전 없음')])
    else: sb.row(['구버전 소스', '없음', '', '비교 대상 없음, 현행 소스만 있음'])
    return wb

# ── GAP분석서 ───────────────────────────────────────────────────────────────────
def build_gap(S):
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    sb = SB(wb.create_sheet('1.요약'), [26, 16, 16, 16, 16, 30]); sb.title(f'{S.ID} ({S.name}) GAP 분석서', f'{stamp()} · 현행 화면의 요소·동작·호출 SP·그리드 컬럼이 TO-BE 화면에 반영됐는지 대조한 결과')
    sb.sec('판정 기준'); sb.hdr(['판정', '뜻'])
    for k, v in STATUS_KO.items(): sb.row([v, {'COVERED': 'TO-BE 화면에 같은 기능이 있음.', 'INTENDED': 'TO-BE 설계상 다르게 만들기로 한 항목임(공통 컴포넌트로 대체 등).', 'MISSING': 'TO-BE 화면에서 아직 찾지 못했음. 확인 뒤 반영 필요함.', 'UNMAPPED': '대응 여부 자동 판정 불가, 사람 확인 필요.', 'PARTIAL': '일부만 반영됐음.'}[k]])
    sb.gap(); sb.sec('구분별 현황');
    statuses = ['COVERED', 'INTENDED', 'MISSING', 'UNMAPPED']; sb.hdr(['구분'] + [STATUS_KO[s] for s in statuses] + ['합계'])
    kinds = sorted({g.get('kind') for g in S.gap}, key=lambda k: list(KIND_KO).index(k) if k in KIND_KO else 99)
    tot = {s: 0 for s in statuses}
    for k in kinds:
        cnt = {s: sum(1 for g in S.gap if g.get('kind') == k and g.get('status') == s) for s in statuses}
        for s in statuses: tot[s] += cnt[s]
        sb.row([KIND_KO.get(k, k)] + [cnt[s] or '' for s in statuses] + [sum(cnt.values())])
    sb.row(['합계'] + [tot[s] or '' for s in statuses] + [sum(tot.values())], KEY_FILL)
    need = sum(1 for g in S.gap if g.get('status') in ('MISSING', 'UNMAPPED'))
    sb.gap(); sb.text(f"조치가 필요한 항목: {need}건 ('3.조치 필요' 시트) · 반영 완료 {tot['COVERED']}건 · 의도적 변경 {tot['INTENDED']}건", OK_FILL if need == 0 else WARN_FILL)
    sb = SB(wb.create_sheet('2.GAP 전체'), [12, 34, 44, 18, 36, 40]); sb.title('2. 전체 항목'); sb.hdr(['구분', '현행 항목', '상세', '판정', '근거', '사유 · 설명'])
    fills = {'MISSING': BAD_FILL, 'UNMAPPED': WARN_FILL}
    for g in S.gap: sb.row([KIND_KO.get(g.get('kind'), g.get('kind')), clean(g.get('asis_item')), clean(g.get('asis_detail')), status_ko(g.get('status')), clean(g.get('evidence')), clean(g.get('reason'))], fills.get(g.get('status')))
    sb.ws.freeze_panes = 'A3'; sb.ws.auto_filter.ref = f'A2:F{sb.r}'
    sb = SB(wb.create_sheet('3.조치 필요'), [12, 34, 44, 18, 40, 16, 16]); sb.title('3. 조치 필요 항목', '미반영 · 대응 미확인 항목만 모았음. 담당자가 확인 결과와 조치를 적어 주세요.'); sb.hdr(['구분', '현행 항목', '상세', '판정', '확인 결과 / 조치', '담당', '완료일'])
    for g in S.gap:
        if g.get('status') in ('MISSING', 'UNMAPPED'): sb.row([KIND_KO.get(g.get('kind'), g.get('kind')), clean(g.get('asis_item')), clean(g.get('asis_detail')), status_ko(g.get('status')), clean(g.get('reason')), '', ''])
    if need == 0: sb.text('조치 필요 항목 없음', OK_FILL)
    sb.ws.freeze_panes = 'A3'
    return wb

# ── 단위테스트 TestCases4 ───────────────────────────────────────────────────────
TC_HEADERS = ['No', '테스트ID', '시나리오 ID', '', '', '시나리오', '구분', '타임라인', '스케줄\n(주기)', '단계', '버전타입', '화면 ID', '테스트명', '점검\n구분', '테스트데이터', '예상결과', 'As-IS Image ', 'TGT 테이블', 'TGT Measure', 'SRC 테이블', 'SRC Measure/원천', '설명', '삭제/복사구간', '비고', '실행절차', 'JOB (Full Name)', '프로시저 (Full Name)', '건수\n(As-Is/MSSQL)', '검증방법\n(As-Is/MSSQL)', '건수\n(To-Be/Oracle)', '검증방법\n(To-Be/Oracle)', '결과\n(P/F)', '실행일', '수행자']
def build_testcases(S):
    tbls = md_tables(find_sec(S.sec['unit_test'], '테스트 케이스')) or md_tables(S.md['unit_test'].split('\n'))
    if not tbls: return None
    rows = tbls[0][1:]; hdr = [h.lower() for h in tbls[0][0]]
    def col(r, *names):
        for nme in names:
            if nme in hdr and hdr.index(nme) < len(r): return r[hdr.index(nme)]
        return ''
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    divs = [d for d in S.divisions if any((g.get(d) or '') not in ('', '-') for g in S.grid) and re.fullmatch(r'\d+', d)] or ['40', '81', '82']
    tabs = S.tables_from_objects(); tgt = ', '.join(t for t, ops in tabs.items() if '쓰기' in ops) or '-'; src = ', '.join(t for t, ops in tabs.items() if '읽기' in ops and '쓰기' not in ops) or '-'
    procs = ', '.join(sorted({f"{r.get('pkg')+'.' if r.get('pkg') else ''}{r.get('proc')}" for r in S.proc_meta if r.get('proc')})) or ''
    for d in divs:
        ws = wb.create_sheet(d)
        for i, h in enumerate(TC_HEADERS, 1):
            c = ws.cell(1, i, h); c.fill = TC_HDR_FILL; c.font = Font(name=FONT_NAME, size=10, bold=True, color='FFFFFF'); c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True); c.border = THIN
        ws.row_dimensions[1].height = 32; ws.freeze_panes = 'A2'
        for n, r in enumerate(rows, 1):
            kind = col(r, '구분'); proc_txt = clean(col(r, '절차')); pre = clean(col(r, '사전조건')); exp = clean(col(r, '기대결과')); inp = col(r, '입력값'); basis = clean(col(r, '근거'))
            step = '수정' if re.search(r'저장|수정|삭제|입력|편집', kind + proc_txt) else '조회'
            parts = [s.strip() for s in re.split(r'\s*(?:→|->|;)\s*', proc_txt) if s.strip()]
            steps_txt = '\n'.join(f'{i}) {s}' for i, s in enumerate(parts, 1)) if len(parts) > 1 else proc_txt
            vals = {1: n, 2: col(r, 'tc-id', 'tc_id', '테스트id'), 6: f'UI 상세 ({S.name})', 7: 'UI', 8: '주중', 10: step, 12: S.ID,
                    13: f'{S.name} — {kind}\n( {proc_txt[:60]} )', 14: '(정상)', 15: f'Div: {d} / {pre}', 16: exp,
                    18: tgt, 20: src, 22: clean(inp) if inp not in ('-', '') else '', 24: f'근거: {basis}' if basis else '',
                    25: steps_txt, 26: f'{S.name} 화면({S.ID})', 27: procs}
            for i in range(1, len(TC_HEADERS) + 1):
                c = ws.cell(n + 1, i, vals.get(i, '')); c.fill = TC_BODY_FILL; c.font = BASE_F; c.alignment = WRAP; c.border = THIN
        for i, w in enumerate([5, 16, 10, 3, 3, 24, 6, 8, 8, 8, 8, 10, 36, 8, 30, 44, 8, 26, 14, 26, 14, 24, 10, 24, 44, 24, 30, 10, 16, 10, 16, 8, 10, 10], 1): ws.column_dimensions[get_column_letter(i)].width = w
    return wb

# ── 대조표 (AS-IS ↔ TO-BE) ─────────────────────────────────────────────────────
#   2026-10-21 사용자 요청: Overview 의 대조표(HTML 전체 현황) 와 별개로, 화면 하나의 대조 내용을 Excel 로 만들어 UI 별 문서에 넣는다.
#   원천 ① Doc/recon/대사표_화면.csv·대사표_시트.csv·대사표_SP.csv 의 이 화면 행(파일명은 Recon 도구 경로라 유지, 표시명은 '대조표')
#        ② 페이지 __asis-mapping__.md (As-is 컨트롤·이벤트·SP ↔ To-Be 구현 위치·상태) — 표는 전부, 문단은 그대로.
RECON_DIR = os.path.join(ROOT, 'Doc', 'recon')
RECON_KO = {'asis_id': 'AS-IS ID', 'tobe_id': 'TO-BE ID', 'stage': '단계', 'module': '모듈', 'title': '화면명', 'in_target': '개발대상', 'asis_parsed': 'AS-IS 파싱', 'controls': '컨트롤', 'events': '이벤트', 'sps': 'SP',
            'tobe_page': 'TO-BE 페이지', 'tobe_endpoints': 'TO-BE 엔드포인트', 'gen': '생성', 'check_block_warn': '검사 BLOCK/WARN', 'gap_score': 'GAP 점수', 'agent_docs': '문서(MD)', 'golden_pass': '골든 PASS',
            'e2e_specs': 'E2E 스펙', 'e2e_pass': 'E2E PASS', 'confidence': '신뢰도', 'confidence_why': '신뢰도 근거', 'owner': '담당', 'done': '완료', 'status': '상태', 'reason': '사유',
            'sheet': '시트', 'in_target_list': '대상 목록', 'kind': '종류', 'md_level': 'MD 수준', 'parsed': '파싱', 'sheet_rule': '시트 규칙', 'tobe_sheets_const': 'TO-BE SHEETS 상수', 'tobe_sheet_meta': 'TO-BE 시트 메타',
            'asis_sp': 'AS-IS SP', 'found_in_other': '타 화면 존재', 'tobe_proc': 'TO-BE 프로시저', 'match': '일치', 'sp_dev_done': 'SP 개발 완료', 'golden': '골든'}
def recon_rows(name, ID):
    rows = read_csv(os.path.join(RECON_DIR, name))
    return [r for r in rows if (r.get('asis_id') or '').upper() == ID or (r.get('tobe_id') or '').upper() == ID]
def md_blocks_simple(text):
    """MD → [('h', level, text) | ('p', text) | ('t', rows)]. 표는 md_tables 규칙, 그 외 줄은 문단"""
    out, lines, i = [], text.split('\n'), 0
    while i < len(lines):
        l = lines[i]
        if re.match(r'^\s*\|.*\|\s*$', l) and i + 1 < len(lines) and re.match(r'^\s*\|[\s:|-]+\|\s*$', lines[i + 1]):
            rows = []
            while i < len(lines) and re.match(r'^\s*\|.*\|\s*$', lines[i]):
                if not re.match(r'^\s*\|[\s:|-]+\|\s*$', lines[i]): rows.append([clean(c) for c in md_row_cells(lines[i])])
                i += 1
            out.append(('t', rows)); continue
        m = re.match(r'^(#{1,6})\s+(.*)$', l)
        if m: out.append(('h', len(m.group(1)), m.group(2).strip()))
        elif l.strip(): out.append(('p', clean(l)))
        i += 1
    return out
def build_recon(S):
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    scr = recon_rows('대사표_화면.csv', S.ID); sht = recon_rows('대사표_시트.csv', S.ID); sps = recon_rows('대사표_SP.csv', S.ID)
    mp = os.path.join(ROOT, S.page_dir, '__asis-mapping__.md') if S.page_dir else ''
    mapping = read_text(mp) if mp and os.path.exists(mp) else ''
    if not (scr or sht or sps or mapping): return None
    # 1. 화면 — key/value
    sb = SB(wb.create_sheet('1.화면 대조'), [26, 90]); sb.title(f'{S.ID} ({S.name}) GAP',f'{stamp()} · AS-IS 화면 ↔ TO-BE 화면의 대조 현황. 출처: Doc/recon (전체 현황) + 페이지 __asis-mapping__.md (항목별 매핑)')
    sb.sec('화면 단위 대조')
    if scr:
        for k, v in scr[0].items(): sb.kv(RECON_KO.get(k, k), clean(v))
    else: sb.text('Doc/recon 에 이 화면 행이 없음. S1.recon(개발대상 대조표 재확인) 을 먼저 실행하세요', WARN_FILL)
    sb.gap(); sb.sec('요약'); sb.kv('시트 대조 행', len(sht)); sb.kv('SP 대조 행', len(sps)); sb.kv('AS-IS↔TO-BE 매핑', '있음 (4.AS-IS↔TO-BE 매핑 시트)' if mapping else '없음 (페이지 __asis-mapping__.md 미생성)')
    # 2. 시트 / 3. SP — 표
    for title, rows, widths in [('2.시트 대조', sht, [12, 12, 28, 10, 10, 10, 10, 30, 24, 24, 14]), ('3.SP 대조', sps, [12, 12, 40, 10, 10, 14, 46, 10, 12, 10, 14])]:
        sb = SB(wb.create_sheet(title), widths); sb.title(title)
        if rows:
            keys = list(rows[0].keys()); sb.hdr([RECON_KO.get(k, k) for k in keys])
            for r in rows:
                st = (r.get('status') or '').upper(); fill = BAD_FILL if ('누락' in st or 'MISSING' in st) else (WARN_FILL if ('재확인' in st or 'CHECK' in st) else None)
                sb.row([clean(r.get(k)) for k in keys], fill)
            sb.ws.freeze_panes = 'A3'; sb.ws.auto_filter.ref = f'A2:{get_column_letter(len(keys))}{sb.r}'
        else: sb.text('해당 행 없음', WARN_FILL)
    # 4. AS-IS ↔ TO-BE 매핑 (__asis-mapping__.md 전체)
    ws = wb.create_sheet('4.AS-IS↔TO-BE 매핑'); sb = SB(ws, [14, 46, 46, 40, 40, 14, 30, 30]); sb.title('4. AS-IS ↔ TO-BE 매핑', f'출처: {S.page_dir}/__asis-mapping__.md (기준은 MD, 열람용 사본)' if S.page_dir else '자료 없음')
    if mapping:
        mapping_sheet(sb, mapping)
    else: sb.text('페이지 __asis-mapping__.md 가 없음 (화면 생성 전이거나 페이지 폴더 미등록)', WARN_FILL)
    return wb

# ── 용어 검사 (2026-11-30 R289: 개발 문서에 남은 분석 작업 용어. 용어 원장 = ui_design.py AI_WORDS) ──
#   원문(라벨, 메시지, SP 이름)이 들어가는 칸은 보지 않는다. 값을 바꾸지 않고 시트와 행만 알린다.
RAW_HEADERS = {'컬럼(식별자)', '표시 이름', '메시지', '메시지 ID', 'ID', '번호', '대상', '항목', '버튼', '시트', '시트 / 버튼', 'SP', 'SP / 데이터', '호출 SP', '현행 호출', 'TO-BE 배선', 'TO-BE 대응',
               '입력 파라미터', '참조 테이블', '테이블', '처리 경로', '처리 함수', '원본 값', '화면 요소', '현행 항목', '프로시저 (Full Name)', 'TGT 테이블', 'SRC 테이블', '화면 ID'}
RAW_SHEETS = ('부록.EVENT 원본',)
def ai_words():
    """ui_design.py 의 AI_WORDS 를 읽음. import 하면 sys.path, 표준 출력 설정이 바뀌어 소스에서 값만 읽음"""
    import ast
    for n in ast.parse(read_text(os.path.join(HERE, 'ui_design.py'))).body:
        if isinstance(n, ast.Assign) and any(getattr(t, 'id', '') == 'AI_WORDS' for t in n.targets): return ast.literal_eval(n.value)
    raise ValueError('ui_design.py 에 AI_WORDS 없음')
def left_words(wb):
    """설명 칸에 남은 용어 → {(시트, 용어, 바꿔 쓰기): [행]}. 따옴표 안 인용은 뺌"""
    import doc_style
    words, hit = ai_words(), {}
    for ws in wb.worksheets:
        if ws.title in RAW_SHEETS: continue
        for w, to in words:  # 시트 이름
            if w in ws.title: hit.setdefault((ws.title, w, to), []).append('시트 이름')
        hdr = {}
        for row in ws.iter_rows():
            if any(c.value and c.fill.fgColor.rgb in (HDR_FILL.fgColor.rgb, TC_HDR_FILL.fgColor.rgb) and c.column > 1 for c in row):
                hdr = {c.column: str(c.value or '').strip() for c in row}; is_hdr = True
            else:
                is_hdr = False
                if row[0].value and row[0].fill.fgColor.rgb == SEC_FILL.fgColor.rgb: hdr = {}  # 새 구역은 앞 표의 열 이름을 쓰지 않음
            for c in row:
                if not isinstance(c.value, str): continue
                if is_hdr and c.value in TC_HEADERS: continue  # 팀 단위테스트 양식의 열 이름
                if not is_hdr and hdr.get(c.column) in RAW_HEADERS: continue
                t = doc_style.mask_quoted(c.value)
                for w, to in words:
                    if w in t:
                        rs = hit.setdefault((ws.title, w, to), [])
                        if c.row not in rs: rs.append(c.row)
    return hit
def report_words(wb, prefix):
    try:
        hit = left_words(wb)
        print(f'[용어] 남은 용어 {sum(len(v) for v in hit.values())}건, {prefix}')
        for (sh, w, to), rs in hit.items(): print(f"  {sh} «{w}» → {to}: {', '.join(str(r) for r in rs)}" + ('행' if isinstance(rs[-1], int) else ''))
    except Exception as e: print('[용어] ERROR 검사 못함:', e)  # 검사 실패는 숨기지 않고, 문서 생성은 계속

# ── 실행 ────────────────────────────────────────────────────────────────────────
BASIS_FAIL = []  # 2026-12-16 TO-BE 기준 검사 실패(화면ID, 사유). 하나라도 있으면 종료코드 3
def basis_ok(sid, path):
    """화면설계서 TO-BE 기준 검사(tools/Docs/doc_basis_check.py). 걸리면 <폴더>/_검사실패/ 로 옮기고 False"""
    try:
        sys.path.insert(0, os.path.join(TOOLS, 'Docs')); import doc_basis_check
        bad, _n = doc_basis_check.check_design(sid, [path])
    except Exception as e:
        print(f'[{sid}] [FAIL] TO-BE 기준 검사 실행 못함: {str(e)[:160]}'); BASIS_FAIL.append(f'{sid} 검사 실행 못함'); return False
    if not bad:
        print(f'[{sid}] TO-BE 기준 검사 통과(본문 AS-IS 항목 0곳)'); return True
    for x in bad[:50]:
        print(f"[{sid}] [FAIL] TO-BE 기준 검사: {x['at']} AS-IS 항목 {x['asis']} | {x['text']}")
    d = os.path.join(os.path.dirname(path), '_검사실패'); os.makedirs(d, exist_ok=True); dst = os.path.join(d, os.path.basename(path))
    try: os.replace(path, dst)
    except Exception as e: print(f'[{sid}] [FAIL] 검사 실패 파일 옮기지 못함: {e}')
    print(f'[{sid}] [FAIL] 화면설계서 본문 AS-IS 항목 {len(bad)}곳 → {os.path.relpath(dst, ROOT)}'); BASIS_FAIL.append(f'{sid} AS-IS 항목 {len(bad)}곳'); return False
def save(wb, folder, prefix):
    v = 1 if prefix.endswith('_화면설계서') else next_version(folder, prefix)  # R615: 화면설계서 = v1.0 고정, --first-only 와 상관없음
    if REV_SHEET in wb.sheetnames: fill_revisions(wb, folder, prefix, v)
    try:  # 2026-11-13 문장 규칙 4·7 — 저장 직전 기호 정리(줄표·장식 기호·가운뎃점 나열) + '설명' 칸 개조식. 사용자 기입 칸은 그대로
        sys.path.insert(0, os.path.join(TOOLS, 'Docs')); import doc_style; doc_style.before_save(wb)
    except Exception as _e: print('[문장 규칙] ERROR 저장 전 정리 못함:', _e)
    report_words(wb, prefix)
    if prefix.endswith('_화면설계서'):  # 2026-12-16 사용자 지시: 화면설계서 용어(tools/Docs/design_doc_words.json, 10_RULES_KEEP.md H26)
        try:
            import design_words; print(f'[설계서 용어] 바꾼 셀 {design_words.apply(wb)}개')
        except Exception as _e: print('[설계서 용어] ERROR 정리 못함:', _e)
    out =os.path.join(folder, f'{prefix}_v{v}.0.xlsx'); wb.save(out)
    if prefix.endswith('_화면설계서'):
        try:
            import design_words; _b = design_words.check(out)
            print(f'[설계서 용어] 남은 표현 {len(_b)}건' + ''.join(f"\n  {x[0]} {x[1]} {x[3]} | {x[2]}" for x in _b[:20]))
            if _b: BASIS_FAIL.append(f"{os.path.basename(out).split('_')[0]} 설계서 용어 {len(_b)}건")
        except Exception as _e: print('[설계서 용어] ERROR 검사 못함:', _e); BASIS_FAIL.append(f'{prefix} 설계서 용어 검사 못함')
    try:  # 2026-11-13 문장 규칙(수식어·아는 주어·번역투) 검사 — 보고만 하고 문서 생성은 막지 않는다(tools/Docs/doc_style.py)
        sys.path.insert(0, os.path.join(TOOLS, 'Docs')); import doc_style; doc_style.after_save(out)
    except Exception as _e: print('[문장 규칙] ERROR 검사 못함:', _e)
    doc_archive.archive_previous(out)  # 같은 UI·같은 문서의 이전 버전 → <폴더>/old/ (2026-10-28 사용자)
    return out
for ID in IDS:
    S = Src(ID); nm = S.safe_name(); made = []
    DOC_DATE, DOC_AUTHOR = doc_inputs(ID)  # 화면마다 그 화면 입력값(여러 화면을 한 번에 실행해도 앞 화면 값이 남지 않음)
    if not S.has_agent: print(f'[{ID}] 문서 생성(S3.agent) 산출 MD 없음. 분석 자료(Fact Pack), 운영 메타, GAP 만으로 작성합니다 (설계서·분석서 일부 시트는 "자료 없음" 표기)')
    # 2026-11-12 AS-IS Live P3: AS-IS 실측(런처 실제 실행 — 캡처·호출 SP·조회조건·그리드)이 있으면 '부록' 시트로 붙인다.
    #   번호 붙은 표준 시트(설계서 8 · 분석서 10)는 그대로 — 실측이 없으면 아무것도 붙이지 않는다(내용을 지어내지 않음)
    def with_live(wb, kind):
        try:
            import asis_live_doc  # tools/Harness/verify (sys.path 는 위 asis_variant import 때 추가됨)
            info = asis_live_doc.add_sheet(wb, S.asis_id, '부록.AS-IS 실행 화면')
            print(f"[{ID}] {kind} 부록.AS-IS 실행 화면: " + (f"캡처 {info['shots']} · 호출 {info['calls']}(화면 고유 {info['own_calls']}) · 조회조건 {info['conditions']} · 그리드 시트 {info['sheets']}" if info else '없음(AS-IS 실행 기록 없음)'))
        except Exception as ex:
            print(f'[{ID}] [WARN] {kind} AS-IS 실행 화면 부록 생성 실패(문서의 나머지는 정상): {str(ex)[:160]}')
        return wb
    _author = DOC_AUTHOR; DOC_AUTHOR = DESIGN_AUTHOR or DOC_AUTHOR
    # 2026-12-16 사용자 지시 '화면 설계서는 TO-BE 기준'(10_RULES_KEEP.md H25): TO-BE 화면 구성(_ui/<ID>.ui.json)이 없으면 AS-IS 자료로 만들지 않고 실패로 남김.
    #   만든 설계서는 저장 뒤 doc_basis_check.check_design 으로 본문에 AS-IS 컨트롤 이름, 소스 경로가 없는지 검사. 걸리면 _검사실패 폴더로 옮김
    if not ui_facts(ID):
        print(f'[{ID}] [FAIL] 화면 구성 파일 없음({os.path.relpath(os.path.join(UI_DIR, ID + ".ui.json"), ROOT)}). 화면설계서는 TO-BE 기준이라 만들지 않음. node tools/Docs/manual_capture.js 를 --search 로 먼저 실행')
        BASIS_FAIL.append(f'{ID} 화면 구성 파일 없음')
    else:
        _df = save(build_design(S), OUT_DESIGN, f'{ID}_{nm}_화면설계서')
        if basis_ok(ID, _df): made.append(_df)
    DOC_AUTHOR = _author
    if DESIGN_ONLY:
        for m in made: print(f'{ID} → {os.path.relpath(m, ROOT)}')
        continue
    made.append(save(with_live(build_analysis(S), 'UI분석서'), OUT_ANALYSIS, f'{ID}_{nm}_UI분석서'))
    # 2026-10-30 사용자: GAP 분석 폐지(CheckList 로 대체) — GAP분석서 생성 중단(build_gap 은 이력 보존용으로 남김)
    rc = build_recon(S)
    if rc: made.append(save(rc, OUT_ANALYSIS, f'{ID}_{nm}_GAP'))
    else: print(f'[{ID}] 대조 자료 없음(Doc/recon 행·__asis-mapping__.md). 대조표 생략')
    # 2026-10-27: 단위테스트 = 사용자 흐름 재구성본(make_testcases — 정합검증 원장·Fact Pack·TO-BE 메타). 원천이 없을 때만 구 unit_test.md 양식
    import make_testcases
    tc, tsm = make_testcases.build(ID)
    if tc is None:
        print(f'[{ID}] 흐름형 단위테스트 생략: {tsm.get("reason")}. 구 양식(unit_test.md) 시도'); tc = build_testcases(S)
    if tc: made.append(save(tc, OUT_TEST, f'{ID}_{nm}_TestCases4'))
    else: print(f'[{ID}] 단위테스트 자료 없음. 단위테스트(TestCases4) 생략')
    for m in made: print(f'{ID} → {os.path.relpath(m, ROOT)}')
if BASIS_FAIL:  # 2026-12-16 TO-BE 기준 검사 실패가 있으면 종료코드 3
    print(f'[FAIL] 화면설계서 TO-BE 기준 검사 {len(BASIS_FAIL)}건: ' + ', '.join(BASIS_FAIL)); sys.exit(3)
