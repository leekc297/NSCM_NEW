# -*- coding: utf-8 -*-
"""P9 참조 바꿈 패치 검증(개선안 20261209103403_SELF).

1) refs.csv 행 중 index.csv 에 연결되지 않은 행 수(기대 0), index 중복 행 수
2) 처리 '변경' 행의 diff 파일에 그 파일 절이 있는지
3) 임시 복사본(저장소 원문 복사 + git init)에서 묶음마다 git apply --check
4) 전 묶음 적용 뒤 '변경' 행 줄이 원문과 다른지, 바뀐 .py = py_compile, .js = node --check
저장소 원문은 읽기만 함.
"""
import csv, os, re, sys, shutil, subprocess, tempfile, json, time, py_compile

HERE = os.path.dirname(os.path.abspath(__file__))
PATCHES = os.path.dirname(HERE)
P9 = os.path.dirname(PATCHES)
REPO = os.path.abspath(os.path.join(P9, '..', '..', '..'))
BUNDLES = ['vibemanager', 'harness', 'e2e', 'docs', 'packs', 'tools_other', 'settings']

def rcsv(p):
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

def apply_errors(stderr):
    """git apply stderr 에서 error:, patch does not apply 줄과 실패 파일명을 뽑음."""
    lines = [l.strip() for l in (stderr or '').splitlines() if l.strip().startswith('error:') or 'patch does not apply' in l]
    files = []
    for l in lines:
        m = re.match(r'error:\s+patch failed:\s+(.+?):\d+\s*$', l) or re.match(r'error:\s+(.+?):\s+(?:patch does not apply|No such file or directory|does not exist in index|already exists in working directory)', l)
        if m and m.group(1) not in files:
            files.append(m.group(1))
    return lines[:200], files

def selftest():
    work = tempfile.mkdtemp(prefix='p9_vp_selftest_')
    try:
        def g(*a):
            return subprocess.run(['git', '-c', 'core.autocrlf=false', '-c', 'core.hooksPath=NUL'] + list(a), cwd=work, capture_output=True, text=True, encoding='utf-8', errors='replace')
        g('init', '-q')
        os.makedirs(os.path.join(work, 'sub'))
        open(os.path.join(work, 'sub', 'ok.txt'), 'w', newline='\n').write('a\nb\nc\n')
        open(os.path.join(work, 'sub', 'bad.txt'), 'w', newline='\n').write('x\ny\nz\n')
        diff = ('diff --git a/sub/ok.txt b/sub/ok.txt\n--- a/sub/ok.txt\n+++ b/sub/ok.txt\n@@ -1,3 +1,3 @@\n a\n-b\n+B\n c\n'
                'diff --git a/sub/bad.txt b/sub/bad.txt\n--- a/sub/bad.txt\n+++ b/sub/bad.txt\n@@ -1,3 +1,3 @@\n x\n-NOPE\n+Q\n z\n')
        dp = os.path.join(work, 't.diff'); open(dp, 'w', newline='\n').write(diff)
        p = g('apply', '--check', '--verbose', dp)
        lines, files = apply_errors(p.stderr)
        ok = p.returncode != 0 and files == ['sub/bad.txt'] and any('patch does not apply' in l for l in lines)
        print(json.dumps({'rc': p.returncode, 'error_lines': lines, 'fail_files': files, 'selftest': 'PASS' if ok else 'FAIL'}, ensure_ascii=False))
        return 0 if ok else 1
    finally:
        shutil.rmtree(work, ignore_errors=True)

def main():
    if '--selftest' in sys.argv:
        return selftest()
    t0 = time.time()
    res = {}
    refs = rcsv(os.path.join(P9, 'refs.csv'))
    idx = rcsv(os.path.join(PATCHES, 'index.csv'))
    rn = [r['번호'] for r in refs]; ino = [r['refs 번호'] for r in idx]
    res['refs_rows'] = len(rn); res['index_rows'] = len(ino)
    res['unlinked'] = sorted(set(rn) - set(ino), key=int)
    res['index_not_in_refs'] = sorted(set(ino) - set(rn), key=int)
    res['index_dup'] = len(ino) - len(set(ino))
    res['by_act'] = {}
    for r in idx: res['by_act'][r['처리']] = res['by_act'].get(r['처리'], 0) + 1
    res['empty_act'] = [r['refs 번호'] for r in idx if not r['처리'] or not r['사유']]
    # 2) 변경 행 ↔ diff 절
    sections = {}
    for b in BUNDLES:
        f = os.path.join(PATCHES, b + '.diff')
        if os.path.exists(f):
            sections[b] = re.findall(r'^diff --git a/(\S+) b/', open(f, encoding='utf-8').read(), re.M)
    miss = [r['refs 번호'] for r in idx if r['처리'] == '변경' and (r['diff 파일'][:-5] not in sections or r['파일'] not in sections[r['diff 파일'][:-5]])]
    res['change_rows_without_diff'] = miss
    allfiles = sorted({f for v in sections.values() for f in v})
    res['diff_files'] = {b: len(v) for b, v in sections.items()}
    res['diff_dup_files'] = len(sum(sections.values(), [])) - len(allfiles)
    # 3) 임시 복사본
    work = tempfile.mkdtemp(prefix='p9_patch_check_')
    for f in allfiles:
        d = os.path.join(work, f); os.makedirs(os.path.dirname(d), exist_ok=True)
        shutil.copyfile(os.path.join(REPO, f), d)
    def git(*a):
        return subprocess.run(['git', '-c', 'core.autocrlf=false', '-c', 'core.hooksPath=NUL'] + list(a), cwd=work, capture_output=True, text=True, encoding='utf-8', errors='replace')
    git('init', '-q')
    res['work'] = work
    res['apply_check'] = {}
    for b in sections:
        p = git('apply', '--check', '--verbose', os.path.join(PATCHES, b + '.diff'))
        ac = {'rc': p.returncode, 'err': p.stderr.strip()[-600:] if p.returncode else '', 'checked': len(re.findall(r'^Checking patch', p.stderr, re.M))}
        if p.returncode:
            # 끝 600자에 'Hunk succeeded' 줄만 남아 실패 파일이 안 보이던 문제(개선안 20261216191113_SELF)
            ac['error_lines'], ac['fail_files'] = apply_errors(p.stderr)
        res['apply_check'][b] = ac
    # 4) 적용 뒤 확인
    res['apply'] = {}
    for b in sections:
        p = git('apply', os.path.join(PATCHES, b + '.diff'))
        res['apply'][b] = p.returncode
    unchanged = []
    for r in idx:
        if r['처리'] != '변경': continue
        if not os.path.exists(os.path.join(work, r['파일'])):
            # diff 절이 없어 임시 사본에 복사되지 않은 파일 = 2단계 change_rows_without_diff 로 셈(개선안 20261216143312_SELF)
            if r['refs 번호'] not in miss: miss.append(r['refs 번호'])
            continue
        a = open(os.path.join(REPO, r['파일']), encoding='utf-8-sig').read().splitlines()
        bb = open(os.path.join(work, r['파일']), encoding='utf-8-sig').read().splitlines()
        n = int(r['줄']) - 1
        if len(a) != len(bb) or a[n] == bb[n]:
            unchanged.append(r['refs 번호'])
    res['change_rows_line_same'] = unchanged
    syn = []
    for f in allfiles:
        fp = os.path.join(work, f)
        if f.endswith('.py'):
            try:
                py_compile.compile(fp, doraise=True, cfile=os.path.join(work, '_pyc', f + 'c'))
            except py_compile.PyCompileError as e:
                # 원문도 같은 오류면 패치 원인 아님
                try:
                    py_compile.compile(os.path.join(REPO, f), doraise=True, cfile=os.path.join(work, '_pyc0', f + 'c')); syn.append([f, str(e)[-200:]])
                except py_compile.PyCompileError:
                    pass
        elif f.endswith('.js'):
            p = subprocess.run(['node', '--check', fp], capture_output=True, text=True, encoding='utf-8', errors='replace')
            if p.returncode:
                p0 = subprocess.run(['node', '--check', os.path.join(REPO, f)], capture_output=True, text=True)
                if p0.returncode == 0:
                    syn.append([f, p.stderr.strip()[-200:]])
    res['syntax_new_errors'] = syn
    res['sec'] = round(time.time() - t0, 1)
    res['pass'] = (not res['unlinked'] and not res['index_dup'] and not res['empty_act'] and not miss and not unchanged and not syn
                   and all(v['rc'] == 0 for v in res['apply_check'].values()) and all(v == 0 for v in res['apply'].values()))
    print(json.dumps(res, ensure_ascii=False, indent=1))
    if '--keep' not in sys.argv:
        shutil.rmtree(work, ignore_errors=True)
    return 0 if res['pass'] else 1

if __name__ == '__main__':
    sys.exit(main())
