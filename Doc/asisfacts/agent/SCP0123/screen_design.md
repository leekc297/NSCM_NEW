# SCP0123 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0123 |
| 명칭 | SCP0123_PlanControl (폼 Text 원문) |
| 팝업 | SCP0123_PlanIDCreatePopup |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1건, 값 미추출) |
| 구성 | 메인 = 조회조건 + Grid 2개 상하 분할, 팝업 = 조건 패널 7개 세로 배치 |
| Grid 구성 방식 | META(프레임워크) + 코드 헤더 스타일 변경 8건 |

## 2. 화면 레이아웃

### 2-1. 메인 SCP0123_PlanControl

```
this (SCP0123_PlanControl)
└─ splitContainer1  Dock Fill, Size 1192x649, Orientation Horizontal (상/하 분할), SplitterDistance 380
   ├─ Panel1 (상) 높이 380 = 58.6%
   │  ├─ usrConditionPanel1  Dock Top, 1192x39 (Panel1 의 10.3%), UsrPanelType HidePanel   [조회조건]
   │  │  └─ usrLayoutControl1  Dock Fill, 1192x39
   │  │     └─ layoutControlGroup1 1192x45
   │  │        ┌──────────────────┬──────────────────────┬──────────────────────┬────────────────────────────┬────────────────┐
   │  │        │ Division         │ Plan Group           │ Plan Date            │ Plan Date                  │ emptySpaceItem1│
   │  │        │ cboDivision      │ cboPlanGroup         │ cboPlanDate          │ dpPlanDate_Days            │                │
   │  │        │ 223              │ 231                  │ 224                  │ 150                        │ 344            │
   │  │        └──────────────────┴──────────────────────┴──────────────────────┴────────────────────────────┴────────────────┘
   │  └─ spdMain  Dock Fill, 1192x341 (Panel1 의 89.7%)   [Grid 시트 Plan Control, spdMain_Sheet1]
   ├─ 분할선 높이 4 = 0.6% (649 - 380 - 265)
   └─ Panel2 (하) 높이 265 = 40.8%
      └─ spdSub  Dock Fill, 1192x265   [Grid 시트 Status, spdSub_Sheet1]

비 화면 컴포넌트: timerStatus (Timer), imageList1 (ImageList)
버튼 영역: 조회 = 프레임워크 FindButton. 화면 안 버튼 컨트롤 없음
```

- 조회조건 칸 순서는 Designer 위치값 미추출로 확인 필요. 위 순서는 controls.csv 와 props.csv 행 순서와 다름
- 팝업을 여는 버튼, 지점은 확인 필요

### 2-2. 팝업 SCP0123_PlanIDCreatePopup

```
this (SCP0123_PlanIDCreatePopup), 폭 825
├─ usrConditionPanel1  Dock Top, 825x40, HidePanel   [버튼]
│  └─ usrLayoutControl1  Dock Fill 825x40 → layoutControlGroup1 825x62
│     [Plan Info. simpleLabelItem1 199][emptySpaceItem1 374][btnCreatePlan 111][btnClose 111]
├─ usrConditionPanel2  Dock Top, 825x70, HidePanel   [계획 정보]
│  └─ usrLayoutControl2  Dock Fill 825x70 → layoutControlGroup2 825x70
│     1행 [FCST Version txtFcstVersion 356][emptySpaceItem3 449]
│     2행 [Plan Group txtPlanGroup 356][Plan Horizon txtHorizonStart 189][dpHorizonEnd 크기 확인 필요][emptySpaceItem4 79]
├─ usrConditionPanel3  Dock Top, 825x30, HidePanel
│  └─ usrLayoutControl3  Dock Fill 825x30 → layoutControlGroup3 825x30
│     [Prod. Frozen simpleLabelItem2 795]
├─ usrConditionPanel4  Dock Top, 825x109, HidePanel   [생산 Frozen]
│  └─ usrLayoutControl4  Dock Fill 825x109
│     cboProdCd, cboProdPlanID, txtProdStart, dpProdEnd, chkProdNoFrozen
│     txtCellStart, dpCellEnd(146x20), chkCellNoFrozen
├─ usrConditionPanel5  Dock Top, 크기 확인 필요
│  └─ usrLayoutControl5 → simpleLabelItem3 (라벨 확인 필요)
├─ usrConditionPanel6  Dock Top, 크기 확인 필요   [선적 Frozen]
│  └─ usrLayoutControl6
│     cboShipCd, cboShipPlanID, txtShipStart, dpShipEnd, chkShipNoFrozen
└─ usrConditionPanel7  Dock Top, 크기 확인 필요
   └─ usrLayoutControl7
      cboParameter, txtDesc
```

- 패널 순서는 Designer 선언 줄(33, 42, 53, 57, 81, 85, 101) 순서임. Controls.Add 순서 미추출이라 실제 위아래 순서 확인 필요
- props.csv 707줄 이후 원문이 잘려 usrConditionPanel5~7 크기, 패널 4~7 안 칸 배치 확인 필요

## 3. 컨트롤 명세

### 3-1. 메인

| 컨트롤명 | 타입 | 라벨 (props Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| spdMain | FpSpread 1192x341 | 시트 "Plan Control" | 없음 | 해당없음 | CellClick → SpdMain_CellClick, CellDoubleClick → SpdMain_CellDoubleClick, ComboSelChange → SpdMain_ComboSelChange, KeyPress → SpdMain_KeyPress | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 없음 | 해당없음 | 없음 | FlexGrid 시트 (AddSheet 282줄 Plan Control 로 사용) |
| usrConditionPanel1 | UsrConditionPanel 1192x39 | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 영역 |
| usrLayoutControl1 | UsrLayoutControl 1192x39 | "usrLayoutControl1" | 없음 | 해당없음 | 없음 | 조회조건 행 배치 |
| cboDivision | UsrCombo 175x20 | layoutControlItem1 "Division" | 확인 필요 | 확인 필요 | SelectedIndexChanged → cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanGroup | UsrComboBox 163x20 | layoutControlItem5 "Plan Group" | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanDate | UsrCombo 163x20 | lciPlanDate "Plan Date" | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| dpPlanDate_Days | UsrDatePicker 91x20 | lciPlanDate_Days "Plan Date" | DateTime.Now.ToShortDateString() (RefreshPlanDate:230) | 확인 필요 | ValueChanged → DpPlanDate_Days_ValueChanged | Wijmo InputDate |
| spdSub | FpSpread 1192x265 | 시트 "Status" | 없음 | 해당없음 | 배선 없음 | Wijmo FlexGrid (읽기 전용 여부 확인 필요) |
| spdSub_Sheet1 | SheetView | 없음 | 없음 | 해당없음 | 없음 | FlexGrid 시트 (AddSheet 286줄 Status 로 사용) |
| timerStatus | Timer | 없음 | Interval 확인 필요 | 해당없음 | Tick → CheckEngineStatus | 주기 조회 hook |
| imageList1 | ImageList | 없음 | 없음 | 해당없음 | 없음 | 사용처 확인 필요 |

### 3-2. 팝업

| 컨트롤명 | 타입 | 라벨 (props Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel 825x40 | 없음 | HidePanel | 해당없음 | 없음 | 팝업 상단 버튼 영역 |
| usrLayoutControl1 | UsrLayoutControl 825x40 | "usrLayoutControl1" | 없음 | 해당없음 | 없음 | 행 배치 |
| btnCreatePlan | UsrButton 107x34 | "Create Plan" | 없음 | 해당없음 | Click → BtnCreatePlan_Click | Button |
| btnClose | UsrButton 107x34 | "Close" | 없음 | 해당없음 | Click → BtnClose_Click | Button |
| usrConditionPanel2 | UsrConditionPanel 825x70 | 없음 | HidePanel | 해당없음 | 없음 | 계획 정보 영역 |
| usrLayoutControl2 | UsrLayoutControl 825x70 | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 행 배치 |
| txtFcstVersion | UsrTextBox 275x20 | layoutControlItem5 "FCST Version" | 확인 필요 | 확인 필요 | 없음 | Input (읽기 전용 여부 확인 필요) |
| txtPlanGroup | UsrTextBox 275x20 | layoutControlItem4 "Plan Group" | 확인 필요 | 확인 필요 | 없음 | Input |
| txtHorizonStart | UsrTextBox 108x20 | layoutControlItem3 "Plan Horizon" | 확인 필요 | 확인 필요 | 없음 | Input |
| dpHorizonEnd | UsrDatePicker | 확인 필요 (layoutControlItem18) | PLAN_END_YYYYMMDD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate |
| usrConditionPanel3 | UsrConditionPanel 825x30 | 없음 | HidePanel | 해당없음 | 없음 | 구역 제목 영역 |
| usrLayoutControl3 | UsrLayoutControl 825x30 | "usrLayoutControl3" | 없음 | 해당없음 | 없음 | 행 배치 |
| usrConditionPanel4 | UsrConditionPanel 825x109 | 없음 | HidePanel | 해당없음 | 없음 | 생산 Frozen 영역 |
| usrLayoutControl4 | UsrLayoutControl 825x109 | "usrLayoutControl4" | 없음 | 해당없음 | 없음 | 행 배치 |
| cboProdCd | UsrCombo | 확인 필요 | PROD_REF_SYS_DIVS_CD 대응 여부 확인 필요 | 확인 필요 | SelectedIndexChanged → CboProdCd_SelectedIndexChanged | Wijmo ComboBox |
| cboProdPlanID | UsrCombo | 확인 필요 | PROD_REF_SYS_PLAN_ID 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtProdStart | UsrTextBox | 확인 필요 (lciProdStart) | 확인 필요 | 확인 필요 | 없음 | Input |
| dpProdEnd | UsrDatePicker | 확인 필요 (lciProdEnd) | PMDU_PROD_FRZ_END_YYYYMMDD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate |
| chkProdNoFrozen | UsrCheckBox 144x20 | "No Frozen" | PROD_NO_FROZEN_YN 대응 여부 확인 필요 | 해당없음 | CheckedChanged → ChkProdNoFrozen_CheckedChanged | CheckBox |
| txtCellStart | UsrTextBox | 확인 필요 (lciCellStart) | 확인 필요 | 확인 필요 | 없음 | Input |
| dpCellEnd | UsrDatePicker 146x20 | 확인 필요 (lciCellEnd) | CELL_PROD_FRZ_END_YYYYMMDD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate |
| chkCellNoFrozen | UsrCheckBox 144x20 | "No Frozen" | CELL_NO_FROZEN_YN 대응 여부 확인 필요 | 해당없음 | CheckedChanged → ChkCellNoFrozen_CheckedChanged | CheckBox |
| usrConditionPanel5 | UsrConditionPanel | 없음 | 확인 필요 | 해당없음 | 없음 | 구역 제목 영역 |
| usrLayoutControl5 | UsrLayoutControl | 확인 필요 | 없음 | 해당없음 | 없음 | 행 배치 |
| usrConditionPanel6 | UsrConditionPanel | 없음 | 확인 필요 | 해당없음 | 없음 | 선적 Frozen 영역 |
| usrLayoutControl6 | UsrLayoutControl | 확인 필요 | 없음 | 해당없음 | 없음 | 행 배치 |
| cboShipCd | UsrCombo | 확인 필요 | SHIP_REF_SYS_DIVS_CD 대응 여부 확인 필요 | 확인 필요 | SelectedIndexChanged → CboShipCd_SelectedIndexChanged | Wijmo ComboBox |
| cboShipPlanID | UsrCombo | 확인 필요 | SHIP_REF_SYS_PLAN_ID 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtShipStart | UsrTextBox | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | Input |
| dpShipEnd | UsrDatePicker | 확인 필요 | SHIP_FRZ_END_YYYYMMDD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate |
| chkShipNoFrozen | UsrCheckBox | 확인 필요 | SHIP_NO_FROZEN_YN 대응 여부 확인 필요 | 해당없음 | CheckedChanged → ChkShipNoFrozen_CheckedChanged | CheckBox |
| usrConditionPanel7 | UsrConditionPanel | 없음 | 확인 필요 | 해당없음 | 없음 | 파라미터, 설명 영역 |
| usrLayoutControl7 | UsrLayoutControl | 확인 필요 | 없음 | 해당없음 | 없음 | 행 배치 |
| cboParameter | UsrCombo | 확인 필요 | OPMZ_PRAM_TP_CD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtDesc | UsrTextBox | 확인 필요 | OPMZ_PLAN_DESC 대응 여부 확인 필요 | 확인 필요 | 없음 | Input |

- 초기값 열의 컬럼 대응은 Set_PlanID_Info 206~233줄이 읽는 컬럼명과 컨트롤명을 맞춘 후보임. 대입 대상 원문 미추출
- 팝업 콤보 목록은 InitControls:116 LookupCommon (CODE, NAME). 콤보별 마스터 코드 미추출

## 4. 그리드 명세

공통: 메타 SCM_MST_SHEET_COLUMNS (PROGRAM_ID SCP0123) 29행. 코드 하드코딩 컬럼 0건. 타입, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE 값 미추출로 확인 필요. 컬럼 순서는 컬럼명 정렬이며 메타 표시 순서 확인 필요.

### 4-1. Plan Control (spdMain, 22컬럼, SetSheetHeaderColumnSCP@InitSpread:305)

| 번호 | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | ACTION_NAME | ACTION_NAME | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 2 | CONFIRM | Action | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 3 | CONFIRM_YN | CONFIRM_YN | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 4 | DETAIL | Detail | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 5 | DIVISION_ID | Div. | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 6 | LAST_UPDATE_DATE | Update Time | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 7 | LAST_UPDATED_BY | Update User | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 8 | LINK | Link | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 9 | LINK_ADDRESS | LINK_ADDRESS | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 10 | OPMZ_ACTV_CD | Activity Code | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 11 | OPMZ_ACTV_NAME | Activity Name | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 12 | OPMZ_ACTV_RUN_STAT_CD | OPMZ_ACTV_RUN_STAT_CD | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 13 | OPMZ_ACTV_RUN_STAT_NAME | OPMZ_ACTV_RUN_STAT_NAME | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 14 | OPMZ_ACTV_SEQ | Seq. | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 15 | OPMZ_PLAN_GR_ID | Plan Group ID | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 16 | OPMZ_PLAN_GR_NAME | Plan Gr. | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 17 | OPMZ_PLAN_ID | Plan ID | 확인 필요 | META | 14개 기본 | 확인 필요 (ComboSelChange 대상 후보) |
| 18 | OPMZ_PLAN_ID_INDP_YN | OPMZ_PLAN_ID_INDP_YN | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 19 | OPMZ_PRS_CD | Process CD | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 20 | OPMZ_TGT_DIVS_CD | Type | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 21 | OPTION_YN | OPTION_YN | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 22 | PLAN_START_YYYYMMDD | Plan Date | 확인 필요 | META | 14개 기본 | 확인 필요 |

- 헤더가 컬럼명과 같은 7건 (ACTION_NAME, CONFIRM_YN, LINK_ADDRESS, OPMZ_ACTV_RUN_STAT_CD, OPMZ_ACTV_RUN_STAT_NAME, OPMZ_PLAN_ID_INDP_YN, OPTION_YN) 화면 숨김 여부 확인 필요
- ComboSelChange 대상 컬럼은 미추출. 17번 표기는 후보임

### 4-2. Status (spdSub, 7컬럼, SetSheetHeaderColumn@InitSpread:313)

| 번호 | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DETAILS | Details | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 2 | END_DATE | End Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 3 | PLAN_ID | Plan ID | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 4 | PROGRESS_CODE | Step | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 5 | PROGRESS_TEXT | Progress | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 6 | START_DATE | Start Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 7 | STATUS | Status | 확인 필요 | META | 14개 기본 | 확인 필요 |

### 4-3. 코드 헤더 스타일 변경 (Designer)

| 줄 | 속성 | 값 |
|---|---|---|
| 120, 384 | HorizontalAlignment | FarPoint.Win.Spread.CellHorizontalAlignment.General |
| 121, 385 | NoteIndicatorColor | System.Drawing.Color.Red |
| 122, 386 | Parent | "ColumnHeaderDefaultEnhanced" |
| 123, 387 | VerticalAlignment | FarPoint.Win.Spread.CellVerticalAlignment.General |

## 5. 액션 명세

| 번호 | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---:|---|---|---|---|---|
| A1 | 메인 Load (.ctor:134) | Form_Load | InitControls, InitEvent, CreateSpread, InitSpread. 정적 추출 엔드포인트 없음 | 없음 | 조회조건, 시트 2개 초기화. dpPlanDate_Days 오늘 날짜 |
| A2 | 조회 (FindButton) | FindData_Main | GetCheckedListValue(CODE) 379, 380, 393줄 → GetDataSet_Main | `SCP.SCP0123_GET_PLAN_CONTROL` | spdMain (Plan Control) |
| A3 | spdMain CellClick | SpdMain_CellClick | 클릭 컬럼별 분기 (조건 확인 필요) | `SCP.SCP0123_GET_PLAN_CONTROL`, `SCP.SCP0123_GET_PLAN_ENGINE_RUN`, `SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN`, `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | spdMain, spdSub 재조회, 저장, 화면 이동 |
| A4 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | FindData_Sub → GetDataSet_Main | `SCP.SCP0123_GET_PLAN_ENGINE_RUN`, `SCP.SCP0123_GET_PLAN_CONTROL` | spdSub, spdMain |
| A5 | spdMain ComboSelChange | SpdMain_ComboSelChange | GetDataSet_Main | `SCP.SCP0123_GET_PLAN_CONTROL` | spdMain |
| A6 | spdMain KeyPress | SpdMain_KeyPress | 처리 본문 미추출 | 없음 | 확인 필요 |
| A7 | timerStatus Tick | CheckEngineStatus | FindData_Sub → GetDataSet_Main | `SCP.SCP0123_GET_PLAN_ENGINE_RUN`, `SCP.SCP0123_GET_PLAN_CONTROL` | spdSub, spdMain |
| A8 | cboDivision 변경 | cboDivision_SelectedIndexChanged | 하위 콤보 재구성 후보 RefreshPlanGroupByDivision:211 (연결 확인 필요) | 없음 | cboPlanGroup |
| A9 | cboPlanGroup 변경 | CboPlanGroup_SelectedIndexChanged | 후보 RefreshPlanDate:220 (연결 확인 필요) | 없음 | cboPlanDate, dpPlanDate_Days |
| A10 | cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | 후보 RefreshPlanID:245, 246, 259 (연결 확인 필요) | 없음 | 확인 필요 |
| A11 | dpPlanDate_Days 변경 | DpPlanDate_Days_ValueChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A12 | 진입점 미연결 | GetPlanGroupByUserID:338 | NowGroupID(327줄) 기준 Plan Group 조회 | `SCP.SCP0121_GET_SEARCH_INFO` | cboPlanGroup 후보. 호출 여부 확인 필요 |
| A13 | 팝업 Load (.ctor:70, .ctor:86) | Form_Load | InitControls → GetInitInfo → Set_PlanID_Info | `biz:CommonData.CommonDataList`, `SCP.SCP0123_GET_PLAN_ID_CREATE_INFO` | 팝업 콤보, 입력 칸 |
| A14 | btnCreatePlan 클릭 | BtnCreatePlan_Click | SaveData:533 | `SCP.SCP0123_SAVE_PLAN_ID_CREATE` | SCP_OPMZ_PLAN_M INSERT. 메인 재조회 여부 확인 필요 |
| A15 | btnClose 클릭 | BtnClose_Click | 처리 본문 미추출 | 없음 | 확인 필요 |
| A16 | cboProdCd 변경 | CboProdCd_SelectedIndexChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A17 | cboShipCd 변경 | CboShipCd_SelectedIndexChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A18 | chkProdNoFrozen 변경 | ChkProdNoFrozen_CheckedChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A19 | chkCellNoFrozen 변경 | ChkCellNoFrozen_CheckedChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A20 | chkShipNoFrozen 변경 | ChkShipNoFrozen_CheckedChanged | 처리 본문 미추출 | 없음 | 확인 필요 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 입력 검증 | Fact Pack 미추출. 확인 필요 |
| 메시지 문구 | 원문 미추출. 확인 필요 |
| 저장 전 확인 | SpdMain_CellClick SaveData, BtnCreatePlan_Click SaveData 앞 확인 팝업 여부 확인 필요 |
| 팝업 초기 조회 0행 | Set_PlanID_Info 가 Rows[0] 을 읽음. 0행 처리 원문 확인 필요 |

## 7. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0123 행 3건. C/R/U/D 값 미추출 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_SearchCondition | 6건. 저장 항목 확인 필요 |
| 화면 이동 | GoPage:816 → UP_FX_GetGSCMAuthenticationMenuList |
| 버튼 권한 체크 | 코드 미추출 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | TO-BE |
|---:|---|---|
| 1 | splitContainer1 Horizontal 380/265 | 상하 분할 레이아웃, 상단 58.6%, 하단 40.8% |
| 2 | FpSpread spdMain, spdSub + SetSheetHeaderColumnSCP, SetSheetHeaderColumn | Wijmo FlexGrid 2개, 컬럼은 SCM_MST_SHEET_COLUMNS 메타 조회로 생성 |
| 3 | Designer 헤더 스타일 8건 | 공용 헤더 스타일 사용, 화면 개별 지정 없음 |
| 4 | timerStatus.Tick | 주기 조회 hook, 화면 이탈 시 정지 |
| 5 | DevExpress LayoutControl 조회조건 1행 | 조회조건 패널 컴포넌트 |
| 6 | 팝업 Form SCP0123_PlanIDCreatePopup | 모달 컴포넌트 |
| 7 | MSSQL SP 7종 | Oracle PKG 프로시저 전환 대상 |
| 8 | 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO, #TEMP_PLAN_CONTROL | Oracle GTT 또는 WITH 절로 전환 |
| 9 | CTE MENUCTE1 (재귀 여부 확인 필요) | Oracle WITH 절, 재귀면 CONNECT BY 또는 재귀 WITH |
| 10 | SpdMain_CellClick 1개 핸들러 4개 동작 | 컬럼별 셀 클릭 처리로 나눔. 분기 컬럼 확인 뒤 설계 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | SpdMain_CellClick 분기 컬럼과 엔드포인트 4개 대응 |
| 2 | 팝업을 여는 메인 폼 지점 |
| 3 | timerStatus Interval, 시작, 중지 조건 |
| 4 | cboPlanDate, dpPlanDate_Days 표시 전환 조건 |
| 5 | 조회조건 칸 순서 |
| 6 | 팝업 패널 5~7 크기, 라벨 13건 (props.csv 707줄 이후) |
| 7 | 그리드 컬럼 타입, 편집 가능 여부, 표시 순서 |
| 8 | 헤더=컬럼명 7건 숨김 여부 |
| 9 | 팝업 Form_Load 배선 2곳 (.ctor:70, .ctor:86) |
| 10 | TB_FX_GroupMenuAuth 3건 권한 값 |
