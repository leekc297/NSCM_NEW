# 작업 원장 — SCP0028 · 2026-12-01 21:45

> 검사 인스턴스 393건 중 PASS·NA 308건 외 **85건 전부가 할 일**이다(판정과 별도 대기열 없음). 0건이 될 때까지 화면 미완료(VC1·G11).
> 보완 범위 repairScope = **DB_ONLY** — FE 항목은 이번 범위 밖(DB_ONLY). 이 원장은 코드를 고치지 않는다.

| 유형 | 할 일 | 건수 | 완료 조건 |
|---|---|---|---|
| W3 | 동작 수정 | 19 | 재판정 PASS |
| W5 | 검사기 연결 | 1 | 원장 항목/엔진 연결 → 실행 PASS |
| W7 | 기대값 확정 | 17 | 기대 확정 → PASS/FAIL |
| W9 | 도구 오류 | 48 | 원인 해소 → 재판정 |

- 담당: 하네스·환경 48 · 사람 판정 / AS-IS 원문 확인 → 재판정 17 · 공통 컴포넌트 9 · 화면 FE 7 · DB 2 · FE 1 · 하네스 1
- **구현 의심**(검사기 없음/경로 없음인데 TO-BE 흔적도 없음): 0건 — 검증 전에 구현 여부부터 확인

## 검사별 할 일 분포

| 검사 | 층 | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | 검사 방법 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A1 | GEN |  |  |  |  |  |  | 17 |  |  | 같은 조건으로 AS-IS SP 논리를 TO-BE 데이터에 적용한 행수·키 집합과 비교 |
| H2 | DESIGN |  |  |  |  |  |  |  |  | 13 | 배경·글자색 규칙 |
| H6 | POPUP |  |  | 10 |  |  |  |  |  |  | 팝업 표준·열림 |
| E4 | EDIT |  |  |  |  |  |  |  |  | 9 | 업무 검증·메시지 발생 조건(조건부 필수·중복·관계) |
| G1 | GEN |  |  |  |  |  |  |  |  | 9 | 조회조건 값 변경 → 조회 인자·결과 반영 |
| X-ROW | GEN |  |  | 4 |  |  |  |  |  | 4 | 대조표 행이 서술한 동작을 화면에서 재현 |
| F4 | DB |  |  |  |  |  |  |  |  | 5 | 저장·조회 SQL 오류 0(BE 로그 DB 오류 0) |
| E3 | EDIT |  |  |  |  |  |  |  |  | 4 | 필수 입력 검증 |
| A6 | GEN |  |  |  |  | 1 |  |  |  | 2 | 결과 행 정렬 순서 — AS-IS 정렬 방식(SQL ORDER BY / 그리드·코드 정렬) 그대로 · 분기별 키 순서 동일 · |
| E1 | EDIT |  |  | 2 |  |  |  |  |  |  | 숫자 소수자리·정수·부호·범위 |
| J2 | AUTH |  |  | 1 |  |  |  |  |  |  | 권한별 버튼·기능 |
| F1 | CRUD |  |  | 1 |  |  |  |  |  |  | 저장 후 DB 반영(마커 행) |
| F5 | CRUD |  |  | 1 |  |  |  |  |  |  | CRUD Status 표시 정합 |
| F2 | CRUD |  |  |  |  |  |  |  |  | 1 | 1회 저장(변경 감지) |
| F6 | CRUD |  |  |  |  |  |  |  |  | 1 | 저장 후 값 보존 |

## W3 동작 수정 (19)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SCP0028-0001 | J2 | SCP0028 화면 | DB(🛠️/🧯 적용 가능) | J2 FAIL 수정 — SCP0028 화면: 원장 V-9576f1ee RULE_SCREEN / 원장 V-77b7dac5 DEFECT / 원장 V-2cac90a6 GENERAL / 원장 V-d1efd124 GENERAL / 원장 V-c |  | 80 (cboDivision `Data_SCP.Common(Type.Divisi) |
| WK-SCP0028-0002 | F1 | SCP0028 화면 | FE(repairScope=DB_ONLY — 이번 범위 밖) | F1 FAIL 수정 — SCP0028 화면: 원장 V-4121e73d RULE_SCREEN / 원장 V-28f35ca2 RULE_SCREEN / 원장 V-76f53419 RULE_SCREEN / 원장 V-eef8848c RULE_SC |  | 98 (SetValue/BGColor 기본값 회귀 CRUD 해제 (cs:594,) |
| WK-SCP0028-0003 | F5 | SCP0028 화면 | 화면 FE(범위 밖(가이드만)) | F5 FAIL 수정 — SCP0028 화면: 원장 V-be29b7a4 RULE_SCREEN / 원장 V-564a1ac4 RULE_SCREEN / 원장 V-4b34e536 RULE_SCREEN / 원장 V-e1f702d7 DEFECT  |  | 16 (Delete() 신규행만 (cs:213~224, #3) **SAVE SP) |
| WK-SCP0028-0004 | E1 | INCREMENT / Increment | 화면 FE(범위 밖(가이드만)) | E1 FAIL 수정 — INCREMENT / Increment: 원장 V-597f4433 COLUMN (FX-SCP0028-007) |  | 1 (SetReNumerCellType(LOT_SIZE/INCREMENT,0)) |
| WK-SCP0028-0005 | E1 | LOT_SIZE / Lot Size | 화면 FE(범위 밖(가이드만)) | E1 FAIL 수정 — LOT_SIZE / Lot Size: 원장 V-6259d313 COLUMN (FX-SCP0028-006) |  | 1 (SetReNumerCellType(LOT_SIZE/INCREMENT,0)) |
| WK-SCP0028-0006 | X-ROW | SCP0028_Shipment_Lot_Size.SaveData | 화면 FE(범위 밖(가이드만)) | X-ROW FAIL 수정 — SCP0028_Shipment_Lot_Size.SaveData: 진입점 집계 17검사 — PASS:9 · ERROR:6 · FAIL:1 · NA:1 (FX-SCP0028-068) |  | 3 (ACT:SCP0028_Shipment_Lot_Size.SaveData:5) |
| WK-SCP0028-0007 | X-ROW | SCP0028_Shipment_Lot_Size.btnDelete_Clic | 화면 FE(범위 밖(가이드만)) | X-ROW FAIL 수정 — SCP0028_Shipment_Lot_Size.btnDelete_Click: 진입점 집계 9검사 — PASS:6 · NA:2 · FAIL:1 (FX-SCP0028-069) |  | 5 (ACT:SCP0028_Shipment_Lot_Size.btnDelete_) |
| WK-SCP0028-0008 | X-ROW | SCP0028_Shipment_Lot_Size.btnInput_Click | 화면 FE(범위 밖(가이드만)) | X-ROW FAIL 수정 — SCP0028_Shipment_Lot_Size.btnInput_Click: 진입점 집계 9검사 — PASS:6 · NA:2 · FAIL:1 (FX-SCP0028-070) |  | 5 (ACT:SCP0028_Shipment_Lot_Size.btnInput_C) |
| WK-SCP0028-0009 | X-ROW | SCP0028_Shipment_Lot_Size.btnItemId_Clic | 화면 FE(범위 밖(가이드만)) | X-ROW FAIL 수정 — SCP0028_Shipment_Lot_Size.btnItemId_Click: 진입점 집계 9검사 — FAIL:4 · NA:3 · PASS:2 (FX-SCP0028-071) |  | 5 (ACT:SCP0028_Shipment_Lot_Size.btnItemId_) |
| WK-SCP0028-0010 | H6 | **toolbar DeleteButton remove-new (cs:21 | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — **toolbar DeleteButton remove-new (cs:213~224, R4)**: 행 집계 — 대조표 **toolbar DeleteButton remove-new (cs:213~224, R4)** |  | 1 (**toolbar DeleteButton remove-new (cs:21) |
| WK-SCP0028-0011 | H6 | **팝업 OK `SaveData` (cs:308~369)** | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — **팝업 OK `SaveData` (cs:308~369)**: 행 집계 — 대조표 **팝업 OK `SaveData` (cs:308~369)** '`handleConfirm` — 그리드 0행→`MSG01091`  |  | 1 (**팝업 OK `SaveData` (cs:308~369)**) |
| WK-SCP0028-0012 | H6 | P_SCM0002_GET_SHIPMENT_LOT_SIZE_POPUP | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — P_SCM0002_GET_SHIPMENT_LOT_SIZE_POPUP: 행 집계 — 대조표 P_SCM0002_GET_SHIPMENT_LOT_SIZE_POPUP '6 (division/opGroup/from/to/ |  | 1 (P_SCM0002_GET_SHIPMENT_LOT_SIZE_POPUP) |
| WK-SCP0028-0013 | H6 | btnItemId | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — btnItemId: 원장 V-97b0fc4e ASIS / 원장 V-a9485a6a ASIS / 원장 V-c4a9dc2c ASIS / 원장 EG-2644dff3 팝업 실측 SCM0002_ItembyDivision |  | 2 (txtItemId + btnItemId `SCM0002_ItembyDiv) |
| WK-SCP0028-0014 | H6 | new SCM0002_ItembyDivisionPopup() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — new SCM0002_ItembyDivisionPopup(): 원장 V-97b0fc4e (FX-SCP0028-010) |  | 1 (ACT:SCP0028_Shipment_Lot_Size.btnItemId_) |
| WK-SCP0028-0015 | H6 | popItem.Form_Load(true, division, sScmSi | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popItem.Form_Load(true, division, sScmSite, sProject, sItemI: 원장 V-a9485a6a (FX-SCP0028-011) |  | 1 (ACT:SCP0028_Shipment_Lot_Size.btnItemId_) |
| WK-SCP0028-0016 | H6 | popItem.ShowDialog() | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — popItem.ShowDialog(): 원장 V-c4a9dc2c (FX-SCP0028-012) |  | 1 (ACT:SCP0028_Shipment_Lot_Size.btnItemId_) |
| WK-SCP0028-0017 | H6 | txtItemId / Model / Item Id | DB(🛠️/🧯 적용 가능) | H6 FAIL 수정 — txtItemId / Model / Item Id: 원장 EG-2644dff3 팝업 실측 SCM0002_ItembyDivisionPopup COND:Model BTN_ORDER / 원장 EG-b0d10a90 팝 |  | 1 (txtItemId + btnItemId `SCM0002_ItembyDiv) |
| WK-SCP0028-0018 | H6 | 팝업 Form_Load `//FindData();` (cs:146) | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — 팝업 Form_Load `//FindData();` (cs:146): 행 집계 — 대조표 팝업 Form_Load `//FindData();` (cs:146) "**'D' 만 진입 자동조회, 'I' 는 자동조회  |  | 1 (팝업 Form_Load `//FindData();` (cs:146)) |
| WK-SCP0028-0019 | H6 | 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) | 공통 컴포넌트(범위 밖(가이드만 · 공통 컴포넌트)) | H6 FAIL 수정 — 팝업 검색영역 + Find 버튼 (cs 상단 검색영역): 행 집계 — 대조표 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) '공용 `SearchArea`(conditions 5칸 **size=4** = |  | 1 (팝업 검색영역 + Find 버튼 (cs 상단 검색영역)) |

## W5 검사기 연결 (1)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SCP0028-0020 | A6 | PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISI | 하네스(ledger.py 원장 항목 생성 또는 @trace 확장) | 검사기 연결 A6(sort_check.py(AS-IS SP ORDER BY ↔ TO-BE ) → 대상 SP PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP | 있음(PROC_M) | 1 (txtItemId + btnItemId `SCM0002_ItembyDiv) |

## W7 기대값 확정 (17)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SCP0028-0021 | A1 | **toolbar DeleteButton remove-new (cs:21 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — **toolbar DeleteButton remove-new (cs:213~224, R4): 행 집계 — 대조표 **toolbar DeleteButton remove-new (cs:213~224, R4)** '` |  | 1 (**toolbar DeleteButton remove-new (cs:21) |
| WK-SCP0028-0022 | A1 | **팝업 Find — From Site 필수** (SCM0002 팝업 c | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — **팝업 Find — From Site 필수** (SCM0002 팝업 cs:261~266): 행 집계 — 대조표 **팝업 Find — From Site 필수** (SCM0002 팝업 cs:261~266) '`Sh |  | 1 (**팝업 Find — From Site 필수** (SCM0002 팝업 c) |
| WK-SCP0028-0023 | A1 | FindButton (cs) | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — FindButton (cs): 행 집계 — 대조표 FindButton (cs) '`hotkeyConfig.search` → handleSearch' 의 A1 6요소: PASS:3 · REVIEW:2 · NA:1  |  | 1 (FindButton (cs)) |
| WK-SCP0028-0024 | A1 | PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISI | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP: 골든 비교 케이스 없음(PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP — 팝업·보 |  | 1 (txtItemId + btnItemId `SCM0002_ItembyDiv) |
| WK-SCP0028-0025 | A1 | PR_GET_MNU_BTN_AUTH | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — PR_GET_MNU_BTN_AUTH: 골든 비교 케이스 없음(PR_GET_MNU_BTN_AUTH — 팝업·보조 SP 는 golden_cases.csv 에 FE 실전송 파라미터로 케이스 추가 필요) |  | 1 (두 버튼 **노출** 조건) |
| WK-SCP0028-0026 | A1 | Query(ds) FindData (cs:368) | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — Query(ds) FindData (cs:368): 행 집계 — 대조표 Query(ds) FindData (cs:368) '`useTabProcQuery` o_rc1 바인딩' 의 A1 6요소: PASS:3 · R |  | 1 (Query(ds) FindData (cs:368)) |
| WK-SCP0028-0027 | A1 | SetDivisionAuthCheck (cs:131~132, R1) | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — SetDivisionAuthCheck (cs:131~132, R1): 행 집계 — 대조표 SetDivisionAuthCheck (cs:131~132, R1) 'Form `noAuth` 시 조회영역 disable  |  | 1 (SetDivisionAuthCheck (cs:131~132, R1)) |
| WK-SCP0028-0028 | A1 | `SetChangedControl` cascade (cs:158~171) | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — `SetChangedControl` cascade (cs:158~171): 행 집계 — 대조표 `SetChangedControl` cascade (cs:158~171) 'Division 변경 → From/To S |  | 1 (`SetChangedControl` cascade (cs:158~171)) |
| WK-SCP0028-0029 | A1 | btnInput "Input" 일괄입력 팝업 (cs:260~286, R5 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — btnInput "Input" 일괄입력 팝업 (cs:260~286, R5): 행 집계 — 대조표 btnInput "Input" 일괄입력 팝업 (cs:260~286, R5) 'BtnArea 커스텀 버튼(SubTit |  | 1 (btnInput "Input" 일괄입력 팝업 (cs:260~286, R5) |
| WK-SCP0028-0030 | A1 | cboDivision `Data_SCP.Common(Type.Divisi | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — cboDivision `Data_SCP.Common(Type.Division)` + Get: 행 집계 — 대조표 cboDivision `Data_SCP.Common(Type.Division)` + GetDivis |  | 1 (cboDivision `Data_SCP.Common(Type.Divisi) |
| WK-SCP0028-0031 | A1 | cboOperationGroup `LookupCommon("OPERATI | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — cboOperationGroup `LookupCommon("OPERATION_GROUP"): 행 집계 — 대조표 cboOperationGroup `LookupCommon("OPERATION_GROUP")` (cs |  | 1 (cboOperationGroup `LookupCommon("OPERATI) |
| WK-SCP0028-0032 | A1 | cboValid `DataBind(Type.YesOrNo,true)` ( | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — cboValid `DataBind(Type.YesOrNo,true)` (cs:135): 행 집계 — 대조표 cboValid `DataBind(Type.YesOrNo,true)` (cs:135) 'Valid sel |  | 1 (cboValid `DataBind(Type.YesOrNo,true)` () |
| WK-SCP0028-0033 | A1 | clbFromSite `FromSiteByDivision` (cs:166 | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — clbFromSite `FromSiteByDivision` (cs:166): 행 집계 — 대조표 clbFromSite `FromSiteByDivision` (cs:166) 'From Site multi(+ALL) |  | 1 (clbFromSite `FromSiteByDivision` (cs:166) |
| WK-SCP0028-0034 | A1 | clbToSite `ToSiteByDivision` (cs:169) | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — clbToSite `ToSiteByDivision` (cs:169): 행 집계 — 대조표 clbToSite `ToSiteByDivision` (cs:169) 'To Site multi(+ALL)' 의 A1 6요소 |  | 1 (clbToSite `ToSiteByDivision` (cs:169)) |
| WK-SCP0028-0035 | A1 | clbTransMode `LookupCommon("TRANSPORT_MO | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — clbTransMode `LookupCommon("TRANSPORT_MODE_CODE")`: 행 집계 — 대조표 clbTransMode `LookupCommon("TRANSPORT_MODE_CODE")` (cs: |  | 1 (clbTransMode `LookupCommon("TRANSPORT_MO) |
| WK-SCP0028-0036 | A1 | 팝업 Form_Load `//FindData();` (cs:146) | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — 팝업 Form_Load `//FindData();` (cs:146): 행 집계 — 대조표 팝업 Form_Load `//FindData();` (cs:146) "**'D' 만 진입 자동조회, 'I' 는 자동조회 없 |  | 1 (팝업 Form_Load `//FindData();` (cs:146)) |
| WK-SCP0028-0037 | A1 | 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) | 사람 판정 / AS-IS 원문 확인 → 재판정 | A1 기대값 확정 — 팝업 검색영역 + Find 버튼 (cs 상단 검색영역): 행 집계 — 대조표 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) '공용 `SearchArea`(conditions 5칸 **size=4** =  |  | 1 (팝업 검색영역 + Find 버튼 (cs 상단 검색영역)) |

## W9 도구 오류 (48)

| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |
|---|---|---|---|---|---|---|
| WK-SCP0028-0038 | F2 | SCP0028 화면 | 하네스·환경 | F2 도구 오류 — 원장 V-970e2243 RULE_SCREEN / 원장 V-e20fb714 RULE_SCREEN / 원장 V-a6653638 GENERAL / 원장 V-30d31626 GENERAL / 원장 V-3ff4848d G |  | 83 (SetValue/BGColor 기본값 회귀 CRUD 해제 (cs:594,) |
| WK-SCP0028-0039 | F6 | SCP0028 화면 | 하네스·환경 | F6 도구 오류 — 원장 V-7a589536 RULE_SCREEN / 원장 V-1b743800 RULE_SCREEN / 원장 V-c82c6754 RULE_SCREEN / 원장 V-83e14b5f RULE_SCREEN / 원장 V-f0 |  | 80 (SaveButton SaveData (cs:574~) **팝업 OK `S) |
| WK-SCP0028-0040 | F4 | **팝업 OK `SaveData` (cs:308~369)** | 하네스·환경 | F4 도구 오류 — 행 집계 — 대조표 **팝업 OK `SaveData` (cs:308~369)** '`handleConfirm` — 그리드 0행→`MSG01091` / 체크 0건→`MSG00' 의 F4 7요소: PASS:5 · ER |  | 1 (**팝업 OK `SaveData` (cs:308~369)**) |
| WK-SCP0028-0041 | F4 | PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISI | 하네스·환경 | F4 도구 오류 — 실측[T-fad117f6]: PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP: SCM0002/ModelPopup/SEARCH, SCP0033/popup/SEARCH, SSP0 |  | 1 (txtItemId + btnItemId `SCM0002_ItembyDiv) |
| WK-SCP0028-0042 | F4 | Query(ds) FindData (cs:368) | 하네스·환경 | F4 도구 오류 — 행 집계 — 대조표 Query(ds) FindData (cs:368) '`useTabProcQuery` o_rc1 바인딩' 의 F4 7요소: PASS:5 · ERROR:1 · NA:1 |  | 1 (Query(ds) FindData (cs:368)) |
| WK-SCP0028-0043 | F4 | SaveButton SaveData (cs:574~) | 하네스·환경 | F4 도구 오류 — 행 집계 — 대조표 SaveButton SaveData (cs:574~) '`hotkeyConfig.save` → handleSave' 의 F4 7요소: PASS:5 · ERROR:1 · NA:1 |  | 1 (SaveButton SaveData (cs:574~)) |
| WK-SCP0028-0044 | F4 | 팝업 Form_Load `//FindData();` (cs:146) | 하네스·환경 | F4 도구 오류 — 행 집계 — 대조표 팝업 Form_Load `//FindData();` (cs:146) "**'D' 만 진입 자동조회, 'I' 는 자동조회 없음**(AS-IS 파리티 복원)" 의 F4 7요소: PASS:5 · ER |  | 1 (팝업 Form_Load `//FindData();` (cs:146)) |
| WK-SCP0028-0045 | H2 | **팝업 OK `SaveData` (cs:308~369)** | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 **팝업 OK `SaveData` (cs:308~369)** '`handleConfirm` — 그리드 0행→`MSG01091` / 체크 0건→`MSG00' 의 H2 5요소: PASS:3 · ER |  | 1 (**팝업 OK `SaveData` (cs:308~369)**) |
| WK-SCP0028-0046 | H2 | Delete() 신규행만 (cs:213~224, #3) | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 Delete() 신규행만 (cs:213~224, #3) '(아래 §3 버튼 consolidation 참조)' 의 H2 5요소: PASS:3 · ERROR:2 |  | 1 (Delete() 신규행만 (cs:213~224, #3)) |
| WK-SCP0028-0047 | H2 | LOT_SIZE / Lot Size | 하네스·환경 | H2 도구 오류 — 원장 V-c5219535 COLUMN / 원장 V-a99ddb18 ASIS / 실측[T-d233d70c]: Insert 무동작 = AS-IS 파리티(실행 문장 없음) — 신규 행 없음이 정상 |  | 5 (편집 4컬럼 LOT_SIZE/INCREMENT/VALID_YN/SPLIT) |
| WK-SCP0028-0048 | H2 | LockColumn(DIV..TRANS,234)/(audit,235)/( | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 LockColumn(DIV..TRANS,234)/(audit,235)/(0..max,369) '`canEdit && isLotSizeCellEditable(binding)` beginn' 의 H |  | 1 (LockColumn(DIV..TRANS,234)/(audit,235)/() |
| WK-SCP0028-0049 | H2 | Query(ds) FindData (cs:368) | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 Query(ds) FindData (cs:368) '`useTabProcQuery` o_rc1 바인딩' 의 H2 5요소: PASS:3 · ERROR:2 |  | 1 (Query(ds) FindData (cs:368)) |
| WK-SCP0028-0050 | H2 | SCP0028_Shipment_Lot_Size.CreateSpread | 하네스·환경 | H2 도구 오류 — 진입점 집계 — 대조표 SCP0028_Shipment_Lot_Size.CreateSpread 의 H2 5요소: PASS:3 · ERROR:2 |  | 4 (ACT:SCP0028_Shipment_Lot_Size.CreateSpre) |
| WK-SCP0028-0051 | H2 | SetValue/BGColor 기본값 회귀 CRUD 해제 (cs:594, | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 SetValue/BGColor 기본값 회귀 CRUD 해제 (cs:594,595, #13/#14) '`isDefaultRevertRow` — handleSave 에서 M 제외' 의 H2 5요소:  |  | 1 (SetValue/BGColor 기본값 회귀 CRUD 해제 (cs:594,) |
| WK-SCP0028-0052 | H2 | SmartColMerge (cs:371,438,721, #9/#12/#1 | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 SmartColMerge (cs:371,438,721, #9/#12/#15) '`CustomMergeManager` allowMerging Cells, MERGE_COL' 의 H2 5요소: PA |  | 1 (SmartColMerge (cs:371,438,721, #9/#12/#1) |
| WK-SCP0028-0053 | H2 | SwitchLock (cs:232, gridSignals#4) | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 SwitchLock (cs:232, gridSignals#4) '**미이식(NSCM 상시편집 표준)** — Edit 토글 state 없음. 편집권한 `ca' 의 H2 5요소: PASS:3 · E |  | 1 (SwitchLock (cs:232, gridSignals#4)) |
| WK-SCP0028-0054 | H2 | checkRequiredOfSpread | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 checkRequiredOfSpread "`useSaveWithValidation`(메타 INPUT_TP_CD='M')" 의 H2 5요소: PASS:3 · ERROR:2 |  | 1 (checkRequiredOfSpread) |
| WK-SCP0028-0055 | H2 | checkValidSize LOT<INC / 0값 (cs:762~773) | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 checkValidSize LOT<INC / 0값 (cs:762~773) '`useShipmentLotSizeValidation`' 의 H2 5요소: PASS:3 · ERROR:2 |  | 1 (checkValidSize LOT<INC / 0값 (cs:762~773)) |
| WK-SCP0028-0056 | H2 | siMain.SetBGColor | 하네스·환경 | H2 도구 오류 — 원장 V-a99ddb18 |  | 1 (ACT:SCP0028_Shipment_Lot_Size.SaveData:5) |
| WK-SCP0028-0057 | H2 | 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) | 하네스·환경 | H2 도구 오류 — 행 집계 — 대조표 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) '공용 `SearchArea`(conditions 5칸 **size=4** = 한 줄 3칸)' 의 H2 5요소: PASS:3 · ERROR |  | 1 (팝업 검색영역 + Find 버튼 (cs 상단 검색영역)) |
| WK-SCP0028-0058 | E3 | **저장대상 = 편집행만** (cs:582~603·631~654) | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 **저장대상 = 편집행만** (cs:582~603·631~654) "일괄입력 후보에 `CRUD_TYPE` 미주입 → EditTracker 가 편집행만 'M' " 의 E3 3요소: NA:2 · E |  | 1 (**저장대상 = 편집행만** (cs:582~603·631~654)) |
| WK-SCP0028-0059 | E3 | DataUtil.checkRequiredOfSpread | 하네스·환경 | E3 도구 오류 — 원장 V-483219d8 |  | 2 (ACT:SCP0028_Shipment_Lot_Size.SaveData:6) |
| WK-SCP0028-0060 | E3 | checkRequiredOfSpread | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 checkRequiredOfSpread "`useSaveWithValidation`(메타 INPUT_TP_CD='M')" 의 E3 3요소: NA:2 · ERROR:1 |  | 1 (checkRequiredOfSpread) |
| WK-SCP0028-0061 | E3 | checkValidSize LOT<INC / 0값 (cs:762~773) | 하네스·환경 | E3 도구 오류 — 행 집계 — 대조표 checkValidSize LOT<INC / 0값 (cs:762~773) '`useShipmentLotSizeValidation`' 의 E3 3요소: NA:2 · ERROR:1 |  | 1 (checkValidSize LOT<INC / 0값 (cs:762~773)) |
| WK-SCP0028-0062 | E4 | LOT_SIZE / Lot Size | 하네스·환경 | E4 도구 오류 — 원장 V-fe6dcb91 ASIS / 원장 V-4ff698de ASIS / 실측[T-141a62a1]: [미검증] MSG00099: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7)  |  | 2 (ACT:SCP0028_Shipment_Lot_Size.checkValid) |
| WK-SCP0028-0063 | E4 | MSG00031 | 하네스·환경 | E4 도구 오류 — 실측[T-0caf6c62]: [측정 경로 없음] MSG00031 · main/SAVE 실제 응답 표본 없음 — 가짜 응답 형식 근거 없음(요청 끊음 · 서버 미전송) · 실저장 시험(@verify CRUD)이 같은 |  | 1 (ACT:SCP0028_Shipment_Lot_Size.FindDelete) |
| WK-SCP0028-0064 | E4 | MSG00084 | 하네스·환경 | E4 도구 오류 — 원장 V-4ff698de / 실측[T-16ce7bee]: [미검증] MSG00084: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard 'if (Convert.ToInt |  | 1 (ACT:SCP0028_Shipment_Lot_Size.checkValid) |
| WK-SCP0028-0065 | E4 | MSG00084 | 하네스·환경 | E4 도구 오류 — 원장 V-4ff698de ASIS / 실측[T-a5c1bb0f]: [미검증] MSG00084: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard 'if (Convert. |  | 1 (ACT:SCP0028_Shipment_Lot_Size.checkValid) |
| WK-SCP0028-0066 | E4 | MSG00099 | 하네스·환경 | E4 도구 오류 — 원장 V-fe6dcb91 / 실측[T-fdfe4318]: [미검증] MSG00099: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard 'if (Convert.ToInt |  | 1 (ACT:SCP0028_Shipment_Lot_Size.checkValid) |
| WK-SCP0028-0067 | E4 | MSG00099 | 하네스·환경 | E4 도구 오류 — 원장 V-fe6dcb91 ASIS / 실측[T-e025353a]: [미검증] MSG00099: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard 'if (Convert. |  | 1 (ACT:SCP0028_Shipment_Lot_Size.checkValid) |
| WK-SCP0028-0068 | E4 | MSG00133 | 하네스·환경 | E4 도구 오류 — 원장 V-356aae9e / 실측[T-a48de69e]: [미검증] MSG00133: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard 'if (modiCnt==0)'  |  | 1 (ACT:SCP0028_Shipment_Lot_Size.SaveData:6) |
| WK-SCP0028-0069 | E4 | MSG00133 | 하네스·환경 | E4 도구 오류 — 원장 V-356aae9e ASIS / 실측[T-cc3cc178]: [미검증] MSG00133: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard 'if (modiCnt= |  | 1 (ACT:SCP0028_Shipment_Lot_Size.SaveData:6) |
| WK-SCP0028-0070 | E4 | MSG00284 | 하네스·환경 | E4 도구 오류 — 실측[T-4677b9e5]: [측정 경로 없음] MSG00284 · main/SAVE 실제 응답 표본 없음 — 가짜 응답 형식 근거 없음(요청 끊음 · 서버 미전송) · 실저장 시험(@verify CRUD)이 같은 |  | 1 (ACT:SCP0028_Shipment_Lot_Size.FindDelete) |
| WK-SCP0028-0071 | A6 | Query(ds) FindData (cs:368) | 하네스·환경 | A6 도구 오류 — 행 집계 — 대조표 Query(ds) FindData (cs:368) '`useTabProcQuery` o_rc1 바인딩' 의 A6 6요소: PASS:4 · NOPATH:1 · NA:1 (미실행 요소가 남아 판정필 |  | 1 (Query(ds) FindData (cs:368)) |
| WK-SCP0028-0072 | A6 | 팝업 Form_Load `//FindData();` (cs:146) | 하네스·환경 | A6 도구 오류 — 행 집계 — 대조표 팝업 Form_Load `//FindData();` (cs:146) "**'D' 만 진입 자동조회, 'I' 는 자동조회 없음**(AS-IS 파리티 복원)" 의 A6 6요소: PASS:4 · NO |  | 1 (팝업 Form_Load `//FindData();` (cs:146)) |
| WK-SCP0028-0073 | G1 | **toolbar DeleteButton remove-new (cs:21 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 **toolbar DeleteButton remove-new (cs:213~224, R4)** '`hotkeyConfig.delete = () => undefined` (버튼 노출+무동작' 의  |  | 1 (**toolbar DeleteButton remove-new (cs:21) |
| WK-SCP0028-0074 | G1 | FindButton (cs) | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 FindButton (cs) '`hotkeyConfig.search` → handleSearch' 의 G1 9요소: PASS:7 · ERROR:2 |  | 1 (FindButton (cs)) |
| WK-SCP0028-0075 | G1 | MSG00031 | 하네스·환경 | G1 도구 오류 — 원장 V-86e7f1e2 |  | 1 (ACT:SCP0028_Shipment_Lot_Size.FindDelete) |
| WK-SCP0028-0076 | G1 | MSG00284 | 하네스·환경 | G1 도구 오류 — 원장 V-a89007be |  | 1 (ACT:SCP0028_Shipment_Lot_Size.FindDelete) |
| WK-SCP0028-0077 | G1 | SetDivisionAuthCheck (cs:131~132, R1) | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 SetDivisionAuthCheck (cs:131~132, R1) 'Form `noAuth` 시 조회영역 disable + 안내, handleSearch Di' 의 G1 9요소: PASS:7  |  | 1 (SetDivisionAuthCheck (cs:131~132, R1)) |
| WK-SCP0028-0078 | G1 | `SetChangedControl` cascade (cs:158~171) | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 `SetChangedControl` cascade (cs:158~171) 'Division 변경 → From/To Site 재조회(divisionId 키) + res' 의 G1 9요소: PASS |  | 1 (`SetChangedControl` cascade (cs:158~171)) |
| WK-SCP0028-0079 | G1 | btnInput "Input" 일괄입력 팝업 (cs:260~286, R5 | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 btnInput "Input" 일괄입력 팝업 (cs:260~286, R5) 'BtnArea 커스텀 버튼(SubTitle `customButtons`) → 팝업 → GE' 의 G1 9요소: PAS |  | 1 (btnInput "Input" 일괄입력 팝업 (cs:260~286, R5) |
| WK-SCP0028-0080 | G1 | 팝업 Form_Load `//FindData();` (cs:146) | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 팝업 Form_Load `//FindData();` (cs:146) "**'D' 만 진입 자동조회, 'I' 는 자동조회 없음**(AS-IS 파리티 복원)" 의 G1 9요소: PASS:7 · ER |  | 1 (팝업 Form_Load `//FindData();` (cs:146)) |
| WK-SCP0028-0081 | G1 | 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) | 하네스·환경 | G1 도구 오류 — 행 집계 — 대조표 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) '공용 `SearchArea`(conditions 5칸 **size=4** = 한 줄 3칸)' 의 G1 9요소: PASS:7 · ERROR |  | 1 (팝업 검색영역 + Find 버튼 (cs 상단 검색영역)) |
| WK-SCP0028-0082 | X-ROW | SCP0028_Shipment_Lot_Size.CreateSpread | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 4검사 — PASS:3 · ERROR:1 |  | 1 (ACT:SCP0028_Shipment_Lot_Size.CreateSpre) |
| WK-SCP0028-0083 | X-ROW | SCP0028_Shipment_Lot_Size.FindDelete | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 10검사 — PASS:5 · ERROR:4 · NA:1 |  | 61 (ACT:SCP0028_Shipment_Lot_Size.FindDelete) |
| WK-SCP0028-0084 | X-ROW | SCP0028_Shipment_Lot_Size.InitSpread | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 9검사 — PASS:8 · ERROR:1 |  | 1 (ACT:SCP0028_Shipment_Lot_Size.InitSpread) |
| WK-SCP0028-0085 | X-ROW | SCP0028_Shipment_Lot_Size.checkValidSize | 하네스·환경 | X-ROW 도구 오류 — 진입점 집계 6검사 — ERROR:5 · PASS:1 |  | 13 (ACT:SCP0028_Shipment_Lot_Size.checkValid) |
