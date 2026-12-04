# -*- coding: utf-8 -*-
"""CheckList 안에서 E2E 테스트 4종 실행 (2026-11-18 사용자 지시)
   "CheckList 생성 시 테스트의 모든 단계까지를 테스트하고 CheckList 을 생성 · 테스트 4단계가 CheckList 에 포함"

  python tools/Harness/verify/e2e_suite.py <MENU_ID> [--kinds crud,auth,authcrud] [--force]

  smoke 는 사전 작업(prereq.py)이 이미 돌린다. 이 도구는 나머지 crud, auth, authcrud 를 같은 방식으로 돌린다.
    - 실행기 = tools/E2E/run-e2e.cmd <종류> <ID> --mode <모드> (화면별 잠금 · 화면 폴더 결과)
    - 다시 실행하는 조건 = 그 종류 결과가 없음 · 화면 FE 소스나 그 종류 스펙·공용 라이브러리가 결과보다 새로움 · --force
    - 모드 = tools/E2E/users.json screens[<ID>].mode 가 있으면 그것, 없으면 admin
      (사용자 지시 2026-10-27: 검증 기본 = 계정 1개 · 권한×Division 은 사용자가 지정한 화면만)
    - 저장이 일어나는 종류(crud · authcrud)는 환경변수 VERIFY_NO_SAVE=1 이면 실행하지 않는다(SCP0111 ADMIN 실저장 금지 등)
    - 잠금(rc 4)이면 30초 간격으로 최대 60분 기다린다
  결과 = Doc/verify/<ID>/e2e_suite.json  {kind: {ran, rc, fresh, measured_at, reused, rows, passed, at, reason, mode}}
    fresh = 실행 시작 뒤 results.json 에 이 종류 시험이 있고 _summary.csv 가 갱신됨(T770). false 면 ran false, 다음 실행에서 재사용하지 않음
  판정 반입 = e2e_suite_ingest.py (원장 ES- 행)
  종료코드 0 = 끝까지 진행(일부 종류 실패여도 0 · 실패는 결과 파일과 원장 미검증 행으로 남음)
"""
import argparse, datetime, glob, json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
sys.path.insert(0, HERE)
E2E = os.path.join(ROOT, 'tools', 'E2E')
SAVE_KINDS = {'crud', 'authcrud'}
WAIT_MAX = 3600


def mtime(p):
    return os.path.getmtime(p) if os.path.exists(p) else 0


def mode_of(mid):
    try:
        u = json.load(open(os.path.join(E2E, 'users.json'), encoding='utf-8'))
        m = ((u.get('screens') or {}).get(mid) or {}).get('mode')
        if m in ('admin', 'division', 'auto'):
            return m, 'users.json screens'
    except Exception:
        pass
    return 'admin', '기본(계정 1개 · 사용자 지시 2026-10-27)'


def stamp(t):
    return datetime.datetime.fromtimestamp(t).strftime('%Y-%m-%d %H:%M:%S') if t else ''


def not_fresh_why(mid, kind, t0):
    """T770: 실행 시작(t0) 뒤 이 종류의 결과가 요약까지 갱신됐는가. 갱신됐으면 '', 아니면 사유.
    요약 파일은 종류 4개가 같이 쓰므로 파일 시각만으로는 다른 종류의 갱신과 구분되지 않음 → results.json 안의 스펙 이름도 확인"""
    import e2e_paths
    t0 -= 0.1   # 파일 시각 눈금
    rd = os.environ.get('E2E_RESULTS') or os.path.join(e2e_paths.RES, mid); rp = os.path.join(rd, 'results.json')
    if mtime(rp) < t0:
        return 'results.json 이 이번 실행에서 갱신되지 않음'
    try:
        with open(rp, encoding='utf-8') as f:
            todo = list(json.load(f).get('suites') or [])
    except (OSError, ValueError) as e:
        return f'results.json 읽기 실패({str(e)[:80]})'
    hit = False; want = f'{mid}.{kind}.spec.ts'.lower()
    for s in todo:
        hit = hit or os.path.basename((s.get('file') or '').replace('\\', '/')).lower() == want
    if not hit:
        return f'results.json 에 이번 {kind} 시험이 없음'
    if mtime(e2e_paths.summary_path(mid)) < t0:
        return '요약(_summary.csv)이 이번 실행에서 갱신되지 않음'
    return ''


def log_measured_at(logs):
    """시험이 끝까지 돌고 결과 파일도 쓴 실행 로그의 마지막 시각(스펙 생성 실패, 결과 파일 쓰기 실패 로그는 세지 않음)"""
    from prereq import RX_PW_DONE
    out = 0
    for f in logs:
        try:
            with open(f, encoding='utf-8', errors='ignore') as h:
                txt = h.read()
        except OSError:
            continue
        if RX_PW_DONE.search(txt) and not re.search(r'^Error: .*results\.json', txt, re.M):
            out = max(out, mtime(f))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('menu_id')
    ap.add_argument('--kinds', default='crud,auth,authcrud')
    ap.add_argument('--force', action='store_true')
    a = ap.parse_args()
    mid = a.menu_id.upper()
    import e2e_paths
    from prereq import page_dir, newest, not_pass_why
    vd = os.path.join(ROOT, 'Doc', 'verify', mid); os.makedirs(vd, exist_ok=True)
    out_p = os.path.join(vd, 'e2e_suite.json')
    try:
        out = json.load(open(out_p, encoding='utf-8'))
    except Exception:
        out = {}
    mode, mode_src = mode_of(mid)
    pdir = page_dir(mid)
    fe_at = newest(pdir) if pdir else 0
    # 20261202174946_SELF: 모든 스펙이 import 하는 fixtures/*.ts 도 공용 라이브러리 시각에 넣음(e2e_reuse.global_items 의 eng: 범위와 같은 폴더)
    lib_at = max((mtime(f) for f in glob.glob(os.path.join(E2E, 'lib', '*.ts')) + glob.glob(os.path.join(E2E, 'fixtures', '*.ts'))), default=0)
    no_save = os.environ.get('VERIFY_NO_SAVE') == '1'
    for kind in [k.strip() for k in a.kinds.split(',') if k.strip()]:
        spec = os.path.join(ROOT, 'Doc', 'e2e', 'specs', f'{mid}.{kind}.spec.ts')
        rec = {'mode': mode, 'mode_src': mode_src, 'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
        prev = out.get(kind) or {}
        if prev.get('fresh') is False:
            rec['fresh'] = False   # T770: 건너뛰는 실행(스펙 없음, 실저장 금지)이 갱신 안 됨 기록을 지워 지난 행이 다시 반입되지 않게 이어감
        if not os.path.exists(spec):
            rec.update(ran=False, rc=None, reason=f'스펙 없음(Doc/e2e/specs/{mid}.{kind}.spec.ts), gen-e2e.js 로 생성 필요'); out[kind] = rec
            print(f'[ERROR] {kind}: 스펙 없음, 미검증', flush=True); continue
        if kind in SAVE_KINDS and no_save:
            rec.update(ran=False, rc=None, reason='VERIFY_NO_SAVE=1, 실저장 금지 설정이라 실행 안 함'); out[kind] = rec
            print(f'[ERROR] {kind}: VERIFY_NO_SAVE=1, 실행 안 함(미검증)', flush=True); continue
        last = e2e_paths.summary_rows(mid, kind)
        # 20261201163042_SELF: 최신 판정 = 끝까지 돌고 결과 파일도 쓴 로그 시각(run-e2e.cmd 를 직접 돌려 실패한 로그는 세지 않음)
        last_at = log_measured_at(e2e_paths.run_logs(mid, kind))
        # T770: 지난 실행이 요약을 갱신하지 못했으면 재사용하지 않음(실패한 로그의 시각이 최신으로 보임)
        stale = (not last) or last_at < fe_at or last_at < mtime(spec) or last_at < lib_at or prev.get('fresh') is False or prev.get('rc') not in (None, 0, 1)
        # 2026-12-02 사용자 'smoke, E2E 4종도 PASS 아니면 재실행': 지난 요약·판정 원장에 PASS·NA 아닌 행이 있으면 재사용 안 함
        np_why = '' if (stale or a.force) else not_pass_why(mid, kind, last)
        if np_why:
            stale = True; print(f'[INFO] {kind} 다시 실행: {np_why}', flush=True)
        if not stale and not a.force:
            rec.update(ran=False, rc=prev.get('rc'), reused=True, measured_at=max(prev.get('measured_at') or '', stamp(last_at)), rows=len(last), passed=sum(1 for r in last if (r.get('status') or '').upper() == 'PASS'),
                       reason=f"최신 결과 재사용(마지막 실행 {datetime.datetime.fromtimestamp(last_at).strftime('%m-%d %H:%M')} · FE 소스·스펙·공용 라이브러리보다 새로움)")
            out[kind] = rec; print(f'[OK] {kind}: {rec["reason"]} · {rec["rows"]}건', flush=True); continue
        waited = 0; t0 = time.time()
        while True:
            print(f'\n$ run-e2e.cmd {kind} {mid} --mode {mode}', flush=True)
            t_run = time.time()
            rc = subprocess.call(['cmd', '/c', os.path.join(E2E, 'run-e2e.cmd'), kind, mid, '--mode', mode], cwd=E2E)
            if rc != 4 or waited >= WAIT_MAX:
                break
            if waited == 0:
                print(f'[WAIT] 같은 화면({mid}) 또는 공용 E2E 실행 중, 30초 간격 · 최대 {WAIT_MAX // 60}분', flush=True)
            time.sleep(30); waited += 30
        why = not_fresh_why(mid, kind, t_run)
        rows = [] if why else e2e_paths.summary_rows(mid, kind)
        if not why:
            rec['measured_at'] = stamp(t_run)
        rec.update(ran=rc in (0, 1) and not why, rc=rc, fresh=not why, rows=len(rows), passed=sum(1 for r in rows if (r.get('status') or '').upper() == 'PASS'), sec=round(time.time() - t0, 1),
                   reason={0: '실행 · 전부 PASS', 1: '실행 · FAIL 포함(판정 반입)', 3: '결과 파일이 이번 실행보다 오래됨(실행 증빙 없음)', 4: '다른 E2E 실행 중(잠금 대기 초과)', 5: 'FE/BE 미기동'}.get(rc, f'실행 실패 rc={rc}'))
        if why:
            rec['reason'] = (f'실행 rc={rc}' if rc in (0, 1) else rec['reason']) + f', {why}, 지난 결과를 쓰지 않음'
        out[kind] = rec
        print(f"[{'OK' if rec['ran'] else 'ERROR'}] {kind}: {rec['reason']} · {rec['rows']}건 · {rec['sec']}s", flush=True)
    json.dump(out, open(out_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'[e2e_suite] {mid}: ' + ' · '.join(f"{k} {v.get('reason', '')}" for k, v in out.items()) + f' → {os.path.relpath(out_p, ROOT)}', flush=True)
    return 0


def selftest():
    """python e2e_suite.py --selftest : 임시 폴더 표본(run-e2e.cmd 는 흉내). DB, 브라우저, 서버, 화면 파일을 쓰지 않음"""
    import tempfile
    import e2e_paths, prereq
    g = globals(); ok = True; mid = 'ZZT0001'
    keep = (g['ROOT'], g['E2E'], e2e_paths.RES, e2e_paths.LOGS, prereq.page_dir, subprocess.call, sys.argv, os.environ.pop('E2E_RESULTS', None), os.environ.pop('VERIFY_NO_SAVE', None))

    def chk(name, good, got):
        nonlocal ok
        ok = ok and good
        print(f"[{'PASS' if good else 'FAIL'}] {name}: {got}")

    def report(d, fresh_kind):   # 실행기가 남기는 파일 흉내: results.json(이번에 돈 종류) + _summary.csv
        sd = os.path.join(d, 'res', mid); os.makedirs(sd, exist_ok=True)
        with open(os.path.join(sd, 'results.json'), 'w', encoding='utf-8') as f:
            json.dump({'suites': [{'file': f'{mid}.{fresh_kind}.spec.ts', 'specs': [{'title': 't', 'tests': [{'status': 'expected', 'annotations': [], 'results': [{'duration': 1, 'errors': []}]}]}]}]}, f)
        with open(os.path.join(sd, '_summary.csv'), 'w', encoding='utf-8-sig') as f:
            f.write(f'menu_id,kind,account,status,duration_ms,soft_fails,errors,annotations\n{mid},crud,,PASS,1,0,,\n')

    def run(prev, rc, writes, force=True, logs=(), spec_at=1000, fixture_at=0):
        calls = []
        with tempfile.TemporaryDirectory() as d:
            g['ROOT'] = d; g['E2E'] = os.path.join(d, 'E2E'); e2e_paths.RES = os.path.join(d, 'res'); e2e_paths.LOGS = os.path.join(d, 'logs'); prereq.page_dir = lambda m: ''
            if fixture_at:
                fx = os.path.join(d, 'E2E', 'fixtures'); os.makedirs(fx); fp = os.path.join(fx, 'test.ts')
                with open(fp, 'w', encoding='utf-8') as f:
                    f.write('//')
                os.utime(fp, (fixture_at, fixture_at))
            vd = os.path.join(d, 'Doc', 'verify', mid); os.makedirs(vd); sp = os.path.join(d, 'Doc', 'e2e', 'specs'); os.makedirs(sp); os.makedirs(os.path.join(d, 'logs', mid))
            spec = os.path.join(sp, f'{mid}.crud.spec.ts')
            with open(spec, 'w', encoding='utf-8') as f:
                f.write('//')
            os.utime(spec, (spec_at, spec_at)); report(d, 'crud')
            for n in ('results.json', '_summary.csv'):
                os.utime(os.path.join(d, 'res', mid, n), (2000, 2000))
            for n, txt, at in logs:
                p = os.path.join(d, 'logs', mid, n)
                with open(p, 'w', encoding='utf-8') as f:
                    f.write(txt)
                os.utime(p, (at, at))
            if prev:
                with open(os.path.join(vd, 'e2e_suite.json'), 'w', encoding='utf-8') as f:
                    json.dump({'crud': prev}, f)

            def fake(cmd, **kw):
                calls.append(cmd)
                if writes:
                    report(d, writes)
                return rc
            subprocess.call = fake
            sys.argv = ['e2e_suite.py', mid, '--kinds', 'crud'] + (['--force'] if force else [])
            main()
            with open(os.path.join(vd, 'e2e_suite.json'), encoding='utf-8') as f:
                return json.load(f)['crud'], len(calls)

    log_ok = ('run_20261125_100000_crud.log', '  1 passed (1.1m)\n', 1764032400)
    log_bad = ('run_20261130_100000_crud.log', "Error: UNKNOWN: unknown error, open 'plan.json'\n", 1764464400)
    log_lost = ('run_20261129_100000_crud.log', "  1 passed (1.1m)\nError: UNKNOWN: unknown error, open 'C:\\r\\results.json'\n", 1764378000)
    try:
        for name, rc, writes, want in [('rc 6 + 갱신 안 됨', 6, '', (False, False)), ('rc 1 + 갱신 안 됨', 1, '', (False, False)), ('rc 1 + 다른 종류만 갱신됨', 1, 'auth', (False, False)),
                                       ('rc 1 + 갱신됨', 1, 'crud', (True, True)), ('rc 0 + 갱신됨', 0, 'crud', (True, True))]:
            r, n = run(None, rc, writes)
            chk(name, (r.get('ran'), r.get('fresh')) == want and n == 1 and (want[1] or (r.get('rows') == 0 and '지난 결과를 쓰지 않음' in r.get('reason', ''))), r)
        at = datetime.datetime.fromtimestamp(1764032400).strftime('%Y-%m-%d %H:%M:%S')
        r, n = run({'ran': True, 'rc': 0, 'fresh': True, 'measured_at': '2026-11-25 10:00:00'}, 0, '', False, [log_ok])
        chk('재사용: 실행 안 함, 기록된 측정 시각', n == 0 and r.get('reused') is True and r.get('measured_at') == '2026-11-25 10:00:00', r)
        r, n = run(None, 0, '', False, [log_ok, log_lost, log_bad])
        chk('재사용: 실패한 로그의 시각을 측정 시각으로 쓰지 않음', n == 0 and r.get('measured_at') == at, r)
        # 20261201163042_SELF: 스펙 뒤에 남은 로그가 직접 실행해 실패한 로그뿐이면 최신으로 보지 않고 다시 실행
        r, n = run(None, 0, 'crud', False, [log_ok, log_lost, log_bad], spec_at=1764100000)
        chk('스펙보다 새 로그가 직접 실행 실패 로그뿐이면 재사용하지 않고 다시 실행', n == 1 and r.get('reused') is not True and r.get('fresh') is True, r)
        # 20261202174946_SELF: fixtures/test.ts 가 마지막 실행보다 새로우면 재사용하지 않음
        r, n = run({'ran': True, 'rc': 0, 'fresh': True}, 0, 'crud', False, [log_ok], fixture_at=1764100000)
        chk('fixtures/test.ts 가 마지막 실행보다 새로우면 재사용하지 않고 다시 실행', n == 1 and r.get('reused') is not True and r.get('fresh') is True, r)
        r, n = run({'ran': True, 'rc': 0, 'fresh': True}, 0, '', False, [log_ok], fixture_at=1000)
        chk('fixtures/test.ts 가 마지막 실행보다 오래되면 재사용', n == 0 and r.get('reused') is True, r)
        r, n = run({'ran': False, 'rc': 6, 'fresh': False}, 0, 'crud', False, [log_ok, log_bad])
        chk('지난 실행이 갱신 안 됨이면 재사용하지 않고 다시 실행', n == 1 and r.get('fresh') is True, r)
        os.environ['VERIFY_NO_SAVE'] = '1'
        r, n = run({'ran': False, 'rc': 6, 'fresh': False, 'reason': '실행 실패 rc=6'}, 0, '', False)
        os.environ.pop('VERIFY_NO_SAVE', None)
        chk('갱신 안 됨 기록 뒤 실저장 금지로 건너뛰어도 갱신 안 됨 유지', n == 0 and r.get('fresh') is False, r)
    finally:
        g['ROOT'], g['E2E'], e2e_paths.RES, e2e_paths.LOGS, prereq.page_dir, subprocess.call, sys.argv = keep[:7]
        for k, v in (('E2E_RESULTS', keep[7]), ('VERIFY_NO_SAVE', keep[8])):
            if v is not None:
                os.environ[k] = v
    # 쓰기 UNKNOWN 2회 뒤 성공: report.js 는 통째로 실행(설정, 결과 폴더 = 임시), gen-e2e.js 는 재시도 구간만 떼어 실행
    pre = ("const fs=require('fs');const D=process.env.ZZ_DIR;const rd=fs.readFileSync;"
           "fs.readFileSync=(p,...x)=>String(p).endsWith('e2e.config.json')?JSON.stringify({resultsDir:D}):rd.call(fs,p,...x);"
           "for(const k of ['writeFileSync','renameSync','openSync']){let n=0;const w=fs[k];fs[k]=(p,...x)=>{if((k!=='openSync'||x[0]==='wx')&&n++<2){const e=new Error('UNKNOWN: unknown error, open');e.code='UNKNOWN';throw e}return w.call(fs,p,...x)}}")
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'pre.js'); report(d, 'crud'); sd = os.path.join(d, 'res', mid); os.remove(os.path.join(sd, '_summary.csv'))
        with open(p, 'w', encoding='utf-8') as f:
            f.write(pre)
        env = dict(os.environ, ZZ_DIR=os.path.join(d, 'res'), E2E_RESULTS=sd, E2E_ID=mid)
        x = subprocess.run(['node', '-r', p, os.path.join(E2E, 'report.js')], env=env, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        chk('report.js 쓰기, 이름 바꾸기, 잠금 열기 UNKNOWN 2회 뒤 성공', x.returncode == 0 and os.path.exists(os.path.join(sd, '_summary.csv')), f"rc {x.returncode} {os.listdir(sd)} {[l for l in x.stderr.split(chr(10)) if 'UNKNOWN' in l][:1]}")
        with open(os.path.join(E2E, 'gen-e2e.js'), encoding='utf-8') as f:
            src = f.read()
        head = re.search(r"for \(const name of \['writeFileSync'[\s\S]*?\n\}", src); lock = re.search(r'const sleepMs = [^\n]*', src); wl = re.search(r'const withIdxLock = [^\n]*', src)
        js = os.path.join(d, 'gen.js')
        with open(js, 'w', encoding='utf-8') as f:
            f.write(f"const fs=require('fs'),path=require('path');const specs=process.env.ZZ_DIR;\n{head.group(0) if head else ''}\n{lock.group(0)}\n{wl.group(0)}\n"
                    "fs.writeFileSync(path.join(specs,'p.json'),'1');fs.renameSync(path.join(specs,'p.json'),path.join(specs,'q.json'));withIdxLock(()=>fs.writeFileSync(path.join(specs,'r.json'),'1'));\n")
        x = subprocess.run(['node', '-r', p, js], env=env, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        chk('gen-e2e.js 쓰기, 이름 바꾸기, 잠금 열기 UNKNOWN 2회 뒤 성공', x.returncode == 0 and all(os.path.exists(os.path.join(d, 'res', n)) for n in ('q.json', 'r.json')), f"rc {x.returncode} {[l for l in x.stderr.split(chr(10)) if 'UNKNOWN' in l][:1]}")
    print('ALL PASS' if ok else 'FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(selftest() if '--selftest' in sys.argv else main())
