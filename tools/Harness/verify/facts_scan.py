# -*- coding: utf-8 -*-
"""facts_scan.py — AS-IS 사실 추출기 미해결 값 묶음 탐지(2026-11-28 VMO 개선안 20261128093534_SELF)

AsisFacts 추출 결과에서 값을 못 정한 곳을 유형별로 묶어 낸다. 파일을 고치지 않는다(읽기만).
VMO 작업 영역 FACTS(tools/Harness/rules/vmo_work_areas.csv)의 탐지기로 orch-sessionwork.js 가 부른다.

입력
  Doc/asisfacts/endpoint_usage.csv           commented=0 이고 status 가 아래 셋인 행
    UNRESOLVED          호출 대상 SP·쿼리 ID 를 못 정함            → 후보식 모양(문자열·숫자 정규화)으로 묶음
    WRAPS_FOX_REQUEST   요청 객체 전달 지점(원 생성 지점에서 해석) → 전파 경로(via)로 묶음
    BIZ_NOT_FOUND       FoxBizRequest 대상 BLL 메서드 없음         → key(biz:클래스.메서드)로 묶음
  Doc/asisfacts/screens/<ID>/combo_src.csv  unresolved 칸이 빈칸이 아닌 행
    COMBO_UNRESOLVED    콤보 원천 미해결                           → 사유 문구(변수 이름·숫자 정규화)로 묶음
예외 = tools/Harness/rules/facts_scan_ignore.csv (kind,screen,pattern,reason,decided_at,by · kind·screen 정규식 전체 일치 · pattern 정규식 검색)
totals = 예외 적용 전 원시 건수(endpoint_usage_summary.txt 와 같은 기준) · clusters = 예외를 뺀 나머지 · ignored = 예외 사유별 건수
totals 의 INPUT_* 는 입력 파일 시각 비교이고 endpoint_usage_summary.txt 와 무관하다. 묶음으로 올리지 않는다(2026-11-29 개선안 20261129062611_SELF)
  INPUT_MIXED  추출 결과 13종 csv(MIX_CSV) 중 endpoint_usage.csv 보다 새 파일 수(Program.cs 는 endpoint_usage.csv 를 뒤에 쓴다)
  INPUT_STALE  추출기 소스(tools/AsisFacts/src/*.cs · asisfacts.json) 중 endpoint_usage.csv 보다 새 파일 수
  INPUT_ORDER  files.csv·calls.csv·members.csv 의 행 순서(2026-11-30 개선안 20261130112713_SELF · T759). 파일 경로 순(Ordinal, Program.cs ForOrdered)이 깨진 파일 수 + seq 가 줄어드는 행 수
               파일별 값은 결과 input_order. 파일이나 열이 없어 못 잰 csv 가 있으면 null(미측정)
TO-BE 화면 사실 멈춤(2026-12-01 개선안 20261130224535_SELF · T669, T670). Doc/tobefacts/screens/_index.csv 와 그 화면의 <ID>_summary.md 를 봄
    TOBE_PACK  _index.csv 없음(또는 0행) · dts_sheets 열 없음(추출 뒤 Pack 미완료) · 화면 summary.md 없음 · summary.md 가 _index.csv 보다 10분 넘게 오래됨
               묶음은 건수와 상관없이 맨 앞. _index.csv 에 없는 화면 폴더는 보지 않음. _index.csv 가 30분 안에 바뀌었으면 추출 중으로 보고 재지 않음(totals null)
               FE 소스가 바뀌었는데 추출을 안 돈 것은 보지 않음(prereq.py P5 가 화면마다 봄)

  python tools/Harness/verify/facts_scan.py [--out <json>] [--top 20] [--if-changed]
  python tools/Harness/verify/facts_scan.py --selftest
"""
import collections, csv, datetime, glob, hashlib, json, os, re, shutil, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402  쓰기 실패 다시 시도(VMO 20261130112707_SELF)
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
FACTS = os.path.join(ROOT, 'Doc', 'asisfacts')
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_FACTS.json')
IGN = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'facts_scan_ignore.csv')
SRC = os.path.join(ROOT, 'tools', 'AsisFacts')
MIX_CSV = ('calls.csv', 'controls.csv', 'events.csv', 'files.csv', 'foxquery_endpoints.csv', 'foxquery_params.csv', 'foxquery_sql_refs.csv',
           'grid_code.csv', 'literals.csv', 'members.csv', 'meta_reads.csv', 'props.csv', 'trivia_fragments.csv')
ORDER_CSV = ('files.csv', 'calls.csv', 'members.csv')
EP_KINDS = ('UNRESOLVED', 'WRAPS_FOX_REQUEST', 'BIZ_NOT_FOUND')
CODE = {'UNRESOLVED': 'U', 'WRAPS_FOX_REQUEST': 'W', 'BIZ_NOT_FOUND': 'B', 'COMBO_UNRESOLVED': 'C', 'TOBE_PACK': 'T'}
TOBE = os.path.join(ROOT, 'Doc', 'tobefacts', 'screens')
TOBE_LAG = 600    # 정상 Pack 에서 summary.md 와 _index.csv 시각 차 = 5초(2026-12-01 06:58:56 ~ 06:59:01)
TOBE_BUSY = 1800  # prereq.py P5 의 run.ps1 실행 제한 시간
csv.field_size_limit(10 ** 9)


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def rd(p):
    if not os.path.exists(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def norm(s):
    s = re.sub(r'"(?:[^"\\]|\\.)*"', '"…"', (s or '').strip())
    return re.sub(r'\d+', 'N', s)


def combo_files(base):
    return sorted(glob.glob(os.path.join(base, 'screens', '*', 'combo_src.csv')))


def ignores(path=IGN):
    """[(kind 정규식, screen 정규식, 문구 정규식, 사유)] — 빈 칸은 전부"""
    out = []
    for r in rd(path):
        try:
            out.append((re.compile(r.get('kind') or '.*'), re.compile(r.get('screen') or '.*'), re.compile(r.get('pattern') or '.*'), r.get('reason', '')))
        except re.error:
            continue
    return out


def ignored(ign, kind, sid, text):
    for k_, s_, p_, why in ign:
        if k_.fullmatch(kind) and s_.fullmatch(sid or '') and p_.search(text or ''):
            return why or '예외'
    return ''


def src_files(src=SRC):
    return sorted(glob.glob(os.path.join(src, 'src', '*.cs'))) + [os.path.join(src, 'asisfacts.json')]


def input_state(base=FACTS, src=SRC):
    """추출 결과 섞임 · 추출기 소스보다 오래된 결과 건수(파일 시각 비교)"""
    ep = os.path.join(base, 'endpoint_usage.csv')
    if not os.path.exists(ep):
        return {'INPUT_MIXED': 0, 'INPUT_STALE': 0}
    t0 = os.stat(ep).st_mtime

    def newer(paths):
        return sum(1 for p in paths if os.path.exists(p) and os.stat(p).st_mtime > t0)
    return {'INPUT_MIXED': newer([os.path.join(base, n) for n in MIX_CSV]), 'INPUT_STALE': newer(src_files(src))}


def order_of(path):
    """한 csv 의 {files: 경로 순이 깨진 파일 수, seq: seq 가 줄어드는 행 수}. 못 재면 None. calls.csv 170MB 라 DictReader 를 쓰지 않음"""
    if not os.path.exists(path):
        return None
    broken = set(); down = 0; prev = None; ps = None
    with open(path, encoding='utf-8-sig', newline='') as f:
        rows = csv.reader(f); cols = next(rows, [])
        if 'file' not in cols:
            return None
        fi = cols.index('file'); si = cols.index('seq') if 'seq' in cols else -1
        for r in rows:
            if len(r) <= max(fi, si):
                continue
            k = r[fi]
            if k != prev:
                if prev is not None and k < prev:
                    broken.add(k)
                prev = k
            if si >= 0 and r[si].isdigit():
                s = int(r[si])
                if ps is not None and s < ps:
                    down += 1
                ps = s
    return {'files': len(broken), 'seq': down}


def input_order(base=FACTS):
    """(INPUT_ORDER 합계 또는 None, csv 별 값)"""
    by = {n: order_of(os.path.join(base, n)) for n in ORDER_CSV}
    if any(v is None for v in by.values()):
        return None, by
    return sum(v['files'] + v['seq'] for v in by.values()), by


def tobe_dir(base, tobe):
    """TO-BE 화면 사실 폴더. 정본이 아닌 base(임시 출력 폴더)에서는 지정했을 때만 봄"""
    return tobe or (TOBE if base == FACTS else '')


def tobe_state(tobe):
    """[(묶음 문구, 화면ID, 파일, 설명)] · 추출 중이거나 보지 않으면 None"""
    if not tobe:
        return None
    ip = os.path.join(tobe, '_index.csv')
    rows = rd(ip)
    if not rows:
        return [('TO-BE 화면 사실 _index.csv 없음 또는 0행', '', ip, 'tools/TobeFacts/run.ps1 결과 없음')]
    t0 = os.stat(ip).st_mtime
    if 0 <= time.time() - t0 < TOBE_BUSY:
        return None
    ts = lambda x: datetime.datetime.fromtimestamp(x).strftime('%Y-%m-%d %H:%M:%S')
    out = []
    if 'dts_sheets' not in rows[0]:
        out.append(('TO-BE 화면 사실 _index.csv 에 dts_sheets 열 없음(추출 뒤 Pack 미완료)', '', ip, f'_index.csv {ts(t0)}'))
    seen = set()
    for r in rows:
        sid = r.get('menu_id') or re.sub(r'[^A-Za-z0-9_-]+', '_', r.get('page_key') or '')  # pack.js 폴더 이름 규칙
        if not sid or sid in seen:
            continue
        seen.add(sid)
        sp = os.path.join(tobe, sid, f'{sid}_summary.md')
        if not os.path.exists(sp):
            out.append(('TO-BE 화면 Pack summary.md 없음', sid, sp, f'_index.csv {ts(t0)}'))
        elif t0 - os.stat(sp).st_mtime > TOBE_LAG:
            out.append(('TO-BE 화면 Pack summary.md 가 _index.csv 보다 오래됨', sid, sp, f'summary.md {ts(os.stat(sp).st_mtime)} · _index.csv {ts(t0)}'))
    return out


def fingerprint(base=FACTS, ign_path=IGN, src=SRC, tobe=None):
    h = hashlib.sha1()
    h.update(repr(tobe_state(tobe_dir(base, tobe))).encode())
    for p in src_files(src):
        if os.path.exists(p):
            st = os.stat(p); h.update(f'{os.path.relpath(p, src)}:{st.st_size}:{int(st.st_mtime)}'.encode())
    for p in [os.path.join(base, n) for n in ('endpoint_usage.csv',) + MIX_CSV] + combo_files(base):
        if os.path.exists(p):
            st = os.stat(p); h.update(f'{os.path.relpath(p, base)}:{st.st_size}:{int(st.st_mtime)}'.encode())
    for p in (os.path.abspath(__file__), ign_path):
        if os.path.exists(p):
            h.update(open(p, 'rb').read())
    return h.hexdigest()


def file_index(base, sid):
    """화면 files.csv 의 파일 이름 → asisRoot 상대 경로"""
    m = {}
    for r in rd(os.path.join(base, 'screens', sid, 'files.csv')):
        f = r.get('file', '')
        m.setdefault(os.path.basename(f.replace('\\', '/')), f)
    return m


def ep_group(r):
    st = r['status']
    if st == 'WRAPS_FOX_REQUEST':
        return f"요청 객체 전달 경로 {r.get('via') or '(via 없음)'}"
    if st == 'BIZ_NOT_FOUND':
        return f"BLL 메서드 없음 {r.get('key') or norm(r.get('candidate'))}"
    return f"{r.get('kind', '')} 후보식 {norm(r.get('candidate')) or '(빈 후보)'}"


def combo_group(u):
    segs = [s.strip() for s in (u or '').split(' · ')]
    head = re.sub(r'^\w+\s+', '{변수} ', segs[0], count=1)
    tail = norm(re.sub(r':.*', '', segs[1])) if len(segs) > 1 else ''
    return (head + (' · ' + tail if tail else ''))[:160]


def scan(top=20, base=FACTS, ign_path=IGN, src=SRC, tobe=None):
    ign = ignores(ign_path); tobe = tobe_dir(base, tobe)
    cl = {}; ign_cnt = collections.Counter(); tot = collections.Counter(); combo_scr = set()

    def add(kind, name, sid, ref, src, sample):
        k = f'{CODE[kind]}|{hashlib.sha1(name.encode()).hexdigest()[:8]}|{name[:50]}'
        c = cl.setdefault(k, {'key': k, 'kind': kind, 'what': name[:200], 'count': 0, 'screens': set(), 'refs': [], 'samples': []})
        c['count'] += 1
        if sid:
            c['screens'].add(sid)
        rf = f'{sid or "(공통)"} {ref}'
        if rf not in c['refs'] and len(c['refs']) < 12:
            c['refs'].append(rf)
            if len(c['samples']) < 6:
                pre = '' if kind == 'TOBE_PACK' else 'GSCM/'
                c['samples'].append({'screen': sid or '', 'ref': ref, 'file': (pre + src.replace('\\', '/')) if src else '', 'text': sample[:240]})

    for r in rd(os.path.join(base, 'endpoint_usage.csv')):
        st = r.get('status')
        if st not in EP_KINDS or str(r.get('commented', '0')) != '0':
            continue
        tot[st] += 1
        sid = r.get('screen_id', ''); text = f"{r.get('candidate', '')} {r.get('file', '')} {r.get('class', '')}.{r.get('member', '')}"
        w = ignored(ign, st, sid, text)
        if w:
            ign_cnt[w[:60]] += 1; continue
        add(st, ep_group(r), sid, f"{r.get('member', '')}:{r.get('line', '')}", r.get('file', ''), f"{r.get('class', '')}.{r.get('member', '')} {r.get('candidate', '')}")
    for p in combo_files(base):
        sid = os.path.basename(os.path.dirname(p)); fidx = None
        for r in rd(p):
            u = (r.get('unresolved') or '').strip()
            if not u:
                continue
            tot['COMBO_UNRESOLVED'] += 1; combo_scr.add(sid)
            w = ignored(ign, 'COMBO_UNRESOLVED', sid, f"{r.get('target', '')} {r.get('var', '')} {u}")
            if w:
                ign_cnt[w[:60]] += 1; continue
            if fidx is None:
                fidx = file_index(base, sid)
            ref = r.get('ref', ''); fn = ref.split(':')[0]
            add('COMBO_UNRESOLVED', combo_group(u), sid, ref, fidx.get(fn, ''), f"{r.get('target_kind', '')} {r.get('target', '')} {r.get('method', '')} {u}")
    tb = tobe_state(tobe)
    for name, sid, p, text in tb or []:
        tot['TOBE_PACK'] += 1
        w = ignored(ign, 'TOBE_PACK', sid, f'{name} {text}')
        if w:
            ign_cnt[w[:60]] += 1; continue
        add('TOBE_PACK', name, sid, os.path.basename(p), os.path.relpath(p, ROOT) if p.startswith(ROOT) else p, text)
    cls = sorted(cl.values(), key=lambda c: (c['kind'] != 'TOBE_PACK', -c['count'], c['key']))
    for c in cls:
        c['screens'] = sorted(c['screens'])
    totals = {k: tot.get(k, 0) for k in EP_KINDS + ('COMBO_UNRESOLVED',)}
    totals['TOBE_PACK'] = None if tb is None else tot.get('TOBE_PACK', 0)
    totals.update(input_state(base, src))
    totals['INPUT_ORDER'], order_by = input_order(base)
    return {'at': now(), 'fingerprint': fingerprint(base, ign_path, src, tobe),'totals': totals, 'input_order': order_by,'combo_screens': len(combo_scr), 'clusters': cls[:top],
            'cluster_count': len(cls), 'ignored': dict(ign_cnt), 'tool': 'tools/Harness/verify/facts_scan.py'}


def _wcsv(p, cols, rows):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=cols); w.writeheader()
        for r in rows:
            w.writerow({c: r.get(c, '') for c in cols})


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    chk('후보식 정규화', norm('{?new FoxDataRequest("FP.PR_X1")}#{?serviceUri}') == '{?new FoxDataRequest("…")}#{?serviceUri}')
    chk('콤보 사유 묶음', combo_group('dtCarMaker 원천 대입 미발견(필드 초기화·외부 주입 확인) · 의미 분석 대입 1건(원천 호출 아님): X.cs:1') == '{변수} 원천 대입 미발견(필드 초기화·외부 주입 확인) · 의미 분석 대입 N건(원천 호출 아님)')
    tmp = tempfile.mkdtemp(prefix='facts_scan_st_')
    try:
        ec = ['seq', 'file', 'screen_id', 'class', 'member', 'line', 'site_kind', 'kind', 'candidate', 'key', 'status', 'detail', 'active', 'commented', 'via', 'depth']
        _wcsv(os.path.join(tmp, 'endpoint_usage.csv'), ec, [
            {'file': r'06.UIL\A\SCR1.cs', 'screen_id': 'SCR1', 'class': 'C', 'member': 'Find', 'line': '10', 'kind': 'fox', 'candidate': '{?req.QueryId}', 'status': 'UNRESOLVED', 'commented': '0'},
            {'file': r'06.UIL\A\SCR2.cs', 'screen_id': 'SCR2', 'class': 'C', 'member': 'Find', 'line': '20', 'kind': 'fox', 'candidate': '{?req.QueryId}', 'status': 'UNRESOLVED', 'commented': '0'},
            {'file': r'06.UIL\A\SCR1.cs', 'screen_id': 'SCR1', 'class': 'C', 'member': 'Save', 'line': '30', 'kind': 'biz', 'candidate': '{?new FoxDataRequest("P1")}#{?serviceUri}', 'status': 'WRAPS_FOX_REQUEST', 'commented': '0', 'via': 'FoxDataClient.ExecuteDataSet'},
            {'file': r'01.Framework\F.cs', 'screen_id': '', 'class': 'D', 'member': 'B', 'line': '40', 'kind': 'biz', 'candidate': 'X.Y', 'key': 'biz:X.Y', 'status': 'BIZ_NOT_FOUND', 'commented': '0'},
            {'file': r'06.UIL\A\SCR1.cs', 'screen_id': 'SCR1', 'class': 'C', 'member': 'Old', 'line': '50', 'kind': 'fox', 'candidate': '{?old}', 'status': 'UNRESOLVED', 'commented': '1'},
            {'file': r'06.UIL\A\SCR1.cs', 'screen_id': 'SCR1', 'class': 'C', 'member': 'Find', 'line': '60', 'kind': 'fox', 'candidate': 'P2', 'key': 'P2', 'status': 'MATCH', 'commented': '0'},
            {'file': r'06.UIL\A\SCR3.cs', 'screen_id': 'SCR3', 'class': 'C', 'member': 'Find', 'line': '70', 'kind': 'fox', 'candidate': '{?runtimeOnly}', 'status': 'UNRESOLVED', 'commented': '0'},
        ])
        cc = ['target_kind', 'target', 'label', 'method', 'var', 'filters', 'wrapper', 'sp', 'code', 'args', 'unresolved', 'ref', 'added_rows']
        _wcsv(os.path.join(tmp, 'screens', 'SCR1', 'combo_src.csv'), cc, [
            {'target_kind': 'SEARCH', 'target': 'cmbA', 'var': 'dtA', 'unresolved': 'dtA 원천 대입 미발견(필드 초기화·외부 주입 확인)', 'ref': 'SCR1.cs:100'},
            {'target_kind': 'SEARCH', 'target': 'cmbB', 'var': 'dtB', 'sp': 'P3', 'unresolved': '', 'ref': 'SCR1.cs:110'},
        ])
        _wcsv(os.path.join(tmp, 'screens', 'SCR1', 'files.csv'), ['file'], [{'file': r'06.UIL\A\SCR1.cs'}])
        _wcsv(os.path.join(tmp, 'screens', 'SCR2', 'combo_src.csv'), cc, [
            {'target_kind': 'GRID', 'target': 'COL1', 'var': 'dtC', 'unresolved': 'dtC 원천 대입 미발견(필드 초기화·외부 주입 확인)', 'ref': 'SCR2.cs:5'},
        ])
        ip = os.path.join(tmp, 'ignore.csv')
        _wcsv(ip, ['kind', 'screen', 'pattern', 'reason', 'decided_at', 'by'], [{'kind': 'UNRESOLVED', 'screen': 'SCR3', 'pattern': 'runtimeOnly', 'reason': '시험 예외'}])
        r = scan(20, tmp, ip)
        t = r['totals']
        chk('totals UNRESOLVED 3(commented=1 제외 · 예외 전 원시)', t['UNRESOLVED'] == 3)
        chk('totals WRAPS_FOX_REQUEST 1 · BIZ_NOT_FOUND 1', t['WRAPS_FOX_REQUEST'] == 1 and t['BIZ_NOT_FOUND'] == 1)
        chk('totals COMBO_UNRESOLVED 2 · 2화면(빈 unresolved 행 제외)', t['COMBO_UNRESOLVED'] == 2 and r['combo_screens'] == 2)
        chk('예외 1건(시험 예외)', r['ignored'] == {'시험 예외': 1})
        by = {c['kind']: c for c in r['clusters']}
        u = [c for c in r['clusters'] if c['kind'] == 'UNRESOLVED']
        chk('UNRESOLVED 묶음 1개 2건 2화면(예외 행 빠짐)', len(u) == 1 and u[0]['count'] == 2 and u[0]['screens'] == ['SCR1', 'SCR2'])
        chk('commented=1 후보 묶음 없음', all('{?old}' not in c['what'] for c in r['clusters']))
        chk('WRAPS 묶음 = via', by['WRAPS_FOX_REQUEST']['what'] == '요청 객체 전달 경로 FoxDataClient.ExecuteDataSet')
        chk('BIZ 묶음 = key · 공통 지점', by['BIZ_NOT_FOUND']['what'] == 'BLL 메서드 없음 biz:X.Y' and by['BIZ_NOT_FOUND']['refs'] == ['(공통) B:40'])
        c = by['COMBO_UNRESOLVED']
        chk('콤보 원천 대입 미발견 묶음 2건 2화면', c['count'] == 2 and c['screens'] == ['SCR1', 'SCR2'] and '원천 대입 미발견' in c['what'])
        chk('콤보 원문 파일 = files.csv 경로', c['samples'][0]['file'] == 'GSCM/06.UIL/A/SCR1.cs')
        chk('묶음 수 4 · 키 64자 안 유일', r['cluster_count'] == 4 and len({x['key'][:64] for x in r['clusters']}) == 4)
        f1 = fingerprint(tmp, ip)
        _wcsv(ip, ['kind', 'screen', 'pattern', 'reason', 'decided_at', 'by'], [])
        chk('예외 파일 바뀌면 지문 바뀜', fingerprint(tmp, ip) != f1)
        chk('예외 없으면 UNRESOLVED 묶음 2개', len([x for x in scan(20, tmp, ip)['clusters'] if x['kind'] == 'UNRESOLVED']) == 2)
        sd = os.path.join(tmp, '_tool'); os.makedirs(os.path.join(sd, 'src'))
        ep = os.path.join(tmp, 'endpoint_usage.csv'); cs = os.path.join(sd, 'src', 'Link.cs'); cj = os.path.join(sd, 'asisfacts.json')
        for p in [os.path.join(tmp, n) for n in MIX_CSV] + [cs, cj]:
            with open(p, 'w', encoding='utf-8') as f:
                f.write('x')
            os.utime(p, (1000, 1000))
        os.utime(ep, (2000, 2000))
        t = scan(20, tmp, ip, sd)['totals']
        chk('13개 csv · 소스가 앞선 시각이면 INPUT_MIXED 0 · INPUT_STALE 0', len(MIX_CSV) == 13 and t['INPUT_MIXED'] == 0 and t['INPUT_STALE'] == 0)
        f2 = fingerprint(tmp, ip, sd); os.utime(os.path.join(tmp, 'calls.csv'), (3000, 3000))
        chk('calls.csv 만 새것이면 INPUT_MIXED 1 · 지문 바뀜', scan(20, tmp, ip, sd)['totals']['INPUT_MIXED'] == 1 and fingerprint(tmp, ip, sd) != f2)
        f3 = fingerprint(tmp, ip, sd); os.utime(cs, (3000, 3000))
        chk('소스가 새것이면 INPUT_STALE 0 → 1 · 지문 바뀜', scan(20, tmp, ip, sd)['totals']['INPUT_STALE'] == 1 and fingerprint(tmp, ip, sd) != f3)
        chk('file 열이 없으면 INPUT_ORDER 미측정(None)', scan(20, tmp, ip, sd)['totals']['INPUT_ORDER'] is None)
        cal = [{'seq': str(i + 1), 'file': f} for i, f in enumerate([r'01.F\A.cs', r'01.F\A.cs', r'06.UIL\B.cs', r'06.UIL\B.cs', r'06.UIL\a.cs'])]
        fl = [{'file': r'01.F\A.cs'}, {'file': r'06.UIL\B.cs'}, {'file': r'06.UIL\a.cs'}]

        def order(files, calls, members):
            _wcsv(os.path.join(tmp, 'files.csv'), ['file'], files)
            _wcsv(os.path.join(tmp, 'calls.csv'), ['seq', 'file'], calls)
            _wcsv(os.path.join(tmp, 'members.csv'), ['file', 'member'], members)
            r = scan(20, tmp, ip, sd); return r['totals']['INPUT_ORDER'], r['input_order']

        def sw(rows, i, j):
            o = list(rows); o[i], o[j] = o[j], o[i]; return o
        chk('정렬된 3개 csv INPUT_ORDER 0(대문자 먼저 Ordinal)', order(fl, cal, cal)[0] == 0)
        n, by = order(fl, sw(cal, 0, 1), cal)
        chk('같은 파일 안 두 줄 바뀜 = calls seq 1', n == 1 and by['calls.csv'] == {'files': 0, 'seq': 1})
        n, by = order(fl, sw(cal, 1, 2), cal)
        chk('파일이 다른 두 줄 바뀜 = calls files 1 · seq 1', n == 2 and by['calls.csv'] == {'files': 1, 'seq': 1})
        chk('files.csv 두 줄 바뀜 1 · members.csv 두 줄 바뀜 1', order(sw(fl, 0, 1), cal, cal)[0] == 1 and order(fl, cal, sw(cal, 1, 2))[0] == 1)
        # TO-BE 화면 사실 멈춤(T669, T670)
        td = os.path.join(tmp, '_tobe'); ti = os.path.join(td, '_index.csv')
        ic = ['page_key', 'menu_id']; rows = [{'page_key': 'a/x', 'menu_id': 'SCR1'}, {'page_key': 'a/y', 'menu_id': 'SCR2'}, {'page_key': 'admin/_misc', 'menu_id': ''}]
        sm = {i: os.path.join(td, i, f'{i}_summary.md') for i in ('SCR1', 'SCR2', 'admin__misc', 'OLD9')}

        def tobe(cols, idx_at, sm_at):
            _wcsv(ti, cols, rows); os.utime(ti, (idx_at, idx_at))
            for i, p in sm.items():
                if os.path.exists(p):
                    os.remove(p)
                if i in sm_at:
                    os.makedirs(os.path.dirname(p), exist_ok=True)
                    with open(p, 'w', encoding='utf-8') as f:
                        f.write('x')
                    os.utime(p, (sm_at[i], sm_at[i]))
            r = scan(20, tmp, ip, sd, td)
            return r['totals']['TOBE_PACK'], [c for c in r['clusters'] if c['kind'] == 'TOBE_PACK'], r['clusters'], r['fingerprint']
        T0 = 1700000000; good = {'SCR1': T0 - 5, 'SCR2': T0 - 1, 'admin__misc': T0, 'OLD9': T0 - 40 * 86400}
        n, tc, al, fp_ok = tobe(ic + ['dts_sheets'], T0, good)
        chk('TO-BE 정상 Pack = 0건(인덱스에 없는 OLD9 폴더는 안 봄)', n == 0 and not tc)
        n, tc, al, fp = tobe(ic, T0, good)
        chk('dts_sheets 열 없음 1건 · 묶음 맨 앞 · 지문 바뀜', n == 1 and len(tc) == 1 and al[0]['kind'] == 'TOBE_PACK' and 'dts_sheets' in tc[0]['what'] and fp != fp_ok)
        n, tc, al, fp = tobe(ic, T0, {i: T0 - 13 * 86400 for i in good})
        chk('T669 재현(dts_sheets 없음 + 전 화면 13일 전 summary) = 4건 2묶음', n == 4 and len(tc) == 2 and any(c['screens'] == ['SCR1', 'SCR2', 'admin__misc'] for c in tc))
        n, tc, al, fp = tobe(ic + ['dts_sheets'], T0, {**good, 'SCR2': T0 - 601})
        chk('summary 10분 넘게 오래됨 1건 = SCR2', n == 1 and tc[0]['screens'] == ['SCR2'] and not tc[0]['samples'][0]['file'].startswith('GSCM/'))
        chk('10분(600초)까지는 정상', tobe(ic + ['dts_sheets'], T0, {**good, 'SCR2': T0 - 600})[0] == 0)
        n, tc, al, fp = tobe(ic + ['dts_sheets'], T0, {'SCR1': T0, 'SCR2': T0})
        chk('summary 없음 1건 = admin__misc(menu_id 빈칸)', n == 1 and tc[0]['screens'] == ['admin__misc'])
        _wcsv(ip, ['kind', 'screen', 'pattern', 'reason', 'decided_at', 'by'], [{'kind': 'TOBE_PACK', 'screen': 'admin__misc', 'reason': '시험 예외2'}])
        r = scan(20, tmp, ip, sd, td)
        chk('예외는 묶음에서 빠지고 totals 는 유지', r['totals']['TOBE_PACK'] == 1 and not [c for c in r['clusters'] if c['kind'] == 'TOBE_PACK'] and r['ignored'].get('시험 예외2') == 1)
        _wcsv(ip, ['kind', 'screen', 'pattern', 'reason', 'decided_at', 'by'], [])
        n, tc, al, fp = tobe(ic, time.time(), good)
        chk('30분 안에 바뀐 _index.csv = 추출 중, 미측정(None)', n is None and not tc)
        os.remove(ti)
        chk('_index.csv 없음 1건', scan(20, tmp, ip, sd, td)['totals']['TOBE_PACK'] == 1)
        chk('TO-BE 폴더를 안 준 임시 base = 안 봄(None)', scan(20, tmp, ip, sd)['totals']['TOBE_PACK'] is None)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    a = sys.argv
    # 2026-11-29 VMO 20261129070316_SELF(R281): 모르는 옵션(--help 등)이면 사용법만 찍고 끝냄. 종전엔 스캔이 돌아 기본 결과 파일을 덮어씀
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--top', '--if-changed')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF
    top = int(a[a.index('--top') + 1]) if '--top' in a else 20
    if not os.path.exists(os.path.join(FACTS, 'endpoint_usage.csv')):
        print(f'[facts_scan] 입력 없음: {os.path.relpath(os.path.join(FACTS, "endpoint_usage.csv"), ROOT)}'); return 1
    if '--if-changed' in a and os.path.exists(out):
        try:
            prev = json.load(open(out, encoding='utf-8'))
            if prev.get('fingerprint') == fingerprint():
                print(f"[facts_scan] AS-IS 사실 변화 없음 · 지난 결과 유지({prev.get('at')})"); return 0
        except (OSError, ValueError):
            pass
    r = scan(top)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    write_json(out, r, indent=1)
    mix, stale, order = r['totals']['INPUT_MIXED'], r['totals']['INPUT_STALE'], r['totals']['INPUT_ORDER']
    order = '미측정' if order is None else order
    print('[facts_scan] ' + ' · '.join(f"{k} {'미측정' if v is None else v}" for k, v in r['totals'].items() if not k.startswith('INPUT_')) + f" · 콤보 {r['combo_screens']}화면 · 묶음 {r['cluster_count']}개 · 예외 {sum(r['ignored'].values())} → {os.path.relpath(os.path.abspath(out), ROOT)}"
          + f' · INPUT_MIXED {mix} · INPUT_STALE {stale} · INPUT_ORDER {order}' + (' · run.ps1 전체 실행 대기 또는 재추출 중' if mix or stale else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main())
