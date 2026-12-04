# -*- coding: utf-8 -*-
"""csharp-winforms 팩 자기 시험 · 2026-12-04 VMO 개선안 20261204080741_SELF_2

  python -u tools/packs/asis-lang/csharp-winforms/selftest.py [--screen SCP0005] [--keep]

T1 pack.json 필드(name, axis, provides, skills, requires)
T2 pack.json members, rules = Doc/vm_multi_project/p5/pack_members.csv 의 csharp-winforms 행(코드 행, P0 분류표 행) 1:1 · members 파일 존재
T3 contract_v1.json asisLang 축 계약 함수와 인자 = contract.py CONTRACTS
T4 asisParser.parse: SCP0005 Fact Pack 을 감싼 함수로 임시 폴더 A 에, 같은 dotnet pack 명령 직접 실행으로 임시 폴더 B 에 만들어 파일별 sha256 비교(차이 0 이면 PASS)
   임시 폴더 입력 = Doc/asisfacts 최상위 파일 하드링크 + db 폴더 연결(junction). 원본 Doc/asisfacts 에는 쓰지 않음
   정본 Doc/asisfacts/screens/<ID> 의 같은 이름 파일과 해시 비교는 참고로만 출력(판정 제외, 다른 도구가 같은 폴더에 씀)
T5 asisParser.crosscheck: crosscheck.py main() 과 인자(--root, --out, --config) 존재 확인(실행 안 함, 전체 소스 스캔)
T6 asisLive: asis_live_run.py main() 과 인자, 시나리오 형식("set" name, value), open_cmd 가 만든 인자가 argparse 와 일치(실행 안 함, 런처 구동)
종료코드 0 = ALL PASS, 1 = FAIL 있음
"""
import argparse, ast, csv, hashlib, inspect, json, os, re, shutil, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import contract as C  # noqa: E402

for s in (sys.stdout, sys.stderr):
    try:
        s.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

ROOT = C._project_root()
RESULTS = []


def rec(name, ok, msg):
    RESULTS.append((name, ok))
    print('[%s] %s %s' % ('PASS' if ok else 'FAIL', name, msg), flush=True)


def t1(pack):
    want = {'name': 'csharp-winforms', 'axis': 'asisLang', 'provides': ['asisParser', 'asisLive'],
            'skills': ['csharp-expert', 'winforms-expert'], 'requires': ['dotnet', 'python']}
    bad = [k for k, v in want.items() if pack.get(k) != v]
    files = [pack.get('entry'), pack.get('selftest')]
    miss = [f for f in files if not f or not os.path.isfile(os.path.join(HERE, f))]
    rec('T1 pack.json 필드', not bad and not miss, '다른 필드 %s, 없는 파일 %s' % (bad or 0, miss or 0))


def t2(pack):
    src = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p5', 'pack_members.csv')
    with open(src, encoding='utf-8-sig') as f:
        rows = [r for r in csv.DictReader(f) if r['팩'] == 'csharp-winforms']
    code = sorted(r['파일'] for r in rows if r['원천'] == '코드')
    rid = re.compile(r'^P0 분류표 ([A-Z]+-?[A-Z0-9]*\d+)\(')
    rule = sorted((rid.match(r['원천']).group(1) if rid.match(r['원천']) else '?' + r['원천'], r['파일']) for r in rows if r['원천'] != '코드')
    pm = sorted(m['file'] for m in pack.get('members', []))
    pr = sorted((r['id'], r['file']) for r in pack.get('rules', []))
    lost_m = sorted(set(code) - set(pm)); extra_m = sorted(set(pm) - set(code))
    lost_r = sorted(set(rule) - set(pr)); extra_r = sorted(set(pr) - set(rule))
    nofile = [p for p in pm if not os.path.exists(os.path.join(ROOT, p))]
    ok = code == pm and rule == pr and not nofile and len(rows) == len(pm) + len(pr)
    rec('T2 members, rules = pack_members.csv', ok,
        'CSV %d행(코드 %d, 룰 %d) · pack members %d, rules %d · 빠짐 %d/%d · 더 있음 %d/%d · 없는 파일 %d%s' % (
            len(rows), len(code), len(rule), len(pm), len(pr), len(lost_m), len(lost_r), len(extra_m), len(extra_r), len(nofile),
            (' ' + str((lost_m + extra_m + nofile)[:5] + (lost_r + extra_r)[:5])) if not ok else ''))


def t3():
    with open(os.path.join(ROOT, 'tools', 'packs', 'contract_v1.json'), encoding='utf-8') as f:
        cv = json.load(f)
    axis = next(a for a in cv['axes'] if a['key'] == 'asisLang')
    names = axis['required'] + axis['optional']
    probs = []
    for c in cv['contracts']:
        if c['name'] not in names:
            continue
        impl = C.CONTRACTS.get(c['name'])
        if impl is None:
            probs.append('계약 없음 ' + c['name']); continue
        for fn in c['functions']:
            f = impl.get(fn['name'])
            if f is None:
                probs.append('함수 없음 %s.%s' % (c['name'], fn['name'])); continue
            params = list(inspect.signature(f).parameters)
            miss = [a for a in fn['args'] if a not in params]
            if miss:
                probs.append('인자 없음 %s.%s %s' % (c['name'], fn['name'], miss))
    rec('T3 계약 함수, 인자 = contract_v1.json', not probs, '계약 %s · 문제 %s' % (names, probs or 0))


def _mirror(src, dst):
    """src(Doc/asisfacts) 최상위 파일 = 하드링크(실패면 복사), db = junction. 반환 방식 문자열"""
    os.makedirs(dst)
    how = {'link': 0, 'copy': 0}
    for n in os.listdir(src):
        p = os.path.join(src, n)
        if os.path.isfile(p):
            try:
                os.link(p, os.path.join(dst, n)); how['link'] += 1
            except OSError:
                shutil.copy2(p, os.path.join(dst, n)); how['copy'] += 1
    db = os.path.join(src, 'db')
    if os.path.isdir(db):
        import _winapi
        _winapi.CreateJunction(db, os.path.join(dst, 'db'))
        how['db'] = 'junction'
    return how


def _unmirror(dst):
    j = os.path.join(dst, 'db')
    if os.path.isdir(j):
        os.rmdir(j)          # junction 만 지움(원본 db 그대로)
    shutil.rmtree(dst, ignore_errors=True)


def _hashes(base, sid):
    out = {}
    d = os.path.join(base, 'screens', sid)
    for dp, _, fns in os.walk(d):
        for fn in fns:
            p = os.path.join(dp, fn)
            with open(p, 'rb') as f:
                out[os.path.relpath(p, d).replace('\\', '/')] = hashlib.sha256(f.read()).hexdigest()
    idx = os.path.join(base, 'screens', '_index.csv')
    if os.path.isfile(idx):
        with open(idx, 'rb') as f:
            out['../_index.csv'] = hashlib.sha256(f.read()).hexdigest()
    return out


def t4(sid, keep):
    cfg = C._cfg()
    src = cfg['outDir']
    if not os.path.isfile(C.ASISFACTS_DLL):
        rec('T4 asisParser.parse %s 해시' % sid, False, 'AsisFacts.dll 없음 ' + C.ASISFACTS_DLL); return
    tmp = tempfile.mkdtemp(prefix='cw_pack_selftest_')
    a, b = os.path.join(tmp, 'A_contract'), os.path.join(tmp, 'B_direct')
    try:
        ha = _mirror(src, a); _mirror(src, b)
        t0 = time.time()
        res = C.parse(screen=sid, outDir=a)
        ta = time.time() - t0
        cmd = ['dotnet', C.ASISFACTS_DLL, 'pack', '--config', C.ASISFACTS_CFG, '--out', b, sid]
        t0 = time.time()
        p = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=900)
        tb = time.time() - t0
        A, B = _hashes(a, sid), _hashes(b, sid)
        diff = sorted(k for k in set(A) | set(B) if A.get(k) != B.get(k))
        ok = res.get('status') == 'ok' and p.returncode == 0 and len(A) > 0 and not diff
        rec('T4 asisParser.parse %s 해시' % sid, ok,
            '감싼 함수 status=%s code=%s %.1f초 · 직접 실행 code=%s %.1f초 · 파일 A %d, B %d · 해시 차이 %d%s · 입력 %s' % (
                res.get('status'), res.get('code'), ta, p.returncode, tb, len(A), len(B), len(diff),
                (' ' + str(diff[:10])) if diff else '', ha))
        if not ok:
            print('  감싼 함수 stderr:', (res.get('stderr') or res.get('why') or '')[-800:])
            print('  직접 실행 stderr:', (p.stderr or '')[-800:])
        canon = _hashes(src, sid)
        same = [k for k in A if k in canon and canon[k] == A[k]]
        other = [k for k in A if k in canon and canon[k] != A[k]]
        print('  참고(판정 제외): 정본 %s 같은 이름 파일 %d개 중 해시 같음 %d, 다름 %d%s' % (
            os.path.join(src, 'screens', sid), len(same) + len(other), len(same), len(other), (' ' + str(other[:10])) if other else ''), flush=True)
    finally:
        if keep:
            print('  임시 폴더 유지:', tmp)
        else:
            _unmirror(a); _unmirror(b); shutil.rmtree(tmp, ignore_errors=True)


def _argparse_opts(path):
    """소스의 add_argument 첫 인자 목록(정적 읽기)"""
    tree = ast.parse(open(path, encoding='utf-8').read())
    names, funcs = [], set()
    for n in ast.walk(tree):
        if isinstance(n, ast.FunctionDef):
            funcs.add(n.name)
        if isinstance(n, ast.Call) and getattr(n.func, 'attr', '') == 'add_argument' and n.args and isinstance(n.args[0], ast.Constant):
            names.append(n.args[0].value)
    return names, funcs


def t5():
    p = C.CROSSCHECK_PY
    if not os.path.isfile(p):
        rec('T5 asisParser.crosscheck 진입점', False, '파일 없음 ' + p); return
    names, funcs = _argparse_opts(p)
    want = ['--root', '--out', '--config']
    miss = [w for w in want if w not in names]
    cmd = C.crosscheck_cmd('R', 'O', 'G')
    ok = 'main' in funcs and not miss and cmd[-6:] == ['--root', 'R', '--out', 'O', '--config', 'G']
    rec('T5 asisParser.crosscheck 진입점', ok, 'main %s · 인자 %s · 없는 인자 %s (실행 안 함)' % ('main' in funcs, names, miss or 0))


def t6():
    p = C.ASISLIVE_RUN_PY
    if not os.path.isfile(p):
        rec('T6 asisLive 진입점', False, '파일 없음 ' + p); return
    names, funcs = _argparse_opts(p)
    want = ['id', '--find-timeout', '--rows', '--no-find', '--keep', '--scenario']
    miss = [w for w in want if w not in names]
    cmd = C.open_cmd('scp0005', findTimeout=10, rows=5, noFind=True, keep=True, scenario='x.json')
    used = [a for a in cmd[4:] if a.startswith('--')]
    unknown = [a for a in used if a not in names]
    src = open(p, encoding='utf-8').read()
    sc_ok = '"set": [{"name": "<컨트롤 이름>", "value": "<값>"}' in src
    ok = 'main' in funcs and 'load_scenario' in funcs and not miss and not unknown and cmd[3] == 'SCP0005' and sc_ok
    rec('T6 asisLive 진입점', ok, 'main %s · 인자 %s · 없는 인자 %s · open_cmd 인자 %s 중 모르는 인자 %s · 시나리오 형식 %s (실행 안 함)' % (
        'main' in funcs, names, miss or 0, used, unknown or 0, sc_ok))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--screen', default='SCP0005')
    ap.add_argument('--keep', action='store_true', help='임시 폴더 남김')
    a = ap.parse_args()
    t0 = time.time()
    pack = C.pack_info()
    for f in (lambda: t1(pack), lambda: t2(pack), t3, lambda: t4(a.screen.upper(), a.keep), t5, t6):
        try:
            f()
        except Exception as e:  # 시험 함수 예외 = FAIL
            rec(getattr(f, '__name__', 'test'), False, '예외 %s: %s' % (type(e).__name__, e))
    fails = [n for n, ok in RESULTS if not ok]
    print('%s · %d/%d PASS · %.1f초' % ('ALL PASS' if not fails else 'FAIL ' + ', '.join(fails), len(RESULTS) - len(fails), len(RESULTS), time.time() - t0))
    return 0 if not fails else 1


if __name__ == '__main__':
    sys.exit(main())
