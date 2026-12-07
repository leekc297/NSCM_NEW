# -*- coding: utf-8 -*-
"""spec_scan.py  요구 원장(신규 프로젝트) 영역 탐지기. 2026-12-05 VMO 20261205162005_SELF.

플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.8.3절 213줄: 신규 프로젝트에서는 AS-IS 영역을 끄고
요구 원장 영역(원천 문서와 원장의 불일치, 미해결 행, 원천 없는 행)을 켬. vmo_work_areas.csv 의 detector, scan_cmd 자리.
파일을 고치지 않는다(읽기만). 원장 = <프로젝트>/Doc/spec/*.csv(tools/packs/spec/doc-spec/gen/spec_build.py 출력),
열 정의 = tools/packs/specpack_v1.json, 원천 = sources.csv 의 file 과 project.json paths.spec.

탐지(묶음 단위)
  Q1 미해결 행        row_status = 미해결. 원장 파일 + 사유(_summary.json unresolved, 숫자 N 치환)로 묶음
  Q2 원천 없는 행      source_id 빈 값(사람 또는 AI 초안이 직접 넣은 행), source_id 가 sources.csv 에 없는 행
  Q3 원천과 원장 불일치 원천 파일 없음, 원천 파일 해시 바뀜, 원장에 안 들어간 원천 파일,
                      원천을 다시 읽은 행(판독 = spec_build.py 와 같은 함수)과 원장 행의 키·값 차이
  Q4 원장 형식        머리글이 specpack 열과 다름, row_status 허용 값 밖, 미해결 아닌 행의 키 중복
  Q5 탐지기 자체 점검  예외 행 열 밀림, 정규식 오류, 일치 0건, 원천 다시 읽기 실패
  Q6 열로 표현 못 한 문장 _summary.json unmapped(원장 행이 아님. 건수만 따로 셈)
예외 = tools/Harness/rules/spec_scan_ignore.csv(screen,ledger,kind,pattern,reason,decided_at,by. 원천 위치 근거 필수)
신규 프로젝트가 아니고(project.json kind 가 greenfield, generative 밖) Doc/spec 도 없으면 '대상 아님'으로 끝냄(exit 0).

  python -u tools/Harness/verify/spec_scan.py [--project <폴더>] [--spec <원장 폴더>] [--out <json>] [--top N] [--if-changed]
  python -u tools/Harness/verify/spec_scan.py --sample [--out <json>]
      시험 프로젝트(임시 폴더)를 spec_build.py 표본으로 만들고 심은 항목(원천 없는 행 1, 값 다름 1)을 넣어 스캔
      기대: 미해결 2(spec_build 표본), 원천 없는 행 1, 불일치 1, 열로 표현 못 한 문장 3
  python -u tools/Harness/verify/spec_scan.py --selftest
"""
import collections, csv, datetime, glob, hashlib, json, os, re, shutil, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402
TOOLS = os.path.abspath(os.path.join(HERE, '..', '..'))
REPO = os.path.abspath(os.path.join(TOOLS, '..'))
try:
    sys.path.append(os.path.dirname(HERE))
    from vibe_ctx import project_root as _vc_root  # noqa: E402
    ROOT = _vc_root()
except Exception:
    ROOT = REPO
GEN = os.path.join(TOOLS, 'packs', 'spec', 'doc-spec', 'gen')
SPECPACK = os.path.join(TOOLS, 'packs', 'specpack_v1.json')
IGN = os.path.join(TOOLS, 'Harness', 'rules', 'spec_scan_ignore.csv')
OUT_DEF = os.path.join(REPO, '.vibe', 'orch', 'selfcheck', 'spec_scan.json')
NEW_KINDS = ('greenfield', 'generative')  # vibe_ctx.NEW_KINDS 와 같은 값
COMMON = ['row_status', 'source_id', 'raw']
LEDGER_FILES = ['screens.csv', 'controls.csv', 'grid_columns.csv', 'actions.csv', 'validations.csv', 'data.csv', 'rules.csv']
SOURCES = 'sources.csv'
SUMMARY = '_summary.json'
STATUS = ('초안', '확정', '미해결')
KIND_NAME = {'Q1': '미해결 행', 'Q2': '원천 없는 행', 'Q3': '원천과 원장 불일치', 'Q4': '원장 형식',
             'Q5': '탐지기 자체 점검', 'Q6': '열로 표현 못 한 문장'}
csv.field_size_limit(10 ** 9)


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def rd(p):
    if not os.path.isfile(p):
        return None, []
    with open(p, encoding='utf-8-sig', newline='') as f:
        cr = csv.reader(f)
        head = next(cr, [])
        return head, [dict(zip(head, c)) for c in cr if c]


def norm(s):
    return re.sub(r'\d+', 'N', (s or '').strip())


def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def load_specpack():
    with open(SPECPACK, encoding='utf-8-sig') as f:
        sp = json.load(f)
    out = {}
    for fn, fd in sp['files'].items():
        cols = [c['name'] for c in fd['columns']]
        if fn != SOURCES:
            cols += [c for c in COMMON if c not in cols]
        out[fn] = {'columns': cols, 'key': fd.get('key', [])}
    return out


def read_pj(project):
    p = os.path.join(project, 'project.json')
    if not os.path.isfile(p):
        return {}
    try:
        with open(p, encoding='utf-8-sig') as f:
            d = json.load(f)
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def key_of(row, kc):
    return tuple(str(row.get(k, '')).strip() for k in kc)


def body_of(row, cols):
    return tuple(str(row.get(c, '')).strip() for c in cols if c not in COMMON)


# ---------- 예외 ----------
def ignore_rows(path):
    """[{line, n, head, text, errs, rx(screen, ledger, kind, pattern 정규식, 사유) 또는 None}]"""
    out = []
    if not path or not os.path.isfile(path):
        return out
    with open(path, encoding='utf-8-sig', newline='') as f:
        cr = csv.reader(f)
        head = next(cr, [])
        start = cr.line_num + 1
        for cells in cr:
            line, start = start, cr.line_num + 1
            if not cells:
                continue
            r = dict(zip(head, cells))
            rx, errs = [], []
            for k in ('screen', 'ledger', 'kind', 'pattern'):
                try:
                    rx.append(re.compile(r.get(k) or '.*'))
                except re.error as e:
                    errs.append(f'{k} {e}')
            out.append({'line': line, 'n': len(cells), 'head': len(head), 'text': ','.join(cells),
                        'errs': errs, 'rx': None if errs or len(cells) != len(head) else (*rx, r.get('reason', ''))})
    return out


def ignored(ign, sid, ledger, kind, text, hits):
    why_ = ''
    for i, (s_, l_, k_, p_, why) in ign:
        if s_.fullmatch(sid or '') and l_.fullmatch(ledger or '') and k_.fullmatch(kind) and p_.search(text or ''):
            why_ = why_ or why or '예외'
            hits[i] += 1
    return why_


# ---------- 원천 다시 읽기(spec_build.py 와 같은 판독, 쓰기 없음) ----------
def reread(project, src_files, sp):
    """원천 파일 목록 → {원장 파일: [(key, body, 상태)]}. spec_build.build 의 행 배정·키 중복 규칙과 같음"""
    if GEN not in sys.path:
        sys.path.insert(0, GEN)
    sys.dont_write_bytecode = True
    import spec_build  # noqa: E402
    out = {f: [] for f in LEDGER_FILES}
    seen = {f: set() for f in LEDGER_FILES}
    for p in src_files:
        for x in spec_build.read_source(p, project):
            t = x.get('target')
            if not t or t not in out:
                continue
            cols, kc = sp[t]['columns'], sp[t]['key']
            row = {c: (x.get('values') or {}).get(c, '') for c in cols if c not in COMMON}
            st = x.get('row_status', '')
            k = key_of(row, kc)
            if k in seen[t]:
                st = '미해결'
            seen[t].add(k)
            out[t].append((k, body_of(row, cols), st))
    return out


def src_files_of(project, pj):
    spec = (pj.get('paths') or {}).get('spec') if isinstance(pj.get('paths'), dict) else None
    if not spec:
        return None
    d = spec if os.path.isabs(spec) else os.path.join(project, spec)
    if not os.path.isdir(d):
        return []
    out = []
    for dp, dn, fn in os.walk(d):
        dn.sort()
        for n in sorted(fn):
            if not n.startswith('~$') and os.path.splitext(n)[1].lower() in ('.xlsx', '.xlsm', '.md', '.markdown'):
                out.append(os.path.join(dp, n))
    return out


def relp(p, base):
    return os.path.relpath(os.path.abspath(p), os.path.abspath(base)).replace('\\', '/')


def fingerprint(spec_dir, ign_path, srcs):
    h = hashlib.sha256()
    for p in sorted(glob.glob(os.path.join(spec_dir, '*.csv')) + glob.glob(os.path.join(spec_dir, SUMMARY))) + \
            sorted(srcs or []) + [p for p in (ign_path, os.path.abspath(__file__)) if p]:
        try:
            st = os.stat(p)
            h.update(f'{p}|{st.st_size}|{int(st.st_mtime)}\n'.encode('utf-8'))
        except OSError:
            h.update(f'{p}|-\n'.encode('utf-8'))
    return h.hexdigest()[:16]


# ---------- 스캔 ----------
def scan(project=None, spec_dir=None, ign_path=IGN, top=0):
    project = os.path.abspath(project or ROOT)
    pj = read_pj(project)
    kind = pj.get('kind') or 'conversion'
    spec_dir = os.path.abspath(spec_dir or os.path.join(project, 'Doc', 'spec'))
    base = {'at': now(), 'tool': 'tools/Harness/verify/spec_scan.py', 'project': project, 'project_kind': kind,
            'spec_dir': spec_dir}
    has_ledger = any(os.path.isfile(os.path.join(spec_dir, f)) for f in LEDGER_FILES + [SOURCES])
    if kind not in NEW_KINDS and not has_ledger:
        return dict(base, status='not_applicable', reason=f'신규 프로젝트 아님(kind={kind}), 요구 원장 폴더 없음',
                    totals={}, clusters=[], cluster_count=0, ignored={})
    sp = load_specpack()
    srcs = src_files_of(project, pj)
    irows = ignore_rows(ign_path)
    use = [(i, r['rx']) for i, r in enumerate(irows) if r['rx']]
    hits = collections.Counter()
    ign_cnt = collections.Counter()
    cl = {}

    def add(kind_, what, sid, ledger, ref, text, n=1):
        w = ignored(use, sid, ledger, kind_, f'{what} {text}', hits)
        if w:
            ign_cnt[w[:60]] += n
            return
        k = f'{kind_}|{what[:100]}'
        c = cl.setdefault(k, {'key': k, 'kind': kind_, 'kind_name': KIND_NAME[kind_], 'what': what[:200], 'count': 0,
                              'screens': set(), 'refs': [], 'samples': []})
        c['count'] += n
        if sid:
            c['screens'].add(sid)
        if ref not in c['refs'] and len(c['refs']) < 12:
            c['refs'].append(ref)
            c['samples'].append({'screen': sid, 'ledger': ledger, 'ref': ref, 'text': (text or '')[:240]})

    summ = {}
    sp_sum = os.path.join(spec_dir, SUMMARY)
    if os.path.isfile(sp_sum):
        try:
            with open(sp_sum, encoding='utf-8-sig') as f:
                summ = json.load(f)
        except (OSError, ValueError) as e:
            add('Q4', '_summary.json 읽기 실패', '', SUMMARY, SUMMARY, str(e))
    why_of = {u.get('source_id'): u.get('reason', '') for u in summ.get('unresolved') or []}

    shead, srows = rd(os.path.join(spec_dir, SOURCES))
    src_by_id = {r.get('source_id', ''): r for r in srows}
    if shead is None:
        add('Q4', 'sources.csv 없음', '', SOURCES, SOURCES, spec_dir)
    elif shead != sp[SOURCES]['columns']:
        add('Q4', 'sources.csv 머리글이 specpack 열과 다름', '', SOURCES, SOURCES, ','.join(shead))

    ledger = {}
    for t in LEDGER_FILES:
        head, rows = rd(os.path.join(spec_dir, t))
        ledger[t] = rows
        if head is None:
            add('Q4', f'{t} 없음', '', t, t, spec_dir)
            continue
        if head != sp[t]['columns']:
            add('Q4', f'{t} 머리글이 specpack 열과 다름', '', t, t, ','.join(head))
        kc = sp[t]['key']
        seen = collections.Counter(key_of(r, kc) for r in rows if r.get('row_status') != '미해결')
        for i, r in enumerate(rows, start=2):
            sid = r.get('screen_id', '')
            k = key_of(r, kc)
            ref = f"{t}:{i} {'/'.join(k)}"
            st = r.get('row_status', '')
            src_id = (r.get('source_id') or '').strip()
            raw = r.get('raw', '')
            if st not in STATUS:
                add('Q4', f'{t} row_status 허용 값 밖({st or "빈 값"})', sid, t, ref, raw)
            if st == '미해결':
                why = why_of.get(src_id) or '(사유 없음)'
                add('Q1', f'{t} {norm(why)[:80]}', sid, t, ref, f'{why} | {raw}')
            elif seen[k] > 1:
                add('Q4', f'{t} 키 중복', sid, t, ref, '/'.join(k))
            if not src_id:
                add('Q2', f'{t} source_id 빈 값({st or "상태 없음"})', sid, t, ref, raw or '/'.join(k))
            elif shead is not None and src_id not in src_by_id:
                add('Q2', f'{t} source_id 가 sources.csv 에 없음', sid, t, ref, src_id)

    # Q3-1 원천 파일 존재, 해시
    used = {}
    for r in srows:
        used.setdefault(r.get('file', ''), set()).add(r.get('sha256', ''))
    for fp, hs in sorted(used.items()):
        ab = fp if os.path.isabs(fp) else os.path.join(project, fp)
        if not os.path.isfile(ab):
            add('Q3', '원천 파일 없음', '', SOURCES, fp, fp)
            continue
        cur = sha256(ab)
        if cur not in hs:
            add('Q3', '원천 파일 바뀜(원장 다시 만들기 전)', '', SOURCES, fp, f'원장 {",".join(sorted(hs))[:16]} · 현재 {cur[:16]}')
    if srcs is not None:
        for p in srcs:
            rp = relp(p, project)
            if rp not in used and p not in used:
                add('Q3', '원장에 안 들어간 원천 파일', '', SOURCES, rp, rp)

    # Q3-2 원천 다시 읽은 행과 원장 행 비교(원천 있는 행만)
    # 경로 표기(슬래시, 역슬래시)가 달라 같은 파일을 두 번 읽지 않게 정규화
    files_now = {os.path.normcase(os.path.abspath(fp if os.path.isabs(fp) else os.path.join(project, fp))) for fp in used}
    files_now = {p for p in files_now if os.path.isfile(p)}
    if srcs:
        files_now |= {os.path.normcase(os.path.abspath(p)) for p in srcs}
    files_now = sorted(files_now)
    reread_ok = None
    if files_now:
        try:
            rr = reread(project, files_now, sp)
            reread_ok = True
        except Exception as e:  # 판독기 오류는 불일치로 세지 않고 자체 점검으로 냄
            reread_ok = False
            add('Q5', '원천 다시 읽기 실패', '', SOURCES, 'reread', f'{type(e).__name__}: {e}')
        if reread_ok:
            for t in LEDGER_FILES:
                cols, kc = sp[t]['columns'], sp[t]['key']
                a = collections.defaultdict(list)  # 원천
                for k, b, st in rr[t]:
                    a[k].append((b, st))
                led = collections.defaultdict(list)
                for i, r in enumerate(ledger[t], start=2):
                    if (r.get('source_id') or '').strip():
                        led[key_of(r, kc)].append((body_of(r, cols), r.get('row_status', ''), i, r))
                for k in sorted(set(a) | set(led)):
                    sid = (led[k][0][3].get('screen_id', '') if led.get(k) else '') or (k[0] if kc and kc[0] == 'screen_id' else '')
                    xs, ys = list(a.get(k, [])), list(led.get(k, []))
                    for y in list(ys):  # 같은 값 짝 지우기
                        for x in xs:
                            if x[0] == y[0]:
                                xs.remove(x); ys.remove(y)
                                if x[1] == '미해결' and y[1] != '미해결':
                                    add('Q3', f'{t} 원천 판독 미해결인데 원장 상태 {y[1]}', sid, t, f'{t}:{y[2]} {"/".join(k)}', y[3].get('raw', ''))
                                break
                    while xs and ys:
                        x, y = xs.pop(0), ys.pop(0)
                        diff = [c for c, u, v in zip([c for c in cols if c not in COMMON], x[0], y[0]) if u != v]
                        add('Q3', f'{t} 원천과 값 다름', sid, t, f'{t}:{y[2]} {"/".join(k)}',
                            '열 ' + ','.join(diff) + ' | ' + '; '.join(f'{c} 원천 {u!r} 원장 {v!r}' for c, u, v in
                                                                    zip([c for c in cols if c not in COMMON], x[0], y[0]) if u != v))
                    for x in xs:
                        add('Q3', f'{t} 원천에 있는데 원장에 빠짐', sid, t, f'{t} {"/".join(k)}', '/'.join(k))
                    for y in ys:
                        add('Q3', f'{t} 원장에 있는데 원천에 없음', sid, t, f'{t}:{y[2]} {"/".join(k)}', y[3].get('raw', ''))

    # Q6 열로 표현 못 한 문장(행 아님)
    for u in summ.get('unmapped') or []:
        add('Q6', f"{u.get('reason') or '대상 원장 없음'}"[:80], u.get('screen_id', ''), '', f"{u.get('file')} {u.get('page')} {u.get('section') or u.get('row')}", u.get('raw', ''))

    # Q5 예외 행 자체 점검
    for i, r in enumerate(irows):
        rf = f"{os.path.basename(ign_path)}:{r['line']}"
        probs = []
        if r['n'] != r['head']:
            probs.append(f"열 밀림 {r['n']}개(머리글 {r['head']}개)")
        elif r['errs']:
            probs.append('정규식 오류 ' + '; '.join(r['errs']))
        elif hits[i] == 0:
            probs.append('일치 0건')
        for p in probs:
            k = f'Q5|예외 {r["line"]} {p}'
            cl[k] = {'key': k, 'kind': 'Q5', 'kind_name': KIND_NAME['Q5'], 'what': f"예외 {r['line']}행 {p}", 'count': 1,
                     'screens': set(), 'refs': [rf], 'samples': [{'screen': '', 'ledger': '', 'ref': rf, 'text': r['text'][:240]}]}

    cls = sorted(cl.values(), key=lambda c: (c['kind'], -c['count'], c['key']))
    for c in cls:
        c['screens'] = sorted(c['screens'])
    tot = collections.Counter({k: 0 for k in KIND_NAME})
    for c in cls:
        tot[c['kind']] += c['count']
    return dict(base, status='scanned', totals=dict(tot),
                totals_named={KIND_NAME[k]: v for k, v in tot.items()},
                ledger_rows={t: len(ledger[t]) for t in LEDGER_FILES}, sources_rows=len(srows),
                source_files=len(files_now), reread=reread_ok,
                fingerprint=fingerprint(spec_dir, ign_path, srcs),
                clusters=cls[:top] if top > 0 else cls, cluster_count=len(cls), ignored=dict(ign_cnt))


def line_of(r):
    if r['status'] != 'scanned':
        return f"[spec_scan] 대상 아님 · {r.get('reason')}"
    t = r['totals']
    return (f"[spec_scan] 원장 {sum(r['ledger_rows'].values())}행 · 원천 파일 {r['source_files']}개 · "
            f"미해결 {t['Q1']} · 원천 없는 행 {t['Q2']} · 불일치 {t['Q3']} · 형식 {t['Q4']} · 자체 점검 {t['Q5']} · "
            f"열로 표현 못 한 문장 {t['Q6']} · 묶음 {r['cluster_count']}개 · 예외 {sum(r['ignored'].values())}")


# ---------- 시험 프로젝트 ----------
def make_sample(tmp):
    """spec_build.py 표본으로 시험 프로젝트를 만들고 심은 항목을 넣음. 원천 없는 행 1(screens.csv SCR900), 값 다름 1(controls.csv SCR001 PLANT label)"""
    if GEN not in sys.path:
        sys.path.insert(0, GEN)
    sys.dont_write_bytecode = True
    import spec_build  # noqa: E402
    import spec_xlsx  # noqa: E402
    px = os.path.join(tmp, 'tst_project')
    os.makedirs(os.path.join(px, 'spec_src'))
    spec_xlsx.write_sample_xlsx(os.path.join(px, 'spec_src', 'sample_spec.xlsx'))
    with open(os.path.join(px, 'project.json'), 'w', encoding='utf-8') as f:
        json.dump({'id': 'TST', 'kind': 'greenfield', 'paths': {'spec': 'spec_src'}}, f)
    out, _ = spec_build.build(px, [])
    sp = load_specpack()
    for t, fn in (('screens.csv', lambda rows: rows.append(
            {'screen_id': 'SCR900', 'name': 'AI 초안 화면', 'kind': 'greenfield', 'menu_path': '계획 > 추가',
             'auth_groups': 'ADMIN', 'row_status': '초안', 'source_id': '', 'raw': ''})),
                  ('controls.csv', lambda rows: [r.update(label='사람이 고친 라벨') for r in rows
                                                 if r['screen_id'] == 'SCR001' and r['name'] == 'PLANT'])):
        _, rows = rd(os.path.join(out, t))
        fn(rows)
        spec_build.write_csv(os.path.join(out, t), sp[t]['columns'], rows)
    return px


SAMPLE_EXP = {'Q1': 2, 'Q2': 1, 'Q3': 1, 'Q4': 0, 'Q5': 0, 'Q6': 3}


def selftest():
    ok = True

    def chk(n, c, d=''):
        nonlocal ok
        ok &= bool(c)
        print(('PASS ' if c else 'FAIL ') + n + (f' | {d}' if d else ''))
    tmp = tempfile.mkdtemp(prefix='spec_scan_')
    try:
        ign0 = os.path.join(tmp, 'ign_empty.csv')
        with open(ign0, 'w', encoding='utf-8-sig', newline='') as f:
            f.write('screen,ledger,kind,pattern,reason,decided_at,by\r\n')
        px = make_sample(tmp)
        r = scan(px, ign_path=ign0)
        t = r['totals']
        chk('시험 프로젝트 건수(미해결 2, 원천 없는 행 1, 불일치 1, 형식 0, 자체 점검 0, 표현 못 한 문장 3)',
            {k: t[k] for k in SAMPLE_EXP} == SAMPLE_EXP, json.dumps(t, ensure_ascii=False))
        q1 = [s for c in r['clusters'] if c['kind'] == 'Q1' for s in c['samples']]
        chk('미해결 2건 = SCR003 화면, SCR002 승인요청 동작', sorted(s['screen'] for s in q1) == ['SCR002', 'SCR003'],
            ' / '.join(s['ref'] for s in q1))
        q3 = [c for c in r['clusters'] if c['kind'] == 'Q3']
        chk('불일치 = controls.csv SCR001/PLANT label', len(q3) == 1 and 'SCR001/PLANT' in q3[0]['refs'][0]
            and 'label' in q3[0]['samples'][0]['text'], q3 and q3[0]['samples'][0]['text'])
        q2 = [c for c in r['clusters'] if c['kind'] == 'Q2']
        chk('원천 없는 행 = screens.csv SCR900', len(q2) == 1 and q2[0]['screens'] == ['SCR900'], q2 and q2[0]['refs'])
        chk('원천 다시 읽기 성공', r['reread'] is True)
        # 원천 파일 바뀜 + 새 원천 파일
        src = os.path.join(px, 'spec_src', 'sample_spec.xlsx')
        with open(src, 'ab') as f:
            f.write(b'\0')
        shutil.copy(os.path.join(px, 'spec_src', 'sample_spec.xlsx'), os.path.join(px, 'spec_src', 'extra.xlsx'))
        r2 = scan(px, ign_path=ign0)
        whats = [c['what'] for c in r2['clusters'] if c['kind'] in ('Q3', 'Q5')]
        chk('원천 파일 바뀜, 원장에 안 들어간 원천 파일 탐지',
            any('원천 파일 바뀜' in w for w in whats) and any('안 들어간 원천 파일' in w for w in whats), ' / '.join(whats))
        os.remove(os.path.join(px, 'spec_src', 'extra.xlsx'))
        # 예외: 맞는 행 1, 정규식 오류 1, 일치 0건 1, 열 밀림 1
        ign1 = os.path.join(tmp, 'ign.csv')
        with open(ign1, 'w', encoding='utf-8-sig', newline='') as f:
            f.write('screen,ledger,kind,pattern,reason,decided_at,by\r\n'
                    'SCR003,screens.csv,Q1,.*,시험 예외(표본 SCR003 권한 그룹),2026-12-05,시험\r\n'
                    '.*,.*,Q1,([,정규식 오류 시험,2026-12-05,시험\r\n'
                    'ZZZ999,.*,Q1,.*,일치 0건 시험,2026-12-05,시험\r\n'
                    'SCR001,controls.csv,Q3,.*,열 밀림,시험,2026-12-05,시험\r\n')
        r3 = scan(px, ign_path=ign1)
        q5 = [c['what'] for c in r3['clusters'] if c['kind'] == 'Q5' and c['what'].startswith('예외')]
        chk('예외 1건 적용(미해결 2 → 1)', r3['totals']['Q1'] == 1 and sum(r3['ignored'].values()) == 1,
            f"미해결 {r3['totals']['Q1']} · 예외 {r3['ignored']}")
        chk('예외 자체 점검 3건(정규식 오류, 일치 0건, 열 밀림)', len(q5) == 3
            and any('정규식 오류' in w for w in q5) and any('일치 0건' in w for w in q5) and any('열 밀림' in w for w in q5), ' / '.join(q5))
        # 형식: 머리글 어긋남, 상태 허용 값 밖
        p = os.path.join(px, 'Doc', 'spec', 'rules.csv')
        with open(p, encoding='utf-8-sig') as f:
            txt = f.read()
        with open(p, 'w', encoding='utf-8-sig', newline='') as f:
            f.write(txt.replace('row_status', 'ROW_STATUS', 1))
        p2 = os.path.join(px, 'Doc', 'spec', 'validations.csv')
        with open(p2, encoding='utf-8-sig') as f:
            txt2 = f.read()
        with open(p2, 'w', encoding='utf-8-sig', newline='') as f:
            f.write(txt2.replace(',초안,', ',검토,', 1))
        r4 = scan(px, ign_path=ign0)
        w4 = [c['what'] for c in r4['clusters'] if c['kind'] == 'Q4']
        chk('형식 탐지(머리글, 상태 값)', any('rules.csv 머리글' in w for w in w4) and any('허용 값 밖(검토)' in w for w in w4), ' / '.join(w4))
        # 대상 아님: 전환 프로젝트 + 원장 없음
        pc = os.path.join(tmp, 'conv')
        os.makedirs(pc)
        with open(os.path.join(pc, 'project.json'), 'w', encoding='utf-8') as f:
            json.dump({'kind': 'conversion'}, f)
        r5 = scan(pc, ign_path=ign0)
        chk('전환 프로젝트(원장 없음) = 대상 아님', r5['status'] == 'not_applicable', r5.get('reason', ''))
        # 저장소 파일을 쓰지 않음
        chk('시험이 저장소 결과 파일을 쓰지 않음', not os.path.abspath(px).startswith(REPO), px)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


def main(argv):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    known = {'--project', '--spec', '--out', '--top', '--if-changed', '--sample', '--selftest', '-h', '--help'}
    flags = [a for a in argv if a.startswith('-')]
    if any(a not in known for a in flags) or '-h' in argv or '--help' in argv:
        print(__doc__)
        return 0 if all(a in ('-h', '--help') for a in flags) else 2
    if '--selftest' in argv:
        return selftest()

    def val(k, d=None):
        if k in argv:
            i = argv.index(k)
            return argv[i + 1] if i + 1 < len(argv) else d
        return d
    out = val('--out', OUT_DEF)
    top = int(val('--top', '0') or 0)
    if '--sample' in argv:
        tmp = tempfile.mkdtemp(prefix='spec_scan_sample_')
        try:
            px = make_sample(tmp)
            r = scan(px, ign_path=None, top=top)
            r['sample'] = True
            r['sample_expect'] = {KIND_NAME[k]: v for k, v in SAMPLE_EXP.items()}
            print('[spec_scan] 시험 프로젝트 ' + px)
            print(line_of(r))
            for c in r['clusters']:
                print(f"   {c['kind_name']} {c['count']} {c['what']} | {', '.join(c['refs'][:3])}")
            if '--out' in argv:
                write_json(out, r, indent=1)
            same = {k: r['totals'][k] for k in SAMPLE_EXP} == SAMPLE_EXP
            print('표본 기대와 ' + ('같음' if same else '다름') + ' ' + json.dumps(r['sample_expect'], ensure_ascii=False))
            return 0 if same else 1
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    project = val('--project')
    spec = val('--spec')
    if '--if-changed' in argv and os.path.isfile(out):
        try:
            with open(out, encoding='utf-8') as f:
                prev = json.load(f)
            pr = os.path.abspath(project or ROOT)
            sd = os.path.abspath(spec or os.path.join(pr, 'Doc', 'spec'))
            if prev.get('status') == 'scanned' and prev.get('project') == pr and \
                    prev.get('fingerprint') == fingerprint(sd, IGN, src_files_of(pr, read_pj(pr))):
                print(f"[spec_scan] 요구 원장 변화 없음 · 지난 결과 유지({prev.get('at')})")
                return 0
        except (OSError, ValueError):
            pass
    r = scan(project, spec, IGN, top)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write_json(out, r, indent=1)
    print(line_of(r))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
