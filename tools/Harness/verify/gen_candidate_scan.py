# -*- coding: utf-8 -*-
"""gen_candidate_scan.py — 작업이 끝난 뒤 생성기로 바꿀 후보와 생성기 효과를 찾는다(2026-11-30 사용자 지시 · VMO 작업 영역 GENCAND)

사용자 지시: VM, VMW, VMO 작업을 진행한 뒤 필요하면 VMO 가 판단해 생성기를 추가하고, 한 번 작업한 뒤에는 VM 이 스스로 속도를 개선한다.
파일을 고치지 않는다. 실행 기록(.vibe/orch/events.jsonl, .vibe/logs)만 읽는다.

묶음 kind
  G1 요청 작업(VM 프롬프트): 같은 세션에서 이어진 실행(짧은 글, 진행·계속·회신 글, 같은 뜻)만 1건으로, 뜻이 같은 요청끼리 묶음
  G2 업무 단계(VMW, VM 체인)의 AI 단계
  G3 VMO 자신의 AI 작업(진단, 반영 등)
  G4 스크립트 단계가 느림(체인 checklist 는 CHKSPEED 영역이 봄)
  G5 적용한 생성기의 효과 없음 또는 실패(tools/Harness/rules/vmo_generators.csv 의 active 행)
count = 실행 횟수를 1, 3, 10, 30 으로 내린 값(실행 1회마다 다시 진단하지 않게). 실제 값은 runs, sec_avg, sec_total
대상 제외 = tools/Harness/rules/gen_candidate_ignore.csv(다른 세션이 맡은 작업, 사람 판단 작업). until(YYYY-MM-DD)이 지난 행은 쓰지 않는다

  python tools/Harness/verify/gen_candidate_scan.py [--out <json>] [--if-changed] [--days 14]
  python tools/Harness/verify/gen_candidate_scan.py --selftest
"""
import collections, csv, datetime, glob, json, os, re, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
sys.path.insert(0, HERE)
from scan_io import write_json
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_GENCAND.json')
IGN = 'tools/Harness/rules/gen_candidate_ignore.csv'; REG = 'tools/Harness/rules/vmo_generators.csv'
REG_COLS = ['key', 'name', 'generator', 'steps', 'applied_at', 'baseline_sec', 'baseline_n', 'status', 'note']
MIN_AI = 120; MIN_SCRIPT = 300; MIN_VMO_RUNS = 3; MAX_REFS = 4
RX_TOOL = re.compile(rb'"type":"tool_use","id":"[^"]+","name":"(\w+)"')
RX_WRITE = re.compile(rb'"name":"Write","input":\{"file_path":"([^"]+\.(?:py|js|sql|ps1))"')
RX_PY = re.compile(rb'python3? (?:-u )?(?:-c |- <<|-<<)')
RX_CONT = re.compile(r'\s*(?:(?:남은|잔여)\s*(?:항목|작업|것)|작업\s*재개|이어서|계속|네(?:\s|[,.!]|$)|진행해\s*주세요|권장(?:안)?\s*대로|결과\s*회신)')  # 이어진 실행 글 앞머리(match)
STEP_DOWN = (1, 3, 10, 30)
KINDS = {'G1': '요청 작업', 'G2': '업무 AI 단계', 'G3': 'VMO AI 작업', 'G4': '느린 스크립트 단계', 'G5': '생성기 효과 없음'}
STOP = set('해주세요 해줘 주세요 부탁 요청 진행 확인 합니다 입니다 있습니다 해당 대한 위한 그리고 관련 이번 작업 처리 파일 결과 현재 다시 모두 전체 가능 하도록 되도록 하는 되는 있는 없는'.split())
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding='utf-8')
    except Exception:
        pass


def rd_csv(p):
    if not os.path.exists(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def events(root, days):
    cut = (datetime.datetime.now() - datetime.timedelta(days=days)).timestamp() * 1000
    with open(os.path.join(root, '.vibe', 'orch', 'events.jsonl'), encoding='utf-8', errors='replace') as f:
        for ln in f:
            if '"claude.end"' in ln or '"step.end"' in ln:
                try:
                    e = json.loads(ln)
                except ValueError:
                    continue
                if e.get('ms', 0) >= cut and e.get('type') in ('claude.end', 'step.end'):
                    yield e


def tokens(text):
    t = re.sub(r'https?://\S+|[\w./\\-]+\.(?:txt|xlsx|sql|md|py|js|json|csv|png)\b', ' ', str(text))
    t = re.sub(r'\b[A-Z]{2,4}\d{4}\w*\b|\d+', ' ', t)
    out = []
    for w in re.findall(r'[가-힣]{2,}|[A-Za-z_]{3,}', t):
        w = re.sub(r'(합니다|입니다|해주세요|되었나요|하겠습니다|으로|에서|에게|부터|까지|에는|에도|은|는|이|가|을|를|의|에|로|과|와|도|만)$', '', w) if re.match('[가-힣]', w) and len(w) > 2 else w.upper()
        if len(w) >= 2 and w not in STOP:
            out.append(w)
    return list(dict.fromkeys(out))


def same(a, b):
    a, b = set(a), set(b)
    return bool(a and b) and len(a & b) / len(a | b) >= 0.4


def log_path(root, rel):
    p = os.path.join(root, str(rel or '').replace('\\', os.sep))
    return p if rel and os.path.isfile(p) else None


def read_req(root, rel):
    """실행 로그 앞 64KB → 요청 글"""
    p = log_path(root, rel)
    if not p:
        return ''
    with open(p, 'rb') as f:
        head = f.read(64 * 1024).decode('utf-8', 'replace').replace(chr(13), '')
    m = re.search(r'--- prompt ---\n(.*?)\n--- output ---', head, re.S)
    return (m.group(1) if m else '').split(' — 참고 후: ')[-1].strip()[:600]


def read_tools(root, rels):
    """실행 로그들 전체를 줄 단위로 → (도구별 횟수 합, AI 가 그 자리에서 만든 스크립트 표본)"""
    cnt = collections.Counter(); made = []; n = 0
    for p in filter(None, (log_path(root, r) for r in rels)):
        with open(p, 'rb') as f:
            for ln in f:
                if b'"name":"' in ln:
                    cnt.update(x.decode() for x in RX_TOOL.findall(ln))
                    made += ['Write ' + x.decode('utf-8', 'replace').replace('\\\\', '/').split('/')[-1] for x in RX_WRITE.findall(ln)]
                if b'python' in ln:
                    n += len(RX_PY.findall(ln))
    made = list(dict.fromkeys(made + ([f'즉석 python {n}회'] if n else [])))
    return dict(cnt), made[:6]


def pick_refs(runs):
    """묶음의 실행 [(세션 첫 실행 여부, ms, sec, log)] → 로그 최대 MAX_REFS 개. 넘으면 첫 실행, 긴 실행 순으로 고르고 시각 순으로 놓음"""
    uniq = list({r[3]: r for r in sorted(runs, key=lambda r: -r[1]) if r[3]}.values())
    top = sorted(uniq, key=lambda r: (not r[0], -r[2]))[:MAX_REFS]
    return [r[3].replace('\\', '/') for r in sorted(top, key=lambda r: r[1])]


def ignores(root):
    today = datetime.date.today().isoformat(); out = []
    for r in rd_csv(os.path.join(root, IGN)):
        if r.get('pattern') and not (r.get('until') and r['until'] < today):
            out.append((re.compile(r['pattern'], re.I), r.get('reason') or ''))
    return out


def works(root, days):
    """실행 기록 → [{kind, key, toks, title, sec, at, ms, screen, log, tools, made}]"""
    ai, res, sess = [], [], collections.OrderedDict()
    script = []
    for e in events(root, days):
        if e['type'] == 'step.end':
            if e.get('actor') == 'script':
                script.append(e)
            continue
        if e.get('exit') != 0 or e.get('stoppedBy') or e.get('timedOut'):
            continue
        ai.append(e)
    for e in ai:
        sec = (e.get('ms_run') or 0) / 1000; src = e.get('source') or ''
        if src == 'prompt':
            sess.setdefault(e.get('session') or e.get('log'), []).append(e)
            continue
        if sec < MIN_AI:
            continue
        lab = str(e.get('label') or '')
        name = re.sub(r'^\[\d+/\d+\]\s*(\d+\.\s*)?', '', lab); name = re.sub(r'\(.*|[:：].*', '', name)
        name = re.sub(r'\s+', ' ', re.sub(r'\b[A-Z]{2,4}\d{4}\w*\b|\bR\d+\b', '', name)).strip()[:40] or '이름 없음'
        if src == 'orch':
            name = ' '.join(name.split()[:2])
        res.append({'kind': 'G2' if src == 'chain' else 'G3', 'key': name, 'toks': None, 'title': name, 'sec': sec, 'e': e})
    for runs in sess.values():   # 세션 안 실행을 시각 순으로 → 이어진 실행(짧은 글, 진행·계속·회신 글, 첫 요청과 같은 뜻)만 앞 작업에 합침
        jobs = []
        for e in sorted(runs, key=lambda x: x['ms']):
            req = read_req(root, e.get('log')); tk = tokens(req)
            if jobs and (len(tk) <= 3 or RX_CONT.match(req) or same(jobs[-1]['toks'], tk)):
                jobs[-1]['runs'].append(e)
            else:
                jobs.append({'req': req, 'toks': tk, 'runs': [e]})
        for j in jobs:
            sec = sum((x.get('ms_run') or 0) / 1000 for x in j['runs'])
            if sec < MIN_AI:
                continue
            e = max(j['runs'], key=lambda x: x.get('ms_run') or 0); first = j['runs'][0]
            res.append({'kind': 'G1', 'key': '', 'toks': '', 'title': '', 'sec': sec, 'e': e, 'first': first, 'req': j['req'], 'turns': len(j['runs']),
                        'logs': [(x is first, x['ms'], (x.get('ms_run') or 0) / 1000, x.get('log')) for x in j['runs']]})
    return res, script


def scan(root=ROOT, days=14):
    ign = collections.Counter(); igs = ignores(root)
    reg = [r for r in rd_csv(os.path.join(root, REG)) if (r.get('status') or '') == 'active' and r.get('key')]
    ws, script = works(root, days)
    groups = collections.OrderedDict()
    for w in ws:
        log = w['e'].get('log'); req, tools, made = '', {}, []
        if w['kind'] == 'G1':
            req = w['req'] if 'req' in w else read_req(root, w['first'].get('log')); w['toks'] = tokens(req); w['title'] = re.sub(r'\s+', ' ', req)[:90]
            if not w['toks']:
                ign['요청 글을 읽지 못함'] += 1; continue
            g = next((x for x in groups.values() if x['kind'] == 'G1' and same(x['toks'], w['toks'])), None)
            key = g['key'] if g else 'G1|' + '+'.join(w['toks'][:8])
        else:
            key = f'{w["kind"]}|{w["key"]}'
        why = next((r for rx, r in igs if rx.search(key) or rx.search(w['title']) or rx.search(w.get('req') or '')), None)
        if why is not None:
            ign[f'제외 {why}'[:80]] += 1; continue
        g = groups.setdefault(key, {'kind': w['kind'], 'key': key, 'toks': w['toks'] or [], 'title': w['title'], 'runs': [], 'screens': [], 'tools': collections.Counter(), 'made': [], 'refs': [], 'logs': []})
        if w['kind'] == 'G1':
            tools, made = read_tools(root, list(dict.fromkeys(x[3] for x in w['logs'])))
        elif len(g['refs']) < 3:
            tools, made = read_tools(root, [log])
        g['runs'].append((w['e']['ms'], w['sec'])); g['tools'].update(tools); g['made'] += made
        sc = w['e'].get('screen')
        if sc and sc not in g['screens']:
            g['screens'].append(sc)
        if w['kind'] == 'G1':
            g['logs'] += w['logs']; g['refs'] = pick_refs(g['logs'])
        elif log and len(g['refs']) < MAX_REFS:
            g['refs'].append(log.replace('\\', '/'))
    st = collections.OrderedDict(); fails = collections.Counter(); task_runs = collections.defaultdict(list)
    for e in script:
        t = e.get('task') or e.get('stepKey') or ''; sec = (e.get('ms_run') or 0) / 1000
        if e.get('status') == 'OK':
            task_runs[t].append((e['ms'], sec))
        elif e.get('status') == 'FAIL':
            fails[t] += 1
        if e.get('status') != 'OK' or e.get('chain') == 'checklist' or sec < MIN_SCRIPT or not t:
            continue
        key = f'G4|{e.get("chain") or "-"}|{t}'
        if any(rx.search(key) or rx.search(str(e.get('name') or '')) for rx, _ in igs):
            ign['제외 스크립트 단계'] += 1; continue
        g = st.setdefault(key, {'kind': 'G4', 'key': key, 'toks': [], 'title': f'{e.get("chainLabel") or e.get("chain")} {e.get("name") or t}', 'runs': [], 'screens': [], 'tools': {}, 'made': [], 'refs': []})
        g['runs'].append((e['ms'], sec))
        if e.get('screen') and e['screen'] not in g['screens']:
            g['screens'].append(e['screen'])
    groups.update(st)
    cl, gens = [], []

    def owner(g):  # 이 묶음을 맡은 생성기 행
        for r in reg:
            if r['key'] == g['key'] or (g['kind'] == 'G1' and r['key'].startswith('G1|') and same(g['toks'], r['key'][3:].split('+'))):
                return r
        return None
    used = set()
    for g in groups.values():
        n = len(g['runs']); tot = sum(s for _, s in g['runs']); r = owner(g)
        if r:
            used.add(r['key']); gens.append((r, g)); continue
        if g['kind'] == 'G3' and n < MIN_VMO_RUNS:
            ign['VMO 작업 횟수 3회 미만'] += 1; continue
        cl.append({'key': g['key'][:110], 'kind': g['kind'], 'what': f'{KINDS[g["kind"]]}: {g["title"]}'[:150], 'count': max([x for x in STEP_DOWN if x <= n]), 'runs': n, 'sec_avg': round(tot / n), 'sec_total': round(tot),
                   'screens': g['screens'][:8], 'tools': dict(g['tools']), 'refs': g['refs'], 'samples': list(dict.fromkeys(g['made']))[:8], 'last': datetime.datetime.fromtimestamp(max(m for m, _ in g['runs']) / 1000).strftime('%Y-%m-%d %H:%M')})
    eff = []
    for r in reg:
        g = next((x for q, x in gens if q['key'] == r['key']), None)
        try:
            at = datetime.datetime.strptime(r['applied_at'][:16], '%Y-%m-%d %H:%M').timestamp() * 1000; base = float(r['baseline_sec'])
        except (ValueError, TypeError):
            cl.append({'key': f'G5|{r["key"]}|형식'[:110], 'kind': 'G5', 'what': f'{KINDS["G5"]}: {r["name"]} 등록 행의 applied_at, baseline_sec 형식 오류', 'count': 1, 'screens': [], 'refs': [REG], 'samples': [str(r)[:200]]}); continue
        after = [s for m, s in (g['runs'] if g else []) if m > at]; steps = [x for x in (r.get('steps') or '').split() if x]
        add = sum(sum(s for m, s in task_runs[t] if m > at) / max(1, len([1 for m, _ in task_runs[t] if m > at])) for t in steps)
        bad = sum(fails[t] for t in steps)
        row = {'key': r['key'], 'name': r['name'], 'baseline_sec': base, 'after_n': len(after), 'after_sec': round(sum(after) / len(after) + add) if after else None, 'fails': bad}
        eff.append(row)
        if bad or (len(after) >= 2 and row['after_sec'] > base * 0.9):
            cl.append({'key': f'G5|{r["key"]}'[:110], 'kind': 'G5', 'what': f'{KINDS["G5"]}: {r["name"]} 적용 전 {base:.0f}초, 적용 뒤 {row["after_sec"]}초({len(after)}회), 단계 실패 {bad}건', 'count': max([x for x in STEP_DOWN if x <= max(1, len(after) + bad)]),
                       'screens': [], 'refs': [REG, r.get('generator') or ''], 'samples': [json.dumps(row, ensure_ascii=False)]})
        if not os.path.exists(os.path.join(root, (r.get('generator') or 'x').split()[0])):
            cl.append({'key': f'G5|{r["key"]}|파일'[:110], 'kind': 'G5', 'what': f'{KINDS["G5"]}: {r["name"]} 생성기 파일 없음 {r.get("generator")}', 'count': 1, 'screens': [], 'refs': [REG], 'samples': []})
    order = {'G5': 0, 'G1': 1, 'G2': 1, 'G4': 1, 'G3': 2}  # 진단은 앞에서 8개씩. 효과 없는 생성기, 사용자 작업, VMO 자신의 작업 순
    cl.sort(key=lambda c: (order[c['kind']], -(c.get('sec_total') or 0)))
    return {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'days': days, 'totals': dict(collections.Counter(c['kind'] for c in cl)), 'cluster_count': len(cl), 'ignored': dict(ign), 'generators': eff, 'clusters': cl}


def sources(root):
    return [p for p in (os.path.join(root, '.vibe', 'orch', 'events.jsonl'), os.path.join(root, IGN), os.path.join(root, REG), os.path.abspath(__file__)) if os.path.exists(p)]


def selftest():
    ok = True

    def chk(n, c, x=''):
        nonlocal ok
        print('PASS' if c else 'FAIL', n, x); ok = ok and bool(c)
    root = tempfile.mkdtemp(prefix='gencand_'); os.makedirs(os.path.join(root, '.vibe', 'orch')); os.makedirs(os.path.join(root, '.vibe', 'logs')); os.makedirs(os.path.join(root, 'tools', 'Harness', 'rules')); os.makedirs(os.path.join(root, 'tools', 'Gen'))
    now = datetime.datetime.now().timestamp() * 1000; ev = []

    def prompt(i, text, sec, session, ago=0, ext=''):
        f = f'.vibe/logs/{i}.log'
        with open(os.path.join(root, f), 'w', encoding='utf-8') as fh:
            fh.write('$ x\n--- prompt ---\n[화면 X] 룰 — 참고 후: ' + text + '\n--- output ---\n{"type":"tool_use","id":"a","name":"Bash","input":{}}' + ext)
        ev.append({'type': 'claude.end', 'ms': now - ago, 'exit': 0, 'ms_run': sec * 1000, 'source': 'prompt', 'session': session, 'screen': 'SCP0005', 'log': f})
    ch = lambda sec, ago=0, **k: ev.append(dict({'type': 'claude.end', 'ms': now - ago, 'exit': 0, 'ms_run': sec * 1000, 'source': 'chain', 'label': '[2/4] 2. 매뉴얼 내용 작성 (모듈)'}, **k))
    st = lambda task, sec, chain='x', status='OK', ago=0: ev.append({'type': 'step.end', 'ms': now - ago, 'actor': 'script', 'task': task, 'chain': chain, 'status': status, 'ms_run': sec * 1000, 'name': task})

    def run(reg=(), ig=()):
        with open(os.path.join(root, '.vibe', 'orch', 'events.jsonl'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(json.dumps(e, ensure_ascii=False) for e in ev))
        for p, cols, rows in ((REG, REG_COLS, reg), (IGN, ['pattern', 'reason', 'until', 'decided_at', 'by'], ig)):
            with open(os.path.join(root, p), 'w', encoding='utf-8-sig', newline='') as f:
                w = csv.DictWriter(f, cols); w.writeheader(); w.writerows(rows)
        return scan(root)
    prompt(1, 'DMF0020 버튼 권한 목록을 엑셀로 정리해주세요', 200, 's1', 0, '{"name":"Write","input":{"file_path":"C:\\\\t\\\\mk_auth.py","content":""}}')
    prompt(2, 'SCP0005 버튼 권한 목록 엑셀로 정리 부탁합니다', 100, 's2'); prompt(3, '추가 열도 넣어주세요', 90, 's2')
    prompt(4, '안녕하세요', 20, 's3'); prompt(5, '검증 쿼리 회신 결과 해석해주세요', 400, 's4')
    r = run(); k = {c['key']: c for c in r['clusters']}; g1 = [c for c in r['clusters'] if c['kind'] == 'G1' and '권한' in c['key']]
    chk('한 번 끝난 작업도 후보', any('검증' in c['key'] for c in r['clusters']))
    chk('뜻이 같은 요청 = 묶음 1개, 실행 2회(이어진 실행 합산)', len(g1) == 1 and g1[0]['runs'] == 2 and g1[0]['sec_total'] == 390, g1 and g1[0]['sec_total'])
    chk('AI 가 만든 스크립트 표본', g1 and any('mk_auth.py' in x for x in g1[0]['samples']))
    chk('짧은 작업 제외', not any('안녕' in c['key'] for c in r['clusters']))
    r = run(ig=[{'pattern': '검증 ?쿼리', 'reason': '다른 세션 작업'}]); chk('제외 목록', not any('검증' in c['key'] for c in r['clusters']) and any('다른 세션' in x for x in r['ignored']))
    r = run(ig=[{'pattern': '검증 ?쿼리', 'reason': 'x', 'until': '2020-01-01'}]); chk('기한 지난 제외는 쓰지 않음', any('검증' in c['key'] for c in r['clusters']))
    prompt(40, '가' * 95 + ' [검증 쿼리 자동 회신 결과 Doc/verify/_vq/last/X.md] 이 파일을 먼저 읽는다', 300, 's5')
    r = run(ig=[{'pattern': '검증 ?쿼리', 'reason': '다른 세션 작업'}]); chk('90자 뒤 회신 표시 제외', not any('가가가' in c['key'] for c in r['clusters']), [c['key'] for c in r['clusters'] if c['kind'] == 'G1'])
    ch(500); ch(130, stoppedBy='사용자'); ch(60)
    r = run(); c = next((c for c in r['clusters'] if c['kind'] == 'G2'), None); chk('업무 AI 단계(중지, 짧은 것 제외)', c and c['runs'] == 1 and c['sec_avg'] == 500)
    ch(400); r = run(); c1 = next(c for c in r['clusters'] if c['kind'] == 'G2'); chk('실행 2회 = count 1(다시 진단하지 않음)', c1['count'] == 1 and c1['runs'] == 2)
    ch(400); r = run(); chk('실행 3회 = count 3', next(c for c in r['clusters'] if c['kind'] == 'G2')['count'] == 3)
    ev.append({'type': 'claude.end', 'ms': now, 'exit': 0, 'ms_run': 300000, 'source': 'orch', 'label': 'VM 자가진단 S1'}); r = run(); chk('VMO 작업은 3회부터', not any(c['kind'] == 'G3' for c in r['clusters']))
    st('A.x', 900); st('B.x', 900, 'checklist'); r = run(); chk('느린 스크립트(checklist 제외)', [c['key'] for c in r['clusters'] if c['kind'] == 'G4'] == ['G4|x|A.x'])
    key = next(c['key'] for c in r['clusters'] if c['kind'] == 'G2'); ap = datetime.datetime.fromtimestamp(now / 1000 - 3600).strftime('%Y-%m-%d %H:%M'); open(os.path.join(root, 'tools', 'Gen', 'a.py'), 'w').close()
    row = lambda base, gen='tools/Gen/a.py', steps='': dict(zip(REG_COLS, [key, '매뉴얼', gen, steps, ap, base, 3, 'active', '']))
    r = run([row(2000)]); chk('효과 있으면 후보, 오류에 없음', not any(c['kind'] in ('G2', 'G5') for c in r['clusters']) and r['generators'][0]['after_n'] == 3, r['generators'])
    r = run([row(400)]); chk('효과 없으면 G5', any(c['kind'] == 'G5' for c in r['clusters']))
    st('G.x', 5, status='FAIL'); r = run([row(2000, steps='G.x')]); chk('생성기 단계 실패 = G5', any(c['kind'] == 'G5' and '단계 실패 1건' in c['what'] for c in r['clusters']))
    r = run([row(2000, gen='tools/Gen/none.py')]); chk('생성기 파일 없음 = G5', any('파일 없음' in c['what'] for c in r['clusters']))
    tu = '{"type":"tool_use","id":"b","name":"Read","input":{}}\n'
    prompt(6, '재고 이동 화면 오류 원인 찾아주세요', 300, 's6', 5000); prompt(7, '이어서 진행', 100, 's6', 0, '\n' + tu)
    prompt(8, '출하 계획 배치 로그 분석', 300, 's8', 0, '\n' + tu * 2 + ('x' * 1000 + '\n') * 5200)
    for i in range(6):
        prompt(20 + i, '공장 달력 휴일 등록 점검' if i == 0 else f'계속 {i}', 130 + i, 's9', 9000 - i * 1000)
    r = run(); f = lambda w: next((c for c in r['clusters'] if c['kind'] == 'G1' and w in c['key']), {})
    c = f('재고'); chk('이어진 실행 2회(도구 1건, 2건) = refs 2개, tools 합 3건', [x.split('/')[-1] for x in c.get('refs', [])] == ['6.log', '7.log'] and sum(c['tools'].values()) == 3 and c['sec_total'] == 400, c.get('tools'))
    c = f('출하'); chk('5MB 로그의 앞부분 도구 호출도 셈', sum(c.get('tools', {}).values()) == 3, c.get('tools'))
    c = f('달력'); chk('실행 6회 = refs 4개(첫 실행 + 긴 실행, 시각 순), tools 는 6회 합', [x.split('/')[-1] for x in c.get('refs', [])] == ['20.log', '23.log', '24.log', '25.log'] and sum(c['tools'].values()) == 6, c.get('refs'))
    prompt(30, '창고 재고 실사 보고서 양식 만들어주세요', 200, 's10', 3000); prompt(31, '남은 항목 작업 이어서 마무리 정리 진행해주세요', 150, 's10', 2000)
    prompt(32, '협력사 납기 지연 알림 메일 문구 검토', 250, 's10', 1000)
    r = run(); a, b = f('실사'), f('협력사')
    chk('같은 세션의 다른 요청 2건 = G1 묶음 2개', a.get('runs') == 1 and b.get('runs') == 1 and b.get('sec_total') == 250 and a.get('key') != b.get('key'), (a.get('key'), b.get('key')))
    chk("'남은 항목 ... 진행해주세요' = 앞 요청에 합산", a.get('sec_total') == 350 and [x.split('/')[-1] for x in a.get('refs', [])] == ['30.log', '31.log'], a.get('refs'))
    chk('로그 없음 = 빈 값',read_req(root, '.vibe/logs/none.log') == '' and read_tools(root, ['.vibe/logs/none.log', None]) == ({}, []))
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main(argv):
    bad = [x for x in argv if x.startswith('-') and x not in ('--selftest', '--out', '--days', '--if-changed')]
    if bad:   # 모르는 옵션 = 도움말 후 종료 코드 2(-h, --help 만이면 0)
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in argv:
        return selftest()
    val = lambda n, d: argv[argv.index(n) + 1] if n in argv and argv.index(n) + 1 < len(argv) else d
    out = val('--out', OUT_DEF)
    if '--if-changed' in argv and os.path.exists(out) and os.path.getmtime(out) >= max(os.path.getmtime(p) for p in sources(ROOT)):
        print('변경 없음'); return 0
    r = scan(ROOT, int(val('--days', 14)))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    write_json(out, r, indent=1)
    print(f'묶음 {r["cluster_count"]}개 {r["totals"]} · 제외 {sum(r["ignored"].values())} · 적용 생성기 {len(r["generators"])}개')
    for c in r['clusters'][:15]:
        print(f'  {c["kind"]} {c.get("runs", "-")}회 평균 {c.get("sec_avg", "-")}초 합계 {c.get("sec_total", "-")}초 {c["what"][:90]}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
