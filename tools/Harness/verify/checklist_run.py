# -*- coding: utf-8 -*-
"""VM 🔎 CheckList 체인의 1단계·3단계 실행기 (2026-11-18 사용자 지시)
   "1 단계 - CHECKLIST 수행, 2단계 - 검증 보완, 3단계 - CHECKLIST 재수행" · "미검증 항목에 대해서만 별도 CHECK 가능하면 가장 좋고, 그게 아니면 처음부터 수행"

  python tools/Harness/verify/checklist_run.py <MENU_ID>            1단계: CheckList 전체(run_verify.py) → 미검증 분류 + 자동 재측정(unverified_resolve.py, 2026-11-25 --no-rerun 뺌)
  python tools/Harness/verify/checklist_run.py <MENU_ID> --settle   해소 확인(2026-11-25): 처리 대상 행의 규칙만 다시 잼(run_verify --only, 전체로 넓히지 않음) → 재분류.
                                                                    잴 수 없으면(규칙 없음·rc 3·실패) 재측정 없이 분류만 하고 unverified_triage.json continue=0(반복 끝)
                                                                    결과 = Doc/verify/<ID>/unverified_settle.json ready(1 = 재검증 진행 가능: 처리 대상 0 또는 남은 행이 전체 재측정으로만 잴 수 있는 행)
  python tools/Harness/verify/checklist_run.py <MENU_ID> --gate     해소 게이트(2026-11-25 사용자 '전체 미검증을 다 해소한 후에 검증'): ready 가 아니면 남은 처리 대상 행과 사유를 적고 종료코드 1
  python tools/Harness/verify/checklist_run.py <MENU_ID> --recheck  3단계: 미검증 행만 다시 잴 수 있으면 그 규칙만(run_verify --only), 아니면 전체 → 재분류
  python tools/Harness/verify/checklist_run.py <MENU_ID> --delta    수정분 재점검(2026-11-20): 지난 실행 뒤 바뀐 소스 범위만(delta_scope.py → run_verify --only + 필요한 단계) → 재분류
                                                                    기준선 없음·넓은 변경·AI 가 설명 못 한 변경 = 전체 · 바뀐 것 없음 = 재측정 없이 분류만

  미검증 행만 재측정하는 조건(모두 만족):
    - 처리 대상 행(분류 담당 엔진·대조표·판단·자동 · Doc/verify/<ID>/unverified_triage.csv)이 1행 이상
    - 그 행들이 --only 가 다시 돌리는 E2E 시험(@verify·@trace·@snap)으로 판정되는 행: 차등 검증(source ASIS_DIFF)·팝업 권한 검사기(EG-)·E2E 4종(ES-) 행이 없음
      (--only 는 eg·diff 단계와 E2E 4종을 건너뛴다 · run_verify.py --only 설명)
    - run_verify --only 가 시험을 찾음(종료코드 3 = 이 규칙 시험 없음 → 전체로 다시)
  종료코드 = run_verify 종료코드(0 정상 · 10 검사기 게이트 경고 · 13 엔진 점검 차단 = 재시도, 미검증 분류 없음) · 분류 실패는 무시(결과 파일 없음은 체인 검증이 잡는다)

  작업 재개(2026-11-20, --resume 또는 환경변수 VM_RESUME=1): Doc/verify/<ID>/_cl_resume.json(인자, 시작 시각, 범위 결정, CheckList 측정 끝 여부)으로
    CheckList 측정(run_verify)이 같은 실행에서 끝났으면(run_verify.result.json 완료, 시작 시각 이후) 미검증 분류부터. 아니면 run_verify 에 재개 신호(VM_RESUME=1)를 넘겨 끊긴 단계부터.
    수정분 범위(delta_scope), 재수행 범위는 처음 정한 값을 다시 쓴다. 인자가 다르거나 기한(VM_RESUME_KEEP_HOURS, 기본 24시간)이 지나면 처음부터. 정상 종료 때 기록 삭제
"""
import argparse, csv, datetime, json, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
csv.field_size_limit(10 ** 8)
WORK = ('엔진', '대조표', '판단', '자동')
RC_BLOCKED = 13   # run_verify 엔진 점검 차단(2026-12-01 개선안 20261130215841_VISION_2) — 재시도, 미검증 분류를 하지 않고 이 코드로 끝냄
# 개선안 20261205161953_SELF: 프로젝트 종류 대상 아님 행(근거 신규 프로젝트, 플랜 3.8.2) = 미검증 처리 대상, 해소 원장 열린 행에서 뺌. NSCM(전환) = 해당 행 0
PROJECT_NA_REF = '대상 아님(프로젝트 종류)'
PROJECT_NA_TAG = '[대상 아님 · 신규 프로젝트]'


def project_na(r):
    """원장·분류 행이 프로젝트 종류 대상 아님인지(unverified_resolve.project_na 와 같은 기준)"""
    ev = r.get('evidence') or ''
    return (r.get('tobe_ref') or '') == PROJECT_NA_REF or PROJECT_NA_TAG in ev or ('대상 아님' in ev and '플랜 3.8.2' in ev)


def pna_note(j):
    """unverified_triage.json after.project_na → 끝 줄에 붙일 문구(0 이면 빈 글자)"""
    n = ((j or {}).get('after') or {}).get('project_na') or 0
    return f' · {PROJECT_NA_REF} {n}행(미검증에서 뺌)' if n else ''


# 2026-11-26 개선안 20261126083525_SELF_3(R234): 하위 단계(수정분 범위 결정, 측정, 미검증 분류, 문서 생성)마다 시작 시각과 소요를
#   Doc/verify/<ID>/_timing.csv(run_verify 와 같은 열 run_at,stage,tool,start,sec,rc)에 stage='checklist:<하위 단계>' 행으로 덧붙이고 '[시간] …' 줄을 남긴다. 기록 실패는 진행을 멈추지 않는다
TM = {'mid': '', 'run_at': ''}


def tm_add(sub, tool, t0, rc, root=None):
    sec = round(time.time() - t0, 1); st = time.strftime('%H:%M:%S', time.localtime(t0))
    print(f'[시간] checklist:{sub} · 시작 {st} · {sec}초 · rc={rc}', flush=True)
    if not TM['mid']:
        return
    try:
        d = os.path.join(root or ROOT, 'Doc', 'verify', TM['mid']); os.makedirs(d, exist_ok=True)
        fp = os.path.join(d, '_timing.csv'); new = not os.path.exists(fp)
        with open(fp, 'a', encoding='utf-8-sig' if new else 'utf-8', newline='') as f:
            w = csv.writer(f)
            if new:
                w.writerow(['run_at', 'stage', 'tool', 'start', 'sec', 'rc'])
            w.writerow([TM['run_at'], f'checklist:{sub}', tool, st, sec, rc])
    except OSError as e:
        print(f'[WARN] _timing.csv 기록 실패({e})', flush=True)


def run(args, sub=None):
    print('$ ' + ' '.join(args[1:]), flush=True)
    t0 = time.time()
    rc = subprocess.call([sys.executable] + args[1:] if args[0] == 'py' else args, cwd=ROOT)
    if sub:
        tm_add(sub, os.path.basename(args[1] if args[0] == 'py' else args[0]), t0, rc)
    return rc


STAGE_OF = (('EG-', 'eg', '팝업·권한 검사기'), ('ES-', 'suite', 'E2E 4종'))


def recheck_plan(mid):
    """2026-11-20 C2: (규칙 목록, 함께 돌 단계 목록, 단계로만 판정되는 규칙, 사유) — 규칙 목록이 비면 전체 실행.
       종전(recheck_rules)은 EG-·ES-·ASIS_DIFF 행이 1행만 있어도 전체로 돌았다(11-20 SCP0005·SCP0028·SSP0014 재점검 3건 모두 전체 · 1단계 96~137분)"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'unverified_triage.csv')
    if not os.path.exists(p):
        return [], [], [], '미검증 분류 결과 없음'
    rows = [r for r in csv.DictReader(open(p, encoding='utf-8-sig')) if r.get('actor') in WORK and not project_na(r)]
    if not rows:
        return [], [], [], '처리 대상 0행'
    return plan_rows(rows)


def plan_rows(rows):
    """2026-11-25 행 목록 → (규칙, 함께 돌 단계, 단계로만 판정되는 규칙, 사유). recheck_plan 과 row_probe.py 가 같이 씀"""
    stages, names, per_rule = set(), set(), {}
    for r in rows:
        rid = (r.get('rule_id') or '').upper(); st = ''
        if r.get('source') == 'ASIS_DIFF':
            st = 'diff'; names.add('차등 검증')
        for pre, s_, nm in STAGE_OF:
            if (r.get('row_id') or '').startswith(pre):
                st = s_; names.add(nm)
        if st:
            stages.add(st)
        if rid:
            per_rule.setdefault(rid, set()).add(st or 'verify')
    rules = sorted(per_rule)
    stage_rules = sorted(r for r, s in per_rule.items() if 'verify' not in s)
    if not rules:
        return [], [], [], f'처리 대상 {len(rows)}행에 규칙 ID 없음'
    return rules, sorted(stages), stage_rules, f'처리 대상 {len(rows)}행 · 규칙 {len(rules)}개' + (f" · 함께 돌 단계 {', '.join(sorted(names))}" if stages else '')


ES_KIND = __import__('re').compile(r'E2E (authcrud|crud|auth)\b|\b(authcrud|crud|auth)\.spec')


def settle_env(rows, stages, stage_rules):
    """2026-11-25 해소 확인 재측정 환경(run_verify VERIFY_SETTLE): 함께 돌 단계, E2E 4종 종류(ES- 행 증거), 사실 검토 필요(FACT- 행)"""
    kinds = sorted({m.group(1) or m.group(2) for r in rows if (r.get('row_id') or '').startswith('ES-') for m in [ES_KIND.search((r.get('target') or '') + ' ' + (r.get('evidence') or ''))] if m})
    fact = any((r.get('row_id') or '').startswith('FACT-') for r in rows)
    return dict(os.environ, VERIFY_SETTLE='1', VERIFY_DELTA_STAGES=','.join(stages), VERIFY_STAGE_RULES=','.join(stage_rules),
                VERIFY_SUITE_KINDS=','.join(kinds), VERIFY_SETTLE_FACT='1' if fact else '0')


def effect_line(mid, since):
    """2026-11-20 A8: 이번 실행의 AI 지점별 효과(Doc/verify/<ID>/llm_effect.csv)"""
    try:
        rs = [r for r in csv.DictReader(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'llm_effect.csv'), encoding='utf-8-sig')) if (r.get('at') or '') >= since]
    except OSError:
        return ''
    if not rs:
        return ''
    by = {}
    for r in rs:
        a = by.setdefault(r.get('kind') or '', [0, 0, 0, 0])
        for i, k in enumerate(('calls', 'cached', 'applied', 'nochange_calls')):
            try:
                a[i] += int(float(r.get(k) or 0))
            except ValueError:
                pass
    return '[AI 효과] ' + ' · '.join(f'{k} 호출 {v[0]}(기억 {v[1]}) 반영 {v[2]} 무변화 호출 {v[3]}' for k, v in sorted(by.items())) + f' · Doc/verify/{mid}/llm_effect.csv'


def recheck_rules(mid):
    """(규칙 목록, 사유) — 규칙 목록이 비면 전체 실행"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'unverified_triage.csv')
    if not os.path.exists(p):
        return [], '미검증 분류 결과 없음'
    rows = [r for r in csv.DictReader(open(p, encoding='utf-8-sig')) if r.get('actor') in WORK and not project_na(r)]
    if not rows:
        return [], '처리 대상 0행'
    blk = [r for r in rows if r.get('source') == 'ASIS_DIFF' or (r.get('row_id') or '').startswith(('EG-', 'ES-'))]
    if blk:
        kinds = sorted({'차등 검증' if r.get('source') == 'ASIS_DIFF' else ('팝업·권한 검사기' if r['row_id'].startswith('EG-') else 'E2E 4종') for r in blk})
        return [], f"처리 대상 {len(rows)}행 중 {len(blk)}행이 --only 로 다시 잴 수 없는 단계({', '.join(kinds)})"
    rules = sorted({(r.get('rule_id') or '').upper() for r in rows if r.get('rule_id')})
    return rules, f'처리 대상 {len(rows)}행 · 규칙 {len(rules)}개'


def settle_state(mid, kind, rc):
    """2026-11-25 사용자 '전체에 대해서 미검증을 다 해소한 후에 검증': 해소 확인 재측정 뒤 재검증 진행 가능 여부 → Doc/verify/<ID>/unverified_settle.json
       ready 1 = 처리 대상 0, 또는 남은 행 전부가 처리 대상 행만으로 잴 시험이 없는 행(전체 재측정으로만 잼). 그 밖(풀린 행 0, 재측정 실패, 반복 중) = 0"""
    vd = os.path.join(ROOT, 'Doc', 'verify', mid)
    try:
        j = json.load(open(os.path.join(vd, 'unverified_triage.json'), encoding='utf-8'))
    except (OSError, ValueError):
        j = {}
    act = j.get('actionable')
    try:
        rows = [r for r in csv.DictReader(open(os.path.join(vd, 'unverified_triage.csv'), encoding='utf-8-sig')) if r.get('actor') in WORK and not project_na(r)]
    except OSError:
        rows = []
    if rc == RC_BLOCKED:   # 측정 전 차단이라 지난 분류 값으로 통과시키지 않음
        ready, why = 0, f'엔진 점검 차단(rc {rc})으로 해소 확인 재측정 못 함 · 남은 처리 대상 {act}행(지난 분류)'
    elif act == 0:
        ready, why = 1, '처리 대상 0 · 재검증 진행'
    elif act is None:
        ready, why = 0, '분류 결과 없음'
    elif kind == 'fullonly':
        ready, why = 1, f'남은 처리 대상 {act}행 = 처리 대상 행만으로 잴 시험 없음, 전체 재검증으로만 잼 · 재검증 진행'
    elif kind == 'failed':
        ready, why = 0, f'해소 확인 재측정 실패(rc {rc}) · 남은 처리 대상 {act}행'
    elif j.get('stalled'):
        ready, why = 0, f"남은 처리 대상 {act}행 · 직전 처리 대상 중 풀린 행 0(같은 보완으로 더 풀리지 않음)"
    else:
        ready, why = 0, f'남은 처리 대상 {act}행 · 다음 회차 🧪 보완 대상'
    out = {'menu_id': mid, 'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'ready': ready, 'why': why, 'kind': kind, 'actionable': act,
           'continue': j.get('continue'), 'stalled': j.get('stalled'), 'rows': [{k: r.get(k, '') for k in ('row_id', 'rule_id', 'class', 'actor', 'remedy')} for r in rows][:500]}
    os.makedirs(vd, exist_ok=True)
    json.dump(out, open(os.path.join(vd, 'unverified_settle.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return out


def wl_refresh(mid):
    """해소 원장 상태를 지금 원장 판정으로 갱신(새 행은 넣지 않음) → (행 목록, 요약)"""
    sys.path.insert(0, HERE)
    import unverified_resolve as U
    rows, meta = U.wl_read(mid)
    if not rows:
        return [], {}
    led = {r.get('row_id'): r for r in csv.DictReader(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'), encoding='utf-8-sig'))}
    remap = U.id_bridge(mid, list(led.values()))
    for w in rows:
        w['row_id'] = remap(w['row_id']); r = led.get(w['row_id'])
        if w['state'] == 'open' and w['kind'] != 'AI후보' and r is not None and (r.get('result') or '') not in ('ERROR', ''):
            w['state'] = 'closed'; w['closed_by'] = w.get('closed_by') or '원장 판정'; w['result'] = r.get('result') or ''
        elif w['state'] == 'open' and w['kind'] != 'AI후보' and r is not None and project_na(r):   # 개선안 20261205161953_SELF
            w['state'] = 'closed'; w['closed_by'] = PROJECT_NA_REF; w['result'] = r.get('result') or ''
    return rows, U.wl_write(mid, rows, meta)


def wl_round(mid, max_round=3):
    """2026-11-25 행 단위 해소: 🧪 미검증 보완 회차 끝 점검 → unverified_worklist.json continue(다음 회차 여부).
       계속 = 열린 행 > 0 이고 이번 회차에 닫힌 행 ≥ 1 이고 회차 < max_round. 화면 전체 재측정은 하지 않음"""
    rows, m = wl_refresh(mid)
    if not rows:
        print(f'[INFO] 해소 원장 없음(Doc/verify/{mid}/unverified_worklist.csv) · 반복 끝', flush=True); return 0
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'unverified_worklist.json'); meta = json.load(open(p, encoding='utf-8'))
    rnd = int(meta.get('round') or 0) + 1; prev = int(meta.get('closed_seen') or 0); prog = meta['closed'] - prev
    cont = 1 if meta['open'] > 0 and prog > 0 and rnd < max_round else 0
    meta.update(round=rnd, closed_seen=meta['closed'], last_progress=prog, **{'continue': cont})
    json.dump(meta, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    why = '열린 행 0' if not meta['open'] else ('이번 회차 닫힌 행 0' if prog <= 0 else (f'회차 상한 {max_round}' if rnd >= max_round else '다음 회차'))
    print(f"[해소 원장] {rnd}회차 끝: 이번 회차 닫힘 {prog} · 열린 행 {meta['open']}(" + ', '.join(f'{k} {v}' for k, v in (meta.get('by_kind') or {}).items()) + f") · AI 후보 열림 {meta.get('open_ai', 0)} · {'계속' if cont else '반복 끝'}({why})", flush=True)
    return 0


def gate(mid):
    """2026-11-25 해소 게이트: 해소 원장(unverified_worklist) 열린 행 0 이면 통과. 원장이 없으면 종전 해소 확인 결과(unverified_settle.json)"""
    rows, m = wl_refresh(mid)
    if rows:
        import unverified_resolve as U
        # 개선안 20261203175426_SELF: 막지 않게 된 가이드, 화면선행, 사람 행을 유형별로 알림
        why_kind = {'가이드': 'FE 가이드로 남김(DB MODE, 화면 폴더 수정 뒤 재측정)',
                    '화면선행': '선행 FAIL 행에 연결(화면 기능 보완 뒤 측정)',
                    '사람': '결정 목록 등록(사람 확인 뒤 측정)'}
        gd = [w for w in rows if w['state'] == 'open' and w['kind'] in why_kind]
        if not m['open']:
            print(f"[OK] 미검증 해소 게이트 통과: 해소 원장 {m['total']}행 중 열린 행 0 · 닫힘·결정 {m['closed']} · AI 후보 열림 {m.get('open_ai', 0)}(판정 영향 없음, 보완 후보)", flush=True)
            for k, why in why_kind.items():
                ids = [w['row_id'] for w in gd if w['kind'] == k]
                if ids:
                    print(f"[INFO] {why} {len(ids)}행은 미검증 그대로: {', '.join(ids[:20])}{' …' if len(ids) > 20 else ''}", flush=True)
            return 0
        op = U.wl_blocking(mid, rows)
        print(f"[ERROR] 미검증 해소 전: 열린 행 {len(op)} — 행마다 시도 횟수와 닫는 방법", flush=True)
        for w in op[:40]:
            print(f"  - {w['row_id']} {w['rule_id']} · 유형 {w['kind']} · 시도 {w.get('tries') or 0}회 · {w.get('close_by', '')[:80]}", flush=True)
        print(f'@@LINK 📋 해소 원장|{os.path.join(ROOT, "Doc", "verify", mid, "unverified_worklist.csv")}', flush=True)
        return 1
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'unverified_settle.json')
    try:
        st = json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        print(f'[ERROR] 해소 확인 결과 없음: {os.path.relpath(p, ROOT)} · 미검증 해소 반복이 끝나지 않음', flush=True)
        return 1
    if st.get('ready'):
        print(f"[OK] 미검증 해소 게이트 통과: {st.get('why')} ({st.get('at')})", flush=True)
        return 0
    why = st.get('why') or ''
    if st.get('continue'):
        why += ' · 반복 상한 도달'
    print(f"[ERROR] 미검증 해소 전이라 재검증 안 함: {why} ({st.get('at')})", flush=True)
    by = {}
    for r in st.get('rows') or []:
        by.setdefault((r.get('actor') or '', r.get('class') or ''), []).append(r.get('row_id') or '')
    for (actor, cls), ids in sorted(by.items(), key=lambda x: -len(x[1])):
        print(f"  - 담당 {actor} · 유형 {cls or '미분류'} {len(ids)}행: {', '.join(ids[:8])}{' …' if len(ids) > 8 else ''}", flush=True)
    print(f'@@LINK 📋 남은 처리 대상|{os.path.join(ROOT, "Doc", "verify", mid, "unverified_triage.md")}', flush=True)
    print(f'@@LINK 🧾 결정 목록|{os.path.join(ROOT, "Doc", "verify", mid, "_unverified_decisions.md")}', flush=True)
    return 1


def cl_path(mid):
    return os.path.join(ROOT, 'Doc', 'verify', mid, '_cl_resume.json')


def cl_save(mid, cl):
    cl['updated'] = time.time(); cl['updated_at'] = time.strftime('%Y-%m-%d %H:%M:%S')
    tmp = cl_path(mid) + '.tmp'; os.makedirs(os.path.dirname(tmp), exist_ok=True)
    json.dump(cl, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(tmp, cl_path(mid))


def cl_begin(mid, sig, started, want):
    """재개면 지난 기록, 아니면 새 기록(dict)"""
    why = ''
    if want:
        try:
            old = json.load(open(cl_path(mid), encoding='utf-8'))
            try:
                kh = float(os.environ.get('VM_RESUME_KEEP_HOURS') or 24)
            except ValueError:
                kh = 24.0
            if not isinstance(old, dict) or old.get('sig') != sig:
                why = '실행 인자가 다름'
            elif kh > 0 and time.time() - float(old.get('updated') or 0) > kh * 3600:
                why = f"끊긴 뒤 {kh:g}시간 경과(마지막 기록 {old.get('updated_at', '?')})"
            else:
                print(f"[재개] CheckList 실행 이어서, 처음 시작 {old.get('started')}, CheckList 측정 {'끝남' if old.get('rv_done') else '끊김(끊긴 단계부터)'}", flush=True)
                return old
        except FileNotFoundError:
            why = '진행 기록 없음(_cl_resume.json), CheckList 측정은 자체 기록으로 재개 판단'
        except (OSError, ValueError) as e:
            why = f'진행 기록 깨짐({type(e).__name__})'
        print(f'[재개] CheckList 실행 기록 사용 안 함: {why}', flush=True)
    cl = {'v': 1, 'sig': sig, 'started': started, 'rv_done': False}
    cl_save(mid, cl)
    return cl


def rv_done_same_run(mid, cl):
    """CheckList 측정(run_verify)이 이 실행에서 정상으로 끝났는가, 기록 + run_verify.result.json(완료, 이 실행 시작 이후)"""
    if not cl.get('rv_done'):
        return False
    try:
        j = json.load(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'run_verify.result.json'), encoding='utf-8'))
        st = datetime.datetime.strptime(j.get('started') or '', '%Y-%m-%d %H:%M:%S')
        return j.get('state') == 'completed' and st >= datetime.datetime.strptime(cl['started'], '%Y-%m-%d %H:%M:%S')
    except (OSError, ValueError, KeyError, TypeError):
        return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('menu_id')
    ap.add_argument('--recheck', action='store_true')
    ap.add_argument('--delta', action='store_true')
    ap.add_argument('--settle', action='store_true', help='2026-11-25 미검증 해소 확인: 처리 대상 행의 규칙만 재측정, 전체로 넓히지 않음')
    ap.add_argument('--wl-round', action='store_true', help='2026-11-25 해소 원장 회차 끝 점검(다음 회차 여부)')
    ap.add_argument('--gate', action='store_true', help='2026-11-25 미검증 해소 게이트: 전체 해소 전이면 종료코드 1(재검증 안 함)')
    ap.add_argument('--no-docs', action='store_true', help='2026-11-20 한 번 실행 구조: 반복 중간 회차는 문서를 만들지 않음(끝 단계 --docs 가 1회)')
    ap.add_argument('--docs', action='store_true', help='문서 단계만: CheckList·ActionItemList·회귀 점검(run_verify --resume-docs)')
    ap.add_argument('--resume', action='store_true', help='2026-11-20 끊긴 실행 이어서(환경변수 VM_RESUME=1 과 같음)')
    a = ap.parse_args()
    mid = a.menu_id.upper()
    TM.update(mid=mid, run_at=datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
    rv = os.path.join(HERE, 'run_verify.py'); ur = os.path.join(HERE, 'unverified_resolve.py')
    if a.gate:
        return gate(mid)
    if a.wl_round:
        return wl_round(mid)
    if a.docs:
        print('[작업 1/1] 문서 생성(CheckList · ActionItemList · UI 테스트 · 회귀 점검) — 판정은 지난 단계 결과 그대로', flush=True)
        os.environ.pop('VERIFY_SKIP_DOCS', None)
        rc_d = run(['py', rv, mid, '--resume-docs'], sub='문서 생성')
        try:
            j = json.load(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'unverified_triage.json'), encoding='utf-8')); af = j.get('after') or {}
            print(f"[{'OK' if not j.get('actionable') else 'INFO'}] 끝 상태: 미검증 {af.get('total')}행 · 처리 대상 {j.get('actionable')}" + (' (같은 보완으로 더 줄지 않아 반복을 멈춤)' if j.get('stalled') else '')
                  + f" · 권장안 적용 {af.get('recommended', 0)} · 사람 확인 {j.get('human')} · 보완 대기 {af.get('blocked', 0)} · 집계 {af.get('aggregate', 0)}" + pna_note(j), flush=True)
        except (OSError, ValueError):
            pass
        return rc_d
    if a.no_docs:
        os.environ['VERIFY_SKIP_DOCS'] = '1'
    # 2026-12-02 16:4x 사용자 정정: "AS-IS 런처 실측은 재사용 가능. E2E, SMOKE 등도 소스가 변경되거나 기능이 변경된 경우가 아니면 재사용".
    #   메뉴 '🔎 전체기능 재점검'(인자 없음)도 전 행을 판정하되, 측정 결과는 각 도구의 재사용 기준(FE 소스·스펙·E2E 공용 라이브러리 시각, SP 지문, DDL 시각, 원장 지문)이 같으면 재사용.
    #   같은 날 오전에 넣은 VERIFY_FULL(재사용 전부 끔)은 폐지. 남은 환경값이 하위 도구로 넘어가지 않게 지움
    os.environ.pop('VERIFY_FULL', None)
    if not (a.delta or a.settle or a.recheck):
        print('[INFO] 전체기능 재점검: 전 행 판정 · 측정 결과는 소스·기능(FE 소스, 스펙, E2E 라이브러리, SP 지문, DDL)이 바뀐 것만 다시 측정, 나머지 재사용', flush=True)
    started =datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    want = a.resume or os.environ.get('VM_RESUME') == '1'
    if a.resume:
        os.environ['VM_RESUME'] = '1'   # run_verify 에 재개 신호 전달(환경변수로 이어받음)
    cl = cl_begin(mid, json.dumps({'id': mid, 'recheck': a.recheck, 'delta': a.delta, 'settle': a.settle, 'no_docs': a.no_docs}, sort_keys=True), started, want)
    started = cl['started']
    rv_skip = want and rv_done_same_run(mid, cl)

    def run_rv(args_, env=None):
        """CheckList 측정 1회, 같은 실행에서 이미 끝났으면 건너뜀(지난 종료코드)"""
        if rv_skip:
            print(f"[재개] CheckList 측정(run_verify {' '.join(args_)}) 이어서, 같은 실행에서 끝남(지난 실행 결과 사용)", flush=True)
            return int(cl.get('rv_rc') or 0)
        t0_ = time.time(); sub_ = '측정(' + ('--only' if '--only' in args_ else '전체') + ')'
        if env is not None:
            rc_ = subprocess.call([sys.executable, rv, mid, *args_], cwd=ROOT, env=env); tm_add(sub_, 'run_verify.py', t0_, rc_)
        else:
            rc_ = run(['py', rv, mid, *args_], sub=sub_)
        if rc_ == 0:
            cl.update(rv_done=True, rv_rc=0); cl_save(mid, cl)
        return rc_
    rc = None
    # 2026-11-19 사용자: 한 단계 안에서 이어지는 작업은 하위 단계로 보이게 — '[작업 k/K] 이름' 줄(VM Flow 카드가 하위 단계 목록으로 그림)
    jobs = 2
    if a.delta:
        # 2026-11-20 사용자: 수정분 재점검 = 이전 수행과 달라진 소스의 범위 안에서만 시험·검증
        jobs = 3
        print(f'[작업 1/{jobs}] 수정분 범위 결정(delta_scope · 소스 기준선 대조 + AI 판단)', flush=True)
        sys.path.insert(0, HERE)
        if want and isinstance(cl.get('sc'), dict):
            sc = cl['sc']; print('[재개] 수정분 범위 = 처음 정한 값(_cl_resume.json)', flush=True)
        else:
            t0_ds = time.time()
            try:
                import delta_scope
                sc = delta_scope.decide(mid)
            except Exception as e:
                sc = {'mode': 'full', 'why': f'범위 결정 실패({type(e).__name__}: {str(e)[:120]}), 모르면 전체'}
            tm_add('수정분 범위 결정', 'delta_scope.py', t0_ds, sc.get('mode', ''))
            cl['sc'] = sc; cl_save(mid, cl)
        # 2026-11-20 사용자 결정 '두 범위 합치기': 수정분 범위 ∪ 미검증 처리 대상 범위(recheck_plan). 전체 = 기준선 없음 · 화면 소스 넓은 변경 · AI 설명 실패만
        if sc.get('mode') in ('partial', 'none'):
            r_rules, r_stages, r_stage_rules, r_why = recheck_plan(mid)
            add = sorted(set(r_rules) - set(sc.get('rules') or []))
            if r_rules:
                sc = dict(sc, mode='partial', rules=sorted(set(sc.get('rules') or []) | set(r_rules)), stages=sorted(set(sc.get('stages') or []) | set(r_stages)),
                          stage_rules=sorted(set(r_stage_rules) - set(sc.get('rules') or [])), why=(sc.get('why') or '') + f' · 미검증 처리 대상 규칙 {len(r_rules)}개 합침(새로 {len(add)}개 · {r_why})')
                cl['sc'] = sc; cl_save(mid, cl)
        print(f"[수정분 범위] {sc['mode']} · {sc.get('why', '')}" + (f" · 재측정 규칙 {len(sc.get('rules') or [])}개 · 행 {sc.get('rows_in', 0)} · 유지 {sc.get('rows_keep', 0)} · 추가 단계 {','.join(sc.get('stages') or []) or '없음'} · Doc/verify/{mid}/delta_scope.json" if sc['mode'] == 'partial' else ''), flush=True)
        if sc['mode'] == 'none':
            print(f'[작업 2/{jobs}] CheckList 재측정 없음 — 바뀐 소스와 직전 미해결 행이 없음(지난 판정 그대로)', flush=True); rc = 0
        elif sc['mode'] == 'partial':
            print(f'[작업 2/{jobs}] CheckList 수정분 재측정(run_verify --only · 규칙 {len(sc["rules"])}개)', flush=True)
            env = dict(os.environ, VERIFY_DELTA='1', VERIFY_DELTA_STAGES=','.join(sc.get('stages') or []), VERIFY_STAGE_RULES=','.join(sc.get('stage_rules') or []))
            if cl.get('only_rc3'):
                print('[재개] 지난 실행에서 --only 가 잴 시험이 없음(rc 3) → 전체기능 재점검으로', flush=True); rc = None
            else:
                print('$ ' + ' '.join([rv, mid, '--only', ','.join(sc['rules'])])[:400], flush=True)
                rc = run_rv(['--only', ','.join(sc['rules'])], env)
                if rc == 3:
                    print('[INFO] --only 로 잴 시험이 없는 규칙이 있음(rc 3) → 전체기능 재점검으로', flush=True); rc = None
                    cl['only_rc3'] = True; cl_save(mid, cl)
        else:
            print(f"[INFO] 수정분 재점검 → 전체기능 재점검으로 실행: {sc.get('why', '')}", flush=True)
        if rc is None:
            print(f'[작업 2/{jobs}] CheckList 전체(run_verify)', flush=True)
            rc = run_rv([])
    settle_measured = None
    if a.settle:
        # 2026-11-25 사용자: '미검증해소단계에서는 도출된 미검증 전체를 해소한 후에 재검증'. 🧪 보완 뒤 처리 대상 행만 다시 재서 해소 여부를 확인한다.
        #   전체 CheckList 로 넓히지 않는다(넓히면 회차마다 전체 재검증이 되어 11-25 J20261125_005600 처럼 재검증만 반복). 잴 수 없는 행은 반복을 끝내고 재검증 단계에 맡긴다
        jobs = 2; settle_measured = False; settle_kind = 'failed'
        rules, stages, stage_rules, why = recheck_plan(mid)
        print(f'[작업 1/{jobs}] 해소 확인 재측정(처리 대상 행의 규칙만 · 전체로 넓히지 않음)', flush=True)
        if rules:
            try:
                _rows = [r for r in csv.DictReader(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'unverified_triage.csv'), encoding='utf-8-sig')) if r.get('actor') in WORK]
            except OSError:
                _rows = []
            env = settle_env(_rows, stages, stage_rules)
            print(f'[INFO] {why}: {",".join(rules)}' + (f" · E2E 4종 {env['VERIFY_SUITE_KINDS']}" if env['VERIFY_SUITE_KINDS'] else '') + (' · 사실 검토 포함' if env['VERIFY_SETTLE_FACT'] == '1' else ''), flush=True)
            print('$ ' + ' '.join([rv, mid, '--only', ','.join(rules)])[:400] + (f' (VERIFY_DELTA_STAGES={",".join(stages)})' if stages else ''), flush=True)
            rc = run_rv(['--only', ','.join(rules)], env)
            if rc == 3:
                print('[INFO] --only 로 잴 시험이 없는 규칙이 있음(rc 3) → 이 단계는 재측정 없이 분류만. 남은 행은 전체 재측정으로만 잼', flush=True); rc = 0; settle_kind = 'fullonly'
            elif rc in (0, 10):
                settle_measured = True; settle_kind = 'measured'
            elif rc != RC_BLOCKED:
                print(f'[ERROR] 해소 확인 재측정 rc={rc} → 반복 끝, 남은 행은 재검증 단계에서 잼', flush=True)
        else:
            print(f'[INFO] 해소 확인 재측정 없음 — {why}', flush=True); rc = 0; settle_kind = 'fullonly' if '규칙 ID 없음' in why else 'measured'
    if a.recheck:
        if want and isinstance(cl.get('rplan'), list):
            rules, stages, stage_rules, why = cl['rplan']; print('[재개] 재수행 범위 = 처음 정한 값(_cl_resume.json)', flush=True)
        else:
            rules, stages, stage_rules, why = recheck_plan(mid)
            cl['rplan'] = [rules, stages, stage_rules, why]; cl_save(mid, cl)
        if rules and cl.get('only_rc3'):
            print('[재개] 지난 실행에서 --only 가 잴 시험이 없음(rc 3) → 처음부터 전체 수행', flush=True)
            rules = []; jobs = 3
        if rules:
            print(f'[INFO] CheckList 재수행 = 미검증 행만 — {why}: {",".join(rules)}', flush=True)
            print(f'[작업 1/{jobs}] CheckList 재측정(미검증 규칙만 --only' + (f" + 단계 {','.join(stages)}" if stages else '') + ')', flush=True)
            env = dict(os.environ, VERIFY_DELTA_STAGES=','.join(stages), VERIFY_STAGE_RULES=','.join(stage_rules))
            print('$ ' + ' '.join([rv, mid, '--only', ','.join(rules)])[:400] + (f' (VERIFY_DELTA_STAGES={",".join(stages)})' if stages else ''), flush=True)
            rc = run_rv(['--only', ','.join(rules)], env)
            if rc == 3:
                print('[INFO] --only 로 잴 시험이 없는 규칙이 있음(rc 3) → 처음부터 전체 수행', flush=True)
                rc = None; jobs = 3
                cl['only_rc3'] = True; cl_save(mid, cl)
        else:
            print(f'[INFO] CheckList 재수행 = 처음부터 전체 — {why}', flush=True)
    if rc is None:
        print(f'[작업 {jobs - 1}/{jobs}] CheckList 전체(run_verify)', flush=True)
        rc = run_rv([])
    if rc == RC_BLOCKED:
        print(f'[ERROR] 엔진 점검 차단(rc {rc}) → 재시도, 미검증 분류, 재측정 없이 끝냄. 검증 도구를 고친 뒤 다시 실행', flush=True)
    elif entry_failed(rc, mid, started):
        # 2026-12-04 개선안 20261202140851_INC: 진입 확인 실패(rc 7, 멈춘 단계 진입 확인)는 원장이 직전 판으로 남아 있어도 분류하지 않음(이번 측정 없음)
        print(f'[INFO] 미검증 분류 건너뜀: CheckList 측정 rc={rc}, 멈춘 단계 진입 확인(Doc/verify/{mid}/run_verify.result.json). 원장은 직전 판. 원인은 위 [진입 실패] 줄', flush=True)
    elif skip_resolve(rc, mid):
        # 2026-12-02 사건 20261202_140229_R1_SSP0046: run_verify 가 진입 실패(rc 7)로 원장을 못 만든 채 끝났는데 미검증 분류를 돌려
        #   '[ERROR] 원장 없음' 이 마지막 실패 줄이 되어 사건 제목이 실제 원인(진입 실패)을 가렸다 → 원장이 없으면 분류를 건너뜀(INFO)
        print(f'[INFO] 미검증 분류 건너뜀: CheckList 측정 rc={rc}, 원장 없음(Doc/verify/{mid}/verify_ledger.csv). 원인은 위 측정 단계 줄', flush=True)
    else:
        print(f'[작업 {jobs}/{jobs}] 미검증 분류(unverified_resolve)', flush=True)
        t0_ur = time.time()
        rc_ur = run(['py', ur, mid] + (['--settle'] if a.settle else []))   # 2026-11-25 사용자 1단계: CheckList 단계에서도 미검증을 스스로 보완 → 담당 '자동'(시간 초과·측정 경로 실패·결과 없음) 행을 바로 다시 잼
        tm_add('미검증 분류', 'unverified_resolve.py', t0_ur, rc_ur)
    if a.settle and not settle_measured:
        tp = os.path.join(ROOT, 'Doc', 'verify', mid, 'unverified_triage.json')
        try:
            j = json.load(open(tp, encoding='utf-8'))
            if j.get('continue'):
                j['continue'] = 0; j['settle'] = '해소 확인 재측정을 못 함 → 반복 끝'
                json.dump(j, open(tp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
                print('[INFO] 해소 확인 재측정을 못 해 반복을 끝냄(같은 원장으로 🧪 를 다시 돌리지 않음)', flush=True)
        except (OSError, ValueError):
            pass
    if a.settle:
        st = settle_state(mid, settle_kind, rc)
        print(f"[{'OK' if st['ready'] else 'INFO'}] 해소 상태: {st['why']}", flush=True)
    if rc == RC_BLOCKED:
        return rc   # 아래 건수는 지난 분류 값이라 적지 않음
    if rc == 0:
        try:
            os.remove(cl_path(mid))   # 2026-11-20 작업 재개: 정상 종료면 진행 기록 삭제(실패로 끝나면 남겨 다음 재개가 씀)
        except OSError:
            pass
    try:
        j = json.load(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'unverified_triage.json'), encoding='utf-8'))
        print(f"[{'OK' if not j.get('actionable') else 'INFO'}] 미검증 {j['after']['total']}행 · 처리 대상 {j.get('actionable')} · 사람 확인 {j.get('human')} · 결정 목록 {j['after'].get('decide', 0)} · 보완 대기 {j['after'].get('blocked', 0)} · 집계 {j['after'].get('aggregate')}" + pna_note(j), flush=True)
    except (OSError, ValueError, KeyError):
        pass
    el = effect_line(mid, started)
    if el:
        print(el, flush=True)
    return rc


def skip_resolve(rc, mid):
    """측정이 실패(rc 0 아님)했고 판정 원장이 없으면 True = 미검증 분류를 건너뜀(분류는 원장이 있어야 함 · 2026-12-02 사건 20261202_140229_R1_SSP0046)"""
    return rc not in (0, None) and not os.path.isfile(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'))


def entry_failed(rc, mid, started):
    """2026-12-04 개선안 20261202140851_INC: rc 7 이고 이 실행 시작 이후 run_verify.result.json 멈춘 단계가 '진입 확인'이면 True(판정 단계 실패 7 과 나눔)"""
    if rc != 7:
        return False
    try:
        j = json.load(open(os.path.join(ROOT, 'Doc', 'verify', mid, 'run_verify.result.json'), encoding='utf-8'))
        st = datetime.datetime.strptime(j.get('started') or '', '%Y-%m-%d %H:%M:%S')
        return j.get('stop_step') == '진입 확인' and st >= datetime.datetime.strptime(started, '%Y-%m-%d %H:%M:%S')
    except (OSError, ValueError, TypeError):
        return False


def selftest():
    """2026-12-01 개선안 20261130215841_VISION_2: 가짜 run_verify, unverified_resolve 로 13(엔진 점검 차단)과 3(잴 시험 없음) 갈래 시험. 임시 폴더만 씀"""
    import contextlib, io, shutil, tempfile
    global HERE, ROOT
    ok = True

    def chk(n, c, x=''):
        nonlocal ok
        print('PASS' if c else 'FAIL', n, '' if c else x); ok &= bool(c)
    d = tempfile.mkdtemp(); sv = (HERE, ROOT, list(sys.argv), list(sys.path), dict(TM)); mid = 'ZZZ0001'
    vd = os.path.join(d, 'Doc', 'verify', mid); lg = os.path.join(d, 'calls.txt')
    ev = {k: os.environ.pop(k, None) for k in ('VM_RESUME', 'VERIFY_SKIP_DOCS', 'FAKE_RV_ONLY', 'FAKE_RV_FULL', 'FAKE_RV_STOP')}
    old_m = {k: sys.modules.pop(k, None) for k in ('delta_scope', 'unverified_resolve')}

    def w(name, text):
        with open(os.path.join(d, name), 'w', encoding='utf-8') as f:
            f.write(text)

    def case(opts, only, full, acts=2, ledger=True, stop='', old_stop=''):
        """(종료 코드, run_verify 호출 목록, 분류 호출 수, unverified_settle.json) · stop = 가짜 run_verify 가 이번 실행 result.json 에 적는 멈춘 단계, old_stop = 지난 실행 result.json"""
        shutil.rmtree(vd, ignore_errors=True); os.makedirs(vd)
        if ledger:
            w(os.path.join('Doc', 'verify', mid, 'verify_ledger.csv'), 'row_id\n')
        if old_stop:
            json.dump({'state': 'failed', 'started': '2000-01-01 00:00:00', 'stop_step': old_stop}, open(os.path.join(vd, 'run_verify.result.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        os.environ['FAKE_RV_STOP'] = stop
        if os.path.exists(lg):
            os.remove(lg)
        json.dump({'actionable': acts, 'stalled': False, 'continue': 1, 'human': 0, 'after': {'total': 2}}, open(os.path.join(vd, 'unverified_triage.json'), 'w', encoding='utf-8'))
        with open(os.path.join(vd, 'unverified_triage.csv'), 'w', encoding='utf-8-sig', newline='') as f:
            cw = csv.DictWriter(f, fieldnames=['row_id', 'rule_id', 'class', 'actor', 'remedy', 'source', 'target', 'evidence']); cw.writeheader()
            for i in range(2):
                cw.writerow({'row_id': f'V-{i}', 'rule_id': 'A1', 'class': '검사기공백', 'actor': '엔진', 'source': 'RULE'})
        os.environ.update(FAKE_RV_ONLY=str(only), FAKE_RV_FULL=str(full)); sys.argv = ['checklist_run.py', mid, *opts]
        with contextlib.redirect_stdout(io.StringIO()):
            rc = main()
        ls = open(lg, encoding='utf-8').read().split('\n') if os.path.exists(lg) else []
        try:
            st = json.load(open(os.path.join(vd, 'unverified_settle.json'), encoding='utf-8'))
        except (OSError, ValueError):
            st = {}
        return rc, [x for x in ls if x.startswith('rv')], sum(x.startswith('ur') for x in ls), st
    try:
        HERE = ROOT = d
        w('run_verify.py', f"import os, sys, json, time\nopen({lg!r}, 'a', encoding='utf-8').write('rv ' + ' '.join(sys.argv[2:]) + '\\n')\n"
                           f"if os.environ.get('FAKE_RV_STOP'):\n    json.dump({{'state': 'failed', 'started': time.strftime('%Y-%m-%d %H:%M:%S'), 'stop_step': os.environ['FAKE_RV_STOP']}}, open({os.path.join(vd, 'run_verify.result.json')!r}, 'w', encoding='utf-8'), ensure_ascii=False)\n"
                           f"sys.exit(int(os.environ['FAKE_RV_ONLY' if '--only' in sys.argv else 'FAKE_RV_FULL']))\n")
        w('unverified_resolve.py', f"def wl_read(mid):\n    return [], {{}}\n\n\nif __name__ == '__main__':\n    open({lg!r}, 'a', encoding='utf-8').write('ur\\n')\n")
        w('delta_scope.py', "def decide(mid):\n    return {'mode': 'partial', 'rules': ['A1'], 'stages': [], 'stage_rules': [], 'why': '시험'}\n")
        for nm, opts in (('전체', []), ('수정분', ['--delta']), ('재수행', ['--recheck']), ('해소 확인', ['--settle']), ('문서', ['--docs'])):
            r = case(opts, 13, 13)
            chk(f'차단 13({nm}): run_verify 1회, 분류 0회, 종료 코드 13', r[0] == 13 and len(r[1]) == 1 and r[2] == 0, str(r[:3]))
            if '--settle' in opts:
                chk('차단 13(해소 확인): kind failed, ready 0, 반복 끝(continue 0)', r[3].get('kind') == 'failed' and r[3].get('ready') == 0 and r[3].get('continue') == 0, str(r[3]))
                with contextlib.redirect_stdout(io.StringIO()):
                    g_ = gate(mid)
                chk('차단 13(해소 확인): 게이트 종료 코드 1', g_ == 1)
        r = case(['--settle'], 13, 13, acts=0)
        chk('차단 13(해소 확인): 지난 분류가 처리 대상 0 이어도 ready 0', r[0] == 13 and r[3].get('ready') == 0, str(r[3]))
        r = case(['--settle'], 3, 0)
        chk('3(해소 확인): 종전대로 fullonly, ready 1, 분류 1회, 종료 코드 0', r[0] == 0 and len(r[1]) == 1 and r[2] == 1 and r[3].get('kind') == 'fullonly' and r[3].get('ready') == 1, str(r))
        for nm, opts in (('수정분', ['--delta']), ('재수행', ['--recheck'])):
            r = case(opts, 3, 0)
            chk(f'3({nm}): 종전대로 전체 1회 더, 분류 1회', r[0] == 0 and len(r[1]) == 2 and '--only' not in r[1][1] and r[2] == 1, str(r[:3]))
            r = case(opts, 3, 13)
            chk(f'3 뒤 전체에서 차단 13({nm}): 분류 0회, 종료 코드 13', r[0] == 13 and len(r[1]) == 2 and r[2] == 0, str(r[:3]))
        r = case([], 0, 7)
        chk('다른 실패 7(원장 있음): 종전대로 분류 1회', r[0] == 7 and r[2] == 1, str(r[:3]))
        r = case([], 0, 7, ledger=False)
        chk('진입 실패 7(원장 없음, 사건 20261202_140229_R1_SSP0046): 분류 0회, 종료 코드 7', r[0] == 7 and len(r[1]) == 1 and r[2] == 0, str(r[:3]))
        # 2026-12-04 개선안 20261202140851_INC: 종료 코드 7 갈래 = 진입 확인 실패(멈춘 단계 진입 확인)와 판정 실패
        r = case([], 0, 7, stop='진입 확인')
        chk('진입 확인 실패 7(원장 직전 판 있음, 멈춘 단계 진입 확인): 분류 0회, 종료 코드 7', r[0] == 7 and len(r[1]) == 1 and r[2] == 0, str(r[:3]))
        r = case([], 0, 7, stop='판정(judge)')
        chk('판정 실패 7(원장 있음, 멈춘 단계 판정): 종전대로 분류 1회', r[0] == 7 and r[2] == 1, str(r[:3]))
        r = case([], 0, 7, old_stop='진입 확인')
        chk('지난 실행의 진입 확인 기록(이번 실행 전 시각) + 이번 7: 종전대로 분류 1회', r[0] == 7 and r[2] == 1, str(r[:3]))
        r = case([], 0, 0, ledger=False)
        chk('정상 0(원장 없음): 분류 1회(종전과 같음)', r[0] == 0 and r[2] == 1, str(r[:3]))
        r = case([], 0, 0)
        chk('정상 0: 분류 1회', r[0] == 0 and r[2] == 1, str(r[:3]))
    finally:
        HERE, ROOT = sv[0], sv[1]; sys.argv = sv[2]; sys.path[:] = sv[3]; TM.clear(); TM.update(sv[4])
        for k, v in old_m.items():
            sys.modules.pop(k, None)
            if v is not None:
                sys.modules[k] = v
        for k, v in ev.items():
            os.environ.pop(k, None)
            if v is not None:
                os.environ[k] = v
        shutil.rmtree(d, ignore_errors=True)
    print('selftest', 'OK' if ok else 'FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    if '--selftest' in sys.argv[1:2]:   # engine_selfcheck SELFTEST_PY 가 부름
        sys.exit(selftest())
    sys.exit(main())
