# SCP0095 화면 컴포넌트 매핑

## 1. 조회조건 컨트롤
| AS-IS 컨트롤 | 유형 | 라벨 원문 | Size | React/Wijmo 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 140x20 | wijmo ComboBox | 필수 표시 * |
| cboPlanDate | UsrCombo | Plan-date* | 130x20 | wijmo ComboBox | 변경 시 SCM0001_GET_SCP_DAY_PERIOD 호출 |
| cboCompany | UsrCheckedList | Company | 153x21 | wijmo MultiSelect | 항목 COMPANY_EE 공통 데이터. 값 CODE |
| txtItem_Id | UsrMultiLineEditor | Elec Material | 184x21 | 여러 줄 입력 + 팝업 버튼 | |
| btnItem_Id | UsrButton | 라벨 없음 | 39x25 | 팝업 버튼 | 결과 pop.ItemId 반영 |
| dCalendar | UsrDateRangePicker3 | Period | 217x22 | wijmo InputDate 2개(시작, 종료) | 기간 기본값 SCM0001 결과. 반영 방식 확인 필요 |
| cboBucketType | UsrCombo | Bucket | 20x20 | wijmo ComboBox | 항목 DM0003_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY 사용 |
| cboPlanType | UsrCombo | Report Type* | 127x20 | wijmo ComboBox | 항목 출처 확인 필요 |
| esiPlanType | EmptySpaceItem | MSG00411 | 904x24 | 안내 문구 영역 | 문구 내용 확인 필요 |
| chkSum | UsrCheckBox | Sum | 257x22 | 체크박스 | Designer Visible false |
| btnMeasure | UsrButton | 라벨 없음(LayoutItem Text "layoutControlItem10") | 39x25 | 버튼 | Measure 설정 후 Grid 재구성 |
| usrCheckBox1 | UsrCheckBox | Sum | 1105x65 | 미사용 | Visible false. 배치 위치 확인 필요 |
| usrButton1 | UsrButton | 없음 | 75x23 | 미사용 | parent 없음 |

## 2. 화면 배치
- SplitContainer 없음
- usrConditionPanel1: Dock Top, 1129x92, PanelType HidePanel
- spdMain: Dock Fill, 1129x557
- 상하 분할 비율: 조회조건 92 / Grid 557 = 14.2% / 85.8%
- layoutControlGroup2 Size 1129x118. 패널 높이 92 보다 큼, 스크롤 여부 확인 필요

조회조건 줄 구성(LayoutControlItem 폭 기준):
| 항목 | 폭 |
|---|---:|
| Division* | 195 |
| Plan-date* | 195 |
| Company | 212 |
| Elec Material | 260 |
| 팝업 버튼 | 43 |
| Period | 260 |
| Bucket | 65 |
| Sum | 261 |
| Measure 버튼 | 43 |
| Report Type* | 212 |

행 위치(Location) 추출 없음. 줄 배치 확인 필요.

## 3. 시트 Global PSI Elec

### 3-1. 메타 컬럼(SCM_MST_SHEET_COLUMNS 14행)
| COLUMN_NAME | 라벨 | 14개 Division 표시 |
|---|---|---|
| CELL_MODEL | Cell Material | 기본 |
| COMPANY_ID | Company | 기본 |
| ELEC_MODEL | Elec Material | 기본 |
| ELECTRODE_TYPE | Elec Type | 기본 |
| FROM_SITE | From Site | 기본 |
| MEASURE_NAME | Measure | 기본 |
| NICK_NAME | Nick Name | 기본 |
| ORG_DIVISION_ID | Org.Div | 숨김 |
| PLANT_ID | plant | 숨김 |
| PSI | PSI | 기본 |
| TO_SITE | To Site | 기본 |
| UNIT | Unit | 숨김 |
| VALUE1 | Elec Stock<br>(Pancake) | 기본 |
| VALUE2 | Elec Stock<br>(Assy) | 기본 |

- 표시 11개, 숨김 3개. Division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 같음
- 컬럼 순서는 SORT_ORDER_NO 기준. 값 추출 없음, 확인 필요
- VALUE1, VALUE2 라벨은 줄바꿈 포함 원문임

### 3-2. Measure 행(SCM_MST_SHEET_MEASURE 10행)
- 14개 Division 필수+기본 8, 선택 1. 나머지 1행은 VISIBLE_FLAG 또는 VALID_YN 조건 제외
- Measure 코드, 이름 추출 없음, 확인 필요
- 사용자별 선택값은 SCM_MST_TITLESET_USER(24행)에서 SP 가 읽음

### 3-3. 날짜 컬럼(코드 DB루프)
| 조건 | 컴포넌트 처리 | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME IndexOf("B_") > 0 | 텍스트 컬럼 | 0 | 숨김 |
| 그 외 | 숫자 컬럼 | 70 | 표시 |
| DAY_CODE SAT | 헤더 글자색 Blue | | |
| DAY_CODE SUN | 헤더 글자색 Red | | |

- 출처: SCP0009_GET_SHEET_CALENDAR_3SPAN 결과의 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME
- 헤더 3행. 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, SUM 헤더 병합(1행 2칸 높이 또는 2행)
- Wijmo FlexGrid columnHeaders 3행 + allowMerging 으로 구현 후보

### 3-4. Bucket, Sum 표시 규칙
| Bucket | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | 표시(991 조건과 겹침, 확인 필요) | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| MONTHLY | 숨김 | 숨김 | 표시 |

### 3-5. 헤더 스타일(Designer.cs:873~876)
- HorizontalAlignment General, VerticalAlignment General
- NoteIndicatorColor Red
- Parent ColumnHeaderDefaultEnhanced

## 4. 시트 연결 규칙
| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Global PSI Elec | META+코드연결 | CreateSpread:403 AddSheet 시트명과 메타 SHEET_NAME 일치. InitSpread_2:419 SetSheetHeaderColumn 메타 사용 |

- 시트 1개, 하위 시트 없음
- 셀 더블클릭 시 SetManualCondition 으로 다른 화면 조건 전달(1100~1104). 대상 화면 확인 필요
