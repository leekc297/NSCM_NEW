# -*- coding: utf-8 -*-
"""scan_io.py — 탐지기 결과·상태 JSON 쓰기(2026-11-30 VMO 20261130112707_SELF)

프로세스 번호가 든 임시 이름에 쓰고 바꿔치기한다. OSError(두 실행 겹침, 파일 잠김)면 짧은 간격으로 TRIES 번까지 다시 한다.
끝내 실패하면 임시 파일을 지우고 마지막 오류를 그대로 낸다. 저장 내용은 json.dump(ensure_ascii=False) 와 같다.

  python tools/Harness/verify/scan_io.py --selftest
"""
import json, os, re, sys, time

TRIES = 5
WAIT = 0.1  # 첫 간격(초). 다시 할 때마다 2배
STALE = 3600  # 이 시간(초) 넘은 임시 파일은 강제 종료로 남은 것으로 보고 지움


def _clean_stale(path):
    """강제 종료로 남은 <이름>.<숫자>.tmp 중 STALE 초 넘은 것을 지움. 지우지 못해도 쓰기는 그대로 진행"""
    d, name = os.path.split(os.path.abspath(path))
    pat = re.compile(re.escape(name) + r'\.[0-9]+\.tmp')
    try:
        names = [x for x in os.listdir(d) if pat.fullmatch(x)]
    except OSError:
        return
    for x in names:
        q = os.path.join(d, x)
        try:
            if time.time() - os.path.getmtime(q) > STALE:
                os.remove(q)
        except OSError:
            pass


def write_json(path, obj, indent=None, wait=WAIT):
    text = json.dumps(obj, ensure_ascii=False, indent=indent)
    _clean_stale(path)
    tmp = f'{path}.{os.getpid()}.tmp'
    try:
        for i in range(TRIES):
            try:
                with open(tmp, 'w', encoding='utf-8') as f:
                    f.write(text)
                os.replace(tmp, path)
                return
            except OSError:
                if i == TRIES - 1:
                    raise
                time.sleep(wait * 2 ** i)
    finally:
        try:
            os.remove(tmp)  # 저장됐으면 이미 없음
        except OSError:
            pass


def selftest():
    import shutil, tempfile
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    rep = os.replace; d = tempfile.mkdtemp(prefix='scan_io_'); p = os.path.join(d, 'o.json')
    obj = {'한글': ['값', 1.5, None, True], 'b': {}}

    def run(nfail, o=obj, exc=PermissionError):
        calls = [0]

        def bad(a, b):
            calls[0] += 1
            if calls[0] <= nfail:
                raise exc(13, 'locked', b)
            rep(a, b)
        os.replace = bad
        try:
            write_json(p, o, indent=1, wait=0.001)
            err = None
        except Exception as e:
            err = e
        finally:
            os.replace = rep
        return err, calls[0], [x for x in os.listdir(d) if x.endswith('.tmp')]
    try:
        err, n, t = run(2)
        chk('처음 2회 OSError = 3회째 저장, .tmp 0개', err is None and n == 3 and t == [] and json.load(open(p, encoding='utf-8')) == obj)
        err, n, t = run(TRIES - 1, {'x': 1})
        chk('4회 실패 = 5회째 저장', err is None and n == 5 and t == [] and json.load(open(p, encoding='utf-8')) == {'x': 1})
        err, n, t = run(99, {'x': 2})
        chk('5회 실패 = 종전 오류, .tmp 0개, 앞 결과 유지', isinstance(err, PermissionError) and n == 5 and t == [] and json.load(open(p, encoding='utf-8')) == {'x': 1})
        err, n, t = run(0, {'x': {1}})
        chk('JSON 으로 못 바꾸는 값 = 바로 오류, .tmp 0개', isinstance(err, TypeError) and n == 0 and t == [])
        err, n, t = run(0, {'x': '\ud800'})
        chk('UTF-8 로 못 쓰는 글자 = 바로 오류, .tmp 0개', isinstance(err, UnicodeEncodeError) and n == 0 and t == [])
        same = True
        for ind in (None, 1):
            with open(p + '.ref', 'w', encoding='utf-8') as f:
                json.dump(obj, f, ensure_ascii=False, indent=ind)
            write_json(p, obj, indent=ind)
            same &= open(p, 'rb').read() == open(p + '.ref', 'rb').read()
        chk('저장 내용 = json.dump 와 바이트 같음', same)
        seen = []
        os.replace = lambda a, b: (seen.append(os.path.basename(a)), rep(a, b))
        try:
            write_json(p, obj)
        finally:
            os.replace = rep
        chk('임시 이름에 프로세스 번호', seen == [f'o.json.{os.getpid()}.tmp'])
        old, names = time.time() - 7200, ['o.json.99999.tmp', 'o.json.99998.tmp', 'o.json.abc.tmp', 'x.json.99999.tmp']
        for x in names:
            q = os.path.join(d, x)
            open(q, 'w').close()
            if x != 'o.json.99998.tmp':
                os.utime(q, (old, old))
        write_json(p, obj)
        left = sorted(x for x in os.listdir(d) if x.endswith('.tmp'))
        chk('2시간 전 o.json.99999.tmp 지움', 'o.json.99999.tmp' not in left)
        chk('방금 만든 o.json.99998.tmp 남음', 'o.json.99998.tmp' in left)
        chk('숫자 아닌 이름, 다른 파일의 .tmp 남음', left == sorted(names[1:]))
    finally:
        os.replace = rep
        shutil.rmtree(d, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


if __name__ == '__main__':
    if '--selftest' in sys.argv:
        sys.exit(selftest())
    print(__doc__)
