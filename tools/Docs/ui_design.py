# -*- coding: utf-8 -*-
r"""
ui_design: 화면별 분석서, UI 설계서 Excel 생성 (VMW 업무 'UI 설계서', 2026-11-30 사용자 지시)

  사용자 지시: AS-IS 파싱과 분석 내역으로 분석서를 만들고, 사용자 매뉴얼에 쓴 UI 캡처를 넣은 UI 설계서를 완성. 화면 여러 개를 VMW 에서 일괄 작업.

  python tools/Docs/ui_design.py prep  <ID>                 # AS-IS, TO-BE 사실 수집(사내 DB 배선과 프로시저 본문), 캡처 확보 → Doc/UIDesign/<ID>/facts, plan.json
  python tools/Docs/ui_design.py check <ID> --part analysis # 분석 내용 검사(빠진 항목 0, 문장 규칙). 종료코드 3 = 고칠 것 있음
  python tools/Docs/ui_design.py check <ID> --part design   # 설계 내용 검사
  python tools/Docs/ui_design.py build <ID> --part analysis # Doc/화면분석서/<ID>_<이름>_분석서_v<N>.0.xlsx
  python tools/Docs/ui_design.py build <ID> --part design   # Doc/화면설계서/<ID>_<이름>_UI설계서_v<N>.0.xlsx
  python tools/Docs/ui_design.py selftest

  내용(content/*.json)은 AI 가 tools/Docs/ui_design_analysis.md, ui_design_design.md 기준으로 쓴다. 표(그리드 컬럼, 버튼 권한, 배선, 메시지 문구)는 사실 파일에서 그대로 만든다.
  캡처 = Doc/UserManual/<모듈>/captures/<ID>*.png(사용자 매뉴얼에 쓴 그림) → 없으면 업무 입력의 캡처 파일(PPTX, DOCX, ZIP, 그림). 둘 다 없으면 준비 단계에서 멈춘다.
  시험용: 환경 변수 UIDESIGN_DIR(작업 폴더), UIDESIGN_OUT(결과 폴더)
"""
import argparse, csv, datetime, filecmp, glob, hashlib, json, os, re, shutil, subprocess, sys, time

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
sys.path[:0] = [HERE, os.path.join(TOOLS, 'DbConn'), os.path.join(TOOLS, 'Harness', 'verify')]
csv.field_size_limit(10 ** 9)
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding='utf-8')
    except Exception:
        pass
META_MAX_H = 12   # TO-BE 메타 사용 가능 시간(tools/Harness/verify/prereq.py 와 같은 기준)
ID_RX = re.compile(r'^[A-Z]{2,4}\d{4}[A-Z]?(_\d{2})?$')
STATUS = ('동일', '방식 변경', '제외', '미구현', '미확인')
EDIT_KO = {'S': '조회', 'M': '필수 입력', 'O': '선택 입력', 'IM': '신규 행만 필수 입력', 'IO': '신규 행만 선택 입력'}
INPUT_CTRL = (('DateRange', '기간'), ('DatePicker', '날짜'), ('DateTime', '날짜'), ('CheckedList', '다중 선택'), ('CheckedCombo', '다중 선택'), ('Combo', '콤보'), ('CheckBox', '체크박스'),
              ('Radio', '선택 버튼'), ('MultiLine', '여러 줄 입력'), ('TextBox', '입력칸'), ('TextEdit', '입력칸'), ('UsrText', '입력칸'), ('Button', '버튼'), ('Spread', '그리드'), ('NumericUpDown', '숫자 입력'))
LINE_REF = re.compile(r'(?<![A-Za-z0-9_])L\d{2,}(?![A-Za-z0-9_])|\.(?:cs|tsx?|sql):\d+')


def out(*a):
    print(*a, flush=True)


def wdir(sid):
    return os.path.join(os.environ.get('UIDESIGN_DIR') or os.path.join(ROOT, 'Doc', 'UIDesign'), sid)


def rel(p):
    try:
        return os.path.relpath(p, ROOT).replace('\\', '/')
    except ValueError:
        return p.replace('\\', '/')


def rj(f, d=None):
    try:
        with open(f, encoding='utf-8-sig') as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return d


def wj(f, o):
    os.makedirs(os.path.dirname(f), exist_ok=True)
    with open(f, 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(o, fh, ensure_ascii=False, indent=1)


def rcsv(f):
    if not os.path.exists(f):
        return []
    with open(f, encoding='utf-8-sig', newline='') as fh:
        return list(csv.DictReader(fh))


def wcsv(f, rows, cols):
    os.makedirs(os.path.dirname(f), exist_ok=True)
    with open(f, 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader(); w.writerows(rows)


def read_text(f):
    try:
        with open(f, encoding='utf-8-sig', errors='replace') as fh:
            return fh.read()
    except OSError:
        return ''


def db(name):
    return rcsv(os.path.join(ROOT, 'Doc', 'tobefacts', 'db', name))


# ───────────────────────── 준비 ─────────────────────────
def asis_id_of(sid):
    """TO-BE 화면 → (AS-IS 화면 ID, 근거). AS-IS 대응이 없으면 ('', 사유)"""
    pack = lambda x: bool(x) and os.path.exists(os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', x, 'controls.csv'))
    sp = split_rule(sid) or {}
    if sp.get('asis_id'):  # 2026-11-30 SYS0016: map_screen 은 옛 번호(Code)라 사용자가 정한 AS-IS 를 먼저 씀
        return sp['asis_id'].upper(), '연결 규칙 ui_design_split.csv'
    for r in rcsv(os.path.join(TOOLS, 'Harness', 'rules', 'map_screen.csv')):
        if (r.get('tobe_id') or '').upper() == sid and r.get('asis_id'):
            if r['asis_id'].strip() == '신규':  # 2026-12-03 SYS0022: asis_id 칸에 '신규'를 적은 행은 AS-IS 대응 화면 없음
                return '', 'AS-IS 대응 화면 없음(신규 화면)'
            if r['asis_id'].upper() == sid and not pack(sid):  # 2026-11-30 SYS0001: 신규 화면은 AS-IS ID 를 TO-BE ID 로 적어 둠. AS-IS 로 보면 파서 전체 실행이 돎
                return '', 'AS-IS 대응 화면 없음(신규 화면)' if r.get('stage') == '신규' or '신규' in ','.join(str(v) for v in r.values()) else 'AS-IS 분석 자료 없음'
            mid = (sp.get('meta_id') or sid).upper(); menus = {m['mnu_id'].upper(): m.get('mnu_desc') or '' for m in db('menu.csv')}; nm = menus.get(mid)
            key = lambda s: re.sub(r'\W', '', s or '').upper()
            if nm is None or key(nm) != key(r.get('title')):  # R310: 대응표와 사내 메뉴가 어긋나면 알리기만 하고 연결 값은 바꾸지 않음
                out(f'[확인 목록] {sid} 화면 대응표 명칭 {r.get("title") or "-"}, 사내 메뉴 {mid} {("명칭 " + (nm or "-")) if nm is not None else "없음" if menus else "자료 없음(menu.csv)"}. AS-IS {r["asis_id"].upper()} 연결 확인 필요. 연결은 ui_design_split.csv asis_id 로 정함')
            return r['asis_id'].upper(), '화면 대응표 map_screen.csv'
    for r in rcsv(os.path.join(ROOT, 'Doc', 'recon', '대사표_화면.csv')):
        if (r.get('tobe_id') or '').upper() == sid and r.get('asis_id') and 'ToBe신규' not in (r.get('status') or ''):
            a = r['asis_id'].upper()
            if pack(a):
                return a, '대조표 화면'
    if pack(sid):
        return sid, '같은 화면 ID'
    return '', 'AS-IS 대응 화면 없음'


def run(cmd, timeout):
    try:
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)
        return r.returncode, ((r.stdout or '') + (r.stderr or '')).strip()
    except (OSError, subprocess.SubprocessError) as ex:
        return 99, str(ex)[:300]


def refresh_sources(sid, asis):
    """파싱과 메타를 최신으로. AS-IS 대응이 있으면 문서 사전 준비(prereq.py --docs), 없으면 TO-BE 메타만"""
    if asis:
        rc, ev = run([sys.executable, os.path.join(TOOLS, 'Harness', 'verify', 'prereq.py'), sid, '--docs', '--asis', asis], 7200)
        out(ev[-1500:])
        if rc or re.search(r'(?m)^\[ERROR\] TO-BE', ev):  # AS-IS DB 접속 오류는 문서에 쓰지 않으므로 넘어감. 사내 DB 는 뒤에서 직접 접속
            raise SystemExit(f'[FAIL] 문서 사전 준비 실패(종료코드 {rc}). 위 [FAIL], [ERROR] 항목 확인')
    else:
        f = os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'menu.csv')
        if not os.path.exists(f) or (time.time() - os.path.getmtime(f)) / 3600 > META_MAX_H:
            rc, ev = run([sys.executable, os.path.join(TOOLS, 'DbConn', 'export_tobe_meta.py')], 1800)
            if rc:
                raise SystemExit(f'[FAIL] TO-BE 메타 조회 실패(종료코드 {rc}): {ev[-300:]}')


def menu_of(sid):
    rows = {r['mnu_id']: r for r in db('menu.csv')}
    cur = next((r for k, r in rows.items() if k.upper() == sid), None)
    name = (cur or {}).get('mnu_desc') or ''
    path, seen, r = [], set(), cur
    while r and r['mnu_id'] not in seen:
        seen.add(r['mnu_id']); path.insert(0, r.get('mnu_desc') or r['mnu_id']); r = rows.get(r.get('uppr_mnu_id'))
    return name, ' > '.join(path), (cur or {}).get('route_path') or ''


def page_root(files):
    """화면 파일 경로의 features/<영역>/src/pages/<화면> 폴더. 대조표 파일이 없는 화면(SYS0020 sms-setup)의 소스 폴더"""
    return next((m.group(1) for m in (re.match(r'(.*/pages/[^/]+)/', f.replace(os.sep, '/')) for f in files) if m), '')


_SCR_IDX = {}


def indexed_screen_dir(mid, base=None):
    """Doc/tobefacts/screens/<mid> 경로. 폴더가 있는데 screens/_index.csv screen_dir 에 없으면 '' 반환과 '인덱스에 없음' 경고.
    메뉴ID가 바뀐 뒤 남은 옛 폴더를 지금 사실로 읽지 않음(2026-12-03 SCP0015). 인덱스 파일이 없으면 거르지 않음"""
    base = base or os.path.join(ROOT, 'Doc', 'tobefacts', 'screens')
    d = os.path.join(base, mid) if mid else ''
    if not d or not os.path.isdir(d): return d
    if base not in _SCR_IDX:
        try:
            with open(os.path.join(base, '_index.csv'), encoding='utf-8-sig') as f:
                _SCR_IDX[base] = {r['screen_dir'].replace('\\', '/').split('/', 1)[-1] for r in csv.DictReader(f) if r.get('screen_dir')}
        except OSError: _SCR_IDX[base] = None
    idx = _SCR_IDX[base]
    if idx is None or mid in idx: return d
    print(f'[경고] {mid} 인덱스에 없음: tobefacts 화면 폴더가 screens/_index.csv 에 없어 읽지 않음({d})', file=sys.stderr)
    return ''


def tobe_dir_of(sid, asis):
    for x in (sid, asis):
        d = indexed_screen_dir(x) if x else ''
        if d and os.path.exists(os.path.join(d, 'files.csv')):
            return d
    return ''


def find_captures(sid, d, inp):
    """사용자 매뉴얼 캡처 → 업무 입력 캡처 파일. 반환 [{file, from, size}]"""
    cd = os.path.join(d, 'captures')
    got = []
    cid = ((split_rule(sid) or {}).get('capture_id') or sid).upper()  # capture_id = 캡처만 다른 화면 ID 로 저장된 화면(SYS0016 = SYS0018)
    cand = [f for f in glob.glob(os.path.join(ROOT, 'Doc', 'UserManual', '*', 'captures', cid + '*.*')) if re.fullmatch(re.escape(cid) + r'(_\d)?\.(png|jpe?g)', os.path.basename(f), re.I) and not os.path.basename(os.path.dirname(os.path.dirname(f))).startswith('_')]
    by = {}
    for f in cand:  # 같은 화면이 여러 매뉴얼에 있으면 화면 번호 앞글자 모듈이 아니라 최근 파일 묶음 1개만
        by.setdefault(os.path.dirname(f), []).append(f)
    if by:
        src = max(by, key=lambda k: max(os.path.getmtime(x) for x in by[k]))
        os.makedirs(cd, exist_ok=True)
        for f in sorted(by[src]):
            fn = sid + os.path.basename(f)[len(cid):]; shutil.copy2(f, os.path.join(cd, fn)); got.append({'file': 'captures/' + fn, 'from': rel(f)})
    if not got:
        caps = inp.get('captures') or []
        caps = [caps] if isinstance(caps, str) else caps
        name = menu_of(sid)[0]
        if caps:
            import user_manual as UM
        for c in caps:
            if not os.path.exists(c):
                raise SystemExit(f'[FAIL] 캡처 파일 없음: {c}')
            cap = UM.load_captures(c)
            s, how = UM.match_capture(cap, {'id': sid, 'name': name, 'en': name, 'ko': ''})
            if s and '제목 다름' not in how:
                os.makedirs(cd, exist_ok=True)
                for k, (blob, ext, _w, _h) in enumerate(s['pics'][:4], 1):
                    fn = f'{sid}{"" if k == 1 else "_" + str(k)}.{ext}'
                    with open(os.path.join(cd, fn), 'wb') as fh:
                        fh.write(blob)
                    got.append({'file': 'captures/' + fn, 'from': f'{os.path.basename(c)} {how}'})
                break
    return got


def ctrl_ko(tp):
    for k, v in INPUT_CTRL:
        if k.lower() in str(tp or '').lower():
            return v
    return ''


def asis_items(asis):
    """AS-IS 항목(설계에 빠지면 안 되는 것): 입력 요소 C, 동작 E, 툴바 버튼 B, 호출 S, 팝업 P, 메시지 M, 잠금 규칙 L"""
    if not asis:
        return []
    from asis_variant import is_main
    pk = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', asis)
    R = lambda n: [r for r in rcsv(os.path.join(pk, n)) if is_main(r, pk)]
    items = []

    def add(kind, key, name, detail, ref):
        items.append({'id': f'A{kind}{sum(1 for x in items if x["kind"] == kind) + 1:03d}', 'kind': kind, 'key': key, 'name': name, 'detail': re.sub(r'\s+', ' ', str(detail))[:400], 'ref': ref})
    seen = set()
    for r in R('controls.csv'):
        k = ctrl_ko(r.get('type')); key = (r.get('class'), r.get('name'))
        if k and r.get('name') and key not in seen:
            seen.add(key); add('C', r['name'], f'{r["class"]}.{r["name"]}', k, f'{r["class"]}:{r.get("line", "")}')
    seen = set()
    for r in R('events.csv'):
        key = (r.get('class'), r.get('target'), r.get('event'), r.get('handler'))
        if (r.get('op') or '+=') == '+=' and key not in seen:
            seen.add(key); add('E', r.get('handler') or '', f'{r["class"]}.{str(r.get("target") or "").replace("this.", "")} {r.get("event")}', f'처리 함수 {r.get("handler")}', f'{r["class"]}.{r.get("member")}:{r.get("line", "")}')
    seen = set()
    for r in R('endpoints.csv'):
        key = r.get('candidate') or r.get('key')
        if key and key not in seen and (r.get('status') or '') != 'COMMENTED':
            seen.add(key); add('S', key, key, (r.get('sp_or_sql') or '') + ' ' + (r.get('objects') or ''), f'{r.get("class")}.{r.get("member")}:{r.get("line", "")}')
    main_cls = {r.get('class') for r in R('controls.csv')} | {r.get('class') for r in R('members.csv')}
    acts = [r for r in rcsv(os.path.join(pk, 'actions.csv')) if r.get('class') in main_cls]
    seen = set()  # 툴바 버튼(FindButton, SaveButton 등)은 events.csv 에 없고 진입점 목록에만 있음
    for r in rcsv(os.path.join(pk, 'actions_summary.csv')):
        key = (r.get('class'), r.get('entry'))
        if r.get('entry_kind') in ('button', 'override') and r.get('entry') != 'Dispose' and r.get('class') in main_cls and key not in seen:
            seen.add(key); add('B', r['entry'], f'{r["class"]}.{r["entry"]}', r.get('by_kind') or '', f'{r["class"]}.{r.get("handler")}')
    seen = set()
    for r in acts:
        m = re.match(r'new\s+([\w.]+)', r.get('target') or '')
        if r.get('kind') == 'POPUP' and m:
            cls = m.group(1).split('.')[-1]
            if cls not in seen and not re.search(r'ProgressForm|OpenFileDialog|SaveFileDialog|FolderBrowser', cls):
                seen.add(cls); add('P', cls, cls, r.get('guard') or '', f'{r["class"]}.{r["method"]}:{r["line"]}')
    grp = {}
    for r in acts:
        if r.get('kind') == 'MESSAGE':
            for code in re.findall(r'(MSG\d{4,6})', (r.get('value') or '') + (r.get('raw') or '')):
                grp.setdefault((r['class'], r['method'], code), r)
    for (c, m, code), r in grp.items():
        add('M', code, f'{c}.{m} {code}', r.get('guard') or '', f'{c}.{m}:{r["line"]}')
    grp = {}  # 잠금 규칙. lock_rules.csv 는 CheckList 측정 때만 생기므로 actions.csv 를 씀
    for r in acts:
        if r.get('kind') == 'GRID_LOCK':
            grp.setdefault((r['class'], r['method'], r['raw']), r)
    for (c, m, raw), r in grp.items():
        add('L', f'{m}.{(r.get("target") or "").split(".")[-1]}', f'{c}.{m} {raw[:80]}', r.get('guard') or '', f'{c}.{m}:{r["line"]}')
    return items


def msg_text():
    t = {}
    for r in db('msg_master.csv'):
        t.setdefault(r['msg_id'], {})[r['lang_cd']] = r['msg_nm']
    return t


def tobe_items(sid, td, wiring, procs):
    """TO-BE 항목: 배선 W, 메타 버튼 B, 그리드 시트 G, 메시지 M, 동작 E, 팝업 P, 프로시저 검증 R"""
    items = []

    def add(kind, key, name, detail, ref=''):
        items.append({'id': f'T{kind}{sum(1 for x in items if x["kind"] == kind) + 1:03d}', 'kind': kind, 'key': key, 'name': name, 'detail': re.sub(r'\s+', ' ', str(detail))[:400], 'ref': ref})
    for w in wiring:
        if w['proc']:
            add('W', f'{w["sheet"]}/{w["btn"]}', f'{w["sheet"]}/{w["btn"]}', w['proc'])
    for r in sorted((r for r in db('proc_meta.csv') if r['menu_id'].upper() == sid and (r.get('use_yn') or 'Y') == 'Y'), key=lambda r: (r['sheet'], r['btn'])):
        add('B', f'{r["sheet"]}/{r["btn"]}', f'{r["sheet"]}/{r["btn"]}', r.get('proc') or '프로그램 없음')
    sh = {}
    for r in db('sheet_columns.csv'):
        if r['program_id'].upper() == sid and (r.get('valid_yn') or 'Y') != 'N':
            sh.setdefault(r['sheet_name'], []).append(r)
    for s, rows in sh.items():
        add('G', s, s, f'컬럼 {len(rows)}개')
    mt = msg_text(); seen = {}
    test = lambda f: bool(re.search(r'\.test\.|__tests__|\.spec\.', f or ''))
    for r in rcsv(os.path.join(td, 'messages.csv')):
        c = r.get('code') or ''
        if re.match(r'MSG\d+', c) and not test(r['file']):
            seen.setdefault(c, []).append(f'{os.path.basename(r["file"])}:{r["line"]} {r["in_function"]}')
    for c, refs in seen.items():
        add('M', c, c, (mt.get(c) or {}).get('KO') or (mt.get(c) or {}).get('EN') or '문구 미등록', ' | '.join(refs[:4]))
    ek = set()
    for r in rcsv(os.path.join(td, 'events.csv')):
        key = (r['file'], r['in_function'], r['element'], r['event'], r['handler'])
        if key not in ek and not test(r['file']):
            ek.add(key); add('E', r['handler'], f'{os.path.basename(r["file"])} {r["in_function"]} {r["element"]}.{r["event"]}', r['handler'], f'{r["file"]}:{r["line"]}')
    for r in rcsv(os.path.join(td, 'files.csv')):  # TO-BE 파싱이 놓치는 동작: 그리드 더블클릭 속성, 단축키 버튼
        f = r['file'].replace('\\', '/')
        if not f.endswith('.tsx') or test(f):
            continue
        src = re.sub(r'(?s)/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), read_text(os.path.join(ROOT, 'nscm-fe', f)))
        for n, ln in enumerate(src.split('\n'), 1):
            m = re.search(r"\b(dblClick|onDoubleClick|itemDoubleClick|cellDoubleClick)\s*=\s*\{\s*([\w.]*)", ln.split('//')[0]) or re.search(r"addEventListener\(\s*'(dblclick)'\s*,\s*([\w.]*)", ln)
            if m and not any(x['kind'] == 'E' and x['ref'] == f'{r["file"]}:{n}' for x in items):
                add('E', m.group(2) or m.group(1), f'{os.path.basename(f)} {m.group(1)}', m.group(2), f'{r["file"]}:{n}')
    pk = {}
    for r in rcsv(os.path.join(td, 'files.csv')):
        b = os.path.basename(r['file'])
        if re.search(r'(Modal|Popup)\w*\.tsx$', b) and not test(r['file']):
            pk[os.path.splitext(b)[0]] = r['file']
    for r in rcsv(os.path.join(td, 'controls.csv')):
        if re.search(r'(Modal|Popup|Dialog)$', r.get('component') or '') and r['component'] not in ('CustomDialog', 'Dialog') and not test(r['file']):
            pk.setdefault(r['component'], f'{r["file"]}:{r["line"]}')
    for n, f in pk.items():
        add('P', n, n, '', f)
    for p, body in procs.items():
        b = re.sub(r'(?s)/\*.*?\*/', ' ', body); b = re.sub(r'--[^\n]*', ' ', b); done = set()
        for m in re.finditer(r"(?is)RAISE_APPLICATION_ERROR\s*\((.{0,300}?)\)\s*;", b):
            t = re.sub(r'\s+', ' ', m.group(1)).strip()
            if t not in done:
                done.add(t); add('R', f'{p}#{t[:80]}', p, t)
        for c in re.findall(r"'(MSG\d{4,6})'", b):
            if c not in done:
                done.add(c); add('R', f'{p}#{c}', p, f'{c} {(mt.get(c) or {}).get("KO") or ""}')
    return items


def screen_rule(sid):
    """VMW 화면 규칙(쓰지 않는 메뉴, 바뀐 ID). 없으면 None"""
    return next((r for r in rcsv(os.path.join(TOOLS, 'Harness', 'rules', 'vmw_screen_rules.csv')) if (r.get('id') or '').upper() == sid and r.get('rule') in ('exclude', 'alias')), None)


def stop_in_job(sid, why):
    """실행 중 VMW 작업이면 그 화면만 중지 요청(job-runner pollRequests). 실패 사건을 만들지 않고 '중지'로 끝남"""
    for f in glob.glob(os.path.join(ROOT, '.vibe', 'jobs', 'J*', 'job.json')):
        j = rj(f, {}) or {}
        if j.get('status') == 'running' and any(s.get('id') == sid and s.get('status') == 'run' for s in j.get('screens') or []):
            wj(os.path.join(ROOT, '.vibe', 'orch', 'stop_requests', f'uidesign_{sid}.json'), {'screen': sid, 'action': 'stop', 'by': '사용자', 'why': why})
            time.sleep(90)
            return


def split_rule(sid):
    """메뉴 ID 하나를 화면 2개가 같이 쓰는 경우 이 화면 것만 고르는 규칙(tools/Harness/rules/ui_design_split.csv). 없으면 None"""
    return next((r for r in rcsv(os.path.join(TOOLS, 'Harness', 'rules', 'ui_design_split.csv')) if (r.get('id') or '').upper() == sid), None)


def split_tobe(sp, d):
    """화면별 TO-BE 자료는 같은 메뉴 ID 의 폴더끼리 덮어쓰므로 전체 자료에서 이 화면 폴더(page_key) 행만 뽑아 씀"""
    dst = os.path.join(d, 'tobe_src')
    for n in ('files', 'controls', 'events', 'endpoints', 'messages', 'grid_columns', 'asis_refs', 'commented_code', 'constants'):
        rows = rcsv(os.path.join(ROOT, 'Doc', 'tobefacts', n + '.csv'))
        wcsv(os.path.join(dst, n + '.csv'), [r for r in rows if r.get('page_key') == sp['page_key']], list(rows[0].keys()) if rows else ['page_key'])
    if not rcsv(os.path.join(dst, 'files.csv')):
        raise SystemExit(f'[FAIL] TO-BE 전체 자료에 {sp["page_key"]} 파일 없음')
    return dst


def cmd_prep(sid, refresh=True):
    rule = screen_rule(sid)
    if rule:
        out(f'[제외] {sid} 대상 아님: {rule.get("reason")}' + (f'. 화면 ID 는 {rule["to"]}' if rule.get('to') else ''))
        stop_in_job(sid, f'대상 아님: {rule.get("reason")}')
        return 4
    d = wdir(sid); inp = rj(os.path.join(d, '_inputs.json'), {}) or {}
    asis, why = asis_id_of(sid)
    out(f'== {sid}: AS-IS {asis or "-"} ({why})')
    caps = find_captures(sid, d, inp)
    if not caps:
        out(f'[FAIL] {sid} UI 캡처 없음. Doc/UserManual/*/captures/{sid}.png 가 없고 업무 입력의 캡처 파일에서도 찾지 못함. VMW 입력칸 UI 캡처에 이 화면이 든 PPTX, DOCX, ZIP, 그림을 넣고 다시 실행')
        return 4
    sp = split_rule(sid); mid = ((sp or {}).get('meta_id') or sid).upper()  # meta_id = 매뉴얼 화면 ID 와 사내 메뉴 ID 가 다른 화면(SYS0019 = SCM0016)
    if refresh:
        refresh_sources(sid, asis)
    else:
        out('== 공용 분석 자료를 다시 만들지 않음(--no-refresh). 있는 자료로 준비')
    td = tobe_dir_of(sid, mid) or tobe_dir_of(sid, asis)
    if sp and sp.get('page_key'):
        td = split_tobe(sp, d); out(f'== 메뉴 ID 를 같이 쓰는 화면: {sp["page_key"]} 자료만 씀')
    drop_sheet = (lambda x: bool(re.search(sp['sheet_drop'], x or ''))) if sp and sp.get('sheet_drop') else (lambda x: False)
    if not td:
        out(f'[FAIL] {sid} TO-BE 화면 분석 자료 없음(Doc/tobefacts/screens). nscm-fe 에 이 화면 소스가 없음'); return 4
    name, mpath, route = menu_of(mid)
    if name and mid != sid:
        mpath += f' (메뉴 ID {mid})'; out(f'== 사내 메뉴, 컬럼, 버튼, 프로그램 = {mid} 로 찾음')
    if not name:
        out(f'[FAIL] {sid} 사내 메뉴(SCM_ADM_MNU_M)에 없음'); return 4
    # 배선과 프로시저 본문 = 사내 DB 를 이번에 조회
    import ops_tobe
    try:
        tdb = ops_tobe.TobeDB()
    except Exception as ex:
        out(f'[FAIL] 사내 DB 접속 실패: {str(ex)[:200]}'); return 4
    params = {}
    for r in db('proc_params.csv'):
        params.setdefault(r['proc'].upper(), []).append(r)
    auth = [r for r in db('btn_auth.csv') if r['mnu_id'].upper() == mid and (r.get('use_yn') or 'Y') == 'Y' and not drop_sheet(r['sht_nm'])]
    fx = os.path.join(d, 'facts')  # 폴더를 지우지 않고 덮어씀. 이번에 쓴 프로시저 파일만 plan.json procFiles 에 적음
    wiring, procs, proc_files = [], {}, []
    for w in sorted((x for x in tdb.meta.get(mid, []) if not drop_sheet(x['sheet'])), key=lambda x: (x['sheet'], x['btn'])):
        proc = w['proc'].split('?')[0].strip()
        body = tdb.source(proc) if proc else ''
        wr, rd = tdb.io(proc) if body else (None, None)
        ps = params.get(proc.split('.')[-1]) or params.get(proc) or []
        wiring.append({'sheet': w['sheet'], 'btn': w['btn'], 'proc': proc, 'params': ', '.join(x['col_nm'] for x in sorted(ps, key=lambda x: int(x.get('sort_ord') or 0)) if (x.get('col_tp_cd') or 'IN') != 'OUT'),
                       'write': ', '.join(wr or []), 'read': ', '.join(rd or []), 'source': 'Y' if body.strip() else 'N'})
        if body.strip() and proc not in procs:
            procs[proc] = body
            f = os.path.join(fx, 'procs', re.sub(r'[^\w.$#-]', '_', proc) + '.sql'); os.makedirs(os.path.dirname(f), exist_ok=True)
            with open(f, 'w', encoding='utf-8', newline='\n') as fh:
                fh.write(body)
            proc_files.append(f)
    calls, todo, done = [], list(procs), set(procs)
    while todo:  # 배선 프로시저가 부르는 프로시저(패키지 안, 독립 프로시저)
        p = todo.pop(0); b = re.sub(r"(?s)/\*.*?\*/|--[^\n]*|'(?:[^']|'')*'", ' ', procs[p]).upper(); pkg = p.split('.')[0] if '.' in p else ''
        mine = {x.upper() for x in re.findall(r'(?i)\bPROCEDURE\s+(\w+)', tdb._pkg.get(pkg, ''))} if pkg else set()
        for m in re.finditer(r'(?:\b(\w+)\.)?\b(P_\w+|PR_\w+)\s*(?=[(;])', b):
            own, nm = m.group(1), m.group(2)
            q = f'{own}.{nm}' if own and own != 'SCM_MGR' and tdb.objects.get(own) == 'PACKAGE' else f'{pkg}.{nm}' if nm in mine else nm if tdb.objects.get(nm) == 'PROCEDURE' else ''
            if not q or q == p or nm == p.split('.')[-1]:
                continue
            if (p, q) not in {(c['proc'], c['callee']) for c in calls}:
                calls.append({'proc': p, 'callee': q})
            if q not in done:
                done.add(q); body = tdb.source(q)
                if body.strip():
                    procs[q] = body; todo.append(q); g = os.path.join(fx, 'procs', re.sub(r'[^\w.$#-]', '_', q) + '.sql')
                    with open(g, 'w', encoding='utf-8', newline='\n') as fh:
                        fh.write(body)
                    proc_files.append(g)
    for c in calls:
        wr, rd = tdb.io(c['callee']); c['write'], c['read'] = ', '.join(wr or []), ', '.join(rd or [])
    tdb.close()
    wcsv(os.path.join(fx, 'calls.csv'), calls, ['proc', 'callee', 'write', 'read'])
    wcsv(os.path.join(fx, 'wiring.csv'), wiring, ['sheet', 'btn', 'proc', 'params', 'write', 'read', 'source'])
    grid = [r for r in db('sheet_columns.csv') if r['program_id'].upper() == mid and (r.get('valid_yn') or 'Y') != 'N' and not drop_sheet(r['sheet_name'])]
    grid.sort(key=lambda r: (r['sheet_name'], int(float(r.get('sort_order_no') or 0)), r['column_name']))
    wcsv(os.path.join(fx, 'grid.csv'), grid, list(grid[0].keys()) if grid else ['sheet_name', 'column_name'])
    meas = [r for r in db('sheet_measures.csv') if (r.get('program_id') or '').upper() == mid and (r.get('valid_yn') or 'Y') != 'N']
    wcsv(os.path.join(fx, 'measures.csv'), meas, list(meas[0].keys()) if meas else ['sheet_name', 'column_name'])
    gn = {r['user_gr_id']: r.get('user_gr_nm') or r['user_gr_id'] for r in db('user_group.csv')}
    wcsv(os.path.join(fx, 'auth.csv'), [{'group': r['user_gr_id'], 'groupName': gn.get(r['user_gr_id'], r['user_gr_id']), 'sheet': r['sht_nm'], 'btn': r['mnu_btn_cd']} for r in auth], ['group', 'groupName', 'sheet', 'btn'])
    ai = asis_items(asis); ti = tobe_items(mid, td, wiring, procs)
    if sp:
        ai = [x for x in ai if not (sp.get('asis_class_drop') and re.match(sp['asis_class_drop'], x['ref']))]
        ti = [x for x in ti if not (x['kind'] in ('B', 'W', 'G') and drop_sheet(x['key'].split('/')[0]))]
    out(f'== 안에서 부르는 프로시저 {len({c["callee"] for c in calls})}개')
    cols = ['id', 'kind', 'key', 'name', 'detail', 'ref']
    wcsv(os.path.join(fx, 'asis_items.csv'), ai, cols); wcsv(os.path.join(fx, 'tobe_items.csv'), ti, cols)
    for n in ('controls', 'events', 'endpoints', 'messages', 'grid_columns', 'files', 'asis_refs', 'procedures_dts'):
        f = os.path.join(td, n + '.csv')
        if os.path.exists(f):
            shutil.copy2(f, os.path.join(fx, f'tobe_{n}.csv'))
    files = rcsv(os.path.join(td, 'files.csv'))
    fe = [('nscm-fe/' + r['file'].replace('\\', '/')) for r in files]
    # AS-IS 이전 소스(GSCM_20260512) 대비 변경 파일
    diff = []
    if asis:
        from asis_variant import is_main
        pk = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', asis)
        base_dir = os.path.join(ROOT, 'GSCM_20260512')
        for r in rcsv(os.path.join(pk, 'files.csv')) if os.path.isdir(base_dir) else []:
            f = (r.get('file') or '').replace('\\', '/')
            if not is_main(r, pk) or not f.endswith('.cs') or '/Properties/' in f:
                continue
            a, b = os.path.join(ROOT, 'GSCM', f), os.path.join(base_dir, f)
            st = '현행 파일 없음' if not os.path.exists(a) else '이전 소스에 없음' if not os.path.exists(b) else '변경 없음' if filecmp.cmp(a, b, shallow=False) else '변경 있음'
            diff.append({'file': f, 'lines': r.get('lines') or '', 'result': st})
    wcsv(os.path.join(fx, 'asis_diff.csv'), diff, ['file', 'lines', 'result'])
    docs = []
    for x in dict.fromkeys([sid, asis]):
        if not x:
            continue
        docs += [rel(f) for f in sorted(glob.glob(os.path.join(ROOT, 'Doc', '화면분석서', x + '_*.md')))]
        docs += [rel(f) for f in sorted(glob.glob(os.path.join(ROOT, 'Doc', 'asisfacts', 'agent', x, '*.md')))]
        for f in (os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', x, f'{x}_summary.md'), os.path.join(ROOT, 'Doc', 'asislive', x, 'latest.json'), os.path.join(ROOT, 'Doc', 'verify', x, 'mapping_trace.csv')):
            if os.path.exists(f):
                docs.append(rel(f))
    man = []
    for x in dict.fromkeys([sid, ((sp or {}).get('capture_id') or sid).upper()]):  # sid 파일이 없으면 capture_id 파일(SYS0016 = SYS0018)
        man = man or [rel(f) for f in glob.glob(os.path.join(ROOT, 'Doc', 'UserManual', '*', 'content', x + '.json')) if not os.path.basename(os.path.dirname(os.path.dirname(f))).startswith('_')]
    h = hashlib.sha256()
    for f in fe + docs:
        h.update(f.encode()); h.update(hashlib.sha256(read_text(os.path.join(ROOT, f)).encode()).digest())
    for f in sorted(glob.glob(os.path.join(fx, '*.csv'))) + sorted(proc_files) + [os.path.join(d, c['file']) for c in caps]:
        with open(f, 'rb') as fh:
            h.update(hashlib.sha256(fh.read()).digest())
    fp = h.hexdigest()[:16]
    cd = os.path.join(d, 'content'); old = (rj(os.path.join(cd, '_fp.json'), {}) or {}).get('fp')
    prev = ''
    if os.path.isdir(cd) and old != fp and [x for x in os.listdir(cd) if x.endswith('.json') and x != '_fp.json']:
        prev = os.path.join(d, 'content_' + datetime.datetime.now().strftime('%Y%m%d_%H%M%S')); shutil.move(cd, prev)
        out(f'== 원천이 바뀌어 이전 내용을 {rel(prev)} 로 옮김(참고용). 새로 작성')
    wj(os.path.join(cd, '_fp.json'), {'fp': fp, 'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')})
    cnt = lambda L: {k: sum(1 for x in L if x['kind'] == k) for k in dict.fromkeys(x['kind'] for x in L)}
    plan = {'id': sid, 'name': name, 'menuPath': mpath, 'route': route, 'asisId': asis, 'asisWhy': why, 'author': inp.get('author') or '', 'date': inp.get('date') or '',
            'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'fp': fp, 'captures': caps, 'pageFiles': fe, 'pageDir': next((os.path.dirname(f) for f in fe if f.endswith('__asis-mapping__.md')), '') or page_root(fe),
            'docs': docs, 'procFiles': [rel(x) for x in proc_files], 'manual': man, 'previousContent': rel(prev) if prev else '', 'asisCounts': cnt(ai), 'tobeCounts': cnt(ti), 'wiring': len(wiring), 'noSource': [w['proc'] for w in wiring if w['proc'] and w['source'] == 'N']}
    wj(os.path.join(d, 'plan.json'), plan)
    out(f'== AS-IS 항목 {len(ai)} {cnt(ai)} / TO-BE 항목 {len(ti)} {cnt(ti)} / 배선 {len(wiring)} / 프로시저 본문 {len(procs)} / 캡처 {len(caps)}({caps[0]["from"]}) / 분석 문서 {len(docs)}')
    if plan['noSource']:
        out(f'== 본문이 없는 배선 프로시저 {len(plan["noSource"])}: {", ".join(dict.fromkeys(plan["noSource"]))}')
    return 0


# ───────────────────────── 검사 ─────────────────────────
# 2026-11-30 사용자: 예전 DM 설계서, 분석서는 분석 내역을 나열해 개발자가 쓰지 않음(DMF0042 EVENT 298행, AS-IS 처리 함수 이름순).
#   분류(CATEGORY)로 묶고 취합해 시인성을 높이고 AI 산출물 느낌의 단어를 뺀다 → 기능 단위 설계(조건, 확인, 처리, 프로그램, 결과를 한 자리), AS-IS 는 기능별 변경으로 취합, 항목 번호 목록은 부록
FCATS = ('화면 열림', '조회', '입력, 편집', '행 추가, 삭제', '저장', '엑셀', '팝업', '화면 공통')
CCATS = ('조회 조건', '조회', '그리드', '입력, 편집', '저장', '엑셀', '팝업', '메시지, 검증', '화면 구성', '기타')
AXES = ('Division', '권한', 'Measure', '기간, Bucket', '표시, 숨김')
# 개발 문서에 쓰지 않는 말(AI 산출물, 분석 작업 용어) → 바꿔 쓰기
AI_WORDS = (('실측', '삭제 또는 확인'), ('전수', '삭제'), ('정합', '일치'), ('승계', '삭제'), ('정본', '기준'), ('원천', '출처'), ('파생', '자동 계산'), ('게이트', '조건'), ('본 화면', '삭제'), ('해당 화면', '삭제'),
            ('인가요', '명사형'), ('핸들러', '처리'), ('트리거', '실행 조건'), ('Fact Pack', '삭제'), ('매트릭스', '표'), ('도출', '삭제'), ('cascade', '연동'), ('dirty', '변경된 행'), ('역할을 한다', '구체 동작'), ('역할을 함', '구체 동작'), ('인터랙션', '동작'), ('라이프사이클', '순서'), ('오케스트레이션', '순서'), ('시맨틱', '뜻'), ('핵심', '삭제'), ('.csv', '업무 말(컬럼 메타 등)'), ('plan.json', '업무 말'))
CAMEL_FN = re.compile(r'\b(?:handle[A-Z]\w+|on[A-Z][a-z]\w+|use[A-Z]\w+|spd\w+_\w+|btn\w+_\w+|(?:Find|Save|Insert|Delete|Edit)(?:Button|Data|Row)\b)')
MAXLEN = {'name': 30, 'trigger': 60, 'when': 90, 'steps': 130, 'cond': 90, 'action': 90, 'result': 100, 'desc': 90, 'behavior': 130, 'rule': 130, 'asis': 130, 'tobe': 130, 'title': 40, 'diff': 130, 'edit': 60, 'source': 60}


class Data:
    def __init__(self, sid):
        self.sid = sid; self.d = wdir(sid); self.plan = rj(os.path.join(self.d, 'plan.json'))
        if not self.plan:
            raise SystemExit(f'[FAIL] {sid} plan.json 없음(prep 먼저)')
        inp = rj(os.path.join(self.d, '_inputs.json'), {}) or {}  # 작성자, 작성일 = VMW 입력값(생성할 때 다시 읽음. 이어서 실행해도 마지막 입력이 들어감)
        self.plan.update({k: str(inp[k]).strip() for k in ('author', 'date') if str(inp.get(k) or '').strip()})
        F = lambda n: rcsv(os.path.join(self.d, 'facts', n))
        self.calls, self.wiring, self.grid, self.measures, self.auth = F('calls.csv'), F('wiring.csv'), F('grid.csv'), F('measures.csv'), F('auth.csv')
        self.asis, self.tobe, self.diff = F('asis_items.csv'), F('tobe_items.csv'), F('asis_diff.csv')
        c = os.path.join(self.d, 'content'); self.bad_json = []
        self.an, self.de = self._load(os.path.join(c, 'analysis.json')), self._load(os.path.join(c, 'design.json'))

    def _load(self, f):
        if not os.path.exists(f):
            return None
        o = rj(f)
        if o is None:
            self.bad_json.append(os.path.basename(f))
        return o

    def procs(self):
        return list(dict.fromkeys([w['proc'] for w in self.wiring if w['proc']] + [c['callee'] for c in self.calls]))

    def kinds(self, *ks):
        return [x for x in self.tobe if x['kind'] in ks]

    def sheets(self):
        return list(dict.fromkeys(r['sheet_name'] for r in self.grid))

    def visible(self, s):
        return [r['column_name'] for r in self.grid if r['sheet_name'] == s and r.get('visible_flag') == 'Y']


def lst(v):
    return v if isinstance(v, list) else [v] if v not in (None, '') else []


def dicts(v):
    return [x for x in lst(v) if isinstance(x, dict)]


SKIP = ('src', 'id', 'ids', 'msg', 'text', 'key', 'file', 'proc', 'columns', 'status', 'category', 'axis')


def walk(o, key=''):
    if isinstance(o, str):
        yield key, o
    elif isinstance(o, list):
        for x in o:
            yield from walk(x, key)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k not in SKIP:
                yield from walk(v, k)


def text_fails(o):
    """문장 규칙, AI 느낌 단어, 함수 이름, 긴 셀, 같은 문장 반복"""
    import doc_style
    res, cnt = [], {}
    for key, s in walk(o):
        s = s.strip()
        if len(s) >= 18:
            cnt[s] = cnt.get(s, 0) + 1
        for kind, frag, hint in doc_style.check_text(s):
            res.append(f'문장 규칙 {kind} «{frag}» → {hint} : {s[:60]}')
        for w, to in AI_WORDS:
            if w in s:
                res.append(f'쓰지 않는 말 «{w}» → {to} : {s[:60]}')
        m = CAMEL_FN.search(s)
        if m:
            res.append(f'소스 함수 이름 «{m.group(0)}» → 업무 동작으로 씀 : {s[:60]}')
        if LINE_REF.search(s):
            res.append(f'소스 줄 번호 «{LINE_REF.search(s).group(0)}» : {s[:60]}')
        if len(s) > MAXLEN.get(key, 160):
            res.append(f'{key or "글"} {len(s)}자(기준 {MAXLEN.get(key, 160)}자). 나누거나 줄임 : {s[:60]}')
    res += [f'같은 문장 {n}번 반복. 한 곳에 묶음 : {s[:60]}' for s, n in cnt.items() if n >= 3]
    return list(dict.fromkeys(res))


def src_ok(D, s):
    s = str(s).strip()
    if not s:
        return False
    if s.upper() in {x.upper() for x in D.procs()} or s in ('메뉴', '컬럼 메타', '버튼 권한'):
        return True
    return any(os.path.isfile(os.path.join(b, s)) for b in (ROOT, os.path.join(ROOT, 'nscm-fe'), D.d))


def need(w, o, tag, *keys):
    for k in keys:
        v = o.get(k)
        if not (lst(v) if isinstance(v, list) else str(v if v is not None else '').strip()):
            w.append(f'{tag} 의 {k} 비어 있음: {str(o.get("title") or o.get("name") or o)[:40]}')


def check_analysis(D):
    w = []; a = D.an
    if not isinstance(a, dict):
        return ['content/analysis.json 없음']
    need(w, a, '분석', 'purpose', 'flowSummary')
    if not 3 <= len(lst(a.get('overview'))) <= 6:
        w.append('overview 는 3~6줄')
    if sum(1 for x in dicts(a.get('flow')) if x.get('here')) != 1:
        w.append('flow 에 here=true 인 단계가 1개가 아님')
    for x in dicts(a.get('flow')):
        need(w, x, 'flow', 'name', 'desc')
    for k in ('issues', 'rules', 'changes', 'combos'):
        if not isinstance(a.get(k), list):
            w.append(f'{k} 없음(없으면 빈 배열)')
    for x in dicts(a.get('rules')):
        if x.get('axis') not in AXES:
            w.append(f'rules axis 값 아님: {x.get("axis")} ({", ".join(AXES)})')
        need(w, x, 'rules', 'item', 'rule')
    got = {}
    for x in dicts(a.get('changes')):
        need(w, x, 'changes', 'title', 'asis', 'ids')
        if x.get('category') not in CCATS:
            w.append(f'changes category 값 아님: {x.get("category")} ({", ".join(CCATS)})')
        st = x.get('status')
        if st not in STATUS:
            w.append(f'changes status 값 아님: {st} ({", ".join(STATUS)}) {x.get("title")}'); continue
        if st in ('동일', '방식 변경'):
            need(w, x, 'changes', 'tobe')
            if not lst(x.get('src')) or not all(src_ok(D, s) for s in lst(x['src'])):
                w.append(f'changes src 가 없거나 없는 파일: {x.get("title")}')
        if st != '동일':
            need(w, x, 'changes', 'note')
        for i in lst(x.get('ids')):
            got.setdefault(i, []).append(x.get('title'))
    for it in D.asis:
        n = len(got.get(it['id'], []))
        if n != 1:
            w.append(f'changes 에 {"빠짐" if not n else f"{n}번 나옴"}: {it["id"]} {it["name"][:60]}')
    known = {x['id'] for x in D.asis}
    w += [f'changes 에 없는 번호: {i}' for i in got if i not in known]
    if len(D.asis) >= 20 and len(dicts(a.get('changes'))) > len(D.asis) * 0.7:
        w.append(f'취합 부족: AS-IS 항목 {len(D.asis)}건을 변경 {len(dicts(a.get("changes")))}건으로 씀. 같은 기능 항목을 묶음(항목 수의 70% 이하)')
    for p in D.procs():
        if not str((a.get('sps') or {}).get(p) or '').strip():
            w.append(f'sps 설명 빠짐: {p}')
    for t in table_rw(D):
        if not str((a.get('tables') or {}).get(t) or '').strip():
            w.append(f'tables 설명 빠짐: {t}')
    for x in dicts(a.get('saveTargets')):
        need(w, x, 'saveTargets', 'item', 'rule')
    if any(x['write'] for x in D.wiring + D.calls) and not dicts(a.get('saveTargets')):
        w.append('saveTargets 비어 있음(쓰는 테이블이 있음)')
    return w + text_fails(a)


def check_design(D):
    w = []; e = D.de
    if not isinstance(e, dict):
        return ['content/design.json 없음']
    lay = {x.get('file'): x for x in dicts(e.get('layout'))}
    for c in D.plan['captures']:
        x = lay.get(c['file'])
        if not x:
            w.append(f'layout 에 캡처 빠짐: {c["file"]}'); continue
        ar = dicts(x.get('areas'))
        if not 2 <= len(ar) <= 12:
            w.append(f'layout 영역은 2~12개: {c["file"]}')
        if [z.get('no') for z in ar] != list(range(1, len(ar) + 1)):
            w.append(f'layout 영역 번호가 1부터 이어지지 않음: {c["file"]}')
        pts = []
        for z in ar:
            try:
                px, py = float(z['x']), float(z['y'])
            except (KeyError, TypeError, ValueError):
                px = py = -1
            if not (0 <= px <= 1 and 0 <= py <= 1):
                w.append(f'layout 영역 {z.get("no")} 위치(x, y 0~1) 확인: {c["file"]}')
            elif any(abs(px - q[0]) < .018 and abs(py - q[1]) < .036 for q in pts):
                w.append(f'layout 영역 {z.get("no")} 번호 원이 다른 번호와 겹침: {c["file"]}')
            pts.append((px, py)); need(w, z, 'layout 영역', 'name', 'desc')
            if len(lst(z.get('desc'))) > 4:
                w.append(f'layout 영역 {z.get("no")} 설명은 4줄까지: {c["file"]}')
    if not dicts(e.get('conditions')):
        w.append('conditions 비어 있음')
    for r in dicts(e.get('conditions')):
        need(w, r, 'conditions', 'name', 'type', 'behavior')
    fs = dicts(e.get('functions')); got = set(); names = set(); mt = msg_text()
    if not fs:
        w.append('functions 비어 있음')
    for f in fs:
        tag = f'기능 {f.get("name")}'
        need(w, f, tag, 'name', 'trigger', 'steps')
        if f.get('category') not in FCATS:
            w.append(f'{tag} category 값 아님: {f.get("category")} ({", ".join(FCATS)})')
        if f.get('name') in names:
            w.append(f'{tag} 이름이 겹침')
        names.add(f.get('name'))
        if len(lst(f.get('steps'))) > 15:
            w.append(f'{tag} 처리 순서 {len(lst(f.get("steps")))}단계. 15단계를 넘으면 기능을 나눔')
        for p in lst(f.get('proc')):
            if str(p).upper() not in {x['proc'].upper() for x in D.wiring if x['proc']}:
                w.append(f'{tag} proc 가 배선에 없음: {p}')
        for c in dicts(f.get('checks')):
            need(w, c, tag + ' checks', 'cond', 'action'); got |= set(lst(c.get('ids')))
            if not lst(c.get('ids')) and not lst(c.get('msg')) and not str(c.get('text') or '').strip():
                w.append(f'{tag} checks 에 ids, msg(공용 메시지 ID), text(ID 없는 문구) 중 하나가 있어야 함: {c.get("cond")}')
            w += [f'{tag} checks msg 가 메시지 마스터에 없음: {m}' for m in lst(c.get('msg')) if m not in mt]
        got |= set(lst(f.get('ids')))
    used = {str(p).upper() for f in fs for p in lst(f.get('proc'))}; exc = e.get('excluded') or {}
    for p in dict.fromkeys(x['proc'] for x in D.wiring if x['proc']):
        if p.upper() not in used and not str(exc.get(p) or '').strip():
            w.append(f'기능에 연결되지 않은 프로그램(쓰지 않으면 excluded 에 사유): {p}')
    for p in dicts(e.get('popups')):
        need(w, p, 'popups', 'name', 'entry', 'desc'); got |= set(lst(p.get('ids')))
    for x in D.kinds('E', 'B', 'M', 'R', 'P'):
        if x['id'] not in got and not str(exc.get(x['id']) or '').strip():
            w.append(f'설계에 빠짐(화면 기능이 아니면 excluded 에 사유): {x["id"]} {x["name"][:70]}')
    known = {x['id'] for x in D.tobe}
    w += [f'없는 번호: {i}' for i in sorted(got) if i not in known]
    gr = e.get('grids') or {}
    for s in D.sheets():
        g = gr.get(s)
        if not isinstance(g, dict):
            w.append(f'grids 빠짐: {s}'); continue
        if str(g.get('unused') or '').strip():
            continue
        if not 1 <= len(lst(g.get('summary'))) <= 8:
            w.append(f'grids {s} summary 는 1~8줄')
        seen = []
        for q in dicts(g.get('groups')):
            need(w, q, f'grids {s} groups', 'name', 'columns', 'edit'); seen += lst(q.get('columns'))
        vis = D.visible(s); allc = [r['column_name'] for r in D.grid if r['sheet_name'] == s]
        miss = [c for c in dict.fromkeys(vis) if c not in seen]
        if miss:
            w.append(f'grids {s} 묶음에 빠진 표시 컬럼: {", ".join(miss)}')
        w += [f'grids {s} 컬럼이 두 묶음에 있음: {c}' for c in dict.fromkeys(seen) if seen.count(c) > 1]
        w += [f'grids {s} 메타에 없는 컬럼: {c}' for c in dict.fromkeys(seen) if c not in allc]
    return w + text_fails(e)


def cmd_check(sid, part):
    D = Data(sid); w = [f'JSON 형식 오류: {x}' for x in D.bad_json]
    for p in ['analysis', 'design'] if part == 'all' else [part]:
        w += check_analysis(D) if p == 'analysis' else check_design(D)
    out(f'== {sid} {part} 검사: 고칠 것 {len(w)}건 (AS-IS 항목 {len(D.asis)}, TO-BE 항목 {len(D.tobe)})')
    for x in w[:400]:
        out('[FAIL] ' + x)
    return 3 if w else 0


# ───────────────────────── Excel ─────────────────────────
import openpyxl  # noqa: E402
from openpyxl.drawing.image import Image as XImage  # noqa: E402
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side  # noqa: E402
from openpyxl.utils import get_column_letter  # noqa: E402
from openpyxl.worksheet.hyperlink import Hyperlink  # noqa: E402

FN = '맑은 고딕'
LINE = Side(style='thin', color='BFC5CE'); BOX = Border(left=LINE, right=LINE, top=LINE, bottom=LINE)
NAVY, GRAY, SOFT = '1F3864', 'E9EDF3', 'F6F8FB'
CAT_COLOR = {'화면 열림': '5B6B82', '조회': '2F6DB5', '입력, 편집': 'B07A1E', '행 추가, 삭제': '8A5A9E', '저장': 'B23A3A', '엑셀': '2E8257', '팝업': '3F7F93', '화면 공통': '6B6F76'}
ST_COLOR = {'방식 변경': 'FFF4D6', '미구현': 'F9DCDC', '미확인': 'F9DCDC', '제외': 'ECECEC'}
fill = lambda c: PatternFill('solid', fgColor=c)


def check_msgs(c, items, mt):
    """확인 1건의 [(메시지 ID, 문구)]. ids 의 화면 메시지와 프로시저 검증, msg 의 공용 메시지, text 의 ID 없는 문구"""
    res = []
    for x in (items[i] for i in lst(c.get('ids'))):
        m = re.search(r'MSG\d+', x['key'])
        res.append((x['key'], x['detail']) if x['kind'] == 'M' else (m.group(0), x['detail'].replace(m.group(0), '').strip()) if m else ('DB 오류', 'DB 오류 문구 표시'))
    res += [(m, (mt.get(m) or {}).get('KO') or (mt.get(m) or {}).get('EN') or '') for m in lst(c.get('msg'))]
    if c.get('text'):
        res.append(('ID 없음', c['text']))
    return list(dict.fromkeys(res))


class SB:
    """시트 만들기: A 열 여백, B 열부터 본문. 행 높이는 글 길이로 계산"""
    def __init__(self, wb, name, widths, title, plan):
        self.ws = wb.create_sheet(name); self.w = widths; self.n = len(widths)
        ws = self.ws; ws.column_dimensions['A'].width = 2
        for i, x in enumerate(widths, 2):
            ws.column_dimensions[get_column_letter(i)].width = x
        ws.sheet_view.showGridLines = False; ws.sheet_view.zoomScale = 90
        last = self.n + 1
        for c in range(2, last + 1):
            ws.cell(1, c).fill = fill(NAVY)
        ws.cell(1, 2, title).font = Font(name=FN, size=14, bold=True, color='FFFFFF'); ws.cell(1, 2).alignment = Alignment(vertical='center', indent=1)
        r = ws.cell(1, last, f'{plan["id"]}  {plan["name"]}'); r.font = Font(name=FN, size=10, color='FFFFFF'); r.alignment = Alignment(horizontal='right', vertical='center', indent=1)
        ws.row_dimensions[1].height = 30; ws.freeze_panes = 'A2'; self.r = 2; ws.row_dimensions[2].height = 8
        ps = ws.page_setup; ps.orientation = 'landscape'; ps.paperSize = 9; ps.fitToWidth = 1; ps.fitToHeight = 0
        ws.page_margins = openpyxl.worksheet.page.PageMargins(left=.3, right=.3, top=.4, bottom=.4)
        ws.sheet_properties.pageSetUpPr = openpyxl.worksheet.properties.PageSetupProperties(fitToPage=True); ws.print_title_rows = '1:1'

    @staticmethod
    def txt(v):
        if isinstance(v, (list, tuple)):
            v = '\n'.join(SB.txt(x) for x in v if str(x).strip())
        return openpyxl.cell.cell.ILLEGAL_CHARACTERS_RE.sub('', '' if v is None else str(v))

    @staticmethod
    def lines(t, width):
        return sum(max(1, -(-sum(2 if ord(c) > 0x2e80 else 1 for c in ln) // max(4, int(width) - 2))) for ln in t.split('\n'))

    def sec(self, t):
        self.r += 2; c = self.ws.cell(self.r, 2, t); c.font = Font(name=FN, size=11.5, bold=True, color=NAVY); self.ws.row_dimensions[self.r].height = 22
        for i in range(2, self.n + 2):
            self.ws.cell(self.r, i).border = Border(bottom=Side(style='medium', color=NAVY))

    def hdr(self, cols, spans=None):
        self.r += 1; self.ws.row_dimensions[self.r].height = 20
        if not spans:  # 마지막 칸이 남은 폭을 차지
            spans = [(i, 1) for i in range(len(cols) - 1)] + [(len(cols) - 1, self.n - len(cols) + 1)]
        for i in range(self.n):
            self.ws.cell(self.r, i + 2).fill = fill(GRAY); self.ws.cell(self.r, i + 2).border = BOX
        for (st, n), v in zip(spans, cols):
            c = self.ws.cell(self.r, st + 2, v); c.font = Font(name=FN, bold=True, size=10, color='333F50'); c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
            if n > 1:
                self.ws.merge_cells(start_row=self.r, start_column=st + 2, end_row=self.r, end_column=st + n + 1)

    def row(self, vals, spans=None, color=None, bold0=False, center=(), top=False, nohgt=()):
        """spans = [(시작 칸, 칸 수)]. 없으면 칸마다 1개"""
        self.r += 1; vals = [self.txt(v) for v in vals]; spans = spans or [(i, 1) for i in range(self.n)]; h = 1
        for i in range(self.n):
            c = self.ws.cell(self.r, i + 2); c.border = BOX
            if color:
                c.fill = fill(color)
        for k, (st, n) in enumerate(spans):
            v = vals[k] if k < len(vals) else ''
            c = self.ws.cell(self.r, st + 2, v or None); c.font = Font(name=FN, size=10, bold=bold0 and k == 0)
            c.alignment = Alignment(wrap_text=True, vertical='center' if not top else 'top', horizontal='center' if k in center else 'left', indent=0 if k in center else 1)
            if v.startswith('='):
                c.data_type = 's'
            if n > 1:
                self.ws.merge_cells(start_row=self.r, start_column=st + 2, end_row=self.r, end_column=st + n + 1)
            if v:
                h = max(h, self.lines(v, sum(self.w[st:st + n]) - 2) if k not in nohgt else 1)
        self.ws.row_dimensions[self.r].height = min(409, 7 + 14.4 * h)
        return self.r

    def kv(self, k, v):
        r = self.row([k, v], [(0, 1), (1, self.n - 1)], bold0=True); self.ws.cell(r, 2).fill = fill(GRAY)

    def label_rows(self, label, rows):
        """왼쪽 이름 칸을 세로로 묶은 여러 행. rows = [(vals, spans)] spans 는 1번 칸부터"""
        first = self.r + 1
        for vals, spans in rows:
            self.row([''] + list(vals), [(0, 1)] + spans, center=())
        if self.r > first:
            self.ws.merge_cells(start_row=first, start_column=2, end_row=self.r, end_column=2)
        c = self.ws.cell(first, 2, label); c.font = Font(name=FN, size=10, bold=True, color='333F50'); c.fill = fill(GRAY); c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

    def band(self, t, color):
        self.r += 1; self.ws.row_dimensions[self.r].height = 24
        for i in range(self.n):
            self.ws.cell(self.r, i + 2).fill = fill(color)
        self.ws.merge_cells(start_row=self.r, start_column=2, end_row=self.r, end_column=self.n + 1)
        c = self.ws.cell(self.r, 2, t); c.font = Font(name=FN, size=11, bold=True, color='FFFFFF'); c.alignment = Alignment(vertical='center', indent=1)
        return self.r

    def vmerge(self, first, last, col):
        if last > first:
            self.ws.merge_cells(start_row=first, start_column=col + 2, end_row=last, end_column=col + 2)
        self.ws.cell(first, col + 2).alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

    def link(self, row, col, sheet, target):
        c = self.ws.cell(row, col + 2); c.hyperlink = Hyperlink(ref=c.coordinate, location=f"'{sheet}'!B{target}"); c.font = Font(name=FN, size=10, color='1F5FBF', underline='single')


def grouped(sb, rows, spans=None, key=0, colors=None, center=(0,)):
    """첫 칸 값이 같은 행을 세로로 묶음. rows 는 첫 칸 기준으로 모아져 있어야 함"""
    first, prev = None, object()
    for v in rows:
        r = sb.row(v, spans, color=(colors or {}).get(v[-2]) if colors else None, center=center)
        if v[key] != prev:
            if first:
                sb.vmerge(first, r - 1, key)
            first, prev = r, v[key]
    if first:
        sb.vmerge(first, sb.r, key)


def col_runs(cols, meta, notes):
    """이름 끝 번호만 이어지는 컬럼(ATTRIBUTE1~15)을 4개 이상이면 한 줄로 묶음. 입력 구분, 고정, 개별 규칙이 같을 때만"""
    sig = lambda c: (re.sub(r'\d+$', '', c), meta[c].get('input_tp_cd'), meta[c].get('fixed_flag'), meta[c].get('division_id'), notes.get(c))
    num = lambda c: int(re.search(r'(\d+)$', c).group(1)) if re.search(r'\d$', c) else None
    runs = []
    for c in cols:
        if runs and num(c) is not None and num(runs[-1][-1]) is not None and sig(c) == sig(runs[-1][-1]) and num(c) == num(runs[-1][-1]) + 1:
            runs[-1].append(c)
        else:
            runs.append([c])
    return [x for r in runs for x in ([r] if len(r) >= 4 else [[c] for c in r])]


def mark_image(src, areas, dst):
    """캡처에 번호 원을 그려 새 그림으로 저장"""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.open(src).convert('RGB'); W, H = im.size; k = max(.6, W / 1900); rr = int(19 * k)
    dr = ImageDraw.Draw(im)
    try:
        ft = ImageFont.truetype('malgunbd.ttf', max(10, int(23 * k)))
    except OSError:
        ft = ImageFont.load_default()
    for z in areas:
        x = min(max(float(z['x']) * W, rr + 1), W - rr - 1); y = min(max(float(z['y']) * H, rr + 1), H - rr - 1)
        dr.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(200, 30, 40), outline=(255, 255, 255), width=max(2, int(3 * k)))
        dr.text((x, y), str(z['no']), font=ft, fill=(255, 255, 255), anchor='mm')
    os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst)
    return W, H


def put_image(sb, f, size):
    W, H = size; width = int(sum(sb.w) * 7.2); img = XImage(f); img.width = width; img.height = int(H * width / W)
    sb.r += 1; img.anchor = f'B{sb.r}'; sb.ws.add_image(img)
    left = img.height * 0.75 + 10
    while left > 0:
        h = min(400, left); sb.ws.row_dimensions[sb.r].height = h; left -= h; sb.r += 1
    sb.r -= 1


def table_rw(D):
    t = {}
    for w in D.wiring + [dict(c, proc=c['callee']) for c in D.calls]:
        for k, n in (('write', '쓰기'), ('read', '읽기')):
            for x in w[k].split(','):
                if x.strip():
                    t.setdefault(x.strip(), {}).setdefault(n, set()).add(w['proc'])
    return dict(sorted(t.items(), key=lambda x: ('쓰기' not in x[1], x[0])))


def short(p):
    return p.split('.')[-1]


def flow_block(sb, D):
    a = D.an
    sb.sec('업무 흐름'); sb.hdr(['단계', '이름', '하는 일'])
    for i, x in enumerate(dicts(a.get('flow')), 1):
        r = sb.row([x.get('step') or i, x['name'] + ('\n(현재 화면)' if x.get('here') else ''), x['desc'] + (f'\n관련: {x["related"]}' if x.get('related') else '')], [(0, 1), (1, 1), (2, sb.n - 2)], color='FFF4D6' if x.get('here') else None, center=(0,))
    sb.row([a.get('flowSummary')], [(0, sb.n)])


def program_sheet(wb, D, name):
    a = D.an; W = [42, 46, 46, 42, 42]
    sb = SB(wb, name, W, '프로그램, 데이터', D.plan)
    sb.sec('프로그램'); sb.hdr(['시트, 버튼', '프로그램', '하는 일', '입력값', '쓰는 테이블'])
    by = {}
    for w in D.wiring:
        if w['proc']:
            by.setdefault(w['proc'], []).append(w)
    for p, ws in by.items():
        sb.row(['\n'.join(dict.fromkeys(f'{w["sheet"]}, {w["btn"]}' for w in ws)), p.replace('.', '.\n', 1), (a.get('sps') or {}).get(p), ws[0]['params'] or '없음', ws[0]['write'].replace(', ', '\n') or ('없음' if ws[0]['source'] == 'Y' else '사내 DB 에 본문 없음')])
    inner = {}
    for c in D.calls:
        inner.setdefault(c['callee'], []).append(c)
    if inner:
        sb.sec('안에서 부르는 프로그램'); sb.hdr(['부르는 프로그램', '프로그램', '하는 일', '쓰는 테이블', '읽는 테이블'])
        for q, cs in inner.items():
            sb.row([[short(c['proc']) for c in cs], q.replace('.', '.\n', 1), (a.get('sps') or {}).get(q), cs[0]['write'].replace(', ', '\n') or '없음', cs[0]['read'].replace(', ', '\n') or '없음'])
    sb.sec('테이블'); sb.hdr(['테이블', '하는 역할', '구분', '쓰는 프로그램', '읽는 프로그램'])
    for t, rw in table_rw(D).items():
        sb.row([t, (a.get('tables') or {}).get(t), '저장' if '쓰기' in rw else '조회', [short(x) for x in sorted(rw.get('쓰기', []))], [short(x) for x in sorted(rw.get('읽기', []))]], center=(2,))
    if dicts(a.get('saveTargets')):
        sb.sec('저장 규칙'); sb.hdr(['항목', '규칙'])
        for x in a['saveTargets']:
            sb.row([x['item'], x['rule']], [(0, 1), (1, 4)])
    if dicts(a.get('combos')):
        sb.sec('콤보, 공통 데이터'); sb.hdr(['항목', '출처', '내용'])
        for x in a['combos']:
            sb.row([x.get('item'), x.get('source'), x.get('rule')], [(0, 1), (1, 1), (2, 3)])
    return sb


def rule_sheet(wb, D, name):
    """권한, Division 등 축별 규칙. 해당 없는 축은 싣지 않음"""
    groups = list(dict.fromkeys((r['group'], r['groupName']) for r in D.auth))
    btns = sorted({(r['sheet'], r['btn']) for r in D.auth}); have = {(r['group'], r['sheet'], r['btn']) for r in D.auth}
    pat = {}  # 권한이 같은 그룹끼리, 같은 버튼끼리 묶음
    for g in groups:
        pat.setdefault(tuple((s, b) in {(x[1], x[2]) for x in have if x[0] == g[0]} for s, b in btns), []).append(g[1])
    cols = list(pat.items()); bp = {}
    for i, sb_ in enumerate(btns):
        bp.setdefault(tuple(p[i] for p, _ in cols), {}).setdefault(sb_[0], []).append(sb_[1])
    sb = SB(wb, name, [24, 34] + [22] * max(4, len(cols)), '권한, 조건별 규칙', D.plan)
    rows = [x for ax in AXES for x in dicts(D.an.get('rules')) if x.get('axis') == ax]
    if rows:
        sb.sec('조건별 규칙'); sb.hdr(['구분', '항목', '규칙'])
        grouped(sb, [[x['axis'], x['item'], x['rule']] for x in rows], [(0, 1), (1, 1), (2, sb.n - 2)])
    sb.sec('버튼 권한')
    if btns:
        sb.hdr(['시트', '버튼'] + ['\n'.join(g) if len(g) <= 6 else '\n'.join(g[:5]) + f'\n외 {len(g) - 5}개 그룹' for _, g in cols])
        sb.ws.row_dimensions[sb.r].height = 8 + 14.4 * max(min(len(g), 6) for _, g in cols)
        for bits, by in bp.items():
            for s, bs in by.items():
                sb.row([s, ', '.join(bs)] + ['O' if x else '-' for x in bits], center=tuple(range(2, 2 + len(bits))))
    else:
        sb.row(['버튼 권한 메타 0건'], [(0, sb.n)])
    divs = sorted({x.strip() for r in D.grid for x in (r.get('division_id') or '').split(',') if x.strip() and x.strip() not in ('-', 'ALL', 'Y')})
    if divs:  # Division 을 지정한 컬럼: 같은 Division 묶음끼리 취합
        sb.sec('Division 별 표시 컬럼'); sb.hdr(['시트', 'Division', '컬럼']); by = {}
        for r in D.grid:
            ds = tuple(sorted(x.strip() for x in (r.get('division_id') or '').split(',') if x.strip() in divs))
            if ds and r.get('visible_flag') == 'Y':
                by.setdefault((r['sheet_name'], ds), []).append(r['column_label_name'] or r['column_name'])
        for (s, ds), cs in by.items():
            sb.row([s, '전체' if len(ds) == len(divs) else ', '.join(ds), ', '.join(cs)], [(0, 1), (1, 1), (2, sb.n - 2)])
    return sb


def issue_sheet(wb, D):
    if not lst(D.an.get('issues')):
        return
    sb = SB(wb, '확인 필요', [8, 80, 60], '확인이 필요한 항목', D.plan); sb.hdr(['번호', '내용', '조치'])
    for i, x in enumerate(dicts(D.an['issues']), 1):
        sb.row([i, x.get('item'), x.get('rule')], center=(0,))


def build_analysis(D):
    a = D.an; p = D.plan; wb = openpyxl.Workbook(); wb.remove(wb.active)
    ch = [x for c in CCATS for x in dicts(a['changes']) if x['category'] == c]
    sb = SB(wb, '1.개요', [22, 30, 60, 40], '분석서', p)
    sb.sec('화면'); sb.kv('화면', f'{p["id"]}  {p["name"]}'); sb.kv('메뉴', p['menuPath']); sb.kv('AS-IS 화면', p['asisId'] or 'AS-IS 대응 화면 없음'); sb.kv('업무 목적', a['purpose']); sb.kv('화면 설명', a['overview'])
    if lst(a.get('scope')):
        sb.kv('제외 범위', a['scope'])
    sb.sec('AS-IS 대비 변경 요약'); sb.hdr(['구분', '변경 건수', '바뀐 기능'])
    for c in CCATS:
        xs = [x for x in ch if x['category'] == c]
        if xs:
            n = ', '.join(f'{s} {sum(1 for x in xs if x["status"] == s)}' for s in STATUS if any(x['status'] == s for x in xs))
            sb.row([c, n, ', '.join(x['title'] for x in xs if x['status'] != '동일') or '바뀐 기능 없음'], [(0, 1), (1, 1), (2, 2)], center=(0, 1))
    sb = SB(wb, '2.전체흐름', [10, 30, 70, 40], '전체 흐름', p); flow_block(sb, D)
    sb = SB(wb, '3.AS-IS 대비 변경', [16, 28, 50, 50, 12, 44], 'AS-IS 대비 변경', p); sb.hdr(['구분', '기능', 'AS-IS', 'TO-BE', '결과', '사유'])
    first, prev = None, None
    for x in ch:
        r = sb.row([x['category'], x['title'], x['asis'], x.get('tobe') or '없음', x['status'], x.get('note') or ''], center=(0, 4))
        if x['status'] in ST_COLOR:
            sb.ws.cell(r, 6).fill = fill(ST_COLOR[x['status']])
        if x['category'] != prev:
            if first:
                sb.vmerge(first, r - 1, 0)
            first, prev = r, x['category']
    if first:
        sb.vmerge(first, sb.r, 0)
    if not ch:
        sb.row(['AS-IS 대응 화면 없음'], [(0, sb.n)])
    rule_sheet(wb, D, '4.권한, 조건별 규칙'); program_sheet(wb, D, '5.프로그램, 데이터'); issue_sheet(wb, D)
    if D.asis:
        KN = {'C': '입력 요소', 'E': '동작', 'B': '툴바 버튼', 'S': '호출 프로그램', 'P': '팝업', 'M': '메시지', 'L': '잠금 규칙'}
        of = {i: x for x in ch for i in lst(x['ids'])}
        sb = SB(wb, '부록.AS-IS 항목', [10, 16, 60, 18, 32, 12], 'AS-IS 항목별 반영 위치', p); sb.hdr(['번호', '종류', 'AS-IS 항목', '구분', '기능', '결과']); f = sb.r
        for it in D.asis:
            x = of[it['id']]; sb.row([it['id'], KN.get(it['kind']), it['name'], x['category'], x['title'], x['status']], center=(0, 1, 5))
        sb.ws.auto_filter.ref = f'B{f}:G{sb.r}'
        if D.diff:
            sb = SB(wb, '부록.AS-IS 소스 변경', [100, 12, 24], 'AS-IS 소스 변경(GSCM_20260512 대비)', p); sb.hdr(['파일', '줄 수', '결과'])
            for r in D.diff:
                sb.row([r['file'], r['lines'], r['result']], center=(1, 2))
    return wb


REV_COLS = ['버전', '작성일', '변경내용', '작성자', '승인자']  # 사용자 매뉴얼, 운영자 매뉴얼 개정이력과 같은 항목(2026-11-30 사용자 지시)


def prev_revisions(folder, prefix):
    """앞 판 문서의 개정이력 행(새 판에 이어 적음). 파일 = 같은 폴더와 old 중 판 번호가 가장 큰 것"""
    best = (0, '')
    for d in (folder, os.path.join(folder, 'old')):
        for f in glob.glob(os.path.join(d, glob.escape(prefix) + '_v*.xlsx')):
            m = re.search(r'_v(\d+)\.\d+\.xlsx$', f)
            if m and not os.path.basename(f).startswith('~$') and int(m.group(1)) > best[0]:
                best = (int(m.group(1)), f)
    if not best[1]:
        return []
    wb = openpyxl.load_workbook(best[1], read_only=False)
    if '개정이력' not in wb.sheetnames:
        return []
    rows = [[str(v or '').strip() for v in r[1:6]] for r in wb['개정이력'].iter_rows(min_row=2, values_only=True)]
    return [r for r in rows if r[0] and r != REV_COLS]


def rev_sheet(wb, D, rows):
    sb = SB(wb, '개정이력', [12, 18, 90, 18, 18], '개정이력', D.plan); sb.hdr(REV_COLS)
    for r in rows:
        sb.row(r, center=(0, 1, 3, 4))
    for _ in range(max(3, 15 - len(rows))):
        sb.row([''] * 5)
    wb.move_sheet('개정이력', -(len(wb.sheetnames) - 1)); wb.active = 0
    for ws in wb:
        ws.sheet_view.tabSelected = ws.title == '개정이력'


def build_design(D):
    e, a, p = D.de, D.an, D.plan; wb = openpyxl.Workbook(); wb.remove(wb.active); mt = {x['id']: x for x in D.tobe}; mtx = msg_text()
    fs = [f for c in FCATS for f in dicts(e['functions']) if f['category'] == c]
    for i, f in enumerate(fs, 1):
        f['fid'] = f'F{i:02d}'
    # 1 개요: 화면 카드, 업무 흐름, 기능 목록(기능 정의로 이동)
    s1 = SB(wb, '1.개요', [18, 30, 60, 44], 'UI 설계서', p)
    s1.sec('화면'); s1.kv('화면', f'{p["id"]}  {p["name"]}'); s1.kv('메뉴', p['menuPath']); s1.kv('업무 목적', a['purpose']); s1.kv('화면 설명', a['overview'])
    s1.kv('저장 테이블', [t for t, rw in table_rw(D).items() if '쓰기' in rw] or '없음(조회 전용)'); s1.kv('소스 폴더', p['pageDir'] or os.path.dirname(p['pageFiles'][0]))
    flow_block(s1, D)
    s1.sec('기능 목록'); s1.hdr(['구분', '기능', '실행', '프로그램']); flist = []
    first, prev = None, None
    for f in fs:
        r = s1.row([f['category'], f'{f["fid"]}  {f["name"]}', f['trigger'], [short(x) for x in lst(f.get('proc'))] or '-'], center=(0,)); flist.append((r, f))
        if f['category'] != prev:
            if first:
                s1.vmerge(first, r - 1, 0)
            first, prev = r, f['category']
    s1.vmerge(first, s1.r, 0)
    # 2 화면 구성
    sb = SB(wb, '2.화면 구성', [8, 34, 118], '화면 구성', p); lay = {x['file']: x for x in e['layout']}
    for c in p['captures']:
        x = lay[c['file']]; dst = os.path.join(D.d, 'marked', os.path.splitext(os.path.basename(c['file']))[0] + '.png')
        size = mark_image(os.path.join(D.d, c['file']), x['areas'], dst)
        sb.sec(x.get('title') or p['name']); put_image(sb, dst, size); sb.hdr(['번호', '영역', '설명'])
        for z in x['areas']:
            sb.row([z['no'], z['name'], z['desc']], center=(0,))
    if dicts(e.get('popups')):
        sb.sec('팝업'); sb.hdr(['번호', '팝업', '여는 방법과 구성'])
        for i, x in enumerate(e['popups'], 1):
            sb.row([i, x['name'], [f'열기: {x["entry"]}'] + lst(x['desc'])], center=(0,))
    # 3 조회 조건
    sb = SB(wb, '3.조회 조건', [12, 26, 20, 8, 26, 36, 60], '조회 조건', p); sb.hdr(['위치', '항목', '형식', '필수', '초기값', '값 출처', '동작'])
    cs = dicts(e['conditions']); places = list(dict.fromkeys(r.get('place') or '기본' for r in cs))
    grouped(sb, [[pl, r['name'], r['type'], 'O' if r.get('required') in (True, 'Y', '필수') else '', r.get('default') or '-', r.get('source') or '-', r['behavior']] for pl in places for r in cs if (r.get('place') or '기본') == pl], center=(0, 3))
    # 4 기능 정의: 기능 1개 = 카드 1개
    sb = SB(wb, '4.기능 정의', [16, 16, 52, 46, 46], '기능 정의', p); at = {}
    for f in fs:
        sb.r += 1; at[f['fid']] = sb.band(f'{f["fid"]}   [{f["category"]}]  {f["name"]}', CAT_COLOR[f['category']])
        one = [(1, 4)]
        sb.label_rows('실행', [([f['trigger']], one)])
        if f.get('when'):
            sb.label_rows('사용 조건', [([f['when']], one)])
        ck = dicts(f.get('checks'))
        if ck:
            rows = [(['메시지', '조건', '문구', '처리'], [(1, 1), (2, 1), (3, 1), (4, 1)])]; h0 = sb.r + 1
            for c in ck:
                ms = check_msgs(c, mt, mtx)
                rows.append(([[x[0] for x in ms], c['cond'], [x[1] for x in ms], c['action']], [(1, 1), (2, 1), (3, 1), (4, 1)]))
            sb.label_rows('확인', rows)
            for q in range(3, 7):
                x = sb.ws.cell(h0, q); x.fill = fill(SOFT); x.font = Font(name=FN, size=9, bold=True, color='5B6B82'); x.alignment = Alignment(horizontal='center', vertical='center')
        sb.label_rows('처리', [([f'{k}', s], [(1, 1), (2, 3)]) for k, s in enumerate(lst(f['steps']), 1)])
        for r in range(sb.r - len(lst(f['steps'])) + 1, sb.r + 1):
            sb.ws.cell(r, 3).alignment = Alignment(horizontal='center', vertical='center')
        if lst(f.get('proc')):
            sb.label_rows('프로그램', [([x, (a.get('sps') or {}).get(x, '')], [(1, 2), (3, 2)]) for x in lst(f['proc'])])
        if lst(f.get('result')):
            sb.label_rows('결과', [([f['result']], one)])
        if f.get('diff'):
            sb.label_rows('조건별 차이', [([f['diff']], one)])
    for r, f in flist:
        s1.link(r, 1, '4.기능 정의', at[f['fid']])
    # 5 그리드: 컬럼을 묶음으로, 숨김 컬럼은 한 줄
    sb = SB(wb, '5.그리드', [20, 6, 30, 30, 22, 8, 54], '그리드', p)
    for s in sorted(D.sheets(), key=lambda x: list(e['grids']).index(x)):
        g = e['grids'][s]; meta = {r['column_name']: r for r in D.grid if r['sheet_name'] == s}
        sb.sec(g.get('title') or s)
        if g.get('unused'):
            sb.row([f'사용 안 함: {g["unused"]}'], [(0, 7)]); continue
        sb.row([g['summary']], [(0, 7)], color=SOFT); sb.hdr(['묶음', 'No', '표시 이름', '컬럼', '입력 구분', '고정', '규칙']); n = 0
        for q in g['groups']:
            first = sb.r + 1; nt = g.get('notes') or {}
            for run in col_runs(q['columns'], meta, nt):
                c, m, cnt = run[0], meta[run[0]], len(run); own = nt.get(c)
                one = cnt == 1
                sb.row([f'{q["name"]}\n({q["edit"]})', n + 1 if one else f'{n + 1}~{n + cnt}', m['column_label_name'] if one else f'{m["column_label_name"]} ~ {meta[run[-1]]["column_label_name"]}', c if one else f'{c} ~ {run[-1]}', EDIT_KO.get(m.get('input_tp_cd') or '', m.get('input_tp_cd') or '-'), 'O' if m.get('fixed_flag') == 'Y' else '', own or ('' if sb.r >= first else q.get('rule') or '')], center=(0, 1, 5), nohgt=(0,) if len(q['columns']) > 1 else ())
                n += cnt
            if len(col_runs(q['columns'], meta, nt)) == 1 and len(q['columns']) > 1:
                sb.ws.row_dimensions[first].height = max(sb.ws.row_dimensions[first].height, 36)
            sb.vmerge(first, sb.r, 0)
            notes = [(g.get('notes') or {}).get(c) for c in q['columns']]
            if q.get('rule') and not any(notes):
                sb.vmerge(first, sb.r, 6); sb.ws.cell(first, 8).alignment = Alignment(wrap_text=True, vertical='center', horizontal='left')
            elif q.get('rule') and notes[0]:
                sb.ws.cell(first, 8).value = q['rule'] + '\n' + notes[0]; sb.ws.row_dimensions[first].height = 7 + 14.4 * SB.lines(q['rule'] + '\n' + notes[0], 54)
        hid = [f'{r["column_name"]}' for r in D.grid if r['sheet_name'] == s and r.get('visible_flag') != 'Y']
        if hid:
            sb.row([f'숨김 {len(hid)}개', ', '.join(hid)], [(0, 1), (1, 6)], color=SOFT, center=(0,))
    if not D.grid:
        sb.row(['컬럼 메타 0건'], [(0, 7)])
    # 6 메시지: 메시지 ID 기준 취합
    sb = SB(wb, '6.메시지', [16, 60, 60, 50], '메시지', p); sb.hdr(['메시지 ID', '문구', '조건', '기능']); by = {}
    for f in fs:
        for c in dicts(f.get('checks')):
            for code, t in check_msgs(c, mt, mtx):
                v = by.setdefault((code, t if code == 'ID 없음' else ''), {'t': t, 'c': [], 'f': []})
                v['c'].append(c['cond']); v['f'].append(f'{f["fid"]} {f["name"]}')
    for (code, _t), v in sorted(by.items(), key=lambda x: (not x[0][0].startswith('MSG'), x[0])):
        sb.row([code, v['t'], list(dict.fromkeys(v['c'])), list(dict.fromkeys(v['f']))], center=(0,))
    if not by:
        sb.row(['메시지 없음'], [(0, 4)])
    rule_sheet(wb, D, '7.권한, 조건별 규칙'); program_sheet(wb, D, '8.프로그램, 데이터')  # 2026-11-30 사용자: UI 설계서에 확인 필요 시트 없음(분석서에만 둠)
    return wb


def safe_name(n):
    return re.sub(r'[\\/:*?"<>|\s().]+', '', n)[:40] or 'UI'


def verify_book(f, part, D):
    """다시 열어 확인. 반환 = 문제 목록"""
    wb = openpyxl.load_workbook(f); bad = []
    num = [s for s in wb.sheetnames if re.match(r'\d+\.', s)]
    if len(num) != (5 if part == 'analysis' else 8):
        bad.append(f'본문 시트 {len(num)}개')
    vals = lambda s: [r for r in wb[s].iter_rows(values_only=True)]
    for ws in wb:
        n = sum(1 for r in ws.iter_rows(min_row=2, values_only=True) for v in r if v not in (None, ''))
        if not n:
            bad.append(f'{ws.title} 내용 없음')
        for r in ws.iter_rows(values_only=True):
            for v in r:
                if isinstance(v, str) and LINE_REF.search(v) and not ws.title.startswith('부록'):
                    bad.append(f'{ws.title} 소스 줄 번호: {v[:40]}')
    if wb.sheetnames[0] != '개정이력':
        bad.append('첫 시트가 개정이력이 아님')
    if part == 'design':
        if '확인 필요' in wb.sheetnames:
            bad.append('UI 설계서에 확인 필요 시트가 있음')
        if len(wb['2.화면 구성']._images) != len(D.plan['captures']):
            bad.append('캡처 그림 수가 다름')
        t = '\n'.join(str(v) for r in vals('5.그리드') for v in r if v)
        for x, p0, y in re.findall(r'((\w*?)\d+) ~ (\w+\d+)\b', t):  # 묶은 컬럼을 풀어서 확인
            t += '\n' + '\n'.join(f'{p0}{k}' for k in range(int(x[len(p0):]), int(re.search(r'\d+$', y).group(0)) + 1))
        miss = [c['column_name'] for c in D.grid if c['column_name'] not in t and not (D.de['grids'].get(c['sheet_name']) or {}).get('unused')]
        if miss:
            bad.append(f'그리드 컬럼 빠짐 {len(miss)}개: {", ".join(miss[:5])}')
        t = '\n'.join(str(v) for r in vals('8.프로그램, 데이터') for v in r if v).replace('.\n', '.')
        bad += [f'프로그램 빠짐: {w["proc"]}' for w in D.wiring if w['proc'] and w['proc'] not in t]
    elif D.asis:
        ids = {v for r in vals('부록.AS-IS 항목') for v in r}
        bad += [f'AS-IS 항목 빠짐: {x["id"]}' for x in D.asis if x['id'] not in ids]
    return bad


def cmd_build(sid, part):
    rc = cmd_check(sid, part)
    if rc:
        return rc
    D = Data(sid)
    if not (D.plan.get('author') and D.plan.get('date')):
        out('[FAIL] 작성자, 작성일 입력 없음. VMW UI 설계서 업무에서 입력'); return 3
    if part == 'design' and not isinstance(D.an, dict):
        out('[FAIL] 분석 내용 없음(analysis 먼저)'); return 3
    import doc_archive, doc_style
    kind, folder = ('분석서', '화면분석서') if part == 'analysis' else ('UI설계서', '화면설계서')
    folder = os.path.join(os.environ.get('UIDESIGN_OUT') or os.path.join(ROOT, 'Doc'), folder); os.makedirs(folder, exist_ok=True)
    prefix = f'{sid}_{safe_name(D.plan["name"])}_{kind}'
    v = doc_archive.next_version(folder, prefix)
    wb = build_analysis(D) if part == 'analysis' else build_design(D)
    old = prev_revisions(folder, prefix)
    if part == 'design':  # 사용자 지시 R615(2026-12-16): 화면설계서 개정이력은 최초 작성 1행만 둠. 다시 만들어도 행을 더하지 않고 앞 판 작성일, 작성자 유지
        first = [r for r in old if r[2] == '최초 작성'][:1] or old[:1]
        rev_sheet(wb, D, first or [[f'{v}.0', D.plan['date'], '최초 작성', D.plan['author'], '']])
    else:
        rev_sheet(wb, D, old + [[f'{v}.0', D.plan['date'], '화면 소스, 메타 변경 반영' if old else '최초 작성', D.plan['author'], '']])
    if part == 'design':  # 2026-12-16 사용자 지시 화면설계서 용어(R624, 10_RULES_KEEP.md H26): 저장 직전 design_doc_words.json 용어로 바꿈
        import design_words
        design_words.apply(wb)
    f = os.path.join(folder, f'{prefix}_v{v}.0.xlsx'); wb.save(f)
    bad = verify_book(f, part, D)
    if bad:
        for x in bad[:50]:
            out('[FAIL] 결과 검사: ' + x)
        os.replace(f, os.path.join(D.d, f'_검사실패_{part}.xlsx')); return 5
    if part == 'design':  # 저장 뒤 용어 검사. 개정이력 행 수는 R615 대기 안(20261218064022_SELF)에서 다루므로 경고만 냄
        ww = design_words.check(f)
        for x in [x for x in ww if x[0] == '개정이력']:
            out(f'[경고] 용어 검사: {x[0]} {x[1]} {x[2]} | {x[3]}')
        ww = [x for x in ww if x[0] != '개정이력']
        if ww:
            for x in ww[:50]:
                out(f'[FAIL] 용어 검사: {x[0]} {x[1]} {x[2]} | {x[3]}')
            os.replace(f, os.path.join(D.d, f'_검사실패_{part}.xlsx')); return 5
    if part == 'design':  # 2026-12-16 사용자 지시 '화면 설계서는 TO-BE 기준'(10_RULES_KEEP.md H25): 본문에 AS-IS 컨트롤 이름, 소스 경로가 나오면 실패
        import doc_basis_check
        bb, _n = doc_basis_check.check_design(sid, [f])
        if bb:
            for x in bb[:50]:
                out(f"[FAIL] TO-BE 기준 검사: {x['at']} AS-IS 항목 {x['asis']} | {x['text']}")
            os.replace(f, os.path.join(D.d, f'_검사실패_{part}.xlsx')); return 5
    doc_archive.archive_previous(f)
    out(f'[OK] {rel(f)} (시트 {len(wb.sheetnames)}개, {os.path.getsize(f) // 1024}KB)')
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['prep', 'check', 'build', 'selftest']); ap.add_argument('id', nargs='?', default=''); ap.add_argument('--part', default='all', choices=['analysis', 'design', 'all'])
    ap.add_argument('--no-refresh', action='store_true', help='AS-IS 파싱, TO-BE 파싱, TO-BE 메타를 다시 만들지 않음')
    a = ap.parse_args(); sid = a.id.upper()
    if a.cmd == 'selftest':
        import test_ui_design
        return test_ui_design.main()
    if not ID_RX.match(sid):
        out(f'화면 ID 아님: {a.id}'); return 2
    if a.cmd == 'prep':
        return cmd_prep(sid, not a.no_refresh)
    if a.cmd == 'check':
        return cmd_check(sid, a.part)
    for p in ['analysis', 'design'] if a.part == 'all' else [a.part]:
        rc = cmd_build(sid, p)
        if rc:
            return rc
    return 0


if __name__ == '__main__':
    sys.exit(main())
