# -*- coding: utf-8 -*-
"""엔진 갭 전용 검사기 실행(2026-11-01) — 팝업(eg_popup)·Division·권한(eg_auth). run_verify 가 화면 잠금을 쥔 채로 부른다(--tier all|slow)

  python tools/Harness/verify/eg_chain.py <MENU_ID> [--asis <AS-IS ID>]
  결과 = Doc/verify/<ID>/eg/popup · Doc/verify/<ID>/eg/auth → eg_ingest.py 가 원장·판정으로 반입
  두 검사기 모두 VERIFY_NO_SAVE=1 — 저장 요청은 서버로 가지 않는다. 실패해도 나머지 체인은 계속(행 없음 = 미측정으로 보임)
"""
import argparse, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root, harness_file as _vc_hfile; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')
_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)
E2E = os.path.join(ROOT, 'tools', 'E2E')
AUTH_TIMEOUT_S = 3600  # 2026-11-30: DMF0042 11-26 권한 검사기 9개 시험이 시간 제한 2400초 중 2300초대에 끝남(결과 파일 22:25:40) → 여유를 둠. 넘으면 남은 시험은 기록 없음 = 다시 돌림
TIMEOUT_S = 2400  # 측정 실측: DMF0005 eg_auth 17.4분(10-31 r5) · 넘으면 그 검사기만 끊고 ERROR 없이 행 없음으로 남긴다


def run(cmd, env=None, cwd=ROOT, timeout=None):
    try:
        return subprocess.run(cmd, env=env, cwd=cwd, timeout=timeout).returncode
    except subprocess.TimeoutExpired:
        print(f'[eg_chain] 시간 제한 {timeout}s 초과: {" ".join(cmd[:6])}', flush=True)
        return 124


def fresh(path):
    # 지난 결과가 이번 판정에 섞이지 않게 — 폴더 안 결과 파일만 비운다
    os.makedirs(path, exist_ok=True)
    for n in ('popup_results.json', 'popup_rowsets.json', 'popup_source.csv', 'popup_accounts.csv', 'e2e.json', 'eg_combos.json', 'eg_combo_judge.json', 'results.json'):
        p = os.path.join(path, n)
        if os.path.exists(p):
            os.remove(p)


# 2026-12-10 20261204040729_SELF: --calls 실행이 끊겨도 고르지 않은 호출 결과가 상위 결과에서 사라지지 않게 보관 파일로 둔다
#   (12-03 18:55 SCP0005 --calls 0,2,3,5 가 call 0 시험 2개 뒤 끊겨 popup_results.json 에 call 0 만 남음)
CALLS_KEEP = '_calls_keep.json'


def write_json_atomic(path, obj):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False)
    os.replace(tmp, path)


def _calls_sorted(rows):
    return sorted({str(x.get('call')) for x in rows}, key=lambda s: (not s.isdigit(), int(s) if s.isdigit() else 0, s))


def calls_keep_restore(pd):
    """시작 때 보관 파일이 남아 있으면 앞 --calls 실행이 끊긴 것. 보관 결과를 상위 결과 앞에 되돌리고 보관 파일을 지운다. 되돌린 건수 또는 None"""
    kp = os.path.join(pd, CALLS_KEEP)
    if not os.path.exists(kp):
        return None
    try:
        k = json.load(open(kp, encoding='utf-8'))
    except (OSError, ValueError) as ex:
        print(f'[eg_chain] 앞 --calls 보관 파일을 읽지 못함({type(ex).__name__}), 되돌리지 않고 {CALLS_KEEP}.bad 로 옮김', flush=True)
        os.replace(kp, kp + '.bad'); return None
    n = 0
    for name, old in (k.get('files') or {}).items():
        oc = {str(x.get('call')) for x in old}
        cur = [x for x in jload(os.path.join(pd, name), []) if str(x.get('call')) not in oc]
        write_json_atomic(os.path.join(pd, name), old + cur); n += len(old)
    os.remove(kp)
    before, after = [str(x) for x in (k.get('before') or [])], _calls_sorted(jload(os.path.join(pd, 'popup_results.json'), []))
    miss = [c for c in before if c not in after]
    print(f'[eg_chain] 앞 --calls 실행 끊김, 보관 결과 {n}건 되돌림', flush=True)
    print(f"[eg_chain] 호출 번호 대조: 앞 상위 파일 {','.join(before) or '없음'} · 되돌린 뒤 {','.join(after) or '없음'}"
          + (f" · 빠짐 {','.join(miss)}(앞 실행이 고른 호출 {','.join(k.get('sel') or [])})" if miss else ' · 같음'), flush=True)
    return n


def all_read(mid, files):
    """2026-11-20 D1: 지난 차례 실행 기록(e2e_test_kind.jsonl · lib/writeguard.ts)에서 이 스펙들의 시험이 1개 이상 있고 전부 서버 상태를 바꾸지 않았는가"""
    seen = {}
    try:
        for ln in open(os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_test_kind.jsonl'), encoding='utf-8'):
            try:
                x = json.loads(ln)
            except ValueError:
                continue
            if x.get('file') in files and x.get('phase') == 'serial':
                seen[(x['file'], x.get('title', ''))] = bool(x.get('write'))
            elif x.get('file') in files and x.get('blocked'):
                seen[(x['file'], x.get('title', ''))] = True
    except OSError:
        return False, '시험 종류 기록 없음'
    got = {f for f, _ in seen}
    if got != set(files):
        return False, f"기록 없는 스펙 {sorted(set(files) - got)}"
    w = [t for (f, t), v in seen.items() if v]
    return (not w), (f'쓰기 시험 {len(w)}개: ' + ' | '.join(w[:3])) if w else f'시험 {len(seen)}개 모두 읽기'


# 2026-11-29 VMO 20261129070315_SELF(R280): 이 화면 기록이 없는 시험을 다른 화면 기록으로 예측(e2e_shard.other_kinds, predict_read). 맞으면 쓰기 차단 보호(E2E_PHASE=read) 아래 동시에 돌고,
#   쓰기 요청이 끊겼거나 통과하지 못했거나 기록이 없는 쪽은 차례로 다시 돌아 그 결과를 남김. 끄기 = harness.json e2eReadPredict false · --serial
#   팝업 시험 제목은 화면 ID, 호출 번호, 팝업 이름이 들어가 다른 화면과 겹치지 않음('@eg-popup MAIN DMF0042 #0 …') → 종류('@eg-popup MAIN')로 묶어 봄
EG_FILES = ['eg_popup.spec.ts', 'eg_auth.spec.ts']
POP_RX = re.compile(r'^(@eg-popup \S+)')


def eg_key(key):
    m = POP_RX.match(key[1]) if key[0] == 'eg_popup.spec.ts' else None
    return (key[0], m.group(1)) if m else key


def eg_kinds(kd):
    """화면 1개 기록을 eg 시험 종류로 묶음. 같은 종류에 쓰기가 1개라도 있으면 쓰기"""
    out = {}
    for k, v in kd.items():
        if k[0] in EG_FILES:
            e = eg_key(k)
            out[e] = 'write' if 'write' in (v, out.get(e)) else 'read'
    return out


def predict_all(tests, kd, others):
    """(동시에 돌아도 되는가, 사유). tests = [(파일, 제목)] · kd = 이 화면 기록 · others = 다른 화면 기록 목록(kinds)"""
    import e2e_shard
    if {f for f, _ in tests} != set(EG_FILES):
        return False, f"시험 없는 스펙 {sorted(set(EG_FILES) - {f for f, _ in tests})}"
    w = [k[1] for k, v in kd.items() if k[0] in EG_FILES and v == 'write']
    if w:
        return False, f'이 화면 쓰기 기록 {len(w)}개: ' + ' | '.join(w[:3])
    oth = [eg_kinds(k) for k in others]
    unk = [t for t in tests if t not in kd]
    no = sorted({eg_key(t)[1] for t in unk if not e2e_shard.predict_read(eg_key(t), {}, oth)})
    if no:
        return False, f'예측 근거 없는 시험 종류 {len(no)}개: ' + ' | '.join(no[:3])
    return True, f'예측: 이 화면 읽기 기록 {len(tests) - len(unk)}개 + 다른 화면 2개 이상 전부 읽기 {len(unk)}개(쓰기 차단 보호)'


def side_redo(kind_path, off, results, tests):
    """보호 아래 돈 한쪽(스펙 1개)에서 차례로 다시 돌려야 할 시험 {제목: 사유}. off = 시작 전 기록 파일 크기"""
    import e2e_shard
    ran, blk = set(), set()
    try:
        with open(kind_path, 'rb') as f:
            f.seek(off)
            lines = f.read().decode('utf-8', 'replace').split('\n')
    except OSError:
        lines = []
    for ln in lines:
        try:
            x = json.loads(ln)
        except ValueError:
            continue
        k = (x.get('file'), x.get('title'))
        if x.get('phase') == 'read':
            ran.add(k)
        if x.get('blocked'):
            blk.add(k)
    ok = e2e_shard.report_ok([results])
    return {t[1]: '쓰기 요청 끊김' if t in blk else '기록 없음' if t not in ran else '통과 못 함' for t in tests if t in blk or t not in ran or not ok.get(t)}


# 2026-11-30 사용자 지시(속도 저하 원인 보완): 동시에 돌아도 되는 화면(all_read 또는 예측)에서 팝업 시험을 호출 번호별로, 권한 시험을 '계정 순회'와 나머지로 나눠 여러 실행으로 돌린다.
#   근거(실측): SCP0005 11-27 팝업 21개 시험 12.4분을 작업자 1개로 실행, DMF0042 11-26 팝업이 시간 제한 2400초에 잘려 호출 10, 11 결과 0행.
#   정합: 저장은 종전처럼 VERIFY_NO_SAVE=1(서버로 안 감) + E2E_PHASE=read 쓰기 차단. 계정은 종전과 같음(개인화, 권한 판정이 계정에 걸림).
#   다시 돌림 = 쓰기가 끊긴 시험, 통과 못 한 시험, 기록 없는 시험(시간 제한 포함), 지난 결과에 없던 FAIL·ERROR 행이 생긴 묶음. 그 묶음만 작업자 1개로 다시 재어 그 결과를 쓴다.
#   작업자 수 = harness.json egPopPar(기본 3, 1 = 나누지 않음). 둘째 작업자부터는 CPU, 여유 메모리가 E2E 기준을 만족할 때만 다음 묶음을 받는다.
CALL_RX = re.compile(r'^@eg-popup \S+ \S+ #(\d+) ')
WALK = '계정 순회'
BAD = ('FAIL', 'ERROR')


def _harness_path():
    """harness.json 경로 = vibe_ctx harness_file(). 자기 시험이 ROOT 를 임시 폴더로 바꾸면 그 폴더 기준(개선안 20261202234723_SELF_2)"""
    return _vc_hfile() if ROOT == _ROOT0 else os.path.join(ROOT, 'tools', 'Harness', 'harness.json')


def cfg_pop_par():
    try:
        return max(1, int(json.load(open(_harness_path(), encoding='utf-8-sig')).get('egPopPar', 3)))
    except (OSError, ValueError, TypeError):
        return 3


def jload(p, d):
    try:
        return json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        return d


def call_of(title):
    m = CALL_RX.match(title)
    return int(m.group(1)) if m else None


def call_ms(report):
    """지난 실행 보고서(results.json) → {호출 번호: 소요 ms 합}"""
    out = {}

    def walk(x):
        for sp in x.get('specs', []):
            c = call_of(sp.get('title', ''))
            if c is not None:
                out[c] = out.get(c, 0) + sum(r.get('duration') or 0 for t in sp.get('tests', []) for r in t.get('results', []))
        for y in x.get('suites', []):
            walk(y)
    for x in (report or {}).get('suites', []):
        walk(x)
    return out


def bad_keys(rows, kind):
    """나쁜 결과 행의 비교 키. 팝업 = (호출, 팝업, 트리거, 점검, 결과) · 권한 = (룰, 대상, 조건, 결과)"""
    if kind == 'p':
        return {(r.get('call'), r.get('cls'), r.get('trig'), r.get('check'), r.get('result')) for r in rows if r.get('result') in BAD}
    return {(r.get('eg'), r.get('target'), r.get('ctx'), r.get('result')) for r in rows if r.get('result') in BAD}


def job_redo(tests, kind_path, off, report, rows, prev, kind):
    """나눠 돈 묶음 1개를 작업자 1개로 다시 돌릴 사유(없으면 '')"""
    r = side_redo(kind_path, off, report, tests)
    if r:
        t, w = next(iter(r.items()))
        return f'{w} {len(r)}개({t[:40]})'
    new = bad_keys(rows, kind) - bad_keys(prev, kind)
    return f'지난 결과에 없던 FAIL·ERROR {len(new)}행' if new else ''


def merge_rows(parts, first_key):
    """묶음별 결과 행 → 한 목록. 묶음 안 순서는 그대로, 묶음은 first_key(묶음 번호) 순"""
    out = []
    for k in sorted(parts, key=first_key):
        out += parts[k]
    return out


def run_pool(jobs, work, n, load_ok, ramp=20, poll=2, sleep=None):
    """jobs 를 작업자 n 개로 처리. 작업자 1 은 바로, 나머지는 load_ok() 일 때만 다음 묶음을 받는다. 반환 = 실제로 묶음을 처리한 작업자 수"""
    import threading, time
    sleep = sleep or time.sleep
    q = list(jobs); lk = threading.Lock(); used = set()

    def take():
        with lk:
            return q.pop(0) if q else None

    def loop(k):
        waited = 0
        while k and waited < ramp * k and q:
            sleep(min(poll, ramp)); waited += min(poll, ramp)
        while q:
            if k and not load_ok():
                sleep(poll); continue
            j = take()
            if j is None:
                return
            used.add(k); work(j, k)
    th = [threading.Thread(target=loop, args=(k,)) for k in range(max(1, n))]
    for t in th:
        t.start()
    for t in th:
        t.join()
    return len(used)


def sim_split():
    """가짜 실행기로 main() 전체: 팝업 호출 3개(0 통과, 1 첫 실행 시간 제한, 2 새 ERROR)와 권한 2묶음. 브라우저, DB, 실제 Doc 폴더를 쓰지 않는다"""
    import contextlib, io, tempfile
    import e2e_shard, run_verify
    P, A = EG_FILES
    pt = [f'@eg-popup {m} ZZ9999 #{c} Pop BTN:b{c}' for c in (0, 1, 2) for m in ('MAIN', 'CORNERS')]
    at = [WALK + ' — x', 'Div 순회 — y', 'Insert — z']
    cmds = []
    with tempfile.TemporaryDirectory() as root:
        vd = os.path.join(root, 'Doc', 'verify', 'ZZ9999'); pd = os.path.join(vd, 'eg', 'popup'); ad = os.path.join(vd, 'eg', 'auth'); os.makedirs(pd); os.makedirs(ad)
        kp = os.path.join(vd, 'e2e_test_kind.jsonl')
        with open(kp, 'w', encoding='utf-8') as f:
            for fn, ts in ((P, pt), (A, at)):
                for t in ts:
                    f.write(json.dumps({'phase': 'serial', 'file': fn, 'title': t, 'write': False}, ensure_ascii=False) + '\n')
        oldrow = {'call': 0, 'cls': 'Pop', 'trig': 'b0', 'check': 'K', 'result': 'FAIL'}
        json.dump([oldrow], open(os.path.join(pd, 'popup_results.json'), 'w', encoding='utf-8'))

        def fake(cmd, env=None, cwd=None, timeout=None):
            if cmd[0] != 'node':
                return 0
            spec = cmd[3]; d = env['E2E_RESULTS']; rd = env.get('E2E_PHASE') == 'read'; cmds.append((spec, env.get('EG_CALLS'), rd, '--grep-invert' in cmd))
            if spec == 'eg_popup':
                c = int(env['EG_CALLS']); ts = [t for t in pt if call_of(t) == c]
                cut = c == 1 and rd; run_t = ts[:1] if cut else ts
                res = 'FAIL' if c == 0 else 'ERROR' if c == 2 and rd else 'PASS'
                rows = [{'call': c, 'cls': 'Pop', 'trig': f'b{c}', 'check': 'K', 'result': res, 'n': t.split()[1]} for t in run_t]
                json.dump(rows, open(os.path.join(d, 'popup_results.json'), 'w', encoding='utf-8')); json.dump([{'call': c}], open(os.path.join(d, 'popup_rowsets.json'), 'w', encoding='utf-8'))
                fn = P
            else:
                cut = False; run_t = [t for t in at if t.startswith(WALK) != ('--grep-invert' in cmd)]; fn = A
                json.dump([{'eg': 'EG1', 'target': t, 'ctx': '', 'result': 'PASS'} for t in run_t], open(env['CL_RESULTS'], 'w', encoding='utf-8'))
                if any(t.startswith(WALK) for t in run_t):
                    json.dump([{'c': 1}], open(os.path.join(d, 'eg_combos.json'), 'w', encoding='utf-8'))
            with open(kp, 'a', encoding='utf-8') as f:
                for t in run_t:
                    f.write(json.dumps({'phase': 'read' if rd else 'serial', 'file': fn, 'title': t, 'write': False, 'blocked': False}, ensure_ascii=False) + '\n')
            if cut:
                return 124
            json.dump({'suites': [{'title': fn, 'file': fn, 'specs': [{'title': t, 'ok': True, 'file': fn, 'tests': [{'results': [{'status': 'passed', 'duration': 1}]}]} for t in run_t]}], 'stats': {}}, open(env['PLAYWRIGHT_JSON_OUTPUT_NAME'], 'w', encoding='utf-8'))
            return 0
        g = globals(); keep = (g['run'], g['ROOT'], e2e_shard.list_tests, run_verify.load_now, sys.argv)
        try:
            g['run'], g['ROOT'] = fake, root
            e2e_shard.list_tests = lambda *a_: [(P, t, t) for t in pt] if a_[2] == ['eg_popup'] else [(A, t, t) for t in at]
            run_verify.load_now = lambda: (1.0, 99999)
            sys.argv = ['eg_chain.py', 'ZZ9999']
            with contextlib.redirect_stdout(io.StringIO()):
                rc_ = main()
        finally:
            g['run'], g['ROOT'], e2e_shard.list_tests, run_verify.load_now, sys.argv = keep
        pr = jload(os.path.join(pd, 'popup_results.json'), []); rep_ = jload(os.path.join(pd, 'results.json'), {})
        au = jload(os.path.join(ad, 'e2e.json'), [])
        red = sorted(c for s_, c, r_, _ in cmds if s_ == 'eg_popup' and not r_)
        return [('전체 흐름: 끝 코드 0, 팝업 6행이 호출 번호 순', rc_ == 0 and [(x['call'], x['n']) for x in pr] == [(c, m) for c in (0, 1, 2) for m in ('MAIN', 'CORNERS')]),
                ('전체 흐름: 다시 돌린 호출 = 시간 제한 1, 새 ERROR 2 (지난 결과에도 있던 FAIL 0 은 안 돎)', red == ['1', '2']),
                ('전체 흐름: 다시 잰 결과를 씀(호출 1 잘린 시험 채움, 호출 2 PASS)', [x['result'] for x in pr] == ['FAIL', 'FAIL', 'PASS', 'PASS', 'PASS', 'PASS']),
                ('전체 흐름: 팝업 목록, 보고서 합침(시험 6개)', len(jload(os.path.join(pd, 'popup_rowsets.json'), [])) == 3 and len(e2e_shard.report_ok([os.path.join(pd, 'results.json')])) == 6 and rep_.get('stats', {}).get('expected') == 6),
                ('전체 흐름: 권한 시험 3개 빠짐 없이 합침, 콤보 덤프 있음', sorted(x['target'] for x in au) == sorted(at) and os.path.exists(os.path.join(ad, 'eg_combos.json')) and len([1 for s_, _, _, _ in cmds if s_ == 'eg_auth']) == 2)]


def sim_calls_cut():
    """2026-12-10: --calls 0 실행이 호출 0 결과 일부만 쓰고 예외로 끊긴 뒤, 다음 시작에서 고르지 않은 호출(1, 2) 결과를 되돌리는가. 브라우저, DB, 실제 Doc 폴더를 쓰지 않는다"""
    import contextlib, io, tempfile
    with tempfile.TemporaryDirectory() as root:
        pd = os.path.join(root, 'Doc', 'verify', 'ZZ9998', 'eg', 'popup'); os.makedirs(pd)
        old = [{'call': c, 'cls': 'Pop', 'trig': f'b{c}', 'check': 'K', 'result': 'PASS'} for c in (0, 1, 2)]
        json.dump(old, open(os.path.join(pd, 'popup_results.json'), 'w', encoding='utf-8')); json.dump([{'call': c} for c in (0, 1, 2)], open(os.path.join(pd, 'popup_rowsets.json'), 'w', encoding='utf-8'))
        st = {'cut': True}

        def fake(cmd, env=None, cwd=None, timeout=None):
            if cmd[0] != 'node':
                return 0
            json.dump([dict(old[0], result='FAIL')], open(os.path.join(env['E2E_RESULTS'], 'popup_results.json'), 'w', encoding='utf-8'))
            if st['cut']:
                raise RuntimeError('가짜 끊김')
            json.dump([{'call': 0}], open(os.path.join(env['E2E_RESULTS'], 'popup_rowsets.json'), 'w', encoding='utf-8'))
            return 0
        g = globals(); keep = (g['run'], g['ROOT'], sys.argv); out = io.StringIO(); cut_ok = False
        try:
            g['run'], g['ROOT'] = fake, root
            sys.argv = ['eg_chain.py', 'ZZ9998', '--calls', '0']
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    main()
            except RuntimeError:
                cut_ok = True
            mid_calls = _calls_sorted(jload(os.path.join(pd, 'popup_results.json'), [])); kept = os.path.exists(os.path.join(pd, CALLS_KEEP))
            st['cut'] = False
            with contextlib.redirect_stdout(out):
                rc_ = main()
        finally:
            g['run'], g['ROOT'], sys.argv = keep
        pr = jload(os.path.join(pd, 'popup_results.json'), []); rs = jload(os.path.join(pd, 'popup_rowsets.json'), [])
        return [('--calls 끊김: 끊긴 직후 상위 결과는 고른 호출 0 만, 보관 파일 남음', cut_ok and mid_calls == ['0'] and kept),
                ('--calls 끊김 뒤 다음 시작에서 고르지 않은 호출 결과 되돌림(호출 0,1,2 · 호출 0 은 새 결과 · 보관 파일 지움 · 알림 줄)',
                 rc_ == 0 and _calls_sorted(pr) == ['0', '1', '2'] and len(pr) == 3 and [x['result'] for x in pr if x['call'] == 0] == ['FAIL']
                 and sorted(x['call'] for x in rs) == [0, 1, 2] and not os.path.exists(os.path.join(pd, CALLS_KEEP))
                 and '앞 --calls 실행 끊김, 보관 결과 4건 되돌림' in out.getvalue())]   # 결과 2행 + 팝업 목록 2행


def selftest():
    import tempfile
    ok = True

    def chk(n, c):
        nonlocal ok
        print(('PASS ' if c else 'FAIL ') + n); ok = ok and bool(c)
    P, A = 'eg_popup.spec.ts', 'eg_auth.spec.ts'
    pm, pc, au = (P, '@eg-popup MAIN X1 #0 Pop BTN:a'), (P, '@eg-popup CELL X1 #1 Pop CELL:b'), (A, '계정 순회')
    r1 = {(P, '@eg-popup MAIN Y1 #3 Q COND:c'): 'read', (P, '@eg-popup CELL Y1 #4 Q CELL:d'): 'read', (A, '계정 순회'): 'read'}
    r2 = {(P, '@eg-popup MAIN Z1 #0 R BTN:e'): 'read', (A, '계정 순회'): 'read'}
    chk('종류 묶기: 화면 ID, 호출 번호, 팝업 이름 뺌 · eg_auth 제목 그대로', eg_key(pm) == (P, '@eg-popup MAIN') and eg_key(au) == au)
    chk('같은 종류에 쓰기 1개 = 쓰기(순서 무관)', eg_kinds({pm: 'write', (P, '@eg-popup MAIN X1 #9 Z'): 'read'}) == {(P, '@eg-popup MAIN'): 'write'} == eg_kinds({(P, '@eg-popup MAIN X1 #9 Z'): 'read', pm: 'write'}))
    chk('다른 화면 2개 전부 읽기 = 동시', predict_all([pm, au], {}, [r1, r2])[0])
    chk('다른 화면 1개뿐인 종류 = 차례', not predict_all([pm, pc, au], {}, [r1, r2])[0])
    chk('다른 화면에 쓰기 섞임 = 차례', not predict_all([pm, au], {}, [r1, r2, {(P, '@eg-popup MAIN W1 #0 R'): 'write'}])[0])
    chk('이 화면 쓰기 기록 = 차례(지금 목록에 없는 시험이어도)', not predict_all([pm, au], {(P, '@eg-popup SAVE X1 #7 S'): 'write'}, [r1, r2])[0])
    chk('이 화면 읽기 기록 있는 시험은 예측 없이 통과', predict_all([pc, au], {pc: 'read'}, [r1, r2])[0])
    chk('한쪽 스펙 시험 없음 = 차례', not predict_all([au], {}, [r1, r2])[0])
    with tempfile.TemporaryDirectory() as d:
        kp, rp = os.path.join(d, 'k.jsonl'), os.path.join(d, 'r.json')
        old = json.dumps({'phase': 'read', 'file': A, 'title': '지난', 'blocked': True}, ensure_ascii=False) + '\n'
        rows = [{'phase': 'read', 'file': A, 'title': '통과', 'blocked': False}, {'phase': 'read', 'file': A, 'title': '끊김', 'blocked': True}, {'phase': 'read', 'file': A, 'title': '실패', 'blocked': False}]
        with open(kp, 'w', encoding='utf-8', newline='') as f:
            f.write(old + ''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in rows))
        json.dump({'suites': [{'file': A, 'specs': [{'title': '통과', 'ok': True}, {'title': '끊김', 'ok': True}, {'title': '실패', 'ok': False}, {'title': '지난', 'ok': True}]}]}, open(rp, 'w', encoding='utf-8'))
        off = len(old.encode('utf-8'))
        chk('다시 돌릴 것 = 끊김, 통과 못 함, 기록 없음(지난 실행 줄은 안 봄)', side_redo(kp, off, rp, [(A, '통과'), (A, '끊김'), (A, '실패'), (A, '지난')]) == {'끊김': '쓰기 요청 끊김', '실패': '통과 못 함', '지난': '기록 없음'})
        chk('통과만 있으면 다시 안 돎 · 결과 파일 없으면(시간 제한) 다시', side_redo(kp, off, rp, [(A, '통과')]) == {} and side_redo(kp, off, rp + 'x', [(A, '통과')]) == {'통과': '통과 못 함'})
    # 2026-11-30 나눠 실행
    chk('호출 번호 읽기', call_of('@eg-popup MAIN SCP0005 #7 Pop CELL:A') == 7 and call_of('계정 순회 — x') is None)
    chk('지난 소요: 호출별 합', call_ms({'suites': [{'specs': [{'title': '@eg-popup MAIN S #1 P C:A', 'tests': [{'results': [{'duration': 5}]}]}, {'title': '@eg-popup PICK S #1 P C:A', 'tests': [{'results': [{'duration': 7}]}]}]}]}) == {1: 12})
    pr = [{'call': 1, 'cls': 'P', 'trig': 'T', 'check': 'C', 'result': 'FAIL'}]
    with tempfile.TemporaryDirectory() as d:
        kp, rp = os.path.join(d, 'k.jsonl'), os.path.join(d, 'r.json'); T = [(P, '@eg-popup MAIN S #1 P C:A')]
        open(kp, 'w', encoding='utf-8').write(json.dumps({'phase': 'read', 'file': P, 'title': T[0][1], 'blocked': False}, ensure_ascii=False) + '\n')
        json.dump({'suites': [{'file': P, 'specs': [{'title': T[0][1], 'ok': True}]}]}, open(rp, 'w', encoding='utf-8'))
        chk('지난 결과에도 있던 FAIL = 다시 안 돎', job_redo(T, kp, 0, rp, pr, pr, 'p') == '')
        chk('지난 결과에 없던 FAIL, ERROR = 다시', job_redo(T, kp, 0, rp, pr, [], 'p') and job_redo(T, kp, 0, rp, [dict(pr[0], result='ERROR')], pr, 'p'))
        chk('PASS 뿐 = 다시 안 돎', job_redo(T, kp, 0, rp, [dict(pr[0], result='PASS')], [], 'p') == '')
        chk('시간 제한(기록 없는 시험) = 다시', '기록 없음' in job_redo(T + [(P, '@eg-popup CELL S #1 P C:A')], kp, 0, rp, [], [], 'p'))
    chk('권한 새 ERROR = 다시', bad_keys([{'eg': 'EG1', 'target': 'X', 'ctx': 'c', 'result': 'ERROR'}], 'a') - bad_keys([], 'a'))
    chk('합치기: 호출 번호 순, 묶음 안 순서 유지', merge_rows({2: ['c'], 0: ['a', 'b']}, lambda k: k) == ['a', 'b', 'c'])
    done = []
    chk('작업자 1개: 부하 기준과 무관하게 전부 처리', run_pool([1, 2, 3], lambda j, k: done.append(j), 1, lambda: False) == 1 and done == [1, 2, 3])
    done2 = []
    import time as _tm
    chk('부하 기준 밖 = 둘째 작업자는 받지 않음, 빠짐 없음', run_pool(list(range(6)), lambda j, k: (done2.append((j, k)), _tm.sleep(.01)), 3, lambda: False, 0, 0, lambda s_: _tm.sleep(.005)) == 1 and sorted(j for j, _ in done2) == list(range(6)))
    done3 = []
    chk('부하 기준 안 = 여러 작업자, 중복 0', run_pool(list(range(12)), lambda j, k: (done3.append(j), _tm.sleep(.03)), 3, lambda: True, 0, 0, lambda s_: _tm.sleep(.005)) >= 2 and sorted(done3) == list(range(12)))
    for nm, good in sim_split() + sim_calls_cut():
        chk(nm, good)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    if '--selftest' in sys.argv[1:]:
        return selftest()
    ap = argparse.ArgumentParser(); ap.add_argument('menu'); ap.add_argument('--asis', default=''); ap.add_argument('--serial', action='store_true')
    ap.add_argument('--calls', default='', help='2026-11-25 행 단위 해소: 팝업 호출 번호(쉼표)만 다시 잼. 다른 팝업 결과는 그대로 두고 호출 번호 단위로 합침. 권한 검사기는 돌지 않음(--auth 로 같이)')
    ap.add_argument('--auth', action='store_true')
    ap.add_argument('--auth-only', action='store_true', help='2026-11-26 행 단위 해소: 권한 검사기만(팝업 결과는 그대로). SCP0005 J20261125_210634 권한 행 때문에 팝업 36개 시험 전체가 돈 사고')
    a = ap.parse_args()
    mid = a.menu.upper(); asis = (a.asis or mid).upper(); py = sys.executable; cli = os.path.join('node_modules', '@playwright', 'test', 'cli.js')
    base = dict(os.environ, VERIFY_ID=mid, VERIFY_NO_SAVE='1', CL_SELFTEST_BASE='1', EG_CHAIN='1')  # 2026-11-20 T443 EG_CHAIN: 호출 기록(calls/*.json) 남김
    pd = os.path.join(ROOT, 'Doc', 'verify', mid, 'eg', 'popup'); ad = os.path.join(ROOT, 'Doc', 'verify', mid, 'eg', 'auth')
    rc = {}

    sel = [x.strip() for x in a.calls.split(',') if x.strip().isdigit()]
    keep = {}
    calls_keep_restore(pd)   # 2026-12-10: 앞 --calls 실행이 끊겼으면 보관 결과부터 되돌림(재사용 판단, 호출 고르기보다 먼저)
    # 2026-11-29 R280: guard = 쓰기 차단 보호 환경. 로그인 세션 재사용(nscm.ts:28)은 끔 — eg_auth 는 계정을 바꿔 로그인하므로 차례 실행과 같은 로그인 절차로 둠
    guard = {}
    penv = dict(base, EG_META='1', CL_RESULTS=os.path.join(pd, 'e2e.json'), E2E_RESULTS=pd, PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(pd, 'results.json'), **({'EG_CALLS': ','.join(sel)} if sel else {}))
    aenv = dict(base, CL_RESULTS=os.path.join(ad, 'e2e.json'), E2E_RESULTS=ad, PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(ad, 'results.json'))

    def facts_p():
        run([py, '-I', os.path.join(HERE, 'facts_popup.py'), asis]); run([py, '-I', os.path.join(HERE, 'facts_popup_meta.py'), mid])

    def facts_a():
        run([py, '-I', os.path.join(HERE, 'facts_auth.py'), mid])

    kpath = os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_test_kind.jsonl')
    split = {'n': 1, 'p': False, 'a': False}   # 동시에 돌아도 되는 화면에서만 n = egPopPar
    ksize = lambda: os.path.getsize(kpath) if os.path.exists(kpath) else 0
    lcache = {'at': 0.0, 'ok': False, 'said': 0.0}

    def load_ok():
        import time as _tt
        if _tt.time() - lcache['at'] > 10:
            lcache['at'] = _tt.time()
            try:
                import e2e_shard, run_verify
                cpu_max, mem_min, _r = e2e_shard.cfg_load(); cpu, mem = run_verify.load_now()
                lcache['ok'] = cpu is not None and cpu < cpu_max and mem is not None and mem >= mem_min
                if not lcache['ok'] and _tt.time() - lcache['said'] > 120:
                    lcache['said'] = _tt.time()
                    print(f'[eg_chain] 작업자 늘리지 않음: CPU {cpu}% · 여유 메모리 {mem}MB(기준 < {cpu_max:g}%, >= {mem_min}MB)', flush=True)
            except Exception:
                lcache['ok'] = False
        return lcache['ok']

    def golden():
        if os.path.exists(os.path.join(pd, 'popup_rowsets.json')):
            run([py, '-I', os.path.join(HERE, 'facts_popup_golden.py'), pd, mid])

    def combo():
        if os.path.exists(os.path.join(ad, 'eg_combos.json')):
            run([py, '-I', os.path.join(HERE, 'facts_auth_combo.py'), mid, ad])

    def pw(spec, env, d, extra, tmo, files):
        """나눠 실행 1회. 결과 폴더 d 를 비우고 돈다"""
        os.makedirs(d, exist_ok=True)
        for f in files:
            if os.path.exists(os.path.join(d, f)):
                os.remove(os.path.join(d, f))
        e = dict(env, CL_RESULTS=os.path.join(d, 'e2e.json'), E2E_RESULTS=d, PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(d, 'results.json'))
        return run(['node', cli, 'test', spec, *extra, '--workers', '1', '--retries', '0', '--pass-with-no-tests', '--reporter=list,json'], cwd=E2E, timeout=tmo, env=e)

    RD = dict(E2E_PHASE='read', E2E_SESSION_REUSE='0')

    def split_popup(prev, ms):
        """호출 번호별 실행. False = 나누지 않음(시험 목록을 못 만들었거나 호출 1개)"""
        import e2e_shard
        tests = [(f, t) for f, _full, t in e2e_shard.list_tests(E2E, penv, ['eg_popup'], [])]
        calls = sorted({call_of(t) for _, t in tests if call_of(t) is not None})
        if len(calls) < 2 or any(call_of(t) is None for _, t in tests):
            return False
        fl = ('popup_results.json', 'popup_rowsets.json', 'results.json'); parts, sets, reps, why, rcs = {}, {}, {}, {}, {}
        mine = {c: [t for t in tests if call_of(t[1]) == c] for c in calls}

        def read(c, d):
            parts[c] = jload(os.path.join(d, fl[0]), []); sets[c] = jload(os.path.join(d, fl[1]), []); reps.setdefault(c, []).append(os.path.join(d, fl[2]))

        def work(c, k):
            d = os.path.join(pd, f'call{c}'); off = ksize()
            rcs[c] = pw('eg_popup', dict(penv, EG_CALLS=str(c), **RD), d, [], TIMEOUT_S, fl)
            read(c, d); why[c] = job_redo(mine[c], kpath, off, reps[c][0], parts[c], [r for r in prev if r.get('call') == c], 'p')
        order = sorted(calls, key=lambda c: -ms.get(c, 60_000))
        import time as _tt; t1 = _tt.time()
        n = run_pool(order, work, min(split['n'], len(calls)), load_ok)
        redo = [c for c in calls if why.get(c)]
        print(f"[eg_chain] {mid} 팝업 나눠 실행: 호출 {len(calls)}개, 시험 {len(tests)}개, 작업자 {n}개, {round((_tt.time() - t1) / 60, 1)}분 · 작업자 1개로 다시 돌릴 호출 {len(redo)}개"
              + (': ' + ' | '.join(f'#{c} {why[c]}' for c in redo[:6]) if redo else ''), flush=True)
        for c in redo:
            d = os.path.join(pd, f'call{c}_redo'); old = (parts[c], sets[c]); off = ksize()
            rcs[c] = pw('eg_popup', dict(penv, EG_CALLS=str(c)), d, [], TIMEOUT_S, fl)
            read(c, d)
            if rcs[c] == 124 and len(parts[c]) < len(old[0]):   # 다시 돌린 것도 잘리고 행이 더 적으면 앞 결과를 씀
                parts[c], sets[c] = old; reps[c].pop()
        for n_, src in ((fl[0], parts), (fl[1], sets)):
            json.dump(merge_rows(src, lambda c: c), open(os.path.join(pd, n_), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        e2e_shard.merge_reports([p for c in calls for p in reps.get(c, [])], os.path.join(pd, 'results.json'))
        rc['p'] = max([rcs.get(c) or 0 for c in calls]); split['p'] = True
        return True

    def split_auth(prev):
        """'계정 순회' 시험과 나머지를 동시에"""
        import e2e_shard, threading
        tests = [(f, t) for f, _full, t in e2e_shard.list_tests(E2E, aenv, ['eg_auth'], [])]
        grp = {0: [t for t in tests if not t[1].startswith(WALK)], 1: [t for t in tests if t[1].startswith(WALK)]}
        if len(grp[1]) != 1 or not grp[0] or not load_ok():
            return False
        fl = ('e2e.json', 'eg_combos.json', 'results.json'); arg = {0: ['--grep-invert', WALK], 1: ['--grep', WALK]}; rows, reps, rcs, dirs, why = {}, {}, {}, {}, {}

        def one(g):
            d = os.path.join(ad, f'part{g}'); off = ksize(); rcs[g] = pw('eg_auth', dict(aenv, **RD), d, arg[g], AUTH_TIMEOUT_S, fl)
            rows[g] = jload(os.path.join(d, fl[0]), []); reps[g] = [os.path.join(d, fl[2])]; dirs[g] = d
            why[g] = job_redo(grp[g], kpath, off, reps[g][0], rows[g], prev, 'a')
        th = [threading.Thread(target=one, args=(g,)) for g in grp]
        for t in th: t.start()
        for t in th: t.join()
        print(f'[eg_chain] {mid} 권한 나눠 실행: 시험 {len(grp[0])} + 1(계정 순회) · 다시 돌릴 묶음 {len([g for g in why if why[g]])}개' + ''.join(f' | {g} {why[g]}' for g in sorted(why) if why[g]), flush=True)
        for g in sorted(why):
            if not why[g]:
                continue
            d = os.path.join(ad, f'part{g}_redo'); r2 = pw('eg_auth', aenv, d, arg[g], AUTH_TIMEOUT_S, fl); n2 = jload(os.path.join(d, fl[0]), [])
            if r2 == 124 and len(n2) < len(rows[g]):
                continue
            rcs[g] = r2; rows[g] = n2; reps[g].append(os.path.join(d, fl[2])); dirs[g] = d
        json.dump(merge_rows(rows, lambda g: g), open(os.path.join(ad, fl[0]), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        cb = [x for g in sorted(dirs) for x in jload(os.path.join(dirs[g], fl[1]), [])]
        if cb:
            json.dump(cb, open(os.path.join(ad, fl[1]), 'w', encoding='utf-8'), ensure_ascii=False)
        e2e_shard.merge_reports([p for g in sorted(reps) for p in reps[g]], os.path.join(ad, 'results.json'))
        rc['a'] = max(rcs.values()); split['a'] = True
        return True

    def popup():
        if sel:   # 고른 호출만: 지난 결과 중 다른 호출 것은 보관했다가 합침
            for n in ('popup_results.json', 'popup_rowsets.json'):
                try:
                    keep[n] = [x for x in json.load(open(os.path.join(pd, n), encoding='utf-8')) if str(x.get('call')) not in sel]
                except (OSError, ValueError):
                    keep[n] = []
        prev = jload(os.path.join(pd, 'popup_results.json'), []); ms = call_ms(jload(os.path.join(pd, 'results.json'), {}))
        if sel:   # 2026-12-10: 지우기 전에 보관 파일로 저장. 정상 끝(시간 제한 124 포함)에 합친 뒤 지움, 끊기면 다음 시작에서 되돌림
            write_json_atomic(os.path.join(pd, CALLS_KEEP), {'sel': sel, 'before': _calls_sorted(prev), 'files': keep})
        fresh(pd)
        facts_p()
        if split['n'] > 1 and not sel and split_popup(prev, ms):
            golden(); return
        # 2026-11-13 점검: 팝업 호출이 없는 화면은 eg_popup 스펙이 테스트를 하나도 만들지 않아 Playwright 가 'Error: No tests found.' rc 1 로 끝났다
        #   (11-13 SCP0084·SCP0122·SSP0005 — calls 0). 오류가 아니라 '대상 없음' 이므로 --pass-with-no-tests 로 넘기고 아래에서 사유를 한 줄로 알린다.
        rc['p'] = run(['node', cli, 'test', 'eg_popup', '--workers', '1', '--retries', '0', '--pass-with-no-tests', '--reporter=list,json'], cwd=E2E, timeout=TIMEOUT_S,
                      env=dict(penv, **guard))
        for n, old in keep.items():
            try:
                new = json.load(open(os.path.join(pd, n), encoding='utf-8'))
            except (OSError, ValueError):
                new = []
            write_json_atomic(os.path.join(pd, n), old + new)
            print(f'[eg_chain] {n}: 고른 호출 {",".join(sel)} 새 결과 {len(new)} + 다른 호출 지난 결과 {len(old)}', flush=True)
        if sel and os.path.exists(os.path.join(pd, CALLS_KEEP)):
            os.remove(os.path.join(pd, CALLS_KEEP))
        golden()

    def auth():
        prev = jload(os.path.join(ad, 'e2e.json'), [])
        fresh(ad)
        facts_a()
        if split['n'] > 1 and split_auth(prev):
            combo(); return
        rc['a'] = run(['node', cli, 'test', 'eg_auth', '--workers', '1', '--retries', '0', '--reporter=list,json'], cwd=E2E, timeout=AUTH_TIMEOUT_S,
                      env=dict(aenv, **guard))
        combo()

    # 2026-12-02 사용자 '검사엔진 수행분도 소스나 검사엔진에 변경사항이 없고 패쓰인 경우에는 재검사 없이'(e2e_reuse.eg_decide).
    #   인자 없는 실행(run_verify 전체 실행)만. 팝업 = 호출 번호 단위(--calls 와 같은 경로), 권한 = 검사기 전체(--auth-only 와 같은 경로). 끄기 = VERIFY_EG_REUSE=0
    import time as _tr
    eg_t0 = _tr.time(); egd = None; ran = {'calls': set(), 'auth': False}
    if not (sel or a.auth or a.auth_only):
        try:
            import e2e_reuse as ER, e2e_shard as _sh
            cur = ER.eg_items(mid)
            calls_now = {str(call_of(t)) for _f, _full, t in _sh.list_tests(E2E, penv, ['eg_popup'], []) if call_of(t) is not None}
            egd = ER.eg_decide(mid, cur, calls_now)
            if egd['all_why']:
                print(f"[재사용] 검사엔진 전부 실행: {egd['all_why']}", flush=True)
                ran.update(calls=set(calls_now), auth=True)
            else:
                rd_, kp_ = sorted(egd['pop_redo'], key=int), sorted(egd['pop_keep'], key=int)
                print(f"[재사용] 검사엔진 팝업 호출 {len(calls_now)}개 중 재사용 {len(kp_)}개({','.join(kp_)}) · 재측정 {len(rd_)}개({','.join(rd_)})"
                      + (' · ' + ', '.join(f'{k} {v}' for k, v in egd['why'].items()) if egd['why'] else '')
                      + f" · 권한 검사기 {'재측정(' + egd['auth_why'] + ')' if egd['auth_redo'] else '재사용(지난 결과 전부 PASS·NA)'}", flush=True)
                ran.update(calls=set(rd_), auth=egd['auth_redo'])
                if not rd_ and not egd['auth_redo']:
                    ER.eg_save_base(mid, egd, eg_t0, set(), False)
                    print(f'[eg_chain] {mid} 검사엔진 재측정 대상 없음, 실행 없음', flush=True); return 0
                if not rd_:
                    a.auth_only = True
                else:
                    if len(rd_) < len(calls_now):
                        sel = [str(c) for c in rd_]; penv['EG_CALLS'] = ','.join(sel)
                        if egd['auth_redo']:
                            a.auth = True   # 고른 호출 + 권한 검사기(전체 흐름)
                    if not egd['auth_redo']:
                        if not sel:
                            sel = [str(c) for c in rd_]; penv['EG_CALLS'] = ','.join(sel)   # 팝업 전체, 권한 재사용 = 팝업만 흐름
        except Exception as ex:
            print(f'[WARN] 검사엔진 재사용 판단 실패({type(ex).__name__}: {str(ex)[:160]}) → 전부 실행', flush=True); egd = None

    def eg_save():
        if egd is None:
            return
        try:
            import e2e_reuse as ER
            ER.eg_save_base(mid, egd, eg_t0, ran['calls'], ran['auth'])
        except Exception as ex:
            print(f'[WARN] 검사엔진 재사용 기준 저장 실패({type(ex).__name__}: {str(ex)[:120]})', flush=True)

    # 2026-11-20 D1(사용자 지시 '간섭이 없는 범위에서 동시 수행'): 팝업 검사기와 권한 검사기는 결과 폴더·입력 사실이 따로다. 지난 차례 실행에서 두 스펙의 시험이 모두
    #   서버 상태를 바꾸지 않았으면(e2e_test_kind.jsonl) 동시에 돈다. 기록이 없거나 쓰기 시험이 있으면 종전처럼 차례로(이번 실행이 기록을 남김). 끄기 = --serial · harness.json e2eReadPar 1
    try:
        par_cfg = int(json.load(open(_harness_path(), encoding='utf-8-sig')).get('e2eReadPar') or 3)
    except (OSError, ValueError, TypeError):
        par_cfg = 3
    par_on = par_cfg > 1 and not a.serial
    ok, why = all_read(mid, EG_FILES) if par_on else (False, '설정으로 끔')
    if a.auth_only:
        import time as _t; t0 = _t.time(); auth()
        print(f"[eg_chain] {mid} 권한 검사기만 · rc={rc.get('a')} · {round((_t.time() - t0) / 60, 1)}분", flush=True)
        eg_save()
        return 0
    if sel and not a.auth:
        import time as _t; t0 = _t.time(); popup()
        print(f"[eg_chain] {mid} 팝업 호출 {','.join(sel)} 만 · rc={rc.get('p')} · {round((_t.time() - t0) / 60, 1)}분", flush=True)
        eg_save()
        return 0
    import time as _t; t0 = _t.time()
    pred = []
    if not ok and par_on and not sel and not why.startswith('쓰기 시험'):
        try:
            import e2e_shard
            if e2e_shard.predict_on():
                facts_p(); facts_a()   # 시험 목록은 이 사실 파일에서 만들어짐(popup, auth 가 다시 만들어도 같은 값)
                pred = [(f, t) for spec, env in (('eg_popup', penv), ('eg_auth', aenv)) for f, _full, t in e2e_shard.list_tests(E2E, env, [spec], [])]
                ok, why2 = predict_all(pred, e2e_shard.kinds(mid), e2e_shard.other_kinds(mid))
                why = why2 if ok else f'{why} · {why2}'
                if not ok:
                    pred = []
        except Exception as ex:   # 예측 실패 = 종전 차례 실행
            ok, pred = False, []; why = f'{why} · 예측 실패 {type(ex).__name__}: {str(ex)[:80]}'
    if pred:
        kp = os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_test_kind.jsonl')
        off = os.path.getsize(kp) if os.path.exists(kp) else 0
        guard.update(E2E_PHASE='read', E2E_SESSION_REUSE='0')
    if ok:
        import threading
        split['n'] = cfg_pop_par()
        print(f'[eg_chain] {mid} 팝업·권한 검사기 동시 실행 — {why}', flush=True)
        th = [threading.Thread(target=popup), threading.Thread(target=auth)]
        for t in th: t.start()
        for t in th: t.join()
        if pred:
            guard.clear(); done_split = dict(split); split['n'] = 1   # 나눠 돈 쪽은 안에서 다시 돌림까지 끝남
            for nm, fn, d, spec in (('팝업', popup, pd, EG_FILES[0]), ('권한', auth, ad, EG_FILES[1])):
                if done_split['p' if spec == EG_FILES[0] else 'a']:
                    continue
                redo = side_redo(kp, off, os.path.join(d, 'results.json'), [t for t in pred if t[0] == spec])
                print(f'[eg_chain] {mid} {nm} 예측 동시 실행 결과: 다시 돌릴 시험 {len(redo)}개' + (' → 차례로 다시 실행: ' + ' | '.join(f'{t}({w})' for t, w in list(redo.items())[:5]) if redo else ''), flush=True)
                if redo:
                    fn()
    else:
        print(f'[eg_chain] {mid} 팝업·권한 검사기 차례 실행 — {why}', flush=True)
        popup(); auth()
    if not os.path.exists(os.path.join(pd, 'popup_results.json')):
        print(f'[eg_chain] {mid} 팝업 검사 결과(popup_results.json) 없음 — 팝업 테스트가 만들어지지 않았거나(팝업 호출 0) 실행 전에 끝남 · 팝업 행은 미측정으로 남는다', flush=True)
    print(f"[eg_chain] {mid} 팝업 rc={rc.get('p')} · 권한 rc={rc.get('a')} · {'동시' if ok else '차례'} {round((_t.time() - t0) / 60, 1)}분", flush=True)
    eg_save()
    return 0


if __name__ == '__main__':
    sys.exit(main())
