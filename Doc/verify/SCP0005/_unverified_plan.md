# SCP0005 미검증 조치표 (라운드 8, 2026-11-27 12:5x)

입력: 해소 원장 unverified_worklist.csv(기준 10:42:30, 생성 12:39:22) 19행. 열림 15행(검사기 11, AI후보 4), 집계 4행. 원장 verify_ledger.csv(12:39:22) 처리 대상 15행과 조치표 15행 일치(빠진 행 0).
라운드 7 사본 _unverified_plan.md.bak_20261125_r7.

| 묶음 | 행 ID | 규칙 | 대상 | 측정 실패 지점(실측) | 고칠 곳 | 담당 |
|---|---|---|---|---|---|---|
| R8-1 저장 검증 위반 입력 | T-a696588b, T-d5588785, V-6221c680 | E4 | MSG00107 Priority 1 미만 | 가드 'if (intPRIORITY < 1)'. 위반 입력 규칙이 '<= 0' 만 알고 '< 1' 은 모름. intPRIORITY = Int64.Parse(strPRIORITY), strPRIORITY = GetValue(i, nPriorityIdx1), nPriorityIdx1 = GetColumnIndex(PRIORITY)(cs:1268,1288,1290) 칸 번호 변수·Parse 경유를 변수 → 칸 대응이 못 따라감 | Doc/e2e/specs/_trace.spec.ts asisVarCol, planViolation | 주 세션 |
| R8-1 저장 검증 위반 입력 | T-6263a42c, T-135e62f0, V-6fa3501a | E4 | MSG00223 요일 7칸 빈값 | 가드가 'String.IsNullOrEmpty'(대문자 S)라 빈값 규칙(소문자 string 만)과 안 맞음. 원장 TRACE 조건 JSON 의 가드가 '…' 로 잘림. 7칸 빈값(&&) 입력 규칙 없음. AS-IS 는 'N' 을 빈값으로 바꿈(cs:720~726) | _trace.spec.ts planViolation, 잘린 가드 원문 복원, 'N' 빈값 동치 | 주 세션 |
| R8-1 저장 검증 위반 입력 | T-3be03b11, T-9cd41abc, T-b0d11ff7 | E4 | MSG00167 City Name 빈값 | strFromCity = GetValue(i, nFromCityName)(cs:1270,1301) 칸 번호 변수를 못 따라가 변수 → 칸 {} . City Name 은 AS-IS 잠금(cs:322, 951)이라 원천 칸 City 를 거쳐야 하는데, City(필수 *)를 비우면 SetCityCode 가 Country(필수 *)까지 비워 필수 검사(cs:653)가 먼저 막음. AS-IS 원문 경로 = City 에 없는 도시코드 입력(cs:1347~1357) → Country 다시 입력 → Save. 한 행에 1306·1314 두 대조가 있어 첫 대조만 잼 | _trace.spec.ts 파생 칸 비우기 도움 함수(필수 칸 보존), E4 대조 고르기 | 주 세션 |
| R8-2 저장 오류 색 | V-17e451a7, V-e63ff383 | H2 | cs:1305, 1313 InvalidColor | 위와 같은 원인. h2PremiseEdit 가 City 를 '' 로 비워 Country 필수 알림 '[Country] 값은 필수 입력 항목입니다' 에서 멈춤(조건 참이지만 AS-IS 도 1305줄에 닿지 않는 입력) | _trace.spec.ts h2PremiseEdit(같은 도움 함수) | 주 세션 |
| R8-2 저장 오류 색 | V-0810a59e, V-c099fa4f | H2 | cs:1278, 1279 UnLockColor | 1278·1279 줄은 CheckValid 시작에서 칸 범위(City Name~City)를 UnLockColor 로 다시 칠함. 범위 안 City Name 은 AS-IS 잠금(edit_expect existing_row N, new_row N)인데 편집색을 기대함. TO-BE 룰 CR-016 = 입력 불가 칸 흰색 | _trace.spec.ts H2 일반 판정(AS-IS 잠금 칸은 CR-016 흰색·편집 불가 기대) | 주 세션 |
| R8-3 메시지 ID 대조 | V-c683c022 | MS1 | MSG00223 → MSG01234 | judge MS1 이 같은 메시지 ASIS E4 행의 PASS·FAIL 을 따라감. E4(V-6fa3501a) 미검증이라 미검증 | 고칠 곳 없음. R8-1 해소 뒤 judge 재판정 | 주 세션 |
| R8-4 조회조건 팝업 | T-50c6a15b | H6 | To City 팝업 | 스모크 조회조건 순회가 앞 조건 To Country 에 'E2E_ZZZ' 를 넣은 채 To City 팝업을 열어 팝업 0행 → 값 '' WARN → 판정필요 정리로 미검증(Doc/e2e/results/SCP0005/_summary.csv). 같은 순회에서 From City 는 'ADALV' 선택 | tools/E2E/lib/smoke-extra.ts conditionCycle(팝업 0행이면 앞에서 넣은 시험 글자 비우고 1회 다시 열기) | 하위 에이전트 없음(파일 1개) |

## 집계 4행(하위 행을 따라감)

| 행 ID | 규칙 | 미검증 하위 요소 | 따라가는 결정 |
|---|---|---|---|
| T-d920ea16 | X-ROW | F4 SP:SCP0005_GET_DISTRIBUTION_ROUTEID | R4-D1 Route Id 이력 팝업 TO-BE 없음 |
| T-e71343b5 | X-ROW | F4 SP:SCP0005_GET_DISTRIBUTION_ROUTEID | R4-D1 |
| T-9343bbce | M4 | H6 COL:ROUTE_ID(더블클릭 이력 팝업) | R4-D1 |
| V-ef37f9e9 | H6 | V-0e9099ba(판정필요, 권장안 적용 R4-D1) | R4-D1 |

하위 에이전트: 쓰지 않음. R8-1·R8-2 가 같은 _trace.spec.ts 를 고치고, R8-4 는 파일 1개 함수 1곳이라 주 세션이 차례로 처리함.
