# SCP0011 화면 구성 (React, Wijmo 매핑)

## 1. 컨트롤 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 117x20 | Wijmo ComboBox (필수) |
| cboOperationGroup | UsrCombo | Operation Group* | 58x20 | Wijmo ComboBox (필수) |
| cboPlanDate | UsrCombo | Plan-date* | 105x20 | Wijmo ComboBox (필수) |
| cboPlanType | UsrCombo | Plan-type* | 96x20 | Wijmo ComboBox (필수) |
| cboPlanSeq | UsrCombo | Seq* | 203x20 | Wijmo ComboBox (필수) |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 기간 선택 InputDate 2개 (필수) |
| clbPlantSite | UsrCheckedList | Plant Site | 111x21 | Wijmo MultiSelect |
| cboElectrode | UsrCheckedList | Electrode | 179x21 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | Material | 100x21 | 여러 줄 입력 |
| btnItemId | UsrButton | Text 미추출 | 39x25 | Material 입력 버튼 |
| txtModelId | TextBox | Model | 199x20 | 입력 |
| txtNickName | TextBox | Nick Name | 143x25 | 입력 |
| cboBucketType | UsrCombo | Bucket | 149x20 | Wijmo ComboBox |
| chkSum | UsrCheckBox | Sum | 68x25 | CheckBox |
| chkAll | UsrCheckBox | All (컨트롤 Text "ALL") | 47x25 | CheckBox |
| btnMeasure | UsrButton | Text 미추출 | 39x25 | Measure 선택 버튼 |
| btnCal | UsrButton | Calculate | 30x21 | 버튼 |
| usrButton1 | UsrButton | 없음 | 75x23 | 배치 없음, 확인 필요 |
| spdMain | FpSpread | 시트 Model | 1192x331 | Wijmo FlexGrid |
| spdLine | FpSpread | 시트 Line | 1192x217 | Wijmo FlexGrid (편집) |

- 라벨 끝 `*` 6건은 AS-IS 필수 표시임
- LayoutControlItem 17건, EmptySpaceItem 7건은 배치용이라 매핑에서 뺌

## 2. 화면 배치
| 영역 | 컨트롤 | 근거 | 크기 |
|---|---|---|---|
| 조회조건 | usrConditionPanel1 (HidePanel) | Dock Top | 1192x97 |
| 본문 | splitContainer1 | Dock Fill, Orientation Horizontal | 1192x552 |
| 본문 상단 | spdMain, 시트 Model (Panel1) | SplitterDistance 331 | 높이 331 |
| 본문 하단 | spdLine, 시트 Line (Panel2) | 552 - 331 - 분할선 4 | 높이 217 |

- 상/하 분할, 비율 상 60 : 하 40 (331 : 217)
- 좌/우 분할 없음

## 3. 시트별 Grid 컬럼

### 3-1. Model (spdMain)
| 컬럼 | 라벨 | 메타 | 코드 변경 | division별 표시 |
|---|---|---|---|---|
| DIVISION_ID | Div | 기본 | 없음 | 14개 표시 |
| DIVISION_NAME | Div | 숨김 | 없음 | 숨김 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 | InitSpread 349 숨김, 354 표시 | `_isEE` true 표시, false 숨김 |
| ELECTRODE_TYPE | Electrode Type | 기본 | InitSpread 350 숨김, 355 표시 | `_isEE` true 표시, false 숨김 |
| OPERATION_GROUP | Operation Group | 숨김 | 없음 | 숨김 |
| OPERATION_GROUP_NAME | Operation Group | 기본 | 없음 | 14개 표시 |
| OPERATION_ID | OPERATION_ID | 숨김 | 없음 | 숨김 |
| SCM_SITE_ID | Plant Site Id | 숨김 | 없음 | 숨김 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 | 없음 | 14개 표시 |
| MODEL_ID | Model | 기본 | 없음 | 14개 표시 |
| NICK_NAME | Nick Name | 기본 | 없음 | 14개 표시 |
| ITEM_ID | Material | 기본 | 없음 | 14개 표시 |
| MEASURE_NAME | Measure | 기본 | 없음 | 14개 표시 |
| KEY_IDX | KEY_IDX | 숨김 | 없음 | 숨김 |
| FROM_YYYYMMDD | FROM_YYYYMMDD | 숨김 | 없음 | 숨김 |
| TO_YYYYMMDD | TO_YYYYMMDD | 숨김 | 없음 | 숨김 |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 숨김 | 없음 | 숨김 |
| PLAN_TYPE | PLAN_TYPE | 숨김 | 없음 | 숨김 |
| PLAN_SEQ | PLAN_SEQ | 숨김 | 없음 | 숨김 |
| 날짜 컬럼 D_, W_, M_ | COLUMN_LABEL_NAME | 없음 | InitSpreadDateColumn DB 루프 | Bucket, Sum 조건 |

- 메타 순서는 SORT_ORDER_NO 기준이며 위 표는 grid_effective 행 순서와 다름. 표시 순서 확인 필요
- 표시 컬럼 수: `_isEE` true 9, false 7

### 3-2. Line (spdLine)
| 컬럼 | 라벨 | 메타 | 코드 변경 | division별 표시 |
|---|---|---|---|---|
| DIVISION_ID | Div | 기본 | 없음 | 14개 표시 |
| DIVISION_NAME | Div | 숨김 | 없음 | 숨김 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 | InitSpread 414 숨김, 419 표시 | `_isEE` true 표시, false 숨김 |
| ELECTRODE_TYPE | Electrode Type | 기본 | InitSpread 415 숨김, 420 표시 | `_isEE` true 표시, false 숨김 |
| OPERATION_GROUP | Operation Group | 숨김 | 없음 | 숨김 |
| OPERATION_GROUP_NAME | Operation Group | 기본 | 없음 | 14개 표시 |
| OPERATION_ID | Operation | 기본 | 없음 | 14개 표시 |
| SCM_SITE_ID | Plant Site Id | 숨김 | 없음 | 숨김 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 | 없음 | 14개 표시 |
| LINE_ID | Line | 기본 | 없음 | 14개 표시 |
| LINE_NAME | Line | 숨김 | 없음 | 숨김 |
| MODEL_ID | Model | 기본 | 없음 | 14개 표시 |
| NICK_NAME | Nick Name | 기본 | 없음 | 14개 표시 |
| ITEM_ID | Material | 기본 | 없음 | 14개 표시 |
| MEASURE | Measure | 숨김 | 없음 | 숨김 |
| MEASURE_NAME | Measure | 기본 | 없음 | 14개 표시 |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 숨김 | 없음 | 숨김 |
| PLAN_TYPE | PLAN_TYPE | 숨김 | 없음 | 숨김 |
| PLAN_SEQ | PLAN_SEQ | 숨김 | 없음 | 숨김 |
| 날짜 컬럼 D_, W_, M_ | COLUMN_LABEL_NAME | 없음 | InitSpreadDateColumn DB 루프 | Bucket, Sum 조건 |

- 표시 컬럼 수: `_isEE` true 11, false 9
- Line 값 셀 편집 가능 여부는 SCP0011_GET_PLAN_EDIT_INFO 결과(is_editable, edit_start_date, confirm_yn 등)를 EditButton, Set_FPOperationColor 가 읽어 정함. 셀 단위 규칙 본문 미추출

### 3-3. 날짜 컬럼 (두 시트 공통)
| 항목 | 값 |
|---|---|
| 원천 | SCP0009_GET_SHEET_CALENDAR_3SPAN (GetSpdTitle:3311) |
| 헤더 | 3행. 1행 LARGE_CLASS_LABEL_NAME 병합, 2행 SMALL_CLASS_LABEL_NAME 병합, 3행 COLUMN_LABEL_NAME. 묶음 첫 칸 "SUM" |
| 숫자 컬럼 | AddNumColumn 폭 70 |
| "B_" 포함 컬럼 | AddTextColumn 폭 0 숨김 |
| 주말 | SAT 파랑, SUN 빨강 글자 |
| DAILY | D_ 표시, M_ chkSum 값, W_ 확인 필요 |
| WEEKLY | D_ 숨김, W_ 표시, M_ chkSum 값 |
| MONTHLY | D_, W_ 숨김, M_ 표시 |

### 3-4. Measure 행
- SCM_MST_SHEET_MEASURE 유효 행 MODEL 6건, LINE 3건 (14개 division 동일)
- btnMeasure 로 Measure 선택 뒤 InitSpread 재실행. 선택 화면 본문 미추출

## 4. 시트 연결 규칙
| 동작 | 연결 |
|---|---|
| 조회 | Model 조회(FindData_Model_Parallel) 뒤 Line 조회(FindData_Line) 이어 실행 |
| Model 더블클릭 | SpdMain_CellDoubleClick → FindData_Line, Get_IsEditInfo. 선택 행 조건으로 Line 재조회와 편집 정보 조회 |
| Line 편집 | dsdmLine.Changed → SpdLine_Changed. 코드 계산(SetFormationYield, SetFormationYield1, CalculateSum) 중에는 해제 |
| 세로 스크롤 | SpdMain_TopChange, SpdLine_TopChange 등록. 두 Grid 동기화 여부 확인 필요 |
| Line 선택 | SpdLine_SelectionChanged 본문 미추출 |
| 연결 키 | Model 결과의 KEY_IDX, FROM_YYYYMMDD, TO_YYYYMMDD, PLAN_* 숨김 컬럼을 Line 조회 인자로 쓰는지 확인 필요 |
