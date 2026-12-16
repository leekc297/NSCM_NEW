# SCP0009 Shipment Plan FG 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0009 |
| 화면명 | Shipment Plan FG |
| AS-IS 클래스 | SCP0009_Shipment_Plan_FG (cs 4749줄, Designer.cs 2005줄) |
| 메뉴 위치 | 확인 필요 |
| 시트 | Shipment Request, Pegging Info, Plan Problem |
| Grid 구성 방식 | HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경) |
| 컨트롤 | 75개 (화면 표시 대상 36개는 §3) |
| 이벤트 배선 | 23건 |

## 2. 화면 레이아웃

### 2-1. 분할 트리

controls.csv parent 체인 기준임. splitContainer1, splitContainer2 의 Orientation, SplitterDistance, Size 는 props.csv 잘림 구간에 있어 분할 방향과 비율(%) 확인 필요.

```
SCP0009_Shipment_Plan_FG (this)
├─ usrConditionPanel1        Dock Top, 1453x97, UsrPanelType HidePanel
│   └─ usrLayoutControl2     Dock Fill, 1453x97
│       └─ layoutControlGroup2 (1453x99)  조회조건 + 버튼 26개
├─ splitContainer1           Orientation 확인 필요, SplitterDistance 확인 필요
│   ├─ Panel1
│   │   └─ spdMain / spdMain_Sheet1                 [Shipment Request]
│   └─ Panel2
│       └─ splitContainer2   Orientation 확인 필요, SplitterDistance 확인 필요
│           ├─ Panel1
│           │   └─ spdPeggingInfo / spdPeggingInfo_Sheet1   [Pegging Info]
│           └─ Panel2
│               ├─ usrCheckBox1
│               └─ spdPlanProblem / spdPlanProblem_Sheet1   [Plan Problem]
└─ usrButton1                parent 없음, 75x23. 화면 표시 여부 확인 필요
```

### 2-2. 텍스트 와이어프레임

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ 조회조건 (usrConditionPanel1, 높이 97)                                        │
│ Division* [cboDivision] Operation Group* [cboBizType] Plan-date* [cboPlanDate]│
│ Plan-type* [cboPlanType] Seq* [cboPlanSeq] Bucket [cboBucketType] [ ]Sum      │
│ Project [txtProject][btnProject] Model [txtItem_Id][btnItem_Id]               │
│ Electrode [clbElecType] [clbTeam] [clbCustomer] [clbFromSite] [clbToSite]     │
│ [dCalendar] [W][W26][W52] [ ]ALL [btnMeasure][btnColumn] [New][Fix][Unfix]    │
├──────────────────────────────────────────────────────────────────────────────┤
│ Shipment Request (spdMain)                       splitContainer1.Panel1       │
├──────────────────────────────────────────────────────────────────────────────┤
│ Pegging Info (spdPeggingInfo)     │ [usrCheckBox1]                            │
│ splitContainer2.Panel1            │ Plan Problem (spdPlanProblem)             │
│                                   │ splitContainer2.Panel2                    │
└──────────────────────────────────────────────────────────────────────────────┘
```

조회조건 행 배치와 순서는 LayoutControlItem 위치값 미확인으로 확인 필요. 하단 좌우 배치는 splitContainer2 Orientation 확인 뒤 확정함.

## 3. 컨트롤 명세

라벨은 props.csv Text 원문임. 초기값은 Fact Pack 에 없어 확인 필요로 적음.

| 컨트롤명 | 타입 | 라벨 | 크기 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1453x97 | HidePanel | - | 없음 | 공통 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1453x97 | - | - | 없음 | 조회조건 그리드 레이아웃 |
| cboDivision | UsrCombo | Division* | 136x20 | 확인 필요 | Y | CboDivision_SelectedIndexChanged | 단일 선택 콤보 |
| cboBizType | UsrCombo | Operation Group* | 77x20 | 확인 필요 | Y | CboBizType_SelectedIndexChanged | 단일 선택 콤보 |
| cboPlanDate | UsrCombo | Plan-date* | 126x20 | 확인 필요 | Y | CboPlanDate_SelectedIndexChanged | 단일 선택 콤보 |
| cboPlanType | UsrCombo | Plan-type* | 117x20 | 확인 필요 | Y | CboPlanType_SelectedIndexChanged | 단일 선택 콤보 |
| cboPlanSeq | UsrCombo | Seq* | 138x20 | 확인 필요 | Y | CboPlanSeq_SelectedIndexChanged | 단일 선택 콤보 |
| cboBucketType | UsrCombo | Bucket | 82x20 | 확인 필요 | N | cboBucketType_SelectedIndexChanged | 단일 선택 콤보 (DAILY, WEEKLY, MONTHLY) |
| txtProject | UsrMultiLineEditor | Project | 100x21 | 빈 값 확인 필요 | N | 없음 | 다건 입력 텍스트 |
| btnProject | UsrButton | 없음 | 39x25 | - | - | BtnProject_Click | 팝업 호출 아이콘 버튼 |
| txtItem_Id | UsrMultiLineEditor | Model | 100x21 | 빈 값 확인 필요 | N | 없음 | 다건 입력 텍스트 |
| btnItem_Id | UsrButton | 없음 | 39x25 | - | - | BtnItem_Id_Click | 팝업 호출 아이콘 버튼 |
| clbElecType | UsrCheckedList | Electrode | 114x21 | 확인 필요 | N | 없음 | 다중 선택 콤보 |
| clbTeam | UsrCheckedList2 | 확인 필요 | 100x21 | 확인 필요 | 확인 필요 | clbTeam_SelectedIndexChanged | 다중 선택 콤보 |
| clbCustomer | UsrCheckedList2 | 확인 필요 | 311x21 | 확인 필요 | 확인 필요 | 없음 | 다중 선택 콤보 |
| clbFromSite | UsrCheckedList2 | 확인 필요 | 221x21 | 확인 필요 | 확인 필요 | 없음 | 다중 선택 콤보 |
| clbToSite | UsrCheckedList2 | 확인 필요 (항목 lblToSite) | 101x21 | 확인 필요 | 확인 필요 | 없음 | 다중 선택 콤보 |
| dCalendar | UsrDateRangePicker3 | 확인 필요 | 210x22 | GetDayRange 결과 | 확인 필요 | 없음 | 기간 선택 |
| btnWLast | UsrButton | W | 56x21 | - | - | BtnWLast_Click | 기간 단축 버튼 |
| btnW26 | UsrButton | W26 | 56x21 | - | - | BtnW26_Click | 기간 단축 버튼 |
| btnW52 | UsrButton | W52 | 56x21 | - | - | BtnW52_Click | 기간 단축 버튼 |
| chkAll | UsrCheckBox | ALL | 56x25 | 확인 필요 | N | 없음 (cboBucketType_SelectedIndexChanged 안에서 값 참조) | 체크박스 |
| chkSum | UsrCheckBox | Sum | 42x20 | 확인 필요 | N | chkSum_CheckedChanged | 체크박스 |
| btnMeasure | UsrButton | 없음 | 39x25 | - | - | btnMeasure_Click | Measure 선택 버튼 |
| btnColumn | UsrButton | 항목 Text "layoutControlItem2" | 40x25 | - | - | BtnColumn_Click | 컬럼 설정 버튼 |
| btnNew | UsrButton | New | 98x21 | - | - | BtnNew_Click | 버튼 |
| btnFix | UsrButton | Fix | 98x21 | Set_FixButtonEnabled 결과 | - | BtnFix_Click | 버튼 |
| btnUnfix | UsrButton | Unfix | 98x21 | 확인 필요 | - | BtnUnfix_Click | 버튼 |
| usrButton1 | UsrButton | 확인 필요 | 75x23 | - | - | 없음 | 부모 없음. 전환 대상 여부 확인 필요 |
| spdMain | FpSpread | 시트 Shipment Request | 확인 필요 | 헤더 3행 | - | SpdMain_CellDoubleClick, SpdMain_CellClick, SpdMain_TopChange, SpdMain_KeyUp | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | Shipment Request | - | - | - | 없음 | FlexGrid 컬럼 정의 |
| spdPeggingInfo | FpSpread | 시트 Pegging Info | 확인 필요 | 헤더 1행 | - | 없음 | Wijmo FlexGrid (읽기) |
| spdPeggingInfo_Sheet1 | SheetView | Pegging Info | - | - | - | 없음 | FlexGrid 컬럼 정의 |
| usrCheckBox1 | UsrCheckBox | 확인 필요 | 확인 필요 | 확인 필요 | - | 없음 | 체크박스. 용도 확인 필요 |
| spdPlanProblem | FpSpread | 시트 Plan Problem | 확인 필요 | 헤더 1행 | - | 없음 | Wijmo FlexGrid (읽기) |
| spdPlanProblem_Sheet1 | SheetView | Plan Problem | - | - | - | 없음 | FlexGrid 컬럼 정의 |

화면 공통 버튼 FindButton(조회), SaveButton(저장)은 프레임워크 버튼임. EditButton:1278 에서 GetSheetInfo 호출함.

## 4. 그리드 명세

AddSheet 인자: Shipment Request (3, 1, 35), Pegging Info (1, 1, 50), Plan Problem (1, 1, 35). 인자 의미 확인 필요. 메타 컬럼은 SpreadInfo.SetSheetHeaderColumn 이 SCM_MST_SHEET_COLUMNS 에서 읽음(InitSpread_2:662, 726, 745). 컬럼 타입(CELL_CONTROL_OBJECT_TYPE_CODE)과 표 순서(SORT_ORDER)는 메타 값 미확인으로 확인 필요.

### 4-1. Shipment Request (spdMain, 헤더 3행)

메타 44행 중 숨김 14행, 표시 대상 30행.

| 컬럼 | 헤더 | 타입 | 출처 | 40 | 81 계열, 82 | EE 계열 | 편집 |
|---|---|---|---|---|---|---|---|
| DIVISION_ID | Division | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| biz_type_name | Operation Group | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| item_id | Model | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| nick_name | Nick Name | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| to_site_name | To Site | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| boh | BOH (To Site) | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META 필수 + 코드 687, 693 | 숨김 | 숨김 | 표시 | 확인 필요 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 확인 필요 | META 필수 + 코드 686, 692 | 숨김 | 숨김 | 표시 | 확인 필요 |
| EXTRA_SPEC | Extra Spec | 확인 필요 | META 필수 + 코드 697 | 표시 | 숨김 | 숨김 | 확인 필요 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 확인 필요 | META 기본 + 코드 688, 694 | 숨김 | 숨김 | 표시 | 확인 필요 |
| product_group | Product Group | 확인 필요 | META 기본 + 코드 701, 713 | 표시 | 숨김 | 숨김 | 확인 필요 |
| cell_model | Cell Model | 확인 필요 | META 기본 + 코드 702, 714 | 표시 | 숨김 | 숨김 | 확인 필요 |
| cell_pack_count | Cell Pack Count | 확인 필요 | META 기본 + 코드 703, 715 | 표시 | 숨김 | 숨김 | 확인 필요 |
| application | Application | 확인 필요 | META 기본 + 코드 704, 716 | 표시 | 숨김 | 숨김 | 확인 필요 |
| min_capacity | Min Capacity | 확인 필요 | META 기본 + 코드 705, 717 | 표시 | 숨김 | 숨김 | 확인 필요 |
| soldto_customer | Sold Customer | 확인 필요 | META 기본 + 코드 706, 718 | 표시 | 숨김 | 숨김 | 확인 필요 |
| model_spec | Model Spec | 확인 필요 | META 기본 + 코드 707, 719 | 표시 | 숨김 | 숨김 | 확인 필요 |
| model_version | Model Version | 확인 필요 | META 기본 + 코드 708, 720 | 표시 | 숨김 | 숨김 | 확인 필요 |
| spec_version | Spec && Version | 확인 필요 | META 기본 + 코드 709, 721 | 표시 | 숨김 | 숨김 | 확인 필요 |
| DEPT_NAME_KO | Team | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| ENERGY | Energy kWh | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| from_site_name | From Site | 확인 필요 | META 기본, Bold(666) | 표시 | 표시 | 표시 | 확인 필요 |
| incoterms | Incoterms | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| ITEM_TYPE | Item Type | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| lt_day | L/T(Day) | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| measure_label | Measure | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| project_code | Project Code | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| PROJECT_NAME | Project | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| PROJECT_OWNER | Project Owner | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| transport_mode | Trans Mode | 확인 필요 | META 기본, Bold(667) | 표시 | 표시 | 표시 | 확인 필요 |
| 표시 합계 | | | | 27 | 17 | 20 | |

메타 숨김 14개: biz_type, BOD_FROM_YYYYMMDD, bod_id, BOD_TO_YYYYMMDD, from_site, KEY_IDX, measure, measure_order_no, plan_start_yyyymmdd, plan_type, seq, SHIP_FROZEN, to_site, to_yyyymmdd.

날짜 컬럼 (HARDCODED, DB 루프):

| 항목 | 규칙 |
|---|---|
| 출처 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |
| "B_" 포함 컬럼 | AddTextColumn, 폭 0, 숨김 |
| 그 외 | AddNumColumn, 폭 70 |
| 헤더 0행 | LARGE_CLASS_LABEL_NAME 병합, 시작 칸 "SUM" |
| 헤더 1행 | SMALL_CLASS_LABEL_NAME 병합, "SUM" |
| 헤더 2행 | COLUMN_LABEL_NAME |
| 글자색 | DAY_CODE SAT 파랑, SUN 빨강 |
| Bucket 표시 | 컬럼 Tag 접두어 D_, W_, M_ 와 cboBucketType, chkSum 값으로 전환 (업무분석서 R10~R12) |
| 편집 | GetIsEditable(is_editable, PLAN_STATUS, confirm_yn) 기준. 셀 단위 규칙 확인 필요 |
| Fix 셀 색 | Set_FixCellColor 가 yyyymmdd 기준으로 지정. 색 값 확인 필요 |

### 4-2. Pegging Info (spdPeggingInfo, 헤더 1행)

메타 24행 중 숨김 2행(PROBLEM_TYPE, REQUIRED_QTY), 표시 대상 22행. 편집 컬럼 없음 확인 필요.

| 컬럼 | 헤더 | 타입 | 출처 | 40, 81 계열, 82 | EE 계열 |
|---|---|---|---|---|---|
| DIVISION_ID | Division | 확인 필요 | META | 표시 | 표시 |
| biz_type_name | Operation Group | 확인 필요 | META | 표시 | 표시 |
| OPERATION_GROUP | Operation Group | 확인 필요 | META | 표시 | 표시 |
| item_id | Model | 확인 필요 | META | 표시 | 표시 |
| FROM_SITE | From Site | 확인 필요 | META | 표시 | 표시 |
| to_site | To Site | 확인 필요 | META | 표시 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META + 코드 731, 737 | 숨김 | 표시 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 확인 필요 | META + 코드 732, 738 | 숨김 | 표시 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 확인 필요 | META + 코드 733, 739 | 숨김 | 표시 |
| problem_seq | Problem Seq | 확인 필요 | META | 표시 | 표시 |
| ENG_PROBLEM_TYPE | Problem Type | 확인 필요 | META | 표시 | 표시 |
| ENG_PROBLEM_DESC | Problem Desc | 확인 필요 | META | 표시 | 표시 |
| problem_qty | Problem Qty | 확인 필요 | META | 표시 | 표시 |
| PEGGING_OPERATION | Pegging Operation | 확인 필요 | META | 표시 | 표시 |
| STOCK_PLAN_LOT_ID | Stock Plan Lot Id | 확인 필요 | META | 표시 | 표시 |
| PLANNED_QTY | Planned Qty | 확인 필요 | META | 표시 | 표시 |
| PLAN_START_DATE | Start Date | 확인 필요 | META | 표시 | 표시 |
| PLAN_END_DATE | End Date | 확인 필요 | META | 표시 | 표시 |
| DUE_DATE | Due Date | 확인 필요 | META | 표시 | 표시 |
| LPST | LPST | 확인 필요 | META | 표시 | 표시 |
| REQUEST_TIME | Request Date | 확인 필요 | META | 표시 | 표시 |
| RESPONSE_TIME | Response Date | 확인 필요 | META | 표시 | 표시 |
| 표시 합계 | | | | 19 | 22 |

### 4-3. Plan Problem (spdPlanProblem, 헤더 1행)

메타 12행. 14개 division 12컬럼, division 차이 없음. 편집 컬럼 없음 확인 필요.

| 컬럼 | 헤더 | 타입 | 출처 |
|---|---|---|---|
| nick_name | Nick Name | 확인 필요 | META |
| to_site_name | To Site | 확인 필요 | META |
| boh | BOH (To Site) | 확인 필요 | META |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 확인 필요 | META |
| EXTRA_SPEC | Extra Spec | 확인 필요 | META |
| problem_seq | Problem Seq | 확인 필요 | META |
| ENG_PROBLEM_TYPE | Problem Type | 확인 필요 | META |
| ENG_PROBLEM_DESC | Problem Desc | 확인 필요 | META |
| problem_qty | Problem Qty | 확인 필요 | META |
| REQUEST_TIME | Request Date | 확인 필요 | META |
| RESPONSE_TIME | Response Date | 확인 필요 | META |

grid_effective 에 Pegging Info 10건, Plan Problem 10건이 메타 행 없이 CODE_ONLY_CHANGE 로 잡힘. 코드 분기가 Shipment Request 조건 안에 있어 실제 대상 시트 확인 필요.

## 5. 액션 명세

| 트리거 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls, GetBucketType, GetLastRange, GetDayRange, CreateSpread, InitSpread_2, GetSpdTitle | `biz:CommonData.CommonDataList` [code=LookupCommon] 2회, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 콤보, cboBucketType, dCalendar, 시트 3개 |
| 조회 버튼 | FindButton | FindData_Main, InitSpread_2 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` | spdMain (Shipment Request) |
| 저장 버튼 | SaveButton | SaveData_Main, Get_IsSaveYn, SCM_SYS_LOG_BATCH, FindData_Main | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly`, `SCP.PR_SCM_SYS_LOG_BATCH`, 조회 SP 재호출 | 저장 뒤 spdMain 재조회 |
| btnFix 클릭 | BtnFix_Click | Get_IsSaveYn, SaveData_FixInfo, SCM_SYS_LOG_BATCH, FindData_Main | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, 조회 SP 재호출 | spdMain 재조회, Fix 셀 색 |
| btnUnfix 클릭 | BtnUnfix_Click | BtnFix_Click 과 같은 경로 | BtnFix_Click 과 같음 | spdMain 재조회 |
| btnNew 클릭 | BtnNew_Click | Get_IsSaveYn, FindData_Main. GetCheckedListValue(1122) 호출 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | FindData_PeggingInfo, FindData_PlanProblem, InitSpread_2 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdPeggingInfo (Pegging Info), spdPlanProblem (Plan Problem) |
| spdMain 클릭 | SpdMain_CellClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| spdMain 키 입력 | SpdMain_KeyUp | 확인 필요 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | InitSpread_2. chkAll 체크 시 SetSpreadColumn(4071) | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 날짜 컬럼 재구성, D_, W_, M_ 표시 |
| chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn(4082) | 없음 | M_, W_ 컬럼 표시 |
| btnMeasure 클릭 | btnMeasure_Click | InitSpread_2 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 시트 재구성. Measure 선택 팝업 여부 확인 필요 |
| btnColumn 클릭 | BtnColumn_Click | InitSpread_2 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 시트 재구성. 컬럼 설정 팝업 여부 확인 필요 |
| btnW26 클릭 | BtnW26_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnW52 클릭 | BtnW52_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnWLast 클릭 | BtnWLast_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | SetChangedControl, GetLastRange | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | 기간. 다른 콤보 재구성 여부 확인 필요 |
| cboBizType 변경 | CboBizType_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| cboPlanType 변경 | CboPlanType_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanSeq 변경 | CboPlanSeq_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| clbTeam 변경 | clbTeam_SelectedIndexChanged | NowGroupID 사용 | `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40], [code=SiteByEndCustomer40] | clbCustomer, clbFromSite, clbToSite 확인 필요 |
| btnProject 클릭 | BtnProject_Click | 확인 필요 | 없음 | txtProject 확인 필요 |
| btnItem_Id 클릭 | BtnItem_Id_Click | 확인 필요 | 없음 | txtItem_Id 확인 필요 |

## 6. 검증·메시지

| 번호 | 검증 | 근거 | 메시지 |
|---|---|---|---|
| V1 | 필수 조회조건 5개(cboDivision, cboBizType, cboPlanDate, cboPlanType, cboPlanSeq) | 라벨 '*' | 원문 확인 필요 |
| V2 | 저장 가능 판정 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | 원문 확인 필요 |
| V3 | 편집 가능 판정 | GetIsEditable | 원문 확인 필요 |
| V4 | 저장 결과 | result_code, result_cnt, err_message | err_message 표시 여부 확인 필요 |

## 7. 권한

| 구분 | 사실 |
|---|---|
| C, U | SaveButton(주간 저장), BtnFix_Click, BtnUnfix_Click |
| R | FindButton, SpdMain_CellDoubleClick |
| D | 화면 삭제 버튼 없음. 저장 SP 2종 안 DELETE:A 있음 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행. 그룹별 값 확인 필요 |
| 그룹 기준 데이터 | NowGroupID (InitControls, RefreshTeam, clbTeam_SelectedIndexChanged) |
| 편집 버튼 | EditButton:1278 GetSheetInfo. 권한 연결 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FarPoint FpSpread 3개 | Wijmo FlexGrid 3개 |
| 3행 헤더 병합 | InitSpreadDateColumn 914~942 | FlexGrid columnHeaders 3행, allowMerging ColumnHeaders |
| 날짜 컬럼 | 3SPAN 결과 루프로 AddNumColumn | 3SPAN 응답으로 컬럼 배열 생성. "B_" 컬럼 visible false |
| Bucket 표시 | SetSpreadColumn Tag 접두어 | 컬럼 binding 접두어 D_, W_, M_ 로 visible 전환. 서버 호출 없음 |
| division 컬럼 숨김 | InitSpread_2 코드 분기 | 메타 DIVISION_ID 행으로 옮길지 FE 분기로 둘지 결정 필요 |
| 저장 전달 | GeneralRunProcedureCustomTable 로 DataTable 전달 | 행 배열 전달 방식(GTT 적재 또는 반복 호출) 결정 필요 |
| SP 변환 | STRING_SPLIT, #임시 테이블, 동적 SQL, FN_SCM_SPLIT, SCM_ARR_SPL_VAL | Oracle 19c: 분리 함수 대체, GTT 또는 WITH 절, EXECUTE IMMEDIATE 또는 SYS_REFCURSOR |
| 로그 | PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 같은 이름 Oracle 프로시저 존재 여부 확인 필요 |
| 하단 분할 | splitContainer1, splitContainer2 | 분할 방향, 비율 확인 뒤 Splitter 구성 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | splitContainer1, splitContainer2 Orientation, SplitterDistance, Size |
| 2 | clbTeam, clbCustomer, clbFromSite, clbToSite, dCalendar, usrCheckBox1, usrButton1 라벨 원문 |
| 3 | 조회조건 컨트롤 초기값과 배치 순서 |
| 4 | 메타 컬럼 타입, 표 순서, 편집 가능 컬럼 |
| 5 | 엔드포인트 없는 핸들러 8개 동작 |
| 6 | 검증 메시지 원문 |
| 7 | FindData_Main 조회 SP 분기 조건 |
