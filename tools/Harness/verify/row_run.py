# -*- coding: utf-8 -*-
"""행 단위 측정기(2026-11-25 사용자 승인 플랜 '행 단위 해소' P1). CheckList 측정 1회 뒤 미검증 행을 그 행만 다시 재서 닫는다

  python tools/Harness/verify/row_run.py <MENU_ID> <row_id[,row_id...]>     고른 행만 다시 잼
  python tools/Harness/verify/row_run.py <MENU_ID> --open                   해소 원장(unverified_worklist.csv)의 열린 행 전부
  python tools/Harness/verify/row_run.py <MENU_ID> --regress '<YYYY-MM-DD HH:MM:SS>'   퇴행 확인: 그 시각 뒤 row_run 이 돈 시험을 행 제한 없이 1회
  python tools/Harness/verify/row_run.py --selftest

  run_verify.py 를 부르지 않는다. 사전 작업, 사실 추출, 기준 원장, 원장 재생성, AI 검토, 문서는 돌지 않는다(원장 행 ID 가 그대로 남음).
  행 → 시험 = e2e_results.json 의 test(그 행을 마지막으로 판정한 시험 제목, 2026-11-25 스펙 기록). 기록이 없는 행만 규칙 소유 분석(judge.test_ownership).
  시험은 VERIFY_ROWS(고른 행)로 돌아 고른 행 결과만 바꾼다(다른 행은 지난 결과가 남음).
  출처별: E2E @verify/@trace = 고른 시험만 Playwright · ES-(E2E 4종) = e2e_suite --kinds · EG-(팝업·권한) = eg_chain · ASIS_DIFF = diff_verify
          · FACT-(사실 검토) = llm_facts · 그 밖 정적 검사 행 = 사후 정적 검사 묶음(1분 안팎)
  반입 = eg_ingest → e2e_suite_ingest → judge → mapping_trace --to-ledger 반복(원장 (행, 판정)이 안 바뀔 때까지, 최대 3회). AI 판정 검토 반입은 하지 않음(판정 = 검사엔진)
  결과 = 행마다 전후 판정 출력 + Doc/verify/<ID>/row_run.jsonl 기록 + 해소 원장 갱신(있으면)
  종료코드 0 = 고른 행 모두 미검증 아님 · 2 = 미검증 남음 · 3 = 원장 없음·행 없음 · 4 = 같은 화면 실행 중 · 5 = 서버 미기동
"""
import csv, datetime, json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
E2E = os.path.join(ROOT, 'tools', 'E2E')
sys.path.insert(0, HERE)
csv.field_size_limit(10 ** 8)
PY = sys.executable
SMOKE_RULES = {'SC1', 'SC2', 'G3', 'K1', 'K2', 'K4', 'H7', 'J1', 'J2', 'C1', 'I2', 'A5'}   # run_verify.py 와 같은 표: smoke/auth 요약으로 판정
SNAP_RULES = {'H4', 'A5', 'G4', 'K4', 'H6'}
SMOKE_SRC = re.compile(r'E2E smoke (?:(?:cond|common)\b|공통|조건)')   # T706: mapping_trace ev_e2e 가 붙이는 스모크 요약 출처 표지
ES_KIND = re.compile(r'E2E (authcrud|crud|auth)\b|\b(authcrud|crud|auth)\.spec')
# 사후 정적 검사 묶음(run_verify stage_post 의 DB, 정적 검사. 화면 조작 없음)
POST_STATIC = ['save_audit.py', 'menu_auth_sync.py', 'sp_branch_check.py', 'a1_live.py', 'asis_live_rows.py', 'sp_dml_check.py', 'i18n_static.py', 'lookup_check.py', 'sort_ci_check.py',
               'i18n_lang_check.py', 'measure_sweep.py', 'db_ref_check.py', 'display_sort_check.py', 'all_cols_check.py', 'combo_live_check.py', 'measure_by_site_check.py', 'bg_style_check.py',
               'master_sweep.py', 'titleset_check.py',
               # 2026-11-25 T639(SCP0005 V-052d2add B4 · V-a6bb7234 G5 row_run 19:00 '닫힘 0/2'): 정적 판정 재료인데 묶음에 없어 결과 파일이 다시 안 만들어짐(run_verify 1059·1476 과 같은 인자)
               'popup_args_check.py', 'combo_oracle.py']
ASIS_ARG = {'save_audit.py', 'menu_auth_sync.py', 'popup_args_check.py', 'combo_oracle.py'}


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def _read(p):
    try:
        with open(p, encoding='utf-8-sig', newline='') as fh:
            return list(csv.DictReader(fh))
    except OSError:
        return []


def run(cmd, env=None, cwd=None, tag=''):
    t0 = time.time()
    print('$ ' + ' '.join(str(c) for c in cmd)[:500], flush=True)
    rc = subprocess.call(cmd, cwd=cwd or ROOT, env=dict(env or os.environ, PYTHONUNBUFFERED='1'))
    print(f'[시간] {tag or os.path.basename(str(cmd[1] if len(cmd) > 1 else cmd[0]))} · {time.time() - t0:.1f}s · rc={rc}', flush=True)
    return rc


def play(mid, env, specs, grep, tag):
    """2026-12-02 사용자 '미검증 재측정(RR)도 읽기 시험은 병렬로'. 고른 시험을 e2e_shard.run 으로 돌림: 지난 차례 기록에 쓰기 요청이 없는 읽기 시험은 작업자 여러 개
       (쓰기 차단 보호, 부하·계정 기준은 CheckList 와 같음), 쓰기·처음 보는 시험은 작업자 1개 차례. 보고서·통계는 Doc/verify/<ID>/row_run/ 아래(본 실행 e2e/results.json 을 덮지 않음).
       나눠 실행 조건이 아니면(읽기 시험 2개 미만, e2eReadPar 1, 목록 못 읽음) 종전 작업자 1개 실행. 끄기 = ROW_RUN_PAR=0"""
    if os.environ.get('ROW_RUN_PAR') != '0':
        t0 = time.time(); rc = None
        print(f'$ e2e_shard.run {mid} {" ".join(specs)} --grep {grep[:300]}', flush=True)
        try:
            import e2e_shard as SH
            rc = SH.run(mid, env, list(specs), ['--grep', grep], os.path.join(ROOT, 'Doc', 'verify', mid, 'row_run'), E2E)
        except Exception as e:
            print(f'[WARN] 나눠 실행 준비 실패({type(e).__name__}: {str(e)[:160]}), 작업자 1개 실행', flush=True); rc = None
        if rc is not None:
            print(f'[시간] {tag} 나눠 실행 · {time.time() - t0:.1f}s · rc={rc}', flush=True)
            return rc
    return run(['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', *specs, '--grep', grep, '--workers', '1', '--reporter=list,json'], env=env, cwd=E2E, tag=tag)


ENGINE_DEAD = re.compile(r"\[검증엔진 미기동\] 검증엔진 테스트 '(.+?)' 이 측정 전에 실패|검사기\(.{0,120}?(?:_verify|_trace|@verify|@trace).{0,120}?\)가 이 대상을 실행하지 못함")


def kind_of(r, res):
    """행 출처 → 재측정 방법"""
    rid = r.get('row_id') or ''
    if rid.startswith('FACT-'):
        return 'fact'
    if rid.startswith('ES-'):
        return 'suite'
    if rid.startswith('EG-') or (res.get(rid) or {}).get('tobe_ref', '').startswith('E2E @eg'):
        return 'eg'
    if r.get('source') == 'ASIS_DIFF' or (res.get(rid) or {}).get('tobe_ref', '').startswith('DB @diff'):
        return 'diff'
    ref = (res.get(rid) or {}).get('tobe_ref', '')
    # T789(2026-12-01 SCP0028 T-85737798 A1 정적 판정 NA 인데 '이번 실행 미측정'): 대조표 정적 대조(mapping_trace)가 판정하는 행은 E2E 결과 항목이 없다 → 정적 묶음(반입 때 mapping_trace 재판정)
    if r.get('source') == 'TRACE' and rid not in res and (r.get('tobe_ref') or '').startswith('STATIC mapping_trace'):
        return 'static'
    # 2026-12-02 T815(SSP0005 '검증엔진 미기동' 10행, V-fbce9494 가 정적 묶음으로 가서 다시 재지 않음): 시험이 측정 전에 실패한 행, 시험 스펙이 잴 행인데 결과 항목이 없는 행도 시험으로 다시 잰다
    if ENGINE_DEAD.search(r.get('evidence') or ''):
        return 'e2e'
    # T823(2026-12-02 SSP0005 V-fbce9494 '닫힘 NA' 인데 그 실행이 재지 않음): 원장 판정 출처가 시험인데 결과 항목이 없으면(결과 파일 유실) 시험으로 다시 잰다. 정적으로 보면 앞 판정이 남은 채 닫힌다
    if rid not in res and re.match(r'E2E @(verify|trace)\b', r.get('tobe_ref') or ''):
        return 'e2e'
    # T820(2026-12-02 SSP0005 T-85585e48, T-6f1c508f, T-ff291a6c PASS 인데 '이번 실행 미측정'): 시험 결과 항목이 없고 정적 대조로 판정이 난 대조표 행은 정적 묶음으로 본다
    if r.get('source') == 'TRACE' and rid not in res and r.get('result') in ('PASS', 'FAIL', 'NA') and not (r.get('tobe_ref') or '').startswith('E2E'):
        return 'static'
    if ref.startswith('E2E @verify') or ref.startswith('E2E @trace') or r.get('source') == 'TRACE' or rid in res:
        return 'e2e'
    if (r.get('rule_id') or '').upper() in SMOKE_RULES:
        return 'e2e'
    return 'static'


def _rx_ok(rx):
    try:
        re.compile(rx); return True
    except re.error:
        return False


SPEC_FILES = [os.path.join(ROOT, 'Doc', 'e2e', 'specs', n) for n in ('_verify.spec.ts', '_trace.spec.ts')]
# 2026-12-04 20261202073120_SELF(SSP0005 03:31 실행 뒤 e2e_suite_ingest.py 03:39 수정을 구분하지 못함): 검사기 지문 = 시험 스펙 + 반입(fold) 검사기 파일 내용
FP_FILES = SPEC_FILES + [os.path.join(HERE, n) for n in ('mapping_trace.py', 'eg_ingest.py', 'e2e_suite_ingest.py', 'judge.py')]


def checker_fp(files=None):
    """검사기 파일 내용 지문(sha1 앞 16자). 없는 파일은 이름만 넣음"""
    import hashlib
    h = hashlib.sha1()
    for p in (files or FP_FILES):
        h.update(os.path.basename(p).encode('utf-8') + b'\0')
        try:
            with open(p, 'rb') as fh:
                h.update(fh.read())
        except OSError:
            h.update(b'-')
    return h.hexdigest()[:16]


def test_status(report_paths, titles, since=0):
    """Playwright JSON 보고서(since 뒤 쓴 것) → {고른 시험 제목: {'done': 끝남(passed·failed), 'status': 결과 상태, 'ms': 소요}}.
    보고서에 없는 제목 = notrun(미완료). timedOut·interrupted·skipped = 미완료"""
    found = []

    def walk(s, pre):
        path = (pre + ' ' + (s.get('title') or '')).strip()
        for sp in s.get('specs') or []:
            full = (path + ' ' + (sp.get('title') or '')).strip()
            for t in sp.get('tests') or []:
                rs = t.get('results') or []
                found.append((full, (rs[-1].get('status') if rs else None) or 'skipped', sum(int(r.get('duration') or 0) for r in rs)))
        for c in s.get('suites') or []:
            walk(c, path)
    for p in report_paths:
        try:
            if os.path.getmtime(p) < since:
                continue
            with open(p, encoding='utf-8') as fh:
                for s in json.load(fh).get('suites') or []:
                    walk(s, '')
        except (OSError, ValueError, AttributeError, TypeError):
            continue
    out = {}
    for ti in titles:
        m = [f for f in found if ti in f[0]]
        out[ti] = {'done': bool(m) and all(f[1] in ('passed', 'failed') for f in m), 'status': ','.join(sorted({f[1] for f in m})) or 'notrun', 'ms': sum(f[2] for f in m)}
    return out


def no_result_hist(vd, fp_files=None, stats=None):
    """2026-12-02 20261202070656_SELF(SSP0005 V-e4f681b2 1행에 시험 6개 5분 10초): 앞 row_run 에서 그 행과 같이 돌았는데 그 행 결과를 남기지 못한 시험.
    row_run_runs.jsonl(돈 시험) + row_run.jsonl(그 실행 뒤 행 상태 열림, ERROR 또는 미측정).
    2026-12-04 20261202073120_SELF: 그 실행의 검사기 지문(fp)이 지금과 같고 그 실행에서 끝난(done) 시험만 넣음. 지문·완료 기록이 없는 옛 실행은 넣지 않음.
    stats(dict) 를 주면 셈을 담음: runs 쓴 실행, fp_diff 지문 다르거나 없음, undone 미완료라 안 뺀 시험, pairs 뺄 수 있는 행×시험.
    반환 {행 ID: {시험 제목}}"""
    st = stats if stats is not None else {}
    st.update(runs=0, fp_diff=0, undone=0, pairs=0)
    try:
        runs = [json.loads(l) for l in open(os.path.join(vd, 'row_run_runs.jsonl'), encoding='utf-8') if l.strip()]
        recs = [json.loads(l) for l in open(os.path.join(vd, 'row_run.jsonl'), encoding='utf-8') if l.strip()]
    except (OSError, ValueError):
        return {}
    fp = checker_fp(fp_files)
    after = {(x.get('run'), x.get('row_id')): x for x in recs}
    out = {}
    for ru in runs:
        if ru.get('fp') != fp:
            st['fp_diff'] += 1
            continue
        st['runs'] += 1
        tests = ru.get('tests') or {}
        done = {t for t in ru.get('titles') or [] if (tests.get(t) or {}).get('done')}
        for rid in ru.get('rows') or []:
            a = after.get((ru.get('run'), rid)) or {}
            if a.get('state') == '열림' and (str(a.get('after') or '').startswith('ERROR') or '미측정' in str(a.get('after') or '')):
                st['undone'] += len(set(ru.get('titles') or []) - done)
                new = done - out.get(rid, set())
                st['pairs'] += len(new)
                if done:
                    out.setdefault(rid, set()).update(done)
    return out


def pick_tests(rows, res, own, hist=None, skipped=None):
    """E2E 행 → (시험 제목 집합, 시나리오 이름 집합, 스냅샷 필요, smoke 종류, 대응표 없이 고른 행)
    hist = no_result_hist 결과. 규칙 소유·대상 정규식으로 더하는 시험 중 앞 실행에서 그 행 결과를 남기지 못한 시험은 뺀다(다 빠지면 종전 목록). 뺀 시험은 skipped[행 ID] 에 담음"""
    titles, scn, snap, kinds, guessed = set(), set(), False, set(), []
    hist = hist or {}

    def add_extra(rid, extra):
        keep = {x for x in extra if x not in hist.get(rid, set())}
        if not keep:   # 처음 재는 행, 또는 다 빠지는 행 = 종전 목록
            keep = set(extra)
        if skipped is not None and extra - keep:
            skipped.setdefault(rid, set()).update(extra - keep)
        titles.update(keep)
    for r in rows:
        rid = r['row_id']; rule = (r.get('rule_id') or '').upper(); tg = r.get('target') or ''
        if rule in SMOKE_RULES:
            kinds |= {'smoke'} | ({'auth', 'authcrud'} if rule in ('J1', 'J2', 'C1') else set())
        # T706(2026-11-27 SCP0005 T-50c6a15b H6 '증거 E2E smoke cond popup' · row_run 13:24 규칙 소유 시험만 골라 미측정): 판정 출처가 스모크 요약(mapping_trace ev_e2e)인 행은 규칙과 관계없이 스모크 재실행
        if SMOKE_SRC.search(' '.join(str(r.get(k) or '') for k in ('evidence', 'tobe_ref', 'note'))):
            kinds.add('smoke'); continue
        if rule in SNAP_RULES and '스냅샷' in tg:
            snap = True
        if ' 시나리오 ' in tg and tg.partition(' 시나리오 ')[2]:
            titles.add('문서 시나리오'); scn.add(tg.partition(' 시나리오 ')[2]); continue
        m_dead = re.search(r"\[검증엔진 미기동\] 검증엔진 테스트 '(.+?)' 이 측정 전에 실패", str(r.get('evidence') or ''))
        if m_dead:   # T815 실패한 시험 제목이 증거에 있음
            titles.add(m_dead.group(1))
            # 20261202070656_SELF: 결과 항목에 그 행 결과를 남긴 시험이 기록돼 있으면(측정 전 실패, 측정 코드 없음 아님) 그 시험만 더하고 대상 정규식 시험은 뺀다
            r0 = res.get(rid) or {}; ev_r = str(r0.get('evidence') or '')
            if r0.get('test') and not ENGINE_DEAD.search(ev_r) and not re.match(r'\s*\[측정 (코드|경로) 없음\]', ev_r):
                titles.add(r0['test'])
                extra = {k[1] for k, v in own.items() if isinstance(k, tuple) and any(re.search(rx, tg) for rx in (v.get('target_res') or []) if _rx_ok(rx))} - {r0['test'], m_dead.group(1)}
                if skipped is not None and extra:
                    skipped.setdefault(rid, set()).update(extra)
                continue
            extra = set()
            for k, v in own.items():   # 실제로 이 대상을 고르는 시험(대상 정규식)도 같이. 증거의 제목은 규칙으로 귀속한 것이라 다를 수 있음(V-e4f681b2 '2행 동시 저장')
                if isinstance(k, tuple) and any(re.search(rx, tg) for rx in (v.get('target_res') or []) if _rx_ok(rx)):
                    extra.add(k[1])
            extra.discard(m_dead.group(1))
            if extra:
                keep = {x for x in extra if x not in hist.get(rid, set())}   # 증거의 제목은 남으므로 대상 정규식 시험은 다 빠져도 됨
                if skipped is not None and extra - keep:
                    skipped.setdefault(rid, set()).update(extra - keep)
                titles.update(keep)
            continue
        t = (res.get(rid) or {}).get('test') or ''
        # 2026-11-25 T634(SCP0005 V-a32c8abf: 기록된 시험 'W4d 잔여 판정필요 실측' 이 '[측정 코드 없음]' 고정 문구만 남김 → 측정은 다른 시험으로 옮겨짐):
        #   기록된 시험이 측정 경로·코드 없음으로 끝난 행은 기록된 시험과 규칙 소유 시험을 같이 고른다(검사기 보완으로 판정 주인이 바뀐 행)
        ev0 = str((res.get(rid) or {}).get('evidence') or '')
        if t:
            titles.add(t)
            if not re.match(r'\s*\[측정 (코드|경로) 없음\]', ev0):
                continue
        # 대응표 없음(2026-11-25 이전 결과) = 규칙 소유 분석(run_verify --only 와 같은 근거) + 대상 정규식
        guessed.append(rid); src = r.get('source') or ''; extra = set()
        for k, v in own.items():
            if not isinstance(k, tuple):
                continue
            hit = rule in (v.get('rules') or set()) and (not v.get('sources') or src in v['sources'])
            if not hit:
                hit = bool(re.search(rf'(?<![A-Z0-9]){re.escape(rule)}(?![A-Z0-9])', k[1])) if rule else False
            if not hit:
                for rx in v.get('target_res') or []:
                    try:
                        if re.search(rx, tg):
                            hit = True; break
                    except re.error:
                        continue
            if hit:
                extra.add(k[1])
        for _rn, pre, _suf, v in own.get('_tmpl', []):
            if rule in (v.get('rules') or set()) and pre:
                extra.add(pre)
        if t:   # T634 기록된 시험은 위에서 더함(빼지 않음)
            extra.discard(t)
        if extra:
            add_extra(rid, extra)
    return titles, scn, snap, kinds, guessed


def eg_calls(mid, rows):
    """EG 행 → 팝업 호출 번호. 원장 target = '<ID> 팝업 <cls> <trig> <check>'(eg_ingest) ↔ popup_results.json 의 call·cls·trig. 반환 (번호 집합, 잇지 못한 행 ID)"""
    try:
        pr = json.load(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'eg', 'popup', 'popup_results.json'), encoding='utf-8'))
    except (OSError, ValueError):
        pr = []
    pref = {}
    for e in pr:
        if e.get('call') is not None and e.get('cls'):
            pref.setdefault(f"{mid} 팝업 {e['cls']} {e.get('trig', '')}".strip(), set()).add(int(e['call']))
    calls, rest = set(), []
    for r in rows:
        tg = (r.get('target') or '').strip(); hit = [c for p_, cs in pref.items() if tg == p_ or tg.startswith(p_ + ' ') for c in cs]
        if hit:
            calls |= set(hit)
        else:
            rest.append(r['row_id'])
    return calls, rest


def eg_split(eg_rows, rest):
    """팝업 호출로 잇지 못한 EG 행 → (권한 검사기 행 ID, 정적 검사 결과 행, 대상 칸 빈 행 ID). 2026-11-26"""
    by_id = {r['row_id']: r for r in eg_rows}
    auth, stat, unk = [], [], []
    for i in rest:
        tg = (by_id[i].get('target') or '').split()
        if not tg:
            unk.append(i)
        elif re.match(r'EG\d+$', (tg + ['', ''])[1]):
            auth.append(i)
        else:
            stat.append(by_id[i])
    return auth, stat, unk


def eg_successor(target, led):
    """T792(2026-12-02 SSP0005 EG-08978f06 'EG271 Div 선택 40,82,…' 실패 목록이 대상 글자라 선택이 되면 행이 사라짐): 사라진 EG 행과 같은 검사(화면, EG 번호, 검사 이름)의 새 행.
    '<ID> EGnnn <검사 이름 앞 두 낱말>' 이 같은 행만. 없으면 []"""
    p = (target or '').split()
    if len(p) < 3 or not re.match(r'EG\d+$', p[1]):
        return []
    head = ' '.join(p[:4]) if len(p) > 4 else ' '.join(p[:2])
    return [r for r in led if ((r.get('target') or '') + ' ').startswith(head + ' ') and (r.get('row_id') or '').startswith('EG-')]


def ledger_sig(mid):
    return hash(tuple((x.get('row_id'), x.get('result')) for x in _read(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'))))


def fold(mid, asis):
    """측정 결과 → 원장(run_verify stage_post 의 반입 구간과 같은 순서, AI 판정 검토 반입 없음)"""
    env = dict(os.environ, LLM_JUDGE_APPLY='0')
    s0 = None
    for _ in range(3):
        if run([PY, os.path.join(HERE, 'mapping_trace.py'), mid, '--asis', asis, '--to-ledger'], env=env):
            return 9
        run([PY, os.path.join(HERE, 'eg_ingest.py'), mid], env=env)
        run([PY, os.path.join(HERE, 'e2e_suite_ingest.py'), mid], env=env)
        if run([PY, os.path.join(HERE, 'judge.py'), mid], env=env):
            return 7
        s = ledger_sig(mid)
        if s == s0:
            break
        s0 = s
    run([PY, os.path.join(HERE, 'mapping_trace.py'), mid, '--asis', asis], env=env)
    # 2026-12-03 VMO 20261202043219_VISION(SSP0014 regress_rows.json 5행 = ai_recommend.csv applied 5행): judge 가 매번 되돌린 권장안 적용 행을
    #   실측 근거가 적용 직전 값과 같을 때만 다시 적용. 달라진 행은 ERROR 그대로(regress 가 fold 뒤 before·after 비교로 퇴행 보고)
    try:
        import decide_apply as _da
        _da.reapply(mid)
    except Exception as e:
        print(f'[WARN] 권장안 다시 적용 실패({type(e).__name__}: {str(e)[:120]})', flush=True)
    return 0


def main(argv):
    if not argv:
        print(__doc__); return 3
    mid = argv[0].upper(); vd = os.path.join(ROOT, 'Doc', 'verify', mid)
    led = _read(os.path.join(vd, 'verify_ledger.csv'))
    if not led:
        print(f'[ERROR] 원장 없음: Doc/verify/{mid}/verify_ledger.csv', flush=True); return 3
    import unverified_resolve as U
    remap = U.id_bridge(mid, led)
    if len(argv) > 1 and argv[1] == '--open':
        ids = [w['row_id'] for w in _read(os.path.join(vd, 'unverified_worklist.csv')) if w.get('state') == 'open' and w.get('kind') not in ('집계', '다음측정')]   # 집계 행은 하위 행을 따라감
    else:
        ids = [remap(x.strip().strip('`*')) for x in (argv[1] if len(argv) > 1 else '').split(',') if x.strip()]
    by = {r['row_id']: r for r in led}
    rows = [by[i] for i in ids if i in by]
    facts = [i for i in ids if i.startswith('FACT-') and i not in by]
    miss = [i for i in ids if i not in by and i not in facts]
    if not rows and not facts:
        print(f'[ERROR] 원장에 고른 행이 없음: {",".join(ids) or "(없음)"}', flush=True); return 3
    try:
        res = {x['row_id']: x for x in json.load(open(os.path.join(vd, 'e2e_results.json'), encoding='utf-8'))}
    except (OSError, ValueError):
        res = {}
    import run_verify as RV
    asis = RV.asis_of(mid)
    groups = {}
    for r in rows:
        groups.setdefault(kind_of(r, res), []).append(r)
    before = {i: (by[i]['result'] if i in by else '') for i in ids}
    t0 = time.time()
    print(f"== 행 단위 측정 {mid} · {len(ids)}행 · " + ' · '.join(f'{k} {len(v)}' for k, v in groups.items()) + (f' · 사실 검토 {len(facts)}' if facts else '') + f' · {now()} ==', flush=True)
    if miss:
        print(f"[INFO] 원장에 없는 행 {len(miss)}: {', '.join(miss[:8])}", flush=True)
    need_e2e = any(k in groups for k in ('e2e', 'suite', 'eg'))
    if need_e2e:
        with open(os.path.join(E2E, 'e2e.config.json'), encoding='utf-8-sig') as f:
            cfg = json.load(f)
        down = [u for u in (cfg['feUrl'], cfg['beUrl']) if not RV.reachable(u)]
        if down:
            print(f'[ERROR] 서버 미응답: {", ".join(down)}', flush=True); return 5
    lock = subprocess.run(['node', 'runlock.js', 'acquire', 'verify', mid], cwd=E2E, capture_output=True, text=True, encoding='utf-8')
    if lock.returncode:
        print(f'[ERROR] 같은 화면({mid}) 검증 실행 중: {(lock.stderr or "").strip()[:200]}', flush=True); return 4
    if not RV.dbwin_acquire(mid, max_min=30):
        subprocess.run(['node', 'runlock.js', 'release', 'verify', mid], cwd=E2E, capture_output=True); return 4
    run_id = 'RR' + time.strftime('%Y%m%d%H%M%S')
    try:
        if 'e2e' in groups:
            own = {}
            try:
                import judge as J
                own = J.test_ownership([os.path.join(ROOT, 'Doc', 'e2e', 'specs', '_verify.spec.ts'), os.path.join(ROOT, 'Doc', 'e2e', 'specs', '_trace.spec.ts')])
            except Exception as e:
                print(f'[WARN] 규칙 소유 분석 실패({type(e).__name__}) · 대응표 있는 행만', flush=True)
            skipped = {}; hst = {}
            hist = no_result_hist(vd, stats=hst)
            # 20261202073120_SELF: 기록이 쌓일 때마다 뺄 수 있는 수를 다시 셈(지문 같고 끝난 시험만)
            print(f"[INFO] 시험 빼기 기록: 쓸 실행 {hst.get('runs', 0)} · 지문 다르거나 없는 실행 {hst.get('fp_diff', 0)} · 미완료라 안 뺀 시험 {hst.get('undone', 0)} · 뺄 수 있는 행×시험 {hst.get('pairs', 0)}", flush=True)
            titles, scn, snap, kinds, guessed = pick_tests(groups['e2e'], res, own, hist=hist, skipped=skipped)
            for _rid, _ts in sorted(skipped.items()):   # 20261202070656_SELF 뺀 시험 이름(다른 행 때문에 도는 시험은 빼고 적음)
                _ts = _ts - titles
                if _ts:
                    print(f"[INFO] {_rid} 뺀 시험 {len(_ts)}(앞 실행에서 이 행 결과 없음 또는 결과 남긴 시험 있음): " + ' | '.join(sorted(_ts))[:400], flush=True)
            if guessed:
                print(f"[INFO] 시험 대응표 없는 행 {len(guessed)}(2026-11-25 이전 결과) → 규칙 소유 분석으로 고름: {', '.join(guessed[:6])}", flush=True)
            for k in ('smoke', 'auth', 'authcrud'):
                if k in kinds:
                    run(['cmd', '/c', os.path.join(E2E, 'run-e2e.cmd'), k, mid], tag=f'run-e2e {k}')
            if titles or snap:
                env = dict(os.environ, VERIFY_RUN_ID=run_id, VERIFY_ID=mid, E2E_RESULTS=os.path.join(vd, 'e2e'), PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(vd, 'e2e', 'row_run_results.json'),
                           VERIFY_ONLY=','.join(sorted({(r.get('rule_id') or '').upper() for r in groups['e2e']} - {''})) or 'ROWS', VERIFY_ROWS=','.join(r['row_id'] for r in groups['e2e']))
                if scn:
                    env['SCN_ONLY'] = '^(?:' + '|'.join(re.escape(n) for n in sorted(scn)) + ')$'
                grep = '|'.join(re.escape(t) for t in sorted(titles)) + ('|@snap' if snap else '')
                specs = ['_verify', '_trace'] + (['_snap'] if snap else [])
                print(f"[INFO] 시험 {len(titles)}개{' + 스냅샷' if snap else ''}: " + ' | '.join(sorted(titles))[:400], flush=True)
                fp0 = checker_fp(); tp0 = time.time()   # 20261202073120_SELF 실행 시작 때 검사기 지문
                play(mid, env, specs, grep, 'playwright')
                # 시험별 완료 상태·소요: 나눠 실행 = row_run/e2e/results.json, 작업자 1개 = e2e/row_run_results.json(이번 실행 시작 뒤 쓴 것만)
                tst = test_status([os.path.join(vd, 'row_run', 'e2e', 'results.json'), os.path.join(vd, 'e2e', 'row_run_results.json')], titles, tp0 - 1)
                with open(os.path.join(vd, 'row_run_runs.jsonl'), 'a', encoding='utf-8') as f:   # 퇴행 확인(--regress)이 이번 체인에서 돈 시험을 다시 돌릴 때 씀
                    f.write(json.dumps({'at': now(), 'run': run_id, 'titles': sorted(titles), 'snap': snap, 'scn': sorted(scn), 'rows': [r['row_id'] for r in groups['e2e']],
                                        'fp': fp0 if fp0 == checker_fp() else '', 'tests': tst}, ensure_ascii=False) + '\n')   # 실행 중 검사기가 바뀌면 지문 비움 = 빼기에 안 씀
        if 'suite' in groups:
            ks = sorted({m.group(1) or m.group(2) for r in groups['suite'] for m in [ES_KIND.search((r.get('target') or '') + ' ' + (r.get('evidence') or ''))] if m})
            run([PY, os.path.join(HERE, 'e2e_suite.py'), mid, '--kinds', ','.join(ks or ['crud', 'auth', 'authcrud']), '--force'], tag='e2e_suite')
        if 'eg' in groups:
            calls, rest = eg_calls(mid, groups['eg'])
            # 2026-11-26 속도 보완(SCP0005 J20261125_210634 저장 감사 9행 12.6분 중 eg_chain 전체 10.3분):
            #   팝업 호출로 잇지 못한 EG 행을 나눔. target 둘째 낱말이 EGnnn = 권한 검사기 행(eg_chain --auth-only)
            #   그 밖(저장 감사 칸, 언어 전환, 콤보 후보 등) = eg_ingest 가 정적 검사 결과 파일(save_audit_cols.csv 등)에서 만든 행 → 정적 묶음(POST_STATIC) 재실행
            auth_rows, stat_rows, unk = eg_split(groups['eg'], rest)
            if stat_rows:
                print(f"[INFO] 정적 검사 결과에서 만든 EG 행 {len(stat_rows)} → 정적 묶음: {', '.join(r['row_id'] for r in stat_rows[:5])}", flush=True)
                groups.setdefault('static', []).extend(stat_rows)
            if unk:   # 대상 칸이 빈 EG 행 = 어느 검사기 것인지 모름 → 종전처럼 팝업·권한 검사기 전체
                print(f"[INFO] 대상 칸 없는 EG 행 {len(unk)} → 팝업·권한 검사기 전체: {', '.join(unk[:5])}", flush=True)
                run([PY, os.path.join(HERE, 'eg_chain.py'), mid, '--asis', asis], tag='eg_chain')
            elif calls:   # 2026-11-25 속도 보완: 팝업 행은 그 팝업 호출만(다른 팝업 결과는 그대로) · 권한 행이 있으면 권한 검사기도
                run([PY, os.path.join(HERE, 'eg_chain.py'), mid, '--asis', asis, '--calls', ','.join(str(c) for c in sorted(calls))] + (['--auth'] if auth_rows else []), tag='eg_chain --calls')
            elif auth_rows:
                print(f"[INFO] 권한 검사기 행 {len(auth_rows)} → 권한 검사기만: {', '.join(auth_rows[:5])}", flush=True)
                run([PY, os.path.join(HERE, 'eg_chain.py'), mid, '--asis', asis, '--auth-only'], tag='eg_chain --auth-only')
        if 'diff' in groups:
            # 2026-11-25 속도 보완: 그 행의 SP 호출만 다시 비교(원장 target = '<ID> <AS-IS SP> …') · 다른 호출 결과는 그대로
            sps = sorted({((r.get('target') or '').split() + ['', ''])[1] for r in groups['diff']} - {''})
            run([PY, os.path.join(HERE, 'diff_verify.py'), mid] + ([f"--procs={','.join(sps)}"] if sps else []), tag='diff_verify'); run([PY, os.path.join(HERE, 'diff_ingest.py'), mid], tag='diff_ingest')
        # 2026-12-02 T817(SSP0005 EG-2c4e83cb, EG-fd4f5b54 언어 전환 데이터): 정적 검사(i18n_lang_check)의 재료 lang_texts.json 은 '언어 전환 문구 덤프(I2)' 시험이 만든다 → 그 행을 고르면 시험부터 다시 돌린다
        if any(' 언어 전환 ' in (r.get('target') or '') for r in groups.get('eg', []) + groups.get('static', [])):
            env = dict(os.environ, VERIFY_RUN_ID=run_id, VERIFY_ID=mid, E2E_RESULTS=os.path.join(vd, 'e2e'), PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(vd, 'e2e', 'row_run_lang_results.json'), VERIFY_ONLY='I2')
            run(['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', '_verify', '--grep', re.escape('언어 전환 문구 덤프(I2)'), '--workers', '1', '--reporter=list,json'], env=env, cwd=E2E, tag='playwright 언어 전환')
        if 'static' in groups:
            # 2026-11-25 T648(SCP0005 V-6e159871 A7 row_run 23:23 그대로): A1·A7 SP 행의 판정 재료(Doc/golden/<ID>/<sp>.cols.csv)를 만드는 golden.py 가 정적 묶음에 없어
            #   검사기를 고쳐도 지난 결과 파일로 다시 판정했다 → 고른 행에 SP A1·A7 이 있으면 먼저 돌린다(run_verify 1062 와 같은 인자)
            if any(r.get('source') == 'SP' and r.get('rule_id') in ('A1', 'A7') for r in groups['static']):
                run([PY, os.path.join(ROOT, 'tools', 'DbConn', 'golden.py'), mid], tag='golden')
            for s in POST_STATIC:
                run([PY, os.path.join(HERE, s), mid] + (['--asis', asis] if s in ASIS_ARG else []), tag=s)
        if facts:
            run([PY, os.path.join(HERE, 'llm_facts.py'), mid], tag='llm_facts')
        if need_e2e:
            run([PY, os.path.join(HERE, 'db_orphan_sessions.py'), mid, '--kill'], tag='db_orphan_sessions')
            run([PY, os.path.join(HERE, 'restore_touched.py'), mid, '--keep-trace'], tag='restore_touched')
            run([PY, os.path.join(HERE, 'cleanup_marker.py'), mid], tag='cleanup_marker')
        rc = fold(mid, asis)
        if rc:
            print(f'[ERROR] 반입 실패 rc={rc}', flush=True); return rc
    finally:
        RV.dbwin_release()
        subprocess.run(['node', 'runlock.js', 'release', 'verify', mid], cwd=E2E, capture_output=True)
    after_led = {r['row_id']: r for r in _read(os.path.join(vd, 'verify_ledger.csv'))}
    fc = {r.get('fact_id'): r for r in _read(os.path.join(vd, 'llm_facts.csv'))}
    # T705(2026-11-27 SCP0005 H2 V-0810a59e 등 4행 row_run 13:16 '1 skipped' 인데 FAIL 그대로 닫힘): Playwright 묶음 행은 이번 실행이 그 행 결과를 새로 썼을 때만 닫는다.
    #   e2e_results.json 행 항목(run 값·판정·증거)이 실행 전과 같으면 시험이 건너뛰어졌거나 그 행을 재지 않은 것 = 미측정 → 열림
    try:
        res_after = {x['row_id']: x for x in json.load(open(os.path.join(vd, 'e2e_results.json'), encoding='utf-8'))}
    except (OSError, ValueError):
        res_after = {}
    unmeasured = set()
    for r in groups.get('e2e', []):
        i = r['row_id']; b0, a0 = res.get(i), res_after.get(i)
        if SMOKE_SRC.search(' '.join(str(r.get(k) or '') for k in ('evidence', 'tobe_ref', 'note'))):
            continue   # T706: 스모크 요약 출처 행은 e2e_results.json 이 아니라 스모크 요약으로 판정(원장 판정으로 봄)
        if a0 is None or (b0 is not None and (b0.get('run'), b0.get('result'), b0.get('evidence')) == (a0.get('run'), a0.get('result'), a0.get('evidence'))):
            unmeasured.add(i)
    out, opened = [], 0
    print(f'[행별 결과] {(time.time() - t0) / 60:.1f}분', flush=True)
    for i in ids:
        a = after_led.get(i)
        if i.startswith('FACT-') and i not in by:
            st = '열림' if (fc.get(i) or {}).get('verified') == 'Y' else '닫힘'
            res_ = '(사실 검토 후보 남음)' if st == '열림' else '(사실 검토 후보 없음)'
        else:
            succ = eg_successor(by[i].get('target'), list(after_led.values())) if not a and i in by and 'eg' in groups else []
            if succ:
                a = next((x for x in succ if x['result'] == 'ERROR'), succ[0])   # 같은 검사의 새 행으로 판정(미검증이 1건이라도 있으면 그것)
            res_ = a['result'] if a else '(원장에 없음)'
            st = '열림' if res_ in ('ERROR', '(원장에 없음)') else '닫힘'
            if i in unmeasured:   # T705
                st = '열림'; res_ = f'{res_}(이번 실행 미측정)'
        opened += st == '열림'
        ev = ' '.join(((a or {}).get('evidence') or '').split())[:140]
        print(f"  {st} {i}: {before.get(i) or '-'} → {res_} · {ev}", flush=True)
        out.append({'at': now(), 'run': run_id, 'row_id': i, 'before': before.get(i) or '', 'after': res_, 'state': st, 'evidence': ev})
    with open(os.path.join(vd, 'row_run.jsonl'), 'a', encoding='utf-8') as f:
        for o in out:
            f.write(json.dumps(o, ensure_ascii=False) + '\n')
    try:
        import unverified_resolve as U2
        if hasattr(U2, 'worklist_update'):
            U2.worklist_update(mid, out, count=os.environ.get('ROW_RUN_NOCOUNT') != '1')   # 측정만(검사기 수정 없음) = 시도 횟수에 넣지 않음
    except Exception as e:
        print(f'[WARN] 해소 원장 갱신 실패({type(e).__name__}: {str(e)[:120]})', flush=True)
    print(f"[{'OK' if not opened else 'INFO'}] 닫힘 {len(ids) - opened}/{len(ids)} · {(time.time() - t0) / 60:.1f}분", flush=True)
    return 0 if not opened else 2


def regress(mid, since):
    """퇴행 확인(2026-11-25 플랜 원칙 7): since 뒤 row_run 이 돈 시험을 행 제한 없이 1회 다시 돌려, 그 전에 판정이 난 행이 미검증으로 바뀌었는지 본다.
       반환 0 = 퇴행 없음 또는 돌릴 시험 없음(2026-11-26: 할 일 0 을 경고로 내던 것 고침) · 2 = 퇴행 있음(행 목록 출력, Doc/verify/<ID>/regress_rows.json)"""
    vd = os.path.join(ROOT, 'Doc', 'verify', mid)
    runs = []
    try:
        runs = [json.loads(l) for l in open(os.path.join(vd, 'row_run_runs.jsonl'), encoding='utf-8') if l.strip()]
    except OSError:
        pass
    runs = [r for r in runs if (r.get('at') or '') >= since]
    titles = sorted({t for r in runs for t in r.get('titles') or []}); scn = sorted({t for r in runs for t in r.get('scn') or []}); snap = any(r.get('snap') for r in runs)
    if not titles and not snap:
        print(f'[OK] 퇴행 확인 대상 없음: {since} 뒤 row_run 이 돌린 시험 없음(건너뜀)', flush=True); return 0
    import run_verify as RV
    asis = RV.asis_of(mid)
    before = {r['row_id']: r['result'] for r in _read(os.path.join(vd, 'verify_ledger.csv'))}
    lock = subprocess.run(['node', 'runlock.js', 'acquire', 'verify', mid], cwd=E2E, capture_output=True, text=True, encoding='utf-8')
    if lock.returncode:
        print(f'[ERROR] 같은 화면({mid}) 검증 실행 중', flush=True); return 4
    if not RV.dbwin_acquire(mid, max_min=30):
        subprocess.run(['node', 'runlock.js', 'release', 'verify', mid], cwd=E2E, capture_output=True); return 4
    t0 = time.time()
    try:
        env = dict(os.environ, VERIFY_RUN_ID='RG' + time.strftime('%Y%m%d%H%M%S'), VERIFY_ID=mid, E2E_RESULTS=os.path.join(vd, 'e2e'), PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(vd, 'e2e', 'row_run_results.json'), VERIFY_ONLY='REGRESS')
        if scn:
            env['SCN_ONLY'] = '^(?:' + '|'.join(re.escape(n) for n in scn) + ')$'
        print(f'[퇴행 확인] 이번 해소에서 돈 시험 {len(titles)}개를 행 제한 없이 1회: ' + ' | '.join(titles)[:400], flush=True)
        play(mid, env, ['_verify', '_trace', *(['_snap'] if snap else [])], '|'.join(re.escape(t) for t in titles) + ('|@snap' if snap else ''), 'playwright 퇴행 확인')
        run([PY, os.path.join(HERE, 'db_orphan_sessions.py'), mid, '--kill']); run([PY, os.path.join(HERE, 'restore_touched.py'), mid, '--keep-trace']); run([PY, os.path.join(HERE, 'cleanup_marker.py'), mid])
        rc = fold(mid, asis)
        if rc:
            return rc
    finally:
        RV.dbwin_release(); subprocess.run(['node', 'runlock.js', 'release', 'verify', mid], cwd=E2E, capture_output=True)
    return regress_record(mid, vd, before, t0)


def regress_record(mid, vd, before, t0):
    """퇴행 행 기록: regress_rows.json + 해소 원장(unverified_worklist) 열린 행(사유 '퇴행 확인'). 반환 0 = 퇴행 없음 · 2 = 퇴행 있음
       2026-12-04 개선안 20261202100407_REVIEW(SSP0014 22:11 퇴행 5행이 regress_rows.json 에만 남고 해소 원장 open 0 → 체인 ok): 퇴행 행을 원장 열린 행으로 올려 뒤 해소 게이트가 막게 함"""
    lr = {r['row_id']: r for r in _read(os.path.join(vd, 'verify_ledger.csv'))}
    after = {k: (r['result'], ' '.join((r.get('evidence') or '').split())[:140]) for k, r in lr.items()}
    bad = [(k, v, after[k][0], after[k][1]) for k, v in before.items() if k in after and v in ('PASS', 'FAIL', 'NA', '판정필요') and after[k][0] == 'ERROR']
    json.dump([{'row_id': k, 'before': b, 'after': a, 'evidence': e} for k, b, a, e in bad], open(os.path.join(vd, 'regress_rows.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for k, b, a, e in bad:
        print(f'  퇴행 {k}: {b} → {a} · {e}', flush=True)
    if bad:
        try:
            m = regress_worklist(mid, bad, lr)
            print(f"[해소 원장] 퇴행 행 {len(bad)} 을 열린 행으로 올림 · 열린 행 {m['open']} · Doc/verify/{mid}/unverified_worklist.csv", flush=True)
        except Exception as e:
            print(f'[WARN] 해소 원장에 퇴행 행 올리기 실패({type(e).__name__}: {str(e)[:120]})', flush=True)
    print(f"[{'OK' if not bad else 'ERROR'}] 퇴행 확인: 판정이 나 있던 행 중 미검증으로 바뀐 행 {len(bad)} · {(time.time() - t0) / 60:.1f}분", flush=True)
    return 0 if not bad else 2


def regress_worklist(mid, bad, led):
    """퇴행 행을 해소 원장 열린 행으로: 있는 행은 다시 열고(유형이 집계·AI후보·다음측정이면 검사기로), 없는 행은 검사기 유형으로 더함. 닫는 방법 앞에 '퇴행 확인: 전 → 후'"""
    import unverified_resolve as U
    rows, meta = U.wl_read(mid)
    if not meta:
        meta = {'base': now(), 'created': now(), 'round': 0, 'closed_seen': 0}
    by = {w['row_id']: w for w in rows}
    for k, b, a, e in bad:
        why = f'퇴행 확인: {b} → {a}'
        w = by.get(k)
        if w is None:
            r = led.get(k) or {}
            w = {'key': k, 'row_id': k, 'rule_id': r.get('rule_id', ''), 'source': r.get('source', ''), 'target': (r.get('target') or '')[:200], 'class': '', 'actor': '', 'kind': '검사기', 'tries': 0}
            rows.append(w); by[k] = w
        if w.get('kind') in ('집계', 'AI후보', '다음측정'):
            w['kind'] = '검사기'
        base = U.CLOSE_BY.get(w.get('kind') or '검사기', '')
        w.update(state='open', closed_by='', result=a, close_by=f'{why}. {base}'[:300], note=f'{why} · {e}'[:300], at=now())
    return U.wl_write(mid, rows, meta)


def selftest():
    ok = True
    def chk(n, c):
        nonlocal ok
        print('PASS' if c else 'FAIL', n); ok &= bool(c)
    res = {'V-1': {'test': '그리드 컬럼 프로브 A', 'tobe_ref': 'E2E @verify'}, 'EG-1': {'tobe_ref': 'E2E @eg-popup'}}
    own = {('verify', 'W4 E4 업무 검증'): {'rules': {'E4'}, 'sources': set(), 'target_res': []}, ('trace', 'A6 조회 결과 행 순서'): {'rules': {'A6'}, 'sources': {'TRACE'}, 'target_res': []}, '_tmpl': []}
    rows = [{'row_id': 'V-1', 'rule_id': 'A5', 'target': 'x'}, {'row_id': 'V-2', 'rule_id': 'E4', 'source': 'RULE_SCREEN', 'target': 'y'},
            {'row_id': 'V-3', 'rule_id': 'F1', 'target': 'SCP 시나리오 저장 왕복'}, {'row_id': 'T-1', 'rule_id': 'A6', 'source': 'TRACE', 'target': 'SP'}]
    t, scn, snap, kinds, guessed = pick_tests(rows, res, own)
    chk('대응표 있는 행 = 기록된 시험 1개', '그리드 컬럼 프로브 A' in t)
    chk('대응표 없는 행 = 규칙 소유 시험', 'W4 E4 업무 검증' in t and 'A6 조회 결과 행 순서' in t and set(guessed) == {'V-2', 'T-1'})
    chk('시나리오 행 = 문서 시나리오 + 이름', '문서 시나리오' in t and scn == {'저장 왕복'})
    chk('smoke 요약 규칙(A5) = smoke 재실행', 'smoke' in kinds)
    chk('출처 분류: EG 결과 = eg, ES- = suite, FACT- = fact, 결과 없는 정적 행 = static',
        kind_of({'row_id': 'EG-1'}, res) == 'eg' and kind_of({'row_id': 'ES-1'}, res) == 'suite' and kind_of({'row_id': 'FACT-1'}, res) == 'fact'
        and kind_of({'row_id': 'V-9', 'rule_id': 'B5', 'source': 'RULE_SCREEN'}, res) == 'static' and kind_of({'row_id': 'V-1'}, res) == 'e2e'
        and kind_of({'row_id': 'T-9', 'source': 'TRACE', 'tobe_ref': 'STATIC mapping_trace'}, res) == 'static' and kind_of({'row_id': 'T-9', 'source': 'TRACE', 'tobe_ref': 'E2E @trace'}, res) == 'e2e')
    # T634 기록된 시험이 '[측정 코드 없음]' 으로 끝난 행 = 기록된 시험 + 규칙 소유 시험
    res2 = {'V-4': {'test': 'W4d 잔여', 'evidence': '[측정 코드 없음] 업로드 대조 미구현'}, 'V-5': {'test': 'W4d 잔여', 'evidence': 'ctrl ERROR: 실행 실패'}}
    own2 = {('verify', 'Excel 양식·업로드(M1)'): {'rules': {'M1'}, 'sources': set(), 'target_res': []}, ('verify', 'K3 그리드'): {'rules': {'K3'}, 'sources': set(), 'target_res': []}, '_tmpl': []}
    t2, _s2, _n2, _k2, g2 = pick_tests([{'row_id': 'V-4', 'rule_id': 'M1', 'source': 'CONFIRMED', 'target': 'Excel Form 버튼'}, {'row_id': 'V-5', 'rule_id': 'K3', 'source': 'RULE_SCREEN', 'target': 'x'}], res2, own2)
    chk('T634 측정 코드 없음 행 = 기록 시험 + 소유 시험 · 그 밖 ERROR 행은 기록 시험만', t2 == {'W4d 잔여', 'Excel 양식·업로드(M1)'} and g2 == ['V-4'])
    # 2026-11-26 팝업 호출로 잇지 못한 EG 행 나누기: EGnnn = 권한 검사기 · 그 밖 = 정적 검사 결과 · 빈 대상 = 모름
    egr = [{'row_id': 'EG-a', 'target': 'SCP0005 EG374 SAVE x'}, {'row_id': 'EG-b', 'target': 'SCP0005 저장 감사 칸 T|1'}, {'row_id': 'EG-c', 'target': ''}]
    au, st, un = eg_split(egr, ['EG-a', 'EG-b', 'EG-c'])
    chk('EG 행 나누기 = 권한 1 · 정적 1 · 모름 1', au == ['EG-a'] and [r['row_id'] for r in st] == ['EG-b'] and un == ['EG-c'])
    dead = {'row_id': 'V-d', 'rule_id': 'K3', 'source': 'RULE_SCREEN', 'target': 'S 화면', 'evidence': "[검증엔진 미기동] 검증엔진 테스트 '그리드 조작(K3) — Ctrl' 이 측정 전에 실패해"}
    chk('T815 측정 전 실패 행 = 시험으로, 증거의 시험 제목', kind_of(dead, {}) == 'e2e' and pick_tests([dead], {}, {'_tmpl': []})[0] == {'그리드 조작(K3) — Ctrl'})
    chk('T815 시험 스펙이 잴 행인데 결과 없음 = 시험으로', kind_of({'row_id': 'V-e', 'rule_id': 'F9', 'source': 'RULE_SCREEN', 'evidence': '[미검증] 검사기(_verify.spec(@verify) 실저장·crud spec)가 이 대상을 실행하지 못함'}, {}) == 'e2e' and kind_of({'row_id': 'V-e', 'rule_id': 'F9', 'source': 'RULE_SCREEN', 'evidence': '[미검증] 검사기(combo_oracle.py(W1))가 이 대상을 실행하지 못함'}, {}) == 'static')
    chk('T820 정적 대조로 판정 난 대조표 행 = 정적, 미검증이면 시험', kind_of({'row_id': 'T-p', 'source': 'TRACE', 'result': 'PASS', 'tobe_ref': ''}, {}) == 'static' and kind_of({'row_id': 'T-p', 'source': 'TRACE', 'result': 'ERROR', 'tobe_ref': ''}, {}) == 'e2e' and kind_of({'row_id': 'T-p', 'source': 'TRACE', 'result': 'PASS', 'tobe_ref': 'E2E @trace'}, {}) == 'e2e')
    chk('T823 원장 출처는 시험, 결과 항목 없음 = 시험으로', kind_of({'row_id': 'V-l', 'rule_id': 'G1', 'source': 'RULE_SCREEN', 'result': 'NA', 'tobe_ref': 'E2E @verify @12-02 03:29'}, {}) == 'e2e' and kind_of({'row_id': 'V-l', 'rule_id': 'G1', 'source': 'RULE_SCREEN', 'result': 'NA', 'tobe_ref': 'STATIC x'}, {}) == 'static')
    sl = [{'row_id': 'EG-x', 'target': 'S EG271 Div 선택 후보 전체', 'result': 'PASS'}, {'row_id': 'EG-y', 'target': 'S EG275 조건 집합 a', 'result': 'PASS'}, {'row_id': 'V-z', 'target': 'S EG271 Div 선택 x', 'result': 'PASS'}]
    chk('T792 사라진 EG 행 = 같은 검사 새 행', [r['row_id'] for r in eg_successor('S EG271 Div 선택 40,82', sl)] == ['EG-x'] and not eg_successor('S EG999 Div 선택 40', sl) and not eg_successor('S 저장 감사', sl))
    # 20261202070656_SELF 앞 실행에서 그 행 결과를 남기지 못한 시험 빼기
    import tempfile
    own3 = {('verify', 'CRUD 저장(F1)'): {'rules': {'F1'}, 'sources': set(), 'target_res': ['동시 저장']}, ('verify', '저장 세부(F1)'): {'rules': {'F1'}, 'sources': set(), 'target_res': []},
            ('verify', '월 합계(F1)'): {'rules': {'F1'}, 'sources': set(), 'target_res': []}, '_tmpl': []}
    g = {'row_id': 'V-g', 'rule_id': 'F1', 'source': 'RULE_SCREEN', 'target': 'S 2행 동시 저장', 'evidence': ''}
    base = pick_tests([g], {}, own3)[0]
    sk = {}
    chk('처음 재는 행 = 종전 목록', pick_tests([g], {}, own3, hist={}, skipped=sk)[0] == base == {'CRUD 저장(F1)', '저장 세부(F1)', '월 합계(F1)'} and not sk)
    sk = {}
    chk('앞 실행에서 결과 없던 시험 = 뺌, 이름 기록', pick_tests([g], {}, own3, hist={'V-g': {'CRUD 저장(F1)', '월 합계(F1)'}}, skipped=sk)[0] == {'저장 세부(F1)'} and sk == {'V-g': {'CRUD 저장(F1)', '월 합계(F1)'}})
    chk('다 빠지면 종전 목록', pick_tests([g], {}, own3, hist={'V-g': set(base)})[0] == base)
    dg = dict(g, evidence="[검증엔진 미기동] 검증엔진 테스트 'W4 E4' 이 측정 전에 실패")
    sk = {}
    chk('측정 전 실패 행: 결과 없던 대상 정규식 시험 뺌, 증거 제목은 남김', pick_tests([dg], {}, own3, hist={'V-g': {'CRUD 저장(F1)', 'W4 E4'}}, skipped=sk)[0] == {'W4 E4'} and sk == {'V-g': {'CRUD 저장(F1)'}})
    chk('측정 전 실패 행: 처음 재면 종전(증거 제목 + 대상 정규식 시험)', pick_tests([dg], {}, own3)[0] == {'W4 E4', 'CRUD 저장(F1)'})
    sk = {}
    chk('측정 전 실패 행: 결과 남긴 시험 기록 있음 = 그 시험만, 나머지 뺌', pick_tests([dg], {'V-g': {'test': '저장 세부(F1)', 'evidence': '저장 1회 OK'}}, own3, skipped=sk)[0] == {'W4 E4', '저장 세부(F1)'} and sk == {'V-g': {'CRUD 저장(F1)'}})
    with tempfile.TemporaryDirectory() as td:
        spec = os.path.join(td, 'x.spec.ts'); ing = os.path.join(td, 'e2e_suite_ingest.py')
        open(spec, 'w').close(); open(ing, 'w').write('v1')
        fp1 = checker_fp([spec, ing])
        dn = {'done': True, 'status': 'passed', 'ms': 1000}; nd = {'done': False, 'status': 'notrun', 'ms': 0}
        # 20261202073120_SELF: 02:50 지문·완료 기록 없음(옛 기록) · 03:31 같은 지문, C 끝남 E 미완료 · 03:40 닫힌 행 · 03:45 다른 지문
        with open(os.path.join(td, 'row_run_runs.jsonl'), 'w', encoding='utf-8') as f:
            for ru in ({'run': 'RR20261202025034', 'titles': ['A', 'B'], 'rows': ['V-1']},
                       {'run': 'RR20261202033133', 'titles': ['C', 'E'], 'rows': ['V-1', 'V-2'], 'fp': fp1, 'tests': {'C': dn, 'E': nd}},
                       {'run': 'RR20261202034040', 'titles': ['D'], 'rows': ['V-3'], 'fp': fp1, 'tests': {'D': dn}},
                       {'run': 'RR20261202034540', 'titles': ['F'], 'rows': ['V-4'], 'fp': 'old0000000000000', 'tests': {'F': dn}}):
                f.write(json.dumps(ru, ensure_ascii=False) + '\n')
        with open(os.path.join(td, 'row_run.jsonl'), 'w', encoding='utf-8') as f:
            for o in ({'run': 'RR20261202025034', 'row_id': 'V-1', 'after': 'ERROR', 'state': '열림'}, {'run': 'RR20261202033133', 'row_id': 'V-1', 'after': 'ERROR(이번 실행 미측정)', 'state': '열림'},
                      {'run': 'RR20261202033133', 'row_id': 'V-2', 'after': 'PASS', 'state': '닫힘'}, {'run': 'RR20261202034040', 'row_id': 'V-3', 'after': 'FAIL', 'state': '닫힘'},
                      {'run': 'RR20261202034540', 'row_id': 'V-4', 'after': 'ERROR', 'state': '열림'}):
                f.write(json.dumps(o, ensure_ascii=False) + '\n')
        hs = {}
        h = no_result_hist(td, [spec, ing], stats=hs)
        chk('결과 없던 시험 기록 = 지문 같고 끝난 시험만, 닫힌 행 제외', h == {'V-1': {'C'}})
        chk('지문 다름(옛 기록 지문 없음 포함) = 안 뺌', 'V-4' not in h and 'A' not in h.get('V-1', set()) and hs.get('fp_diff') == 2)
        chk('미완료 시험 = 안 뺌, 셈', 'E' not in h.get('V-1', set()) and hs.get('undone') == 1 and hs.get('runs') == 2 and hs.get('pairs') == 1)
        open(ing, 'w').write('v2')   # 03:31 실행 뒤 반입 검사기 수정(03:39) = 지문 다름
        chk('실행 뒤 반입 검사기 수정 = 지문 다름, 안 뺌', no_result_hist(td, [spec, ing]) == {})
        chk('지문 다름 = pick_tests 종전 목록', pick_tests([g], {}, own3, hist=no_result_hist(td, [spec, ing]))[0] == base)
        # 시험별 완료 상태(Playwright JSON 보고서)
        rp = os.path.join(td, 'r.json')
        json.dump({'suites': [{'title': '_verify.spec.ts', 'specs': [], 'suites': [{'title': 'S', 'specs': [
            {'title': 'CRUD 저장(F1)', 'tests': [{'results': [{'status': 'failed', 'duration': 1200}]}]},
            {'title': '저장 세부(F1)', 'tests': [{'results': [{'status': 'timedOut', 'duration': 300000}]}]}]}]}]}, open(rp, 'w', encoding='utf-8'), ensure_ascii=False)
        ts = test_status([rp, os.path.join(td, 'none.json')], {'CRUD 저장(F1)', '저장 세부(F1)', '월 합계(F1)'})
        chk('시험별 완료 = 끝남(failed 포함) · 시간 초과 미완료 · 보고서에 없음 미완료 · 소요',
            ts['CRUD 저장(F1)'] == {'done': True, 'status': 'failed', 'ms': 1200} and ts['저장 세부(F1)']['done'] is False and ts['저장 세부(F1)']['ms'] == 300000
            and ts['월 합계(F1)'] == {'done': False, 'status': 'notrun', 'ms': 0})
        chk('실행 시작 전 보고서 = 안 읽음(전부 미완료)', not any(v['done'] for v in test_status([rp], {'CRUD 저장(F1)'}, since=time.time() + 60).values()))
    # 20261202100407_REVIEW(SSP0014 22:11 퇴행 5행, 해소 원장 open 0 그대로): 판정필요 2행이 ERROR 로 바뀐 원장 사본 → 반환 2, 사본 해소 원장 열린 행 0 → 2
    import unverified_resolve as U
    with tempfile.TemporaryDirectory() as td:
        r0 = U.ROOT; U.ROOT = td
        try:
            mid = 'XRG0001'; vd = os.path.join(td, 'Doc', 'verify', mid); os.makedirs(vd)
            def led(rs):
                with open(os.path.join(vd, 'verify_ledger.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
                    w = csv.DictWriter(fh, fieldnames=['row_id', 'rule_id', 'source', 'target', 'result', 'evidence']); w.writeheader()
                    for k, v in rs:
                        w.writerow({'row_id': k, 'rule_id': 'F1', 'source': 'RULE_SCREEN', 'target': f'{mid} {k}', 'result': v, 'evidence': f'{k} {v}'})
            led([('V-a', '판정필요'), ('T-b', '판정필요'), ('V-c', 'PASS')])
            wl = [dict({f: '' for f in U.WL_FIELDS}, key='V-a', row_id='V-a', kind='결정', state='decided', closed_by='결정 적용', result='판정필요', tries=0),
                  dict({f: '' for f in U.WL_FIELDS}, key='V-c', row_id='V-c', kind='검사기', state='closed', closed_by='row_run', result='PASS', tries=1)]
            m0 = U.wl_write(mid, wl, {'base': '2026-12-01 22:04:31', 'created': '2026-12-01 22:04:31', 'round': 1, 'closed_seen': 2})
            before = {r['row_id']: r['result'] for r in _read(os.path.join(vd, 'verify_ledger.csv'))}
            led([('V-a', 'ERROR'), ('T-b', 'ERROR'), ('V-c', 'PASS')])   # 퇴행 확인 시험 뒤 원장
            rc = regress_record(mid, vd, before, time.time())
            m1 = json.load(open(os.path.join(vd, 'unverified_worklist.json'), encoding='utf-8'))
            wr = {w['row_id']: w for w in _read(os.path.join(vd, 'unverified_worklist.csv'))}
            rg = json.load(open(os.path.join(vd, 'regress_rows.json'), encoding='utf-8'))
            chk('퇴행 2행 = 반환 2 · 해소 원장 열린 행 0 → 2 · regress_rows.json 2행', rc == 2 and m0['open'] == 0 and m1['open'] == 2 and len(rg) == 2)
            chk('퇴행 행 = 있던 행 다시 열림, 없던 행 더함(검사기), 닫는 방법에 퇴행 확인 사유', wr['V-a']['state'] == 'open' and wr['T-b']['state'] == 'open' and wr['T-b']['kind'] == '검사기'
                and wr['V-a']['close_by'].startswith('퇴행 확인: 판정필요 → ERROR') and wr['V-c']['state'] == 'closed' and m1.get('created') == '2026-12-01 22:04:31')
            led([('V-a', 'ERROR'), ('T-b', 'ERROR'), ('V-c', 'PASS')])
            before2 = {r['row_id']: r['result'] for r in _read(os.path.join(vd, 'verify_ledger.csv'))}
            chk('퇴행 없음 = 반환 0 · 해소 원장 그대로', regress_record(mid, vd, before2, time.time()) == 0 and json.load(open(os.path.join(vd, 'unverified_worklist.json'), encoding='utf-8'))['open'] == 2)
        finally:
            U.ROOT = r0
    print('selftest', 'OK' if ok else 'FAIL'); return 0 if ok else 1


if __name__ == '__main__':
    if sys.argv[1:2] == ['--selftest']:
        sys.exit(selftest())
    if len(sys.argv) > 3 and sys.argv[2] == '--regress':
        _m = sys.argv[1].upper(); _since = sys.argv[3]
        if _since == 'auto':   # 해소 원장을 고정한 시각(이번 CheckList 측정 뒤) 이후
            try:
                _since = json.load(open(os.path.join(ROOT, 'Doc', 'verify', _m, 'unverified_worklist.json'), encoding='utf-8')).get('created') or ''
            except (OSError, ValueError):
                _since = ''
        sys.exit(regress(_m, _since or now()))
    sys.exit(main(sys.argv[1:]))
