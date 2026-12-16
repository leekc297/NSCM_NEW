# SCP0126 화면 컴포넌트

## 1. 컨트롤 → React/Wijmo 매핑

### 1-1. SCP0126_CAPA (메인)

| 컨트롤 | AS-IS 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 |
|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem `Division`, Text 행 없음) | 152x20 | Wijmo ComboBox |
| cboPlanGroup | UsrComboBox | Plan Group | 132x20 | Wijmo ComboBox |
| clbPlant | UsrCheckedList2 | Plant | 164x21 | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | Line | 169x21 | Wijmo MultiSelect |
| mrpPeriod | UsrMonthRangePicker | Period | 136x20 | Wijmo InputDate 2개 (월 선택) |
| txtNickName | UsrTextBox | Nick Name | 136x20 | input text |
| txtModel | UsrTextBox | Model | 159x20 | input text |
| cboBucketType | UsrCombo | Bucket | 85x20 | Wijmo ComboBox |
| btnExcelUpload | UsrButton | Excel upload | 96x20 | Button |
| btnExcelForm | UsrButton | Excel Form | 96x20 | Button |
| btnBatchSave | UsrButton | Batch Save | 96x20 | Button |
| spdMain | FpSpread (시트 8개) | | 1093x505 | 탭 + Wijmo FlexGrid |

### 1-2. SCP0126_NoWork_BatchPopup (Text `No Work Batch Save Popup`)

| 컨트롤 | AS-IS 유형 | 라벨 원문 | 크기 | 초기값 | TO-BE 컴포넌트 |
|---|---|---|---|---|---|
| clbDivision | UsrCheckedList2 | Division | 156x21 | Enabled=false (InitControls:128) | Wijmo MultiSelect, 비활성 |
| clbScmSite | UsrCheckedList2 | Plant | 148x21 | | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | Line | 148x21 | | Wijmo MultiSelect |
| txtWeek | UsrTextBox | Week | 60x21 | "1" (InitControls:126) | input number |
| drpPeriod | UsrDateRangePicker3 | Period | 210x22 | | Wijmo InputDate 2개 |
| btnButtonList | UsrButtonList | | 196x46 | | Button 묶음 (버튼 목록 확인 필요) |
| spdMain | FpSpread (시트 No Work Popup) | | 1034x504 | | Wijmo FlexGrid |

### 1-3. SCP0126_SingleDatePopup

| 컨트롤 | AS-IS 유형 | 부모 | TO-BE 컴포넌트 |
|---|---|---|---|
| dgv_Dates | DataGridView | pnBack | Wijmo Calendar |
| cmb_Years | ComboBox | pn_Controls | Calendar 헤더 연도 선택 |
| cmb_Months | ComboBox | pn_Controls | Calendar 헤더 월 선택 |
| btn_PrevMonth, btn_NextMonth | Button | pn_Controls | Calendar 이전, 다음 월 |
| label1, label2, lblCaption | Label | pn_Controls, pn_Header | 라벨 Text 확인 필요 (props.csv 잘림) |
| btnOK, btnCancel | Button | panel1 | 팝업 확인, 취소 버튼 |
| btnExit | Button | panel4 | 팝업 닫기 |
| toolTip1 | ToolTip | | title 속성 |

- 날짜 반환 형식은 `yyyyMMdd` (enUS) 임 (btnOK_Click:626)

## 2. 화면 배치

| 화면 | 영역 | Dock | Size | 분할 |
|---|---|---|---|---|
| SCP0126_CAPA | usrConditionPanel1 (HidePanel) | Top | 1093x69 | 상 69 : 하 505 (12.0% : 88.0%) |
| SCP0126_CAPA | spdMain | Fill | 1093x505 | |
| BatchPopup | usrConditionPanel1 (HidePanel) | Top | 1034x70 | 상 70 : 하 504 (12.2% : 87.8%) |
| BatchPopup | spdMain | Fill | 1034x504 | |
| SingleDatePopup | splitContainer1 (부모 bg) | 확인 필요 | 확인 필요 | Orientation, SplitterDistance 는 props.csv 잘린 구간. 확인 필요 |
| SingleDatePopup | pnBack (splitContainer1.Panel1) | Fill | 281x182 | |

- 메인 조회조건 그룹 layoutControlGroup2 는 1130x69 임. 항목 높이 24~25 라 2줄 배치로 계산됨. 항목별 Location 은 Fact Pack 에 없음. 확인 필요
- 메인 조회조건 항목 폭: Plan Group, Division, Plant, Line, Period, Nick Name, Model, Bucket 200, 버튼 3개 100, emptySpaceItem1 361, emptySpaceItem2 10
- 팝업 조회조건 항목 폭: Period 222, btnButtonList 200, Division, Line, Plant 160, Week 72

## 3. 시트별 Grid 컬럼

grid_effective 기준. 라벨 끝 `*` 는 메타 원문 표기임. division 14개 전부 메타 '기본' 표시임. 코드 변경은 비고에 적음.

### 3-1. No Work

| 컬럼 | 라벨 | 비고 |
|---|---|---|
| CHK | V | 메타 숨김 |
| OPMZ_PLAN_GR_NAME | Plan Group | |
| DIVISION_ID | Division | |
| PLANT_ID | Plant* | |
| LINE_ID | Line ID* | |
| LINE_NAME | Line Name* | |
| LINE_TYPE | Line Type* | |
| OPERATION_ID | Operation* | |
| WEEK_NAME | Week* | 코드 표시 80 |
| NO_WORK_DATE | Date* | Bucket `W` 숨김, 그 외 표시 80 |
| DAY_OF_WEEK | Day of Week | Bucket `W` 숨김, 그 외 표시 80 |
| OFF_TIME | Off Time(Day)* | |
| NO_WORK_TYPE | Type | |
| DESC | Desc | |
| FIX | Fix | Bucket `W` 숨김, 그 외 표시 60 |
| VALID_YN | Valid | Bucket `W` 숨김, 그 외 표시 60 |
| LAST_UPDATED_BY | Last Updated By | |
| LAST_UPDATE_DATE | Last Update Date | |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 화면 표시 여부 확인 필요 |

표시 컬럼 수: Bucket `W` 14개, 그 외 18개.

### 3-2. Daily Capa

| 컬럼 | 라벨 | 비고 |
|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | |
| DIVISION_ID | Division | |
| PLANT_ID | Plant* | |
| LINE_ID | Line ID* | |
| LINE_NAME | Line Name* | |
| OPERATION_ID | Operation* | |
| ITEM_ID | Item* | |
| NICK_NAME | Nick Name | |
| YYYYMM | Month* | |
| CAPA | Capa* | EE 계열(EE_UC 제외) 숨김 |
| M_MIN | Coating Speed* | EE 계열 외 숨김 |
| LANE | Lane* | EE 계열 외 숨김 |
| WIDE_YN | Wide Y/N* | EE 계열 외 숨김 |
| PRDN_OPER_RT | Efficiency(%) | |
| VALID_YN | Valid | |
| LAST_UPDATED_BY | Last Updated By | |
| LAST_UPDATE_DATE | Last Update Date | |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 화면 표시 여부 확인 필요 |

| division | 표시 컬럼 수 (코드 분기 적용) | grid_effective 집계 |
|---|---:|---:|
| EE_UC | 18 | 18 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST | 17 | 18 |
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 15 | 18 |

- 조건 원문: `division.IndexOf("EE_UC") >= 0`, `division.IndexOf("EE") >= 0` (SetVisibleSheetColumns:764~782). 실행 확인 필요

### 3-3. SOP/EOP

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| LINE_TYPE | Line Type* |
| OPERATION_ID | Operation* |
| ITEM_ID | Item* |
| NICK_NAME | Nick Name |
| TYPE | Type* |
| DATE | Date* |
| DESC | Desc |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 16개, division 차이 없음.

### 3-4. Ramp-up(From/To)

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| LINE_TYPE | Line Type* |
| OPERATION_ID | Operation* |
| ITEM_ID | Item* |
| NICK_NAME | Nick Name |
| START_DATE | Start Date* |
| END_DATE | End Date* |
| EFCY | Efficiency* |
| DESC | Desc |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 17개, division 차이 없음.

### 3-5. Ramp-up(Interval)

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| LINE_TYPE | Line Type* |
| OPERATION_ID | Operation* |
| ITEM_ID | Item* |
| NICK_NAME | Nick Name |
| START_DATE | Start Date* |
| ITVL1 | Interval 1(Day)* |
| EFCY1 | Efficiency 1(%)* |
| ITVL2 | Interval 2(Day) |
| EFCY2 | Efficiency 2(%) |
| ITVL3 | Interval 3(Day) |
| EFCY3 | Efficiency 3(%) |
| ITVL4 | Interval 4(Day) |
| EFCY4 | Efficiency 4(%) |
| DESC | Desc |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 23개, division 차이 없음. 컬럼 순서는 메타 SEQ 확인 필요.

### 3-6. Preparation Rate

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| OPERATION_ID | Operation* |
| FROM_DATE | From Date* |
| TO_DATE | To Date* |
| PREP_RT | Preparation Rate(%)* |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 13개. 시트는 `division == "40"` 일 때만 생성함 (CreateSpread:619).

### 3-7. Utilization Rate

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| OPERATION_ID | Operation* |
| FROM_DATE | From Date* |
| TO_DATE | To Date* |
| UTIL_RT | Utilization Rate(%)* |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 13개, division 차이 없음.

### 3-8. Yield(Elec.)

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| ITEM_ID | Item* |
| NICK_NAME | Nick Name |
| YYYYMM | Month* |
| ELEC_POST | Elec Post |
| ASSY | Assy |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 12개. 컬럼 헤더 2행 (AddSheet 인자 2, SetSheetHeaderColumn@InitSpread:698 인자 2). 2행 헤더 묶음 구성은 메타 ATTRIBUTE 컬럼 확인 필요.

### 3-9. No Work Popup (BatchPopup, 코드 하드코딩)

| 컬럼 | 라벨 | 폭 | 정렬 |
|---|---|---:|---|
| SEQ | Seq | 60 | Right |
| DAY_OF_WEEK | Day Of Week | 100 | Center |
| OFF_TIME | Off Time(Day) | 100 | Right |
| NO_WORK_TYPE | Type | 200 | Left |
| DESC | Desc | 200 | Left |

표시 컬럼 수 5개, 메타 없음 (InitSpread:192~196).

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 생성 위치 | 헤더 행 | 생성 조건 |
|---|---|---|---:|---|
| No Work | META+코드연결 | CreateSpread:595 | 1 | 없음 |
| Daily Capa | META+코드연결 | CreateSpread:596 | 1 | 없음 |
| SOP/EOP | META+코드연결 | CreateSpread:597 | 1 | 없음 |
| Ramp-up(From/To) | META+코드연결 | CreateSpread:598 | 1 | 없음 |
| Ramp-up(Interval) | META+코드연결 | CreateSpread:599 | 1 | 없음 |
| Preparation Rate | META+코드연결 | CreateSpread:619 | 1 | `division == "40"` |
| Utilization Rate | META+코드연결 | CreateSpread:625 | 1 | 없음 |
| Yield(Elec.) | META+코드연결 | CreateSpread:629 | 2 | 없음 |
| No Work Popup | 코드 하드코딩 전용(메타 없음) | BatchPopup CreateSpread:172 | 1 | 없음 |

- Division 변경 시 ClbDivision_SelectedIndexChanged 가 `dtExptDiv` 의 SHEET_NAME 으로 시트를 다시 만듦 (3717~3770). 제외 시트 목록 출처 확인 필요
- 시트 전환 이벤트 SpdMain_ActiveSheetChanging, SpdMain_ActiveSheetChanged 가 있음. TO-BE 탭 전환 시 같은 처리 필요. 처리 내용 확인 필요
