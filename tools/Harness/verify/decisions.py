# -*- coding: utf-8 -*-
"""결정표 — 기계로 PASS/FAIL 을 못 정한 항목(판정필요·WARN)을 사람이 한 번에 답할 수 있는 표로 만들고, 답을 원장에 '수동' 판정으로 반영한다 (2026-10-26)

  python tools/Harness/verify/decisions.py <MENU_ID>            → Doc/verify/<ID>/decisions.csv · decisions.md (답 칸 비움 — 기존 답은 보존)
  python tools/Harness/verify/decisions.py <MENU_ID> --apply    → decisions.csv 의 answer(P/F/N) 를 원장 행에 반영(tobe_ref='수동 결정 …' — judge/E2E 재실행이 덮지 않음)

  사용자 지시: "PASS·FAIL 이 아닌 항목이 잔여하지 않도록". 추측 PASS 는 금지(anti-simplification) → 기계가 못 정한 것은 근거를 보여 주고 사람이 정한다.
  답: P = AS-IS 와 같다(PASS) · F = 결함(FAIL — 보완대상) · N = 해당없음(NA — 사유 필수) · 빈칸 = 미결(남아 있음)
  원천: Doc/verify/<ID>/verify_ledger.csv 의 result ∈ {판정필요, WARN} 행 (TRACE·ASIS·COLUMN·SEARCH 등 전부)

  근거 등급(2026-10-26, Atlas Studio 규약 — AI 판단만으로는 통과 금지):
  by = 답한 사람(이름·계정). 비우면 반영하지 않는다. AI·claude 등이 답했으면 by 에 그대로 적는다.
    사람(by = 사람 이름)        → P·F·N 모두 반영 · tobe_ref '수동 결정(사람:<by>) …'
    AI(by = ai·claude·agent…)  → F 는 반영(보수적 — 보완대상으로 감) · tobe_ref '수동 결정(AI·근거 없음) …'
                                 P·N 은 evidence_ref(경로:줄)+evidence_quote(그 줄 원문 인용)가 evidence_check 로 확인될 때만 반영
                                 · tobe_ref '수동 결정(AI·근거 확인) …' — 확인 실패면 반영하지 않고 판정필요로 남긴다
"""
import csv, os, re, sys, json, collections, datetime
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
DOC = os.path.join(ROOT, 'Doc')
csv.field_size_limit(10 ** 8)
rdcsv = lambda p: list(csv.DictReader(open(p, encoding='utf-8-sig'))) if os.path.exists(p) else []
COLS = ['dec_id', 'row_id', 'rule_id', 'source', 'target', 'group', 'measured', 'question', 'options', 'answer', 'reason', 'by', 'evidence_ref', 'evidence_quote']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import envelope  # noqa: E402
import evidence_check  # noqa: E402


def who(d):
    """('human'|'ai'|None, by) — 답한 주체. by 가 비면 None(반영 안 함)."""
    by = (d.get('by') or '').strip()
    if not by:
        return None, ''
    return ('ai' if envelope.AI_NAMES.match(by) else 'human'), by


def ai_evidence(d):
    """AI 답의 인용 근거 확인 → (ok, why)"""
    ref = (d.get('evidence_ref') or '').strip(); quote = (d.get('evidence_quote') or '').strip()
    if not ref or not quote:
        return False, '근거 인용(evidence_ref·evidence_quote) 없음'
    ev = evidence_check.check_ev({'kind': 'source', 'ref': ref, 'expect': [q for q in quote.split('||') if q.strip()] if '||' in quote else quote})
    return ev['verified'], ev['why']

GROUPS = [
    (r'구현 후 검증|선행 미구현|대조표 상태 미구현', '구현 대기(W1 미구현 행 구현 후 자동 재검증) — 사람 결정 불필요'),
    (r'행 집계|진입점 집계', '집계 행 — 구성 요소 검사 중 미확정이 남음(요소 결정이 끝나면 자동 확정)'),
    (r'검사기 미구현\(검증 엔진 확장 대상\)|검사기가 이 대상을 실행하지 못함|검증 엔진이 실행됐으나', '검증 엔진 확장 대상(시나리오·검사기) — 사람 확인 또는 엔진 보강'),
    (r'골든|데이터 원천 차이|DIFF', '조회 결과(A1) — AS-IS dev DB 와 데이터 차이 해석'),
    (r'메타 라벨.*대로 표시됨|명칭 변경이 기준표', '라벨 명칭 변경 — 기준표·메타 결정 확인'),
    (r'팝업 내부 (그리드 )?컬럼|팝업 내부 조건|M3 시나리오', '팝업 내부(M3) — 팝업 안 동작·CASCADE 는 팝업 시나리오 필요'),
    (r'팝업을 여는 셀|팝업 선택으로 채워', '팝업 선택값 반영(M4)'),
    (r'AS-IS 셀 타입 미식별|기대 미정|기대값 형태를 못 정함|기대값 미식별', 'AS-IS 기대값 미식별 — 원문 확인'),
    (r'InsertButton 은 이 컬럼에 값을 넣지 않음|TO-BE 가 값을 채움', '신규행 기본값 — TO-BE 가 AS-IS 와 다르게 채움'),
    (r'메타 라벨\(SHEET_COLUMNS|명칭 변경', '라벨 명칭 변경 — 기준표·메타 결정 확인'),
    (r'(연쇄|CASCADE) 원천 컬럼 해석 불가|(연쇄|CASCADE) 원천 해석 불가|원천/대상 해석 불가', 'CASCADE 원천 해석 불가 — AS-IS 분기 수동 확인'),
    (r'원천 값과 무관하게 후보 동일|후보 변화', '셀 CASCADE 후보 — 원천별 차이 없음'),
    (r'하위 대상 미식별|재요청 여부만', '조회조건 CASCADE(C1) — AS-IS 핸들러 없음'),
    (r'행 값으로 계산 불가|계산 불가 절', '행 조건 잠금(D3) — 지역 변수·상태 플래그 조건'),
    (r'위반 입력 자동 생성 불가|경로 메시지|신규행 시나리오 필요|에디터\) — 수동|TO-BE 메시지 문구 미식별', '업무 검증 메시지(E4) — 위반 시나리오 수동'),
    (r'사유·근거', '제외·해당없음 사유 미기재(X-REASON)'),
    (r'진입·조회 경로|해당 시나리오에서 실측|셀 이벤트·팝업 조회 경로', 'SP 호출 경로 — 조회 외 경로(셀 이벤트·팝업·저장)'),
    (r'유효 분기 결정 불가|파라미터 .* 없음', '정렬 분기(A6) — 조회 파라미터 확인'),
    (r'잠금 회색', '잠금 셀 회색 표시(H2 특수 허용 여부)'),
    (r'구현 위치 열이 없고|대조표 서술 보강|시나리오 필요|행 서술 기반', '대조표 서술 부족 — 행 보강'),
    (r'Insert 위치|프레임워크 Insert', 'Insert 위치(D6)'),
    (r'공용 팝업 내부|팝업 내부 조건', '팝업 내부 조건(G6/C1)'),
    (r'AS-IS 라벨.*없음|AS-IS Division 별 표시 정보 없음|표시 정보 없음', 'AS-IS 표시·라벨 사실 없음(grid_effective)'),
    (r'데이터 0|0행|후보 없음|입력 불가|편집 불가', '실측 전제 부족(데이터·편집 경로)'),
]


def group_of(ev):
    for rx, g in GROUPS:
        if re.search(rx, ev): return g
    return '기타'


# 11-25 사용자 지시: 질문·선택지에 규칙 번호·판정 코드·내부 열 이름을 쓰지 않는다 → 규칙 사전(detect_rules.csv)의 업무 이름과 화면 위치로 묻는다
_RULE_NAMES = None


def rule_name(rid):
    """detect_rules.csv 의 규칙 이름(괄호 부연 제외). 사전에 없으면 빈 문자열."""
    global _RULE_NAMES
    if _RULE_NAMES is None:
        _RULE_NAMES = {}
        for x in rdcsv(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'detect_rules.csv')):
            _RULE_NAMES[(x.get('rule_id') or '').strip()] = re.sub(r'\s*\(.*?\)\s*$', '', (x.get('name') or '').strip())
    return _RULE_NAMES.get((rid or '').strip(), '')


def question_of(r, group):
    what = rule_name(r.get('rule_id')) or re.sub(r'\s*[—(].*$', '', group) or '화면 동작'
    where = (r.get('target') or '').strip()[:50]
    return f"{where} 의 '{what}' 실측 결과가 AS-IS 와 같은가?" if where else f"'{what}' 실측 결과가 AS-IS 와 같은가?"


OPTIONS = ("같다(answer 에 '같다' 또는 P): CheckList 에 정상으로 표시 · "
           "다르다(answer 에 '다르다' 또는 F): 오류로 표시하고 보완 대상에 올림 · "
           "해당없음(answer 에 '해당없음' 또는 N): reason 에 사유를 적으면 제외 · "
           "by 에 답한 사람 이름을 적어야 반영 · AI 가 같다·해당없음으로 답하면 근거 파일 위치와 그 줄 원문을 함께 적어야 반영")
ANSWER_WORDS = {'같다': 'P', '다르다': 'F', '해당없음': 'N', 'PASS': 'P', 'FAIL': 'F', 'NA': 'N'}


def answer_code(v):
    """answer 칸 값 → P/F/N. 업무 단어(같다·다르다·해당없음)와 기존 코드 둘 다 받는다."""
    v = (v or '').strip()
    return ANSWER_WORDS.get(v, ANSWER_WORDS.get(v.upper(), v.upper()))


def selftest():
    """2026-12-11 VMO 20261211204543_SELF: 순수 함수 고정 표본(답 변환, 답한 사람 구분, AI 근거 없음, 그룹 분류, 질문 문구). 파일 쓰기·DB 없음."""
    res = []
    def chk(name, got, exp):
        ok = got == exp; res.append(ok)
        print(('PASS ' if ok else 'FAIL ') + f'{name} → {got!r}' + ('' if ok else f' (기대 {exp!r})'))
    for v, e in (('같다', 'P'), ('다르다', 'F'), ('해당없음', 'N'), ('pass', 'P'), ('na', 'N'), ('', '')):
        chk(f'answer_code({v!r})', answer_code(v), e)
    chk("who(by='')", who({'by': ''}), (None, ''))
    chk("who(by='claude')", who({'by': 'claude'}), ('ai', 'claude'))
    chk("who(by='홍길동')", who({'by': '홍길동'}), ('human', '홍길동'))
    chk('ai_evidence({})', ai_evidence({}), (False, '근거 인용(evidence_ref·evidence_quote) 없음'))
    chk("group_of('골든 DIFF')", group_of('골든 DIFF'), '조회 결과(A1) — AS-IS dev DB 와 데이터 차이 해석')
    chk("group_of('구현 후 검증')", group_of('구현 후 검증'), '구현 대기(W1 미구현 행 구현 후 자동 재검증) — 사람 결정 불필요')
    chk("group_of('xyz')", group_of('xyz'), '기타')
    chk('question_of(target 없음)', question_of({'rule_id': '__NONE__', 'target': ''}, '라벨 명칭 변경 — 기준표·메타 결정 확인'), "'라벨 명칭 변경' 실측 결과가 AS-IS 와 같은가?")
    chk('question_of(target 있음)', question_of({'rule_id': '__NONE__', 'target': 'Grid1.COL'}, '기타'), "Grid1.COL 의 '기타' 실측 결과가 AS-IS 와 같은가?")
    print(f'ALL PASS ({len(res)}표본)' if all(res) else f'SOME FAIL  PASS {sum(res)}  FAIL {len(res) - sum(res)}')
    return 0 if all(res) else 1


def main():
    a = sys.argv[1:]
    # 2026-12-10 VMO 20261204041644_SELF: 모르는 '-' 인자는 쓰기 전에 막음(허용 = --apply)
    if '--help' in a or '-h' in a:
        print(__doc__); return 0
    bad = [x for x in a if x.startswith('-') and x not in ('--apply',)]
    if bad:
        print(f'[ERROR] 모르는 옵션 {" ".join(bad)}'); print(__doc__); return 2
    pos = [x for x in a if not x.startswith('-')]
    if not pos: print(__doc__); return 2
    mid = pos[0].upper(); apply = '--apply' in a
    od = os.path.join(DOC, 'verify', mid); lp = os.path.join(od, 'verify_ledger.csv'); dp = os.path.join(od, 'decisions.csv')
    led = rdcsv(lp)
    if not led: print(f'[ERROR] 원장 없음 {lp}'); return 2
    prev = {r['row_id']: r for r in rdcsv(dp)}
    if apply:
        n = 0; skipped = collections.Counter(); by = {r['row_id']: r for r in led}
        for d in prev.values():
            ans = answer_code(d.get('answer'))
            if ans not in ('P', 'F', 'N'): continue
            r = by.get(d['row_id'])
            if not r: continue
            if ans == 'N' and not (d.get('reason') or '').strip(): print(f"  [SKIP] {d['dec_id']} N 은 사유 필수"); skipped['사유 없음'] += 1; continue
            kind, name = who(d)
            if not kind: print(f"  [SKIP] {d['dec_id']} 답한 사람(by) 없음 — 근거 등급을 정할 수 없어 반영하지 않음"); skipped['by 없음'] += 1; continue
            if kind == 'human':
                tag, evtag = f'사람:{name}', f'사람 {name}'
            elif ans == 'F':
                tag, evtag = 'AI·근거 없음', f'AI {name} · FAIL 은 보수적으로 반영'
            else:
                ok, why = ai_evidence(d)
                if not ok: print(f"  [SKIP] {d['dec_id']} AI 답 {ans} — {why} → 판정필요 유지(AI 판단만으로 PASS·해당없음 금지)"); skipped['AI 근거 미확인'] += 1; continue
                tag, evtag = 'AI·근거 확인', f'AI {name} · {why}'
            r['result'] = {'P': 'PASS', 'F': 'FAIL', 'N': 'NA'}[ans]
            r['evidence'] = (f"[수동 결정 {d['dec_id']} · {evtag}] {d.get('reason', '')} — 실측: {d.get('measured', '')}")[:1500]
            r['tobe_ref'] = f"수동 결정({tag}) {datetime.datetime.now():%m-%d %H:%M} ({d['dec_id']})"
            n += 1
        if skipped: print('  반영 안 함: ' + ' · '.join(f'{k} {v}' for k, v in skipped.items()))
        with open(lp, 'w', encoding='utf-8-sig', newline='') as fp:
            w = csv.DictWriter(fp, fieldnames=list(led[0].keys())); w.writeheader(); [w.writerow(r) for r in led]
        print(f'{mid}: 결정 {n}건 원장 반영 → {lp} (다음: mapping_trace.py → impl_engine.py → make_verify_docs.py)')
        return 0
    out = []
    for r in led:
        if r.get('result') not in ('판정필요', 'WARN'): continue
        g = group_of(r.get('evidence', '')); pv = prev.get(r['row_id'], {})
        out.append({'dec_id': '', 'row_id': r['row_id'], 'rule_id': r['rule_id'], 'source': r['source'], 'target': r['target'][:80], 'group': g, 'measured': (r.get('evidence') or '')[:400],
                    'question': question_of(r, g), 'options': OPTIONS,
                    'answer': pv.get('answer', ''), 'reason': pv.get('reason', ''), 'by': pv.get('by', ''), 'evidence_ref': pv.get('evidence_ref', ''), 'evidence_quote': pv.get('evidence_quote', '')})
    out.sort(key=lambda x: (x['group'], x['rule_id'], x['target']))
    for i, x in enumerate(out, 1): x['dec_id'] = f'DC-{mid}-{i:03d}'
    with open(dp, 'w', encoding='utf-8-sig', newline='') as fp:
        w = csv.DictWriter(fp, fieldnames=COLS); w.writeheader(); [w.writerow(x) for x in out]
    g = collections.Counter(x['group'] for x in out)
    L = [f'# 결정표 — {mid} · {datetime.datetime.now():%Y-%m-%d %H:%M}', '',
         f'> 자동으로 정상·오류를 정하지 못한 {len(out)}건. 각 행의 실측을 보고 answer 에 답을 적은 뒤 `python tools/Harness/verify/decisions.py {mid} --apply` 를 실행하면 CheckList 판정에 반영한다(다시 검사해도 유지).', '',
         '> 같다: CheckList 에 정상으로 표시. 다르다: 오류로 표시하고 보완 대상에 올림. 해당없음: reason 에 사유를 적으면 제외.', '',
         '> by 에 답한 사람 이름을 적어야 반영한다. AI 가 같다·해당없음으로 답하면 근거 파일 위치와 그 줄 원문을 함께 적어야 반영하고, 없으면 판정필요로 남는다. AI 가 다르다로 답하면 그대로 반영한다.', '', '',
         '| 그룹 | 건수 | 어떻게 결정하나 |', '|---|---|---|']
    HOW = {'팝업 내부(M3) — 팝업 안 동작·CASCADE 는 팝업 시나리오 필요': '팝업을 열어 해당 컬럼·CASCADE 를 직접 확인(또는 M3 시나리오 추가 요청)', '팝업 선택값 반영(M4)': '팝업에서 행을 고른 뒤 셀이 채워지는지 확인',
           'AS-IS 기대값 미식별 — 원문 확인': 'AS-IS .cs 원문에서 기대(초기값·셀타입)를 읽어 실측과 비교', '신규행 기본값 — TO-BE 가 AS-IS 와 다르게 채움': 'TO-BE 가 넣는 값이 CASCADE·메타 기본값인지(의도) 아닌지',
           '라벨 명칭 변경 — 기준표·메타 결정 확인': '기준표(search_cond)·SHEET_COLUMNS 라벨 결정이면 P, 오타·미반영이면 F', '제외·해당없음 사유 미기재(X-REASON)': '대조표 사유 열에 근거(룰·지시·원문·이동 위치) 기입 후 P',
           '행 조건 잠금(D3) — 지역 변수·상태 플래그 조건': '해당 조건의 행(예 To Site 가 PLANT) 을 골라 편집 가능 여부 확인', '업무 검증 메시지(E4) — 위반 시나리오 수동': '위반 값을 넣고 Save 해 메시지 확인(저장은 취소)',
           'SP 호출 경로 — 조회 외 경로(셀 이벤트·팝업·저장)': '해당 동작(셀 변경·팝업 조회·저장)에서 SP 호출·오류 확인'}
    for k, v in g.most_common(): L.append(f'| {k} | {v} | {HOW.get(k, "실측과 AS-IS 원문 대조")} |')
    for k, _ in g.most_common():
        L += ['', f'## {k}', '', '| ID | 질문 | 실측 | answer |', '|---|---|---|---|']
        L += [f"| {x['dec_id']} | {x['question'].replace('|', '/')} | {x['measured'][:180].replace('|', '/')} | {x['answer']} |" for x in out if x['group'] == k]
    open(os.path.join(od, 'decisions.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'{mid}: 결정표 {len(out)}건 — ' + ' · '.join(f'{k} {v}' for k, v in g.most_common(8)) + f' → Doc/verify/{mid}/decisions.md')
    return 0


if __name__ == '__main__':
    if '--selftest' in sys.argv:
        sys.exit(selftest())
    sys.exit(main())
