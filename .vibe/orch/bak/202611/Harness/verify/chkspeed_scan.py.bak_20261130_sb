# -*- coding: utf-8 -*-
"""chkspeed_scan.py — CheckList 속도 저하 묶음 탐지(2026-11-30 사용자 지시 '탐지기 넣기' · VMO 작업 영역 CHKSPEED)

세션이 손으로 찾던 속도 원인(0af975be 11-29~30: 단계 증가, 작업자 유지, 차례로 돈 읽기 시험, 시간 제한에 잘린 팝업, 도구 밖 빈 시간)을
화면별 마지막 전체 실행 기록에서 찾는다. 파일을 고치지 않는다(읽기만). 값은 전부 기록에서 잰 값.

입력(Doc/verify/<ID>)  _timing.csv · run_timing.json · _test_timing.jsonl · e2e_test_kind.jsonl · e2e/load_samples.csv · eg/popup/popup_results.json, results.json
      Doc/verify/_parallel/E02/facts/<ID>.json(팝업 호출 목록)
전체 실행 = 같은 run_at 에 eg, post 단계가 있는 실행. 마지막 전체 실행이 RECENT_DAYS(10일) 안인 화면만 본다(옛 기록은 ignored).

묶음 kind(key = kind|화면|실행 시각|항목. 새 실행이 생기면 새 key)
  P1 단계 증가: 같은 화면 앞 전체 실행(최대 5회) 중앙값보다 1.5배 이상이고 180초 이상 늘어난 도구
  P2 시간 제한에 잘림: 팝업 호출 목록에 있는데 결과 행이 0인 호출, 팝업 보고서(results.json) 없음
  P3 작업자를 못 늘림: run_timing e2e_workers 유지 3회 이상이고 최대 작업자가 설정의 절반 이하(부하 표본이 있으면 프로세스별 최대 메모리를 붙임)
  P4 같은 시험 느려짐: 앞 실행과 같은 시험 20개 이상에서 소요비 중앙값 1.5 이상
  P5 도구 밖 빈 시간: 기록된 도구 사이 간격 60초 이상(합)
  P6 차례로 돈 읽기 시험: 마지막 실행의 차례 시험 중 쓰기 요청이 없던 시험 소요 합 300초 이상
  P7 실패한 도구에 쓴 시간: 결과 없이 끝난 도구(rc 0, 1, 2 밖. 1 = 시험 실패 있음, 2 = 확인할 것 있음은 정상 종료라 뺌) 소요 합 60초 이상

  python tools/Harness/verify/chkspeed_scan.py [--out <json>] [--if-changed] [--top N] [--base <Doc/verify>]
  python tools/Harness/verify/chkspeed_scan.py --selftest
"""
import collections, csv, datetime, glob, hashlib, json, os, re, shutil, statistics, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
BASE = os.path.join(ROOT, 'Doc', 'verify')
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_CHKSPEED.json')
RECENT_DAYS = 10
KINDS = {'P1': '단계 증가', 'P2': '시간 제한에 잘림', 'P3': '작업자를 못 늘림', 'P4': '같은 시험 느려짐', 'P5': '도구 밖 빈 시간', 'P6': '차례로 돈 읽기 시험', 'P7': '실패한 도구에 쓴 시간'}
E2E_SPECS = ('_verify.spec.ts', '_trace.spec.ts', '_snap.spec.ts')


def now():
    return datetime.datetime.now()


def rj(p, d=None):
    try:
        with open(p, encoding='utf-8-sig') as f:
            return json.load(f)
    except (OSError, ValueError):
        return d


def rjl(p):
    out = []
    try:
        with open(p, encoding='utf-8') as f:
            for ln in f:
                try:
                    out.append(json.loads(ln))
                except ValueError:
                    pass
    except OSError:
        pass
    return out


def rcsv(p):
    try:
        with open(p, encoding='utf-8-sig', newline='') as f:
            return list(csv.DictReader(f))
    except OSError:
        return []


def num(v):
    try:
        return float(v or 0)
    except (ValueError, TypeError):
        return 0.0


def dt(s):
    try:
        return datetime.datetime.strptime(str(s)[:19], '%Y-%m-%d %H:%M:%S')
    except ValueError:
        return None


def runs_of(d):
    """{run_at: [행]} 중 전체 실행만, 시각 순"""
    by = collections.OrderedDict()
    for r in rcsv(os.path.join(d, '_timing.csv')):
        by.setdefault(r.get('run_at') or '', []).append(r)
    return [(a, by[a]) for a in sorted(by) if dt(a) and {'eg', 'post'} <= {r.get('stage') for r in by[a]}]


def gaps(run_at, rows):
    """[(초, 앞 도구, 뒤 도구)] 60초 이상. 자정을 넘으면 하루를 더한다. 'checklist:' 감싸는 행은 뺀다"""
    t = dt(run_at); prev, name, out = t, '시작', []
    for r in rows:
        if str(r.get('stage') or '').startswith('checklist:'):
            continue
        s = dt(run_at[:10] + ' ' + str(r.get('start')))
        if not s:
            continue
        while s < prev - datetime.timedelta(hours=12):
            s += datetime.timedelta(days=1)
        g = (s - prev).total_seconds()
        if g >= 60:
            out.append((round(g), name, r.get('tool')))
        e = s + datetime.timedelta(seconds=num(r.get('sec')))
        if e > prev:
            prev, name = e, r.get('tool')
    return out


def tool_sec(rows):
    out = collections.Counter()
    for r in rows:
        if not str(r.get('stage') or '').startswith('checklist:'):
            out[(r.get('stage'), r.get('tool'))] += num(r.get('sec'))
    return out


def local(iso):
    """UTC ISO('…Z') → 이 PC 시각"""
    try:
        return datetime.datetime.strptime(str(iso)[:19], '%Y-%m-%dT%H:%M:%S').replace(tzinfo=datetime.timezone.utc).astimezone().replace(tzinfo=None)
    except ValueError:
        return None


def tests_in(d, run_at, rows):
    """이 실행 구간의 시험 {(파일, 제목): {ms, serial}} — 실행 시작부터 마지막 도구 끝까지 끝난 기록"""
    t0 = dt(run_at); end = t0 + datetime.timedelta(seconds=sum(tool_sec(rows).values()) + sum(g[0] for g in gaps(run_at, rows)) + 120)
    out = {}
    for x in rjl(os.path.join(d, '_test_timing.jsonl')):
        a = local(x.get('at'))
        if not a or not (t0 <= a <= end) or x.get('status') not in ('passed', 'failed', 'timedOut') or x.get('file') not in E2E_SPECS:
            continue
        out[(x['file'], x.get('title', ''))] = {'ms': num((x.get('ms') or {}).get('total') if isinstance(x.get('ms'), dict) else x.get('ms')), 'serial': x.get('phase') != 'read', 'status': x.get('status'), 'vrun': x.get('vrun')}
    return out


def screen(mid, d, facts_dir, ign):
    rs = runs_of(d)
    if not rs:
        return []
    run_at, rows = rs[-1]
    if now() - dt(run_at) > datetime.timedelta(days=RECENT_DAYS):
        ign[f'마지막 전체 실행이 {RECENT_DAYS}일보다 앞'] += 1
        return []
    out = []; tag = run_at[2:16]; ref = f'Doc/verify/{mid}/_timing.csv {run_at}'

    def add(kind, item, what, count, refs, samples, **kw):
        out.append(dict({'key': f'{kind}|{mid}|{tag}|{item}', 'kind': kind, 'what': f'{KINDS[kind]}: {mid} {what}', 'count': int(count), 'screens': [mid], 'run_at': run_at, 'refs': refs, 'samples': samples[:8]}, **kw))
    cur = tool_sec(rows); past = [tool_sec(r) for _, r in rs[-6:-1]]
    for k, v in sorted(cur.items(), key=lambda kv: -kv[1]):
        p = [x[k] for x in past if k in x]
        if not p:
            continue
        m = statistics.median(p)
        if v - m >= 180 and v >= m * 1.5:
            add('P1', k[1][:24], f'{k[0]} {k[1]} {round(v / 60, 1)}분 (앞 {len(p)}회 중앙값 {round(m / 60, 1)}분)', round(v - m), [ref], [f'{a} {round(x.get(k, 0))}초' for (a, _), x in zip(rs[-6:-1], past)])
    # P2 팝업 호출 결과 누락
    pd = os.path.join(d, 'eg', 'popup'); pr = rj(os.path.join(pd, 'popup_results.json')); ft = rj(os.path.join(facts_dir, f'{mid}.json'), {}) or {}
    if isinstance(pr, list) and pr:
        got = {x.get('call') for x in pr}; want = [i for i, c in enumerate(ft.get('calls') or []) if c]
        miss = [i for i in want if i not in got]; noRep = not os.path.exists(os.path.join(pd, 'results.json'))
        if miss and noRep:
            es = next((round(num(r['sec'])) for r in rows if r.get('tool') == 'eg_chain.py'), 0)
            add('P2', 'popup', f"팝업 호출 {len(want)}개 중 {len(miss)}개 결과 0행({', '.join('#' + str(i) for i in miss[:8])}), 보고서 없음, eg_chain {es}초", len(miss), [f'Doc/verify/{mid}/eg/popup/popup_results.json', ref],
                [f"#{i} {ft['calls'][i].get('cls')}" for i in miss[:8]])
        elif miss:
            ign['팝업 호출 결과 0행(보고서 있음 = 시험 대상 아닌 호출일 수 있음)'] += len(miss)
    # P3 작업자
    tj = next((x for x in reversed(rj(os.path.join(d, 'run_timing.json'), []) or []) if x.get('run_at') == run_at), None)
    w = (tj or {}).get('e2e_workers')
    if isinstance(w, dict) and num(w.get('hold_n')) >= 3 and num(w.get('set_max')) and num(w.get('workers_max')) * 2 <= num(w.get('set_max')):
        sm = rcsv(os.path.join(d, 'e2e', 'load_samples.csv')); sp = []
        for c in (sm[0] if sm else {}):
            if re.search(r'mem|free|mb|cpu', c, re.I):
                v = [num(x[c]) for x in sm if x.get(c) not in ('', None)]
                if v:
                    sp.append(f'{c} 최소 {min(v):g} 중앙 {statistics.median(v):g} 최대 {max(v):g}')
        add('P3', 'workers', f"최대 작업자 {w.get('workers_max')}/{w.get('set_max')}, 유지 {w.get('hold_n')}회(메모리 {w.get('hold_mem_n')}, CPU {w.get('hold_cpu_n')})", num(w.get('hold_n')), [f'Doc/verify/{mid}/run_timing.json', f'Doc/verify/{mid}/e2e/load_samples.csv'], sp)
    # P4, P6 시험
    tc = tests_in(d, run_at, rows)
    if len(rs) > 1:
        tp = tests_in(d, *rs[-2])
        com = [(k, tc[k]['ms'] / tp[k]['ms']) for k in tc if k in tp and tp[k]['ms'] >= 1000 and tc[k]['ms'] > 0]
        if len(com) >= 20 and statistics.median(r for _, r in com) >= 1.5:
            com.sort(key=lambda kv: -(tc[kv[0]]['ms'] - tp[kv[0]]['ms']))
            add('P4', 'tests', f"같은 시험 {len(com)}개 소요비 중앙값 {round(statistics.median(r for _, r in com), 2)}(앞 실행 {rs[-2][0]})", len(com), [f'Doc/verify/{mid}/_test_timing.jsonl'],
                [f"{k[1][:50]} {round(tp[k]['ms'] / 1000)} → {round(tc[k]['ms'] / 1000)}초" for k, _ in com[:8]])
    wr = {}
    for x in rjl(os.path.join(d, 'e2e_test_kind.jsonl')):
        wr[(x.get('run'), x.get('file'), x.get('title', ''))] = bool(x.get('write') or x.get('blocked'))
    if any(not v['serial'] for v in tc.values()):   # 나눠 실행한 실행만
        ser = [(k, v['ms']) for k, v in tc.items() if v['serial'] and wr.get((v['vrun'], k[0], k[1])) is False]
        if sum(m for _, m in ser) >= 300_000:
            ser.sort(key=lambda x: -x[1])
            add('P6', 'serial', f'차례 시험 중 쓰기 요청 없던 시험 {len(ser)}개 {round(sum(m for _, m in ser) / 60000, 1)}분', round(sum(m for _, m in ser) / 1000), [f'Doc/verify/{mid}/e2e_test_kind.jsonl', f'Doc/verify/{mid}/_test_timing.jsonl'],
                [f'{k[1][:50]} {round(m / 1000)}초' for k, m in ser])
    g = gaps(run_at, rows)
    if not has_e2e(rows):
        g = [x for x in g if x[2] != 'eg_chain.py']   # E2E 소요가 기록되지 않은 옛 실행
    if g:
        add('P5', 'gap', f'기록 없는 구간 합 {round(sum(x[0] for x in g))}초', sum(x[0] for x in g), [ref, '.vibe/logs(같은 시각 실행 로그)'], [f'{a} → {b} {s}초' for s, a, b in g])
    bad = [(r['tool'], num(r['sec']), r.get('rc')) for r in rows if str(r.get('rc') or '0').strip() not in ('0', '', '1', '2') and not str(r.get('stage') or '').startswith('checklist:')]
    if sum(x[1] for x in bad) >= 60:
        add('P7', 'rc', f'결과 없이 끝난 도구 {len(bad)}개 {round(sum(x[1] for x in bad))}초', sum(x[1] for x in bad), [ref], [f'{t} {s}초 rc={rc}' for t, s, rc in sorted(bad, key=lambda x: -x[1])])
    return out


def has_e2e(rows):
    return any(r.get('stage') == 'e2e' for r in rows)


def files(base):
    out = []
    for n in ('_timing.csv', 'run_timing.json', 'eg/popup/popup_results.json', 'e2e/load_samples.csv'):
        out += glob.glob(os.path.join(base, '*', n))
    return sorted(out)


def fingerprint(base=BASE):
    h = hashlib.sha1()
    for p in files(base):
        try:
            st = os.stat(p); h.update(f'{os.path.relpath(p, base)}:{st.st_size}:{st.st_mtime_ns}'.encode())
        except OSError:
            pass
    h.update(now().strftime('%Y-%m-%d').encode())   # 기준 일수가 날짜로 움직임
    with open(os.path.abspath(__file__), 'rb') as f:
        h.update(f.read())
    return h.hexdigest()


def scan(base=BASE, top=0, facts_dir=None):
    ign = collections.Counter(); cl = []
    facts_dir = facts_dir or os.path.join(base, '_parallel', 'E02', 'facts')
    for p in sorted(glob.glob(os.path.join(base, '*', '_timing.csv'))):
        d = os.path.dirname(p); mid = os.path.basename(d)
        if mid.startswith('_'):
            continue
        try:
            cl += screen(mid, d, facts_dir, ign)
        except Exception as ex:   # 한 화면 기록이 깨져도 나머지는 본다. 깨진 것은 ignored 에 남김
            ign[f'읽기 실패 {mid}: {type(ex).__name__} {str(ex)[:60]}'] += 1
    cl.sort(key=lambda c: (c['kind'] != 'P2', -c['count'], c['key']))   # 결과 누락 먼저
    tot = collections.Counter(c['kind'] for c in cl)
    return {'at': now().strftime('%Y-%m-%d %H:%M:%S'), 'fingerprint': fingerprint(base), 'totals': dict(sorted(tot.items())), 'clusters': cl[:top] if top else cl, 'cluster_count': len(cl), 'ignored': dict(ign), 'tool': 'tools/Harness/verify/chkspeed_scan.py'}


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    tmp = tempfile.mkdtemp(prefix='chkspeed_')
    try:
        day = now() - datetime.timedelta(days=2); old = now() - datetime.timedelta(days=60)

        def timing(mid, runs):
            d = os.path.join(tmp, mid); os.makedirs(d, exist_ok=True)
            with open(os.path.join(d, '_timing.csv'), 'w', encoding='utf-8-sig', newline='') as f:
                f.write('run_at,stage,tool,start,sec,rc\r\n')
                for at, rs in runs:
                    t = at
                    for stage, tool, gap, sec, rc in rs:
                        t += datetime.timedelta(seconds=gap); f.write(f"{at:%Y-%m-%d %H:%M:%S},{stage},{tool},{t:%H:%M:%S},{sec},{rc}\r\n"); t += datetime.timedelta(seconds=sec)
            return d
        base_run = [('pre', 'prereq.py', 5, 100, 0), ('e2e', 'e2e_shard', 5, 2000, 0), ('eg', 'eg_chain.py', 5, 300, 0), ('post', 'judge.py', 5, 20, 0)]
        slow = [('pre', 'prereq.py', 196, 100, 0), ('e2e', 'e2e_shard', 5, 4500, 0), ('eg', 'eg_chain.py', 5, 320, 0), ('diff', 'live.py', 5, 70, 3), ('post', 'judge.py', 5, 20, 0)]
        at2 = day.replace(hour=23, minute=0, second=0, microsecond=0)
        d = timing('AAA0001', [(at2 - datetime.timedelta(days=1), base_run), (at2, slow)])
        timing('BBB0001', [(old, slow)])
        timing('CCC0001', [(at2, [('pre', 'prereq.py', 5, 100, 0), ('post', 'judge.py', 5, 20, 0)])])
        iso = lambda t: t.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
        with open(os.path.join(d, '_test_timing.jsonl'), 'w', encoding='utf-8') as f, open(os.path.join(d, 'e2e_test_kind.jsonl'), 'w', encoding='utf-8') as g:
            for at, k, v in ((at2 - datetime.timedelta(days=1), 1, 'r1'), (at2, 2, 'r2')):
                for i in range(25):
                    ph = 'serial' if i < 3 else 'read'
                    f.write(json.dumps({'vrun': v, 'at': iso(at + datetime.timedelta(minutes=10)), 'file': '_verify.spec.ts', 'title': f't{i}', 'status': 'passed', 'phase': ph, 'ms': {'total': 100_000 * k}}) + '\n')
                    g.write(json.dumps({'run': v, 'phase': ph, 'file': '_verify.spec.ts', 'title': f't{i}', 'write': i == 0, 'blocked': False}) + '\n')
        json.dump([{'run_at': f'{at2:%Y-%m-%d %H:%M:%S}', 'e2e_workers': {'workers_max': 5, 'set_max': 10, 'hold_n': 9, 'hold_mem_n': 9, 'hold_cpu_n': 0}}], open(os.path.join(d, 'run_timing.json'), 'w'))
        fd = os.path.join(tmp, '_parallel', 'E02', 'facts'); os.makedirs(fd); pd = os.path.join(d, 'eg', 'popup'); os.makedirs(pd)
        json.dump({'calls': [{'cls': 'A'}, None, {'cls': 'B'}, {'cls': 'C'}]}, open(os.path.join(fd, 'AAA0001.json'), 'w'))
        json.dump([{'call': 0}], open(os.path.join(pd, 'popup_results.json'), 'w'))
        r = scan(tmp); by = {c['kind']: c for c in r['clusters']}
        chk('P1 단계 증가 = e2e_shard 만(+2500초), eg 320/300 은 아님', len([c for c in r['clusters'] if c['kind'] == 'P1']) == 1 and by['P1']['count'] == 2500 and 'e2e_shard' in by['P1']['key'])
        chk('P2 팝업 호출 #2, #3 결과 0행(빈 호출 #1 제외)', by['P2']['count'] == 2 and '#2, #3' in by['P2']['what'])
        chk('P3 작업자 5/10 유지 9회', by['P3']['count'] == 9)
        chk('P4 같은 시험 25개 소요비 2.0', by['P4']['count'] == 25 and '2.0' in by['P4']['what'])
        chk('P5 시작 → prereq 196초', by['P5']['count'] == 196)
        chk('P6 차례 읽기 시험 2개 400초(쓰기 t0 제외)', by['P6']['count'] == 400 and '2개' in by['P6']['what'])
        chk('P7 rc=3 live.py 70초', by['P7']['count'] == 70)
        chk('자정 넘는 실행 간격 계산', all(s < 300 for s, _, _ in gaps(f'{at2:%Y-%m-%d %H:%M:%S}', slow_rows(d, at2))))
        chk('60일 전 실행 = ignored, 부분 실행 화면 = 묶음 없음', any('10일' in k for k in r['ignored']) and not any('CCC' in c['key'] or 'BBB' in c['key'] for c in r['clusters']))
        chk('결과 누락(P2)이 맨 앞', r['clusters'][0]['kind'] == 'P2')
        json.dump({'suites': []}, open(os.path.join(pd, 'results.json'), 'w'))
        chk('팝업 보고서가 있으면 P2 아님(ignored)', not any(c['kind'] == 'P2' for c in scan(tmp)['clusters']))
        f1 = fingerprint(tmp); chk('지문: 기록 같으면 같음', f1 == fingerprint(tmp))
        timing('AAA0001', [(at2 - datetime.timedelta(days=1), slow), (at2, base_run)])
        chk('지문: 기록 바뀌면 다름 · 빨라진 실행은 P1 없음', f1 != fingerprint(tmp) and not any(c['kind'] == 'P1' for c in scan(tmp)['clusters']))
        open(os.path.join(tmp, 'AAA0001', 'run_timing.json'), 'w').write('{깨짐')
        chk('깨진 기록이 있어도 끝남', isinstance(scan(tmp)['clusters'], list))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def slow_rows(d, at):
    return [r for r in rcsv(os.path.join(d, '_timing.csv')) if r['run_at'] == f'{at:%Y-%m-%d %H:%M:%S}']


def main():
    a = sys.argv
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--top', '--if-changed', '--base')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    base = a[a.index('--base') + 1] if '--base' in a else BASE
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF; top = int(a[a.index('--top') + 1]) if '--top' in a else 0
    if '--if-changed' in a and os.path.exists(out):
        prev = rj(out)
        if isinstance(prev, dict) and prev.get('fingerprint') == fingerprint(base):
            print(f"[chkspeed_scan] 실행 기록 변화 없음 · 지난 결과 유지({prev.get('at')})"); return 0
    r = scan(base, top); os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(r, f, ensure_ascii=False, indent=1)
    os.replace(out + '.tmp', out)
    print(f"[chkspeed_scan] 묶음 {r['cluster_count']}개 · " + ' · '.join(f'{k} {v}' for k, v in r['totals'].items()) + f" · 예외 {sum(r['ignored'].values())} → {out}")
    for c in r['clusters']:
        print(f"   {c['kind']} {c['what'][:150]}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
