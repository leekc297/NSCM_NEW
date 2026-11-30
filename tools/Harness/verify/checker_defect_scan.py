# -*- coding: utf-8 -*-
"""checker_defect_scan.py — 검사기 판정 결함 탐색(2026-11-26 사용자 지시 'VMO 가 지금 하고 있는 보완 작업을 자가진단해서 보완 · 자동 승인')

전 화면 원장(Doc/verify/<ID>/verify_ledger.csv)의 판정 근거를 모아 검사기 결함 후보를 낸다. 파일을 고치지 않는다(읽기만).
VMO 자가진단 S16(tools/VibeManager/orch-checkerscan.js)이 부르고, 결과로 검사기 전용 Claude 진단 → 개선안(자동 반영 대상)을 만든다.
오늘 세션이 손으로 찾은 결함 유형(T649·T655·T656 칸 이름 잘림 · T657 문구 누적 · T659·T660 재지 못한 행 해당없음 · T661 다른 그리드 측정)을 탐지기로 옮겼다.

탐지기(행 단위 · 근거 있는 것만)
  K1 한 글자 칸 이름   대상 '<시트>.<1~2글자 대문자> (' · 'COL:<1~2글자>' — 정규식이 대소문자 섞인 이름을 자른 흔적
  K2 같은 문구 반복    증거 안에 같은 '[머리말] 문장'(20자 이상)이 두 번 이상 — 판정마다 덧붙이며 쌓인 흔적
  K3 재지 못한 해당없음 결과 NA 인데 증거가 측정 실패·검사기 한계·해석 불가·수동 검수 등 '재지 못함'을 말함(11-11 결정 위반 후보)
  K4 결과·증거 어긋남  결과 PASS·NA 인데 증거 머리말이 [미검증]·[측정 실패]·[측정 경로 …] · 결과 FAIL 인데 증거가 측정 전제 미충족·검사기 한계
  K5 칸 값 없음 계산 불가 증거 'COL(X) 없음' — 그 칸이 측정 그리드 행 데이터에 없음(다른 시트·그리드에서 잰 흔적)
  K6 표시 칸 그리드 없음 결과 NA · 증거 '<칸>:? 현재 그리드에 없음' 인데 같은 원장 A5 PASS 증거 '표시=Y' 칸(다른 Division·시트 미측정 · T654)
묶음(미검증 상위 유형)
  C  결과 ERROR·판정필요 행을 증거 모양(대문자 이름·숫자·따옴표 값 정규화)으로 묶어 행 수·화면 수 상위 — 검사기 공백·결함 후보(진단이 판단)
예외 = tools/Harness/rules/checker_scan_ignore.csv(사용자 결정 · 문서 대상) 의 문구가 증거에 있으면 빼고 수만 센다

  python tools/Harness/verify/checker_defect_scan.py [--out <json>] [--top 15] [--min-rows 30] [--if-changed]
  python tools/Harness/verify/checker_defect_scan.py --rerun-list   재측정 대기 화면 순서 표(파일 안 씀)
  python tools/Harness/verify/checker_defect_scan.py --selftest
"""
import csv, collections, glob, hashlib, json, os, re, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
csv.field_size_limit(10 ** 9)
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'checker_scan.json')

RX_K1 = re.compile(r'^[^.()]+\.([A-Z][A-Z0-9]?)\s*\(|\b(?:COL|CELL|COLUMN):([A-Z][A-Z0-9]?)\b')
# 2026-11-27 T692: 머리말 = 한글이 든 대괄호('[미검증]'·'[측정 경로 없음]'). 코드 인덱스·조건식·JSON('[0:2]=="81"' · '[nRow][DefColumns.X]' · '[{"MSG"…') 은 머리말 아님
#   (DMF0005 D3 PASS 'r0 COL(DIVISION_ID)[0:2]=="81" … · r1 …' 20행 · SCP0005 C2 원문 두 줄 인용 · SCP0084 F4 응답 JSON 이 K2 로 잡힘)
RX_K2 = re.compile(r'(\[[^\]\[]{0,28}[가-힣][^\]\[]{0,28}\][^|]{20,120})')
RX_K3 = re.compile(r'검사기 한계(?! 아님)|측정 실패|측정하지 못|미측정|재측정 대상|해석 불가|해석 실패|수동 검수|검증 미완|읽지 못함|찾지 못함|못 잼|못 재')
RX_CITE = re.compile(r'^\[(?:V|T|EG|AD|ES)-[0-9a-f]{8}\]')  # 2026-11-27 T709: ES(E2E 스모크 요약 행) 추가  # 다른 원장 행 인용 조각 머리(2026-11-27 개선안 20261127011428_SELF)
RX_K4_BAD = re.compile(r'^\s*\[(?:미검증|측정 실패|측정 경로[^\]]*|측정 전제 미충족)\]')
RX_K4_FAIL = re.compile(r'측정 전제 미충족|검사기 한계|측정 실패|측정 경로 없음')
RX_K5 = re.compile(r'COL\(([A-Z][A-Z0-9_]+)\) 없음')
# 2026-11-28 개선안 20261128092005_SELF(T654 유형): '<칸>:? 현재 그리드에 없음' 해당없음 · A5 PASS 증거 '표시=Y'
RX_K6 = re.compile(r'([A-Za-z_][A-Za-z0-9_]*):? 현재 그리드에 없음')
RX_A5Y = re.compile(r'표시=Y')


def shown_cols(rows):
    """같은 원장 A5 행 중 결과 PASS · 증거 '표시=Y' 인 칸 이름(대문자) 집합. 칸 이름 = 대상 ' / ' 앞(없으면 증거 '<칸>:' 앞)"""
    out = set()
    for r in rows:
        if (r.get('rule_id') or '') != 'A5' or (r.get('result') or '') != 'PASS' or not RX_A5Y.search(r.get('evidence') or ''):
            continue
        t = (r.get('target') or '').split(' / ')[0].strip()
        if not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_]*', t):
            m = re.match(r'\s*([A-Za-z_][A-Za-z0-9_]*):', r.get('evidence') or '')
            t = m.group(1) if m else ''
        if t:
            out.add(t.upper())
    return out


def ignores():
    out = []
    p = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'checker_scan_ignore.csv')
    if os.path.exists(p):
        for r in csv.DictReader(open(p, encoding='utf-8-sig')):
            if (r.get('pattern') or '').strip():
                out.append((r['pattern'].strip(), r.get('reason') or ''))
    return out


FIXED_FILE = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'checker_scan_fixed.csv')


def fixed_rules(p=None, bad=None):
    """2026-11-27 보완 뒤 재측정 대기(S-C ①): 검사기를 이미 고친 결함(defect·증거 정규식·고친 시각)
    고친 시각보다 앞선 측정의 행은 탐지기·묶음에 다시 올리지 않고 '재측정 대기'로 센다(SSP0015 등 11-14~15 원장 K5 177행 = T661·T668 11-26 보완 전 측정)
    칸: defect · pattern(증거 정규식) · fixed_at · basis(measure = 실측 단계 결함 → e2e_results.json 시각 · judge = 판정 단계 결함 → 원장 시각) · result(비우면 ERROR·판정필요·NA·FAIL)
    2026-11-29 VMO 20261129210408_VISION: 선택 칸 screen(화면 정규식 · 전체 일치) · target(대상 정규식) — 비우면 전부. T691 처럼 시트별로 갈리는 보완분용
      열 수가 머리글과 다르거나 값을 못 읽은 행은 쓰지 않고 bad 목록에 {line, defect, why} 로 담는다(말없이 빠지지 않게)
    반환 (defect, 정규식, 고친 시각, basis, 결과 집합, 화면 정규식 or None, 대상 정규식 or None)"""
    out = []
    p = p or FIXED_FILE
    if os.path.exists(p):
        with open(p, encoding='utf-8-sig', newline='') as fh:
            rd = csv.reader(fh)
            head = next(rd, [])
            for row in rd:
                if not row:
                    continue
                r = dict(zip(head, row)); d = (r.get('defect') or '').strip(); why = ''
                if len(row) != len(head):
                    why = f'열 {len(row)}개(머리글 {len(head)}개)'
                else:
                    try:
                        b = (r.get('basis') or '').strip() or 'measure'
                        if not d or not (r.get('pattern') or '').strip():
                            raise ValueError('defect 또는 pattern 빈 칸')
                        if b not in ('measure', 'judge'):
                            raise ValueError(f'basis {b}')
                        res = {x.strip() for x in (r.get('result') or '').split(';') if x.strip()} or {'ERROR', '판정필요', 'NA', 'FAIL'}
                        fat = datetime.datetime.strptime((r.get('fixed_at') or '').strip(), '%Y-%m-%d %H:%M')
                        rx = [re.compile(x) if x else None for x in ((r.get(k) or '').strip() for k in ('pattern', 'screen', 'target'))]
                        out.append((d, rx[0], fat, b, res, rx[1], rx[2]))
                    except re.error as e:
                        why = f'정규식 오류: {e}'
                    except ValueError as e:
                        why = str(e)
                if why and bad is not None:
                    bad.append({'line': rd.line_num, 'defect': d, 'why': why})
    return out


def measured_at(ledger):
    """{'measure': 화면 마지막 실측 시각(e2e_results.json 수정 시각, 없으면 원장 시각), 'judge': 원장 시각}. 원장은 판정만 다시 돌려도 바뀌어 실측 시각이 아님"""
    d = os.path.dirname(ledger)
    mt = lambda f: datetime.datetime.fromtimestamp(os.stat(f).st_mtime) if os.path.exists(f) else None
    j = mt(ledger); m = mt(os.path.join(d, 'e2e_results.json')) or j
    return {'measure': m, 'judge': j}


def awaiting(r, fx, at, mid=''):
    """고친 결함에 걸리는 낡은 측정·판정 행이면 결함 id, 아니면 ''. at = measured_at() 결과(dict) 또는 시각 하나. mid = 화면(screen 칸 있는 보완 행용)"""
    if not at:
        return ''
    res = r.get('result') or ''
    ev = r.get('evidence') or ''
    for d, rx, fat, b, rs, *lim in fx:
        srx, trx = (lim + [None, None])[:2]
        if (srx and not srx.fullmatch(mid or '')) or (trx and not trx.search(r.get('target') or '')):
            continue
        t = at.get(b) if isinstance(at, dict) else at
        if t is not None and res in rs and t < fat and rx.search(ev):
            return d
    return ''


def rerun_order(aw, times):
    """2026-11-29 VMO 20261129210410_VISION: 재측정 대기를 화면별로 모은 순서(행 수 많은 순). aw = {결함: {basis, by_screen{화면: 행}}} · times = {화면: measured_at()}
    kind = 걸린 결함이 전부 judge 면 '판정만 다시', measure 가 있으면 '다시 잼'"""
    sc = {}
    for d, v in sorted(aw.items()):
        for mid, n in v['by_screen'].items():
            x = sc.setdefault(mid, {'screen': mid, 'rows': 0, 'defects': {}, 'kind': '판정만 다시'})
            x['rows'] += n; x['defects'][d] = n
            if v['basis'] == 'measure':
                x['kind'] = '다시 잼'
    fmt = lambda t: t.strftime('%Y-%m-%d %H:%M') if t else ''
    for mid, x in sc.items():
        x['measured_at'] = fmt(times.get(mid, {}).get('measure')); x['judged_at'] = fmt(times.get(mid, {}).get('judge'))
    return sorted(sc.values(), key=lambda x: (-x['rows'], x['screen']))


def sig(ev):
    k = re.sub(r'[A-Z][A-Z0-9_]{2,}', '<C>', ev or '')
    k = re.sub(r'\d+', '#', k)
    k = re.sub(r"'[^']*'", '<S>', k)
    return k[:90]


def classify(r, ign, shown=None):
    """행 하나 → (탐지기 id 목록, 예외 사유 or ''). shown = 같은 원장 shown_cols() 결과(K6 용, 없으면 K6 안 봄)"""
    ev = r.get('evidence') or ''
    for pat, why in ign:
        if pat in ev:
            return [], why
    res = r.get('result') or ''
    ks = []
    # 2026-11-26 개선안 20261126190221_SELF: K1 오탐 2종 제외. ① 'A / 화면 문구' 의 문구 쪽 '.'(SSP0024 'Post Oper.LT(Day' 7행) = ' / ' 앞만 검사
    #   ② 잡힌 이름이 asis_ref 의 TO-BE 메타 'SHEET_COLUMNS <시트>.<이름>' 에 있는 실제 칸(DMF0020 M0~M9 40행, DMF0068 M1~M9 45행, SCP0108 DV 2행)
    m1 = RX_K1.search((r.get('target') or '').split(' / ')[0])
    if m1:
        nm = m1.group(1) or m1.group(2) or ''
        ar = r.get('asis_ref') or ''; sh = ((r.get('target') or '').split(' / ')[0].split('.')[0]).strip()
        meta = nm and (re.search(r'SHEET_COLUMNS [^|]*?\.' + re.escape(nm) + r'(?![A-Za-z0-9_])', ar)
                       or (m1.group(1) and sh and re.search(r'SHEET_COLUMNS\([^)/]*/' + re.escape(sh) + r'\)', ar)))  # 'META SCM_MST_SHEET_COLUMNS(DMF0020/Sales Price Template)' = 그 시트 메타에서 온 칸(DMF0020 M0~M9 20행)
        if not meta:
            ks.append('K1')
    # 2026-11-27 개선안 20261127011428_SELF: 다른 원장 행을 인용한 묶음 조각('[V-…]', '[T-…]', '[EG-…]', '[AD-…]' 로 시작)은 조각 안에서만 반복을 셈
    #   (DMF0042 V-3b323e85 '[EG-480e08d7] … | [EG-6f9ef8cb] …' 처럼 서로 다른 행 인용이 같은 머리말을 가져도 누적 아님 · 전 원장 10행)
    parts = ev.split(' | ')
    # 2026-11-27 T692: 인용 조각 뒤에 이어지는 인용 없는 조각은 그 인용 행 증거의 꼬리(' | ' 로 이어진 W7 접미 등) — 같은 인용 묶음으로 본다
    #   (SSP0060 B4 '규칙 B4 판정 6행 중 … [V-…] … | [T-…] … | [미검증] 검사기(combo_oracle.py(W1))… | [T-…] … | [미검증] …' 44행: 행마다 1번인 꼬리가 인용 밖 반복으로 잡힘)
    groups = [[]]
    for p in parts:
        if RX_CITE.match(p.strip()):
            groups.append([])
        groups[-1].append(p)
    cited = [' | '.join(g) for g in groups[1:] if g]
    rest = ' | '.join(groups[0])
    # 2026-11-27 T709: 머리말 반복은 한 조각 안이거나, 조각 앞부분(머리말 앞 대상 글자)까지 같을 때만 누적
    #   (SCP0108 D1 'PLANT_NAME: ERROR — [측정 경로 누락] …' | 'LINE_NAME: ERROR — [측정 경로 누락] …' · SCP0111 D1 '기존행 r0 … [그룹 ADMIN 기준 …]' | '신규행 r1 …' = 칸·행마다 한 번씩이라 누적 아님)
    def rep(t):
        across = collections.Counter()
        for p_ in t.split(' | '):
            ms = list(RX_K2.finditer(p_))
            if any(v >= 2 for v in collections.Counter(m.group(1).strip() for m in ms).values()):
                return True
            for m in ms:
                across[(p_[:m.start()].strip(), m.group(1).strip())] += 1
        return any(v >= 2 for v in across.values())
    # 2026-11-27 T692: ' | ' 조각이 글자 그대로 두 번 이상(20자 이상)이어도 누적(SCP0007 H7 'Excel 다운로드 [OK] …' 2회 · 머리말 한글 아님)
    dup = any(v >= 2 for g in groups for v in collections.Counter(p.strip() for p in g if len(p.strip()) >= 20).values())
    if dup or rep(rest) or any(rep(p) for p in cited):
        ks.append('K2')
    # 2026-11-27 T692: 해당없음 근거 뒤 '원 판정:'·'원 실측:' 꼬리는 덮기 전 기록(보존용) — K3 는 그 앞 근거 본문만 봄
    #   (SSP0020 D1·F1·F6 'AS-IS 그리드 읽기 전용 … 검사 대상 없음 · 원 판정: … 수동 검수' · SCP0020 G1 'CR-071 … 검사 대상 아님 · 원 실측: … 찾지 못함' 등 30행)
    ev_k3 = re.split(r'원 (?:판정|실측)(?:\([^)]*\))?\s*:', ev, 1)[0]
    if res == 'NA' and RX_K3.search(ev_k3) and not ev.startswith('[사용자판정]'):
        ks.append('K3')
    # 2026-11-26 개선안 20261126190221_SELF: '[선행 결함 종속 V-…]' FAIL(judge.py 2026-11-19 사용자 지시 종속 FAIL, SCP0096 V-d8f314e2 2행)은 뒤에 붙은 종전 증거로 K4 에 걸지 않음
    if (res in ('PASS', 'NA') and RX_K4_BAD.search(ev)) or (res == 'FAIL' and not ev.lstrip().startswith('[선행 결함 종속') and RX_K4_FAIL.search(ev[:200])):
        ks.append('K4')
    if res in ('ERROR', '판정필요') and RX_K5.search(ev):
        ks.append('K5')
    # 2026-11-28 개선안 20261128092005_SELF: 표시되는 칸(A5 PASS 표시=Y)인데 '현재 그리드에 없음' 해당없음 = 다른 Division·시트에서 재지 않은 흔적(T654)
    if shown and res == 'NA' and any(m.group(1).upper() in shown for m in RX_K6.finditer(ev)):
        ks.append('K6')
    return ks, ''


NAMES = {'K1': '한 글자 칸 이름(정규식 잘림 흔적)', 'K2': '같은 문구 반복(판정마다 누적)', 'K3': '재지 못한 행의 해당없음(미검증 원칙 위반 후보)',
         'K4': '결과와 증거 어긋남', 'K5': "칸 값 없음 'COL(X) 없음'(다른 그리드 측정 흔적)",
         'K6': "표시되는 칸의 '현재 그리드에 없음' 해당없음(다른 Division·시트 미측정)"}


def fingerprint(files):
    h = hashlib.sha1()
    for f in files:
        try:
            st = os.stat(f); h.update(f'{f}|{st.st_mtime_ns}|{st.st_size}'.encode())
        except OSError:
            pass
    ip = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'checker_scan_ignore.csv')
    for x in (ip, FIXED_FILE, os.path.abspath(__file__)):  # 2026-11-29: 결과 모양이 바뀌면(스캔 코드 수정) --if-changed 가 지난 결과를 쓰지 않게 탐지기 파일도 넣음
        if os.path.exists(x):
            h.update(open(x, 'rb').read())
    return h.hexdigest()[:16]


def scan(top=15, min_rows=30):
    files = sorted(glob.glob(os.path.join(ROOT, 'Doc', 'verify', '*', 'verify_ledger.csv')))
    ign = ignores()
    det = {k: {'id': k, 'name': NAMES[k], 'rows': 0, 'screens': set(), 'samples': []} for k in NAMES}
    clus = {}
    ignored = collections.Counter(); total = 0
    fbad = []; fx = fixed_rules(bad=fbad); aw = {}; times = {}
    for f in files:
        mid = os.path.basename(os.path.dirname(f))
        try:
            rows = list(csv.DictReader(open(f, encoding='utf-8-sig')))
        except (OSError, UnicodeDecodeError):
            continue
        at = measured_at(f) if fx else None
        shown = shown_cols(rows)
        for r in rows:
            total += 1
            ks, why = classify(r, ign, shown)
            if why:
                ignored[why[:60]] += 1; continue
            wd = awaiting(r, fx, at, mid)
            if wd:
                b = next(x[3] for x in fx if x[0] == wd)
                a = aw.setdefault(wd, {'rows': 0, 'screens': set(), 'measured': {}, 'basis': b, 'by_screen': collections.Counter()}); times[mid] = at; a['rows'] += 1; a['by_screen'][mid] += 1; a['screens'].add(mid); a['measured'][mid] = at[b].strftime('%Y-%m-%d %H:%M')
                continue
            for k in ks:
                d = det[k]; d['rows'] += 1; d['screens'].add(mid)
                if len(d['samples']) < 6 and mid not in {s['menu_id'] for s in d['samples']}:
                    d['samples'].append({'menu_id': mid, 'row_id': r.get('row_id'), 'rule_id': r.get('rule_id'), 'result': r.get('result'), 'target': (r.get('target') or '')[:80], 'evidence': (r.get('evidence') or '')[:300]})
            if (r.get('result') or '') in ('ERROR', '판정필요'):
                key = (r.get('rule_id') or '', r.get('result') or '', sig(r.get('evidence')))
                c = clus.setdefault(key, {'rule_id': key[0], 'result': key[1], 'sig': key[2], 'rows': 0, 'screens': set(), 'samples': []})
                c['rows'] += 1; c['screens'].add(mid)
                if len(c['samples']) < 3 and mid not in {s['menu_id'] for s in c['samples']}:
                    c['samples'].append({'menu_id': mid, 'row_id': r.get('row_id'), 'target': (r.get('target') or '')[:80], 'evidence': (r.get('evidence') or '')[:300]})
    cl = sorted((c for c in clus.values() if c['rows'] >= min_rows and len(c['screens']) >= 2), key=lambda c: -c['rows'])[:top]
    for c in cl:
        c['screens'] = sorted(c['screens'])
    dl = []
    for d in det.values():
        d['screens'] = sorted(d['screens'])
        dl.append(d)
    return {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'ledgers': len(files), 'rows': total, 'fingerprint': fingerprint(files),
            'detectors': dl, 'clusters': cl, 'ignored': dict(ignored), 'ignore_file': 'tools/Harness/rules/checker_scan_ignore.csv',
            'awaiting_rerun': {k: {'rows': v['rows'], 'screens': sorted(v['screens']), 'basis': v['basis'], 'measured': v['measured']} for k, v in sorted(aw.items())},
            'rerun_order': rerun_order(aw, times),
            'fixed_file': 'tools/Harness/rules/checker_scan_fixed.csv', 'fixed_bad': fbad}


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        print('PASS' if c else 'FAIL', n); ok = ok and bool(c)
    ign = [('직접 일치하는 요소 없음 — 규칙 전반', '사용자 결정')]
    chk('K1 한 글자 칸', classify({'target': 'Distribution Route.O (Pick)', 'evidence': '', 'result': 'NA'}, ign)[0] == ['K1'])
    chk('K1 COL:I', 'K1' in classify({'target': 'E3|COL:I', 'evidence': '', 'result': 'ERROR'}, ign)[0])
    chk('K1 정상 이름 아님', classify({'target': 'Main.ITEM_ID (Item)', 'evidence': '', 'result': 'PASS'}, ign)[0] == [])
    ev2 = ' | [미검증] 검사기(auth)가 이 대상을 실행하지 못함 — 검증 엔진 확장 대상 | [미검증] 검사기(auth)가 이 대상을 실행하지 못함 — 검증 엔진 확장 대상'
    chk('K2 문구 반복', 'K2' in classify({'target': 'x', 'evidence': ev2, 'result': 'ERROR'}, ign)[0])
    chk('K3 재지 못한 NA', 'K3' in classify({'target': 'x', 'evidence': 'MSG00002: 위반 입력 자동 생성 불가(검사기 한계)', 'result': 'NA'}, ign)[0])
    chk('K3 근거 있는 NA 아님', classify({'target': 'x', 'evidence': 'AS-IS InsertButton 없음(신규행 시나리오 없음)', 'result': 'NA'}, ign)[0] == [])
    chk('K4 NA 인데 [미검증]', 'K4' in classify({'target': 'x', 'evidence': '[미검증] 칸 해석 불가', 'result': 'NA'}, ign)[0])
    chk('K4 FAIL 인데 측정 전제 미충족', 'K4' in classify({'target': 'x', 'evidence': '[측정 전제 미충족] 조회 0행', 'result': 'FAIL'}, ign)[0])
    # 2026-11-26 개선안 20261126190221_SELF 오탐 표본
    chk('K1 메타에 있는 두 글자 칸(M0) = 탐지 없음', classify({'target': 'Sales Price Template.M0 (M0)', 'asis_ref': 'TO-BE SHEET_COLUMNS Sales Price Template.M0 VISIBLE=Y', 'evidence': '', 'result': 'NOT_RUN'}, ign)[0] == [])
    chk('K1 시트 메타 근거(SHEET_COLUMNS(ID/시트)) 칸 = 탐지 없음 · 다른 시트 메타면 유지', classify({'target': 'Sales Price Template.M0 (M0)', 'asis_ref': 'META SCM_MST_SHEET_COLUMNS(DMF0020/Sales Price Template)', 'evidence': '', 'result': 'NOT_RUN'}, ign)[0] == [] and classify({'target': 'Distribution Route.O (Pick)', 'asis_ref': 'META SCM_MST_SHEET_COLUMNS(X/Other)', 'evidence': '', 'result': 'NA'}, ign)[0] == ['K1'])
    chk('K1 화면 문구 쪽 점(Post Oper.LT) = 탐지 없음', classify({'target': 'POST_OPER_LT / Post Oper.LT(Day', 'evidence': '', 'result': 'PASS'}, ign)[0] == [])
    chk('K1 메타에 없는 한 글자 칸(Distribution Route.O) = K1 유지', classify({'target': 'Distribution Route.O (Pick)', 'asis_ref': 'TO-BE SHEET_COLUMNS Distribution Route.OPERATION_ID VISIBLE=Y', 'evidence': '', 'result': 'NA'}, ign)[0] == ['K1'])
    chk('K4 선행 결함 종속 FAIL = 탐지 없음', classify({'target': 'x', 'evidence': '[선행 결함 종속 V-eb856b69] 앞 결함 때문에 FAIL | [측정 경로 없음] 탭 전환 실패', 'result': 'FAIL'}, ign)[0] == [])
    # 2026-11-27 개선안 20261127011428_SELF 오탐 표본
    evc = '[EG-480e08d7] [측정] 조회 버튼 눌러 그리드 12행 확인 완료 | [EG-6f9ef8cb] [측정] 조회 버튼 눌러 그리드 12행 확인 완료'
    chk('K2 서로 다른 행 인용 묶음 = 탐지 없음', 'K2' not in classify({'target': 'x', 'evidence': evc, 'result': 'PASS'}, ign)[0])
    evc2 = '[V-4c9f9912] [미검증] 검사기(auth)가 실행하지 못함 — 엔진 확장 | [미검증] 검사기(auth)가 실행하지 못함 — 엔진 확장 | [미검증] 검사기(auth)가 실행하지 못함 — 엔진 확장'
    chk('K2 인용 밖 조각 반복 = K2 유지', 'K2' in classify({'target': 'x', 'evidence': evc2, 'result': 'ERROR'}, ign)[0])
    # 2026-11-27 T692 오탐 표본(실원장 문구)
    evd3 = 'r0 COL(EDIT_FLAG)=="Y" && !(COL(DIVISION_ID)[0:2]=="81") (계정 ADMIN · Div \'40\') → ITEM_TYPE 편집=false OK · r1 COL(EDIT_FLAG)=="Y" && !(COL(DIVISION_ID)[0:2]=="81") (계정 ADMIN · Div \'40\') → ITEM_TYPE 편집=false OK'
    chk('K2 조건식 인덱스 [0:2] 반복 = 탐지 없음', 'K2' not in classify({'target': 'x', 'evidence': evd3, 'result': 'PASS'}, ign)[0])
    evc5 = 'LT_SUM: 값 대입뿐 · AS-IS spdMainDataModel_Changed:1031 dt.Rows[nRow][DefColumns.LT_SUM] = strLtSum | spdMainDataModel_Changed:1036 dt.Rows[nRow][DefColumns.LT_SUM] = strLtSum'
    chk('K2 원문 코드 인덱스 두 줄 인용 = 탐지 없음', 'K2' not in classify({'target': 'x', 'evidence': evc5, 'result': 'NA'}, ign)[0])
    evh7 = "E2E smoke 공통 'Excel 다운로드' [OK] 'BOD_20261114_073632.xlsx' 7253B | E2E smoke 공통 'Excel 다운로드' [OK] 'BOD_20261114_073632.xlsx' 7253B"
    chk('K2 같은 조각 글자 그대로 2회(머리말 영문) = K2', 'K2' in classify({'target': 'x', 'evidence': evh7, 'result': 'PASS'}, ign)[0])
    # 2026-11-27 T709 오탐 표본(실원장 문구) · 누적 표본
    evcol = "AS-IS 문장 '_si.LockColumn' 판정 — PLANT_NAME: ERROR — [측정 경로 누락] 탭 'CUTOFF' 전환 실패(Division 순회 포함) — 이 시트 컬럼 미측정 | LINE_NAME: ERROR — [측정 경로 누락] 탭 'CUTOFF' 전환 실패(Division 순회 포함) — 이 시트 컬럼 미측정"
    chk('K2 칸마다 같은 머리말(앞 대상 다름) = 탐지 없음', 'K2' not in classify({'target': 'x', 'evidence': evcol, 'result': 'ERROR'}, ign)[0])
    eves = "규칙 F1 판정 3행 중 미검증 2 — [ES-cd72403b] authcrud jooyong026: [측정 전제 미충족: 시험 행 저장 요청 없음(saveCalls=0)] 화면 검증에 막힘 · mode=insert save=Y | [ES-9b3831e2] crud: [측정 전제 미충족: 시험 행 저장 요청 없음(saveCalls=0)] 화면 검증에 막힘 · mode=insert save=Y"
    chk('K2 ES 인용 묶음 = 탐지 없음', 'K2' not in classify({'target': 'x', 'evidence': eves, 'result': 'ERROR'}, ign)[0])
    evuv = "[사용자판정] FAIL — 추가 행 품목 선택 때 기본값 재설정 없음 — 오류(사용자 판정 '오류로 판정') · 추가 행 기간 칸·Active 를 먼저 바꾼 뒤 품목 1건 선택 시 AS-IS 1·Y 로 되돌림(cs:5292~5310) · TO-BE 유지 (사용자(대화) 2026-11-17) — 실측: 실측[T-25489c40]: [사용자판정] FAIL — 추가 행 품목 선택 때 기본값 재설정 없음 — 오류(사용자 판정 '오류로 판정') · 추가 행 기간 칸·Active 를 먼저 바꾼 뒤 품목 1건 선택 시 AS-IS 1·Y 로 되돌림(cs:5292~5310) · TO-BE 유지 (사용자(대화) 2026-11-17) — 실측: x"
    chk('K2 한 조각 안 사용자판정 겹침 = K2 유지', 'K2' in classify({'target': 'x', 'evidence': evuv, 'result': 'FAIL'}, ign)[0])
    # 2026-11-28 VMO 20261128180645_SELF(R276): judge.py 머리말 벗기기 = 잘려 끝 구분자 없는 겹도 벗김 · 판 4회 반복 뒤 1겹
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import judge as _jg
    u_tb = 'TO BE RULE 로 오류 아님 TO-BE 에서는 MODEL/NICKNAME 하나의 선택 처리'
    cut = f'[사용자판정] {u_tb} — 실측: 실측[T-34703d0c]: [사용자판정] TO BE RU'
    ev_r = cut
    for _ in range(4):  # mapping_trace 감싸기 → judge 사용자판정 덧붙이기(judge.py 같은 [:700]·[:1500])
        ev_r = (f'[사용자판정] {u_tb} — 실측: ' + _jg.strip_user_layers(f'실측[T-34703d0c]: {ev_r}')[:700])[:1500]
    ev_m = '[사용자판정] PASS — 실측: 실측[T-34703d0c]: 대조표 14행 연결'
    chk('R276 잘린 사용자판정 겹 = 비움 · 4회 반복 뒤 사용자판정 1겹 · 실측 본문은 남김',
        _jg.strip_user_layers(cut) == '' and _jg.strip_user_layers('실측[T-34703d0c]: ' + cut) == ''
        and ev_r.count('[사용자판정]') == 1 and ev_r.count('실측[T-34703d0c]') == 0
        and _jg.strip_user_layers(ev_m) == '실측[T-34703d0c]: 대조표 14행 연결' and _jg.strip_user_layers('대조표 14행') == '대조표 14행')
    _t = "[측정 경로 누락] 탭 'CUTOFF' 전환 실패(Division 순회 포함) — 이 시트 컬럼 미측정 · 조회 Div 81 · 계정 ADMIN · 프로브 r0 r1 r2 모두 시트 전환 전 단계에서 멈춤 · 재측정 필요 · 다음 CheckList 때 같은 계정으로 다시 잼"
    evsame = f"PLANT_NAME: {_t} · 1회차 | PLANT_NAME: {_t} · 2회차"
    chk('K2 앞 대상까지 같은 머리말 2회 = K2 유지', 'K2' in classify({'target': 'x', 'evidence': evsame, 'result': 'ERROR'}, ign)[0])
    chk("K3 '검사기 한계 아님' 부정 문구 = 탐지 없음", 'K3' not in classify({'target': 'x', 'evidence': 'ENERGE_WH: 음수 값 표본 없음 · 편집 가능 행 없음 — 측정 재료 없음(데이터 조건 · 검사기 한계 아님)', 'result': 'NA'}, ign)[0])
    evna = "AS-IS 그리드 읽기 전용 — 전 컬럼 기존행 잠금 · 신규행 없음 → 검사 대상 없음 · 원 판정: [측정 경로 없음] 편집 가능 컬럼 없음 — 저장 세부 미측정(D1 참조)"
    chk("K3 '원 판정:' 꼬리의 측정 실패 문구 = 탐지 없음 · 본문에 있으면 K3", 'K3' not in classify({'target': 'x', 'evidence': evna, 'result': 'NA'}, ign)[0]
        and 'K3' in classify({'target': 'x', 'evidence': '대상 칸 해석 불가 · 원 실측: 칸 있음', 'result': 'NA'}, ign)[0])
    chk('K5 칸 값 없음', 'K5' in classify({'target': 'x', 'evidence': '조건 평가 불가: COL(ERP_STATUS) 없음', 'result': 'ERROR'}, ign)[0])
    # 2026-11-28 개선안 20261128092005_SELF K6(SSP0015 V-3ed7cc08 · DMF0005 SOLDTO_DESCRIPTION 표본)
    a5 = [{'rule_id': 'A5', 'result': 'PASS', 'target': 'REMARKS / Remarks', 'evidence': "REMARKS: AS-IS(Div 40) '기본' ↔ TO-BE 표시=Y (TO-BE 메타 VISIBLE=Y)"},
          {'rule_id': 'A5', 'result': 'PASS', 'target': 'SOLDTO_DESCRIPTION / Sold To', 'evidence': "SOLDTO_DESCRIPTION: AS-IS 숨김 ↔ TO-BE 표시=N"}]
    sh = shown_cols(a5)
    chk('K6 표시=Y 칸의 현재 그리드에 없음 NA = K6', 'K6' in classify({'target': 'Hold stock.REMARKS (Remarks)', 'evidence': '기존행 r0 REMARKS: 현재 그리드에 없음(Division·개인화·다른 시트) — 표시 여부는 A5 행에서 판정', 'result': 'NA'}, ign, sh)[0])
    chk('K6 표시=N 칸 = 탐지 없음', 'K6' not in classify({'target': 'Main.SOLDTO_DESCRIPTION (Sold To)', 'evidence': 'SOLDTO_DESCRIPTION 현재 그리드에 없음', 'result': 'NA'}, ign, sh)[0])
    chk('K6 A5 행 없음 = 탐지 없음', 'K6' not in classify({'target': 'Hold stock.REMARKS (Remarks)', 'evidence': 'REMARKS 현재 그리드에 없음', 'result': 'NA'}, ign, shown_cols([]))[0])
    chk('예외 = 사용자 결정 문구', classify({'target': 'x', 'evidence': '규칙 F1 ... 직접 일치하는 요소 없음 — 규칙 전반 상속', 'result': 'NA'}, ign) == ([], '사용자 결정'))
    chk('묶음 서명 정규화', sig("ITEM_ID 12행 'abc' 없음") == sig("SITE_CODE 3행 'x' 없음"))
    # 2026-11-27 보완 뒤 재측정 대기
    AR = {'ERROR', '판정필요', 'NA', 'FAIL'}; D = datetime.datetime
    fx = [('T661', re.compile(r'조건 평가 불가\] 기존행 .*COL\(ERP_STATUS\) 없음'), D(2026, 11, 26, 14, 36), 'measure', AR),
          ('T657', re.compile(r'W7\).*W7\)'), D(2026, 11, 26, 13, 37), 'judge', AR),
          ('T659', re.compile(r'위반 입력 자동 생성 불가\(검사기 한계'), D(2026, 11, 26, 14, 17), 'measure', {'NA'})]
    rk = {'result': 'ERROR', 'evidence': '[조건 평가 불가] 기존행 DIVISION_ID: … 조건 평가 불가: COL(ERP_STATUS) 없음'}
    chk('재측정 대기 = 고친 시각 전 측정만 · 뒤 측정은 탐지기 유지 · PASS 행 제외',
        awaiting(rk, fx, D(2026, 11, 15, 9, 0)) == 'T661' and awaiting(rk, fx, D(2026, 11, 27, 9, 0)) == ''
        and awaiting({**rk, 'result': 'PASS'}, fx, D(2026, 11, 15)) == '' and awaiting(rk, fx, None) == '')
    r7 = {'result': 'ERROR', 'evidence': ' | [미검증] a(작업 원장 W7) | [미검증] a(작업 원장 W7)'}
    chk('판정 단계 결함 = 원장 시각 기준(실측이 옛것이어도 판정을 다시 돌렸으면 대기 아님)',
        awaiting(r7, fx, {'measure': D(2026, 11, 14), 'judge': D(2026, 11, 14)}) == 'T657' and awaiting(r7, fx, {'measure': D(2026, 11, 14), 'judge': D(2026, 11, 27)}) == '')
    r9 = {'result': 'NA', 'evidence': 'MSG00004: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님)'}
    chk('결과 칸 지정(NA) = 다른 결과 행은 대기 아님', awaiting(r9, fx, D(2026, 11, 14)) == 'T659' and awaiting({**r9, 'result': 'ERROR'}, fx, D(2026, 11, 14)) == '')
    import tempfile
    tp = os.path.join(tempfile.mkdtemp(), 'f.csv')
    open(tp, 'w', encoding='utf-8', newline='').write('defect,pattern,fixed_at,basis,result,where\nT1,a\\(b,2026-11-26 14:36,,,x\nT2,[,2026-11-26 14:36,measure,,bad\nT3,c,2026-13-01 00:00,judge,,bad\nT4,d,2026-11-26 14:36,other,,bad\nT5,e,2026-11-26 14:36,judge,NA;FAIL,x\n')
    fr = fixed_rules(tp)
    chk('보완 목록 읽기 = 잘못된 정규식·시각·basis 행 건너뜀 · basis 기본 measure · 결과 칸 ; 구분', [x[0] for x in fr] == ['T1', 'T5'] and fr[0][3] == 'measure' and fr[1][4] == {'NA', 'FAIL'})
    rb = []
    chk('보완 목록 실파일 읽힘 · 못 읽은 행 0', len(fixed_rules(bad=rb)) >= 17 and rb == [])
    # 2026-11-29 VMO 20261129210408_VISION: screen · target 칸 · fixed_bad
    open(tp, 'w', encoding='utf-8', newline='').write('defect,pattern,fixed_at,basis,result,where,screen,target\nT1,신규행 없음,2026-11-27 13:04,measure,ERROR,x,SSP0021|SSP0060,^(?:MES Stock|Shipment Plan)\\.\n'
                                                      'T2,[,2026-11-26 14:36,measure,,bad,,\nT3,a,2026-11-26 14:36,measure,,x\nT4,a,b,2026-11-26 14:36,measure,,x,,\nT5,a,2026-11-26 14:36,other,,x,,\nT6,a,2026-11-26 14:36,judge,,x,,(\nT7,a,2026-11-26 14:36,judge,,x,,\n')
    bad = []; f2 = fixed_rules(tp, bad)
    rt = {'result': 'ERROR', 'target': 'MES Stock.ITEM_ID (Model)', 'evidence': '[측정 경로 없음] 조회 후 Insert 했으나 신규행 없음'}; old = D(2026, 11, 15)
    chk('target 일치 · screen 일치 = 재측정 대기', awaiting(rt, f2, old, 'SSP0021') == 'T1' and awaiting({**rt, 'target': 'Shipment Plan.X'}, f2, old, 'SSP0060') == 'T1')
    chk('target 불일치(Insert 시트 안 · 비슷한 이름 시트) = 대기 아님', awaiting({**rt, 'target': 'Shipment Plan Detail.X'}, f2, old, 'SSP0021') == '' and awaiting({**rt, 'target': 'Hold stock.X'}, f2, old, 'SSP0021') == '' and awaiting({**rt, 'target': 'ITEM_ID'}, f2, old, 'SSP0021') == '')
    chk('screen 불일치 · 화면 모름 = 대기 아님(부분 일치 아님)', awaiting(rt, f2, old, 'SSP0023') == '' and awaiting(rt, f2, old, 'SSP00210') == '' and awaiting(rt, f2, old) == '')
    chk('잘못된 행 = fixed_bad 에 줄 번호·사유(정규식·열 부족·열 넘침·basis·target 정규식)', [x[0] for x in f2] == ['T1', 'T7'] and [b['line'] for b in bad] == [3, 4, 5, 6, 7] and '정규식' in bad[0]['why'] and bad[1]['why'] == '열 6개(머리글 8개)' and bad[2]['why'] == '열 9개(머리글 8개)' and 'basis' in bad[3]['why'] and '정규식' in bad[4]['why'])
    chk('빈 screen · target 칸 = 종전처럼 전 화면·전 대상', awaiting({'result': 'ERROR', 'evidence': 'a'}, f2, old) == 'T7' and awaiting({'result': 'ERROR', 'evidence': 'a', 'target': 'z'}, f2, old, 'DMF0042') == 'T7')
    # 2026-11-29 VMO 20261129210410_VISION: 재측정 대기 화면 순서
    ro = rerun_order({'T1': {'basis': 'measure', 'by_screen': {'A': 2, 'B': 5}}, 'T2': {'basis': 'judge', 'by_screen': {'A': 4, 'C': 5}}}, {'A': {'measure': D(2026, 11, 14, 23, 43), 'judge': D(2026, 11, 15, 8, 58)}})
    chk('재측정 순서 = 화면별 합계 · 행 수 많은 순 · 측정 시각', [(x['screen'], x['rows'], x['defects']) for x in ro] == [('A', 6, {'T1': 2, 'T2': 4}), ('B', 5, {'T1': 5}), ('C', 5, {'T2': 5})] and ro[0]['measured_at'] == '2026-11-14 23:43' and ro[0]['judged_at'] == '2026-11-15 08:58' and ro[1]['measured_at'] == '' and rerun_order({}, {}) == [])
    chk("재측정 구분 = judge 뿐이면 '판정만 다시' · measure 가 있으면 '다시 잼'", [x['kind'] for x in ro] == ['다시 잼', '다시 잼', '판정만 다시'])
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


if __name__ == '__main__':
    # 2026-11-29: 모르는 옵션(--help 등)이면 사용법만 찍고 끝냄(스캔이 돌아 기본 결과 파일을 덮어쓰지 않게)
    bad = [x for x in sys.argv[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--top', '--min-rows', '--if-changed', '--rerun-list')]
    if bad:
        print(__doc__); sys.exit(0 if set(bad) <= {'-h', '--help'} else 2)
    if '--selftest' in sys.argv:
        sys.exit(selftest())
    a = sys.argv
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF
    top = int(a[a.index('--top') + 1]) if '--top' in a else 15
    mr = int(a[a.index('--min-rows') + 1]) if '--min-rows' in a else 30
    if '--rerun-list' in a:
        r = scan(top, mr)
        print(f"재측정 대기 {sum(x['rows'] for x in r['rerun_order'])}행/{len(r['rerun_order'])}화면(결함별 합 {sum(v['rows'] for v in r['awaiting_rerun'].values())}행)")
        for i, x in enumerate(r['rerun_order'], 1):
            print(f"{i}\t{x['screen']}\t{x['rows']}행\t{x['kind']}\t측정 {x['measured_at']}\t판정 {x['judged_at']}\t" + ', '.join(f'{k} {n}' for k, n in sorted(x['defects'].items(), key=lambda z: -z[1])))
        for b in r['fixed_bad']:
            print(f"보완 목록 못 읽은 행 {b['line']}줄 {b['defect']}: {b['why']}")
        sys.exit(0)
    if '--if-changed' in a and os.path.exists(out):
        try:
            prev = json.load(open(out, encoding='utf-8'))
            if prev.get('fingerprint') == fingerprint(sorted(glob.glob(os.path.join(ROOT, 'Doc', 'verify', '*', 'verify_ledger.csv')))):
                print(f"[checker_scan] 원장 변화 없음 — 지난 결과 유지({prev.get('at')})"); sys.exit(0)
        except (OSError, ValueError):
            pass
    r = scan(top, mr)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    t = out + '.tmp'
    json.dump(r, open(t, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    os.replace(t, out)
    print(f"[checker_scan] 원장 {r['ledgers']}개 · {r['rows']}행 · 탐지 " + ' · '.join(f"{d['id']} {d['rows']}행/{len(d['screens'])}화면" for d in r['detectors']) + f" · 미검증 묶음 {len(r['clusters'])}개 · 예외 {sum(r['ignored'].values())}행 · 재측정 대기 " + (' · '.join(f"{k} {v['rows']}행/{len(v['screens'])}화면" for k, v in r['awaiting_rerun'].items()) or '0') + (' · 보완 목록 못 읽은 행 ' + ', '.join(f"{b['line']}줄({b['why']})" for b in r['fixed_bad']) if r['fixed_bad'] else '') + f" → {os.path.relpath(out, ROOT)}")
