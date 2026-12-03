# 요구 원장 판 초안: user_rules.json

- 원본: `tools/VibeManager/user_rules.json`
- 원본 sha256: `22ccb700650da093bcfd6bb42b9b21d5d6197ecfe3ec7da8cce977a85ecf6610`
- 항목 47개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## UR-R15 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L213 `rule` [변환(용어표)] 검사기는 요구 원천(문서, 위치), TO-BE 실측, 차이 근거가 있을 때만 FAIL 로 판정하고 근거가 빠지면 미검증으로 둠
- L216 `check` [변환(일반 치환)] FAIL 을 내는 판정 함수에서 요구 원장 근거, TO-BE 실측값 중 하나라도 비어 있는 채 FAIL 을 반환하는 분기를 검색

## UR-R16 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L229 `rule` [변환(용어표)] TO-BE 룰로 바뀐 동작은 오류로 판정하지 않고 같은 항목의 조치필요 행은 1행으로 묶음

## UR-R20 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L295 `rule` [변환(용어표)] CheckList 오류 행은 대상 항목명(컨트롤, 컬럼)과 요구 원장 ↔ TO-BE 값을 적고 같은 항목 중복 행은 1행으로 묶음

## UR-R21 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L313 `rule` [변환(용어표)] 메시지 관련 오류 행의 쉬운 설명에 요구 원장 validations.csv 메시지 ID, MESSAGE_DESC 와 TO-BE MESSAGE_ID, MESSAGE_DESC 를 나란히 적음

## UR-R23 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L341 `rule` [변환(용어표)] 저장 결과 메시지, 메시지, LABEL 오류 행의 쉬운 설명에 요구 원장 ↔ TO-BE 문구를 나열함

## UR-R33 (BASE-TPL)

- 상태: 초안(신규 대상 아님)
- 원문 위치 1곳

- L470 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R38 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L539 `rule` [변환(용어표)] TO-BE 룰과 TO-BE 개발 규칙은 MD 파일 1개에 모아 두고 검사기, 생성기, 다른 룰 문서는 그 파일을 참조함

## UR-R40 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L566 `rule` [변환(용어표)] 검사기는 요구 원장 ↔ TO-BE DB 데이터 차이로 생기는 조회 값 차이를 판정필요로 두고 조회 실패, 조회 불가만 오류로 판정함

## UR-R42 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L592 `rule` [변환(용어표)] 생성엔진과 검사엔진은 UI 디자인, 조회조건, 조회, 그리드 표기, CRUD, CASCADE, VALIDATION, EXPRESSION 항목을 각각 생성하고 판정함

## UR-R68 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L915 `rule` [변환(일반 치환)] VM 서버 메뉴는 대상 시스템(TO-BE, 요구 원장)별 중분류 아래에 두고 여러 단계를 차례로 실행하는 묶음 메뉴와 단계별 단독 메뉴를 함께 둠
- L918 `check` [변환(일반 치환)] menu-view.js 메뉴 트리에서 중분류 없이 대분류 바로 아래 TO-BE, 요구 원장 대상이 섞인 항목과 여러 기동 단계를 따로만 두고 묶음 실행 메뉴가 없는 묶음을 검색

## UR-R69 (BASE)

- 상태: 초안
- 원문 위치 3곳

- L926 `rule` [변환(용어표)] 동적 시험 시나리오는 요구 원천 문서 분기에서 조회용, 조회저장용, 권한별 조회저장용, Division별 조회저장용으로 도출하고 소스 분기마다 시나리오 1건 이상을 둠
- L928 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L929 `check` [변환(용어표)] 시나리오 생성 코드와 화면별 시나리오 파일에서 권한, Division 분기 시나리오가 0건인 화면 검색. 요구 원천 문서의 권한, Division 조건 분기 수와 시나리오 수 대조

## UR-R70 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L940 `rule` [변환(용어표)] 권한별 시험은 VM 이 보관한 사용자 명부에서 화면별로 필요한 권한의 계정을 골라 로그인해 수행함
- L942 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R71 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L951 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L953 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L954 `check` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R72 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L965 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L967 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L968 `check` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R73 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L976 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L978 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L979 `check` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R78 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L1034 `rule` [변환(용어표)] 차례로 실행해야 하는 여러 단계 메뉴는 메뉴 1개로 묶고, 그 메뉴를 실행하면 전체 과정을 끝까지 수행함
- L1036 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R79 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L1048 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1050 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1051 `check` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R84 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L1110 `rule` [변환(일반 치환)] CheckList 오류 행 설명은 간결한 오류명, 대상 위치(조회조건 항목 또는 탭, 그리드, 컬럼), 요구 원장 표기·동작, TO-BE 표기·동작, GAP 순서로 씀
- L1113 `check` [변환(일반 치환)] CheckList 설명 칸에서 '- 요구 원장', '- TO-BE', '- GAP' 줄이 빠진 행과 대상 위치 없이 오류명만 있는 행 검색

## UR-R95 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 2곳

- L1259 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1261 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R100 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L1320 `rule` [변환(용어표)] 사용자에게 주는 산출물(시험 Excel, CheckList)의 시트명, 열 이름은 일반 사용자가 아는 업무 용어(GAP 등)로 쓰고 내부 용어(요구 원장)를 쓰지 않음
- L1323 `check` [변환(용어표)] 생성기 소스와 생성된 xlsx 시트명, 머리글에서 '요구 원장' 검색

## UR-R120 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L1573 `rule` [변환(용어표)] 단계, 하위 단계 이름은 괄호 설명을 빼고 짧게 써서 진행 표시(N/M)가 잘리지 않게 함

## UR-R146 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 2곳

- L1910 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1912 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R150 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L1960 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1962 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1963 `check` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R178 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L2300 `rule` [변환(용어표)] 웹뷰에서 목록, 보조 패널처럼 본문 옆에 붙은 영역은 접기와 펴기 단추를 둠
- L2303 `check` [미해결] 웹뷰 HTML, CSS 에서 좌측 고정 폭 영역(width, flex-basis 지정 aside, .left, .side)을 찾아 접기 단추와 상태 토글 처리가 없는 곳을 셈

## UR-R194 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 1곳

- L2505 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R202 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L2607 `rule` [변환(용어표)] 흐름도를 단계별로 나눠 그리는 문서는 전체 흐름 1장을 앞에 둠

## UR-R203 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L2618 `rule` [변환(용어표)] PPT 흐름도 연결선은 도형 윤곽선과 도형 안을 지나지 않게 경로를 잡고 장표 상단 제목은 한 줄에 들어가게 영역 폭을 넓힘

## UR-R229 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L2946 `rule` [변환(용어표)] 산출물을 ZIP 으로 묶는 생성기는 ZIP 최상위 README.md 와 폴더마다 그 폴더 내용을 설명하는 README 를 함께 넣음
- L2948 `scope` [미해결] Doc/asisfacts_cmp/final_zip.py, Doc/asisfacts_cmp/readme/*.md, tools/AsisFacts/README.md, ZIP 을 만드는 다른 생성기(tools/CloudPkg, tools/Docs, tools/Harness 의 zipfile, Compress-Archive 사용 스크립트)

## UR-R241 (BASE-TPL)

- 상태: 초안
- 원문 위치 3곳

- L3092 `rule` [변환(용어표)] 검사 실행에 필요한 화면별 사실 파일은 수작업 1화면에 기대지 않고 요구 원천(문서, 위치)에서 생성기로 전 화면 만들고, 상세 시트 칸은 원문 진입 경로(그리드 더블클릭 ChangeSheet)로 들어간 뒤 측정함
- L3094 `scope` [변환(일반 치환)] tools/Harness/verify/sheet_nav_gen.py, tools/Harness/verify/run_verify.py, tools/E2E/lib/smoke-extra.ts, Doc/verify/<ID>/sheet_nav.json(요구 원장 에 CellDoubleClick 안 ChangeSheet 가 있는 모든 화면), Doc/verify/<I
- L3095 `check` [미해결] 요구 원천 문서(GSCM)에서 *CellDoubleClick 메서드 안 '.ChangeSheet(' 를 grep 해 화면 ID 목록을 만들고 Doc/verify/<ID>/sheet_nav.json 의 drill 유무와 대조함. Doc/verify/*/ 에서 생성기(_gen 표기) 없이 1화면에만 있는 사실 파일 종류를 찾음

## UR-R243 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3129 `rule` [변환(용어표)] 검사기는 편집 잠금 규칙을 루프 변수(for 반복 칸 번호, 컬럼 배열)로 지정한 칸도 반복 범위를 펼쳐 칸마다 해석하고 끝까지 해석하지 못한 칸은 미검증으로 둠
- L3131 `scope` [변환(용어표)] tools/Harness/verify/facts_lockrules.py, run_verify.py, judge.py, grid_absent_guard.py, 다른 facts_*.py 의 요구 원천(문서, 위치) 칸 지정 해석부

## UR-R249 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3208 `rule` [변환(용어표)] VMO 자가진단은 파싱, 분석, 개발, 보완, 시험, CheckList 단계마다 결함 탐지기를 두고 찾은 기능 보완은 승인 대상 5종이 아니면 자동 반영함
- L3210 `scope` [미해결] tools/VibeManager/orch-checkerscan.js(CheckList 판정 결함 S16), orch-selfcheck.js, 단계별 산출물(Doc/asisfacts, Doc/tobefacts, Doc/gen/<ID>, Doc/verify/<ID>), tools/Harness/harness.json

## UR-R250 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3219 `rule` [변환(용어표)] VMO 는 예정된 작업 모드 전환(UI MODE)에 맞춰 그 모드 실행 경로(UI 생성, UI 보완, 종료 전 게이트, 재판정)를 미리 점검하고 모자란 기능을 보완함
- L3221 `scope` [미해결] tools/Harness/new-screen.ps1, tools/Harness/hooks(check-asis-harness, harness-stop-gate), steps.json UI 생성, UI 보완 체인, tools/VibeManager/job-runner.js, chain-runner.js, orch-selfcheck.js

## UR-R263 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L3382 `rule` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L3384 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L3385 `check` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R264 (BASE)

- 상태: 초안
- 원문 위치 3곳

- L3396 `rule` [변환(용어표)] 요구 원장 ↔ TO-BE 실측은 탭, 시트 전환이 필요한 컨트롤을 원문 진입 경로대로 자동 전환한 뒤 측정하고 전환하지 못한 탭의 행은 미검증으로 둠
- L3398 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L3399 `check` [변환(일반 치환)] 요구 원장 facts 의 TabControl, ChangeSheet 대상 목록과 실측 기록의 탭별 측정 건수를 대조해 0건인 탭을 찾음. 측정 함수에서 탭 선택 호출 없이 셀을 읽는 경로를 찾음

## UR-R265 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3407 `rule` [변환(용어표)] 실측 시나리오는 조회조건 값이 팝업 선택 항목이면 팝업을 띄워 목록에서 값을 골라 넣고 칸에 값을 직접 넣지 않음
- L3409 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R266 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3418 `rule` [변환(용어표)] 원문 패턴을 해석하지 못해 보류로 남긴 대상은 생성기 패턴을 보완해 보류 0건으로 두고 끝까지 못 푼 대상은 이유와 함께 미검증으로 둠
- L3420 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R271 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L3483 `rule` [변환(용어표)] VMO 개선안은 사용자 승인 없이 자동 반영하고 저장소 밖, .claude/settings, 실행 hook 스크립트, 작업 모드 변경, DB MODE 의 FE·BE 와 요구 원천 문서만 예외로 둠

## UR-R277 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3549 `rule` [변환(용어표)] 오래 걸리는 측정 단계는 실행 내내 정한 간격으로 PC 부하(CPU, 여유 메모리, 프로세스 수와 메모리)를 표본으로 기록하고 끝에 요약을 남김
- L3551 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R280 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3585 `rule` [변환(용어표)] 이 화면 기록이 없어 차례로 도는 시험은 다른 화면 기록이나 나누기 전 기록으로 읽기 시험이라고 판단되면 쓰기 차단 보호 아래 동시에 먼저 돌리고, 끊기거나 통과하지 못한 시험은 차례 실행에서 다시 돌려 그 결과를 남김
- L3587 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R281 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3596 `rule` [변환(용어표)] 결과 파일을 쓰는 도구는 목록에 없는 옵션을 받으면 사용법만 찍고 끝내며(--help, -h 종료 코드 0, 그 밖 2) 스캔, 측정을 하지 않고 결과 파일을 덮어쓰지 않음
- L3598 `scope` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R284 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3632 `rule` [변환(용어표)] 도구 소스의 동작을 바꾸면 그 도구 README 에 적은 동작 설명과 파일:줄을 같은 작업에서 갱신함
- L3634 `scope` [미해결] tools/AsisFacts/README.md, tools 아래 README.md, .claude/hooks/README.md

## UR-R292 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L3726 `rule` [변환(용어표)] 화면 문서 생성기는 이미 있는 요구 원장 생성, 분석 결과와 사용자 매뉴얼에 쓴 UI 캡처를 입력으로 다시 쓰고 같은 자료를 새로 만들지 않음

## UR-R297 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3781 `rule` [변환(용어표)] UI 설계서, 분석서의 업무 이름, 단계 이름, 문서 제목, 파일 이름에 TO-BE 문구를 넣지 않음
- L3783 `scope` [변환(용어표)] tools/VibeManager/quick.json, steps.json, tools/Docs/ui_design.py. 같은 종류: VMW 의 다른 문서 업무 이름과 파일 이름. 요구 원장 ↔ TO-BE 비교 값 표기는 제외

## UR-R310 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3931 `rule` [변환(일반 치환)] 화면 대응표(화면 ID, 명칭, 요구 원장 ID)는 사내 메뉴의 ID, 명칭과 대조해 어긋나면 요구 원천(문서, 위치)과 캡처를 연결하기 전에 확인 목록에 올리고, 사용자가 정한 연결은 같은 작업에서 대응표와 그 표를 읽는 생성기, 화면 범위 규칙(vmw_screen_rules.csv)에 같이 적용함
- L3934 `check` [미해결] map_screen.csv 의 TO-BE ID, 명칭을 Doc/tobefacts/db/menu.csv 의 ID, 명칭과 비교해 다른 행을 뽑음. vmw_screen_rules.csv exclude ID 가 map_screen.csv 나 캡처 이름에 남아 있는지 봄. map_screen.csv 를 읽으면서 ui_design_split.csv 의 asis_id, capture_id 를 먼저 보지 않는 스크립트를 찾음

## UR-R316 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L3997 `rule` [변환(용어표)] 모든 화면 실행 앞에서 도는 공용 엔진 점검 시험은 기준 화면을 폴더 유무로 고르지 않고 필요한 생성 파일과 등록된 기대값이 있는 화면으로 고르며, 점검이 막히면 VMO 가 화면 사건과 별개로 검사 도구 결함으로 진단해 보완하고 막힌 화면을 다시 실행함
- L3999 `scope` [미해결] tools/Harness/test/t_*.js, tools/Harness/verify/engine_selfcheck.py 가 부르는 시험 전체, tools/Harness 의 Doc/gen/<ID>, Doc/asisfacts 폴더 유무로 대상 화면을 고르는 코드, tools/VibeManager 의 R1, R2 사건 조치 경로(orch-agent.js)와 o

## UR-R336 (BASE-TPL)

- 상태: 초안
- 원문 위치 3곳

- L4224 `rule` [변환(일반 치환)] 프로젝트 설정에서 요구 원장 는 선택 항목으로 두고 요구 원장 없는 프로젝트는 요구 원장 생성, 실측, 대조 단계를 메뉴, 체인, 게이트에서 빼고 실행함
- L4226 `scope` [미해결] steps.json, quick.json, chain-runner.js, job-runner.js, jobs.js, menu-view.js, tools/Harness 게이트(check-asis-harness, harness-stop-gate), CheckList 검사기 중 요구 원천(문서, 위치)을 필수로 읽는 단계
- L4227 `check` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## UR-R337 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L4235 `rule` [변환(일반 치환)] 요구 원장 없는 프로젝트 생성은 업무 분야와 규모(소규모, 중소기업, 엔터프라이즈)를 입력받아 DB 구조, 공통 코드, 권한, UI 구성을 그 값 기준으로 정하고, 설계 문서를 받는 방식과 AI 생성 방식을 고를 수 있게 함
