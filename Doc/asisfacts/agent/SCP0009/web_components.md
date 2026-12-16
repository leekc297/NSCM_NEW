# SCP0009 Web 컴포넌트 매핑

## 1. 조회조건 컨트롤 매핑

라벨은 props.csv 의 LayoutControlItem.Text 또는 컨트롤 Text 원문임. props.csv 잘림으로 라벨 행을 못 본 컨트롤은 '확인 필요'로 적음.

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 136x20 | 단일 선택 콤보, 필수 |
| cboBizType | UsrCombo | Operation Group* | 77x20 | 단일 선택 콤보, 필수 |
| cboPlanDate | UsrCombo | Plan-date* | 126x20 | 단일 선택 콤보, 필수 |
| cboPlanType | UsrCombo | Plan-type* | 117x20 | 단일 선택 콤보, 필수 |
| cboPlanSeq | UsrCombo | Seq* | 138x20 | 단일 선택 콤보, 필수 |
| cboBucketType | UsrCombo | Bucket | 82x20 | 단일 선택 콤보 |
| txtProject | UsrMultiLineEditor | Project | 100x21 | 다건 입력 텍스트 |
| btnProject | UsrButton | 텍스트 없음 | 39x25 | 팝업 호출 버튼 |
| txtItem_Id | UsrMultiLineEditor | Model | 100x21 | 다건 입력 텍스트 |
| btnItem_Id | UsrButton | 텍스트 없음 | 39x25 | 팝업 호출 버튼 |
| clbElecType | UsrCheckedList | Electrode | 114x21 | 다중 선택 콤보 |
| clbTeam | UsrCheckedList2 | 확인 필요 | 100x21 | 다중 선택 콤보 |
| clbCustomer | UsrCheckedList2 | 확인 필요 | 311x21 | 다중 선택 콤보 |
| clbFromSite | UsrCheckedList2 | 확인 필요 | 221x21 | 다중 선택 콤보 |
| clbToSite | UsrCheckedList2 | 확인 필요 (lblToSite 항목 있음) | 101x21 | 다중 선택 콤보 |
| dCalendar | UsrDateRangePicker3 | 확인 필요 | 210x22 | 기간 선택 |
| btnWLast | UsrButton | W | 56x21 | 기간 단축 버튼 |
| btnW26 | UsrButton | W26 | 56x21 | 기간 단축 버튼 |
| btnW52 | UsrButton | W52 | 56x21 | 기간 단축 버튼 |
| chkAll | UsrCheckBox | ALL | 56x25 | 체크박스 |
| chkSum | UsrCheckBox | Sum | 42x20 | 체크박스 |
| btnMeasure | UsrButton | 텍스트 없음 | 39x25 | Measure 선택 버튼 |
| btnColumn | UsrButton | 항목 Text "layoutControlItem2" (표시 여부 확인 필요) | 40x25 | 컬럼 설정 버튼 |
| btnNew | UsrButton | New | 98x21 | 버튼 |
| btnFix | UsrButton | Fix | 98x21 | 버튼 |
| btnUnfix | UsrButton | Unfix | 98x21 | 버튼 |
| usrCheckBox1 | UsrCheckBox | 확인 필요 | 확인 필요 | splitContainer2.Panel2 체크박스 |
| usrButton1 | UsrButton | 확인 필요 | 75x23 | 부모 없음. 사용 여부 확인 필요 |

## 2. 화면 배치

| 영역 | AS-IS | 값 |
|---|---|---|
| 조회조건 | usrConditionPanel1 | Dock Top, 1453x97, UsrPanelType HidePanel |
| 조회조건 내부 | usrLayoutControl2 | Dock Fill, 1453x97. layoutControlGroup2 1453x99 |
| 본문 1차 분할 | splitContainer1 | Panel1 spdMain(Shipment Request), Panel2 splitContainer2 |
| 본문 2차 분할 | splitContainer2 | Panel1 spdPeggingInfo(Pegging Info), Panel2 usrCheckBox1 + spdPlanProblem(Plan Problem) |

splitContainer1, splitContainer2 의 Orientation, SplitterDistance, Size 는 props.csv 잘림 구간에 있어 분할 방향과 비율 확인 필요.

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

### 3-1. Shipment Request (spdMain, 헤더 3행)

메타 44행(SCM_MST_SHEET_COLUMNS), 숨김 메타 14행, 표시 대상 30행. 날짜 컬럼은 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과로 코드가 추가함.

| 컬럼 | 라벨 | 메타 | 40 | 81 계열, 82 | EE 계열 |
|---|---|---|---|---|---|
| DIVISION_ID | Division | 필수 | 표시 | 표시 | 표시 |
| biz_type_name | Operation Group | 필수 | 표시 | 표시 | 표시 |
| item_id | Model | 필수 | 표시 | 표시 | 표시 |
| nick_name | Nick Name | 필수 | 표시 | 표시 | 표시 |
| to_site_name | To Site | 필수 | 표시 | 표시 | 표시 |
| boh | BOH (To Site) | 필수 | 표시 | 표시 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 필수 | 숨김 | 숨김 | 표시 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 필수 | 숨김 | 숨김 | 표시 |
| EXTRA_SPEC | Extra Spec | 필수 | 표시 | 숨김 | 숨김 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 기본 | 숨김 | 숨김 | 표시 |
| product_group | Product Group | 기본 | 표시 | 숨김 | 숨김 |
| cell_model | Cell Model | 기본 | 표시 | 숨김 | 숨김 |
| cell_pack_count | Cell Pack Count | 기본 | 표시 | 숨김 | 숨김 |
| application | Application | 기본 | 표시 | 숨김 | 숨김 |
| min_capacity | Min Capacity | 기본 | 표시 | 숨김 | 숨김 |
| soldto_customer | Sold Customer | 기본 | 표시 | 숨김 | 숨김 |
| model_spec | Model Spec | 기본 | 표시 | 숨김 | 숨김 |
| model_version | Model Version | 기본 | 표시 | 숨김 | 숨김 |
| spec_version | Spec && Version | 기본 | 표시 | 숨김 | 숨김 |
| DEPT_NAME_KO | Team | 기본 | 표시 | 표시 | 표시 |
| ENERGY | Energy kWh | 기본 | 표시 | 표시 | 표시 |
| from_site_name | From Site | 기본, Bold | 표시 | 표시 | 표시 |
| incoterms | Incoterms | 기본 | 표시 | 표시 | 표시 |
| ITEM_TYPE | Item Type | 기본 | 표시 | 표시 | 표시 |
| lt_day | L/T(Day) | 기본 | 표시 | 표시 | 표시 |
| measure_label | Measure | 기본 | 표시 | 표시 | 표시 |
| project_code | Project Code | 기본 | 표시 | 표시 | 표시 |
| PROJECT_NAME | Project | 기본 | 표시 | 표시 | 표시 |
| PROJECT_OWNER | Project Owner | 기본 | 표시 | 표시 | 표시 |
| transport_mode | Trans Mode | 기본, Bold | 표시 | 표시 | 표시 |
| 표시 합계 | | | 27 | 17 | 20 |

메타 숨김 14개: biz_type, BOD_FROM_YYYYMMDD, bod_id, BOD_TO_YYYYMMDD, from_site, KEY_IDX, measure, measure_order_no, plan_start_yyyymmdd, plan_type, seq, SHIP_FROZEN, to_site, to_yyyymmdd.

날짜 컬럼 규칙(InitSpreadDateColumn, SetSpreadColumn):

| 규칙 | 값 |
|---|---|
| 컬럼명에 "B_" 포함 | Text 컬럼, 폭 0, 숨김 |
| 그 외 | 숫자 컬럼, 폭 70 |
| 헤더 0행 | LARGE_CLASS_LABEL_NAME 병합, 시작 칸 "SUM" |
| 헤더 1행 | SMALL_CLASS_LABEL_NAME 병합, "SUM" |
| 헤더 2행 | COLUMN_LABEL_NAME |
| 주말 글자색 | SAT 파랑, SUN 빨강 |
| Bucket DAILY | D_, W_ 표시. M_, W_ 는 chkSum 값 |
| Bucket WEEKLY | D_ 숨김, W_ 표시, M_ 는 chkSum 값 |
| Bucket MONTHLY | D_, W_ 숨김, 그 외 표시 |

### 3-2. Pegging Info (spdPeggingInfo, 헤더 1행)

메타 24행, 숨김 2행(PROBLEM_TYPE, REQUIRED_QTY), 표시 대상 22행.

| 컬럼 | 라벨 | 40, 81 계열, 82 | EE 계열 |
|---|---|---|---|
| DIVISION_ID | Division | 표시 | 표시 |
| biz_type_name | Operation Group | 표시 | 표시 |
| OPERATION_GROUP | Operation Group | 표시 | 표시 |
| item_id | Model | 표시 | 표시 |
| FROM_SITE | From Site | 표시 | 표시 |
| to_site | To Site | 표시 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 숨김 | 표시 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 숨김 | 표시 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 숨김 | 표시 |
| problem_seq | Problem Seq | 표시 | 표시 |
| ENG_PROBLEM_TYPE | Problem Type | 표시 | 표시 |
| ENG_PROBLEM_DESC | Problem Desc | 표시 | 표시 |
| problem_qty | Problem Qty | 표시 | 표시 |
| PEGGING_OPERATION | Pegging Operation | 표시 | 표시 |
| STOCK_PLAN_LOT_ID | Stock Plan Lot Id | 표시 | 표시 |
| PLANNED_QTY | Planned Qty | 표시 | 표시 |
| PLAN_START_DATE | Start Date | 표시 | 표시 |
| PLAN_END_DATE | End Date | 표시 | 표시 |
| DUE_DATE | Due Date | 표시 | 표시 |
| LPST | LPST | 표시 | 표시 |
| REQUEST_TIME | Request Date | 표시 | 표시 |
| RESPONSE_TIME | Response Date | 표시 | 표시 |
| 표시 합계 | | 19 | 22 |

### 3-3. Plan Problem (spdPlanProblem, 헤더 1행)

메타 12행, division 차이 없음, 14개 division 12컬럼.

| 컬럼 | 라벨 |
|---|---|
| nick_name | Nick Name |
| to_site_name | To Site |
| boh | BOH (To Site) |
| ELECTRODE_TYPE | Electrode Type |
| ORIGIN_TO_DIVISION_ID | Origin To Div |
| EXTRA_SPEC | Extra Spec |
| problem_seq | Problem Seq |
| ENG_PROBLEM_TYPE | Problem Type |
| ENG_PROBLEM_DESC | Problem Desc |
| problem_qty | Problem Qty |
| REQUEST_TIME | Request Date |
| RESPONSE_TIME | Response Date |

grid_effective 에 Pegging Info 10건, Plan Problem 10건이 메타 없이 CODE_ONLY_CHANGE 로 잡힘. 코드 분기는 Shipment Request 조건 안에 있어 대상 시트 확인 필요.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 데이터 출처 | 채우는 시점 |
|---|---|---|---|
| Shipment Request | META+코드연결 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` | 조회, 저장 후, Fix, Unfix 후, New |
| Pegging Info | META+코드연결 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING` | spdMain 셀 더블클릭 |
| Plan Problem | META+코드연결 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` | spdMain 셀 더블클릭 |

더블클릭 행에서 넘기는 키 컬럼은 Fact Pack 에 없어 확인 필요.
