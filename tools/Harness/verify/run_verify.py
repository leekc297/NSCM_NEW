"""화면 정합검증 한 번에 실행 — VibeManager '🔎 화면 정합검증' 이 부르는 진입점

  python tools/Harness/verify/run_verify.py <MENU_ID> [--asis <AS-IS ID>] [--skip-e2e] [--scope DB_ONLY|DB_FE]
  python tools/Harness/verify/run_verify.py <MENU_ID> --resume-docs   # 판정(judge)·추적까지 끝나고 문서 생성(exit 8)에서 멈춘 실행을 문서 단계부터 재개(E2E 재실행 없음)
  python tools/Harness/verify/run_verify.py <MENU_ID> --resume        # 끊긴 실행 이어서(환경변수 VM_RESUME=1 도 같음, 2026-11-20): 끝난 단계는 건너뛰고 끊긴 단계는 단계 사본으로 되돌린 뒤 그 단계 처음부터,
                                                                      #   E2E 단계는 같은 실행 ID 로 끝난 시험을 건너뛰고 남은 시험만. 거부 조건(인자, 소스 지문, 기한, 기록 깨짐)이면 처음부터 + 사유 출력

순서 (실패 단계에서 멈추고 exit≠0 — 미실행을 완료로 보고하지 않는다):
  0 사전 작업         prereq.py — DB 접속 · AS-IS Fact Pack(pack.ps1) · TO-BE 메타(export_tobe_meta.py) · TO-BE 인덱스(TobeFacts run.ps1)
                      · 골든 케이스(gen_golden_cases.py) · E2E plan(gen.js, 적용 없음)·스펙(gen-e2e.js)·smoke(run-e2e.cmd) 를 없거나 오래되면 선수행
                      · FE 대조표·조회조건 기준표 = MANUAL(자동 생성 금지) → Doc/verify/<ID>/prereq.json · 실행 로그(정합검증서에는 넣지 않음 — 사용자 10-28)
  1 AS-IS 사실 보강   facts_cellrules.py · facts_lockrules.py · facts_combosrc.py · facts_sortrules.py(정렬: SQL ORDER BY / 그리드·코드) → Doc/asisfacts/screens/<AS-IS>/cell_rules.csv · lock_rules.csv · edit_expect.csv · combo_src.csv
  1b 자동 기대 행     gen_expect.py(2026-11-04 W8-2) · 데이터 전제 프로필 scenario_env.py(2026-11-05 W8-5)            → Doc/verify/<ID>/auto_expect/ (원장·E2E 는 기본 손 행 ∪ 자동 행 · 2026-11-05 기본 켜짐 · VERIFY_AUTO=0 이면 손 행만)
  2 검증 항목 원장     ledger.py                                 → Doc/verify/<ID>/verify_ledger.csv
  3 동적 판정(E2E)    Playwright Doc/e2e/specs/_verify.spec.ts @verify (VERIFY_ID=<ID>) → Doc/verify/<ID>/e2e_results.json
                      FE(5173)/BE(8080) 미기동이면 exit 5(최대 2분 재시도 뒤) · 같은 화면 E2E 실행 중이면 대기 · 동시 E2E 는 verifyMaxConcurrent(기본 3) 슬롯까지(tools/E2E/runlock.js)
  4 판정              judge.py (E2E 반입 · META I1 · STATIC H5/G4 · 결함 원장 상속)
  2b 대조표 추적      syn_check.py · mapping_trace.py --to-ledger(대조표 전 행 × 검사 카탈로그 → 원장 TRACE 행)
  3' 검증 엔진(E2E)   Doc/e2e/specs/_trace.spec.ts @trace — TRACE 행 중 엔진 구현 검사(A10·X-REOPEN·K4·G6·C1·C4·D6)
  4' 추적·구현 엔진   mapping_trace.py(재계산) · impl_engine.py → work_ledger.md(작업 원장 — PASS·NA 외 전부 할 일 W1~W9)
  5 문서              make_verify_docs.py → 정합검증서 + 보완대상목록 xlsx (보완 적용은 하지 않는다 — 목록 확인 후 🛠️/🧯/🩹)
                      + make_ui_test_sheet.py → Doc/UI_TEST(SCP&SSP) 화면별 테스트 Excel(조치 필요 행 덧붙임 · SCP·SSP만 · 2026-11-16)

현재 실행 단계(2026-11-13 기준 · 아래 STAGES 와 같은 순서 — 위 목록은 초기 설명이라 뒤에 붙은 단계가 없다. 도구별 설명 = tools/Harness/README.md '도구 등록부'):
  pre    prereq.py(+ db_orphan_sessions.py --ensure-watch 보조)
  facts  facts_defcols → facts_gridcols·dyncols·cellclear·cellrules·lockrules·combosrc·combovalues·sortrules·prereq → facts_popup_meta → facts_append_tables → gen_expect → scenario_env → ledger   (15)
  static syn_check → syn_fix(차단 객체 있을 때) → sort_check → align_check → popup_args_check → popup_data_check → f10_check → DbConn/golden.py → b7_check → mapping_trace --to-ledger   (10)
  e2e    (gen_cleanup_spec — 정의 없을 때) → Playwright _verify·_trace·_snap
  eg     eg_chain.py(팝업·권한 검사기 — tier all/slow)   (1)
  diff   sqllog_calls --from-calls → gen_param_map → diff_verify → diff_ingest → asis_live_auto → tools/AsisLive/asis_live_screen.py --after-basic → asis_live_ingest   (7 · --static/--only 는 건너뜀)
  post   combo_oracle → db_orphan_sessions --kill → restore_touched → cleanup_marker → save_audit → sp_branch_check → a1_live → asis_live_rows → sp_dml_check → i18n_static → lookup_check → sort_ci_check
         → i18n_lang_check → measure_sweep → db_ref_check → display_sort_check → all_cols_check → combo_live_check → measure_by_site_check → bg_style_check → master_sweep → titleset_check
         → eg_ingest → oracle_class --check → judge → mapping_trace --to-ledger → eg_ingest → judge → mapping_trace → impl_engine → coverage   (31)
  docs   make_verify_docs → regress --harvest → checker_regress → precision   (4 · --static 은 static_gate 1)
"""
import argparse
import shutil
import time
import csv
import json
import os
import re
import subprocess
import sys
import urllib.request

try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root, harness_file as _vc_hfile; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')
_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)
def _harness_path(): return _vc_hfile() if ROOT == _ROOT0 else os.path.join(ROOT, 'tools', 'Harness', 'harness.json')  # harness.json = vibe_ctx harness_file()(개선안 20261202234725_SELF)
HERE = os.path.dirname(os.path.abspath(__file__))
E2E = os.path.join(ROOT, 'tools', 'E2E')

# 2026-11-19 오케스트라 P1: 대기 사건 기록(.vibe/orch/events.jsonl — orch_event.py). 종전 대기는 '[WAIT]'·'[INFO] … 대기 후' 문장으로만 남아 집계할 수 없었다.
#   기록 실패·모듈 없음은 검증을 멈추지 않는다.
try:
    import orch_event as _oev
except Exception:
    _oev = None


def oev(type_, **fields):
    try:
        if _oev:
            _oev.emit(type_, **fields)
    except Exception:
        pass


# 2026-11-06(사용자 지시): CheckList 진행 표시 — 전체 단계 안에서 지금 어디인지. 종전 VM 은 Playwright 'Running N tests' 만 보고 n/N 을 그려
#   한 CheckList 안의 여러 Playwright 실행(smoke 3 → 검증엔진 72 → 팝업·권한 9)이 이어지면 '73/9' 처럼 전체가 사라졌다.
#   대분류 '[단계 i/N] 이름' · 중분류 '[세부 j/M] 도구' 줄을 출력하고 VM Flow 카드가 읽는다(테스트 n/N 은 Playwright 실행마다 따로).
#   세부 수(M)는 아래 STAGES 의 예정 수 — run() 을 추가·삭제하면 여기도 고친다(어긋나면 단계 끝에 [WARN] 으로 알린다 · 판정 영향 없음).
#   사전 작업의 세부는 prereq.py 가 항목마다 '[세부 j/M]' 을 낸다(M=None). E2E 단계의 세부 = Playwright 테스트(M=0).
STAGES = [('pre', '사전 작업(DB·Fact Pack·메타·스펙·smoke)', None),
          ('facts', 'AS-IS 사실 보강·자동 기대 행·검증 원장', 20),  # +cond_plan(2026-12-02)  # +form_scen_gen(2026-11-26 R241)  # +sheet_nav_gen(2026-11-26 T662)  # +criteria_build(2026-11-20 기준 원장)  # +llm_facts(2026-11-19 AI 검토)  # 2026-11-13 점검: 실제 run() 15(로그 '실행 15 ≠ 예정 14' 29회) ·  # +facts_defcols(2026-11-12 T266)  # +facts_prereq(2026-11-09 T176) · +facts_popup_meta(2026-11-10 T178)
          ('static', '정적 검사·골든·대조표 추적', 10),
          ('e2e', 'E2E 검증엔진(@verify·@trace)', 0),
          ('eg', 'E2E 팝업·권한 검사기(eg_chain)', 1),
          ('diff', '차등 검증(AS-IS↔TO-BE 결과 비교)', 8),  # +sheet_data_cond(2026-11-26 R241)  # +asis_live_screen(2026-11-13 · 6 → 7)  # +asis_live_auto(2026-11-13)  # +asis_live_ingest(2026-11-12 · 실제 run() 4 + 1 = 5 — 종전 2 는 sqllog_calls·gen_param_map 추가 때 안 고쳐진 값) · 2026-11-06 플랜 2-4: 포착 call-proc 인자로 AS-IS SP ↔ TO-BE PROC 실행·키 기반 비교 → 원장 ASIS_DIFF 행
          ('post', '사후 검사·판정·추적', 34),  # 2026-12-02 되풀이를 뺀 34 = judge 까지 29 + 뒤 5(dedup_screen, llm_review, mapping_trace, impl_engine, coverage). 되풀이(mapping_trace, eg_ingest, judge)는 회차 시작마다 3 을 더함  # 2026-11-26 실측 48(SCP0005 J20261125_210634 3회 모두 '세부 실행 48 ≠ 예정 42')  # +dedup_screen(2026-11-20 중복 정리 G2)  # +llm_review(2026-11-19 AI 검토)  # 2026-11-18 +menu_auth_sync(SCP0111 J4) · 실측 39(SCP0096 로그 '실행 39 ≠ 예정 33' · e2e_suite_ingest 2 포함)  # +snap_expect·snap_validate(2026-11-17 SCP0111)  # +asis_live_rows(2026-11-13)  # +oracle_class --check(2026-11-06) · +db_orphan_sessions(2026-11-12 T250)
          ('docs', '문서 생성·회귀 점검', 6)]  # +make_verify_docs --plan-only(2026-11-20 문서 1회 생성)  # +llm_desc(2026-11-19 AI 검토)  # +precision.py(2026-11-06)
_PG = {'i': 0, 'j': 0, 'm': 0}


def stage(key, note='', m=None):
    """대분류 시작 줄 — '[단계 i/N] 이름 — 세부 M개 · 비고'"""
    stage_end()
    i = [s[0] for s in STAGES].index(key) + 1
    mm = STAGES[i - 1][2] if m is None else m
    _PG.update(i=i, j=0, m=mm or 0)
    _TM.update(stage=key, stage_t0=time.time())
    load_phase(key)
    print(f"\n[단계{i}/{len(STAGES)}] {STAGES[i - 1][1]}" + (f" — 세부 {mm}개" if mm else '') + (f" · {note}" if note else ''), flush=True)


def stage_end():
    if _TM['stage'] and _TM['stage_t0']:
        print(f"[시간] 단계 {_TM['stage']} 끝 · {(time.time() - _TM['stage_t0']) / 60:.1f}분", flush=True)
        _TM.setdefault('stage_wall', {})[_TM['stage']] = _TM['stage_wall'].get(_TM['stage'], 0.0) + (time.time() - _TM['stage_t0'])   # 2026-11-25 E2E 나눠 실행(작업자 프로세스)은 도구 시간에 안 잡혀 '단계 밖'으로 보였음
        _TM['stage_t0'] = 0.0
    if _PG['m'] and _PG['j'] != _PG['m']:
        print(f"[WARN] 진행 표시 — 단계 {_PG['i']} 세부 실행 {_PG['j']} ≠ 예정 {_PG['m']} (run_verify.py STAGES 예정 수 갱신 필요 · 판정 영향 없음)", flush=True)
    _PG['m'] = 0


# 2026-11-29 개선안 20261129070307_SELF(R277): 부하 기록을 E2E 단계에서 실행 전체로 넓힘(eg_chain 4748.7초 등 E2E 밖 단계는 소요만 남고 부하 값이 없었음).
#   phase 칸 = 단계 이름(_timing.csv stage 와 같음), workers 1. E2E 시험 구간은 e2e_shard 가 종전처럼 '읽기', '차례' 와 작업자 수를 적음. 간격 e2eLoadSampleSec(0 = 끔). 판정 영향 없음
_LS = {'s': None}


def load_phase(phase, workers=1):
    """부하 표본의 단계 칸. 부하 기록을 시작하지 않은 실행이면 아무것도 하지 않음"""
    if _LS['s']:
        import e2e_shard
        e2e_shard.STATE.update(phase=phase, workers=workers)


def load_start(out_dir, append, phase, **kw):
    """실행 전체 부하 기록 시작(<out_dir>/e2e/load_samples.csv). append = 앞 기록에 이어 씀. 실패 = WARN 뒤 기록 없이 계속"""
    if _LS['s']:
        return
    try:
        import e2e_shard
        e2e_shard.STATE.update(phase=phase, workers=1)
        _LS['s'] = e2e_shard.LoadSampler(out_dir, append=append, **kw).start()
    except Exception as _e:
        print(f'[WARN] 부하 기록 시작 실패({type(_e).__name__}: {str(_e)[:120]})', flush=True); _LS['s'] = None


def load_stop():
    """부하 기록 정리와 요약 줄. 정상, 오류 종료 모두 1회"""
    s, _LS['s'] = _LS['s'], None
    if s:
        try:
            return s.stop()
        except Exception as _e:
            print(f'[WARN] 부하 기록 정리 실패({type(_e).__name__})', flush=True)


def llm_on(kind):
    """AI 검토(2026-11-19) 이 종류를 켰는가 — tools/Harness/harness.json llmReview·llmReviewKinds · env LLM_REVIEW=0|1"""
    try:
        import llm_call
        return llm_call.enabled(kind)
    except Exception:
        return False


def llm_step(kind, cmd, skip=''):
    """AI 검토 도구 1개 실행(세부 1칸) — 꺼져 있거나 skip 사유가 있으면 건너뜀 표시만. 도구 실패는 체인을 멈추지 않는다(기계 판정 유지). 반환 = 실행했는가"""
    name = os.path.basename(cmd[1])
    if skip or not llm_on(kind):
        sub(name, skip or 'AI 검토 꺼짐(harness.json llmReview)')
        return False
    t_start = time.strftime('%Y-%m-%d %H:%M:%S')
    try:
        rc = run(cmd)
        if rc:
            print(f'[WARN] {name} 종료코드 {rc} — AI 검토 결과 없이 진행(기계 판정 유지)', flush=True)
    except Exception as e:
        print(f'[WARN] {name} 실행 오류({type(e).__name__}: {str(e)[:120]}) — AI 검토 결과 없이 진행', flush=True)
    llm_count(kind, name, cmd, t_start)
    return True


def llm_count(kind, name, cmd, t_start):
    """2026-11-26 R125: AI 단계 호출 건수 — Doc/verify/<ID>/llm_effect.csv 에서 이번 실행(LLM_RUN_START 이후, 이 단계 시작 이후) kind 행의 calls+cached 합.
       세부 줄로 건수를 남기고 0 이면 [WARN]. 기록 읽기 실패는 체인을 멈추지 않는다"""
    mid = str(cmd[2]) if len(cmd) > 2 else (_TM.get('mid') or '')
    since = max(os.environ.get('LLM_RUN_START') or '', t_start)
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'llm_effect.csv')
    calls = cached = rows = 0
    try:
        with open(p, encoding='utf-8-sig') as f:
            for r in csv.DictReader(f):
                if (r.get('kind') or '') != kind or (r.get('at') or '') < since:
                    continue
                rows += 1
                for k in ('calls', 'cached'):
                    try:
                        v = int(float(r.get(k) or 0))
                    except ValueError:
                        v = 0
                    if k == 'calls':
                        calls += v
                    else:
                        cached += v
    except OSError:
        pass
    n = calls + cached
    print(f"[AI 호출] {name} · {kind} 호출 {calls}건(기억 {cached}) · 효과 기록 {rows}행 · Doc/verify/{mid}/llm_effect.csv", flush=True)
    if n == 0:
        print(f"[WARN] AI {kind} 호출 0건 — {name} 가 AI 를 켠 채 실행됐지만 호출 없이 끝남" + ('' if rows else '(효과 기록 없음)') + f" · Doc/verify/{mid}/llm_effect.csv", flush=True)
    return n


def docs_once(py, mid, cmd):
    """2026-11-20 A6 문서 1회 생성: 설명 문장(AI)이 켜져 있으면 목록만 먼저(--plan-only) → 설명 문장 작성 → 문서 생성. 반환 = make_verify_docs 종료코드"""
    if llm_on('desc'):
        if run(cmd + ['--plan-only']) == 0:
            llm_step('desc', [py, os.path.join(HERE, 'llm_desc.py'), mid])
    else:
        sub('make_verify_docs.py --plan-only', 'AI 검토 꺼짐(harness.json llmReview)'); sub('llm_desc.py', 'AI 검토 꺼짐(harness.json llmReview)')
    return run(cmd)


def llm_desc_step(py, mid):
    """설명 문장 작성(llm_desc.py) — 반환 = action_summary.csv 가 바뀌었는가(문서를 한 번 더 만들 것)"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'action_summary.csv')
    sig = lambda: (os.path.getsize(p), os.path.getmtime(p)) if os.path.exists(p) else None
    s0 = sig()
    return llm_step('desc', [py, os.path.join(HERE, 'llm_desc.py'), mid]) and sig() != s0


def sub(name, skipped=''):
    """중분류 줄 — '[세부 j/M] 도구' (건너뛴 조건부 도구도 번호를 쓴다 → 분모와 실제가 맞는다)"""
    if not _PG['m']:
        return
    _PG['j'] += 1
    print(f"[세부 {_PG['j']}/{_PG['m']}] {name}" + (f" — 건너뜀({skipped})" if skipped else ''), flush=True)


def run(cmd, env=None, cwd=None):
    name = next((os.path.basename(str(c)) for c in cmd[1:] if str(c).endswith(('.py', '.js'))), os.path.basename(str(cmd[0])))
    if name == 'cli.js':  # Playwright — 어떤 스펙 묶음인지(_verify _trace / eg_popup …)
        name = 'playwright ' + ' '.join(str(c) for c in cmd[3:] if not str(c).startswith(('-', '@')) and not str(c).isdigit() and '|' not in str(c) and ',' not in str(c))[:60]
    sub(name)
    print(f"\n$ {' '.join(cmd)}", flush=True)
    for c in cmd[1:]:   # 2026-11-23 단계 지문('$' 줄의 스크립트, RS_RUN 은 아래 재개 구역에서 정의)
        c = str(c)
        if c.endswith(('.py', '.js', '.ts', '.ps1', '.cmd')):
            p = c if os.path.isabs(c) else os.path.join(cwd or ROOT, c)
            if os.path.isfile(p):
                RS_RUN['files'].add(os.path.abspath(p))
    t0 = time.time()
    # 2026-11-20 VMO R5: 자식 python 출력이 파이프에서 블록 버퍼링 → 끝난 줄도 로그에 안 찍혀 '무출력' 오인(SCP0028 diff_verify 46건 결과 미표시)
    env = dict(env if env is not None else os.environ, PYTHONUNBUFFERED='1')
    rc = subprocess.call(cmd, cwd=cwd or ROOT, env=env)
    timing_add(name, t0, rc)
    return rc


# 2026-11-06(속도 개선 ① 계측): 도구·단계별 실제 소요를 남긴다 — 개선 전후 비교의 유일한 근거(감·예측 금지 #126).
#   로그 줄 '[시간] 도구 · 시작 HH:MM:SS · N.Ns · rc' + 끝에 Doc/verify/<ID>/_timing.csv(실행마다 누적: run_at,stage,tool,start,sec,rc).
DELTA = False; DSTAGES = set()  # 2026-11-20 수정분 재점검(main 에서 설정)
# 2026-11-25 사용자(SCP0005 해소 확인 재측정 93분): checklist_run.py --settle 이 VERIFY_SETTLE=1 로 부름. 판정 영향 없는 AS-IS 실측, 처리 대상 없는 사실 검토 생략, E2E 4종 한 번만
SETTLE = False; SUITE_RAN = set()
_TM = {'mid': '', 'run_at': time.strftime('%Y-%m-%d %H:%M:%S'), 'rows': [], 'stage': 'pre', 'stage_t0': 0.0, 't0': time.time(), 'stage_wall': {}}


# 2026-12-02 사용자 승인 S6(Doc/CHECKLIST_SPEED_ROOT_20261202.md): AS-IS 런처 기본 실측(asis_live_auto.py)을 E2E 시작 때 함께 띄운다.
#   입력 확인(2026-12-02): asis_live_auto 는 AS-IS 앱·AS-IS DB 와 원장 정의 지문(asis_fp.py, verify_ledger.csv 의 row_id·rule_id·target·condition·expected)만 읽고,
#   E2E 는 원장을 읽기만 함(Doc/e2e/specs 쓰기 없음) → E2E 결과에 기대지 않음. 건너뜀 판단(asis_live_dynamic_rows)도 diff 단계와 같은 원장으로 같은 값.
#   TO-BE 호출 기록(calls)을 쓰는 diff_verify, asis_live_screen --after-basic, asis_live_ingest 와 E2E 결과를 쓰는 eg_chain 은 종전 자리. 끄기 = VERIFY_ASIS_LIVE_OVERLAP=0
#   diff 단계는 이 실행을 기다려 결과를 쓰고 같은 세부 1개로 셈. 재개(VM_RESUME)로 이 프로세스에서 띄우지 않았으면 diff 단계가 종전대로 실행
ASIS_BG = {}


def asis_bg_start(py, mid, a, only):
    if os.environ.get('VERIFY_ASIS_LIVE_OVERLAP') == '0' or a.static or SETTLE or (only and 'diff' not in DSTAGES) or rs_done('diff'):
        return
    try:
        _dyn = asis_live_dynamic_rows(mid)
    except Exception:
        _dyn = None
    if _dyn is not None and _dyn[0] + _dyn[1] == 0:
        return   # diff 단계가 같은 사유로 건너뜀을 기록
    log = os.path.join(ROOT, 'Doc', 'verify', mid, 'asis_live_auto.bg.log')
    try:
        f = open(log, 'w', encoding='utf-8')
        p = subprocess.Popen([py, os.path.join(HERE, 'asis_live_auto.py'), mid], cwd=ROOT, env=dict(os.environ, PYTHONUNBUFFERED='1'), stdout=f, stderr=subprocess.STDOUT)
        ASIS_BG.update(p=p, t0=time.time(), log=log, f=f)
        print(f'[INFO] AS-IS 런처 기본 실측(asis_live_auto.py)을 E2E 와 동시에 시작(S6) · pid {p.pid} · 출력 {os.path.relpath(log, ROOT)} · 결과는 차등 검증 단계에서 씀', flush=True)
    except Exception as e:
        print(f'[WARN] AS-IS 런처 기본 실측 동시 시작 실패({type(e).__name__}: {str(e)[:120]}) — 차등 검증 단계에서 종전대로 실행', flush=True)
        ASIS_BG.clear()


def asis_bg_join():
    """동시에 띄운 asis_live_auto 결과(rc). 띄우지 않았으면 None"""
    p = ASIS_BG.get('p')
    if not p:
        return None
    sub('asis_live_auto.py')
    t_w = time.time(); rc = p.wait(); ASIS_BG['f'].close()
    print(f"\n$ asis_live_auto.py (E2E 와 동시에 시작한 실행 · 차등 검증 단계 대기 {round(time.time() - t_w, 1)}초)", flush=True)
    try:
        print(open(ASIS_BG['log'], encoding='utf-8', errors='replace').read()[-20000:], flush=True)
    except OSError:
        pass
    timing_add('asis_live_auto.py', ASIS_BG['t0'], rc)
    ASIS_BG.clear()
    return rc


def guard_servers(where):
    """2026-11-19 사용자: 서버가 살아 있어야 하는 단계 앞에서 FE·BE 응답 확인 — 응답 없으면 기동 후 응답까지 대기(server_guard.py).
    세부 수(run → sub)에 넣지 않는다(단계 '예정 세부 수' 그대로) · 실패해도 계속(그 단계 검사가 ERROR 로 남음)"""
    rc = subprocess.call([sys.executable, os.path.join(HERE, 'server_guard.py')], cwd=ROOT)
    if rc: print(f'[WARN] {where} 앞 서버 확인 실패(rc {rc}) — 서버 미기동 상태로 진행, 이 단계 검사는 ERROR 로 남을 수 있음', flush=True)
    return rc


def preflight_open(mid, _once=None, _guard=None, _gap=None):
    """2026-11-20 A1 진입 확인 선행: 본 측정 전에 화면을 1번 열어 본다(Doc/e2e/specs/_open.spec.ts → Doc/verify/<ID>/open_check.json).
    열리지 않으면 원인별로 1번 고친 뒤 다시 본다 — 공용 파일 없음(vite 'Failed to resolve import') = screen_sync.py --deps-only · BE 응답 없음 = 서버 확인.
    그래도 안 열리면 False(측정 시작 안 함). 확인 도구 자체가 실패하면(결과 파일 없음) True(종전처럼 진행 · 본 시험이 진입 실패를 기록)
    2026-12-03 개선안 20261202141408_VISION: 화면 없음(notFound, 권한 있음)은 고칠 것 없이 같은 방법을 다시 부르지 않는다(65초 × 2 같은 결과) → 1번만 확인하고 진입 실패.
    2026-12-04 개선안 20261203042419_SELF: 화면 없음(권한 있음)이면 디스크 화면 폴더와 실행 중 Vite 화면 목록(vite_registry_gap)을 대조해 빠진 폴더를 'Vite 재시작 필요' 사유로 남김(재시작은 안 함).
    _once, _guard, _gap = 자기 시험용 가짜(호출 횟수 확인 · _gap 없이 _once 만 주면 Vite 대조 안 함)"""
    guard = _guard or guard_servers
    gap_fn = _gap or (None if _once else vite_registry_gap)
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'open_check.json'); e2e_out = os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e', 'open')
    env = dict(os.environ, VERIFY_ID=mid, VERIFY_RUN_ID=time.strftime('%Y%m%d%H%M%S'), E2E_RESULTS=e2e_out, PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(e2e_out, 'results.json'))
    def once():
        t0 = time.time()
        try:
            os.remove(p)
        except OSError:
            pass
        subprocess.call(['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', '_open', '--grep', '@open', '--workers', '1', '--retries', '0', '--reporter=list'], cwd=E2E, env=env, timeout=600)
        try:
            j = json.load(open(p, encoding='utf-8'))
        except (OSError, ValueError):
            return None
        print(f"[시간] 진입 확인 · {time.time() - t0:.1f}s · {'열림' if j.get('ok') else '열리지 않음'}", flush=True)
        return j
    if _once:
        once = _once
    guard('진입 확인')
    j = once()
    if j is None:
        print(f'[WARN] 진입 확인 결과 없음(_open.spec 실행 실패) — 종전처럼 측정 진행', flush=True); return True
    if j.get('ok'):
        return True
    def save_check(j, what):
        if not _once and os.path.exists(p):
            try:
                with open(p, 'w', encoding='utf-8') as _h:
                    json.dump(j, _h, ensure_ascii=False, indent=1)
            except OSError as e:
                print(f'[WARN] open_check.json {what} 기록 실패 {e}', flush=True)
    def add_route(j):   # 2026-12-03 개선안 20261202141409_VISION: 메뉴 경로, 화면 폴더 대조를 사유와 open_check.json 에 남김(자기 시험 가짜 호출은 파일에 쓰지 않음)
        try:
            j['route'] = open_route(mid)
        except Exception as e:
            j['route'] = {'state': '', 'error': str(e)[:200]}
        save_check(j, 'route')
        return j
    add_route(j)
    vtail = ''
    fe = j.get('feError') or ''
    if 'Failed to resolve import' in fe:
        print(f'[진입 확인] {mid}: FE 변환 오류 — {fe[:200]} → 빠진 공용 파일 받기(screen_sync.py --deps-only)', flush=True)
        subprocess.call([sys.executable, os.path.join(ROOT, 'tools', 'CommonSync', 'screen_sync.py'), mid, '--deps-only'], cwd=ROOT, timeout=600)
    elif j.get('beDown'):
        print(f'[진입 확인] {mid}: BE 응답 없음 → 서버 확인 뒤 다시', flush=True); guard('진입 확인 재시도')
    elif j.get('notFound') and j.get('authorized'):
        try:
            g = gap_fn(mid) if gap_fn else None
        except Exception as e:
            print(f'[WARN] [진입 확인] {mid}: FE 개발 서버 화면 목록 대조 실패 {str(e)[:200]}', flush=True); g = None
        if g and g.get('missing'):
            vtail = f" · FE 개발 서버 화면 목록에 없음 {', '.join(g['missing'])} (디스크 {g['disk']}, 서버 {g['server']}) → Vite 재시작 필요(server_guard.py --ports 5173)"
            print(f'[진입 확인] {mid}:{vtail[2:]}', flush=True)
            j['viteMissing'] = g
            save_check(j, 'viteMissing')
        print(f'[ERROR] [진입 실패] {mid}: {open_fail_why(j)}{vtail} · 같은 방법 재확인 안 함 — 화면 진입 실패로 처리 · CheckList 측정을 시작하지 않음(원장은 직전 판 유지) · Doc/verify/{mid}/open_check.json', flush=True)
        return False
    else:
        print(f"[진입 확인] {mid}: {open_fail_why(j)} → 1번 더 확인", flush=True)
    j = once()
    if j and j.get('ok'):
        print(f'[진입 확인] {mid}: 고친 뒤 열림 — 측정 진행', flush=True); return True
    j = add_route(j) if j else {}
    # 2026-12-02 사건 20261202_140229_R1_SSP0046: 이 줄에 [ERROR] 표식이 없어 VM 실패 사유(workbench.js FAIL_RE)가 뒤따른 미검증 분류의 '원장 없음' 줄을 집었다 → [ERROR] 를 앞에 붙임('[진입 실패]', '화면 진입 실패로 처리' 문구는 orch-watch 감지가 쓰므로 유지)
    print(f'[ERROR] [진입 실패] {mid}: {open_fail_why(j)} — 화면 진입 실패로 처리 · CheckList 측정을 시작하지 않음(원장은 직전 판 유지) · Doc/verify/{mid}/open_check.json', flush=True)
    return False


def open_fail_why(j):
    """진입 확인 결과(open_check.json) → 진입 실패 사유 1줄.
    2026-12-02 사건 20261202_140229_R1_SSP0046: authorized=true, notFound=true(화면에 404/Not Found 표시)를 '권한 안내 또는 Home 으로 돌아감'으로 적어 원인을 권한으로 오인하게 했다 → 404 를 따로 적는다"""
    if j.get('feError'):
        return 'FE 변환 오류 ' + str(j.get('feError'))[:200]
    if j.get('beDown'):
        return 'BE 응답 없음'
    if j.get('notFound') and j.get('authorized'):
        _rt = j.get('route')
        _tail = route_why(_rt) if isinstance(_rt, dict) and _rt.get('state') else '메뉴 ROUTE_PATH 와 FE 화면 폴더 index.ts, FE 개발 서버 반영 확인'
        return f"화면 없음(Not Found 표시 · 권한은 있음 · 사용자 {j.get('user', '')} · {j.get('url', '')}) · {_tail}"
    return f"권한 안내 또는 Home 으로 돌아감(사용자 {j.get('user', '')} · {j.get('url', '')})"


VITE_REG_URL = 'http://127.0.0.1:5173/src/mdi/viewRegistry.tsx'
VITE_REG_RE = re.compile(r'\.\./\.\./\.\./\.\./features/[^"?]*index\.ts')


def vite_registry_gap(mid, _disk=None, _body=None):
    """2026-12-04 개선안 20261203042419_SELF(사건 20261202_140229_R1_SSP0046): Vite 가 11-23 에 떠서 12-02 에 생긴 화면 폴더
    shipment-request-ssp0046 을 viewRegistry 목록(145)에 넣지 않아 404 가 났다(디스크 146). 재기동 뒤 146=146.
    (1) nscm-fe/features/*/src/pages/*/index.ts 디스크 목록 (2) 실행 중 Vite 의 viewRegistry.tsx 변환 응답(시간 제한 10초) 안 '../../../../features/…/index.ts' 목록.
    디스크에만 있는 폴더 → {'missing': ['<도메인>/<폴더>'], 'disk': N, 'server': M}. 응답 실패, 응답에 목록 0건이면 None(판단 안 함). 재시작은 안 함.
    mid 는 호출 위치 표시용. _disk(상대 경로 목록), _body(응답 본문) = 자기 시험용 가짜"""
    if _disk is None:
        feat = os.path.join(ROOT, 'nscm-fe', 'features')
        _disk = []
        for d in (sorted(os.listdir(feat)) if os.path.isdir(feat) else []):
            pg = os.path.join(feat, d, 'src', 'pages')
            for f in (sorted(os.listdir(pg)) if os.path.isdir(pg) else []):
                if os.path.isfile(os.path.join(pg, f, 'index.ts')):
                    _disk.append(f'features/{d}/src/pages/{f}/index.ts')
    if _body is None:
        try:
            with urllib.request.urlopen(VITE_REG_URL, timeout=10) as r:
                _body = r.read().decode('utf-8', 'replace')
        except Exception:
            return None
    srv = {m[len('../../../../'):] for m in VITE_REG_RE.findall(_body or '')}
    if not srv:
        return None
    disk = set(_disk)
    miss = sorted(disk - srv)
    return {'missing': ['/'.join(x.split('/')[1:5:3]) for x in miss], 'disk': len(disk), 'server': len(srv)}


def open_route(mid):
    """2026-12-03 개선안 20261202141409_VISION: 진입 실패 때 메뉴 경로와 FE 화면 폴더 대조(DB 조회 안 함).
    Doc/tobefacts/db/menu.csv 의 ROUTE_PATH, MNU_URL → nscm-fe/features/<도메인>/src/pages/<폴더>/index.ts.
    찾는 순서 = apps/web/src/mdi/viewRegistry.tsx findLoader 와 같음(ROUTE_PATH → MNU_URL 끝 세그먼트). URL_ALIASES 2건은 보지 않음.
    state = 'ROUTE_PATH 없음' | '폴더 없음' | '등록 일치'"""
    mp = os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'menu.csv')
    _ts = lambda f: time.strftime('%m-%d %H:%M', time.localtime(os.path.getmtime(f)))
    out = {'routePath': '', 'mnuUrl': '', 'pageIndex': '', 'indexMtime': '', 'menuCsvAt': _ts(mp) if os.path.exists(mp) else '', 'menuRow': False, 'state': ''}
    row = next((r for r in _rows_of('Doc', 'tobefacts', 'db', 'menu.csv') if (r.get('mnu_id') or '').strip().upper() == mid.upper()), None)
    if row:
        out['menuRow'] = True
        out['routePath'] = (row.get('route_path') or '').strip().strip('/')
        out['mnuUrl'] = (row.get('mnu_url') or '').strip()
    leaf = [x for x in out['mnuUrl'].split('/') if x][-1:]
    keys = [k for k in [out['routePath']] + leaf if k]
    if not keys:
        out['state'] = 'ROUTE_PATH 없음'; return out
    feat = os.path.join(ROOT, 'nscm-fe', 'features')
    for k in keys:
        if '/' in k:
            _d, _f = k.split('/')[0], k.split('/')[-1]
            hits = [os.path.join(feat, _d, 'src', 'pages', _f, 'index.ts')] if k.count('/') == 1 else []
        else:
            hits = [os.path.join(feat, _d, 'src', 'pages', k, 'index.ts') for _d in (sorted(os.listdir(feat)) if os.path.isdir(feat) else [])]
        hit = next((h for h in hits if os.path.isfile(h)), None)
        if hit:
            out['pageIndex'] = os.path.relpath(hit, ROOT).replace(os.sep, '/'); out['indexMtime'] = _ts(hit); out['state'] = '등록 일치'; return out
    out['state'] = '폴더 없음'; return out


def route_why(rt):
    """open_route 결과 → 진입 실패 사유 뒷부분 1줄"""
    at = f"menu.csv 스냅샷 {rt.get('menuCsvAt')}" if rt.get('menuCsvAt') else 'menu.csv 없음'
    if rt.get('state') == 'ROUTE_PATH 없음':
        return f"ROUTE_PATH 없음({'menu.csv 에 ROUTE_PATH, MNU_URL 빈 값' if rt.get('menuRow') else 'menu.csv 에 화면 행 없음'}, {at})"
    if rt.get('state') == '폴더 없음':
        return f"폴더 없음(ROUTE_PATH {rt.get('routePath') or '빈 값'}, MNU_URL {rt.get('mnuUrl') or '빈 값'}, nscm-fe/features/*/src/pages 에 index.ts 없음, {at})"
    return f"등록 일치(계정 메뉴 목록 또는 FE 개발 서버 반영 확인, ROUTE_PATH {rt.get('routePath') or '빈 값'}, {rt.get('pageIndex')} 수정 {rt.get('indexMtime')}, {at})"


def timing_add(name, t0, rc=''):
    sec = time.time() - t0
    _TM['rows'].append((_TM['stage'], name, time.strftime('%H:%M:%S', time.localtime(t0)), round(sec, 1), rc))
    print(f"[시간] {name} · 시작 {time.strftime('%H:%M:%S', time.localtime(t0))} · {sec:.1f}s · rc={rc}", flush=True)
    if _TM['mid']:
        timing_live_write(os.path.join(ROOT, 'Doc', 'verify', _TM['mid']))


def timing_call(name, fn, rc_of=lambda r: r):
    """2026-11-30 개선안 20261130100354_SELF: 단계 밖 시작 구간(엔진 점검, 화면 소스 받기, 진입 확인) 소요를 행으로 기록. 첫 stage() 전 행의 단계 = 'pre'. 예외는 rc 'ERROR' 로 적고 그대로 올림"""
    t0 = time.time(); rc = 'ERROR'
    try:
        r = fn(); rc = rc_of(r)
        return r
    finally:
        timing_add(name, t0, rc)


# 2026-11-27 개선안 20261127220208_REVIEW: 중지 버튼으로 프로세스가 끝나면 메모리 행(_TM['rows'])이 사라져 중지된 실행의 단계 시간이 남지 않았음
#   (11-25 SSP0005 143.3분, SCP0028 48.5분, SSP0014 23.1분). 도구가 끝날 때마다 _timing_live.json 을 덮어쓰고, 다음 실행 시작 때 남은 파일을 옮긴다.
TIMING_LIVE = '_timing_live.json'


def timing_live_write(d):
    """도구 1개가 끝날 때마다 Doc/verify/<ID>/_timing_live.json(run_at, t0, rows)을 덮어씀. 실패해도 판정 영향 없음"""
    try:
        os.makedirs(d, exist_ok=True)
        p = os.path.join(d, TIMING_LIVE); tmp = p + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump({'run_at': _TM['run_at'], 't0': _TM.get('t0'), 'last_at': time.time(), 'rows': [list(r) for r in _TM['rows']]}, f, ensure_ascii=False)
        os.replace(tmp, p)
    except OSError as e:
        print(f'[WARN] {TIMING_LIVE} 기록 실패({e}) — 판정 영향 없음', flush=True)


def timing_live_clear(d):
    try:
        os.remove(os.path.join(d, TIMING_LIVE))
    except OSError:
        pass


def timing_live_recover(d, run_at):
    """실행 시작 때 run_at 이 다른 _timing_live.json 이 남아 있으면(앞 실행이 중지됨) 그 행을 _timing.csv 에 붙이고
    run_timing.json 에 stopped true 1건(wall_min = 마지막 행 끝 - t0, stage_min 합계)을 넣은 뒤 지운다. 옮긴 행 수를 돌려줌"""
    p = os.path.join(d, TIMING_LIVE)
    try:
        j = json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        return 0
    if not isinstance(j, dict) or j.get('run_at') == run_at:
        return 0
    rows = [r for r in (j.get('rows') or []) if isinstance(r, list) and len(r) == 5]
    if rows:
        try:
            cp = os.path.join(d, '_timing.csv'); new = not os.path.exists(cp)
            with open(cp, 'a', encoding='utf-8-sig' if new else 'utf-8', newline='') as f:
                w = csv.writer(f)
                if new:
                    w.writerow(['run_at', 'stage', 'tool', 'start', 'sec', 'rc'])
                for r in rows:
                    w.writerow([j.get('run_at') or '', *r])
            tot = {}
            for st, _n, _s, sec, _rc in rows:
                tot[st] = tot.get(st, 0) + float(sec or 0)
            t0 = j.get('t0'); last_end = None
            if t0:   # 마지막 행 끝 = 행 시작 시각(HH:MM:SS, t0 날짜 기준 · 자정 넘김 보정) + sec
                base = time.localtime(t0)
                for st, _n, s, sec, _rc in rows:
                    try:
                        hh, mm, ss = (int(x) for x in str(s).split(':'))
                    except ValueError:
                        continue
                    st_ep = time.mktime((base.tm_year, base.tm_mon, base.tm_mday, hh, mm, ss, 0, 0, -1))
                    while st_ep < t0 - 60:
                        st_ep += 86400
                    e = st_ep + float(sec or 0)
                    last_end = e if last_end is None or e > last_end else last_end
            wall = round((last_end - t0) / 60, 1) if (t0 and last_end) else None
            ssum = round(sum(tot.values()) / 60, 1)
            rp = os.path.join(d, 'run_timing.json')
            try: hist = json.load(open(rp, encoding='utf-8'))
            except (OSError, ValueError): hist = []
            if not isinstance(hist, list):
                hist = []
            hist.append({'run_at': j.get('run_at') or '', 'stopped': True, 'wall_min': wall, 'stage_sum_min': ssum,
                         'unattributed_min': round(wall - ssum, 1) if wall is not None else None,
                         'stage_min': {k or '-': round(v / 60, 1) for k, v in tot.items()},
                         'top': [{'stage': r[0], 'tool': r[1], 'start': r[2], 'min': round(float(r[3] or 0) / 60, 1)} for r in sorted(rows, key=lambda x: -float(x[3] or 0))[:10]]})
            json.dump(hist[-20:], open(rp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            print(f"[시간] 중지된 앞 실행({j.get('run_at')}) 도구 행 {len(rows)}건 → _timing.csv, run_timing.json(stopped)", flush=True)
        except OSError as e:
            print(f'[WARN] 중지된 실행 시간 옮기기 실패({e}) — 판정 영향 없음', flush=True)
            return 0
    timing_live_clear(d)
    return len(rows)


def timing_gaps(rec):
    """run_timing.json 1회 기록의 귀속 빈틈(2026-11-26 개선안 20261126173842_SELF). E2E 시험이 돌았는데(e2e_tests 1건 이상) stage_min 에 e2e 단계가 없으면 1건.
    11-25 SCP0028 기록(e2e_tests 97, stage_min 에 e2e 없음, 단계 밖 37.9분)이 이 경우임"""
    out = []
    if (rec.get('e2e_tests') or 0) > 0 and 'e2e' not in (rec.get('stage_min') or {}):
        out.append(f"E2E 시험 {rec.get('e2e_tests')}건이 돌았는데 e2e 단계 행 없음(단계 밖 {rec.get('unattributed_min')}분)")
    return out


E2E_WORKER_KEYS = ('set_max', 'acct_n', 'workers_max', 'workers_avg', 'hold_n', 'hold_cpu_n', 'hold_mem_n', 'read_min', 'seq_min')


def e2e_stats_load(p):
    """e2e_shard.run 이 쓴 e2e_shard_stats.json → run_timing.json e2e_workers 칸(2026-11-27 개선안 20261127190519_VISION). 파일 없음 = None(나눠 실행 안 함)"""
    try:
        j = json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        return None
    if not isinstance(j, dict):
        return None
    return {k: j.get(k) for k in E2E_WORKER_KEYS}


def selftest():
    ok = True
    def chk(n, c):
        nonlocal ok
        print('PASS' if c else 'FAIL', n); ok &= bool(c)
    import tempfile, shutil
    _d = tempfile.mkdtemp()
    try:
        _p = os.path.join(_d, 'e2e_shard_stats.json')
        chk('e2e_workers: 통계 파일 없음 = None', e2e_stats_load(_p) is None)
        json.dump({'set_max': 10, 'acct_n': 10, 'workers_max': 3, 'workers_avg': 2.25, 'hold_n': 4, 'hold_cpu_n': 2, 'hold_mem_n': 2, 'read_min': 40.1, 'seq_min': 30.2, 'extra': 1}, open(_p, 'w', encoding='utf-8'))
        _w = e2e_stats_load(_p)
        chk('e2e_workers: 정한 칸 9개만 옮김', _w is not None and set(_w) == set(E2E_WORKER_KEYS) and _w['workers_max'] == 3 and _w['hold_mem_n'] == 2)
        # 2026-12-02 사건 20261202_140229_R1_SSP0046 실제 open_check.json 값
        _oc = {'ok': False, 'url': 'http://127.0.0.1:5173/view/SSP0046', 'authorized': True, 'notFound': True, 'beDown': False, 'feError': '', 'user': 'minyonglee1'}
        chk('진입 실패 사유: 권한 있음 + 404 = 화면 없음(권한 문구 아님)', open_fail_why(_oc).startswith('화면 없음') and '권한 안내' not in open_fail_why(_oc))
        chk('진입 실패 사유: 권한 없음 = 종전 권한 문구', open_fail_why(dict(_oc, authorized=False, notFound=False)).startswith('권한 안내 또는 Home'))
        chk('진입 실패 사유: FE 변환 오류, BE 응답 없음 우선', open_fail_why(dict(_oc, feError='x')).startswith('FE 변환 오류') and open_fail_why(dict(_oc, beDown=True)) == 'BE 응답 없음')
        # 2026-12-03 개선안 20261202141408_VISION: 화면 없음(권한 있음) = 같은 방법 재확인 안 함(once 1번) · 권한 없음 = 종전대로 1번 더(once 2번)
        def _pf(res):
            n = [0]
            def _fake():
                n[0] += 1; return dict(res)
            rc = preflight_open('SSP0046', _once=_fake, _guard=lambda w: 0)
            return rc, n[0]
        _r = _pf(_oc)
        chk('진입 확인: 화면 없음(권한 있음) = 확인 1번, 진입 실패', _r == (False, 1))
        _r = _pf(dict(_oc, authorized=False, notFound=False))
        chk('진입 확인: 권한 없음, Home 으로 돌아감 = 1번 더 확인(2번), 진입 실패', _r == (False, 2))
        _r = _pf(dict(_oc, notFound=True, authorized=False))
        chk('진입 확인: Not Found 지만 권한 없음 = 종전대로 2번', _r == (False, 2))
        # 2026-12-04 개선안 20261203042419_SELF: 디스크 146 / Vite 응답 145 = 차이 1건(shipment-request-ssp0046) · 응답 실패 = None
        _dk = [f'features/scm/src/pages/p{i:03d}/index.ts' for i in range(145)] + ['features/ssp/src/pages/shipment-request-ssp0046/index.ts']
        _bd = ''.join(f'"../../../../features/scm/src/pages/p{i:03d}/index.ts": () => import("../../../../features/scm/src/pages/p{i:03d}/index.ts?t=1"),\n' for i in range(145))
        _vg = vite_registry_gap('SSP0046', _disk=_dk, _body=_bd)
        chk('Vite 목록 대조: 디스크 146, 서버 145 = 빠진 폴더 1건', _vg == {'missing': ['ssp/shipment-request-ssp0046'], 'disk': 146, 'server': 145})
        chk('Vite 목록 대조: 응답 실패(본문 없음) = None', vite_registry_gap('SSP0046', _disk=_dk, _body='') is None)
        import contextlib, io
        _cnt = [0]
        def _fk():
            _cnt[0] += 1; return dict(_oc)
        with contextlib.redirect_stdout(io.StringIO()) as _so:
            _rc = preflight_open('SSP0046', _once=_fk, _guard=lambda w: 0, _gap=lambda m: _vg)
        chk('진입 확인: 화면 없음 + Vite 목록에 빠짐 = Vite 재시작 필요 사유, 확인 1번', _rc is False and _cnt[0] == 1 and 'Vite 재시작 필요' in _so.getvalue() and '디스크 146, 서버 145' in _so.getvalue())
    finally:
        shutil.rmtree(_d, ignore_errors=True)
    chk('11-25 SCP0028 표본(e2e_tests 97, e2e 키 없음) = 빈틈 1건', len(timing_gaps({'e2e_tests': 97, 'stage_min': {'pre': 10.2, 'post': 8.1}, 'unattributed_min': 37.9})) == 1)
    chk('e2e 키 있음 = 빈틈 0건', timing_gaps({'e2e_tests': 97, 'stage_min': {'e2e': 41.2}}) == [])
    chk('E2E 시험 0건 = 빈틈 0건', timing_gaps({'e2e_tests': 0, 'stage_min': {}}) == [])
    # 2026-11-27 개선안 20261127220208_REVIEW: 도구 끝마다 live 파일 갱신, 남은 live 파일 → stopped 1건
    _d = tempfile.mkdtemp(); _sv = (_TM['run_at'], _TM['rows'], _TM['t0'])
    try:
        _TM['run_at'] = '2026-11-25 01:00:00'; _TM['t0'] = time.mktime((2026, 11, 25, 1, 0, 0, 0, 0, -1)); _TM['rows'] = [('pre', 'a', '01:00:00', 60.0, 0)]
        timing_live_write(_d)
        _TM['rows'].append(('e2e', 'b', '01:01:00', 120.0, 0)); timing_live_write(_d)
        _j = json.load(open(os.path.join(_d, TIMING_LIVE), encoding='utf-8'))
        chk('도구 끝마다 _timing_live.json 갱신(행 2건)', _j.get('run_at') == '2026-11-25 01:00:00' and len(_j.get('rows') or []) == 2)
        _n = timing_live_recover(_d, '2026-11-27 09:00:00')
        _h = json.load(open(os.path.join(_d, 'run_timing.json'), encoding='utf-8'))
        _c = open(os.path.join(_d, '_timing.csv'), encoding='utf-8-sig').read().splitlines()
        chk('남은 live 파일 → run_timing.json stopped 1건(wall 3.0분, e2e 2.0분), csv 2행, live 삭제',
            _n == 2 and len(_h) == 1 and _h[0].get('stopped') is True and _h[0].get('wall_min') == 3.0 and _h[0]['stage_min'].get('e2e') == 2.0
            and len(_c) == 3 and not os.path.exists(os.path.join(_d, TIMING_LIVE)))
    finally:
        _TM['run_at'], _TM['rows'], _TM['t0'] = _sv
        shutil.rmtree(_d, ignore_errors=True)
    # 2026-11-29 개선안 20261129070307_SELF: 실행 전체 부하 기록. 단계가 바뀌면 phase 칸도 바뀜, 이어 쓰기, 끔, 시작 실패
    import contextlib, io
    _d = tempfile.mkdtemp(); _tm = dict(_TM); _pg = dict(_PG); _fake = lambda: {'cpu': 10.0, 'mem': 5000}
    import e2e_shard as _es
    _st = dict(_es.STATE); _lp = os.path.join(_d, 'e2e', _es.LOAD_NAME)
    _rd = lambda: list(csv.DictReader(open(_lp, encoding='utf-8-sig')))
    try:
        with contextlib.redirect_stdout(io.StringIO()) as _o:
            load_start(_d, False, 'docs', sec=1, sampler=_fake, mem_min=3072); time.sleep(0.3)
            stage('eg'); time.sleep(1.2); stage('diff', m=0); time.sleep(1.2); load_stop()
        _r = _rd(); _ph = [x['phase'] for x in _r]
        chk("부하 기록: 단계 이름이 phase 칸에 남고 작업자 1(docs → eg → diff)", _ph == sorted(_ph, key=['docs', 'eg', 'diff'].index) and set(_ph) == {'docs', 'eg', 'diff'} and {x['workers'] for x in _r} == {'1'})
        chk('부하 기록: 끝에 요약 줄, 정리 뒤 기록 없음', '[부하 기록 요약]' in _o.getvalue() and _LS['s'] is None)
        with contextlib.redirect_stdout(io.StringIO()):
            load_start(_d, True, 'post', sec=1, sampler=_fake, mem_min=3072); load_stop()
        _r2 = _rd()
        chk('부하 기록: 재개는 같은 파일에 이어 씀', len(_r2) == len(_r) + 1 and _r2[-1]['phase'] == 'post')
        with contextlib.redirect_stdout(io.StringIO()):
            load_start(os.path.join(_d, 'off'), False, 'docs', sec=0); load_stop()
        chk('부하 기록: 간격 0 = 끔(파일 없음)', not os.path.exists(os.path.join(_d, 'off')))
        with contextlib.redirect_stdout(io.StringIO()) as _o:
            load_start(_d, True, 'docs', bad=1); load_phase('eg'); load_stop()
        chk('부하 기록: 시작 실패 = WARN 뒤 계속', '[WARN] 부하 기록 시작 실패' in _o.getvalue() and _LS['s'] is None)
    finally:
        _es.STATE.clear(); _es.STATE.update(_st); _TM.clear(); _TM.update(_tm); _PG.update(_pg); shutil.rmtree(_d, ignore_errors=True)
    src = open(os.path.abspath(__file__), encoding='utf-8').read()
    # 2026-11-30 개선안 20261130100354_SELF: 시작 구간 3행 pre 단계
    global ROOT
    _d = tempfile.mkdtemp(); _tm = dict(_TM); _root = ROOT; _v = os.path.join(_d, 'Doc', 'verify', 'ZZZ0001')
    _has = lambda n: os.path.exists(os.path.join(_v, n))
    try:
        ROOT = _d
        with contextlib.redirect_stdout(io.StringIO()):
            chk0 = _TM['stage'] == 'pre'
            _TM.update(mid='', rows=[], stage='pre', stage_t0=0.0, stage_wall={})
            class _R: returncode = 0
            # 2026-12-04 개선안 20261202141410_VISION_2: 순서 = 화면 소스 받기 → 진입 확인 → 엔진 점검
            _ret = timing_call('screen_sync.py', lambda: 0); _live0 = _has(TIMING_LIVE)
            _TM['mid'] = 'ZZZ0001'
            _op = timing_call('진입 확인', lambda: True, lambda r: 0 if r else 7)
            timing_call('engine_selfcheck.py', lambda: _R, lambda r: r.returncode)
            try:
                timing_call('예외 표본', lambda: 1 / 0); _exc = False
            except ZeroDivisionError:
                _exc = True
        _rw = _TM['rows']
        chk('시작 구간 3행 pre 단계(화면 소스 받기, 진입 확인, 엔진 점검 · rc 0)', chk0 and [(r[0], r[1], r[4]) for r in _rw[:3]] == [('pre', 'screen_sync.py', 0), ('pre', '진입 확인', 0), ('pre', 'engine_selfcheck.py', 0)] and _ret == 0 and _op is True)
        chk('시작 구간: 화면ID 를 모르는 행은 메모리에만 있다가 다음 기록에 함께 씀', not _live0 and _has(TIMING_LIVE))
        chk("시작 구간: 예외는 그대로 올리고 rc 'ERROR' 행", _exc and _rw[3][4] == 'ERROR')
        with contextlib.redirect_stdout(io.StringIO()):
            timing_write()
        chk('첫 단계 전에 끝난 실행 = _timing.csv 만(run_timing.json 없음, live 삭제)', _has('_timing.csv') and not _has('run_timing.json') and not _has(TIMING_LIVE))
        with contextlib.redirect_stdout(io.StringIO()):
            _TM['stage_wall'] = {'pre': 1.0}; timing_write()
        chk('단계가 돈 실행 = run_timing.json 1건, 단계 pre 만', list(json.load(open(os.path.join(_v, 'run_timing.json'), encoding='utf-8'))[0]['stage_min']) == ['pre'])
    finally:
        ROOT = _root; _TM.clear(); _TM.update(_tm); shutil.rmtree(_d, ignore_errors=True)
    _mn = src[src.index('\ndef main():'):]
    _eg = src[src.index('\ndef engine_gate('):src.index('\ndef run_mode_keep(')]
    chk('시작 구간 3곳이 timing_call 로 기록(엔진 점검은 engine_gate 안), --resume-docs 는 docs 단계', all(_mn.count(f"timing_call('{n}'") == 1 for n in ('screen_sync.py', '진입 확인')) and _eg.count("timing_call('engine_selfcheck.py'") == 1
        and "timing_call('engine_selfcheck.py'" not in _mn and "if a.resume_docs:\n        _TM['stage'] = 'docs'" in _mn
        and "\n        _gr = engine_gate()" in _mn[_mn.find("if a.resume_docs:\n        _TM['stage'] = 'docs'"):][:400])
    # 2026-12-04 개선안 20261202141410_VISION_2: main 안 순서 = 소스 받기 → 진입 확인 → (진입 실패면 생략 행) → 엔진 점검
    _i_ss, _i_op = _mn.find("timing_call('screen_sync.py'"), _mn.find("timing_call('진입 확인'")
    _i_sk, _i_eg = _mn.find("engine_gate('진입 실패')"), _mn.find("\n    _gr = engine_gate()\n")
    chk('시작 구간 순서: 소스 받기 → 진입 확인 → 엔진 점검(진입 실패면 return 7 전에 생략 행)', -1 < _i_ss < _i_op < _i_sk < _i_eg and _mn.count('engine_gate(') == 3
        and "engine_gate('진입 실패')" in _mn[_i_op:_mn.find('return 7', _i_op)] and 'run_mode_restore(_rmf, _rm_prev)' in _mn[_i_eg:_i_eg + 300])
    chk('E2E 차례 실행도 timing_add 로 기록', "timing_add('playwright (E2E 차례 실행)'" in src and "timing_add('e2e_shard (E2E 나눠 실행)'" in src)
    # 2026-12-01 개선안 20261130215841_VISION_2: 엔진 점검 차단 = 13(종료 코드 3 과 나눔), 차단 표시 켜짐, 화면 기록은 쓰지 않음
    global GATE_BLOCKED
    _d = tempfile.mkdtemp(); _tm = dict(_TM); _root = ROOT; _gb = GATE_BLOCKED; _av = list(sys.argv); _sr = subprocess.run; _sk = os.environ.pop('VERIFY_SKIP_SELFCHECK', None)
    try:
        ROOT = _d; sys.argv = ['run_verify.py', 'ZZZ0001']; GATE_BLOCKED = False
        class _Bad: returncode = 1; stdout = '[selfcheck] full · JS_SYNTAX 0(신규 0) · GEN_SMOKE 2(신규 2)\n  [신규 실패] GEN_SMOKE: MS1 ' + 'x' * 300 + '\n  [신규 실패] GEN_SMOKE: MS2'; stderr = ''
        subprocess.run = lambda *x, **k: _Bad
        _TM.update(mid='', rows=[], stage='pre', stage_t0=0.0, stage_wall={})
        _buf = io.StringIO()
        with contextlib.redirect_stdout(_buf):
            _rc13 = engine_gate()   # 2026-12-04 개선안 20261202141410_VISION_2: 점검이 진입 확인 뒤로 옮겨져 main() 대신 점검 함수를 직접 부름
        _fl = [x for x in _buf.getvalue().splitlines() if x.startswith('[FAIL]')]
        chk('엔진 점검 차단 문구 = 검사 이름, 첫 신규 실패 160자, 건수', _fl == ['[FAIL] 엔진 점검 차단: GEN_SMOKE MS1 ' + 'x' * 156 + '(2건)'])
        chk('신규 실패 1건 = 건수 없음', gate_block_line('[selfcheck] A 1(신규 1)\n  [신규 실패] A: b', '', 1) == '[FAIL] 엔진 점검 차단: A b')
        chk('신규 실패 줄 없음 = 종료 코드와 마지막 출력 줄', gate_block_line('', 'Traceback\nKeyError: 1\n', 1) == '[FAIL] 엔진 점검 차단: 검사 이름 없음 KeyError: 1(점검 종료 코드 1)')
        chk('엔진 점검 차단 = 13, 차단 표시, 화면 기록 없음, 단계 이름 있음', _rc13 == 13 and GATE_BLOCKED and not os.path.exists(os.path.join(_d, 'Doc')) and STEP_OF_RC.get(13) == '엔진 점검 차단')
        # 2026-12-04 개선안 20261202141410_VISION_2: 진입 실패 = 엔진 점검 미호출, '엔진 점검 생략(진입 실패)' 행(rc 0)만
        GATE_BLOCKED = False; _calls = []
        subprocess.run = lambda *x, **k: (_calls.append(x), _Bad)[1]
        _TM.update(mid='', rows=[], stage='pre', stage_t0=0.0, stage_wall={})
        with contextlib.redirect_stdout(io.StringIO()):
            _rsk = engine_gate('진입 실패')
        chk('진입 실패 = 엔진 점검 미호출, 생략 행 1건(rc 0), 차단 아님', _rsk == 0 and not _calls and not GATE_BLOCKED and [(r[0], r[1], r[4]) for r in _TM['rows']] == [('pre', '엔진 점검 생략(진입 실패)', 0)])
        _pm = os.path.join(_d, 'rm.json')
        with open(_pm, 'wb') as _f:
            _f.write(b'{"mode": "full"}')
        _pv = run_mode_keep(_pm)
        with open(_pm, 'wb') as _f:
            _f.write(b'{"mode": "only"}')
        run_mode_restore(_pm, _pv); _back = open(_pm, 'rb').read()
        run_mode_restore(_pm, run_mode_keep(os.path.join(_d, 'none.json')))
        chk('엔진 점검 차단 = run_mode.json 기록 전 내용으로 되돌림, 없던 파일은 지움', _back == b'{"mode": "full"}' and not os.path.exists(_pm))
    finally:
        subprocess.run = _sr; ROOT = _root; GATE_BLOCKED = _gb; sys.argv = _av; _TM.clear(); _TM.update(_tm)
        if _sk is not None:
            os.environ['VERIFY_SKIP_SELFCHECK'] = _sk
        shutil.rmtree(_d, ignore_errors=True)
    # 2026-12-04 개선안 20261202140851_INC: 종료 코드 7 갈래. 진입 확인 실패 = 멈춘 단계 '진입 확인', 판정 실패 = 종전 '판정(judge)'(임시 폴더 result.json)
    _d = tempfile.mkdtemp(); _root = ROOT; _av = list(sys.argv); _sa = STOP_AT['step']
    try:
        ROOT = _d; sys.argv = ['run_verify.py', 'ZZZ0001']
        _rj = os.path.join(_d, 'Doc', 'verify', 'ZZZ0001', 'run_verify.result.json')
        STOP_AT['step'] = ''; write_envelope(7); _j7 = json.load(open(_rj, encoding='utf-8'))
        chk('종료 코드 7 판정 실패 = 멈춘 단계 판정(judge), 종전 why 그대로', _j7.get('why') == 'exit 7 — 멈춘 단계: 판정(judge)' and _j7.get('stop_step') == '판정(judge)' and _j7.get('state') == 'failed')
        STOP_AT['step'] = '진입 확인'; write_envelope(7); _j7 = json.load(open(_rj, encoding='utf-8'))
        chk('종료 코드 7 진입 확인 실패 = 멈춘 단계 진입 확인(판정 아님)', _j7.get('why') == 'exit 7 — 멈춘 단계: 진입 확인' and _j7.get('stop_step') == '진입 확인' and _j7.get('state') == 'failed')
        STOP_AT['step'] = ''; write_envelope(13); _j7 = json.load(open(_rj, encoding='utf-8'))
        chk('다른 종료 코드(13) = 종료 코드 표 단계', _j7.get('stop_step') == '엔진 점검 차단')
    finally:
        ROOT = _root; sys.argv = _av; STOP_AT['step'] = _sa
        shutil.rmtree(_d, ignore_errors=True)
    _mn = open(os.path.abspath(__file__), encoding='utf-8').read()
    chk("진입 확인 실패 return 7 직전에 STOP_AT '진입 확인' 기록(1곳)", _mn.count("lambda r: 0 if r else 7):\n                STOP_AT['step'] = '진입 확인'") == 1)
    # 2026-12-01 개선안 20261130161443_SELF_2(R310): AS-IS 연결 순서, 대응표와 사내 메뉴 명칭 대조
    chk('AS-IS 연결: SYS0016 = SCM0010(사용자가 정한 연결)', asis_of('SYS0016') == 'SCM0010')
    _first = {}
    for _r in _rows_of('tools', 'Harness', 'rules', 'map_screen.csv'):
        _first.setdefault((_r.get('tobe_id') or '').upper(), _r['asis_id'].upper())
    _bad = [k for k, v in _first.items() if not _split_asis(k) and asis_of(k) != v]
    chk(f'AS-IS 연결: 사용자가 정한 연결이 없는 화면은 map_screen 첫 행과 같음({len(_first)}화면)', _first and not _bad)
    chk('AS-IS 연결: 대응표에 없는 화면 = 같은 ID', asis_of('ZZZ9999') == 'ZZZ9999')
    _d = tempfile.mkdtemp(); _root = ROOT; _gw = list(GATE_WARN)
    try:
        ROOT = _d
        def _put(rel, *rows):
            _f = os.path.join(_d, *rel.split('/')); os.makedirs(os.path.dirname(_f), exist_ok=True)
            with open(_f, 'w', encoding='utf-8-sig', newline='') as _h:
                csv.writer(_h).writerows(rows)
        _put('tools/Harness/rules/map_screen.csv', ['asis_id', 'tobe_id', 'title'], ['BASE', 'ZZZ0001', 'Code'], ['OLD1', 'ZZZ0009', 'Notice Setup'], ['AAA0002', 'ZZZ0002', 'Batch  log'], ['AAA0003', 'ZZZ0003', 'Old Name'], ['AAA0004', 'ZZZ0004', 'No Menu'])
        _put('tools/Harness/rules/ui_design_split.csv', ['id', 'asis_id'], ['ZZZ0002', ''], ['ZZZ0001', 'old1'])
        chk('메뉴 원장 없음 = 확인 필요', '없음' in screen_map_issue('ZZZ0002', 'AAA0002'))
        _put('Doc/tobefacts/db/menu.csv', ['mnu_id', 'mnu_desc'], ['ZZZ0001', 'Notice Setup'], ['ZZZ0002', 'Batch Log'], ['ZZZ0003', 'New Name'], ['ZZZ0005', 'New Screen'])
        chk('연결 순서: split 우선, 빈 split 은 대응표', asis_of('ZZZ0001') == 'OLD1' and asis_of('ZZZ0002') == 'AAA0002')
        chk('명칭 일치(사용자가 정한 연결, 띄어쓰기와 대소문자 차이, 대응표 행 없음) = 확인 없음', not any(screen_map_issue(i, asis_of(i)) for i in ('ZZZ0001', 'ZZZ0002', 'ZZZ0005')))
        with contextlib.redirect_stdout(io.StringIO()) as _o:
            screen_map_check('ZZZ0003', 'AAA0003'); screen_map_check('ZZZ0004', 'AAA0004')
        _cf = os.path.join(_d, 'Doc', 'verify', 'ZZZ0003', 'screen_map_check.csv')
        chk('명칭 다름, 메뉴 없음 = [확인 필요] 2줄, 확인 목록, 경고 2건', _o.getvalue().count('[확인 필요]') == 2 and os.path.exists(_cf) and len(GATE_WARN) - len(_gw) == 2)
        _put('Doc/tobefacts/db/menu.csv', ['mnu_id', 'mnu_desc'], ['ZZZ0003', 'Old Name'])
        screen_map_check('ZZZ0003', 'AAA0003')
        chk('명칭이 맞으면 지난 확인 목록 삭제', not os.path.exists(_cf))
        # 2026-12-03 개선안 20261202141409_VISION: 진입 실패(화면 없음) 사유 = 메뉴 경로, 화면 폴더 대조 3갈래(임시 menu.csv, 임시 페이지 폴더)
        _put('Doc/tobefacts/db/menu.csv', ['mnu_id', 'mnu_url', 'route_path'], ['ZZZ0001', 'zz-one', 'demand/zz-one'], ['ZZZ0002', 'x/zz-two', ''], ['ZZZ0003', 'zz-three', 'demand/zz-three'], ['ZZZ0004', '', ''])
        _put('nscm-fe/features/demand/src/pages/zz-one/index.ts', ['export {};'])
        _put('nscm-fe/features/supply/src/pages/zz-two/index.ts', ['export {};'])
        _nf = {'ok': False, 'url': 'u', 'authorized': True, 'notFound': True, 'beDown': False, 'feError': '', 'user': 'tester'}
        _why = lambda i: open_fail_why(dict(_nf, route=open_route(i)))
        _r1, _r2 = open_route('zzz0001'), open_route('ZZZ0002')
        chk('화면 경로: ROUTE_PATH 와 폴더 있음 = 등록 일치, index.ts 경로, 수정 시각, menu.csv 시각',
            _r1['state'] == '등록 일치' and _r1['pageIndex'] == 'nscm-fe/features/demand/src/pages/zz-one/index.ts' and _r1['indexMtime'] and _r1['menuCsvAt']
            and _why('ZZZ0001').startswith('화면 없음') and '등록 일치(계정 메뉴 목록 또는 FE 개발 서버 반영 확인' in _why('ZZZ0001'))
        chk('화면 경로: ROUTE_PATH 빈 값 = MNU_URL 끝 세그먼트로 다른 도메인 폴더 찾음', _r2['state'] == '등록 일치' and '/supply/' in _r2['pageIndex'])
        chk('화면 경로: 폴더 없음', open_route('ZZZ0003')['state'] == '폴더 없음' and '폴더 없음(ROUTE_PATH demand/zz-three' in _why('ZZZ0003'))
        chk('화면 경로: ROUTE_PATH, MNU_URL 빈 값 또는 행 없음 = ROUTE_PATH 없음',
            'ROUTE_PATH 없음(menu.csv 에 ROUTE_PATH, MNU_URL 빈 값' in _why('ZZZ0004') and 'ROUTE_PATH 없음(menu.csv 에 화면 행 없음' in _why('ZZZ0009'))
        chk('화면 경로: route 항목 없는 지난 결과 = 종전 문구', 'FE 개발 서버 반영 확인' in open_fail_why(_nf) and '등록 일치' not in open_fail_why(_nf))
    finally:
        ROOT = _root; GATE_WARN[:] = _gw; shutil.rmtree(_d, ignore_errors=True)
    # 2026-12-02 개선안 20261201072653_INC: 부하 입장 순서(임시 폴더, 가짜 시계, 이벤트 기록 없음)
    import types
    _g = globals(); _d = tempfile.mkdtemp(); _root = ROOT; _gl = {k: _g[k] for k in ('time', 'load_now', '_alive', 'oev', 'run')}; _e2 = os.path.join(_d, 'Doc', 'e2e'); os.makedirs(_e2)
    _T = lambda h, m, s: 1796076000.0 + h * 3600 + m * 60 + s
    _A, _B = _T(7, 6, 49), _T(7, 17, 13)
    _cl = {'t': 0.0, 'load': (30.0, 3317), 'hook': None, 'n': 0}
    class _Stop(Exception): pass
    def _slp(s):
        _cl['t'] += s
        if s >= 30:
            _cl['n'] += 1
            if _cl['hook']:
                _cl['hook']()
            if _cl['n'] > 8:
                raise _Stop()
    _lk = lambda kind, k, **v: json.dump(dict({'pid': 111}, **v), open(os.path.join(_e2, f'_run.{kind}.{k}.lock'), 'w', encoding='utf-8'))
    _wl = lambda k: os.path.join(_e2, f'_run.admitwait.{k}.lock')
    def _fresh(t, load=(30.0, 3317)):
        for f in os.listdir(_e2):
            os.remove(os.path.join(_e2, f))
        _cl.update(t=t, load=load, hook=None, n=0)
        for k in ('SCP0028', 'SSP0014', 'SSP0005'):
            _lk('verify', k)
    def _go(k, **cfg):
        with contextlib.redirect_stdout(io.StringIO()) as o:
            try:
                r = admit_by_load(k, cfg)
            except _Stop:
                r = 'stop'
        return r, o.getvalue()
    def _stop():
        raise _Stop()
    try:
        ROOT = _d; _rn = []
        _g.update(time=types.SimpleNamespace(time=lambda: _cl['t'], sleep=_slp), load_now=lambda: _cl['load'], _alive=lambda p: p in (111, os.getpid()),
                  oev=lambda *x, **k: None, run=lambda *x, **k: _rn.append(1) or 0)
        # 1) 11-30 사건 순서
        _fresh(_B); _lk('admitwait', 'SCP0028', since=_A, at=_B); _sn = []
        def _h(): _sn.append(json.load(open(_wl('SSP0014'), encoding='utf-8'))); _stop()
        _cl['hook'] = _h; _r, _o = _go('SSP0014')
        chk('입장 1: 여유 메모리 3317MB 에서 SSP0014 양보, 사유에 SCP0028', _r == 'stop' and '먼저 기다린 화면(SCP0028)' in _o)
        chk('입장 1: 첫 대기 표식 pid, since(07:17:13), at', _sn and _sn[0] == {'pid': os.getpid(), 'since': _B, 'at': _B})
        chk('입장 4: 오류로 끝나면 표식 없음', not os.path.exists(_wl('SSP0014')))
        _fresh(_A, (30.0, 2591)); _sn = []
        def _h():
            _sn.append(json.load(open(_wl('SCP0028'), encoding='utf-8')))
            if len(_sn) == 2:
                _cl.update(t=_T(7, 18, 19), load=(30.0, 3317)); _lk('admitwait', 'SSP0014', since=_B, at=_cl['t'])
        _cl['hook'] = _h; _r, _o = _go('SCP0028')
        chk('입장 1: SCP0028 입장, 실행 중 = SSP0005 만', _r is True and '실행 중 1개(SSP0005)' in _o)
        chk('입장 1: since 는 그대로, at 은 30초마다 갱신', [(x['since'], x['at'] - _A) for x in _sn] == [(_A, 0.0), (_A, 30.0)])
        chk('입장 4: 입장하면 표식 없음', not os.path.exists(_wl('SCP0028')))
        # 2) 대기 표식만 있는 화면 2개, 실행 중 0개
        def _two():
            _fresh(_B, (99.0, 100)); os.remove(os.path.join(_e2, '_run.verify.SSP0005.lock')); _cl['hook'] = _stop
            _lk('admitwait', 'SCP0028', since=_A, at=_B); _lk('admitwait', 'SSP0014', since=_B, at=_B)
        _two(); _r1, _o1 = _go('SSP0014'); _two()
        os.remove(_wl('SCP0028')); _sn = []
        def _h(): _lk('admitwait', 'SSP0014', since=_B + 5, at=_cl['t']); _sn.append(1)
        # SCP0028 도 첫 대기를 거치게 입장 잠금을 20초 잡아 둠
        json.dump({'pid': 111, 'id': 'ZZZ0001', 'until': _B + 20}, open(os.path.join(_e2, '_run.admit.lock'), 'w', encoding='utf-8'))
        _cl['hook'] = _h; _r2, _o2 = _go('SCP0028')
        chk('입장 2: 대기 화면 2개, 실행 중 0개 = 먼저 기다린 SCP0028 입장, SSP0014 양보', _r1 == 'stop' and '먼저 기다린 화면(SCP0028)' in _o1 and _r2 is True and _sn == [1] and '다른 E2E 없음' in _o2)
        # 3) 죽은 주인, 90초 넘은 표식
        _fresh(_B); _lk('admitwait', 'SCP0028', pid=999, since=_A, at=_B); _lk('admitwait', 'SSP0005', since=_A, at=_B - 91)
        _r, _o = _go('SSP0014')
        chk('입장 3: 죽은 PID, 91초 멈춘 표식 무시(양보 없음, 실행 중 2개로 셈)', _r is True and '실행 중 2개' in _o)
        _fresh(_B); _lk('admitwait', 'SSP0005', since=_A, at=_B - 90); _cl['hook'] = _stop; _r, _o = _go('SSP0014')
        chk('입장 3: 90초 표식은 유효', _r == 'stop' and '먼저 기다린 화면(SSP0005)' in _o)
        # 4) 포기
        _fresh(_B, (99.0, 100)); _sn = []; _cl['hook'] = lambda: _sn.append(os.path.exists(_wl('SSP0014'))); _r, _o = _go('SSP0014', verifyLoadWaitMaxMin=1)
        chk('입장 4: 포기하면 표식 없음(기다리는 동안은 있음)', isinstance(_r, str) and _r.startswith('1분 대기') and _sn == [True, True] and not os.path.exists(_wl('SSP0014')))
        # 5) 측정 실패
        _fresh(_B, (None, None)); os.remove(os.path.join(_e2, '_run.verify.SCP0028.lock')); _r1, _o1 = _go('SSP0014')
        _fresh(_B, (None, None)); _cl['hook'] = _stop; _r2, _o2 = _go('SSP0014')
        chk('입장 5: 부하 측정 실패 = 실행 중 1개 입장, 2개 대기', _r1 is True and '1개 이하라 입장' in _o1 and _r2 == 'stop' and '측정 복구까지 대기' in _o2)
        # 7) 개선안 20261201204534_INC: 부하 측정이 4초 걸려도 sec_wait = wait.start 부터 wait.end 까지의 초
        def _slow():
            _cl['t'] += 4
            return _cl['load']
        _ev = []
        _g.update(load_now=_slow, oev=lambda t, **k: _ev.append((t, _cl['t'], k.get('sec_wait'), k.get('gave_up'))))
        _fresh(_B, (99.0, 100))
        def _h():
            if _cl['n'] == 3:
                _cl['load'] = (30.0, 3317)
        _cl['hook'] = _h; _r, _o = _go('SSP0014')
        chk('입장 7: 측정 지연 4초, 입장 = sec_wait 는 경과 102초', _r is True and [x[0] for x in _ev] == ['wait.start', 'wait.end'] and _ev[1][1] - _ev[0][1] == _ev[1][2] == 102 and _ev[1][3] is False and '1분 42초 대기 후' in _o)
        _ev.clear(); _fresh(_B, (99.0, 100)); _r, _o = _go('SSP0014', verifyLoadWaitMaxMin=1)
        chk('입장 7: 측정 지연 4초, 포기(최대 1분) = sec_wait 는 경과 68초', isinstance(_r, str) and [x[0] for x in _ev] == ['wait.start', 'wait.end'] and _ev[1][1] - _ev[0][1] == _ev[1][2] == 68 and _ev[1][3] is True)
        # 8) 개선안 20261201204533_INC: 대기 사유가 바뀌면 wait.update(마지막 사유), 같은 사유면 남기지 않음
        _ev8 = []
        _g.update(load_now=lambda: _cl['load'], oev=lambda t, **k: _ev8.append((t, k.get('why'))))
        _fresh(_B, (99.0, 2019))
        def _h8():
            if _cl['n'] == 2:
                _cl['load'] = (99.0, 1012)
            elif _cl['n'] == 4:
                _cl['load'] = (30.0, 3317)
        _cl['hook'] = _h8; _r, _o = _go('SSP0014')
        _t8 = [x[0] for x in _ev8]
        chk('입장 8: 사유 바뀜 = wait.start(첫 사유) 뒤 wait.update 1번(마지막 사유), 입장 wait.end', _r is True and _t8 == ['wait.start', 'wait.update', 'wait.end'] and '2019MB' in _ev8[0][1] and '1012MB' in _ev8[1][1])
        _g.update(load_now=lambda: _cl['load'], oev=lambda *x, **k: None)
        # 9) 개선안 20261202081840_SELF: 주인이 내용을 쓰기 전에 중단돼 남은 빈 _run.admit.lock
        _al = os.path.join(_e2, '_run.admit.lock')
        def _empty(age):
            open(_al, 'w').close(); os.utime(_al, (_cl['t'] - age, _cl['t'] - age))
        _fresh(_B); _empty(121); _r, _o = _go('SSP0014')
        chk('입장 9: 만든 지 121초 지난 빈 입장 잠금 = 지우고 입장', _r is True and '내용 없는 입장 잠금' in _o and '실행 중' in _o)
        _fresh(_B); _empty(10); _cl['hook'] = _stop; _r, _o = _go('SSP0014')
        chk('입장 9: 만든 지 10초 지난 빈 입장 잠금 = 유지하고 대기', _r == 'stop' and '다른 화면이 입장 중' in _o and '내용 없는 입장 잠금' not in _o and os.path.exists(_al) and os.path.getsize(_al) == 0)
        # 6) lang_retry 는 입장 대기 표식을 보지 않음
        json.dump({'ko': {'why': 'T200'}}, open(os.path.join(_d, 'lang_texts.json'), 'w', encoding='utf-8'))
        def _lang():
            with contextlib.redirect_stdout(io.StringIO()) as o:
                lang_retry('SSP0014', {}, _d, {'langRetryMaxMin': 0})
            return o.getvalue()
        _fresh(_B); _l0 = _lang(); _lk('admitwait', 'SCP0028', since=_A, at=_B); _lk('admitwait', 'SSP0005', since=_A, at=_B); _l1 = _lang()
        chk('입장 6: lang_retry busy 결과는 입장 대기 표식 유무와 무관', _l0 == _l1 and '재실행 못 함' in _l1 and 'SCP0028' in _l1 and 'SSP0005' in _l1 and not _rn)
        _lk('langwait', 'SCP0028'); _lk('langwait', 'SSP0005'); _lang()
        chk('입장 6: 언어 전환 대기 표식이 있으면 종전처럼 I2 재실행', _rn == [1])
    finally:
        ROOT = _root; _g.update(_gl); shutil.rmtree(_d, ignore_errors=True)
    # 2026-12-10 개선안 20261202083153_SELF: 시험 데이터 구간, 잠금, 슬롯 대기 sec_wait = wait.start 부터 wait.end 까지의 초(잠금 확인 1번에 7초 지연)
    _d = tempfile.mkdtemp(); _gl = {k: _g[k] for k in ('time', 'oev', 'subprocess', '_pid_alive', '_proc_chain')}
    _T0 = 1796076000.0; _wc = {'t': _T0, 'n': 0, 'free': 0, 'rel': 0}; _wev = []
    def _wslp(s): _wc['t'] += s
    def _wrun(args, **k):
        _wc['t'] += 7
        if args[2] == 'release':
            _wc['rel'] += 1; return types.SimpleNamespace(returncode=0, stderr='')
        _wc['n'] += 1
        return types.SimpleNamespace(returncode=0 if _wc['n'] > _wc['free'] else 1, stderr='다른 실행이 잡음')
    _dfp = os.path.join(_d, 'Doc', 'e2e', '_run.dbwin.ZZZ0001.lock')
    def _walive(p):
        _wc['t'] += 7; _wc['n'] += 1
        if _wc['n'] > _wc['free']:
            os.remove(_dfp)
        return True
    def _wgo(free, fn, *a):
        _wc.update(t=_T0, n=0, free=free, rel=0); _wev.clear()
        with contextlib.redirect_stdout(io.StringIO()) as o:
            r = fn(*a)
        return r, o.getvalue()
    def _wsec(exp, gave):
        return ([x[0] for x in _wev] == ['wait.start', 'wait.end'] and _wev[1][1] - _wev[0][1] == _wev[1][2] == exp and _wev[1][3] is gave)
    try:
        ROOT = _d; os.makedirs(os.path.dirname(_dfp))
        _g.update(time=types.SimpleNamespace(time=lambda: _wc['t'], sleep=_wslp, strftime=time.strftime), oev=lambda t, **k: _wev.append((t, _wc['t'], k.get('sec_wait'), k.get('gave_up'))),
                  subprocess=types.SimpleNamespace(run=_wrun), _pid_alive=_walive, _proc_chain=lambda: (0, '', ''))
        json.dump({'pid': 111}, open(_dfp, 'w', encoding='utf-8')); _r, _o = _wgo(3, dbwin_acquire, 'ZZZ0001')
        _DBWIN.pop('fp', None); os.remove(_dfp)
        chk('대기 초 1: 시험 데이터 구간 확인 7초 지연, 획득 = sec_wait 경과 141초(종전 120)', _r is True and _wsec(141, False) and '2분 21초 대기 후' in _o)
        json.dump({'pid': 111}, open(_dfp, 'w', encoding='utf-8')); _r, _o = _wgo(99, dbwin_acquire, 'ZZZ0001', 1)
        chk('대기 초 1: 시험 데이터 구간 포기(최대 1분) = sec_wait 경과 74초(종전 60)', _r is False and _wsec(74, True))
        _r, _o = _wgo(3, verify_lock_acquire, 'ZZZ0001')
        chk('대기 초 2: 화면 잠금 확인 7초 지연, 획득 = sec_wait 경과 111초(종전 90)', _r is True and _wsec(111, False) and '1분 대기 후' in _o)
        _r, _o = _wgo(99, verify_lock_acquire, 'ZZZ0001', 60)
        chk('대기 초 2: 화면 잠금 포기(최대 60초) = sec_wait 경과 74초(종전 60)', _r is False and _wsec(74, True))
        _r, _o = _wgo(0, verify_lock_acquire, 'ZZZ0001')
        chk('대기 초 2: 바로 잡으면 대기 이벤트 없음', _r is True and not _wev and '잠금 획득' not in _o)
        _r, _o = _wgo(5, verify_slot_acquire, 'ZZZ0001', 2)
        chk('대기 초 3: 슬롯 2개 확인 7초씩 지연, 슬롯 1 획득 = sec_wait 경과 88초(종전 60)', _r == 1 and _wsec(88, False) and '슬롯 1 획득 — 1분 대기 후' in _o)
        _r, _o = _wgo(99, verify_slot_acquire, 'ZZZ0001', 2, 60)
        chk('대기 초 3: 슬롯 포기(최대 60초) = sec_wait 경과 88초(종전 60), verify 잠금 풀기 1번', _r is None and _wsec(88, True) and _wc['rel'] == 1)
        _r, _o = _wgo(1, verify_slot_acquire, 'ZZZ0001', 3)
        chk('대기 초 3: 바로 잡으면 대기 이벤트 없음, 사용 문구', _r == 1 and not _wev and '슬롯 1/3 사용' in _o)
    finally:
        ROOT = _root; _g.update(_gl); _DBWIN.pop('fp', None); shutil.rmtree(_d, ignore_errors=True)
    print('selftest','OK' if ok else 'FAIL'); return 0 if ok else 1


def timing_write():
    """실행 끝(정상·오류 모두)에 1회 — 화면 폴더 _timing.csv 에 이번 실행 행을 덧붙이고 단계 합계를 찍는다."""
    if not _TM['mid'] or not _TM['rows']:
        return
    try:
        d = os.path.join(ROOT, 'Doc', 'verify', _TM['mid'])
        os.makedirs(d, exist_ok=True)
        p = os.path.join(d, '_timing.csv')
        new = not os.path.exists(p)
        with open(p, 'a', encoding='utf-8-sig' if new else 'utf-8', newline='') as f:
            w = csv.writer(f)
            if new:
                w.writerow(['run_at', 'stage', 'tool', 'start', 'sec', 'rc'])
            for r in _TM['rows']:
                w.writerow([_TM['run_at'], *r])
        tot = {}
        for st, _n, _s, sec, _rc in _TM['rows']:
            tot[st] = tot.get(st, 0) + sec
        if not _TM.get('stage_wall'):   # 2026-11-30 개선안 20261130100354_SELF: 첫 단계 전에 끝난 실행(잠금 대기, 진입 불가)은 종전처럼 run_timing.json 에 넣지 않음(orch-vision.js 가 측정 1회로 셈). _timing.csv 행만 남김
            print(f"[시간] 첫 단계 전에 끝남 · 시작 구간 {sum(tot.values()) / 60:.1f}분 → {os.path.relpath(p, ROOT)}", flush=True)
            timing_live_clear(d)
            return
        # 2026-11-20 E2 구간별 소요표(속도 개선 비교용): 실제 경과(시작~끝)와 단계별 도구 시간 합, 오래 걸린 도구 10개 → run_timing.json(최근 20회)
        try:
            _rp = os.path.join(d, 'run_timing.json'); _hist = []
            try: _hist = json.load(open(_rp, encoding='utf-8'))
            except (OSError, ValueError): _hist = []
            _wall = round((time.time() - _TM.get('t0', time.time())) / 60, 1) if _TM.get('t0') else None
            # 2026-11-21 VMO VISION_4: 단계 밖 시간(wall - 단계 도구 합)과 이번 실행의 E2E 시험 수(_test_timing.jsonl 중 실행 시작 뒤 at 행)
            _sum = round(sum(tot.values()) / 60, 1)
            _un = round(_wall - _sum, 1) if _wall is not None else None
            _t0iso = time.strftime('%Y-%m-%dT%H:%M:%S', time.gmtime(_TM['t0'])) if _TM.get('t0') else ''
            _nt = 0; _nr = 0
            try:
                with open(os.path.join(d, '_test_timing.jsonl'), encoding='utf-8') as _tf:
                    for _ln in _tf:
                        try: _o = json.loads(_ln)
                        except ValueError: continue
                        if str(_o.get('at') or '') >= _t0iso:
                            _nt += 1; _nr += 1 if _o.get('retry') else 0
            except OSError:
                pass
            _hist.append({'run_at': _TM['run_at'], 'wall_min': _wall, 'stage_sum_min': _sum, 'unattributed_min': _un, 'e2e_tests': _nt, 'e2e_retries': _nr,
                          'stage_min': {k or '-': round(v / 60, 1) for k, v in tot.items()},
                          'top': [{'stage': r[0], 'tool': r[1], 'start': r[2], 'min': round(r[3] / 60, 1)} for r in sorted(_TM['rows'], key=lambda x: -x[3])[:10]]})
            if _TM.get('e2e_workers'):   # 2026-11-27 개선안 20261127190519_VISION: E2E 나눠 실행 작업자 수, 부하 조절 유지 횟수(e2e_shard_stats.json)
                _hist[-1]['e2e_workers'] = _TM['e2e_workers']
            _gp = timing_gaps(_hist[-1])   # 2026-11-26 개선안 20261126173842_SELF: 귀속 빈틈을 기록하고 알림
            if _gp:
                _hist[-1]['gaps'] = _gp
                print('[WARN] 시간 기록 빈틈: ' + ' · '.join(_gp), flush=True)
            json.dump(_hist[-20:], open(_rp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        except Exception as _e:
            print(f'[WARN] run_timing.json 기록 실패({_e})', flush=True)
        print('[시간] 단계별 도구 시간 합 — ' + ' · '.join(f"{k or '-'} {v / 60:.1f}분" for k, v in tot.items())
              + f" · 전체 {sum(tot.values()) / 60:.1f}분 → {os.path.relpath(p, ROOT)}", flush=True)
        timing_live_clear(d)   # 2026-11-27 개선안 20261127220208_REVIEW: 정상 기록 뒤 live 파일 삭제
        _w = round((time.time() - _TM['t0']) / 60, 1) if _TM.get('t0') else None
        if _w is not None:
            _sw = _TM.get('stage_wall') or {}
            if _sw:
                print('[시간] 단계별 실제 경과 — ' + ' · '.join(f'{k} {v / 60:.1f}분' for k, v in _sw.items()) + f' · 합 {sum(_sw.values()) / 60:.1f}분', flush=True)
            print(f"[시간] 실제 경과 {_w:.1f}분 · 단계 밖(기록 없음) {_w - (sum(_sw.values()) if _sw else sum(tot.values())) / 60:.1f}분", flush=True)
    except OSError as e:
        print(f"[WARN] 시간 기록 실패({e}) — 판정 영향 없음", flush=True)


def _rows_of(*rel):
    p = os.path.join(ROOT, *rel)
    if not os.path.exists(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def _split_asis(mid):
    """사용자가 정한 연결(ui_design_split.csv asis_id). 없으면 ''"""
    return next(((r.get('asis_id') or '').strip().upper() for r in _rows_of('tools', 'Harness', 'rules', 'ui_design_split.csv')
                 if (r.get('id') or '').strip().upper() == mid and (r.get('asis_id') or '').strip()), '')


def asis_of(mid):
    """TO-BE 화면 ID → AS-IS 화면 ID. 순서: ui_design_split.csv asis_id, map_screen.csv, 같은 ID
    2026-12-01 개선안 20261130161443_SELF_2(R310): SYS0016 은 map_screen 첫 행이 GSCM_BASECODE 라 사용자가 정한 SCM0010 을 먼저 씀"""
    sp = _split_asis(mid)
    if sp:
        return sp
    for r in _rows_of('tools', 'Harness', 'rules', 'map_screen.csv'):
        if (r.get('tobe_id') or '').upper() == mid:
            return r['asis_id'].upper()
    return mid


def screen_map_issue(mid, asis):
    """화면 대응표 명칭과 사내 메뉴 명칭 대조(R310). 어긋나면 확인할 내용 1줄, 아니면 ''. 대응표에 행이 없으면 명칭은 비교하지 않음"""
    menu = _rows_of('Doc', 'tobefacts', 'db', 'menu.csv')
    if not menu:
        return '사내 메뉴 원장(Doc/tobefacts/db/menu.csv) 없음. 대응표 명칭 미확인'
    m = next((r for r in menu if (r.get('mnu_id') or '').upper() == mid), None)
    if m is None:
        return f'사내 메뉴에 {mid} 없음(AS-IS 연결 {asis})'
    # 사용자가 정한 연결은 AS-IS ID 가 같은 행, 나머지는 asis_of 가 고른 행의 명칭
    key = 'asis_id' if _split_asis(mid) else 'tobe_id'
    val = asis if key == 'asis_id' else mid
    row = next((r for r in _rows_of('tools', 'Harness', 'rules', 'map_screen.csv') if (r.get(key) or '').upper() == val), None)
    title = ((row or {}).get('title') or '').strip(); name = (m.get('mnu_desc') or '').strip()
    norm = lambda s: re.sub(r'[\W_]+', '', s).lower()
    if title and norm(title) != norm(name):
        return f'{mid} 명칭이 다름: 대응표 {title}, 사내 메뉴 {name}(AS-IS 연결 {asis})'
    return ''


def screen_map_check(mid, asis):
    """어긋나면 [확인 필요] 줄, 확인 목록(Doc/verify/<ID>/screen_map_check.csv), 봉투 경고에 남김. 일치하면 지난 확인 목록 삭제. 판정과 종료 코드에는 반영하지 않음"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'screen_map_check.csv')
    try:
        msg = screen_map_issue(mid, asis)
        if msg:
            print(f'[확인 필요] 화면 대응표: {msg}', flush=True)
            GATE_WARN.append(f'화면 대응표 확인 필요: {msg}')
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, 'w', encoding='utf-8-sig', newline='') as f:
                csv.writer(f).writerows([['tobe_id', 'asis_id', 'issue', 'at'], [mid, asis, msg, time.strftime('%Y-%m-%d %H:%M:%S')]])
        elif os.path.exists(p):
            os.remove(p)
    except (OSError, ValueError, csv.Error) as e:
        print(f'[WARN] 화면 대응표 대조 실패({e})', flush=True)


def reachable(url, tries=12, wait=5):
    """FE/BE 응답 확인 — 2026-10-29: 5초 단발 점검은 BE 기동 직후·동시 실행 5개 부하에서 떠 있는 서버를 '미기동' 으로 오판했다(SCP0041 exit 5 21:19:46,
    같은 서버를 5초 전 SCP0100 은 정상으로 봄). 최대 tries×(5초 타임아웃+wait초) 동안 재시도하고 매 실패를 찍어 어느 쪽이 안 되는지 남긴다."""
    for i in range(1, tries + 1):
        try:
            urllib.request.urlopen(url, timeout=5)
            return True
        except urllib.error.HTTPError:
            return True  # 401 등 = 응답함(기동됨)
        except OSError as e:
            print(f'[WAIT] {url} 응답 없음({i}/{tries}: {e.__class__.__name__}) — {wait}초 뒤 재시도', flush=True)
            if i < tries:
                time.sleep(wait)
    return False


# 2026-11-17 SSP0020 A1 허위 FAIL(V-1caff776 'AS-IS 0행 ↔ TO-BE 26행'): 화면 잠금(runlock verify)은 E2E 단계에서만 잡혀,
#   같은 화면의 다른 실행(--only H9 · 22:40:20 시작)이 준비 저장으로 만든 검증용 행 26건이 TO-BE 에 있는 동안 이 실행의 golden.py(22:42:06)가 조회해 TO-BE 26행을 기록했다.
#   → 실행 시작부터 시험 행 정리(restore_touched·cleanup_marker)가 끝날 때까지 '시험 데이터 구간' 잠금을 쥔다. 같은 화면의 다른 실행은 시작 전에 기다린다(30초 간격 · 최대 120분).
_DBWIN = {'fp': ''}


def _pid_alive(pid):
    """살아있음 판정은 보수적으로(runlock.js 와 같은 규칙) — tasklist 오류는 살아 있는 것으로 본다"""
    try:
        pid = int(pid)
    except (TypeError, ValueError):
        return False
    if pid <= 0:
        return False
    try:
        o = subprocess.run(['tasklist', '/FI', f'PID eq {pid}', '/FO', 'CSV', '/NH'], capture_output=True, text=True, timeout=20).stdout or ''
    except Exception:
        return True
    if f'"{pid}"' in o:
        return True
    return not any(k in o for k in ('No tasks', '작업이 없습니다', '정보:', 'INFO:')) and bool(o.strip())


def _proc_chain(depth=4):
    """이 실행을 띄운 쪽: (ppid, 부모 프로세스 이름, '이름:pid>이름:pid…' 부모 사슬). 조회 실패면 이름·사슬은 빈 문자열(잠금 처리에는 영향 없음)"""
    ppid = os.getppid()
    if os.name != 'nt':
        return ppid, '', ''
    try:
        ps = ("$p=%d; $o=@(); for($i=0;$i -lt %d;$i++){ $x=Get-CimInstance Win32_Process -Filter \"ProcessId=$p\"; if(-not $x){break}; "
              "$o+=('{0}:{1}' -f $x.Name,$x.ProcessId); $p=$x.ParentProcessId }; $o -join '>'") % (ppid, depth)
        r = subprocess.run(['powershell', '-NoProfile', '-Command', ps], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=20)
        chain = (r.stdout or '').strip().splitlines()[-1].strip() if (r.stdout or '').strip() else ''
        return ppid, (chain.split('>')[0].rsplit(':', 1)[0] if chain else ''), chain
    except Exception:
        return ppid, '', ''


def dbwin_acquire(mid, max_min=120):
    # 2026-12-10 개선안 20261202083153_SELF: 대기 초 = 첫 대기(wait.start) 시각부터의 경과 초(종전 30초씩 더함 · 잠금 확인 시간 빠짐)
    fp = os.path.join(ROOT, 'Doc', 'e2e', f'_run.dbwin.{mid}.lock'); waited = 0; told = False; t0 = None
    while True:
        waited = 0 if t0 is None else int(time.time() - t0)
        try:
            fd = os.open(fp, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            with os.fdopen(fd, 'w', encoding='utf-8') as f:
                # 2026-11-19 VMO 개선안 20261119193539_REVIEW_3(사용자 승인): 잠금에 실행 주체 기록 — ppid · 부모 이름 · 부모 사슬.
                #   같은 화면의 죽은 잠금이 32분에 8회 남았는데(18:17~18:49 DMF0042) pid·started·args 만으로는 누가 띄웠는지 알 수 없었다
                _pp, _pn, _pc = _proc_chain()
                json.dump({'pid': os.getpid(), 'started': time.strftime('%Y-%m-%d %H:%M:%S'), 'args': ' '.join(sys.argv[1:]), 'ppid': _pp, 'parent': _pn, 'chain': _pc}, f, ensure_ascii=False)
            _DBWIN['fp'] = fp
            if t0 is not None:
                print(f'[INFO] {mid} 시험 데이터 구간 잠금 획득 — {waited // 60}분 {waited % 60}초 대기 후 시작', flush=True)
                oev('wait.end', kind='dbwin', screen=mid, sec_wait=waited, gave_up=False)
            return True
        except FileExistsError:
            try:
                cur = json.load(open(fp, encoding='utf-8'))
            except (OSError, ValueError):
                cur = {}
            if not cur.get('pid') or not _pid_alive(cur.get('pid')):
                print(f"[INFO] {mid} 시험 데이터 구간 잠금의 프로세스(PID {cur.get('pid')}) 없음 — 지우고 다시 잡음", flush=True)
                try:
                    os.remove(fp)
                except OSError:
                    pass
                continue
            if not told:
                print(f"[WAIT] 같은 화면({mid})의 다른 검증 실행이 시험 데이터 구간(시작~시험 행 정리)에 있음 — PID {cur.get('pid')} · 시작 {cur.get('started')} · 인자 '{cur.get('args')}'. 끝나면 시작(최대 {max_min}분)", flush=True); told = True
                oev('wait.start', kind='dbwin', screen=mid, blocker_pid=cur.get('pid'), why=f"같은 화면 검증 실행(시작 {cur.get('started')})", max_sec=max_min * 60)
                t0 = time.time()
            waited = int(time.time() - t0)
            if waited >= max_min * 60:
                print(f'[FAIL] {mid} 시험 데이터 구간 잠금 대기 {max_min}분 초과 — {fp} 확인', flush=True)
                oev('wait.end', kind='dbwin', screen=mid, sec_wait=waited, gave_up=True)
                return False
            time.sleep(30)


def verify_lock_acquire(mid, max_sec=120 * 60):
    """2026-10-28 화면별 잠금(runlock 'verify <ID>') 대기. 잡으면 True, 최대 대기 초과면 False.
    2026-12-10 개선안 20261202083153_SELF: 대기 초 = wait.start 시각부터의 경과 초(종전 30초씩 더함)."""
    t0 = None
    while True:
        lock = subprocess.run(['node', 'runlock.js', 'acquire', 'verify', mid], cwd=E2E, capture_output=True, text=True, encoding='utf-8')
        if not lock.returncode:
            break
        if t0 is None:
            print(lock.stderr.strip()); print(f'[WAIT] 같은 화면({mid})의 E2E 가 진행 중 — 끝나면 이어서 실행(최대 120분 대기)', flush=True)
            oev('wait.start', kind='lock', screen=mid, why=(lock.stderr or '').strip()[:300], max_sec=max_sec)
            t0 = time.time()
        waited = int(time.time() - t0)
        if waited >= max_sec:
            print(f'[FAIL] {mid} E2E 잠금 대기 120분 초과 — 이전 실행을 확인(tools/E2E: node runlock.js status)')
            oev('wait.end', kind='lock', screen=mid, sec_wait=waited, gave_up=True)
            return False
        time.sleep(30)
    if t0 is not None:
        waited = int(time.time() - t0)
        print(f'[INFO] {mid} 잠금 획득 — {waited // 60}분 대기 후 시작', flush=True)
        oev('wait.end', kind='lock', screen=mid, sec_wait=waited, gave_up=False)
    return True


def verify_slot_acquire(mid, max_par, max_sec=120 * 60):
    """2026-10-29 동시 E2E 상한(슬롯 잠금) 대기. 잡은 슬롯 번호, 최대 대기 초과면 None(verify 잠금 풀고).
    2026-12-10 개선안 20261202083153_SELF: 대기 초 = wait.start 시각부터의 경과 초(종전 30초씩 더함)."""
    slot, t0 = None, None
    while slot is None:
        for i in range(max_par):
            s = subprocess.run(['node', 'runlock.js', 'acquire', 'slot', str(i)], cwd=E2E, capture_output=True, text=True, encoding='utf-8')
            if not s.returncode:
                slot = i
                break
        if slot is not None:
            break
        if t0 is None:
            print(f'[WAIT] 동시 E2E 상한 {max_par}개가 모두 실행 중 — 빈 슬롯이 나면 이어서 실행(최대 120분 대기 · tools/E2E: node runlock.js status)', flush=True)
            oev('wait.start', kind='slot', screen=mid, why=f'동시 E2E 상한 {max_par}개 실행 중', max_sec=max_sec)
            t0 = time.time()
        waited = int(time.time() - t0)
        if waited >= max_sec:
            print(f'[FAIL] {mid} E2E 슬롯 대기 120분 초과 — 실행 중인 E2E 를 확인(tools/E2E: node runlock.js status)')
            oev('wait.end', kind='slot', screen=mid, sec_wait=waited, gave_up=True)
            subprocess.run(['node', 'runlock.js', 'release', 'verify', mid], cwd=E2E, capture_output=True)
            return None
        time.sleep(30)
    if t0 is not None:
        waited = int(time.time() - t0)
        print(f'[INFO] {mid} E2E 슬롯 {slot} 획득 — {waited // 60}분 대기 후 시작', flush=True)
        oev('wait.end', kind='slot', screen=mid, sec_wait=waited, gave_up=False)
    else:
        print(f'[INFO] {mid} E2E 슬롯 {slot}/{max_par} 사용', flush=True)
    return slot


def dbwin_release():
    fp = _DBWIN.get('fp')
    if not fp:
        return
    try:
        cur = json.load(open(fp, encoding='utf-8'))
        if int(cur.get('pid') or 0) == os.getpid():
            os.remove(fp)
            print(f'[INFO] 시험 데이터 구간 잠금 해제 — {os.path.basename(fp)}', flush=True)
    except (OSError, ValueError):
        pass
    _DBWIN['fp'] = ''


# 2026-11-20 작업 재개(플랜 vm-ui-snug-mountain R2 2.2, 2.4, 사용자 지시 "작업 재개 시 중단 지점이 아닌 처음부터 시작 … 제가 원하는 것은 작업재개 기능"):
#   Doc/verify/<ID>/_resume/progress.json = 실행 인자 서명, VERIFY_RUN_ID(실행 시작에 1회), 끝난 단계, 단계 사이 값(only, blocked, hard_blockers, COVERAGE_RC, GATE_WARN, 폼 준비), 소스 지문.
#   단계 시작 때 그 단계가 제자리에서 고치는 화면 폴더 파일(verify_ledger.csv, e2e_results.json 등, e2e/ calls/ 와 누적 기록 제외)을 _resume/<단계>/ 에 사본으로 둔다.
#   --resume 또는 VM_RESUME=1: 끝난 단계 = '이어서(지난 실행 결과 사용)', 끊긴 단계 = 사본으로 되돌린 뒤 그 단계 처음부터(바로 이전 시점), E2E 단계 = 끝난 시험 다음부터(e2e_shard).
#   잠금(시험 데이터 구간, 화면 E2E, 슬롯)은 다시 잡는다. 정상 종료(rc 0) 때 _resume/ 삭제
RS_ORDER = ['pre', 'facts', 'static', 'e2e', 'eg', 'diff', 'post', 'docs']
RS_SKIP_DIRS = {'_resume', '_resume_keep', 'e2e', 'calls', 'baseline', 'ui_test_backup'}   # e2e, calls = 시험 단위 재개 대상(되돌리지 않음), baseline, ui_test_backup = 보관본
RS_SKIP_FILES = {'_timing.csv', '_test_timing.jsonl', 'e2e_test_kind.jsonl', 'llm_usage.csv', 'llm_cache.json', 'llm_rowcache.json', 'llm_effect.csv', 'run_timing.json', '_cl_resume.json', '_timing_live.json'}  # 누적 기록, AI 응답 기억(되돌리면 끝난 기록, 호출이 사라짐)
RS = {'on': False, 'mid': '', 'p': {}, 'why': '', 'quiet': False}


def rs_path(mid, *a):
    return os.path.join(ROOT, 'Doc', 'verify', mid, '_resume', *a)


def rs_sig(a, mid, only):
    env = {k: os.environ.get(k, '') for k in ('VERIFY_DELTA', 'VERIFY_DELTA_STAGES', 'VERIFY_STAGE_RULES', 'VERIFY_NO_SAVE', 'VERIFY_AUTO', 'VERIFY_SKIP_DOCS')}
    return json.dumps({'id': mid, 'asis': (a.asis or '').upper(), 'skip_e2e': bool(a.skip_e2e), 'tier': a.tier, 'force_e2e': bool(a.force_e2e), 'scope': a.scope or '',
                       'static': bool(a.static), 'only': sorted(only), 'env': env}, sort_keys=True, ensure_ascii=False)


def rs_fp(mid):
    """소스 지문, 화면 FE 폴더, 그 화면이 쓰는 @shared, 검사 스펙 시험 본문, tools/E2E/lib, fixtures, tools/Harness/verify(source_snap 의 기준선 함수 그대로)
       + Doc/e2e/specs 의 공용 스펙(_*.ts)과 이 화면 스펙(<ID>.*) 파일. DB 는 읽지 않는다(재개 판단이 DB 상태에 묶이지 않게)"""
    import glob, hashlib
    import source_snap as _ss
    fe, pdir = _ss.fe_items(mid); it = dict(fe); it.update(_ss.shared_items(pdir)); it.update(_ss.engine_items())
    for f in glob.glob(os.path.join(ROOT, 'Doc', 'e2e', 'specs', '*')):
        b = os.path.basename(f)
        if os.path.isfile(f) and (b.startswith('_') or b.upper().startswith(mid + '.')):
            it['spec:' + b] = _ss.fhash(f)
    return hashlib.sha1(json.dumps(sorted(it.items()), ensure_ascii=False).encode('utf-8')).hexdigest()


# 2026-11-23 개선안 20261123162019_SELF(20261121000933_SELF_2 1조각): 소스 지문을 단계별로 기록(종전 rs_fp 해시 1개 = 엔진 py 1개만 바뀌어도 1/8단계부터, J20261120_191752/SCP0028.log 721, 738, 751줄).
#   단계 지문 = 그 단계가 run() 으로 실행한 스크립트('$' 줄) + 아래 RS_STAGE_EXTRA(run() 밖 subprocess 호출) + 그 스크립트가 import 하거나 주석 밖 문자열로 부르는 같은 폴더 모듈(닫힘)
#   + 브라우저 단계(pre, e2e, eg 또는 Playwright 를 쓰는 단계) = 화면 FE 폴더, @shared, Doc/e2e/specs(_*.ts, <ID>.*), tools/E2E/lib, fixtures.
#   재개 때 바뀐 파일을 쓰는 첫 끝난 단계부터 다시 돌고 앞 단계는 유지. run_verify.py(RS_CORE)가 바뀌면 처음부터. 단계 지문이 없는 옛 기록은 종전 단일 지문(rs_fp)으로 판정
#   (주석, 문자열에 따옴표로 감싼 가짜 파이썬 파일명을 쓰지 않는다. scripts/rules/inventory_check.py CHAIN_FILES 가 도구 참조로 센다, 2026-11-23 16:15 S4)
RS_CORE = ('tools/Harness/verify/run_verify.py',)
RS_BROWSER = {'pre', 'e2e', 'eg'}
RS_STAGE_EXTRA = {'pre': ['e2e_suite.py'], 'e2e': ['e2e_shard.py', '../../E2E/runlock.js'], 'diff': ['diff_ingest.py'], 'post': ['e2e_suite_ingest.py'], 'docs': ['llm_review.py']}
RS_RUN = {'files': set()}   # 지금 단계가 run() 으로 실행한 스크립트(rs_stage_start 때 비움)
_RS_DEP = {}


def rs_rel(p):
    return os.path.relpath(os.path.abspath(p), ROOT).replace(os.sep, '/')


def rs_deps(paths):
    """스크립트 목록 → 쓰는 파일 닫힘(ROOT 상대경로 집합). py = import 문, 주석 밖 따옴표 문자열 중 파이썬 파일명이고 같은 폴더나 tools/Harness/verify 에 있는 파일. run_verify.py 는 RS_CORE 라 넣지 않음"""
    import re
    out = set(); todo = [os.path.abspath(p) for p in paths]
    while todo:
        f = todo.pop()
        r = rs_rel(f)
        if r in out or r in RS_CORE or not os.path.isfile(f):
            continue
        out.add(r)
        if not f.endswith('.py'):
            continue
        if f not in _RS_DEP:
            names = set()
            try:
                src = open(f, encoding='utf-8', errors='replace').read()
            except OSError:
                src = ''
            for ln in src.splitlines():
                s = ln.split('#', 1)[0]
                m = re.match(r'\s*from\s+([A-Za-z_]\w*)\s+import\b', s)
                if m:
                    names.add(m.group(1) + '.py')
                m = re.match(r'\s*import\s+([A-Za-z_][\w\s,]*)', s)
                if m:
                    names |= {x.split()[0] + '.py' for x in m.group(1).split(',') if x.split()}
                names |= set(re.findall(r"""['"]([A-Za-z_]\w*\.py)['"]""", s))
            deps = []
            for n in names:
                for d in (os.path.dirname(f), HERE):
                    c = os.path.join(d, n)
                    if os.path.isfile(c):
                        deps.append(c); break
            _RS_DEP[f] = deps
        todo.extend(_RS_DEP[f])
    return out


def rs_browser_items(mid):
    """브라우저 단계 공용 지문: 화면 FE 폴더, @shared, Doc/e2e/specs(_*.ts, <ID>.*), tools/E2E/lib, fixtures"""
    import glob
    import source_snap as _ss
    fe, pdir = _ss.fe_items(mid); it = dict(fe); it.update(_ss.shared_items(pdir))
    for f in glob.glob(os.path.join(ROOT, 'Doc', 'e2e', 'specs', '*')):
        b = os.path.basename(f)
        if os.path.isfile(f) and (b.startswith('_') or b.upper().startswith(mid + '.')):
            it['spec:' + rs_rel(f)] = _ss.fhash(f)
    for pat in (os.path.join(E2E, 'lib', '*.ts'), os.path.join(E2E, 'fixtures', '*.ts')):
        for p in glob.glob(pat):
            it['lib:' + rs_rel(p)] = _ss.fhash(p)
    return it


def rs_core_fp():
    import source_snap as _ss
    return {r: _ss.fhash(os.path.join(ROOT, r)) for r in RS_CORE}


def rs_stage_fp(st, mid, scripts):
    """단계 지문 {'files': {경로: 해시}, 'browser': bool}. scripts = 그 단계가 실행한 스크립트 절대경로"""
    import source_snap as _ss
    paths = set(scripts) | {os.path.normpath(os.path.join(HERE, x)) for x in RS_STAGE_EXTRA.get(st, [])}
    files = {r: _ss.fhash(os.path.join(ROOT, r)) for r in sorted(rs_deps(paths))}
    br = st in RS_BROWSER or any(not r.endswith('.py') for r in files)
    if br:
        files.update(rs_browser_items(mid))
    return {'files': files, 'browser': br}


def rs_src_check(mid):
    """재개 때 소스 비교. 반환 (다시 시작할 단계 | None, 바뀐 파일 목록). run_verify.py 가 바뀌면 첫 단계(core)"""
    import source_snap as _ss
    p = RS['p']; first = None; changed = []
    old_core = p.get('core') or {}
    if old_core:
        now = rs_core_fp()
        ch = sorted(k for k in set(old_core) | set(now) if old_core.get(k) != now.get(k))
        if ch:
            first = RS_ORDER[0]; changed += ch
    if isinstance(p.get('sfp'), dict) and p['sfp']:
        br = None
        for st in [x for x in RS_ORDER if x in (p.get('done') or [])]:
            rec = p['sfp'].get(st)
            if not isinstance(rec, dict):
                first = first or st; changed.append(f'(단계 {st} 지문 없음)'); continue
            old = rec.get('files') or {}
            now = {k: _ss.fhash(os.path.join(ROOT, k)) for k in old if ':' not in k.split('/')[0]}
            if rec.get('browser'):
                br = br if br is not None else rs_browser_items(mid)
                now.update(br)
            ch = sorted(k for k in set(old) | set(now) if old.get(k) != now.get(k))
            if ch:
                first = first or st; changed += [c for c in ch if c not in changed]
        return first, changed
    if p.get('fp'):   # 하위 호환: 단계 지문 없는 옛 기록 = 단일 지문
        try:
            _fp = rs_fp(mid)
        except Exception as _e:
            _fp = f'ERROR {type(_e).__name__}'
        if _fp != p['fp']:
            return RS_ORDER[0], changed + ['(옛 기록 단일 지문: 화면 FE 폴더, Doc/e2e/specs, tools/E2E/lib, tools/Harness/verify 중 바뀜)']
    return first, changed


def rs_short(changed, n=8):
    nm = [c.split(':', 1)[-1].rsplit('/', 1)[-1] for c in changed]
    return ', '.join(nm[:n]) + (f' 외 {len(nm) - n}개' if len(nm) > n else '')


def rs_note_refuse(mid, code, why, stage_='', changed=None, old=None):
    """재개 끊김 기록: Doc/verify/<ID>/_resume/refuse.json + 사건 resume.refuse(단계, 사유 코드, 바뀐 파일). 기록 실패는 실행을 멈추지 않는다"""
    rec = {'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'ms': int(time.time() * 1000), 'screen': mid, 'stage': stage_, 'code': code, 'why': why,
           'changed': list(changed or []), 'old_run_id': (old or {}).get('run_id', ''), 'old_done': list((old or {}).get('done') or []), 'old_cur': (old or {}).get('cur', '')}
    try:
        d = rs_path(mid); os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'refuse.json'), 'w', encoding='utf-8') as f:
            json.dump(rec, f, ensure_ascii=False, indent=1)
    except OSError:
        pass
    oev('resume.refuse', screen=mid, stage=stage_, code=code, why=why, changed=rec['changed'][:40], old_run_id=rec['old_run_id'])


def rs_keep_hours():
    """끊긴 뒤 이 시간이 지나면 재개 거부, VM 설정 vibeManager.jobs.interruptedKeepHours 를 VM 이 VM_RESUME_KEEP_HOURS 로 넘긴다(없으면 harness.json interruptedKeepHours, 기본 24, 0 = 기한 없음)"""
    for v in (os.environ.get('VM_RESUME_KEEP_HOURS'),):
        try:
            if v not in (None, ''):
                return float(v)
        except ValueError:
            pass
    try:
        v = json.load(open(_harness_path(), encoding='utf-8-sig')).get('interruptedKeepHours')
        if v is not None:
            return float(v)
    except (OSError, ValueError, TypeError):
        pass
    return 24.0


def rs_save():
    if not RS['mid']:
        return
    pj = RS['p']; pj['updated'] = time.time(); pj['updated_at'] = time.strftime('%Y-%m-%d %H:%M:%S')
    d = rs_path(RS['mid']); os.makedirs(d, exist_ok=True)
    tmp = os.path.join(d, 'progress.json.tmp')
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(pj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, os.path.join(d, 'progress.json'))


def rs_begin(mid, a, only, want):
    """재개 여부를 정하고 진행 기록을 연다. 반환 = 재개면 지난 기록(dict), 아니면 None(새 실행, 지난 _resume/ 삭제)"""
    RS['mid'] = mid; sig = rs_sig(a, mid, only); why = ''; code = ''
    old = None
    try:
        old = json.load(open(rs_path(mid, 'progress.json'), encoding='utf-8'))
    except FileNotFoundError:
        why = '진행 기록 없음(_resume/progress.json)'; code = 'no_record'
    except (OSError, ValueError) as e:
        why = f'진행 기록 깨짐({type(e).__name__})'; code = 'broken'
    if want and old is not None and not why:
        kh = rs_keep_hours()
        if not isinstance(old, dict) or not old.get('run_id') or not isinstance(old.get('done'), list) or old.get('v') != 1:
            why = '진행 기록 깨짐(필수 항목 없음)'; code = 'broken'
        elif old.get('sig') != sig:
            why = '실행 인자 서명이 다름(tier, --only, --delta, 범위 환경변수)'; code = 'sig'
        elif kh > 0 and time.time() - float(old.get('updated') or 0) > kh * 3600:
            why = f"끊긴 뒤 {kh:g}시간 경과(마지막 기록 {old.get('updated_at', '?')})"; code = 'expired'
        elif os.environ.get('VM_RESUME_INNER') and str(os.environ.get('VM_RESUME_INNER')) != str(old.get('run_id')):
            # 2026-11-26 개선안 20261125000907_VISION 재개 원장: VM 원장에 둔 이 도구의 실행 ID 와 진행 기록의 실행 ID 가 다름
            #   = 원장이 가리키는 끊긴 지점이 다른 실행에 덮임(2026-11-20 18:3x 4/8 지점 잃음). 진행 기록을 지우지 않고 _resume_keep/<실행 ID>/ 로 옮겨 둠
            why = f"VM 재개 원장의 실행 ID {os.environ.get('VM_RESUME_INNER')} 와 진행 기록 실행 ID {old.get('run_id')} 다름"; code = 'inner_mismatch'
        else:
            for st in [x for x in RS_ORDER if x not in old['done']][:1]:
                if st == old.get('cur') and st != 'e2e' and not os.path.isfile(rs_path(mid, st, '_manifest.json')):
                    why = f'끊긴 단계 {st} 의 단계 사본 없음(_resume/{st}/)'; code = 'no_snapshot'
    if want and not why:
        RS.update(on=True, p=old, why='')
        print(f"[재개] {mid} 실행 ID {old['run_id']} 이어서, 끝난 단계 {','.join(old['done']) or '없음'}, 끊긴 단계 {old.get('cur') or '없음'}, 처음 시작 {old.get('started', '?')}", flush=True)
        print(f"[VM_INNER] run_verify run_id={old['run_id']}", flush=True)   # VM 재개 원장에 단계 안 재개 지점 참조로 남김(workbench.js _progHook)
        return old
    # 2026-11-23 개선안 20261123162019_SELF ①: 끊긴 기록(끝나지 않은 단계가 남은 progress.json)이 있는데 재개하지 않는 지점 = resume.refuse 로 남긴다
    #   (사례 1 2026-11-20T18-36-05: VM_RESUME 신호 없이 실행 → 사유 출력 없이 처음부터)
    cut = isinstance(old, dict) and isinstance(old.get('done'), list) and any(x not in old['done'] for x in RS_ORDER)
    if not want and cut and not RS.get('quiet'):
        why = '재개 신호 없음(VM_RESUME=1, --resume 없음)'; code = 'no_signal'
    if want or (cut and code == 'no_signal'):
        print(f'[재개 거부] {mid}: {why} → 처음부터 실행', flush=True)
    if code == 'inner_mismatch' and isinstance(old, dict) and old.get('run_id'):
        keep = os.path.join(ROOT, 'Doc', 'verify', mid, '_resume_keep', str(old.get('run_id')))
        try:
            shutil.rmtree(keep, ignore_errors=True); os.makedirs(os.path.dirname(keep), exist_ok=True); shutil.move(rs_path(mid), keep)
            print(f'[재개 거부] {mid}: 지난 진행 기록을 덮지 않고 {os.path.relpath(keep, ROOT)} 로 옮김', flush=True)
        except OSError as e:
            print(f'[WARN] {mid}: 지난 진행 기록 옮기기 실패({type(e).__name__}) → 지움', flush=True)
    shutil.rmtree(rs_path(mid), ignore_errors=True)
    RS.update(on=False, why=why, p={'v': 1, 'mid': mid, 'sig': sig, 'run_id': time.strftime('%Y%m%d%H%M%S'), 'started': STARTED, 'done': [], 'cur': '', 'vars': {}, 'fp': '', 'sfp': {}, 'core': {}})
    rs_save()
    if not RS.get('quiet'):
        print(f"[VM_INNER] run_verify run_id={RS['p']['run_id']}", flush=True)   # VM 재개 원장 참조(새 실행 ID)
    if want or (cut and code == 'no_signal'):
        rs_note_refuse(mid, code, why, (old.get('cur') or next((x for x in RS_ORDER if x not in (old.get('done') or [])), '')) if isinstance(old, dict) else '', old=old if isinstance(old, dict) else None)
    return None


def rs_refuse(mid, a, only, why, code='source_fp', changed=None):
    """재개 도중 거부(run_verify.py 또는 첫 단계 소스 지문 다름), 아직 건너뛴 단계가 없을 때만 부른다. 새 기록으로 처음부터 + resume.refuse"""
    print(f'[재개 거부] {mid}: {why} → 처음부터 실행', flush=True)
    old = dict(RS['p'])
    RS['on'] = False; RS['quiet'] = True
    try:
        rs_begin(mid, a, only, False)
    finally:
        RS['quiet'] = False
    RS['why'] = why
    print(f"[VM_INNER] run_verify run_id={RS['p']['run_id']}", flush=True)   # VM 재개 원장 참조(새 실행 ID)
    rs_note_refuse(mid, code, why, old.get('cur') or next((x for x in RS_ORDER if x not in (old.get('done') or [])), ''), changed, old)


def rs_rewind(mid, st, changed):
    """2026-11-23 개선안 20261123162019_SELF ②: 바뀐 파일을 쓰는 끝난 단계 st 부터 다시. 앞 단계는 지난 실행 결과 사용(끊긴 단계 사본은 버림, 그 단계 시작 때 새로 둠)"""
    p = RS['p']; k = RS_ORDER.index(st); old = {'run_id': p.get('run_id'), 'done': list(p.get('done') or []), 'cur': p.get('cur', '')}
    keep = [x for x in p['done'] if RS_ORDER.index(x) < k]
    for x in RS_ORDER[k:]:
        shutil.rmtree(rs_path(mid, x), ignore_errors=True)
        (p.get('sfp') or {}).pop(x, None)
    p['done'] = keep; p['cur'] = ''; rs_save()
    why = f"소스 지문: 바뀐 파일 {rs_short(changed)} 을 쓰는 단계 {st}({k + 1}/{len(RS_ORDER)})부터 다시, 앞 단계 {','.join(keep) or '없음'} 는 지난 실행 결과 사용"
    print(f'[재개] {mid} {why}', flush=True)
    rs_note_refuse(mid, 'source_fp_stage', why, st, changed, old)
    try:
        f = os.path.join(ROOT, 'Doc', 'verify', mid, 'run_mode.json'); rm = json.load(open(f, encoding='utf-8')); rm['resumed_done'] = keep
        json.dump(rm, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
    except (OSError, ValueError):
        pass


def rs_done(st):
    return st in (RS['p'].get('done') or [])


def rs_stage_start(st):
    """단계 시작: 끊긴 단계 재개면 사본으로 되돌림, 새로 시작하면 사본을 둠(e2e 는 시험 단위 재개라 사본 없음)"""
    mid = RS['mid']; vd = os.path.join(ROOT, 'Doc', 'verify', mid); d = rs_path(mid, st)
    resumed = RS['on'] and RS['p'].get('cur') == st
    RS_RUN['files'] = set()   # 단계 지문 = 이 단계가 run() 으로 실행한 스크립트
    if st == 'e2e':
        pass
    elif resumed and os.path.isfile(os.path.join(d, '_manifest.json')):
        man = json.load(open(os.path.join(d, '_manifest.json'), encoding='utf-8'))
        keep = set(man.get('files') or [])
        for dp, dn, fns in os.walk(vd):
            rel = os.path.relpath(dp, vd)
            top = rel.split(os.sep)[0] if rel != '.' else ''
            if top in RS_SKIP_DIRS:
                dn[:] = []; continue
            if rel == '.':
                dn[:] = [x for x in dn if x not in RS_SKIP_DIRS]
            for fn in fns:
                r = os.path.normpath(os.path.join(rel, fn)) if rel != '.' else fn
                if rel == '.' and fn in RS_SKIP_FILES:
                    continue
                if r.replace(os.sep, '/') not in keep:
                    try:
                        os.remove(os.path.join(dp, fn))   # 끊긴 단계가 새로 만든 파일(단계 시작 때 없던 것)
                    except OSError:
                        pass
        for r in keep:
            src = os.path.join(d, 'f', *r.split('/')); dst = os.path.join(vd, *r.split('/'))
            os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(src, dst)
        print(f'[재개] 단계 {st}: 단계 시작 시점 사본 {len(keep)}개로 되돌린 뒤 이 단계 처음부터', flush=True)
    else:
        shutil.rmtree(d, ignore_errors=True); files = []
        for dp, dn, fns in os.walk(vd):
            rel = os.path.relpath(dp, vd)
            if rel == '.':
                dn[:] = [x for x in dn if x not in RS_SKIP_DIRS]
            for fn in fns:
                if rel == '.' and fn in RS_SKIP_FILES:
                    continue
                r = (fn if rel == '.' else os.path.join(rel, fn)).replace(os.sep, '/')
                dst = os.path.join(d, 'f', *r.split('/')); os.makedirs(os.path.dirname(dst), exist_ok=True)
                try:
                    shutil.copy2(os.path.join(dp, fn), dst); files.append(r)
                except OSError as e:
                    print(f'[WARN] 단계 사본 실패 {r}: {e}, 이 단계가 끊기면 재개 거부', flush=True); files = None; break
            if files is None:
                break
        if files is not None:
            with open(os.path.join(d, '_manifest.json'), 'w', encoding='utf-8') as f:
                json.dump({'stage': st, 'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'files': files}, f, ensure_ascii=False)
    if not resumed:
        RS['p']['cur'] = st; rs_save()


def rs_stage_done(st, **vars_):
    """단계 끝: 끝난 단계, 단계 사이 값, 소스 지문 기록, 그 단계 사본 삭제"""
    pj = RS['p']
    if st not in pj['done']:
        pj['done'].append(st)
    pj['vars'].update(vars_); pj['vars']['GATE_WARN'] = list(GATE_WARN); pj['vars']['COVERAGE_RC'] = COVERAGE_RC
    pj['cur'] = ''
    try:   # 2026-11-23 단계별 지문(종전 pj['fp'] 단일 지문 대신)
        pj.setdefault('sfp', {})[st] = rs_stage_fp(st, RS['mid'], RS_RUN['files'])
        pj['core'] = rs_core_fp(); pj['fp'] = ''
    except Exception as e:
        pj.setdefault('sfp', {})[st] = {'files': {f'ERROR {type(e).__name__}': ''}, 'browser': False}
    RS_RUN['files'] = set()
    rs_save()
    shutil.rmtree(rs_path(RS['mid'], st), ignore_errors=True)


def rs_skip(st, m=None):
    """끝난 단계 표시 줄, '[이어서] 단계 i/8 이름 · 지난 실행 결과 사용'
       2026-11-23 개선안 20261123162019_SELF: 종전 '[단계 i/8] … 이어서' 줄은 재개 감시(U18)와 진행 표시가 '1/8단계부터 다시'로 읽었다. 건너뛴 단계는 '[단계' 로 시작하지 않는다"""
    stage_end()
    load_phase(st)
    i = [s[0] for s in STAGES].index(st) + 1
    print(f"\n[이어서] 단계 {i}/{len(STAGES)} {STAGES[i - 1][1]} · 지난 실행 결과 사용", flush=True)


def gate_block_line(out, err, rc):
    """2026-12-01 개선안 20261130215842_VISION: 엔진 점검 차단 문구 = 검사 이름 + 첫 신규 실패 앞 160자(여러 건이면 건수). 종전 고정 문장은 원인이 달라도 사건 서명이 같았다.
       신규 실패 줄이 없으면(점검이 예외로 끝남) 종료 코드와 마지막 출력 줄을 적는다"""
    hits = re.findall(r'^[ \t]*\[신규 실패\] (\w+): ?(.*)$', out or '', re.M)
    if not hits:
        last = ([x.strip() for x in f'{out or ""}\n{err or ""}'.splitlines() if x.strip()] or ['출력 없음'])[-1]
        return f'[FAIL] 엔진 점검 차단: 검사 이름 없음 {last[:160]}(점검 종료 코드 {rc})'
    # 점검 출력은 검사마다 20건까지라 건수는 요약 줄의 '(신규 n)' 합을 쓴다
    total = sum(int(x) for x in re.findall(r'\(신규 (\d+)\)', next((s for s in out.splitlines() if s.startswith('[selfcheck]')), '')))
    n = max(total, len(hits))
    return f'[FAIL] 엔진 점검 차단: {hits[0][0]} {hits[0][1].strip()[:160]}' + (f'({n}건)' if n > 1 else '')


def e2e_shard_grep(tests):
    """2026-12-02 E2E 시험 재사용: 재측정 시험 [(file, full, title)] → Playwright --grep(제목 전체 일치, e2e_shard.grep_of)"""
    import e2e_shard
    return e2e_shard.grep_of(tests)


def e2e_shard_merge(paths, out):
    """2026-12-02 E2E 시험 재사용: 재사용 보고서 항목 + 이번 보고서 → out(같은 시험은 뒤 보고서 것)"""
    import e2e_shard
    e2e_shard.merge_reports(paths, out)


def engine_gate(skip=''):
    """2026-11-11 EN-00 엔진 변경 게이트(검증 도구가 바뀌었으면 전체 검사, 아니면 빠른 검사). 반환 13 = 차단, 0 = 통과.
    2026-12-04 개선안 20261202141410_VISION_2: 시작 구간 순서 = 소스 받기 → 진입 확인 → 엔진 점검. 진입 실패면 점검 결과를 쓸 곳이 없으므로
    점검을 돌리지 않고 _timing.csv 에 '엔진 점검 생략(<skip>)' 행(rc 0)만 남긴다(13:58 SSP0046 실행 76.1초 낭비)"""
    global GATE_BLOCKED
    if skip:
        timing_call(f'엔진 점검 생략({skip})', lambda: 0)
        return 0
    _sc = timing_call('engine_selfcheck.py', lambda: subprocess.run([sys.executable, os.path.join(HERE, 'engine_selfcheck.py'), '--if-changed'], capture_output=True, text=True, encoding='utf-8', errors='replace',
                      env=dict(os.environ, VM_TEST_PRIORITY='normal')), lambda r: r.returncode)   # 2026-11-30: CheckList 가 이 점검을 기다리므로 우선순위를 낮추지 않음(세션이 따로 돌리는 점검만 낮춤)
    print((_sc.stdout or '').rstrip())
    if _sc.returncode:
        if os.environ.get('VERIFY_SKIP_SELFCHECK') == '1':
            print('[WARN] 엔진 변경 게이트 실패를 VERIFY_SKIP_SELFCHECK=1 로 우회 — 이번 결과는 검증 도구 결함의 영향을 받을 수 있음')
        else:
            print(gate_block_line(_sc.stdout, _sc.stderr, _sc.returncode))
            print('[INFO] 검증 도구를 고친 뒤 다시 실행(python tools/Harness/verify/engine_selfcheck.py)')
            GATE_BLOCKED = True  # 게이트 차단은 화면에 대한 판정이 아니다 — run_mode·결과 봉투를 덮어쓰지 않는다(11-11 SSP0005 봉투 덮어쓰기 사고)
            return 13  # 2026-12-01 개선안 20261130215841_VISION_2: 3(--only 로 잴 시험 없음)과 나눔 — checklist_run.py 가 재시도·분류를 하지 않음
    return 0


def run_mode_keep(p):
    """2026-12-04 개선안 20261202141410_VISION_2: 엔진 점검이 run_mode.json 기록 뒤로 옮겨짐 → 기록 전 내용(없으면 None)을 잡아 두었다가 차단 때 되돌림"""
    try:
        with open(p, 'rb') as f:
            return f.read()
    except OSError:
        return None


def run_mode_restore(p, prev):
    """엔진 점검 차단 때 run_mode.json 을 이번 실행 전 상태로(없던 파일이면 지움). 실패해도 차단 종료 코드는 그대로"""
    try:
        if prev is None:
            if os.path.exists(p):
                os.remove(p)
        else:
            with open(p, 'wb') as f:
                f.write(prev)
    except OSError as e:
        print(f'[WARN] 실행 모드 기록 되돌리기 실패({type(e).__name__}) · {p}', flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('menu_id')
    ap.add_argument('--asis', default='')
    ap.add_argument('--skip-e2e', action='store_true')
    ap.add_argument('--tier', choices=['all', 'fast', 'slow'], default='all', help='fast = 오래 걸리는 W4c 제외 · slow = W4c 만 실행해 fast 결과에 합침(2026-10-31 사용자: 오래 걸리는 것은 따로)')
    ap.add_argument('--force-e2e', action='store_true', help='시노님·권한 누락(차단)이 있어도 E2E 를 실행')
    ap.add_argument('--scope', choices=['DB_ONLY', 'DB_FE'])
    ap.add_argument('--resume-docs', action='store_true', help='exit 8(문서 생성) 복구 — 원장·판정은 그대로 두고 make_verify_docs → regress 만 다시 실행(2026-10-30 SCP0100)')
    ap.add_argument('--static', action='store_true', help='2026-11-08 정적 게이트 — 브라우저(E2E)·AS-IS SP 실행 없이 사전·사실·정적·판정까지만 돌리고 static_gate.md 로 요약(CheckList 판 생성 안 함) · exit 2 = 정적 FAIL ≥1 · 생성·자동보정 직후용')
    ap.add_argument('--resume', action='store_true', help='2026-11-20 끊긴 실행 이어서(환경변수 VM_RESUME=1 과 같음), 끝난 단계 건너뜀, 끊긴 단계는 단계 사본으로 되돌린 뒤 처음부터, E2E 는 끝난 시험 다음부터')
    ap.add_argument('--only', default='', help="2026-11-08 (b) 부분 재판정 — 쉼표 구분 규칙 ID(예 G9,F2). 그 규칙을 판정하는 @verify/@trace 테스트만 다시 실행하고(이전 E2E 결과는 보존·행 단위 병합) 판정·문서를 갱신한다. 팝업·권한(eg)·차등(diff)은 건너뜀 — 보완 뒤 전체 체인 재실행 대신 사용")
    a = ap.parse_args()
    mid = a.menu_id.upper()  # (run_mode 기록이 mid 를 먼저 쓴다 — 2026-11-08 12:2x NameError 수정)
    # 2026-11-11 EN-00 엔진 변경 게이트: 검증 도구가 마지막 전체 통과 뒤 바뀌었으면 전체 검사(tsc·selftest), 아니면 빠른 검사 —
    #   미정의 이름·문법 오류·제어 문자·스펙 파일 급감을 E2E 를 띄우기 전에 잡는다(11-10 --only 3건이 E2E 직전 NameError 로 중단 · T220).
    #   실패하면 실행하지 않는다(결과 봉투 기록 안 함, run_mode 는 되돌림). 우회는 VERIFY_SKIP_SELFCHECK=1(사유를 로그에 남김)
    #   2026-12-04 개선안 20261202141410_VISION_2: 점검 자리 = 진입 확인 뒤(engine_gate). --resume-docs 만 이 자리
    if a.resume_docs:
        _TM['stage'] = 'docs'   # 2026-11-30 개선안 20261130100354_SELF: 문서만 다시 만드는 실행에 pre 행이 생기면 orch-vision.js 가 측정으로 세므로 docs 로 적음
        _gr = engine_gate()   # 문서만 다시 만드는 실행은 진입 확인이 없으므로 종전 자리(run_mode·결과 봉투 기록 전)에서 점검
        if _gr:
            return _gr
    if a.static:
        a.skip_e2e = True
    only = {x.strip().upper() for x in a.only.split(',') if x.strip()}
    # 2026-11-20 수정분 재점검(checklist_run.py --delta · delta_scope.py): 부분 실행에서도 범위에 걸린 단계(eg 팝업·권한, suite E2E 4종, diff 차등)는 돌린다
    global DELTA, DSTAGES, SETTLE
    DELTA = os.environ.get('VERIFY_DELTA') == '1'; DSTAGES = {x.strip() for x in os.environ.get('VERIFY_DELTA_STAGES', '').split(',') if x.strip()} if only else set()
    SETTLE = os.environ.get('VERIFY_SETTLE') == '1' and bool(only)
    if SETTLE:
        print('[INFO] 해소 확인 재측정(VERIFY_SETTLE): AS-IS 런처 실측(판정 영향 없음) 생략 · 사실 검토는 처리 대상 FACT 행이 있을 때만 · E2E 4종은 한 번만', flush=True)
    if only and a.skip_e2e:
        print('[FAIL] --only 는 E2E 재실행이 목적이라 --skip-e2e/--static 과 같이 쓸 수 없다'); return 3
    if not a.resume_docs:
        rs_begin(a.menu_id.upper(), a, only, a.resume or os.environ.get('VM_RESUME') == '1')
        if RS['on'] and RS['p']['vars'].get('only') is not None:
            only = set(RS['p']['vars']['only'])  # 수정분 재점검이 원장 비교로 넓힌 범위(facts 단계 끝 값)
    # 2026-11-08: 실행 모드 기록 — CheckList 요약 시트가 '부분 재판정(--only …)' 임을 표기해 판 수치 오독을 막는다(사용자 11-07 '판 생성이 목적 아님')
    _rmf = os.path.join(ROOT, 'Doc', 'verify', mid, 'run_mode.json')
    _rm_prev = run_mode_keep(_rmf)   # 2026-12-04 개선안 20261202141410_VISION_2: 엔진 점검 차단 때 되돌릴 기록 전 내용
    try:
        os.makedirs(os.path.join(ROOT, 'Doc', 'verify', mid), exist_ok=True)
        # T790(2026-12-01 SCP0028 T-a9985ef6 F4 호출 기록 판정 사라짐 · SSP0014 해소 원장 다시 고정): 문서만 다시 만드는 실행(--resume-docs)이 측정 시각(at)을 문서 시각으로 바꿔
        #   그 뒤 판정 반입이 앞 측정의 호출 기록(calls/*.json)을 지난 실행으로 버렸다 → 측정 기록이 있으면 그대로 둔다
        if not (a.resume_docs and os.path.exists(_rmf)):
          with open(_rmf, 'w', encoding='utf-8') as _mf:
            json.dump({'mode': 'static' if a.static else ('only' if only else ('skip-e2e' if a.skip_e2e else 'full')), 'rules': sorted(only), 'tier': a.tier, 'delta': DELTA, 'stages': sorted(DSTAGES), 'at': time.strftime('%Y-%m-%d %H:%M:%S'),
                       **({'resumed': RS['p'].get('run_id'), 'resumed_done': list(RS['p'].get('done') or [])} if RS['on'] else {})}, _mf, ensure_ascii=False)
    except OSError:
        pass
    mid = a.menu_id.upper()
    _TM['mid'] = mid
    timing_live_recover(os.path.join(ROOT, 'Doc', 'verify', mid), _TM['run_at'])   # 2026-11-27 개선안 20261127220208_REVIEW: 중지된 앞 실행 시간 옮기기
    asis =(a.asis or asis_of(mid)).upper()
    py = sys.executable
    print(f'== UI CheckList {mid} (AS-IS {asis}) ==')
    screen_map_check(mid, asis)   # 2026-12-01 개선안 20261130161443_SELF_2(R310)

    if a.resume_docs:
        # 문서 단계 재개(2026-10-30 SCP0100: K1 증거의 제어문자로 xlsx 쓰기 중단 exit 8 — E2E 57분·판정은 모두 유효). 원장·E2E 결과가 있어야만 허용.
        vdir = os.path.join(ROOT, 'Doc', 'verify', mid)
        for need in ('verify_ledger.csv', 'e2e_results.json'):
            if not os.path.exists(os.path.join(vdir, need)):
                print(f'[FAIL] --resume-docs: Doc/verify/{mid}/{need} 없음 — 처음부터 실행(run_verify.py {mid})')
                return 3
        print('[INFO] --resume-docs — 판정·추적 산출물은 그대로, 문서 생성(make_verify_docs)·회귀 게이트(regress)만 다시 실행')
        load_start(vdir, True, 'docs')
        stage('docs', '--resume-docs(앞 단계는 지난 실행 결과 사용)')
        cmd = [py, os.path.join(HERE, 'make_verify_docs.py'), mid] + (['--scope', a.scope] if a.scope else [])
        if docs_once(py, mid, cmd):   # 2026-11-20 A6: 설명 문장 작성 뒤 문서 1회
            return 8
        made = docs_made_since(mid, STARTED)
        if made is not True:
            print(f'[ERROR] 문서 생성 확인 실패 — {made}')
            return 8
        rc_reg = run([py, os.path.join(HERE, 'regress.py'), mid, '--harvest'])
        run([py, os.path.join(HERE, 'checker_regress.py'), mid])  # P3 검사기 자체 회귀(골든 기준 있을 때만 대조 · 경고)
        run([py, os.path.join(HERE, 'precision.py'), mid])  # 조치필요 정밀도 이력(2026-11-06 플랜 G1)
        if rc_reg:
            GATE_WARN.append(f'검사기 회귀 오라클 위반 — Doc/verify/{mid}/_regress_report.md 확인(검사기 결함 재발 가능성)')
            print(f'⚠ 경고(오류 아님) — {GATE_WARN[-1]}')
        stage_end()
        print(f"[OK] CheckList 생성 완료 — {made_docs_text(mid)}")
        print('\n다음: ActionItemList xlsx 를 확인한 뒤 보완 범위(🧭 보완 범위 설정)를 정하고 🛠️/🧯 로 보완을 적용한다.')
        return 0

    # 0 사전 작업 점검·선수행(2026-10-28 사용자 요청) — Fact Pack·TO-BE 메타·TO-BE 인덱스·골든 케이스·E2E plan/스펙·smoke 가
    #   없거나 오래되면 생산자를 먼저 실행한다. 대조표·조회조건 기준표처럼 사람이 만드는 것은 MANUAL 로 prereq.json·실행 로그에만 남긴다(정합검증서 미포함)
    # 2026-11-17 시험 데이터 구간 잠금 — 첫 DB 조회(사전 작업) 전에 잡고 시험 행 정리 뒤 놓는다(위 dbwin_acquire 주석)
    if not dbwin_acquire(mid):
        return 4
    import atexit
    atexit.register(dbwin_release)
    # 2026-11-18 사용자: "CHECKLIST 수행 시 UI 해당 소스에 대해서 GIT 확인 후 최신소스 변경 분 있으면 다운로드" · "DOWNLOAD & MERGE 되어야 합니다. (DB MODE 일때만)"
    #   화면 FE 페이지 폴더만 Source Download & Merge 와 같은 규칙으로 받는다(tools/CommonSync/screen_sync.py · UI/DB MODE 는 건너뜀).
    #   부분 재판정(--only)은 소스를 바꾸지 않는다. 받기 실패는 CheckList 를 멈추지 않는다(현재 로컬 소스로 진행 · 결과 Doc/verify/<ID>/screen_sync.json)
    # 2026-11-24 개선안 20261124040951_SELF(규칙 R108): 수정분 재점검(checklist_run.py --delta → VERIFY_DELTA=1 · --only)도 받는다.
    #   --recheck(--only, VERIFY_DELTA 없음)는 종전처럼 소스를 바꾸지 않는다. DB MODE 판별은 screen_sync.py 가 한다(DB_ONLY 일 때만 받음)
    if not only or DELTA:
        try:
            _ss = timing_call('screen_sync.py', lambda: subprocess.call([py, os.path.join(ROOT, 'tools', 'CommonSync', 'screen_sync.py'), mid], cwd=ROOT, timeout=600))
            if _ss == 6:
                # 2026-11-20 SCP0028 · SSP0014 사고: 화면이 쓰는 공용 파일이 없어 화면이 열리지 않는데 시험 80개와 AI 판정 검토를 끝까지 돌았다(화면 열기 실패 109회 · 미검증 1,314행 · AI 묶음 224개).
                #   화면이 열리지 않는 것이 확정이면 측정을 시작하지 않는다. 원장은 직전 판을 그대로 둔다
                print(f'[ERROR] 화면 진입 불가 — 화면 파일이 쓰는 공용 파일이 로컬과 공통 저장소에 없음 · CheckList 를 시작하지 않음 · Doc/verify/{mid}/screen_sync.json', flush=True)
                return 6
            if _ss != 0:
                print(f'[WARN] 화면 소스 받기 실패(exit {_ss}) — 현재 로컬 소스로 CheckList 진행 · Doc/verify/{mid}/screen_sync.json')
        except Exception as _e:
            print(f'[WARN] 화면 소스 받기 실행 오류({type(_e).__name__}) — 현재 로컬 소스로 CheckList 진행')
    if RS['on']:
        # 2026-11-23 개선안 20261123162019_SELF: 단계별 지문 비교. run_verify.py 또는 첫 단계가 쓰는 파일이 바뀌면 처음부터(resume.refuse),
        #   뒤 단계만 바뀌었으면 그 단계부터(앞 단계 유지). 옛 기록(단일 지문)은 종전처럼 처음부터
        try:
            _st, _ch = rs_src_check(mid)
        except Exception as _e:
            _st, _ch = RS_ORDER[0], [f'(지문 비교 오류 {type(_e).__name__}: {str(_e)[:80]})']
        if _st == RS_ORDER[0]:
            rs_refuse(mid, a, only, f'소스 지문이 다름(바뀐 파일 {rs_short(_ch)})', 'source_fp', _ch)
        elif _st:
            rs_rewind(mid, _st, _ch)
    # 2026-11-29 개선안 20261129070307_SELF: 실행 전체 부하 기록. 이어 쓰기 = 재개 실행, E2E 를 돌리지 않는 실행(--static, --skip-e2e)은 앞 측정 기록을 지우지 않음
    load_start(os.path.join(ROOT, 'Doc', 'verify', mid), bool(RS['on'] or a.static or a.skip_e2e), '진입 확인')
    # 2026-11-20 A1 진입 확인 선행 — 화면이 열리지 않으면 측정(사전 작업 · E2E 80개 · AI 검토)을 시작하지 않는다. 끄기 = VERIFY_PREFLIGHT=off
    if not only and not a.static and os.environ.get('VERIFY_PREFLIGHT', 'on') != 'off':
        try:
            if not timing_call('진입 확인', lambda: preflight_open(mid), lambda r: 0 if r else 7):
                STOP_AT['step'] = '진입 확인'   # 2026-12-04 개선안 20261202140851_INC: 종료 코드 7 은 판정 단계와 같이 씀 → result.json 멈춘 단계를 '진입 확인'으로 적음
                engine_gate('진입 실패')   # 2026-12-04 개선안 20261202141410_VISION_2: 측정을 시작하지 않으므로 엔진 점검 생략(행만 남김)
                return 7
        except Exception as _e:
            print(f'[WARN] 진입 확인 실행 오류({type(_e).__name__}: {str(_e)[:120]}) — 종전처럼 측정 진행', flush=True)
    # 2026-12-04 개선안 20261202141410_VISION_2: 엔진 점검 = 진입 확인 뒤(진입 성공, 진입 확인을 하지 않는 --only, --static, VERIFY_PREFLIGHT=off)
    _gr = engine_gate()
    if _gr:
        run_mode_restore(_rmf, _rm_prev)   # 차단은 화면 판정이 아니므로 run_mode.json 을 이번 실행 전 상태로(결과 봉투는 GATE_BLOCKED 로 안 씀)
        return _gr
    # 2026-11-12 T253(사용자 상시 지시 — DB 실행 5분 이상 알림 · 30분 이상 종료): 감시가 없으면 띄운다. 세부 수에 넣지 않는 보조 호출(실패해도 체인 계속)
    # 2026-11-25 개선안 20261123223110_SELF_5(규칙 R65 'CheckList 시작 때 켜지고 끝나면 꺼짐'): 이번 실행이 띄운 감시 pid 를 기억했다가
    #   마지막 단계 뒤 finally 에서 그 감시만 끈다(--stop-watch --pid). 다른 CheckList 가 실행 중이면 db_orphan_sessions.py 가 끄지 않는다
    _watch_pid = 0
    try:
        _w = subprocess.run([py, os.path.join(HERE, 'db_orphan_sessions.py'), '--ensure-watch'], timeout=90, capture_output=True, text=True, encoding='utf-8', errors='replace')
        _wo = (_w.stdout or '').rstrip()
        if _wo:
            print(_wo, flush=True)
        _m = re.search(r'\[DB 감시\] 시작\(pid (\d+)\)', _wo)
        _watch_pid = int(_m.group(1)) if _m else 0
    except Exception as e_w:
        print(f'[WARN] DB 감시 기동 실패(미기동): {str(e_w)[:120]}')

    def _fe_storm():   # 2026-11-30: FE 개발 서버 CPU 점검(6초, 다른 단계를 기다리게 하지 않음). E2E 전이라 화면 요청이 적은 때
        try:
            import server_guard as _sg
            s = _sg.fe_storm()
            if s:
                print(f'[WARN] FE 5173 개발 서버(pid {s[0]})가 CPU 코어 {s[1]}% 사용. 다른 화면 실행이 없다면 파일 감시 알림 반복 상태(감시 중인 폴더가 지워짐), VM FE 재기동으로 풀림', flush=True)
        except Exception as e_s:
            print(f'[WARN] FE CPU 점검 못 함: {str(e_s)[:100]}', flush=True)
    import threading as _thr
    _thr.Thread(target=_fe_storm, daemon=True).start()
    try:
        rc = stage_pre(py, mid, asis, a, only)
        if rc:
            return rc
        rc = stage_facts(py, mid, asis, a, only)
        if isinstance(rc, int):
            return rc
        only = rc
        return main_after_facts(py, mid, asis, a, only)
    finally:
        if _watch_pid:
            try:
                subprocess.run([py, os.path.join(HERE, 'db_orphan_sessions.py'), '--stop-watch', '--pid', str(_watch_pid), '--except-pid', str(os.getpid())], timeout=90)
            except Exception as e_w:
                print(f'[WARN] DB 감시 종료 실패(pid {_watch_pid}): {str(e_w)[:120]}')


def stage_pre(py, mid, asis, a, only):
    if rs_done('pre'):
        rs_skip('pre'); return 0
    stage('pre'); rs_stage_start('pre')
    rc_pre = run([py, os.path.join(HERE, 'prereq.py'), mid, '--asis', asis] + (['--skip-e2e'] if a.skip_e2e else []))
    if rc_pre:
        # 2026-10-30: E2E plan·스펙·smoke 가 없으면 FAIL(종전엔 MANUAL/ERROR 로 기록만 하고 진행 → SCP0111 smoke 근거 규칙 전부 미측정 · T13). rc 5 = 서버/잠금(환경)
        print(f"[FAIL] 사전 작업 미충족 — Doc/verify/{mid}/prereq.json 확인({'FE/BE 미기동 또는 다른 E2E 실행 중' if rc_pre == 5 else 'AS-IS Fact Pack·TO-BE 화면·E2E plan/스펙/smoke 중 생산 실패'})")
        return 5 if rc_pre == 5 else 6
    # 2026-11-19 사용자 지시(AI 검토 · 적용 단계 '사용자의견 자동 처리'): 지난 CheckList 에 적은 사용자의견 중 검사엔진 판정이 아직 그대로인 것을 Claude 가 읽고
    #   처리 구분(엔진오판·룰등록·결함유지·질문답)·근거·답을 만든다(opinion_intake.csv). 판정은 바꾸지 않는다 · 실패해도 체인 계속 · 부분 재판정(--only)·정적 게이트는 건너뜀
    if not (only or a.static):
        llm_step('opinion', [py, os.path.join(HERE, 'opinion_intake.py'), mid])
    # 2026-11-18 사용자: "CheckList 생성 시 테스트의 모든 단계까지를 테스트 · 테스트 4단계가 CheckList 에 포함" — smoke(사전 작업) 다음에
    #   crud · auth · authcrud 를 같은 실행기(run-e2e.cmd, 화면별 잠금)로 돌린다. 결과가 최신이면 재사용 · 저장 종류는 VERIFY_NO_SAVE=1 이면 건너뜀(미검증 행).
    #   판정 반입 = e2e_suite_ingest.py(eg_ingest 뒤). E2E 를 돌리지 않는 실행(--skip-e2e · --static · --only)은 건너뛰고 직전 결과만 반입한다
    if not (a.skip_e2e or a.static or only) or (only and 'suite' in DSTAGES):
        try:
            _kinds = [k for k in os.environ.get('VERIFY_SUITE_KINDS', '').split(',') if k in ('crud', 'auth', 'authcrud')] if SETTLE else []
            _t_s = time.time()   # 2026-11-26 시간 기록: E2E 4종(SCP0005 21:09~21:17 8.2분)이 _timing.csv 에 없어 미귀속 시간으로 남던 것
            _rc_s = subprocess.call([py, os.path.join(HERE, 'e2e_suite.py'), mid] + (['--kinds', ','.join(_kinds)] if _kinds else []), cwd=ROOT)
            timing_add('e2e_suite.py', _t_s, _rc_s)
            SUITE_RAN.update(_kinds or ['crud', 'auth', 'authcrud'])
        except Exception as e_s:
            print(f'[ERROR] E2E 4종(crud·auth·authcrud) 실행 실패: {str(e_s)[:200]} — 원장에 미검증 행으로 남는다', flush=True)
    rs_stage_done('pre')
    return 0


def stage_facts(py, mid, asis, a, only):
    """반환 = only(수정분 재점검이 넓힌 범위 포함), 실패면 종료코드(int)"""
    if rs_done('facts'):
        rs_skip('facts'); return only
    # 순서: gridcols(프레임워크 기본값 CSV 기록) → dyncols(기본값 인용) → cellrules/lockrules(동적 패밀리 키 공유) — 2026-10-30 WP1/WP7
    stage('facts'); rs_stage_start('facts')
    # 2026-11-12 T266(C1-27): 사실 파일의 대소문자 혼합 컬럼 상수 이름(DefColumns.EditFlag·Division·Project …)을 선언 값(EDIT_FLAG·DIVISION_ID·PROJECT_CODE)으로 — 뒤 도구 25개·검증 스펙이 읽기 전에 한 번(멱등 · 실패해도 계속)
    run([py, os.path.join(HERE, 'facts_defcols.py'), asis])
    for s in ('facts_gridcols.py', 'facts_dyncols.py', 'facts_cellclear.py', 'facts_cellrules.py', 'facts_lockrules.py', 'facts_combosrc.py', 'facts_combovalues.py', 'facts_sortrules.py', 'facts_prereq.py'):  # facts_prereq = 선행 칸(2026-11-09 T176) · combovalues = AS-IS 원천 후보 값(2026-10-28 C2 분기 후보 대조)
        if run([py, os.path.join(HERE, s), asis]):
            return 6
    # 2026-11-10 T178: TO-BE 메타 셀 팝업 컬럼(CR-100 대상)을 E2E 전에 갱신 — 종전엔 eg 단계(E2E 뒤)에서만 만들어 첫 실행 @verify 가 빈 목록을 읽었다.
    #   읽기 전용 DB 조회 · 실패해도 중단하지 않는다(eg 단계가 다시 만든다 · 없으면 CR-100 미적용 = 종전 판정)
    run([py, '-I', os.path.join(HERE, 'facts_popup_meta.py'), mid])
    # 2026-11-10 T212: AS-IS 저장 SP 가 저장마다 새 키로 행을 쌓는 표(append_tables.csv) — F7 '2회 저장 행 수' 가 AS-IS 동작을 결함으로 보지 않게. 실패해도 중단하지 않음(없으면 종전 판정)
    run([py, '-I', os.path.join(HERE, 'facts_append_tables.py'), asis])
    # 2026-11-26 T662: 상세 시트 진입 사실(sheet_nav.json drill) — AS-IS 그리드 더블클릭 → ChangeSheet 원문에서 만든다. E2E(clickSheetTab)가 이 사실로 상세 시트에 들어간다. 실패해도 중단하지 않음
    run([py, os.path.join(HERE, 'sheet_nav_gen.py'), mid, '--asis', asis])
    # 2026-11-26 R241(VMO 20261126153056_SELF_3): 폼 저장형 시나리오(form_scenarios.json) — AS-IS 단추 사슬의 메시지 가드·입력칸·저장 SP 원문에서 만든다.
    #   E2E(@formsetup·_trace)가 이 파일로 E4 메시지 행을 잰다. 사람이 쓴 파일(_gen 없음)은 덮지 않음 · 보고 form_scen_gen.json · 실패해도 중단하지 않음
    run([py, os.path.join(HERE, 'form_scen_gen.py'), mid, '--asis', asis])
    # 2026-11-19 사용자 지시(AI 검토 · 적용 단계 'AS-IS 사실 추출 검토'): 위에서 보강한 사실 추출본을 Claude 가 화면 원문과 대조해 누락·오추출 후보를 낸다(llm_facts.csv).
    #   원문·추출본이 지난 검토와 같으면 호출 없음(캐시). 사실 파일은 고치지 않는다 · 실패해도 체인 계속
    llm_step('facts', [py, os.path.join(HERE, 'llm_facts.py'), mid], skip='정적 게이트' if a.static else ('해소 확인 재측정, 처리 대상 FACT 행 없음' if SETTLE and os.environ.get('VERIFY_SETTLE_FACT') != '1' else ''))
    # 2026-11-04 W8-2 ②: 자동 기대 행 재생성 — 방금 보강한 AS-IS 사실·TO-BE 메타로 Doc/verify/<ID>/auto_expect/ 를 다시 만든다(손 행 불변).
    #   자동 행은 기본으로 원장·E2E 가 읽는다(2026-11-05 사용자 지시) → 생성 실패 시 낡은 행 측정 방지로 중단 · VERIFY_AUTO=0(끔)이면 경고만.
    if run([py, os.path.join(HERE, 'gen_expect.py'), mid, '--asis', asis]):
        if os.environ.get('VERIFY_AUTO', '1') != '0':
            print('[FAIL] 자동 기대 행 생성 실패(gen_expect.py) — 자동 행 켜짐(기본)이라 낡은 자동 행 측정을 막으려고 중단')
            return 6
        print('[WARN] 자동 기대 행 생성 실패(gen_expect.py) — VERIFY_AUTO=0(자동 행 끔)이라 이번 판정에는 영향 없음')
    # 2026-11-05 W8-5: 데이터 전제 프로필(Doc/verify/<ID>/scenario_env.json) — 시나리오 '조회 0행' ERROR 근거에 전제 요약 첨부용 · 실패해도 판정 영향 없음(근거 문구만 빠짐)
    if run([py, os.path.join(HERE, 'scenario_env.py'), mid]):
        print('[WARN] 데이터 전제 프로필 생성 실패(scenario_env.py) — 0행 ERROR 근거에 전제 요약이 빠진다')
    # 2026-12-02 개선안 20261202070651_SELF_2: 조회조건 계획(Doc/verify/<ID>/cond_plan.json)을 E2E 앞에서 만든다 — diff 단계 sheet_data_cond 는 E2E 뒤라 그 실행이 읽지 못함.
    #   호출 기록은 앞 실행이 남긴 sqllog_calls.json 을 읽는다. 조회 PROC 만, 화면 180초 상한 · 실패해도 중단하지 않음(있는 계획 또는 종전 순회)
    #   --static, --only, 해소 재측정(--only 로만 돎)은 있는 cond_plan.json 을 그대로 씀
    if a.static or only:
        sub('cond_plan.py', '정적 게이트, 있는 cond_plan.json 사용' if a.static else '부분 재측정, 있는 cond_plan.json 사용')
    elif run([py, os.path.join(HERE, 'cond_plan.py'), mid]):
        print('[WARN] 조회조건 계획 생성 실패(cond_plan.py), 새 계획 없이 진행(판정 영향 없음)')
    _led = os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv')
    if DELTA and only and os.path.exists(_led):
        shutil.copy2(_led, _led + '.prev')
    # 2026-12-02 E2E 시험 재사용(e2e_reuse.py): ledger.py 가 판정 칸을 다시 채우기 전 지난 판정 원장을 남김(재사용 조건 '지난 판정 PASS·NA')
    #   판정이 끝난 원장(E2E 판정 행이 있음)만 남김. facts 단계 재개처럼 이미 다시 만든 원장(판정 칸 비움)이면 지난 사본을 그대로 둠
    try:
        csv.field_size_limit(10 ** 8)
        if os.path.exists(_led) and any((r_.get('tobe_ref') or '').startswith('E2E') for r_ in csv.DictReader(open(_led, encoding='utf-8-sig'))):
            shutil.copy2(_led, os.path.join(os.path.dirname(_led), 'verify_ledger.judged.csv'))
    except (OSError, csv.Error) as _e:
        print(f'[WARN] 지난 판정 원장 사본 실패({_e}), 이번 E2E 시험 재사용 판단은 지난 사본 기준', flush=True)
    if run([py, os.path.join(HERE, 'ledger.py'), mid, '--asis', asis]):
        return 6
    # 2026-11-20 구간 B(사용자 지시 '기준을 잘 정리하는 것부터'): AS-IS 파싱·AS-IS 실측·TO-BE 룰을 화면 요소에 묶은 기준 원장(Doc/verify/<ID>/criteria/).
    #   다른 문서 행(결함 유형·확정 요구) 정리와 TO-BE 룰 결합은 AI(입력 내용이 같으면 호출 없음) · judge 가 판정 끝에 반영 · 실패해도 체인 계속
    llm_step('criteria', [py, os.path.join(HERE, 'criteria_build.py'), mid])
    if DELTA and only and os.path.exists(_led + '.prev'):
        # 2026-11-20 수정분 재점검: 원장을 다시 만든 뒤 새로 생긴 행 · 조건이 바뀐 행의 규칙은 재측정 범위에 넣는다(지난 결과가 없거나 다른 조건으로 잰 결과라 유지할 수 없음)
        try:
            _old = {r['row_id']: r for r in csv.DictReader(open(_led + '.prev', encoding='utf-8-sig'))}
            _add = {r['rule_id'] for r in csv.DictReader(open(_led, encoding='utf-8-sig')) if r.get('rule_id') and (r['row_id'] not in _old or (r.get('condition') or '') != (_old[r['row_id']].get('condition') or '') or (r.get('expected') or '') != (_old[r['row_id']].get('expected') or ''))}
            _add = {x.upper() for x in _add} - only
            if _add:
                print(f"[수정분] 원장에 새로 생기거나 조건·기대가 바뀐 행의 규칙 {len(_add)}개를 재측정 범위에 더함: {','.join(sorted(_add))[:300]}", flush=True)
                only |= _add
                try:
                    _rm = os.path.join(ROOT, 'Doc', 'verify', mid, 'run_mode.json'); _j = json.load(open(_rm, encoding='utf-8')); _j['rules'] = sorted(only); _j['added_by_ledger'] = sorted(_add); json.dump(_j, open(_rm, 'w', encoding='utf-8'), ensure_ascii=False)
                except (OSError, ValueError):
                    pass
        except (OSError, KeyError) as _e:
            print(f'[WARN] 수정분 원장 비교 실패({_e}) — 범위 그대로', flush=True)
    rs_stage_done('facts', only=sorted(only))
    return only


def main_after_facts(py, mid, asis, a, only):
    if rs_done('static'):
        rs_skip('static'); _v = RS['p']['vars']
        blockers, hard_blockers, blocked = _v.get('blockers') or [], _v.get('hard_blockers') or [], bool(_v.get('blocked'))
    else:
        rc = stage_static(py, mid, asis, a)
        if isinstance(rc, int):
            return rc
        blockers, hard_blockers, blocked = rc
    return main_e2e_on(py, mid, asis, a, only, blocked)


def stage_static(py, mid, asis, a):
    # 2026-10-26 사용자 지시 — 대조표 전 행이 검증 대상(오류 수정 아님, 검증의 빈틈 0 이 목적)
    #   syn_check: BE 계정(SCMP_APP)이 부르는 PKG·콤보 SQL 객체의 시노님/권한(Doc/verify/<ID>/syn_check.csv)
    #   mapping_trace --to-ledger: 대조표 행 × 검사 카탈로그 → 원장 연결 없는 검사 인스턴스를 source=TRACE 행으로 편입(정적 검사 결과 포함)
    #     → 아래 E2E 에서 검증 엔진(_trace.spec.ts @trace)이 실행 · judge 가 반입
    stage('static'); rs_stage_start('static')
    run([py, os.path.join(HERE, 'syn_check.py'), mid])
    # 차단 게이트(2026-10-29): 앱 계정이 접근 못 하는 객체(SYN_MISSING·PRIV_MISSING·TARGET_MISSING·INVALID)가 있으면 화면 조회·콤보가 ORA-00942 로 전부 막혀
    #   검증엔진 테스트가 줄줄이 중단되고(SCP0020 17/22 · SCP0111 18/22) 그 결과가 허위 FAIL 수백 건으로 번진다 → E2E 를 생략하고 차단 원인 1건을 조치 필요 1번으로 올린다(--force-e2e 로 강행 가능)
    blockers = []
    try:
        import csv as _csv
        with open(os.path.join(ROOT, 'Doc', 'verify', mid, 'syn_check.csv'), encoding='utf-8-sig') as f:
            blockers = [x for x in _csv.DictReader(f) if x.get('kind') != 'NOTE' and (x.get('verdict') or 'OK') != 'OK']
    except Exception:
        blockers = []
    if blockers:
        # 2026-10-29 사용자: 시노님이 없어 실행이 안 되면 시노님을 추가하고 오류 이력을 남긴다 → syn_fix(SCM_MGR 로 CREATE SYNONYM · 권한 가능하면 GRANT · 이력 _synonym_history.csv) 뒤 재검사
        print(f"\n⚠ 앱 계정 접근 불가 객체 {len(blockers)}건 → 시노님 자동 보완(syn_fix) 실행")
        run([py, os.path.join(HERE, 'syn_fix.py'), mid])
        try:
            with open(os.path.join(ROOT, 'Doc', 'verify', mid, 'syn_check.csv'), encoding='utf-8-sig') as f:
                blockers = [x for x in _csv.DictReader(f) if x.get('kind') != 'NOTE' and (x.get('verdict') or 'OK') != 'OK']
        except Exception:
            pass
        if not blockers:
            print('   → 시노님 보완으로 해소 — E2E 진행(이력: Doc/verify/_synonym_history.csv)')
    else:
        sub('syn_fix.py', '앱 계정 접근 불가 객체 없음')
    # 2026-10-29(사용자 승인): 콤보 SQL 객체(kind=COMBO)만 문제면 메인 조회(DEFINER 패키지)는 정상이므로 E2E 를 진행하고 콤보 의존 검사만 차단 영향으로 — PROC·META 문제만 전면 차단
    hard_blockers = [x for x in blockers if x.get('kind') in ('PROC', 'META')]
    if blockers and not hard_blockers:
        print(f"   → 콤보 SQL 객체 {len(blockers)}건만 문제(메인 조회는 DEFINER 패키지로 정상) — E2E 진행 · 해당 콤보 의존 검사는 '부분 차단' 으로 판정")
    blocked = bool(hard_blockers) and not a.force_e2e
    if blockers:
        print(f"\n⛔ [차단] 앱 계정(SCMP_APP)이 접근할 수 없는 DB 객체 {len(blockers)}건 — " + ' · '.join(f"{x['name']}({x['verdict']}, {x['source']})" for x in blockers[:6]))
        print('   → ' + ('E2E 생략 · CheckList 는 차단 원인 1건(조치 필요)과 미검증(차단)으로 작성 · 시노님 생성 후 재실행' if blocked else '--force-e2e: 차단 상태로 E2E 강행(테스트 중단·허위 FAIL 가능)'))
        if blocked:
            pj = os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e', 'results.json')
            if os.path.exists(pj):
                os.replace(pj, pj + '.prev')  # 이전 실행의 테스트 결과가 이번 차단 판정에 섞이지 않게
            ej = os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_results.json')
            if os.path.exists(ej):
                os.replace(ej, ej + '.prev')  # 차단된 이전 실행의 E2E 판정도 반입하지 않는다(미실행 = ERROR 로 남김)
    run([py, os.path.join(HERE, 'sort_check.py'), mid, '--asis', asis])  # A6 결과 정렬 — AS-IS SP ORDER BY ↔ TO-BE PKG ORDER BY(ALL_SOURCE 새로 조회)
    run([py, os.path.join(HERE, 'align_check.py'), mid, '--asis', asis])  # H1 가로 정렬 — AS-IS 정렬 ↔ TO-BE 메타 HORIZONTAL_ALIGN_CODE (2026-10-27)
    run([py, os.path.join(HERE, 'popup_args_check.py'), mid, '--asis', asis])  # G5 팝업 조건 연동 — AS-IS 팝업 인자 ↔ TO-BE 모달 전달값·조회조건 연동 (2026-10-29)
    run([py, os.path.join(HERE, 'popup_data_check.py'), mid, '--asis', asis])
    run([py, os.path.join(HERE, 'f10_check.py'), mid])  # F10 저장 트랜잭션 원자성 — 저장 PROC+하위 호출 본문 COMMIT/TRUNCATE/DDL(2026-10-30 WP9)  # M3 팝업 목록 — AS-IS 개인화 팝업 ↔ TO-BE 메타 PROC Division 값별 행수(2026-10-30 SCP0100 Measure 0건)
    run([py, os.path.join(ROOT, 'tools', 'DbConn', 'golden.py'), mid])  # A1 건수·A7 컬럼별 값 — AS-IS SP ↔ TO-BE PROC 같은 인자 동시 실행(GET 만, 2026-10-27 체인 편입)
    run([py, os.path.join(HERE, 'b7_check.py'), mid, '--asis', asis])  # B7(a) 저장 대상 ∩ 콤보 원천 — E2E B7 테스트가 결과를 싣는다(2026-10-28)
    if run([py, os.path.join(HERE, 'mapping_trace.py'), mid, '--asis', asis, '--to-ledger']):
        return 9
    rs_stage_done('static', blockers=blockers, hard_blockers=hard_blockers, blocked=blocked)
    return blockers, hard_blockers, blocked


def main_e2e_on(py, mid, asis, a, only, blocked):
    if not a.skip_e2e and not blocked and rs_done('e2e') and rs_done('eg') and not RS['p']['vars'].get('formsetup_done'):
        rs_skip('e2e'); rs_skip('eg')
    elif not a.skip_e2e and not blocked:
        e2e_done = rs_done('e2e'); e2e_resume = RS['on'] and not e2e_done and RS['p'].get('cur') == 'e2e'
        if e2e_resume and os.path.exists(os.path.join(ROOT, 'Doc', 'verify', mid, 'form_scenarios.json')) and not RS['p']['vars'].get('formsetup_done'):
            # 폼 저장형 화면: 준비(@formsetup) 기록이 없거나 정리(@formteardown)까지 끝난 실행, 끝난 시험이 다른 준비 데이터로 잰 것일 수 있어 E2E 단계는 새 실행 ID 로 처음부터
            RS['p']['run_id'] = time.strftime('%Y%m%d%H%M%S'); rs_save(); e2e_resume = False
            print(f"[VM_INNER] run_verify run_id={RS['p']['run_id']}", flush=True)   # 재개 원장 참조(새 실행 ID)
            print(f"[재개 거부] E2E 단계: 폼 저장형 준비 기록 없음 → 새 실행 ID {RS['p']['run_id']} 로 E2E 단계 처음부터", flush=True)
        if e2e_done:
            rs_skip('e2e')
        else:
            stage('e2e', f'tier {a.tier}' + (', 이어서(끝난 시험 다음부터)' if e2e_resume else '')); rs_stage_start('e2e')
            asis_bg_start(py, mid, a, only)   # 2026-12-02 S6
        guard_servers('E2E 검증엔진')
        # 2026-11-09 T173(SSP0024·SSP0025 시험 저장 잔존): cleanup_spec.json 정의가 없는 화면은 E2E 실저장 뒤 restore_touched 가 'ERROR 표 없음'·cleanup_marker 가 SKIP 으로 끝나
        #   사내 DB 에 시험 행(SSP0025 신규 1행)·감사 칸·이력 2행(SSP0024)이 남았다. 실저장 전에 저장 PROC DML 대상으로 정의를 자동 생성한다(수기 정의는 건드리지 않음)
        try:
            _has_spec = mid in json.load(open(os.path.join(HERE, 'cleanup_spec.json'), encoding='utf-8'))
        except (OSError, ValueError):
            _has_spec = False
        if not _has_spec:
            print(f'[cleanup_spec] {mid} 정의 없음 → gen_cleanup_spec.py --write (실저장 정리·복원 대상 표 자동 생성)')
            if run([py, os.path.join(HERE, 'gen_cleanup_spec.py'), mid, '--write']):
                print(f'[WARN] {mid} cleanup_spec 자동 생성 실패 — 실저장 시험 행이 남을 수 있음(체인 끝 restore_touched/cleanup_marker 결과 확인)')
        with open(os.path.join(E2E, 'e2e.config.json'), encoding='utf-8-sig') as f:
            cfg = json.load(f)
        urls = {'FE': cfg['feUrl'], 'BE': cfg['beUrl']}
        down = [n for n, u in urls.items() if not reachable(u)]
        if down:
            print(f"[FAIL] {' · '.join(f'{n}({urls[n]})' for n in down)} 미응답(최대 2분 재시도 뒤) — 서버 기동 후 다시 실행(☕ BE Start / 🎨 FE Start). E2E 판정 없이 문서를 만들려면 --skip-e2e")
            return 5
        # 2026-10-28: 화면별 잠금(runlock 'verify <ID>') — 다른 화면의 CheckList 는 동시에 돌고, 같은 화면만 끝나기를 기다린다(최대 120분 · 30초 폴링)
        if not verify_lock_acquire(mid):   # 2026-12-10 개선안 20261202083153_SELF: 대기 루프를 함수로 옮김(대기 초 = 경과 초)
            return 4
        # 2026-10-29: 동시 E2E 상한(슬롯 잠금) — 5화면 동시 실행에서 BE 커넥션 풀(maxPoolSize 10) 고갈 → 로그인 401(-9998)·콤보 60초 대기 → 검증엔진(@trace) 미기동(SCP0020·SCP0096·SCP0111 21:24~26)
        #   + CPU 포화로 15분 타임아웃(SCP0111 B1·B2). e2e.config.json verifyMaxConcurrent(기본 3 · 환경변수 VERIFY_MAX_CONCURRENT) 개까지만 동시에 E2E 를 돌리고 넘치면 빈 슬롯까지 대기(30초 폴링 · 최대 120분).
        # 2026-11-05 사용자 지시: 동시 상한 해제 — 0(또는 음수) = 무제한(슬롯 잠금 생략). 값 미설정일 때만 기본 3.
        _mp = os.environ.get('VERIFY_MAX_CONCURRENT')
        if _mp is None or str(_mp).strip() == '': _mp = cfg.get('verifyMaxConcurrent', 3)
        max_par = int(_mp)
        slot = None
        if max_par > 0:   # 2026-12-10 개선안 20261202083153_SELF: 슬롯 대기 루프를 함수로 옮김(대기 초 = 경과 초, 획득 문구도 함수 안)
            slot = verify_slot_acquire(mid, max_par)
            if slot is None:
                return 4
        if max_par <= 0:
            # 2026-11-06 사용자 지시: "컴의 부하가 허용하면 멀티작업 · 동시 수행이 안 되는 항목은 대기 후 진행" — verifyMaxConcurrent 0 = 부하 기반 자동 입장
            adm = admit_by_load(mid, cfg)
            if adm is not True:
                print(f'[FAIL] {mid} 부하 대기 초과 — {adm}')
                subprocess.run(['node', 'runlock.js', 'release', 'verify', mid], cwd=E2E, capture_output=True)
                return 4
        try:
            out_dir = os.path.join(ROOT, 'Doc', 'verify', mid)
            res_json = os.path.join(out_dir, 'e2e_results.json')
            if e2e_resume or e2e_done:
                # 2026-11-20 작업 재개: 같은 실행 ID 로 이어 돈다, 시작 정리(e2e_results.json → .prev, calls/, shots/ 삭제)를 하지 않는다(끝난 시험의 결과, 포착을 그대로 씀)
                print(f"[재개] E2E 시작 정리 생략, 실행 ID {RS['p']['run_id']} 결과(e2e_results.json, calls/, e2e/shots/) 유지", flush=True)
            # 2026-12-02 사용자 지시(E2E 시험 재사용): 전체기능 재점검(전체 실행, tier all)은 소스·검사엔진 변경이 없고 지난 결과가 PASS 인 시험을 다시 돌리지 않음.
            #   첫 시험, 오류·판정필요·FAIL, 소스 수정, 검사엔진 수정이면 재측정. 판단 = e2e_reuse.decide, 끄기 = VERIFY_E2E_REUSE=0
            _ru = None; _ru_carry = ''; _t_e2e0 = time.time()
            if not (e2e_resume or e2e_done or only) and a.tier == 'all':
                try:
                    import e2e_reuse, e2e_shard as _sh0
                    _tl = _sh0.list_tests(E2E, dict(os.environ, VERIFY_ID=mid, VERIFY_RUN_ID=RS['p']['run_id']), ['_verify', '_trace', '_snap'], ['--grep', '@verify|@trace|@snap'])
                    if _tl:
                        _ru = e2e_reuse.decide(mid, _tl, a.tier)
                        print(f"[재사용] E2E 시험 {len(_tl)}개 중 재사용 {len(_ru['reuse'])} · 재측정 {len(_ru['rerun'])}"
                              + (f" · 전부 재측정: {_ru['all_why']}" if _ru['all_why'] else ' · ' + ', '.join(f'{k} {v}' for k, v in sorted(_ru['why'].items(), key=lambda x: -x[1])))
                              + (f" · 맡는 시험 없는 미해결 행 {_ru['orphan']}(판정 단계에서 다시 계산)" if _ru.get('orphan') else ''), flush=True)
                    else:
                        print('[재사용] E2E 시험 목록을 못 읽음 → 재사용 없이 전부 실행', flush=True)
                except Exception as _e:
                    print(f'[WARN] E2E 시험 재사용 판단 실패({type(_e).__name__}: {str(_e)[:160]}) → 재사용 없이 전부 실행', flush=True); _ru = None
            if _ru and _ru['reuse'] and not (e2e_resume or e2e_done):
                # 재사용 시험의 결과 행, 포착(calls/), FAIL 캡처(shots/)를 그대로 두고 다시 도는 시험 결과로 행 단위 병합(--only 와 같은 방식)
                try:
                    _ru_carry = e2e_reuse.prepare(mid, _ru, out_dir)
                except Exception as _e:
                    print(f'[WARN] E2E 재사용 준비 실패({type(_e).__name__}: {str(_e)[:160]}) → 재사용 없이 전부 실행', flush=True); _ru_carry = ''
                    _ru = dict(_ru, reuse=[], rerun=list(_ru['reuse']) + list(_ru['rerun']))
            if e2e_resume or e2e_done or _ru_carry:
                pass   # 재개 = 위 안내대로 시작 정리 없음, 재사용 = prepare 가 정리함
            else:
                if os.path.exists(res_json) and a.tier != 'slow' and not only:  # slow 는 fast 결과에 합친다, --only 는 이전 결과 위에 행 단위 병합(flush)
                    os.replace(res_json, res_json + '.prev')  # 이전 실행 결과가 이번 판정에 섞이지 않게
                shots_dir = os.path.join(out_dir, 'e2e', 'shots')  # 2026-10-30 테스트결과서 FAIL 캡처, 이전 실행분 제거
                if os.path.isdir(shots_dir):
                    shutil.rmtree(shots_dir, ignore_errors=True)
                calls_dir = os.path.join(out_dir, 'calls')  # 2026-11-06 플랜 2-1: 이전 실행의 call-proc 포착이 차등 검증에 섞이지 않게
                if os.path.isdir(calls_dir) and a.tier != 'slow' and not only:  # --only 는 일부 테스트만 → 이전 포착 보존
                    shutil.rmtree(calls_dir, ignore_errors=True)
            with open(os.path.join(out_dir, 'tier.json'), 'w', encoding='utf-8') as tf:
                json.dump({'tier': a.tier, 'slow_pending': a.tier == 'fast'}, tf)
            # 동적 포트 고갈이면 E2E·DB 가 전부 네트워크 오류로 무너져 측정이 무의미하다(2026-10-29·11-01 SMSNotifier 소켓 16,000+ 재발)
            #   2026-11-05: netstat 은 Bound 소켓을 안 보여 준다(SMSNotifier 16,161개 전부 Bound · netstat 184줄 → 게이트 통과 → Chromium ERR_CONNECTION_FAILED)
            #   → Get-NetTCPConnection 전체 수(Bound 포함)를 기준으로 하고, 실패할 때만 netstat 으로 대체
            ns, src = -1, 'Get-NetTCPConnection'
            try:
                o = subprocess.run(['powershell', '-NoProfile', '-Command', '(Get-NetTCPConnection).Count'], capture_output=True, text=True, timeout=180, errors='replace').stdout.strip()
                ns = int(o.splitlines()[-1]) if o else -1
            except Exception:
                ns = -1
            if ns < 0:
                src = 'netstat(Bound 미포함)'
                try:
                    ns = subprocess.run(['netstat', '-an', '-p', 'TCP'], capture_output=True, text=True, timeout=60, errors='replace').stdout.count('\n')
                except Exception:
                    ns = -1
            print(f'[INFO] TCP 항목 {ns}개({src})', flush=True)
            if ns >= 14000:
                print(f'[FAIL] 동적 포트 고갈 의심 — TCP {ns}개. E2E 를 시작하지 않는다. 점유 프로세스 확인(Get-NetTCPConnection · 사내 보안 에이전트는 임의 종료 금지)', flush=True)
                return 5
            # 2026-11-20 작업 재개: 실행 ID 는 실행 시작에 1회 정한 값(진행 기록), 재개 때 같은 값으로 이어 기록, 병합한다
            env = dict(os.environ, VERIFY_RUN_ID=RS['p']['run_id'], VERIFY_ID=mid, E2E_RESULTS=os.path.join(out_dir, 'e2e'),
                       PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(out_dir, 'e2e', 'results.json'))
            # 2026-11-06 플랜 3-5: 스냅샷 형상 검사(_snap.spec.ts @snap)를 같은 실행에(알파벳 순 _snap → _trace → _verify · 잠금·입장 동일)
            tier_args = ['--grep', 'W4c'] if a.tier == 'slow' else (['--grep', '@verify|@trace|@snap', '--grep-invert', 'W4c'] if a.tier == 'fast' else ['--grep', '@verify|@trace|@snap'])
            spec_files = ['_verify', '_trace', '_snap']
            if _ru_carry and _ru['rerun']:
                tier_args = ['--grep', e2e_shard_grep(_ru['rerun'])]   # 재측정 시험만(제목 전체 일치)
            if only and e2e_done:
                env['VERIFY_ONLY'] = ','.join(sorted(only))  # E2E 가 끝난 재개, 시험 고르기, smoke 재실행 없음(팝업, 권한 검사기만)
            elif only:
                env['VERIFY_ONLY'] = ','.join(sorted(only))  # 2026-11-17: 부분 재판정 표시 — _formfix 준비가 폼 시나리오 결과 파일을 비우지 않게(이번에 안 도는 시나리오 결과 보존)
                # 2026-11-08 (b) 부분 재판정: judge.test_ownership(스펙 본문의 rule_id === 'X' 비교)으로 그 규칙을 판정하는 테스트 제목만 골라 --grep · 스냅샷 규칙이면 _snap 포함
                import re as _re
                sys.path.insert(0, HERE); import judge as _judge
                own = _judge.test_ownership([os.path.join(ROOT, 'Doc', 'e2e', 'specs', '_verify.spec.ts'), os.path.join(ROOT, 'Doc', 'e2e', 'specs', '_trace.spec.ts')])
                # 2026-11-23 20261121120359_VISION 재측정 단위 = 행: 수정분 재점검(VERIFY_DELTA)이고 delta_scope.json 이 행 단위(unit row)면
                #   미검증 행만으로 범위에 든 규칙은 그 행을 고르는 시험만 다시 돌린다(다른 시험의 행은 지난 E2E 결과가 행 단위 병합으로 남음).
                #   바뀐 시험·검사기·화면 소스가 판정하는 규칙(whole_rules), 원장 비교로 더한 규칙, 판정 파일에 없는 규칙은 종전처럼 규칙 전체. _rowt None = 규칙 단위
                _rowt = None; csv.field_size_limit(10 ** 8)
                if DELTA:
                    try:
                        import delta_scope as _ds
                        _vd = os.path.join(ROOT, 'Doc', 'verify', mid)
                        _prev = {x['row_id']: x for x in csv.DictReader(open(os.path.join(_vd, 'verify_ledger.csv.prev'), encoding='utf-8-sig'))}
                        _rowt = _ds.row_targets(json.load(open(os.path.join(_vd, 'delta_scope.json'), encoding='utf-8')), only,
                                                list(csv.DictReader(open(os.path.join(_vd, 'verify_ledger.csv'), encoding='utf-8-sig'))), _prev)
                    except Exception as _e:
                        print(f'[INFO] 재측정 단위 = 규칙(행 단위 범위 읽기 실패 {type(_e).__name__}: {str(_e)[:120]})', flush=True); _rowt = None
                    for _r in sorted(_rowt or {}):
                        # 대상 행을 고르는 시험을 못 찾은 규칙은 규칙 단위로 둔다(시험 0개로 줄여 측정이 빠지는 일을 막음)
                        _vs = [v_ for k_, v_ in own.items() if isinstance(k_, tuple) and (_r in (v_.get('rules') or set()) or _re.search(rf'(?<![A-Z0-9]){_re.escape(_r)}(?![A-Z0-9])', k_[1]))]
                        _vs += [v_ for rn_, pre_, suf_, v_ in own.get('_tmpl', []) if _r in (v_.get('rules') or set())]
                        if not any(_ds.rule_hit(_r, v_, _rowt) for v_ in _vs):
                            del _rowt[_r]
                    if _rowt:
                        print(f"[INFO] 재측정 단위 = 행: 규칙 {len(only)}개 중 {len(_rowt)}개는 대상 행 {sum(len(v_) for v_ in _rowt.values())}행을 고르는 시험만("
                              + ', '.join(f'{k_} {len(v_)}행' for k_, v_ in sorted(_rowt.items()))[:300] + ') · 나머지 규칙은 규칙 전체', flush=True)
                    else:
                        _rowt = None
                _hit = (lambda v_: _ds.test_hits(v_, only, _rowt)) if _rowt else (lambda v_: bool((v_.get('rules') or set()) & only))
                _rhit = (lambda r_, v_: _ds.rule_hit(r_, v_, _rowt)) if _rowt else (lambda r_, v_: True)
                _inscope = (lambda x_: _ds.row_in_scope(x_, only, _rowt)) if _rowt else (lambda x_: (x_.get('rule_id') or '').upper() in only)
                titles = [k[1] for k, v in own.items() if isinstance(k, tuple) and k[0] in ('verify', 'trace') and _hit(v)]
                titles += [pre for rn, pre, suf, v in own.get('_tmpl', []) if _hit(v) and pre]
                # 제목 토큰 보강 — 본문이 rule_id 비교 없이 target 정규식으로 행을 고르는 테스트(저장 세부 'F1·F6' · CRUD '(F1·F2·F4·F6)')는 제목의 규칙 토큰으로 잡는다
                titles += [k[1] for k in own if isinstance(k, tuple) and any(_re.search(rf'(?<![A-Z0-9]){_re.escape(r_)}(?![A-Z0-9])', k[1]) and _rhit(r_, own[k]) for r_ in only)]
                # 2026-11-10 T220(SSP0060 --only F7 이 '저장 세부' 테스트를 못 고름): 이 규칙의 원장 행 target 이 테스트 본문의 target 정규식과 맞으면 그 테스트도 재실행
                try:
                    _tg = [x.get('target') or '' for x in csv.DictReader(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'), encoding='utf-8-sig')) if _inscope(x)]
                    for k, v in own.items():
                        if not isinstance(k, tuple) or k[1] in titles: continue
                        for rx_ in v.get('target_res') or []:
                            try:
                                if any(_re.search(rx_, tg_) for tg_ in _tg): titles.append(k[1]); break
                            except _re.error:
                                continue
                except OSError:
                    pass
                # 2026-11-09 T176(SSP0025 V-180d66f3 재판정 누락): 시나리오 행(target '… 시나리오 <이름>')은 '문서 시나리오' 테스트가 target 으로 고르므로
                #   규칙 소유 분석에 안 잡혀 --only 로 다시 돌지 않았다(이전 결과 잔존) → 그 규칙의 시나리오 행이 있으면 테스트를 넣고 SCN_ONLY 로 그 시나리오만 실행
                _lp = os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv')
                _scn = sorted({r_['target'].partition(' 시나리오 ')[2] for r_ in csv.DictReader(open(_lp, encoding='utf-8-sig')) if _inscope(r_) and ' 시나리오 ' in (r_.get('target') or '') and r_['target'].partition(' 시나리오 ')[2]}) if os.path.exists(_lp) else []
                if _scn:
                    titles.append('문서 시나리오'); env['SCN_ONLY'] = '^(?:' + '|'.join(_re.escape(n_) for n_ in _scn) + ')$'
                    print(f"[INFO] --only 시나리오 행 {len(_scn)}건 포함(SCN_ONLY): " + ' | '.join(_scn[:4])[:300], flush=True)
                snap_rules = {'H4', 'A5', 'G4', 'K4', 'H6'} & only
                smoke_rules = {'SC1', 'SC2', 'G3', 'K1', 'K2', 'K4', 'H7', 'J1', 'J2', 'C1', 'I2', 'A5'} & only  # smoke/auth 요약으로 판정되는 규칙 — smoke 스펙을 다시 돌린다(prereq 는 최신이면 건너뛰므로)
                if smoke_rules:
                    # J1/J2/C1 은 auth·authcrud 스펙 결과로 판정된다 — smoke 만 돌리면 요약의 authcrud 행은 이전 실행 것이 남는다(2026-11-08 16:3x SCP0122 실측: 노트 없음 = 미실행)
                    kinds = ['smoke'] + (['auth', 'authcrud'] if {'J1', 'J2', 'C1'} & smoke_rules else [])
                    if SETTLE and SUITE_RAN & set(kinds):
                        print(f"[INFO] 해소 확인 재측정: {'·'.join(sorted(SUITE_RAN & set(kinds)))} 는 이번 실행 사전 작업에서 이미 돎 → 다시 돌리지 않음", flush=True)
                        kinds = [k_ for k_ in kinds if k_ not in SUITE_RAN]
                    print(f"[INFO] --only {','.join(sorted(smoke_rules))} 는 smoke/auth 요약 판정 — {'·'.join(kinds)} 재실행", flush=True)
                    for kind_ in kinds:
                        run(['cmd', '/c', os.path.join(ROOT, 'tools', 'E2E', 'run-e2e.cmd'), kind_, mid])
                if not titles and not snap_rules and smoke_rules:
                    titles = ['__smoke_only__']  # @verify/@trace 는 돌릴 것이 없음 — grep 이 아무것도 안 고르게
                _stage_rules = {x.strip().upper() for x in os.environ.get('VERIFY_STAGE_RULES', '').split(',') if x.strip()}
                if not titles and not snap_rules and DSTAGES and not (only - _stage_rules):
                    titles = ['__stages_only__']   # 2026-11-20 C2: 이 규칙들은 함께 도는 단계(eg·suite·diff)로만 판정 — @verify/@trace 는 돌릴 것이 없음
                    print(f"[INFO] --only {','.join(sorted(only))} = 단계 {','.join(sorted(DSTAGES))} 로만 판정되는 규칙 — @verify/@trace 재실행 없음", flush=True)
                if not titles and not snap_rules:
                    print(f"[FAIL] --only {','.join(sorted(only))}: 이 규칙을 판정하는 @verify/@trace 테스트를 스펙 본문에서 찾지 못함(rule_id === 비교 없음) — 전체 실행(run_verify.py {mid}) 또는 규칙 ID 확인"); return 3
                grep = '|'.join(_re.escape(t) for t in sorted(set(titles))) + ('|@snap' if snap_rules else '')
                tier_args = ['--grep', grep]; spec_files = ['_verify', '_trace'] + (['_snap'] if snap_rules else [])
                print(f"[INFO] --only {','.join(sorted(only))} → 테스트 {len(set(titles))}개{' + @snap' if snap_rules else ''} 만 재실행(이전 E2E 결과는 행 단위 병합 보존): " + ' | '.join(sorted(set(titles))[:6])[:400], flush=True)
            # 2026-11-16 폼 저장형 화면(Doc/verify/<ID>/form_scenarios.json): E2E 앞에서 검증용 행을 화면 저장으로 만들고(@formsetup) 끝에서 해제한다(@formteardown · finally)
            #   결과 파일은 본 E2E 의 results.json 을 덮지 않도록 별도 폴더(formfix)에 쓴다. 정리는 E2E 가 실패해도 실행한다(검증용 행을 남기지 않는다)
            _form = os.path.exists(os.path.join(ROOT, 'Doc', 'verify', mid, 'form_scenarios.json'))
            _fv = RS['p']['vars']
            if _form and (e2e_resume or e2e_done) and _fv.get('formsetup_done'):
                # 2026-11-20 작업 재개: 같은 실행의 준비(@formsetup)가 끝났으면 건너뛰고 기준 시각(FORM_BASE_MS)은 그때 값, 정리(@formteardown)는 종전처럼 끝에서
                env['FORM_BASE_MS'] = str(_fv.get('FORM_BASE_MS') or '')
                print(f"[재개] 폼 저장형 준비(@formsetup) 같은 실행 결과 사용, 기준 시각 FORM_BASE_MS={env['FORM_BASE_MS']}", flush=True)
                _form_started = True; _form = False
            elif _form and e2e_done:
                _form = False  # E2E 가 끝난 실행인데 준비 기록이 없음 = 준비를 하지 않은 실행(종전 동작 유지)
            if _form:
                # 2026-11-18 SSP0020 23:58 실행: 준비·검증·정리 사이에 자정이 지나 @TODAY 가 바뀜(F05 FAIL · F13 조건 행 없음) →
                #   준비 직전 기준 시각을 정해 준비·본 E2E·정리에 같은 값(FORM_BASE_MS)을 넘긴다. 자정 2분 전이면 자정을 넘긴 뒤 정한다(준비 저장 도중 날짜가 바뀌지 않게)
                _left = 86400 - (time.localtime().tm_hour * 3600 + time.localtime().tm_min * 60 + time.localtime().tm_sec)
                if _left <= 120:
                    print(f'[WAIT] 자정까지 {_left}초 — 폼 시나리오 기준일이 준비 도중 바뀌지 않게 자정 뒤 시작', flush=True)
                    time.sleep(_left + 5)
                env['FORM_BASE_MS'] = str(int(time.time() * 1000))
                print(f"[INFO] 폼 시나리오 기준일 {time.strftime('%Y.%m.%d %H:%M:%S')} 고정(FORM_BASE_MS) — 준비·본 E2E·정리 공통", flush=True)
            _fenv = dict(env); _fenv['E2E_RESULTS'] = os.path.join(os.path.dirname(res_json), 'formfix')
            if _form:
                _frc = run(['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', '_formfix', '--grep', '@formsetup', '--workers', '1', '--retries', '0', '--reporter=list'], env=_fenv, cwd=E2E)
                print(f'[INFO] 폼 저장형 준비(@formsetup) rc={_frc} — 결과 Doc/verify/{mid}/form_scen_results.json', flush=True)
                _form_started = True
                RS['p']['vars'].update(formsetup_done=True, FORM_BASE_MS=env['FORM_BASE_MS']); rs_save()
            # 2026-11-20 D1(사용자 지시 '간섭이 없는 범위에서 동시 수행'): 지난 차례 실행에서 서버 상태를 바꾸지 않은 시험만 작업자 여러 개로 동시에, 나머지는 종전처럼 차례로(e2e_shard.py).
            #   조건 미충족이면 종전 1개 실행. 끄기 = harness.json e2eReadPar 1
            #   2026-11-20 사용자 지시 '부분 재측정이 1차보다 오래 걸린 사유 보완': 부분 재판정(--only)도 나눠 실행. 종전 --only = 1개 차례 실행이라
            #   SCP0028 5단계(시험 76개) e2e 47.3분 > 1단계 전체 측정 e2e 28.0분(읽기 작업자 동시 최대 5). 고른 시험 목록은 tier_args '--grep' 으로 e2e_shard 가 읽음
            rc = None
            try:
                import e2e_shard
            except Exception as _e:
                print(f'[WARN] e2e_shard 가져오기 실패({type(_e).__name__}), 차례 실행, 재개 불가', flush=True); e2e_shard = None
            _sp = os.path.join(out_dir, 'e2e_shard_stats.json')   # 2026-11-27 개선안 20261127190519_VISION: 나눠 실행 작업자 수, 부하 조절 유지 횟수 → run_timing.json e2e_workers
            if e2e_done:
                _TM['e2e_workers'] = e2e_stats_load(_sp)   # 같은 실행의 앞 프로세스가 남긴 값(이번 실행 E2E 단계 시작 때 지운 뒤 쓴 것)
            else:
                _t_sh = time.time()   # 2026-11-26 시간 기록: E2E 나눠 실행(SCP0005 41.2분)이 _timing.csv 에 없어 run_timing.json stage_min 에 e2e 가 빠지던 것
                try:
                    os.remove(_sp)   # 지난 실행 값이 이번 행에 붙지 않게
                except OSError:
                    pass
                # 2026-11-29 부하 기록은 실행 전체(load_start)가 맡음. 나눠 실행은 e2e_shard.run 이 '읽기' → '차례' 로 바꿈, 차례 실행은 여기서 적은 '차례' 그대로
                load_phase('차례')
                if _ru_carry and not _ru['rerun']:
                    rc = 0; print('[재사용] E2E 재측정 시험 0개, Playwright 실행 없음', flush=True)
                elif e2e_shard:
                    try:
                        rc = e2e_shard.run(mid, env, spec_files, tier_args, out_dir, E2E, resume=e2e_resume)
                    except Exception as _e:
                        print(f'[WARN] E2E 나눠 실행 준비 실패({type(_e).__name__}: {str(_e)[:160]}), 차례 실행', flush=True); rc = None
                _TM['e2e_workers'] = e2e_stats_load(_sp)
                if rc is None and e2e_resume and e2e_shard:
                    rc = e2e_shard.run_serial_resume(mid, env, spec_files, tier_args, out_dir, E2E)   # 남은 시험만, results_carry.json 과 합침
                if rc is not None and not (_ru_carry and not _ru['rerun']):
                    timing_add('e2e_shard (E2E 나눠 실행)', _t_sh, rc)
                if rc is None:
                    _t_pw = time.time()   # 2026-11-26 개선안 20261126173842_SELF(단계 6 · 흡수 20261126000934_VISION 단계 2): 나눠 실행이 없을 때 차례 실행도 e2e 단계 행으로 기록(종전 = _timing.csv 에 없음)
                    rc = run(['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', *spec_files, *tier_args, '--workers', '1',
                              '--reporter=list,json'], env=env, cwd=E2E)
                    timing_add('playwright (E2E 차례 실행)', _t_pw, rc)
                if _ru_carry:
                    # 재사용 시험 보고서 항목 + 이번에 돈 시험 보고서 → e2e/results.json(judge 가 시험 상태를 읽음)
                    _pwj = os.path.join(out_dir, 'e2e', 'results.json')
                    e2e_shard_merge([_ru_carry] + ([_pwj] if _ru['rerun'] else []), _pwj)
                if not os.path.exists(res_json):
                    print(f'[FAIL] E2E 결과 파일 없음({res_json}), Playwright 가 판정 없이 끝남(rc={rc}). 로그 확인')
                    return 3
                print(f'E2E 종료 rc={rc} (테스트 실패는 판정 결과로 원장에 반영된다)')
                if e2e_shard:   # 2026-11-20: --only 도 나눠 실행하므로 같은 확정 경로(E2E_SHARD 실행은 스펙이 판정하지 않음)
                    # 2026-11-20 작업 재개(R3): 필수 조건 자동 채움 행은 같은 실행의 모든 시험 기록(_req_notes_<RID>.json)으로 확정한다, 끊겼다 이어 돈 실행도 앞 프로세스 기록을 포함(같은 문구, e2e_shard.finalize_req_notes)
                    e2e_shard.finalize_req_notes(mid, RS['p']['run_id'], res_json)
                else:
                    try:
                        os.remove(os.path.join(out_dir, f"_req_notes_{RS['p']['run_id']}.json"))
                    except OSError:
                        pass
                if not only or 'I2' in only:
                    lang_retry(mid, env, out_dir, cfg)
                if _ru is not None:   # 다음 전체기능 재점검의 재사용 기준(이번 단계 시작 때 입력 지문, 시험 본문 지문, 합친 보고서)
                    try:
                        import e2e_reuse
                        e2e_reuse.save_base(mid, out_dir, _ru, _t_e2e0, RS['p']['run_id'])
                    except Exception as _e:
                        print(f'[WARN] E2E 재사용 기준 저장 실패({type(_e).__name__}: {str(_e)[:120]}), 다음 실행은 전부 실행', flush=True)
                rs_stage_done('e2e')
            if rs_done('eg'):
                rs_skip('eg')
            elif only and 'eg' not in DSTAGES:
                stage('eg', f"건너뜀(--only {','.join(sorted(only))} — 팝업·권한 검사기는 전체 실행 또는 수정분 범위일 때만)", m=0)
            elif a.tier in ('all', 'slow'):  # 엔진 갭 팝업·권한 검사기 — 오래 걸려 fast 에서는 돌지 않는다. 화면 잠금을 쥔 채 실행(2026-11-01)
                stage('eg'); rs_stage_start('eg')
                guard_servers('팝업·권한 검사기')
                run([py, os.path.join(HERE, 'eg_chain.py'), mid, '--asis', asis], env=dict(os.environ, COND_RUN_ID=RS['p']['run_id']))  # 2026-12-02 20261202065118_SELF: condmemo 가 같은 실행의 조회조건을 씀
            else:
                stage('eg', '건너뜀(--tier fast — 팝업·권한 검사기는 slow/all 에서만)', m=0)
            if not rs_done('eg'):
                rs_stage_done('eg')
        finally:
            if locals().get('_form_started'):
                try:
                    _frc = run(['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', '_formfix', '--grep', '@formteardown', '--workers', '1', '--retries', '0', '--reporter=list'], env=_fenv, cwd=E2E)
                    print(f'[INFO] 폼 저장형 정리(@formteardown) rc={_frc}', flush=True)
                    if _frc != 0: print(f'[ERROR] 폼 저장형 정리 실패(rc={_frc}) — 검증용 행이 남았는지 화면에서 확인: {mid}', flush=True)
                    RS['p']['vars']['formsetup_done'] = False; rs_save()
                except Exception as _e:
                    print(f'[ERROR] 폼 저장형 정리 실행 오류: {_e}', flush=True)
            subprocess.run(['node', 'runlock.js', 'release', 'verify', mid], cwd=E2E, capture_output=True)
            if slot is not None:
                subprocess.run(['node', 'runlock.js', 'release', 'slot', str(slot)], cwd=E2E, capture_output=True)
    else:
        why = '--skip-e2e' if a.skip_e2e else '앱 계정 접근 불가 객체 차단'
        stage('e2e', f'건너뜀({why})', m=0)
        stage('eg', f'건너뜀({why})', m=0)
        print('\n[INFO] --skip-e2e — E2E 판정 행은 미검증(NOT_RUN)으로 남는다' if a.skip_e2e else '\n[INFO] 차단 — E2E 판정 행은 미검증(차단)으로 남는다')
        rs_stage_done('e2e'); rs_stage_done('eg')
    return main_diff_on(py, mid, asis, a, only, blocked)


def asis_live_dynamic_rows(mid):
    """2026-11-25 사용자 지시 R79(정적으로 되는 것은 정적으로, 런처는 동적 항목만): 이 화면에서 런처 실측이 필요한 행 수를 센다.
    기준 = proof_backlog.classify(미증명 분류 B01~B16) → asis_live_proof_targets.kind(맡는 쪽 '런처') → asis_live_proof_join.NEXT(정적 · 정적 우선 · 동적).
    '정적 우선' 은 행 값 조건이 붙은 것만 동적이라 원장만으로 가를 수 없다 → 동적 후보로 센다(누락 방지).
    반환 (동적, 정적 우선, 정적, 근거 문구) · 셀 수 없으면 None(원장·추적 파일 없음, 모듈 읽기 실패 → 종전대로 런처 실행)"""
    vd = os.path.join(ROOT, 'Doc', 'verify', mid)
    fi, fl = os.path.join(vd, 'mapping_trace_instances.csv'), os.path.join(vd, 'verify_ledger.csv')
    if not (os.path.exists(fi) and os.path.exists(fl)):
        return None
    try:
        import importlib, collections
        _al = os.path.join(ROOT, 'tools', 'AsisLive')
        for _p in (HERE, _al):
            if _p not in sys.path:
                sys.path.insert(0, _p)
        PB = importlib.import_module('proof_backlog'); PT = importlib.import_module('asis_live_proof_targets'); PJ = importlib.import_module('asis_live_proof_join')
        led = {x.get('row_id'): x for x in PB.rd(fl)}
        cnt = collections.Counter(); kinds = collections.Counter()
        for r in PB.rd(fi):
            why = r.get('why') or ''
            m0 = re.match(r'^\s*원장\s+(\S+)(?:\s+[A-Z_]+)?\s*$', why)
            if m0 and m0.group(1) in led:   # proof_backlog.main 과 같은 사유 펼침
                lx = led[m0.group(1)]
                why = f"원장 {m0.group(1)}: " + ((lx.get('applicable_why') or '') + ' ' + (lx.get('evidence') or '')).strip()
            b = PB.classify(r.get('result') or '', why)
            if b[:3] not in PT.OPEN:
                continue
            k, who, _op = PT.kind(why)
            if who != '런처':
                continue
            how = PJ.NEXT.get(k, ('동적', ''))[0]   # NEXT 에 없는 런처 종류 = 동적으로 센다(누락 방지)
            cnt[how] += 1; kinds[(how, k)] += 1
        desc = ', '.join(f'{k}({h}) {n}' for (h, k), n in kinds.most_common()) or '런처 몫 미증명 행 없음'
        return cnt['동적'], cnt['정적 우선'], cnt['정적'], f"{desc} · 기준 {os.path.relpath(fi, ROOT)} {time.strftime('%m-%d %H:%M', time.localtime(os.path.getmtime(fi)))}"
    except Exception as e:
        print(f'[WARN] 런처 실측 필요 행 계수 실패(종전대로 런처 실행): {str(e)[:160]}', flush=True)
        return None


def main_diff_on(py, mid, asis, a, only, blocked):

    # 2026-11-06 플랜 2-4 차등 검증 — E2E 가 포착한 call-proc 인자(Doc/verify/<ID>/calls · a1_live 폴백)로 AS-IS SP ↔ TO-BE PROC 를 같은 조건으로 실행해 키 기반 비교.
    #   AS-IS 는 readOnly 접속 · TO-BE 는 rollback · GET 만. --skip-e2e 여도 실행(포착이 없으면 SKIP 행). 결과는 원장 ASIS_DIFF 행 + e2e_results 로 반입(판정은 judge).
    if rs_done('diff'):
        rs_skip('diff')
    elif a.static or (only and 'diff' not in DSTAGES):
        rs_stage_start('diff')
        stage('diff', '건너뜀(--static — AS-IS SP 실행·포착 인자 없음)' if a.static else f"건너뜀(--only {','.join(sorted(only))} — 차등 검증은 전체 실행에서만)", m=0)
        # 2026-11-12 T257(SCP0111 11:14 전체 → 11:38 --only: 원장 1,813 → 1,722행 · ASIS_DIFF 84행(PASS 55 · 판정필요 17 · NA 12) 소실 → 증명됨 49 → 46):
        #   원장은 실행마다 다시 만들어지는데 차등 검증 단계를 건너뛰면 그 행을 다시 넣는 반입도 같이 빠졌다 → 직전 전체 실행의 대조 결과(diff_summary.csv)가 있으면 반입만 다시 한다(실행·대조는 하지 않음)
        if os.path.exists(os.path.join(ROOT, 'Doc', 'verify', mid, 'diff', 'diff_summary.csv')):
            try:
                subprocess.run([py, os.path.join(HERE, 'diff_ingest.py'), mid], timeout=300)
            except Exception as e_d:
                print(f'[WARN] 직전 차등 검증 결과 반입 실패(그 행은 이번 판에 빠짐): {str(e_d)[:120]}')
        rs_stage_done('diff')
    else:
        stage('diff'); rs_stage_start('diff')
        guard_servers('차등 검증')
        # 2026-11-11 EN-02: 짝·인자 대응표(sp_pair.csv·param_map.csv)를 이 화면분으로 먼저 만든다 — 종전엔 체인에 없어 손으로 돌린 6화면만 대조되고
        #   나머지는 전부 'sp_pair.csv 에 AS-IS 짝 없음' SKIP 이었다(20화면 diff 395행 중 SKIP 299 — 사유 전부 이것 · 실측 11-11 14:4x)
        run([py, os.path.join(HERE, 'sqllog_calls.py'), mid, '--from-calls'])  # 2026-11-11 T235: E2E 시각대의 사내 호출 로그 → 세션 인자·저장 본문(없으면 rc 3 = 미측정, 체인 계속)
        # 2026-11-26 VMO 개선안 20261126153055_SELF_4(R241): 시트별 데이터 조건(sheet_data_cond.json — clickSheetTab·ensureRows 가 먼저 쓰는 Division) 생성기가 체인에 없어 SCP0104 1화면(수작업 실행)에만 있었다 — sqllog_calls.json 뒤에 만든다(다음 실행 E2E 가 읽음). GET 만 실행·rollback · 실패해도 체인 계속
        run([py, os.path.join(HERE, 'sheet_data_cond.py'), mid])
        run([py, os.path.join(HERE, 'gen_param_map.py'), mid])
        run([py, os.path.join(HERE, 'diff_verify.py'), mid])
        run([py, os.path.join(HERE, 'diff_ingest.py'), mid])
        # 2026-11-12 AS-IS Live(플랜 velvet-conjuring-lake P2): AS-IS 런처 실측(Doc/asislive/<ID>/latest.json)이 있으면 차등 검증 상태·정적 사실과 대조표를 만든다
        #   → Doc/verify/<ID>/asis_live/ · 실측이 없으면 rc 3(미측정)으로 계속 · 원장 행은 만들지 않는다(판정 영향 없음). 실측 자체는 S1.live(런처 구동)가 따로 한다
        # 2026-11-13 사용자: CheckList 실행 시 AS-IS 런처를 자동 구동해 실측을 모은다 — 최근 실측(24시간 안)이 있으면 그것을 쓰고, 없으면 IIS(8086)·런처를 띄워 조회한다.
        #   대상 아님(FP·Material 4·제외 화면)·환경 미비·잠금 대기 초과 = rc 3(미측정)으로 체인 계속 · 끄려면 환경변수 VERIFY_ASIS_LIVE=off
        if SETTLE:   # 2026-11-25: 원장 행을 만들지 않는(판정 영향 없음) AS-IS 런처 실측 3개 생략(SCP0005 settle 8.5분)
            for _n in ('asis_live_auto.py', 'asis_live_screen.py', 'asis_live_ingest.py'):
                sub(_n, '해소 확인 재측정: 판정 영향 없음')
        else:
          # 2026-11-25 사용자 지시 R79: 런처는 동적 확인이 필요한 행에만 — 이 화면 원장에서 런처 몫(동적·정적 우선) 미증명 행이 0건이면 기본 실측·실측 묶음을 건너뛴다.
          #   셀 수 없으면(None) 종전대로 실행 · 동적 행이 있는데 실측을 못 하면 종전대로 미측정(rc 3)으로 계속
          _dyn = asis_live_dynamic_rows(mid)
          if _dyn is not None and _dyn[0] + _dyn[1] == 0:
              _why = f'런처 실측 필요 행 0(동적 0 · 정적 우선 0 · 정적 {_dyn[2]}) · {_dyn[3]}'
              print(f'[INFO] AS-IS 런처 실측 건너뜀: {_why}', flush=True)
              if ASIS_BG.get('p'): ASIS_BG['p'].wait(); ASIS_BG['f'].close(); ASIS_BG.clear()   # 2026-12-02 S6: 띄운 실행이 남지 않게
              sub('asis_live_auto.py', _why); sub('asis_live_screen.py', _why)
          else:
            if _dyn is not None:
                print(f'[INFO] AS-IS 런처 실측 필요 행: 동적 {_dyn[0]} · 정적 우선 {_dyn[1]} · 정적 {_dyn[2]} · {_dyn[3]}', flush=True)
            if asis_bg_join() is None:   # 2026-12-02 S6: E2E 와 동시에 띄운 실행이 없으면 종전대로
                run([py, os.path.join(HERE, 'asis_live_auto.py'), mid])
        # 2026-11-13 사용자: "실제 AS-IS 런처 실행으로 필요한 데이터 취합 및 기준설정 부분은 화면별 CHECKLIST 작업 시 구동" — 위 기본 실측에 이어 이 화면의
        #   소스 분기 시나리오 도출 → 버튼 분기 실행(팝업·메시지·Excel 기록 후 닫기) → 분기 실행 현황 → TO-BE 조회 조건 대조. 기본 실측이 0행이면 필수 조건을 최근 값으로 채워 다시 잰다.
        #   최근 묶음(24시간 안)은 재사용 · 저장 계열 버튼은 누르지 않음 · 실패·미측정이어도 체인 계속(판정 행을 만들지 않는다) · 끄기 = VERIFY_ASIS_LIVE=off
            run([py, os.path.join(ROOT, 'tools', 'AsisLive', 'asis_live_screen.py'), mid, '--after-basic'])
          run([py, os.path.join(HERE, 'asis_live_ingest.py'), mid])   # 직전 실측(latest.json) 대조표는 건너뛴 경우에도 만든다(없으면 rc 3)
        rs_stage_done('diff')
    if rs_done('post'):
        rs_skip('post'); dbwin_release()
        return main_docs(py, mid, asis, a, only)
    rc = stage_post(py, mid, asis, a, only, blocked)
    if rc is not None:
        return rc
    return main_docs(py, mid, asis, a, only)


def stage_post(py, mid, asis, a, only, blocked):
    """반환 = None(끝까지 감), 종료코드"""
    global COVERAGE_RC
    # W1 콤보 AS-IS 원천 비교 — E2E 덤프(combo_runtime.json)가 있으면 AS-IS DB 에서 원천을 실행해 B4·B3 판정 근거를 만든다(실패해도 다음 단계 진행 = 판정필요로 남음)
    stage('post'); rs_stage_start('post')
    if os.path.exists(os.path.join(ROOT, 'Doc', 'verify', mid, 'combo_runtime.json')):
        run([py, os.path.join(HERE, 'combo_oracle.py'), mid, '--asis', asis])
    else:
        sub('combo_oracle.py', 'E2E 콤보 덤프 combo_runtime.json 없음')
    # 2026-11-17 사용자(SCP0111 미검증 250 → 0): 스냅샷 AS-IS 기대 생성·대조를 체인에 연결 — 종전엔 수동(snap_expect → snap_validate)이라
    #   첫 실행 화면은 조회조건·헤더·버튼 스냅샷이 매번 '골든 없음' 미검증으로 남았다. 대조 결과(snap/snap_validate.csv)는 승인 판단 근거(승인은 snap_approve.py)
    if os.path.exists(os.path.join(ROOT, 'Doc', 'verify', mid, 'snap', 'results.json')):
        run([py, os.path.join(HERE, 'snap_expect.py'), mid])
        run([py, os.path.join(HERE, 'snap_validate.py'), mid])
        # 2026-11-19 사용자 상시 승인('checklist 생성 시 필요하면 스냅샷 승인 권한 부여'): harness.json snapAutoApprove=true 이면 대조 OK·NA(사람 확인 종류)인 수신본을 골든으로 승인.
        #   MISMATCH(AS-IS 기대와 라벨 누락·순서 차이)는 --force 없이 승인되지 않아 미검증으로 남고 결정 목록에 오른다. 정식 판정은 다음 실행부터 골든 대조
        try:
            _auto = bool(json.load(open(_harness_path(), encoding='utf-8-sig')).get('snapAutoApprove'))
        except (OSError, ValueError):
            _auto = False
        if _auto and not os.environ.get('CL_MUTATE'):
            run([py, os.path.join(HERE, 'snap_approve.py'), mid, '--by', '사용자 상시 승인(2026-11-19 · harness.json snapAutoApprove)', '--opinion', 'CheckList 자동 승인: snap_validate OK·NA 수신본'])
        else:
            sub('snap_approve.py', '자동 승인 꺼짐(harness.json snapAutoApprove 또는 CL_MUTATE)')
    else:
        sub('snap_expect.py', '스냅샷 결과 snap/results.json 없음'); sub('snap_validate.py', '스냅샷 결과 snap/results.json 없음'); sub('snap_approve.py', '스냅샷 결과 snap/results.json 없음')
    # CRUD 실제 저장 마커 행 정리(사내 DB) — 백업·건수 단언·SQL 기록. 정의 없는 화면은 SKIP(2026-10-24 BOD 잔존 행 사고 재발 방지)
    if not a.skip_e2e and not blocked:
        run([py, os.path.join(HERE, 'db_orphan_sessions.py'), mid, '--kill'])  # 2026-11-12 T250: 시간 초과로 끝난 저장 시험이 DB 에 남긴 장시간 세션 종료(SCP0111 5개·6시간 잠금) — 복원보다 먼저(잠금에 걸리지 않게)
        run([py, os.path.join(HERE, 'restore_touched.py'), mid] + (['--keep-trace'] if only else []))  # 시험이 원복 못 한 기존 행 DB 복원(T39) · --only 는 지난 저장 기록(save_trace.json) 유지
        run([py, os.path.join(HERE, 'cleanup_marker.py'), mid])
    else:
        sub('db_orphan_sessions.py', 'E2E 미실행'); sub('restore_touched.py', 'E2E 미실행'); sub('cleanup_marker.py', 'E2E 미실행')
    dbwin_release()  # 2026-11-17 시험 행 정리가 끝났으므로 같은 화면의 다음 실행이 DB 조회를 시작해도 된다
    # F8 감사 필드 · F7 저장 연계 테이블 — 정리 백업(실제 저장이 남긴 행) ↔ AS-IS 저장 SP DML 대상 (2026-10-27)
    run([py, os.path.join(HERE, 'save_audit.py'), mid, '--asis', asis])
    run([py, os.path.join(HERE, 'menu_auth_sync.py'), mid, '--asis', asis])  # 2026-11-18 J4 그룹별 메뉴·버튼 권한 AS-IS↔TO-BE 대조(결함원장 GAPSELF-22 · SCP0111 V-d9598564)
    run([py, os.path.join(HERE, 'sp_branch_check.py'), mid])  # 저장 SP 검증 분기 정적 대조(EG161)
    if a.static:
        sub('a1_live.py', '--static(AS-IS SP 실행 없음)'); sub('asis_live_rows.py', '--static(AS-IS SP 실행 없음)')  # 2026-11-13 점검: 세부 수 31 유지; sub('asis_live_rows.py', '--static(AS-IS 실구동 건수 대조 없음)')  # 2026-11-13: 건너뜀 표시 누락으로 --static 에서 세부 30 ≠ 31 이던 것
    else:
        run([py, os.path.join(HERE, 'a1_live.py'), mid])  # 화면 실전송 인자 AS-IS 조회 대조(EG006)
        run([py, os.path.join(HERE, 'asis_live_rows.py'), mid])  # 2026-11-13 사용자: AS-IS 실구동 건수 ↔ TO-BE — 소량 차이 = 판정필요 · 데이터 없음/아예 다름 = FAIL(a1_live.csv 에 반입 → eg_ingest A1 행)
    run([py, os.path.join(HERE, 'sp_dml_check.py'), mid])  # 저장 SP 쓰기 컬럼 대조(EG238·EG230·EG223)
    run([py, os.path.join(HERE, 'i18n_static.py'), mid])  # 다국어 정적 점검(EG451·EG356·EG364)
    run([py, os.path.join(HERE, 'lookup_check.py'), mid])  # Lookup 편집 후보 ↔ 기준 코드(EG066)
    run([py, os.path.join(HERE, 'sort_ci_check.py'), mid])  # 문자 정렬 키 대소문자 무시·NULL 먼저(EG034)
    run([py, os.path.join(HERE, 'i18n_lang_check.py'), mid])  # 언어 전환 문구 ↔ SCM_ADM_MSG_M(EG361)
    run([py, os.path.join(HERE, 'measure_sweep.py'), mid])  # Measure 기준 코드 정합(EG453)
    run([py, os.path.join(HERE, 'db_ref_check.py'), mid])  # TB_FX 참조·ATTRIBUTE9 콤보 실존(EG142·EG143)
    run([py, os.path.join(HERE, 'display_sort_check.py'), mid])  # 콤보 후보 표시명 정렬(EG053)
    run([py, os.path.join(HERE, 'all_cols_check.py'), mid])  # 전 컬럼 선택 조회 SQL 오류(EG213)
    run([py, os.path.join(HERE, 'combo_live_check.py'), mid])  # 콤보 응답 ↔ DB 최신 후보(EG075 B7)
    run([py, os.path.join(HERE, 'measure_by_site_check.py'), mid])  # Sales Site 유형별 Measure 허용 목록(EG068 B5)
    run([py, os.path.join(HERE, 'bg_style_check.py'), mid])  # AS-IS 조건부 셀 색 ↔ TO-BE 스타일 코드(EG312 H2 정적)
    run([py, os.path.join(HERE, 'master_sweep.py'), mid])  # 기준정보 키 존재·활성 후보(EG455)
    run([py, os.path.join(HERE, 'titleset_check.py'), mid])  # 사용자 칸 설정 이관·필수 컬럼(EG025·EG399)
    run([py, os.path.join(HERE, 'eg_ingest.py'), mid])  # 팝업·권한 검사기 결과 → 원장 행·판정 입력
    subprocess.call([py, os.path.join(HERE, 'e2e_suite_ingest.py'), mid], cwd=ROOT)  # 2026-11-18: E2E 4종 중 판정에 안 들어가던 기능 시험(CRUD·Division 조회·BE 5xx 등) → 원장 ES- 행
    if run([py, os.path.join(HERE, 'oracle_class.py'), '--check', mid]):  # 2026-11-06 W8-A: 원장 규칙 ID 가 오라클 분류 마스터에 전부 있는지(없으면 HOLD → 판정필요 게이트)
        GATE_WARN.append(f'오라클 분류 마스터 누락 — python tools/Harness/verify/oracle_class.py --init 으로 Doc/verify/_oracle_class.csv 갱신(미분류 규칙의 FAIL 은 판정필요로 내려감)')
    if run([py, os.path.join(HERE, 'judge.py'), mid]):
        return 7
    # 판정 반입 후 추적표 재계산 + 원장 TRACE 행(행·진입점 집계·정적 판정) 갱신 → 다시 반입(2026-10-27: E2E 전에 만든 집계 행이 낡은 채 남아 판정필요로 보이던 결함)
    # 2026-11-16(SSP0020 7회차 — 집계 3행이 추적표에는 PASS 인데 원장에는 ERROR 로 남음): 집계 행은 구성 요소 판정 → 행 집계 → 진입점 집계로 두 단을 거친다.
    #   한 번만 돌리면 마지막 단이 한 주기 늦는다 → 원장 (행, 결과) 가 더 바뀌지 않을 때까지 추적표 재계산 + 반입을 되풀이한다(최대 3회 · 바뀐 것이 없으면 바로 끝)
    def _ledger_sig():
        try:
            with open(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'), encoding='utf-8-sig', newline='') as _f:
                return hash(tuple((x.get('row_id'), x.get('result')) for x in csv.DictReader(_f)))
        except Exception:
            return None
    _sig0 = None
    for _it in range(3):
        if _PG['m']:
            _PG['m'] += 3  # 되풀이 회차의 세부 3개(mapping_trace, eg_ingest, judge)
        if run([py, os.path.join(HERE, 'mapping_trace.py'), mid, '--asis', asis, '--to-ledger']):
            return 9
        run([py, os.path.join(HERE, 'eg_ingest.py'), mid])
        subprocess.call([py, os.path.join(HERE, 'e2e_suite_ingest.py'), mid], cwd=ROOT)  # 2026-11-18: E2E 4종 중 판정에 안 들어가던 기능 시험(CRUD·Division 조회·BE 5xx 등) → 원장 ES- 행
        if run([py, os.path.join(HERE, 'judge.py'), mid]):
            return 7
        _sig = _ledger_sig()
        if _sig is not None and _sig == _sig0:
            break
        _sig0 = _sig
    # 2026-11-19 사용자 지시(AI 검토 · 적용 단계 '판정 검토' · 결정 '근거 확인되면 반영'): 검사엔진이 FAIL·판정필요·미검증으로 남긴 행을 Claude 가 원문과 대조(llm_review.py).
    #   인용이 기계 확인된 답만 judge 가 반입한다(llm_review.csv apply=Y). 검토 결과가 지난 실행과 달라졌으면 추적표 재계산 + 반입을 한 번 더 돈다(집계 행이 하위 행을 따라가게).
    #   같은 입력은 캐시라 다시 부르지 않는다 · 실패해도 체인 계속(기계 판정 유지) · 정적 게이트(--static)는 건너뜀
    _rvp = os.path.join(ROOT, 'Doc', 'verify', mid, 'llm_review.csv')
    def _rv_sig():
        try:
            with open(_rvp, encoding='utf-8-sig', newline='') as _f:
                return hash(tuple(sorted((x.get('row_id'), x.get('verdict'), x.get('apply'), x.get('ev_hash')) for x in csv.DictReader(_f))))
        except Exception:
            return None
    _rv0 = _rv_sig()
    # 2026-11-20 사용자 지시 G2(중복 정리 · AI 판단): 원장이 다 찬 이 시점에 같은 확인을 하는 행을 묶고(dedup_screen.py · 규칙별 입력이 같으면 재사용) 미측정 구성원에 대표 결과를 상속한다.
    #   AI 판정 검토는 대표 행만 · 문서는 대표 행만(구성원은 '중복 정리' 시트). 끄기 = harness.json dedupScreen false · 실패해도 체인 계속
    llm_step('judge', [py, os.path.join(HERE, 'dedup_screen.py'), mid], skip='정적 게이트' if a.static else '')
    # 2026-11-25 측정 전 중복 정리(사용자 승인 플랜 D1): 이번 판정으로 같은 확인 묶음(dup_groups.csv)을 만든다 → 다음 측정부터 구성원 행은 재지 않고 대표 측정으로 판정
    subprocess.call([py, os.path.join(HERE, 'dedup_pre.py'), mid], cwd=ROOT)
    if llm_step('judge', [py, os.path.join(HERE, 'llm_review.py'), mid], skip='정적 게이트' if a.static else '') and _rv_sig() != _rv0:
        for _it in range(2):
            if _PG['m']:
                _PG['m'] += 3  # 되풀이 회차의 세부 3개(mapping_trace, eg_ingest, judge)
            if run([py, os.path.join(HERE, 'mapping_trace.py'), mid, '--asis', asis, '--to-ledger']):
                return 9
            run([py, os.path.join(HERE, 'eg_ingest.py'), mid])
            subprocess.call([py, os.path.join(HERE, 'e2e_suite_ingest.py'), mid], cwd=ROOT)
            if run([py, os.path.join(HERE, 'judge.py'), mid]):
                return 7
            _sig = _ledger_sig()
            if _sig is not None and _sig == _sig0:
                break
            _sig0 = _sig
    if run([py, os.path.join(HERE, 'mapping_trace.py'), mid, '--asis', asis]):
        return 9
    run([py, os.path.join(HERE, 'impl_engine.py'), mid])
    # 커버리지(2026-10-30 WP8-b): 규칙별 측정/미실행/NA 집계 + AS-IS 에 기능이 있는데 측정 0 인 규칙(SUSPECT_NA100) — 봉투 summary.coverage · hold
    COVERAGE_RC = run([py, os.path.join(HERE, 'coverage.py'), mid, '--asis', asis])
    rs_stage_done('post')
    return None


def main_docs(py, mid, asis, a, only):
    global COVERAGE_RC
    if RS['on'] and 'post' in (RS['p'].get('done') or []):
        COVERAGE_RC = int(RS['p']['vars'].get('COVERAGE_RC') or 0)
        for _w in RS['p']['vars'].get('GATE_WARN') or []:
            if _w not in GATE_WARN:
                GATE_WARN.append(_w)
    if a.static:
        # 2026-11-08 정적 게이트 — CheckList 판을 만들지 않고 정적 판정 요약만(static_gate.md/json) · exit 2 = 정적 FAIL ≥1(생성·보정 직후 게이트)
        stage('docs', '--static(정적 게이트 요약 · CheckList 판 생성 안 함)', m=1); rs_stage_start('docs')
        rc_sg = run([py, os.path.join(HERE, 'static_gate.py'), mid])
        stage_end(); rs_stage_done('docs')
        print(f"[{'FAIL' if rc_sg == 2 else 'OK'}] 정적 게이트 — Doc/verify/{mid}/static_gate.md" + (' · 정적 FAIL 있음(보완 뒤 다시 --static)' if rc_sg == 2 else ' · 정적 FAIL 0 → E2E 포함 정규 실행(run_verify.py ' + mid + ') 가능'))
        return rc_sg
    if os.environ.get('VERIFY_SKIP_DOCS') == '1' and not a.resume_docs:
        # 2026-11-20 CheckList 한 번 실행 구조: 측정 단계(--no-docs)는 문서를 만들지 않는다.
        # 2026-11-23 개선안 20261123000419_VISION: 문서·회귀 점검은 측정 직후 '문서 1판' 단계와 보완 회차마다 '문서 갱신' 단계(checklist_run.py --docs → --resume-docs)가 만든다
        stage('docs', '측정 단계라 생략(문서 1판, 문서 갱신 단계에서 생성)', m=0); stage_end(); rs_stage_done('docs')   # 2026-11-26 생략 단계는 예정 0(세부 실행 0 ≠ 예정 1 경고 제거)
        print('[INFO] 문서 생성 생략(VERIFY_SKIP_DOCS) — CheckList·ActionItemList 는 다음 문서 1판 또는 문서 갱신 단계에서 생성')
        return 0
    stage('docs'); rs_stage_start('docs')
    cmd = [py, os.path.join(HERE, 'make_verify_docs.py'), mid] + (['--scope', a.scope] if a.scope else [])
    if docs_once(py, mid, cmd):   # 2026-11-20 A6: 설명 문장 작성 뒤 문서 1회(종전 = 문서 → 설명 → 문서 2회 · 판 번호 2개)
        return 8
    # 2026-11-06 사용자 지시: "CheckList 실제 생성 시 오류가 발생하면 오류로, 그 외에는 오류가 발생하지 않도록" —
    #   종료코드 ≠ 0 은 CheckList·ActionItemList 를 못 만든 경우만. 문서 생성 여부는 make_verify_docs rc 가 아니라 이번 실행이 쓴 xlsx 로 확인한다.
    made = docs_made_since(mid, STARTED)
    if made is not True:
        print(f'[ERROR] 문서 생성 확인 실패 — {made} (make_verify_docs rc 0 이지만 이번 실행의 CheckList·ActionItemList xlsx 없음)')
        return 8
    # 2026-11-19 사용자 지시(AI 검토 · 적용 단계 '설명 문장 작성'): '[설명 정리 필요]' 행의 설명 문장을 Claude 가 쓴다(action_summary.csv 에 덧붙임 · 문장 규칙 검사 통과분만).
    #   쓴 행이 있으면 문서만 한 번 더 만든다(판정 불변). 실패해도 문서는 이미 만들어져 있다(생성기 임시 문장)
    # 검사기 회귀 게이트(2026-10-29)·커버리지 게이트(2026-10-30) — 문서가 만들어진 뒤의 검사기 품질 신호다. 2026-11-06 부터 종료코드 10(오류)이 아니라 경고:
    #   콘솔 '⚠ 경고(오류 아님)' + 결과 봉투 warnings[] 에 남긴다(VM 은 성공으로 표시 · 내용은 봉투·로그에서 확인).
    rc_reg = run([py, os.path.join(HERE, 'regress.py'), mid, '--harvest'])
    try:  # 2026-11-19 AI 판정 검토 ↔ 사용자 판정 대조(방금 수집한 _user_verdicts.csv 기준 · 보조 호출 · Claude 호출 없음)
        subprocess.call([py, os.path.join(HERE, 'llm_review.py'), mid, '--precision'], cwd=ROOT)
    except Exception:
        pass
    rc_cr = run([py, os.path.join(HERE, 'checker_regress.py'), mid])  # P3 검사기 자체 회귀(골든 기준 있을 때만 대조 · 경고 · 2026-11-06: 승인 스냅샷 악화는 exit 2)
    run([py, os.path.join(HERE, 'precision.py'), mid])  # 조치필요 정밀도 이력(2026-11-06 플랜 G1)
    if rc_cr:
        GATE_WARN.append(f'검사기 자체 회귀 — Doc/verify/{mid}/_checker_regress.md: 승인된 스냅샷(골든)이 FAIL 로 바뀜(화면 변경 또는 검사기 결함 — 사람 확인)')
    if rc_reg:
        GATE_WARN.append(f'검사기 회귀 오라클 위반 — Doc/verify/{mid}/_regress_report.md: 알려진 결함 미검출 또는 허위 FAIL 재발(이 CheckList 는 검사기 결함을 안고 있을 수 있음)')
    if COVERAGE_RC:
        sus = []
        try:
            with open(os.path.join(ROOT, 'Doc', 'verify', mid, 'coverage.json'), encoding='utf-8') as f:
                sus = json.load(f).get('suspect_na100') or []
        except Exception:
            pass
        GATE_WARN.append(f"커버리지 게이트 SUSPECT_NA100 {', '.join(sus) or '(규칙 목록 읽기 실패)'} — Doc/verify/{mid}/coverage.csv: AS-IS 에 기능이 있는데 측정 0(해당 행은 CheckList 에 미검증으로 표시됨)")
    stage_end(); rs_stage_done('docs')
    for w in GATE_WARN:
        print(f'⚠ 경고(오류 아님) — {w}')
    print(f"[OK] CheckList 생성 완료 — {made_docs_text(mid)}")
    print('\n다음: ActionItemList xlsx 를 확인한 뒤 보완 범위(🧭 보완 범위 설정)를 정하고 🛠️/🧯 로 보완을 적용한다.')
    return 0


STEP_OF_RC = {2: '인자', 3: 'E2E 판정(결과 파일 없음)', 4: 'E2E 잠금(다른 E2E 실행 중)', 5: 'E2E 서버 미기동', 6: 'AS-IS 사실 보강·원장·사전 작업', 7: '판정(judge)', 8: '문서 생성', 9: '대조표 추적', 10: '검사기 회귀 오라클 위반(문서는 생성됨)', 13: '엔진 점검 차단'}
# 2026-12-04 개선안 20261202140851_INC: 진입 확인 실패도 종료 코드 7(checklist_run, row_run 이 7 로 읽음 · 코드는 그대로)이라
#   result.json 이 '멈춘 단계: 판정(judge)' 로 적었다 → 멈춘 곳을 실행 중에 적어 두고 봉투 why, stop_step 에 씀
STOP_AT = {'step': ''}


def stop_step(rc):
    """result.json 멈춘 단계. 실행 중 적은 단계(진입 확인)가 있으면 그것, 없으면 종료 코드 표"""
    return STOP_AT['step'] or STEP_OF_RC.get(rc, '?')


GATE_BLOCKED = False


def write_envelope(rc):
    """결과 봉투 Doc/verify/<ID>/run_verify.result.json (vibe-result/1, 2026-10-26) — 실패 단계도 기록(미실행을 완료로 보고하지 않음).
    verdict: FAIL 있으면 fail · 판정필요·미검증 남으면 hold · 전부 PASS/해당없음이면 pass. 근거 등급은 make_verify_docs 와 같은 규칙."""
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not args:
        return
    mid = args[0].upper()
    out = os.path.join(ROOT, 'Doc', 'verify', mid, 'run_verify.result.json')
    sys.path.insert(0, HERE)
    import envelope
    skip = '--skip-e2e' in sys.argv
    resume = '--resume-docs' in sys.argv
    started = STARTED
    if resume and os.path.exists(out):
        try:
            with open(out, encoding='utf-8') as f:
                started = json.load(f).get('started') or STARTED  # 원 실행(E2E·판정)의 시작 시각 유지
        except Exception:
            pass
    base = {'producer': 'run_verify', 'id': mid, 'skip_e2e': skip, 'started': started}  # started = 정합검증 시작 시각(verify_if_stale 최신 판정 기준, 2026-10-28)
    if rc != 0 and rc != 10:  # rc 10 = (2026-11-05 까지) 문서까지 만든 뒤 게이트 위반 — 2026-11-06 부터는 rc 0 + warnings[]
        envelope.write(out, dict(base, state='error' if rc in (2, 3, 4, 5) else 'failed', verdict=None, why=f"exit {rc} — 멈춘 단계: {stop_step(rc)}", stop_step=stop_step(rc),
                                 evidence=[{'kind': 'exec', 'ref': 'tools/Harness/verify/run_verify.py'}]))
        return
    import make_verify_docs as mvd
    rows = mvd.read_csv(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'))
    cnt, gcnt, demoted, fails = {}, {}, 0, []
    for r in rows:
        r['_grade'] = mvd.evidence_grade(r)
        eff = mvd.effective_result(r)
        demoted += eff != r['result']
        cnt[eff] = cnt.get(eff, 0) + 1
        gcnt[r['_grade']] = gcnt.get(r['_grade'], 0) + 1
        if eff == 'FAIL':
            fails.append({'id': r['row_id'], 'class': r['rule_id'], 'msg': f"{r['target']}"[:200], 'evidence': [{'kind': 'exec' if r['_grade'] in mvd.GRADE_HARD else 'agent-judgment', 'ref': r.get('tobe_ref') or r['_grade']}]})
    unv = cnt.get('NOT_RUN', 0) + cnt.get('ERROR', 0) + cnt.get('', 0); pend = cnt.get('판정필요', 0) + cnt.get('WARN', 0)
    docs = {}
    for kind in ('CheckList', 'ActionItemList'):  # 2026-10-28 정합검증서 → CheckList · 폴더 = harness.json paths.checklistDir(_checklist_dir)
        import glob
        fs = sorted(glob.glob(os.path.join(_checklist_dir(), f'{mid}_*_{kind}_v*.xlsx')), key=os.path.getmtime)
        if fs:
            docs[kind] = os.path.relpath(fs[-1], ROOT).replace('\\', '/')
    cov = {}
    try:
        with open(os.path.join(ROOT, 'Doc', 'verify', mid, 'coverage.json'), encoding='utf-8') as f:
            cj = json.load(f); cov = {'rules': len(cj.get('rules') or []), 'measured': sum(r['measured'] for r in cj.get('rules') or []), 'not_run_error': sum(r['not_run_error'] for r in cj.get('rules') or []), 'na': sum(r['na'] for r in cj.get('rules') or []), 'suspect_na100': cj.get('suspect_na100') or []}
    except Exception:
        pass
    verdict = 'fail' if cnt.get('FAIL', 0) else ('hold' if unv or pend or cov.get('suspect_na100') else 'pass')
    ev = [{'kind': 'exec', 'ref': 'tools/Harness/verify/run_verify.py'}] + ([{'kind': 'test', 'ref': f'Doc/verify/{mid}/e2e_results.json'}] if not skip else [])
    # 2026-11-20 수정분 재점검: 정상 완료 때 화면 소스 기준선 저장(source_snap.py). 전체 실행이면 마지막 전체기능 재점검 시각도 갱신
    try:
        import source_snap as _ss
        _mj = json.load(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'run_mode.json'), encoding='utf-8'))
        if _mj.get('mode') in ('full', 'only') and not skip:
            _s = _ss.save(mid, 'full' if _mj.get('mode') == 'full' else 'delta')
            print(f"[기준선] {mid} 소스 기준선 저장 · 항목 {len(_s['items'])}개{' · DB 읽기 실패 ' + _s['db_error'] if _s['db_error'] else ''} · 마지막 전체 {_s.get('last_full') or '없음'}", flush=True)
    except Exception as _e:
        print(f'[WARN] 소스 기준선 저장 실패({type(_e).__name__}: {str(_e)[:120]}) — 다음 수정분 재점검은 전체로 감', flush=True)
    envelope.write(out, dict(base, state='completed', verdict=verdict, issues=fails[:300], warnings=list(GATE_WARN),
                             summary={'rows': len(rows), 'PASS': cnt.get('PASS', 0), 'FAIL': cnt.get('FAIL', 0), '판정필요': pend, '미검증': unv, '해당없음': cnt.get('NA', 0),
                                      'AI판단만_강등': demoted, 'grade': gcnt, 'fail_listed': min(len(fails), 300), 'coverage': cov},
                             docs=docs, evidence=ev, note=('E2E 미실행(--skip-e2e) — E2E 행은 이전 결과 또는 미검증' if skip else '') + (f'문서 단계 재개(--resume-docs {STARTED}) — E2E·판정은 원 실행 {started} 결과' if resume else '')
                             + ('⚠ 경고(오류 아님): ' + ' / '.join(GATE_WARN) if GATE_WARN else '')))
    print(f"결과 봉투: {os.path.relpath(out, ROOT)} — verdict {verdict} · FAIL {cnt.get('FAIL', 0)} · 판정필요 {pend} · 미검증 {unv}" + (f' · AI 판단만 강등 {demoted}' if demoted else ''))


STARTED = ''
COVERAGE_RC = 0
GATE_WARN = []  # 2026-11-06: 문서 생성 뒤 검사기 게이트 경고(종료코드에 반영하지 않음 · 봉투 warnings)


# 2026-12-10 개선안 20261210014704_SELF 단계 3: 입장 판단 CPU = harness.json orch.cpuSource 'counter' 이면 VM 수집 프로세스(cpu-sampler.js) 기록의
#   orch.cpuAvgSec(기본 30)초 평균. VM 입장(job-runner.js admitCpu, orch-selfcheck.js admitCpu)과 같은 파일 CPU_FILE 을 읽음.
#   기록이 30초 넘게 멈췄거나(VS Code 꺼짐 등) cpuSource 'oscpus' 이면 CPU 미측정(단계 4, 20261210020851_SELF 에서 Get-Counter 3초 측정 삭제). 판단에 쓴 출처 = LOAD_SRC['src']
CPU_FILE = '.vibe/orch/cpu/samples.jsonl'
LOAD_SRC = {'src': ''}


def counter_avg(now_ms=None, stale_sec=30):
    """(평균, 1초 값 개수) 또는 None(cpuSource 'counter' 아님, 수집 꺼짐, 기록 없음, 기록 멈춤)"""
    try:
        o = json.load(open(_harness_path(), encoding='utf-8-sig')).get('orch') or {}
    except Exception:
        o = {}
    if o.get('cpuSource', 'oscpus') != 'counter' or o.get('cpuSampler') is False:
        return None
    avg_sec = int(o.get('cpuAvgSec') or 30)
    f = os.path.join(ROOT, *CPU_FILE.split('/'))
    try:
        with open(f, 'rb') as fh:
            fh.seek(0, 2); size = fh.tell(); n = min(size, max(8192, avg_sec * 200)); fh.seek(size - n)
            lines = fh.read(n).decode('utf-8', 'replace').splitlines()
        if n < size:
            lines = lines[1:]
    except OSError:
        return None
    rows = []
    for ln in lines:
        try:
            r = json.loads(ln)
        except ValueError:
            continue  # 쓰는 중인 줄
        if isinstance(r, dict) and isinstance(r.get('ctr'), (int, float)) and (r.get('ms') or 0) > 0:
            rows.append(r)
    if not rows:
        return None
    last = rows[-1]; now_ms = time.time() * 1000 if now_ms is None else now_ms
    if now_ms - last['ms'] > stale_sec * 1000:
        return None
    win = [r['ctr'] for r in rows if r['ms'] > last['ms'] - avg_sec * 1000]
    return round(sum(win) / len(win), 1), len(win)


def load_now():
    """(CPU 사용률 %, 여유 메모리 MB). CPU = VM 수집 기록(CPU_FILE) 평균만 씀. 기록 없음, 멈춤, cpuSource 'counter' 아님 = CPU None(부하 미측정).
    여유 메모리 = Win32_OperatingSystem.FreePhysicalMemory, 실패 = None.
    2026-12-10 개선안 20261210020851_SELF 단계 4: run_verify 자체 CPU 측정(Get-Counter 3초, WMI LoadPercentage) 삭제. 호출자(admit, e2e_shard, eg_chain)는
    CPU None 을 미측정으로 보고 입장, 작업자 늘림을 보수적으로 처리함. job-runner.js 수집 기록 멈춤 = null 과 같은 처리"""
    c = counter_avg()
    LOAD_SRC['src'] = f'카운터 평균 1초 값 {c[1]}개({CPU_FILE})' if c is not None else f'수집 기록 없음({CPU_FILE})'
    try:
        o = subprocess.run(['powershell', '-NoProfile', '-Command', "'{0}' -f [int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)"], capture_output=True, text=True, timeout=60).stdout.split()
        mem = int(o[0])
    except Exception:
        mem = None
    return (c[0] if c is not None else None), mem


def _alive(pid):
    if not pid:
        return False
    try:
        return f'"{pid}"' in subprocess.run(['tasklist', '/FI', f'PID eq {pid}', '/FO', 'CSV', '/NH'], capture_output=True, text=True, timeout=20).stdout
    except Exception:
        return True  # 지연·오류를 '죽음' 으로 보지 않는다(runlock 과 같은 보수 판정)


def running_e2e(mid):
    """지금 E2E 를 돌리는 다른 화면(runlock 'verify <ID>' 잠금 · 주인 프로세스 생존)"""
    import glob
    out = []
    for f in glob.glob(os.path.join(ROOT, 'Doc', 'e2e', '_run.verify.*.lock')):
        k = os.path.basename(f)[len('_run.verify.'):-len('.lock')]
        if k.upper() == mid.upper():
            continue
        try:
            with open(f, encoding='utf-8') as fh:
                if _alive(int(json.load(fh).get('pid') or 0)):
                    out.append(k)
        except Exception:
            pass
    return out


def lang_skipped(p):
    """lang_texts.json 에서 다른 화면 동시 실행 때문에 언어 전환을 생략한(T200) 언어 목록"""
    try:
        with open(p, encoding='utf-8') as fh:
            j = json.load(fh)
    except (OSError, ValueError):
        return []
    return [k for k, v in j.items() if isinstance(v, dict) and 'T200' in str(v.get('why') or '')]


def lang_retry(mid, env, out_dir, cfg):
    """2026-11-18 SCP0111 I2 미검증(EG-7a7637ba·EG-ee2bb45d): 언어 전환 문구 덤프(I2)는 다른 화면 E2E 가 돌면 6분 기다린 뒤 전환을 생략했다(T200 · 테스트 제한 600초).
    → 본 E2E 가 끝난 뒤(화면 잠금을 쥔 채) 다른 화면 E2E 가 끝나기를 최대 langRetryMaxMin(기본 45분) 기다렸다가 I2 시험만 다시 돌린다.
      기다리는 동안 언어 대기 표식(_run.langwait.<ID>.lock)을 둬 다른 화면의 I2 가 이 실행을 '측정 중' 으로 보지 않게 한다(T208 교착 방지).
      결과 파일은 lang_texts.json 만 바뀌고 Playwright 요약은 e2e/results_lang_retry.json 에 따로 쓴다(본 results.json 보존)"""
    lt = os.path.join(out_dir, 'lang_texts.json')
    sk = lang_skipped(lt)
    if not sk:
        return
    max_s = int(cfg.get('langRetryMaxMin', 45)) * 60
    wait_p = os.path.join(ROOT, 'Doc', 'e2e', f'_run.langwait.{mid.upper()}.lock')

    def busy():
        out = []
        for k in running_e2e(mid):
            try:
                with open(os.path.join(ROOT, 'Doc', 'e2e', f'_run.langwait.{k.upper()}.lock'), encoding='utf-8') as fh:
                    if _alive(int(json.load(fh).get('pid') or 0)):
                        continue  # 그 화면도 언어 전환을 기다리는 중(측정 안 함)
            except (OSError, ValueError):
                pass
            out.append(k)
        return out
    t0 = time.time(); o = busy()
    print(f"[INFO] {mid} I2 언어 전환 생략({','.join(sk)} · T200) — 다른 화면 E2E({','.join(o) or '없음'}) 종료 뒤 I2 만 다시 실행(최대 {max_s // 60}분 대기)", flush=True)
    try:
        with open(wait_p, 'w', encoding='utf-8') as fh:
            json.dump({'pid': os.getpid(), 'at': time.time(), 'tag': f'{mid} I2 재실행 대기'}, fh)
        if o:
            oev('wait.start', kind='langwait', screen=mid, why=f"다른 화면 E2E 실행 중({','.join(o)})", max_sec=max_s)
        while o and time.time() - t0 < max_s:
            time.sleep(30); o = busy()
        if time.time() - t0 >= 30:
            oev('wait.end', kind='langwait', screen=mid, sec_wait=int(time.time() - t0), gave_up=bool(o))
    finally:
        try:
            os.remove(wait_p)
        except OSError:
            pass
    if o:
        print(f"[WARN] {mid} I2 재실행 못 함 — {max_s // 60}분 뒤에도 다른 화면 E2E 실행 중({','.join(o)}) · I2 는 미검증으로 남음", flush=True)
        return
    e2 = dict(env, VERIFY_ONLY='I2', PLAYWRIGHT_JSON_OUTPUT_NAME=os.path.join(out_dir, 'e2e', 'results_lang_retry.json'))
    rc2 = run(['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', '_verify', '--grep', '언어 전환 문구 덤프', '--workers', '1', '--retries', '0', '--reporter=list,json'], env=e2, cwd=E2E)
    left = lang_skipped(lt)
    print(f"[INFO] {mid} I2 재실행 rc={rc2} · {round((time.time() - t0) / 60, 1)}분 · 생략 남은 언어 {','.join(left) or '없음'}", flush=True)


ADMIT_WAIT_SEC = 90   # 개선안 20261201072653_INC: 입장 대기 표식 유효 시간(표식은 30초마다 갱신)


def _admit_wait_path(mid):
    return os.path.join(ROOT, 'Doc', 'e2e', f'_run.admitwait.{mid.upper()}.lock')


def _admit_wait_put(mid, since):
    """입장 대기 표식 쓰기. 다른 화면이 반쯤 쓴 내용을 읽지 않게 임시 파일에 쓰고 바꿈. 실패는 다음 갱신 때 다시 씀"""
    p = _admit_wait_path(mid); t = p + f'.{os.getpid()}.tmp'
    try:
        with open(t, 'w', encoding='utf-8') as fh:
            json.dump({'pid': os.getpid(), 'since': since, 'at': time.time()}, fh)
        os.replace(t, p)
    except OSError:
        try:
            os.remove(t)
        except OSError:
            pass


def _admit_wait_drop(mid):
    for _ in range(10):   # Windows 는 다른 화면이 읽는 순간 삭제가 막힘
        try:
            os.remove(_admit_wait_path(mid)); return
        except FileNotFoundError:
            return
        except OSError:
            time.sleep(0.1)


def admit_waiters(mid):
    """다른 화면의 유효한 입장 대기 표식 {화면 ID: 대기 시작 시각}. at 이 90초 넘게 멈췄거나 주인이 죽은 표식은 뺌"""
    import glob
    out = {}
    for f in glob.glob(os.path.join(ROOT, 'Doc', 'e2e', '_run.admitwait.*.lock')):
        k = os.path.basename(f)[len('_run.admitwait.'):-len('.lock')].upper()
        if k == mid.upper():
            continue
        try:
            with open(f, encoding='utf-8') as fh:
                j = json.load(fh)
            if time.time() - float(j['at']) <= ADMIT_WAIT_SEC and _alive(int(j.get('pid') or 0)):
                out[k] = float(j['since'])
        except (OSError, ValueError, TypeError, KeyError):
            pass
    return out


def admit_by_load(mid, cfg):
    """입장, 포기, 오류 어느 쪽으로 끝나도 입장 대기 표식을 지움"""
    try:
        return _admit_loop(mid, cfg)
    finally:
        _admit_wait_drop(mid)


ADMIT_EMPTY_STALE_SEC = 120  # 내용 없는 _run.admit.lock 을 주인 중단으로 보는 경과 초(개선안 20261202081840_SELF)


def _admit_loop(mid, cfg):
    """2026-11-06 부하 기반 동시 E2E 입장(verifyMaxConcurrent 0).
    · 2026-12-02 개선안 20261201072653_INC: 첫 대기 때 표식 _run.admitwait.<ID>.lock(pid, since, at)을 만들고 30초마다 at 갱신. 유효 표식의 화면은
      실행 중으로 세지 않고, 자신보다 먼저 기다린 화면이 있으면 부하와 무관하게 양보(표식이 아직 없는 화면은 표식 있는 화면 전부에 양보)
    · 다른 E2E 가 없으면 즉시 입장
    · 있으면 CPU 사용률 < verifyLoadCpuMax(기본 80%) 이고 여유 메모리 ≥ verifyLoadMemFreeMinMB(기본 3072MB) 일 때만 입장 — 아니면 30초마다 다시 잼
    · 입장 잠금 Doc/e2e/_run.admit.lock(원자적 생성): 입장한 실행이 verifyAdmitRampSec(기본 120초) 동안 쥔다 — 방금 시작한 E2E 의 부하가 오르기 전에
      다른 화면들이 같은 순간 '여유 있음' 을 보고 한꺼번에 들어오는 것을 막는다(주인 죽음·유효 시각 지남 = 해제)
    · 최대 대기 verifyLoadWaitMaxMin(기본 240분) 초과 = 사유 문자열(호출자 rc 4). 측정 실패면 다른 E2E 가 1개 이하일 때만 입장(보수적)"""
    cpu_max = float(cfg.get('verifyLoadCpuMax', 80)); mem_min = int(cfg.get('verifyLoadMemFreeMinMB', 3072))
    ramp = int(cfg.get('verifyAdmitRampSec', 120)); wait_max = int(cfg.get('verifyLoadWaitMaxMin', 240)) * 60
    adm = os.path.join(ROOT, 'Doc', 'e2e', '_run.admit.lock'); waited, last_why, last_print = 0, '', -1
    since = None
    while True:
        if since is not None:
            _admit_wait_put(mid, since)
            waited = int(time.time() - since)
        got = False
        try:
            fd = os.open(adm, os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.close(fd); got = True
        except FileExistsError:
            try:
                with open(adm, encoding='utf-8') as fh:
                    info = json.load(fh)
                if time.time() > float(info.get('until') or 0) or not _alive(int(info.get('pid') or 0)):
                    os.remove(adm); continue
                why = f"다른 화면({info.get('id')})이 방금 시작해 부하 상승 대기 중({int(float(info['until']) - time.time())}초 남음)"
            except (json.JSONDecodeError, ValueError):
                # 2026-12-10 개선안 20261202081840_SELF: 만든 지 ADMIT_EMPTY_STALE_SEC 넘은 빈 잠금 = 주인이 내용을 쓰기 전에 중단된 것 → 지우고 다시 시도
                try:
                    if os.path.getsize(adm) == 0 and time.time() - os.path.getmtime(adm) > ADMIT_EMPTY_STALE_SEC:
                        os.remove(adm); print(f'[INFO] {mid} 내용 없는 입장 잠금(만든 지 {ADMIT_EMPTY_STALE_SEC}초 넘음) 삭제 후 다시 시도', flush=True); continue
                except FileNotFoundError:
                    continue
                why = '다른 화면이 입장 중'  # 막 생성되어 내용이 아직 없음
            except FileNotFoundError:
                continue
        if got:
            wt = admit_waiters(mid)
            others = [k for k in running_e2e(mid) if k.upper() not in wt]
            me = (float('inf') if since is None else since, mid.upper())
            ahead = sorted((s, k) for k, s in wt.items() if (s, k) < me)
            cpu, mem = load_now() if others and not ahead else (None, None)
            waited = 0 if since is None else int(time.time() - since)  # 2026-12-02 개선안 20261201204534_INC: 부하 측정 시간 포함
            if ahead:
                ok, why = False, f'먼저 기다린 화면({",".join(k for _, k in ahead)})에 양보'
            elif not others:
                ok, why = True, '다른 E2E 없음'
            elif cpu is None:
                ok, why = len(others) <= 1, f'부하 측정 실패 — 실행 중 {len(others)}개({",".join(others)})' + (' · 1개 이하라 입장' if len(others) <= 1 else ' · 측정 복구까지 대기')
            else:
                ok = cpu < cpu_max and mem >= mem_min
                why = f'실행 중 {len(others)}개({",".join(others)}) · CPU {cpu:.0f}%({LOAD_SRC["src"] + ", " if LOAD_SRC["src"] else ""}기준 <{cpu_max:.0f}) · 여유 메모리 {mem}MB(기준 ≥{mem_min})'
            if ok:
                with open(adm, 'w', encoding='utf-8') as fh:
                    json.dump({'pid': os.getpid(), 'id': mid, 'at': time.time(), 'until': time.time() + ramp}, fh)
                print(f"[INFO] {mid} E2E 시작 — {why}{f' · {waited // 60}분 {waited % 60}초 대기 후' if waited else ''} · 다음 화면 입장은 {ramp}초 뒤부터(부하 반영)", flush=True)
                if waited:
                    oev('wait.end', kind='admit', screen=mid, sec_wait=waited, gave_up=False, why=why[:300])
                return True
            os.remove(adm)
        if why != last_why or waited - last_print >= 600:
            print(f'[WAIT] {mid} 부하 기준 초과·입장 대기 — {why} · 30초 뒤 다시 잼(최대 {wait_max // 60}분)', flush=True)
            if last_print < 0:
                oev('wait.start', kind='admit', screen=mid, why=why[:300], max_sec=wait_max)
            elif why != last_why:  # 개선안 20261201204533_INC: 사유가 바뀌면 마지막 사유를 남김(시작 시각은 wait.start 그대로)
                oev('wait.update', kind='admit', screen=mid, why=why[:300])
            last_why, last_print = why, waited
        if waited >= wait_max:
            oev('wait.end', kind='admit', screen=mid, sec_wait=waited, gave_up=True, why=why[:300])
            return f'{wait_max // 60}분 대기 — 마지막 사유: {why}'
        since = time.time() if since is None else since
        _admit_wait_put(mid, since)
        time.sleep(30)


def _checklist_dir():
    """개선안 20261124012047_SELF_5(R83): CheckList 폴더 = harness.json paths.checklistDir(make_verify_docs·judge·regress 와 같은 값)."""
    try:
        with open(_harness_path(), encoding='utf-8-sig') as f:
            hp = (json.load(f) or {}).get('paths')
    except (OSError, ValueError):
        hp = None
    d = (hp.get('checklistDir') if isinstance(hp, dict) else None) or 'Doc/UI_CHECKLIST'
    return os.path.normpath(d if os.path.isabs(d) else os.path.join(ROOT, d))


def _latest_doc(mid, kind):
    import glob
    fs = sorted(glob.glob(os.path.join(_checklist_dir(), f'{mid}_*_{kind}_v*.xlsx')), key=os.path.getmtime)
    return fs[-1] if fs else ''


def docs_made_since(mid, started):
    """이번 실행(started 이후)이 CheckList·ActionItemList xlsx 를 둘 다 썼으면 True, 아니면 사유 문자열."""
    import datetime
    try:
        t0 = datetime.datetime.strptime(started, '%Y-%m-%d %H:%M:%S').timestamp() - 2
    except Exception:
        t0 = 0
    miss = []
    for kind in ('CheckList', 'ActionItemList'):
        f = _latest_doc(mid, kind)
        if not f:
            miss.append(f'{kind} 파일 없음')
        elif os.path.getmtime(f) < t0:
            miss.append(f"{kind} 최신본이 이번 실행 이전({datetime.datetime.fromtimestamp(os.path.getmtime(f)).strftime('%m-%d %H:%M')}) — {os.path.basename(f)}")
    return True if not miss else ' · '.join(miss)


def made_docs_text(mid):
    return ' · '.join(os.path.relpath(_latest_doc(mid, k), ROOT).replace('\\', '/') for k in ('CheckList', 'ActionItemList') if _latest_doc(mid, k))

if __name__ == '__main__':
    if '--selftest' in sys.argv[1:2]:   # 2026-11-26 시간 기록 빈틈 판정 자체 시험(engine_selfcheck SELFTEST_PY 가 부름)
        sys.exit(selftest())
    import datetime
    STARTED = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    os.environ['LLM_RUN_START'] = STARTED  # 2026-11-19 AI 검토 비용 상한(harness.json llmReviewBudgetUsd)은 이 실행이 쓴 합으로 센다(llm_call.spent)
    try:
        rc = main()
    finally:
        load_stop()
    stage_end()
    timing_write()
    if rc == 0 and RS['mid']:
        shutil.rmtree(rs_path(RS['mid']), ignore_errors=True)  # 2026-11-20 작업 재개: 정상 종료면 진행 기록, 단계 사본 삭제(끊기거나 실패로 끝나면 남겨 다음 --resume 이 씀)
    try:
        if GATE_BLOCKED:
            print('[INFO] 엔진 변경 게이트 차단 — 이 화면의 결과 봉투·실행 모드 기록은 바꾸지 않음')
        else:
            write_envelope(rc)
    except Exception as e:  # 봉투 기록 실패가 본 작업 결과를 바꾸지 않게 — 단, 알린다
        print(f'[WARN] 결과 봉투 기록 실패: {e}')
    sys.exit(rc)
