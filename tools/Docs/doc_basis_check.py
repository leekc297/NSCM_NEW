# -*- coding: utf-8 -*-
r"""
doc_basis_check: 사용자 매뉴얼 캡처와 화면설계서의 기준 검사(2026-12-16 사용자 지적)

  사용자 지적: 'VMA 에서 사용자 매뉴얼, 화면설계서를 생성하였는데, 화면 캡처는 조회 전 상태로 캡처를 진행하고,
              화면 설계서는 TO-BE 기준이 아닌 AS-IS 항목이 보이는 오류가 발생'. 재발 방지 규칙 10_RULES_KEEP.md H25.
  실측(12:5x): Doc/UserManual/SSP/_capture_src/_capture_log.csv 24행, SCP 61행, 합계 85행에 grid_rows 칸 없음(조회하지 않고 찍음)

  python tools/Docs/doc_basis_check.py capture <_capture_log.csv>          # 조회 뒤 캡처인가
  python tools/Docs/doc_basis_check.py design  <화면ID> <파일...>            # 설계서(xlsx, json, md)에 AS-IS 컨트롤 이름, AS-IS 소스 경로가 나오는가
  python tools/Docs/doc_basis_check.py selftest
  종료코드 0 = 통과, 3 = 고칠 것 있음, 2 = 입력 오류

  capture 판정(행마다)
    - grid_rows 칸이 없는 기록 = 조회 전 캡처(manual_capture.js --search 없이 찍음)
    - result OK 인데 grid_rows 빈칸 = 조회 결과 미기록
    - grid_rows 0 이고 message 빈칸 = 조회했는데 0건이고 사유 없음(조회 조건을 바꿔 다시 찍거나 0건 사유 기록)
  design 판정
    - Doc/asisfacts/controls.csv 의 그 화면 AS-IS 컨트롤 이름(cbo, txt, chk 같은 WinForms 접두어 이름)이 문서 글에 나옴
    - AS-IS 소스 흔적(.Designer.cs, .UIL\, 06.UIL, FoxDataRequest, 화면 클래스 이름 <ID>_<이름>)이 문서 글에 나옴
    - AS-IS 대조 칸(시트 이름, 머리글에 AS-IS 가 들어간 칸)은 검사하지 않음. 설계 본문은 TO-BE 이름만 씀
    - 그 화면 TO-BE 프로시저 파라미터 이름(Doc/tobefacts/db/proc_params.csv)은 AS-IS 컨트롤 이름과 같아도 세지 않음(2026-12-16)
"""
import csv, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
CTRL_RE = re.compile(r'^(?:cbo|cmb|txt|chk|btn|grd|grid|lbl|dtp|rdo|rb|fp|spr|usr|pnl|tab|split|num|lst|ug|uc|ultra|dt|cal|lv|tv|mtb|ckb|cb)[A-Z0-9_]\w{1,}$')
TRACE_RE = re.compile(r'\.Designer\.cs|\.UIL\\|06\.UIL|FoxDataRequest|GSCM\.\w+\.Forms', re.I)
ASIS_HDR = re.compile(r'AS-?IS', re.I)


def read_csv(p):
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def check_capture(path):
    rows = read_csv(path)
    if not rows:
        return [{'row': 0, 'screen': '', 'why': '기록 0행'}]
    cols = set(rows[0].keys())
    bad = []
    for i, r in enumerate(rows, 2):
        sid = (r.get('screen_id') or '').strip()
        if 'grid_rows' not in cols:
            bad.append({'row': i, 'screen': sid, 'why': '조회 전 캡처(기록에 grid_rows 칸 없음, --search 없이 찍음)'})
            continue
        res = (r.get('result') or '').strip().upper()
        g = (r.get('grid_rows') or '').strip()
        msg = (r.get('message') or '').strip()
        if res == 'OK' and g == '':
            bad.append({'row': i, 'screen': sid, 'why': '조회 결과 행 수 미기록'})
        elif g in ('0', '0.0') and not msg:
            bad.append({'row': i, 'screen': sid, 'why': '조회 0건, 사유 없음(조건을 바꿔 다시 찍거나 0건 사유 기록)'})
    return bad


def asis_names(sid, controls_csv=None):
    p = controls_csv or os.path.join(ROOT, 'Doc', 'asisfacts', 'controls.csv')
    names, classes = set(), set()
    if not os.path.isfile(p):
        return names, classes
    for r in read_csv(p):
        if (r.get('screen_id') or '') != sid:
            continue
        n = (r.get('name') or '').strip()
        if CTRL_RE.match(n):
            names.add(n)
        c = (r.get('class') or '').strip()
        if c.startswith(sid + '_'):
            classes.add(c)
    return names, classes


def doc_texts(path):
    """(위치, 글) 목록. AS-IS 대조 시트, 칸은 뺌"""
    out = []
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.xlsx', '.xlsm'):
        import openpyxl
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
        for ws in wb.worksheets:
            if ASIS_HDR.search(ws.title or ''):
                continue
            skip_cols = set()
            for ri, row in enumerate(ws.iter_rows(values_only=True), 1):
                for ci, v in enumerate(row, 1):
                    if v is None:
                        continue
                    s = str(v)
                    if ri <= 10 and ASIS_HDR.search(s) and len(s) <= 30:
                        skip_cols.add(ci)
                        continue
                    if ci in skip_cols:
                        continue
                    out.append((f'{ws.title}!R{ri}C{ci}', s))
        wb.close()
    elif ext == '.json':
        def walk(o, k):
            if isinstance(o, dict):
                for kk, vv in o.items():
                    if ASIS_HDR.search(str(kk)):
                        continue
                    walk(vv, f'{k}.{kk}')
            elif isinstance(o, list):
                for i, vv in enumerate(o):
                    walk(vv, f'{k}[{i}]')
            elif o is not None:
                out.append((k, str(o)))
        with open(path, encoding='utf-8') as f:
            walk(json.load(f), '$')
    else:
        with open(path, encoding='utf-8', errors='ignore') as f:
            for i, ln in enumerate(f, 1):
                out.append((f'L{i}', ln.rstrip('\n')))
    return out


def tobe_params(sid, params_csv=None):
    """그 화면 TO-BE 프로시저(PKG_<ID>.*, <ID>_*) 파라미터 이름. 2026-12-16 SCP0009 등 5건: chkAll, chkCellQty 가
    사내 프로시저 파라미터 이름이면서 AS-IS 체크박스 이름과 같아 설계서 SP 시트가 걸림 → 파라미터 이름은 AS-IS 이름으로 세지 않음"""
    p = params_csv or os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'proc_params.csv')
    if not os.path.isfile(p):
        return set()
    pre = ('PKG_' + sid + '.').upper(), (sid + '_').upper()
    return {(r.get('col_nm') or '').strip() for r in read_csv(p) if (r.get('proc') or '').upper().startswith(pre)} - {''}


def check_design(sid, paths, controls_csv=None, params_csv=None):
    names, classes = asis_names(sid, controls_csv)
    names -= tobe_params(sid, params_csv)
    tok = re.compile(r'[A-Za-z_][A-Za-z0-9_]*')
    bad = []
    for p in paths:
        for where, s in doc_texts(p):
            hit = sorted({t for t in tok.findall(s) if t in names or t in classes})
            if TRACE_RE.search(s):
                hit.append(TRACE_RE.search(s).group(0))
            if hit:
                bad.append({'file': os.path.relpath(p, ROOT).replace('\\', '/'), 'at': where, 'asis': ', '.join(hit[:5]), 'text': s[:120]})
    return bad, len(names)


def selftest():
    import tempfile
    ok = True
    def chk(n, c, x=''):
        nonlocal ok
        print('PASS' if c else 'FAIL', n, '' if c else x)
        ok = ok and c
    d = tempfile.mkdtemp(prefix='dbc-')
    p1 = os.path.join(d, 'a.csv')
    with open(p1, 'w', encoding='utf-8-sig', newline='') as f:
        f.write('"screen_id","result","sec","api_errors","title_text"\n"SSP0014","OK","5.2","0","x"\n')
    chk('grid_rows 칸 없는 기록 = 조회 전 캡처', len(check_capture(p1)) == 1 and '조회 전' in check_capture(p1)[0]['why'])
    p2 = os.path.join(d, 'b.csv')
    with open(p2, 'w', encoding='utf-8-sig', newline='') as f:
        f.write('screen_id,result,sec,api_errors,grid_rows,message,title_text\nA1,OK,1,0,12,,x\nA2,OK,1,0,,,x\nA3,OK,1,0,0,,x\nA4,OK,1,0,0,조회 결과 없음(조건 기본값),x\n')
    b = check_capture(p2)
    chk('행 있음 통과, 빈칸, 0건 사유 없음만 걸림', [x['screen'] for x in b] == ['A2', 'A3'], b)
    cc = os.path.join(d, 'controls.csv')
    with open(cc, 'w', encoding='utf-8-sig', newline='') as f:
        f.write('file,screen_id,class,name,type,parent,line\nx,ZZ0001,ZZ0001_Main,cboDivision,ComboBox,this,1\nx,ZZ0001,ZZ0001_Main,components,Container,,2\nx,ZZ0002,ZZ0002_Main,txtOther,TextBox,this,1\n')
    j = os.path.join(d, 'design.json')
    with open(j, 'w', encoding='utf-8') as f:
        json.dump({'conditions': [{'name': 'Div', 'source': 'cboDivision'}, {'name': 'Team'}], 'asis_ref': {'x': 'cboDivision'}, 'note': 'txtOther components'}, f, ensure_ascii=False)
    bad, n = check_design('ZZ0001', [j], cc)
    chk('설계 본문 AS-IS 컨트롤 이름 1건(AS-IS 대조 키, 다른 화면 이름, 일반 이름 제외)', n == 1 and len(bad) == 1 and bad[0]['asis'] == 'cboDivision', bad)
    m = os.path.join(d, 'd.md')
    with open(m, 'w', encoding='utf-8') as f:
        f.write('조회 조건 Div\n원천 06.UIL\\GSCM.SSP.Forms.UIL\\Plan\\ZZ0001_Main.Designer.cs\n')
    bad, _ = check_design('ZZ0001', [m], cc)
    chk('AS-IS 소스 경로, 화면 클래스 이름 걸림', len(bad) == 1 and 'ZZ0001_Main' in bad[0]['asis'], bad)
    try:
        import openpyxl
        x = os.path.join(d, 'e.xlsx')
        wb = openpyxl.Workbook(); ws = wb.active; ws.title = '조회조건'
        ws.append(['항목', '설명', 'AS-IS 컨트롤']); ws.append(['Div', 'Division 콤보', 'cboDivision']); ws.append(['Team', 'cboDivision 다음', ''])
        ws2 = wb.create_sheet('AS-IS 대조'); ws2.append(['cboDivision'])
        wb.save(x)
        bad, _ = check_design('ZZ0001', [x], cc)
        chk('xlsx: AS-IS 머리글 칸, AS-IS 시트 제외하고 본문 1건', len(bad) == 1 and bad[0]['at'] == '조회조건!R3C2', bad)
    except ImportError:
        chk('openpyxl 있음', False)
    pp = os.path.join(d, 'proc_params.csv')
    with open(pp, 'w', encoding='utf-8-sig', newline='') as f:
        f.write('proc,col_nm,data_tp_cd,col_tp_cd,sort_ord\nPKG_ZZ0001.P_ZZ0001_GET_X,cboDivision,VARCHAR,IN,1\nPKG_ZZ0002.P_ZZ0002_GET_Y,txtOther,VARCHAR,IN,1\n')
    m2 = os.path.join(d, 'f.md')
    with open(m2, 'w', encoding='utf-8') as f:
        f.write('SP 입력 파라미터 cboDivision, divisionId\n')
    bad, n = check_design('ZZ0001', [m2], cc, pp)
    chk('그 화면 TO-BE 프로시저 파라미터 이름은 AS-IS 이름으로 세지 않음', n == 0 and not bad, bad)
    print('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


def main(argv):
    if len(argv) < 2:
        print(__doc__); return 2
    cmd = argv[1]
    if cmd == 'selftest':
        return selftest()
    if cmd == 'capture' and len(argv) >= 3:
        total = 0; bad_all = []
        for p in argv[2:]:
            for f in glob.glob(p) or [p]:
                if not os.path.isfile(f):
                    print(f'[입력 오류] 파일 없음: {f}'); return 2
                total += len(read_csv(f)); bad_all += [dict(b, file=f) for b in check_capture(f)]
        for b in bad_all:
            print(f"[조회 전 캡처] {b['file']} {b['row']}행 {b['screen']}: {b['why']}")
        print(f'캡처 기록 {total}행, 고칠 것 {len(bad_all)}행')
        return 3 if bad_all else 0
    if cmd == 'design' and len(argv) >= 4:
        sid = argv[2]; files = [f for p in argv[3:] for f in (glob.glob(p) or [p])]
        miss = [f for f in files if not os.path.isfile(f)]
        if miss:
            print(f'[입력 오류] 파일 없음: {miss[0]}'); return 2
        bad, n = check_design(sid, files)
        for b in bad[:200]:
            print(f"[AS-IS 항목] {b['file']} {b['at']}: {b['asis']} | {b['text']}")
        print(f'{sid} AS-IS 컨트롤 이름 {n}개 대조, 문서 {len(files)}개, 고칠 것 {len(bad)}곳')
        return 3 if bad else 0
    print(__doc__); return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv))
