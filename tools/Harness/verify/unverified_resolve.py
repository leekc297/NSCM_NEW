# -*- coding: utf-8 -*-
"""CheckList 미검증 자동 해소 1단계: 분류 + 자동 재측정 (2026-11-18 사용자 지시)
   "CHECKLIST 생성 시 미검증 항목이 발생하면 미검증을 해소하도록 하는 기능을 CHECKLIST 에 추가"
   "미검증 건수를 확인하고 미검증해소를 요청하지 않더라도 미검증에 대해서 검증을 진행할 수 있도록 검사엔진을 생성하거나 보완하는 절차"

  python tools/Harness/verify/unverified_resolve.py <MENU_ID> [--no-rerun] [--round N]

  화면 독립. 대상 = 원장(Doc/verify/<ID>/verify_ledger.csv) result=ERROR(미검증) 행 전부.
  1) 분류: 증거 문구를 tools/Harness/verify/unverified_classes.csv 의 정규식으로 유형·담당을 정한다(순서대로 첫 일치).
     담당 = 집계(하위 행을 따라감) · 자동(이 도구가 다시 측정) · 엔진(검사기 신설·보완) · 대조표(근거 보강) · 판단(룰 원장·원문 확인) · 사람(승인·계정)
     어느 정규식에도 안 맞으면 '미분류'(담당 엔진). 미분류는 분류표에 정규식을 더하는 일도 같이 남긴다.
  2) 자동 재측정: 담당 '자동' 행의 규칙을 run_verify.py <ID> --only <규칙> 으로 한 번 다시 잰다(같은 원장 판에서 같은 규칙은 다시 돌리지 않음).
     E2E 4종 결과가 없던 행([미측정])은 e2e_suite.py --kinds <종류> 를 먼저 돌린다.
  3) 다시 분류해서 결과를 쓴다.
       Doc/verify/<ID>/unverified_triage.csv   행별 유형·담당·처리 방법·증거
       Doc/verify/<ID>/unverified_triage.md    유형 → 규칙 묶음(같은 원인 묶음), 엔진 보완 세션이 읽는 작업 목록
       Doc/verify/<ID>/unverified_triage.json  전후 건수 · 담당별 남은 수(actionable = 엔진+대조표+판단+미분류+자동 남음) · 사람 확인 수
       Doc/verify/<ID>/unverified_history.csv  실행마다 1줄(라운드·전후 건수)
  VM 체인(2026-11-25 2단계): 🔎 CheckList → 이 도구(자동 재측정 포함) → 처리 대상이 남는 동안 [🧪 미검증 해소 → 게이트 → checklist_run.py --settle(처리 대상 행 규칙만 재측정 → 이 도구)] 반복(최대 5회차) → 재검증 1회
  이 도구는 판정을 바꾸지 않는다. ERROR 를 NA·PASS 로 고치지 않고, 측정을 다시 하거나 남은 일을 목록으로 만든다.
  종료코드 0 = 분류·기록 완료(미검증이 남아도 0, 남은 수는 json), 3 = 원장 없음
"""
import argparse, collections, csv, datetime, json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root, harness_file as _vc_hfile; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')
_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)
def _harness_path(): return _vc_hfile() if ROOT == _ROOT0 else os.path.join(ROOT, 'tools', 'Harness', 'harness.json')  # harness.json = vibe_ctx harness_file()(개선안 20261202234725_SELF)
csv.field_size_limit(10 ** 8)
CLASSES_CSV = os.path.join(HERE, 'unverified_classes.csv')
WORK_ACTORS = ('엔진', '대조표', '판단')  # Claude 세션이 처리하는 담당(미분류는 엔진)
ES_KIND = re.compile(r'E2E (crud|auth|authcrud|smoke)\b')


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def load_classes(path=CLASSES_CSV):
    out = []
    # 2026-11-25 VMO: 편집기가 BOM 을 붙여 저장하면 첫 열 이름이 '﻿order' 가 되어 KeyError(SCP0005 사건 20261125_032605) → utf-8-sig
    with open(path, encoding='utf-8-sig') as fh:
        for r in csv.DictReader(fh):
            out.append(dict(r, rx=re.compile(r['pattern']), order=int(r['order'])))
    return sorted(out, key=lambda r: r['order'])


def classify(ev, classes):
    for c in classes:
        if c['rx'].search(ev or ''):
            return c['class'], c['actor'], c['remedy']
    return '미분류', '엔진', '분류표(unverified_classes.csv)에 유형 정규식을 더하고 원인에 맞게 검사기 보완'


def read_ledger(mid):
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv')
    if not os.path.exists(p):
        return None, p
    with open(p, encoding='utf-8-sig', newline='') as fh:
        return list(csv.DictReader(fh)), p


# 개선안 20261205161953_SELF: 프로젝트 종류 대상 아님 행(judge.py new_project_na, 도구 ASIS_NA 문구, 근거 플랜 3.8.2) = 미검증 분자, 분모에서 빼고 따로 셈. NSCM(전환) = 해당 행 0
PROJECT_NA_REF = '대상 아님(프로젝트 종류)'
PROJECT_NA_TAG = '[대상 아님 · 신규 프로젝트]'


def project_na(r):
    """원장 행이 프로젝트 종류 대상 아님(신규 프로젝트, 플랜 3.8.2)인지. 결과가 ERROR 로 남아도 같은 근거면 대상 아님"""
    ev = r.get('evidence') or ''
    return (r.get('tobe_ref') or '') == PROJECT_NA_REF or PROJECT_NA_TAG in ev or ('대상 아님' in ev and '플랜 3.8.2' in ev)


def project_na_count(rows):
    """원장 중 프로젝트 종류 대상 아님 행 수(결과 무관)"""
    return sum(1 for r in rows or [] if project_na(r))


def triage(rows, classes):
    out = []
    for r in rows:
        if (r.get('result') or '') != 'ERROR' or project_na(r):
            continue
        ev = r.get('evidence') or ''
        cls, actor, remedy = classify(ev, classes)
        out.append({'row_id': r.get('row_id', ''), 'source': r.get('source', ''), 'rule_id': r.get('rule_id', ''), 'target': r.get('target', ''),
                    'class': cls, 'actor': actor, 'remedy': remedy, 'evidence': re.sub(r'\s+', ' ', ev)[:400]})
    return out


def progress(prev_ids, cur_ids, prev_n, cur_n, ledger_changed):
    """반복 중단 판정 → (stalled, 풀린 행, 새 행). 원장이 바뀌지 않았으면 판정하지 않음(False). 직전 행 ID 가 없으면 건수 비교(종전)"""
    if not ledger_changed or not cur_n:
        return False, set(), set()
    if prev_ids is None:
        return (prev_n is not None and cur_n >= prev_n), set(), set()
    res, new = prev_ids - cur_ids, cur_ids - prev_ids
    return (not res), res, new


def growth(prev_total, prev_rows, tri, cur_total, ledger_changed, only_mode, reran):
    """2026-12-03 R325(사용자 2026-11-25 '41을 처리했는데 103건으로 표기되는 이유'): 앞 회차 미검증 합계보다 늘면 늘어난 행을 유형·담당·사유별로 셈.
    prev_rows = 직전 unverified_triage.csv 행(행 ID 는 지금 ID 로 바꾼 것). 사유 = 새 규칙(직전에 없던 규칙) · 부분 재측정 · 전체 재측정 · 같은 원장 재분류.
    늘지 않았거나 앞 회차 기록이 없으면 None"""
    if prev_total is None or prev_rows is None or cur_total <= prev_total:
        return None
    prev_ids = {r['row_id'] for r in prev_rows}
    prev_rules = {(r.get('rule_id') or '').upper() for r in prev_rows}
    add = [t for t in tri if t['row_id'] not in prev_ids]
    def why(t):
        if (t.get('rule_id') or '').upper() not in prev_rules:
            return '새 규칙'
        if reran or (ledger_changed and only_mode):
            return '부분 재측정'
        if ledger_changed:
            return '전체 재측정'
        return '같은 원장 재분류'
    for t in add:
        t['_why'] = why(t)
    cnt = lambda k: dict(collections.Counter(t[k] for t in add).most_common())
    return {'prev_total': prev_total, 'total': cur_total, 'delta': cur_total - prev_total, 'rows': len(add),
            'by_class': cnt('class'), 'by_actor': cnt('actor'), 'by_reason': cnt('_why'),
            'ids': sorted(t['row_id'] for t in add)[:30]}


def growth_line(g):
    if not g:
        return ''
    j = lambda d: ' · '.join(f'{k} {v}' for k, v in d.items()) or '-'
    return (f'앞 회차 미검증 {g["prev_total"]} → {g["total"]}행(+{g["delta"]}), 직전 분류에 없던 행 {g["rows"]}행. '
            f'사유 {j(g["by_reason"])} / 유형 {j(g["by_class"])} / 담당 {j(g["by_actor"])}')


AI_ENGINE = {'검사기오판': 'AI검토:검사기오판', '추출오류': 'AI검토:추출오류', 'TOBE룰': 'AI검토:룰등록'}


def ai_review_rows(mid, tri):
    """2026-11-19 AI 판정 검토(llm_review.csv) 가 인용 확인과 함께 '검사엔진 오판·AS-IS 사실 추출 오류·미등록 TO-BE 룰'로 가린 행 → 엔진 보완 대상.
    미검증(ERROR) 행이 아니어도(FAIL·판정필요) 처리 대상에 넣는다 — 사용자가 사용자의견으로 하던 일(오판 지적 → 엔진 수정 → 룰 등록)을 체인 2단계가 잇는다.
    이미 미검증 목록에 있는 행은 처리 방법만 덧붙인다. 반환 = 새로 더한 행 수"""
    try:
        with open(os.path.join(ROOT, 'Doc', 'verify', mid, 'llm_review.csv'), encoding='utf-8-sig', newline='') as fh:
            rv = list(csv.DictReader(fh))
    except OSError:
        return 0
    have = {t['row_id']: t for t in tri}
    n = 0
    # T778(2026-12-01 SSP0014 F1·G2·G9): 검토 뒤 row_run 이 PASS·해당없음으로 다시 잰 행이 옛 검토 결과로 다시 처리 대상이 됐다 → 지금 원장 판정이 PASS·NA 면 뺀다
    led_now = {r.get('row_id'): r.get('result') for r in _read(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'))}
    for x in rv:
        c = x.get('class') or ''
        if led_now.get(x.get('row_id')) in ('PASS', 'NA'):
            continue
        if c not in AI_ENGINE or x.get('verified') != 'Y' or (c == 'TOBE룰' and x.get('rule_ok') == 'Y' and x.get('apply') == 'Y'):
            continue   # 등록된 룰로 이미 반영된 행은 엔진이 그 룰을 읽게 하는 일만 남는다 → 아래에서 다루지 않음(룰 원장 NO_ENFORCER 점검 대상)
        hint = ('AI 판정 검토: ' + c + ' — ' + (x.get('fix_hint') or '').strip() + ' / ' + (x.get('reason') or '').strip() + ' / 근거 ' + (x.get('evidence_ref') or '').strip())[:600]
        if x['row_id'] in have:
            t = have[x['row_id']]
            if t['actor'] in ('집계', '사람', '보완'):
                continue
            t['remedy'] = (t['remedy'] + ' · ' + hint)[:900]
            continue
        tri.append({'row_id': x['row_id'], 'source': x.get('source', ''), 'rule_id': x.get('rule_id', ''), 'target': x.get('target', ''), 'class': AI_ENGINE[c], 'actor': '엔진',
                    'remedy': hint + ' → 원인(파일:줄) 확인 · 검사기 수정 · 결함 유형(T번호) 기록 · 전 화면 공통이면 룰 등록(confirmed_requirements.csv → tobe_rule_registry.py --build/--check)',
                    'evidence': re.sub(r'\s+', ' ', f"[{x.get('cur_result', '')}] {x.get('reason', '')}")[:400], '_ai': True})
        n += 1
    have = {t['row_id']: t for t in tri}
    # 사용자의견 처리(opinion_intake.csv) 중 열린 것 = 사용자가 오류 아님·TO-BE RULE 로 적었는데 검사엔진 판정이 아직 그대로인 행
    for x in _read(os.path.join(ROOT, 'Doc', 'verify', mid, 'opinion_intake.csv')):
        if x.get('status') != 'open' or x.get('class') not in ('엔진오판', '룰등록'):
            continue
        hint = (f"사용자의견 처리: {x['class']} — 의견 '{(x.get('opinion') or '')[:120]}' / " + (x.get('action') or '').strip() + (f" / 일반 규칙 초안: {x['rule_draft'].strip()}" if (x.get('rule_draft') or '').strip() else '')
                + (f" / 근거 {x['evidence_ref'].strip()}" if (x.get('evidence_ref') or '').strip() else ''))[:700]
        if x['row_id'] in have:
            t = have[x['row_id']]
            if hint[:40] not in t['remedy']:
                t['remedy'] = (t['remedy'] + ' · ' + hint)[:1200]
            continue
        t = {'row_id': x['row_id'], 'source': '', 'rule_id': '', 'target': '', 'class': 'AI검토:의견-' + x['class'], 'actor': '엔진',
             'remedy': hint + ' → 행을 사용자판정으로 덮는 데서 끝내지 않고 검사엔진 원인 수정 · 전 화면 공통이면 룰 등록(confirmed_requirements.csv → tobe_rule_registry.py --build/--check) · 결함 유형(T번호) 기록',
             'evidence': re.sub(r'\s+', ' ', x.get('opinion') or '')[:400], '_ai': True}
        tri.append(t); have[t['row_id']] = t; n += 1
    # AS-IS 사실 추출 검토(llm_facts.csv) 중 원문 인용이 확인된 후보 = 추출기 보완 대상(행 ID FACT-…)
    for x in _read(os.path.join(ROOT, 'Doc', 'verify', mid, 'llm_facts.csv')):
        if x.get('verified') != 'Y' or not (x.get('fact_id') or '').strip():
            continue
        tri.append({'row_id': x['fact_id'], 'source': 'FACT', 'rule_id': '', 'target': f"{x.get('fact_file', '')} {x.get('key', '')}", 'class': 'AI검토:추출오류', 'actor': '엔진',
                    'remedy': (f"AS-IS 사실 추출 {x.get('kind', '')}: {x.get('detail', '')} / 추출기 원인 {x.get('fix_hint', '')} / 근거 {x.get('evidence_ref', '')}")[:700]
                    + ' → 추출기(tools/Harness/verify/facts_*.py · tools/AsisFacts) 보완 · 사실 파일을 손으로 고치지 않음 · 영향 검사: ' + (x.get('affects') or '미기재'),
                    'evidence': re.sub(r'\s+', ' ', x.get('detail') or '')[:400], '_ai': True})
        n += 1
    return n


def judge_rows_to_decision(mid, tri):
    """2026-11-20 C1(사용자 지시 '판단이 필요한 부분에만 AI · 미검증 1회 해소'): 담당 '판단' 행 정리.
       판단 행은 검사기를 고쳐도 줄지 않는다(기계가 비교는 했고 결론을 못 낸 행). 판정 검토(llm_review.py)가 판정필요와 같이 보고, 근거가 확인되면 judge 가 판정을 바꾼다.
       여기 남은 판단 행 = 검토는 했으나 근거로 결론이 안 난 행 → 담당 '결정'(결정 목록 · 처리 대상 아님).
       AI 가 검사기오판·추출오류·미등록 룰로 가린 행 → 담당 '엔진'. 검토 기록이 없거나 AI 검토가 꺼져 있으면 종전 '판단' 유지(세션 처리). 반환 = 결정으로 옮긴 행 수"""
    try:
        import llm_call as _lc
        if not _lc.enabled('judge'):
            return 0
    except Exception:
        return 0
    rv = {x['row_id']: x for x in _read(os.path.join(ROOT, 'Doc', 'verify', mid, 'llm_review.csv')) if x.get('row_id')}
    if not rv:
        return 0
    n = 0
    for t in tri:
        if t.get('actor') != '판단' or t.get('_ai'):
            continue
        x = rv.get(t['row_id'])
        if not x or x.get('class') in ('미검토', '검토 제외', ''):
            continue   # 아직 검토 안 됨 — 다음 판정 검토가 본다(종전 담당 유지)
        if x.get('class') in AI_ENGINE and x.get('verified') == 'Y':
            t['actor'] = '엔진'; continue
        t['actor'] = '결정'; n += 1
        t['remedy'] = ('AI 판정 검토 결과 근거로 결론이 나지 않음(' + (x.get('class') or '') + ' · ' + (x.get('apply_why') or '') + ') → 결정 목록 · 근거 ' + (x.get('evidence_ref') or '없음') + ' · ' + (x.get('reason') or '')[:300])[:900]
    return n


DEC_ID = re.compile(r'^[A-Z][A-Z0-9]*-[0-9a-f]{6,}$')


def read_decisions(mid):
    """세션이 쓴 결정 목록 Doc/verify/<ID>/_unverified_decisions.md 표 → {row_id: {'id', 'what', 'rec', 'ref'}}
       표 머리 = | 결정 | 정할 내용 | 행 수 | 행 ID | 권장안 | 근거 경로:줄 | (🧪 미검증 해소 프롬프트 형식). 행 ID 칸의 실제 행 ID 만 읽고 '외 N건'·파일 경로는 버림"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, '_unverified_decisions.md')
    try:
        lines = open(p, encoding='utf-8-sig').read().splitlines()
    except OSError:
        return {}
    out = {}; head = None
    for ln in lines:
        if not ln.lstrip().startswith('|'):
            head = None; continue
        cells = [c.strip() for c in ln.strip().strip('|').split('|')]
        if head is None:
            if any('행 ID' in c for c in cells) and any('권장' in c for c in cells):
                head = {k: i for i, k in enumerate(cells)}
            continue
        if set(''.join(cells)) <= set('-: '):
            continue
        g = lambda key: next((cells[i] for k, i in head.items() if key in k and i < len(cells)), '')
        rec = g('권장')
        if not rec or rec.startswith('근거 없음'):
            continue   # 권장안이 없으면 권장안으로 풀 수 없음 → 종전 담당 유지
        for rid in re.split(r'[,\s]+', g('행 ID')):
            rid = rid.strip('`*')
            if DEC_ID.match(rid):
                out.setdefault(rid, {'id': g('결정'), 'what': g('정할 내용')[:300], 'rec': rec[:300], 'ref': g('근거')[:300]})
    return out


def decision_rows(mid, tri, remap=None, rows=None):
    """2026-11-20 사용자 지시 '1차 30개 미검증을 한번에 처리하지 못한 사유 보완'(SCP0028 실측 4원인 중 ①②③④):
       ① 세션 결정 목록에 권장안과 함께 적힌 행 → 담당 '결정'(종전 = 분류기가 결정 목록을 안 읽어 '엔진'으로 남고 회차마다 처리 대상)
       ③ AS-IS 시간초과 행 중 같은 SP 다른 인자 판정에 PASS 가 있는 행 → 담당 '결정'(권장 = 같은 SP 다른 인자 판정으로 갈음)
       ② 집계 행: 같은 규칙의 대조표 요소 미검증 행이 모두 '결정'이고 ERROR 요소 수가 그 행 수와 같으면 → 담당 '결정'(그 결정을 따라감)
       담당 '결정' 행은 decide_apply 가 권장안을 적용('판정필요')한다. 반환 = 옮긴 행 수"""
    dec = read_decisions(mid); n = 0
    if remap:   # 2026-11-25 행 ID 가 바뀐 결정 행을 지금 ID 로
        dec = {remap(k): v for k, v in dec.items()}
    for t in tri:
        if t.get('actor') in ('결정', '집계', '가이드', '보완'):
            continue
        d = dec.get(t['row_id'])
        if d:
            t['actor'] = '결정'; t['_dec'] = d; n += 1
            t['remedy'] = (f"세션 결정 목록 {d['id']}: {d['what']} → 권장안 {d['rec']} 적용(판정필요) · 근거 {d['ref']}")[:900]
            continue
        if t.get('class') == 'AS-IS시간초과' and not t.get('_ai'):
            m = re.search(r'같은 SP 다른 인자 판정 (\d+)건: ([^)]*)\)', t.get('evidence') or '')
            if m and re.search(r'#\d+ PASS', m.group(2)):
                t['actor'] = '결정'; n += 1
                t['_dec'] = {'id': 'AS-IS시간초과', 'what': 'AS-IS DEV DB 가 300초 안에 결과를 못 내는 호출', 'rec': f'같은 SP 다른 인자 판정({m.group(1)}건: {m.group(2)[:120]})으로 갈음',
                             'ref': (t.get('evidence') or '')[:200]}
                t['remedy'] = ('AS-IS 시간초과 · 같은 SP 다른 인자 판정에 PASS 있음 → 권장안 적용(판정필요). AS-IS 개발 DB 조치(승인)로 다시 잴지는 사용자 코멘트 · ' + (t.get('remedy') or ''))[:900]
    # ② 집계 행
    trace = [t for t in tri if not t.get('_ai') and t.get('source') == 'TRACE' and t.get('actor') != '집계']
    for t in tri:
        if t.get('actor') != '집계' or t.get('_ai'):
            continue
        m = re.search(r'의 (\S+) \d+요소: ([^(]*)', t.get('evidence') or '')
        if not m:
            continue
        cnt = dict((k, int(v)) for k, v in re.findall(r'([A-Z_]+):(\d+)', m.group(2)))
        if set(cnt) - {'PASS', 'NA', 'NOPATH', 'ERROR'} or not cnt.get('ERROR'):
            continue
        same = [x for x in trace if x.get('rule_id') == t.get('rule_id')]
        if same and len(same) == cnt['ERROR'] and all(x.get('actor') == '결정' for x in same):
            ids = ', '.join(x['row_id'] for x in same); ds = sorted({(x.get('_dec') or {}).get('id', '') for x in same} - {''})
            t['actor'] = '결정'; n += 1
            t['_dec'] = {'id': ', '.join(ds) or '결정', 'what': f'하위 요소 {ids} 의 결정을 따라감', 'rec': (same[0].get('_dec') or {}).get('rec', '판정필요'), 'ref': ids}
            t['remedy'] = (f"집계 · ERROR 요소 {cnt['ERROR']}개 = 결정 행 {ids}({', '.join(ds)}) → 같은 권장안 적용(판정필요)")[:900]
    if rows is not None:
        n += same_target_decisions(mid, tri, rows, dec)
    # ④ AI 검토 행(원장은 이미 AI 판정 반영)이 결정 목록에 있으면 처리 대상에서 뺌 — 원장은 그대로
    for t in tri:
        if t.get('_ai') and t.get('actor') == '엔진' and t['row_id'] in dec:
            d = dec[t['row_id']]; t['actor'] = '결정'; t['_dec'] = d; n += 1
            t['remedy'] = (f"AI 검토 행 · 세션 결정 목록 {d['id']}: 권장안 {d['rec']} · 원장은 AI 판정 그대로")[:900]
    return n


ROWKEY_JSON = 'row_keys.json'
DEC_SAME_TARGET = ('검사기공백', '데이터전제', '미분류', '재실행')


def row_key(r):
    """행 ID 가 바뀌어도 같은 검사로 보는 키 = 출처 · 규칙 · 대상(2026-11-25 SCP0005 R4-D12: 셀 규칙 시트별 읽기로 30행 ID 가 바뀌어 결정·이력이 끊김)"""
    tg = re.sub(r'\s+', ' ', (r.get('target') or '')).strip()
    return f"{r.get('source', '')}|{(r.get('rule_id') or '').upper()}|{tg}" if tg else ''


def id_bridge(mid, rows):
    """옛 행 ID → 지금 행 ID. 지난 실행이 남긴 row_keys.json(행 ID → 키)과 지금 원장의 키가 하나로 맞을 때만 잇는다(키가 여러 행이면 잇지 않음).
       지금 원장 키를 저장해 다음 실행이 쓴다. 반환 = 함수(옛 ID → 지금 ID 또는 같은 ID)"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, ROWKEY_JSON)
    try:
        old = json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        old = {}
    cur_ids = {r.get('row_id') for r in rows}
    by_key = collections.defaultdict(list)
    for r in rows:
        k = row_key(r)
        if k:
            by_key[k].append(r.get('row_id'))
    merged = dict(old); merged.update({r.get('row_id'): row_key(r) for r in rows if row_key(r)})
    try:
        json.dump(merged, open(p, 'w', encoding='utf-8'), ensure_ascii=False)
    except OSError:
        pass

    def f(rid):
        if rid in cur_ids or rid not in old:
            return rid
        c = by_key.get(old[rid]) or []
        return c[0] if len(c) == 1 else rid
    return f


def id_bridge_read(mid, rows):
    """2026-12-10 개선안 20261203175427_SELF: id_bridge 와 같은 규칙으로 옛 행 ID → 지금 행 ID 를 잇되 row_keys.json 을 읽기만 함(게이트 판정 함수용).
       키가 지금 원장에서 한 행에만 맞을 때만 잇는다. 반환 = 함수(옛 ID → 지금 ID 또는 같은 ID)"""
    try:
        old = json.load(open(os.path.join(ROOT, 'Doc', 'verify', mid, ROWKEY_JSON), encoding='utf-8'))
    except (OSError, ValueError):
        old = {}
    if not isinstance(old, dict):
        old = {}
    cur_ids = {r.get('row_id') for r in rows}
    by_key = collections.defaultdict(list)
    for r in rows:
        k = row_key(r)
        if k:
            by_key[k].append(r.get('row_id'))

    def f(rid):
        if rid in cur_ids or rid not in old:
            return rid
        c = by_key.get(old[rid]) or []
        return c[0] if len(c) == 1 else rid
    return f


def same_target_decisions(mid, tri, rows, dec):
    """2026-11-25 사용자(SCP0005 A6 행 3개 = 결정 R4-D2 와 같은 SP 인데 ID 가 달라 다시 엔진 담당): 결정 목록 행과 대상(target)이 같은
       '측정 불가' 유형 행(검사기공백·데이터전제·미분류·재실행)을 같은 결정으로 옮긴다. 권장안 적용 = 판정필요(판정을 낮추지 않음). 반환 = 옮긴 행 수"""
    by_id = {r.get('row_id'): r for r in rows}
    tg = {}
    for rid, d in dec.items():
        r = by_id.get(rid)
        t_ = re.sub(r'\s+', ' ', (r.get('target') or '')).strip() if r else ''
        if len(t_) >= 6:
            tg.setdefault(t_, d)
    n = 0
    for t in tri:
        if t.get('_ai') or t.get('actor') not in WORK_ACTORS or t.get('class') not in DEC_SAME_TARGET:
            continue
        d = tg.get(re.sub(r'\s+', ' ', t.get('target') or '').strip())
        if d:
            t['actor'] = '결정'; t['_dec'] = d; n += 1
            t['remedy'] = (f"결정 목록 {d['id']} 와 대상이 같은 측정 불가 행: {d['what']} → 권장안 {d['rec']} 적용(판정필요) · 근거 {d['ref']}")[:900]
    return n


def prev_fix_failed(mid, tri, remap):
    """2026-11-25 사용자(SCP0005 라운드 3 '고침' 165행 중 76행이 다음 측정에서도 미검증): 직전 🧪 조치표(_unverified_plan.md)에서 '고침'인데 지금도 처리 대상인 행에
       '직전 보완 실패'와 직전 고친 곳을 적는다(🧪 가 같은 고침을 되풀이하지 않게). 반환 = 표시한 행 수"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, '_unverified_plan.md')
    try:
        lines = open(p, encoding='utf-8-sig').read().splitlines()
    except OSError:
        return 0
    fixed = {}; head = None
    for ln in lines:
        if not ln.lstrip().startswith('|'):
            head = None; continue
        cells = [c.strip() for c in ln.strip().strip('|').split('|')]
        if head is None:
            if any(c.replace(' ', '').lower() in ('row_id', '행id') for c in cells) and any('결과' in c for c in cells):
                head = {k.replace(' ', '').lower(): i for i, k in enumerate(cells)}
            continue
        if set(''.join(cells)) <= set('-: '):
            continue
        ri = head.get('row_id', head.get('행id')); rs = next((i for k, i in head.items() if '결과' in k), None)
        why = next((i for k, i in head.items() if '사유' in k or '고친' in k), None)
        if ri is None or rs is None or ri >= len(cells) or rs >= len(cells):
            continue
        if cells[rs].startswith('고침'):
            rid = remap(cells[ri].strip('`* '))
            fixed[rid] = (cells[why] if why is not None and why < len(cells) else '')[:200]
    n = 0
    for t in tri:
        if t['row_id'] in fixed and t.get('actor') in WORK_ACTORS + ('자동',):
            t['prev_fail'] = 'Y'; n += 1
            t['remedy'] = (f"직전 보완 실패(직전 조치표 '고침': {fixed[t['row_id']]}) → 같은 고침을 되풀이하지 않고 이번 측정 증거로 다른 원인 확인 · " + (t.get('remedy') or ''))[:900]
    return n


# ============================================================== 해소 원장(2026-11-25 사용자 승인 플랜 '행 단위 해소' P2)
#   CheckList 측정(원장 전체 재생성) 1회마다 미검증 행 목록을 고정한다. 그 뒤 분류를 다시 돌려도 새 행은 넣지 않는다(목록이 늘지 않음 = 반복이 끝남).
#   행이 닫히는 경우 = 원장 판정이 미검증이 아님(row_run 재측정·결정 적용) 또는 시도 한도(검사기 유형 2회) 뒤 결정. AI 가 '고침'이라 적는 것으로는 닫히지 않음
WORKLIST = 'unverified_worklist.csv'
WL_FIELDS = ['key', 'row_id', 'rule_id', 'source', 'target', 'class', 'actor', 'kind', 'close_by', 'tries', 'state', 'closed_by', 'result', 'note', 'at']
TRY_MAX = 2
KIND_OF_ACTOR = {'자동': '재측정', '결정': '결정', '보완': '화면선행', '사람': '사람', '가이드': '가이드', '집계': '집계', '다음측정': '다음측정'}
CLOSE_BY = {'재측정': '그 행 재측정(row_run)으로 판정', '데이터전제': '전제 데이터를 만들어 재측정, 없으면 DB 조회 증거와 함께 결정', '결정': '결정 목록 권장안 적용(판정필요)',
            '화면선행': '선행 FAIL 행에 연결(화면 기능 보완 뒤 측정)', '사람': '사람 확인(스냅샷 승인 등)', '가이드': 'FE 가이드(DB MODE)', '집계': '하위 행을 따라감',
            '검사기': f'검사기 수정 → 그 행 재측정(row_run)으로 판정. {TRY_MAX}회 뒤에도 미검증이면 시도 기록과 함께 결정', 'AI후보': '검사기 수정 → 그 행 재측정(row_run). 판정은 검사엔진만',
            '다음측정': '다음 CheckList 측정에서 봄'}


def wl_kind(t):
    if t.get('_ai') or str(t.get('class') or '').startswith('AI검토'):
        return 'AI후보' if t.get('actor') in WORK_ACTORS else KIND_OF_ACTOR.get(t.get('actor'), 'AI후보')
    if t.get('class') == '데이터전제':
        return '데이터전제'
    return KIND_OF_ACTOR.get(t.get('actor'), '검사기')


def wl_read(mid):
    p = os.path.join(ROOT, 'Doc', 'verify', mid, WORKLIST)
    meta = {}
    try:
        meta = json.load(open(p.replace('.csv', '.json'), encoding='utf-8'))
    except (OSError, ValueError):
        pass
    return _read(p), meta


def repair_scope():
    try:
        return json.load(open(_harness_path(), encoding='utf-8-sig')).get('repairScope', '')
    except Exception:
        return ''


RX_PREREQ_LINK = re.compile(r'\[선행 결함(?: 종속)? ([A-Z][A-Z0-9]*-[0-9a-f]{6,})\]')


def wl_linked_closed(mid, op):
    """2026-12-03 개선안 20261202042754_INC_2: '화면선행'·'사람' 행은 분류에서 처리 대상이 아닌데 해소 원장에서는 닫을 방법 없이 열린 행으로 셈.
       닫는 조건이 있으면 게이트·반복을 막지 않음(판정은 미검증 그대로, 상태는 열림 그대로).
       화면선행 = 근거(원장 evidence 또는 원장 note)에 '[선행 결함 <행 ID>]' 가 있고 그 행이 지금 원장에서 FAIL
       사람 = 세션 결정 목록(_unverified_decisions.md)에 그 행 ID 가 권장안과 함께 등록됨. 조건 없으면 셈"""
    if not any(r['kind'] in ('화면선행', '사람') for r in op):
        return op
    led = {r.get('row_id'): r for r in _read(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'))}
    dec = read_decisions(mid) if any(r['kind'] == '사람' for r in op) else {}
    if dec:   # 2026-12-10 개선안 20261203175427_SELF: 결정 목록에 옛 행 ID 로 적은 행을 지금 ID 로 이음(row_keys.json 읽기만)
        br = id_bridge_read(mid, list(led.values()))
        dec = {br(k): v for k, v in dec.items()}

    def closable(r):
        if r['kind'] == '화면선행':
            txt = ((led.get(r['row_id']) or {}).get('evidence') or '') + ' ' + (r.get('note') or '')
            return any((led.get(d) or {}).get('result') == 'FAIL' for d in RX_PREREQ_LINK.findall(txt))
        if r['kind'] == '사람':
            return r['row_id'] in dec
        return False
    return [r for r in op if not closable(r)]


def wl_blocking(mid, rows):
    """해소 원장에서 게이트·반복을 막는 열린 행. 집계·AI후보·다음측정은 세지 않음.
       T824(2026-12-02 SSP0005 T-9c47fb04·T-c02b5322): DB MODE 가이드 행은 분류에서 처리 대상이 아닌데 해소 원장에서는 닫을 방법 없이 열린 행으로 세어 게이트가 끝나지 않음
       → DB MODE 이고 그 행 ID 를 적은 FE 가이드(FE_GUIDE*.md)가 있으면 세지 않음(판정은 미검증 그대로). 가이드가 없거나 다른 모드면 셈"""
    import glob
    op = [r for r in rows if r['state'] == 'open' and r['kind'] not in ('집계', 'AI후보', '다음측정')]
    op = wl_linked_closed(mid, op)
    if repair_scope() != 'DB_ONLY' or not any(r['kind'] == '가이드' for r in op):
        return op
    txt = ''
    for d in ('verify', 'gen'):
        for f in glob.glob(os.path.join(ROOT, 'Doc', d, mid, '*FE_GUIDE*.md')):
            try:
                txt += open(f, encoding='utf-8', errors='replace').read() + '\n'
            except OSError:
                pass
    return [r for r in op if not (r['kind'] == '가이드' and r['row_id'] and r['row_id'] in txt)]


def wl_write(mid, rows, meta):
    vd = os.path.join(ROOT, 'Doc', 'verify', mid); os.makedirs(vd, exist_ok=True)
    with open(os.path.join(vd, WORKLIST), 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=WL_FIELDS, extrasaction='ignore'); w.writeheader(); w.writerows(rows)
    opened = wl_blocking(mid, rows)
    meta = dict(meta, menu_id=mid, at=now(), total=len(rows), open=len(opened), open_ai=sum(1 for r in rows if r['state'] == 'open' and r['kind'] == 'AI후보'),
                by_kind=dict(collections.Counter(r['kind'] for r in opened)), closed=sum(1 for r in rows if r['state'] != 'open'))
    json.dump(meta, open(os.path.join(vd, WORKLIST.replace('.csv', '.json')), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return meta


def worklist_sync(mid, tri, rows, run_mode):
    """분류 결과 → 해소 원장. 원장 전체 재생성(run_mode full) 판이 바뀌었으면 새로 고정, 아니면 기존 행 상태만 갱신(새 행은 넣지 않음)"""
    old, meta = wl_read(mid)
    remap = id_bridge(mid, rows) if rows is not None else (lambda x: x)
    led = {r.get('row_id'): r for r in rows or []}
    base = run_mode.get('at') if run_mode.get('mode') == 'full' else None
    fresh = not old or (base and meta.get('base') != base)
    by_t = {t['row_id']: t for t in tri}
    if fresh:
        out = []
        for t in tri:
            k = wl_kind(t)
            out.append({'key': row_key(led.get(t['row_id']) or t) or t['row_id'], 'row_id': t['row_id'], 'rule_id': t.get('rule_id', ''), 'source': t.get('source', ''), 'target': (t.get('target') or '')[:200],
                        'class': t.get('class', ''), 'actor': t.get('actor', ''), 'kind': k, 'close_by': CLOSE_BY.get(k, ''), 'tries': 0,
                        'state': 'open' if k not in ('결정', '다음측정') else 'decided', 'closed_by': '' if k not in ('결정',) else '결정 적용', 'result': 'ERROR', 'note': (t.get('remedy') or '')[:300], 'at': now()})
        meta = {'base': base or meta.get('base') or now(), 'created': now(), 'round': 0, 'closed_seen': sum(1 for w in out if w['state'] != 'open')}
        print(f'[해소 원장] 새로 고정: {len(out)}행 · Doc/verify/{mid}/{WORKLIST}', flush=True)
        return wl_write(mid, out, meta)
    out = []; new_n = 0; seen = set()
    for w in old:
        rid = remap(w['row_id']); w['row_id'] = rid; seen.add(rid)
        r = led.get(rid); t = by_t.get(rid)
        if w['state'] == 'open':
            if w['kind'] == 'AI후보':
                pass   # AI 후보 행은 row_run 이 재측정했을 때만 닫음(worklist_update)
            elif r is not None and (r.get('result') or '') not in ('ERROR', ''):
                w['state'] = 'closed'; w['closed_by'] = w.get('closed_by') or '원장 판정'; w['result'] = r.get('result') or ''
            elif r is not None and project_na(r):   # 개선안 20261205161953_SELF: 프로젝트 종류 대상 아님 = 미검증 아님
                w['state'] = 'closed'; w['closed_by'] = PROJECT_NA_REF; w['result'] = r.get('result') or ''
            elif t is not None and t.get('actor') == '결정' and w['kind'] != '결정':
                w['state'] = 'decided'; w['closed_by'] = '결정 적용'; w['note'] = (t.get('remedy') or '')[:300]
        out.append(w)
    new_n = sum(1 for t in tri if t['row_id'] not in seen)
    meta['new_after_base'] = new_n
    if new_n:
        print(f'[해소 원장] 고정 뒤 새로 생긴 미검증 {new_n}행은 넣지 않음(다음 CheckList 측정에서 봄)', flush=True)
    return wl_write(mid, out, meta)


def worklist_update(mid, results, count=True):
    """row_run 결과 반영 — 시도 횟수 +1, 미검증 아니면 닫음, 검사기 유형 TRY_MAX 회 뒤 미검증이면 결정(시도 기록)"""
    rows, meta = wl_read(mid)
    if not rows:
        return None
    res = {o['row_id']: o for o in results}
    # T820(2026-12-02 SSP0005 5행): 시도 2회로 결정에 넘어간 행이 검사기를 더 고친 뒤의 row_run 에서 판정이 나도 결정으로 남음 → 가장 나중 row_run 기록이 닫힘이면 닫는다
    last = {}
    try:
        with open(os.path.join(ROOT, 'Doc', 'verify', mid, 'row_run.jsonl'), encoding='utf-8') as fh:
            for ln in fh:
                try:
                    x = json.loads(ln)
                except ValueError:
                    continue
                last[x.get('row_id')] = x
    except OSError:
        pass
    for w in rows:
        lo = last.get(w['row_id'])
        if w['state'] == 'decided' and (w.get('closed_by') or '').startswith('시도 ') and lo and lo.get('state') == '닫힘' and str(lo.get('at') or '') >= str(meta.get('created') or ''):
            w['state'] = 'closed'; w['closed_by'] = f"row_run {lo.get('run', '')} 판정 {lo.get('after', '')}"; w['result'] = lo.get('after', '')
    for w in rows:
        o = res.get(w['row_id'])
        # T707(2026-11-27 SCP0005 V-6221c680·V-6fa3501a·V-c683c022): 앞 row_run 이 닫은 행이 다음 row_run 에서 미검증(열림)으로 돌아가도 닫힘으로 남았다 → 닫힌 행이 다시 열림이면 열어서 시도 횟수를 센다
        if o and w['state'] == 'closed' and o.get('state') == '열림':
            w['state'] = 'open'; w['closed_by'] = ''
        if not o or w['state'] != 'open':
            continue
        w['tries'] = int(w.get('tries') or 0) + (1 if count else 0); w['result'] = o.get('after', ''); w['at'] = now()
        if o.get('state') == '닫힘':
            w['state'] = 'closed'; w['closed_by'] = f"row_run {o.get('run', '')} 판정 {o.get('after', '')}"
        elif w['kind'] in ('검사기', '데이터전제', '재측정') and w['tries'] >= TRY_MAX:
            w['state'] = 'decided'; w['closed_by'] = f'시도 {w["tries"]}회 뒤 미검증 → 결정(시도 기록: row_run.jsonl)'
    m = wl_write(mid, rows, meta)
    print(f"[해소 원장] 열린 행 {m['open']} · 닫힘·결정 {m['closed']} / {m['total']}", flush=True)
    return m


def _read(p):
    try:
        with open(p, encoding='utf-8-sig', newline='') as fh:
            return list(csv.DictReader(fh))
    except OSError:
        return []


def counts(tri):
    unv = [t for t in tri if not t.get('_ai')]   # 미검증(ERROR) 행 — 건수 표시는 이것만
    ai = len(tri) - len(unv)
    ai_work = sum(1 for t in tri if t.get('_ai') and t.get('actor') in WORK_ACTORS)   # 2026-11-20: 결정 목록으로 넘긴 AI 검토 행은 처리 대상 아님
    by_actor = collections.Counter(t['actor'] for t in unv)
    by_class = collections.Counter(t['class'] for t in unv)
    actionable = sum(by_actor[a] for a in WORK_ACTORS) + by_actor['자동'] + ai_work
    return {'total': len(unv), 'by_actor': dict(by_actor), 'by_class': dict(by_class), 'actionable': actionable, 'ai_review': ai,
            'human': by_actor['사람'], 'aggregate': by_actor['집계'], 'blocked': by_actor['보완'], 'guide': by_actor['가이드'], 'decide': by_actor['결정']}  # 보완 = 선행 FAIL(화면 기능 누락) 뒤에만 잴 수 있는 행


def timing_add(mid, stage, tool, t0, rc, root=None):
    """2026-11-26 개선안 20261126083525_SELF_4(R234): Doc/verify/<ID>/_timing.csv(run_verify 와 같은 열 run_at,stage,tool,start,sec,rc)에 1행 덧붙임 + '[시간]' 줄. 기록 실패는 진행을 멈추지 않음"""
    sec = round(time.time() - t0, 1); st = time.strftime('%H:%M:%S', time.localtime(t0))
    print(f'[시간] {stage} · 시작 {st} · {sec}초 · rc={rc}', flush=True)
    try:
        d = os.path.join(root or ROOT, 'Doc', 'verify', mid); os.makedirs(d, exist_ok=True)
        fp = os.path.join(d, '_timing.csv'); new = not os.path.exists(fp)
        with open(fp, 'a', encoding='utf-8-sig' if new else 'utf-8', newline='') as f:
            w = csv.writer(f)
            if new:
                w.writerow(['run_at', 'stage', 'tool', 'start', 'sec', 'rc'])
            w.writerow([time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(t0)), stage, tool, st, sec, rc])
    except OSError as e:
        print(f'[WARN] _timing.csv 기록 실패({e})', flush=True)


def run(cmd, cwd=None, mid=None, stage=None):
    print('$ ' + ' '.join(str(c) for c in cmd), flush=True)
    t0 = time.time()
    rc = subprocess.call(cmd, cwd=cwd or ROOT)
    if mid and stage:
        timing_add(mid, stage, os.path.basename(str(cmd[1] if len(cmd) > 1 else cmd[0])), t0, rc)
    return rc


def rerun(mid, tri, state):
    """담당 '자동' 행 재측정. 반환 = {'rules': [...], 'rc': n, 'e2e_kinds': [...]} 또는 None(할 것 없음)"""
    auto = [t for t in tri if t['actor'] == '자동']
    if not auto:
        return None
    done = set(state.get('rerun_rules') or []); done_k = set(state.get('rerun_kinds') or [])
    rules = sorted({t['rule_id'].upper() for t in auto if t['rule_id']} - done)
    kinds = sorted({m.group(1) for t in auto if t['row_id'].startswith('ES-') for m in [ES_KIND.search(t['target'] + ' ' + t['evidence'])] if m and m.group(1) != 'smoke'} - done_k)
    if not rules and not kinds:
        print(f'[INFO] 자동 재측정 대상 {len(auto)}행. 같은 원장 판에서 이미 다시 잰 규칙({",".join(sorted(done))})이라 건너뜀. 엔진 보완 대상으로 넘김', flush=True)
        for t in auto:
            t['actor'] = '엔진'; t['remedy'] = '같은 조건 재측정으로 풀리지 않음. 실패 원인(로그)을 찾아 검사기 보완'
        return None
    res = {'rules': rules, 'e2e_kinds': kinds, 'rc': None}
    py = sys.executable
    # 2026-11-25 행 단위 해소: 종전 run_verify --only(규칙 전체 + 사전 작업, SCP0005 해소 확인 93분) 대신 그 행만 다시 잼(row_run.py, 같은 반입 순서)
    if rules or kinds:
        os.environ['ROW_RUN_NOCOUNT'] = '1'   # CheckList 안 자체 해소 = 측정만, 검사기 수정 시도 횟수에 넣지 않음
        rc = run([py, os.path.join(HERE, 'row_run.py'), mid, ','.join(t['row_id'] for t in auto)], mid=mid, stage='해소:row_run')
        os.environ.pop('ROW_RUN_NOCOUNT', None)
        rc = 0 if rc == 2 else rc   # 2 = 재었으나 미검증 남음(정상 종료)
        res['rc'] = rc
        if rc == 4:
            print(f'[ERROR] 같은 화면({mid}) CheckList 실행 중이라 재측정 못 함(미검증 유지)', flush=True)
        elif rc == 5:
            print('[ERROR] FE/BE 미기동이라 재측정 못 함(미검증 유지)', flush=True)
        elif rc == 3:
            print(f'[INFO] --only {",".join(rules)} 재측정 불가(rc 3: 이 규칙을 판정하는 @verify/@trace 테스트 없음 등) → 엔진 보완 대상으로 넘김', flush=True)
        elif rc not in (0, 10):
            print(f'[ERROR] 재측정 실행 rc={rc}', flush=True)
    state['rerun_rules'] = sorted(done | set(rules)); state['rerun_kinds'] = sorted(done_k | set(kinds))
    return res


def group_md(mid, tri, before, after, rr, rnd, grow=None):
    L = [f'# {mid} 미검증 분류 · {now()} · 라운드 {rnd}', '',
         f'- 원장 미검증(ERROR) {before["total"]} → {after["total"]}행. 처리 대상(엔진·대조표·판단·미분류·자동 남음) {after["actionable"]} · 사람 확인 {after["human"]} · 집계 {after["aggregate"]}']
    if grow:
        L.append(f'- {growth_line(grow)} · 행 ID {", ".join(grow["ids"][:10])}' + (' 외' if grow['rows'] > 10 else ''))
    L += [
         '- 집계 행 = 하위 행 판정을 따라감. 하위 행이 풀리면 같이 풀림(따로 고치지 않음).',
         '- 자동 재측정: ' + (('규칙 ' + ','.join(rr['rules']) + ' rc=' + str(rr.get('rc'))) if rr and rr.get('rules') else '없음')
         + (f' · E2E {",".join(rr["e2e_kinds"])} rc={rr.get("e2e_rc")}' if rr and rr.get('e2e_kinds') else ''), '',
         '| 담당 | 유형 | 행 |', '|---|---|---|']
    cc = collections.Counter((t['actor'], t['class']) for t in tri)
    for (a, c), n in sorted(cc.items(), key=lambda x: (-x[1], x[0])):
        L.append(f'| {a} | {c} | {n} |')
    L.append('')
    order = ['엔진', '대조표', '판단', '자동', '가이드', '보완', '사람', '집계']
    for a in order:
        ts = [t for t in tri if t['actor'] == a]
        if not ts:
            continue
        L += [f'## 담당 {a} ({len(ts)}행)', '']
        g = collections.OrderedDict()
        for t in sorted(ts, key=lambda t: (t['class'], t['rule_id'], t['row_id'])):
            g.setdefault((t['class'], t['rule_id']), []).append(t)
        for (c, rid), xs in g.items():
            L.append(f'### {c} · 규칙 {rid or "-"} · {len(xs)}행')
            L.append(f'- 처리: {xs[0]["remedy"]}')
            lim = 3 if a == '집계' else 12
            for t in xs[:lim]:
                L.append(f'- {t["row_id"]} [{t["source"]}] {t["target"][:80]} | {t["evidence"][:220]}')
            if len(xs) > lim:
                L.append(f'- 외 {len(xs) - lim}행(unverified_triage.csv)')
            L.append('')
    return '\n'.join(L) + '\n'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('menu_id')
    ap.add_argument('--no-rerun', action='store_true', help='분류만 하고 자동 재측정은 하지 않음')
    ap.add_argument('--round', type=int, default=0, help='VM 체인 라운드 표시용(0 = 첫 실행)')
    ap.add_argument('--settle', action='store_true', help='2026-11-25 해소 확인 재측정 뒤 분류: 이번에 새로 생긴 AI 검토 행은 다음 CheckList 전체 측정으로 넘김(처리 대상 아님)')
    a = ap.parse_args()
    mid = a.menu_id.upper()
    vd = os.path.join(ROOT, 'Doc', 'verify', mid)
    rows, lp = read_ledger(mid)
    if rows is None:
        print(f'[ERROR] 원장 없음: {os.path.relpath(lp, ROOT)}. 🔎 CheckList 먼저 실행', flush=True)
        return 3
    classes = load_classes()
    st_p = os.path.join(vd, 'unverified_state.json')
    try:
        state = json.load(open(st_p, encoding='utf-8'))
    except Exception:
        state = {}
    lm = os.path.getmtime(lp)
    # 원장이 CheckList 전체 실행으로 새로 만들어졌으면(run_mode full) 재측정 기록을 비운다. --only 재판정으로 바뀐 원장은 같은 판으로 본다
    try:
        rm = json.load(open(os.path.join(vd, 'run_mode.json'), encoding='utf-8'))
    except Exception:
        rm = {}
    if rm.get('mode') != 'only' and state.get('ledger_mode_at') != rm.get('at'):
        state = {'ledger_mode_at': rm.get('at'), 'rerun_rules': [], 'round': 0}
    rnd = a.round or (int(state.get('round') or 0) + 1)
    print(f'== 미검증 해소 1단계(분류·자동 재측정) {mid} · 라운드 {rnd} · {now()} ==', flush=True)
    # 2026-11-19 사용자: 미검증 해소 보완 뒤 CheckList 재수행 전이면 보완 전 원장 건수를 출력·문서에 보여 주지 않는다(json 값은 VM 체인 판단용으로 유지)
    try:
        import pending_recheck as _PR
        prc = _PR.pending(mid)
    except Exception:
        prc = None
    if prc:
        print(f'[INFO] {prc["note"]} · 원장 {prc["ledger_at"]}', flush=True)
    tri0 = triage(rows, classes); before = counts(tri0)
    pna_n = project_na_count(rows)   # 개선안 20261205161953_SELF: 미검증에서 뺀 프로젝트 종류 대상 아님 행(따로 셈, NSCM = 0 이면 표시 없음)
    print('[세부 1/3] 분류: ' + ('보완 전 원장이라 건수 표시 생략(행 목록 unverified_triage.csv)' if prc else f'미검증 {before["total"]}행 · 담당 ' + ' · '.join(f'{k} {v}' for k, v in sorted(before['by_actor'].items(), key=lambda x: -x[1]))), flush=True)
    if pna_n and not prc:
        print(f'[INFO] {PROJECT_NA_REF} {pna_n}행 · 미검증 분자, 분모에서 뺌(근거 신규 프로젝트, 플랜 3.8.2)', flush=True)
    rr = None
    if not a.no_rerun and before['total']:
        print('[세부 2/3] 자동 재측정', flush=True)
        rr = rerun(mid, tri0, state)
        if rr:
            rows, lp = read_ledger(mid)
    else:
        print('[세부 2/3] 자동 재측정 건너뜀(' + ('--no-rerun' if a.no_rerun else '미검증 0') + ')', flush=True)
    tri = triage(rows, classes)
    if rr is None:  # 재측정을 안 했거나 이미 한 규칙이면 1차 분류의 담당 변경(자동 → 엔진)을 유지
        moved = {t['row_id'] for t in tri0 if t['actor'] == '엔진' and t['class'] == '재실행'}
        for t in tri:
            if t['row_id'] in moved:
                t['actor'] = '엔진'; t['remedy'] = '같은 조건 재측정으로 풀리지 않음. 실패 원인(로그)을 찾아 검사기 보완'
    elif rr.get('rc') == 3:
        for t in tri:
            if t['actor'] == '자동' and t['rule_id'].upper() in rr['rules']:
                t['actor'] = '엔진'; t['remedy'] = '--only 로 다시 잴 시험이 없음. 이 규칙을 판정하는 검사기 경로 보완'
    # 2026-11-18 사용자(SCP0096 34건 남음): 체인은 --no-rerun 이라 '재실행' 행을 아무도 다시 재지 않았고 🧪 목록에서도 빠졌다.
    #   직전 분류가 다른(앞선) 원장에서 나왔고 그때도 같은 행이 재실행이었으면 = 전체 재측정에서도 같은 실패 → 엔진(검사기 보완) 대상으로 넘긴다.
    lmt = round(lm, 3)
    try:
        prev_meta = json.load(open(os.path.join(vd, 'unverified_triage.json'), encoding='utf-8'))
    except Exception:
        prev_meta = {}
    prev_cls = {}; prev_act_ids = None
    if prev_meta.get('ledger_mtime') not in (None, lmt):
        try:
            with open(os.path.join(vd, 'unverified_triage.csv'), encoding='utf-8-sig') as fh:
                _prev = list(csv.DictReader(fh))
            prev_cls = {r['row_id']: r.get('class', '') for r in _prev}
            prev_act_ids = {r['row_id'] for r in _prev if r.get('actor') in WORK_ACTORS + ('자동',)}
        except Exception:
            prev_cls = {}
    for t in tri:
        if t['actor'] == '자동' and t['class'] == '재실행' and prev_cls.get(t['row_id']) == '재실행':
            t['actor'] = '엔진'; t['remedy'] = f"전체 재측정({prev_meta.get('at', '')} 분류 이후)에도 같은 실패. 실패 원인(로그)을 찾아 검사기 보완"
    # 2026-11-19 사용자(SCP0096 '재수행 2단계에서 종료'): DB MODE(repairScope DB_ONLY)에서는 대조표(FE 폴더 __asis-mapping__.md)를 고칠 수 없어
    #   대조표 담당 행은 재수행해도 줄지 않는데 처리 대상에 남아 반복 중단 조건을 만들었다 → 담당 '가이드'(FE 가이드로 남김 · 결정 목록)로 옮겨 처리 대상에서 뺀다
    try:
        _scope = json.load(open(_harness_path(), encoding='utf-8-sig')).get('repairScope', '')
    except Exception:
        _scope = ''
    if _scope == 'DB_ONLY':
        for t in tri:
            if t['actor'] == '대조표':
                t['actor'] = '가이드'; t['remedy'] = 'DB MODE(repairScope DB_ONLY): 대조표(FE 폴더) 수정 불가, FE 가이드(FE_GUIDE_*.md)로 남기고 결정 목록에 적음 · 재수행으로 줄지 않아 처리 대상에서 뺌'
    ai_n = ai_review_rows(mid, tri)
    remap = id_bridge(mid, rows)   # 2026-11-25 옛 행 ID → 지금 행 ID(결정 목록·직전 조치표)
    defer_n = 0
    if a.settle:
        # 2026-11-25 사용자(SCP0005 해소 확인 재측정이 AI 판정 검토를 다시 돌려 처리 대상 9행이 새로 생김): 해소 확인에서 새로 생긴 AI 검토 행은
        #   이번 해소 반복의 처리 대상이 아님 → 담당 '다음측정'(다음 CheckList 전체 측정이 다시 봄). 미검증(ERROR) 행은 그대로 처리 대상
        _pv = {remap(r['row_id']) for r in _read(os.path.join(vd, 'unverified_triage.csv')) if r.get('actor') in WORK_ACTORS + ('자동',)}
        for t in tri:
            if t.get('_ai') and t.get('actor') in WORK_ACTORS and t['row_id'] not in _pv:
                t['actor'] = '다음측정'; defer_n += 1
                t['remedy'] = ('해소 확인 재측정에서 새로 생긴 AI 판정 검토 행 → 다음 CheckList 전체 측정에서 처리 · ' + (t.get('remedy') or ''))[:900]
        if defer_n:
            print(f'[INFO] 해소 확인 재측정에서 새로 생긴 AI 판정 검토 행 {defer_n}행 → 다음 CheckList 전체 측정으로 넘김(처리 대상 아님)', flush=True)
    dec_n = judge_rows_to_decision(mid, tri)   # 2026-11-20 C1
    sdec_n = decision_rows(mid, tri, remap, rows)   # 2026-11-20 사용자 지시 '1차 미검증을 한번에 처리하지 못한 사유 보완': 결정 목록·AS-IS 시간초과·결정만 따라가는 집계 → 결정
    if sdec_n:
        print(f'[INFO] 결정 목록·AS-IS 시간초과·결정 집계 {sdec_n}행 → 담당 결정(권장안 적용 대상, 처리 대상에서 뺌)', flush=True)
    pf_n = prev_fix_failed(mid, tri, remap)
    if pf_n:
        print(f'[INFO] 직전 조치표에서 고침인데 지금도 처리 대상인 행 {pf_n}행 → 직전 보완 실패 표시(같은 고침 되풀이 금지)', flush=True)
    # 2026-11-20 사용자 지시 '사용자판정도 우선 권장안으로 진행, 차후 판정필요 항목으로 필요할 때만 코멘트': 담당 '결정' 행에 AI 권장안 적용(decide_apply.py).
    #   적용한 행은 원장 결과가 '판정필요'가 되어 미검증에서 빠진다. 고칠 곳이 검사기인 행은 담당 '엔진'으로 되돌린다. 원장을 고쳤으면 원장 시각을 다시 읽는다(반복 중단 판정이 이 변경을 재측정으로 보지 않게)
    rec_c = {}
    if not prc:
        try:
            import decide_apply
            rec_c = decide_apply.apply_in_triage(mid, tri)
            if rec_c.get('applied'):
                lmt = round(os.path.getmtime(lp), 3)
        except Exception as _e:
            print(f'[WARN] 권장안 적용 생략: {type(_e).__name__}: {str(_e)[:160]}', flush=True)
    after = counts(tri); after['recommended'] = rec_c.get('applied', 0)
    if pna_n:
        before['project_na'] = after['project_na'] = pna_n
    try:
        wl = worklist_sync(mid, tri, read_ledger(mid)[0], rm)
    except Exception as _e:
        wl = None; print(f'[WARN] 해소 원장 기록 실패: {type(_e).__name__}: {str(_e)[:160]}', flush=True)
    # 2026-12-03 R325: 덮어쓰기 전에 앞 회차 미검증 합계(unverified_history.csv 마지막 줄 after)와 직전 분류 행을 읽어 늘어난 행의 유형·담당·사유를 셈. 보완 전 원장(prc)이면 표시하지 않음
    grow = None
    if not prc:
        try:
            with open(os.path.join(vd, 'unverified_history.csv'), encoding='utf-8-sig') as fh:
                _h = list(csv.DictReader(fh))
            _pt = int(_h[-1].get('after') or 0) if _h else None
        except Exception:
            _pt = None
        try:
            _pr = [dict(r, row_id=remap(r['row_id'])) for r in _read(os.path.join(vd, 'unverified_triage.csv'))]
        except Exception:
            _pr = None
        try:
            grow = growth(_pt, _pr, tri, after['total'], prev_meta.get('ledger_mtime') not in (None, round(lm, 3)), rm.get('mode') == 'only', bool(rr))
        except Exception as _e:
            print(f'[WARN] 늘어난 행 집계 생략: {type(_e).__name__}: {str(_e)[:160]}', flush=True)
    print('[세부 3/3] 기록: ' + ('보완 전 원장이라 건수 표시 생략, 건수는 CheckList 재수행 뒤 표시' if prc else f'미검증 {before["total"]} → {after["total"]}행, 처리 대상 {after["actionable"]}(AI 판정 검토가 가린 엔진 보완 대상 {ai_n} 포함), 사람 확인 {after["human"]}, 결정 목록 {after["decide"]}(판단 행 중 AI 검토로 결론 안 남 {dec_n}), 집계 {after["aggregate"]}'), flush=True)
    if grow:
        print(f'[INFO] {growth_line(grow)} · 행 ID {", ".join(grow["ids"][:5])}' + (' 외' if grow['rows'] > 5 else ''), flush=True)
    os.makedirs(vd, exist_ok=True)
    with open(os.path.join(vd, 'unverified_triage.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=['row_id', 'source', 'rule_id', 'target', 'class', 'actor', 'remedy', 'evidence', 'prev_fail'], extrasaction='ignore')
        w.writeheader(); w.writerows(tri)
    md = group_md(mid, tri, before, after, rr, rnd, grow) if not prc else (
        f'# {mid} 미검증 분류 · {now()} · 라운드 {rnd}\n\n- {prc["note"]}\n- 원장 {prc["ledger_at"]} 은 보완 전 판이라 건수를 싣지 않음. CheckList 재수행 뒤 다시 만듦\n'
        f'- 행 목록(작업용): unverified_triage.csv · 보완 기록: _unverified_work.md · 결정 목록: _unverified_decisions.md\n')
    open(os.path.join(vd, 'unverified_triage.md'), 'w', encoding='utf-8').write(md)
    sheet = None
    try:
        sheet = json.load(open(os.path.join(vd, 'checklist_counts.json'), encoding='utf-8')).get('unverified_sheet')
    except Exception:
        pass
    # 2026-11-18: 체인 반복 조건. 처리 대상이 남았고 직전 기록보다 줄었으면(첫 기록이면) continue=1 → 🧪 보완·재수행을 한 번 더.
    #   줄지 않았으면 stalled = 같은 보완으로 더 줄지 않음 → 반복을 멈추고 결정 목록으로 보고
    prev_act = None
    try:
        with open(os.path.join(vd, 'unverified_history.csv'), encoding='utf-8-sig') as fh:
            hist = list(csv.DictReader(fh))
        if hist:
            prev_act = int(hist[-1].get('actionable') or 0)
    except Exception:
        prev_act = None
    cur_act_ids = {t['row_id'] for t in tri if t['actor'] in WORK_ACTORS + ('자동',)}
    # 2026-11-19 사용자(SCP0096 재수행 2 중단: 처리 대상 3 → 4 = F6 1행 해소 + 부분 실행이 만든 새 미검증 2행): 건수 비교는 해소된 행과 새로 생긴 행을 구분하지 못했다.
    #   직전 처리 대상 행 ID 가 있으면 행 단위로 본다 — 직전 처리 대상 중 하나라도 풀렸으면 진전(계속), 하나도 안 풀렸으면 중단. 새로 생긴 행은 다음 보완 대상으로 넘긴다
    stalled, resolved_ids, new_ids = progress(prev_act_ids, cur_act_ids, prev_act, after['actionable'], prev_meta.get('ledger_mtime') not in (None, lmt))
    cont = 1 if after['actionable'] and not stalled else 0
    out = {'menu_id': mid, 'at': now(), 'round': rnd, 'ledger': os.path.relpath(lp, ROOT), 'before': before, 'after': after, 'worklist': wl,
           'actionable': after['actionable'], 'human': after['human'], 'rerun': rr, 'unverified_sheet': sheet,
           'ledger_mtime': lmt, 'prev_actionable': prev_act, 'continue': cont, 'stalled': stalled,
           'resolved_actionable': sorted(resolved_ids), 'new_actionable': sorted(new_ids), 'pending_recheck': prc, 'prev_fix_failed': pf_n, 'deferred_ai': defer_n,
           'added': grow,
           'note': '미검증 시트(원장 NA 중 직접 실측 없음)는 참고 수치. 처리 대상은 원장 ERROR 행'}
    json.dump(out, open(os.path.join(vd, 'unverified_triage.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    hp = os.path.join(vd, 'unverified_history.csv'); new = not os.path.exists(hp)
    with open(hp, 'a', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh)
        if new:
            w.writerow(['at', 'round', 'before', 'after', 'actionable', 'human', 'aggregate', 'rerun_rules', 'rerun_rc'])
        w.writerow([out['at'], rnd, before['total'], after['total'], after['actionable'], after['human'], after['aggregate'],
                    ','.join((rr or {}).get('rules') or []), (rr or {}).get('rc')])
    state['round'] = rnd
    json.dump(state, open(st_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'@@LINK 📋 미검증 분류|{os.path.join(vd, "unverified_triage.md")}', flush=True)
    if prc:
        print('[INFO] 보완 뒤 CheckList 재수행 전. 남은 건수는 CheckList 재수행 뒤 표시', flush=True)
        return 0
    if stalled:
        print(f'[WARN] 처리 대상 {after["actionable"]}행 · 직전 처리 대상 {prev_act}행 중 풀린 행 0 — 반복 중단, 남은 행은 원인·결정 목록으로 보고', flush=True)
    elif resolved_ids or new_ids:
        print(f'[INFO] 직전 처리 대상 중 풀린 행 {len(resolved_ids)} · 새로 생긴 처리 대상 {len(new_ids)}({", ".join(sorted(new_ids)[:5])}) — 다음 보완 대상', flush=True)
    if after['actionable']:
        print(f'[ERROR] 미검증 처리 대상 {after["actionable"]}행 남음. 검사엔진 보완(🧪 미검증 해소) 필요, 사람 확인 {after["human"]}행은 결정 목록', flush=True)
    elif after['total']:
        print(f'[OK] 처리 대상 0 · 남은 미검증 {after["total"]}행 = 사람 확인 {after["human"]} · 집계 {after["aggregate"]}', flush=True)
    else:
        print('[OK] 미검증 0', flush=True)
    return 0


def selftest():
    cl = load_classes()
    cases = [('규칙 B4 판정 1행 중 FAIL 0 · 판정필요 0 · 미검증 1 — [V-1]', '집계'),
             ('행 집계 — 대조표 D00-1-010 의 G1 7요소: ERROR:2', '집계'),
             ('진입점 집계 7검사 — ERROR:6 · PASS:1', '집계'),
             ('[측정 경로 없음] W_ 동적 칸 없음', '엔진'),
             ('조회 결과 2행 — 다중 선택 시험에 3행 이상 필요(조회조건 바꿔 재실행)', '엔진'),
             ('[KEYSET] [차등 검증 #1] sp_pair.csv 에 이 TO-BE proc 의 AS-IS 짝 없음', '엔진'),
             ('[재실측 스냅샷 헤더] 골든 없음(승인 전)', '사람'),
             ('기대 TITLESET_USER 보유·미보유 계정쌍 · 실제 명부에 쌍 없음', '사람'),
             ('[다국어 확인 필요] 같은 문구 다른 코드', '판단'),
             ('제외·해당없음 사유·근거(룰·지시·AS-IS 원문·이동 위치)가 서술에 없음 — 사람 확인', '대조표'),
             ('[미측정] E2E crud 결과 기록 없음', '자동'),
             ('Navigation timeout of 30000 ms exceeded', '자동'),
             ('[KEYSET] [차등 검증 #47] popup/SEARCH · 판정 ERR · [AS-IS 실행 시간 초과 300초] AS-IS DEV DB 가 이 인자로 상한 안에 결과를 내지 못함 · HYT00 Query timeout expired', '사람'),  # T524
             ('[전제 상태 TO-BE 입력 불가] LOT_SIZE 빈 값을 4경로 모두 받지 않음', '사람'),  # T526
             ('알 수 없는 새 사유', '엔진')]
    bad = []
    for ev, want in cases:
        got = classify(ev, cl)[1]
        if got != want:
            bad.append(f'{ev[:40]} → {got}(기대 {want})')
    # 2026-11-19 반복 중단 판정(행 단위)
    for name, got, want in [('1행 풀림 + 새 2행 = 계속', progress({'A', 'B', 'C'}, {'B', 'C', 'D', 'E'}, 3, 4, True)[0], False),
                            ('풀린 행 0 = 중단', progress({'A', 'B'}, {'A', 'B', 'D'}, 2, 3, True)[0], True),
                            ('원장 그대로 = 판정 안 함', progress({'A'}, {'A'}, 1, 1, False)[0], False),
                            ('직전 ID 없음 · 건수 같음 = 중단', progress(None, {'A'}, 1, 1, True)[0], True),
                            ('처리 대상 0 = 중단 아님', progress({'A'}, set(), 1, 0, True)[0], False)]:
        if got != want:
            bad.append(f'{name} → {got}(기대 {want})')
    # 2026-12-03 R325 늘어난 행의 유형·담당·사유
    _pr = [{'row_id': 'A', 'rule_id': 'F4'}, {'row_id': 'B', 'rule_id': 'F4'}]
    _tr = [{'row_id': 'A', 'rule_id': 'F4', 'class': '검사기공백', 'actor': '엔진'},
           {'row_id': 'C', 'rule_id': 'F4', 'class': '재실행', 'actor': '자동'},
           {'row_id': 'D', 'rule_id': 'G9', 'class': '검사기공백', 'actor': '엔진'}]
    g1 = growth(2, _pr, _tr, 3, True, False, False)
    for name, ok in [('늘면 집계', bool(g1) and g1['rows'] == 2 and g1['delta'] == 1),
                     ('사유 새 규칙·전체 재측정', bool(g1) and g1['by_reason'] == {'전체 재측정': 1, '새 규칙': 1}),
                     ('담당별', bool(g1) and g1['by_actor'] == {'자동': 1, '엔진': 1}),
                     ('부분 재측정', (growth(2, _pr, _tr, 3, True, True, False) or {}).get('by_reason', {}).get('부분 재측정') == 1),
                     ('늘지 않으면 없음', growth(3, _pr, _tr, 3, True, False, False) is None),
                     ('앞 회차 기록 없음 = 없음', growth(None, _pr, _tr, 3, True, False, False) is None),
                     ('표시 문장', '+1' in growth_line(g1))]:
        if not ok:
            bad.append(f'growth {name}')
    # 2026-11-20 결정 목록 · AS-IS 시간초과 · 결정 집계 → 담당 결정(SCP0028 1회차 30행 중 12행이 남은 원인 보완)
    import tempfile
    d0 = tempfile.mkdtemp(); g0 = globals(); r0 = g0['ROOT']
    try:
        g0['ROOT'] = d0; vd = os.path.join(d0, 'Doc', 'verify', 'ZZ0001'); os.makedirs(vd)
        open(os.path.join(vd, '_unverified_decisions.md'), 'w', encoding='utf-8').write(
            '| 결정 | 정할 내용 | 행 수 | 행 ID | 권장안 | 근거 경로:줄 |\n|---|---|---|---|---|---|\n'
            '| R1-D1 | 팝업 교체 룰 | 2 | T-aaaaaa01, EG-bbbbbb02 | 등록 | a.md:1 |\n| R1-D2 | 미정 | 1 | T-cccccc03 | 근거 없음. 미확인 | b.md:2 |\n')
        tri = [{'row_id': 'T-aaaaaa01', 'source': 'TRACE', 'rule_id': 'F4', 'class': '검사기공백', 'actor': '엔진', 'remedy': '', 'evidence': ''},
               {'row_id': 'T-cccccc03', 'source': 'TRACE', 'rule_id': 'A6', 'class': '검사기공백', 'actor': '엔진', 'remedy': '', 'evidence': ''},
               {'row_id': 'T-dddddd04', 'source': 'TRACE', 'rule_id': 'F4', 'class': '집계', 'actor': '집계', 'remedy': '', 'evidence': '행 집계 — 대조표 X 의 F4 7요소: PASS:6 · ERROR:1'},
               {'row_id': 'T-eeeeee05', 'source': 'TRACE', 'rule_id': 'A6', 'class': '집계', 'actor': '집계', 'remedy': '', 'evidence': '행 집계 — 대조표 X 의 A6 6요소: PASS:4 · ERROR:1 · NA:1'},
               {'row_id': 'AD-ffffff06', 'source': 'ASIS_DIFF', 'rule_id': 'A1', 'class': 'AS-IS시간초과', 'actor': '사람', 'remedy': '',
                'evidence': '[AS-IS 실행 시간 초과 300초] AS-IS DEV DB 가 이 인자로 상한 안에 결과를 내지 못함(같은 SP 다른 인자 판정 3건: #3 PASS, #4 ROWS_ONLY) · HYT00'},
               {'row_id': 'AD-ffffff07', 'source': 'ASIS_DIFF', 'rule_id': 'A1', 'class': 'AS-IS시간초과', 'actor': '사람', 'remedy': '',
                'evidence': '[AS-IS 실행 시간 초과 300초] (같은 SP 다른 인자 판정 1건: #4 ROWS_ONLY) · HYT00'},
               {'row_id': 'EG-bbbbbb02', 'source': 'RULE_SCREEN', 'rule_id': 'G4', 'class': 'AI검토:룰등록', 'actor': '엔진', 'remedy': '', 'evidence': '', '_ai': True}]
        decision_rows('ZZ0001', tri); a = {t['row_id']: t['actor'] for t in tri}
        for name, ok in [('결정 목록 행 → 결정', a['T-aaaaaa01'] == '결정'), ('권장안 근거 없음 → 종전 담당', a['T-cccccc03'] == '엔진'),
                         ('ERROR 요소 = 결정 행 수 → 집계도 결정', a['T-dddddd04'] == '결정'), ('같은 규칙에 결정 아닌 요소 있음 → 집계 유지', a['T-eeeeee05'] == '집계'),
                         ('AS-IS 시간초과 + 다른 인자 PASS → 결정', a['AD-ffffff06'] == '결정'), ('AS-IS 시간초과 + PASS 없음 → 사람 유지', a['AD-ffffff07'] == '사람'),
                         ('결정 목록 AI 검토 행 → 결정 · 처리 대상에서 빠짐', a['EG-bbbbbb02'] == '결정' and counts(tri)['actionable'] == 1)]:
            if not ok:
                bad.append(name)
    finally:
        g0['ROOT'] = r0
    return bad


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--selftest':
        b = selftest(); print('selftest', 'OK' if not b else 'FAIL', *b, sep='\n'); sys.exit(1 if b else 0)
    sys.exit(main())
