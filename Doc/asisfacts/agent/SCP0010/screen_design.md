# SCP0010 Shipment Plan SEMI 화면설계서

## 1 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0010 |
| 화면명 | Shipment Plan SEMI |
| 도메인 | SCP (Analysis) |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 원문 미확인) |
| AS-IS 폼 | SCP0010_Shipment_Plan_SEMI (Designer.cs 1462줄) |
| 컨트롤 | 53개 (LayoutControlItem 21, UsrButton 9, UsrCombo 6, EmptySpaceItem 5, UsrCheckedList 3, UsrCheckBox 2, 기타 7) |
| 시트 | Shipment Plan SEMI 1개 (spdMain, spdMain_Sheet1) |
| Grid 구성 | HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED |

## 2 화면 레이아웃

### 2-1 분할 구조
- props.csv 에 SplitContainer 0건. controls.csv 53건에 SplitContainer 유형 없음. 상하, 좌우 분할 없음
- 상단 pnlCondition 은 Dock=Top, 높이 101 고정. 아래 영역은 spdMain 이 차지함. spdMain Dock 값은 props.csv 잘림으로 확인 필요
- 폭 기준: pnlCondition, usrLayoutControl2, layoutControlGroup2 폭 1167 = 100%
- 높이 비율: 폼 전체 높이 미확인이라 % 계산 불가. 조건 영역 101 고정, Grid 나머지

### 2-2 텍스트 와이어프레임 (parent 체인)

```
SCP0010_Shipment_Plan_SEMI (this)
├─ pnlCondition        UsrConditionPanel  Dock=Top  1167x101  UsrPanelType=HidePanel   [조회조건 영역, 폭 100%]
│  └─ usrLayoutControl2  UsrLayoutControl  Dock=Fill 1167x101  Text="usrLayoutControl2"
│     └─ layoutControlGroup2  1167x101
│        ├─ 높이 25 항목: lblCombo1[cboDivision] 248 | layoutControlItem1[cboOperGroup] 212 | lblBucket[cboBucketType] 222
│        │               | layoutControlItem7[btnFix] 102 | layoutControlItem5[btnUnfix] 102 | layoutControlItem10[btnNew] 102
│        │               | lblToSite[clbToSite] 149 | emptySpaceItem3 10
│        ├─ 높이 27 항목: PlanDate[cboPlanDate] 248 | PlanType[cboPlanType] 212 | SEQ[cboPlanSeq] 222
│        │               | layoutControlItem2[chkSum] 93 | emptySpaceItem2 92
│        └─ 높이 29 항목: lblItemId[txtItemId] 205 | layoutControlItem4[btnItem_Id] 43 | layoutControlItem8[clbElecType] 212
│                        | lblFromSite[clbFromSite] 222 | lbchkAll[chkAll] 60 | layoutControlItem3[btnMeasure] 43
│                        | layoutControlItem9[btnW26] 60 | layoutControlItem11[btnW52] 크기 잘림 | emptySpaceItem1 182
│                        (dCalendar, btnWLast 를 감싼 layoutControlItem12, layoutControlItem13 속성 잘림. 확인 필요)
├─ spdMain             FpSpread  parent=this  Dock 확인 필요   [그리드 영역, 조건 영역 아래]
│  └─ spdMain_Sheet1   SheetView  시트명 "Shipment Plan SEMI"  헤더 3행
└─ usrButton1          UsrButton  parent 없음  75x23   [배치 위치 확인 필요]
```

- 높이별 묶음은 LayoutControlItem Size 값 기준임. 행, 열 좌표는 Fact Pack 에 없음. 확인 필요
- 버튼 영역: btnFix, btnUnfix, btnNew, btnW26, btnW52, btnWLast, btnMeasure, btnItem_Id 가 조회조건 영역 안에 있음. 조회, 저장 버튼(FindButton, SaveButton)은 프레임워크 공통 버튼임
- 팝업: BtnItem_Id_Click, SpdMain_CellDoubleClick 이 팝업을 여는지 확인 필요

## 3 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | 없음 | Dock=Top, 1167x101, HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | usrLayoutControl2 | Dock=Fill, 1167x101 | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | Division* (lblCombo1) | 확인 필요 | 필수 | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboOperGroup | UsrCombo | Operation Group* (layoutControlItem1) | 확인 필요 | 필수 | cboOperGrp_SelectedIndexChanged, CboOperGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboBucketType | UsrCombo | Bucket (lblBucket) | 확인 필요 | 선택 | CboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanDate | UsrCombo | Plan-date* (PlanDate) | 확인 필요 | 필수 | CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanType | UsrCombo | Plan-type* (PlanType) | 확인 필요 | 필수 | CboPlanType_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanSeq | UsrCombo | Seq* (SEQ) | 확인 필요 | 필수 | CboPlanSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | Model (lblItemId) | 빈 값 확인 필요 | 선택 | 없음 | 여러 줄 입력 |
| btnItem_Id | UsrButton | Text 없음 | 해당 없음 | 해당 없음 | BtnItem_Id_Click | 버튼 |
| clbFromSite | UsrCheckedList | From Site (lblFromSite) | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| clbToSite | UsrCheckedList | To Site (lblToSite) | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| clbElecType | UsrCheckedList | Electrode (layoutControlItem8) | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| dCalendar | UsrDateRangePicker3 | 확인 필요 (layoutControlItem12, 13 잘림) | GetDayRange 결과 | 확인 필요 | 없음 | 기간 입력 InputDate 2개 |
| btnW26 | UsrButton | W26 | 해당 없음 | 해당 없음 | BtnW26_Click | 버튼 |
| btnW52 | UsrButton | W52 | 해당 없음 | 해당 없음 | BtnW52_Click | 버튼 |
| btnWLast | UsrButton | W | 해당 없음 | 해당 없음 | BtnWLast_Click | 버튼 |
| chkSum | UsrCheckBox | Sum | 확인 필요 | 선택 | ChkSum_CheckedChanged | 체크박스 |
| chkAll | UsrCheckBox | ALL | Visible=false (Designer 1209 줄) | 해당 없음 | 없음 | 구현 제외 검토. CboBucketType_SelectedIndexChanged 분기에서 값 참조함 |
| btnMeasure | UsrButton | Text 없음 | 해당 없음 | 해당 없음 | btnMeasure_Click | 버튼 |
| btnFix | UsrButton | Fix | 활성 여부 Set_FixButtonEnabled 결정 | 해당 없음 | BtnFix_Click | 버튼 |
| btnUnfix | UsrButton | Unfix | 확인 필요 | 해당 없음 | BtnUnfix_Click | 버튼 |
| btnNew | UsrButton | New (감싼 layoutControlItem10 Text 원문 "layoutControlItem5") | 해당 없음 | 해당 없음 | BtnNew_Click | 버튼 |
| usrButton1 | UsrButton | Text 없음 | 75x23, parent 없음 | 해당 없음 | 없음 | 확인 필요 |
| spdMain | FpSpread | 해당 없음 | parent this | 해당 없음 | SpdMain_CellDoubleClick, SpdMain_TopChange, spdMain_CellClick, SpdMain_KeyUp. dsdm.Changed → spdMain_Changed | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트명 Shipment Plan SEMI | 헤더 3행, 높이 20 (CreateSpread 366 줄) | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |

## 4 그리드 명세

### 4-1 시트 Shipment Plan SEMI 고정 컬럼

| 순서 | 컬럼 | 헤더 | 타입 | 출처 | 폭 | 정렬 | 비EE 8개 | EE 6개 | 편집 |
|---:|---|---|---|---|---:|---|---|---|---|
| 1 | key_idx | KEY_IDX | Text | META+HARDCODED (410 줄) | 60 | Left | 숨김 | 숨김 | 불가 확인 필요 |
| 2 | division_id | Division | Text | META+HARDCODED (411) | 40 | Center | 표시 | 표시 | 확인 필요 |
| 3 | OPERATION_GROUP_DESC | Operation Group | Text | META+HARDCODED (412) | 65 | Left | 표시 | 표시 | 확인 필요 |
| 4 | item_id | Model | Text | META+HARDCODED (413) | 103 | Left | 표시 | 표시 | 확인 필요 |
| 5 | nick_name | Nick Name | Text | META+HARDCODED (414) | 65 | Left | 표시 | 표시 | 확인 필요 |
| 6 | FROM_SITE_DESCRIPTION | From Site | Text | META+HARDCODED (416) | 75 | Left | 표시 | 표시 | 확인 필요 |
| 7 | boh | BOH (From Site) | Num | META+HARDCODED (417) | 75 | Right | 표시 | 표시 | 확인 필요 |
| 8 | T0_SITE_DESCRIPTION | To Site | Text, 굵게 (385) | META+HARDCODED (418) | 65 | Left | 표시 | 표시 | 확인 필요 |
| 9 | transport_mode | Trans Mode | Text, 굵게 (386) | META+HARDCODED (419) | 40 | Left | 표시 | 표시 | 확인 필요 |
| 10 | lt_day | L/T(Day) | Text | META+HARDCODED (420) | 40 | Right | 표시 | 표시 | 확인 필요 |
| 11 | measure_label | Measure | Text | META+HARDCODED (422) | 110 | Left | 표시 | 표시 | 확인 필요 |
| 12 | measure | Measure | Text | META+HARDCODED (423) | 80 | Left | 숨김 | 숨김 | 확인 필요 |
| 13 | division_name | Division Name (메타 라벨 Div Name) | Text | META+HARDCODED (424) | 60 | Left | 숨김 | 숨김 | 확인 필요 |
| 14 | operation_group | Operation Group | Text | META+HARDCODED (425) | 90 | Left | 숨김 | 숨김 | 확인 필요 |
| 15 | from_site | from_site | Text | META+HARDCODED (426) | 110 | Left | 숨김 | 숨김 | 확인 필요 |
| 16 | to_site | to_site | Text | META+HARDCODED (428) | 110 | Left | 숨김 | 숨김 | 확인 필요 |
| 17 | bod_id | BOD ID | Text | META+HARDCODED (429) | 110 | Right | 숨김 | 숨김 | 확인 필요 |
| 18 | measure_order_no | MEASURE_ORDER_NO | Text | META+HARDCODED (430) | 140 | Center | 숨김 | 숨김 | 확인 필요 |
| 19 | SHIP_FROZEN | SHIP_FROZEN | Date | META+HARDCODED (431) | 90 | Left | 숨김 | 숨김 | 확인 필요 |
| 20 | from_yyyymmdd | from_yyyymmdd | Text | META+HARDCODED (432) | 140 | Center | 숨김 | 숨김 | 확인 필요 |
| 21 | to_yyyymmdd | to_yyyymmdd | Text | META+HARDCODED (434) | 140 | Center | 숨김 | 숨김 | 확인 필요 |
| 메타 | ELECTRODE_TYPE | Electrode Type | 메타 | META | 메타 | 메타 | 숨김 (393) | 표시 (399) | 확인 필요 |
| 메타 | ORIGIN_FROM_DIVISION_ID | Origin From Div | 메타 | META | 메타 | 메타 | 숨김 (394) | 표시 (400) | 확인 필요 |
| 메타 | ORIGIN_TO_DIVISION_ID | Origin To Div | 메타 | META | 메타 | 메타 | 숨김 (395) | 표시 (401) | 확인 필요 |
| 메타 | BOD_FROM_YYYYMMDD | BOD_FROM_YYYYMMDD | 메타 | META | 메타 | 메타 | 숨김 | 숨김 | 확인 필요 |
| 메타 | BOD_TO_YYYYMMDD | BOD_TO_YYYYMMDD | 메타 | META | 메타 | 메타 | 숨김 | 숨김 | 확인 필요 |
| 메타 | Dept_Day | Dept_Day | 메타 | META | 메타 | 메타 | 숨김 | 숨김 | 확인 필요 |

- 비EE 8개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82. EE 6개: EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- 보이는 고정 컬럼: 비EE 10개, EE 13개
- 폭, 정렬, 타입은 InitSpread(410~434 줄) 값임. Form_Load 는 InitSpread_2(메타 SetSheetHeaderColumn) 경로로 감. InitSpread 호출 지점 확인 필요. 메타 SCM_MST_SHEET_COLUMNS 의 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE 원문과 대조 필요
- 편집 가능 여부는 GetIsEditable(is_editable, PLAN_STATUS, confirm_yn) 규칙 확인 뒤 확정함

### 4-2 날짜 컬럼 (DB루프)

| 항목 | 규칙 | 근거 |
|---|---|---|
| 생성 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 행마다 1컬럼 | InitSpreadDateColumn 502, 507 줄 |
| 숨김 컬럼 | 컬럼명에 `B_` 포함 → Text, 폭 0, 숨김 | 502 줄 |
| 수량 컬럼 | 그 외 → Num, 폭 70, 표시 | 507 줄 |
| 요일 색 | DAY_CODE SAT → Blue, SUN → Red | 512 줄 |
| 헤더 | 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, 2행 COLUMN_LABEL_NAME. 분류 시작 컬럼에 SUM 헤더 | 519~548 줄 |
| Bucket 표시 | DAILY: D_ 표시, W_, M_ 는 chkSum.Checked. WEEKLY: D_ 숨김, W_ 표시, M_ 는 chkSum.Checked. MONTHLY: D_, W_ 숨김, M_ 표시 | SetSpreadColumn 658~690 줄 |
| 편집 | 확인 필요. Fix 셀 색은 Set_FixCellColor(yyyymmdd) 결정 | Fact Pack 4장 |

### 4-3 Measure 메타 (SCM_MST_SHEET_MEASURE 13행)

| 시트 | 필수 | 선택 | Division |
|---|---:|---:|---|
| CELL | 3 | 2 | 14개 같음 |
| ELECTRODE | 6 | 2 | 14개 같음 |

- Measure 이름 원문 확인 필요

## 5 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls, SetChangedControl, GetBucketType, GetLastRange, GetDayRange, CreateSpread | `biz:CommonData.CommonDataList`, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | cboOperGroup, cboBucketType, dCalendar 채움. spdMain 헤더 생성 |
| FindButton | FindData_Main | 조회 후 헤더 재구성 | `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 행 표시 |
| SaveButton | SaveData_Main | 저장 가능 판정 → 저장 → 로그 → 재조회 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` | 저장 후 spdMain 재조회 |
| btnFix | BtnFix_Click | 저장 가능 판정 → SaveData_FixInfo → 로그 → 재조회 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Fix 셀 색 변경 확인 필요 |
| btnUnfix | BtnUnfix_Click | btnFix 와 같은 경로 | btnFix 와 같음 | Fix 해제 |
| btnNew | BtnNew_Click | 저장 가능 판정 → 재조회 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 행 추가 여부 확인 필요 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | RefreshOperationGroup, GetLastRange | `biz:CommonData.CommonDataList`(700, 704 줄), `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | cboOperGroup, 기간 갱신 |
| cboOperGroup 변경 | cboOperGrp_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboOperGroup 변경 | CboOperGroup_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 갱신 확인 필요 |
| cboPlanType 변경 | CboPlanType_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanSeq 변경 | CboPlanSeq_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboBucketType 변경 | CboBucketType_SelectedIndexChanged | InitSpread_2. chkAll.Checked 면 SetSpreadColumn | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 컬럼 재생성 |
| btnMeasure | btnMeasure_Click | InitSpread_2 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 시트 재구성 |
| chkSum | ChkSum_CheckedChanged | SetSpreadColumn | 없음 | W_, M_ 컬럼 표시 전환 |
| btnW26 | BtnW26_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 갱신 |
| btnW52 | BtnW52_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 갱신 |
| btnWLast | BtnWLast_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 갱신 |
| btnItem_Id | BtnItem_Id_Click | 확인 필요 | 없음 | 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 클릭 | spdMain_CellClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 키 입력 | SpdMain_KeyUp | 확인 필요 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| dsdm 값 변경 | spdMain_Changed | 확인 필요 | 없음 | 확인 필요 |
| 진입점 미연결 | GetLastPlanVersion | 콤보 이벤트 해제(825~827) → 조회 → 재연결(864~866) | `SCP.SCP0011_GET_LAST_PLAN_VERSION` | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 읽음. 호출 지점 확인 필요 |
| 진입점 미연결 | GetDivision | Division 목록 조회 | `SCM.SCM0001_GET_DIVISION` | 호출 지점 확인 필요 |
| 진입점 미연결 | SetChangedPeriod | 기간 공통코드 조회 | `biz:CommonData.CommonDataList` (PERIOD_, PERIOD2_) | FROM_VALUE, TO_VALUE 읽음. 호출 지점 확인 필요 |

## 6 검증, 메시지

| # | 대상 | 검증 | 메시지 |
|---:|---|---|---|
| V1 | cboDivision, cboOperGroup, cboPlanDate, cboPlanType, cboPlanSeq | 라벨 `*` 필수 표시 | 원문 확인 필요 |
| V2 | 저장, Fix, Unfix, New | `SCP0013_GET_PLAN_TYPE_SAVE_YN` 판정 | 불가 때 메시지 확인 필요 |
| V3 | 저장, Fix 결과 | result_code, result_cnt, err_message 읽음 | err_message 표시 방식 확인 필요 |
| V4 | Grid 행 편집 | GetIsEditable 판정 | 확인 필요 |

## 7 권한 (C/R/U/D)

| 항목 | 사실 | 상태 |
|---|---|---|
| 그룹 메뉴 권한 | TB_FX_GroupMenuAuth 13행 | C/R/U/D 값 확인 필요 |
| 프로그램 정보 | TB_FX_ProgramInfo 1행 | 확인 필요 |
| 버튼 권한 | Fix 버튼 활성은 Set_FixButtonEnabled(CODE) 결정 | 값 출처 확인 필요 |

## 8 To-Be 전환 메모

| # | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread 헤더 3행, ColumnHeaderSpan 병합 | FlexGrid columnHeaders 3행, 대분류, 소분류 병합 |
| 2 | 날짜 컬럼을 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 런타임 생성 | 헤더 API 결과로 FlexGrid 컬럼 동적 생성. B_ 컬럼 숨김 유지 |
| 3 | SetSpreadColumn 의 D_, W_, M_ 표시 | Bucket, Sum 값으로 컬럼 visible 갱신 |
| 4 | ForeColor SAT Blue, SUN Red | formatItem 에서 헤더 글자색 지정 |
| 5 | Division 앞 2자리 EE 분기 | Division 값으로 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID visible 지정 |
| 6 | GeneralRunProcedureCustomTable 테이블 파라미터 저장 | 변경 행 목록을 저장 API 본문으로 전달. Oracle PKG 가 행 단위 처리 |
| 7 | SCP0010_GET_SHIPMENT_PLAN_SEMI 의 STRING_SPLIT, 임시 테이블 #TBLDYNAMICPIVOT_SCP0010_*, 동적 SQL | Oracle 19c 변환. STRING_SPLIT 은 MSSQL 키워드라 대체 필요. 임시 테이블은 GTT 또는 WITH 절, 동적 피벗은 REF CURSOR |
| 8 | 저장 SP 3개의 #TBLDYNAMIC_SCP0010, #TBLDYNAMIC_SCP0010FIX, #LAST_INFO_TABLE 등 | GTT 또는 PKG 내부 컬렉션 |
| 9 | chkAll Visible=false 인데 CboBucketType 분기에서 참조 | 구현 여부 확인 필요 |
| 10 | usrButton1 parent 없음 | 화면 미배치 여부 확인 필요 |

## 9 미확정

| # | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | spdMain Dock 값, 폼 전체 크기, LayoutControlItem 좌표 |
| 3 | dCalendar 라벨 원문 (layoutControlItem12, 13 잘림) |
| 4 | btnItem_Id, btnMeasure, usrButton1 버튼 텍스트와 동작 |
| 5 | 조회조건 컨트롤 초기값 |
| 6 | InitSpread(410~464 줄) 호출 지점과 메타 폭, 정렬 대조 |
| 7 | 그리드 편집 가능 컬럼 |
| 8 | 저장 SP WEEKLY, DATASET 선택 조건 |
| 9 | Grid 셀 이벤트 5종, BtnItem_Id_Click, cboOperGroup 핸들러 2개, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged 처리 내용 |
| 10 | 메시지 원문 |
| 11 | 컬럼명 T0_SITE_DESCRIPTION(숫자 0)과 SP 결과 컬럼명 일치 여부 |
