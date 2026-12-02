# -*- coding: utf-8 -*-
"""증빙 HTML(SSP_VT_EVIDENCE_*.html) → Excel 증빙. python evidence_xlsx.py <HTML 폴더> [저장 xlsx]
같은 케이스가 여러 HTML 에 있으면 판정(PASS, FAIL)이 있는 것 중 실행 시각이 늦은 것을 씀"""
import os, re, sys, glob, html, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vt
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

KN = {1: '건너뜀', 2: '오류', 3: '알림'}
ST = [('PASS', 'PASS'), ('FAIL', 'FAIL'), ('NODATA', 'NODATA'), ('SRCDIFF', 'SRCDIFF'), ('ABORT', 'ABORT'), ('NOCHECK', 'NOCHECK')]
BAD = re.compile(r'[\x00-\x08\x0b\x0c\x0e-\x1f]')


def read(f):
    b = open(f, 'rb').read()
    for e in ('utf-8-sig', 'cp949'):
        try:
            return b.decode(e)
        except UnicodeDecodeError:
            pass
    raise SystemExit('글자 코드를 알 수 없음: ' + f)


def tx(s):
    return BAD.sub('', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()


def rows(t):
    return [[tx(c) for c in re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>', r, re.S)] for r in re.findall(r'<tr>(.*?)</tr>', t, re.S)]


def parse(f):
    s = read(f)
    # 접속 도구가 spool 안에 줄을 나눠 넣은 경우를 대비해 줄바꿈을 없앰
    s = s.replace('\r', '').replace('\n', '')
    m = re.search(r'VALIDATION 증빙: (\d)\. (\S+?)</h1><p>DB ([^,<]*), 작성 ([^<]*)</p>', s)
    if not m or '</html>' not in s:
        raise SystemExit('증빙 HTML 이 아니거나 끝까지 저장되지 않음: ' + f)
    k = int(m.group(1)); meta = dict(file=os.path.basename(f), kind=k, db=m.group(3), at=m.group(4))
    summ = {}
    t = re.search(r'<h3>케이스 목록</h3><table>(.*?)</table>', s, re.S)
    for r in rows(t.group(1))[1:]:
        if len(r) >= 7:
            summ[r[0]] = r
    out = {}
    for c in re.findall(r'<div class="c">(.*?)</div>', s, re.S):
        h = re.match(r'<h2>(\S+) (.*?) <span class="([^"]*)">(.*?)</span></h2>', c, re.S)
        cid = h.group(1); sec = re.split(r'<h3>(.*?)</h3>', c)
        info = {r[0]: r[1] for r in rows(re.search(r'<table class="k">(.*?)</table>', sec[0], re.S).group(1)) if len(r) == 2}
        x = dict(id=cid, kind=k, title=tx(h.group(2)), result=h.group(3) or '미실행', info=info, at=(summ.get(cid) or [''] * 7)[4], diff=(summ.get(cid) or [''] * 7)[5], inhouse=(summ.get(cid) or [''] * 7)[6], meta=meta, steps=[], checks=[], logs=[], rest=[], restat='', cut=0)
        for i in range(1, len(sec), 2):
            n, b = sec[i], rows(sec[i + 1])[1:]
            if n.startswith('실행 순서'):
                x['steps'] = b
            elif n.startswith('확인'):
                x['checks'] = b
            elif n.startswith('배치 로그'):
                x['logs'] = b
            elif n.startswith('원복'):
                x['rest'] = b; x['restat'] = re.sub(r'^원복 \((.*)\)$', r'\1', tx(n))
        if x['restat'] == '원복 전' and not any(r[1] == '데이터 변경' for r in x['steps']):
            x['restat'] = '변경 없음'
        out[cid] = x
    if set(out) != set(summ):
        raise SystemExit(f'{f}: 목록 {len(summ)}건과 상세 {len(out)}건이 다름')
    return meta, out


H_FILL = PatternFill('solid', fgColor='D9E1F2'); THIN = Border(*[Side(style='thin', color='BFBFBF')] * 4)
COL = {'PASS': '0A6B2B', 'FAIL': 'B00020', 'ABORT': 'B00020', 'SRCDIFF': '8A5A00', 'NODATA': '8A5A00', '미실행': '8A5A00'}


def sheet(wb, name, head, data, width, rescol=(), filt=True):
    ws = wb.create_sheet(name); ws.append(head)
    for r in data:
        ws.append([(v[:32000] if isinstance(v, str) else v) for v in r])
    for c in ws[1]:
        c.font = Font(bold=True, name='맑은 고딕', size=9); c.fill = H_FILL; c.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center'); c.border = THIN
    for row in ws.iter_rows(min_row=2):
        for c in row:
            if isinstance(c.value, str) and c.value[:1] == '=':
                c.data_type = 's'
            c.font = Font(name='맑은 고딕', size=9, bold=c.column in rescol, color=COL.get(str(c.value), '000000') if c.column in rescol else '000000')
            c.alignment = Alignment(wrap_text=True, vertical='top'); c.border = THIN
    for i, wd in enumerate(width, 1):
        ws.column_dimensions[get_column_letter(i)].width = wd
    ws.freeze_panes = 'A2'
    if filt and data:
        ws.auto_filter.ref = ws.dimensions
    ws.page_setup.orientation = 'landscape'; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_title_rows = '1:1'
    return ws


def ihres(s):
    for a, b in (('PASS', 'PASS'), ('FAIL', 'FAIL'), ('대상 없음', 'NODATA'), ('원문 다름', 'SRCDIFF'), ('중지', 'ABORT')):
        if s.startswith(a):
            return b
    return '실행 안 함'


def why(x):
    i = x['info']
    if x['result'] == '미실행':
        return '실행하지 않음' + (', 실행 가능 시각 ' + i['실행 가능 시각'] if i.get('실행 가능 시각') else '')
    if x['result'] == 'FAIL':
        return '\n'.join(f"{c[0]} / 기대 {c[1]} / 결과 {c[2]}" for c in x['checks'] if c[3] == 'FAIL')
    return i.get('비고', '') + ((', 실행 가능 시각 ' + i['실행 가능 시각']) if i.get('실행 가능 시각') else '')


def main(src, dst=None):
    fs = sorted(glob.glob(os.path.join(src, '**', 'SSP_VT_EVIDENCE_*.html'), recursive=True))
    if not fs:
        print('증빙 HTML 없음:', src); return 1
    allx = {}; metas = []
    for f in fs:
        m, o = parse(f); metas.append(m)
        for cid, x in o.items():
            key = (x['result'] in ('PASS', 'FAIL'), x['at'], m['at'])
            if cid not in allx or key > allx[cid][0]:
                allx[cid] = (key, x)
    X = {k: v[1] for k, v in allx.items()}
    dbs = sorted({m['db'] for m in metas})
    if len(dbs) > 1:
        print('서로 다른 DB 의 HTML 이 섞임, 만들지 않음:', dbs); return 1
    grp = {}; order = []
    for g in vt.GROUPS:
        for c in vt.load(g):
            if not c.get('skip') and c['kind'] in KN:
                order.append((c['kind'], vt.GROUPS.index(g), c['id'])); grp[c['id']] = g
    order.sort(); ids = [o[2] for o in order]; kind = {o[2]: o[0] for o in order}
    import importlib.util
    gname = {}
    gs = open(os.path.join(vt.HERE, 'gen.py'), encoding='utf8').read()
    m = re.search(r'GNAME = (\{.*?\})', gs, re.S)
    if m:
        gname = eval(m.group(1))
    miss = [i for i in ids if i not in X]; extra = [i for i in X if i not in grp]
    ids = ids + extra
    wb = Workbook(); wb.remove(wb.active)
    # 요약
    cnt = collections.Counter((X[i]['kind'] if i in X else kind[i], X[i]['result'] if i in X else 'HTML 없음') for i in ids)
    names = ['PASS', 'FAIL', 'NODATA', 'SRCDIFF', 'ABORT', 'NOCHECK', '미실행', 'HTML 없음']
    ws = sheet(wb, '요약', ['종류', '케이스', *names], [[f'{k}. {n}', sum(v for (a, b), v in cnt.items() if a == k), *[cnt.get((k, r), 0) for r in names]] for k, n in KN.items()] + [['합계', sum(cnt.values()), *[sum(v for (a, b), v in cnt.items() if b == r) for r in names]]], [16, 10] + [11] * 8, filt=False)
    done = [x for x in X.values() if x['at']]
    dif = sum(int(x['diff'] or 0) for x in X.values())
    extra_rows = [[], ['실행 DB', ', '.join(dbs)], ['실행 구간', (min(x['at'] for x in done) + ' ~ ' + max(x['at'] for x in done)) if done else '-'], ['증빙 HTML', ', '.join(f"{m['file']}({m['at']})" for m in metas)], ['원복 차이 합계', dif], ['원복 전 케이스', sum(1 for x in X.values() if x['restat'] == '원복 전')], ['사내와 판정이 다른 케이스', sum(1 for x in X.values() if ihres(x['inhouse']) in ('PASS', 'FAIL') and x['result'] in ('PASS', 'FAIL') and x['result'] != ihres(x['inhouse']))], [],
                  ['PASS', '기대대로 동작'], ['FAIL', '기대와 다름'], ['NODATA', '시험할 자료가 없거나 실행 시각이 아님(데이터 변경 없음)'], ['SRCDIFF', 'SP 원문이 시험 작성 때와 다름'], ['ABORT', '시험 쿼리 오류(원복됨)'], ['미실행', '실행하지 않음']]
    for r in extra_rows:
        ws.append(r)
        for c in ws[ws.max_row]:
            c.font = Font(name='맑은 고딕', size=9, bold=c.column == 1); c.alignment = Alignment(vertical='top')
    # 종류별
    head = ['No', '번호', '묶음', 'SP', '내용', '조건(원문 줄)', '데이터 변경', '기대 결과', '판정', '실행 시각', '배치 예외', 'OUT 메시지', '확인 건수', '불일치', '확인 결과', '원복 차이', '원복 시각', '사내 결과(2026-11-30)', 'PASS 가 아닌 사유']
    for k, n in KN.items():
        d = []
        for i in [i for i in ids if i in X and X[i]['kind'] == k]:
            x = X[i]; f = x['info']
            d.append([len(d) + 1, i, gname.get(grp.get(i), grp.get(i, '')), f.get('SP'), x['title'], f.get('조건(원문 줄)'), f.get('데이터 변경'), f.get('기대 결과'), x['result'], f.get('실행', x['at']), f.get('배치 예외'), f.get('OUT 메시지'), len(x['checks']), sum(1 for c in x['checks'] if c[3] == 'FAIL'),
                      '\n'.join(f"[{c[3]}] {c[0]} / 기대 {c[1]} / 결과 {c[2]}" for c in x['checks']), int(x['diff']) if x['diff'].isdigit() else x['diff'], x['restat'], x['inhouse'], '' if x['result'] == 'PASS' else why(x)])
        sheet(wb, f'{k}.{n}', head, d, [5, 12, 16, 30, 34, 34, 34, 34, 10, 20, 34, 24, 8, 8, 70, 8, 10, 18, 40], rescol=(9,))
    tr = lambda k: [i for i in ids if i in X and k(X[i])]
    sheet(wb, 'PASS 아님', ['종류', '번호', '내용', '판정', '사유', '사내 결과(2026-11-30)'], [[f"{X[i]['kind']}. {KN[X[i]['kind']]}", i, X[i]['title'], X[i]['result'], why(X[i]), X[i]['inhouse']] for i in tr(lambda x: x['result'] != 'PASS')] + [[f'{kind[i]}. {KN[kind[i]]}', i, '', 'HTML 없음', '받은 HTML 에 없음', ''] for i in miss], [12, 12, 46, 12, 80, 40], rescol=(4,))
    sheet(wb, '실행 순서', ['번호', '순번', '시각', '구분', '문장', '결과'], [[i, n, *s] for i in tr(lambda x: 1) for n, s in enumerate(X[i]['steps'], 1)], [12, 6, 10, 12, 100, 50])
    sheet(wb, '확인 항목', ['번호', '순번', '확인 항목', '기대', '결과', '판정'], [[i, n, *c] for i in tr(lambda x: 1) for n, c in enumerate(X[i]['checks'], 1)], [12, 6, 50, 40, 70, 8], rescol=(6,))
    sheet(wb, '배치 로그', ['번호', '시각', '프로그램', '구분', '내용'], [[i, *l] for i in tr(lambda x: 1) for l in X[i]['logs']], [12, 10, 40, 10, 110])
    sheet(wb, '원복', ['번호', '테이블', '백업 건수', '원복 뒤 차이'], [[i, r[0], int(r[1]) if r[1].isdigit() else r[1], int(r[2]) if r[2].isdigit() else r[2]] for i in tr(lambda x: 1) for r in X[i]['rest']], [12, 46, 12, 14])
    dst = dst or os.path.join(src, 'SSP_BATCH_VALIDATION_증빙_%s.xlsx' % (dbs[0] or 'DB'))
    try:
        wb.save(dst)
    except PermissionError:
        dst = dst[:-5] + '_2.xlsx'; wb.save(dst)
    print('저장', dst); print('DB', dbs, 'HTML', len(fs), '케이스', len(X), '/', len(grp), 'HTML 에 없음', len(miss), '판정', dict(collections.Counter(x['result'] for x in X.values())), '원복 차이', dif)
    got = {m['kind'] for m in metas}
    for k in KN:
        if k not in got:
            print(f'[확인] {k}. {KN[k]} 증빙 HTML 이 없음')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else os.getcwd(), sys.argv[2] if len(sys.argv) > 2 else None))
