# SCP0025 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| cboBizType | UsrCombo | "Operation Group*" (lblCombo) | 114x20 | Wijmo ComboBox | 필수 표시(*) |
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 162x20 | Wijmo ComboBox | 필수. 변경 시 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 호출 |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 172x20 | Wijmo ComboBox | 목록 DM0003_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY 코드 비교 |
| txtItem_Id | UsrMultiLineEditor | "Model" (lblItemId) | 109x21 | textarea 입력 | 여러 줄 Model 입력 |
| btnItem_Id | UsrButton | 텍스트 없음 (layoutControlItem4) | 39x25 | 팝업 버튼 | 결과를 txtItem_Id 에 넣음(1263). 팝업 화면 확인 필요 |
| clbElecType | UsrCheckedList | "Electrode" (layoutControlItem3) | 107x21 | Wijmo MultiSelect | Enabled 전환 205, 209, 881, 885 |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem8) | 210x22 | Wijmo InputDateRange | 필수 |
| btnW26 | UsrButton | "W26" | 56x25 | Button | Period 설정 |
| btnW52 | UsrButton | "W52" | 56x25 | Button | Period 설정 |
| btnWLast | UsrButton | "W" | 56x25 | Button | 실행 중 "W" + dailyPlanPeriod 로 바뀜 |
| chkSum | UsrCheckBox | "Sum" | 150x20 | CheckBox | W_, M_ 합계 컬럼 표시 전환 |
| btnUnfix | UsrButton | "Unfix" | 98x25 | Button | 저장 액션. LayoutControlItem 텍스트 "layoutControlItem9" 화면 노출 여부 확인 필요 |
| spdMain | FpSpread | - | 1129x574 | Wijmo FlexGrid | 시트 Shipment Plan Fix |
| usrButton1 | UsrButton | 없음 | 75x23 | 매핑 없음 | parent 없음. 배치 여부 확인 필요 |

## 2. 화면 배치

SplitContainer 없음. Dock 배치 2단임.

| 영역 | 컨트롤 | Dock | 크기 | 세로 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | usrConditionPanel1 > usrLayoutControl2 | Top | 1129x75 | 11.6% |
| 하단 Grid | spdMain | Fill | 1129x574 | 88.4% |

비율 계산: 75 / (75 + 574) = 11.6%, 574 / 649 = 88.4%. usrConditionPanel1 UsrPanelType 은 HidePanel 임.

조회조건 LayoutControlItem 폭(px): Operation Group 221, Division 217, Bucket 217, Model 150, 팝업 버튼 43, Sum 154, Electrode 168, Unfix 102, W26 60, W52 60, W 60, Period 260.

## 3. 시트별 Grid 컬럼

### 3-1. Shipment Plan Fix 고정 컬럼

grid_effective 기준. 폭, 정렬은 InitSpread 하드코딩 값(호출 경로 미확인)임.

| 컬럼 | 라벨 | 메타 | 코드 폭 | 정렬 | 비EE (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82) | EE (EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) |
|---|---|---|---:|---|---|---|
| division_id | Division | 기본 | 40 | Center | 표시 | 표시 |
| biz_type_name | Operation Group | 기본 | 80 | Left | 표시 | 표시 |
| item_id | Model | 기본 | 95 | Left | 표시 | 표시 |
| nick_name | Nick Name | 기본 | 65 | Left | 표시 | 표시 |
| to_site_description | To Site | 기본 | 65 | Left | 표시 | 표시 |
| from_site_description | From Site | 기본 | 70 | Left | 표시 | 표시 |
| incoterms | Incoterms | 기본 | 45 | Left | 표시 | 표시 |
| project_code | Project Code | 기본 | 85 | Left | 표시 | 표시 |
| transport_mode | Trans Mode | 기본 | 40 | Left | 표시 | 표시 |
| lt_total | L/T(Day) | 기본 | 45 | Right | 표시 | 표시 |
| measure | Measure | 기본 | 80 | Left | 표시 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 기본 | - | - | 숨김 | 표시 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 기본 | - | - | 숨김 | 표시 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 기본 | - | - | 숨김 | 표시 |
| division_name | Division | 숨김 | 80 | Left | 숨김(bVisible=false) | 숨김(bVisible=false) |
| biz_type | BIZ_TYPE | 숨김 | 110 | Right | 숨김(bVisible=false) | 숨김(bVisible=false) |
| to_site | To Site | 숨김 | 110 | Left | 숨김(bVisible=false) | 숨김(bVisible=false) |
| from_site | FROM_SITE | 숨김 | 110 | Left | 숨김(bVisible=false) | 숨김(bVisible=false) |
| to_yyyymmdd | to_yyyymmdd | 숨김 | 140 | Center | 숨김(bVisible=false) | 숨김(bVisible=false) |
| BOD_ID | BOD_ID | 숨김 | - | - | 숨김 | 숨김 |

grid_effective 집계는 비EE 16, EE 19 이며 bVisible=false 5개를 포함함. 화면 표시 고정 컬럼은 비EE 11, EE 14 임.

고정 컬럼 헤더는 0행부터 3행 병합(ColumnHeaderSpan 313~331, 높이 20), 병합 방식 FPMerge.Restricted 임.

### 3-2. 날짜 컬럼 (DB 루프)

| 규칙 | 값 |
|---|---|
| 원천 | GetSpdTitle 결과(SCP0009_GET_SHEET_CALENDAR_3SPAN, CommonDataList SpreadTitle) |
| 헤더 | 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, 2행 COLUMN_LABEL_NAME. 대분류, 소분류마다 "SUM" 헤더 병합 |
| "B_" 포함 컬럼 | 문자 컬럼, 폭 0, 숨김 |
| 그 외 | 숫자 컬럼, 폭 70, 표시, FPMerge.None |
| 주말 색 | DAY_CODE SAT 파랑, SUN 빨강 |
| 표시 전환 | Bucket, chkSum 기준(analysis.md 5-1) |
| 시작 위치 | InitSpread_2 에서 spdInfo.nIdxData, InitSpread 에서 to_yyyymmdd 다음 열 |

### 3-3. Grid 공통 속성

Designer 739~742: 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced".

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 생성 위치 |
|---|---|---|
| Shipment Plan Fix | META+코드연결 | CreateSpread:234 AddSheet(SpdSheet.shtMain), 235 GetSheetInfo, 236 ChangeSheet |

시트 1개, 메타 시트명과 코드 시트명 일치함.
