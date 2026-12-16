# SCP0013 화면설계서 (Production Plan Line)

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0013 |
| 화면명 | Production Plan Line(클래스 SCP0013_ProductionPlanLine) |
| 팝업 | SCP0013_ProductionPlanLineLoadPopup, Text "Line Load(%) Popup" |
| 메뉴 위치 | 확인 필요 |
| 시트 | Line(본 화면 spdMain), LinLoad(팝업 spdMain) |
| Grid 구성 | HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED |
| 공통 버튼 | FindButton(조회), SaveButton(저장) |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 없음. 분할은 Dock 값과 controls.csv parent 체인으로 정함.

### 2-1. 본 화면

```
SCP0013_ProductionPlanLine (this)
├─ usrConditionPanel1  [Dock Top, 1336×97, UsrPanelType HidePanel]  ← 조회조건 영역, 높이 97px 고정
│   └─ usrLayoutControl2  [Dock Fill, 1336×97, Text "usrLayoutControl2"]
│       ├─ 콤보: cboDivision, cboOperationGroup, cboPlanDate, cboPlanType, cboPlanSeq, cboBucketType
│       ├─ 체크 목록: cboCellTypeGr, cboElectrode, clbPlantSite, clbLine, clbExtraSpec
│       ├─ 입력: dCalendar, txtItemId, txtModel, txtNickName
│       ├─ 체크박스: chkAll, chkSum, chkLineAssign
│       └─ 버튼: btnItemId, btnW26, btnW52, btnWLast, btnLoad, btnFix, btnUnfix, btnNew, btnMeasure
├─ spdMain  [parent this, Dock 확인 필요, Size 확인 필요]  ← 그리드 영역, 나머지 높이
│   └─ spdMain_Sheet1 → 시트 Line
└─ usrButton1  [parent 없음, 75×23]  ← 배치 위치 확인 필요
```

| 영역 | 높이 | 비율 |
|---|---|---|
| 조회조건 usrConditionPanel1 | 97px | 폼 전체 높이 미추출, 비율 확인 필요 |
| 그리드 spdMain | 나머지 | 확인 필요 |

조회조건 LayoutControlItem 크기(props.csv 확인분): Division 220×25, Operation Group* 201×25, Cell Type Gr 209×25, Electrode 161×25, Extra Spec 161×25, W26, W52, W 버튼 칸 60×25. 나머지 항목 좌표 확인 필요.

### 2-2. 팝업 SCP0013_ProductionPlanLineLoadPopup

```
SCP0013_ProductionPlanLineLoadPopup (this, Text "Line Load(%) Popup")
├─ usrConditionPanel1  [Dock Top, 1199×52, HidePanel]  ← 8.5% (52/613)
│   └─ usrLayoutControl2  [Dock Fill, 1199×52]
│       ├─ baseInfoLbl  [EmptySpaceItem 619×32, Text = lblTxt]
│       ├─ emptySpaceItem1  [371×32]
│       └─ layoutControlItem6 [189×32] → btnButtonList [185×28]
├─ spdMain  [Dock Fill, 1199×561]  ← 91.5% (561/613)
│   └─ spdMain_Sheet1 → 시트 LinLoad
└─ usrLayoutControl1  [Dock Fill, 657×184, parent 미추출]  ← 사용 위치 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl(팝업) | 확인 필요 | | | | 레이아웃 영역 |
| usrConditionPanel1 | UsrConditionPanel(본 화면, 팝업) | 없음 | HidePanel | | | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl(본 화면, 팝업) | "usrLayoutControl2" | | | | 조회조건 레이아웃 |
| btnButtonList | UsrButtonList(팝업) | 확인 필요 | | | btnButtonList_UsrButtonList_Click_Detected | 팝업 버튼 묶음 |
| spdMain | FpSpread(본 화면, 팝업) | 없음 | | | SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트 Line / LinLoad | | | dsdmLine.Changed → SpdMain_Changed | FlexGrid 데이터 |
| usrButton1 | UsrButton | 확인 필요 | | | 없음 | 용도 확인 필요 |
| dCalendar | UsrDateRangePicker3 | 확인 필요 | GetDayRange 결과 | 확인 필요 | 없음 | Wijmo InputDate 2개(기간) |
| chkAll | UsrCheckBox | "ALL" | 확인 필요 | N | ChkAll_CheckedChanged | 체크박스 |
| btnWLast | UsrButton | "W" | | | BtnWLast_Click | 버튼 |
| btnW52 | UsrButton | "W52" | | | BtnW52_Click | 버튼 |
| btnW26 | UsrButton | "W26" | | | BtnW26_Click | 버튼 |
| clbLine | UsrCheckedList2 | 확인 필요 | `SCP.SCP0013_GET_LINE_LIST` 결과 | 확인 필요 | 없음 | Wijmo MultiSelect |
| clbPlantSite | UsrCheckedList2 | 확인 필요 | 확인 필요 | 확인 필요 | ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| btnLoad | UsrButton | "Load%" | | | BtnLoad_Click | 버튼, 팝업 열기 |
| btnUnfix | UsrButton | "Unfix" | | | btnUnfix_Click | 버튼 |
| btnFix | UsrButton | "Fix" | 활성 여부 Set_FixButtonEnabled 결정 | | btnFix_Click | 버튼 |
| btnItemId | UsrButton | 확인 필요 | | | btnItemId_Click | 버튼 |
| txtItemId | UsrTextBox | 확인 필요 | | N | 없음 | input text |
| cboOperationGroup | UsrCombo | "Operation Group*" | 확인 필요 | Y | CboOperationGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanSeq | UsrCombo | 확인 필요(LayoutItem SEQ) | 확인 필요 | 확인 필요 | CboPlanSeq_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanDate | UsrCombo | 확인 필요(LayoutItem PlanDate) | 확인 필요 | 확인 필요 | CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanType | UsrCombo | 확인 필요(LayoutItem PlanType) | 확인 필요 | 확인 필요 | CboPlanType_SelectedIndexChanged | Wijmo ComboBox |
| cboBucketType | UsrCombo | 확인 필요(LayoutItem lblBucket) | `DM.DM0003_GET_BUCKET_TYPE_CODE` 결과. 값 DAILY, WEEKLY, MONTHLY | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| cboElectrode | UsrCheckedList | "Electrode" | LookupCommon 코드 확인 필요 | N | 없음 | Wijmo MultiSelect |
| btnNew | UsrButton | "NEW" | | | BtnNew_Click | 버튼 |
| txtNickName | TextBox | 확인 필요 | | N | 없음 | input text |
| btnMeasure | UsrButton | 확인 필요 | | | BtnMeasure_Click | 버튼 |
| chkSum | UsrCheckBox | "Sum" | Checked true, Visible false | N | chkSum_CheckedChanged | 숨김 체크박스 |
| cboCellTypeGr | UsrCheckedList | "Cell Type Gr" | 확인 필요 | N | CboCellTypeGr_SelectedIndexChanged | Wijmo MultiSelect |
| chkLineAssign | UsrCheckBox | "Line Assign" | Checked true, Visible false | N | 없음 | 숨김 체크박스 |
| txtModel | UsrTextBox | 확인 필요(LayoutItem layModel) | | N | 없음 | input text |
| clbExtraSpec | UsrCheckedList2 | "Extra Spec" | `SCP.SCP0013_GET_EXTRA_SPEC` 결과(진입점 확인 필요) | N | 없음 | Wijmo MultiSelect |

## 4. 그리드 명세

### 4-1. Line (본 화면, META+코드연결)

메타 컬럼(SCM_MST_SHEET_COLUMNS 27행, SetSheetHeaderColumn@InitSpread:331). 컬럼 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출, 확인 필요. 편집 가능 여부는 FIXED_FLAG, is_editable 값 미추출, 확인 필요.

| 컬럼 | 헤더 | 출처 | 40 | 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 편집 |
|---|---|---|---|---|---|---|
| DIVISION_ID | Div | META | 표시 | 표시 | 표시 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | META | 표시 | 표시 | 표시 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | META | 표시 | 표시 | 표시 | 확인 필요 |
| OPERATION_ID | Operation ID | META | 표시 | 표시 | 표시 | 확인 필요 |
| LINE_ID | Line | META | 표시 | 표시 | 표시 | 확인 필요 |
| ITEM_ID | Material | META | 표시 | 표시 | 표시 | 확인 필요 |
| MODEL_ID | Model | META | 표시 | 표시 | 표시 | 확인 필요. SetColumnModelVisible 대상 여부 확인 필요 |
| NICK_NAME | Nick Name | META | 표시 | 표시 | 표시 | 확인 필요 |
| MEASURE_NAME | Measure | META | 표시 | 표시 | 표시 | 확인 필요 |
| EXTRA_SPEC | Extra Spec | META + 코드 370 | 표시 | 숨김 | 숨김 | 확인 필요 |
| CELL_TYPE_GROUP_CODE | Cell Type Gr | META + 코드 346, 348, 356 | 표시 | 숨김 | 숨김 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | META + 코드 341, 354 | 숨김 | 숨김 | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | META + 코드 342, 355 | 숨김 | 숨김 | 표시 | 확인 필요 |
| UNIT | Unit | META + 코드 343, 360, 365 | 숨김 | 숨김 | Operation Group "E" 표시 | 확인 필요 |
| CELL_ID | Cell Model | META + 코드 350, 361, 366 | 숨김 | 숨김 | Operation Group "E" 표시 | 확인 필요 |
| CP_KEY, DIVISION_NAME, FIX_KEY, FROM_YYYYMMDD, KEY_IDX, MEASURE, OPERATION_GROUP, PLAN_SEQ, PLAN_START_YYYYMMDD, PLAN_TYPE, SCM_SITE_ID, TO_YYYYMMDD | 컬럼명 또는 Div, Measure, Operation Group, Plant Site Id | META 숨김 | 숨김 | 숨김 | 숨김 | 해당 없음 |

날짜 컬럼(DB루프, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 dsSpdTitle):

| 조건 | 생성 | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME 에 "B_" 포함 | AddTextColumn | 0 | 숨김 |
| 그 외 | AddNumColumn | 70 | 표시. DAY_CODE "SAT" 파랑, "SUN" 빨강 |

| cboBucketType | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | 1220 표시, 1225 chkSum.Checked. 최종값 확인 필요 | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| MONTHLY | 숨김 | 숨김 | 표시 |

헤더 3행. 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, "SUM" 헤더 병합 있음. 날짜 컬럼 편집 가능 범위는 SCP0013_GET_PLAN_EDIT_INFO 결과(edit_start_date, is_editable 등)로 정함, 조건식 확인 필요.

### 4-2. LinLoad (팝업, 코드 하드코딩 전용)

| 순서 | 컬럼 | 헤더 | 타입 | 폭 | 출처 | 편집 |
|---:|---|---|---|---:|---|---|
| 1 | SCM_SITE_ID | Plant Site | Combo | 150 | HARDCODED(157), 데이터 Data_SCP.Common(AllPlantSite) | 확인 필요 |
| 2 | FACTORY_NAME | Building | Text | 160 | HARDCODED(158) | 확인 필요 |
| 3 | OPERATION_ID | Operation | Combo | 150 | HARDCODED(159), LookupCommon SCP_PLAN_OPERATION | 확인 필요 |
| 4 | LINE_NAME | Line | Text | 80 | HARDCODED(160) | 확인 필요 |
| 5~ | 날짜 컬럼 | COLUMN_LABEL_NAME | Num 70 / Text 0 | | DB루프(321, 325) | 확인 필요 |

1~4 컬럼은 ColumnHeaderSpanRow(162~165)로 헤더 행 병합함. 날짜 컬럼 D_ 숨김, W_ 표시, M_ 숨김(SetSpreadColumn 394~404). 14개 division 차이 없음.

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load(본 화면) | InitControls, GetSpdTitle2, CreateSpread | `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCM.SCM_SYS_GET_SPREAD_TITLE`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | cboBucketType, dCalendar, Line 헤더 |
| FindButton | FindButton | Get_IsEditInfo, FindData_Main | `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Line 데이터, Fix 셀 색, 편집 영역 색 |
| SaveButton | SaveButton | SaveData_Line_DT | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanLine], `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | 저장 후 재조회 |
| btnFix | btnFix_Click | Get_IsSaveYn, SaveData_FixInfo | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanFix], `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | Fix 저장 후 재조회 |
| btnUnfix | btnUnfix_Click | Get_IsSaveYn, SaveData_FixInfo | btnFix 와 같음 | Unfix 저장 후 재조회 |
| btnNew | BtnNew_Click | FindData_Main, Get_IsEditInfo, Get_IsSaveYn | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 조회와 차이 확인 필요 |
| btnMeasure | BtnMeasure_Click | InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Line 헤더 재생성 |
| btnW26 | BtnW26_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnW52 | BtnW52_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnWLast | BtnWLast_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnLoad | BtnLoad_Click | GetCheckedListValue 917, 931~933 | 정적 연결 없음 | 팝업 호출 확인 필요 |
| btnItemId | btnItemId_Click | GetCheckedListValue 826 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 버킷 컬럼 표시 |
| chkSum 변경 | chkSum_CheckedChanged | 확인 필요 | 없음 | M_, W_ 표시(SetSpreadColumn 기준) |
| chkAll 변경 | ChkAll_CheckedChanged | InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Line 헤더 재생성 |
| cboOperationGroup 변경 | CboOperationGroup_SelectedIndexChanged | InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | UNIT, CELL_ID 표시 변경(EE) |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | InitSpread, GetLastRange | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | division 컬럼 표시, 기간 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | Set_FixButtonEnabled, InitSpread, GetDayRange | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP.SCM0001_GET_SCP_DAY_PERIOD` | btnFix 활성, 기간 |
| cboPlanType 변경 | CboPlanType_SelectedIndexChanged | Set_FixButtonEnabled, InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | btnFix 활성 |
| cboPlanSeq 변경 | CboPlanSeq_SelectedIndexChanged | Set_FixButtonEnabled, InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | btnFix 활성 |
| cboCellTypeGr 변경 | CboCellTypeGr_SelectedIndexChanged | GetLineList | `SCP.SCP0013_GET_LINE_LIST` | clbLine 목록 |
| 셀 값 변경 | SpdMain_Changed | CalculateSum, CalculateDailyQty, CalculateDailyQty2 | 없음 | 합계, 일 수량 |
| 셀 클릭 | SpdMain_CellClick | 확인 필요 | 없음 | 확인 필요 |
| 셀 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| 붙여넣기 전 | SpdMain_ClipboardPasting | 확인 필요 | 없음 | 확인 필요 |
| 붙여넣기 후 | SpdMain_ClipboardPasted | 확인 필요 | 없음 | 확인 필요 |
| 팝업 Load | Form_Load(팝업) | FindDataMain, InitSpread | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | LinLoad 데이터 |
| 팝업 버튼 | btnButtonList_UsrButtonList_Click_Detected | FindDataMain, InitSpread | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | LinLoad 재조회 |
| 진입점 미연결 | GetExtraSpecAll(469) | 확인 필요 | `SCP.SCP0013_GET_EXTRA_SPEC` | clbExtraSpec 목록 추정 불가, 확인 필요 |
| 진입점 미연결 | GetLastPlanVersion(1922) | 콤보 핸들러 해제 후 값 설정, 재연결 | `SCP.SCP0011_GET_LAST_PLAN_VERSION` | cboPlanDate, cboPlanType, cboPlanSeq |
| 진입점 미연결 | 필드 dtElectrodeType(77), 팝업 dtOperation(40) | 코드 목록 조회 | `biz:CommonData.CommonDataList` [code=LookupCommon] | cboElectrode, LinLoad OPERATION_ID 콤보 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | cboDivision "Division*", cboOperationGroup "Operation Group*". 빈 값 메시지 원문 확인 필요 |
| 저장 가능 판정 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 결과로 저장, Fix, Unfix 진행 여부 판정함. 차단 메시지 확인 필요 |
| 저장 결과 | result_code, err_code, err_message 읽음. 표시 메시지 원문 확인 필요 |
| Fix 결과 | result_code, result_cnt, err_message 읽음. 표시 메시지 원문 확인 필요 |
| 편집 영역 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` 결과 is_editable, edit_start_date, confirm_yn, date_chk 등으로 편집 가능 셀 판정함. 조건식 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| C/R/U/D 값 | Fact Pack 에 없음, 확인 필요 |
| 기록 사용자 | 저장 파라미터 p_user_id, p_program_id |
| 버튼 활성 | btnFix 는 Set_FixButtonEnabled 가 결정함. btnUnfix, SaveButton 활성 조건 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| Grid | FpSpread, 헤더 3행 병합 | Wijmo FlexGrid, columnHeaders 3행 + allowMerging |
| 날짜 컬럼 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 InitSpreadDateColumn 루프 생성 | 같은 결과로 컬럼 배열 동적 생성. "B_" 컬럼 숨김, SAT/SUN 글자색 유지 |
| 버킷 표시 | SetSpreadColumn 태그 접두어 D_, W_, M_ | 컬럼 visible 을 cboBucketType, chkSum 상태로 계산 |
| division 표시 | InitSpread 341~370 코드 분기 | DB MODE 기준 메타(SCM_MST_SHEET_COLUMNS DIVISION_ID 행)로 옮길 수 있는지 확인 필요 |
| 계산 중 이벤트 | dsdmLine.Changed 해제, 재연결 | 계산 중 cellEditEnded 처리 억제 플래그 사용 |
| 체크 목록 | UsrCheckedList, UsrCheckedList2 | Wijmo MultiSelect |
| BIZ 저장 | `biz:AppService.GeneralRunProcedureCustomTable` | BE Service → MyBatis SP 호출 |
| SP 변환 | #TBLDYNAMICPIVOT_SCP0013 계열 임시 테이블, STRING_SPLIT(SCP0013_GET_PRODUCTION_PLAN_LINEBY, SCP0013_GET_LINE_LIST, SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP) | Oracle 19c GTT 또는 WITH 절, STRING_SPLIT 대체 함수로 변환. 동적 피벗 컬럼 수 1000 한도 확인 필요 |
| 팝업 | 별도 Form | 모달 팝업. btnLoad 에서 넘기는 조건값 확인 필요 |

## 9. 미확정

| # | 항목 |
|---:|---|
| 1 | 조회조건 라벨 원문 10건(cboPlanDate, cboPlanType, cboPlanSeq, cboBucketType, dCalendar, clbPlantSite, clbLine, txtItemId, txtModel, txtNickName) |
| 2 | spdMain Dock, Size, 본 화면 그리드 비율 |
| 3 | usrButton1, 팝업 usrLayoutControl1 배치와 용도 |
| 4 | BtnLoad_Click 와 팝업 연결 |
| 5 | btnFix, btnUnfix 의 p_active_flag 값 |
| 6 | DAILY 버킷 W_ 최종 표시값 |
| 7 | SetColumnModelVisible 대상 컬럼 |
| 8 | ClbPlantSite_SelectedIndexChanged, btnItemId_Click, SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted, chkSum_CheckedChanged 처리 내용 |
| 9 | Line 컬럼 타입, 편집 가능 여부 |
| 10 | 메시지 원문, 권한 C/R/U/D 값 |
