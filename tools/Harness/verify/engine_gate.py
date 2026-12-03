# -*- coding: utf-8 -*-
"""검사기 보완 구간 보호 (2026-11-20 CheckList 한 번 실행 구조 2.4)
   체인의 '검증 보완(Claude)' 단계 앞뒤에서 부른다. 공용 검사기(스펙 · tools/E2E/lib · tools/Harness/verify)를 고치는 구간을 화면끼리 겹치지 않게 하고,
   고친 뒤 엔진 게이트(engine_selfcheck.py)를 통과하지 못하면 고친 파일을 보완 전으로 되돌린다.

  python tools/Harness/verify/engine_gate.py <MENU_ID> --mark     잠금 획득(다른 화면이 보완 중이면 대기) + 검사기 파일 사본·지문 보관
  python tools/Harness/verify/engine_gate.py <MENU_ID> --check    바뀐 파일 확인 → 게이트 → 실패면 되돌림 → 변경 기록 → 잠금 해제
  python tools/Harness/verify/engine_gate.py --selftest

  잠금 Doc/verify/_engine_fix.lock {screen, at, pid}. 주인이 같은 화면이면 다시 잡는다. STALE_MIN(90분: Claude 단계 상한 60분 + 여유) 넘은 잠금은 버려진 것으로 보고 넘겨받는다
       새 잠금 = 배타 생성(O_CREAT|O_EXCL) · 다시 잡기, 넘겨받기 = 임시 이름 os.replace 뒤 다시 읽어 자기 것인지 확인 · 읽기 오류 = 다시 읽고 계속 오류면 파일 시각으로 STALE_MIN 판단
       읽기, 판단, 쓰기, 해제는 OS 파일 잠금(.vibe/orch/snap/_engine_fix.guard) 안에서 한 프로세스씩 한다. 프로세스가 끝나면 OS 가 푼다. 파일은 지우지 않는다(2026-12-02 20261201220609_INC)
  사본 .vibe/orch/snap/engine_<ID>/  (manifest.json = 경로별 해시)
  기록 Doc/verify/_engine_changes.jsonl  {at, screen, files[], gate('ok'|'reverted'|'none'), why}
  결과 Doc/verify/<ID>/engine_gate.json  {at, screen, changed, passed(gate ok=1), reverted(gate reverted=1), files} --check 마다 덮어씀(변경 없음 = changed 0, passed 0)
       다른 화면은 다음 실행의 소스 기준선(source_snap.py 의 lib·시험 지문)이 이 변경을 감지해 영향 규칙을 다시 잰다
  종료코드 0 = 진행(변경 없음 · 게이트 통과 · 되돌림 모두 0. 되돌렸으면 [WARN] 줄) · 3 = --check 인데 사본 없음
"""
import contextlib, datetime, glob, hashlib, json, os, shutil, subprocess, sys, threading, time

# 2026-11-26 개선안 20261125123145_REVIEW: 잠금 대기를 orch 대기 기록(wait.start·wait.end, kind 'enginefix')으로 남긴다. 기록 실패·모듈 없음은 진행을 멈추지 않는다
try:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import orch_event as _oev
except Exception:
    _oev = None


def oev(type_, **fields):
    try:
        if _oev:
            _oev.emit(type_, **fields)
    except Exception:
        pass

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
STALE_MIN = 90
PATTERNS = (('Doc', 'e2e', 'specs', '_*.spec.ts'), ('Doc', 'e2e', 'specs', 'eg_*.ts'), ('tools', 'E2E', 'lib', '*.ts'), ('tools', 'E2E', 'fixtures', '*.ts'),
            ('tools', 'Harness', 'verify', '*.py'), ('tools', 'Harness', 'verify', '*.csv'), ('tools', 'Harness', 'rules', '*.csv'))


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def fhash(p):
    try:
        return hashlib.sha1(open(p, 'rb').read()).hexdigest()
    except OSError:
        return ''


def tracked(root=None):
    root = root or ROOT; out = {}
    for pat in PATTERNS:
        for p in glob.glob(os.path.join(root, *pat)):
            if os.path.isfile(p):
                out[os.path.relpath(p, root).replace('\\', '/')] = fhash(p)
    return out


def lock_path(root=None):
    return os.path.join(root or ROOT, 'Doc', 'verify', '_engine_fix.lock')


@contextlib.contextmanager
def guard(root=None, limit=10.0):
    """잠금 파일을 읽고 바꾸는 짧은 구간의 OS 파일 잠금. yield = 잡음 여부(limit 초 안에 못 잡으면 False)"""
    gp = os.path.join(root or ROOT, '.vibe', 'orch', 'snap', '_engine_fix.guard'); os.makedirs(os.path.dirname(gp), exist_ok=True)
    fd = os.open(gp, os.O_RDWR | os.O_CREAT); got = False; t0 = time.time()
    try:
        while True:
            try:
                os.lseek(fd, 0, os.SEEK_SET)
                if os.name == 'nt':
                    import msvcrt
                    msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
                else:
                    import fcntl
                    fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
                got = True
                break
            except OSError:
                if time.time() - t0 > limit:
                    break
                time.sleep(0.02)
        yield got
    finally:
        if got and os.name == 'nt':
            os.lseek(fd, 0, os.SEEK_SET); msvcrt.locking(fd, msvcrt.LK_UNLCK, 1)
        os.close(fd)   # flock 은 닫을 때 풀린다


def read_lock(lp):
    """잠금 내용. 파일 없음 = None. 쓰는 중이거나 깨져 읽지 못하면 5번 다시 읽고, 계속 오류면 파일 시각을 ts 로 쓴다(빈 잠금으로 보지 않음)"""
    for i in range(5):
        try:
            with open(lp, encoding='utf-8') as fh:
                cur = json.load(fh)
            if isinstance(cur, dict) and cur.get('screen'):
                float(cur.get('ts') or 0)
                return cur
        except FileNotFoundError:
            return None
        except (OSError, ValueError, TypeError):
            pass
        time.sleep(0.1)
    try:
        ts = os.path.getmtime(lp)
    except FileNotFoundError:
        return None
    return {'screen': '(읽지 못한 잠금)', 'at': datetime.datetime.fromtimestamp(ts).strftime('%Y-%m-%d %H:%M:%S'), 'ts': ts}


def retry_denied(fn, tries=20):
    """다른 프로세스가 파일을 읽는 동안의 PermissionError(Windows)만 0.05초 간격으로 다시 시도. 계속 막히면 오류를 그대로 올림"""
    for i in range(tries):
        try:
            return fn()
        except PermissionError:
            if i == tries - 1:
                raise
            time.sleep(0.05)


def put_lock(lp, mid, fresh):
    """잠금 쓰기. fresh = 배타 생성(이미 있으면 False), 아니면 임시 이름 → os.replace → 다시 읽어 자기 것(화면, pid, 시각)인지 확인"""
    body = {'screen': mid, 'at': now(), 'ts': time.time(), 'pid': os.getpid()}; data = json.dumps(body, ensure_ascii=False).encode('utf-8')
    if fresh:
        try:
            fd = retry_denied(lambda: os.open(lp, os.O_CREAT | os.O_EXCL | os.O_WRONLY | getattr(os, 'O_BINARY', 0)))
        except FileExistsError:
            return False
        with os.fdopen(fd, 'wb') as fh:
            fh.write(data)
        return True
    tmp = f'{lp}.{os.getpid()}.{threading.get_ident()}.tmp'
    try:
        with open(tmp, 'wb') as fh:
            fh.write(data)
        retry_denied(lambda: os.replace(tmp, lp))
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    return read_lock(lp) == body


def try_lock(mid, lp, root=None, say=print):
    """한 번 시도. 반환 = (잡음 여부, 지금 잠금). guard 안에서 읽기 → 판단 → 쓰기를 이어 한다"""
    with guard(root) as got:
        cur = read_lock(lp)
        if not got:
            return False, cur
        stale = cur and (time.time() - float(cur.get('ts') or 0)) > STALE_MIN * 60
        if cur is None:
            done = put_lock(lp, mid, True)
        elif cur.get('screen') == mid or stale:
            done = put_lock(lp, mid, False)
        else:
            done = False
        if done and stale and cur.get('screen') != mid:
            say(f"[INFO] 검사기 보완 잠금 넘겨받음: {cur.get('screen')} 가 {cur.get('at')} 에 잡고 {STALE_MIN}분 넘게 풀지 않음", flush=True)
        return done, cur if done else read_lock(lp)


def acquire(mid, root=None, wait_sec=None, say=print, sleep=time.sleep, emit=None):
    """잠금 획득. 반환 = 기다린 초. wait_sec 를 넘기면 그대로 넘겨받지 않고 계속 기다린다(None = 끝없이, 시험용 한도만)
       처음 기다릴 때 wait.start(kind enginefix, screen, blocker), 잡거나 포기할 때 wait.end(sec_wait, gave_up) 기록"""
    lp = lock_path(root); os.makedirs(os.path.dirname(lp), exist_ok=True); t0 = time.time(); told = 0
    emit = emit or oev; waiting = False
    while True:
        done, cur = try_lock(mid, lp, root, say)
        if done:
            if waiting:
                emit('wait.end', kind='enginefix', screen=mid, sec_wait=int(time.time() - t0), gave_up=False)
            return int(time.time() - t0)
        cur = cur or {}
        if not waiting:
            waiting = True
            emit('wait.start', kind='enginefix', screen=mid, blocker=cur.get('screen'), why=f"검사기 보완 순서 대기({cur.get('screen')} {cur.get('at')} 부터)")
        if time.time() - told > 60:
            say(f"[WAIT] 검사기 보완 순서 대기: {cur.get('screen')} 가 {cur.get('at')} 부터 보완 중(공용 검사기 파일을 한 화면씩 고침)", flush=True); told = time.time()
        if wait_sec is not None and time.time() - t0 > wait_sec:
            emit('wait.end', kind='enginefix', screen=mid, sec_wait=int(time.time() - t0), gave_up=True)
            return -1
        sleep(5)


def release(mid, root=None):
    lp = lock_path(root)
    with guard(root):   # 읽기와 삭제 사이에 다른 화면이 넘겨받은 잠금을 지우지 않게 한다
        try:
            if (read_lock(lp) or {}).get('screen') == mid:
                retry_denied(lambda: os.remove(lp))
        except OSError:
            pass


def snap_dir(mid, root=None):
    return os.path.join(root or ROOT, '.vibe', 'orch', 'snap', f'engine_{mid}')


def mark(mid, root=None):
    root = root or ROOT; sd = snap_dir(mid, root)
    shutil.rmtree(sd, ignore_errors=True); os.makedirs(sd, exist_ok=True)
    man = tracked(root)
    for rel in man:
        dst = os.path.join(sd, rel); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(os.path.join(root, rel), dst)
    json.dump({'at': now(), 'files': man}, open(os.path.join(sd, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    return len(man)


def changed(mid, root=None):
    """(바뀐 파일, 새 파일, 지워진 파일) — 사본 없으면 None"""
    root = root or ROOT
    try:
        man = json.load(open(os.path.join(snap_dir(mid, root), 'manifest.json'), encoding='utf-8'))['files']
    except (OSError, ValueError, KeyError):
        return None
    cur = tracked(root)
    return (sorted(k for k in cur if k in man and cur[k] != man[k]), sorted(k for k in cur if k not in man), sorted(k for k in man if k not in cur))


def restore(mid, mod, new, gone, root=None):
    root = root or ROOT; sd = snap_dir(mid, root)
    for rel in mod + gone:
        os.makedirs(os.path.dirname(os.path.join(root, rel)), exist_ok=True); shutil.copy2(os.path.join(sd, rel), os.path.join(root, rel))
    for rel in new:   # 보완이 새로 만든 파일은 지우지 않고 이름을 바꿔 남긴다(되돌린 근거 확인용)
        try:
            os.replace(os.path.join(root, rel), os.path.join(root, rel) + '.reverted')
        except OSError:
            pass


def log_change(rec, root=None):
    p = os.path.join(root or ROOT, 'Doc', 'verify', '_engine_changes.jsonl')
    with open(p, 'a', encoding='utf-8') as fh:
        fh.write(json.dumps(rec, ensure_ascii=False) + '\n')


def check(mid, root=None, gate=None):
    """gate() → (rc, 출력 끝). 반환 = 기록 dict"""
    root = root or ROOT; ch = changed(mid, root)
    if ch is None:
        return None
    mod, new, gone = ch; files = mod + new + gone
    rec = {'at': now(), 'screen': mid, 'files': files, 'gate': 'none', 'why': ''}
    if files:
        rc, tail = (gate or run_gate)()
        if rc == 0:
            rec['gate'] = 'ok'
        else:
            restore(mid, mod, new, gone, root); rec['gate'] = 'reverted'; rec['why'] = f'engine_selfcheck rc {rc}: ' + tail[-600:]
        log_change(rec, root)
    write_result(rec, root)
    release(mid, root)
    return rec


def result_path(mid, root=None):
    return os.path.join(root or ROOT, 'Doc', 'verify', mid, 'engine_gate.json')


def write_result(rec, root=None):
    """화면별 게이트 결과(Doc/verify/<ID>/engine_gate.json)를 매번 덮어씀. 체인 조건 ifJsonGt(key passed) 입력"""
    p = result_path(rec['screen'], root); os.makedirs(os.path.dirname(p), exist_ok=True)
    out = {'at': rec['at'], 'screen': rec['screen'], 'changed': len(rec['files']), 'passed': 1 if rec['gate'] == 'ok' else 0,
           'reverted': 1 if rec['gate'] == 'reverted' else 0, 'files': rec['files']}
    json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False)


def run_gate():
    r = subprocess.run([sys.executable, os.path.join(HERE, 'engine_selfcheck.py')], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')
    return r.returncode, (r.stdout or '') + (r.stderr or '')


def selftest():
    import tempfile
    ok = True

    def chk(name, cond, extra=''):
        nonlocal ok
        print(('PASS ' if cond else 'FAIL ') + name + (' ' + str(extra) if extra and not cond else '')); ok = ok and bool(cond)
    root = tempfile.mkdtemp(prefix='egate-')
    orch_d = os.path.join(root, '_orch'); prev_orch = os.environ.get('VIBE_ORCH_DIR'); os.environ['VIBE_ORCH_DIR'] = orch_d   # 시험 대기 기록은 임시 폴더에만 씀

    def W(rel, s):
        p = os.path.join(root, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s); return p
    W('tools/E2E/lib/probe.ts', 'a'); W('tools/Harness/verify/judge.py', 'b'); W('Doc/e2e/specs/_verify.spec.ts', 'c'); os.makedirs(os.path.join(root, 'Doc', 'verify'), exist_ok=True)
    msgs = []
    chk('잠금 획득(대기 0)', acquire('SCP0001', root, say=lambda *a, **k: msgs.append(a[0])) == 0)
    chk('다른 화면은 대기(한도 안에 못 잡음)', acquire('SCP0002', root, wait_sec=0, say=lambda *a, **k: msgs.append(a[0]), sleep=lambda s: None) == -1 and any('[WAIT]' in m for m in msgs))
    ef = os.path.join(orch_d, 'events.jsonl')
    ev = [json.loads(l) for l in open(ef, encoding='utf-8')] if os.path.exists(ef) else []
    chk('대기 기록 wait.start·wait.end(kind enginefix, blocker SCP0001, gave_up)', [(e.get('type'), e.get('kind')) for e in ev] == [('wait.start', 'enginefix'), ('wait.end', 'enginefix')]
        and ev[0].get('blocker') == 'SCP0001' and ev[1].get('gave_up') is True, ev)
    chk('같은 화면은 다시 잡음', acquire('SCP0001', root, say=lambda *a, **k: None) == 0)
    n = mark('SCP0001', root); chk('사본 3개', n == 3)
    chk('변경 없음', changed('SCP0001', root) == ([], [], []))
    r = check('SCP0001', root, gate=lambda: (1, 'x')); chk('변경 없으면 게이트 안 돌림 · 잠금 해제', r['gate'] == 'none' and not os.path.exists(lock_path(root)))
    acquire('SCP0001', root, say=lambda *a, **k: None); mark('SCP0001', root)
    W('tools/E2E/lib/probe.ts', 'a2'); W('tools/E2E/lib/newprobe.ts', 'n')
    chk('바뀐 파일 · 새 파일 감지', changed('SCP0001', root) == (['tools/E2E/lib/probe.ts'], ['tools/E2E/lib/newprobe.ts'], []))
    r = check('SCP0001', root, gate=lambda: (0, 'ok')); chk('게이트 통과 = 유지 · 기록', r['gate'] == 'ok' and open(os.path.join(root, 'tools/E2E/lib/probe.ts')).read() == 'a2')
    j = json.load(open(result_path('SCP0001', root), encoding='utf-8'))
    chk('JSON 기록 통과(passed 1)', j['passed'] == 1 and j['reverted'] == 0 and j['changed'] == 2, j)
    acquire('SCP0001', root, say=lambda *a, **k: None); mark('SCP0001', root)
    W('tools/E2E/lib/probe.ts', 'broken'); W('tools/Harness/verify/x.py', 'new')
    r = check('SCP0001', root, gate=lambda: (2, 'PY_UNDEF'))
    chk('게이트 실패 = 되돌림', r['gate'] == 'reverted' and open(os.path.join(root, 'tools/E2E/lib/probe.ts')).read() == 'a2' and 'PY_UNDEF' in r['why'])
    j = json.load(open(result_path('SCP0001', root), encoding='utf-8'))
    chk('JSON 기록 되돌림(reverted 1, passed 0)', j['reverted'] == 1 and j['passed'] == 0 and j['changed'] == 2, j)
    chk('새 파일은 .reverted 로 남김', os.path.exists(os.path.join(root, 'tools/Harness/verify/x.py.reverted')) and not os.path.exists(os.path.join(root, 'tools/Harness/verify/x.py')))
    lines = [json.loads(l) for l in open(os.path.join(root, 'Doc', 'verify', '_engine_changes.jsonl'), encoding='utf-8')]
    chk('변경 기록 2줄(ok, reverted)', [x['gate'] for x in lines] == ['ok', 'reverted'])
    json.dump({'screen': 'SSP0009', 'at': 'old', 'ts': time.time() - (STALE_MIN + 1) * 60}, open(lock_path(root), 'w', encoding='utf-8'))
    chk('오래된 잠금은 넘겨받음', acquire('SCP0002', root, wait_sec=0, say=lambda *a, **k: None, sleep=lambda s: None) == 0)
    # 동시 획득(2026-12-02 20261201220609_INC): 읽기 뒤 0.3초를 벌려 읽기와 쓰기 사이에 다른 화면이 끼어들 틈을 만든다
    quiet = dict(say=lambda *a, **k: None, sleep=lambda s: time.sleep(0.02)); lp = lock_path(root); real_read = read_lock

    def slow_read(p):
        cur = real_read(p); time.sleep(0.3); return cur

    def race(setup):
        if os.path.exists(lp): os.remove(lp)
        setup(); out = {}; bar = threading.Barrier(2)

        def run(m):
            bar.wait()
            try:
                out[m] = acquire(m, root, wait_sec=0, **quiet)
            except Exception as e:
                out[m] = repr(e)
        globals()['read_lock'] = slow_read
        try:
            ts = [threading.Thread(target=run, args=(m,)) for m in ('SCP0001', 'SCP0002')]
            for t in ts: t.start()
            for t in ts: t.join()
        finally:
            globals()['read_lock'] = real_read
        win = [m for m, v in out.items() if isinstance(v, int) and v >= 0]
        return len(win) == 1 and len(out) == 2 and -1 in out.values() and (real_read(lp) or {}).get('screen') == win[0], out

    def old_lock():
        with open(lp, 'w', encoding='utf-8') as fh:
            json.dump({'screen': 'SSP0009', 'at': 'old', 'ts': time.time() - (STALE_MIN + 1) * 60}, fh)
    got, out = race(lambda: None); chk('동시 획득 2개 중 1개만 성공', got, out)
    got, out = race(old_lock); chk('90분 넘은 잠금을 2개가 동시에 넘겨받을 때 1개만 성공', got, out)
    if os.path.exists(lp): os.remove(lp)
    chk('배타 생성은 이미 있는 잠금을 덮지 않음', put_lock(lp, 'SCP0001', True) and not put_lock(lp, 'SCP0002', True) and real_read(lp)['screen'] == 'SCP0001')
    open(lp, 'w').close()
    chk('쓰는 중 파일은 빈 잠금으로 보지 않음', acquire('SCP0002', root, wait_sec=0, **quiet) == -1 and os.path.getsize(lp) == 0)
    release('SCP0002', root); chk('읽지 못한 잠금은 해제가 지우지 않음', os.path.exists(lp))
    tm = threading.Timer(0.2, lambda: W('Doc/verify/_engine_fix.lock', json.dumps({'screen': 'SSP0009', 'at': 'x', 'ts': time.time()}))); tm.start()
    cur = real_read(lp); tm.join(); chk('쓰는 중 파일은 다시 읽어 내용을 얻음', (cur or {}).get('screen') == 'SSP0009', cur)
    open(lp, 'w').close(); old = time.time() - (STALE_MIN + 1) * 60; os.utime(lp, (old, old))
    chk('읽지 못한 잠금은 파일 시각 90분 넘으면 넘겨받음', acquire('SCP0002', root, wait_sec=0, **quiet) == 0 and real_read(lp).get('pid') == os.getpid())
    chk('임시 파일 안 남음', not glob.glob(lp + '.*'))
    chk('사본 없는 화면 check = None', check('NONE0001', root) is None)
    if prev_orch is None: os.environ.pop('VIBE_ORCH_DIR', None)
    else: os.environ['VIBE_ORCH_DIR'] = prev_orch
    shutil.rmtree(root, ignore_errors=True)
    print('SELFTEST ' + ('OK' if ok else 'FAIL')); return 0 if ok else 1


def main():
    if '--selftest' in sys.argv:
        return selftest()
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        print(__doc__); return 2
    mid = args[0].upper()
    if '--mark' in sys.argv:
        w = acquire(mid); n = mark(mid)
        print(f'[OK] 검사기 보완 구간 시작: 잠금 획득(대기 {w}초) · 검사기 파일 {n}개 사본 보관(.vibe/orch/snap/engine_{mid})', flush=True); return 0
    if '--check' in sys.argv:
        r = check(mid)
        if r is None:
            print(f'[FAIL] 사본 없음(.vibe/orch/snap/engine_{mid}) — --mark 를 먼저 실행'); release(mid); return 3
        if not r['files']:
            print('[INFO] 검사기 파일 변경 없음(보완 단계가 검사기를 고치지 않음)', flush=True)
        elif r['gate'] == 'ok':
            print(f"[OK] 검사기 변경 {len(r['files'])}개 · 엔진 게이트 통과: " + ', '.join(r['files'][:8]), flush=True)
        else:
            print(f"[WARN] 엔진 게이트 실패 → 검사기 변경 {len(r['files'])}개를 보완 전으로 되돌림: " + ', '.join(r['files'][:8]) + ' · ' + r['why'][-300:], flush=True)
        return 0
    print(__doc__); return 2


if __name__ == '__main__':
    sys.exit(main())
