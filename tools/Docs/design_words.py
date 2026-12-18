#!/usr/bin/env python3
"""design_words: 화면설계서 용어 정리와 검사(2026-12-16 사용자 지시, SCP, SSP 화면설계서 용어).

  python tools/Docs/design_words.py check <설계서.xlsx> [...]   남은 표현, 지운 열 머리글이 있으면 종료코드 1
  python tools/Docs/design_words.py check-dir <폴더> [접두 ...]  폴더 안 *_화면설계서_v*.xlsx 전부(접두 예 SCP SSP)

  용어 정본 = tools/Docs/design_doc_words.json. make_docs.py 가 화면설계서 저장 직전 apply(wb) 를 부름.
  바꾸지 않는 곳 = 따옴표 안 인용, 원문 칸(머리글이 RAW 인 열: 메시지, 항목, 버튼, 표시 이름 등).
"""
import os, re, sys, json, glob

HERE = os.path.dirname(os.path.abspath(__file__))
WORDS = os.path.join(HERE, 'design_doc_words.json')
HDR_RGB = ('004472A8', 'FF4472A8', '001F4E78', 'FF1F4E78')   # make_docs HDR_FILL, TC_HDR_FILL
SEC_RGB = ('001F4E79', 'FF1F4E79')
# 원문 칸 = 화면 라벨, 메시지 문구, 코드 원문. 바꾸지 않음
RAW = {'메시지', '메시지 ID', '항목', '버튼', '버튼 코드', '표시 이름', '머리글', '열', '컬럼', '화면에 보인 열', '캡처 시점 값', '입력 파라미터',
       '참조 테이블, 뷰', 'SP', '호출 SP', '시트 / 버튼', '패키지 / SP', '대상'}
_QUOTED = re.compile(r"'[^'\n]{0,200}'|\"[^\"\n]{0,200}\"|‘[^’\n]{0,200}’|“[^”\n]{0,200}”|`[^`\n]{0,200}`")
_HG = '가-힣'


def load():
    with open(WORDS, encoding='utf-8') as f:
        d = json.load(f)
    def pat(w, inner=False):
        p = re.escape(w)
        if not inner and re.match(f'[{_HG}]', w): p = f'(?<![{_HG}])' + p
        if re.search(f'[{_HG}]$', w): p = p + f'(?![{_HG}])'
        return re.compile(p)
    rem = [(re.compile(a), b) for a, b in d.get('remove', [])]
    rep = [(pat(x[0], len(x) > 2 and x[2] == 'inner'), x[1], x[0]) for x in d.get('replace', [])]
    chk = [(re.compile(re.escape(a)), b, a) for a, b in d.get('check_only', [])]
    return rem, rep, chk, d.get('headers_drop', {}), d.get('forbid_any', []), d.get('forbid_cell', {})


def _outside_quotes(s, fn):
    out, last = [], 0
    for m in _QUOTED.finditer(s):
        out.append(fn(s[last:m.start()])); out.append(m.group(0)); last = m.end()
    out.append(fn(s[last:]))
    return ''.join(out)


def fix_text(s, W=None):
    rem, rep = (W or load())[:2]
    def f(t):
        for p, b in rem: t = p.sub(b, t)
        for p, b, _w in rep: t = p.sub(b, t)
        return re.sub(r'  +', ' ', t) if t != '' else t
    return _outside_quotes(s, f)


def find_text(s, W=None):
    rem, rep, chk = (W or load())[:3]
    t = _QUOTED.sub(lambda m: ' ' * len(m.group(0)), s)
    hits = [(p.pattern, '삭제') for p, _b in rem if p.search(t)]
    hits += [(w, b) for p, b, w in rep if p.search(t)]
    hits += [(w, b) for p, b, w in chk if p.search(t)]
    return hits


def _cells(ws):
    """(셀, 원문 칸 여부, 머리글 칸 여부)"""
    hdr = {}
    for row in ws.iter_rows():
        rgb = [str(c.fill.fgColor.rgb) if c.fill and c.fill.fgColor is not None else '' for c in row]
        is_hdr = any(c.value and rgb[i] in HDR_RGB for i, c in enumerate(row))
        if is_hdr: hdr = {c.column: str(c.value or '').strip() for c in row}
        elif row and rgb and rgb[0] in SEC_RGB: hdr = {}
        for c in row:
            if isinstance(c.value, str):
                yield c, (not is_hdr and hdr.get(c.column) in RAW), is_hdr


def apply(wb):
    """저장 직전 호출. 바꾼 셀 수"""
    W = load(); n = 0
    for ws in wb.worksheets:
        if ws.title == '개정이력': continue
        for c, raw, _h in list(_cells(ws)):
            if raw: continue
            v = fix_text(c.value, W)
            if v != c.value:
                c.value = v.strip() if v.strip() else None; n += 1
    return n


def check(path):
    import openpyxl
    W = load(); drop, fany, fcell = W[3], W[4], W[5]; bad = []
    wb = openpyxl.load_workbook(path)
    for ws in wb.worksheets:
        if ws.title == '개정이력':  # 2026-12-17 의견 8: 최초 작성 1행만
            rows = [r for r in ws.iter_rows(min_row=4, values_only=True) if r and r[0]]
            if len(rows) != 1 or str(rows[0][2] or '') != '최초 작성': bad.append((ws.title, 'A4', f'{len(rows)}행', '개정이력 = 최초 작성 1행'))
            continue
        for c, raw, is_hdr in _cells(ws):
            if is_hdr and c.value.strip() in drop.get(ws.title, []):
                bad.append((ws.title, c.coordinate, c.value, '열 삭제'))
            if c.value.strip() in fcell.get(ws.title, []): bad.append((ws.title, c.coordinate, c.value, '항목 삭제'))
            if raw: continue
            for w in fany:
                if w in c.value: bad.append((ws.title, c.coordinate, c.value[:80].replace('\n', ' / '), f'«{w}» 삭제'))
            for w, to in find_text(c.value, W):
                bad.append((ws.title, c.coordinate, c.value[:80].replace('\n', ' / '), f'«{w}» → {to}'))
    return bad


def main(a):
    if len(a) < 2 or a[0] not in ('check', 'check-dir'):
        print(__doc__); return 2
    files = a[1:] if a[0] == 'check' else [f for f in sorted(glob.glob(os.path.join(a[1], '*_화면설계서_v*.xlsx')))
                                            if not a[2:] or any(os.path.basename(f).startswith(p) for p in a[2:])]
    total = 0
    for f in files:
        bad = check(f); total += len(bad)
        print(f"{'FAIL' if bad else 'OK  '} {os.path.basename(f)} {len(bad)}건")
        for b in bad[:20]: print('   ', ' | '.join(str(x) for x in b))
    print(f'[용어 검사] 파일 {len(files)}개, 남은 표현 {total}건')
    return 1 if total else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
