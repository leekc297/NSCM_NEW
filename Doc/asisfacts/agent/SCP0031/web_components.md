# SCP0031 화면 구성 (React, Wijmo)

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 182x20 | Wijmo ComboBox, 필수 |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem7) | 210x22 | 기간 입력 (InputDate 2개), 필수 |
| cboPlanDate | UsrCombo | "Plan-date*" (PlanDate) | 172x20 | Wijmo ComboBox, 필수 |
| cboPlanType | UsrCombo | "Plan-type*" (PlanType) | 151x20 | Wijmo ComboBox, 필수 |
| cboPlanSeq | UsrCombo | "Seq*" (SEQ) | 105x20 | Wijmo ComboBox, 필수 |
| txtItemId | UsrMultiLineEditor | "Material" (lblItemId) | 168x21 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 라벨 없음 (layoutControlItem4) | 39x25 | 품목 선택 팝업 버튼 |
| btnMeasure | UsrButton | 라벨 없음 (layoutControlItem3) | 39x25 | 버튼. Text, 용도 확인 필요 |
| txtNickName | TextBox | "Nick Name" (layoutControlItem13) | 76x25 | 텍스트 입력 |
| clbFromSite | UsrCheckedList2 | "From Site" (layoutControlItem1) | 191x21 | Wijmo MultiSelect |
| clbToSite | UsrCheckedList2 | "To Site" (lblToSite) | 162x21 | Wijmo MultiSelect |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 129x20 | Wijmo ComboBox (DAILY, WEEKLY, MONTHLY) |
| chkAll | UsrCheckBox | "ALL" (layoutControlItem5) | 33x20 | 체크박스 |
| chkSum | UsrCheckBox | "Sum" (layoutControlItem2) | 280x20 | 체크박스 |
| spdMain | FpSpread | 시트 "Global PSI" | 1415x574 | Wijmo FlexGrid, 컬럼 헤더 3줄 병합 |
| usrButton1 | UsrButton | 없음 | 75x23 | LayoutControlItem 연결 없음. 사용 여부 확인 필요 |

## 2. 화면 배치

- SplitContainer 없음
- 상/하 2단. pnlCondition Dock Top 높이 75, spdMain Dock Fill 높이 574
- 높이 비율 조회조건 11.6%, Grid 88.4% (75 / 649, 574 / 649). 폭 1415
- pnlCondition UsrPanelType = HidePanel
- 조회조건 2줄. 높이 29 항목 8개(lblCombo1, lblItemId, layoutControlItem3, layoutControlItem4, emptySpaceItem1, layoutControlItem13, lblToSite, layoutControlItem1), 높이 26 항목 8개(PlanDate, PlanType, SEQ, layoutControlItem2, lblBucket, emptySpaceItem3, layoutControlItem5, layoutControlItem7). 줄별 폭 합 1395
- 줄 안 좌우 순서는 Location 미추출로 확인 필요

## 3. 시트별 Grid 컬럼

### 3-1. Global PSI 고정 컬럼 (SCM_MST_SHEET_COLUMNS, grid_effective 기준)

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| DIVISION_ID | Division | 기본 |
| DEPT_NAME | Team | 기본 |
| ITEM_ID | Material | 기본 |
| NICK_NAME | Nick Name | 기본 |
| CELL_ITEM_ID | Cell Item ID | 기본 |
| CELL_QTY_PACK | Cell qty/Pack | 기본 |
| FROM_SITE_DESCRIPTION | From Site | 기본 |
| TO_SITE_DESCRIPTION | To Site | 기본 |
| FROM_BOH_QTY | BOH (From Site) | 기본 |
| TO_BOH_QTY | BOH (To Site) | 기본 |
| INCOTERMS | Incoterms | 기본 |
| LT_DAY | L/T(Day) | 기본 |
| TRANSPORT_MODE_LINE | Trans Mode or Line | 기본 |
| OPERATION_GROUP_NAME | Operation Group | 기본 |
| measure_label | Measure | 기본 |
| OPERATION_GROUP | Operation Group | 숨김 |
| measure | Measure | 숨김 |
| MEASURE_COLOR | MEASURE_COLOR | 숨김 |
| MEASURE_ORDER_NO | MEASURE_ORDER_NO | 숨김 |

- 컬럼 순서는 grid_effective 행 순서와 다름. SORT_ORDER_NO 기준 순서는 확인 필요
- 메타 행 19건, 표시 15건, 숨김 4건

### 3-2. 날짜 컬럼 (코드 DB 루프)

- 출처 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과의 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME
- COLUMN_NAME 안 "B_" 위치 > 0 이면 텍스트 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70
- 토요일 글자색 Blue, 일요일 Red
- 헤더 0줄 대분류, 1줄 소분류, 2줄 COLUMN_LABEL_NAME. 대분류, 소분류 구간 시작에 "SUM" 헤더
- 컬럼 태그 접두어 D_, W_, M_ 로 Bucket 별 표시 결정

| Bucket | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | chkSum 체크 시 표시 | chkSum 체크 시 표시 |
| WEEKLY | 숨김 | 표시 | chkSum 체크 시 표시 |
| MONTHLY | 숨김 | 숨김 | 표시 |

### 3-3. Measure 행

- SCM_MST_SHEET_MEASURE 16행. 14개 division 같음
- Measure 명칭, 순서, MEASURE_COLOR 값은 dbmeta CSV 원문 확인 필요
- Set_SumValues(634줄)가 measure 컬럼 기준으로 합계 처리함. 합계 규칙은 확인 필요

### 3-4. Division 별 표시 차이

- 14개 division 표시 컬럼 15개로 같음. 차이 없음

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Global PSI | META+코드연결 | CreateSpread:232 AddSheet, InitSpread:244 SetSheetHeaderColumn, InitSpread:245 InitSpreadDateColumn |

- 시트 1개. 다른 시트, 팝업 Grid 연결 없음
