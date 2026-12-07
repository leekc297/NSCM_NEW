# -*- coding: utf-8 -*-
"""asislive_scan.py — AS-IS 실측(런처) 실패 묶음 탐지(개선안 20261128031615_SELF · 2026-11-28)

세션이 손으로 찾던 실측 실패·실행기 결함(세션 0af975be 11-14~15 잠금 갱신·cT/cF·수정 모드 셀 클릭,
fb1fbaaf 11-26 SSP0020 메뉴 0건 → warm_menu)을 VMO 가 찾도록 실행 기록을 읽어 묶는다.
파일을 고치지 않는다(읽기만). VMO 작업 영역 ASISLIVE(tools/Harness/rules/vmo_work_areas.csv)가 부르고,
묶음마다 진단 지시 tools/Harness/prompts/vmo_work_asislive.md 로 Claude 진단을 한다.

입력(Doc/asislive)
  <ID>/latest.json                      화면별 마지막 본 실행(status, run_dir, at)
  <ID>/run_*/run.json                   status, why, user_id, main.menu_count, started, ended, exit
  <ID>/run_*_acts*/acts.json            동작 실행(run.json 에 status 없음) · error 칸이 있으면 실패, acts > 0 이고 error 없으면 성공
  _overlap_runs.csv                     foreign_calls > 0 = 다른 실측 호출이 섞인 실행
  _cond_run_*.csv                       rc ≠ 0 = 조건 실행 실패

묶음 kind(why 문구 기준 · 숫자를 N 으로 바꾼 앞 60자로 묶음)
  A1 화면 열기 실패(no response, UI thread busy, 어셈블리 로드, 그 밖 화면 열기 실패)
  A2 메뉴·권한(메뉴 목록 비어 있음, ProgramID not in this user's menu, menu_count < 50) · 사용자 지적 점검 U29 와 겹치는 묶음은 refs 에 'S13 U29'
  A3 증거 미측정
  A4 실행 잠금 대기 초과·실행 겹침
  A5 조건 설정 실패
  A6 host exited
  A0 분류 안 됨(위 문구에 안 맞는 실패 · 빠뜨리지 않으려고 둠)
묶음마다 remain(현재 남음 = 마지막 실패 뒤 같은 화면 성공 실행 없음)과 resolved(해소됨 = 뒤 실행 성공)를 나눈다.
성공 없이 뒤 실행이 다른 사유로 실패한 화면은 later_other 에 두고, 그 화면은 뒤 실패 묶음의 remain 으로 센다.

  python tools/Harness/verify/asislive_scan.py [--out <json>] [--top 20] [--if-changed]
  python tools/Harness/verify/asislive_scan.py --selftest
"""
# 신규 프로젝트 = AS-IS 실측 단계 대상 아님(개선안 20261205161954_SELF, 플랜 3.8.2). 맥락 해석기 stageApplies 단계 2 로 판정
if __name__ == '__main__' and '--selftest' not in __import__('sys').argv:
    import os as _o, sys as _s
    try:
        _s.path.append(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))); import vibe_ctx as _vc
        _st = _vc.stage_applies({'project': _vc._lite_pick()['project']}, 2)
    except Exception:  # 해석기를 못 읽으면 종전 동작(전환 프로젝트)
        _st = {'applies': True, 'reason': ''}
    if not _st['applies']:
        try:
            _s.stdout.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass
        print('대상 아님(%s)' % _st['reason']); _s.exit(0)
import csv, collections, datetime, glob, hashlib, json, os, re, shutil, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402  쓰기 실패 다시 시도(VMO 20261130112707_SELF)
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
BASE = os.path.join(ROOT, 'Doc', 'asislive')
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_asislive.json')
MIN_MENU = 50
KINDS = {'A1': '화면 열기 실패', 'A2': '메뉴·권한', 'A3': '증거 미측정', 'A4': '실행 잠금 대기 초과·실행 겹침',
         'A5': '조건 설정 실패', 'A6': '호스트 종료', 'A0': '분류 안 됨'}
# 순서 중요: '메인 화면 대기 실패: host exited' 는 A6, '화면 열기 실패: …ProgramID not in…' 은 A2
RULES = [
    ('A6', re.compile(r'host exited', re.I)),
    ('A2', re.compile(r"메뉴 목록이 비어|ProgramID not in this user's menu", re.I)),
    ('A4', re.compile(r'잠금 \d+분 대기 초과|다른 AS-IS 실측이 끝나지 않음|실행 겹침')),
    ('A5', re.compile(r'조건 설정 실패|조건 실행 실패')),
    ('A3', re.compile(r'증거 미측정')),
    ('A1', re.compile(r'no response|UI thread busy|어셈블리|assembly|화면 열기 실패', re.I)),
]
RX_U29 = re.compile(r'메뉴 목록이 비어|메뉴 \d+개')
RX_RUN = re.compile(r'run_(\d{8})_(\d{6})')
csv.field_size_limit(10 ** 9)


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def norm(s):
    return re.sub(r'\d+', 'N', (s or '').strip())


def rj(p):
    try:
        with open(p, encoding='utf-8-sig') as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def rcsv(p):
    try:
        with open(p, encoding='utf-8-sig', newline='') as f:
            return list(csv.DictReader(f))
    except OSError:
        return []


def _n(v):
    """acts.json acts = 동작 수(int) 또는 동작 목록(list)"""
    if isinstance(v, (list, dict)):
        return len(v)
    return v if isinstance(v, int) else 0


def classify(why):
    for k, rx in RULES:
        if rx.search(why or ''):
            return k
    return 'A0'


def dir_time(name):
    m = RX_RUN.search(name)
    if not m:
        return ''
    d, t = m.groups()
    return f'{d[:4]}-{d[4:6]}-{d[6:]} {t[:2]}:{t[2:4]}:{t[4:]}'


def rel(p, base):
    """출력 경로 = 저장소 기준(Doc/asislive/…) · 시험 폴더는 base 기준"""
    r = os.path.relpath(p, ROOT) if os.path.abspath(base) == os.path.abspath(BASE) else 'Doc/asislive/' + os.path.relpath(p, base)
    return r.replace('\\', '/')


def run_files(base):
    return sorted(glob.glob(os.path.join(base, '*', 'run_*', 'run.json')))


def fingerprint(base=BASE):
    """run.json 수 · 실행 기록(run.json, acts.json, latest.json) 최신 mtime · 겹침·조건 csv · 이 도구 내용"""
    h = hashlib.sha1(); n = 0; mx = 0.0
    for pat in ('*/run_*/run.json', '*/run_*/acts.json', '*/latest.json'):
        for p in glob.glob(os.path.join(base, pat)):
            try:
                mt = os.stat(p).st_mtime
            except OSError:
                continue
            mx = max(mx, mt); n += pat.endswith('run.json')
    h.update(f'run.json {n} · mtime {int(mx)}'.encode())
    for p in sorted(glob.glob(os.path.join(base, '_overlap_runs.csv')) + glob.glob(os.path.join(base, '_cond_run_*.csv'))):
        st = os.stat(p); h.update(f'{os.path.basename(p)}:{st.st_size}:{int(st.st_mtime)}'.encode())
    with open(os.path.abspath(__file__), 'rb') as f:
        h.update(f.read())
    return h.hexdigest()


def collect(base=BASE):
    """(fails, oks, latest, ignored) — fails = [{screen, time, ref, run, why, kind}] · oks = {screen: [time…]}"""
    fails = []; oks = collections.defaultdict(list); ign = collections.Counter()
    for p in run_files(base):
        rd = os.path.dirname(p); run = os.path.basename(rd); sid = os.path.basename(os.path.dirname(rd))
        d = rj(p)
        if not isinstance(d, dict):
            ign['run.json 읽기 실패'] += 1; continue
        t = (d.get('started') or '')[:19] or dir_time(run)
        st = d.get('status'); ref = rel(p, base)
        if st is None:
            a = rj(os.path.join(rd, 'acts.json'))
            if not isinstance(a, dict):
                ign['상태 없음 · acts.json 없음'] += 1; continue
            t = dir_time(run) or (a.get('at') or '')[:19]
            if a.get('error'):
                why = str(a.get('error')); fails.append({'screen': sid, 'time': t, 'ref': rel(os.path.join(rd, 'acts.json'), base), 'run': run, 'why': why, 'kind': classify(why)})
            elif _n(a.get('acts')) > 0:
                oks[sid].append(t)
            else:
                ign['동작 실행 동작 0건 · 오류 없음(판정 안 함)'] += 1
            continue
        mc = (d.get('main') or {}).get('menu_count')
        if st == 'OK':
            if isinstance(mc, int) and mc < MIN_MENU and d.get('user_id'):
                why = f'성공 기록이지만 메뉴 {mc}개(기준 {MIN_MENU}개 이상)'
                fails.append({'screen': sid, 'time': t, 'ref': ref, 'run': run, 'why': why, 'kind': 'A2'})
            else:
                oks[sid].append(t)
            continue
        if st not in ('FAIL', 'ERROR'):
            ign[f'상태 {st}'] += 1; continue
        why = str(d.get('why') or '(사유 없음)')
        k = classify(why)
        if k == 'A0' and isinstance(mc, int) and mc < MIN_MENU and d.get('user_id'):
            k = 'A2'; why = f'{why} · 메뉴 {mc}개'
        fails.append({'screen': sid, 'time': t, 'ref': ref, 'run': run, 'why': why, 'kind': k})
    for r in rcsv(os.path.join(base, '_overlap_runs.csv')):
        try:
            fc = int(r.get('foreign_calls') or 0)
        except ValueError:
            fc = 0
        if fc <= 0:
            continue
        rd = (r.get('run_dir') or '').replace('\\', '/'); parts = rd.split('/')
        sid = r.get('menu_id') or (parts[2] if len(parts) > 2 else '')
        why = '실행 겹침: 다른 실측 호출이 섞임'
        fails.append({'screen': sid, 'time': (r.get('start') or '')[:19], 'ref': rd + ' (_overlap_runs.csv)', 'run': os.path.basename(rd), 'why': why, 'kind': 'A4',
                      'end': (r.get('end') or '')[:19], 'detail': f"{why} {fc}건 · 겹친 실행 {(r.get('overlap_with') or '')[:180]}"})
    for p in sorted(glob.glob(os.path.join(base, '_cond_run_*.csv'))):
        for r in rcsv(p):
            rc = str(r.get('rc') or '').strip()
            if rc in ('', '0'):
                continue
            why = f'조건 실행 실패 rc={rc}'
            fails.append({'screen': r.get('id') or '', 'time': (r.get('start') or '')[:19], 'ref': f"{rel(p, base)} {r.get('id')}", 'run': os.path.basename(p), 'why': why, 'kind': 'A5',
                          'end': (r.get('end') or '')[:19]})
    latest = {}
    for p in glob.glob(os.path.join(base, '*', 'latest.json')):
        x = rj(p)
        if isinstance(x, dict):
            latest[x.get('id') or os.path.basename(os.path.dirname(p))] = x
    return fails, oks, latest, ign


def scan(top=20, base=BASE):
    fails, oks, latest, ign = collect(base)
    cl = {}
    for f in fails:
        k = f"{f['kind']}|{norm(f['why'])[:60]}"
        lab = KINDS[f['kind']]
        c = cl.setdefault(k, {'key': k, 'kind': f['kind'], 'what': f['why'][:160] if f['why'].startswith(lab) else f"{lab}: {f['why'][:160]}", 'count': 0,
                              'by': collections.defaultdict(list), 'samples': []})
        c['count'] += 1; c['by'][f['screen']].append(f)
        txt = (f.get('detail') or f['why'])[:240]
        if len(c['samples']) < 6 and all(s['text'] != txt or s['screen'] != f['screen'] for s in c['samples']):
            c['samples'].append({'screen': f['screen'], 'ref': f['ref'], 'at': f['time'], 'text': txt})
    last_fail = collections.defaultdict(str)  # 화면별 마지막 실패 시각(모든 묶음)
    for f in fails:
        last_fail[f['screen']] = max(last_fail[f['screen']], f['time'])
    out = []
    for c in cl.values():
        remain = []; resolved = []; later_other = []
        for sid, fs in sorted(c['by'].items()):
            fs.sort(key=lambda x: x['time'])
            last = max(x.get('end') or x['time'] for x in fs)
            after = sorted(t for t in oks.get(sid, []) if t > last)
            lt = latest.get(sid) or {}
            runs = [x['run'] for x in fs]
            if after:
                resolved.append({'screen': sid, 'runs': runs, 'ok_at': after[0]})
            elif last_fail[sid] > fs[-1]['time']:
                # 성공 없이 뒤 실행이 다른 사유로 실패 → 그 화면은 뒤 묶음에서 남음으로 셈
                later_other.append({'screen': sid, 'runs': runs, 'later_fail_at': last_fail[sid]})
            else:
                remain.append({'screen': sid, 'runs': runs, 'last_fail': fs[-1]['time'], 'latest': f"{lt.get('status', '-')} {lt.get('at', '')}".strip()})
        refs = []
        for grp in (remain, resolved, later_other):
            for e in grp:
                for x in c['by'][e['screen']]:
                    if x['ref'] not in refs and len(refs) < 12:
                        refs.append(x['ref'])
        if c['kind'] == 'A2' and any(RX_U29.search(x['why']) for fs in c['by'].values() for x in fs):
            refs.insert(0, 'S13 U29')
        out.append({'key': c['key'], 'kind': c['kind'], 'what': c['what'], 'count': c['count'], 'screens': sorted(c['by']),
                    'remain': remain, 'resolved': resolved, 'later_other': later_other, 'refs': refs, 'samples': c['samples']})
    out.sort(key=lambda c: (-len(c['remain']), -c['count'], c['key']))
    tot = collections.Counter(); rem = collections.Counter()
    for c in out:
        tot[c['kind']] += c['count']; rem[c['kind']] += len(c['remain'])
    return {'at': now(), 'runs': len(run_files(base)), 'fingerprint': fingerprint(base), 'totals': dict(sorted(tot.items())), 'remain_screens': dict(sorted(rem.items())),
            'clusters': out[:top], 'cluster_count': len(out), 'ignored': dict(ign), 'tool': 'tools/Harness/verify/asislive_scan.py'}


def _w(p, obj):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    chk('분류 host exited = A6', classify('메인 화면 대기 실패: host exited (code 1)') == 'A6')
    chk("분류 ProgramID not in this user's menu = A2", classify("화면 열기 실패: InvalidOperationException: ProgramID not in this user's menu") == 'A2')
    chk('분류 UI thread busy = A1', classify('화면 열기 실패: TimeoutException: UI thread busy (modal dialog?)') == 'A1')
    chk('분류 잠금 대기 초과 = A4', classify('다른 AS-IS 실측이 끝나지 않음(잠금 10분 대기 초과)') == 'A4')
    chk('분류 조건 설정 실패 = A5', classify('조건 설정 실패(dCalendar): InvalidOperationException: property not writable:') == 'A5')
    chk('분류 증거 미측정 = A3', classify('증거 미측정: 그리드 헤더') == 'A3')
    chk('분류 모르는 문구 = A0', classify('알 수 없는 오류') == 'A0')
    tmp = tempfile.mkdtemp(prefix='asislive_st_')
    try:
        menu0 = '메뉴 목록이 비어 있음(메뉴 조회 실패·권한 없음) — 화면을 열 수 없음'
        # 세션 fb1fbaaf 11-26: SSP0020 메뉴 0건 3회 → warm_menu 뒤 OK
        for rn in ('run_20261126_165305', 'run_20261126_165614', 'run_20261126_165837'):
            _w(os.path.join(tmp, 'SSP0020', rn, 'run.json'), {'id': 'SSP0020', 'started': dir_time(rn) + '.100', 'status': 'FAIL', 'user_id': 'jaeuk.shin', 'main': {'menu_count': 0}, 'why': menu0, 'exit': 2})
        _w(os.path.join(tmp, 'SSP0020', 'run_20261126_171327', 'run.json'), {'id': 'SSP0020', 'started': '2026-11-26 17:13:27.000', 'status': 'OK', 'user_id': 'jaeuk.shin', 'main': {'menu_count': 273}})
        _w(os.path.join(tmp, 'SSP0020', 'latest.json'), {'id': 'SSP0020', 'run_dir': 'Doc/asislive/SSP0020/run_20261126_171327', 'status': 'OK', 'at': '2026-11-26 17:15:00'})
        # 세션 0af975be 11-14: SCP0033 실행 잠금 대기 초과 · DMF0022 겹친 실행
        _w(os.path.join(tmp, 'SCP0033', 'run_20261114_115139', 'run.json'), {'id': 'SCP0033', 'started': '2026-11-14 11:51:39.000', 'status': 'ERROR', 'why': '다른 AS-IS 실측이 끝나지 않음(잠금 10분 대기 초과)'})
        _w(os.path.join(tmp, 'SCP0033', 'latest.json'), {'id': 'SCP0033', 'run_dir': 'Doc/asislive/SCP0033/run_20261114_115139', 'status': 'ERROR', 'at': '2026-11-14 12:01:39'})
        with open(os.path.join(tmp, '_overlap_runs.csv'), 'w', encoding='utf-8-sig', newline='') as f:
            f.write('run_dir,menu_id,start,end,foreign_calls,overlap_with\r\n'
                    'Doc/asislive/DMF0022/run_20261114_120810_acts_pre_chkMem_cT,DMF0022,2026-11-14 12:05:07,2026-11-14 12:07:51,15,Doc/asislive/SCP0033/run_20261114_120512\r\n'
                    'Doc/asislive/SCP0033/run_20261114_120512,SCP0033,2026-11-14 12:05:13,2026-11-14 12:05:30,0,x\r\n')
        with open(os.path.join(tmp, '_cond_run_20261114.csv'), 'w', encoding='utf-8-sig', newline='') as f:
            f.write('id,tokens,start,end,sec,rc\r\nDMF0003,5,2026-11-14 11:16:43,2026-11-14 11:30:42,838,0\r\nDMF0020,3,2026-11-14 11:36:23,2026-11-14 11:40:00,217,1\r\n')
        # DMF0081 화면 열기 무응답 6회 · 성공 없음
        for i in range(6):
            rn = f'run_2026111{2 + i // 3}_2{i}0000'
            _w(os.path.join(tmp, 'DMF0081', rn, 'run.json'), {'id': 'DMF0081', 'started': dir_time(rn), 'status': 'FAIL', 'user_id': 'jaeuk.shin', 'main': {'menu_count': 273},
                                                          'why': '화면 열기 실패: no response within 180s (cmd=open)'})
        _w(os.path.join(tmp, 'DMF0081', 'latest.json'), {'id': 'DMF0081', 'run_dir': 'Doc/asislive/DMF0081/run_20261113_250000', 'status': 'FAIL', 'at': '2026-11-13 25:00:00'})
        # 동작 실행: error 있음 = 실패 · acts.json 없음 = ignored
        _w(os.path.join(tmp, 'SCP0100', 'run_20261113_120146_acts', 'run.json'), {'id': 'SCP0100', 'kind': 'acts', 'acts': 0})
        _w(os.path.join(tmp, 'SCP0100', 'run_20261113_120146_acts', 'acts.json'), {'id': 'SCP0100', 'acts': 0, 'error': '화면 열기 실패: TimeoutException: UI thread busy (modal dialog?)'})
        _w(os.path.join(tmp, 'SCP0100', 'run_20261113_130000_acts', 'run.json'), {'id': 'SCP0100', 'kind': 'acts'})
        chk('동작 수 int·list 둘 다 셈', _n(3) == 3 and _n([{}, {}]) == 2 and _n(None) == 0)
        # SCP0095: 11-12 메뉴 권한 실패 → 11-13 화면 열기 무응답(성공 없음)
        _w(os.path.join(tmp, 'SCP0095', 'run_20261112_185000', 'run.json'), {'id': 'SCP0095', 'started': '2026-11-12 18:50:00', 'status': 'FAIL',
                                                                        'why': "화면 열기 실패: InvalidOperationException: ProgramID not in this user's menu: SCP0095"})
        _w(os.path.join(tmp, 'SCP0095', 'run_20261113_050005', 'run.json'), {'id': 'SCP0095', 'started': '2026-11-13 05:00:05', 'status': 'FAIL',
                                                                        'why': '화면 열기 실패: no response within 180s (cmd=open)'})
        r = scan(50, tmp)
        pid = [c for c in r['clusters'] if 'ProgramID' in c['what']]
        chk('SCP0095 권한 실패 뒤 다른 실패 = later_other · 무응답 묶음 남음',
            pid and not pid[0]['remain'] and pid[0]['later_other'][0]['screen'] == 'SCP0095'
            and any(c['kind'] == 'A1' and 'no response' in c['what'] and 'SCP0095' in [e['screen'] for e in c['remain']] for c in r['clusters']))
        a2 = [c for c in r['clusters'] if c['kind'] == 'A2' and '메뉴 목록' in c['what']]
        chk('A2 메뉴 0건 묶음 1개 · 3회', len(a2) == 1 and a2[0]['count'] == 3)
        chk('A2 SSP0020 해소됨(3회 실행 · 뒤 실행 17:13:27 OK) · 남음 없음',
            a2 and not a2[0]['remain'] and a2[0]['resolved'] and a2[0]['resolved'][0]['screen'] == 'SSP0020'
            and a2[0]['resolved'][0]['runs'] == ['run_20261126_165305', 'run_20261126_165614', 'run_20261126_165837'] and a2[0]['resolved'][0]['ok_at'] == '2026-11-26 17:13:27')
        chk("A2 메뉴 0건 = refs 에 'S13 U29'", a2 and a2[0]['refs'][0] == 'S13 U29')
        a4 = [c for c in r['clusters'] if c['kind'] == 'A4']
        chk('A4 잠금 대기 초과 SCP0033 남음', any('SCP0033' in [e['screen'] for e in c['remain']] and '잠금' in c['what'] for c in a4))
        chk('A4 실행 겹침 DMF0022(foreign_calls 15) · 0건 행 제외', any(c['screens'] == ['DMF0022'] and '섞임' in c['what'] for c in a4) and not any('SCP0033' in c['screens'] and '섞임' in c['what'] for c in a4))
        a1 = [c for c in r['clusters'] if c['kind'] == 'A1' and 'no response' in c['what']]
        chk('A1 화면 열기 무응답 DMF0081 6회 + SCP0095 1회 · 현재 남음', len(a1) == 1 and a1[0]['count'] == 7 and [e['screen'] for e in a1[0]['remain']] == ['DMF0081', 'SCP0095'])
        chk('A1 동작 실행 오류 SCP0100(UI thread busy) 남음', any(c['kind'] == 'A1' and 'UI thread busy' in c['what'] and c['remain'] and c['remain'][0]['screen'] == 'SCP0100' for c in r['clusters']))
        chk('A5 조건 실행 rc=1 DMF0020 · rc=0 DMF0003 제외', any(c['kind'] == 'A5' and c['screens'] == ['DMF0020'] for c in r['clusters']))
        chk('acts.json 없는 동작 실행 = ignored 1', r['ignored'].get('상태 없음 · acts.json 없음') == 1)
        chk('숫자 정규화 묶음(잠금 5분·10분 같은 묶음)', norm('잠금 5분 대기 초과') == norm('잠금 10분 대기 초과'))
        fp1 = fingerprint(tmp); fp2 = fingerprint(tmp)
        _w(os.path.join(tmp, 'DMF0081', 'run_20261128_010000', 'run.json'), {'id': 'DMF0081', 'started': '2026-11-28 01:00:00', 'status': 'OK', 'main': {'menu_count': 273}})
        chk('지문: 같은 기록 같음 · 실행 추가 뒤 달라짐', fp1 == fp2 and fingerprint(tmp) != fp1)
        r2 = scan(50, tmp)
        a1b = [c for c in r2['clusters'] if c['kind'] == 'A1' and 'no response' in c['what']]
        chk('DMF0081 뒤 OK 실행 추가 → 해소됨으로 옮김', a1b and [e['screen'] for e in a1b[0]['remain']] == ['SCP0095'] and a1b[0]['resolved'][0]['screen'] == 'DMF0081')
        chk('kind 별 실패 수(A1 8 · A2 4)', r['totals'].get('A1') == 8 and r['totals'].get('A2') == 4)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    a = sys.argv
    # 2026-11-29: 모르는 옵션(--help 등)이면 사용법만 찍고 끝냄(스캔이 돌아 기본 결과 파일을 덮어쓰지 않게)
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--top', '--if-changed')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF
    top = int(a[a.index('--top') + 1]) if '--top' in a else 20
    if '--if-changed' in a and os.path.exists(out):
        prev = rj(out)
        if isinstance(prev, dict) and prev.get('fingerprint') == fingerprint():
            print(f"[asislive_scan] 실측 기록 변화 없음 · 지난 결과 유지({prev.get('at')})"); return 0
    r = scan(top)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write_json(out, r, indent=1)
    print(f"[asislive_scan] 실행 {r['runs']}건 · 실패 " + ' · '.join(f'{k} {v}' for k, v in r['totals'].items())
          + ' · 남은 화면 ' + ' · '.join(f'{k} {v}' for k, v in r['remain_screens'].items() if v)
          + f" · 묶음 {r['cluster_count']}개 · 예외 {sum(r['ignored'].values())} → {os.path.relpath(out, ROOT)}")
    for c in r['clusters']:
        print(f"   {c['kind']} {c['count']}회 · 남음 {','.join(e['screen'] for e in c['remain'])[:80] or '-'} · 해소 {len(c['resolved'])} · {c['what'][:90]}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
