# -*- coding: utf-8 -*-
"""chkspeed_scan.py — CheckList 속도 저하 묶음 탐지(2026-11-30 사용자 지시 '탐지기 넣기' · VMO 작업 영역 CHKSPEED)

세션이 손으로 찾던 속도 원인(0af975be 11-29~30: 단계 증가, 작업자 유지, 차례로 돈 읽기 시험, 시간 제한에 잘린 팝업, 도구 밖 빈 시간)을
화면별 마지막 전체 실행 기록에서 찾는다. 파일을 고치지 않는다(읽기만). 값은 전부 기록에서 잰 값.

입력(Doc/verify/<ID>)  _timing.csv · run_timing.json · _test_timing.jsonl · e2e_test_kind.jsonl · e2e/load_samples.csv · eg/popup/popup_results.json, results.json
      Doc/verify/_parallel/E02/facts/<ID>.json(팝업 호출 목록)
전체 실행 = 같은 run_at 에 eg, post 단계가 있는 실행. 마지막 전체 실행이 RECENT_DAYS(10일) 안인 화면만 본다(옛 기록은 ignored).

묶음 kind(key = kind|화면|실행 시각|항목. 새 실행이 생기면 새 key)
  P1 단계 증가: 같은 화면 앞 전체 실행(최대 5회) 중앙값보다 1.5배 이상이고 180초 이상 늘어난 도구
     이번 실행 rc 가 0 이면 앞 실행도 rc 0 이고 5초 이상인 것만 기준으로 씀(실패해 빨리 끝난 실행 제외). 기준 0회 = ignored
     AS-IS 실측 잠금 대기(Doc/asislive/_lock_wait.csv)가 그 도구 시간대에 있으면 samples 에 합을 붙임
     diff_verify.py 는 그 실행의 diff_timing.csv 행이 있으면 samples 끝에 오래 걸린 호출 5개 1줄
  P2 시간 제한에 잘림: 팝업 호출 목록에 있는데 결과 행이 0인 호출, 팝업 보고서(results.json) 없음
  P3 작업자를 못 늘림: run_timing e2e_workers 유지 3회 이상이고 최대 작업자가 설정의 절반 이하
     samples = 부하 표본 읽기 구간의 최소, 중앙, 최대(읽기 행이 없으면 전체 구간) + 작업자 1개당 MB 1줄 + 4종 밖 사용 MB 와 상위 프로그램 1줄(칸이 없으면 줄 없음)
  P4 같은 시험 느려짐: 앞 실행과 같은 시험 20개 이상에서 소요비 중앙값 1.5 이상
     samples 앞에 구간별 합 1줄, 실행 구간에 DB 정지 표본(load_samples.csv db_logsw_n > 0)이 있으면 1줄(없으면 줄 없음, 칸이 없으면 미측정)
  P5 도구 밖 빈 시간: 기록된 도구 사이 간격 60초 이상(합). 같은 화면의 부하 입장 대기(.vibe/orch/events.jsonl wait.start, wait.end 짝, kind admit, slot)와 겹친 초는 뺌
     빼고 60초 미만이 된 간격은 세지 않음. 남은 간격이 없으면 묶음 없이 ignored '입장 대기(admit) 초' 에 합. 시작만 있는 대기는 빼지 않음
  P6 차례로 돈 읽기 시험: 마지막 실행의 차례 시험 중 쓰기 요청이 없던 시험 소요 합 300초 이상
  P7 실패한 도구에 쓴 시간: 결과 없이 끝난 도구(rc 0, 1, 2 밖. 1 = 시험 실패 있음, 2 = 확인할 것 있음은 정상 종료라 뺌) 소요 합 60초 이상
  P8 조회조건 순회: 같은 실행 시험의 waitWhy(rows, noResp) 초 합 300초 이상, 또는 조회 횟수(n.search 합)가 앞 전체 실행(최대 5회, 0 제외) 중앙값의 2배 이상
     (2026-12-02 VMO 20261202070655_SELF) samples = 첫 줄 조회 횟수, cond_plan.json 유무(12-02 20261202085921_SELF: 시험 기록 condPlan = 실행 당시 값, 칸 없는 옛 기록만 탐지 시각 값 + '(탐지 시각)'), waitWhyDrop 합('빠짐 n건') + 시험별 화면, 제목, 사유별 초, 합

  python tools/Harness/verify/chkspeed_scan.py [--out <json>] [--if-changed] [--top N] [--base <Doc/verify>]
  python tools/Harness/verify/chkspeed_scan.py --selftest
"""
import collections, csv, datetime, glob, hashlib, json, os, re, shutil, statistics, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402  쓰기 실패 다시 시도(VMO 20261130112707_SELF)
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
BASE = os.path.join(ROOT, 'Doc', 'verify')
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_CHKSPEED.json')
RECENT_DAYS = 10
KINDS = {'P1': '단계 증가', 'P2': '시간 제한에 잘림', 'P3': '작업자를 못 늘림', 'P4': '같은 시험 느려짐', 'P5': '도구 밖 빈 시간', 'P6': '차례로 돈 읽기 시험', 'P7': '실패한 도구에 쓴 시간', 'P8': '조회조건 순회'}
P8_WHY = ('rows', 'noResp')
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
    """[(초, 앞 도구, 뒤 도구)] 60초 이상"""
    return [x[:3] for x in gaps_at(run_at, rows)]


def gaps_at(run_at, rows):
    """[(초, 앞 도구, 뒤 도구, 시작, 끝)] 60초 이상. 자정을 넘으면 하루를 더한다. 'checklist:' 감싸는 행은 뺀다"""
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
            out.append((round(g), name, r.get('tool'), prev, s))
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


def tool_rc(rows):
    """(단계, 도구) → 실행 행들의 rc 집합(빈 값 = 0)"""
    out = {}
    for r in rows:
        if not str(r.get('stage') or '').startswith('checklist:'):
            out.setdefault((r.get('stage'), r.get('tool')), set()).add(str(r.get('rc') or '0').strip() or '0')
    return out


def base_runs(rs, k, same_rc):
    """P1 기준 실행 [(run_at, 초)] 최신 5회(시각 순). same_rc = 이번 rc 가 0 → 앞 실행 중 rc 0, 5초 이상만(2026-11-30 VMO 20261130100355_SELF_2). 아니면 종전대로 직전 5회"""
    if not same_rc:
        return [(a, tool_sec(r)[k]) for a, r in rs[-6:-1] if k in tool_sec(r)]
    out = []
    for a, r in reversed(rs[:-1]):
        sec = tool_sec(r)
        if k in sec and tool_rc(r).get(k) == {'0'} and sec[k] >= 5:
            out.append((a, sec[k]))
            if len(out) == 5:
                break
    return out[::-1]


def tool_wins(run_at, rows, k):
    """그 도구의 실행 시간대 [(시작 - 2초, 끝 + 2초)]. 자정을 넘으면 하루를 더한다"""
    wins, prev = [], dt(run_at)
    for r in rows:
        s = dt(run_at[:10] + ' ' + str(r.get('start')))
        if not s:
            continue
        while s < prev - datetime.timedelta(hours=12):
            s += datetime.timedelta(days=1)
        prev = max(prev, s)
        if (r.get('stage'), r.get('tool')) == k:
            wins.append((s - datetime.timedelta(seconds=2), s + datetime.timedelta(seconds=num(r.get('sec')) + 2)))
    return wins


def diff_line(d, run_at, rows, k):
    """diff_verify.py 이번 실행의 오래 걸린 호출 5개 1줄(Doc/verify/<ID>/diff_timing.csv, 2026-12-02 VMO 20261202065118_SELF_2). 다른 도구, 그 실행 행 없음 = ''"""
    if k[1] != 'diff_verify.py':
        return ''
    wins, hit = tool_wins(run_at, rows, k), []
    for x in rcsv(os.path.join(d, 'diff_timing.csv')):
        t = dt(x.get('run_at'))
        if t and any(a <= t <= b for a, b in wins):
            seg = [(nm, num(x.get(c))) for nm, c in (('AS-IS', 'asis_sec'), ('TO-BE', 'tobe_sec'), ('비교', 'cmp_sec'))]
            hit.append((sum(s for _, s in seg), x.get('call_no'), [p for p in seg if p[1] >= 1] or [max(seg, key=lambda p: p[1])]))
    hit.sort(key=lambda h: -h[0])
    return f'오래 걸린 호출 {len(hit[:5])}개: ' + ', '.join(f'#{n} ' + ' '.join(f'{nm} {round(s)}초' for nm, s in seg) for _, n, seg in hit[:5]) if hit else ''


def lock_wait(lock_csv, mid, run_at, rows, k):
    """그 도구 실행 시간대에 이 화면 AS-IS 실측이 잠금을 기다린 초 합. 기록이 없으면 0"""
    wins = tool_wins(run_at, rows, k)
    tot = 0.0
    for x in rcsv(lock_csv):
        t = dt(x.get('at'))
        if t and re.search(r'(?<![A-Za-z0-9])' + re.escape(mid) + r'(?![A-Za-z0-9])', x.get('args') or '') and any(a <= t <= b for a, b in wins):
            tot += num(x.get('wait_sec'))
    return tot


def local(iso):
    """UTC ISO('…Z') → 이 PC 시각"""
    try:
        return datetime.datetime.strptime(str(iso)[:19], '%Y-%m-%dT%H:%M:%S').replace(tzinfo=datetime.timezone.utc).astimezone().replace(tzinfo=None)
    except ValueError:
        return None


def span(run_at, rows):
    """(실행 시작, 마지막 도구 끝 + 120초)"""
    t0 = dt(run_at)
    return t0, t0 + datetime.timedelta(seconds=sum(tool_sec(rows).values()) + sum(g[0] for g in gaps(run_at, rows)) + 120)


def event_time(s):
    """events.jsonl at('…+09:00') → 이 PC 시각. 못 읽으면 None"""
    try:
        t = datetime.datetime.fromisoformat(str(s))
    except ValueError:
        return None
    return t.astimezone().replace(tzinfo=None) if t.tzinfo else t


def load_waits(p):
    """{화면: [(시작, 끝)]} 끝난 부하 입장 대기(2026-12-02 VMO 20261202065119_SELF). 같은 화면, kind, pid 의 wait.start 와 wait.end 짝만. 파일이 없으면 {}
    p = 파일 1개 또는 시각 순 목록(2026-12-02 VMO 20261202084526_SELF: 순환 파일 끝의 wait.start 와 다음 파일의 wait.end 도 짝지음)"""
    out, op = {}, {}
    for q in ([p] if isinstance(p, str) else p):
        _read_waits(q, out, op)
    return out


def _read_waits(p, out, op):
    try:
        with open(p, encoding='utf-8', errors='replace') as f:
            for ln in f:
                if '"wait.' not in ln:
                    continue
                try:
                    x = json.loads(ln)
                except ValueError:
                    continue
                if not isinstance(x, dict) or x.get('kind') not in ('admit', 'slot') or not x.get('screen'):
                    continue
                ty = x.get('type'); k = (x['screen'], x['kind'], x.get('waiter_pid') if ty == 'wait.gone' else x.get('pid'))
                if ty == 'wait.start':
                    op[k] = event_time(x.get('at'))
                elif ty in ('wait.end', 'wait.gone'):   # wait.gone = 끝 기록 없이 사라진 대기
                    a, b = op.pop(k, None), event_time(x.get('at'))
                    if ty == 'wait.end' and a and b and b > a:
                        out.setdefault(x['screen'], []).append((a, b))
    except OSError:
        pass


def overlap(a, b, wins):
    """a~b 와 대기 시간대가 겹친 초(대기끼리 겹친 부분은 1번)"""
    tot, cur = 0.0, a
    for s, e in sorted(wins):
        s, e = max(s, cur), min(e, b)
        if e > s:
            tot += (e - s).total_seconds(); cur = e
    return tot


SEGS = (('로그인', 'login'), ('화면 열기', 'open'), ('조회', 'search'), ('본문', 'body'), ('로그인 응답', 'login.post'))   # login.post 는 로그인에 들어 있는 값


def seg_line(tc, tp, keys):
    """같은 시험의 구간별 합 전후 1줄(2026-12-01 VMO 20261130182303_SELF). 두 실행에 구간 기록이 있는 시험만. 없으면 ''"""
    ks = [k for k in keys if tc[k]['seg'] and tp[k]['seg']]
    if not ks:
        return ''
    p = []
    for nm, c in SEGS:
        a, b = (sum(t[k]['seg'].get(c, 0) for k in ks) / 1000 for t in (tp, tc))
        p.append(f'{nm} {round(a)} → {round(b)}초({round(b - a):+d})')
    return f'구간별 합(시험 {len(ks)}개): ' + ', '.join(p)


def db_line(d, run_at, rows):
    """실행 구간의 DB 정지 표본(db_logsw_n > 0) 1줄. 없거나 칸이 없으면 ''"""
    t0, end = span(run_at, rows)
    hit = [(t, int(num(x.get('db_logsw_n')))) for x in rcsv(os.path.join(d, 'e2e', 'load_samples.csv')) for t in [dt(x.get('at'))] if t and t0 <= t <= end and num(x.get('db_logsw_n')) > 0]
    return f'DB 정지 표본 {len(hit)}개(redo 로그 전환 대기 최대 {max(n for _, n in hit)}세션, {min(t for t, _ in hit):%H:%M:%S}~{max(t for t, _ in hit):%H:%M:%S})' if hit else ''


def tests_in(d, run_at, rows):
    """이 실행 구간의 시험 {(파일, 제목): {ms, serial, seg}} — 실행 시작부터 마지막 도구 끝까지 끝난 기록. seg = 구간별 ms(없으면 {})"""
    t0, end = span(run_at, rows)
    out = {}
    for x in rjl(os.path.join(d, '_test_timing.jsonl')):
        a = local(x.get('at'))
        if not a or not (t0 <= a <= end) or x.get('status') not in ('passed', 'failed', 'timedOut') or x.get('file') not in E2E_SPECS:
            continue
        m = x.get('ms') if isinstance(x.get('ms'), dict) else {}; pt = x.get('parts') if isinstance(x.get('parts'), dict) else {}
        seg = {c: num(m.get(c)) for _, c in SEGS[:4]} if any(c in m for _, c in SEGS[:4]) else {}
        if seg:
            seg['login.post'] = num(pt.get('login.post'))
        out[(x['file'], x.get('title', ''))] = {'ms': num(m.get('total') if m else x.get('ms') if not isinstance(x.get('ms'), dict) else 0), 'seg': seg,'serial': x.get('phase') != 'read', 'status': x.get('status'), 'vrun': x.get('vrun')}
    return out


def cond_waits(d, run_at, rows):
    """P8 이 실행 구간 시험별 조회조건 순회 기록 [(파일, 제목, {사유: 초}, 조회 횟수, waitWhyDrop, condPlan)]. 시험 파일은 가리지 않음(_open.spec.ts 포함)
    condPlan = 시험 시작 때 cond_plan.json 유무(True/False), 칸 없는 옛 기록 = None(2026-12-02 VMO 20261202085921_SELF)"""
    t0, end = span(run_at, rows)
    out = []
    for x in rjl(os.path.join(d, '_test_timing.jsonl')):
        a = local(x.get('at'))
        if not a or not (t0 <= a <= end) or x.get('status') not in ('passed', 'failed', 'timedOut'):
            continue
        why = collections.Counter()
        for w in x.get('waitWhy') or []:
            if isinstance(w, dict) and w.get('why') in P8_WHY:
                why[w['why']] += num(w.get('sec'))
        n = x.get('n') if isinstance(x.get('n'), dict) else {}
        cpv = x.get('condPlan')
        out.append((x.get('file') or '', x.get('title') or '', why, int(num(n.get('search'))), int(num(x.get('waitWhyDrop'))), cpv if isinstance(cpv, bool) else None))
    return out


def fnum(v):
    """숫자 칸 값. 빈 칸, 숫자 아님 = None(미측정)"""
    try:
        return float(v)
    except (ValueError, TypeError):
        return None


def load_lines(sm):
    """P3 부하 표본 줄(2026-12-01 VMO 20261201013552_SELF). 읽기 구간 행만 최소, 중앙, 최대. 읽기 행이 없으면 전체 구간 값에 표시.
    작업자 1개당 MB = (작업자 수 최다 읽기 행의 node, 브라우저 중앙 - 읽기 첫 행 바로 앞 행) / 작업자 수. 4종 밖 사용 = 총 - 여유 - claude, node, 브라우저, java"""
    if not sm:
        return []
    rd = [x for x in sm if x.get('phase') == '읽기']; use = rd or sm; note = '' if rd else ' (읽기 구간 표본 없음)'; sp = []
    for c in sm[0]:
        if c not in ('other_top', 'mem_total_mb') and re.search(r'mem|free|mb|cpu', str(c), re.I):   # other_top = 글자 칸, mem_total_mb 는 아래 4종 밖 줄에 씀
            v = [n for n in (fnum(x.get(c)) for x in use) if n is not None]
            if v:
                sp.append(f'{c} 최소 {min(v):g} 중앙 {statistics.median(v):g} 최대 {max(v):g}{note}')
    i = sm.index(rd[0]) if rd else 0
    n = max((fnum(x.get('workers')) or 0 for x in rd), default=0)
    if i and n:
        top = [x for x in rd if fnum(x.get('workers')) == n]; part = []
        for nm, c in (('node', 'node_mb'), ('브라우저', 'browser_mb')):
            b = fnum(sm[i - 1].get(c)); v = [k for k in (fnum(x.get(c)) for x in top) if k is not None]
            if b is not None and v:
                part.append((nm, (statistics.median(v) - b) / n))
        if len(part) == 2:
            sp.append(f'작업자 1개당 MB {round(sum(k for _, k in part))}(' + ', '.join(f'{nm} {round(k)}' for nm, k in part) + f', 작업자 {n:g}개 행 {len(top)}개, 기준 {sm[i - 1].get("at")})')
    oth, byn = [], {}
    for x in use:
        v = [fnum(x.get(c)) for c in ('mem_total_mb', 'mem_free_mb', 'claude_mb', 'node_mb', 'browser_mb', 'java_mb')]
        if None not in v:
            oth.append(v[0] - sum(v[1:]))
        for p in str(x.get('other_top') or '').split(';'):
            nm, _, mb = p.rpartition(':')
            if nm and fnum(mb) is not None:
                byn.setdefault(nm, []).append(fnum(mb))
    if oth or byn:
        tops = sorted(byn.items(), key=lambda kv: -sum(kv[1]))[:5]
        sp.append('4종 밖 사용 MB ' + (f'중앙 {statistics.median(oth):g} 최대 {max(oth):g}(총 {max(fnum(x.get("mem_total_mb")) or 0 for x in use):g})' if oth else '미측정')
                  + ', 상위 프로그램 중앙 MB ' + (', '.join(f'{nm} {statistics.median(v):g}' for nm, v in tops) if tops else '미측정') + note)
    return sp


def screen(mid, d, facts_dir, ign, lock_csv='', waits=None):
    rs = runs_of(d)
    if not rs:
        return []
    run_at, rows = rs[-1]
    if now() - dt(run_at) > datetime.timedelta(days=RECENT_DAYS):
        ign[f'마지막 전체 실행이 {RECENT_DAYS}일보다 앞'] += 1
        return []
    out = []; tag = run_at[2:16]; ref = f'Doc/verify/{mid}/_timing.csv {run_at}'

    def add(kind, item, what, count, refs, samples, **kw):
        out.append(dict({'key': f'{kind}|{mid}|{tag}|{item}', 'kind': kind, 'what': f'{KINDS[kind]}: {mid} {what}', 'count': int(count), 'screens': [mid], 'run_at': run_at, 'refs': refs, 'samples': samples[:10 if kind == 'P4' else 8]}, **kw))   # P4 = 구간별 합, DB 정지 2줄 + 시험 8개
    cur = tool_sec(rows); rcs = tool_rc(rows)
    for k, v in sorted(cur.items(), key=lambda kv: -kv[1]):
        ok0 = rcs.get(k) == {'0'}; br = base_runs(rs, k, ok0); p = [s for _, s in br]
        if not p:
            if ok0 and any(k in tool_sec(r) for _, r in rs[-6:-1]) and v >= 180:
                ign['P1 기준 없음(앞 실행에 rc 0, 5초 이상 없음)'] += 1
            continue
        m = statistics.median(p)
        if v - m >= 180 and v >= m * 1.5:
            lw = lock_wait(lock_csv, mid, run_at, rows, k) if lock_csv else 0; dl = diff_line(d, run_at, rows, k)
            add('P1', k[1][:24], f'{k[0]} {k[1]} {round(v / 60, 1)}분 (앞 {len(p)}회 중앙값 {round(m / 60, 1)}분)', round(v - m), [ref], [f'{a} {round(s)}초' for a, s in br] + ([f'이번 실행 중 AS-IS 실측 잠금 대기 합 {round(lw)}초(_lock_wait.csv)'] if lw else []) + ([dl] if dl else []))
    # P2 팝업 호출 결과 누락
    pd = os.path.join(d, 'eg', 'popup'); pr = rj(os.path.join(pd, 'popup_results.json')); ft = rj(os.path.join(facts_dir, f'{mid}.json'), {}) or {}
    if isinstance(pr, list) and pr:
        got = {x.get('call') for x in pr}; want = [i for i, c in enumerate(ft.get('calls') or []) if c]
        miss = [i for i in want if i not in got]; noRep = not os.path.exists(os.path.join(pd, 'results.json'))
        if miss and noRep:   # 2026-12-04 VMO 20261204040730_SELF: 실행 뒤 다른 실행이 다시 쓴 상위 파일은 call<N> 폴더로 다시 셈
            miss, rew = popup_recount(pd, run_at, rows, pr, want, miss)
            if rew and miss:
                ign['팝업 결과가 실행 뒤 다른 실행으로 다시 쓰임'] += len(miss); miss = []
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
        sp = load_lines(rcsv(os.path.join(d, 'e2e', 'load_samples.csv')))
        add('P3', 'workers', f"최대 작업자 {w.get('workers_max')}/{w.get('set_max')}, 유지 {w.get('hold_n')}회(메모리 {w.get('hold_mem_n')}, CPU {w.get('hold_cpu_n')})", num(w.get('hold_n')), [f'Doc/verify/{mid}/run_timing.json', f'Doc/verify/{mid}/e2e/load_samples.csv'], sp)
    # P4, P6 시험
    tc = tests_in(d, run_at, rows)
    if len(rs) > 1:
        tp = tests_in(d, *rs[-2])
        com = [(k, tc[k]['ms'] / tp[k]['ms']) for k in tc if k in tp and tp[k]['ms'] >= 1000 and tc[k]['ms'] > 0]
        if len(com) >= 20 and statistics.median(r for _, r in com) >= 1.5:
            com.sort(key=lambda kv: -(tc[kv[0]]['ms'] - tp[kv[0]]['ms']))
            head = [x for x in (seg_line(tc, tp, [k for k, _ in com]), db_line(d, run_at, rows)) if x]
            add('P4', 'tests', f"같은 시험 {len(com)}개 소요비 중앙값 {round(statistics.median(r for _, r in com), 2)}(앞 실행 {rs[-2][0]})", len(com), [f'Doc/verify/{mid}/_test_timing.jsonl'],
                head + [f"{k[1][:50]} {round(tp[k]['ms'] / 1000)} → {round(tc[k]['ms'] / 1000)}초" for k, _ in com[:8]])
    wr = {}
    for x in rjl(os.path.join(d, 'e2e_test_kind.jsonl')):
        wr[(x.get('run'), x.get('file'), x.get('title', ''))] = bool(x.get('write') or x.get('blocked'))
    if any(not v['serial'] for v in tc.values()):   # 나눠 실행한 실행만
        ser = [(k, v['ms']) for k, v in tc.items() if v['serial'] and wr.get((v['vrun'], k[0], k[1])) is False]
        if sum(m for _, m in ser) >= 300_000:
            ser.sort(key=lambda x: -x[1])
            add('P6', 'serial', f'차례 시험 중 쓰기 요청 없던 시험 {len(ser)}개 {round(sum(m for _, m in ser) / 60000, 1)}분', round(sum(m for _, m in ser) / 1000), [f'Doc/verify/{mid}/e2e_test_kind.jsonl', f'Doc/verify/{mid}/_test_timing.jsonl'],
                [f'{k[1][:50]} {round(m / 1000)}초' for k, m in ser])
    g = gaps_at(run_at, rows)
    if not has_e2e(rows):
        g = [x for x in g if x[2] != 'eg_chain.py']   # E2E 소요가 기록되지 않은 옛 실행
    wins = (waits or {}).get(mid) or []
    gw = [(s, a, b, round(overlap(t0, t1, wins))) for s, a, b, t0, t1 in g]   # 입장 대기와 겹친 초를 뺀 값이 60초 이상인 간격만 셈
    left = [x for x in gw if x[0] - x[3] >= 60]; ws = sum(x[3] for x in gw)
    if left:
        tot = sum(x[0] - x[3] for x in left)
        add('P5', 'gap', f'기록 없는 구간 합 {tot}초' + (f'(입장 대기 {ws}초 제외)' if ws else ''), tot, [ref, '.vibe/logs(같은 시각 실행 로그)'] + (['.vibe/orch/events.jsonl'] if ws else []),
            [f'{a} → {b} {s - w}초' + (f'(입장 대기 {w}초 제외)' if w else '') for s, a, b, w in gw])
    elif ws:
        ign['입장 대기(admit) 초'] += ws
    bad = [(r['tool'], num(r['sec']), r.get('rc')) for r in rows if str(r.get('rc') or '0').strip() not in ('0', '', '1', '2') and not str(r.get('stage') or '').startswith('checklist:')]
    if sum(x[1] for x in bad) >= 60:
        add('P7', 'rc', f'결과 없이 끝난 도구 {len(bad)}개 {round(sum(x[1] for x in bad))}초', sum(x[1] for x in bad), [ref], [f'{t} {s}초 rc={rc}' for t, s, rc in sorted(bad, key=lambda x: -x[1])])
    # P8 조회조건 순회(2026-12-02 VMO 20261202070655_SELF)
    cw = cond_waits(d, run_at, rows)
    wsec = sum(sum(w.values()) for _, _, w, _, _, _ in cw); sn = sum(x[3] for x in cw); drop = sum(x[4] for x in cw)
    prev_n = [v for v in (sum(x[3] for x in cond_waits(d, a, r)) for a, r in rs[-6:-1]) if v > 0]
    mn = statistics.median(prev_n) if prev_n else 0
    if cw and (wsec >= 300 or (mn and sn >= mn * 2)):
        # 2026-12-02 VMO 20261202085921_SELF: 시험 기록의 condPlan(실행 당시 유무)을 쓴다. 칸 있는 기록이 없으면 종전처럼 탐지 시각 유무 + '(탐지 시각)'
        known = [x[5] for x in cw if x[5] is not None]
        if known:
            k = sum(1 for v in known if v); cp = '있음' if k == len(known) else '없음' if k == 0 else f'시험 {len(known)}개 중 {k}개 있음'; cps = 'run'
        else:
            cp = '있음' if os.path.exists(os.path.join(d, 'cond_plan.json')) else '없음'; cps = 'scan'
        head = f'조회 {sn}회' + (f'(앞 {len(prev_n)}회 중앙값 {mn:g}회)' if prev_n else '(앞 실행 기록 없음)') + f', cond_plan.json {cp}' + ('(탐지 시각)' if cps == 'scan' else '') + (f', 빠짐 {drop}건' if drop else '')
        top = sorted((x for x in cw if x[2]), key=lambda x: -sum(x[2].values()))
        add('P8', 'cond', f'조회조건 순회 대기 {round(wsec)}초, 조회 {sn}회' + (f'(앞 중앙값 {mn:g}회)' if prev_n else '') + (f', 빠짐 {drop}건' if drop else ''), round(wsec), [f'Doc/verify/{mid}/_test_timing.jsonl'] + ([f'Doc/verify/{mid}/cond_plan.json'] if cp != '없음' else []),
            [head] + [f"{mid} {t[:50]} " + ', '.join(f'{k} {round(v)}초' for k, v in sorted(w.items())) + f' 합 {round(sum(w.values()))}초' for _, t, w, _, _, _ in top], cond_plan=cp == '있음', cond_plan_src=cps, wait_drop=drop)
    return out


def tool_end(run_at, rows, tool):
    """그 실행 tool 행의 시작 + sec(자정을 넘으면 하루를 더함). 행이 없으면 None"""
    t0 = dt(run_at)
    for r in rows:
        if r.get('tool') != tool:
            continue
        s = dt(run_at[:10] + ' ' + str(r.get('start')))
        if not s:
            return None
        while s < t0 - datetime.timedelta(hours=12):
            s += datetime.timedelta(days=1)
        return s + datetime.timedelta(seconds=num(r.get('sec')))
    return None


def popup_recount(pd, run_at, rows, pr, want, miss):
    """(누락 호출, 다시 쓰임 여부). 상위 popup_results.json 행 at 최댓값(UTC → 로컬)이 eg_chain 끝 + 120초보다 뒤이면
    다른 실행이 다시 쓴 파일로 보고, eg/popup/call<N>/popup_results.json 수정 시각이 실행 시간대 안인 호출 번호로 누락을 다시 센다(2026-12-04 VMO 20261204040730_SELF)"""
    end = tool_end(run_at, rows, 'eg_chain.py'); ats = [t for t in (local(x.get('at')) for x in pr if isinstance(x, dict) and x.get('at')) if t]
    if not end or not ats or max(ats) <= end + datetime.timedelta(seconds=120):
        return miss, False
    t0, t1 = dt(run_at), end + datetime.timedelta(seconds=120); got = set()
    for q in glob.glob(os.path.join(pd, 'call*', 'popup_results.json')):
        m = re.fullmatch(r'call(\d+)', os.path.basename(os.path.dirname(q)))
        try:
            if m and t0 <= datetime.datetime.fromtimestamp(os.path.getmtime(q)) <= t1:
                got.add(int(m.group(1)))
        except OSError:
            pass
    return [i for i in want if i not in got], True


def has_e2e(rows):
    return any(r.get('stage') == 'e2e' for r in rows)


def files(base):
    out = []
    for n in ('_timing.csv', 'run_timing.json', 'eg/popup/popup_results.json', 'e2e/load_samples.csv'):
        out += glob.glob(os.path.join(base, '*', n))
    return sorted(out)


def lock_file(base):
    return os.path.join(os.path.dirname(os.path.abspath(base)), 'asislive', '_lock_wait.csv') if os.path.abspath(base) == os.path.abspath(BASE) else os.path.join(base, '_lock_wait.csv')


def event_file(base):
    return os.path.join(ROOT, '.vibe', 'orch', 'events.jsonl') if os.path.abspath(base) == os.path.abspath(BASE) else os.path.join(base, '_events.jsonl')


def event_files(base):
    """순환된 <이름>_<yyyymmdd_hhmmss>.jsonl(수정 시각이 RECENT_DAYS 안) 을 이름(= 시각) 순으로, 지금 파일을 끝에(2026-12-02 VMO 20261202084526_SELF, orch-events.js rotate)"""
    p = event_file(base); stem = os.path.splitext(p)[0]; lim = time.time() - RECENT_DAYS * 86400; old = []
    for q in sorted(glob.glob(stem + '_*.jsonl')):
        try:
            if re.fullmatch(r'\d{8}_\d{6}', os.path.basename(q)[len(os.path.basename(stem)) + 1:-6]) and os.path.getmtime(q) >= lim:
                old.append(q)
        except OSError:
            pass
    return old + [p]


def fingerprint(base=BASE):
    h = hashlib.sha1()
    for p in files(base) + [lock_file(base)]:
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
    facts_dir = facts_dir or os.path.join(base, '_parallel', 'E02', 'facts'); waits = load_waits(event_files(base))
    for p in sorted(glob.glob(os.path.join(base, '*', '_timing.csv'))):
        d = os.path.dirname(p); mid = os.path.basename(d)
        if mid.startswith('_'):
            continue
        try:
            cl += screen(mid, d, facts_dir, ign, lock_file(base), waits)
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
                    f.write(json.dumps({'vrun': v, 'at': iso(at + datetime.timedelta(minutes=10)), 'file': '_verify.spec.ts', 'title': f't{i}', 'status': 'passed', 'phase': ph, 'ms': {'total': 100_000 * k, 'login': 4000 * k, 'open': 2000, 'search': 1000, 'body': 10_000 * k}, 'parts': {'login.post': 1000 * k}}) + '\n')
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
        # 2026-12-01 VMO 20261130182303_SELF
        s4 = by['P4']['samples']
        chk('P4 구간별 합 줄(25개, 로그인 100 → 200초(+100), 로그인 응답 25 → 50초(+25))', s4[0].startswith('구간별 합(시험 25개): 로그인 100 → 200초(+100), 화면 열기 50 → 50초(+0)') and s4[0].endswith('로그인 응답 25 → 50초(+25)'))
        chk('P4 부하 기록 없음 = DB 정지 줄 없음, 시험 8개 그대로', not any('DB 정지' in x for x in s4) and len(s4) == 9)
        os.makedirs(os.path.join(d, 'e2e'), exist_ok=True); lp = os.path.join(d, 'e2e', 'load_samples.csv')

        def load_csv(head, cells):
            with open(lp, 'w', encoding='utf-8-sig', newline='') as f:
                f.write(head + '\r\n' + ''.join(f"{at2 + datetime.timedelta(seconds=o):%Y-%m-%d %H:%M:%S}{c}\r\n" for o, c in cells))
            return next(c for c in scan(tmp)['clusters'] if c['kind'] == 'P4')
        p4 = load_csv('at,cpu,db_wait_n,db_logsw_n,db_ms', [(-600, ',1,9,9,20'), (60, ',1,9,3,20'), (90, ',1,,,'), (120, ',1,9,5,20'), (150, ',1,1,0,20'), (90000, ',1,9,8,20')])
        chk('P4 DB 정지 표본 2개 최대 5세션(구간 밖, 빈 칸, 0 제외), key 와 count 종전과 같음', p4['samples'][1].startswith('DB 정지 표본 2개(redo 로그 전환 대기 최대 5세션') and len(p4['samples']) == 10 and (p4['key'], p4['count']) == (by['P4']['key'], 25))
        p4 = load_csv('at,cpu,db_wait_n,db_logsw_n,db_ms', [(60, ',1,1,0,20')]); chk('P4 DB 정지 0 = 줄 없음', not any('DB 정지' in x for x in p4['samples']))
        p4 = load_csv('at,cpu', [(60, ',1')]); chk('P4 옛 부하 기록(DB 칸 없음) = 줄 없음', not any('DB 정지' in x for x in p4['samples']))
        # 2026-12-01 VMO 20261201013552_SELF
        H = 'at,phase,workers,cpu,mem_free_mb,claude_n,claude_mb,node_n,node_mb,browser_n,browser_mb,java_n,java_mb'

        def p3(head, cells):
            load_csv(head, cells); return next(c for c in scan(tmp)['clusters'] if c['kind'] == 'P3')
        rows_ = [(0, ',pre,1,5,9000,1,100,1,1000,1,500,1,100'), (30, ',차례,1,5,8000,1,100,1,1200,1,600,1,100'), (60, ',읽기,2,50,5000,1,100,1,2000,1,2000,1,100'), (90, ',읽기,4,60,3000,1,100,1,3200,1,4600,1,100'),
                 (120, ',읽기,4,70,2000,1,100,1,3600,1,5000,1,100'), (150, ',eg,1,9,9900,1,100,1,100,1,100,1,100')]
        c3 = p3(H, rows_); s3 = c3['samples']
        chk('P3 읽기 행만 집계(여유 메모리 2000, 3000, 5000), key 와 count 종전과 같음', 'mem_free_mb 최소 2000 중앙 3000 최대 5000' in s3 and (c3['key'], c3['count']) == (by['P3']['key'], 9))
        chk('P3 작업자 1개당 MB 1600(node 550, 브라우저 1050)', any(x.startswith('작업자 1개당 MB 1600(node 550, 브라우저 1050, 작업자 4개 행 2개') for x in s3))
        chk('P3 새 열 없는 옛 파일 = 4종 밖 줄 없음', not any('4종 밖' in x for x in s3) and len(s3) == 7)
        s3 = p3(H, [r_ for r_ in rows_ if '읽기' not in r_[1]])['samples']
        chk('P3 읽기 행 없음 = 전체 구간 값에 표시, 작업자 1개당 줄 없음', 'mem_free_mb 최소 8000 중앙 9000 최대 9900 (읽기 구간 표본 없음)' in s3 and not any('1개당' in x for x in s3))
        s3 = p3(H, [r_ for r_ in rows_ if r_[0] >= 60])['samples']; chk('P3 읽기 앞 행 없음 = 작업자 1개당 줄 없음', not any('1개당' in x for x in s3))
        s3 = p3(H + ',db_wait_n,db_logsw_n,db_ms,mem_total_mb,other_top', [(o, c + ',1,0,5,' + ('30000,Code:3000;Mem Comp:2000' if o != 120 else ',')) for o, c in rows_])['samples']
        chk('P3 other_top 을 숫자로 읽지 않고 4종 밖 줄에 씀, 빈 칸 행 제외, 8줄 안', s3[-1] == '4종 밖 사용 MB 중앙 19900 최대 20800(총 30000), 상위 프로그램 중앙 MB Code 3000, Mem Comp 2000' and not any(x.startswith(('other_top', 'mem_total')) for x in s3) and len(s3) == 8)
        s3 = p3(H + ',mem_total_mb,other_top', [(o, c + ',,') for o, c in rows_])['samples']; chk('P3 새 열 값이 비어 있으면 4종 밖 줄 없음', not any('4종 밖' in x for x in s3))
        os.remove(lp)
        chk('구간 기록 없는 옛 시험 = 구간 줄 없음', seg_line({'t': {'seg': {}}}, {'t': {'seg': {}}}, ['t']) == '')
        chk('P5 시작 → prereq 196초', by['P5']['count'] == 196)
        chk('P6 차례 읽기 시험 2개 400초(쓰기 t0 제외)', by['P6']['count'] == 400 and '2개' in by['P6']['what'])
        chk('P7 rc=3 live.py 70초', by['P7']['count'] == 70)
        chk('자정 넘는 실행 간격 계산', all(s < 300 for s, _, _ in gaps(f'{at2:%Y-%m-%d %H:%M:%S}', slow_rows(d, at2))))
        chk('60일 전 실행 = ignored, 부분 실행 화면 = 묶음 없음', any('10일' in k for k in r['ignored']) and not any('CCC' in c['key'] or 'BBB' in c['key'] for c in r['clusters']))
        # 2026-11-30 VMO 20261130100355_SELF_2 · _SELF
        live = lambda sec, rc: [('pre', 'prereq.py', 5, 100, 0), ('eg', 'eg_chain.py', 5, 300, 0), ('diff', 'live.py', 5, sec, rc), ('post', 'judge.py', 5, 20, 0)]
        day_ = lambda n: at2 - datetime.timedelta(days=n)
        timing('DDD0001', [(day_(8), live(285, 0)), (day_(7), live(265, 0))] + [(day_(n), live(95, 2)) for n in (6, 5, 4, 3, 2)] + [(at2, live(869, 0))])
        timing('EEE0001', [(day_(n), live(95, 2)) for n in (3, 2)] + [(at2, live(869, 0))])
        timing('FFF0001', [(day_(n), live(95, 2)) for n in (3, 2)] + [(at2, live(869, 2))])
        timing('GGG0001', [(day_(n), live(s_, 0)) for n, s_ in ((4, 1), (3, 300), (2, 2))] + [(at2, live(869, 0))])
        t_live = at2 + datetime.timedelta(seconds=5 + 100 + 5 + 300 + 5)
        with open(os.path.join(tmp, '_lock_wait.csv'), 'w', encoding='utf-8', newline='') as f:
            f.write('at,lock,args,wait_sec,owner,got\n')
            for off, mid_, s_ in ((60, 'DDD0001', 120.5), (70, 'DDD00012', 500), (80, 'XXX0001', 300), (-3000, 'DDD0001', 900), (200, 'DDD0001', 30)):
                f.write(f"{t_live + datetime.timedelta(seconds=off):%Y-%m-%d %H:%M:%S},scenrun,asis_live_screen.py {mid_},{s_},1 x,Y\n")
        p1 = {c['screens'][0]: c for c in scan(tmp)['clusters'] if c['kind'] == 'P1'}; ig = scan(tmp)['ignored']
        chk('P1 기준에서 rc 2 앞 실행 5회 제외 = 중앙값 275초, 증가 594초', p1['DDD0001']['count'] == 594 and '앞 2회' in p1['DDD0001']['what'])
        chk('P1 이번 rc 0, 앞 rc 0 없음 = 묶음 없음, ignored 1', 'EEE0001' not in p1 and any('P1 기준 없음' in k and v == 1 for k, v in ig.items()))
        chk('P1 이번 rc 2 = 종전 기준(앞 실행 그대로)', p1['FFF0001']['count'] == 774)
        chk('P1 5초 미만 앞 실행 제외', p1['GGG0001']['count'] == 569 and '앞 1회' in p1['GGG0001']['what'])
        chk('잠금 대기 합 = 이 화면, 도구 시간대 행만(150.5초)', any('잠금 대기 합 150초' in x for x in p1['DDD0001']['samples']) and not any('잠금 대기' in x for x in p1['FFF0001']['samples']))
        # 2026-12-02 VMO 20261202065118_SELF_2
        dv = lambda sec: [('pre', 'prereq.py', 5, 100, 0), ('eg', 'eg_chain.py', 5, 300, 0), ('diff', 'diff_verify.py', 5, sec, 0), ('post', 'judge.py', 5, 20, 0)]
        dh = timing('HHH0001', [(day_(n), dv(50)) for n in (3, 2)] + [(at2, dv(1400))])
        hp = lambda: next(c for c in scan(tmp)['clusters'] if c['kind'] == 'P1' and c['screens'] == ['HHH0001'])
        tp_ = os.path.join(dh, 'diff_timing.csv')

        def dtim(cells):
            with open(tp_, 'w', encoding='utf-8-sig', newline='') as f:
                f.write('run_at,call_no,asis_sp,asis_sec,asis_calls,tobe_sec,cmp_sec,verdict\r\n' + ''.join(f"{t_live + datetime.timedelta(seconds=o):%Y-%m-%d %H:%M:%S},{n},SP{n},{a},1,{b},{m},PASS\r\n" for o, n, a, b, m in cells))
            return hp()
        h0 = hp(); chk('P1 호출 소요 기록 없음 = 줄 없음', not any('오래 걸린 호출' in x for x in h0['samples']))
        h1 = dtim([(-3000, 9, 900, 0, 0), (86400, 8, 900, 0, 0)]); chk('P1 다른 실행 행만 있음 = 줄 없음', h1['samples'] == h0['samples'])
        h1 = dtim([(1, 1, 0.2, 0.1, 0), (1, 2, 90, 0.4, 0), (1, 3, 5, 0, 0), (1, 46, 300, 0, 0), (1, 25, 200, 40.2, 3), (1, 7, 10, 65, 0), (-3000, 9, 900, 0, 0)])
        chk('P1 오래 걸린 호출 5개 1줄(samples 끝, 다른 실행 행 제외), key 와 count 같음', h1['samples'] == h0['samples'] + ['오래 걸린 호출 5개: #46 AS-IS 300초, #25 AS-IS 200초 TO-BE 40초 비교 3초, #2 AS-IS 90초, #7 AS-IS 10초 TO-BE 65초, #3 AS-IS 5초'] and (h1['key'], h1['count']) == (h0['key'], h0['count']))
        # 2026-12-02 VMO 20261202065119_SELF
        ev = os.path.join(tmp, '_events.jsonl')
        gp = [('pre', 'prereq.py', 5, 100, 0), ('e2e', 'e2e_shard', 1037, 900, 0), ('eg', 'eg_chain.py', 5, 300, 0), ('post', 'judge.py', 5, 20, 0)]
        timing('III0001', [(at2, gp)]); g0 = at2 + datetime.timedelta(seconds=105)

        def p5(evs):
            if evs is not None:
                with open(ev, 'w', encoding='utf-8') as f:
                    f.write('{깨짐 "wait.\n' + ''.join(json.dumps(dict({'at': (g0 + datetime.timedelta(seconds=o)).astimezone().isoformat(timespec='seconds'), 'type': ty, 'kind': 'admit', 'screen': 'III0001', 'pid': 7}, **kw)) + '\n' for o, ty, kw in evs))
            rr = scan(tmp); return next((c for c in rr['clusters'] if c['kind'] == 'P5' and c['screens'] == ['III0001']), None), rr['ignored'].get('입장 대기(admit) 초', 0)
        W = lambda a, b, **kw: [(a, 'wait.start', kw), (b, 'wait.end', kw)]
        e0, _ = p5(None); chk('P5 events 파일 없음 = 종전과 같음(1037초)', e0['count'] == 1037 and e0['what'].endswith('기록 없는 구간 합 1037초') and e0['samples'] == ['prereq.py → e2e_shard 1037초'])
        c5, w5 = p5(W(3, 1034)); chk('P5 대기와 겹친 간격 = 묶음 없음, ignored 1031초', c5 is None and w5 == 1031)
        c5, w5 = p5(W(100, 600)); chk('P5 일부만 겹침 = 남은 537초, key 같음, what 과 samples 에 제외 초', c5['count'] == 537 and c5['key'] == e0['key'] and '입장 대기 500초 제외' in c5['what'] and '입장 대기 500초 제외' in c5['samples'][0] and w5 == 0)
        c5, _ = p5(W(-300, 200, kind='slot')); chk('P5 간격 밖 대기 초는 빼지 않음(slot, 837초)', c5['count'] == 837)
        c5, _ = p5(W(100, 600) + W(300, 700, kind='slot')); chk('P5 겹친 대기 2개는 1번만 뺌(437초)', c5['count'] == 437)
        c5, _ = p5(W(1, 960) + W(1200, 1300)); chk('P5 남은 78초 = 묶음 있음', c5['count'] == 78)
        for nm, evs in (('다른 화면 대기', W(3, 1034, screen='JJJ0001')), ('wait.end 없음', [(3, 'wait.start', {})]), ('wait.start 없음', [(1034, 'wait.end', {'sec_wait': 1031})]), ('다른 pid 의 끝', [(3, 'wait.start', {}), (1034, 'wait.end', {'pid': 8})]),
                        ('사라진 대기', [(3, 'wait.start', {}), (500, 'wait.gone', {'pid': 1, 'waiter_pid': 7}), (1034, 'wait.end', {})]), ('kind lock', W(3, 1034, kind='lock'))):
            c5, w5 = p5(evs); chk(f'P5 {nm} = 빼지 않음', (c5, w5) == (e0, 0))
        # 2026-12-02 VMO 20261202084526_SELF: 순환된 _events_<yyyymmdd_hhmmss>.jsonl 도 시각 순으로 읽음
        def rot(tag, evs, age=0):
            q = os.path.join(tmp, f'_events_{tag}.jsonl')
            with open(q, 'w', encoding='utf-8') as f:
                f.write(''.join(json.dumps(dict({'at': (g0 + datetime.timedelta(seconds=o)).astimezone().isoformat(timespec='seconds'), 'type': ty, 'kind': 'admit', 'screen': 'III0001', 'pid': 7}, **kw)) + '\n' for o, ty, kw in evs))
            if age:
                t_ = time.time() - age * 86400; os.utime(q, (t_, t_))
            return q
        rq = [rot('20261201_120000', W(3, 1034))]; c5, w5 = p5([]); chk('P5 순환 파일의 대기도 뺌(지금 파일 비어 있음, ignored 1031초)', c5 is None and w5 == 1031)
        for q in rq:
            os.remove(q)
        rq = [rot('20261201_120000', [(3, 'wait.start', {})]), rot('20261201_130000', [(500, 'wait.start', {'screen': 'JJJ0001'})])]; c5, w5 = p5([(1034, 'wait.end', {})])
        chk('P5 앞 순환 파일 wait.start + 지금 파일 wait.end = 짝(파일 3개 시각 순)', c5 is None and w5 == 1031)
        for q in rq:
            os.remove(q)
        rq = [rot('20261201_120000', W(3, 1034), age=RECENT_DAYS + 1)]; c5, w5 = p5([]); chk(f'P5 수정 시각 {RECENT_DAYS}일보다 앞 순환 파일 = 읽지 않음', (c5, w5) == (e0, 0))
        for q in rq:
            os.remove(q)
        rq = [rot('bak', W(3, 1034))]; c5, w5 = p5([]); chk('P5 이름이 <시각> 형식 아닌 파일(_events_bak.jsonl) = 읽지 않음', (c5, w5) == (e0, 0))
        for q in rq:
            os.remove(q)
        chk('event_files: 순환 파일 이름 순 + 지금 파일 끝', [os.path.basename(x) for x in (lambda r_: (event_files(tmp), [os.remove(q) for q in r_])[0])([rot('20261202_010000', []), rot('20261130_235959', [])])] == ['_events_20261130_235959.jsonl', '_events_20261202_010000.jsonl', '_events.jsonl'])
        os.remove(ev)
        # 2026-12-02 VMO 20261202070655_SELF
        kd = timing('KKK0001', [(day_(n), live(50, 0)) for n in (3, 2)] + [(at2, live(50, 0))])

        def p8(recs, plan=False):
            with open(os.path.join(kd, '_test_timing.jsonl'), 'w', encoding='utf-8') as f:
                for rec in recs:
                    t, ti, why, sn, dr = rec[:5]
                    row = {'at': iso(t + datetime.timedelta(seconds=60)), 'file': '_verify.spec.ts' if ti != 'o' else '_open.spec.ts', 'title': ti, 'status': 'passed', 'n': {'search': sn}, 'waitWhy': [{'why': w, 'sec': s} for w, s in why], 'waitWhyDrop': dr}
                    if len(rec) > 5:
                        row['condPlan'] = rec[5]   # 2026-12-02 VMO 20261202085921_SELF: 시험 시작 때 유무
                    f.write(json.dumps(row) + '\n')
            cpf = os.path.join(kd, 'cond_plan.json')
            if plan:
                open(cpf, 'w').write('{}')
            elif os.path.exists(cpf):
                os.remove(cpf)
            return next((c for c in scan(tmp)['clusters'] if c['kind'] == 'P8' and c['screens'] == ['KKK0001']), None)
        old_ = [(day_(n), 'a', [], 10, 0) for n in (3, 2)]
        c8 = p8(old_ + [(at2, '조회 순회', [('rows', 120.4), ('rows', 25.3), ('noResp', 100), ('empty', 500), ('knownEmpty', 90)], 12, 3), (at2, 'o', [('rows', 60)], 1, 0), (at2, 'b', [('noResp', 9.9)], 1, 2)])
        chk('P8 waitWhy rows, noResp 합 316초(empty, knownEmpty 제외) = 묶음, 빠짐 5건, cond_plan 없음, 시험별 줄', c8 and c8['count'] == 316 and c8['samples'][0] == '조회 14회(앞 2회 중앙값 10회), cond_plan.json 없음(탐지 시각), 빠짐 5건'
            and c8['samples'][1] == 'KKK0001 조회 순회 noResp 100초, rows 146초 합 246초' and c8['samples'][2] == 'KKK0001 o rows 60초 합 60초' and c8['cond_plan'] is False and c8['wait_drop'] == 5)
        c8 = p8(old_ + [(at2, 'a', [('rows', 200)], 20, 0)], plan=True); c8b = p8(old_ + [(at2, 'a', [('rows', 200)], 19, 0)]); c8c = p8([(at2, 'a', [('rows', 299)], 40, 0)])
        chk('P8 조회 20회 = 앞 중앙값 10회 2배 = 묶음(cond_plan 있음), 19회 = 없음, 앞 기록 없음 + 299초 = 없음', c8 and c8['count'] == 200 and 'cond_plan.json 있음(탐지 시각)' in c8['samples'][0] and c8['cond_plan'] is True and c8['cond_plan_src'] == 'scan' and c8b is None and c8c is None)
        # 2026-12-02 VMO 20261202085921_SELF: 시험 기록 condPlan 이 탐지 시각 파일 유무보다 앞섬
        c8 = p8(old_ + [(at2, 'a', [('rows', 200)], 20, 0, True)], plan=False)
        c8b = p8(old_ + [(at2, 'a', [('rows', 200)], 20, 0, False)], plan=True)
        c8c = p8(old_ + [(at2, 'a', [('rows', 200)], 10, 0, True), (at2, 'b', [('rows', 100)], 10, 0, False), (at2, 'c', [('rows', 10)], 1, 0)], plan=False)
        chk('P8 condPlan 기록 사용: 기록 있음 + 파일 없음 = 있음, 기록 없음 + 파일 있음 = 없음, 섞이면 시험 2개 중 1개 있음(칸 없는 기록 제외)',
            c8 and c8['samples'][0] == '조회 20회(앞 2회 중앙값 10회), cond_plan.json 있음' and c8['cond_plan'] is True and c8['cond_plan_src'] == 'run' and 'Doc/verify/KKK0001/cond_plan.json' in c8['refs']
            and c8b and c8b['samples'][0] == '조회 20회(앞 2회 중앙값 10회), cond_plan.json 없음' and c8b['cond_plan'] is False and c8b['cond_plan_src'] == 'run' and 'Doc/verify/KKK0001/cond_plan.json' not in c8b['refs']
            and c8c and 'cond_plan.json 시험 2개 중 1개 있음' in c8c['samples'][0] and c8c['cond_plan'] is False and c8c['cond_plan_src'] == 'run')
        # 2026-12-04 VMO 20261204040730_SELF: 실행 뒤 다른 실행이 다시 쓴 상위 popup_results.json
        md = timing('MMM0001', [(at2, live(50, 0))]); mpd = os.path.join(md, 'eg', 'popup'); os.makedirs(mpd)
        json.dump({'calls': [{'cls': 'A'}, {'cls': 'B'}, {'cls': 'C'}]}, open(os.path.join(fd, 'MMM0001.json'), 'w'))
        RW = '팝업 결과가 실행 뒤 다른 실행으로 다시 쓰임'

        def p2m(top_at, calls):
            json.dump([{'call': 0, 'at': iso(top_at)}], open(os.path.join(mpd, 'popup_results.json'), 'w'))
            for q in glob.glob(os.path.join(mpd, 'call*')):
                shutil.rmtree(q)
            for n, t_ in calls:
                cd = os.path.join(mpd, f'call{n}'); os.makedirs(cd); q = os.path.join(cd, 'popup_results.json'); json.dump([{'call': n}], open(q, 'w')); os.utime(q, (t_.timestamp(), t_.timestamp()))
            rr = scan(tmp); return next((c for c in rr['clusters'] if c['kind'] == 'P2' and c['screens'] == ['MMM0001']), None), rr['ignored'].get(RW, 0)
        inrun = at2 + datetime.timedelta(seconds=300); later = at2 + datetime.timedelta(days=1)
        c2, w2 = p2m(later, [(n, inrun) for n in (0, 1, 2)]); chk('P2 실행 뒤 다시 쓴 파일 + call 폴더 전부 있음 = P2 아님', c2 is None and w2 == 0)
        c2, w2 = p2m(later, []); chk('P2 실행 뒤 다시 쓴 파일 + call 폴더 없음 = ignored 3', c2 is None and w2 == 3)
        c2, w2 = p2m(later, [(0, inrun), (1, later), (2, at2 - datetime.timedelta(days=1))]); chk('P2 실행 시간대 밖 call 폴더는 세지 않음 = ignored 2', c2 is None and w2 == 2)
        c2, w2 = p2m(inrun, [(n, inrun) for n in (0, 1, 2)]); chk('P2 실행 안에서 쓴 파일의 누락 = 종전대로 P2(#1, #2)', c2 and c2['count'] == 2 and '#1, #2' in c2['what'] and w2 == 0)
        os.remove(os.path.join(fd, 'MMM0001.json'))
        for x in ('DDD0001', 'EEE0001', 'FFF0001', 'GGG0001', 'HHH0001', 'III0001', 'KKK0001', 'MMM0001'):
            shutil.rmtree(os.path.join(tmp, x))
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
    write_json(out, r, indent=1)
    print(f"[chkspeed_scan] 묶음 {r['cluster_count']}개 · " + ' · '.join(f'{k} {v}' for k, v in r['totals'].items()) + f" · 예외 {sum(r['ignored'].values())} → {out}")
    for c in r['clusters']:
        print(f"   {c['kind']} {c['what'][:150]}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
