# 작업 원장 — SSP0014 · 2026-12-01 21:13

> 검사 인스턴스 511건 중 PASS·NA 437건 외 **74건 전부가 할 일**이다(판정과 별도 대기열 없음). 0건이 될 때까지 화면 미완료(VC1·G11).
> 보완 범위 repairScope = **DB_ONLY** — FE 항목은 이번 범위 밖(DB_ONLY). 이 원장은 코드를 고치지 않는다.

| 유형 | 할 일 | 건수 | 완료 조건 |
|---|---|---|---|
| W3 | 동작 수정 | 39 | 재판정 PASS |
| W5 | 검사기 연결 | 1 | 원장 항목/엔진 연결 → 실행 PASS |
| W7 | 기대값 확정 | 20 | 기대 확정 → PASS/FAIL |
| W9 | 도구 오류 | 14 | 원인 해소 → 재판정 |

- 담당: 공통 컴포넌트 34 · 사람 판정 / AS-IS 원문 확인 → 재판정 20 · 하네스·환경 14 · FE 3 · 화면 FE 2 · 하네스 1
- **구현 의심**(검사기 없음/경로 없음인데 TO-BE 흔적도 없음): 0건 — 검증 전에 구현 여부부터 확인

## 검사별 할 일 분포

| 검사 | 층 | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | 검사 방법 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| H6 | POPUP |  |  | 34 |  |  |  |  |  |  | 팝업 표준·열림 |
| A1 | GEN |  |  |  |  |  |  | 20 |  |  | 같은 조건으로 AS-IS SP 논리를 TO-BE 데이터에 적용한 행수·키 집합과 비교 |
| E3 | EDIT |  |  |  |  |  |  |  |  | 7 | 필수 입력 검증 |
| X-ROW | GEN |  |  | 3 |  |  |  |  |  |  | 대조표 행이 서술한 동작을 화면에서 재현 |
| A6 | GEN |  |  |  |  | 1 |  |  |  | 1 | 결과 행 정렬 순서 — AS-IS 정렬 방식(SQL ORDER BY / 그리드·코드 정렬) 그대로 · 분기별 키 순서 동일 · |
| F4 | DB |  |  |  |  |  |  |  |  | 2 | 저장·조회 SQL 오류 0(BE 로그 DB 오류 0) |
| E4 | EDIT |  |  |  |  |  |  |  |  | 2 | 업무 검증·메시지 발생 조건(조건부 필수·중복·관계) |
| F1 | CRUD |  |  | 1 |  |  |  |  |  |  | 저장 후 DB 반영(마커 행) |
| X-REASON | DESIGN |  |  | 1 |  |  |  |  |  |  | 제외·해당없음 사유·근거(룰·지시·원문·이동 위치) 존재 — 근거 없으면 사람 확인 |
| B4 | COMBO |  |  |  |  |  |  |  |  | 1 | 콤보 후보 집합 = AS-IS 원천+필터(같은 데이터에 AS-IS 논리 적용) |
| K4 | COMMON |  |  |  |  |  |  |  |  | 1 | 버튼 구성·조건별 노출 |

## W3 동작 수정 (39)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SSP0014-0001 | F1 | SSP0014 화면 | FE(repairScope=DB_ONLY — 이번 범위 밖) | F1 FAIL 수정 — SSP0014 화면: 원장 V-45fe7803 RULE_SCREEN / 원장 V-9bcbf1f5 RULE_SCREEN / 원장 V-5473aa5a RULE_SCREEN / 원장 V-504dee98 RULE_SC |  | 109 (CRUD:SAVE CRUD:DELETE COMMON:UC-04 B#1 B) |
| WK-SSP0014-0002 | X-REASON | D00-3-009 | FE(repairScope=DB_ONLY — 이번 범위 밖) | X-REASON FAIL 수정 — D00-3-009: [대조표 근거 없음] 요소 '§3 LockColumn / 348 ((0,max) 조회=전체 lock 뷰)' 제외 사유 '조회 직후 전체 lock(뷰 모드) 미이관(Edit 토글 제 |  | 1 (D00-3-009) |
| WK-SSP0014-0003 | X-ROW | SSP0014_ShipmentModelPIC.SaveData | FE(repairScope=DB_ONLY — 이번 범위 밖) | X-ROW FAIL 수정 — SSP0014_ShipmentModelPIC.SaveData: 진입점 집계 16검사 — PASS:14 · FAIL:1 · ERROR:1 |  | 3 (ACT:SSP0014_ShipmentModelPIC.SaveData:38) |
| WK-SSP0014-0004 | X-ROW | SSP0014_ShipmentModelPIC.SpdMain_CellDou | 화면 FE(범위 밖(가이드만)) | X-ROW FAIL 수정 — SSP0014_ShipmentModelPIC.SpdMain_CellDoubleClick: 진입점 집계 83검사 — PASS:50 · FAIL:25 · NA:8 (FX-SSP0014-054) |  | 56 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0005 | X-ROW | SSP0014_ShipmentModelPIC.btnItemId_Click | 화면 FE(범위 밖(가이드만)) | X-ROW FAIL 수정 — SSP0014_ShipmentModelPIC.btnItemId_Click: 진입점 집계 9검사 — PASS:3 · FAIL:3 · NA:2 · ERROR:1 (FX-SSP0014-055) |  | 5 (ACT:SSP0014_ShipmentModelPIC.btnItemId_C) |
| WK-SSP0014-0006 | H6 | A#3 | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — A#3: 행 집계 — 대조표 A#3 'spdMain.CellDoubleClick → UserInfoPopup' 의 H6 28요소: FAIL:28 · FAIL 요소: btnItemId — 원장 V-27dc9413 |  | 1 (A#3) |
| WK-SSP0014-0007 | H6 | D00-2-003 | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — D00-2-003: 행 집계 — 대조표 D00-2-003 '§2 spdMain / CellDoubleClick(UserInfoPopup)' 의 H6 28요소: FAIL:28 · FAIL 요소: btnItemId |  | 1 (D00-2-003) |
| WK-SSP0014-0008 | H6 | MAIL_USER1 / Mail User1 | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — MAIL_USER1 / Mail User1: 원장 V-12db2bb2 ASIS / 원장 V-4aa26436 ASIS / 원장 EG-44a30740 팝업 실측 UserInfoPopup CELL:MAIL_USER1 |  | 14 (D00-3-018 ACT:SSP0014_ShipmentModelPIC.S) |
| WK-SSP0014-0009 | H6 | MAIL_USER2 / Mail User2 | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — MAIL_USER2 / Mail User2: 원장 V-076a035a ASIS / 원장 V-44f0058d ASIS / 원장 EG-4b9ecb8b 팝업 실측 UserInfoPopup CELL:MAIL_USER2 |  | 14 (D00-3-019 ACT:SSP0014_ShipmentModelPIC.S) |
| WK-SSP0014-0010 | H6 | MAIL_USER3 / Mail User3 | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — MAIL_USER3 / Mail User3: 원장 V-9fb60038 ASIS / 원장 V-605cd346 ASIS / 원장 EG-4129ef6d 팝업 실측 UserInfoPopup CELL:MAIL_USER3 |  | 14 (D00-3-020 ACT:SSP0014_ShipmentModelPIC.S) |
| WK-SSP0014-0011 | H6 | MAIL_USER4 / Mail User4 | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — MAIL_USER4 / Mail User4: 원장 V-0d152377 ASIS / 원장 V-d39aabc2 ASIS / 원장 EG-371d5661 팝업 실측 UserInfoPopup CELL:MAIL_USER4 |  | 14 (D00-3-021 ACT:SSP0014_ShipmentModelPIC.S) |
| WK-SSP0014-0012 | H6 | MAIL_USER5 / Mail User5 | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — MAIL_USER5 / Mail User5: 원장 V-e214666a ASIS / 원장 V-f3bd4268 ASIS / 원장 EG-f7021f11 팝업 실측 UserInfoPopup CELL:MAIL_USER5 |  | 13 (D00-3-022 ACT:SSP0014_ShipmentModelPIC.S) |
| WK-SSP0014-0013 | H6 | MODAL:ItemByDivisionModal | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — MODAL:ItemByDivisionModal: 행 집계 — 대조표 MODAL:ItemByDivisionModal 'AS-IS SCM0002_ItembyDivisionPopup(Model 검색, divisi'  |  | 1 (MODAL:ItemByDivisionModal) |
| WK-SSP0014-0014 | H6 | MODAL:SsoUserModal | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — MODAL:SsoUserModal: 행 집계 — 대조표 MODAL:SsoUserModal 'AS-IS UserInfoPopup(이미지셀 7 공유, SingleSelectYn)' 의 H6 28요소: FAIL:28 |  | 1 (MODAL:SsoUserModal) |
| WK-SSP0014-0015 | H6 | PART_LEADER / Part Leader | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — PART_LEADER / Part Leader: 원장 V-b877a560 ASIS / 원장 V-853fe327 ASIS / 원장 EG-fc6d04ac 팝업 실측 UserInfoPopup CELL:PART_LEA |  | 14 (D00-3-016 ACT:SSP0014_ShipmentModelPIC.S) |
| WK-SSP0014-0016 | H6 | ProgressForm(FindData/SaveData) | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — ProgressForm(FindData/SaveData): 행 집계 — 대조표 ProgressForm(FindData/SaveData) '2' 의 H6 28요소: FAIL:28 · FAIL 요소: btnItem |  | 1 (ProgressForm(FindData/SaveData)) |
| WK-SSP0014-0017 | H6 | SSP0014_ShipmentModelPIC.SpdMain_CellDou | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — SSP0014_ShipmentModelPIC.SpdMain_CellDoubleClick: 원장 V-ceb0b8e0 ASIS / 원장 V-5b76aa66 ASIS / 원장 V-b877a560 ASIS / 원장 V |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0018 | H6 | TEAM_LEADER / Team Leader | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — TEAM_LEADER / Team Leader: 원장 V-d914f74d ASIS / 원장 V-bb93253d ASIS / 원장 EG-dff23bec 팝업 실측 UserInfoPopup CELL:TEAM_LEA |  | 14 (D00-3-017 ACT:SSP0014_ShipmentModelPIC.S) |
| WK-SSP0014-0019 | H6 | USER_ID / User ID | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — USER_ID / User ID: 원장 V-ceb0b8e0 ASIS / 원장 V-5b76aa66 ASIS / 원장 EG-2ed0d75b 팝업 실측 UserInfoPopup CELL:USER_ID BTN_ORDE |  | 16 (D00-3-015 15-22 UserInfoPopup(USER_ID/PA) |
| WK-SSP0014-0020 | H6 | btnItemId | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — btnItemId: 원장 V-27dc9413 ASIS / 원장 V-c8cc2ced ASIS / 원장 V-ddcfd35a ASIS / 원장 EG-dc100d71 팝업 실측 SCM0002_ItembyDivision |  | 3 (D00-2-002 A#2 SCM0002_ItembyDivisionPopu) |
| WK-SSP0014-0021 | H6 | new SCM0002_ItembyDivisionPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new SCM0002_ItembyDivisionPopup(): 원장 V-27dc9413 (FX-SSP0014-018) |  | 1 (ACT:SSP0014_ShipmentModelPIC.btnItemId_C) |
| WK-SSP0014-0022 | H6 | new UserInfoPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new UserInfoPopup(): 원장 V-ceb0b8e0 (FX-SSP0014-002) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0023 | H6 | new UserInfoPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new UserInfoPopup(): 원장 V-b877a560 (FX-SSP0014-004) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0024 | H6 | new UserInfoPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new UserInfoPopup(): 원장 V-d914f74d (FX-SSP0014-006) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0025 | H6 | new UserInfoPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new UserInfoPopup(): 원장 V-12db2bb2 (FX-SSP0014-008) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0026 | H6 | new UserInfoPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new UserInfoPopup(): 원장 V-076a035a (FX-SSP0014-010) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0027 | H6 | new UserInfoPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new UserInfoPopup(): 원장 V-9fb60038 (FX-SSP0014-012) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0028 | H6 | new UserInfoPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new UserInfoPopup(): 원장 V-0d152377 (FX-SSP0014-014) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0029 | H6 | new UserInfoPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new UserInfoPopup(): 원장 V-e214666a (FX-SSP0014-016) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0030 | H6 | popItem.Form_Load(true, sdivision, sScmS | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popItem.Form_Load(true, sdivision, sScmSite, sProject, sItem: 원장 V-c8cc2ced (FX-SSP0014-019) |  | 1 (ACT:SSP0014_ShipmentModelPIC.btnItemId_C) |
| WK-SSP0014-0031 | H6 | popItem.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popItem.ShowDialog(): 원장 V-ddcfd35a (FX-SSP0014-020) |  | 1 (ACT:SSP0014_ShipmentModelPIC.btnItemId_C) |
| WK-SSP0014-0032 | H6 | popup.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popup.ShowDialog(): 원장 V-5b76aa66 (FX-SSP0014-003) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0033 | H6 | popup.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popup.ShowDialog(): 원장 V-853fe327 (FX-SSP0014-005) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0034 | H6 | popup.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popup.ShowDialog(): 원장 V-bb93253d (FX-SSP0014-007) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0035 | H6 | popup.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popup.ShowDialog(): 원장 V-4aa26436 (FX-SSP0014-009) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0036 | H6 | popup.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popup.ShowDialog(): 원장 V-44f0058d (FX-SSP0014-011) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0037 | H6 | popup.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popup.ShowDialog(): 원장 V-605cd346 (FX-SSP0014-013) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0038 | H6 | popup.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popup.ShowDialog(): 원장 V-d39aabc2 (FX-SSP0014-015) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |
| WK-SSP0014-0039 | H6 | popup.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popup.ShowDialog(): 원장 V-f3bd4268 (FX-SSP0014-017) |  | 1 (ACT:SSP0014_ShipmentModelPIC.SpdMain_Cel) |

## W5 검사기 연결 (1)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SSP0014-0040 | A6 | PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISI | 하네스(ledger.py 원장 항목 생성 또는 @trace 확장) | 검사기 연결 A6(sort_check.py(AS-IS SP ORDER BY ↔ TO-BE ) → 대상 SP PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP | 있음(PROC_M) | 1 (SCM0002_ItembyDivisionPopup) |

## W7 기대값 확정 (20)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SSP0014-0041 | A1 | 13-14 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — 13-14: 행 집계 — 대조표 13-14 'SmartColMerge(조회후/TopChange)' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002.P_SCM0002_GE |  | 1 (13-14) |
| WK-SSP0014-0042 | A1 | A#1 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — A#1: 행 집계 — 대조표 A#1 'cboDivision.SelectedIndexChanged → SetChangedContr' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SC |  | 1 (A#1) |
| WK-SSP0014-0043 | A1 | A#2 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — A#2: 행 집계 — 대조표 A#2 'btnItemId.Click → SCM0002 팝업' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002.P_SCM0002_GET_IT |  | 1 (A#2) |
| WK-SSP0014-0044 | A1 | A-1 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — A-1: 행 집계 — 대조표 A-1 'validations' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002.P_SCM0002_GET_ITEM — 골든 비교 케이스 없음 |  | 1 (A-1) |
| WK-SSP0014-0045 | A1 | A-3 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — A-3: 행 집계 — 대조표 A-3 'events' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002.P_SCM0002_GET_ITEM — 골든 비교 케이스 없음(PKG_ |  | 1 (A-3) |
| WK-SSP0014-0046 | A1 | B#1 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — B#1: 행 집계 — 대조표 B#1 'AS-IS MSG00004 저장 성공(건수) — "{0}개의 데이터가 저장되었습니다."' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0 |  | 1 (B#1) |
| WK-SSP0014-0047 | A1 | B#2 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — B#2: 행 집계 — 대조표 B#2 'AS-IS MSG00284 저장 실패' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002.P_SCM0002_GET_ITEM — 골든  |  | 1 (B#2) |
| WK-SSP0014-0048 | A1 | B#3 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — B#3: 행 집계 — 대조표 B#3 'AS-IS MSG00251 미등록 사용자 — "GSCM 시스템에 등록되지 않은 사용자 입니' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SC |  | 1 (B#3) |
| WK-SSP0014-0049 | A1 | B-1~B-7 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — B-1~B-7: 행 집계 — 대조표 B-1~B-7 '해당없음(AS-IS 무관)' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002.P_SCM0002_GET_ITEM — 골 |  | 1 (B-1~B-7) |
| WK-SSP0014-0050 | A1 | COMMON:UC-02 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — COMMON:UC-02: 행 집계 — 대조표 COMMON:UC-02 "데이터 수정 중 다른 데이터 조회 시도 = '수정 중인 데이터가 있습니다. 새로 조회하시겠" 의 A1 2요소: REVIEW:1 · PASS:1 |  | 1 (COMMON:UC-02) |
| WK-SSP0014-0051 | A1 | COMMON:UC-06 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — COMMON:UC-06: 행 집계 — 대조표 COMMON:UC-06 'Key-in 조회조건 = 콤마 구분 다중 입력 시 전건 조회 (1st 행8)' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL  |  | 1 (COMMON:UC-06) |
| WK-SSP0014-0052 | A1 | COMMON:UC-07 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — COMMON:UC-07: 행 집계 — 대조표 COMMON:UC-07 '필터가 걸린 상태에서 재조회해도 조회되고 **필터도 그대로 적용** (rebindFilte' 의 A1 2요소: REVIEW:1 · PASS:1 |  | 1 (COMMON:UC-07) |
| WK-SSP0014-0053 | A1 | D00-1-018 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — D00-1-018: 행 집계 — 대조표 D00-1-018 '§1 btnItemId / UsrButton(SCM0002)' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002 |  | 1 (D00-1-018) |
| WK-SSP0014-0054 | A1 | D00-2-001 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — D00-2-001: 행 집계 — 대조표 D00-2-001 '§2 cboDivision / SelectedIndexChanged(FromSite 재조회' 의 A1 2요소: REVIEW:1 · PASS:1 · FAI |  | 1 (D00-2-001) |
| WK-SSP0014-0055 | A1 | D00-2-002 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — D00-2-002: 행 집계 — 대조표 D00-2-002 '§2 btnItemId / Click(SCM0002 팝업)' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002. |  | 1 (D00-2-002) |
| WK-SSP0014-0056 | A1 | L109#B#+ | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — L109#B#+: 행 집계 — 대조표 L109#B#+ 'checkRequiredOfSearch(Division 필수)' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002. |  | 1 (L109#B#+) |
| WK-SSP0014-0057 | A1 | L110#B#+ | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — L110#B#+: 행 집계 — 대조표 L110#B#+ 'checkRequiredOfSpread' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM0002.P_SCM0002_GET |  | 1 (L110#B#+) |
| WK-SSP0014-0058 | A1 | L111#B#+ | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — L111#B#+: 행 집계 — 대조표 L111#B#+ 'SetDivisionAuthCheck(권한 Division 0건)' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: PKG_SCM000 |  | 1 (L111#B#+) |
| WK-SSP0014-0059 | A1 | PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISI | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP: 골든 비교 케이스 없음(PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP — 팝업·보 |  | 1 (SCM0002_ItembyDivisionPopup) |
| WK-SSP0014-0060 | A1 | ProgressForm(FindData/SaveData) | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — ProgressForm(FindData/SaveData): 행 집계 — 대조표 ProgressForm(FindData/SaveData) '2' 의 A1 2요소: REVIEW:1 · PASS:1 · FAIL 요소: |  | 1 (ProgressForm(FindData/SaveData)) |

## W9 도구 오류 (14)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SSP0014-0061 | B4 | cboOperationGroup / Operation Group / Op | 하네스·환경 | B4 도구 오류 — 원장 V-62f2170d SEARCH |  | 1 (D00-1-014) |
| WK-SSP0014-0062 | K4 | SSP0014 화면 | 하네스·환경 | K4 도구 오류 — 원장 V-aea2e384 GENERAL / 원장 V-1adc78a7 GENERAL / 원장 V-924a173e GENERAL / 원장 V-7c98aee0 GENERAL / 원장 V-8efd43f7 GENERAL / |  | 17 (COMMON:UC-02 COMMON:UC-04 COMMON:UC-05 C) |
| WK-SSP0014-0063 | F4 | PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISI | 하네스·환경 | F4 도구 오류 — 실측[T-bab6f023]: PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP: SCM0002/ModelPopup/SEARCH, SCP0033/popup/SEARCH, SSP0 |  | 1 (SCM0002_ItembyDivisionPopup) |
| WK-SSP0014-0064 | F4 | ProgressForm(FindData/SaveData) | 하네스·환경 | F4 도구 오류 — 행 집계 — 대조표 ProgressForm(FindData/SaveData) '2' 의 F4 4요소: PASS:3 · ERROR:1 |  | 1 (ProgressForm(FindData/SaveData)) |
| WK-SSP0014-0065 | E3 | A-1 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 A-1 'validations' 의 E3 3요소: PASS:1 · NA:1 · ERROR:1 |  | 1 (A-1) |
| WK-SSP0014-0066 | E3 | B#1 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 B#1 'AS-IS MSG00004 저장 성공(건수) — "{0}개의 데이터가 저장되었습니다."' 의 E3 3요소: PASS:1 · NA:1 · ERROR:1 |  | 1 (B#1) |
| WK-SSP0014-0067 | E3 | B#2 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 B#2 'AS-IS MSG00284 저장 실패' 의 E3 3요소: PASS:1 · NA:1 · ERROR:1 |  | 1 (B#2) |
| WK-SSP0014-0068 | E3 | B#3 | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 B#3 'AS-IS MSG00251 미등록 사용자 — "GSCM 시스템에 등록되지 않은 사용자 입니' 의 E3 3요소: PASS:1 · NA:1 · ERROR:1 |  | 1 (B#3) |
| WK-SSP0014-0069 | E3 | DataUtil.checkRequiredOfSpread | 하네스·환경 | E3 도구 오류 — 원장 V-12443416 |  | 2 (ACT:SSP0014_ShipmentModelPIC.SaveData:39) |
| WK-SSP0014-0070 | E3 | L109#B#+ | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 L109#B#+ 'checkRequiredOfSearch(Division 필수)' 의 E3 3요소: PASS:1 · NA:1 · ERROR:1 |  | 1 (L109#B#+) |
| WK-SSP0014-0071 | E3 | L111#B#+ | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 L111#B#+ 'SetDivisionAuthCheck(권한 Division 0건)' 의 E3 3요소: PASS:1 · NA:1 · ERROR:1 |  | 1 (L111#B#+) |
| WK-SSP0014-0072 | E4 | MSG00251 | 하네스·환경 | E4 도구 오류 — 원장 V-4f7d4689 ASIS / 실측[T-327f2225]: [미검증] MSG00251: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard 'if (iCnt > 0 |  | 2 (B#3 ACT:SSP0014_ShipmentModelPIC.GetUser) |
| WK-SSP0014-0073 | E4 | MSG00251 | 하네스·환경 | E4 도구 오류 — 원장 V-4f7d4689 / 실측[T-cd08042f]: [미검증] MSG00251: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard 'if (iCnt > 0)' (변 |  | 1 (ACT:SSP0014_ShipmentModelPIC.GetUserIDCh) |
| WK-SSP0014-0074 | A6 | ProgressForm(FindData/SaveData) | 하네스·환경 | A6 도구 오류 — 행 집계 — 대조표 ProgressForm(FindData/SaveData) '2' 의 A6 2요소: NOPATH:1 · PASS:1 (미실행 요소가 남아 판정필요) |  | 1 (ProgressForm(FindData/SaveData)) |
