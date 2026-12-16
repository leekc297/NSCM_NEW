# -*- coding: utf-8 -*-
"""CheckList 실행 중 AS-IS 런처 자동 구동 (사용자 2026-11-13: "VM CHECKLIST 실행 시 AS-IS 실구동 런처 자동구동해서 필요한 데이터 취합")

  python tools/Harness/verify/asis_live_auto.py <ID> [--mode auto|always|off] [--max-age-hours 24]
동작
  1) 대상 아님이면 건너뜀: FP 화면 전체 · Material 필수 4개 · tools/AsisLive/asis_live_batch.py EXCLUDED(소스 없음·미사용 예정 — 사용자 결정 11-12/11-13)
  2) auto = 최근 실측(Doc/asislive/<ID>/latest.json → run.json status OK)이 max-age 안에 있으면 그것을 쓰고 다시 띄우지 않는다 · always = 매번 · off = 안 함
  3) 로컬 AS-IS 웹 서비스(IIS Express 8086)가 꺼져 있으면 tools/AsisLocal/asis_iis.cmd 로 띄우고 포트가 열릴 때까지 기다린다(이미 떠 있으면 건드리지 않는다 · 끝나도 끄지 않는다)
  4) 런처 접속 주소(ClientConfig.xml)가 http://localhost:8086/ 가 아니면 실행하지 않는다(재빌드로 원본 서버 주소로 되돌아간 상태 — 원본 서버 접속 방지)
  5) tools/AsisLive/asis_live_run.py <ID> 실행(다른 실측과는 그 도구의 잠금으로 순서를 기다린다 · 10분 넘으면 미측정)
환경변수 VERIFY_ASIS_LIVE(auto|always|off) 가 --mode 기본값. 실패해도 CheckList 체인은 계속한다(실측 없음 = 미측정으로 남음).
종료코드: 0 실측 있음(새로 실행 또는 최근 실측 사용) · 3 설계된 미측정(건너뜀·대상 아님·환경 미비 · asis_live_run 의 3, 5) · 6 실측 실행 실패(asis_live_run 의 그 밖의 코드, 시작 실패) · 7 25분 초과 · 2 인자 오류
  6, 7 은 toolhealth_rc.csv 에 넣지 않음(실패로 집계) · 부르는 쪽 run_verify.py 는 종료코드를 쓰지 않고 체인을 계속함(2026-12-01 VMO 20261130213609_SELF)
"""
# 신규 프로젝트 = AS-IS 실측 단계 대상 아님(개선안 20261205161954_SELF, 플랜 3.8.2). 맥락 해석기 stageApplies 단계 2 로 판정
if __name__ == '__main__' and '--selftest' not in __import__('sys').argv:
    import os as _o, sys as _s
    try:
        _s.path.append(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))); import vibe_ctx as _vc
        _ids = [a for a in _s.argv[1:] if not a.startswith('-')]  # 첫 위치 인자 = 화면ID(개선안 20261213150445_SELF)
        _st = _vc.stage_applies(_vc._lite_pick(), 2, _ids[0] if _ids else None)
    except Exception:  # 해석기를 못 읽으면 종전 동작(전환 프로젝트)
        _st = {'applies': True, 'reason': ''}
    if not _st['applies']:
        try:
            _s.stdout.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass
        print('대상 아님(%s)' % _st['reason']); _s.exit(0)
import argparse, datetime as dt, json, os, re, socket, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
P = lambda *a: os.path.join(ROOT, *a)
PORT = 8086; BASE_URL = 'http://localhost:8086/'
RC_RUN_FAIL, RC_TIMEOUT = 6, 7
RUN_RC_UNMEASURED = (3, 5)   # asis_live_run: 3 미측정(환경 미비·잠금·증거 일부 없음) · 5 로컬 서버 미기동
MATERIAL4 = {'FP02510', 'FP02800N', 'SCP0008', 'SCP0038'}
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8', errors='replace')
    except Exception: pass


def port_open(port):
    with socket.socket() as s:
        s.settimeout(2)
        return s.connect_ex(('127.0.0.1', port)) == 0


def excluded(mid):
    if mid.startswith('FP'): return 'FP 화면은 AS-IS 실구동 대상에서 제외(사용자 결정 11-13)'
    if mid in MATERIAL4: return 'Material 필수 화면 4개는 제외(사용자 결정 11-13)'
    try:
        src = open(P('tools', 'AsisLive', 'asis_live_batch.py'), encoding='utf-8').read()
        m = re.search(r'^EXCLUDED\s*=\s*\{([^}]*)\}', src, re.M)
        if m and mid in set(re.findall(r'"([A-Z0-9_]+)"', m.group(1))): return '제외 화면(소스 없음·미사용 예정 — 사용자 결정 11-12 · asis_live_batch.EXCLUDED)'
    except Exception:
        pass
    return ''


def latest_ok(mid, max_age_h):
    """최근 실측이 쓸 만하면 (run_dir, 시각) — 아니면 (None, 사유)"""
    try: lt = json.load(open(P('Doc', 'asislive', mid, 'latest.json'), encoding='utf-8'))
    except Exception: return None, '실측 없음'
    rd = lt.get('run_dir') or lt.get('dir') or ''
    rd = rd if os.path.isabs(rd) else P(*re.split(r'[\\/]', rd)) if rd else ''
    try: run = json.load(open(os.path.join(rd, 'run.json'), encoding='utf-8'))
    except Exception: return None, 'run.json 없음'
    if str(run.get('status')) != 'OK': return None, f"직전 실측 상태 {run.get('status')}"
    try: at = dt.datetime.strptime(str(run.get('started'))[:19], '%Y-%m-%d %H:%M:%S')
    except Exception: return None, '실측 시각 없음'
    age = (dt.datetime.now() - at).total_seconds() / 3600
    # 2026-11-20 사용자 지시: 나이(24시간) 대신 원장 지문 — 원장이 같으면 오래돼도 재사용(asis_fp.py). VERIFY_ASIS_LIVE_MAX_AGE_H 를 따로 지정했을 때만 나이도 본다
    if os.environ.get('VERIFY_ASIS_LIVE_MAX_AGE_H') and age > max_age_h: return None, f'직전 실측 {age:.1f}시간 전(지정 기준 {max_age_h}시간)'
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import asis_fp
    ok, why = asis_fp.same(mid, 'basic')
    if not ok: return None, why
    return rd, f"{str(run.get('started'))[:16]} · {age:.1f}시간 전 · {why}"


def client_url():
    f = P('GSCM', '02.Launcher', 'GSCM.Launcher', 'bin', 'Debug', 'ClientConfig.xml')
    try: x = re.sub(r'<!--[\s\S]*?-->', '', open(f, encoding='utf-8', errors='replace').read())
    except Exception as e: return None, f'{f} 읽기 실패: {e}'
    for m in re.finditer(r'<address\b[^>]*>', x, re.I):
        nm = re.search(r'\bname\s*=\s*"([^"]*)"', m.group(0), re.I); bu = re.search(r'\bbaseUrl\s*=\s*"([^"]*)"', m.group(0), re.I)
        if nm and bu and nm.group(1) == 'GSCM': return bu.group(1), f
    return None, f


def reg_user():
    """런처 레지스트리의 로그인 계정. 읽지 못하면 None"""
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r'devscm\setting') as k: return str(winreg.QueryValueEx(k, 'UserId')[0])
    except Exception:
        return None


def menu_slow(limit=25):
    """런처를 띄우기 전에 메뉴 목록 SP 응답 시간을 잰다. 런처의 웹 서비스는 이 SP 가 30초를 넘으면 0행으로 끊고, 그러면 메뉴가 비어 화면을 열 수 없다
    (2026-11-13 14:29~14:36 실측: 평소 6~7초 → AS-IS DB 부하로 30초 초과 4회 연속 · 실측 4회 전부 '메뉴 목록이 비어 있음').
    반환: '' = 정상(또는 잴 수 없음 — 그대로 진행) · 문자열 = 느려서 띄우지 않는 사유. 제한 시간에 서버 쪽 실행도 함께 취소된다(남는 세션 없음)"""
    uid = reg_user()
    if uid is None: return ''
    try:
        sys.path.insert(0, P('tools', 'DbConn')); import dbconn
        c = dbconn.connect('asis'); c.timeout = limit; cur = c.cursor()
        cur.execute("SELECT GroupID FROM dbo.TB_FX_UserGroupInfo WITH(NOLOCK) WHERE UserID=? AND UseYN='Y'", uid); gs = [r[0] for r in cur.fetchall()]
        if not gs: c.close(); return ''
        g = 'ADMIN' if 'ADMIN' in gs else gs[0]; t0 = time.time()
        try:
            cur.execute('EXEC UP_FX_GetGSCMAuthenticationMenuList @UserID=?, @GroupID=?, @ProgramId=?', uid, g, ''); n = len(cur.fetchall()); sec = time.time() - t0
            print(f'[asis_live_auto] 메뉴 목록 SP 응답 {sec:.1f}초 · {n}행(계정 {uid} · 그룹 {g})', flush=True)
            return '' if n else f'메뉴 목록 SP 가 0행(계정 {uid} · 그룹 {g}) — 런처 메뉴가 비어 화면을 열 수 없음'
        except Exception as e:
            sec = time.time() - t0
            return f'AS-IS DB 응답 지연 — 메뉴 목록 SP 가 {sec:.0f}초 안에 끝나지 않음(런처 제한 30초 · 평소 6~7초). 지금 띄우면 메뉴가 비어 실패하므로 띄우지 않음 · DB 부하가 풀린 뒤 다시 실행 ({str(e)[:60]})'
        finally:
            try: c.close()
            except Exception: pass
    except Exception:
        return ''


def is_timeout(reason):
    """menu_slow 사유가 시간 초과인가. 0행 사유와 바로 끝난 SP 오류(권한, 연결)는 아님"""
    m = re.search(r'메뉴 목록 SP 가 (\d+)초 안에 끝나지 않음', reason or '')
    return bool(m) and (int(m.group(1)) >= 24 or 'HYT00' in reason)


def menu_check(slow=None, warm=None, live=None, reg=None):
    """메뉴 목록 SP 를 재고, 시간 초과면 asis_live_run.warm_menu 로 캐시를 데운 뒤 1회 더 잰다(2026-12-01, VMO 20261130183018_SELF).
    종전에는 데우기(asis_live_run.start_session)보다 이 측정이 먼저 rc 3 으로 끝나 식은 캐시에서 기본 실측이 안 됨(SCP0005 11-27 12:22:14).
    인자는 자체 시험용 함수 주입. 반환은 menu_slow 와 같음"""
    slow = slow or menu_slow
    why = slow()
    if not is_timeout(why): return why
    if warm is None or live is None:
        try:
            p = P('tools', 'AsisLive')
            if p not in sys.path: sys.path.append(p)
            import asis_live_run
            warm = warm or asis_live_run.warm_menu; live = live or asis_live_run.live_user
        except Exception as e:
            print(f'[asis_live_auto] 메뉴 데우기를 부르지 못함: {e}', flush=True); return why
    u = live(); r = (reg or reg_user)()
    print(f'[asis_live_auto] 메뉴 목록 SP 시간 초과, 데우기 시작(계정 {u}, 최대 600초)', flush=True)
    sec, n = warm(u)
    print(f'[asis_live_auto] 메뉴 데우기 {sec}초, {n}행(계정 {u})' if sec is not None else f'[asis_live_auto] 메뉴 데우기 실패: {n}', flush=True)
    why = slow()
    if is_timeout(why) and r and r.lower() != u.lower(): why += f' · 잰 계정 {r}, 데운 계정 {u}'
    return why


def selftest():
    """DB, 레지스트리를 쓰지 않고 함수 주입으로 menu_check 를 확인"""
    to = "AS-IS DB 응답 지연 — 메뉴 목록 SP 가 25초 안에 끝나지 않음(런처 제한 30초) (('HYT00', 'Query timeout expired'))"
    zero = '메뉴 목록 SP 가 0행(계정 a · 그룹 ADMIN) — 런처 메뉴가 비어 화면을 열 수 없음'
    err = 'AS-IS DB 응답 지연 — 메뉴 목록 SP 가 0초 안에 끝나지 않음(런처 제한 30초) (EXECUTE permission denied)'
    bad = []

    def case(name, seq, want, warms, wres=(46.38, 255), reg='a'):
        it = iter(seq); calls = {'slow': 0, 'warm': []}

        def slow(): calls['slow'] += 1; return next(it)

        def warm(u): calls['warm'].append(u); return wres
        got = menu_check(slow, warm, lambda: 'a', lambda: reg)
        ok = got == want and calls['warm'] == ['a'] * warms and calls['slow'] == len(seq)
        print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else f' got={got!r} calls={calls}'), flush=True)
        if not ok: bad.append(name)
    case('첫 측정 정상 = 데우지 않음', [''], '', 0)
    case('시간 초과 → 데우기 1회 → 정상', [to, ''], '', 1)
    case('시간 초과 → 데우기 1회 → 또 시간 초과 = 종전 문구', [to, to], to, 1)
    case('0행 사유 = 데우지 않음', [zero], zero, 0)
    case('바로 끝난 SP 오류 = 데우지 않음', [err], err, 0)
    case('데운 뒤 0행 = 0행 사유', [to, zero], zero, 1)
    case('데우기 실패 → 또 시간 초과 = 종전 문구', [to, to], to, 1, (None, 'OperationalError: x'))
    case('계정이 다르면 사유에 두 계정', [to, to], to + ' · 잰 계정 b, 데운 계정 a', 1, reg='b')

    # 종료코드: 런처를 띄우지 않고 main() 의 실행 결과만 바꿔 끼움(없는 화면ID 라 되살릴 latest.json 이 없음)
    def exit_case(name, run, want, argv=('ZZSELFTEST', '--mode', 'always'), slow='', iis=True):
        g = globals(); old = {k: g[k] for k in ('client_url', 'menu_check', 'ensure_iis')}; oc, oa = subprocess.call, sys.argv
        try:
            g['client_url'] = lambda: (BASE_URL, 'x'); g['menu_check'] = lambda: slow; g['ensure_iis'] = lambda: (iis, 'x')
            subprocess.call = run; sys.argv = ['asis_live_auto.py', *argv]; got = main()
        finally:
            g.update(old); subprocess.call, sys.argv = oc, oa
        ok = got == want; print(('PASS ' if ok else 'FAIL ') + f'종료코드 {name} = {got}' + ('' if ok else f' (기대 {want})'), flush=True)
        if not ok: bad.append(name)

    def boom(ex):
        def f(*_a, **_k): raise ex
        return f
    exit_case('건너뜀(--mode off)', boom(AssertionError()), 3, ('ZZSELFTEST', '--mode', 'off'))
    exit_case('대상 아님(FP)', boom(AssertionError()), 3, ('FP00001', '--mode', 'always'))
    exit_case('메뉴 응답 지연', boom(AssertionError()), 3, slow='x')
    exit_case('IIS 미기동', boom(AssertionError()), 3, iis=False)
    for r, want in ((3, 3), (5, 3), (2, RC_RUN_FAIL), (1, RC_RUN_FAIL)): exit_case(f'asis_live_run {r}', lambda *_a, _r=r, **_k: _r, want)
    exit_case('25분 초과', boom(subprocess.TimeoutExpired('x', 1500)), RC_TIMEOUT)
    exit_case('시작 실패', boom(OSError('x')), RC_RUN_FAIL)
    print('ALL PASS' if not bad else f'FAIL {len(bad)}건', flush=True)
    return 0 if not bad else 1


def ensure_iis(wait=90):
    if port_open(PORT): return True, f'IIS Express {PORT} 이미 기동 중(건드리지 않음)'
    cmd = P('tools', 'AsisLocal', 'asis_iis.cmd')
    if not os.path.isfile(cmd): return False, f'IIS 기동 스크립트 없음: {cmd}'
    log = P('.vibe', 'logs', 'asis_iis_%s.log' % dt.datetime.now().strftime('%Y%m%d_%H%M%S')); os.makedirs(os.path.dirname(log), exist_ok=True)
    fo = open(log, 'ab')
    subprocess.Popen(['cmd', '/c', cmd], cwd=os.path.dirname(cmd), stdin=subprocess.PIPE, stdout=fo, stderr=fo, creationflags=0x00000008 | 0x00000200)  # DETACHED_PROCESS | NEW_PROCESS_GROUP — CheckList 가 끝나도 서버는 남는다
    print(f'[IIS] IIS Express 기동 — 포트 {PORT} 대기(최대 {wait}초) · 로그 {os.path.relpath(log, ROOT)}', flush=True)
    t0 = time.time()
    while time.time() - t0 < wait:
        if port_open(PORT): return True, f'IIS Express 를 새로 기동({int(time.time() - t0)}초) — CheckList 가 끝나도 끄지 않음'
        time.sleep(2)
    return False, f'IIS Express 가 {wait}초 안에 {PORT} 포트를 열지 못함 — 로그 {os.path.relpath(log, ROOT)}'


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('id', nargs='?'); ap.add_argument('--selftest', action='store_true', help='함수 주입 자체 시험(DB, 런처를 쓰지 않음)'); ap.add_argument('--mode', default=os.environ.get('VERIFY_ASIS_LIVE', 'auto'), choices=['auto', 'always', 'off'])
    ap.add_argument('--max-age-hours', type=float, default=float(os.environ.get('VERIFY_ASIS_LIVE_MAX_AGE_H', '24'))); ap.add_argument('--dry', action='store_true', help='실제로 띄우지 않고 무엇을 할지만 출력')
    a = ap.parse_args()
    if a.selftest: return selftest()
    if not a.id: ap.error('the following arguments are required: id')
    mid = a.id.upper()
    if a.mode == 'off': print(f'[asis_live_auto] {mid}: 건너뜀(--mode off)'); return 3
    why = excluded(mid)
    if why: print(f'[asis_live_auto] {mid}: 대상 아님 — {why}'); return 3
    if a.mode == 'auto':
        rd, info = latest_ok(mid, a.max_age_hours)
        if rd: print(f'[asis_live_auto] {mid}: 최근 실측 사용({info}) — 런처를 다시 띄우지 않음 · {os.path.relpath(rd, ROOT)}'); return 0
        print(f'[asis_live_auto] {mid}: 새로 실측 — {info}')
    url, cf = client_url()
    if (url or '').strip().rstrip('/').lower() != BASE_URL.rstrip('/'):
        print(f"[asis_live_auto] {mid}: 미측정 — 런처 접속 주소가 {url or '(없음)'} 입니다(기대 {BASE_URL}). 재빌드하면 원본 서버 주소로 되돌아갑니다 → {cf} 를 고친 뒤 다시 실행"); return 3
    slow = menu_check()
    if slow:
        print(f'[asis_live_auto] {mid}: 미측정 — {slow}'); return 0 if (a.mode == 'always' and latest_ok(mid, 10 ** 6)[0]) else 3
    if a.dry: print(f"[asis_live_auto] {mid}: (dry) IIS {'기동 중' if port_open(PORT) else '기동 필요'} · 다음 = asis_live_run.py {mid}"); return 0
    ok, msg = ensure_iis(); print(f'[asis_live_auto] {mid}: {msg}', flush=True)
    if not ok: return 3
    cmd = [sys.executable, P('tools', 'AsisLive', 'asis_live_run.py'), mid]
    print('$ ' + ' '.join(cmd), flush=True)
    # 새 실측이 실패하면 직전의 정상 실측(latest.json)을 되살린다 — 실패한 실행이 latest 를 덮어 정상 기록을 못 쓰게 되는 것을 막는다(11-13 14:33 SCP0104 에서 실제로 발생)
    lp = P('Doc', 'asislive', mid, 'latest.json'); prev = None
    try:
        prev = open(lp, encoding='utf-8').read()
        if json.loads(prev).get('status') != 'OK': prev = None
    except Exception: prev = None
    try: rc = subprocess.call(cmd, cwd=ROOT, timeout=1500)
    except subprocess.TimeoutExpired: rc = -1; print(f'[asis_live_auto] {mid}: 미측정 — AS-IS 실측이 25분 안에 끝나지 않음')
    except OSError as e: rc = 1; print(f'[asis_live_auto] {mid}: 미측정 — AS-IS 실측을 시작하지 못함: {e}')
    if rc != 0 and prev:
        try:
            open(lp, 'w', encoding='utf-8').write(prev); print(f"[asis_live_auto] {mid}: 새 실측이 실패해 직전 정상 실측을 계속 씁니다({json.loads(prev).get('run_dir')})"); return 0
        except Exception: pass
    if rc == -1: return RC_TIMEOUT
    if rc == 0:
        try:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import asis_fp; asis_fp.record(mid, 'basic', 'asis_live_run')
        except Exception as _e: print(f'[asis_live_auto] {mid}: 원장 지문 기록 실패 {_e}')
    print(f"[asis_live_auto] {mid}: asis_live_run 종료코드 {rc} — {({0: '정상', 2: '화면 열기·조회 실패', 3: '미측정(환경 미비·잠금 대기 초과·증거 일부 없음)', 5: '로컬 서버 미기동'}).get(rc, '확인 필요')}")
    return 0 if rc == 0 else (3 if rc in RUN_RC_UNMEASURED else RC_RUN_FAIL)


if __name__ == '__main__':
    sys.exit(main())
