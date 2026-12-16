# SCP0132 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0132 |
| 명칭 | SCP0132_ConstraintOfShipmentQty (Form Text, Designer.cs:801) |
| 메뉴 위치 | 확인 필요(TB_FX_MenuItemInfo 1행 있음, 경로 미추출) |
| 버튼 | FindButton, SaveButton, EditButton |
| 그리드 | spdMain 1개, 시트 CONSTRAINT OF SHIPMENT QTY 1개 |
| 그리드 구성 | META(SCM_MST_SHEET_COLUMNS 23행) + 코드 헤더 스타일 4건 |

## 2. 화면 레이아웃

SplitContainer 없음. Dock 기준 상/하 2분할임. 높이 합계 574 = pnlCondition 75 + spdMain 499.

```
SCP0132_ConstraintOfShipmentQty (this)
├─ [상단 13%] pnlCondition  UsrConditionPanel, Dock Top, 1377x75, HidePanel
│   └─ usrLayoutControl2  Dock Fill, 1377x75
│       └─ layoutControlGroup2  1377x78
│           ├─ lblCombo1 "Division*"      250x29 → cboDivision   189x20
│           ├─ lblItemId "Model"          260x29 → txtItemId     210x21
│           ├─ lblItemIdButton            39x58  → btnItemId     35x25
│           ├─ lblPeriod "Period*"        260x29 → dCalendar     210x22
│           ├─ lblModelGroup "Model Group" 250x58 → clbModelGroup 174x21
│           ├─ lblValid "Valid"           210x29 → cboValid      167x20
│           ├─ lblStage "Stage"           210x29 → clbStage      168x21
│           ├─ lblPlanGroup "Plan Group"  250x29 → clbPlanGroup  181x21
│           ├─ lblFromSite "From Site"    250x29 → clbFromSite   187x21
│           ├─ lblToSite "To Site"        250x29 → clbToSite     187x21
│           └─ emptySpaceItem1 58x58, emptySpaceItem6/2/3/4 10x58
├─ [하단 87%] spdMain  FpSpread, Dock Fill, 1377x499
│   └─ spdMain_Sheet1  시트 CONSTRAINT OF SHIPMENT QTY
└─ [위치 미확인] usrLayoutControl1  Dock Fill, 657x184 / layoutControlGroup1 657x184
```

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition > usrLayoutControl2 | 컨트롤 Location 미추출. 행 배치 순서 확인 필요 |
| 버튼 | FindButton, SaveButton, EditButton | 프레임워크 공통 버튼. 화면 Designer 미배치 |
| 그리드 | spdMain | Dock Fill |
| 팝업 | btnItemId | 팝업 화면ID 미확인 |
| 미배치 | usrLayoutControl1, layoutControlGroup1 | parent 값 없음. 사용 여부 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당없음 | 없음 | 확인 필요(위치 미확인) |
| pnlCondition | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널(접기) |
| usrLayoutControl2 | UsrLayoutControl | usrLayoutControl2 | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | Division* | 미확인 | * 표시 있음, 검증 코드 미추출 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | Model | 없음 | 없음 | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | layoutControlItem1 | 없음 | 해당없음 | Click → btnItemId_Click | 아이콘 버튼 |
| cboValid | UsrComboBox | Valid | biz:CommonData.YesOrNo 바인딩(InitControls:171), 선택값 미확인 | 없음 | 없음 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | Period* | 미확인 | * 표시 있음, 검증 코드 미추출 | 없음 | 기간 선택(From~To) |
| clbModelGroup | UsrCheckedList2 | Model Group | 미확인 | 없음 | 없음 | Wijmo MultiSelect |
| clbStage | UsrCheckedList2 | Stage | 미확인 | 없음 | 없음 | Wijmo MultiSelect |
| spdMain | FpSpread | 없음 | 없음 | 해당없음 | TopChange, CellClick, CellDoubleClick, ClipboardPasted, EditChange, KeyDown | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 CONSTRAINT OF SHIPMENT QTY | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| clbPlanGroup | UsrCheckedList | Plan Group | 미확인 | 없음 | 없음 | Wijmo MultiSelect |
| clbFromSite | UsrCheckedList | From Site | 미확인 | 없음 | 없음 | Wijmo MultiSelect |
| clbToSite | UsrCheckedList | To Site | 미확인 | 없음 | 없음 | Wijmo MultiSelect |

- 목록 컨트롤 7개(cboDivision, clbModelGroup, clbStage, clbPlanGroup, clbFromSite, clbToSite, cboValid 제외 6개) 값 출처는 SCP.SCP0132_GET_SEARCH_INFO 후보임. 대응 미확인.

## 4. 그리드 명세

시트: CONSTRAINT OF SHIPMENT QTY (코드 시트명 "Constraint Of Shipment Qty", AddSheet CreateSpread:317, 헤더 1행, 35)

| 순번 | 컬럼 | 헤더 | 타입 | 출처 | Division별 표시 | 편집 가능 |
|---:|---|---|---|---|---|---|
| 1 | CREATED_BY | Created By | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 2 | CREATION_DATE | Creation Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 3 | DIVISION_ID | Division* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 4 | FROM_STE_ID | From Site* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 5 | FROM_YYYYMMDD | Valid From* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 6 | ITEM_ID | Item* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 7 | LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 8 | LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 9 | MDL_GR_NM | Item Group* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 10 | OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 11 | PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 12 | SAT_SIPM_MAX_QTY | Max Qty(SAT) | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 13 | SAT_SIPM_MIN_QTY | Min Qty(SAT) | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 14 | SIPM_MAX_QTY | Max Qty* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 15 | SIPM_MIN_QYT | Min Qty* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 16 | STAGE | Stage* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 17 | SUN_SIPM_MAX_QTY | Max Qty(SUN) | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 18 | SUN_SIPM_MIN_QTY | Min Qty(SUN) | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 19 | TO_STE_ID | To Site* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 20 | TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 21 | VAL_TP_CD | Type | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 22 | VALID_YN | Valid* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 23 | VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 기본 | 확인 필요 |

- 14개 Division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. 각각 23컬럼, 차이 없음.
- 순번은 grid_effective.csv 행 순서임. 메타 표시 순서 미추출.
- HARDCODED 컬럼 0개. 코드 변경은 헤더 스타일 4건(Designer.cs:604~607: HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)만 있음.
- 타입, 폭, 정렬, 편집 여부는 SetSheetHeaderColumnSCP(InitSpread:344)가 읽는 CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE, COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, UPPERCASE_APPLY_FLAG 값으로 정해짐. 값은 dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요.

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A01 | this Load | Form_Load | InitControls(171) 호출, cboValid.DataBind | biz:CommonData.YesOrNo | cboValid 목록 |
| A02 | cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 처리 미확인. Refresh 메서드 5개 연결 미확인 | 미확인 | 미확인 |
| A03 | btnItemId Click | btnItemId_Click | txtItemId.Text = itemId (cs:1048) | 미확인 | txtItemId |
| A04 | FindButton | FindData_Main | ChangeSheet(438), GetCheckedListValue(440~442) | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | spdMain 시트 CONSTRAINT OF SHIPMENT QTY |
| A05 | SaveButton | SaveData(814) → FindData_Main | 저장 뒤 재조회 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY → SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | spdMain 재조회 |
| A06 | EditButton | EditButton(404) | spdMain != null 이면 GetSheetInfo 호출함. 이후 처리 미확인 | 없음 | 미확인 |
| A07 | spdMain ClipboardPasted | SpdMain_ClipboardPasted | dtPlanGroup NAME 일치 행 CODE 로 셀 값 변경(cs:1112) | 없음 | 붙여넣은 셀 |
| A08 | 진입점 미확인 | GetSearchInfo(217) | 조회조건 목록 데이터 조회 | SCP.SCP0132_GET_SEARCH_INFO | 목록 컨트롤 대응 미확인 |
| A09 | spdMain TopChange | SpdMain_TopChange | 미확인 | 미확인 | 미확인 |
| A10 | spdMain CellClick | spdMain_CellClick | 미확인 | 미확인 | 미확인 |
| A11 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | 미확인 | 미확인 | 미확인 |
| A12 | spdMain EditChange | SpdMain_EditChange | 미확인 | 미확인 | 미확인 |
| A13 | spdMain KeyDown | SpdMain_KeyDown | 미확인 | 미확인 | 미확인 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 조회조건 필수 표시 | cboDivision "Division*", dCalendar "Period*". 검증 코드 미추출 |
| 그리드 필수 표시 | * 라벨 12개(DIVISION_ID, FROM_STE_ID, FROM_YYYYMMDD, ITEM_ID, MDL_GR_NM, OPMZ_PLAN_GR_ID, SIPM_MAX_QTY, SIPM_MIN_QYT, STAGE, TO_STE_ID, TO_YYYYMMDD, VALID_YN). 저장 전 검증 코드 미추출 |
| 메시지 원문 | 추출 0건. 확인 필요 |
| 붙여넣기 불일치 | dtPlanGroup 에 NAME 없을 때 처리 미확인 |

## 7. 권한(C/R/U/D)

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 있음 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 있음 |
| TB_FX_Favorite | 1 | 즐겨찾기 1건 |

- FindButton, SaveButton, EditButton 권한 분기 코드 추출 0건.

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread spdMain, SetSheetHeaderColumnSCP 메타 구성 | Wijmo FlexGrid, SCM_MST_SHEET_COLUMNS 23행 메타 그대로 사용 |
| 붙여넣기 | SpdMain_ClipboardPasted NAME → CODE | FlexGrid pasted 처리에 Plan Group NAME → CODE 변환 넣음 |
| 다중 선택 | UsrCheckedList, UsrCheckedList2 5개, GetCheckedListValue CODE 모음 | Wijmo MultiSelect 5개, 선택 CODE 목록 전달 |
| 조회 SP | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY 가 STRING_SPLIT 참조 | Oracle 19c 에 STRING_SPLIT 없음. 분할 로직 변환 필요 |
| 저장 SP | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 대응 함수 존재 여부 확인 필요 |
| 로그 | PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH | Oracle 측 동일 객체 존재 여부 확인 필요 |
| 조회조건 패널 | UsrConditionPanel HidePanel | 접기 가능한 조회조건 패널 |
| 컬럼명 | SIPM_MIN_QYT | 철자 유지 여부 결정 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 조회조건 컨트롤 행 배치 순서(Location 미추출) |
| 2 | usrLayoutControl1, layoutControlGroup1 위치와 사용 여부 |
| 3 | GetSearchInfo 호출 시점, 목록 컨트롤별 결과셋 대응 |
| 4 | 핸들러 6개(SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_EditChange, SpdMain_KeyDown, ClbDivision_SelectedIndexChanged) 처리 내용 |
| 5 | btnItemId 팝업 화면ID, itemId 출처 |
| 6 | 그리드 컬럼 타입, 폭, 편집 여부, 표시 순서 |
| 7 | EditButton 처리 |
| 8 | SaveButton:415 SaveData 매칭 대상 |
| 9 | 메시지 원문 |
