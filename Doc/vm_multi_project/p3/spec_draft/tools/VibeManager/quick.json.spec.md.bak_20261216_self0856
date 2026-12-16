# 요구 원장 판 초안: quick.json

- 원본: `tools/VibeManager/quick.json`
- 원본 sha256: `4d77cc8460994095738502edd1407cfb17a112182c7881f703eb5b40a1859409`
- 항목 12개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## Q003 (BASE-TPL)

- 상태: 초안
- 원문 위치 3곳

- L187 `desc` [변환(용어표)] 테스트: E2E 4종 포함, 요구 원장 ↔ TO-BE → CheckList·ActionItemList
- L192 `desc_en` [변환(용어표)] Test: E2E smoke·crud·auth·authcrud, 요구 원장 ↔ TO-BE → CheckList, fix list
- L208 `steps[0].desc` [변환(용어표)] E2E 4종 포함, 요구 원장 ↔ TO-BE → 판정, AI 판정 검토 → 미검증 분류, 자동 재측정, 권장안 적용

## Q004 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L336 `desc` [변환(판정 기준 교체)] 지난 실행 뒤 바뀐 소스 범위만 → CheckList·ActionItemList. 판정 기준 = 요구 원장 대비 + TO-BE 룰(플랜 3.8.2 단계 6)

## Q006 (BASE-TPL)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L557 `steps[0].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L558 `steps[0].desc` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L561 `steps[0].ifMissing[0]` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## Q008 (BASE-TPL)

- 상태: 초안
- 원문 위치 9곳

- L650 `hint` [변환(용어표)] 화면 ID 하나로 문서를 끝까지: 생성 절차는 거치지 않는다(이 PC·다른 PC 에서 이미 만든 UI 도 그대로 문서화). 요구 원장 생성(없을 때만) → 문서 사전 준비(TO-BE 파싱·TO-BE 메타를 소스보다 오래됐으면 다시) → 분석서·설계서·테스트 MD(Agent) → 요구 원장(없을 때만) → Excel(화면설계서·UI분석서·TestCases4·요구 원장, Doc/화면설계서, Doc/화면분석서, Doc/단위테스트, 버전 +1)
- L654 `steps[0].title` [변환(용어표)] 요구 원장 생성
- L657 `steps[0].ifMissing[0]` [미해결] ${root}/Doc/asisfacts/screens/${id}/${id}_summary.md
- L661 `steps[0].verify.file` [미해결] ${root}/Doc/asisfacts/screens/${id}/${id}_summary.md
- L666 `steps[1].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L667 `steps[1].desc` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L670 `steps[1].ifMissing[0]` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L685 `steps[4].title` [변환(용어표)] 요구 원장 갱신
- L698 `steps[5].desc` [변환(용어표)] 설계서·분석서·테스트·요구 원장

## Q025 (BASE-TPL)

- 상태: 초안
- 원문 위치 19곳

- L1427 `desc_en` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1433 `outputs[0]` [미해결] Doc/asisfacts/screens/${id}/${id}_summary.md
- L1445 `hint` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1446 `confirm` [변환(용어표)] 화면 ID 하나로 파싱 → 문서(MD) → 새 화면 pipeline 7단계(골격·등록SQL·PKG·FE수선·PKG이식·E2E스펙·요구 원장) → CheckList(E2E 포함) → 오류분 자동 보완(Claude, fixlist 조치 필요 행) → CheckList 재판정(조치 필요가 남으면 보완·재판정 반복, 최대 2회) → 문서 Excel 을 순서대로 실행합니다. 실패 단계에서 중단, FULLRUN.md 기록.
- L1450 `steps[0].title` [변환(용어표)] 요구 원장 생성·분석
- L1454 `steps[0].verify.file` [미해결] ${root}/Doc/asisfacts/screens/${id}/${id}_summary.md
- L1459 `steps[1].title` [변환(일반 치환)] 요구 원장 실행 환경 점검
- L1469 `steps[3].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1474 `steps[3].okNote` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1485 `steps[5].desc` [변환(일반 치환)] 생성 입력 구비 여부 실측: 요구 원장 사실·SP 원문·컬럼 메타·분석 문서·사내 DB
- L1564 `steps[12].title` [변환(용어표)] 새 화면 7/8 요구 원장 갱신
- L1597 `steps[15].desc` [변환(용어표)] 생성 후: 요구 원장 ↔ TO-BE → CheckList·ActionItemList, 다음 자동 보완이 조치 필요 항목을 일괄 보완
- L1608 `steps[17].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1609 `steps[17].desc` [변환(일반 치환)] TO-BE 조건을 요구 원장 화면에 넣어 재측정, 생성 화면 CheckList 뒤
- L1617 `steps[18].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1621 `steps[18].ifExists[0]` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1626 `steps[19].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1630 `steps[19].ifExists[0]` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1637 `steps[20].desc` [변환(일반 치환)] Claude, 게이트·CheckList·요구 원장·요구 원장 원문 기준, 찾아서 끝까지

## Q026 (BASE-TPL)

- 상태: 초안
- 원문 위치 21곳

- L1681 `label` [변환(용어표)] 🧩 새 화면 (from 요구 원장) → 개발부터 테스트까지
- L1683 `label_en` [변환(용어표)] 🧩 New Screen (from 요구 원장) → build through test
- L1685 `chainId` [미해결] new-asis-full
- L1689 `outputs[0]` [미해결] Doc/asisfacts/screens/${id}/${id}_summary.md
- L1701 `hint` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1702 `confirm` [변환(용어표)] 파싱·요구 원장 생성을 제외하고 새 화면 pipeline 7단계 → CheckList(E2E 포함) → 오류분 자동 보완(Claude) → CheckList 재판정(조치 필요가 남으면 보완·재판정 반복, 최대 2회) → 문서 Excel 을 순서대로 실행합니다.
- L1706 `steps[0].title` [변환(용어표)] 요구 원장 생성·분석
- L1710 `steps[0].verify.file` [미해결] ${root}/Doc/asisfacts/screens/${id}/${id}_summary.md
- L1715 `steps[1].title` [변환(일반 치환)] 요구 원장 실행 환경 점검
- L1725 `steps[3].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1730 `steps[3].okNote` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1736 `steps[4].desc` [변환(일반 치환)] 생성 입력 구비 여부 실측: 요구 원장 사실·SP 원문·컬럼 메타·분석 문서·사내 DB
- L1815 `steps[11].title` [변환(용어표)] 새 화면 7/8 요구 원장 갱신
- L1848 `steps[14].desc` [변환(용어표)] 생성 후: 요구 원장 ↔ TO-BE → CheckList·ActionItemList, 다음 자동 보완이 조치 필요 항목을 일괄 보완
- L1859 `steps[16].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1860 `steps[16].desc` [변환(일반 치환)] TO-BE 조건을 요구 원장 화면에 넣어 재측정, 생성 화면 CheckList 뒤
- L1868 `steps[17].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1872 `steps[17].ifExists[0]` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1877 `steps[18].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1881 `steps[18].ifExists[0]` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L1888 `steps[19].desc` [변환(일반 치환)] Claude, 게이트·CheckList·요구 원장·요구 원장 원문 기준, 찾아서 끝까지

## Q037 (BASE-TPL)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L2357 `steps[0].title` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L2358 `steps[0].desc` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L2361 `steps[0].ifMissing[0]` [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)

## Q051 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L2582 `label` [변환(용어표)] 📋 요구 원장

## Q055 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L2607 `label` [변환(용어표)] 🧾 요구 원장 검증 커버리지 (전 화면)
- L2610 `hint` [미해결] v2: 요구 원장 전 행(FE __asis-mapping__ + 요구 원장 액션 진입점·전 문장)이 검증 대상. 검증완료·FAIL·미구현·미검증(NOT_RUN 미실행, NOPATH 실행 경로 없음, TODO 검사기 미구현), 검사별 TODO/NOPATH = 검증 엔진 구현 우선순위, FE 요구 원장 없음, 시노님/권한. 화면별 = Doc/verify/<ID>/mapping_trace.md, work_ledger.md(작업 원장, PASS 외 전부 할 일 W1~W9). 갱신: python tools/Harness/verify/trace_all.py (UI CheckList은 화면 단위 자동, @trace 포함)

## Q057 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L2621 `label` [미해결] 📂 산출물 폴더 (Doc/asisfacts)
- L2624 `label_en` [미해결] 📂 Output Folder (Doc/asisfacts)

## Q074 (BASE-TPL)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L2840 `label` [대상 아님] 신규 프로젝트 대상 아님. AS-IS DB 조회 메뉴 숨김(플랜 3.8.3)
- L2842 `path` [대상 아님] 신규 프로젝트 대상 아님. AS-IS DB 조회 메뉴 숨김(플랜 3.8.3)
- L2843 `label_en` [대상 아님] 신규 프로젝트 대상 아님. AS-IS DB 조회 메뉴 숨김(플랜 3.8.3)

## Q075 (BASE-TPL)

- 상태: 초안
- 원문 위치 3곳

- L2846 `label` [미해결] 🗄️ 요구 원장 (asisfacts.json)
- L2848 `path` [미해결] ${root}\tools\AsisFacts\asisfacts.json
- L2849 `label_en` [미해결] 🗄️ spec ledger (asisfacts.json)
