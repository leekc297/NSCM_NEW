"""P9 리허설 사본 이어 복사.

사용: python -u p9_copy_resume.py <원본> <사본> [--max-sec 480] [--count-only] [--threads 16]
- 제외 폴더(.git, node_modules, .gradle)는 복사하지 않고 파일 수에도 넣지 않음
- 크기와 수정 시각(초)이 같은 파일은 건너뜀
- 원본에 없는 사본 파일은 지움(사본 폴더 안만). 원본은 읽기만 함
- --max-sec 초가 지나면 멈추고 'done N/M' 출력. 끝까지 가면 'ALL DONE' 출력
- --count-only 는 원본, 사본 파일 수만 출력
- --link-modules 는 복사하지 않고 원본 node_modules 폴더 2개(LINKS)를 사본에 정션으로 연결함.
  --core <CORE 사본> 을 주면 CORE 쪽 tools/E2E/node_modules 도 연결함. 이동(p9_move.py copy) 뒤에 실행
- --unlink-modules 는 같은 자리의 정션만 지움. 정션이 아닌 폴더와 원본은 건드리지 않음
- --selftest 는 임시 폴더에서 연결, 해제 자기 시험
"""
import argparse
import os
import shutil
import stat as st_mod
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor

EXCLUDE = {'.git', 'node_modules', '.gradle'}
# 시험이 읽는 원본 모듈 폴더. CORE_LINKS 는 이동 뒤 CORE 사본에서 읽는 폴더
LINKS = ['tools/E2E/node_modules', 'nscm-fe/node_modules']
CORE_LINKS = ['tools/E2E/node_modules']


def walk_files(root):
    out = set()
    for dp, dn, fn in os.walk(root):
        dn[:] = [x for x in dn if x not in EXCLUDE]
        rel = os.path.relpath(dp, root)
        for f in fn:
            out.add(f if rel == '.' else os.path.join(rel, f))
    return out


def is_junction(p):
    try:
        return os.lstat(p).st_reparse_tag == st_mod.IO_REPARSE_TAG_MOUNT_POINT
    except (OSError, AttributeError):
        return False


def inside(path, root):
    p, r = (os.path.normcase(os.path.realpath(x)) for x in (path, root))
    return p == r or p.startswith(r.rstrip(os.sep) + os.sep)


def link_modules(src, dst, core=None, unlink=False):
    """원본 node_modules 를 사본에 정션으로 연결하거나 정션을 지움. 오류 건수를 돌려줌."""
    import _winapi  # Windows 전용
    err = 0
    for root, rels in [(dst, LINKS)] + ([(core, CORE_LINKS)] if core else []):
        for rel in rels:
            s = os.path.normpath(os.path.join(src, rel))
            d = os.path.normpath(os.path.join(root, rel))
            if inside(os.path.dirname(d), src):
                res = 'ERROR 연결 자리가 원본 안에 있음'
            elif unlink:
                if is_junction(d):
                    os.rmdir(d)  # 정션 자체만 지움. 원본 내용은 남음
                    res = '해제'
                else:
                    res = 'ERROR 정션이 아닌 폴더라 지우지 않음' if os.path.lexists(d) else '없음'
            elif not os.path.isdir(s):
                res = 'ERROR 원본 폴더 없음'
            elif is_junction(d) and os.path.exists(d) and os.path.samefile(s, d):
                res = '이미 연결됨'
            elif os.path.lexists(d):
                res = 'ERROR 같은 이름의 다른 폴더가 있음'
            elif not os.path.isdir(os.path.dirname(d)):
                res = 'ERROR 사본 상위 폴더 없음(복사, 이동 먼저)'
            else:
                _winapi.CreateJunction(s, d)
                res = '연결' if os.path.samefile(s, d) else 'ERROR 연결 뒤 원본과 다름'
            err += res.startswith('ERROR')
            print(res, d, '->', s, flush=True)
    return err


def selftest():
    bad = []

    def ck(name, ok):
        print('PASS' if ok else 'FAIL', name)
        if not ok:
            bad.append(name)

    with tempfile.TemporaryDirectory(prefix='p9_link_st_') as t:
        src, dst, core = (os.path.join(t, x) for x in ('src', 'dst', 'core'))
        for rel in LINKS:
            os.makedirs(os.path.join(src, rel, 'm'))
            with open(os.path.join(src, rel, 'm', 'a.js'), 'w') as fp:
                fp.write('1')
            os.makedirs(os.path.join(dst, os.path.dirname(rel)))
        links = [os.path.join(dst, r) for r in LINKS] + [os.path.join(core, r) for r in CORE_LINKS]
        ck('CORE 상위 폴더 없음 = 오류 1', link_modules(src, dst, core) == 1)
        os.makedirs(os.path.join(core, 'tools', 'E2E'))
        ck('연결 오류 0', link_modules(src, dst, core) == 0)
        ck('정션 3개에서 원본 파일 읽힘',
           all(is_junction(d) and os.path.isfile(os.path.join(d, 'm', 'a.js')) for d in links))
        ck('다시 실행 오류 0', link_modules(src, dst, core) == 0)
        ck('연결한 폴더는 파일 수에 안 들어감', not walk_files(dst))
        ck('원본 안에는 연결 안 함', link_modules(src, src) == len(LINKS))
        ck('해제 오류 0', link_modules(src, dst, core, unlink=True) == 0)
        ck('해제 뒤 정션 0, 원본 파일 남음', not any(os.path.lexists(d) for d in links)
           and all(os.path.isfile(os.path.join(src, r, 'm', 'a.js')) for r in LINKS))
        keep = os.path.join(dst, LINKS[0], 'keep')
        os.makedirs(keep)
        ck('정션 아닌 폴더는 지우지 않음', link_modules(src, dst, unlink=True) == 1 and os.path.isdir(keep))
    print('== PASS ==' if not bad else '== FAIL %d ==' % len(bad))
    return 1 if bad else 0


def main():
    if sys.argv[1:] == ['--selftest']:
        return selftest()
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('dst')
    ap.add_argument('--max-sec', type=float, default=480)
    ap.add_argument('--count-only', action='store_true')
    ap.add_argument('--threads', type=int, default=16)
    ap.add_argument('--link-modules', action='store_true')
    ap.add_argument('--unlink-modules', action='store_true')
    ap.add_argument('--core')
    a = ap.parse_args()
    src = os.path.abspath(os.path.expandvars(a.src))
    dst = os.path.abspath(os.path.expandvars(a.dst))
    if os.path.normcase(src) == os.path.normcase(dst) or os.path.normcase(dst).startswith(os.path.normcase(src) + os.sep):
        print('ERROR 사본 경로가 원본과 같거나 원본 안에 있음', dst)
        return 2
    if a.link_modules or a.unlink_modules:
        core = os.path.abspath(os.path.expandvars(a.core)) if a.core else None
        n = link_modules(src, dst, core, unlink=a.unlink_modules)
        print('link errors', n, time.strftime('%Y-%m-%d %H:%M:%S'), flush=True)
        return 1 if n else 0
    t0 = time.time()
    sf = walk_files(src)
    if a.count_only:
        df = walk_files(dst) if os.path.isdir(dst) else set()
        print('src', len(sf), 'dst', len(df), 'only_src', len(sf - df), 'only_dst', len(df - sf),
              'equal', len(sf) == len(df) and not (sf ^ df), 'sec', round(time.time() - t0, 1), flush=True)
        return 0
    os.makedirs(dst, exist_ok=True)
    jobs = sorted(sf)
    total = len(jobs)
    print('listed', total, 'sec', round(time.time() - t0, 1), flush=True)
    stat = {'copied': 0, 'skipped': 0, 'err': []}
    stop = [False]

    def cp(rel):
        if stop[0]:
            return False
        s = os.path.join(src, rel)
        d = os.path.join(dst, rel)
        try:
            ss = os.stat(s)
            try:
                ds = os.stat(d)
                if ds.st_size == ss.st_size and int(ds.st_mtime) == int(ss.st_mtime):
                    stat['skipped'] += 1
                    return True
            except OSError:
                pass
            os.makedirs(os.path.dirname(d), exist_ok=True)
            shutil.copy2(s, d)
            stat['copied'] += 1
        except FileNotFoundError:
            pass  # 나열 뒤 원본에서 지워진 파일
        except Exception as e:  # noqa: BLE001
            stat['err'].append('%s | %s' % (rel, e))
        return True

    done = 0
    with ThreadPoolExecutor(a.threads) as ex:
        for ok in ex.map(cp, jobs, chunksize=64):
            if ok:
                done += 1
            if not stop[0] and time.time() - t0 > a.max_sec:
                stop[0] = True
    removed = 0
    if not stop[0]:
        for rel in walk_files(dst) - sf:
            try:
                os.remove(os.path.join(dst, rel))
                removed += 1
            except OSError as e:
                stat['err'].append('remove %s | %s' % (rel, e))
    with open(os.path.join(dst + '_copy_errors.txt'), 'w', encoding='utf-8') as fp:
        fp.write('\n'.join(stat['err']))
    print('copied', stat['copied'], 'skipped', stat['skipped'], 'removed', removed,
          'errors', len(stat['err']), 'sec', round(time.time() - t0, 1), flush=True)
    if stop[0]:
        print('done %d/%d' % (done, total), flush=True)
    else:
        print('ALL DONE %d/%d' % (done, total), time.strftime('%Y-%m-%d %H:%M:%S'), flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
