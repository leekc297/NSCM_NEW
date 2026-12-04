"""CheckList 소요 시간 집계 (2026-11-06 속도 개선 ① 계측) — 측정값만 읽어 요약한다(추정 없음).

입력(화면 폴더 Doc/verify/<ID>/):
  _timing.csv          run_verify.py 가 실행마다 덧붙임 — run_at,stage,tool,start,sec,rc
  _test_timing.jsonl   Playwright 픽스처(tools/E2E/fixtures/test.ts)가 테스트마다 덧붙임
  llm_usage.csv        AI 검토 세션마다 1행(at = 끝 시각, ms = 소요 → 시작 = at - ms) · kind 별 합(2026-11-26 R234)
  .vibe/orch/events.jsonl  VM 체인 기록 — 그 화면 chain.start·chain.end(실제 경과), step.end·step.sub(단계 소요), claude.end(AI 세션)
                       체인 실제 경과 - 단계 합 = '단계 밖' 시간(2026-11-26 R234)
                       ms{total,login,open,search,wait,miss,body} · n{…횟수} · parts{로그인·화면 열기 내부 구간} · sites{종류@파일:줄 → ms}
사용:
  python tools/Harness/verify/timing_report.py SCP0016            # 가장 최근 실행
  python tools/Harness/verify/timing_report.py SCP0016 --all      # 기록된 실행 전부(실행별)
  python tools/Harness/verify/timing_report.py SCP0028,SSP0014 --compare "2026-12-01 20:09:04" latest
                                       # 두 run_at 의 단계, 시험(측정 구간), waitWhy 합 비교(2026-12-03 개선안 20261202073002_SELF)
주의: wait(고정 대기)·miss(시간초과로 끝난 탐침)는 open·search 안의 것과 겹친다. miss 는 Promise.race 에서 진 쪽도 잡혀
      실제 시간을 쓰지 않은 것이 섞일 수 있다(후보 위치로만 읽는다).
"""
import collections
import csv
import datetime
import glob
import json
import os
import sys

try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))


def stage_part(d, every):
    p = os.path.join(d, '_timing.csv')
    if not os.path.exists(p):
        print('  (_timing.csv 없음 — 계측 반영 후 CheckList 실행 기록 없음)')
        return
    with open(p, encoding='utf-8-sig') as f:
        rows = list(csv.DictReader(f))
    runs = sorted({r['run_at'] for r in rows})
    for ra in (runs if every else runs[-1:]):
        rr = [r for r in rows if r['run_at'] == ra]
        tot = collections.OrderedDict()
        for r in rr:
            tot[r['stage']] = tot.get(r['stage'], 0) + float(r['sec'] or 0)
        print(f"■ 실행 {ra} — 도구 {len(rr)}개 · 합 {sum(tot.values()) / 60:.1f}분")
        print('  단계: ' + ' · '.join(f"{k} {v / 60:.1f}분" for k, v in tot.items()))
        for r in sorted(rr, key=lambda x: -float(x['sec'] or 0))[:12]:
            print(f"    {float(r['sec']) / 60:5.1f}분  [{r['stage']}] {r['tool']} (시작 {r['start']} · rc={r['rc']})")


def workers_text(w):
    """2026-11-27 개선안 20261127190519_VISION: run_timing.json e2e_workers → ' · 작업자 최대 n/설정 m · 유지 k회(메모리 a, CPU b)'. 칸 없음 = 빈 문자열"""
    if not isinstance(w, dict):
        return ''
    return (f" · 작업자 최대 {w.get('workers_max', '미기록')}/설정 {w.get('set_max', '미기록')}"
            f" · 유지 {w.get('hold_n', '미기록')}회(메모리 {w.get('hold_mem_n', '미기록')}, CPU {w.get('hold_cpu_n', '미기록')})")


def wall_part(d, every):
    """2026-11-21 VMO VISION_4: run_timing.json 실제 경과·단계 합·단계 밖 시간·E2E 시험 수 + delta_scope_hist.jsonl 부분 재측정 판정 이력"""
    p = os.path.join(d, 'run_timing.json')
    try:
        hist = json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        hist = []
    if not hist:
        print('  (run_timing.json 없음)')
    for h in (hist if every else hist[-1:]):
        un = h.get('unattributed_min')
        if un is None and h.get('wall_min') is not None:   # 반영 전 기록 = 단계 합으로 계산
            un = round(h['wall_min'] - sum((h.get('stage_min') or {}).values()), 1)
        print(f"■ 경과 {h.get('run_at')} — 실제 {h.get('wall_min')}분 · 단계 합 {h.get('stage_sum_min', round(sum((h.get('stage_min') or {}).values()), 1))}분"
              f" · 단계 밖 {un}분 · E2E 시험 {h.get('e2e_tests', '미기록')}건(재시도 {h.get('e2e_retries', '미기록')})" + workers_text(h.get('e2e_workers')))
    hp = os.path.join(d, 'delta_scope_hist.jsonl')
    rows = []
    try:
        with open(hp, encoding='utf-8') as f:
            for ln in f:
                try:
                    rows.append(json.loads(ln))
                except ValueError:
                    pass
    except OSError:
        pass
    print(f"■ 부분 재측정 판정 이력 {len(rows)}회" + ('' if rows else ' (delta_scope_hist.jsonl 없음)'))
    for r in (rows if every else rows[-5:]):
        print(f"    {r.get('at')} {r.get('mode')} · 규칙 {r.get('rules_n', 0)} · 행 {r.get('rows_in', 0)}(유지 {r.get('rows_keep', 0)}) · 바뀐 시험 {r.get('changed_tests', 0)} · {str(r.get('why') or '')[:120]}")


def test_part(d, every):
    p = os.path.join(d, '_test_timing.jsonl')
    if not os.path.exists(p):
        print('  (_test_timing.jsonl 없음)')
        return
    rows = []
    with open(p, encoding='utf-8') as f:
        for ln in f:
            try:
                rows.append(json.loads(ln))
            except ValueError:
                pass
    runs = sorted({r['run'] for r in rows})
    for ra in (runs if every else runs[-1:]):
        rr = [r for r in rows if r['run'] == ra]
        print(f"■ Playwright 실행 {ra} — 테스트 {len(rr)}건")
        agg = collections.Counter(); cnt = collections.Counter(); sites = collections.Counter()
        for r in rr:
            for k, v in r['ms'].items():
                agg[k] += v
            for k, v in (r.get('n') or {}).items():
                cnt[k] += v
            for k, v in (r.get('sites') or {}).items():
                sites[k] += v
        m = lambda k: f"{agg[k] / 60000:.1f}분"
        print(f"  합 {m('total')} · 로그인 {m('login')}({cnt['login']}회) · 화면 열기 {m('open')}({cnt['open']}회) · 조회 {m('search')}({cnt['search']}회)"
              f" · 고정 대기 {m('wait')}({cnt['wait']}회) · 시간초과 탐침 {m('miss')}({cnt['miss']}회) · 나머지 {m('body')}")
        print('  느린 테스트:')
        for r in sorted(rr, key=lambda x: -x['ms']['total'])[:10]:
            t = r['ms']
            print(f"    {t['total'] / 60000:5.1f}분  {r['title'][:70]} [{r['status']}{' r' + str(r['retry']) if r.get('retry') else ''}]"
                  f" — 열기 {t['open'] / 1000:.0f}s · 조회 {t['search'] / 1000:.0f}s · 대기 {t['wait'] / 1000:.0f}s")
        print('  시간을 쓴 위치(종류@파일:줄, 테스트별 상위 15곳 합산):')
        for k, v in sites.most_common(15):
            print(f"    {v / 60000:5.1f}분  {k}")


def load_events(mid, root=None):
    """events.jsonl(+ 돌려 쓴 events_*.jsonl) 중 그 화면 체인·단계·AI 세션 기록"""
    d = os.path.join(root or ROOT, '.vibe', 'orch'); out = []
    for fp in sorted(glob.glob(os.path.join(d, 'events_*.jsonl'))) + [os.path.join(d, 'events.jsonl')]:
        try:
            with open(fp, encoding='utf-8') as f:
                for ln in f:
                    if mid not in ln:
                        continue
                    try:
                        e = json.loads(ln)
                    except ValueError:
                        continue
                    if e.get('screen') == mid and e.get('type') in ('chain.start', 'chain.end', 'step.end', 'step.sub', 'claude.end'):
                        out.append(e)
        except OSError:
            pass
    return sorted(out, key=lambda e: e.get('ms') or 0)


def chains_of(ev):
    """[(runId, 시작 ms, 끝 ms 또는 None, 체인 실제 경과 ms 또는 None, step.end 목록, step.sub 목록)] · runId 없는 단계는 시각 구간으로 붙임"""
    out = collections.OrderedDict()
    for e in ev:
        if e['type'] == 'chain.start':
            out[e.get('runId') or str(e.get('ms'))] = {'t0': e.get('ms'), 't1': None, 'wall': None, 'steps': [], 'subs': []}
    for e in ev:
        if e['type'] == 'chain.end':
            c = out.get(e.get('runId') or '') or next((c for c in reversed(list(out.values())) if c['t0'] and c['t0'] <= (e.get('ms') or 0) and c['t1'] is None), None)
            if c:
                c['t1'] = e.get('ms'); c['wall'] = e.get('ms_run') or ((e.get('ms') or 0) - (c['t0'] or 0))
        elif e['type'] in ('step.end', 'step.sub'):
            c = out.get(e.get('runId') or '') or next((c for c in reversed(list(out.values())) if c['t0'] and c['t0'] <= (e.get('ms') or 0)), None)
            if c:
                c['steps' if e['type'] == 'step.end' else 'subs'].append(e)
    return [(k, c['t0'], c['t1'], c['wall'], c['steps'], c['subs']) for k, c in out.items()]


def fmt_ms(ms):
    return datetime.datetime.fromtimestamp(ms / 1000).strftime('%m-%d %H:%M:%S') if ms else '-'


def chain_part(mid, every, root=None):
    """2026-11-26 개선안 20261126083526_SELF_2(R234): VM 체인 실제 경과 · 단계별 소요 · AI 세션 · 단계 밖 시간"""
    ev = load_events(mid, root)
    ch = chains_of(ev)
    if not ch:
        print('  (events.jsonl 에 이 화면 체인 기록 없음)')
        return []
    shown = ch if every else ch[-1:]
    for rid, t0, t1, wall, steps, subs in shown:
        ssum = sum((x.get('ms_run') or 0) for x in steps)
        end = t1 or max([(x.get('ms') or 0) for x in steps] or [t0 or 0])
        wall_ms = wall if wall is not None else (end - (t0 or end))
        out_ms = wall_ms - ssum
        print(f"■ 체인 {rid} {fmt_ms(t0)} ~ {fmt_ms(t1) if t1 else '끝 기록 없음(마지막 단계 ' + fmt_ms(end) + ')'} — 실제 경과 {wall_ms / 60000:.1f}분 · 단계 {len(steps)}개 합 {ssum / 60000:.1f}분 · 단계 밖 {out_ms / 60000:.1f}분")
        for x in sorted(steps, key=lambda x: -(x.get('ms_run') or 0))[:12]:
            print(f"    {(x.get('ms_run') or 0) / 60000:5.1f}분  [{x.get('no')}] {str(x.get('name') or x.get('task') or '')[:70]} ({x.get('actor', '')} · {x.get('status', '')} · 끝 {fmt_ms(x.get('ms'))})")
        for x in subs[:20]:
            print(f"      하위 {(x.get('ms_run') or 0) / 60000:5.1f}분  {str(x.get('name') or x.get('label') or '')[:70]}")
        cl = [e for e in ev if e['type'] == 'claude.end' and (t0 or 0) <= (e.get('ms') or 0) <= (end or 0)]
        if cl:
            print(f"  AI 세션(claude.end) {len(cl)}건 합 {sum((e.get('ms_run') or 0) for e in cl) / 60000:.1f}분(단계 시간 안에 겹쳐 있음)")
            for e in sorted(cl, key=lambda e: -(e.get('ms_run') or 0))[:8]:
                print(f"    {(e.get('ms_run') or 0) / 60000:5.1f}분  {str(e.get('label') or '')[:80]} (끝 {fmt_ms(e.get('ms'))} · exit {e.get('exit')})")
    return [(t0, t1 or max([(x.get('ms') or 0) for x in steps] or [t0 or 0])) for _r, t0, t1, _w, steps, _s in shown]


def llm_part(d, windows):
    """llm_usage.csv — 시작 = at - ms. 체인 구간이 있으면 그 구간에서 시작한 세션만, 없으면 마지막 기록일 하루"""
    p = os.path.join(d, 'llm_usage.csv')
    if not os.path.exists(p):
        print('  (llm_usage.csv 없음)')
        return
    rows = []
    with open(p, encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            try:
                end = datetime.datetime.strptime(r['at'], '%Y-%m-%d %H:%M:%S').timestamp() * 1000
            except (KeyError, ValueError):
                continue
            ms = float(r.get('ms') or 0)
            rows.append((end - ms, end, ms, r))
    if not rows:
        print('  (llm_usage.csv 기록 0행)')
        return
    wins = [w for w in windows if w[0]] or [(max(x[1] for x in rows) - 86400000, max(x[1] for x in rows))]
    for a, b in wins:
        sel = [x for x in rows if a <= x[0] <= b]
        agg = collections.OrderedDict()
        for st, en, ms, r in sel:
            k = r.get('kind') or '?'
            g = agg.setdefault(k, {'n': 0, 'ms': 0.0, 'cached': 0, 't0': st, 't1': en})
            g['n'] += 1; g['ms'] += ms; g['cached'] += 1 if r.get('cached') == 'Y' else 0
            g['t0'] = min(g['t0'], st); g['t1'] = max(g['t1'], en)
        print(f"■ AI 검토 세션(llm_usage.csv) {fmt_ms(a)} ~ {fmt_ms(b)} — {len(sel)}건 · 소요 합 {sum(x[2] for x in sel) / 60000:.1f}분")
        for k, g in sorted(agg.items(), key=lambda kv: -kv[1]['ms']):
            print(f"    {g['ms'] / 60000:5.1f}분  {k} {g['n']}건(캐시 {g['cached']}) · 처음 시작 {fmt_ms(g['t0'])} · 마지막 끝 {fmt_ms(g['t1'])}")


CMP_STAGES = ('pre', 'facts', 'static', 'e2e', 'eg', 'diff', 'post')
CMP_MEASURE = 'checklist:측정(전체)'
CMP_WHY = ('rows', 'noResp', 'empty', 'knownEmpty')


def cmp_group(t):
    """시험 구분: e2e = _verify, _trace, _snap · eg = eg_* · 화면 열기 확인 = 나머지(_open)"""
    f = t.get('file') or ''
    return 'e2e' if f in ('_verify.spec.ts', '_trace.spec.ts', '_snap.spec.ts') else 'eg' if f.startswith('eg_') else '화면 열기 확인'


def cmp_run(d, ra):
    """2026-12-03 개선안 20261202073002_SELF: run_at 1회 값(4화면 속도 분석 문서 정의와 같음).
    측정 구간 = run_at ~ run_at + 측정(전체) 초 · _test_timing.jsonl at(UTC) + 9시간 · 임시 시험(_tmp*) 뺌"""
    p = os.path.join(d, '_timing.csv')
    with open(p, encoding='utf-8-sig') as f:
        rows = [r for r in csv.DictReader(f) if r['run_at'] == ra]
    if not rows:
        return None
    st = collections.Counter()
    for r in rows:
        st[r['stage']] += float(r['sec'] or 0)
    t0 = datetime.datetime.strptime(ra, '%Y-%m-%d %H:%M:%S')
    t1 = t0 + datetime.timedelta(seconds=st[CMP_MEASURE])
    tests = []
    tp = os.path.join(d, '_test_timing.jsonl')
    if os.path.exists(tp):
        with open(tp, encoding='utf-8') as f:
            for ln in f:
                try:
                    t = json.loads(ln)
                    at = datetime.datetime.strptime(str(t['at'])[:19], '%Y-%m-%dT%H:%M:%S') + datetime.timedelta(hours=9)
                except (ValueError, KeyError, TypeError):
                    continue
                if t0 <= at <= t1 and not str(t.get('file') or '').startswith('_tmp'):
                    tests.append(t)
    g = collections.OrderedDict()
    for t in tests:
        k = (cmp_group(t), '읽기 작업자' if t.get('phase') == 'read' else '순차' if t.get('phase') == 'serial' else str(t.get('phase')))
        v = g.setdefault(k, collections.Counter())
        v['시험 수'] += 1
        v['실패, 시간 초과'] += 1 if t.get('status') in ('failed', 'timedOut') else 0
        ms = t.get('ms') or {}
        v['시험 소요 합'] += ms.get('total', 0)   # ms 로 더하고 출력 때 1000 으로 나눔(문서 값과 같은 반올림)
        v['로그인'] += ms.get('login', 0)
        v['화면 열기'] += ms.get('open', 0)
        v['조회 횟수'] += (t.get('n') or {}).get('search', 0)
        v['조회 소요'] += ms.get('search', 0)
    w = collections.OrderedDict()
    for why in CMP_WHY:
        for cap in (None, True):
            if why in ('empty', 'knownEmpty') and cap:
                continue
            q = [x for t in tests for x in (t.get('waitWhy') or []) if x.get('why') == why and (cap is None or x.get('capHit') == cap)]
            w[why + ('(상한까지)' if cap else '')] = (len(q), sum(float(x.get('sec') or 0) for x in q))
    w['대기 기록 빠진 건수'] = (sum(t.get('waitWhyDrop', 0) for t in tests), None)
    return {'stage': st, 'measure': st[CMP_MEASURE], 'tests': g, 'why': w, 'n': len(tests)}


def compare_part(mid, d, ra, rb):
    """두 run_at 의 단계 소요(_timing.csv) · 시험 소요(측정 구간) · 대기 원인(waitWhy) 합을 나란히 출력. 값 = 기록 합(초)"""
    if not os.path.exists(os.path.join(d, '_timing.csv')):
        print('  (_timing.csv 없음)')
        return 1
    with open(os.path.join(d, '_timing.csv'), encoding='utf-8-sig') as f:
        runs = sorted({r['run_at'] for r in csv.DictReader(f)})
    pick = lambda x: (runs[-1] if x == 'latest' else runs[-2] if x == 'prev' and len(runs) > 1 else x)
    ra, rb = pick(ra), pick(rb)
    A, B = cmp_run(d, ra), cmp_run(d, rb)
    miss = [x for x, v in ((ra, A), (rb, B)) if v is None]
    if miss:
        print(f"  (_timing.csv 에 run_at {', '.join(miss)} 기록 없음 · 최근 {', '.join(runs[-4:])})")
        return 1
    f1 = lambda x: f"{x:.1f}"
    dd = lambda a, b: f"{b - a:+.1f}"
    print(f"■ 비교 {mid} 전 {ra} → 후 {rb} (초)")
    for x, v in ((ra, A), (rb, B)):
        if not v['measure']:
            print(f"  ({x} 측정(전체) 기록 없음 · 측정 구간 시험 0건으로 셈)")
    print('  [단계 소요, _timing.csv]')
    for k in CMP_STAGES:
        print(f"    {k:8s} {f1(A['stage'][k]):>9s} → {f1(B['stage'][k]):>9s} ({dd(A['stage'][k], B['stage'][k])})")
    sa, sb = sum(A['stage'][k] for k in CMP_STAGES), sum(B['stage'][k] for k in CMP_STAGES)
    print(f"    단계 합   {f1(sa):>9s} → {f1(sb):>9s} ({dd(sa, sb)})")
    print(f"    측정(전체) {f1(A['measure']):>8s} → {f1(B['measure']):>9s} ({dd(A['measure'], B['measure'])})")
    print(f"  [시험 소요, 측정 구간 · 시험 {A['n']}건 → {B['n']}건]")
    cols = ('시험 수', '실패, 시간 초과', '시험 소요 합', '로그인', '화면 열기', '조회 횟수', '조회 소요')
    for k in list(A['tests']) + [k for k in B['tests'] if k not in A['tests']]:
        a, b = A['tests'].get(k, collections.Counter()), B['tests'].get(k, collections.Counter())
        print(f"    {k[0]} {k[1]}: " + ' · '.join(
            f"{c} {a[c]:g} → {b[c]:g}" if c in ('시험 수', '실패, 시간 초과', '조회 횟수') else f"{c} {f1(a[c] / 1000)} → {f1(b[c] / 1000)}" for c in cols))
    print('  [대기 원인 합, 측정 구간 waitWhy · 건수와 초]')
    for k, (n, s) in A['why'].items():
        n2, s2 = B['why'][k]
        print(f"    {k}: {n} → {n2}건" if s is None else f"    {k}: {n}건 {f1(s)} → {n2}건 {f1(s2)} ({dd(s, s2)})")
    return 0


def main():
    argv = sys.argv[1:]
    cmp = None
    if '--compare' in argv:
        i = argv.index('--compare')
        cmp = argv[i + 1:i + 3]
        argv = argv[:i] + argv[i + 3:]
        if len(cmp) < 2:
            print('  --compare 전_run_at 후_run_at (latest, prev 사용 가능)')
            return 2
    a = [x for x in argv if not x.startswith('--')]
    if not a:
        print(__doc__)
        return 2
    if cmp:
        rc = 0
        for mid in [x.strip().upper() for x in a[0].split(',') if x.strip()]:
            d = os.path.join(ROOT, 'Doc', 'verify', mid)
            print(f"== CheckList 시간 비교 {mid} ({os.path.relpath(d, ROOT)})")
            rc = compare_part(mid, d, cmp[0], cmp[1]) or rc
        return rc
    mid = a[0].upper(); every = '--all' in sys.argv
    d = os.path.join(ROOT, 'Doc', 'verify', mid)
    print(f"== CheckList 시간 집계 {mid} ({os.path.relpath(d, ROOT)})")
    stage_part(d, every)
    wall_part(d, every)
    test_part(d, every)
    wins = chain_part(mid, every)
    llm_part(d, wins)
    return 0


if __name__ == '__main__':
    sys.exit(main())
