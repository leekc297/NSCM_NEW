# -*- coding: utf-8 -*-
"""fe_gate_scan.py — UI/DB MODE 에서 기준선 이후 바뀐 화면의 게이트 막힘을 찾는다(VMO 작업 영역 FE · 개선안 20261201160654_VISION)

종전: 화면 게이트는 세션 종료 hook(harness-stop-gate.ps1), 체인 단계, 반영 게이트에서만 돌았다.
      세션 밖에서 고친 화면(VS Code 직접 편집, Download & Merge)의 막힌 항목은 그 화면 체인을 돌릴 때까지 VMO 가 몰랐다.
지금: harness.json repairScope 가 DB_FE(UI/DB MODE)일 때만
      nscm-fe git status(-uall) 의 features/<f>/src/pages/<폴더>/ 파일 중 tools/Harness/gate_baseline.tsv 와 SHA1 이 다른 파일(없는 파일 = D)이 있는 폴더를 찾아
      node tools/Harness/check.js --page <폴더> --json 을 돌린다(harness-stop-gate.ps1, flow-panel.js 와 같은 대상 계산).
      타입 검사, 린트, --final 은 돌리지 않는다(2026-09-02 지시). 막힌 항목(BLOCK)을 화면, 규칙별 묶음으로 낸다.
      DB MODE(DB_ONLY) = 'DB MODE 라 재지 않음', 묶음 0건. 측정 실패 화면 = kind ERROR 묶음, totals.error 로 따로 셈.
check.js 는 Doc/gen/<ID>/CHECK.md, CHECK.result.json, DOD.md 를 쓴다. 이 탐지기는 실행 전 세 파일을 읽어 두고 실행 뒤 되돌린다
(체인, 종료 hook 의 --final 결과를 덮지 않게. 없던 파일은 지움).
대상 제외 = tools/Harness/rules/fe_gate_scan_ignore.csv(pattern 이 '<화면ID>|<규칙>|<페이지 폴더>' 에 맞으면 제외. until 지난 행은 안 씀)

  python tools/Harness/verify/fe_gate_scan.py [--out <json>] [--if-changed]
  python tools/Harness/verify/fe_gate_scan.py --selftest
"""
import collections, csv, datetime, hashlib, json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    sys.path.append(os.path.dirname(HERE)); from vibe_ctx import project_root as _vc_root, harness_file as _vc_hf; ROOT = _vc_root(); HJ = _vc_hf()
except Exception:
    ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..')); HJ = os.path.join(ROOT, 'tools', 'Harness', 'harness.json')
sys.path.insert(0, HERE)
from scan_io import write_json
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_FE.json')
IGN = 'tools/Harness/rules/fe_gate_scan_ignore.csv'
CHECK_JS = os.path.join('tools', 'Harness', 'check.js')
RX_PAGE = re.compile(r'(features/[^/]+/src/pages/[^/]+)/')
RX_MENU = re.compile(r"export const MENU_ID = '([A-Z0-9_]+)' as const")
GEN_FILES = ('CHECK.md', 'CHECK.result.json', 'DOD.md')
WORKERS = 4; CHECK_TIMEOUT = 240; MAX_REFS = 4
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding='utf-8')
    except Exception:
        pass


def rd_csv(p):
    if not os.path.exists(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def ignores(root):
    today = datetime.date.today().isoformat(); out = []
    for r in rd_csv(os.path.join(root, IGN)):
        if r.get('pattern') and not (r.get('until') and r['until'] < today):
            out.append((re.compile(r['pattern'], re.I), r.get('reason') or ''))
    return out


def load_cfg(hj):
    with open(hj, encoding='utf-8-sig') as f:
        h = json.load(f)
    # 2026-12-16 VMO 20261213154425_SELF: 경로 키 상대 값을 프로젝트 루트(harness.json 이 HJ 면 ROOT, 아니면 tools/Harness 두 단계 위) 기준으로 풂
    try:
        from vibe_ctx import abs_harness_paths
    except ImportError:
        return h
    root = ROOT if os.path.abspath(hj) == os.path.abspath(HJ) else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(hj))))
    return abs_harness_paths(h, root)


def read_baseline(bf):
    """gate_baseline.tsv → (at, {경로: 해시}). 파일 없음 = None"""
    if not os.path.exists(bf):
        return None
    base, at = {}, ''
    with open(bf, encoding='utf-8-sig') as f:
        for i, ln in enumerate(f):
            ln = ln.rstrip('\r\n')
            if ln.startswith('#'):
                m = re.search(r'at=(\S+ \S+)', ln) if i == 0 else None
                at = m.group(1) if m else at
                continue
            k = ln.find('\t')
            if k > 0:
                base[ln[k + 1:]] = ln[:k]
    return at, base


def git_status(fe):
    r = subprocess.run(['git', '-c', 'core.quotepath=false', 'status', '--porcelain', '-uall'], cwd=fe, capture_output=True, timeout=60)
    if r.returncode != 0:
        raise RuntimeError(f'git status exit {r.returncode}: {r.stderr.decode("utf-8", "replace")[:160]}')
    return r.stdout.decode('utf-8', 'replace').splitlines()


def changed_files(fe, lines, base):
    """git status 줄 → 기준선과 다른 [(경로, 해시)] (harness-stop-gate.ps1 과 같은 계산)"""
    out = []
    for ln in lines:
        if not ln or len(ln) < 4:
            continue
        p = ln[3:].strip('"')
        if ' -> ' in p:
            p = p.split(' -> ')[-1].strip('"')
        if not RX_PAGE.search(p):
            continue
        full = os.path.join(fe, p); h = 'D'
        if os.path.isfile(full):
            try:
                with open(full, 'rb') as f:
                    h = hashlib.sha1(f.read()).hexdigest()
            except OSError:
                h = 'ERR'
        if base.get(p) != h:
            out.append((p, h))
    return sorted(out)


def menu_ids(page):
    ids = []
    for d, ds, fs in os.walk(page):
        ds[:] = [x for x in ds if x != 'node_modules']
        for n in fs:
            if n.endswith(('.ts', '.tsx')):
                try:
                    m = RX_MENU.search(open(os.path.join(d, n), encoding='utf-8', errors='replace').read())
                except OSError:
                    continue
                if m and m.group(1) not in ids:
                    ids.append(m.group(1))
    return ids


def keep_gen(gen_dir, names):
    """Doc/gen/<이름>/ 의 CHECK.md, CHECK.result.json, DOD.md 를 읽어 둠 → 되돌리는 함수"""
    saved = {}
    for n in names:
        for g in GEN_FILES:
            p = os.path.join(gen_dir, n, g)
            saved[p] = open(p, 'rb').read() if os.path.isfile(p) else None

    def restore():
        for p, b in saved.items():
            try:
                if b is None:
                    if os.path.isfile(p):
                        os.remove(p)
                else:
                    with open(p, 'wb') as f:
                        f.write(b)
            except OSError:
                pass
    return restore


def run_check_js(root, page, gen_dir):
    """check.js --page <폴더> --json → (dict, None) 또는 (None, 실패 사유)"""
    restore = keep_gen(gen_dir, menu_ids(page) + [os.path.basename(page)])
    try:
        r = subprocess.run(['node', os.path.join(root, CHECK_JS), '--page', page, '--json'], cwd=root, capture_output=True, timeout=CHECK_TIMEOUT)
    except subprocess.TimeoutExpired:
        return None, f'check.js {CHECK_TIMEOUT}초 넘음'
    except OSError as e:
        return None, f'check.js 실행 실패: {e}'
    finally:
        restore()
    out = r.stdout.decode('utf-8', 'replace')
    for ln in reversed(out.splitlines()):
        if ln.startswith('{'):
            try:
                return json.loads(ln), None
            except ValueError:
                break
    err = (r.stderr.decode('utf-8', 'replace') or out).strip().splitlines()
    return None, f'check.js exit {r.returncode} 결과 JSON 없음: {(err[-1] if err else "")[:160]}'


def scan(root, cfg_path=None, baseline=None, fe=None, status=None, check=None, if_sig=None):
    """if_sig 가 이번 입력의 sig 와 같으면 check.js 를 돌리지 않고 {'unchanged': True, 'sig': …}"""
    cfg_path = cfg_path or HJ
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    empty = lambda **k: dict({'at': now, 'scope': '', 'totals': {'changed_screens': 0, 'measured': 0, 'block': 0, 'error': 0}, 'cluster_count': 0, 'ignored': {}, 'clusters': [], 'sig': ''}, **k)
    try:
        cfg = load_cfg(cfg_path)
    except (OSError, ValueError) as e:
        raise RuntimeError(f'harness.json 읽기 실패: {e}')
    scope = cfg.get('repairScope') or ''
    if scope != 'DB_FE':
        if if_sig and if_sig == f'DB:{scope}':
            return {'unchanged': True, 'sig': if_sig}
        return empty(scope=scope, sig=f'DB:{scope}', note=f'DB MODE 라 재지 않음(repairScope {scope or "없음"}). 화면 소스는 UI/DB MODE 에서만 변경 대상')
    fe = fe or cfg.get('tobeDir') or os.path.join(root, 'nscm-fe')
    baseline = baseline or os.path.join(os.path.dirname(cfg_path), 'gate_baseline.tsv')
    b = read_baseline(baseline)
    if b is None:
        raise RuntimeError(f'기준선 없음: {baseline} (DB MODE 종료 hook 이 만듦)')
    at, base = b
    lines = status() if status else git_status(fe)
    ch = changed_files(fe, lines, base)
    pages = sorted({RX_PAGE.search(p).group(1) for p, _ in ch})
    gen_dir = cfg.get('genOutDir') or os.path.join(root, 'Doc', 'gen')
    ign = ignores(root)
    sig_src = [scope, at] + [f'{p}\t{h}' for p, h in ch]
    for p in (os.path.join(root, CHECK_JS), os.path.join(root, IGN)):
        sig_src.append(str(os.path.getmtime(p)) if os.path.exists(p) else '-')
    sig = hashlib.sha1('\n'.join(sig_src).encode('utf-8')).hexdigest()
    if if_sig and if_sig == sig:
        return {'unchanged': True, 'sig': sig}
    run = check or (lambda pg: run_check_js(root, os.path.join(fe, pg), gen_dir))
    targets = [pg for pg in pages if os.path.isdir(os.path.join(fe, pg))]
    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        res = list(ex.map(run, targets))
    groups = collections.OrderedDict(); ignored = collections.Counter(); measured = err = blocks = 0
    files_of = collections.defaultdict(list)
    for p, _ in ch:
        files_of[RX_PAGE.search(p).group(1)].append(p)
    for pg, (j, why) in zip(targets, res):
        if j is None:
            err += 1
            key = f'{os.path.basename(pg)}|ERROR'
            hit = next((r for rx, r in ign if rx.search(f'{os.path.basename(pg)}|ERROR|{pg}')), None)
            if hit is not None:
                ignored[hit] += 1; continue
            groups[key] = {'key': key, 'kind': 'ERROR', 'what': f'게이트 측정 실패 {pg}: {why}', 'count': 1, 'screens': [os.path.basename(pg)], 'page': pg, 'refs': [pg], 'files': files_of[pg][:MAX_REFS]}
            continue
        measured += 1; sid = j.get('id') or os.path.basename(pg)
        for f in j.get('findings') or []:
            if f.get('level') != 'BLOCK':
                continue
            code = f.get('code') or '?'
            hit = next((r for rx, r in ign if rx.search(f'{sid}|{code}|{pg}')), None)
            if hit is not None:
                ignored[hit] += 1; continue
            blocks += 1; key = f'{sid}|{code}'
            g = groups.setdefault(key, {'key': key, 'kind': code, 'what': f'{sid} {code} {f.get("msg", "")}', 'count': 0, 'screens': [sid], 'page': pg, 'refs': [], 'files': files_of[pg][:MAX_REFS]})
            g['count'] += 1
            if f.get('where') and len(g['refs']) < MAX_REFS:
                g['refs'].append(f'{pg}/{f["where"]}')
    cl = list(groups.values())
    for g in cl:
        if not g['refs']:
            g['refs'] = [g['page']]
    return {'at': now, 'scope': scope, 'baseline_at': at, 'changed_files': len(ch),
            'totals': {'changed_screens': len(targets), 'measured': measured, 'block': blocks, 'error': err},
            'cluster_count': len(cl), 'ignored': dict(ignored), 'clusters': cl, 'sig': sig,
            'note': f'UI/DB MODE · 기준선 {at} 이후 바뀐 화면 {len(targets)}개 측정 {measured} · 실패 {err}'}


def selftest():
    ok = True

    def chk(n, c, extra=''):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n + ('' if c else f' · {extra}'))
    root = tempfile.mkdtemp(prefix='fe_gate_scan_')
    try:
        fe = os.path.join(root, 'fe'); hd = os.path.join(root, 'tools', 'Harness'); os.makedirs(os.path.join(hd, 'rules'))
        pa, pb, pc = (f'features/scp/src/pages/{x}' for x in ('scp-a', 'scp-b', 'scp-c'))
        sha = lambda b: hashlib.sha1(b).hexdigest()
        for pg, body in ((pa, b'A2'), (pb, b'B1'), (pc, b'C2')):
            os.makedirs(os.path.join(fe, pg))
            with open(os.path.join(fe, pg, 'X.tsx'), 'wb') as f:
                f.write(body)
        bf = os.path.join(hd, 'gate_baseline.tsv')
        with open(bf, 'w', encoding='utf-8') as f:
            f.write(f'# gate_baseline at=2026-12-03 10:00:00 scope=DB_ONLY n=3\n{sha(b"A1")}\t{pa}/X.tsx\n{sha(b"B1")}\t{pb}/X.tsx\n{sha(b"C1")}\t{pc}/X.tsx\n')
        hj = os.path.join(hd, 'harness.json')
        wcfg = lambda s: open(hj, 'w', encoding='utf-8').write(json.dumps({'repairScope': s, 'genOutDir': os.path.join(root, 'gen')}))
        status = lambda: [f' M {pa}/X.tsx', f' M {pb}/X.tsx', f' M {pc}/X.tsx', ' M features/scp/src/shared/y.ts']
        ran = []

        def check(pg):
            ran.append(pg)
            if pg.endswith('scp-c'):
                return None, 'check.js exit 1 결과 JSON 없음'
            return {'id': 'SCP0001', 'block': 1, 'findings': [{'level': 'BLOCK', 'code': 'S00', 'msg': 'MENU_ID 없음', 'where': 'X.tsx:1'}, {'level': 'WARN', 'code': 'W1', 'msg': '경고'}]}, None
        wcfg('DB_FE')
        r = scan(root, hj, bf, fe, status, check)
        c1 = [c for c in r['clusters'] if c['kind'] == 'S00']
        chk('바뀐 화면 1개 = 막힘 1건(경고 제외)', len(c1) == 1 and c1[0]['count'] == 1 and c1[0]['key'] == 'SCP0001|S00' and r['totals']['block'] == 1, r['clusters'])
        chk('바뀌지 않은 화면 제외(기준선과 해시 같음), 화면 폴더 밖 파일 제외', pb not in ran and sorted(ran) == [pa, pc] and r['changed_files'] == 2, ran)
        e = [c for c in r['clusters'] if c['kind'] == 'ERROR']
        chk('측정 실패 = ERROR 묶음, totals.error 따로 셈', len(e) == 1 and r['totals']['error'] == 1 and r['totals']['measured'] == 1 and r['totals']['block'] == 1, r['totals'])
        with open(os.path.join(hd, 'rules', 'fe_gate_scan_ignore.csv'), 'w', encoding='utf-8') as f:
            f.write('pattern,reason,until,decided_at,by\n^SCP0001\\|S00\\|,시험 제외,,2026-12-03,시험\n^scp-c\\|ERROR,지난 행,2000-01-01,2026-12-03,시험\n')
        r2 = scan(root, hj, bf, fe, status, check)
        chk('예외 행 적용(막힘 0, ignored 1), until 지난 행은 안 씀(ERROR 남음)', r2['totals']['block'] == 0 and r2['ignored'] == {'시험 제외': 1} and [c['kind'] for c in r2['clusters']] == ['ERROR'], r2)
        chk('같은 입력 = 같은 sig', r2['sig'] == scan(root, hj, bf, fe, status, check)['sig'])
        ran.clear(); r4 = scan(root, hj, bf, fe, status, check, if_sig=r2['sig'])
        chk('--if-changed 같은 sig = check.js 안 돌리고 변경 없음', r4.get('unchanged') is True and not ran, ran)
        ran.clear(); wcfg('DB_ONLY')
        r3 = scan(root, hj, bf, fe, status, check)
        chk('DB MODE = 묶음 0건, check.js 안 돌림, note 에 DB MODE', r3['cluster_count'] == 0 and r3['clusters'] == [] and not ran and 'DB MODE' in r3['note'], r3)
        wcfg('DB_FE'); os.remove(bf)
        try:
            scan(root, hj, bf, fe, status, check); chk('기준선 없음 = 오류(빈 결과 안 냄)', False)
        except RuntimeError as ex:
            chk('기준선 없음 = 오류(빈 결과 안 냄)', '기준선 없음' in str(ex))
        g = os.path.join(root, 'gen', 'SCP0001'); os.makedirs(g)
        open(os.path.join(g, 'CHECK.md'), 'w', encoding='utf-8').write('final')
        rs = keep_gen(os.path.join(root, 'gen'), ['SCP0001'])
        open(os.path.join(g, 'CHECK.md'), 'w', encoding='utf-8').write('scan'); open(os.path.join(g, 'DOD.md'), 'w', encoding='utf-8').write('new'); rs()
        chk('check.js 가 쓴 CHECK.md 되돌림, 없던 DOD.md 지움', open(os.path.join(g, 'CHECK.md'), encoding='utf-8').read() == 'final' and not os.path.exists(os.path.join(g, 'DOD.md')))
        os.makedirs(os.path.join(fe, pa, 'sub'))
        open(os.path.join(fe, pa, 'sub', 'k.constants.ts'), 'w', encoding='utf-8').write("export const MENU_ID = 'SCP0009' as const;\n")
        chk('MENU_ID 찾기(하위 폴더 포함)', menu_ids(os.path.join(fe, pa)) == ['SCP0009'])
        rc = main(['--bogus'])
        chk('모르는 옵션 = 사용법, 종료 코드 2', rc == 2)
    finally:
        shutil.rmtree(root, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main(argv):
    bad = [x for x in argv if x.startswith('-') and x not in ('--selftest', '--out', '--if-changed')]
    if bad:   # 모르는 옵션 = 사용법 후 종료 코드 2(-h, --help 만이면 0)
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in argv:
        return selftest()
    val = lambda n, d: argv[argv.index(n) + 1] if n in argv and argv.index(n) + 1 < len(argv) else d
    out = val('--out', OUT_DEF)
    old_sig = None
    if '--if-changed' in argv and os.path.exists(out):
        try:
            old_sig = json.load(open(out, encoding='utf-8')).get('sig') or None
        except (OSError, ValueError):
            old_sig = None
    try:
        r = scan(ROOT, if_sig=old_sig)
    except (RuntimeError, OSError, subprocess.SubprocessError) as e:
        print(f'측정 실패: {e}'); return 1
    if r.get('unchanged'):
        print('변경 없음'); return 0
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    write_json(out, r, indent=1)
    print(f'{r["note"]} · 묶음 {r["cluster_count"]}개 {r["totals"]} · 제외 {sum(r["ignored"].values())}')
    for c in r['clusters'][:15]:
        print(f'  {c["kind"]} {c["count"]}건 {c["what"][:100]}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
