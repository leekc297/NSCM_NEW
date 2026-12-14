# -*- coding: utf-8 -*-
"""사건 진단 자료 모음 생성기.

사용: python tools/Harness/verify/incident_ctx.py <사건 id> [--root <저장소>]
      python tools/Harness/verify/incident_ctx.py --selftest

.vibe/orch/incidents/<id>.json 을 읽고 .vibe/orch/incident_ctx/<id>.json 을 쓴다.
담는 것
  (1) 사건 화면의 events.jsonl 줄(사건 시각 앞 60분 ~ 뒤 10분, 줄 번호 포함)
  (2) 체인 .vibe/jobs/<J>/job.json 의 status, note, 화면별 상태
  (3) 마지막 단계 로그 경로와 끝 200줄 안의 Traceback, exit, rc 줄
  (4) R4 면 대기 사유, 앞 화면, 잠금 파일, 주인 PID 생존, 대기 초
  (5) R1, R11 이면 vmw_screen_rules.csv 제외 여부, menu.csv USE_YN, map_screen.csv AS-IS ID, 캡처 그림 존재
읽기만 한다(DB, 메일, git 원격 호출 없음). 쓰는 파일은 결과 JSON 1개.
종료 코드: 0 = 씀, 2 = 사건 파일 없음 또는 events.jsonl 이 사건 시각보다 오래됨(이유 출력), 1 = 자기 시험 실패.
"""
import csv
import glob
import json
import os
import re
import shutil
import sys
import tempfile
import time

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
BEFORE_MS = 60 * 60 * 1000
AFTER_MS = 10 * 60 * 1000
EVENT_CAP = 400
VAL_CAP = 300
LOG_TAIL = 200
STEP_LOG_TYPES = ('step', 'proc', 'chain', 'job')
LOG_HIT_RE = re.compile(r'Traceback|\bexit\b|\brc\b|exit code|종료 코드', re.I)

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass


def rel(root, p):
    try:
        return os.path.relpath(p, root).replace('\\', '/')
    except ValueError:
        return p.replace('\\', '/')


def read_json(p):
    try:
        with open(p, encoding='utf-8-sig') as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def read_csv(p):
    try:
        with open(p, encoding='utf-8-sig', newline='') as f:
            return list(csv.DictReader(f))
    except OSError:
        return None


def clip(v):
    if isinstance(v, str) and len(v) > VAL_CAP:
        return v[:VAL_CAP] + f'...(+{len(v) - VAL_CAP}자)'
    if isinstance(v, dict):
        return {k: clip(x) for k, x in v.items()}
    if isinstance(v, list):
        return [clip(x) for x in v[:30]]
    return v


def pid_alive(pid):
    """PID 생존 여부. 확인 못 하면 None. Windows 에서 os.kill(pid, 0) 은 Ctrl+C 를 보내므로 쓰지 않는다."""
    try:
        pid = int(pid)
    except (TypeError, ValueError):
        return None
    if pid <= 0:
        return None
    if os.name == 'nt':
        try:
            import ctypes
            k = ctypes.windll.kernel32
            h = k.OpenProcess(0x1000, False, pid)  # PROCESS_QUERY_LIMITED_INFORMATION
            if not h:
                return False
            code = ctypes.c_ulong()
            ok = k.GetExitCodeProcess(h, ctypes.byref(code))
            k.CloseHandle(h)
            return bool(ok) and code.value == 259  # STILL_ACTIVE
        except Exception:
            return None
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    except OSError:
        return None


def ev_screens(e):
    out = set()
    for k in ('screen', 'blocker'):
        v = e.get(k)
        if isinstance(v, str) and v:
            out.add(v)
    wb = e.get('wb')
    if isinstance(wb, str) and ':' in wb:
        out.add(wb.split(':', 1)[1])
    return out


def ev_job(e):
    j = e.get('job')
    if isinstance(j, str) and j.startswith('J'):
        return j
    wb = e.get('wb')
    if isinstance(wb, str) and wb.startswith('J') and ':' in wb:
        return wb.split(':', 1)[0]
    return ''


def scan_events(path, scr, t_ms):
    """사건 시각 앞 60분 ~ 뒤 10분 줄. 화면이 ALL 이거나 비면 화면 조건 없이 모음."""
    lo, hi = t_ms - BEFORE_MS, t_ms + AFTER_MS
    hits, first_ms, total = [], None, 0
    with open(path, encoding='utf-8', errors='replace') as f:
        for no, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                e = json.loads(line)
            except ValueError:
                continue
            ms = e.get('ms')
            if not isinstance(ms, (int, float)):
                continue
            if first_ms is None:
                first_ms = ms
            if ms < lo or ms > hi:
                continue
            if scr and scr != 'ALL' and scr not in ev_screens(e):
                continue
            total += 1
            hits.append((no, e))
    return hits, first_ms, total


def job_info(root, job_id, scr):
    p = os.path.join(root, '.vibe', 'jobs', job_id, 'job.json')
    j = read_json(p)
    if not isinstance(j, dict):
        return {'id': job_id, 'path': rel(root, p), 'found': False}
    scrs = []
    for s in j.get('screens') or []:
        if not isinstance(s, dict):
            continue
        scrs.append({k: clip(s.get(k)) for k in ('id', 'status', 'step', 'actor', 'sec', 'summary', 'why', 'log', 'startedAt', 'endedAt', 'tries')})
    return {'id': job_id, 'path': rel(root, p), 'found': True, 'status': j.get('status'), 'note': j.get('note'),
            'startedAt': j.get('startedAt'), 'endedAt': j.get('endedAt'), 'itemLabel': j.get('itemLabel'),
            'screens': scrs, 'this_screen': next((s for s in scrs if s.get('id') == scr), None)}


def log_hits(root, lp):
    p = lp if os.path.isabs(lp) else os.path.join(root, lp.replace('\\', os.sep))
    if not os.path.isfile(p):
        return {'path': rel(root, p), 'found': False}
    with open(p, encoding='utf-8', errors='replace') as f:
        lines = f.readlines()
    start = max(0, len(lines) - LOG_TAIL)
    hits = [{'line': i + 1, 'text': clip(lines[i].rstrip('\r\n'))} for i in range(start, len(lines)) if LOG_HIT_RE.search(lines[i])]
    return {'path': rel(root, p), 'found': True, 'lines': len(lines), 'tail_from': start + 1, 'hits': hits[-40:], 'hit_count': len(hits)}


def wait_info(root, inc, hits, scr):
    ev = inc.get('evidence') or {}
    starts = [(n, e) for n, e in hits if e.get('type') == 'wait.start' and e.get('screen') == scr and e.get('ms', 0) <= inc['ms']]
    out = {'kind': ev.get('kind'), 'evidence_sec': ev.get('sec'), 'evidence_blocker_pid': ev.get('blocker_pid'),
           'evidence_locks': ev.get('locks') or [], 'reason': inc.get('detail') or ''}
    if starts:
        n, s = starts[-1]
        out.update({'start_line': n, 'start_at': s.get('at'), 'kind': s.get('kind') or out['kind'], 'reason': s.get('why') or out['reason'],
                    'blocker_screen': s.get('blocker'), 'blocker_pid': s.get('blocker_pid'), 'max_sec': s.get('max_sec'), 'script': s.get('script')})
        ends = [(m, e) for m, e in hits if e.get('type') == 'wait.end' and e.get('screen') == scr and m > n and (e.get('kind') in (None, s.get('kind')))]
        if ends:
            m, e = ends[0]
            out.update({'end_line': m, 'end_at': e.get('at'), 'wait_sec': e.get('sec_wait'), 'gave_up': e.get('gave_up')})
        else:
            out['wait_sec'] = None
            out['end_line'] = None
    else:
        out['start_line'] = None
    if out.get('wait_sec') is None and isinstance(ev.get('sec'), (int, float)):
        out['wait_sec_at_incident'] = ev.get('sec')
    locks = []
    if out.get('kind') == 'enginefix':
        locks.append(os.path.join(root, 'Doc', 'verify', '_engine_fix.lock'))
    names = {x for x in (scr, out.get('blocker_screen')) if x}
    for nm in names:
        locks += glob.glob(os.path.join(root, 'Doc', 'e2e', f'_run.*.{nm}.lock'))
    for lp in ev.get('locks') or []:
        if isinstance(lp, str):
            locks.append(lp if os.path.isabs(lp) else os.path.join(root, lp))
    seen, lk = set(), []
    for p in locks:
        key = os.path.normcase(os.path.abspath(p))
        if key in seen:
            continue
        seen.add(key)
        item = {'path': rel(root, p), 'exists': os.path.isfile(p)}
        if item['exists']:
            body = read_json(p)
            if body is None:
                try:
                    with open(p, encoding='utf-8', errors='replace') as f:
                        body = f.read(500)
                except OSError:
                    body = None
            item['body'] = clip(body)
            if isinstance(body, dict) and body.get('pid') is not None:
                item['owner_pid'] = body.get('pid')
                item['owner_alive'] = pid_alive(body.get('pid'))
            item['mtime'] = time.strftime('%Y-%m-%dT%H:%M:%S', time.localtime(os.path.getmtime(p)))
        lk.append(item)
    out['locks'] = lk
    bp = out.get('blocker_pid') or ev.get('blocker_pid')
    out['blocker_pid_alive_now'] = pid_alive(bp) if bp else None
    out['note'] = 'PID 생존은 이 도구 실행 시각 기준임. 사건 시각 생존은 미확인'
    return out


def screen_facts(root, scr):
    out = {}
    rules = read_csv(os.path.join(root, 'tools', 'Harness', 'rules', 'vmw_screen_rules.csv'))
    if rules is None:
        out['screen_rules'] = {'found': False}
    else:
        rows = [r for r in rules if (r.get('id') or '').strip().upper() == scr.upper()]
        out['screen_rules'] = {'found': True, 'rows': rows, 'excluded': any((r.get('rule') or '').strip() == 'exclude' for r in rows)}
    menu = read_csv(os.path.join(root, 'Doc', 'tobefacts', 'db', 'menu.csv'))
    if menu is None:
        out['menu'] = {'found': False}
    else:
        rows = [r for r in menu if (r.get('mnu_id') or '').strip().upper() == scr.upper()]
        out['menu'] = {'found': True, 'rows': [{k: r.get(k) for k in ('mnu_id', 'uppr_mnu_id', 'mnu_url', 'use_yn', 'mnu_lv_no')} for r in rows],
                       'use_yn': [r.get('use_yn') for r in rows]}
        ups = {r.get('uppr_mnu_id') for r in rows if r.get('uppr_mnu_id')}
        out['menu']['parent_use_yn'] = {u: [r.get('use_yn') for r in menu if r.get('mnu_id') == u] for u in ups}
    mp = read_csv(os.path.join(root, 'tools', 'Harness', 'rules', 'map_screen.csv'))
    if mp is None:
        out['map_screen'] = {'found': False}
    else:
        rows = [r for r in mp if (r.get('tobe_id') or '').strip().upper() == scr.upper()]
        out['map_screen'] = {'found': True, 'asis_ids': [r.get('asis_id') for r in rows], 'rows': rows}
    ids = {scr.upper()} | {(a or '').upper() for a in out.get('map_screen', {}).get('asis_ids', []) if a}
    caps = []
    for cid in sorted(ids):
        for p in glob.glob(os.path.join(root, 'Doc', 'UserManual', '*', 'captures', cid + '*.*')):
            if re.fullmatch(re.escape(cid) + r'(_\d)?\.(png|jpe?g)', os.path.basename(p), re.I):
                caps.append(rel(root, p))
    for p in glob.glob(os.path.join(root, 'Doc', 'UIDesign', scr, 'captures', '*.*')):
        caps.append(rel(root, p))
    out['captures'] = {'exists': bool(caps), 'files': sorted(set(caps))[:20], 'count': len(set(caps)),
                       'looked': ['Doc/UserManual/*/captures/<ID>[_n].png|jpg', f'Doc/UIDesign/{scr}/captures/*']}
    return out


def build(root, inc_id, write=True, say=print):
    ip = os.path.join(root, '.vibe', 'orch', 'incidents', inc_id + '.json')
    inc = read_json(ip)
    if not isinstance(inc, dict):
        say(f'사건 파일 없음: {rel(root, ip)}')
        return 2, None
    t_ms = inc.get('ms')
    if not isinstance(t_ms, (int, float)):
        say(f'사건 파일에 ms 없음: {rel(root, ip)}')
        return 2, None
    ep = os.path.join(root, '.vibe', 'orch', 'events.jsonl')
    if not os.path.isfile(ep):
        say(f'events.jsonl 없음: {rel(root, ep)}')
        return 2, None
    mt = os.path.getmtime(ep) * 1000
    if mt < t_ms:
        say(f'events.jsonl 이 사건 시각보다 오래됨: 수정 {time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(mt / 1000))} < 사건 {inc.get("at")}')
        return 2, None
    scr = (inc.get('screen') or '').strip()
    hits, first_ms, total = scan_events(ep, scr, t_ms)
    if first_ms is not None and first_ms > t_ms:
        say(f'events.jsonl 첫 줄이 사건 시각보다 뒤임(앞 기록이 잘림): 첫 줄 ms {first_ms} > 사건 ms {t_ms}')
        return 2, None
    rule = inc.get('rule') or ''
    out = {'id': inc_id, 'made_at': time.strftime('%Y-%m-%dT%H:%M:%S'), 'incident': rel(root, ip),
           'rule': rule, 'ruleName': inc.get('ruleName'), 'screen': scr, 'at': inc.get('at'), 'title': inc.get('title'),
           'detail': clip(inc.get('detail')), 'evidence': clip(inc.get('evidence'))}
    out['events'] = {'path': rel(root, ep), 'window': '사건 시각 앞 60분 ~ 뒤 10분', 'count': total,
                     'kept': min(total, EVENT_CAP), 'lines': [{'line': n, **clip(e)} for n, e in hits[-EVENT_CAP:]]}
    if total > EVENT_CAP:
        out['events']['cut'] = f'앞 {total - EVENT_CAP}줄 생략(뒤 {EVENT_CAP}줄만)'
    ev = inc.get('evidence') or {}
    jobs = [ev_job(e) for n, e in hits if e.get('ms', 0) <= t_ms + AFTER_MS]
    jobs = [j for j in jobs if j]
    job_id = jobs[-1] if jobs else (ev.get('job') or '')
    out['job'] = job_info(root, job_id, scr) if job_id else {'found': False, 'why': '사건 구간 events 에 job 값 없음'}
    logs = [(n, e.get('log')) for n, e in hits if isinstance(e.get('log'), str) and e.get('log') and e.get('ms', 0) <= t_ms + AFTER_MS
            and str(e.get('type') or '').split('.')[0] in STEP_LOG_TYPES]  # claude.* 의 log 는 VMO 조치 로그라 뺌
    lp = logs[-1][1] if logs else ''
    if not lp and isinstance(out['job'].get('this_screen'), dict):
        lp = out['job']['this_screen'].get('log') or ''
    if not lp and job_id and scr and scr != 'ALL':
        cand = os.path.join(root, '.vibe', 'jobs', job_id, scr + '.log')
        lp = cand if os.path.isfile(cand) else ''
    out['step_log'] = log_hits(root, lp) if lp else {'found': False, 'why': '사건 구간 events 와 job.json 에 로그 경로 없음'}
    if logs:
        out['step_log']['from_event_line'] = logs[-1][0]
    if rule == 'R4':
        out['wait'] = wait_info(root, inc, hits, scr)
    if rule in ('R1', 'R11') and scr and scr != 'ALL':
        out['screen_facts'] = screen_facts(root, scr)
    if write:
        od = os.path.join(root, '.vibe', 'orch', 'incident_ctx')
        os.makedirs(od, exist_ok=True)
        op = os.path.join(od, inc_id + '.json')
        tmp = op + '.tmp'
        with open(tmp, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(out, f, ensure_ascii=False, indent=1)
        os.replace(tmp, op)
        out['_written'] = rel(root, op)
    return 0, out


def summary_line(out):
    s = [f"사건 {out['id']} {out['rule']} {out['screen']}", f"events {out['events']['count']}줄"]
    j = out.get('job') or {}
    if j.get('found'):
        s.append(f"job {j['id']} {j.get('status')}")
    sl = out.get('step_log') or {}
    if sl.get('found'):
        s.append(f"로그 {sl['path']} 걸린 줄 {sl['hit_count']}")
    w = out.get('wait')
    if w:
        s.append(f"대기 {w.get('kind')} 앞 화면 {w.get('blocker_screen')} 대기 {w.get('wait_sec')}초")
    sf = out.get('screen_facts')
    if sf:
        s.append(f"제외 {sf['screen_rules'].get('excluded')} USE_YN {sf['menu'].get('use_yn')} AS-IS {sf['map_screen'].get('asis_ids')} 캡처 {sf['captures']['count']}")
    return ' · '.join(s)


# ---------------- 자기 시험 ----------------
def _w(p, body):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8', newline='\n') as f:
        f.write(body)


def selftest():
    fails, n = [], 0
    tmp = tempfile.mkdtemp(prefix='incident_ctx_')

    def ok(name, cond):
        nonlocal n
        n += 1
        print(('PASS ' if cond else 'FAIL ') + name)
        if not cond:
            fails.append(name)
    try:
        t = 1796129960797
        inc_r4 = {'id': 'T_R4_SCP9001', 'at': '2026-12-01T21:59:20+09:00', 'ms': t, 'rule': 'R4', 'screen': 'SCP9001',
                  'detail': '검사기 보완 순서 대기(SSP9002 부터)', 'evidence': {'kind': 'enginefix', 'sec': 615, 'blocker_pid': None, 'locks': []}}
        inc_r11 = {'id': 'T_R11_DMF9051', 'at': '2026-12-01T21:59:20+09:00', 'ms': t, 'rule': 'R11', 'screen': 'DMF9051', 'evidence': {}}
        _w(os.path.join(tmp, '.vibe', 'orch', 'incidents', 'T_R4_SCP9001.json'), json.dumps(inc_r4))
        _w(os.path.join(tmp, '.vibe', 'orch', 'incidents', 'T_R11_DMF9051.json'), json.dumps(inc_r11))
        evs = [
            {'ms': t - 2 * BEFORE_MS, 'type': 'step.start', 'screen': 'SCP9001'},
            {'ms': t - 700000, 'type': 'chain.start', 'screen': 'SCP9001', 'wb': 'J20261201_200901:SCP9001', 'job': 'J20261201_200901'},
            {'ms': t - 615000, 'type': 'wait.start', 'screen': 'SCP9001', 'kind': 'enginefix', 'blocker': 'SSP9002', 'why': '검사기 보완 순서 대기(SSP9002 부터)'},
            {'ms': t - 600000, 'type': 'step.start', 'screen': 'OTHER01'},
            {'ms': t + 310000, 'type': 'wait.end', 'screen': 'SCP9001', 'kind': 'enginefix', 'sec_wait': 925, 'gave_up': False},
            {'ms': t + 320000, 'type': 'step.end', 'screen': 'SCP9001', 'wb': 'J20261201_200901:SCP9001', 'log': '.vibe/logs/t.log'},
            {'ms': t + 330000, 'type': 'claude.start', 'screen': 'SCP9001', 'log': '.vibe/logs/orch.log'},
            {'ms': t + 2 * AFTER_MS, 'type': 'chain.end', 'screen': 'SCP9001'},
            {'ms': t - 1000, 'type': 'step.end', 'screen': 'DMF9051', 'wb': 'J20261201_100000:DMF9051', 'status': 'FAIL'},
        ]
        _w(os.path.join(tmp, '.vibe', 'orch', 'events.jsonl'), '\n'.join(json.dumps(e) for e in evs) + '\n')
        _w(os.path.join(tmp, '.vibe', 'jobs', 'J20261201_200901', 'job.json'),
           json.dumps({'status': 'done', 'note': '', 'screens': [{'id': 'SCP9001', 'status': 'ok'}]}))
        _w(os.path.join(tmp, '.vibe', 'jobs', 'J20261201_100000', 'job.json'),
           json.dumps({'status': 'done', 'note': '', 'screens': [{'id': 'DMF9051', 'status': 'fail'}]}))
        _w(os.path.join(tmp, '.vibe', 'jobs', 'J20261201_100000', 'DMF9051.log'), 'a\nTraceback (most recent call last):\nb\nexit 4\n')
        _w(os.path.join(tmp, '.vibe', 'logs', 't.log'), 'x\nrc=0\n')
        _w(os.path.join(tmp, 'Doc', 'verify', '_engine_fix.lock'), json.dumps({'screen': 'SSP9002', 'at': 'x', 'pid': 999999}))
        _w(os.path.join(tmp, 'tools', 'Harness', 'rules', 'vmw_screen_rules.csv'),
           'id,rule,to,reason,decided_at,by\nDMF9051,exclude,,사용하지 않는 메뉴(USE_YN N),2026-11-30,사용자\n')
        _w(os.path.join(tmp, 'Doc', 'tobefacts', 'db', 'menu.csv'), 'mnu_id,uppr_mnu_id,mnu_url,use_yn,mnu_lv_no\nDMF9051,DM,x,N,3\nDM,,dm,Y,1\n')
        _w(os.path.join(tmp, 'tools', 'Harness', 'rules', 'map_screen.csv'), 'asis_id,tobe_id,title,stage,module,source\nDMM9051,DMF9051,T,1ST,DM,xlsx\n')
        _w(os.path.join(tmp, 'Doc', 'UserManual', 'DM', 'captures', 'DMM9051.png'), 'png')

        rc, out = build(tmp, 'NO_SUCH_ID', write=True, say=lambda *_: None)
        ok('사건 파일 없으면 rc 2', rc == 2 and out is None)

        rc, out = build(tmp, 'T_R4_SCP9001', write=True, say=print)
        ok('R4 표본 rc 0', rc == 0)
        w = (out or {}).get('wait') or {}
        ok('R4 표본 대기 사유 채움', bool(w.get('reason')) and 'SSP9002' in w.get('reason', ''))
        ok('R4 표본 앞 화면 SSP9002', w.get('blocker_screen') == 'SSP9002')
        ok('R4 표본 대기 925초', w.get('wait_sec') == 925)
        ok('R4 표본 잠금 파일 주인 PID 999999 생존 false', any(l.get('owner_pid') == 999999 and l.get('owner_alive') is False for l in w.get('locks', [])))
        ok('R4 표본 events 구간 밖 2줄과 다른 화면 2줄 제외(남는 5줄)', (out or {}).get('events', {}).get('count') == 5)
        ok('R4 표본 단계 로그 = step.end 의 t.log(claude 조치 로그 제외)', ((out or {}).get('step_log') or {}).get('path') == '.vibe/logs/t.log')
        ok('R4 표본 job status done', ((out or {}).get('job') or {}).get('status') == 'done')
        ok('R4 표본 로그 rc 줄 1개', ((out or {}).get('step_log') or {}).get('hit_count') == 1)
        ok('R4 표본 결과 파일 생김', os.path.isfile(os.path.join(tmp, '.vibe', 'orch', 'incident_ctx', 'T_R4_SCP9001.json')))

        rc, out = build(tmp, 'T_R11_DMF9051', write=False, say=print)
        sf = (out or {}).get('screen_facts') or {}
        ok('R11 제외 화면 표본 제외 true', rc == 0 and sf.get('screen_rules', {}).get('excluded') is True)
        ok('R11 표본 USE_YN N', sf.get('menu', {}).get('use_yn') == ['N'])
        ok('R11 표본 상위 메뉴 USE_YN Y', sf.get('menu', {}).get('parent_use_yn') == {'DM': ['Y']})
        ok('R11 표본 AS-IS ID DMM9051', sf.get('map_screen', {}).get('asis_ids') == ['DMM9051'])
        ok('R11 표본 캡처 있음(AS-IS ID 이름)', sf.get('captures', {}).get('exists') is True)
        ok('R11 표본 job 화면 로그 Traceback, exit 2줄', ((out or {}).get('step_log') or {}).get('hit_count') == 2)

        old = (t - 10 * BEFORE_MS) / 1000
        os.utime(os.path.join(tmp, '.vibe', 'orch', 'events.jsonl'), (old, old))
        rc, out = build(tmp, 'T_R4_SCP9001', write=False, say=lambda *_: None)
        ok('events.jsonl 이 사건 시각보다 오래되면 rc 2', rc == 2)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'{n - len(fails)}/{n} PASS')
    if fails:
        print('FAIL: ' + ', '.join(fails))
        return 1
    print('ALL PASS')
    return 0


def main(argv):
    # 2026-12-12 개선안 20261212033654_SELF: 옵션은 --selftest, --root <경로>, --help, -h 만. 모르는 '-' 인자면 결과 파일을 쓰지 않고 사용법만 찍고 끝냄
    root = ROOT
    if '--root' in argv:
        i = argv.index('--root')
        if i + 1 >= len(argv) or argv[i + 1].startswith('-'):
            print('[incident_ctx] --root 뒤에 경로 없음')
            print(__doc__)
            return 2
        root = os.path.abspath(argv[i + 1])
        argv = argv[:i] + argv[i + 2:]
    bad = [a for a in argv if a.startswith('-') and a not in ('--selftest', '--help', '-h')]
    if bad:
        print(f"[incident_ctx] 모르는 옵션 {' '.join(bad)}")
        print(__doc__)
        return 2
    if '--help' in argv or '-h' in argv:
        print(__doc__)
        return 0
    if '--selftest' in argv:
        return selftest()
    ids = argv
    if not ids:
        print(__doc__)
        return 2
    rc, out = build(root, ids[0])
    if rc == 0:
        print(summary_line(out))
        print('쓴 파일: ' + out.get('_written', ''))
    return rc


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
