# -*- coding: utf-8 -*-
"""2026-12-16 SSP0020 TestCases 문장 규칙 위반 86건 원천 문장 치환(1회용).
생성기 코드, E2E 시험 코드, 규칙표, 결함 정답지, SSP0020 기록 파일에 같은 치환표를 적용한다.
되돌리기: 같은 폴더의 .bak_20261216_style 사본으로 덮어쓴다.  사용: python ... [--dry]"""
import os, shutil, sys, glob
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
_BAD = [a for a in sys.argv[1:] if a.startswith('-') and a != '--dry']
if _BAD:   # --help, -h, 오타 옵션이면 파일을 고치지 않고 사용법만 찍음
    print(__doc__)
    sys.exit(0 if all(a in ('--help', '-h') for a in _BAD) else 2)
DRY = '--dry' in sys.argv
CODE = ['tools/Docs/make_testcases.py', 'tools/Harness/verify/judge.py', 'tools/Harness/verify/ledger.py',
        'tools/Harness/verify/grid_absent_guard.py', 'tools/E2E/lib/griddisp.ts', 'tools/E2E/lib/smoke-extra.ts', 'tools/E2E/lib/precond.ts',
        'Doc/e2e/specs/_verify.spec.ts', 'Doc/e2e/specs/eg_auth.spec.ts', 'Doc/e2e/specs/eg_popup.spec.ts']
RULES = ['tools/Harness/verify/detect_rules.csv', 'tools/Harness/verify/mapping_checkdefs.csv', 'tools/Harness/rules/diff_rule_map.csv',
         'tools/Harness/rules/confirmed_requirements.csv', 'tools/Harness/rules/tobe_rule_registry.csv', 'tools/Harness/rules/design_decisions.csv',
         'Doc/verify/defects_classified.csv']
V = 'Doc/verify/SSP0020/'
RECS = [V + f for f in ('verify_ledger.csv', 'static_verdicts.csv', 'e2e_results.json', 'coverage.csv', 'coverage.json',
                        'mapping_trace_instances.csv', '_left_rows.csv', 'mapping_trace.csv')] + sorted(p.replace('\\', '/')[len(ROOT) + 1:] for p in glob.glob(os.path.join(ROOT, V, 'eg', '*', 'e2e.json')))
COMMON = [
    ("'_' 폴백(미등록 라벨) 노출 0", "'_' 로 표시되는 미등록 라벨 0"),
    ("같고, AS-IS 에 특정 Division 코드 분기 없음 → Division 은 데이터 필터·권한 축으로만 작용(권한·Division CASCADE→CRUD 흐름에서 계열별 확인)",
     "같음. AS-IS 에 Division 코드별 분기 없음. Division 은 데이터 필터·권한 조건으로만 씀(권한·Division CASCADE·CRUD 흐름에서 계열별 확인)"),
    ("→ 조회영역 칸은 조회 인자가 아니라 입력 영역(검사 대상 아님)", "· 조회영역 칸은 입력 영역이라 검사 대상 아님"),
    ("— 있으면 그 조건의 기본값·ALL 처리가 결함일 수 있음(사람 판정)", "— 1회 이상이면 그 조건의 기본값·ALL 처리를 사람이 판정"),
    ("요청(call-proc)·팝업", "서버 호출·팝업"),
    ("(행 조건부 잠금일 수 있음 · 칸 ", "(행 조건부 잠금 여부 미확인 · 칸 "),
    ("신규행·기존행 모두 편집 불가", "신규행·기존행 편집 불가"),
    ("본문 공백(기능 없음) → 권한과 관계없이 비노출(CR-070)", "본문 공백(기능 없음). 권한과 관계없이 비노출(CR-070)"),
    (" 없음 → 비노출(CR-070)", " 권한 없음. 버튼 비노출(CR-070)"),
    (" 있음 → 진입 직후 자동 Div 권한으로 노출", " 권한 있음. 진입 직후 자동 Div 권한으로 노출"),
    ("' → 두 값 모두 조회", "' 입력 시 두 값 조회"),
    ("a,b 입력 → 두 값 모두 조회", "a,b 입력 시 두 값 조회"),
    ("두 값 모두 조회·결과가", "두 값 조회·결과가"),
    ("— 차이는 설계 변경일 수 있어 판정필요 ·", "— 차이는 설계 변경 여부를 사람이 판정 ·"),
    ("'_' 폴백/코드 노출", "'_' 표시·코드 노출"),
    ("· 폴백/코드 노출 0", "· '_' 표시·코드 노출 0"),
    ("진입 화면 '_' 폴백 노출 ", "진입 화면 '_' 표시 라벨 "),
    ("\\'_\\' 폴백 0", "\\'_\\' 표시 라벨 0"),
    ("'_' 폴백 0", "'_' 표시 라벨 0"),
    ("조회·Insert 후 '_' 폴백 노출:", "조회·Insert 후 '_' 표시 라벨:"),
    ("`'_' 폴백 [", "`'_' 표시 ["),
    ("검색 대상 컬럼(ID·명칭·영문명)을 모두 포함한다", "검색 대상 컬럼(ID·명칭·영문명) 3개를 포함한다"),
    ("쉼표 다중 입력 값을 모두 조회한다", "쉼표로 나눈 입력 값마다 조회한다"),
    ("콤마로 여러 값을 입력하면 모든 값이 조회되고", "콤마로 값 2개 이상을 입력하면 입력한 값마다 조회되고"),
    ("조회 결과에 반드시 표시되어야 한다", "조회 결과에 표시한다"),
    ("전체 선택이 있으면 오류가 아니라 TO-BE 룰이다", "전체 선택이 있으면 TO-BE 룰로 판정한다"),
    ("값 초기화를 수행한다", "값 초기화를 한다"),
    ("— 세 경우 모두 비정상 테스트 결과를 결함으로 보이지 않고 'DB 객체/메타 오류' 로 명확히 보인다.",
     "— 세 경우는 비정상 테스트 결과를 결함으로 표시하지 않고 'DB 객체/메타 오류' 로 표시한다."),
    ("행·항목별 실제 원인 메시지를 모두 표시하며", "행·항목별 원인 메시지를 표시하고"),
    ("M-1·M 파셜 구간 모두 편집 가능", "M-1·M 파셜 구간 편집 가능"),
    ("조건·결과 모두 영문", "조건·결과 영문 표시"),
    ("다중 값 입력 가능·모두 조회", "다중 값 입력 가능·입력 값마다 조회"),
    ("실적/계획 구간 모두 편집 가능", "실적/계획 구간 편집 가능"),
    ("세 항목 모두 미입력 시", "세 항목 미입력 시"),
    ("동일 문구는 하나의 ID 만 존재·재사용", "동일 문구는 ID 1개만 두고 재사용"),
    ("테스트 계정 17개 모두 권한 보유", "테스트 계정 17개 권한 보유"),
    ("— 화면 결함이 아니라 측정 실패(ERROR)", "— 측정 실패(ERROR)"),
    ("— 화면 결함이 아니라 측정 실패로 분류", "— 측정 실패로 분류"),
    ("action = `기간 '${v1}' ~ '${v2}'`;", "action = `기간 ${v1 ? `'${v1}'` : '빈값'} ~ ${v2 ? `'${v2}'` : '빈값'}`;"),
]
REC_ONLY = [
    ("양쪽 모두 ORDER BY 가 없다", "AS-IS·TO-BE 둘 다 ORDER BY 가 없다"),
    ("합하지 않는다 → 양쪽 데이터 셀 병합 없음", "합하지 않는다. AS-IS·TO-BE 데이터 셀 병합 없음"),
    ("apiClient.post(/SSP0020/Delegate/SAVE/call-proc)", "서버 호출(/SSP0020/Delegate/SAVE)"),
    ("apiClient.post(/SSP0020/Delegate/UNSET/call-proc)", "서버 호출(/SSP0020/Delegate/UNSET)"),
    ("apiClient.post(/SSP0020/Delegate/USER_CHECK/call-proc)", "서버 호출(/SSP0020/Delegate/USER_CHECK)"),
    ("apiClient.post(/SSP0020/Delegate/SAVE/call-proc", "서버 호출(/SSP0020/Delegate/SAVE"),
    ("apiClient.post(/SSP0020/Delegate/UNSET/call-proc", "서버 호출(/SSP0020/Delegate/UNSET"),
    ("apiClient.post(/SSP0020/Delegate/USER_CHECK/call-proc", "서버 호출(/SSP0020/Delegate/USER_CHECK"),
    ("기간 '' ~ '' — 초기 기간 빈값", "기간 빈값 ~ 빈값 — 초기 기간 빈값"),
]
for o, n in COMMON + REC_ONLY:   # CSV 칸 경계가 바뀌지 않게 쉼표, 큰따옴표 수 확인
    assert n.count(',') <= o.count(',') and n.count('"') == o.count('"'), (o, n)
hit = {o: 0 for o, _ in COMMON + REC_ONLY}
for rel in CODE + RULES + RECS:
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        print('[없음]', rel); continue
    raw = open(p, 'rb').read(); bom = raw.startswith(b'\xef\xbb\xbf'); s = raw.decode('utf-8-sig'); t = s
    for o, n in COMMON + (REC_ONLY if rel in RECS else []):
        c = t.count(o)
        if c: hit[o] += c; t = t.replace(o, n)
    if t != s:
        print(f'[바꿈] {rel} {sum(1 for o, _ in COMMON + REC_ONLY if o in s)}종')
        if not DRY:
            b = p + '.bak_20261216_style'
            if not os.path.exists(b): shutil.copy2(p, b)
            open(p, 'wb').write((b'\xef\xbb\xbf' if bom else b'') + t.encode('utf-8'))
miss = [o for o, c in hit.items() if not c]
print('치환표', len(hit), '종 · 적용', len(hit) - len(miss), '종 · 0건', len(miss))
for o in miss: print('  [0건]', o)
