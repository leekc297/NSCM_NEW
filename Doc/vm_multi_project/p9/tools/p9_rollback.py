"""P9 되돌리기 도구: 이동 원장으로 파일을 제자리에 되돌리고, 패치를 역적용하고, 설치 폴더와 settings 를 원래대로 되돌림.

절차서 = ../ROLLBACK.md. 이동 도구 p9_move.py 의 actions_copy.jsonl, actions_delete.jsonl 이 입력임.

사용: python -u p9_rollback.py <단계> [옵션]
  tree      --root <폴더> --label <이름>         트리 해시(파일 경로 + sha256 정렬 합)를 tree_<이름>.json 에 씀
  compare   --a <tree json> --b <tree json>     두 트리 해시 비교. 다르면 경로별 차이 목록, 종료 코드 1
  snapshot  [--home <홈>] [--settings <파일>...] 설치 폴더, settings 파일을 --out/config_snapshot 에 복사하고 sha256 기록
  restore   --src <원본 루트> --dst <VibeCore 루트> 지운 원본 되살림(actions_delete) → 복사한 대상 지움(actions_copy)
  unpatch   --src <원본 루트> [--patch <diff>...]   git apply -R --check 뒤 git apply -R. 적용 순서의 반대로
  config    [--home <홈>]                        snapshot 으로 설치 폴더, settings 파일을 되돌리고 sha256 확인
  --dry   기본. 쓰지 않고 할 일만 rollback_<단계>.csv 에 씀
  --run   쓰기 실행. 루트가 C:\\Projects\\NSCM, C:\\Projects\\VibeCore, 실제 홈이면 --real 도 있어야 함
  --moves 이동 도구 결과 폴더(기본 %TEMP%/p9_move). actions_copy.jsonl, actions_delete.jsonl 위치
  --out   결과 폴더(기본 %TEMP%/p9_rollback)
  --exclude 트리 해시에서 뺄 상대 경로 앞부분(여러 번). 기본 제외 폴더 .git, node_modules, .gradle
  --hash-list tree 에서 sha256 을 잴 상대 경로 목록 파일(한 줄 1개). 나머지 파일은 경로와 크기만 기록. 없으면 전체 sha256
            compare 는 only_a, only_b(전체 경로), hash_diff(목록 경로), size_diff(크기만 기록한 경로)를 냄
  --selftest 임시 폴더에서 이동 → 패치 → 되돌리기 → 트리 해시 비교 자기 시험

종료 코드: 0 = 끝, 1 = compare 다름 또는 selftest 실패, 2 = 인자·보호 루트 거부, 3 = 건너뜀 행 있음(사유는 csv)
"""
import argparse
import csv
import glob
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PATCH_DIR = os.path.join(HERE, '..', 'patches')
# README_refs_patches.md 묶음 표 순서. 적용은 이 순서, 역적용은 반대 순서
DEF_PATCHES = ['vibemanager.diff', 'harness.diff', 'e2e.diff', 'docs.diff', 'packs.diff', 'tools_other.diff']
PROTECTED = [r'C:\Projects\NSCM', r'C:\Projects\VibeCore']
SKIP_DIRS = {'.git', 'node_modules', '.gradle'}
SETTINGS_REL = ['.claude/settings.json', '.claude/settings.local.json']
HEAD = ['단계', '대상', '할 일', '사유', '기록 sha256', '지금 sha256']


def norm(p):
    return os.path.normcase(os.path.abspath(p)).rstrip('\\/')


def is_protected(root, protected=None):
    plist = PROTECTED if protected is None else protected
    return norm(root) in {norm(p) for p in plist}


def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fp:
        for b in iter(lambda: fp.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def safe_rel(rel):
    r = (rel or '').replace('\\', '/').strip()
    if not r or r.startswith('/') or ':' in r or any(x == '..' for x in r.split('/')):
        return None
    return r


def read_jsonl(path):
    if not os.path.isfile(path):
        return []
    with open(path, encoding='utf-8') as fp:
        return [json.loads(x) for x in fp if x.strip()]


def write_csv(path, rows):
    with open(path, 'w', encoding='utf-8-sig', newline='') as fp:
        w = csv.DictWriter(fp, fieldnames=HEAD, extrasaction='ignore')
        w.writeheader()
        w.writerows(rows)


SIZE_TAG = 'size:'


def read_hash_list(path):
    """--hash-list 파일: 한 줄에 상대 경로 1개. 빈 줄, # 줄 무시."""
    out = set()
    with open(path, encoding='utf-8-sig') as fp:
        for x in fp:
            r = x.strip().replace('\\', '/')
            if r and not r.startswith('#'):
                out.add(r)
    return out


def tree_hash(root, excludes=(), hash_list=None):
    """파일마다 (상대 경로, sha256). 전체 해시 = 정렬한 '경로\\tsha\\n' 의 sha256.
    hash_list 가 있으면 그 경로만 sha256, 나머지는 'size:<바이트>' 로 경로와 크기만 기록."""
    ex = [e.replace('\\', '/').strip('/').lower() + '/' for e in excludes if e]
    files = {}
    for d, dirs, names in os.walk(root):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for n in names:
            p = os.path.join(d, n)
            rel = os.path.relpath(p, root).replace('\\', '/')
            if any((rel.lower() + '/').startswith(e) for e in ex):
                continue
            if hash_list is None or rel in hash_list:
                files[rel] = sha(p)
            else:
                files[rel] = SIZE_TAG + str(os.path.getsize(p))
    h = hashlib.sha256()
    for rel in sorted(files):
        h.update(('%s\t%s\n' % (rel, files[rel])).encode('utf-8'))
    res = {'root': os.path.abspath(root), 'excludes': list(excludes), 'files': len(files), 'tree_sha256': h.hexdigest(),
           'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'items': files}
    if hash_list is not None:
        res['hash_list'] = len(hash_list)
        res['hashed'] = sum(1 for v in files.values() if not v.startswith(SIZE_TAG))
        res['hash_missing'] = sorted(hash_list - set(files))
    return res


def compare_trees(a, b):
    """only_a, only_b = 전체 경로. hash_diff = 양쪽 다 sha256 인 경로(목록 경로). size_diff = 크기만 기록한 경로의 크기 차이."""
    ia, ib = a['items'], b['items']
    only_a = sorted(set(ia) - set(ib))
    only_b = sorted(set(ib) - set(ia))
    both = set(ia) & set(ib)
    sized = lambda v: v.startswith(SIZE_TAG)
    diff = sorted(k for k in both if ia[k] != ib[k] and not sized(ia[k]) and not sized(ib[k]))
    size_diff = sorted(k for k in both if ia[k] != ib[k] and (sized(ia[k]) or sized(ib[k])))
    res = {'same': a['tree_sha256'] == b['tree_sha256'], 'a': a['tree_sha256'], 'b': b['tree_sha256'],
           'files_a': a['files'], 'files_b': b['files'], 'only_a': only_a, 'only_b': only_b, 'hash_diff': diff}
    if 'hash_list' in a or 'hash_list' in b:
        res['size_diff'] = size_diff
        res['hashed_a'], res['hashed_b'] = a.get('hashed'), b.get('hashed')
    return res


def install_dirs(home):
    return sorted(glob.glob(os.path.join(home, '.vscode', 'extensions', 'marisoft.vibe-manager-*')))


# ---------- restore: 이동 원장으로 제자리 ----------
def plan_restore(src, dst, moves):
    """지운 원본 되살림 → 복사한 대상 지움. 원장 순서의 반대로 봄."""
    plan, seen = [], set()
    for r in reversed(read_jsonl(os.path.join(moves, 'actions_delete.jsonl'))):
        s_rel, d_rel = safe_rel(r.get('src')), safe_rel(r.get('dst'))
        p = {'단계': 'restore', '대상': s_rel or r.get('src'), '기록 sha256': r.get('src_sha256', ''), '_src': s_rel, '_dst': d_rel, '_kind': 'back'}
        plan.append(p)
        if ('back', s_rel) in seen:
            p['할 일'], p['사유'] = '같음', '같은 경로 최근 기록으로 처리'
            continue
        seen.add(('back', s_rel))
        if not s_rel or not d_rel:
            p['할 일'], p['사유'] = '건너뜀', '원장 경로 형식 오류'
            continue
        sp, dp = os.path.join(src, s_rel), os.path.join(dst, d_rel)
        if os.path.isfile(sp):
            cur = sha(sp)
            p['지금 sha256'] = cur
            p['할 일'], p['사유'] = ('같음', '원본 이미 있음') if cur == p['기록 sha256'] else ('건너뜀', '원본 자리에 다른 파일 있음')
            continue
        if not os.path.isfile(dp):
            p['할 일'], p['사유'] = '건너뜀', '대상 없음, 되살릴 사본 없음'
            continue
        cur = sha(dp)
        p['지금 sha256'] = cur
        if cur != p['기록 sha256']:
            p['할 일'], p['사유'] = '건너뜀', '대상 해시가 지울 때 원본 해시와 다름(이동 뒤 수정)'
        else:
            p['할 일'] = '되살림'
    for r in reversed(read_jsonl(os.path.join(moves, 'actions_copy.jsonl'))):
        d_rel = safe_rel(r.get('dst'))
        p = {'단계': 'restore', '대상': d_rel or r.get('dst'), '기록 sha256': r.get('dst_after_sha256', ''), '_dst': d_rel, '_kind': 'drop'}
        plan.append(p)
        if ('drop', d_rel) in seen:
            p['할 일'], p['사유'] = '같음', '같은 경로 최근 기록으로 처리'
            continue
        seen.add(('drop', d_rel))
        if not d_rel:
            p['할 일'], p['사유'] = '건너뜀', '원장 경로 형식 오류'
            continue
        dp = os.path.join(dst, d_rel)
        if (r.get('dst_before_sha256') or ''):
            p['할 일'], p['사유'] = '건너뜀', '복사 전 대상에 파일 있었음(덮어씀). 원래 내용 원장에 없음'
            continue
        if not os.path.isfile(dp):
            p['할 일'], p['사유'] = '같음', '대상 이미 없음'
            continue
        cur = sha(dp)
        p['지금 sha256'] = cur
        if cur != p['기록 sha256']:
            p['할 일'], p['사유'] = '건너뜀', '대상 해시가 복사 때와 다름(이동 뒤 수정)'
        else:
            p['할 일'] = '삭제'
    return plan


def exec_restore(plan, src, dst):
    made = set()
    for p in plan:
        if p['할 일'] == '되살림':
            sp, dp = os.path.join(src, p['_src']), os.path.join(dst, p['_dst'])
            os.makedirs(os.path.dirname(sp), exist_ok=True)
            shutil.copy2(dp, sp)
            if sha(sp) != p['기록 sha256']:
                p['할 일'], p['사유'] = '오류', '되살린 뒤 해시 다름'
    for p in plan:
        if p['할 일'] == '삭제':
            dp = os.path.join(dst, p['_dst'])
            os.remove(dp)
            made.add(os.path.dirname(dp))
            if os.path.exists(dp):
                p['할 일'], p['사유'] = '오류', '지운 뒤에도 있음'
    # 비게 된 대상 폴더 정리(대상 루트는 남김)
    droot = norm(dst)
    for d in sorted(made, key=len, reverse=True):
        while norm(d) != droot and norm(d).startswith(droot) and os.path.isdir(d) and not os.listdir(d):
            os.rmdir(d)
            d = os.path.dirname(d)


# ---------- unpatch: 패치 역적용 ----------
def git_apply(args, cwd):
    # 전역 core.autocrlf=true(이 PC 2026-12-09 확인)면 git apply 가 LF 파일을 CRLF 로 써서 트리 해시가 달라짐. 바이트 그대로 쓰게 끔
    r = subprocess.run(['git', '-c', 'core.autocrlf=false', 'apply'] + args, cwd=cwd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=300)
    return r.returncode, (r.stdout + r.stderr).strip()


def plan_unpatch(src, patches):
    plan = []
    for pf in reversed(patches):
        p = {'단계': 'unpatch', '대상': pf, '_patch': os.path.abspath(pf)}
        plan.append(p)
        if not os.path.isfile(pf):
            p['할 일'], p['사유'] = '건너뜀', 'diff 파일 없음'
            continue
        rc, out = git_apply(['-R', '--check', '--whitespace=nowarn', p['_patch']], src)
        if rc == 0:
            p['할 일'] = '역적용'
            continue
        rc2, _ = git_apply(['--check', '--whitespace=nowarn', p['_patch']], src)
        p['할 일'], p['사유'] = ('같음', '이미 패치 전 상태(정방향 적용 가능)') if rc2 == 0 else ('건너뜀', 'git apply -R --check 실패: ' + out[:300])
    return plan


def exec_unpatch(plan, src):
    for p in plan:
        if p['할 일'] == '역적용':
            rc, out = git_apply(['-R', '--whitespace=nowarn', p['_patch']], src)
            if rc != 0:
                p['할 일'], p['사유'] = '오류', out[:300]


# ---------- snapshot / config: 설치 폴더와 settings ----------
def config_targets(a):
    """(이름, 실제 경로, 폴더 여부). 설치 폴더는 홈 아래 marisoft.vibe-manager-* 전부."""
    t = []
    for d in install_dirs(a.home):
        t.append(('install/' + os.path.basename(d), d, True))
    for s in (a.settings or [os.path.join(a.src, x) for x in SETTINGS_REL] if a.src else (a.settings or [])):
        t.append(('settings/' + os.path.basename(s), os.path.abspath(s), False))
    return t


def do_snapshot(a):
    base = os.path.join(a.out, 'config_snapshot')
    rows, man = [], []
    for name, path, is_dir in config_targets(a):
        row = {'단계': 'snapshot', '대상': path}
        rows.append(row)
        if not os.path.exists(path):
            row['할 일'], row['사유'] = '건너뜀', '없음'
            continue
        th = tree_hash(path) if is_dir else {'tree_sha256': sha(path), 'files': 1}
        row['할 일'], row['기록 sha256'] = '복사', th['tree_sha256']
        man.append({'name': name, 'path': path, 'dir': is_dir, 'sha256': th['tree_sha256'], 'files': th['files']})
        if a.run:
            dest = os.path.join(base, name)
            if is_dir:
                shutil.rmtree(dest, ignore_errors=True)
                shutil.copytree(path, dest)
            else:
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                shutil.copy2(path, dest)
    if a.run:
        os.makedirs(base, exist_ok=True)
        with open(os.path.join(base, 'manifest.json'), 'w', encoding='utf-8') as fp:
            json.dump({'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'items': man}, fp, ensure_ascii=False, indent=1)
    return rows


def do_config(a):
    base = os.path.join(a.out, 'config_snapshot')
    mf = os.path.join(base, 'manifest.json')
    if not os.path.isfile(mf):
        return [{'단계': 'config', '대상': mf, '할 일': '건너뜀', '사유': 'snapshot 없음'}]
    with open(mf, encoding='utf-8') as fp:
        man = json.load(fp)['items']
    rows = []
    for it in man:
        path, saved = it['path'], os.path.join(base, it['name'])
        row = {'단계': 'config', '대상': path, '기록 sha256': it['sha256']}
        rows.append(row)
        cur = (tree_hash(path)['tree_sha256'] if it['dir'] else sha(path)) if os.path.exists(path) else ''
        row['지금 sha256'] = cur
        if cur == it['sha256']:
            row['할 일'] = '같음'
            continue
        if is_protected(path, a.protected) and not a.real and a.run:
            row['할 일'], row['사유'] = '건너뜀', '보호 경로는 --real 필요'
            continue
        row['할 일'] = '되돌림'
        if a.run:
            if it['dir']:
                shutil.rmtree(path, ignore_errors=True)
                shutil.copytree(saved, path)
                after = tree_hash(path)['tree_sha256']
            else:
                shutil.copy2(saved, path)
                after = sha(path)
            if after != it['sha256']:
                row['할 일'], row['사유'] = '오류', '되돌린 뒤 해시 다름'
    return rows


# ---------- 실행 ----------
def run(a):
    a.out = os.path.abspath(os.path.expandvars(a.out))
    os.makedirs(a.out, exist_ok=True)
    if not hasattr(a, 'protected'):
        a.protected = None
    t0 = time.time()
    if a.real and not a.run:
        print('ERROR --real 은 --run 과 같이 씀')
        return 2
    if a.step == 'tree':
        hl = read_hash_list(os.path.expandvars(a.hash_list)) if getattr(a, 'hash_list', None) else None
        th = tree_hash(os.path.expandvars(a.root), a.exclude or [], hl)
        path = os.path.join(a.out, 'tree_%s.json' % a.label)
        with open(path, 'w', encoding='utf-8') as fp:
            json.dump(th, fp, ensure_ascii=False)
        print('tree', a.label, 'files', th['files'], 'sha256', th['tree_sha256'], 'out', path)
        if hl is not None:
            print('hash_list', th['hash_list'], 'hashed', th['hashed'], 'missing', len(th['hash_missing']))
        print('sec', round(time.time() - t0, 1), time.strftime('%Y-%m-%d %H:%M:%S'), flush=True)
        return 0
    if a.step == 'compare':
        with open(a.a, encoding='utf-8') as fa, open(a.b, encoding='utf-8') as fb:
            c = compare_trees(json.load(fa), json.load(fb))
        path = os.path.join(a.out, 'compare.json')
        with open(path, 'w', encoding='utf-8') as fp:
            json.dump(c, fp, ensure_ascii=False, indent=1)
        print('compare', '같음' if c['same'] else '다름', 'a', c['a'], 'b', c['b'], 'files', c['files_a'], c['files_b'],
              'only_a', len(c['only_a']), 'only_b', len(c['only_b']), 'hash_diff', len(c['hash_diff']),
              *(('size_diff', len(c['size_diff'])) if 'size_diff' in c else ()), 'out', path, flush=True)
        return 0 if c['same'] else 1
    if a.step in ('restore', 'unpatch'):
        roots = [a.src] + ([a.dst] if a.step == 'restore' else [])
        if any(not r for r in roots):
            print('ERROR --src' + (', --dst' if a.step == 'restore' else '') + ' 필요')
            return 2
        roots = [os.path.abspath(os.path.expandvars(r)) for r in roots]
        if a.run and not a.real and any(is_protected(r, a.protected) for r in roots):
            print('ERROR 실제 루트는 --real 없이 쓰지 않음', roots)
            return 2
    if a.step == 'restore':
        src, dst = roots
        plan = plan_restore(src, dst, os.path.abspath(os.path.expandvars(a.moves)))
        if a.run:
            exec_restore(plan, src, dst)
    elif a.step == 'unpatch':
        pats = a.patch or [os.path.join(PATCH_DIR, x) for x in DEF_PATCHES]
        plan = plan_unpatch(roots[0], [os.path.abspath(x) for x in pats])
        if a.run:
            exec_unpatch(plan, roots[0])
    elif a.step == 'snapshot':
        if a.run and not a.real and norm(a.home) == norm(os.path.expanduser('~')):
            print('ERROR 실제 홈 snapshot 은 --real 필요')
            return 2
        plan = do_snapshot(a)
    else:  # config
        if a.run and not a.real and norm(a.home) == norm(os.path.expanduser('~')):
            print('ERROR 실제 홈 되돌리기는 --real 필요')
            return 2
        plan = do_config(a)
    path = os.path.join(a.out, 'rollback_%s.csv' % a.step)
    write_csv(path, plan)
    cnt = {}
    for p in plan:
        cnt[p.get('할 일', '')] = cnt.get(p.get('할 일', ''), 0) + 1
    print('step', a.step, 'mode', 'run' if a.run else 'dry', 'rows', len(plan), ' '.join('%s=%d' % kv for kv in sorted(cnt.items())))
    print('csv', path)
    print('sec', round(time.time() - t0, 1), time.strftime('%Y-%m-%d %H:%M:%S'), flush=True)
    return 3 if cnt.get('건너뜀') or cnt.get('오류') else 0


def build_args(argv):
    ap = argparse.ArgumentParser(description='P9 되돌리기 도구')
    ap.add_argument('step', choices=['tree', 'compare', 'snapshot', 'restore', 'unpatch', 'config'])
    ap.add_argument('--root')
    ap.add_argument('--label', default='now')
    ap.add_argument('--a')
    ap.add_argument('--b')
    ap.add_argument('--src')
    ap.add_argument('--dst')
    ap.add_argument('--home', default=os.path.expanduser('~'))
    ap.add_argument('--settings', action='append')
    ap.add_argument('--patch', action='append')
    ap.add_argument('--moves', default=os.path.join(tempfile.gettempdir(), 'p9_move'))
    ap.add_argument('--out', default=os.path.join(tempfile.gettempdir(), 'p9_rollback'))
    ap.add_argument('--exclude', action='append')
    ap.add_argument('--hash-list', dest='hash_list')
    g =ap.add_mutually_exclusive_group()
    g.add_argument('--dry', action='store_true', help='기본')
    g.add_argument('--run', action='store_true')
    ap.add_argument('--real', action='store_true')
    return ap.parse_args(argv)


# ---------- 자기 시험 ----------
def selftest():
    ok = []

    def chk(name, cond):
        ok.append(bool(cond))
        print(('PASS ' if cond else 'FAIL ') + name)

    sys.path.insert(0, HERE)
    import p9_move  # 같은 폴더 이동 도구로 이동, 원장을 만듦

    with tempfile.TemporaryDirectory(prefix='p9_rb_st_') as t:
        src, dst, mv, out, home = (os.path.join(t, x) for x in ('NSCM', 'VibeCore', 'moves', 'out', 'home'))
        files = {'tools/VibeManager/a.js': "const R = require('path').join(__dirname, '..', '..');\n",
                 'tools/packs/x/p/b.md': 'b\n', 'tools/Harness/c.py': "ROOT = '..'\nX = 1\n", 'Doc/keep.md': 'keep\n',
                 'tools/Harness/stay.py': 'stay\n'}
        for k, v in files.items():
            os.makedirs(os.path.dirname(os.path.join(src, k)), exist_ok=True)
            with open(os.path.join(src, k), 'w', encoding='utf-8', newline='\n') as fp:
                fp.write(v)
        os.makedirs(dst)
        ins = os.path.join(home, '.vscode', 'extensions', 'marisoft.vibe-manager-9.9.9')
        os.makedirs(ins)
        with open(os.path.join(ins, 'extension.js'), 'w', encoding='utf-8') as fp:
            fp.write('old\n')
        st = os.path.join(src, '.claude', 'settings.json')
        os.makedirs(os.path.dirname(st))
        with open(st, 'w', encoding='utf-8') as fp:
            fp.write('{"hooks":"tools/Harness/hooks/x.ps1"}\n')

        def A(step, **kw):
            ns = build_args([step, '--out', out, '--moves', mv, '--home', home])
            for k, v in kw.items():
                setattr(ns, k, v)
            ns.protected = []
            return ns

        run(A('tree', root=src, label='before'))
        run(A('snapshot', src=src, run=True))
        chk('snapshot 설치 폴더 1, settings 1(settings.local 없음 건너뜀)',
            os.path.isfile(os.path.join(out, 'config_snapshot', 'install', 'marisoft.vibe-manager-9.9.9', 'extension.js'))
            and os.path.isfile(os.path.join(out, 'config_snapshot', 'settings', 'settings.json')))
        # 패치 1개: c.py 1줄 바꿈. git apply 로 적용
        pf = os.path.join(t, 'h.diff')
        with open(pf, 'w', encoding='utf-8', newline='\n') as fp:
            fp.write("diff --git a/tools/Harness/c.py b/tools/Harness/c.py\n--- a/tools/Harness/c.py\n+++ b/tools/Harness/c.py\n"
                     "@@ -1,2 +1,2 @@\n-ROOT = '..'\n+ROOT = project_root()\n X = 1\n")
        rc, msg = git_apply(['--whitespace=nowarn', pf], src)
        chk('패치 정방향 적용(git apply)', rc == 0)
        # 이동: p9_move copy → delete
        lst = os.path.join(t, 'move_list.csv')
        with open(lst, 'w', encoding='utf-8-sig', newline='') as fp:
            w = csv.writer(fp)
            w.writerow(['구분', '현재 경로', '이동 뒤 경로(VibeCore 기준)', '분류', '팩', '근거', 'sha256', '크기(byte)', '비고'])
            for s, d in (('tools/VibeManager/a.js', 'tools/VibeManager/a.js'), ('tools/packs/x/p/b.md', 'packs/x/p/b.md'),
                         ('tools/Harness/c.py', 'tools/Harness/c.py')):
                w.writerow(['이동', s, d, '', '', '', '', '', ''])
        for step in ('copy', 'delete'):
            ns = argparse.Namespace(step=step, src=src, dst=dst, list=lst, out=mv, run=True, real=False, no_busy=True, busy_file=None)
            p9_move.run(ns, protected=[])
        chk('이동 뒤 원본 3건 지워짐', not any(os.path.exists(os.path.join(src, x)) for x in
                                         ('tools/VibeManager/a.js', 'tools/packs/x/p/b.md', 'tools/Harness/c.py')))
        # 설치 폴더, settings 바꿈(컷오버 흉내)
        with open(os.path.join(ins, 'extension.js'), 'w', encoding='utf-8') as fp:
            fp.write('new\n')
        with open(os.path.join(ins, 'added.js'), 'w', encoding='utf-8') as fp:
            fp.write('x\n')
        with open(st, 'w', encoding='utf-8') as fp:
            fp.write('{"hooks":"../VibeCore/tools/Harness/hooks/x.ps1"}\n')
        run(A('tree', root=src, label='moved'))
        with open(os.path.join(out, 'tree_before.json'), encoding='utf-8') as f1, open(os.path.join(out, 'tree_moved.json'), encoding='utf-8') as f2:
            chk('이동 뒤 트리 해시 다름', not compare_trees(json.load(f1), json.load(f2))['same'])

        # 되돌리기: dry 는 안 바꿈
        rc = run(A('restore', src=src, dst=dst))
        chk('restore dry 종료 0, 쓰지 않음', rc == 0 and not os.path.exists(os.path.join(src, 'tools/VibeManager/a.js')))
        chk('보호 루트 --run 거부', (lambda n: (setattr(n, 'protected', [src]), run(n))[1])(A('restore', src=src, dst=dst, run=True)) == 2)
        rc = run(A('restore', src=src, dst=dst, run=True))
        chk('restore run 종료 0', rc == 0)
        chk('원본 3건 되살림, 대상 비움', all(os.path.isfile(os.path.join(src, x)) for x in
                                     ('tools/VibeManager/a.js', 'tools/packs/x/p/b.md', 'tools/Harness/c.py')) and not os.listdir(dst))
        chk('restore 다시 실행 = 같음만', run(A('restore', src=src, dst=dst)) == 0)
        rc = run(A('unpatch', src=src, patch=[pf], run=True))
        with open(os.path.join(src, 'tools/Harness/c.py'), encoding='utf-8') as fp:
            chk('패치 역적용', rc == 0 and fp.read() == files['tools/Harness/c.py'])
        rc = run(A('unpatch', src=src, patch=[pf]))
        with open(os.path.join(out, 'rollback_unpatch.csv'), encoding='utf-8-sig') as fp:
            chk('역적용 다시 dry = 같음', rc == 0 and list(csv.DictReader(fp))[0]['할 일'] == '같음')
        rc = run(A('config', run=True))
        with open(os.path.join(ins, 'extension.js'), encoding='utf-8') as fp:
            chk('설치 폴더 되돌림(추가 파일 사라짐)', rc == 0 and fp.read() == 'old\n' and not os.path.exists(os.path.join(ins, 'added.js')))
        with open(st, encoding='utf-8') as fp:
            chk('settings 되돌림', 'VibeCore' not in fp.read())
        run(A('tree', root=src, label='after'))
        rc = run(A('compare', a=os.path.join(out, 'tree_before.json'), b=os.path.join(out, 'tree_after.json')))
        if rc:
            with open(os.path.join(out, 'compare.json'), encoding='utf-8') as fp:
                print('compare 차이', json.load(fp)['hash_diff'])
        chk('되돌린 트리 해시 = 이동 전 해시', rc == 0)
        # --hash-list: 목록 경로만 sha256, 나머지 크기. 목록 파일 내용 바뀌면 hash_diff, 목록 밖 크기 바뀌면 size_diff
        hlf = os.path.join(t, 'hash_list.txt')
        with open(hlf, 'w', encoding='utf-8') as fp:
            fp.write('Doc/keep.md\ntools/Harness/c.py\n')
        run(A('tree', root=src, label='hl1', hash_list=hlf))
        with open(os.path.join(src, 'Doc/keep.md'), 'w', encoding='utf-8', newline='\n') as fp:
            fp.write('KEEP\n')
        with open(os.path.join(src, 'tools/Harness/stay.py'), 'w', encoding='utf-8', newline='\n') as fp:
            fp.write('stay changed\n')
        run(A('tree', root=src, label='hl2', hash_list=hlf))
        with open(os.path.join(out, 'tree_hl1.json'), encoding='utf-8') as f1, open(os.path.join(out, 'tree_hl2.json'), encoding='utf-8') as f2:
            t1, t2 = json.load(f1), json.load(f2)
        c = compare_trees(t1, t2)
        chk('--hash-list 목록 2건만 sha256, hash_diff = keep.md, size_diff = stay.py',
            t1['hashed'] == 2 and c['hash_diff'] == ['Doc/keep.md'] and c['size_diff'] == ['tools/Harness/stay.py']
            and not c['only_a'] and not c['only_b'])
        with open(os.path.join(src, 'Doc/keep.md'), 'w', encoding='utf-8', newline='\n') as fp:
            fp.write(files['Doc/keep.md'])
        with open(os.path.join(src, 'tools/Harness/stay.py'), 'w', encoding='utf-8', newline='\n') as fp:
            fp.write(files['tools/Harness/stay.py'])
        # 이동 뒤 대상 수정 = 되살리지 않음
        for step in ('copy', 'delete'):
            p9_move.run(argparse.Namespace(step=step, src=src, dst=dst, list=lst, out=mv, run=True, real=False, no_busy=True, busy_file=None), protected=[])
        with open(os.path.join(dst, 'packs/x/p/b.md'), 'w', encoding='utf-8') as fp:
            fp.write('changed after move\n')
        rc = run(A('restore', src=src, dst=dst, run=True))
        chk('이동 뒤 수정 파일 건너뜀(종료 3), 원본 자리 비움 유지', rc == 3 and not os.path.exists(os.path.join(src, 'tools/packs/x/p/b.md')))
    n_fail = ok.count(False)
    print('selftest PASS %d FAIL %d' % (ok.count(True), n_fail))
    return 1 if n_fail else 0


def main():
    if '--selftest' in sys.argv:
        return selftest()
    return run(build_args(sys.argv[1:]))


if __name__ == '__main__':
    sys.exit(main())
