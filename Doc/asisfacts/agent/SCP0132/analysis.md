# SCP0132 AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0132 |
| 클래스 | SCP0132_ConstraintOfShipmentQty |
| 도메인 | SCP (06.UIL\GSCM.SCP.Forms.UIL\Master) |
| Form Text | "SCP0132_ConstraintOfShipmentQty" (Designer.cs:801) |
| 프로젝트 | SCP0132_ConstraintOfShipmentQty.csproj, .sln 미등록 전용 프로젝트이며 current 로 취급함 |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | Properties\Resources.Designer.cs | 64 |
| current | Properties\Settings.Designer.cs | 27 |
| current | SCP0132_ConstraintOfShipmentQty.cs | 1125 |
| current | SCP0132_ConstraintOfShipmentQty.Designer.cs | 872 |
| shared | 없음 | |
| legacy | 없음 | |

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\`

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| 조회 버튼(FindButton) | FindButton > FindData_Main | 464 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| 저장 버튼(SaveButton) | SaveButton > SaveData | 814 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |
| 저장 버튼(SaveButton) | SaveButton > SaveData > FindData_Main | 464 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| this.Load | Form_Load > InitControls | 171 | biz:CommonData.YesOrNo | BIZ_MATCH | 없음 |
| 진입점 미연결 | <field:dtValidYn> | 50 | biz:CommonData.YesOrNo | BIZ_MATCH | 없음 |
| 진입점 미연결 | GetSearchInfo | 217 | SCP.SCP0132_GET_SEARCH_INFO | MATCH | SCP0132_GET_SEARCH_INFO |

- 저장 뒤 FindData_Main 재조회 경로 있음 (SaveData > FindData_Main).
- GetSearchInfo 를 부르는 진입점이 정적 추출에서 연결되지 않음. 호출 위치 확인 필요.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 | 없음 | Data.Common[Type.YesOrNo] > Data.CallBizData |
| SCP.SCP0132_GET_SEARCH_INFO | MATCH | 1 | SCP0132_GET_SEARCH_INFO | SELECT SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SCP_MST_FINAL_ITEM |
| SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | 1 | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | SELECT SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, REF STRING_SPLIT |
| SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | 1 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 위치 | 처리 내용 |
|---|---|---|---|---|
| this | Load | Form_Load | .ctor:141 | InitControls 호출, cboValid 에 YesOrNo 바인딩함 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:350 | 확인 필요 |
| this.spdMain | CellClick | spdMain_CellClick | InitEvent:351 | 확인 필요 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:352 | 확인 필요 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:353 | 붙여넣은 Plan Group 이름(NAME)을 dtPlanGroup 에서 찾아 CODE 로 바꿈 (cs:1112) |
| this.spdMain | EditChange | SpdMain_EditChange | InitEvent:354 | 확인 필요 |
| this.spdMain | KeyDown | SpdMain_KeyDown | InitEvent:355 | 확인 필요 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:356 | txtItemId.Text 에 itemId 값을 넣음 (cs:1048) |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:358 | 확인 필요 |

- 핸들러 이름이 ClbDivision_SelectedIndexChanged 이고 대상 컨트롤은 cboDivision(UsrCombo)임.
- Division 기준 목록 갱신 메서드 5개가 있음: RefreshPlanGroupByDivision(267), RefreshSiteByDivision(274), RefreshStageByDivision(294), RefreshStageByModelGroup(302), RefreshItemByDivision(310). 핸들러와 연결 여부 확인 필요.

## 5. Grid 구성 방식

구성 방식: META(프레임워크) (+코드 표시/라벨 변경)

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:317 | AddSheet(spdMain, SpdSheet.shtMain = "Constraint Of Shipment Qty", 1, 1, 35) |
| 시트 정보 | CreateSpread:318 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| 시트 전환 | CreateSpread:319, FindData_Main:438 | ChangeSheet(SpdSheet.shtMain) |
| 시트 초기화 | InitSpread:330 | InitSheet(SpdSheet.shtMain) |
| 메타 컬럼 생성 | InitSpread:344 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| 코드 표시 변경 | Designer.cs:604~607 | ColumnHeaderDefaultEnhanced 스타일의 HorizontalAlignment General, NoteIndicatorColor Red, VerticalAlignment General |

- 메타 테이블: SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0132, 시트 CONSTRAINT OF SHIPMENT QTY, 23행.
- 코드에서 컬럼을 추가하거나 숨기는 호출 없음.

### 5-1. Division별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| CONSTRAINT OF SHIPMENT QTY | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 |

- 14개 Division 모두 표시 23컬럼, 선택 컬럼 0개. Division별 차이 없음.
- 분기 조건 판단불가 0건.

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSearchInfo(217) 호출 진입점 | flow.csv 진입점 미연결 |
| 2 | dtValidYn 필드(50) 사용처 | flow.csv 진입점 미연결 |
| 3 | SaveButton:415 의 SaveData 가 프레임워크 PersonalSettingPopup.SaveData 로 매칭됨. 화면 SaveData(814)와 같은 메서드인지 확인 필요 | Fact Pack 4-2 |
| 4 | 이벤트 핸들러 6개 처리 내용 (TopChange, CellClick, CellDoubleClick, EditChange, KeyDown, SelectedIndexChanged) | 정적 추출 범위 밖 |
| 5 | btnItemId_Click 의 itemId 값 출처 (팝업 여부) | cs:1048 대입만 추출됨 |
| 6 | 메타 컬럼명 SIPM_MIN_QYT 철자 | grid_effective.csv 원문, Max 쪽은 SIPM_MAX_QTY |
| 7 | PRE_KEY_VALUES 컬럼 표시 여부 | 메타 기준 기본 표시, 화면 실측 미확인 |
| 8 | usrLayoutControl1(657x184), layoutControlGroup1 배치 위치 | parent 값 없음 |
| 9 | EditButton(404) 동작 | GetSheetInfo 호출만 추출됨 |
