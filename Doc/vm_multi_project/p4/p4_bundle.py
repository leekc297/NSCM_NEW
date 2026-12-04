# -*- coding: utf-8 -*-
"""p4_bundle.py : P4 묶음 반영 원장, 게이트 1~5 실행, 실패 묶음 되돌리기 (개선안 20261202234723_SELF, 2026-12-03)

순서
  1. ledger  : 묶음 반영 전 대상 파일 sha256 원장 + 바이트 사본(p4/<묶음>/backup/<상대 경로>)
  2. (묶음 반영은 개선안이 함)
  3. gates   : 게이트 1~5 를 번호 순서로 실행. 첫 실패에서 멈추고 그 묶음 파일만 원장으로 되돌린 뒤 STOP 파일 작성
  4. revert  : 수동 되돌리기(원장 sha256 과 다른 파일만 사본으로 복원, 원장 때 없던 파일은 삭제)

게이트 기준 = P3 와 같음(p3/REPORT.md 18~22줄, 기준 파일 Doc/vm_multi_project/p0/baseline.json)
  1 node tools/VibeManager/test/run_all.js tools/VibeManager        종료 코드 0, 마지막 JSON ok true, fail 0
  2 python -u scripts/rules/inventory_check.py, tools/Harness/verify/engine_selfcheck.py   둘 다 종료 코드 0
  3 Doc/vm_multi_project/p1/p1_paths_diff.js 를 3경우(목록 없음, 시험 목록 lastSelected, VIBE_PROJECT)로 실행
    결과 파일은 p1 폴더 대신 p4/<묶음>/gate3/<경우> 로 돌려 씀. 경우마다 종료 코드 0(비환경 키 차이 0)
  4 Doc/asisfacts 상위 파일 + db 폴더를 임시 폴더로 복사 → AsisFacts.exe pack SCP0005 DMF0042 SSP0014 --out 임시
    → baseline.json screens sha256 비교. 생성 파일 다름 0, 기준에 없는 생성 0, 현재 화면 폴더 다름 0
  5 Doc/verify/<ID>/verify_ledger.csv 사본 → 묶음 파일을 원장 사본(묶음 이전)으로 바꿔 끼워 ledger.py 재생성(기준)
    → 묶음 반영본으로 되돌려 ledger.py 2회 → 행 다중집합 비교(기준 대 1회, 1회 대 2회) → 사본으로 복원 → sha256 원본과 같음
    (2026-12-03 개선안 20261203120049_SELF. 종전 '저장된 원장 대 1회' 는 묶음과 무관하게 실패해 참고 칸 stored_vs_base 로만 남김)

결과 p4/<묶음>/ledger.json, gate1.json~gate5.json, gate1_run_all.txt, gate2_selfcheck.txt, summary.json, STOP
STOP 이 p4 아래 어느 묶음에든 있으면 ledger, gates 는 거절함(다음 묶음 진행 안 함). 해제는 사람이 STOP 파일을 지움

사용
  python -u p4_bundle.py ledger <묶음> (--group <targets.csv group> | --files a b ... | --list <목록 파일>) [--force]
  python -u p4_bundle.py gates <묶음> [--gates 1,2,3,4,5] [--check]   --check = 실패해도 되돌리기, STOP 안 함
  python -u p4_bundle.py revert <묶음> [--reason 문구]
  python -u p4_bundle.py status <묶음>
  python -u p4_bundle.py exclude <묶음> (--files a b ... | --list <목록 파일>) [--reason 문구]   다른 묶음 대상 파일을 원장에서 뺌(되돌리기 대상 아님)
  python -u p4_bundle.py --selftest
되돌리기(이 도구 자체): p4/<묶음> 결과 폴더 삭제
"""
import csv
import datetime
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO_DEFAULT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SCREENS = ['SCP0005', 'DMF0042', 'SSP0014']
NAME_RE = re.compile(r'^[A-Za-z0-9_.-]+$')

try:
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
except Exception:
    pass


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def sha(p):
    if not os.path.isfile(p):
        return None
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def wjson(p, d):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    tmp = p + '.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write('\n')
    os.replace(tmp, p)


def rjson(p):
    with open(p, 'r', encoding='utf-8-sig') as f:
        return json.load(f)


def norm_rel(repo, p):
    a = os.path.abspath(os.path.join(repo, p))
    r = os.path.relpath(a, repo)
    if r.startswith('..') or os.path.isabs(r):
        raise SystemExit('저장소 밖 경로 거절: ' + p)
    return r.replace('\\', '/')


class Ctx:
    def __init__(self, repo=None, out_root=None):
        self.repo = os.path.abspath(repo or REPO_DEFAULT)
        self.out_root = os.path.abspath(out_root or os.path.join(self.repo, 'Doc', 'vm_multi_project', 'p4'))

    def bdir(self, bundle):
        if not NAME_RE.match(bundle or ''):
            raise SystemExit('묶음 이름은 영문, 숫자, _ . - 만: ' + str(bundle))
        return os.path.join(self.out_root, bundle)

    def stops(self):
        out = []
        if os.path.isdir(self.out_root):
            for d in sorted(os.listdir(self.out_root)):
                if os.path.isfile(os.path.join(self.out_root, d, 'STOP')):
                    out.append(d)
        return out


# ── 1. 원장 ──
def files_from_group(ctx, group):
    p = os.path.join(ctx.repo, 'Doc', 'vm_multi_project', 'p4', 'targets.csv')
    with open(p, 'r', encoding='utf-8-sig', newline='') as f:
        rows = [r for r in csv.DictReader(f) if r.get('status') == '대상' and r.get('group') == group]
    return [r['file'] for r in rows]


def cmd_ledger(ctx, bundle, files, force=False, source=''):
    st = [s for s in ctx.stops() if s != bundle]
    if st:
        print('거절: STOP 있는 묶음', st, '(앞 묶음 실패, 사람이 STOP 을 지운 뒤 진행)')
        return 3
    bd = ctx.bdir(bundle)
    lp = os.path.join(bd, 'ledger.json')
    if os.path.exists(lp) and not force:
        print('거절: 원장 이미 있음', lp, '(다시 만들려면 --force)')
        return 3
    if not files:
        print('거절: 대상 파일 0개')
        return 3
    rels = sorted(set(norm_rel(ctx.repo, f) for f in files))
    bk = os.path.join(bd, 'backup')
    if os.path.isdir(bk):
        shutil.rmtree(bk)
    items = []
    for r in rels:
        src = os.path.join(ctx.repo, r)
        s = sha(src)
        if s is not None:
            dst = os.path.join(bk, r)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(src, dst)
            if sha(dst) != s:
                print('사본 sha256 다름', r)
                return 2
        items.append({'file': r, 'exists': s is not None, 'sha256': s,
                      'size': os.path.getsize(src) if s is not None else None})
    d = {'bundle': bundle, 'made': now(), 'repo': ctx.repo, 'source': source,
         'rule': 'sha256 = 파일 바이트 전체. 사본 = backup/<상대 경로>. exists false = 원장 때 없던 파일(되돌리기 때 삭제)',
         'count': len(items), 'exists': sum(1 for i in items if i['exists']), 'files': items}
    wjson(lp, d)
    print(f'[ledger {d["made"]}] {bundle} 파일 {len(items)}개(있음 {d["exists"]}) → {lp}')
    return 0


def cmd_exclude(ctx, bundle, files, reason):
    """원장에서 다른 묶음이 맡은 파일을 뺌(개선안 20261203074924_SELF, 2026-12-03).
    빠진 항목은 excluded 로 옮겨 기록만 남김. ledger_diff, revert, 게이트 5 바꿔 끼우기는 files 만 보므로 빠진 파일을 건드리지 않음"""
    lp = os.path.join(ctx.bdir(bundle), 'ledger.json')
    d = rjson(lp)
    want = set(norm_rel(ctx.repo, f) for f in files)
    keep = [i for i in d['files'] if i['file'] not in want]
    out = [dict(i, excluded_at=now(), reason=reason) for i in d['files'] if i['file'] in want]
    miss = sorted(want - set(i['file'] for i in out))
    if not out:
        print('거절: 원장에 없는 파일만 지정', miss)
        return 3
    d['files'] = keep
    d['excluded'] = (d.get('excluded') or []) + out
    d['count'] = len(keep)
    d['exists'] = sum(1 for i in keep if i['exists'])
    wjson(lp, d)
    print(f'[exclude {now()}] {bundle} 원장에서 {len(out)}개 뺌, 남은 원장 {len(keep)}개' + (f', 원장에 없음 {miss}' if miss else ''))
    return 0


def ledger_diff(ctx, bundle):
    d = rjson(os.path.join(ctx.bdir(bundle), 'ledger.json'))
    changed = []
    for i in d['files']:
        cur = sha(os.path.join(ctx.repo, i['file']))
        if cur != i['sha256']:
            changed.append({'file': i['file'], 'ledger': i['sha256'], 'now': cur})
    return d, changed


# ── 되돌리기 ──
def cmd_revert(ctx, bundle, reason='수동 되돌리기', stop=True):
    bd = ctx.bdir(bundle)
    d, changed = ledger_diff(ctx, bundle)
    done = []
    for c in changed:
        dst = os.path.join(ctx.repo, c['file'])
        if c['ledger'] is None:
            if os.path.isfile(dst):
                os.remove(dst)
            done.append({'file': c['file'], 'action': 'delete(원장 때 없던 파일)'})
        else:
            src = os.path.join(bd, 'backup', c['file'])
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(src, dst)
            done.append({'file': c['file'], 'action': 'restore'})
    _, left = ledger_diff(ctx, bundle)
    res = {'bundle': bundle, 'at': now(), 'reason': reason, 'ledger_files': d['count'],
           'changed_before_revert': len(changed), 'actions': done, 'diff_after_revert': len(left),
           'left': left, 'ok': len(left) == 0}
    wjson(os.path.join(bd, 'revert.json'), res)
    if stop:
        with open(os.path.join(bd, 'STOP'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(f'{res["at"]} {bundle} 멈춤. 사유: {reason}\n')
            f.write(f'되돌린 파일 {len(done)}개, 되돌린 뒤 원장과 다름 {len(left)}개 (revert.json)\n')
            f.write('다음 묶음 진행 안 함. 원인 확인 뒤 사람이 이 파일을 지움\n')
    print(f'[revert {res["at"]}] {bundle} 바뀐 파일 {len(changed)}개 되돌림, 되돌린 뒤 다름 {len(left)}개, STOP {"작성" if stop else "안 함"}')
    return 0 if res['ok'] else 2


# ── 게이트 공통 ──
def run(cmd, cwd, timeout, log=None, env=None):
    e = dict(os.environ)
    e.update({'PYTHONUTF8': '1', 'PYTHONIOENCODING': 'utf-8'})
    for k, v in (env or {}).items():
        if v is None:
            e.pop(k, None)
        else:
            e[k] = v
    t0 = datetime.datetime.now()
    try:
        p = subprocess.run(cmd, cwd=cwd, env=e, capture_output=True, timeout=timeout)
        out = p.stdout.decode('utf-8', 'replace') + p.stderr.decode('utf-8', 'replace')
        rc = p.returncode
    except subprocess.TimeoutExpired as x:
        out = ((x.stdout or b'') + (x.stderr or b'')).decode('utf-8', 'replace') + f'\n[시간 초과 {timeout}초]'
        rc = 'timeout'
    sec = round((datetime.datetime.now() - t0).total_seconds(), 1)
    if log:
        with open(log, 'a', encoding='utf-8', newline='\n') as f:
            f.write(f'# 명령: {" ".join(cmd)}\n# 종료 코드 {rc}, {sec}초\n{out}\n')
    return rc, out, sec


def gate1(ctx, bd):
    log = os.path.join(bd, 'gate1_run_all.txt')
    if os.path.exists(log):
        os.remove(log)
    rc, out, sec = run(['node', 'tools/VibeManager/test/run_all.js', 'tools/VibeManager'], ctx.repo, 3600, log)
    return gate1_judge(rc, out, sec)


def gate1_result_json(out):
    # run_all.js 마지막 줄 = 'RESULT ' + JSON. 접두어 없는 '{' 줄도 읽음
    for line in reversed(out.strip().splitlines()):
        line = line.strip()
        if line.startswith('RESULT '):
            line = line[len('RESULT '):].strip()
        if line.startswith('{') and '"ok"' in line:
            try:
                return json.loads(line)
            except Exception:
                return None
    return None


def gate1_judge(rc, out, sec):
    last = gate1_result_json(out)
    files = (last or {}).get('files') or []
    r = {'cmd': 'node tools/VibeManager/test/run_all.js tools/VibeManager', 'rc': rc, 'sec': sec,
         'files_ok': sum(1 for x in files if x.get('ok')), 'files_total': len(files),
         'pass_count': (last or {}).get('pass'), 'fail_count': (last or {}).get('fail'),
         'failed_files': [x.get('file') for x in files if not x.get('ok')], 'skipped': (last or {}).get('skipped'),
         'log': 'gate1_run_all.txt'}
    r['pass'] = rc == 0 and bool(last) and last.get('ok') is True and last.get('fail') == 0
    if not last:
        r['why'] = '마지막 JSON 줄 없음'
    return r


def gate2(ctx, bd):
    log = os.path.join(bd, 'gate2_selfcheck.txt')
    if os.path.exists(log):
        os.remove(log)
    a = run([sys.executable, '-u', 'scripts/rules/inventory_check.py'], ctx.repo, 600, log)
    b = run([sys.executable, '-u', 'tools/Harness/verify/engine_selfcheck.py'], ctx.repo, 1800, log)
    r = {'inventory_check': {'rc': a[0], 'sec': a[2], 'pass_line': '== PASS ==' in a[1]},
         'engine_selfcheck': {'rc': b[0], 'sec': b[2], 'pass_line': '[selfcheck] PASS' in b[1],
                              'summary': next((l for l in b[1].splitlines() if l.startswith('[selfcheck] full')), '')},
         'log': 'gate2_selfcheck.txt'}
    r['pass'] = a[0] == 0 and b[0] == 0 and r['inventory_check']['pass_line'] and r['engine_selfcheck']['pass_line']
    return r


# p1_paths_diff.js 가 쓰는 paths_after.json, paths_diff.json 을 OUT 폴더로 돌림(p1 결과 보존)
G3_WRAP = r"""
const fs=require('fs'),path=require('path');
process.argv.splice(1,0,'p1_paths_diff.js');
const P1=process.env.P4_P1_DIR, OUT=process.env.P4_OUT;
const w=fs.writeFileSync;
fs.writeFileSync=function(f,...a){const r=path.resolve(String(f));if(path.dirname(r).toLowerCase()===path.resolve(P1).toLowerCase()&&/^paths_(after|diff)\.json$/.test(path.basename(r)))f=path.join(OUT,path.basename(r));return w.call(fs,f,...a);};
const m=require(path.join(P1,'p1_paths_diff.js'));
process.exitCode=m.main();
"""


def gate3(ctx, bd):
    p1 = os.path.join(ctx.repo, 'Doc', 'vm_multi_project', 'p1')
    tmp = tempfile.mkdtemp(prefix='p4_g3_')
    cases = []
    try:
        home_a = os.path.join(tmp, 'home_a')
        home_b = os.path.join(tmp, 'home_b')
        os.makedirs(home_a)
        os.makedirs(os.path.join(home_b, '.vibe-manager'))
        ta, tb = os.path.join(tmp, 'proj_a'), os.path.join(tmp, 'proj_b')
        os.makedirs(ta)
        os.makedirs(tb)
        wjson(os.path.join(home_b, '.vibe-manager', 'projects.json'),
              {'projects': [{'id': 'NSCM', 'name': 'NSCM', 'root': ctx.repo},
                            {'id': 'P4TEST_A', 'name': 'P4TEST_A', 'root': ta},
                            {'id': 'P4TEST_B', 'name': 'P4TEST_B', 'root': tb}],
               'lastSelected': 'P4TEST_A'})
        defs = [('a_no_list', '(가) 목록 파일 없음', {'USERPROFILE': home_a, 'HOME': home_a}),
                ('b_list_last', '(나) 임시 HOME 목록 파일에 NSCM, 시험 프로젝트 2건, lastSelected = 시험 프로젝트',
                 {'USERPROFILE': home_b, 'HOME': home_b}),
                ('c_env', '(다) VIBE_PROJECT = NSCM 루트', {'VIBE_PROJECT': ctx.repo})]
        for key, label, env in defs:
            out = os.path.join(bd, 'gate3', key)
            os.makedirs(out, exist_ok=True)
            env = dict(env, P4_P1_DIR=p1, P4_OUT=out)
            if key != 'c_env':
                env['VIBE_PROJECT'] = None
            rc, o, sec = run(['node', '-e', G3_WRAP, '--', '--no-claude-version'], ctx.repo, 300, None, env)
            s = {}
            pd = os.path.join(out, 'paths_diff.json')
            if os.path.isfile(pd):
                s = rjson(pd).get('summary', {})
            c1 = s.get('compare1_vs_p0_same_time', {})
            c2 = s.get('compare2_vs_baseline', {})
            cases.append({'case': label, 'dir': f'gate3/{key}', 'rc': rc, 'sec': sec, 'keys': s.get('keys'),
                          'diff_vs_p0_calc': c1.get('diff'), 'diff_vs_baseline_non_env': len(c2.get('diff_non_env_keys') or []),
                          'diff_env_keys': c2.get('diff_env_keys'), 'root_source': s.get('root_source'),
                          'stdout': o.strip().splitlines()[-3:]})
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    p1_untouched = {n: sha(os.path.join(p1, n)) for n in ('paths_after.json', 'paths_diff.json')}
    r = {'runner': 'Doc/vm_multi_project/p1/p1_paths_diff.js main() (결과 파일만 gate3/<경우> 로 돌림)',
         'baseline': 'Doc/vm_multi_project/p0/baseline.json paths.values', 'cases': cases,
         'diff_total': sum((c['diff_vs_p0_calc'] or 0) + c['diff_vs_baseline_non_env'] for c in cases),
         'p1_result_sha256_after': p1_untouched}
    r['pass'] = len(cases) == 3 and all(c['rc'] == 0 and c['keys'] for c in cases) and r['diff_total'] == 0
    return r


def gate4(ctx, bd, screens=SCREENS):
    base = rjson(os.path.join(ctx.repo, 'Doc', 'vm_multi_project', 'p0', 'baseline.json'))['screens']['items']
    exe = os.path.join(ctx.repo, 'tools', 'AsisFacts', '_bin', 'AsisFacts.exe')
    af = os.path.join(ctx.repo, 'Doc', 'asisfacts')
    tmp = tempfile.mkdtemp(prefix='p4_g4_')
    out = os.path.join(tmp, 'out')
    r = {'baseline': 'Doc/vm_multi_project/p0/baseline.json screens', 'rule': 'sha256 = 파일 바이트 전체, 이름에 .bak 가 든 파일 제외',
         'command': 'tools/AsisFacts/_bin/AsisFacts.exe pack ' + ' '.join(screens) + ' --out <임시 폴더>',
         'exe_sha256': sha(exe), 'started': now()}
    try:
        t0 = datetime.datetime.now()
        os.makedirs(out)
        n = 0
        for name in os.listdir(af):
            p = os.path.join(af, name)
            if os.path.isfile(p):
                shutil.copy2(p, os.path.join(out, name))
                n += 1
        shutil.copytree(os.path.join(af, 'db'), os.path.join(out, 'db'))
        r['input_copy'] = {'top_files': n, 'scope': 'Doc/asisfacts 상위 파일 + db 폴더(screens 제외)',
                           'seconds': round((datetime.datetime.now() - t0).total_seconds(), 1)}
        rc, o, sec = run([exe, 'pack'] + screens + ['--out', out], ctx.repo, 1200)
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
            cdir = os.path.join(ctx.repo, it['factpack_dir'])
            cur_diff = [nm for nm, h in bmap.items() if sha(os.path.join(cdir, nm)) != h]
            g_same = [nm for nm in gen if nm in bmap and gen[nm] == bmap[nm]]
            g_diff = [nm for nm in gen if nm in bmap and gen[nm] != bmap[nm]]
            g_new = [nm for nm in gen if nm not in bmap]
            per[sid] = {'baseline_files': len(bmap), 'generated_files': len(gen), 'generated_same_as_baseline': len(g_same),
                        'generated_diff': g_diff, 'generated_not_in_baseline': g_new, 'current_diff': cur_diff,
                        'not_generated_by_pack': sorted(nm for nm in bmap if nm not in gen)}
            tot['baseline'] += len(bmap)
            tot['current_same_as_baseline'] += len(bmap) - len(cur_diff)
            tot['current_diff'] += len(cur_diff)
            tot['generated_same_as_baseline'] += len(g_same)
            tot['generated_diff'] += len(g_diff)
            tot['generated_not_in_baseline'] += len(g_new)
            tot['not_generated_by_pack'] += len(bmap) - len(gen) + len(g_new)
        r['totals'] = tot
        r['screens'] = per
        r['pass'] = rc == 0 and tot['generated_same_as_baseline'] > 0 and tot['generated_diff'] == 0 \
            and tot['generated_not_in_baseline'] == 0 and tot['current_diff'] == 0
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
        r['temp_dir_deleted'] = not os.path.exists(tmp)
        r['finished'] = now()
    return r


def csv_rows(p):
    from collections import Counter
    with open(p, 'r', encoding='utf-8-sig', newline='') as f:
        rows = [tuple(x) for x in csv.reader(f)]
    return (rows[0] if rows else ()), rows[1:], Counter(rows[1:])


def cmp_rows(a, b):
    ha, ra, ca = csv_rows(a)
    hb, rb, cb = csv_rows(b)
    oa = sum((ca - cb).values())
    ob = sum((cb - ca).values())
    return {'header_same': ha == hb, 'row_order_same': ra == rb, 'rows_a': len(ra), 'rows_b': len(rb),
            'rows_only_a': oa, 'rows_only_b': ob, 'row_diff': oa + ob}


def _swap_code(ctx, bd, to_pre, saved=None):
    """묶음 대상 파일 바꿔 끼우기(개선안 20261203120049_SELF).
    to_pre True  = 지금 파일(묶음 반영본)을 bd/gate5_backup/_bundle_now 에 사본으로 두고 원장 사본(묶음 이전)을 저장소에 씀. 반환 = 바꾼 목록
    to_pre False = saved 목록대로 묶음 반영본을 되돌려 씀. 그 사이 다른 작업이 파일을 바꿨으면(원장 sha256 과 다름) 덮어쓰지 않고 conflict 에 남김"""
    keep = os.path.join(bd, 'gate5_backup', '_bundle_now')
    if to_pre:
        _, changed = ledger_diff(ctx, os.path.basename(bd))
        if os.path.isdir(keep):
            shutil.rmtree(keep)
        out = []
        for c in changed:
            dst = os.path.join(ctx.repo, c['file'])
            if c['now'] is not None:
                k = os.path.join(keep, c['file'])
                os.makedirs(os.path.dirname(k), exist_ok=True)
                shutil.copy2(dst, k)
                if sha(k) != c['now']:
                    raise RuntimeError('묶음 반영본 사본 sha256 다름: ' + c['file'])
            out.append(c)
        for c in out:
            dst = os.path.join(ctx.repo, c['file'])
            if c['ledger'] is None:
                if os.path.isfile(dst):
                    os.remove(dst)
            else:
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.copy2(os.path.join(bd, 'backup', c['file']), dst)
        return out
    res = {'restored': 0, 'conflict': [], 'left': []}
    for c in saved or []:
        dst = os.path.join(ctx.repo, c['file'])
        if sha(dst) != c['ledger']:
            res['conflict'].append(c['file'])
            continue
        if c['now'] is None:
            if os.path.isfile(dst):
                os.remove(dst)
        else:
            shutil.copy2(os.path.join(keep, c['file']), dst)
        res['restored'] += 1
        if sha(dst) != c['now']:
            res['left'].append(c['file'])
    if not res['conflict'] and not res['left'] and os.path.isdir(keep):
        shutil.rmtree(keep)
    return res


def _regen(ctx, sid, cur, bk, dst):
    """원장 재생성 1회 → dst 로 사본, 원장 파일은 원본 사본(bk)으로 복원. 반환 (종료 코드, 마지막 줄, 초)"""
    rc, o, t = run([sys.executable, '-u', 'tools/Harness/verify/ledger.py', sid, '--asis', sid], ctx.repo, 900)
    if rc == 0 and os.path.isfile(cur):
        shutil.copy2(cur, dst)
    shutil.copy2(bk, cur)
    return rc, o.strip().splitlines()[-1:], t


def gate5(ctx, bd, screens=SCREENS):
    # 2026-12-03 개선안 20261203120049_SELF: 종전 = 저장된 원장 대 재생성 비교. 저장된 원장이 지금 재생성 방식과 달라
    #   묶음과 무관하게 실패(B1 11:43 SCP0005 저장된 원장 2288행 대 재생성 1357행, 묶음 이전 코드 재생성도 1357행) → 묶음 파일 203개 자동 되돌림 사고.
    #   지금 = 묶음 이전 코드 재생성(기준) 대 묶음 코드 재생성 비교 + 묶음 코드 재생성 2회 비교. 저장된 원장 일치 여부는 참고로만 남김
    try:
        base = rjson(os.path.join(ctx.repo, 'Doc', 'vm_multi_project', 'p0', 'baseline.json'))['screens']['items']
    except Exception:
        base = {}
    r = {'cmd': 'python -u tools/Harness/verify/ledger.py <ID> --asis <ID> (run_verify.py 와 같은 인자)',
         'method': '원본 사본 → 묶음 이전 코드로 바꿔 끼워 재생성(기준) → 묶음 코드로 되돌려 재생성 2회 → 행 다중집합 비교'
                   '(기준 대 1회, 1회 대 2회) → 원장 사본으로 복원 → sha256 대조. 저장된 원장 대 재생성은 참고(stored_vs_base)',
         'started': now(), 'screens': {}}
    ok = True
    live = [sid for sid in screens if os.path.isfile(os.path.join(ctx.repo, 'Doc', 'verify', sid, 'verify_ledger.csv'))]
    for sid in screens:
        if sid not in live:
            r['screens'][sid] = {'original': {'sha256': None}, 'why': '원장 파일 없음', 'pass': False}
            ok = False
    paths = {}
    for sid in live:
        cur = os.path.join(ctx.repo, 'Doc', 'verify', sid, 'verify_ledger.csv')
        d = os.path.join(bd, 'gate5_backup', sid)
        os.makedirs(d, exist_ok=True)
        bk = os.path.join(d, 'verify_ledger.csv')
        shutil.copy2(cur, bk)
        paths[sid] = (cur, bk, os.path.join(d, 'base.csv'), os.path.join(d, 'run1.csv'))
        r['screens'][sid] = {'original': {'sha256': sha(cur)}}
        r['screens'][sid]['original_equals_p0_baseline'] = sha(cur) == (base.get(sid, {}).get('ledger') or {}).get('sha256')
    swapped = None
    try:
        swapped = _swap_code(ctx, bd, True)
        r['swap'] = {'files': len(swapped), 'started': now()}
        for sid in live:
            cur, bk, bp, _ = paths[sid]
            rc0, tail0, t0 = _regen(ctx, sid, cur, bk, bp)
            r['screens'][sid]['base_run'] = {'exit': rc0, 'sec': t0, 'tail': tail0, 'code': '묶음 이전(ledger backup)'}
    finally:
        if swapped is not None:
            rs = _swap_code(ctx, bd, False, swapped)
            r['swap'].update({'restored': rs['restored'], 'conflict': rs['conflict'], 'left': rs['left'], 'ended': now()})
            r['swap']['ok'] = not rs['conflict'] and not rs['left']
    if not (r.get('swap') or {}).get('ok'):
        ok = False
    for sid in live:
        cur, bk, bp, rp = paths[sid]
        s = r['screens'][sid]
        try:
            rc1, tail1, t1 = _regen(ctx, sid, cur, bk, rp)
            rc2, o2, t2 = run([sys.executable, '-u', 'tools/Harness/verify/ledger.py', sid, '--asis', sid], ctx.repo, 900)
            s['run1'] = {'exit': rc1, 'sec': t1, 'tail': tail1}
            s['run2'] = {'exit': rc2, 'sec': t2, 'tail': o2.strip().splitlines()[-1:]}
            if s['base_run']['exit'] == 0 and rc1 == 0 and rc2 == 0 and os.path.isfile(bp) and os.path.isfile(rp):
                s['base_vs_run1'] = cmp_rows(bp, rp)
                s['run1_vs_run2'] = cmp_rows(rp, cur)
                s['stored_vs_base'] = cmp_rows(bk, bp)
        finally:
            shutil.copy2(bk, cur)
            s['final_sha256'] = sha(cur)
            s['final_equals_original'] = s['final_sha256'] == s['original']['sha256']
            for p in (bp, rp):
                if os.path.isfile(p):
                    os.remove(p)
        good = (s.get('run1', {}).get('exit') == 0 and s.get('run2', {}).get('exit') == 0 and 'base_vs_run1' in s
                and s['base_vs_run1']['row_diff'] == 0 and s['base_vs_run1']['header_same']
                and s['run1_vs_run2']['row_diff'] == 0 and s['final_equals_original'])
        s['pass'] = good
        ok = ok and good
    r['row_diff_total'] = sum((v.get('base_vs_run1') or {}).get('row_diff', 0) + (v.get('run1_vs_run2') or {}).get('row_diff', 0)
                              for v in r['screens'].values())
    r['restore_ok'] = all(v.get('final_equals_original') for v in r['screens'].values()) and bool((r.get('swap') or {}).get('ok'))
    r['finished'] = now()
    r['pass'] = ok
    return r


def gate5_old(ctx, bd, screens=SCREENS):
    """종전 게이트 5(저장된 원장 대 재생성). 기록 대조용으로만 남김, GATES 에 없음"""
    base = rjson(os.path.join(ctx.repo, 'Doc', 'vm_multi_project', 'p0', 'baseline.json'))['screens']['items']
    r = {'cmd': 'python -u tools/Harness/verify/ledger.py <ID> --asis <ID> (run_verify.py 와 같은 인자)',
         'method': 'P3 방식. 원본 사본 → 재생성 2회 → 행 다중집합 비교(원본 대 1회, 1회 대 2회) → 사본으로 복원 → sha256 대조',
         'started': now(), 'screens': {}}
    ok = True
    for sid in screens:
        cur = os.path.join(ctx.repo, 'Doc', 'verify', sid, 'verify_ledger.csv')
        bk = os.path.join(bd, 'gate5_backup', sid, 'verify_ledger.csv')
        os.makedirs(os.path.dirname(bk), exist_ok=True)
        s = {'original': {'sha256': sha(cur)}}
        if s['original']['sha256'] is None:
            s['why'] = '원장 파일 없음'
            r['screens'][sid] = s
            ok = False
            continue
        shutil.copy2(cur, bk)
        s['original_equals_p0_baseline'] = s['original']['sha256'] == (base.get(sid, {}).get('ledger') or {}).get('sha256')
        run1 = os.path.join(bd, 'gate5_backup', sid, 'run1.csv')
        try:
            rc1, o1, t1 = run([sys.executable, '-u', 'tools/Harness/verify/ledger.py', sid, '--asis', sid], ctx.repo, 900)
            if os.path.isfile(cur):
                shutil.copy2(cur, run1)
            rc2, o2, t2 = run([sys.executable, '-u', 'tools/Harness/verify/ledger.py', sid, '--asis', sid], ctx.repo, 900)
            s['run1'] = {'exit': rc1, 'sec': t1, 'tail': o1.strip().splitlines()[-1:]}
            s['run2'] = {'exit': rc2, 'sec': t2, 'tail': o2.strip().splitlines()[-1:]}
            if rc1 == 0 and rc2 == 0 and os.path.isfile(run1):
                s['original_vs_run1'] = cmp_rows(bk, run1)
                s['run1_vs_run2'] = cmp_rows(run1, cur)
        finally:
            shutil.copy2(bk, cur)
            s['final_sha256'] = sha(cur)
            s['final_equals_original'] = s['final_sha256'] == s['original']['sha256']
            if os.path.isfile(run1):
                os.remove(run1)
        good = (s['run1']['exit'] == 0 and s['run2']['exit'] == 0 and 'original_vs_run1' in s
                and s['original_vs_run1']['row_diff'] == 0 and s['original_vs_run1']['header_same']
                and s['run1_vs_run2']['row_diff'] == 0 and s['final_equals_original'])
        s['pass'] = good
        ok = ok and good
        r['screens'][sid] = s
    r['row_diff_total'] = sum((v.get('original_vs_run1') or {}).get('row_diff', 0) + (v.get('run1_vs_run2') or {}).get('row_diff', 0)
                              for v in r['screens'].values())
    r['restore_ok'] = all(v.get('final_equals_original') for v in r['screens'].values())
    r['finished'] = now()
    r['pass'] = ok
    return r


GATES = {1: ('VM 시험 run_all.js', gate1), 2: ('engine_selfcheck.py, inventory_check.py', gate2),
         3: ('paths() 값 전후 비교', gate3), 4: ('Fact Pack 재생성 해시', gate4), 5: ('원장 재생성 행 비교', gate5)}


def cmd_gates(ctx, bundle, order=(1, 2, 3, 4, 5), gates=None, check=False):
    # check True(--check) = 확인 모드. 실패해도 묶음 파일을 되돌리지 않고 STOP 도 쓰지 않음(개선안 20261203120049_SELF)
    gates = gates or GATES
    st = [s for s in ctx.stops()]
    if st:
        print('거절: STOP 있는 묶음', st)
        return 3
    bd = ctx.bdir(bundle)
    if not os.path.isfile(os.path.join(bd, 'ledger.json')):
        print('거절: 원장 없음. ledger 먼저')
        return 3
    _, changed = ledger_diff(ctx, bundle)
    summ = {'bundle': bundle, 'started': now(), 'order': list(order), 'ledger_changed_files': len(changed),
            'changed_files': [c['file'] for c in changed], 'gates': [], 'pass': False}
    for n in sorted(order):
        title, fn = gates[n]
        t0 = now()
        try:
            res = fn(ctx, bd)
        except Exception as e:
            res = {'pass': False, 'why': f'{type(e).__name__}: {e}'}
        res = dict({'gate': n, 'title': title, 'bundle': bundle, 'started': t0, 'ended': now()}, **res)
        wjson(os.path.join(bd, f'gate{n}.json'), res)
        summ['gates'].append({'gate': n, 'title': title, 'pass': res['pass'], 'file': f'gate{n}.json'})
        print(f'[gate{n} {res["ended"]}] {title} {"통과" if res["pass"] else "실패"}')
        if not res['pass']:
            summ['failed_gate'] = n
            summ['ended'] = now()
            summ['check_mode'] = bool(check)
            wjson(os.path.join(bd, 'summary.json'), summ)
            if check:
                print(f'[check] 게이트 {n} 실패. 확인 모드라 되돌리기, STOP 안 함')
                return 1
            cmd_revert(ctx, bundle, reason=f'게이트 {n} {title} 실패(gate{n}.json)', stop=True)
            return 1
    summ['pass'] = True
    summ['ended'] = now()
    wjson(os.path.join(bd, 'summary.json'), summ)
    print(f'[gates {summ["ended"]}] {bundle} 게이트 {",".join(map(str, sorted(order)))} 통과')
    return 0


def cmd_status(ctx, bundle):
    bd = ctx.bdir(bundle)
    d, changed = ledger_diff(ctx, bundle)
    print(f'{bundle} 원장 {d["count"]}개({d["made"]}), 원장과 다름 {len(changed)}개, STOP {"있음" if os.path.isfile(os.path.join(bd, "STOP")) else "없음"}'
          + (f', 원장에서 뺀 파일 {len(d["excluded"])}개(되돌리기 대상 아님)' if d.get('excluded') else ''))
    for c in changed:
        print('  다름', c['file'])
    return 0


# ── 자기 시험: 임시 폴더 사본에서 반영 → 되돌리기 → sha256 원장과 같음 ──
def selftest():
    res = []

    def ck(name, cond):
        res.append((name, bool(cond)))
        print(('PASS ' if cond else 'FAIL ') + name)

    tmp = tempfile.mkdtemp(prefix='p4_bundle_st_')
    try:
        repo = os.path.join(tmp, 'repo')
        out_root = os.path.join(tmp, 'p4')
        # 실제 대상 파일 사본(targets.csv 대상 행 앞 5개, 바이트 그대로) + 합성 파일
        real = []
        tp = os.path.join(REPO_DEFAULT, 'Doc', 'vm_multi_project', 'p4', 'targets.csv')
        if os.path.isfile(tp):
            with open(tp, 'r', encoding='utf-8-sig', newline='') as f:
                for row in csv.DictReader(f):
                    if row.get('status') == '대상' and os.path.isfile(os.path.join(REPO_DEFAULT, row['file'])):
                        real.append(row['file'])
                    if len(real) >= 5:
                        break
        for r in real:
            dst = os.path.join(repo, r)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(os.path.join(REPO_DEFAULT, r), dst)
        os.makedirs(os.path.join(repo, 'tools', 'X'), exist_ok=True)
        with open(os.path.join(repo, 'tools', 'X', 'crlf.py'), 'wb') as f:
            f.write(b'ROOT = 1\r\nprint(ROOT)\r\n')
        files = real + ['tools/X/crlf.py', 'tools/X/new_by_bundle.py']
        ck(f'실제 대상 사본 {len(real)}개', len(real) == 5)
        ctx = Ctx(repo, out_root)
        before = {f: sha(os.path.join(repo, f)) for f in files}
        ck('ledger 종료 코드 0', cmd_ledger(ctx, 'B1', files) == 0)
        led = rjson(os.path.join(out_root, 'B1', 'ledger.json'))
        ck('원장 sha256 = 반영 전 파일', all(i['sha256'] == before[i['file']] for i in led['files']))
        ck('원장 때 없던 파일 exists false', any(i['file'] == 'tools/X/new_by_bundle.py' and not i['exists'] for i in led['files']))
        ck('원장 다시 만들기 거절(--force 없음)', cmd_ledger(ctx, 'B1', files) == 3)
        # 반영 흉내: 수정, 삭제, 새 파일
        with open(os.path.join(repo, real[0]), 'ab') as f:
            f.write(b'\n# p4 bundle change\n')
        os.remove(os.path.join(repo, real[1]))
        with open(os.path.join(repo, 'tools', 'X', 'crlf.py'), 'wb') as f:
            f.write(b'ROOT = 1\nprint(ROOT)\n')
        with open(os.path.join(repo, 'tools', 'X', 'new_by_bundle.py'), 'w') as f:
            f.write('x = 1\n')
        _, ch = ledger_diff(ctx, 'B1')
        ck('반영 뒤 원장과 다름 4개', len(ch) == 4)
        calls = []

        def fake(n, ok):
            def f(c, bd):
                calls.append(n)
                return {'pass': ok}
            return f
        g = {1: ('g1', fake(1, True)), 2: ('g2', fake(2, False)), 3: ('g3', fake(3, True)),
             4: ('g4', fake(4, True)), 5: ('g5', fake(5, True))}
        rc = cmd_gates(ctx, 'B1', gates=g)
        ck('게이트 2 실패 → 종료 코드 1', rc == 1)
        ck('게이트 1, 2 만 실행(3~5 실행 안 함)', calls == [1, 2])
        after = {f: sha(os.path.join(repo, f)) for f in files}
        ck('되돌린 뒤 sha256 원장과 같음(수정, 삭제, CRLF 파일)', after == before)
        ck('원장 때 없던 파일 삭제', not os.path.exists(os.path.join(repo, 'tools', 'X', 'new_by_bundle.py')))
        ck('STOP 파일 작성', os.path.isfile(os.path.join(out_root, 'B1', 'STOP')))
        ck('gate1.json, gate2.json 있음, gate3.json 없음',
           os.path.isfile(os.path.join(out_root, 'B1', 'gate1.json')) and os.path.isfile(os.path.join(out_root, 'B1', 'gate2.json'))
           and not os.path.exists(os.path.join(out_root, 'B1', 'gate3.json')))
        rv = rjson(os.path.join(out_root, 'B1', 'revert.json'))
        ck('revert.json 되돌린 뒤 다름 0', rv['diff_after_revert'] == 0 and rv['changed_before_revert'] == 4)
        ck('다음 묶음 원장 거절(STOP)', cmd_ledger(ctx, 'B2', [real[2]]) == 3)
        ck('다음 묶음 게이트 거절(STOP)', cmd_gates(ctx, 'B1', gates=g) == 3)
        # STOP 해제 뒤 통과 경로
        os.remove(os.path.join(out_root, 'B1', 'STOP'))
        ck('B2 원장', cmd_ledger(ctx, 'B2', [real[2]]) == 0)
        with open(os.path.join(repo, real[2]), 'ab') as f:
            f.write(b'\n# keep\n')
        kept = sha(os.path.join(repo, real[2]))
        calls.clear()
        g2 = {n: (t, fake(n, True)) for n, (t, _) in g.items()}
        ck('게이트 1~5 통과 종료 코드 0', cmd_gates(ctx, 'B2', gates=g2) == 0)
        ck('통과 때 1~5 순서 실행', calls == [1, 2, 3, 4, 5])
        ck('통과 때 반영 유지, STOP 없음', sha(os.path.join(repo, real[2])) == kept
           and not os.path.exists(os.path.join(out_root, 'B2', 'STOP')))
        ck('summary.json pass true', rjson(os.path.join(out_root, 'B2', 'summary.json'))['pass'] is True)
        ck('저장소 밖 경로 거절', _raises(lambda: norm_rel(repo, '../outside.py')))
        ck('묶음 이름 검사', _raises(lambda: ctx.bdir('a/b')))
        # 원장 대상 밖 파일은 되돌리기가 건드리지 않음
        other = os.path.join(repo, 'tools', 'X', 'other.py')
        with open(other, 'w') as f:
            f.write('y = 2\n')
        cmd_revert(ctx, 'B2', reason='시험', stop=False)
        ck('원장 밖 파일 그대로', os.path.isfile(other) and sha(os.path.join(repo, real[2])) == before[real[2]])
        # 원장에서 뺀 파일(다른 묶음 대상)은 되돌리기가 건드리지 않음(개선안 20261203074924_SELF)
        ck('B3 원장', cmd_ledger(ctx, 'B3', [real[3], real[4]]) == 0)
        for r in (real[3], real[4]):
            with open(os.path.join(repo, r), 'ab') as f:
                f.write(b'\n# other bundle\n')
        kept4 = sha(os.path.join(repo, real[4]))
        ck('exclude 종료 코드 0', cmd_exclude(ctx, 'B3', [real[4]], '시험') == 0)
        l3 = rjson(os.path.join(out_root, 'B3', 'ledger.json'))
        ck('exclude 뒤 원장 1개, excluded 1개', l3['count'] == 1 and len(l3['excluded']) == 1 and l3['excluded'][0]['file'] == real[4])
        cmd_revert(ctx, 'B3', reason='시험', stop=False)
        ck('뺀 파일 그대로, 남은 원장 파일만 되돌림', sha(os.path.join(repo, real[4])) == kept4
           and sha(os.path.join(repo, real[3])) == before[real[3]])
        ck('원장에 없는 파일만 지정 = 거절', cmd_exclude(ctx, 'B3', ['tools/X/none.py'], '시험') == 3)
        ck('행 비교 다중집합', _rows_test(tmp))
        # run_all.js 실제 출력 틀(사람용 요약 줄 + 'RESULT ' 접두어 JSON 줄)
        ra = ('OK   t_a.js  PASS 2  0.1s\n'
              'ALL OK  파일 1/1  PASS 2  FAIL 0  재실행 0  삭제 0  동시 4  동시실패 단독통과 0  0.1s\n'
              'RESULT {"dir":"x","files":[{"file":"t_a.js","ok":true,"pass":2,"fail":0}],"pass":2,"fail":0,"ok":true}\n')
        j = gate1_judge(0, ra, 0.1)
        ck('게이트 1 RESULT 접두어 줄 읽음 pass true', j['pass'] is True and j['files_total'] == 1 and 'why' not in j)
        _gate5_test(tmp, ck)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    bad = [n for n, ok in res if not ok]
    print(f'[selftest {now()}] PASS {len(res) - len(bad)}/{len(res)}, FAIL {len(bad)}' + (' ' + str(bad) if bad else ''))
    print('ALL PASS' if not bad else 'FAIL')
    return 0 if not bad else 1


def _raises(fn):
    try:
        fn()
    except SystemExit:
        return True
    return False


G5_FAKE = r"""import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
rows = open(os.path.join(R, 'tools', 'Harness', 'verify', 'rows.txt'), encoding='utf-8').read().split()
with open(os.path.join(R, 'Doc', 'verify', sys.argv[1], 'verify_ledger.csv'), 'w', encoding='utf-8', newline='') as f:
    f.write('h1\n' + ''.join(x + '\n' for x in rows))
print('rows', len(rows))
"""


def _gate5_test(tmp, ck):
    """게이트 5: 저장된 원장이 재생성 방식과 달라도 묶음 전후 재생성이 같으면 통과, 묶음이 행을 바꾸면 실패. 코드 파일은 묶음 반영본으로 돌아옴"""
    repo = os.path.join(tmp, 'g5repo')
    vd = os.path.join(repo, 'tools', 'Harness', 'verify')
    os.makedirs(vd)
    os.makedirs(os.path.join(repo, 'Doc', 'verify', 'T1'))
    with open(os.path.join(vd, 'ledger.py'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(G5_FAKE)
    rows = os.path.join(vd, 'rows.txt')
    with open(rows, 'w', encoding='utf-8') as f:
        f.write('a b c')
    stored = os.path.join(repo, 'Doc', 'verify', 'T1', 'verify_ledger.csv')
    with open(stored, 'w', encoding='utf-8', newline='') as f:
        f.write('h1\nold1\nold2\nold3\nold4\n')  # 저장된 원장 = 지금 재생성과 다른 방식
    st0 = sha(stored)
    ctx = Ctx(repo, os.path.join(tmp, 'g5p4'))
    cmd_ledger(ctx, 'G', ['tools/Harness/verify/rows.txt', 'tools/Harness/verify/new.txt'])
    bd = ctx.bdir('G')
    with open(rows, 'w', encoding='utf-8') as f:
        f.write('c a b')  # 묶음 반영: 순서만 바꿈(행 같음)
    with open(os.path.join(vd, 'new.txt'), 'w') as f:
        f.write('n')
    now_sha = sha(rows)
    r = gate5(ctx, bd, ['T1'])
    s = r['screens']['T1']
    ck('게이트 5 저장된 원장과 재생성 방식 달라도 묶음 전후 같으면 통과', r['pass'] and s['stored_vs_base']['row_diff'] > 0
       and s['base_vs_run1']['row_diff'] == 0)
    ck('게이트 5 기준 재생성 = 묶음 이전 코드, 끝나면 묶음 반영본 그대로(새 파일 포함)', r['swap']['files'] == 2 and r['swap']['ok']
       and sha(rows) == now_sha and os.path.isfile(os.path.join(vd, 'new.txt')))
    ck('게이트 5 원장 파일 원본으로 복원', sha(stored) == st0 and r['restore_ok'])
    with open(rows, 'w', encoding='utf-8') as f:
        f.write('a b d')  # 묶음 반영이 행을 바꿈
    r2 = gate5(ctx, bd, ['T1'])
    ck('게이트 5 묶음이 행을 바꾸면 실패', not r2['pass'] and r2['screens']['T1']['base_vs_run1']['row_diff'] == 2)
    # 확인 모드: 실패해도 되돌리기, STOP 없음
    rc = cmd_gates(ctx, 'G', order=(5,), gates={5: ('g5', lambda c, b: gate5(c, b, ['T1']))}, check=True)
    ck('--check 실패 = 되돌리기 안 함, STOP 없음', rc == 1 and open(rows, encoding='utf-8').read() == 'a b d'
       and not os.path.exists(os.path.join(bd, 'STOP')))


def _rows_test(tmp):
    a, b, c = (os.path.join(tmp, n) for n in ('a.csv', 'b.csv', 'c.csv'))
    for p, body in ((a, 'h1,h2\n1,2\n3,4\n3,4\n'), (b, 'h1,h2\n3,4\n1,2\n3,4\n'), (c, 'h1,h2\n1,2\n3,4\n')):
        with open(p, 'w', encoding='utf-8', newline='') as f:
            f.write(body)
    x, y = cmp_rows(a, b), cmp_rows(a, c)
    return x['row_diff'] == 0 and not x['row_order_same'] and y['row_diff'] == 1 and y['rows_only_a'] == 1


def main(argv):
    if '--selftest' in argv:
        return selftest()
    if len(argv) < 2:
        print(__doc__)
        return 2
    cmd, bundle = argv[0], argv[1]
    rest = argv[2:]

    def opt(n):
        return rest[rest.index(n) + 1] if n in rest and rest.index(n) + 1 < len(rest) else None
    repo = opt('--repo')
    ctx = Ctx(repo)
    if cmd == 'ledger':
        files, src = [], ''
        if opt('--group'):
            files = files_from_group(ctx, opt('--group'))
            src = 'targets.csv group=' + opt('--group')
        if '--files' in rest:
            i = rest.index('--files') + 1
            while i < len(rest) and not rest[i].startswith('--'):
                files.append(rest[i])
                i += 1
            src = (src + ' ' if src else '') + '--files'
        if opt('--list'):
            with open(opt('--list'), 'r', encoding='utf-8-sig') as f:
                files += [x.strip() for x in f if x.strip() and not x.startswith('#')]
            src = (src + ' ' if src else '') + 'list=' + opt('--list')
        return cmd_ledger(ctx, bundle, files, '--force' in rest, src)
    if cmd == 'gates':
        order = tuple(int(x) for x in (opt('--gates') or '1,2,3,4,5').split(','))
        if any(n not in GATES for n in order):
            print('게이트 번호는 1~5')
            return 2
        return cmd_gates(ctx, bundle, order, check='--check' in rest)
    if cmd == 'revert':
        return cmd_revert(ctx, bundle, opt('--reason') or '수동 되돌리기', True)
    if cmd == 'status':
        return cmd_status(ctx, bundle)
    if cmd == 'exclude':
        files = []
        if '--files' in rest:
            i = rest.index('--files') + 1
            while i < len(rest) and not rest[i].startswith('--'):
                files.append(rest[i])
                i += 1
        if opt('--list'):
            with open(opt('--list'), 'r', encoding='utf-8-sig') as f:
                files += [x.strip() for x in f if x.strip() and not x.startswith('#')]
        if not files:
            print('거절: 뺄 파일 0개(--files 또는 --list)')
            return 2
        return cmd_exclude(ctx, bundle, files, opt('--reason') or '다른 묶음 대상')
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
