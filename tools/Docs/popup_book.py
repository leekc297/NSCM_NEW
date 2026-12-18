#!/usr/bin/env python3
"""popup_book: SCP, SSP 팝업 화면설계서 생성(2026-12-17 사용자 지시 '화면설계서에 각 화면에서 사용하는 팝업을 추가하는 것은 반대합니다. 팝업에 대해서 모아서 SSP, SCP 팝업 화면 설계서로 생성').

  python tools/Docs/popup_book.py [--author 이름] [--date YYYY-MM-DD]
  → Doc/화면설계서/SCP_SSP_팝업_화면설계서_v1.0.xlsx (같은 이름이 있으면 old/ 로 옮기고 다시 만듦. 개정이력 = 최초 작성 1행)

  시트: 개정이력, 목록(팝업마다 1행), 팝업마다 시트 1개(개요, 캡처, 입력 항목, 버튼, 그리드 컬럼, SP)
  원천: Doc/화면설계서/_popup/popups.json(popup_doc.py scan), Doc/화면설계서/_popup/capture/<팝업>.png, .json(popup_capture.js),
        Doc/tobefacts/db/menu.csv(화면 이름), sheet_columns.csv(팝업 메뉴 ID 컬럼 메타)
  캡처가 없는 팝업은 넣지 않음(사용자 지시 2026-12-17 '팝업 캡쳐 실패 분은 목록에서 제외해도 됩니다'). 뺀 팝업은 Doc/화면설계서/_popup/_popup_capture_log.csv 미확보 행
"""
import os, sys, re, csv, json, shutil, datetime
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
POP = os.path.join(ROOT, 'Doc', '화면설계서', '_popup')
OUTDIR = os.path.join(ROOT, 'Doc', '화면설계서')
NAME = 'SCP_SSP_팝업_화면설계서_v1.0.xlsx'
FONT = '맑은 고딕'
TITLE_F = Font(name=FONT, bold=True, size=14, color='1F4E79'); BASE_F = Font(name=FONT, size=10)
SEC_FILL = PatternFill('solid', fgColor='1F4E79'); SEC_F = Font(name=FONT, bold=True, color='FFFFFF', size=11)
HDR_FILL = PatternFill('solid', fgColor='4472A8'); HDR_F = Font(name=FONT, bold=True, color='FFFFFF', size=10)
KEY_FILL = PatternFill('solid', fgColor='EEF3F9'); KEY_F = Font(name=FONT, bold=True, size=10); WARN_FILL = PatternFill('solid', fgColor='FFF2CC')
WRAP = Alignment(wrap_text=True, vertical='top'); THIN = Border(*[Side(style='thin', color='B0B0B0')] * 4)
INPUT_TP = {'S': '읽기 전용', 'O': '입력', 'M': '필수 입력', 'IO': '신규 행 입력', 'IM': '신규 행 필수 입력'}


def rcsv(p):
    if not os.path.isfile(p): return []
    with open(p, encoding='utf-8-sig', newline='') as f: return list(csv.DictReader(f))


class SB:
    def __init__(self, ws, widths):
        self.ws, self.r, self.n = ws, 0, len(widths)
        for i, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(i)].width = w
        ws.sheet_view.showGridLines = False
    def title(self, t):
        self.r += 1; self.ws.cell(self.r, 1, t).font = TITLE_F; self.r += 1
    def sec(self, t):
        self.r += 1
        for i in range(1, self.n + 1): self.ws.cell(self.r, i).fill = SEC_FILL
        c = self.ws.cell(self.r, 1, t); c.font = SEC_F
        self.ws.merge_cells(start_row=self.r, start_column=1, end_row=self.r, end_column=self.n)
    def hdr(self, cols):
        self.r += 1
        for i, v in enumerate(cols, 1):
            c = self.ws.cell(self.r, i, v); c.fill = HDR_FILL; c.font = HDR_F; c.border = THIN; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    def row(self, cols, fill=None):
        self.r += 1
        for i, v in enumerate(cols, 1):
            c = self.ws.cell(self.r, i, None if v in (None, '') else str(v)); c.font = BASE_F; c.border = THIN; c.alignment = WRAP
            if fill: c.fill = fill
        last = max([i for i, v in enumerate(cols, 1) if v not in (None, '')] or [1])
        if last < self.n: self.ws.merge_cells(start_row=self.r, start_column=last, end_row=self.r, end_column=self.n)
    def kv(self, k, v):
        self.r += 1
        a = self.ws.cell(self.r, 1, k); a.font = KEY_F; a.fill = KEY_FILL; a.border = THIN; a.alignment = WRAP
        b = self.ws.cell(self.r, 2, v); b.font = BASE_F; b.border = THIN; b.alignment = WRAP
        if self.n > 2: self.ws.merge_cells(start_row=self.r, start_column=2, end_row=self.r, end_column=self.n)
    def note(self, t): self.row([t], WARN_FILL)
    def gap(self): self.r += 1
    def image(self, f, width_px):
        from openpyxl.drawing.image import Image as XImage
        from PIL import Image as PImage
        W, H = PImage.open(f).size; w = min(width_px, W); img = XImage(f); img.width = w; img.height = int(H * w / W)
        self.r += 1; img.anchor = f'A{self.r}'; self.ws.add_image(img)
        left = img.height * 0.75 + 10
        while left > 0:
            h = min(400, left); self.ws.row_dimensions[self.r].height = h; left -= h; self.r += 1


def kind(p, cap):
    n = p['name']
    if n == 'CustomDialog': return '확인, 알림 메시지 창'
    if re.search(r'Excel.*Upload|Upload', n): return '엑셀 파일 올리기'
    if re.search(r'Column|Layout', n): return '그리드 컬럼 설정'
    if re.search(r'Measure', n): return 'Measure 선택'
    if re.search(r'By(Division|PlantSite|Country)|User|Owner|Region|Vendor|Customer|ItemPopup|Item(Popup|Modal)$', n): return '찾기 팝업(목록 조회 뒤 선택)'
    if re.search(r'Detail|Drilldown|Info', n): return '상세 조회'
    if re.search(r'Insert|Bulk|Batch|Input|Create|New|Save|Memo|Reason|Copy|Request', n): return '입력, 일괄 처리'
    return '미분류'


def build(author='조재훈', date=None):
    date = date or datetime.date.today().strftime('%Y-%m-%d')
    data = json.load(open(os.path.join(POP, 'popups.json'), encoding='utf-8'))
    menus = {r['mnu_id']: r.get('mnu_desc') or '' for r in rcsv(os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'menu.csv'))}
    scols = rcsv(os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'))
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    sb = SB(wb.create_sheet('개정이력'), [12, 18, 90, 18, 18]); sb.title('개정이력'); sb.hdr(['버전', '작성일', '변경내용', '작성자', '승인자'])
    sb.row(['1.0', date, '최초 작성', author, ''])
    for _ in range(10): sb.row(['', '', '', '', ''])
    lst = SB(wb.create_sheet('목록'), [8, 34, 28, 26, 10, 50, 12, 14]); lst.title('SCP, SSP 팝업 화면설계서')
    lst.sec('팝업 목록'); lst.hdr(['번호', '팝업', '제목', '구분', '사용 화면 수', '사용 화면', '시트', ''])
    got = miss = 0
    pops = [p for p in data['popups'] if os.path.isfile(os.path.join(POP, 'capture', p['name'] + '.png'))]
    miss = len(data['popups']) - len(pops)
    for k, p in enumerate(pops, 1):
        cj = os.path.join(POP, 'capture', p['name'] + '.json'); cp = os.path.join(POP, 'capture', p['name'] + '.png')
        cap = json.load(open(cj, encoding='utf-8')) if os.path.isfile(cj) else {}
        title = cap.get('title') or (p.get('titles') or [''])[0]
        sname = f'P{k:02d}_' + re.sub(r'(Modal|Popup|Dialog)$', '', p['name'])[:24]
        lst.row([k, p['name'], title, kind(p, cap), len(p['screens']), ', '.join(p['screens']), sname])
        ws = wb.create_sheet(sname); s = SB(ws, [22, 30, 14, 14, 10, 8, 8, 18]); s.title(f'{p["name"]} 팝업')
        s.sec('1. 개요')
        s.kv('팝업', p['name']); s.kv('제목', title or '미확인'); s.kv('구분', kind(p, cap))
        s.kv('사용 화면', '\n'.join(f"{i} {menus.get(i, '')}".strip() for i in p['screens']))
        s.kv('여는 방법', f"{cap.get('screen')} 화면 {cap.get('trigger')}" if cap else '미확인(캡처 때 여는 버튼을 찾지 못함)')
        s.kv('정의 파일', '\n'.join('nscm-fe/' + f for f in p.get('files') or []) or '미확인')
        if len(p.get('files') or []) > 1: s.kv('비고', f"같은 이름 팝업 파일 {len(p['files'])}개. 화면마다 다른 파일을 씀")
        s.gap(); s.sec('2. 화면 캡처')
        if os.path.isfile(cp): s.image(cp, 900); got += 1
        labels = cap.get('labels') or p.get('labels') or []
        s.gap(); s.sec('3. 입력 항목')
        if labels: s.hdr(['항목', '', '', '', '', '', '', '']); [s.row([x]) for x in labels]
        else: s.note('입력 항목 없음' if cap else '미확인')
        btns = cap.get('buttons') or p.get('buttons') or []
        s.gap(); s.sec('4. 버튼')
        if btns: s.row([', '.join(btns)])
        else: s.note('버튼 없음' if cap else '미확인')
        s.gap(); s.sec('5. 그리드 컬럼')
        mc = [r for r in scols if r.get('program_id') in (p.get('menu_ids') or []) and (r.get('valid_yn') or 'Y') != 'N']
        if mc:
            s.hdr(['컬럼', '컬럼 ID', '입력', '셀 종류', '너비', '고정', '표시', '시트'])
            seen = set()
            for r in sorted(mc, key=lambda r: (r.get('program_id'), r.get('sheet_name'), int(r.get('sort_order_no') or 0))):
                key = (r.get('program_id'), r.get('sheet_name'), r.get('column_name'))
                if key in seen: continue
                seen.add(key)
                s.row([r.get('column_label_name'), r.get('column_name'), INPUT_TP.get(r.get('input_tp_cd'), r.get('input_tp_cd') or ''), r.get('cell_control_object_type_code') or '', r.get('column_width') or '',
                       '고정' if r.get('fixed_flag') == 'Y' else '', '표시' if r.get('visible_flag') == 'Y' else '숨김', f"{r.get('program_id')} {r.get('sheet_name')}"])
        elif cap.get('grids'):
            s.hdr(['그리드', '컬럼', '', '', '', '', '', ''])
            for i, g in enumerate(cap['grids'], 1): s.row([f'그리드 {i}', ', '.join(g)])
        else: s.note('그리드 없음' if cap else '미확인')
        s.gap(); s.sec('6. SP')
        if p.get('sp') or p.get('menu_sp'):
            s.hdr(['구분', 'SP', '', '', '', '', '', ''])
            for x in p.get('sp') or []: s.row(['팝업 소스 호출', x])
            for x in p.get('menu_sp') or []: s.row(['팝업 메뉴 등록', x])
        else: s.note('SP 호출 없음(화면 안에서 값만 처리)' if p.get('files') else '미확인')
    lst.gap(); lst.row([f"팝업 {len(pops)}종"])
    out = os.path.join(OUTDIR, NAME)
    if os.path.isfile(out):
        od = os.path.join(OUTDIR, 'old'); os.makedirs(od, exist_ok=True)
        dst = os.path.join(od, NAME[:-5] + datetime.datetime.now().strftime('_%Y%m%d_%H%M') + '.xlsx'); shutil.move(out, dst)
    fail = []  # R618: 저장 전 용어, 문장 정리 → 저장 뒤 설계서 용어, 문장 규칙 검사 건수 출력(make_docs.py save 와 같음)
    if HERE not in sys.path: sys.path.insert(0, HERE)
    try:
        import doc_style; doc_style.before_save(wb)
    except Exception as _e: print('[문장 규칙] ERROR 저장 전 정리 못함:', _e)
    try:
        import design_words; print(f'[설계서 용어] 바꾼 셀 {design_words.apply(wb)}개')
    except Exception as _e: print('[설계서 용어] ERROR 정리 못함:', _e)
    wb.active = 1; wb.save(out)
    print(f"[팝업 설계서] 팝업 {len(pops)}종(전체 {len(data['popups'])}종 중 캡처 못 한 {miss}종 제외) → {os.path.relpath(out, ROOT)}")
    try:
        import design_words; _b = design_words.check(out)
        print(f'[설계서 용어] 남은 표현 {len(_b)}건' + ''.join(f"\n  {x[0]} {x[1]} {x[3]} | {x[2]}" for x in _b[:20]))
        if _b: fail.append(f'설계서 용어 {len(_b)}건')
    except Exception as _e: print('[설계서 용어] ERROR 검사 못함:', _e); fail.append('설계서 용어 검사 못함')
    try:
        import doc_style; _n = doc_style.after_save(out)
        if _n: fail.append('문장 규칙 검사 못함' if _n < 0 else f'문장 규칙 {_n}건')
    except Exception as _e: print('[문장 규칙] ERROR 검사 못함:', _e); fail.append('문장 규칙 검사 못함')
    if fail:
        print(f"[FAIL] 팝업 설계서 검사 위반: {', '.join(fail)}"); return 3
    return 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if '--help' in a or '-h' in a:
        print(__doc__); sys.exit(0)
    bad = [x for x in a if x.startswith('-') and x not in ('--author', '--date', '--help', '-h')]
    if bad:
        print(__doc__); print(f"[FAIL] 모르는 옵션: {', '.join(bad)}"); sys.exit(2)
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    sys.exit(build(opt('--author', '조재훈'), opt('--date', None)))
