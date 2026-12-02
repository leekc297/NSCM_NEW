# 작업 원장 — SSP0005 · 2026-12-02 00:18

> 검사 인스턴스 429건 중 PASS·NA 342건 외 **87건 전부가 할 일**이다(판정과 별도 대기열 없음). 0건이 될 때까지 화면 미완료(VC1·G11).
> 보완 범위 repairScope = **DB_ONLY** — FE 항목은 이번 범위 밖(DB_ONLY). 이 원장은 코드를 고치지 않는다.

| 유형 | 할 일 | 건수 | 완료 조건 |
|---|---|---|---|
| W3 | 동작 수정 | 5 | 재판정 PASS |
| W5 | 검사기 연결 | 1 | 원장 항목/엔진 연결 → 실행 PASS |
| W7 | 기대값 확정 | 23 | 기대 확정 → PASS/FAIL |
| W9 | 도구 오류 | 58 | 원인 해소 → 재판정 |

- 담당: 하네스·환경 58 · 사람 판정 / AS-IS 원문 확인 → 재판정 23 · FE 2 · DB 객체 2 · 화면 FE 1 · 하네스 1
- **구현 의심**(검사기 없음/경로 없음인데 TO-BE 흔적도 없음): 0건 — 검증 전에 구현 여부부터 확인

## 검사별 할 일 분포

| 검사 | 층 | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | 검사 방법 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A1 | GEN |  |  |  |  |  |  | 17 |  |  | 같은 조건으로 AS-IS SP 논리를 TO-BE 데이터에 적용한 행수·키 집합과 비교 |
| G1 | GEN |  |  |  |  |  |  |  |  | 14 | 조회조건 값 변경 → 조회 인자·결과 반영 |
| X-ROW | GEN |  |  | 1 |  |  |  |  |  | 10 | 대조표 행이 서술한 동작을 화면에서 재현 |
| E3 | EDIT |  |  |  |  |  |  |  |  | 9 | 필수 입력 검증 |
| E4 | EDIT |  |  | 2 |  |  |  |  |  | 5 | 업무 검증·메시지 발생 조건(조건부 필수·중복·관계) |
| C3 | CASCADE |  |  |  |  |  |  |  |  | 5 | 연쇄 자동 채움 |
| B3 | COMBO |  |  |  |  | 1 |  |  |  | 3 | 콤보 후보 정렬 = AS-IS |
| DB-SYN | DB |  |  |  |  |  |  |  |  | 4 | BE 계정 시노님·권한·대상 객체 |
| A6 | GEN |  |  |  |  |  |  | 3 |  |  | 결과 행 정렬 순서 — AS-IS 정렬 방식(SQL ORDER BY / 그리드·코드 정렬) 그대로 · 분기별 키 순서 동일 · |
| X-REASON | DESIGN |  |  | 2 |  |  |  |  |  |  | 제외·해당없음 사유·근거(룰·지시·원문·이동 위치) 존재 — 근거 없으면 사람 확인 |
| X-LOC | GEN |  |  |  |  |  |  | 2 |  |  | 대조표 상태 구현 행의 구현 위치(파일:라인)가 TO-BE 소스에 실존 |
| SC1 | DESIGN |  |  |  |  |  |  | 1 |  |  | 조회조건 순서 = 기준표 |
| J2 | AUTH |  |  |  |  |  |  |  |  | 1 | 권한별 버튼·기능 |
| K4 | COMMON |  |  |  |  |  |  |  |  | 1 | 버튼 구성·조건별 노출 |
| F1 | CRUD |  |  |  |  |  |  |  |  | 1 | 저장 후 DB 반영(마커 행) |
| F2 | CRUD |  |  |  |  |  |  |  |  | 1 | 1회 저장(변경 감지) |
| F3 | CRUD |  |  |  |  |  |  |  |  | 1 | 붙여넣기 경로 → 값·검증·연쇄·저장 |
| F6 | CRUD |  |  |  |  |  |  |  |  | 1 | 저장 후 값 보존 |
| H4 | DESIGN |  |  |  |  |  |  |  |  | 1 | 레이아웃·스크롤·크기 |
| A10 | GEN |  |  |  |  |  |  |  |  | 1 | 조회 전 그리드 초기 상태(빈 그리드·헤더) = AS-IS |

## W3 동작 수정 (5)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SSP0005-0001 | X-REASON | G09 | FE(repairScope=DB_ONLY — 이번 범위 밖) | X-REASON FAIL 수정 — G09: [대조표 근거 없음] 요소 '`SwitchLock`(EditButton)' 제외 사유 '' 에 룰·지시·AS-IS 원문·이동 위치 근거 없음 · 권장 조치: AS-IS 동작 구현, 미이식이  |  | 1 (G09) |
| WK-SSP0005-0002 | X-REASON | G12 | FE(repairScope=DB_ONLY — 이번 범위 밖) | X-REASON FAIL 수정 — G12: [대조표 근거 없음] 요소 '`LockColumn(0, max, true)`(조회 직후 전열 잠금)' 제외 사유 '' 에 룰·지시·AS-IS 원문·이동 위치 근거 없음 · 권장 조치: AS- |  | 1 (G12) |
| WK-SSP0005-0003 | E4 | MSG00135 | DB 객체(PKG/SP)(적용 예정) | E4 FAIL 수정 — MSG00135: 원장 V-6f1aea63 ASIS / 실측[T-57fe96b8]: MSG00135(조회 전 가드) · 조회 전 'Bulk Update' 클릭 → 알림 없음 · 모달 열림 (FX-SSP0005- |  | 2 (V04 ACT:SSP0005_ShipmentWorkingDay.BtnIn) |
| WK-SSP0005-0004 | E4 | MSG00135 | DB 객체(PKG/SP)(적용 예정) | E4 FAIL 수정 — MSG00135: 원장 V-6f1aea63 (FX-SSP0005-022) |  | 1 (ACT:SSP0005_ShipmentWorkingDay.BtnInput_) |
| WK-SSP0005-0005 | X-ROW | SSP0005_ShipmentWorkingDay.BtnInput_Clic | 화면 FE(범위 밖(가이드만)) | X-ROW FAIL 수정 — SSP0005_ShipmentWorkingDay.BtnInput_Click: 진입점 집계 13검사 — ERROR:7 · NA:3 · FAIL:2 · PASS:1 (FX-SSP0005-023) |  | 5 (ACT:SSP0005_ShipmentWorkingDay.BtnInput_) |

## W5 검사기 연결 (1)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SSP0005-0006 | B3 | cboDayWeek / Day of the week / Day Week | 하네스(ledger.py 원장 항목 생성 또는 @trace 확장) | 검사기 연결 B3(combo_oracle order_check — AS-IS ORDER B) → 대상 COND cboDayWeek / Day of the week / Day Week | 있음(FE 소스) | 1 (C16) |

## W7 기대값 확정 (23)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SSP0005-0007 | SC1 | SSP0005 화면 | 사람 판정 / AS-IS 원문 확인 → 재판정 | SC1 기대값 확정 — SSP0005 화면: 원장 V-d0e01e7d RULE_SCREEN / 원장 V-d77fd8e5 CONFIRMED / E2E smoke cond order / 게이트 SC2 기준표가 BUTTON_AREA(조회조 |  | 4 (C09 C12 B04 Δ6) |
| WK-SSP0005-0008 | A1 | A02 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — A02: 행 집계 — 대조표 A02 '필수값 검증 2건 cs:377·456' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음(P_SSP00 |  | 1 (A02) |
| WK-SSP0005-0009 | A1 | A04 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — A04: 행 집계 — 대조표 A04 'Division 권한 게이트 cs:161-162' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음(P |  | 1 (A04) |
| WK-SSP0005-0010 | A1 | A15 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — A15: 행 집계 — 대조표 A15 '`GetDayOfWeek` = dsSpdTitle 역조회 cs:824-830' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET  |  | 1 (A15) |
| WK-SSP0005-0011 | A1 | B03 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — B03: 행 집계 — 대조표 B03 '`Data.Common(Data.Type.LookupCommon, false, "WEEK_' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0 |  | 1 (B03) |
| WK-SSP0005-0012 | A1 | B04 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — B04: 행 집계 — 대조표 B04 '`Data.Common(YesOrNo)` cs:48' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음 |  | 1 (B04) |
| WK-SSP0005-0013 | A1 | C09 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — C09: 행 집계 — 대조표 C09 '`layoutControlItem10`(TextVisible=false)' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET —  |  | 1 (C09) |
| WK-SSP0005-0014 | A1 | C12 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — C12: 행 집계 — 대조표 C12 '`btnInput`' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음(P_SSP0005_GET — 팝 |  | 1 (C12) |
| WK-SSP0005-0015 | A1 | D01 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — D01: 행 집계 — 대조표 D01 '`Columns.Get(0).Visible == false`' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케 |  | 1 (D01) |
| WK-SSP0005-0016 | A1 | G13 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — G13: 행 집계 — 대조표 G13 '`SmartColMerge`(조회 후)' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음(P_SSP0 |  | 1 (G13) |
| WK-SSP0005-0017 | A1 | P01 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — P01: 행 집계 — 대조표 P01 '`FindButton` cs:330' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음(P_SSP000 |  | 1 (P01) |
| WK-SSP0005-0018 | A1 | P_SSP0005_GET | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — P_SSP0005_GET: 골든 비교 케이스 없음(P_SSP0005_GET — 팝업·보조 SP 는 golden_cases.csv 에 FE 실전송 파라미터로 케이스 추가 필요) |  | 1 (S01) |
| WK-SSP0005-0019 | A1 | U01 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — U01: 행 집계 — 대조표 U01 '`ProgressForm`(FindData_Main) cs:372' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비 |  | 1 (U01) |
| WK-SSP0005-0020 | A1 | V04 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — V04: 행 집계 — 대조표 V04 '`MSG00135` 편집모드 아님' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음(P_SSP0005 |  | 1 (V04) |
| WK-SSP0005-0021 | A1 | Δ1 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — Δ1: 행 집계 — 대조표 Δ1 '`Period*` 빈값 조회 **차단**' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음(P_SSP00 |  | 1 (Δ1) |
| WK-SSP0005-0022 | A1 | Δ11 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — Δ11: 행 집계 — 대조표 Δ11 '붙여넣기(`pastingCell`)에도 편집 게이트(gap-resolve iter-1 신설' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0 |  | 1 (Δ11) |
| WK-SSP0005-0023 | A1 | Δ6 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — Δ6: 행 집계 — 대조표 Δ6 '빈 `D_` 셀 변경건 전송 제외' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET — 골든 비교 케이스 없음(P_SSP0005_G |  | 1 (Δ6) |
| WK-SSP0005-0024 | A1 | Δ9 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — Δ9: 행 집계 — 대조표 Δ9 '`Company` 빈값 조회 **차단**(gap-resolve iter-1 신설)' 의 A1 4요소: PASS:3 · REVIEW:1 · FAIL 요소: P_SSP0005_GET |  | 1 (Δ9) |
| WK-SSP0005-0025 | A6 | B03 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A6 기대값 확정 — B03: 행 집계 — 대조표 B03 '`Data.Common(Data.Type.LookupCommon, false, "WEEK_' 의 A6 4요소: PASS:2 · REVIEW:1 · NA:1 · FAIL 요소: |  | 1 (B03) |
| WK-SSP0005-0026 | A6 | P_SSP0005_GET | 사람 판정 / AS-IS 원문 확인 → 재판정 | A6 기대값 확정 — P_SSP0005_GET: 정렬대조 REVIEW TO-BE 전용 SP — AS-IS 경로 SP 집합(화면·팝업 원문 4종)에 SSP0005 |  | 1 (S01) |
| WK-SSP0005-0027 | A6 | U01 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A6 기대값 확정 — U01: 행 집계 — 대조표 U01 '`ProgressForm`(FindData_Main) cs:372' 의 A6 4요소: PASS:2 · REVIEW:1 · NA:1 · FAIL 요소: P_SSP0005_GET |  | 1 (U01) |
| WK-SSP0005-0028 | X-LOC | Δ2 | 사람 판정 / AS-IS 원문 확인 → 재판정 | X-LOC 기대값 확정 — Δ2: 이 표에 구현 위치 열이 없고 행에도 파일 참조 없음 — 구현 위치 기입(대조표 서술 보강) 필요 |  | 1 (Δ2) |
| WK-SSP0005-0029 | X-LOC | — | 사람 판정 / AS-IS 원문 확인 → 재판정 | X-LOC 기대값 확정 — —: 이 표에 구현 위치 열이 없고 행에도 파일 참조 없음 — 구현 위치 기입(대조표 서술 보강) 필요 (행의 식별자 filterCalls, DBUtils, RowFilter 를 화면 소스·프로시저 목록에서 |  | 1 (—) |

## W9 도구 오류 (58)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SSP0005-0030 | J2 | SSP0005 화면 | 하네스·환경 | J2 도구 오류 — 원장 V-f885dd85 RULE_SCREEN / 원장 V-85cb4be1 DEFECT / 원장 V-42616e24 GENERAL / 원장 V-5d5f56c6 GENERAL / 원장 V-83fd2b9b GENERA |  | 96 (C09 C12 V01 V02 V04 S02 B04 D01 G13 P01 ) |
| WK-SSP0005-0031 | C3 | P_FIRST_ROW | 하네스·환경 | C3 도구 오류 — 실측[T-94eb5239]: P_FIRST_ROW 연쇄 원천 컬럼 해석 불가 — AS-IS SaveData_Main:514 saveDS.Tables[0].Rows[0][DefColumns.P_FIRST_ROW] = |  | 1 (ACT:SSP0005_ShipmentWorkingDay.SaveData_) |
| WK-SSP0005-0032 | C3 | P_LAST_ROW | 하네스·환경 | C3 도구 오류 — 실측[T-542b856c]: P_LAST_ROW 연쇄 원천 컬럼 해석 불가 — AS-IS SaveData_Main:515 saveDS.Tables[0].Rows[iCount-1][DefColumns.P_LAST_R |  | 1 (ACT:SSP0005_ShipmentWorkingDay.SaveData_) |
| WK-SSP0005-0033 | C3 | SSP0005_ShipmentWorkingDay.CboDayWeek_Se | 하네스·환경 | C3 도구 오류 — 진입점 집계 — 대조표 SSP0005_ShipmentWorkingDay.CboDayWeek_SelectedIndexChanged 의 C3 5요소: NA:3 · ERROR:2 |  | 5 (ACT:SSP0005_ShipmentWorkingDay.CboDayWee) |
| WK-SSP0005-0034 | C3 | SSP0005_ShipmentWorkingDay.SpdMain_Chang | 하네스·환경 | C3 도구 오류 — 진입점 집계 — 대조표 SSP0005_ShipmentWorkingDay.SpdMain_Changed 의 C3 5요소: NA:3 · ERROR:2 |  | 12 (ACT:SSP0005_ShipmentWorkingDay.SpdMain_C) |
| WK-SSP0005-0035 | C3 | Δ11 | 하네스·환경 | C3 도구 오류 — 행 집계 — 대조표 Δ11 '붙여넣기(`pastingCell`)에도 편집 게이트(gap-resolve iter-1 신설' 의 C3 5요소: NA:3 · ERROR:2 |  | 1 (Δ11) |
| WK-SSP0005-0036 | B3 | B03 | 하네스·환경 | B3 도구 오류 — 행 집계 — 대조표 B03 '`Data.Common(Data.Type.LookupCommon, false, "WEEK_' 의 B3 6요소: NA:4 · NOPATH:1 · PASS:1 (미실행 요소가 남아 판정필요 |  | 1 (B03) |
| WK-SSP0005-0037 | B3 | B04 | 하네스·환경 | B3 도구 오류 — 행 집계 — 대조표 B04 '`Data.Common(YesOrNo)` cs:48' 의 B3 6요소: NA:4 · NOPATH:1 · PASS:1 (미실행 요소가 남아 판정필요) |  | 1 (B04) |
| WK-SSP0005-0038 | B3 | SSP0005_ShipmentWorkingDay.GetDayRange | 하네스·환경 | B3 도구 오류 — 진입점 집계 — 대조표 SSP0005_ShipmentWorkingDay.GetDayRange 의 B3 6요소: NA:4 · NOPATH:1 · PASS:1 (미실행 요소가 남아 판정필요) |  | 5 (ACT:SSP0005_ShipmentWorkingDay.GetDayRan) |
| WK-SSP0005-0039 | K4 | SSP0005 화면 | 하네스·환경 | K4 도구 오류 — 원장 V-99eb0d71 GENERAL / 원장 V-d8d564f4 GENERAL / 원장 V-e8f6c900 GENERAL / 원장 V-6df5c22d GENERAL / 원장 V-ceca4b3b GENERAL / |  | 68 (ACT:SSP0005_ShipmentWorkingDay.BtnInput_) |
| WK-SSP0005-0040 | F1 | SSP0005 화면 | 하네스·환경 | F1 도구 오류 — 원장 V-45ceb78a RULE_SCREEN / 원장 V-657eef0e RULE_SCREEN / 원장 V-f8bcc179 RULE_SCREEN / 원장 V-e4f681b2 RULE_SCREEN / 원장 V-f7 |  | 98 (V01 V02 S02 P03 P05 U02 A01 A02 A14 Δ3 Δ) |
| WK-SSP0005-0041 | F2 | SSP0005 화면 | 하네스·환경 | F2 도구 오류 — 원장 V-5c9fabe3 RULE_SCREEN / 원장 V-75c9d6f8 RULE_SCREEN / 원장 V-25b2fb7e GENERAL / 원장 V-056a94d1 GENERAL / 원장 V-b006a500 G |  | 95 (V01 V02 S02 P05 A01 A02 A14 Δ3 Δ4 ACT:SS) |
| WK-SSP0005-0042 | F3 | SSP0005 화면 | 하네스·환경 | F3 도구 오류 — 원장 V-af14b50c RULE_SCREEN / 원장 V-6ac126ba RULE_SCREEN / 원장 V-a9a43704 GENERAL / 원장 V-7e36c00e GENERAL / 원장 V-5f46d3dc G |  | 1 (Δ11) |
| WK-SSP0005-0043 | F6 | SSP0005 화면 | 하네스·환경 | F6 도구 오류 — 원장 V-2bc6b855 RULE_SCREEN / 원장 V-81b4003b RULE_SCREEN / 원장 V-400f4037 RULE_SCREEN / 원장 V-2c074ac3 RULE_SCREEN / 원장 V-a1 |  | 87 (U02 ACT:SSP0005_ShipmentWorkingDay.SaveB) |
| WK-SSP0005-0044 | DB-SYN | B03 | 하네스·환경 | DB-SYN 도구 오류 — 행 집계 — 대조표 B03 '`Data.Common(Data.Type.LookupCommon, false, "WEEK_' 의 DB-SYN 5요소: PASS:4 · ERROR:1 |  | 1 (B03) |
| WK-SSP0005-0045 | DB-SYN | SSP0005_SAVE_SHIPMENT_WORKING_DAY_ROW | 하네스·환경 | DB-SYN 도구 오류 — 실측[T-6f1c508f]: 검사기(syn_check.py·fixture dberr)는 있으나 이 대상(SP)을 실행하는 경로 없음 — 검증 엔진 연결 필요(@trace 또는 ledger.py 항목 생성)  |  | 1 (ACT:SSP0005_ShipmentWorkingDay.SaveData_) |
| WK-SSP0005-0046 | DB-SYN | U01 | 하네스·환경 | DB-SYN 도구 오류 — 행 집계 — 대조표 U01 '`ProgressForm`(FindData_Main) cs:372' 의 DB-SYN 5요소: PASS:4 · ERROR:1 |  | 1 (U01) |
| WK-SSP0005-0047 | DB-SYN | U02 | 하네스·환경 | DB-SYN 도구 오류 — 행 집계 — 대조표 U02 '`ProgressForm`(SaveData_Main) cs:438' 의 DB-SYN 5요소: PASS:4 · ERROR:1 |  | 1 (U02) |
| WK-SSP0005-0048 | H4 | SSP0005 화면 | 하네스·환경 | H4 도구 오류 — 원장 V-909c64fd RULE_SCREEN / 원장 V-0a997734 RULE_SCREEN / 원장 V-edb955cc RULE_SCREEN / 원장 V-f2bd7c17 RULE_SCREEN / 원장 V-49 |  | 7 (E05 G08 P10 ACT:SSP0005_ShipmentWorkingD) |
| WK-SSP0005-0049 | E3 | A02 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 A02 '필수값 검증 2건 cs:377·456' 의 E3 2요소: NA:1 · ERROR:1 |  | 1 (A02) |
| WK-SSP0005-0050 | E3 | DataUtil.checkRequiredOfSpread | 하네스·환경 | E3 도구 오류 — 원장 V-054016a3 |  | 2 (ACT:SSP0005_ShipmentWorkingDay.SaveData_) |
| WK-SSP0005-0051 | E3 | P05 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 P05 '`SaveButton` cs:360' 의 E3 2요소: NA:1 · ERROR:1 |  | 1 (P05) |
| WK-SSP0005-0052 | E3 | V01 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 V01 '`MSG00004` 저장 성공' 의 E3 2요소: NA:1 · ERROR:1 |  | 1 (V01) |
| WK-SSP0005-0053 | E3 | V02 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 V02 '`GMessageBoxForException`(`iCount>0` 내부)' 의 E3 2요소: NA:1 · ERROR:1 |  | 1 (V02) |
| WK-SSP0005-0054 | E3 | V03 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 V03 '`GMessageBoxForException`(outer catch)' 의 E3 2요소: NA:1 · ERROR:1 |  | 1 (V03) |
| WK-SSP0005-0055 | E3 | V04 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 V04 '`MSG00135` 편집모드 아님' 의 E3 2요소: NA:1 · ERROR:1 |  | 1 (V04) |
| WK-SSP0005-0056 | E3 | V05 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 V05 '`MSG00093` `{0}` 선택' 의 E3 2요소: NA:1 · ERROR:1 |  | 1 (V05) |
| WK-SSP0005-0057 | E3 | V06 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 V06 '`MSG00134` 날짜 선택 후 입력' 의 E3 2요소: NA:1 · ERROR:1 |  | 1 (V06) |
| WK-SSP0005-0058 | E4 | MSG00093 | 하네스·환경 | E4 도구 오류 — 원장 V-23e055de ASIS / 실측[T-f5e2b116]: MSG00093 — BtnInput_Click 경로 메시지(저장 전 검증 아님 · Save 진입점에서 닿지 않음) — 해당 동작 시나리오(BtnIn |  | 2 (V05 ACT:SSP0005_ShipmentWorkingDay.BtnIn) |
| WK-SSP0005-0059 | E4 | MSG00093 | 하네스·환경 | E4 도구 오류 — 원장 V-23e055de / 실측[T-c61b1188]: MSG00093 — BtnInput_Click 경로 메시지(저장 전 검증 아님 · Save 진입점에서 닿지 않음) — 해당 동작 시나리오(BtnInput_C |  | 1 (ACT:SSP0005_ShipmentWorkingDay.BtnInput_) |
| WK-SSP0005-0060 | E4 | MSG00134 | 하네스·환경 | E4 도구 오류 — 원장 V-21c0cf89 ASIS / 실측[T-59de933f]: MSG00134 — BtnInput_Click 경로 메시지(저장 전 검증 아님 · Save 진입점에서 닿지 않음) — 해당 동작 시나리오(BtnIn |  | 3 (V06 Δ8 ACT:SSP0005_ShipmentWorkingDay.Bt) |
| WK-SSP0005-0061 | E4 | MSG00134 | 하네스·환경 | E4 도구 오류 — 원장 V-21c0cf89 / 실측[T-f6d2008f]: MSG00134 — BtnInput_Click 경로 메시지(저장 전 검증 아님 · Save 진입점에서 닿지 않음) — 해당 동작 시나리오(BtnInput_C |  | 1 (ACT:SSP0005_ShipmentWorkingDay.BtnInput_) |
| WK-SSP0005-0062 | E4 | cboInputValue / Input Value | 하네스·환경 | E4 도구 오류 — 실측[T-bc60d5c7]: MSG00093 — BtnInput_Click 경로 메시지(저장 전 검증 아님 · Save 진입점에서 닿지 않음) — 해당 동작 시나리오(BtnInput_Click)에서 판정 → 기계  |  | 2 (D03 ACT:SSP0005_ShipmentWorkingDay.BtnIn) |
| WK-SSP0005-0063 | A10 | SSP0005 화면 | 하네스·환경 | A10 도구 오류 — 원장 V-494abd53 RULE_SCREEN / 원장 V-da97d1f8 GENERAL / 실측[T-b297258d]: 화면 진입 직후(조회 전) 그리드 0행 · 진입 시 호출 Shipment Working D |  | 69 (ACT:SSP0005_ShipmentWorkingDay.Form_Load) |
| WK-SSP0005-0064 | G1 | A02 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 A02 '필수값 검증 2건 cs:377·456' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (A02) |
| WK-SSP0005-0065 | G1 | A04 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 A04 'Division 권한 게이트 cs:161-162' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (A04) |
| WK-SSP0005-0066 | G1 | A15 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 A15 '`GetDayOfWeek` = dsSpdTitle 역조회 cs:824-830' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (A15) |
| WK-SSP0005-0067 | G1 | B04 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 B04 '`Data.Common(YesOrNo)` cs:48' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (B04) |
| WK-SSP0005-0068 | G1 | C09 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 C09 '`layoutControlItem10`(TextVisible=false)' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (C09) |
| WK-SSP0005-0069 | G1 | C12 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 C12 '`btnInput`' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (C12) |
| WK-SSP0005-0070 | G1 | D01 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 D01 '`Columns.Get(0).Visible == false`' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (D01) |
| WK-SSP0005-0071 | G1 | G13 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 G13 '`SmartColMerge`(조회 후)' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (G13) |
| WK-SSP0005-0072 | G1 | P01 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 P01 '`FindButton` cs:330' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (P01) |
| WK-SSP0005-0073 | G1 | V04 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 V04 '`MSG00135` 편집모드 아님' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (V04) |
| WK-SSP0005-0074 | G1 | drpPeriod / Period / From / To / 기간 | 하네스·환경 | G1 도구 오류 — 원장 V-0ac85697 SEARCH / E2E smoke cond period |  | 3 (ACT:SSP0005_ShipmentWorkingDay.FindData_) |
| WK-SSP0005-0075 | G1 | Δ1 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 Δ1 '`Period*` 빈값 조회 **차단**' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (Δ1) |
| WK-SSP0005-0076 | G1 | Δ11 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 Δ11 '붙여넣기(`pastingCell`)에도 편집 게이트(gap-resolve iter-1 신설' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (Δ11) |
| WK-SSP0005-0077 | G1 | Δ6 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 Δ6 '빈 `D_` 셀 변경건 전송 제외' 의 G1 3요소: PASS:2 · ERROR:1 |  | 1 (Δ6) |
| WK-SSP0005-0078 | X-ROW | SSP0005_ShipmentWorkingDay.CboDayWeek_Se | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 3검사 — NA:2 · ERROR:1 |  | 1 (ACT:SSP0005_ShipmentWorkingDay.CboDayWee) |
| WK-SSP0005-0079 | X-ROW | SSP0005_ShipmentWorkingDay.FindData_Main | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 14검사 — PASS:11 · NA:2 · ERROR:1 |  | 7 (ACT:SSP0005_ShipmentWorkingDay.FindData_) |
| WK-SSP0005-0080 | X-ROW | SSP0005_ShipmentWorkingDay.Form_Load | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 1검사 — ERROR:1 |  | 1 (ACT:SSP0005_ShipmentWorkingDay.Form_Load) |
| WK-SSP0005-0081 | X-ROW | SSP0005_ShipmentWorkingDay.GetDayRange | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 5검사 — PASS:4 · ERROR:1 |  | 1 (ACT:SSP0005_ShipmentWorkingDay.GetDayRan) |
| WK-SSP0005-0082 | X-ROW | SSP0005_ShipmentWorkingDay.InitControls | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 16검사 — PASS:9 · NA:6 · ERROR:1 |  | 5 (ACT:SSP0005_ShipmentWorkingDay.InitContr) |
| WK-SSP0005-0083 | X-ROW | SSP0005_ShipmentWorkingDay.InitSpread | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 5검사 — PASS:4 · ERROR:1 |  | 1 (ACT:SSP0005_ShipmentWorkingDay.InitSprea) |
| WK-SSP0005-0084 | X-ROW | SSP0005_ShipmentWorkingDay.InitSpreadDat | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 3검사 — NA:2 · ERROR:1 |  | 8 (ACT:SSP0005_ShipmentWorkingDay.InitSprea) |
| WK-SSP0005-0085 | X-ROW | SSP0005_ShipmentWorkingDay.SaveData_Main | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 18검사 — ERROR:7 · PASS:6 · NA:5 |  | 11 (ACT:SSP0005_ShipmentWorkingDay.SaveData_) |
| WK-SSP0005-0086 | X-ROW | SSP0005_ShipmentWorkingDay.SpdMain_Chang | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 4검사 — NA:3 · ERROR:1 |  | 2 (ACT:SSP0005_ShipmentWorkingDay.SpdMain_C) |
| WK-SSP0005-0087 | X-ROW | SSP0005_ShipmentWorkingDay.SpdMain_TopCh | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 1검사 — ERROR:1 |  | 2 (ACT:SSP0005_ShipmentWorkingDay.SpdMain_T) |
