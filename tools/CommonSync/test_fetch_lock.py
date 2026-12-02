# -*- coding: utf-8 -*-
"""공통 소스 받기 잠금 시험(2026-12-02 개선안 20261202043219_VISION_2)

임시 git 저장소 2개(원격 역할 origin, 로컬 역할 local)로 아래를 확인한다.
  1) 동시 fetch 3개(별도 프로세스) → 3개 rc 0, refs/remotes/common/main = 원격 최신, 잠금 파일 남지 않음
  2) 잠금 충돌 문구 재현(refs/remotes/common/main.lock 선점) + 로컬 ref 가 원격 최신과 같음 → 다시 받지 않고 rc 0
  3) 잠금 충돌 + 로컬 ref 가 원격 최신과 다름 → 1회 다시 받아 rc 0, ref = 원격 최신
  4) 주인 프로세스 없는 잠금 파일 → 해제 후 획득. 주인이 살아 있으면 대기 후 시간 초과
  5) 그 밖의 실패(없는 저장소 주소) → common_sync.py 종료 코드 2 유지
실행: python tools/CommonSync/test_fetch_lock.py   (합격 = 마지막 줄 'PASS n/n', 종료 코드 0)
"""
import json, os, shutil, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, 'common_sync.py')


def g(cwd, *args):
    r = subprocess.run(['git', *args], cwd=cwd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0:
        raise RuntimeError(f'git {" ".join(args)} 실패: {r.stderr.strip()}')
    return r.stdout.strip()


def commit(repo, name, body):
    with open(os.path.join(repo, name), 'w', encoding='utf-8') as f:
        f.write(body)
    g(repo, 'add', name)
    g(repo, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', name)
    return g(repo, 'rev-parse', 'HEAD')


def child(local, url, lock):
    os.environ['COMMON_SYNC_FETCH_LOCK'] = lock
    sys.path.insert(0, HERE)
    import common_sync as cs
    git = cs.Git(local)
    rc = cs.fetch_locked(git, [], url, 'main', 'common', lock=lock)
    sys.exit(rc)


def main():
    tmp = tempfile.mkdtemp(prefix='fetchlock_')
    lock = os.path.join(tmp, 'lockdir', '_fetch.lock')
    os.environ['COMMON_SYNC_FETCH_LOCK'] = lock
    sys.path.insert(0, HERE)
    import common_sync as cs
    res = []

    def check(name, ok, detail=''):
        res.append(ok)
        print(f'{"PASS" if ok else "FAIL"} {name}{" · " + detail if detail else ""}', flush=True)

    try:
        origin = os.path.join(tmp, 'origin'); local = os.path.join(tmp, 'local')
        os.makedirs(origin); os.makedirs(local)
        g(origin, 'init', '-q', '-b', 'main')
        c1 = commit(origin, 'a.txt', '1')
        g(local, 'init', '-q', '-b', 'main')
        url = origin.replace('\\', '/')
        ref = 'refs/remotes/common/main'

        # 1) 동시 fetch 3개
        c2 = commit(origin, 'b.txt', '2')
        ps = [subprocess.Popen([sys.executable, '-u', os.path.abspath(__file__), '--child', local, url, lock],
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT) for _ in range(3)]
        outs = [p.communicate(timeout=120)[0].decode('utf-8', 'replace') for p in ps]
        rcs = [p.returncode for p in ps]
        got = g(local, 'rev-parse', ref)
        check('1 동시 fetch 3개', rcs == [0, 0, 0] and got == c2 and not os.path.exists(lock),
              f'rc {rcs} · ref {got[:9]} = 원격 {c2[:9]} · 잠금 파일 남음 {os.path.exists(lock)}')
        if rcs != [0, 0, 0]:
            print('\n'.join(outs))

        # 2) 잠금 충돌 문구 재현 + ref = 원격 최신 → 다시 받지 않음
        reflock = os.path.join(local, '.git', 'refs', 'remotes', 'common', 'main.lock')
        open(reflock, 'w').close()

        class CountGit(cs.Git):
            def __init__(self, cwd, drop=None, set_to=None):
                super().__init__(cwd); self.fetches = 0; self.drop = drop; self.set_to = set_to; self.outs = []
            def run(self, *args, check=True, inp=None):
                r = super().run(*args, check=check, inp=inp)
                if 'fetch' in args:
                    self.fetches += 1; self.outs.append((r.stdout + r.stderr).decode('utf-8', 'replace'))
                    if self.drop and os.path.exists(self.drop):
                        os.remove(self.drop)  # 다른 프로세스가 받기를 끝낸 상황
                        if self.set_to:  # 그 프로세스가 ref 를 원격 최신으로 바꿔 둠
                            g(self.cwd, 'update-ref', ref, self.set_to)
                return r

        c2b = commit(origin, 'b2.txt', '2b')
        cg = CountGit(local, drop=reflock, set_to=c2b)
        rc = cs.fetch_locked(cg, [], url, 'main', 'common', lock=lock)
        check('2 잠금 충돌 + ref 같음', rc == 0 and cg.fetches == 1 and 'cannot lock ref' in cg.outs[0],
              f'rc {rc} · fetch {cg.fetches}회 · 문구 재현 {"cannot lock ref" in cg.outs[0]}')
        if os.path.exists(reflock):
            os.remove(reflock)

        # 3) 잠금 충돌 + ref 다름 → 1회 다시 받음
        c3 = commit(origin, 'c.txt', '3')
        open(reflock, 'w').close()
        cg = CountGit(local, drop=reflock)
        rc = cs.fetch_locked(cg, [], url, 'main', 'common', lock=lock)
        got = g(local, 'rev-parse', ref)
        check('3 잠금 충돌 + ref 다름 → 1회 다시 받음',
              rc == 0 and cg.fetches == 2 and 'cannot lock ref' in cg.outs[0] and got == c3,
              f'rc {rc} · fetch {cg.fetches}회 · ref {got[:9]} = 원격 {c3[:9]}')
        if os.path.exists(reflock):
            os.remove(reflock)

        # 3-1) 잠금 충돌이 계속되면 다시 받기는 1회뿐이고 실패 rc 유지
        c4 = commit(origin, 'd.txt', '4')
        open(reflock, 'w').close()
        cg = CountGit(local)
        rc = cs.fetch_locked(cg, [], url, 'main', 'common', lock=lock)
        check('3-1 잠금 충돌 지속 → 다시 받기 1회 후 실패', rc != 0 and cg.fetches == 2, f'rc {rc} · fetch {cg.fetches}회')
        os.remove(reflock)

        # 4) 주인 없는 잠금 해제
        dead = subprocess.Popen([sys.executable, '-c', 'pass']); dead.wait()
        os.makedirs(os.path.dirname(lock), exist_ok=True)
        with open(lock, 'w', encoding='utf-8') as f:
            json.dump({'pid': dead.pid, 'at': 'x'}, f)
        ok = cs.fetch_lock_acquire(lock, wait=5)
        own = json.load(open(lock, encoding='utf-8'))
        check('4 주인 없는 잠금 해제', ok and own.get('pid') == os.getpid(), f'획득 {ok} · 주인 {own.get("pid")} (죽은 {dead.pid})')
        cs.fetch_lock_release(lock)
        check('4-1 해제 뒤 잠금 파일 없음', not os.path.exists(lock))

        # 4-2) 주인이 살아 있으면 대기 후 시간 초과
        live = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(30)'])
        try:
            with open(lock, 'w', encoding='utf-8') as f:
                json.dump({'pid': live.pid, 'at': 'x'}, f)
            t0 = time.time(); ok = cs.fetch_lock_acquire(lock, wait=1); dt = time.time() - t0
            check('4-2 주인 살아 있음 → 대기 후 시간 초과', ok is False and dt >= 1 and os.path.exists(lock), f'획득 {ok} · {dt:.1f}초')
        finally:
            live.kill(); live.wait()
            if os.path.exists(lock):
                os.remove(lock)

        # 5) 그 밖의 실패 → common_sync.py 종료 코드 2
        g(local, 'remote', 'add', 'common', url)
        g(local, 'config', 'remote.common.pushurl', 'no_push')
        bad = os.path.join(tmp, 'no_such_repo').replace('\\', '/')
        summ = os.path.join(tmp, 'summary.json')
        r = subprocess.run([sys.executable, '-u', SCRIPT, '--fe', local, '--no-be', '--dry-run', '--base', c1, '--url', bad,
                            '--cred-user', '', '--summary', summ], capture_output=True, timeout=120,
                           env=dict(os.environ, COMMON_SYNC_FETCH_LOCK=lock, PYTHONIOENCODING='utf-8'))
        err = json.load(open(summ, encoding='utf-8')).get('error') if os.path.exists(summ) else None
        check('5 다른 실패 → rc 2', r.returncode == 2 and err == 'fetch' and not os.path.exists(lock),
              f'rc {r.returncode} · error {err} · 잠금 파일 남음 {os.path.exists(lock)}')
        if r.returncode != 2:
            print(r.stdout.decode('utf-8', 'replace')[-2000:])
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    n = sum(res)
    print(f'{"PASS" if n == len(res) else "FAIL"} {n}/{len(res)}')
    return 0 if n == len(res) else 1


if __name__ == '__main__':
    if len(sys.argv) >= 5 and sys.argv[1] == '--child':
        child(sys.argv[2], sys.argv[3], sys.argv[4])
    sys.exit(main())
