# SCP0025 Shipment Plan Fix 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0025 |
| 명칭 | Shipment Plan Fix |
| AS-IS 클래스 | SCP0025_ShipmentPlanFix |
| AS-IS 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0025_ShipmentPlanFix\SCP0025_ShipmentPlanFix.csproj |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 시트 | Shipment Plan Fix 1개 |
| Grid 구성 | HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경) |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 항목 0건. Dock 2단 배치임.

```
this : SCP0025 Shipment Plan Fix  (1129 x 649)
│
├─ usrConditionPanel1   Dock Top   1129x75   상 11.6%   UsrPanelType HidePanel
│   └─ usrLayoutControl2   Dock Fill   1129x75
│       └─ layoutControlGroup2   1129x75
│           ┌───────────────────────────────────────────────────────────────────────────┐
│           │ 높이 29 항목 (폭 합 1109)                                                  │
│           │ [Operation Group* cboBizType 221][Division* cboDivision 217]               │
│           │ [Model txtItem_Id 150][btnItem_Id 43][Electrode clbElecType 168]           │
│           │ [btnUnfix 102][btnW26 60][btnW52 60][btnWLast 60][emptySpaceItem1 28]     │
│           ├───────────────────────────────────────────────────────────────────────────┤
│           │ 높이 26 항목 (폭 합 1109)                                                  │
│           │ [Bucket cboBucketType 217][chkSum 154][Period* dCalendar 260]              │
│           │ [emptySpaceItem3 478]                                                      │
│           └───────────────────────────────────────────────────────────────────────────┘
│
├─ spdMain   Dock Fill   1129x574   하 88.4%
│   └─ spdMain_Sheet1 → 시트 Shipment Plan Fix (헤더 3행)
│
└─ usrButton1   75x23   parent 없음, 배치 위치 미확인
```

| 영역 | 컨트롤 | 비율 | 비고 |
|---|---|---:|---|
| 조회조건 | usrConditionPanel1 > usrLayoutControl2 | 11.6% | 75 / 649 |
| 버튼 | btnUnfix, btnW26, btnW52, btnWLast, btnItem_Id | 조회조건 안 | 조회 버튼은 프레임워크 FindButton |
| 그리드 | spdMain | 88.4% | 574 / 649 |
| 팝업 | btnItem_Id 클릭 팝업 | - | 팝업 화면ID 확인 필요 |

LayoutControlItem 좌표값 미추출. 같은 높이 항목끼리 폭 합 1109 로 같음. 항목 순서는 Designer 선언 순서로 적었고 실제 순서 확인 필요.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrButton1 | UsrButton | 없음 | 확인 필요 | - | 없음 | 매핑 없음. parent 없음, 배치 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | - | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | - | 없음 | 조회조건 레이아웃 |
| btnWLast | UsrButton | "W" | InitControls:221 에서 "W" + dailyPlanPeriod | - | Click → BtnWLast_Click | Button |
| btnW52 | UsrButton | "W52" | - | - | Click → BtnW52_Click | Button |
| btnW26 | UsrButton | "W26" | - | - | Click → BtnW26_Click | Button |
| chkSum | UsrCheckBox | "Sum" | 체크 초기값 확인 필요 | N | CheckedChanged → chkSum_CheckedChanged | CheckBox |
| btnItem_Id | UsrButton | 없음 (layoutControlItem4 Text 없음) | - | - | Click → BtnItem_Id_Click | 팝업 버튼 |
| txtItem_Id | UsrMultiLineEditor | "Model" (lblItemId) | 빈 값 확인 필요 | N | 없음. BtnItem_Id_Click 1263 에서 값 설정 | textarea |
| cboBizType | UsrCombo | "Operation Group*" (lblCombo) | LookupCommon 결과 확인 필요 | Y (라벨 *) | 없음 | Wijmo ComboBox |
| cboDivision | UsrCombo | "Division*" (lblCombo1) | LookupCommon 결과 확인 필요 | Y (라벨 *) | SelectedIndexChanged → CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | DM0003_GET_BUCKET_TYPE_CODE 결과. 기본값 확인 필요 | N | SelectedIndexChanged → cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| clbElecType | UsrCheckedList | "Electrode" (layoutControlItem3) | Enabled false(205) 또는 true(209), 조건 확인 필요 | N | 없음 | Wijmo MultiSelect |
| btnUnfix | UsrButton | "Unfix" (layoutControlItem1 Text "layoutControlItem9") | - | - | Click → BtnUnfix_Click | Button |
| spdMain_Sheet1 | SheetView | 없음 | CreateSpread:234 에서 시트 Shipment Plan Fix 추가 | - | 없음 | FlexGrid 시트 정의 |
| spdMain | FpSpread | 없음 | Dock Fill 1129x574 | - | TopChange → SpdMain_TopChange, CellDoubleClick → SpdMain_CellDoubleClick | Wijmo FlexGrid |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem8) | Form_Load > CreateSpread > GetDayRange 결과 | Y (라벨 *) | 없음 | Wijmo InputDate 2개(시작, 종료) |

## 4. 그리드 명세

### 4-1. 시트 Shipment Plan Fix 고정 컬럼

헤더 3행. 고정 컬럼 헤더는 0행부터 3행 병합(ColumnHeaderSpan 313~331, 높이 20), FPMerge.Restricted 임. 폭, 정렬은 InitSpread 하드코딩 값이며 InitSpread 호출자 미확인.

| 컬럼 | 헤더 | 타입 | 폭 | 정렬 | 출처 | 비EE (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82) | EE (EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) | 편집 |
|---|---|---|---:|---|---|---|---|---|
| division_id | Division | 문자 | 40 | Center | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| biz_type_name | Operation Group | 문자 | 80 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| item_id | Model | 문자 | 95 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| nick_name | Nick Name | 문자 | 65 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| to_site_description | To Site | 문자 | 65 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| from_site_description | From Site | 문자 | 70 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| incoterms | Incoterms | 문자 | 45 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| project_code | Project Code | 문자 | 85 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| transport_mode | Trans Mode | 문자 | 40 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| lt_total | L/T(Day) | 문자 | 45 | Right | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| measure | Measure | 문자 | 80 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | - | - | META | 숨김 | 표시 | 확인 필요 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 확인 필요 | - | - | META | 숨김 | 표시 | 확인 필요 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 확인 필요 | - | - | META | 숨김 | 표시 | 확인 필요 |
| division_name | Division | 문자 | 80 | Left | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| biz_type | BIZ_TYPE | 문자 | 110 | Right | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| to_site | To Site | 문자 | 110 | Left | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| from_site | FROM_SITE | 문자 | 110 | Left | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| to_yyyymmdd | to_yyyymmdd | 문자 | 140 | Center | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| BOD_ID | BOD_ID | 확인 필요 | - | - | META | 숨김 | 숨김 | 확인 필요 |

표시 고정 컬럼 수: 비EE 11개, EE 14개. grid_effective 집계 16/19 에는 bVisible=false 5개가 들어 있음.

### 4-2. 날짜 컬럼 (DB루프)

| 항목 | 값 |
|---|---|
| 원천 | GetSpdTitle 결과. `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| 시작 위치 | InitSpread_2 는 spdInfo.nIdxData, InitSpread 는 to_yyyymmdd 다음 열 |
| "B_" 포함 컬럼 | AddTextColumn, 폭 0, 숨김 |
| 그 외 | AddNumColumn, 폭 70, 표시, FPMerge.None |
| 헤더 0행 | LARGE_CLASS_LABEL_NAME 병합, "SUM" 병합 |
| 헤더 1행 | SMALL_CLASS_LABEL_NAME 병합, "SUM" 병합 |
| 헤더 2행 | COLUMN_LABEL_NAME |
| 주말 색 | DAY_CODE "SAT" 파랑, "SUN" 빨강 |
| 편집 | 확인 필요 |

### 4-3. Bucket, Sum 표시 규칙 (SetSpreadColumn)

| cboBucketType | D_ | W_ | M_ | 근거 줄 |
|---|---|---|---|---|
| DAILY | 표시 | chkSum.Checked | chkSum.Checked | 1206, 1210 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 1215, 1218, 1222 |
| MONTHLY | 숨김 | 숨김 | 표시 | 1227, 1230 |

MONTHLY 는 1230 else 분기가 D_, W_ 아닌 컬럼 전체를 표시로 바꿈. 루프 시작 인덱스 미확인.

### 4-4. 그리드 공통 속성

Designer 739~742: 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced".

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 로드 | Form_Load | InitControls, CreateSpread | `biz:CommonData.CommonDataList` [code=LookupCommon] 2회, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | cboBizType, cboDivision, cboBucketType 목록, btnWLast 텍스트, dCalendar, spdMain 헤더 |
| 조회 (프레임워크 FindButton) | FindData_Main | 조회 후 InitSpread_2 로 날짜 헤더 재생성. 결과 1건 이상이면 SetSpreadColumn(568) | `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`, `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 데이터 바인딩 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | GetCheckedListValue(440) → GetLastRange | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | btnWLast.Text = "W" + dailyPlanPeriod (443) |
| btnItem_Id 클릭 | BtnItem_Id_Click | 팝업 호출, 팝업 화면 확인 필요 | 없음 | txtItem_Id.Text = sItemId (1263) |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | siMain 존재 시 SetSpreadColumn(1192) | 없음 | 날짜 컬럼 표시 전환 |
| chkSum 변경 | chkSum_CheckedChanged | siMain 존재 시 SetSpreadColumn(1197) | 없음 | W_, M_ 컬럼 표시 전환 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| btnUnfix 클릭 | BtnUnfix_Click | GetCheckedListValue(765), PLAN_STATUS 확인(766), SaveData_FixInfo_U | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix], `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, 재조회 `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` | result_code, result_cnt, err_message 확인 후 spdMain 재조회 |
| btnW26 클릭 | BtnW26_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 기간 설정 |
| btnW52 클릭 | BtnW52_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 기간 설정 |
| btnWLast 클릭 | BtnWLast_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 기간 설정 |

## 6. 검증·메시지

| 번호 | 시점 | 검증 | 메시지 |
|---:|---|---|---|
| V1 | 조회 | 필수 표시 cboBizType, cboDivision, dCalendar. 검증 코드 미추출 | 확인 필요 |
| V2 | Unfix 전 | dtPlanExecYn.Rows[0] PLAN_STATUS 확인(766). 차단 값 미확인 | 확인 필요 |
| V3 | Unfix 후 | result.Rows[0] result_code(1102, 1110), result_cnt(1105) 확인 | 오류 시 err_message(1112) 사용. 출력 방식 확인 필요 |
| V4 | 조회 후 | 결과 0건이면 SetSpreadColumn(568) 미실행 | 빈 결과 메시지 확인 필요 |

## 7. 권한 (C/R/U/D)

| 메타 테이블 | 행 수 | 사실 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 13 | 그룹별 메뉴 권한 행 있음. C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_Favorite | 9 | 즐겨찾기 9건 |
| TB_FX_SearchCondition | 58 | 저장 조회조건 58건 |

저장 액션은 btnUnfix 1개. 버튼 권한 제어 코드 Fact Pack 에 없음, 확인 필요.

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread spdMain, 헤더 3행 병합 | Wijmo FlexGrid columnHeaders 3행, allowMerging 으로 고정 컬럼 세로 3행 병합, 날짜 대분류, 소분류 가로 병합 구성 |
| 2 | InitSpreadDateColumn 날짜 컬럼 동적 생성 | SCP0009_GET_SHEET_CALENDAR_3SPAN, SpreadTitle 결과로 컬럼 배열 생성. "B_" 포함 컬럼 visible false, 숫자 컬럼 width 70 |
| 3 | DAY_CODE 주말 글자색 | FlexGrid formatItem 에서 SAT 파랑, SUN 빨강 적용 |
| 4 | SetSpreadColumn 컬럼 태그 접두어(D_, W_, M_) 판정 | 컬럼 binding 접두어로 visible 전환. 서버 호출 없음 |
| 5 | InitSpread_2 division 앞 2자리 "EE" 판정 | 같은 판정으로 ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID visible 전환 |
| 6 | SCP0025_GET_SHIPMENT_PLAN_FIX 의 STRING_SPLIT, #TBLDYNAMICPIVOT_SCP0025, 동적 SQL | Oracle 19c 전환 대상. STRING_SPLIT 대체 구문, 임시 테이블 대체 구조 결정 필요 |
| 7 | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 의 #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM | Oracle 19c 전환 대상. 임시 테이블 대체 구조 결정 필요 |
| 8 | `biz:AppService.GeneralRunProcedureCustomTable` 로 SaveShipmentPlanFix 키 실행 | BE Controller → Service → MyBatis 로 SP 호출. API 경로 미확정 |
| 9 | 저장 후 `SCP.PR_SCM_SYS_LOG_BATCH` 화면 호출과 SP 내부 EXEC | 로그 2회 기록 여부 확인 후 To-Be 호출 위치 결정 |
| 10 | UsrDateRangePicker3 dCalendar | Wijmo InputDate 시작, 종료. W26, W52, W 버튼 값 설정 유지 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | InitSpread 하드코딩 16컬럼 사용 여부. 호출자 미확인 |
| 2 | 조회조건 행 배치 좌표, 항목 순서 |
| 3 | usrButton1 배치 여부 |
| 4 | btnItem_Id 팝업 화면ID |
| 5 | cboBizType, cboDivision, clbElecType 원천 SP 와 LOOKUP 코드값 |
| 6 | clbElecType Enabled 전환 조건 |
| 7 | PLAN_STATUS 원천과 차단 값 |
| 8 | SpdMain_TopChange, SpdMain_CellDoubleClick 동작 |
| 9 | 그리드 컬럼 편집 가능 여부 |
| 10 | 메뉴 위치, C/R/U/D 값 |
| 11 | 여러 Division 선택 시 EE 판정 기준 |
| 12 | MONTHLY 선택 시 1230 else 분기가 숨김 컬럼(biz_type 등)을 표시로 바꾸는지 여부 |
