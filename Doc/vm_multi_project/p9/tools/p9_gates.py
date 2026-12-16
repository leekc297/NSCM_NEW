# -*- coding: utf-8 -*-
"""p9_gates.py : P9 리허설 게이트 1~6 실행기 (개선안 20261209103408_SELF, 2026-12-09)

P12 임시 스크립트(%TEMP%\\p12_gates_re1020\\p12_gates.py, p12_gate6.py, run_p12.py)를 저장소로 옮긴 것.
판정 식은 P12 와 같음. 게이트 1~4 는 Doc/vm_multi_project/p4/p4_bundle.py 의 gate1_judge, gate2, gate3, cmp_rows 를 부름.
다른 점은 루트 2개를 인자로 받는 것뿐임.
  --project  프로젝트 루트(NSCM). 명령 cwd, Doc/verify, Doc/asisfacts, Doc/vm_multi_project 기준
  --core     CORE 루트(VibeCore). VM 도구(tools/VibeManager, tools/Harness, tools/AsisFacts)를 CORE 에서 먼저 찾고 없으면 프로젝트에서 찾음
             이동 전 저장소 그대로 시험할 때는 --core 를 --project 와 같게 줌
  --out      결과 폴더. gate1_run_all.txt, gate2_selfcheck.txt, gate3_paths.json, gate4_factpack.json, gate5_ledger.json,
             gate6_assets.json, compare.json 을 씀. 프로젝트 루트, CORE 루트 안은 거절함(저장소 gate 결과 파일을 덮지 않음)
  --ref      대조 기준 폴더(기본 <project>/Doc/vm_multi_project/p12). GATE_PASS 의 게이트 1 파일 수, 게이트 5 행 차이와
             gate3_paths.json 차이 키, gate5_ledger.json 행 수, gate6_assets.json 차이 목록을 대조값으로 씀
  --changed  변경 파일 목록 JSON({"files": [...], "proposals": {id: {"changed_files": [...]}}}). 없으면 빈 목록
             차이 원인을 '변경 파일'과 '변경 파일 밖'으로 나눌 때 씀(P12 의 p12_changed.json 과 같은 형식)
  --gates    실행할 게이트(기본 1,2,3,4,5,6)
             게이트 4 만 실행하면 실행 전 확인이 CheckList 계열만 막음(engine_selfcheck, ledger.py 실행 중에도 진행)
  --force    실행 전 CheckList, 검증 실행 확인에서 걸려도 진행
  하위 실행 환경 변수 VIBE_PROJECT=--project, VIBE_CORE=--core 로 덮음(두 루트가 같으면 VIBE_CORE 지움). 결과 JSON ctx_env

사용
  python -u Doc/vm_multi_project/p9/tools/p9_gates.py --project C:\\Projects\\NSCM --core C:\\Projects\\NSCM --out %TEMP%\\p9_gates_x
  python -u Doc/vm_multi_project/p9/tools/p9_gates.py --selftest
종료 코드 0 = compare.json ok true(게이트 1, 5 실행 = match true, 미실행 = 실행한 게이트 모두 pass), 1 = 대조 다름 또는 게이트 pass 아님, 2 = 인자 오류, 3 = CheckList, 검증 실행 중
되돌리기: 이 파일 삭제
"""
import argparse
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
P4_DIR = os.path.abspath(os.path.join(HERE, '..', '..', 'p4'))
sys.path.insert(0, P4_DIR)
import p4_bundle as PB  # noqa: E402

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

now = PB.now
sha = PB.sha
BUSY_CHECKLIST = ('checklist_run', 'run_verify', 'row_run', 'e2e_suite', 'eg_chain', 'run-e2e', 'playwright',
                  'unverified_resolve')
BUSY_PAT = BUSY_CHECKLIST + ('engine_selfcheck', 'ledger.py')
# 개선안 20261209131443_SELF: 게이트 4(Fact Pack 재생성)는 임시 폴더에만 써서 CheckList 계열만 막음. 없는 게이트는 BUSY_PAT
BUSY_BY_GATE = {'4': BUSY_CHECKLIST}
FILES = {'1': 'gate1_run_all.txt', '2': 'gate2_selfcheck.txt', '3': 'gate3_paths.json',
         '4': 'gate4_factpack.json', '5': 'gate5_ledger.json', '6': 'gate6_assets.json'}
GATE_LIMIT = 570  # 게이트마다 상한(P12 와 같음)
DEADLINE = [None]
CTX_ENV = [{}]  # 하위 실행 맥락(VIBE_PROJECT, VIBE_CORE). main 이 채움. 값 None = 물려받은 값 지움
_run0 = PB.run


# 개선안 20261209151829_SELF: 사본 측정 때 하위 실행(ledger.py 등 vibe_ctx 사용 도구)이 VMO 가 물려준
# 원본 VIBE_PROJECT 를 보지 않게 --project, --core 로 덮음. 같은 루트면 VIBE_CORE 를 지움
def ctx_env_of(project, core):
    p, c = os.path.abspath(project), os.path.abspath(core)
    same = os.path.normcase(os.path.normpath(p)) == os.path.normcase(os.path.normpath(c))
    return {'VIBE_PROJECT': p, 'VIBE_CORE': None if same else c}


def env_with_ctx(extra=None, base=None):
    e = dict(os.environ if base is None else base)
    for k, v in list(CTX_ENV[0].items()) + list((extra or {}).items()):
        if v is None:
            e.pop(k, None)
        else:
            e[k] = v
    return e


def _run_cap(cmd, cwd, timeout, log=None, env=None):
    if DEADLINE[0]:
        left = int(DEADLINE[0] - datetime.datetime.now().timestamp())
        timeout = max(1, min(timeout, left))
    return _run0(cmd, cwd, timeout, log, dict(CTX_ENV[0], **(env or {})))


PB.run = _run_cap


def mtime(p):
    try:
        return datetime.datetime.fromtimestamp(os.path.getmtime(p)).strftime('%Y-%m-%d %H:%M:%S')
    except OSError:
        return None


def rj(p):
    with open(p, 'r', encoding='utf-8-sig') as f:
        return json.load(f)


def inside(child, parent):
    c, p = os.path.normcase(os.path.abspath(child)), os.path.normcase(os.path.abspath(parent))
    return c == p or c.startswith(p.rstrip('\\/') + os.sep)


class Run:
    def __init__(self, project, core, out, ref, changed):
        self.project = os.path.abspath(project)
        self.core = os.path.abspath(core)
        self.out = os.path.abspath(out)
        self.ref = os.path.abspath(ref or os.path.join(self.project, 'Doc', 'vm_multi_project', 'p12'))
        self.work = os.path.join(self.out, 'work')
        ch = rj(changed) if changed else {'files': [], 'proposals': {}}
        self.changed_src = changed or '(없음)'
        self.changed = set(ch.get('files') or [])
        self.proposals = ch.get('proposals') or {}
        self.pre = None
        self.used = {}
        self.ctx_env = ctx_env_of(self.project, self.core)

    # CORE 먼저, 없으면 프로젝트. 어느 쪽을 썼는지 기록
    def tool(self, rel):
        for side, root in (('core', self.core), ('project', self.project)):
            p = os.path.join(root, *rel.split('/'))
            if os.path.exists(p):
                self.used[rel] = side
                return p
        self.used[rel] = 'missing'
        return os.path.join(self.core, *rel.split('/'))

    def proj(self, *a):
        return os.path.join(self.project, *a)

    def ref_json(self, name):
        p = os.path.join(self.ref, name)
        return rj(p) if os.path.isfile(p) else {}

    def cls(self, rel):
        rel = rel.replace('\\', '/')
        hit = rel in self.changed
        return {'file': rel, 'modified': mtime(self.proj(*rel.split('/'))), 'changed': hit,
                'cause': '변경 파일' if hit else '변경 파일 밖'}

    def head(self, title, cmd):
        return {'tool': 'Doc/vm_multi_project/p9/tools/p9_gates.py', 'gate': title, 'command': cmd,
                'project_root': self.project, 'core_root': self.core, 'ref': self.ref, 'precheck': self.pre,
                'ctx_env': self.ctx_env,
                'change_set': {'count': len(self.changed), 'source': self.changed_src}}

    def wj(self, name, d):
        PB.wjson(os.path.join(self.out, name), d)
        print(f'[{now()}] 작성 {name} pass={d.get("pass")}', flush=True)

    def txt_out(self, name, title, t, e, line, log):
        hdr = (f'# P9 {title}\n# 프로젝트 루트 {self.project} CORE 루트 {self.core}\n# 측정 {t} ~ {e}\n'
               f'# 실행 전 CheckList, 검증 실행 확인 {self.pre["at"]} 실행 중 {len(self.pre["busy"])}건\n{line}\n')
        with open(os.path.join(self.out, name), 'w', encoding='utf-8', newline='\n') as f:
            f.write(hdr + log)
        print(f'[{now()}] 작성 {name}', flush=True)

    def fail_out(self, w, why, t):
        name = FILES[w]
        if name.endswith('.txt'):
            with open(os.path.join(self.out, name), 'w', encoding='utf-8', newline='\n') as f:
                f.write(f'# P9 게이트 {w}\n# 측정 {t} ~ {now()}\n# 판정 pass=False 종료 코드 실패 사유 {why}\n')
        else:
            d = self.head(f'{w} 실패', 'p9_gates.py --gates ' + w)
            d.update({'started': t, 'finished': now(), 'pass': False, 'exit_code': 'fail', 'why': why})
            PB.wjson(os.path.join(self.out, name), d)
        print(f'[{now()}] 실패 기록 {name}: {why}', flush=True)


# 실행할 게이트들의 겹침 패턴 합집합(BUSY_PAT 순서 유지). 게이트를 안 주면 BUSY_PAT 전체
def busy_pats(gates=None):
    if not gates:
        return BUSY_PAT
    need = {k for w in gates for k in BUSY_BY_GATE.get(w, BUSY_PAT)}
    return tuple(k for k in BUSY_PAT if k in need)


def busy_hits(rows, pats, me, skip_self='p9_gates'):
    hit = []
    for r in rows:
        c = r.get('CommandLine') or ''
        if r.get('ProcessId') == me or skip_self in c or 'Get-CimInstance' in c:
            continue
        if any(k in c for k in pats):
            hit.append({'pid': r.get('ProcessId'), 'name': r.get('Name'), 'cmd': c[:240]})
    return hit


def precheck(gates=None):
    pats = busy_pats(gates)
    ps =['powershell', '-NoProfile', '-Command',
          'Get-CimInstance Win32_Process | Select-Object ProcessId,Name,CommandLine | ConvertTo-Json -Compress']
    cp = subprocess.run(ps, capture_output=True, timeout=120)
    rows = json.loads(cp.stdout.decode('utf-8', 'replace') or '[]')
    rows = rows if isinstance(rows, list) else [rows]
    hit = busy_hits(rows, pats, os.getpid())
    return {'at': now(), 'gates': gates, 'method': 'Win32_Process 명령줄에 ' + ', '.join(pats) + ' 포함 여부',
            'processes': len(rows), 'busy': hit, 'ok': not hit}


# ── 게이트 1: run_all.js (판정 = p4_bundle.gate1_judge) ──
def g1(R):
    bd = os.path.join(R.work, 'g1'); os.makedirs(bd, exist_ok=True)
    log = os.path.join(bd, 'gate1_run_all.txt')
    if os.path.exists(log):
        os.remove(log)
    ra = R.tool('tools/VibeManager/test/run_all.js')
    vm = os.path.dirname(os.path.dirname(ra))
    t = now()
    rc, out, sec = PB.run(['node', ra, vm], R.project, 3600, log)
    r = PB.gate1_judge(rc, out, sec)
    e = now()
    if not PB.gate1_result_json(out):
        rf = next((l.split(' ', 1)[1].strip() for l in reversed(out.splitlines()) if l.startswith('RESULT_FILE ')), None)
        if rf and os.path.exists(rf):
            r = PB.gate1_judge(rc, 'RESULT ' + json.dumps(rj(rf), ensure_ascii=False), sec)
            r['result_file'] = rf
    fc = [R.cls('tools/VibeManager/test/' + os.path.basename(x)) for x in r['failed_files'] if x]
    chc = sum(1 for c in fc if c['changed'])
    line = (f'# 판정 pass={r["pass"]} 종료 코드 {rc} 파일 {r["files_ok"]}/{r["files_total"]} PASS {r["pass_count"]} '
            f'FAIL {r["fail_count"]} 실패 파일 {r["failed_files"]} 변경 파일 원인 차이 {chc}\n'
            f'# 명령: node {ra} {vm} (cwd {R.project})')
    R.txt_out('gate1_run_all.txt', '게이트 1 VM 시험 run_all.js', t, e, line, open(log, encoding='utf-8').read())
    r.update(started=t, finished=e, run_all=ra, failed_cls=fc, changed_cause_diff=chc)
    PB.wjson(os.path.join(R.work, 'g1.json'), r)
    return r


# ── 게이트 2: inventory_check.py, engine_selfcheck.py (판정 = p4_bundle.gate2 와 같음) ──
def g2(R):
    bd = os.path.join(R.work, 'g2'); os.makedirs(bd, exist_ok=True)
    log = os.path.join(bd, 'gate2_selfcheck.txt')
    if os.path.exists(log):
        os.remove(log)
    inv = R.tool('scripts/rules/inventory_check.py')
    esc = R.tool('tools/Harness/verify/engine_selfcheck.py')
    t = now()
    a = PB.run([sys.executable, '-u', inv], R.project, 600, log)
    b = PB.run([sys.executable, '-u', esc], R.project, 1800, log)
    e = now()
    r = {'inventory_check': {'path': inv, 'rc': a[0], 'sec': a[2], 'pass_line': '== PASS ==' in a[1]},
         'engine_selfcheck': {'path': esc, 'rc': b[0], 'sec': b[2], 'pass_line': '[selfcheck] PASS' in b[1],
                              'summary': next((l for l in b[1].splitlines() if l.startswith('[selfcheck] full')), '')}}
    r['pass'] = a[0] == 0 and b[0] == 0 and r['inventory_check']['pass_line'] and r['engine_selfcheck']['pass_line']
    line = (f'# 판정 pass={r["pass"]} inventory_check 종료 코드 {a[0]} PASS 줄 {r["inventory_check"]["pass_line"]}, '
            f'engine_selfcheck 종료 코드 {b[0]} PASS 줄 {r["engine_selfcheck"]["pass_line"]} {r["engine_selfcheck"]["summary"]}')
    R.txt_out('gate2_selfcheck.txt', '게이트 2 engine_selfcheck.py, inventory_check.py', t, e, line, open(log, encoding='utf-8').read())
    r.update(started=t, finished=e)
    PB.wjson(os.path.join(R.work, 'g2.json'), r)
    return r


# ── 게이트 3: paths() 전후 비교 (p4_bundle.gate3, 판정 = P12 g3) ──
def g3_root_norm(rows, project, core, raw_keys):
    """compare2 행에서 after 의 사본 루트(project, core)를 기준 root 로 바꿔 다시 비교함.
    반환 = (바꾼 뒤에도 다른 env 밖 키, 루트 글자만 달랐던 키)"""
    base_root = next((x.get('before') for x in rows if x.get('key') == 'root'), None)
    if not base_root or not rows:
        return list(raw_keys), []
    roots = sorted({os.path.normcase(os.path.abspath(p)) for p in (project, core)}, key=len, reverse=True)

    def norm(v):
        if not isinstance(v, str):
            return v
        nv = os.path.normcase(v)
        for rt in roots:
            if nv == rt or nv.startswith(rt + os.sep):
                return os.path.normcase(base_root) + nv[len(rt):]
        return nv

    left, root_only = [], []
    for x in rows:
        if x.get('same') or x.get('env_key'):
            continue
        b, a = x.get('before'), x.get('after')
        if isinstance(b, str) and norm(a) == os.path.normcase(b):
            root_only.append(x.get('key'))
        else:
            left.append(x.get('key'))
    return left, root_only


def g3(R):
    bd = os.path.join(R.work, 'g3')
    if os.path.isdir(bd):
        shutil.rmtree(bd)
    os.makedirs(bd)
    t = now(); r = PB.gate3(PB.Ctx(R.project), bd); e = now()
    ref = R.ref_json('gate3_paths.json')
    refk = {x['key'] for x in ref.get('diff_keys', [])}
    # 개선안 20261213205502_SELF: 사본 루트(--project, --core)를 기준 루트로 바꿔 baseline 과 비교함
    keys = {}
    for c in r['cases']:
        pd = os.path.join(bd, c['dir'], 'paths_diff.json')
        pdj = PB.rjson(pd) if os.path.isfile(pd) else {}
        s = pdj.get('summary', {})
        c['diff_non_env_keys_raw'] = s.get('compare2_vs_baseline', {}).get('diff_non_env_keys') or []
        c['diff_non_env_keys'], c['root_only_keys'] = g3_root_norm(pdj.get('compare2') or [], R.project, R.core,
                                                                   c['diff_non_env_keys_raw'])
        for k in c['diff_non_env_keys']:
            keys.setdefault(str(k if not isinstance(k, dict) else k.get('key')), []).append(c['case'])
    diff_cls = [{'key': k, 'cases': cs, 'ref_known': k in refk,
                 'cause': '기준 결과에 같은 차이' if k in refk else '원인 확인 필요'} for k, cs in keys.items()]
    d = R.head('3 paths() 전후 비교', 'p4_bundle.gate3 = Doc/vm_multi_project/p1/p1_paths_diff.js main() 3경우')
    d.update({'started': t, 'finished': e, 'baseline': r['baseline'], 'cases': r['cases'],
              'diff_vs_p0_calc_total': sum(c['diff_vs_p0_calc'] or 0 for c in r['cases']),
              'diff_vs_baseline_non_env_total': sum(c['diff_vs_baseline_non_env'] for c in r['cases']),
              'diff_keys': diff_cls, 'p1_result_sha256_after': r['p1_result_sha256_after'],
              'new_cause_diff': sum(1 for x in diff_cls if not x['ref_known']), 'tool_pass': r['pass'],
              'exit_codes': [c['rc'] for c in r['cases']]})
    d['ref_compare'] = {'ref_diff_vs_p0_calc_total': ref.get('diff_vs_p0_calc_total'),
                        'ref_diff_vs_baseline_non_env_total': ref.get('diff_vs_baseline_non_env_total'), 'ref_pass': ref.get('pass')}
    d['exit_code'] = 0 if all(c['rc'] == 0 for c in r['cases']) else d['exit_codes']
    d['ref_known_diff'] = [x['key'] for x in diff_cls if x['ref_known']]
    d['root_only_keys_total'] = sum(len(c['root_only_keys']) for c in r['cases'])
    d['pass'] = all(c['keys'] for c in r['cases']) and d['new_cause_diff'] == 0
    d['pass_rule'] = ('3경우 키 수 1 이상, 사본 루트를 기준 루트로 바꾼 값의 기준 대비 차이 중 기준 결과(--ref)에 없는 키 0. '
                      '종료 코드, 종전 계산식 대비 차이, 기준 결과에 있는 차이(ref_known_diff)는 참고로 적음')
    R.wj('gate3_paths.json', d)
    return d


# ── 게이트 4: Fact Pack 재생성 해시 (p4_bundle.gate4 와 같은 식, AsisFacts.exe 위치만 CORE 우선) ──
def g4(R, screens=PB.SCREENS):
    base = rj(R.proj('Doc', 'vm_multi_project', 'p0', 'baseline.json'))['screens']['items']
    exe = R.tool('tools/AsisFacts/_bin/AsisFacts.exe')
    af = R.proj('Doc', 'asisfacts')
    tmp = tempfile.mkdtemp(prefix='p9_g4_')
    out = os.path.join(tmp, 'out')
    t = now()
    r = {'exe_sha256': sha(exe)}
    try:
        os.makedirs(out)
        for name in os.listdir(af):
            p = os.path.join(af, name)
            if os.path.isfile(p):
                shutil.copy2(p, os.path.join(out, name))
        shutil.copytree(os.path.join(af, 'db'), os.path.join(out, 'db'))
        rc, o, sec = PB.run([exe, 'pack'] + screens + ['--out', out], R.project, 1200)
        r['pack'] = {'rc': rc, 'seconds': sec, 'stdout': o.strip().splitlines()[-4:]}
        tot = {'baseline': 0, 'current_same_as_baseline': 0, 'generated_same_as_baseline': 0,
               'generated_diff': 0, 'not_generated_by_pack': 0, 'generated_not_in_baseline': 0, 'current_diff': 0}
        per = {}
        for sid in screens:
            it = base[sid]
            bmap = {f['name']: f['sha256'] for f in it['files']}
            gdir = os.path.join(out, 'screens', sid)
            gen = {}
            if os.path.isdir(gdir):
                for root, _, fs in os.walk(gdir):
                    for fn in fs:
                        rel = os.path.relpath(os.path.join(root, fn), gdir).replace('\\', '/')
                        if '.bak' not in fn:
                            gen[rel] = sha(os.path.join(root, fn))
            cdir = R.proj(*it['factpack_dir'].replace('\\', '/').split('/'))
            cur_diff = [nm for nm, h in bmap.items() if sha(os.path.join(cdir, nm)) != h]
            g_same = [nm for nm in gen if nm in bmap and gen[nm] == bmap[nm]]
            g_diff = [nm for nm in gen if nm in bmap and gen[nm] != bmap[nm]]
            g_new = [nm for nm in gen if nm not in bmap]
            per[sid] = {'baseline_files': len(bmap), 'generated_files': len(gen), 'generated_same_as_baseline': len(g_same),
                        'generated_diff': g_diff, 'generated_not_in_baseline': g_new, 'current_diff': cur_diff}
            tot['baseline'] += len(bmap)
            tot['current_same_as_baseline'] += len(bmap) - len(cur_diff)
            tot['current_diff'] += len(cur_diff)
            tot['generated_same_as_baseline'] += len(g_same)
            tot['generated_diff'] += len(g_diff)
            tot['generated_not_in_baseline'] += len(g_new)
            tot['not_generated_by_pack'] += len(bmap) - len(gen) + len(g_new)
        r['totals'] = tot
        r['screens'] = per
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    cur = []
    for sid, v in r.get('screens', {}).items():
        for nm in v['current_diff']:
            cur.append(R.cls(f'Doc/asisfacts/screens/{sid}/{nm}'))
    gen = [{'file': f'(생성)/{sid}/{nm}', 'cause': '원인 확인 필요'} for sid, v in r.get('screens', {}).items()
           for nm in v['generated_diff'] + v['generated_not_in_baseline']]
    tot = r.get('totals') or {}
    d = R.head('4 Fact Pack 재생성 해시', f'{exe} pack ' + ' '.join(screens) + ' --out <임시 폴더>')
    d.update({'started': t, 'finished': now(), 'exe': {'path': exe, 'sha256': r['exe_sha256'], 'modified': mtime(exe)},
              'pack': r.get('pack'), 'totals': tot, 'screens': r.get('screens'),
              'generated_diff_cls': gen, 'current_diff_cls': cur, 'temp_dir_deleted': not os.path.exists(tmp),
              'changed_cause_diff': len(gen) + sum(1 for c in cur if c['changed'])})
    ref = R.ref_json('gate4_factpack.json')
    d['ref_compare'] = {'ref_totals': ref.get('totals'), 'ref_exe_sha256': (ref.get('exe') or {}).get('sha256')}
    d['exit_code'] = (r.get('pack') or {}).get('rc')
    d['pass'] = d['exit_code'] == 0 and tot.get('generated_same_as_baseline', 0) > 0 \
        and tot.get('generated_diff') == 0 and tot.get('generated_not_in_baseline') == 0 and d['changed_cause_diff'] == 0
    d['pass_rule'] = '재생성 종료 코드 0, 생성 파일 기준 대비 다름 0, 기준에 없는 생성 0. 지금 폴더 다름은 변경 파일 원인만 셈'
    R.wj('gate4_factpack.json', d)
    return d


# ── 게이트 5: 원장 재생성 행 비교 (P12 g5 와 같음) ──
def g5(R):
    tmp = tempfile.mkdtemp(prefix='p9_g5_')
    led = R.tool('tools/Harness/verify/ledger.py')
    refrows = {k: v.get('rows') for k, v in (R.ref_json('gate5_ledger.json').get('screens') or {}).items()}
    d = R.head('5 원장 재생성 행 비교', f'python -u {led} <ID> --asis <ID> --out <임시 경로> 2회')
    d.update({'started': now(), 'temp_dir': tmp, 'ref_rows': refrows, 'screens': {},
              'method': '같은 입력으로 2회 실행 → 두 출력 행 다중집합 비교. Doc/verify/<ID>/verify_ledger.csv 는 전후 sha256 대조만(덮지 않음)'})
    ok = True
    try:
        for sid in PB.SCREENS:
            live = R.proj('Doc', 'verify', sid, 'verify_ledger.csv')
            s = {'live_sha256_before': sha(live)}
            outs = []
            for n in (1, 2):
                o = os.path.join(tmp, f'{sid}_run{n}.csv')
                rc, out, sec = PB.run([sys.executable, '-u', led, sid, '--asis', sid, '--out', o], R.project, 900)
                s[f'run{n}'] = {'exit': rc, 'sec': sec, 'tail': out.strip().splitlines()[-1:], 'exists': os.path.isfile(o)}
                outs.append(o)
            s['live_sha256_after'] = sha(live)
            s['live_untouched'] = s['live_sha256_before'] == s['live_sha256_after']
            if all(os.path.isfile(o) for o in outs) and s['run1']['exit'] == 0 and s['run2']['exit'] == 0:
                s['run1_vs_run2'] = PB.cmp_rows(outs[0], outs[1])
                s['rows'] = s['run1_vs_run2']['rows_a']
                s['rows_vs_ref'] = s['rows'] - (refrows.get(sid) or 0)
            s['pass'] = bool(s.get('run1_vs_run2')) and s['run1_vs_run2']['row_diff'] == 0 and s['run1_vs_run2']['header_same'] and s['live_untouched']
            ok = ok and s['pass']
            d['screens'][sid] = s
            print(f'[{now()}] 게이트 5 {sid}', json.dumps(s, ensure_ascii=False), flush=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    d['temp_dir_deleted'] = not os.path.exists(tmp)
    d['not_compared'] = [k for k, v in d['screens'].items() if not v.get('run1_vs_run2')]
    d['row_diff_total'] = None if d['not_compared'] else sum(v['run1_vs_run2'].get('row_diff', 0) for v in d['screens'].values())
    d['rows_vs_ref_total'] = sum(abs(v.get('rows_vs_ref') or 0) for v in d['screens'].values())
    d['exit_code'] = [v.get(f'run{n}', {}).get('exit') for v in d['screens'].values() for n in (1, 2)]
    d['finished'] = now()
    d['pass'] = ok
    d['pass_rule'] = '화면 3개 2회 실행 종료 코드 0, 행 다중집합 차이 0, 머리줄 같음, Doc/verify/<ID>/verify_ledger.csv sha256 전후 같음. 기준 행 수 대조는 참고값'
    R.wj('gate5_ledger.json', d)
    return d


# ── 게이트 6: 룰, hook, 프롬프트 목록 이름과 해시 (P12 p12_gate6.py 와 같은 식) ──
SLACK_MS = 60000


def _flat(items):
    out = {}
    for k, v in items.items():
        m = {}
        for f in v['files']:
            m[f['name']] = f
        for s in v.get('subdirs', []):
            for f in s['files']:
                m[f['name']] = f
        out[k] = m
    return out


def g6(R):
    t0 = datetime.datetime.now()
    made = now()
    base = rj(R.proj('Doc', 'vm_multi_project', 'p0', 'baseline.json'))['assets']
    bmap = _flat(base['items'])
    ctxjs = R.tool('tools/VibeManager/vibe-ctx.js')
    js = ("const c=require(process.env.P9_CTX);const t=Date.now();"
          "const r=c.assetLists(c.resolve({cfg:{},workspaceFolders:[process.cwd()],env:{}}),{includeBak:true,hash:true,recursive:true});"
          "r.call_ms=Date.now()-t;process.stdout.write(JSON.stringify(r));")
    cp = subprocess.run(['node', '-e', js], cwd=R.project, capture_output=True, timeout=120,
                        env=env_with_ctx({'P9_CTX': ctxjs}))
    if cp.returncode != 0:
        raise RuntimeError('해석기 호출 실패 ' + cp.stderr.decode('utf-8', 'replace')[-400:])
    res = json.loads(cp.stdout.decode('utf-8'))
    rmap = _flat(res['items'])
    ref = R.ref_json('gate6_assets.json')
    known = set()
    for k, it in (ref.get('items') or {}).items():
        for h in it['main'].get('hash_diff', []):
            known.add(k + '/' + (h['name'] if isinstance(h, dict) else h[0]))
        for n in it['main'].get('name_only_resolver', []) + it['main'].get('name_only_baseline', []):
            known.add(k + '/' + n)

    def rel_of(k, f):
        if f.get('path'):
            p = os.path.abspath(f['path'])
            for root in (R.project, R.core):
                if inside(p, root):
                    return os.path.relpath(p, root).replace('\\', '/')
        return k + '/' + f['name']

    items = {}
    T = dict(compared=0, name_only_baseline=0, name_only_resolver=0, hash_diff=0, resolver_vs_disk_mismatch=0,
             bak_name_diff=0, bak_hash_diff=0, hash_diff_changed=0, hash_diff_resolver_cause=0,
             hash_diff_ref_known=0, name_diff_changed=0, name_diff_ref_known=0)
    for k in base['items']:
        b, r = bmap[k], rmap.get(k, {})
        bm = {n for n, f in b.items() if not f['bak']}
        rm = {n for n, f in r.items() if not f['bak']}
        nb, nr = sorted(bm - rm), sorted(rm - bm)
        mism, hd, ndl = 0, [], []
        for n in nr:
            rel = rel_of(k, r[n])
            ndl.append({'name': n, 'side': '해석기에만', 'file': rel, 'path': r[n].get('path'), 'modified': mtime(r[n].get('path') or ''),
                        'changed': rel in R.changed, 'ref_known': (k + '/' + n) in known})
        for n in nb:
            rel = k + '/' + n
            ndl.append({'name': n, 'side': '기준에만', 'file': rel, 'path': None, 'modified': None,
                        'changed': rel in R.changed, 'ref_known': rel in known})
        for n in sorted(bm & rm):
            rel = rel_of(k, r[n])
            disk = sha(r[n]['path'])
            if disk != r[n]['sha256']:
                mism += 1
            if b[n]['sha256'] != r[n]['sha256']:
                hd.append({'name': n, 'file': rel, 'path': r[n]['path'], 'baseline_sha256': b[n]['sha256'],
                           'resolver_sha256': r[n]['sha256'], 'disk_sha256': disk, 'modified': mtime(r[n]['path']),
                           'ref_known': (k + '/' + n) in known, 'changed': rel in R.changed,
                           'resolver_cause': disk != r[n]['sha256']})
        bb = {n for n, f in b.items() if f['bak']}
        rb = {n for n, f in r.items() if f['bak']}
        bak_nd = sorted(bb ^ rb)
        bak_hd = sorted(n for n in bb & rb if b[n]['sha256'] != r[n]['sha256'])
        for e in hd:
            e['cause'] = '변경 파일' if (e['changed'] or e['resolver_cause']) else '변경 파일 밖'
        for e in ndl:
            e['cause'] = '변경 파일' if e['changed'] else '변경 파일 밖'
        items[k] = {'label': base['items'][k]['label'], 'dir': k,
                    'main': {'baseline_count': len(bm), 'resolver_count': len(rm), 'name_only_baseline': nb,
                             'name_only_resolver': nr, 'name_diff': ndl, 'hash_diff_count': len(hd), 'hash_diff': hd,
                             'resolver_vs_disk_mismatch': mism},
                    'bak_ref': {'baseline': len(bb), 'resolver': len(rb), 'name_diff': bak_nd, 'hash_diff': bak_hd}}
        T['compared'] += len(bm & rm)
        T['name_only_baseline'] += len(nb); T['name_only_resolver'] += len(nr)
        T['hash_diff'] += len(hd); T['resolver_vs_disk_mismatch'] += mism
        T['bak_name_diff'] += len(bak_nd); T['bak_hash_diff'] += len(bak_hd)
        for e in hd:
            T['hash_diff_changed'] += e['changed']; T['hash_diff_resolver_cause'] += e['resolver_cause']
            T['hash_diff_ref_known'] += e['ref_known']
        for e in ndl:
            T['name_diff_changed'] += e['changed']; T['name_diff_ref_known'] += e['ref_known']

    # 변경 파일 원인 차이 판정(P12 개선안 20261205200008_SELF 규칙): 해석기 결함 / 의도한 신규 자산 / 의도한 자산 수정 / 미분류
    owners = {}
    for pid, pv in R.proposals.items():
        for f in pv.get('changed_files') or []:
            owners.setdefault(f, []).append(pid)
    pcache = {}

    def pjson(i):
        try:
            return rj(R.proj('.vibe', 'orch', 'proposals', i + '.json'))
        except (OSError, ValueError):
            return None

    def classify(e, kind):
        if kind == 'hash' and e['resolver_cause']:
            return '해석기 결함', '해석기 sha256 과 디스크 sha256 다름'
        if kind == 'name' and e['side'] == '기준에만':
            return '미분류', '기준에만 있는 이름(삭제)은 의도 판정 대상 아님'
        try:
            fm = int(os.path.getmtime(e['path']) * 1000) if e.get('path') else None
        except OSError:
            fm = None
        tried = []
        for pid in owners.get(e['file'], []):
            if pid not in pcache:
                pcache[pid] = pjson(pid)
            pd = pcache[pid]
            if not pd:
                tried.append(pid + ' 개선안 파일 없음')
                continue
            rr = pd.get('result') if isinstance(pd.get('result'), dict) else {}
            a, z = pd.get('applyStartMs'), pd.get('aiEndMs')
            ok_st = pd.get('status') == 'applied' and rr.get('verified') is True
            ok_tm = bool(fm and a and z and a - SLACK_MS <= fm <= z + SLACK_MS)
            if ok_st and ok_tm:
                return ('의도한 신규 자산' if kind == 'name' else '의도한 자산 수정'), f'{pid} 반영 구간 안 수정, 반영 완료, 검증 통과'
            tried.append(f'{pid} status={pd.get("status")} verified={rr.get("verified")} 반영 구간 안={ok_tm}')
        return '미분류', '의도 판정 근거 없음: ' + ('; '.join(tried) or '변경 개선안 없음')

    cls_list = []
    for k, it in items.items():
        for kind, lst in (('hash', it['main']['hash_diff']), ('name', it['main']['name_diff'])):
            for e in lst:
                if e['cause'] != '변경 파일':
                    continue
                lab, why = classify(e, kind)
                e['judge'], e['judge_why'] = lab, why
                cls_list.append({'dir': k, 'name': e['name'], 'kind': '해시 차이' if kind == 'hash' else '이름 차이',
                                 'file': e['file'], 'judge': lab, 'why': why})
    intended = sum(1 for c in cls_list if c['judge'] in ('의도한 신규 자산', '의도한 자산 수정'))
    resolver = sum(1 for c in cls_list if c['judge'] == '해석기 결함')
    unclassified = sum(1 for c in cls_list if c['judge'] == '미분류')
    name_diff = T['name_only_baseline'] + T['name_only_resolver']
    ok = unclassified == 0 and resolver == 0 and T['resolver_vs_disk_mismatch'] == 0
    d = R.head('6 룰, hook, 프롬프트 목록 이름과 해시', 'node -e vibe-ctx.js assetLists 대 Doc/vm_multi_project/p0/baseline.json assets')
    d.update({'made': made, 'baseline': {'file': 'Doc/vm_multi_project/p0/baseline.json', 'made': base.get('made')},
              'resolver': {'file': ctxjs, 'sha256': sha(ctxjs), 'modified': mtime(ctxjs),
                           'layers': [l['name'] for l in res.get('layers', [])], 'call_ms': res.get('call_ms')},
              'rule': '이름 = 폴더 기준 상대 이름, 해시 = sha256 파일 바이트 전체. 합격 판정 = .bak 제외 파일과 하위 폴더 파일',
              'totals': T,
              'verdict': {'name_diff': name_diff, 'hash_diff': T['hash_diff'],
                          'hash_diff_ref_known': T['hash_diff_ref_known'], 'name_diff_ref_known': T['name_diff_ref_known'],
                          'resolver_vs_disk_mismatch': T['resolver_vs_disk_mismatch'],
                          'changed_cause_intended': intended, 'changed_cause_resolver_defect': resolver,
                          'changed_cause_unclassified': unclassified, 'pass': ok,
                          'pass_rule': '변경 파일 원인 차이 중 미분류 0, 해석기 결함 0, 해석기 sha256 과 디스크 sha256 불일치 0'},
              'changed_cause_judge': cls_list, 'items': items,
              'ref_new_diff_count': (T['hash_diff'] - T['hash_diff_ref_known']) + (name_diff - T['name_diff_ref_known']),
              'pass': ok, 'exit_code': cp.returncode,
              'seconds': round((datetime.datetime.now() - t0).total_seconds(), 1)})
    R.wj('gate6_assets.json', d)
    return d


# ── 대조: GATE_PASS 의 게이트 1 파일 수, 게이트 5 행 차이 ──
def parse_gate_pass(path):
    import re
    out = {'file': path, 'exists': os.path.isfile(path)}
    if not out['exists']:
        return out
    txt = open(path, encoding='utf-8').read()
    m = re.search(r'게이트 1:[^\n]*?파일 (\d+)/(\d+)', txt)
    if m:
        out['gate1_files_ok'], out['gate1_files_total'] = int(m.group(1)), int(m.group(2))
    m = re.search(r'게이트 5:[^\n]*?행 차이 (\d+)', txt)
    if m:
        out['gate5_row_diff'] = int(m.group(1))
    return out


def compare(R, res):
    gp = parse_gate_pass(os.path.join(R.ref, 'GATE_PASS'))
    rows = []
    g1r = res.get('1')
    if g1r:
        rows.append({'item': '게이트 1 파일 수(성공/전체)', 'ref': f'{gp.get("gate1_files_ok")}/{gp.get("gate1_files_total")}',
                     'now': f'{g1r.get("files_ok")}/{g1r.get("files_total")}',
                     'same': gp.get('gate1_files_ok') == g1r.get('files_ok') and gp.get('gate1_files_total') == g1r.get('files_total')})
    g5r = res.get('5')
    if g5r:
        rows.append({'item': '게이트 5 행 차이', 'ref': gp.get('gate5_row_diff'), 'now': g5r.get('row_diff_total'),
                     'same': (g5r.get('pass') is True) and gp.get('gate5_row_diff') == g5r.get('row_diff_total') == 0})
    for w in ('2', '3', '4', '6'):
        if res.get(w) is not None:
            rp = (R.ref_json(FILES[w]) if FILES[w].endswith('.json') else {}).get('pass')
            rows.append({'item': f'게이트 {w} pass(참고)', 'ref': rp, 'now': res[w].get('pass'), 'same': None})
    judged = [x for x in rows if x['same'] is not None]
    ran = [w for w in ('1', '2', '3', '4', '5', '6') if res.get(w) is not None]
    gates_pass = bool(ran) and all(res[w].get('pass') is True for w in ran)
    d = {'made': now(), 'gate_pass': gp, 'rows': rows, 'tools_used': R.used, 'ctx_env': R.ctx_env,
         'match': bool(judged) and all(x['same'] for x in judged),
         'ref_compare': '있음' if judged else '기준 대조 대상 없음(게이트 1, 5 미실행)',
         'gates_pass': gates_pass,
         'ok': (bool(judged) and all(x['same'] for x in judged)) if judged else gates_pass,
         'rule': '게이트 1 성공/전체 파일 수와 게이트 5 행 차이 0 이 --ref GATE_PASS 값과 같으면 match. 게이트 2, 3, 4, 6 pass 는 참고값. '
                 '게이트 1, 5 를 실행하지 않았으면 기준 대조 대상 없음, 종료 코드는 실행한 게이트 pass 로 정함(ok)'}
    PB.wjson(os.path.join(R.out, 'compare.json'), d)
    print(f'[{now()}] 작성 compare.json match={d["match"]} ref_compare={d["ref_compare"]} ok={d["ok"]}',
          json.dumps(rows, ensure_ascii=False), flush=True)
    return d


def selftest():
    fails = []

    def ck(name, cond):
        print(('PASS ' if cond else 'FAIL ') + name, flush=True)
        if not cond:
            fails.append(name)
    tmp = tempfile.mkdtemp(prefix='p9_gates_st_')
    try:
        proj, core = os.path.join(tmp, 'proj'), os.path.join(tmp, 'core')
        os.makedirs(os.path.join(proj, 'scripts', 'rules'))
        os.makedirs(os.path.join(core, 'tools', 'VibeManager', 'test'))
        open(os.path.join(proj, 'scripts', 'rules', 'inventory_check.py'), 'w').close()
        open(os.path.join(core, 'tools', 'VibeManager', 'test', 'run_all.js'), 'w').close()
        os.makedirs(os.path.join(proj, 'tools', 'VibeManager', 'test'))
        open(os.path.join(proj, 'tools', 'VibeManager', 'test', 'run_all.js'), 'w').close()
        R = Run(proj, core, os.path.join(tmp, 'out'), None, None)
        ck('① CORE 에 있으면 CORE 를 씀', R.tool('tools/VibeManager/test/run_all.js').startswith(core) and R.used['tools/VibeManager/test/run_all.js'] == 'core')
        ck('② CORE 에 없으면 프로젝트를 씀', R.tool('scripts/rules/inventory_check.py').startswith(proj) and R.used['scripts/rules/inventory_check.py'] == 'project')
        R.tool('tools/none.py')
        ck('③ 둘 다 없으면 missing 기록', R.used['tools/none.py'] == 'missing')
        ck('④ 프로젝트 안 결과 폴더 거절', check_out(os.path.join(proj, 'Doc', 'x'), proj, core) is not None)
        ck('⑤ CORE 안 결과 폴더 거절', check_out(os.path.join(core, 'out'), proj, core) is not None)
        ck('⑥ 밖 결과 폴더 허용', check_out(os.path.join(tmp, 'out'), proj, core) is None)
        g3rows = [{'key': 'root', 'before': 'C:\\Base', 'after': proj, 'same': False, 'env_key': False},
                  {'key': 'toolsDir', 'before': 'C:\\Base\\tools\\X', 'after': os.path.join(core, 'tools', 'X'), 'same': False, 'env_key': False},
                  {'key': 'rulesDir', 'before': 'C:\\Base\\a', 'after': os.path.join(proj, 'b'), 'same': False, 'env_key': False},
                  {'key': 'extDir', 'before': 'x', 'after': 'y', 'same': False, 'env_key': True}]
        left, ronly = g3_root_norm(g3rows, proj, core, ['root', 'toolsDir', 'rulesDir'])
        ck('⑫ 게이트 3 사본 루트 글자 차이는 빼고 남은 차이만 셈', left == ['rulesDir'] and ronly == ['root', 'toolsDir'])
        gp = os.path.join(tmp, 'GATE_PASS')
        with open(gp, 'w', encoding='utf-8') as f:
            f.write('- 게이트 1: 10:19:18~10:20:34, 파일 265/269, PASS 6927, FAIL 4.\n- 게이트 5: 10:21:23~10:21:38, pass true, 3화면 2회 행 차이 0\n')
        p = parse_gate_pass(gp)
        ck('⑦ GATE_PASS 게이트 1 파일 수 읽음', p.get('gate1_files_ok') == 265 and p.get('gate1_files_total') == 269)
        ck('⑧ GATE_PASS 게이트 5 행 차이 읽음', p.get('gate5_row_diff') == 0)
        R2 = Run(proj, core, os.path.join(tmp, 'out'), tmp, None)
        os.makedirs(R2.out, exist_ok=True)
        c = compare(R2, {'1': {'files_ok': 265, 'files_total': 269}, '5': {'row_diff_total': 0, 'pass': True}})
        ck('⑨ 같은 값이면 match', c['match'] is True)
        c = compare(R2, {'1': {'files_ok': 266, 'files_total': 270}, '5': {'row_diff_total': 0, 'pass': True}})
        ck('⑩ 파일 수 다르면 match 아님', c['match'] is False)
        c = compare(R2, {'1': {'files_ok': 265, 'files_total': 269}, '5': {'row_diff_total': 2, 'pass': True}})
        ck('⑪ 행 차이 있으면 match 아님', c['match'] is False)
        c = compare(R2, {'1': {'files_ok': 265, 'files_total': 269}, '5': {'row_diff_total': None, 'pass': False}})
        ck('⑬ 게이트 5 pass False(행 차이 None) → match 아님', c['match'] is False)
        c = compare(R2, {'1': {'files_ok': 265, 'files_total': 269}, '5': {'row_diff_total': 0, 'pass': False}})
        ck('⑭ 게이트 5 pass False 인데 row_diff_total 0 → match 아님', c['match'] is False)
        c = compare(R2, {'4': {'pass': True}})
        ck('⑳ 게이트 4 만 pass → 기준 대조 대상 없음, ok True', c['ok'] is True and c['ref_compare'].startswith('기준 대조 대상 없음'))
        c = compare(R2, {'2': {'pass': True}, '4': {'pass': False}})
        ck('㉑ 게이트 2, 4 중 pass False 있음 → ok False', c['ok'] is False)
        c = compare(R2, {'1': {'files_ok': 266, 'files_total': 270}, '4': {'pass': True}})
        ck('㉒ 게이트 1 대조 다르면 게이트 4 pass 여도 ok False', c['ok'] is False)
        ch = os.path.join(tmp, 'ch.json')
        PB.wjson(ch, {'files': ['Doc/a.md'], 'proposals': {}})
        R3 = Run(proj, core, os.path.join(tmp, 'out'), None, ch)
        ck('⑫ 변경 파일 목록 원인 나눔', R3.cls('Doc/a.md')['cause'] == '변경 파일' and R3.cls('Doc/b.md')['cause'] == '변경 파일 밖')
        old = CTX_ENV[0]
        try:
            CTX_ENV[0] = R.ctx_env
            inh = {'VIBE_PROJECT': r'C:\원본\NSCM', 'VIBE_CORE': r'C:\원본\VibeCore', 'X': '1'}
            e = env_with_ctx({'P9_CTX': 'c.js'}, inh)
            ck('⑮ 사본 측정 = VIBE_PROJECT 프로젝트 루트, VIBE_CORE CORE 루트',
               e['VIBE_PROJECT'] == os.path.abspath(proj) and e['VIBE_CORE'] == os.path.abspath(core)
               and e['X'] == '1' and e['P9_CTX'] == 'c.js')
            R4 = Run(proj, proj, os.path.join(tmp, 'out'), None, None)
            CTX_ENV[0] = R4.ctx_env
            e = env_with_ctx(None, inh)
            ck('⑯ 같은 루트면 VIBE_CORE 지움', e['VIBE_PROJECT'] == os.path.abspath(proj) and 'VIBE_CORE' not in e)
        finally:
            CTX_ENV[0] = old
        esc = [{'ProcessId': 1, 'Name': 'python.exe', 'CommandLine': 'python -u tools/Harness/verify/engine_selfcheck.py'},
               {'ProcessId': 2, 'Name': 'python.exe', 'CommandLine': 'python -u tools/Harness/verify/ledger.py SCP0005'}]
        chk = [{'ProcessId': 10 + i, 'Name': 'x', 'CommandLine': f'python {k} SCP0005'} for i, k in enumerate(BUSY_CHECKLIST)]
        ck('⑰ 게이트 4 만 = engine_selfcheck, ledger.py 는 안 막음', busy_hits(esc, busy_pats(['4']), 0) == [])
        ck('⑱ 게이트 4 만 = CheckList 계열 8종은 막음', len(busy_hits(chk, busy_pats(['4']), 0)) == len(chk) == 8)
        ck('⑲ 다른 게이트가 섞이거나 게이트 지정 없으면 종전 패턴 10종',
           all(busy_pats(g) == BUSY_PAT and len(busy_hits(esc, busy_pats(g), 0)) == 2
               for g in (None, ['1'], ['2'], ['3'], ['5'], ['6'], ['2', '4'])))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('SELFTEST', 'PASS' if not fails else 'FAIL ' + ', '.join(fails), flush=True)
    return 0 if not fails else 1


def check_out(out, project, core):
    for root in (project, core):
        if inside(out, root):
            return f'결과 폴더가 {root} 안임(저장소 gate 결과 파일을 덮지 않으려고 거절)'
    return None


def main(argv=None):
    ap = argparse.ArgumentParser(description='P9 리허설 게이트 1~6')
    ap.add_argument('--project')
    ap.add_argument('--core', help='CORE 루트. 하위 실행 환경 VIBE_PROJECT=--project, VIBE_CORE=--core 로 덮음(같은 루트면 VIBE_CORE 지움)')
    ap.add_argument('--out')
    ap.add_argument('--ref')
    ap.add_argument('--changed')
    ap.add_argument('--gates', default='1,2,3,4,5,6')
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args(argv)
    if a.selftest:
        return selftest()
    if not (a.project and a.core and a.out):
        print('--project, --core, --out 가 필요함', flush=True)
        return 2
    why = check_out(a.out, a.project, a.core)
    if why:
        print(why, flush=True)
        return 2
    R = Run(a.project, a.core, a.out, a.ref, a.changed)
    CTX_ENV[0] = R.ctx_env
    print(f'[{now()}] 하위 실행 맥락 VIBE_PROJECT={R.ctx_env["VIBE_PROJECT"]} '
          f'VIBE_CORE={R.ctx_env["VIBE_CORE"] or "(지움, 프로젝트와 같은 루트)"}', flush=True)
    os.makedirs(R.work, exist_ok=True)
    gates = [x.strip() for x in a.gates.split(',') if x.strip()]
    R.pre = precheck(gates)
    PB.wjson(os.path.join(R.work, 'precheck.json'), R.pre)
    print(f'[{now()}] 실행 전 확인 프로세스 {R.pre["processes"]}개 실행 중 {len(R.pre["busy"])}건', flush=True)
    if not R.pre['ok'] and not a.force:
        print(f'[{now()}] CheckList, 검증 실행 중이라 측정 안 함', json.dumps(R.pre['busy'], ensure_ascii=False), flush=True)
        return 3
    fn = {'1': g1, '2': g2, '3': g3, '4': g4, '5': g5, '6': g6}
    res = {}
    for w in gates:
        if w not in fn:
            print('없는 게이트 ' + w, flush=True)
            return 2
        print(f'[{now()}] 시작 {w}', flush=True)
        t = now()
        DEADLINE[0] = datetime.datetime.now().timestamp() + GATE_LIMIT
        try:
            res[w] = fn[w](R)
        except Exception as x:
            import traceback
            traceback.print_exc()
            R.fail_out(w, f'{type(x).__name__}: {x}', t)
            res[w] = {'pass': False, 'why': str(x)}
        DEADLINE[0] = None
    d = compare(R, res)
    print(f'[{now()}] 끝', flush=True)
    return 0 if d['ok'] else 1


if __name__ == '__main__':
    sys.exit(main())
