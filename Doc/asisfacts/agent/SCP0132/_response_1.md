=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0132 소스 링크

| 약칭 | 경로 |
|---|---|
| cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs |
| designer | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs |

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | <field:dtValidYn> | 50 | biz:CommonData.YesOrNo |
| cs | InitControls | 171 | biz:CommonData.YesOrNo, cboValid DataBind |
| cs | GetSearchInfo | 217 | SCP.SCP0132_GET_SEARCH_INFO |
| cs | FindData_Main | 464 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| cs | SaveData | 814 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | .ctor | 141 | this.Load += Form_Load |
| cs | InitEvent | 350 | spdMain.TopChange += SpdMain_TopChange |
| cs | InitEvent | 351 | spdMain.CellClick += spdMain_CellClick |
| cs | InitEvent | 352 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| cs | InitEvent | 353 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| cs | InitEvent | 354 | spdMain.EditChange += SpdMain_EditChange |
| cs | InitEvent | 355 | spdMain.KeyDown += SpdMain_KeyDown |
| cs | InitEvent | 356 | btnItemId.Click += btnItemId_Click |
| cs | InitEvent | 358 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## 3. 조회조건 값 수집

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | RefreshPlanGroupByDivision | 267 | GetCheckedListValue |
| cs | RefreshSiteByDivision | 274 | GetCheckedListValue |
| cs | RefreshStageByDivision | 294 | GetCheckedListValue |
| cs | RefreshStageByModelGroup | 302 | GetCheckedListValue |
| cs | RefreshItemByDivision | 310 | GetCheckedListValue |
| cs | FindData_Main | 440 | GetCheckedListValue |
| cs | FindData_Main | 441 | GetCheckedListValue |
| cs | FindData_Main | 442 | GetCheckedListValue |
| cs | btnItemId_Click | 1048 | txtItemId.Text = itemId |
| cs | SpdMain_ClipboardPasted | 1112 | dtPlanGroup NAME → CODE 변환 |

## 4. Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | CreateSpread | 317 | AddSheet "Constraint Of Shipment Qty" |
| cs | CreateSpread | 318 | GetSheetInfo |
| cs | CreateSpread | 319 | ChangeSheet |
| cs | InitSpread | 330 | InitSheet SpdSheet.shtMain |
| cs | InitSpread | 344 | SetSheetHeaderColumnSCP |
| cs | EditButton | 404 | GetSheetInfo, if(spdMain != null) |
| cs | SaveButton | 415 | SaveData 호출 |
| cs | FindData_Main | 438 | ChangeSheet SpdSheet.shtMain |
| designer | InitializeComponent | 604 | HorizontalAlignment General |
| designer | InitializeComponent | 605 | NoteIndicatorColor Red |
| designer | InitializeComponent | 606 | Parent "ColumnHeaderDefaultEnhanced" |
| designer | InitializeComponent | 607 | VerticalAlignment General |

## 5. 컨트롤 선언과 라벨

| 파일 | 대상 | 줄 | 내용 |
|---|---|---:|---|
| designer | pnlCondition | 115, 118, 120 | Dock Top, Size 1377x75, HidePanel |
| designer | lblCombo1 | 426, 434 | cboDivision, "Division*" |
| designer | lblItemId | 454, 462 | txtItemId, "Model" |
| designer | lblItemIdButton | 469, 477 | btnItemId, "layoutControlItem1" |
| designer | lblPeriod | 522, 530 | dCalendar, "Period*" |
| designer | lblModelGroup | 537, 545 | clbModelGroup, "Model Group" |
| designer | lblValid | 550, 559 | cboValid, "Valid" |
| designer | lblStage | 566, 574 | clbStage, "Stage" |
| designer | spdMain | 582, 587 | Dock Fill, Size 1377x499 |
| designer | lblPlanGroup | 671, 679 | clbPlanGroup, "Plan Group" |
| designer | lblFromSite | 725, 733 | clbFromSite, "From Site" |
| designer | lblToSite | 779, 787 | clbToSite, "To Site" |
| designer | this | 801 | "SCP0132_ConstraintOfShipmentQty" |

=== FILE: web_components.md ===
# SCP0132 화면 컴포넌트

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 단일 선택 콤보 | 필수 표시 * 있음, 값 변경 시 ClbDivision_SelectedIndexChanged |
| txtItemId | UsrMultiLineEditor | Model | 여러 줄 입력 | |
| btnItemId | UsrButton | layoutControlItem1 | 아이콘 버튼 | 클릭 시 txtItemId 값 채움, 라벨은 기본 이름 그대로임 |
| dCalendar | UsrDateRangePicker3 | Period* | 기간 선택(From~To) | 필수 표시 * 있음 |
| clbModelGroup | UsrCheckedList2 | Model Group | 다중 선택 콤보 | 높이 58, 2행 차지 여부 확인 필요 |
| cboValid | UsrComboBox | Valid | 단일 선택 콤보 | YesOrNo 바인딩 |
| clbStage | UsrCheckedList2 | Stage | 다중 선택 콤보 | |
| clbPlanGroup | UsrCheckedList | Plan Group | 다중 선택 콤보 | |
| clbFromSite | UsrCheckedList | From Site | 다중 선택 콤보 | |
| clbToSite | UsrCheckedList | To Site | 다중 선택 콤보 | |
| spdMain | FpSpread | 없음 | Wijmo FlexGrid | 편집, 붙여넣기 이벤트 있음 |
| pnlCondition | UsrConditionPanel | 없음 | 조회조건 영역 | HidePanel 유형 |

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | Size |
|---|---|---|---|
| 상단 | pnlCondition | Top | 1377x75 |
| 하단 | spdMain | Fill | 1377x499 |

- SplitContainer 없음. 상/하 2영역, 높이 비율 75 : 499 (상단 13%, 하단 87%).
- 조회조건 컨트롤 Location 미추출. 행 배치 순서 확인 필요.
- usrLayoutControl1(657x184) 위치 확인 필요.

## 3. 시트별 Grid 컬럼

시트: CONSTRAINT OF SHIPMENT QTY (코드 시트명 "Constraint Of Shipment Qty")

| 순번 | 컬럼 | 라벨 원문 | 출처 | 표시 |
|---:|---|---|---|---|
| 1 | CREATED_BY | Created By | META | 기본 |
| 2 | CREATION_DATE | Creation Date | META | 기본 |
| 3 | DIVISION_ID | Division* | META | 기본 |
| 4 | FROM_STE_ID | From Site* | META | 기본 |
| 5 | FROM_YYYYMMDD | Valid From* | META | 기본 |
| 6 | ITEM_ID | Item* | META | 기본 |
| 7 | LAST_UPDATE_DATE | Last Update Date | META | 기본 |
| 8 | LAST_UPDATED_BY | Last Updated By | META | 기본 |
| 9 | MDL_GR_NM | Item Group* | META | 기본 |
| 10 | OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| 11 | PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| 12 | SAT_SIPM_MAX_QTY | Max Qty(SAT) | META | 기본 |
| 13 | SAT_SIPM_MIN_QTY | Min Qty(SAT) | META | 기본 |
| 14 | SIPM_MAX_QTY | Max Qty* | META | 기본 |
| 15 | SIPM_MIN_QYT | Min Qty* | META | 기본 |
| 16 | STAGE | Stage* | META | 기본 |
| 17 | SUN_SIPM_MAX_QTY | Max Qty(SUN) | META | 기본 |
| 18 | SUN_SIPM_MIN_QTY | Min Qty(SUN) | META | 기본 |
| 19 | TO_STE_ID | To Site* | META | 기본 |
| 20 | TO_YYYYMMDD | Valid To* | META | 기본 |
| 21 | VAL_TP_CD | Type | META | 기본 |
| 22 | VALID_YN | Valid* | META | 기본 |
| 23 | VALUE_DESCRIPTION | Description | META | 기본 |

- 순번은 grid_effective.csv 행 순서임. 메타 DISPLAY 순서 미추출.
- 코드 하드코딩 컬럼 0개. 코드 변경은 헤더 스타일 4건(Designer.cs:604~607)만 있음.
- Division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 모두 23컬럼 표시, 차이 없음.
- 컬럼 속성(COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE, HORIZONTAL_ALIGN_CODE 등) 값은 Fact Pack 에 없음. dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| CONSTRAINT OF SHIPMENT QTY | META+코드연결 | AddSheet(CreateSpread:317), ChangeSheet(CreateSpread:319, FindData_Main:438), SetSheetHeaderColumnSCP(InitSpread:344) |

- 시트 1개, 다른 시트와 연결 없음.

=== FILE: oracle_migration.md ===
# SCP0132 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 참조 테이블 | EXEC 체인 | 기타 참조 |
|---|---|---|---|---|
| SCP0132_GET_SEARCH_INFO | GetSearchInfo:217 | SELECT SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SCP_MST_FINAL_ITEM | 없음 | 없음 |
| SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | FindData_Main:464 | SELECT SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY | 없음 | STRING_SPLIT |
| SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SaveData:814 | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 3개 SP 모두 FoxQuery 등록 상태 MATCH.

## 2. 공통코드 분기

| 호출 | 분기 | 처리 | 테이블 |
|---|---|---|---|
| biz:CommonData.YesOrNo (InitControls:171) | UsrComboBox.DataBind case Type.YesOrNo | Data.Common > Data.CallBizData | 확인 필요 |
| biz:CommonData.YesOrNo (<field:dtValidYn>:50) | Data.Common case Type.YesOrNo | Data.CallBizData | 확인 필요 |

- 바인딩 메타 컬럼 CODE, NAME.

## 3. FoxQuery 미등록, 직접호출 SP

- 미등록 SP 0건, 직접 SQL 호출 0건.

## 4. 전환 확인 포인트

| 번호 | SP | 확인 내용 |
|---:|---|---|
| 1 | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | MSSQL STRING_SPLIT 사용. Oracle 문자열 분리 함수로 바꿔야 함 |
| 2 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 함수 Oracle 존재 여부 확인 필요 |
| 3 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | PR_SCM_SYS_LOG_BATCH Oracle 전환 여부 확인 필요 |
| 4 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | 1개 테이블 INSERT, UPDATE, DELETE 분기. 행 상태 구분 파라미터와 PRE_KEY_VALUES 컬럼 사용 방식 확인 필요 |
| 5 | SCP0132_GET_SEARCH_INFO | 참조 테이블 6개 Oracle 존재 여부 확인 필요. 결과셋 수와 화면 콤보 대응 확인 필요 |
| 6 | 3개 SP 공통 | SP 본문 미포함. ISNULL, GETDATE, DATEADD 등 다른 MSSQL 키워드 잔존 여부 미확인 |
| 7 | 메타 | SCM_MST_SHEET_COLUMNS SIPM_MIN_QYT 컬럼명과 SP 결과 컬럼명 일치 여부 확인 필요 |

- dbo.SCM_ADM_DB_SCRIPT_BACKUP 에 SCP0132 값 27행 있음. 스크립트 이력 비교 대상임.

## 5. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0132_GET_SEARCH_INFO | SELECT 6개 테이블, MSSQL 전용 함수 추출 0건 |
| SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | SELECT 1개 테이블, STRING_SPLIT 1종 |
| SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | DML 3종 1개 테이블, 로그 SP EXEC 1건, 사용자 함수 2종 |

=== FILE: tobe_design.md ===
# SCP0132 TO-BE 설계

## 1. 조회조건

| 컨트롤 | 라벨 원문 | 입력 유형 | 필수 표시 | 값 출처 |
|---|---|---|---|---|
| cboDivision | Division* | 단일 선택 | 있음 | 확인 필요 |
| txtItemId | Model | 여러 줄 입력 | 없음 | btnItemId 클릭 결과 |
| dCalendar | Period* | 기간 | 있음 | 없음 |
| clbModelGroup | Model Group | 다중 선택 | 없음 | 확인 필요 |
| cboValid | Valid | 단일 선택 | 없음 | biz:CommonData.YesOrNo |
| clbStage | Stage | 다중 선택 | 없음 | 확인 필요 |
| clbPlanGroup | Plan Group | 다중 선택 | 없음 | 확인 필요 |
| clbFromSite | From Site | 다중 선택 | 없음 | 확인 필요 |
| clbToSite | To Site | 다중 선택 | 없음 | 확인 필요 |

- FindData_Main:440~442 에서 체크 목록 3개 값을 GetCheckedListValue 로 모음. 대상 컨트롤 3개 이름 확인 필요.
- 목록 컨트롤 값 출처 후보: SCP0132_GET_SEARCH_INFO (SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL 등 참조). 결과셋과 컨트롤 대응 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 |
|---|---|---|
| 화면 진입 | Form_Load > InitControls | YesOrNo 공통코드 조회 |
| 조회조건 목록 | GetSearchInfo | SCP0132_GET_SEARCH_INFO 기반 조회 API, 진입점 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | Refresh*ByDivision 5개 메서드 연동 여부 확인 필요 |
| 조회 | FindButton > FindData_Main | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY 기반 조회 API |
| 저장 | SaveButton > SaveData | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY 기반 저장 API, 저장 뒤 재조회 |
| 편집 | EditButton | 확인 필요 |
| Model 선택 | btnItemId_Click | txtItemId 값 채움, 팝업 여부 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | Plan Group 이름 → 코드 변환을 Grid 붙여넣기 처리에 넣음 |
| Grid 셀 이벤트 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_EditChange, SpdMain_KeyDown | 처리 내용 확인 필요 |

## 3. Division별 Grid 변형

| 시트 | Division 수 | 표시 컬럼 | 차이 |
|---|---:|---:|---|
| CONSTRAINT OF SHIPMENT QTY | 14 | 23 | 없음 |

- 메타 SCM_MST_SHEET_COLUMNS 23행으로 구성함. 코드 추가 컬럼 없음.

## 4. 권한(C/R/U/D)

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| dbo.TB_FX_GroupMenuAuth | 3 | 그룹별 C/R/U/D 값 확인 필요 |
| dbo.TB_FX_MenuItemInfo | 1 | 메뉴 등록 있음 |
| dbo.TB_FX_ProgramInfo | 1 | 프로그램 등록 있음 |
| dbo.TB_FX_Favorite | 1 | 즐겨찾기 1건 |

- 화면 버튼: FindButton, SaveButton, EditButton. 버튼별 권한 분기 코드 추출 0건.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | GetSearchInfo 호출 시점 |
| 2 | Division 변경 시 갱신되는 목록 범위 |
| 3 | 저장 대상 행 구분과 PRE_KEY_VALUES 사용 방식 |
| 4 | Grid 셀 이벤트 5개 처리 내용 |
| 5 | btnItemId 팝업 화면ID |
| 6 | TB_FX_GroupMenuAuth 3행 권한 값 |
| 7 | SIPM_MIN_QYT 컬럼명 유지 여부 |
| 8 | Grid 컬럼 순서, 폭, 셀 유형 (SCM_MST_SHEET_COLUMNS 원문 확인) |
