# SCP0126 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0126 |
| 화면명 | `SCP0126_CAPA` (폼 Text 원문) |
| 메뉴 위치 | 확인 필요 |
| 구성 | 메인 SCP0126_CAPA, 팝업 SCP0126_NoWork_BatchPopup(`No Work Batch Save Popup`), 팝업 SCP0126_SingleDatePopup |
| 시트 | 메인 8개(No Work, Daily Capa, SOP/EOP, Ramp-up(From/To), Ramp-up(Interval), Preparation Rate, Utilization Rate, Yield(Elec.)), 팝업 1개(No Work Popup) |
| Grid 구성 | HYBRID: 메타 SCM_MST_SHEET_COLUMNS 131행 + 코드 하드코딩, 코드 표시 변경 |

## 2. 화면 레이아웃

### 2-1. SCP0126_CAPA

props.csv 에 SplitContainer 없음. Dock 으로 상하 분할함.

```
SCP0126_CAPA (this)
├─ usrConditionPanel1   Dock=Top   1093x69   HidePanel      상 69 (12.0%)
│   └─ usrLayoutControl2   Dock=Fill  1093x69   (layoutControlGroup2 1130x69)
│       ├─ [조회조건] cboPlanGroup "Plan Group" 200 | cboDivision (라벨 확인 필요) 200
│       │            clbPlant "Plant" 200 | clbLine "Line" 200 | mrpPeriod "Period" 200
│       │            txtNickName "Nick Name" 200 | txtModel "Model" 200 | cboBucketType "Bucket" 200
│       ├─ [버튼]    btnExcelUpload "Excel upload" 100 | btnExcelForm "Excel Form" 100 | btnBatchSave "Batch Save" 100
│       └─ [여백]    emptySpaceItem1 361x25 | emptySpaceItem2 10x24
└─ spdMain   Dock=Fill   1093x505                              하 505 (88.0%)
    └─ spdMain_Sheet1 → 시트 8개 탭
usrLayoutControl1  Dock=Fill 657x184, parent 빈값. 배치 위치 확인 필요
```

- 조회조건 항목 높이 24, 25. 항목별 Location 미수록이라 줄 배치 확인 필요

### 2-2. SCP0126_NoWork_BatchPopup

```
SCP0126_NoWork_BatchPopup (this)
├─ usrConditionPanel1   Dock=Top   1034x70   HidePanel      상 70 (12.2%)
│   └─ usrLayoutControl2   Dock=Fill  1034x70   (layoutControlGroup2 1034x70)
│       ├─ [조회조건] drpPeriod "Period" 222 | clbDivision "Division" 160 | clbScmSite "Plant" 160
│       │            clbLine "Line" 160 | txtWeek "Week" 72
│       └─ [버튼]    btnButtonList 200x50
└─ spdMain   Dock=Fill   1034x504                              하 504 (87.8%)
    └─ spdMain_Sheet1 → 시트 No Work Popup
usrLayoutControl1  Dock=Fill 657x184, parent 빈값. 배치 위치 확인 필요
```

### 2-3. SCP0126_SingleDatePopup

```
SCP0126_SingleDatePopup (this)
└─ bg
    ├─ splitContainer1   Orientation, SplitterDistance, Size 확인 필요 (props.csv 잘림)
    │   ├─ Panel1
    │   │   └─ pnBack   Dock=Fill 281x182
    │   │       ├─ pn_Header → lblCaption
    │   │       ├─ pn_Controls → btn_PrevMonth | cmb_Years | cmb_Months | btn_NextMonth | label1 | label2
    │   │       ├─ dgv_Dates (일자 표)
    │   │       ├─ panel5
    │   │       └─ panel2
    │   └─ Panel2   Paint=splitContainer1_Panel2_Paint, 자식 컨트롤 없음
    ├─ panel1 → btnOK | btnCancel
    └─ panel4 → btnExit
```

- 분할 비율은 SplitterDistance 미수록으로 계산 못 함. 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | | | | 사용 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | | | 조회조건 영역(접기) |
| usrLayoutControl2 | UsrLayoutControl | `usrLayoutControl2` | | | | 조회조건 Form 레이아웃 |
| cboPlanGroup | UsrComboBox | Plan Group | `NowGroupID` | 확인 필요 | CboPlanGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem 이름 `Division`, Text 행 없음) | 확인 필요 | 확인 필요 | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlant | UsrCheckedList2 | Plant | 확인 필요 | 확인 필요 | ClbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | Line | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| mrpPeriod | UsrMonthRangePicker | Period | 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate 2개(월) |
| txtNickName | UsrTextBox | Nick Name | 빈값 | 확인 필요 | 없음 | input text |
| txtModel | UsrTextBox | Model | 빈값 | 확인 필요 | 없음 | input text |
| cboBucketType | UsrCombo | Bucket | 확인 필요 (항목 drBucketDayRow, drBucketWeekhRow) | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| btnExcelUpload | UsrButton | Excel upload | | | BtnExcelUpload_Click | Button |
| btnExcelForm | UsrButton | Excel Form | | | BtnExcelForm_Click | Button |
| btnBatchSave | UsrButton | Batch Save | | | BtnBatchSave_Click | Button |
| spdMain | FpSpread (메인) | 없음 | 시트 8개 | | SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ActiveSheetChanged, SpdMain_ActiveSheetChanging, SpdMain_ClipboardPasted, SpdMain_ComboSelChange | 탭 + Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | | | | FlexGrid 1개 |
| clbDivision | UsrCheckedList2 (팝업) | Division | Enabled=false | 확인 필요 | clbDivision_SelectedIndexChanged | Wijmo MultiSelect(비활성) |
| clbScmSite | UsrCheckedList2 (팝업) | Plant | 확인 필요 | 확인 필요 | ClbScmSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 (팝업) | Line | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtWeek | UsrTextBox (팝업) | Week | `"1"` | 확인 필요 | 없음 | input number |
| drpPeriod | UsrDateRangePicker3 (팝업) | Period | 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate 2개 |
| btnButtonList | UsrButtonList (팝업) | 버튼 목록 확인 필요 | | | btnButtonList_UsrButtonList_Click_Detected | Button 묶음 |
| spdMain | FpSpread (팝업) | 없음 | 시트 No Work Popup | | SpdMain_CellClick, SCP0126_NoWork_BatchPopup_FormClosing(폼) | Wijmo FlexGrid |
| dgv_Dates | DataGridView | 없음 | | | dgvDates_CellEnter, dgv_Dates_SelectionChanged, dgv_Dates_MouseDoubleClick | Wijmo Calendar |
| cmb_Years | ComboBox | 확인 필요 | 확인 필요 | | cmb_Years_SelectedIndexChanged | Calendar 연도 선택 |
| cmb_Months | ComboBox | 확인 필요 | 확인 필요 | | cmb_Months_SelectedIndexChanged | Calendar 월 선택 |
| btn_PrevMonth | Button | 확인 필요 | | | btn_PrevMonth_Click | Calendar 이전 월 |
| btn_NextMonth | Button | 확인 필요 | | | btn_NextMonth_Click | Calendar 다음 월 |
| btnOK | Button | 확인 필요 | | | btnOK_Click | 확인 버튼 |
| btnCancel | Button | 확인 필요 | | | btnCancel_Click | 취소 버튼 |
| btnExit | Button | 확인 필요 | | | exitButton_Click | 팝업 닫기 |
| lblCaption, label1, label2 | Label | 확인 필요 | | | | 텍스트 |
| splitContainer1 | SplitContainer | 없음 | | | splitContainer1_Panel2_Paint | 레이아웃 div |

- 폼 이벤트: 메인 Form_Load, BatchPopup Form_Load, SCP0126_NoWork_BatchPopup_FormClosing, SingleDatePopup frmDatePicker_Load, frmDatePicker_Paint
- 비그리드 객체 이벤트: _defaultDataModel_Changed (InitEvent:751)

## 4. 그리드 명세

- 타입, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG 원문이 Fact Pack 에 없음. 메타 시트 8개 확인 필요
- 라벨 끝 `*` 은 메타 원문 표기임
- PRE_KEY_VALUES 는 메타 8개 시트에서 '기본' 표시. 화면 표시 여부 확인 필요

### 4-1. No Work (META, 헤더 1행, CreateSpread:595)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| CHK | V | 확인 필요 | META | 숨김 | 확인 필요 |
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| LINE_TYPE | Line Type* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| WEEK_NAME | Week* | 확인 필요 | META + 코드 | 폭 80 표시 | 확인 필요 |
| NO_WORK_DATE | Date* | 확인 필요 | META + 코드 | Bucket `W` 숨김, 그 외 80 | 확인 필요 |
| DAY_OF_WEEK | Day of Week | 확인 필요 | META + 코드 | Bucket `W` 숨김, 그 외 80 | 확인 필요 |
| OFF_TIME | Off Time(Day)* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| NO_WORK_TYPE | Type | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| DESC | Desc | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| FIX | Fix | 확인 필요 | META + 코드 | Bucket `W` 숨김, 그 외 60 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META + 코드 | Bucket `W` 숨김, 그 외 60 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 Bucket `W` 14개, 그 외 18개.

### 4-2. Daily Capa (META, 헤더 1행, CreateSpread:596)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| YYYYMM | Month* | 확인 필요 | META | 전 division | 확인 필요 |
| CAPA | Capa* | 확인 필요 | META + 코드 | EE_UC 80, EE 계열 5개 숨김, 40·81 계열·82 80 | 확인 필요 |
| M_MIN | Coating Speed* | 확인 필요 | META + 코드 | EE 계열 6개 100, 그 외 숨김 | 확인 필요 |
| LANE | Lane* | 확인 필요 | META + 코드 | EE 계열 6개 60, 그 외 숨김 | 확인 필요 |
| WIDE_YN | Wide Y/N* | 확인 필요 | META + 코드 | EE 계열 6개 80, 그 외 숨김 | 확인 필요 |
| PRDN_OPER_RT | Efficiency(%) | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 EE_UC 18개, EE·EE_HD·EE_HG·EE_HM·EE_ST 17개, 40·81·81_HD·81_HG·81_HM·81_ST·81_UC·82 15개 (SetVisibleSheetColumns:764~782).

### 4-3. SOP/EOP (META, 헤더 1행, CreateSpread:597)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_TYPE | Line Type* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| TYPE | Type* | 확인 필요 | META | 전 division | 확인 필요 |
| DATE | Date* | 확인 필요 | META | 전 division | 확인 필요 |
| DESC | Desc | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 16개.

### 4-4. Ramp-up(From/To) (META, 헤더 1행, CreateSpread:598)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_TYPE | Line Type* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| START_DATE | Start Date* | 확인 필요 | META | 전 division | 확인 필요 |
| END_DATE | End Date* | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY | Efficiency* | 확인 필요 | META | 전 division | 확인 필요 |
| DESC | Desc | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 17개.

### 4-5. Ramp-up(Interval) (META, 헤더 1행, CreateSpread:599)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_TYPE | Line Type* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| START_DATE | Start Date* | 확인 필요 | META | 전 division | 확인 필요 |
| ITVL1 | Interval 1(Day)* | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY1 | Efficiency 1(%)* | 확인 필요 | META | 전 division | 확인 필요 |
| ITVL2 | Interval 2(Day) | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY2 | Efficiency 2(%) | 확인 필요 | META | 전 division | 확인 필요 |
| ITVL3 | Interval 3(Day) | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY3 | Efficiency 3(%) | 확인 필요 | META | 전 division | 확인 필요 |
| ITVL4 | Interval 4(Day) | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY4 | Efficiency 4(%) | 확인 필요 | META | 전 division | 확인 필요 |
| DESC | Desc | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 23개. 컬럼 순서는 메타 SEQ 확인 필요.

### 4-6. Preparation Rate (META, 헤더 1행, CreateSpread:619, division `40` 만 생성)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 40 | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 40 | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 40 | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 40 | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 40 | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 40 | 확인 필요 |
| FROM_DATE | From Date* | 확인 필요 | META | 40 | 확인 필요 |
| TO_DATE | To Date* | 확인 필요 | META | 40 | 확인 필요 |
| PREP_RT | Preparation Rate(%)* | 확인 필요 | META | 40 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 40 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 40 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 40 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 13개. 40 외 13개 division 은 시트 없음.

### 4-7. Utilization Rate (META, 헤더 1행, CreateSpread:625)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| FROM_DATE | From Date* | 확인 필요 | META | 전 division | 확인 필요 |
| TO_DATE | To Date* | 확인 필요 | META | 전 division | 확인 필요 |
| UTIL_RT | Utilization Rate(%)* | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 13개.

### 4-8. Yield(Elec.) (META, 헤더 2행, CreateSpread:629)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| YYYYMM | Month* | 확인 필요 | META | 전 division | 확인 필요 |
| ELEC_POST | Elec Post | 확인 필요 | META | 전 division | 확인 필요 |
| ASSY | Assy | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 12개. 2행 헤더 묶음은 메타 ATTRIBUTE1~5 확인 필요 (SetSheetHeaderColumn@InitSpread:698).

### 4-9. No Work Popup (HARDCODED, BatchPopup InitSpread:192~196)

| 컬럼 | 헤더 | 타입 | 출처 | 폭 | 정렬 | 편집 |
|---|---|---|---|---:|---|---|
| SEQ | Seq | Text | HARDCODED | 60 | Right | 확인 필요 |
| DAY_OF_WEEK | Day Of Week | Text | HARDCODED | 100 | Center | 확인 필요 |
| OFF_TIME | Off Time(Day) | Text | HARDCODED | 100 | Right | 확인 필요 |
| NO_WORK_TYPE | Type | Text | HARDCODED | 200 | Left | 확인 필요 |
| DESC | Desc | Text | HARDCODED | 200 | Left | 확인 필요 |

표시 컬럼 수 5개, division 차이 없음.

## 5. 액션 명세

| 트리거 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 메인 진입 | Form_Load | 시트 8개 생성, 조회조건 초기화 | `SCP.SCP0126_GET_CAPA_SEARCH_INFO`, `SCP.SCP0121_GET_SEARCH_INFO` (호출 경로 확인 필요) | cboDivision, clbPlant, clbLine, cboPlanGroup 목록 |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | `dtExptDiv` SHEET_NAME 으로 시트 재구성 | 없음 | spdMain 시트 목록 |
| cboPlanGroup 변경 | CboPlanGroup_SelectedIndexChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| clbPlant 변경 | ClbPlant_SelectedIndexChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | No Work 컬럼 표시 변경 | 없음 | No Work 14개 또는 18개 |
| 조회(FindButton) | FindData_Main:1257 | 활성 시트 1개 조회 | `SCP.SCP0126_GET_NO_WORK`, `SCP.SCP0126_GET_NO_WORK_WEEK`, `SCP.SCP0126_GET_DAILY_CAPA`, `SCP.SCP0126_GET_SOP_EOP`, `SCP.SCP0126_GET_RAMP_UP`, `SCP.SCP0126_GET_RAMP_UP_ITVL`, `SCP.SCP0126_GET_PREP_RT`, `SCP.SCP0126_GET_UTIL_RT`, `SCP.SCP0126_GET_YLD_ELEC` | 활성 시트 |
| 저장(SaveButton), No Work | Save_NoWork:1550 | 변경 행 저장 | `SCP.SCP0126_SAVE_NO_WORK` | 재조회 여부 확인 필요 |
| 저장, No Work | Save_NoWork_Week:1736 | 변경 행 저장 | `SCP.SCP0126_SAVE_NO_WORK_WEEK` | 재조회 여부 확인 필요 |
| 저장, Daily Capa | Save_DailyCapa:2041 | 변경 행 저장 | `SCP.SCP0126_SAVE_DAILY_CAPA` | 재조회 여부 확인 필요 |
| 저장, SOP/EOP | Save_SopEop:2263 | 변경 행 저장 | `SCP.SCP0126_SAVE_SOP_EOP` | 재조회 여부 확인 필요 |
| 저장, Ramp-up(From/To) | Save_Rampup:2546 | 변경 행 저장 | `SCP.SCP0126_SAVE_RAMP_UP` | 재조회 여부 확인 필요 |
| 저장, Ramp-up(Interval) | Save_Rampup_Itvl:2827 | 변경 행 저장 | `SCP.SCP0126_SAVE_RAMP_UP_ITVL` | 재조회 여부 확인 필요 |
| 저장, Preparation Rate | Save_PrepRt:3096 | 변경 행 저장 | `SCP.SCP0126_SAVE_PREP_RT` | 재조회 여부 확인 필요 |
| 저장, Utilization Rate | Save_UtilRt:3352 | 변경 행 저장 | `SCP.SCP0126_SAVE_UTIL_RT` | 재조회 여부 확인 필요 |
| 저장, Yield(Elec.) | Save_YieldElec:3559 | 변경 행 저장 후 FindData_Main | `SCP.SCP0126_SAVE_YLD_ELEC` | 재조회 결과 |
| btnBatchSave | BtnBatchSave_Click | FindData_Main 호출. 팝업 열기 확인 필요 | 조회 9개와 같음 | 확인 필요 |
| btnExcelUpload | BtnExcelUpload_Click | 엑셀 읽기 | 없음 | 확인 필요 |
| btnExcelForm | BtnExcelForm_Click | 양식 내려받기 | 없음 | 확인 필요 |
| Grid 셀 클릭 | SpdMain_CellClick | 처리 확인 필요 | 없음 | 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | SingleDatePopup 호출 여부 확인 필요 | 없음 | 확인 필요 |
| 시트 전환 전 | SpdMain_ActiveSheetChanging | 처리 확인 필요 | 없음 | 확인 필요 |
| 시트 전환 후 | SpdMain_ActiveSheetChanged | `_sActiveSheetName` 갱신 여부 확인 필요 | 없음 | 확인 필요 |
| Grid 붙여넣기 | SpdMain_ClipboardPasted | Line ID 로 LINE_NAME 채움 | 없음 | LINE_NAME |
| Grid 콤보 선택 | SpdMain_ComboSelChange | LINE_NAME, OPERATION_ID 채움 | 없음 | LINE_NAME, OPERATION_ID |
| 데이터 모델 변경 | _defaultDataModel_Changed | 처리 확인 필요 | 없음 | 확인 필요 |
| 팝업 진입 | Form_Load (BatchPopup) | InitControls → GetDivision:526 | `SCM.SCM0001_GET_DIVISION` | clbDivision 목록 |
| 팝업 조회조건 | GetSearchInfo:152 (진입점 미연결) | Plant, Line 목록 | `SCP.SCP0126_GET_CAPA_SEARCH_INFO` | clbScmSite, clbLine |
| 팝업 Division 변경 | clbDivision_SelectedIndexChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| 팝업 Plant 변경 | ClbScmSite_SelectedIndexChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| 팝업 Grid 클릭 | SpdMain_CellClick (BatchPopup) | 처리 확인 필요 | 없음 | 확인 필요 |
| 팝업 버튼 | btnButtonList_UsrButtonList_Click_Detected | SaveButton → SaveData:411 | `SCP.SCP0126_SAVE_NO_WORK_BATCH` | SCP_OPMZ_NO_WORK |
| 팝업 닫기 | SCP0126_NoWork_BatchPopup_FormClosing | 처리 확인 필요 | 없음 | 확인 필요 |
| 일자 팝업 진입 | frmDatePicker_Load | SelectionChanged, cmb_Months 이벤트 해제(113, 131) 후 재연결(135, 137) | 없음 | 달력 표시 |
| 일자 팝업 그리기 | frmDatePicker_Paint, splitContainer1_Panel2_Paint | 화면 그리기 | 없음 | 없음 |
| 일자 셀 이동 | dgvDates_CellEnter | 처리 확인 필요 | 없음 | 확인 필요 |
| 일자 선택 변경 | dgv_Dates_SelectionChanged | 핸들러 안 661/665, 689/693 해제·재연결 | 없음 | 선택 일자 |
| 일자 더블클릭 | dgv_Dates_MouseDoubleClick | 처리 확인 필요 | 없음 | 확인 필요 |
| 다음 월, 이전 월 | btn_NextMonth_Click, btn_PrevMonth_Click | 월 이동 | 없음 | dgv_Dates |
| 월, 연도 변경 | cmb_Months_SelectedIndexChanged, cmb_Years_SelectedIndexChanged | 달력 갱신 | 없음 | dgv_Dates |
| 확인 | btnOK_Click | `yyyyMMdd` 반환 (626) | 없음 | 호출 셀 |
| 취소, 닫기 | btnCancel_Click, exitButton_Click | 팝업 닫기 | 없음 | 값 변경 없음 |

## 6. 검증·메시지

| 구분 | 내용 |
|---|---|
| 조회조건 필수값 | Fact Pack 에 검증 코드, 메시지 키 없음. 확인 필요 |
| 저장 전 검증 | Save_* 8개 메서드 본문 미수록. 확인 필요 |
| 저장 SP 오류 메시지 | 미수록. 확인 필요 |
| 그리드 `*` 라벨 | 메타 원문 표기. 입력 필수 검증 연결 여부 확인 필요 |
| 팝업 저장 검증 | SaveData:411 본문 미수록. 확인 필요 |

## 7. 권한(C/R/U/D)

| 항목 | 값 |
|---|---|
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 메인 오버라이드 | FindButton, SaveButton, EditButton (897줄) |
| 팝업 오버라이드 | FindButton, SaveButton, EditButton (243줄) |
| 삭제 | 별도 버튼 없음. 저장 SP 안 DELETE |
| btnButtonList | 버튼 목록, 권한 연동 확인 필요 |
| btnExcelUpload, btnExcelForm, btnBatchSave | 권한 연동 코드 미수록. 확인 필요 |

## 8. To-Be 전환 메모

| AS-IS | To-Be |
|---|---|
| FpSpread 시트 8개 (spdMain_Sheet1) | 탭 8개 + Wijmo FlexGrid. 탭 전환 시 SpdMain_ActiveSheetChanging, SpdMain_ActiveSheetChanged 처리 이관 |
| SetSheetHeaderColumn (메타 SCM_MST_SHEET_COLUMNS) | Oracle 메타 공통 Grid. Daily Capa, No Work 표시 분기는 화면 코드에 둠. division 별 메타 행 전환은 결정 필요 |
| Preparation Rate 생성 조건 `division == "40"` | 탭 표시 조건 |
| Yield(Elec.) 2행 헤더 | FlexGrid columnGroups |
| SpdMain_ComboSelChange | FlexGrid DataMap + cellEditEnded 에서 LINE_NAME, OPERATION_ID 채움 |
| SpdMain_ClipboardPasted | FlexGrid pasted 이벤트 |
| SCP0126_SingleDatePopup | Grid 날짜 편집기(InputDate). 반환 형식 `yyyyMMdd` 유지 |
| UsrConditionPanel HidePanel | 접히는 조회조건 영역 |
| 조회 SP 9개, `SCP0126_SAVE_NO_WORK_BATCH` 의 `STRING_SPLIT` | Oracle 분리 함수 또는 컬렉션 파라미터로 변환 |
| 저장 SP 10개의 `SCM_ARR_SPL_CNT`, `SCM_ARR_SPL_VAL` | Oracle 함수 존재 확인 필요 |
| 임시 테이블 #DATERANGE, #PATTERNWEEK, #PATTERNTEMP, #PATTERNDATA, #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | GTT 또는 WITH 절 |
| dbo 메타 TB_FX_* | NSCM 메뉴, 버튼 권한 메타 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | cboDivision 라벨 Text (SCP0126_CAPA.Designer.cs 531~540) |
| 2 | 조회조건 항목별 Location, 줄 배치 |
| 3 | usrLayoutControl1 (메인, 팝업) 배치 위치 |
| 4 | splitContainer1 Orientation, SplitterDistance, Size |
| 5 | SingleDatePopup 버튼, 라벨 Text |
| 6 | `cmb_Cal` (props.csv 310, 514, 528, 573, 614, 626, 714줄), `lbl_Today_Click`, `tr_Mins_Scroll` 배선 |
| 7 | btnButtonList 버튼 목록 |
| 8 | 메타 시트 8개 컬럼 타입, 편집 가능 여부, PRE_KEY_VALUES 표시 |
| 9 | FindData_Main 시트별 엔드포인트 짝 |
| 10 | 핸들러 본문 미수록 12개: CboPlanGroup_SelectedIndexChanged, ClbPlant_SelectedIndexChanged, SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ActiveSheetChanging, SpdMain_ActiveSheetChanged, _defaultDataModel_Changed, clbDivision_SelectedIndexChanged, ClbScmSite_SelectedIndexChanged, SCP0126_NoWork_BatchPopup_FormClosing, dgvDates_CellEnter, dgv_Dates_MouseDoubleClick |
