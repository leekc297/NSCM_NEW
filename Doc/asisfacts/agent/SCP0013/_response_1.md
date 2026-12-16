=== FILE: analysis.md ===
# SCP0013 As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0013 |
| 클래스 | SCP0013_ProductionPlanLine |
| 도메인 | SCP (Analysis) |
| 팝업 | SCP0013_ProductionPlanLineLoadPopup (Text "Line Load(%) Popup") |
| 시트 | Line(본 화면), LinLoad(팝업) |
| Grid 구성 방식 | HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경) |
| 활성 엔드포인트 | 17건 (MATCH 14건, BIZ_MATCH 3건) |
| 주석 처리된 호출 | 10건 (활성 집계 제외) |
| 확인 필요(파서 판정) | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0013_ProductionPlanLine\SCP0013_ProductionPlanLine.cs | 4172 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0013_ProductionPlanLine\SCP0013_ProductionPlanLine.Designer.cs | 1812 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0013_ProductionPlanLine\Properties\AssemblyInfo.cs | 34 |
| shared | 06.UIL\GSCM.SCM.Popup.UIL\SCP0013_ProductionPlanLineLoadPopup.cs | 580 |
| shared | 06.UIL\GSCM.SCM.Popup.UIL\SCP0013_ProductionPlanLineLoadPopup.Designer.cs | 291 |
| legacy | 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 |
|---|---|---:|---|
| this.Load (본 화면) | Form_Load > InitControls > GetBucketType | 1760 | `DM.DM0003_GET_BUCKET_TYPE_CODE` |
| this.Load (본 화면) | Form_Load > InitControls > GetLastRange | 4101 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| this.Load (본 화면) | Form_Load > InitControls > GetDayRange | 4116 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| this.Load (본 화면) | Form_Load > GetSpdTitle2 | 3759 | `SCM.SCM_SYS_GET_SPREAD_TITLE` |
| this.Load (본 화면) | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| FindButton | FindButton > FindData_Main | 2051 | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` |
| FindButton | FindButton > Get_IsEditInfo | 3360 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` |
| FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| SaveButton | SaveButton > SaveData_Line_DT > Get_IsSaveYn | 3442 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| SaveButton | SaveButton > SaveData_Line_DT | 2699 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanLine]` |
| SaveButton | SaveButton > SaveData_Line_DT | 2699 | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` |
| SaveButton | SaveButton > SaveData_Line_DT > SCM_SYS_LOG_BATCH | 3693 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| SaveButton | SaveButton > SaveData_Line_DT > FindData_Main | 2051 | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` |
| SaveButton | SaveButton > SaveData_Line_DT > FindData_Main > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnFix.Click | btnFix_Click > Get_IsSaveYn | 3442 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| btnFix.Click | btnFix_Click > SaveData_FixInfo | 3170 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]` |
| btnFix.Click | btnFix_Click > SaveData_FixInfo | 3170 | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix` |
| btnFix.Click | btnFix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | 3693 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| btnFix.Click | btnFix_Click > SaveData_FixInfo > FindData_Main (> InitSpread > GetSpdTitle) | 2051, 4061 | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnUnfix.Click | btnUnfix_Click > Get_IsSaveYn | 3442 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo | 3170 | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix` |
| btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | 3693 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > FindData_Main (> InitSpread > GetSpdTitle) | 2051, 4061 | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnNew.Click | BtnNew_Click > FindData_Main (> InitSpread > GetSpdTitle) | 2051, 4061 | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnNew.Click | BtnNew_Click > Get_IsEditInfo | 3360 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` |
| btnNew.Click | BtnNew_Click > Get_IsSaveYn | 3442 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| btnMeasure.Click | BtnMeasure_Click > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnW26.Click | BtnW26_Click > GetDayRange | 4116 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| btnW52.Click | BtnW52_Click > GetDayRange | 4116 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| btnWLast.Click | BtnWLast_Click > GetDayRange | 4116 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| chkAll.CheckedChanged | ChkAll_CheckedChanged > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | 4101 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | 4116 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| cboPlanSeq.SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| cboCellTypeGr.SelectedIndexChanged | CboCellTypeGr_SelectedIndexChanged > GetLineList | 4152 | `SCP.SCP0013_GET_LINE_LIST` |
| this.Load (팝업) | Form_Load > FindDataMain | 240 | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` |
| this.Load (팝업) | Form_Load > FindDataMain > InitSpread > GetSpdTitle | 568 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnButtonList.UsrButtonList_Click_Detected (팝업) | btnButtonList_UsrButtonList_Click_Detected > FindDataMain | 240 | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` |
| btnButtonList.UsrButtonList_Click_Detected (팝업) | btnButtonList_UsrButtonList_Click_Detected > FindDataMain > InitSpread > GetSpdTitle | 568 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| 진입점 미연결 | GetExtraSpecAll | 469 | `SCP.SCP0013_GET_EXTRA_SPEC` |
| 진입점 미연결 | GetLastPlanVersion | 1922 | `SCP.SCP0011_GET_LAST_PLAN_VERSION` |
| 진입점 미연결 | 필드 초기화 dtElectrodeType (본 화면) | 77 | `biz:CommonData.CommonDataList [code=LookupCommon]` |
| 진입점 미연결 | 필드 초기화 dtOperation (팝업) | 40 | `biz:CommonData.CommonDataList [code=LookupCommon]` |

흐름 관찰 사실:
- 저장 경로(SaveButton, btnFix, btnUnfix)는 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 확인 후 저장 SP 실행, 화면 로그 `SCP.PR_SCM_SYS_LOG_BATCH` 기록, `FindData_Main` 재조회 순서로 경로가 연결됨. 메서드 안 실행 순서는 소스 확인 필요.
- btnFix, btnUnfix 는 같은 메서드 SaveData_FixInfo 사용함. 두 버튼의 p_active_flag 값 차이는 소스 확인 필요.
- InitSpread 를 부르는 이벤트 10건이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 을 다시 호출함.
- BtnLoad_Click 에 정적 연결된 엔드포인트 없음. 팝업 SCP0013_ProductionPlanLineLoadPopup 호출 여부 확인 필요.

## 3. 엔드포인트 전체 표

| # | 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 (SELECT/INSERT/UPDATE 대상 실테이블) |
|---:|---|---|---:|---|---|
| 1 | `biz:CommonData.CommonDataList [code=LookupCommon]` | BIZ_MATCH | 2 | UP_FX_GetCommonDataList (코드 분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| 2 | `SCP.SCP0013_GET_EXTRA_SPEC` | MATCH | 1 | SCP0013_GET_EXTRA_SPEC | SCM_MST_ITEM_SN |
| 3 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH | 1 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL |
| 4 | `SCP.SCP0011_GET_LAST_PLAN_VERSION` | MATCH | 1 | SCP0011_GET_LAST_PLAN_VERSION | SCP_PLAN_VERSION_V |
| 5 | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | MATCH | 1 | SCP0013_GET_PRODUCTION_PLAN_LINEBY | SCM_MST_DIVISION, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_PLANT_SN, SCM_MST_LINE_SN, SCM_MST_SITE, SCP_ANL_PRODUCTION_PLAN, SCM_DNM_PRODUCT_RESULT_V, HIST_SCP_ANL_PRODUCTION_PLAN, SCP_MST_TACT_TIME, SCP_MST_FINAL_ITEM_V, SCM_MST_VENDOR, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_SN, SCP_MST_ITEM_CELL_CF, SCM_MST_ITEM_CONV_CALC_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCM_MST_SHEET_MEASURE, SCM_MST_BOM_SN, SCM_MST_ITEM_CLASS_M |
| 6 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanLine]` | BIZ_MATCH | 1 | 7번으로 연결 | |
| 7 | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` | MATCH | 1 | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | 읽기: SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE / 쓰기: SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_H, SCP_ANL_PRODUCTION_PLAN_FIX_H, UPDATE 별칭 A |
| 8 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]` | BIZ_MATCH | 1 | 9번으로 연결 | |
| 9 | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix` | MATCH | 1 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | 읽기: SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE / 쓰기: SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_FIX_H, UPDATE 별칭 A·B·X, DELETE 별칭 A |
| 10 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` | MATCH | 1 | SCP0013_GET_PLAN_EDIT_INFO | SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_MST_MODELING, SCM_SYS_CALENDAR_M, SCM_MST_SITE, SCM_MST_DIVISION |
| 11 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | MATCH | 1 | SCP0013_GET_PLAN_TYPE_SAVE_YN | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL |
| 12 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH |
| 13 | `SCM.SCM_SYS_GET_SPREAD_TITLE` | MATCH | 1 | SCM_SYS_GET_SPREAD_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS |
| 14 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 2 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |
| 15 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH | 1 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION |
| 16 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH | 1 | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL (CTE_DATE 는 SP 안 CTE) |
| 17 | `SCP.SCP0013_GET_LINE_LIST` | MATCH | 1 | SCP0013_GET_LINE_LIST | SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM, SCM_MST_LINE_SN |
| 18 | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` | MATCH | 1 | SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP | SCP_ANL_PRODUCTION_PLAN, SCM_MST_SITE, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_ANL_WORKING_TIME, SCP_ANL_TACT_TIME, SCM_SYS_CALENDAR_M |

키 기준 엔드포인트는 17건임. 6번과 8번은 같은 키 `biz:AppService.GeneralRunProcedureCustomTable` 이고 procedure 값만 다름.

## 4. 이벤트 배선 표

| 대상 | 이벤트 | 핸들러 | 파일 | 위치 |
|---|---|---|---|---|
| this.btnButtonList | UsrButtonList_Click_Detected | `btnButtonList_UsrButtonList_Click_Detected` | 팝업 Designer | InitializeComponent:157 |
| this (팝업) | Load | `Form_Load` | 팝업 | .ctor:99 |
| this (본 화면) | Load | `Form_Load` | 본 화면 | .ctor:215 |
| this.btnUnfix | Click | `btnUnfix_Click` | 본 화면 Designer | InitializeComponent:614 |
| this.btnFix | Click | `btnFix_Click` | 본 화면 Designer | InitializeComponent:652 |
| dsdmLine | Changed | `SpdMain_Changed` | 본 화면 | Form_Load:230 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | 본 화면 | InitEvent:500 |
| this.spdMain | TopChange | `SpdMain_TopChange` | 본 화면 | InitEvent:502 |
| this.spdMain | CellClick | `SpdMain_CellClick` | 본 화면 | InitEvent:503 |
| this.cboBucketType | SelectedIndexChanged | `cboBucketType_SelectedIndexChanged` | 본 화면 | InitEvent:506 |
| this.chkSum | CheckedChanged | `chkSum_CheckedChanged` | 본 화면 | InitEvent:507 |
| this.chkAll | CheckedChanged | `ChkAll_CheckedChanged` | 본 화면 | InitEvent:508 |
| this.btnItemId | Click | `btnItemId_Click` | 본 화면 | InitEvent:509 |
| cboOperationGroup | SelectedIndexChanged | `CboOperationGroup_SelectedIndexChanged` | 본 화면 | InitEvent:512 |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | 본 화면 | InitEvent:514 |
| clbPlantSite | SelectedIndexChanged | `ClbPlantSite_SelectedIndexChanged` | 본 화면 | InitEvent:515 |
| cboPlanDate | SelectedIndexChanged | `CboPlanDate_SelectedIndexChanged` | 본 화면 | InitEvent:516 |
| cboPlanType | SelectedIndexChanged | `CboPlanType_SelectedIndexChanged` | 본 화면 | InitEvent:517 |
| cboPlanSeq | SelectedIndexChanged | `CboPlanSeq_SelectedIndexChanged` | 본 화면 | InitEvent:518 |
| cboCellTypeGr | SelectedIndexChanged | `CboCellTypeGr_SelectedIndexChanged` | 본 화면 | InitEvent:519 |
| btnNew | Click | `BtnNew_Click` | 본 화면 | InitEvent:521 |
| this.btnMeasure | Click | `BtnMeasure_Click` | 본 화면 | InitEvent:523 |
| this.spdMain | ClipboardPasting | `SpdMain_ClipboardPasting` | 본 화면 | InitEvent:525 |
| this.spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | 본 화면 | InitEvent:526 |
| btnLoad | Click | `BtnLoad_Click` | 본 화면 | InitEvent:528 |
| btnW26 | Click | `BtnW26_Click` | 본 화면 | InitEvent:530 |
| btnW52 | Click | `BtnW52_Click` | 본 화면 | InitEvent:531 |
| btnWLast | Click | `BtnWLast_Click` | 본 화면 | InitEvent:532 |

핸들러 해제·재연결(-=, +=) 지점:

| 핸들러 | 해제(-=) | 재연결(+=) |
|---|---|---|
| SpdMain_Changed | CalculateSum:1269, CalculateSum:1438, CalculateDailyQty:1563, CalculateDailyQty2:1690, FindData_Main:1976 | CalculateSum:1430, CalculateSum:1554, CalculateDailyQty:1611, CalculateDailyQty:1669, CalculateDailyQty2:1747, FindData_Main:2139 |
| CboPlanDate_SelectedIndexChanged | GetLastPlanVersion:1912 | GetLastPlanVersion:1959 |
| CboPlanType_SelectedIndexChanged | GetLastPlanVersion:1913 | GetLastPlanVersion:1960 |
| CboPlanSeq_SelectedIndexChanged | GetLastPlanVersion:1914 | GetLastPlanVersion:1961 |

CalculateDailyQty 는 -= 1회(1563), += 2회(1611, 1669)임. 분기별 1회씩인지 중복 연결인지 소스 확인 필요.

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)`

| 시트 | 화면 | 연결 규칙 | 구성 |
|---|---|---|---|
| Line | 본 화면 | META+코드연결 | AddSheet(CreateSpread:313) → SetSheetHeaderColumn(InitSpread:331, 헤더 3행) 메타 컬럼 → InitSpreadDateColumn(410, 414) 날짜 컬럼 DB 루프 → SetSpreadColumn 버킷별 표시 → division 분기 표시 변경(341~370) |
| LinLoad | 팝업 | 코드 하드코딩 전용(메타 없음) | AddSheet(CreateSpread:142) → 하드코딩 4컬럼(157~160) → InitSpreadDateColumn(321, 325) 날짜 컬럼 DB 루프 → SetSpreadColumn(394~404) |

날짜 컬럼 DB 루프 규칙 (Line, LinLoad 공통):
- 출처는 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과(dsSpdTitle)임.
- COLUMN_NAME 에 "B_" 포함 시 AddTextColumn, 폭 0, 숨김.
- 그 외 AddNumColumn, 폭 70, 표시. DAY_CODE "SAT" 는 파랑, "SUN" 은 빨강 글자색임.
- LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 으로 헤더 병합하고 "SUM" 헤더 병합 추가함.

버킷별 표시 규칙 (Line, SetSpreadColumn 1220~1252, 컬럼 태그 접두어 기준):

| cboBucketType | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | 표시 (1225 에서 chkSum.Checked 로 다시 설정) | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| MONTHLY | 숨김 | 숨김 | 표시 |

DAILY 에서 W_ 태그는 1220(표시)과 1225(chkSum.Checked) 두 조건에 걸림. 최종값은 소스 확인 필요.

LinLoad(팝업 SetSpreadColumn): D_ 숨김, W_ 표시, M_ 숨김.

### 5-1. division별 차이 (Line 시트)

메타 SCM_MST_SHEET_COLUMNS 기준 Line 시트는 14개 division 전체 필수+기본 15컬럼, 선택 0컬럼임. 차이는 코드 분기(InitSpread 341~370)에서 생김.

| 컬럼 | division 앞 2자리 ≠ "EE" | division = "40" | division 앞 2자리 = "EE" |
|---|---|---|---|
| ORIGIN_DIVISION_ID | 숨김 | 숨김 | 표시 |
| ELECTRODE_TYPE | 숨김 | 숨김 | 표시 |
| UNIT | 숨김 | 숨김 | operationGroup "E" 일 때 표시, 그 외 숨김 |
| CELL_ID | 숨김 | 숨김 | operationGroup "E" 일 때 표시, 그 외 숨김 |
| CELL_TYPE_GROUP_CODE | 숨김 | 표시 | 숨김 |
| EXTRA_SPEC | 숨김 | 표시 | 숨김 |

grid_effective 집계: 40 은 12컬럼(판단불가 5), 그 외 13개 division 은 11컬럼(판단불가 5)임. 판단불가 5컬럼은 위 표의 ORIGIN_DIVISION_ID, ELECTRODE_TYPE, UNIT, CELL_ID, CELL_TYPE_GROUP_CODE 임. division 변수가 cboDivision 값인지는 확인 필요.

SetColumnModelVisible(3916, 3919)은 pOperationGroup "A" 표시, "P" 숨김으로 바꿈. 대상 컬럼은 파서 미추출, 확인 필요.

SP 실행 결과 대조: 14개 시트×division 비교에서 차이 168건(grid_diff.csv). SP가 만드는 날짜 컬럼이 메타에 없어서 생긴 행 포함함.

## 6. 확인 필요 항목

| # | 항목 | 근거 |
|---:|---|---|
| 1 | GetExtraSpecAll(469) 호출 진입점 | 진입점 미연결. RefreshExtraSpec:484 의 GetCheckedListValue 호출과 관계 확인 필요 |
| 2 | GetLastPlanVersion(1922) 호출 진입점 | 진입점 미연결. 메서드 안에서 cboPlanDate, cboPlanType, cboPlanSeq 핸들러 해제·재연결함 |
| 3 | dtElectrodeType(77) LookupCommon 코드값 | 파서 미추출 |
| 4 | BtnLoad_Click 와 팝업 SCP0013_ProductionPlanLineLoadPopup 연결 | 정적 연결 없음 |
| 5 | btnFix, btnUnfix 의 p_active_flag 값 | 같은 SaveData_FixInfo 사용 |
| 6 | SetColumnModelVisible 대상 컬럼 | field 미추출 |
| 7 | DAILY 버킷 W_ 컬럼 최종 표시값 | 1220, 1225 중복 조건 |
| 8 | ClbPlantSite_SelectedIndexChanged, SpdMain_CellDoubleClick, SpdMain_CellClick, btnItemId_Click 동작 | 엔드포인트 연결 없음, 화면 안 처리 내용 소스 확인 필요 |
| 9 | 주석 처리된 호출 10건 | 2385, 2751, 2763, 2764, 2765, 3258, 3387, 3708, 4083, 4084 줄. 주석 처리됨, 현행 기능 아님 |

=== FILE: source_links.md ===
# SCP0013 소스 위치

경로 기준: AS-IS GSCM 소스 루트.
- 본 화면: `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0013_ProductionPlanLine\SCP0013_ProductionPlanLine.cs` (이하 MAIN)
- 본 화면 Designer: `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0013_ProductionPlanLine\SCP0013_ProductionPlanLine.Designer.cs` (이하 MAIN_D)
- 팝업: `06.UIL\GSCM.SCM.Popup.UIL\SCP0013_ProductionPlanLineLoadPopup.cs` (이하 POP)
- 팝업 Designer: `06.UIL\GSCM.SCM.Popup.UIL\SCP0013_ProductionPlanLineLoadPopup.Designer.cs` (이하 POP_D)

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| MAIN | 필드 dtElectrodeType | 77 | `biz:CommonData.CommonDataList [code=LookupCommon]` |
| MAIN | GetExtraSpecAll | 469 | `SCP.SCP0013_GET_EXTRA_SPEC` |
| MAIN | GetBucketType | 1760 | `DM.DM0003_GET_BUCKET_TYPE_CODE` |
| MAIN | GetLastPlanVersion | 1922 | `SCP.SCP0011_GET_LAST_PLAN_VERSION` |
| MAIN | FindData_Main | 2051 | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` |
| MAIN | SaveData_Line_DT | 2699 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanLine]` |
| MAIN | SaveData_Line_DT | 2699 | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` → SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET |
| MAIN | SaveData_FixInfo | 3170 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]` |
| MAIN | SaveData_FixInfo | 3170 | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix` → SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| MAIN | Get_IsEditInfo | 3360 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` |
| MAIN | Get_IsSaveYn | 3442 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| MAIN | SCM_SYS_LOG_BATCH | 3693 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| MAIN | GetSpdTitle2 | 3759 | `SCM.SCM_SYS_GET_SPREAD_TITLE` |
| MAIN | GetSpdTitle | 4061 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| MAIN | GetLastRange | 4101 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| MAIN | GetDayRange | 4116 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| MAIN | GetLineList | 4152 | `SCP.SCP0013_GET_LINE_LIST` |
| POP | 필드 dtOperation | 40 | `biz:CommonData.CommonDataList [code=LookupCommon]` (SCP_PLAN_OPERATION) |
| POP | FindDataMain | 240 | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` |
| POP | GetSpdTitle | 568 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |

## 2. 주석 처리된 호출 (현행 기능 아님)

| 파일 | 줄 | 내용 |
|---|---:|---|
| MAIN | 2385 | SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE 주석 처리됨 |
| MAIN | 2751 | 빈 호출 주석 처리됨 |
| MAIN | 2763 | SCP.SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW 주석 처리됨 |
| MAIN | 2764 | SCP.SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW 주석 처리됨 |
| MAIN | 2765 | SCP.SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW 주석 처리됨 |
| MAIN | 3258 | SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX 주석 처리됨 |
| MAIN | 3387 | SCP.SCP0013_GET_PLAN_EDIT_INFO 주석 처리됨 |
| MAIN | 3708 | SCP.PR_SCM_SYS_LOG_BATCH 주석 처리됨 |
| MAIN | 4083 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| MAIN | 4084 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 3. 이벤트 배선 위치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| POP_D | InitializeComponent | 157 | btnButtonList.UsrButtonList_Click_Detected += btnButtonList_UsrButtonList_Click_Detected |
| POP | .ctor | 99 | Load += Form_Load |
| MAIN_D | InitializeComponent | 614 | btnUnfix.Click += btnUnfix_Click |
| MAIN_D | InitializeComponent | 652 | btnFix.Click += btnFix_Click |
| MAIN | .ctor | 215 | Load += Form_Load |
| MAIN | Form_Load | 230 | dsdmLine.Changed += SpdMain_Changed |
| MAIN | InitEvent | 500~532 | spdMain 5건, cboBucketType, chkSum, chkAll, btnItemId, cboOperationGroup, cboDivision, clbPlantSite, cboPlanDate, cboPlanType, cboPlanSeq, cboCellTypeGr, btnNew, btnMeasure, btnLoad, btnW26, btnW52, btnWLast |
| MAIN | CalculateSum | 1269, 1430, 1438, 1554 | SpdMain_Changed 해제·재연결 |
| MAIN | CalculateDailyQty | 1563, 1611, 1669 | SpdMain_Changed 해제·재연결 |
| MAIN | CalculateDailyQty2 | 1690, 1747 | SpdMain_Changed 해제·재연결 |
| MAIN | GetLastPlanVersion | 1912~1914, 1959~1961 | 계획 콤보 3개 핸들러 해제·재연결 |
| MAIN | FindData_Main | 1976, 2139 | SpdMain_Changed 해제·재연결 |

## 4. Grid 정의 위치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| MAIN | CreateSpread | 313 | AddSheet Line |
| MAIN | InitSpread | 329 | InitSheet Line |
| MAIN | InitSpread | 331 | SetSheetHeaderColumn(spdInfo, 3) 메타 컬럼 생성 |
| MAIN | InitSpread | 333 | InitSpreadDateColumn 호출 |
| MAIN | InitSpread | 335 | SetSpreadColumn 호출 |
| MAIN | InitSpread | 341~370 | division, operationGroup 분기 컬럼 표시 변경 |
| MAIN | InitSpreadDateColumn | 410, 414, 419 | 날짜 컬럼 DB 루프, 토·일 글자색 |
| MAIN | InitSpreadDateColumn | 426~455 | 헤더 병합(LARGE/SMALL CLASS, SUM) |
| MAIN | SetSpreadColumn | 1220~1252 | 버킷 DAILY/WEEKLY/MONTHLY 컬럼 표시 |
| MAIN | SetColumnModelVisible | 3916, 3919 | Operation Group A 표시, P 숨김 |
| POP | CreateSpread | 142 | AddSheet LinLoad |
| POP | InitSpread | 157~160 | 하드코딩 4컬럼 |
| POP | InitSpread | 162~165 | ColumnHeaderSpanRow |
| POP | InitSpreadDateColumn | 321, 325, 330 | 날짜 컬럼 DB 루프, 토·일 글자색 |
| POP | InitSpreadDateColumn | 337~366 | 헤더 병합 |
| POP | SetSpreadColumn | 394, 398, 404 | D_ 숨김, W_ 표시, M_ 숨김 |

## 5. 데이터 컬럼 읽기 위치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| MAIN | EditButton | 693~746 | osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq, new_edit_mode, CODE |
| MAIN | CalculateSum | 1284, 1388~1402, 1471 | measure, COLUMN_NAME |
| MAIN | GetLastPlanVersion | 1935~1937 | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ |
| MAIN | Set_Ratio | 2154~2228 | DIVISION_ID, SCM_SITE_ID, OPERATION_ID, LINE_ID, MEASURE |
| MAIN | SaveData_Line_DT | 2565~2588, 2637~ | 저장 파라미터 p_* 24개 |

=== FILE: web_components.md ===
# SCP0013 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑 (본 화면)

| 컨트롤 | AS-IS 유형 | 라벨/Text 원문 | 크기 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 165×20 | Wijmo ComboBox | 필수 표시 |
| cboOperationGroup | UsrCombo | Operation Group* | 94×20 | Wijmo ComboBox | 필수 표시 |
| cboPlanDate | UsrCombo | 확인 필요 (LayoutItem PlanDate) | 153×20 | Wijmo ComboBox | props.csv 잘림 |
| cboPlanType | UsrCombo | 확인 필요 (LayoutItem PlanType) | 134×20 | Wijmo ComboBox | props.csv 잘림 |
| cboPlanSeq | UsrCombo | 확인 필요 (LayoutItem SEQ) | 150×20 | Wijmo ComboBox | props.csv 잘림 |
| cboBucketType | UsrCombo | 확인 필요 (LayoutItem lblBucket) | 90×20 | Wijmo ComboBox | 값 DAILY/WEEKLY/MONTHLY |
| cboCellTypeGr | UsrCheckedList | Cell Type Gr | 134×21 | Wijmo MultiSelect | 변경 시 Line 목록 재조회 |
| cboElectrode | UsrCheckedList | Electrode | 100×21 | Wijmo MultiSelect | |
| clbPlantSite | UsrCheckedList2 | 확인 필요 | 161×21 | Wijmo MultiSelect | |
| clbLine | UsrCheckedList2 | 확인 필요 | 142×21 | Wijmo MultiSelect | |
| clbExtraSpec | UsrCheckedList2 | Extra Spec | 142×21 | Wijmo MultiSelect | |
| dCalendar | UsrDateRangePicker3 | 확인 필요 | 210×22 | Wijmo InputDate 2개(기간) | |
| txtItemId | UsrTextBox | 확인 필요 | 210×23 | input text | btnItemId 와 짝 |
| btnItemId | UsrButton | 확인 필요 | 39×23 | 버튼 | |
| txtModel | UsrTextBox | 확인 필요 (LayoutItem layModel) | 168×23 | input text | |
| txtNickName | TextBox | 확인 필요 | 109×23 | input text | |
| chkAll | UsrCheckBox | ALL | 59×23 | checkbox | LayoutItem lbChkAll |
| chkSum | UsrCheckBox | Sum | 59×21 | checkbox | Checked true, Visible false |
| chkLineAssign | UsrCheckBox | Line Assign | 141×23 | checkbox | Checked true, Visible false |
| btnW26 | UsrButton | W26 | 56×21 | 버튼 | |
| btnW52 | UsrButton | W52 | 56×21 | 버튼 | |
| btnWLast | UsrButton | W | 56×21 | 버튼 | |
| btnLoad | UsrButton | Load% | 80×21 | 버튼 | |
| btnFix | UsrButton | Fix | 48×23 | 버튼 | |
| btnUnfix | UsrButton | Unfix | 80×23 | 버튼 | |
| btnNew | UsrButton | NEW | 68×23 | 버튼 | |
| btnMeasure | UsrButton | 확인 필요 | 39×25 | 버튼 | |
| usrButton1 | UsrButton | 확인 필요 | 75×23 | 확인 필요 | 부모 없음, 사용 여부 확인 필요 |
| spdMain | FpSpread | 시트 Line | 확인 필요 | Wijmo FlexGrid | 헤더 3행, 병합 |
| FindButton, SaveButton | 프레임워크 버튼 | 조회, 저장 | | 공통 버튼 영역 | |

## 2. 컨트롤 매핑 (팝업 SCP0013_ProductionPlanLineLoadPopup)

| 컨트롤 | AS-IS 유형 | Text 원문 | 크기 | TO-BE 컴포넌트 |
|---|---|---|---|---|
| this | Form | Line Load(%) Popup | | 모달 팝업 |
| baseInfoLbl | EmptySpaceItem | lblTxt (InitControls:131 에서 설정) | 619×32 | 안내 텍스트 |
| btnButtonList | UsrButtonList | 확인 필요 | 185×28 | 버튼 묶음 |
| spdMain | FpSpread | 시트 LinLoad | 1199×561 | Wijmo FlexGrid |

## 3. 화면 배치

props.csv 에 SplitContainer 없음. 상하 배치는 Dock 값으로 정함.

| 화면 | 영역 | Dock | Size | 비율 |
|---|---|---|---|---|
| 본 화면 | usrConditionPanel1 (조회조건, HidePanel) | Top | 1336×97 | 높이 97px 고정 |
| 본 화면 | spdMain | 확인 필요 (부모 this) | 확인 필요 | 나머지 영역 |
| 팝업 | usrConditionPanel1 (HidePanel) | Top | 1199×52 | 52 / 613 = 8.5% |
| 팝업 | spdMain | Fill | 1199×561 | 561 / 613 = 91.5% |

조회조건 LayoutControlItem 크기(props.csv 확인분): Division 220×25, Operation Group* 201×25, Cell Type Gr 209×25, Electrode 161×25, Extra Spec 161×25, W26·W52·W 버튼 칸 60×25. 나머지 항목 위치는 props.csv 잘림, 확인 필요.

## 4. 시트별 Grid 컬럼

### 4-1. Line (본 화면, META+코드연결)

메타 컬럼 (SCM_MST_SHEET_COLUMNS, grid_effective 기준):

| 컬럼 | 라벨 | 메타 | 코드 변경 | 40 | 81·81_HD·81_HG·81_HM·81_ST·81_UC·82 | EE·EE_HD·EE_HG·EE_HM·EE_ST·EE_UC |
|---|---|---|---|---|---|---|
| DIVISION_ID | Div | 기본 | 없음 | 표시 | 표시 | 표시 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 | 없음 | 표시 | 표시 | 표시 |
| OPERATION_GROUP_NAME | Operation Group | 기본 | 없음 | 표시 | 표시 | 표시 |
| OPERATION_ID | Operation ID | 기본 | 없음 | 표시 | 표시 | 표시 |
| LINE_ID | Line | 기본 | 없음 | 표시 | 표시 | 표시 |
| ITEM_ID | Material | 기본 | 없음 | 표시 | 표시 | 표시 |
| MODEL_ID | Model | 기본 | SetColumnModelVisible 대상 여부 확인 필요 | 표시 | 표시 | 표시 |
| NICK_NAME | Nick Name | 기본 | 없음 | 표시 | 표시 | 표시 |
| MEASURE_NAME | Measure | 기본 | 없음 | 표시 | 표시 | 표시 |
| EXTRA_SPEC | Extra Spec | 기본 | 370: division == "40" | 표시 | 숨김 | 숨김 |
| CELL_TYPE_GROUP_CODE | Cell Type Gr | 기본 | 346, 348, 356 | 표시 | 숨김 | 숨김 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 | 341, 354 | 숨김 | 숨김 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 기본 | 342, 355 | 숨김 | 숨김 | 표시 |
| UNIT | Unit | 기본 | 343, 360, 365 | 숨김 | 숨김 | Operation Group "E" 일 때 표시 |
| CELL_ID | Cell Model | 기본 | 350, 361, 366 | 숨김 | 숨김 | Operation Group "E" 일 때 표시 |
| CP_KEY, DIVISION_NAME, FIX_KEY, FROM_YYYYMMDD, KEY_IDX, MEASURE, OPERATION_GROUP, PLAN_SEQ, PLAN_START_YYYYMMDD, PLAN_TYPE, SCM_SITE_ID, TO_YYYYMMDD | 컬럼명과 같거나 Div/Measure/Operation Group/Plant Site Id | 숨김 | 없음 | 숨김 | 숨김 | 숨김 |

division 열 값은 코드 분기 조건을 division 값에 대입한 결과임. division 변수 출처는 확인 필요. grid_effective 파서 집계는 40 = 12 (판단불가 5), 나머지 13개 = 11 (판단불가 5)임.

날짜 컬럼 (코드 DB 루프, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과):

| 조건 | API | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME 에 "B_" 포함 | AddTextColumn | 0 | 숨김 |
| 그 외 | AddNumColumn | 70 | 표시, SAT 파랑, SUN 빨강 |
| 태그 D_/W_/M_ | SetSpreadColumn | | cboBucketType, chkSum 으로 표시 (analysis.md 5장 표) |

헤더: 3행. 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, "SUM" 헤더 병합 있음.

### 4-2. LinLoad (팝업, 코드 하드코딩 전용)

| 순서 | 헤더 | 필드 | 유형 | 폭 | 데이터 출처 | 병합 |
|---:|---|---|---|---:|---|---|
| 1 | Plant Site | SCM_SITE_ID | Combo | 150 | Data_SCP.Common(AllPlantSite) | Restricted |
| 2 | Building | FACTORY_NAME | Text | 160 | | Restricted |
| 3 | Operation | OPERATION_ID | Combo | 150 | LookupCommon SCP_PLAN_OPERATION | Restricted |
| 4 | Line | LINE_NAME | Text | 80 | | Restricted |
| 5~ | 날짜 컬럼 | DB 루프 | Num 70 / Text 0 | | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | |

정렬 Left/Center. 1~4 컬럼은 ColumnHeaderSpanRow(162~165)로 헤더 행 병합함. 날짜 컬럼은 D_ 숨김, W_ 표시, M_ 숨김이고 14개 division 차이 없음.

## 5. 시트 연결 규칙

| 시트 | 폼 | 규칙 | 연결 |
|---|---|---|---|
| Line | SCP0013_ProductionPlanLine | META+코드연결 | 메타 SCM_MST_SHEET_COLUMNS 27행, SCM_MST_SHEET_MEASURE 7행(LINE 6행 기본) |
| LinLoad | SCP0013_ProductionPlanLineLoadPopup | 코드 하드코딩 전용 | 메타 없음 |

Line → LinLoad 연결(btnLoad 클릭 시 팝업 호출, 넘기는 조건값)은 정적 연결 없음, 확인 필요. BtnLoad_Click 917, 931~933 줄에서 GetCheckedListValue 로 체크 목록 값을 읽음.

=== FILE: oracle_migration.md ===
# SCP0013 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| # | SP | 엔드포인트 | 구분 | 참조 테이블 | 하위 EXEC | 임시 테이블 | MSSQL 전용 요소 |
|---:|---|---|---|---|---|---|---|
| 1 | SCP0013_GET_EXTRA_SPEC | `SCP.SCP0013_GET_EXTRA_SPEC` | 조회 | SCM_MST_ITEM_SN | 없음 | 없음 | 없음 |
| 2 | DM0003_GET_BUCKET_TYPE_CODE | `DM.DM0003_GET_BUCKET_TYPE_CODE` | 조회 | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 | 없음 |
| 3 | SCP0011_GET_LAST_PLAN_VERSION | `SCP.SCP0011_GET_LAST_PLAN_VERSION` | 조회 | SCP_PLAN_VERSION_V | 없음 | 없음 | FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT |
| 4 | SCP0013_GET_PRODUCTION_PLAN_LINEBY | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | 메인 조회 | 27개 (analysis.md 3장) | 없음 | 12개 | STRING_SPLIT, 함수 FN_NEXT_DAY, FN_GET_ITEM_LIKE_CONDITION, FN_GET_DIVISION_DIV, FN_LINE_WORKINGTIME_BY_LOSS, UPDATE 별칭 A |
| 5 | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` | 저장 | 읽기 10개, 쓰기 SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_H, SCP_ANL_PRODUCTION_PLAN_FIX_H | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_PRODUCTION_PLAN_HIST_DATASET, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET | 5개 | FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, UPDATE 별칭 A, 파서가 CC·DD·BB 를 SELECT 대상으로 잡음 |
| 6 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix` | Fix/Unfix 저장 | 읽기 9개, 쓰기 SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_FIX_H | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET | 4개 | 같은 JV 함수 2개, UPDATE 별칭 A·B·X, DELETE 별칭 A |
| 7 | SCP0013_GET_PLAN_EDIT_INFO | `SCP.SCP0013_GET_PLAN_EDIT_INFO` | 편집 가능 정보 | SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_MST_MODELING, SCM_SYS_CALENDAR_M, SCM_MST_SITE, SCM_MST_DIVISION | 없음 | 없음 | FN_ZERO_LPAD, FN_GET_BUCKET_YYYYMMDD, FN_GET_DIVISION_DIV, FN_SPLITSTRING, FN_DATE_TO_CHAR, FN_GET_START_YYYYMMDD |
| 8 | SCP0013_GET_PLAN_TYPE_SAVE_YN | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | 저장 가능 여부 | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 | 없음 |
| 9 | PR_SCM_SYS_LOG_BATCH | `SCP.PR_SCM_SYS_LOG_BATCH` | 로그 | INSERT SCM_SYS_LOG_BATCH | 없음 | 없음 | 없음 |
| 10 | SCM_SYS_GET_SPREAD_TITLE | `SCM.SCM_SYS_GET_SPREAD_TITLE` | Grid 메타 | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | 없음 | 없음 |
| 11 | SCP0009_GET_SHEET_CALENDAR_3SPAN | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 헤더 | SCM_SYS_CALENDAR_M | 없음 | 없음 | 없음 |
| 12 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | 기간 기본값 | SCM_MST_DIVISION | 없음 | 없음 | 없음 |
| 13 | SCM0001_GET_SCP_DAY_PERIOD | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 계산 | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 | CTE_DATE, FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| 14 | SCP0013_GET_LINE_LIST | `SCP.SCP0013_GET_LINE_LIST` | Line 목록 | SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM, SCM_MST_LINE_SN | 없음 | #TMP_LINE 1개 | STRING_SPLIT |
| 15 | SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` | 팝업 부하율 조회 | SCP_ANL_PRODUCTION_PLAN, SCM_MST_SITE, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_ANL_WORKING_TIME, SCP_ANL_TACT_TIME, SCM_SYS_CALENDAR_M | 없음 | 3개 | STRING_SPLIT, 동적 SQL(DYNAMIC@SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP) |

### 1-1. 임시 테이블 목록

| SP | 임시 테이블 |
|---|---|
| SCP0013_GET_PRODUCTION_PLAN_LINEBY | #TBLDYNAMICPIVOT_SCP0013_PLANTLINE_BY_SEARCH, #TBLDYNAMICPIVOT_SCP0013_PLANTLINE_BY_TT, #JV_ESS_MAP, #TBLDYNAMICPIVOT_SCP0013_TMP, #TBLDYNAMICPIVOT_SCP0013_KEY, #TBLDYNAMICPIVOT_SCP0013_WORKING_DATA, #TBLDYNAMICPIVOT_SCP0013_LOAD, #ISUZU_SCP0013, #TBLDYNAMICPIVOT_SCP0013_PERFOR, #TBLDYNAMICPIVOT_SCP0013_PERFOR_ESS_JV, #TBLDYNAMICPIVOT_SCP0013_PLAN, #TBLDYNAMICPIVOT_SCP0013 |
| SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | #TBLDYNAMIC_SCP0013, #TBLDYNAMIC_SCP0013_TEMP, #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | #TBLDYNAMIC_SCP0013FIX, #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO |
| SCP0013_GET_LINE_LIST | #TMP_LINE |
| SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP | #TBLDYNAMICPIVOT_SCP0013_QTY, #TBLDYNAMICPIVOT_SCP0013_BASE, #TBLDYNAMICPIVOT_SCP0013_SUM |

#JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO 3개는 저장 SP 2개(5번, 6번)에 같은 이름으로 있음.

### 1-2. EXEC 체인

```
SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET
  ├ PR_SCM_SYS_LOG_BATCH_CALL_TRAN
  ├ PR_SCP_ANL_PRODUCTION_PLAN_HIST_DATASET
  └ PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET
SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET
  ├ PR_SCM_SYS_LOG_BATCH
  └ PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET
```

화면 코드도 저장 후 SCM_SYS_LOG_BATCH(3693)에서 PR_SCM_SYS_LOG_BATCH 를 따로 호출함. Fix 저장은 SP 안 호출과 화면 호출이 겹침. 로그 중복 기록 여부 확인 필요.

## 2. 공통코드 분기

| 호출 | code | 분기 SP | 테이블 | 코드값 |
|---|---|---|---|---|
| 본 화면 dtElectrodeType(77) | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 확인 필요 |
| 팝업 dtOperation(40) | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | SCP_PLAN_OPERATION |
| 팝업 Plant Site 콤보 | Data_SCP.Type.AllPlantSite | 확인 필요 | 확인 필요 | |

## 3. FoxQuery 미등록 / 직접 호출 SP

| 엔드포인트 | 경로 | 비고 |
|---|---|---|
| `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanLine]` | DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > CommonRunProcedure2 > _innerRunProcedureCustomTable | FoxQuery ID 없이 procedure 키로 SP 실행. 실제 SP 는 SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET |
| `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]` | 같은 경로 | 실제 SP 는 SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |

두 저장은 화면이 DataTable 행 묶음(dsInput.Tables[0])을 SP 에 넘김. 저장 SP 이름에 DATASET 이 붙음. Oracle 전환 시 행 묶음 전달 방식(GTT 적재 또는 컬렉션 파라미터) 결정 필요.

SaveProductionPlanLine 입력 컬럼(24개): A, p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_operation_group, p_scm_site_id, p_item_id, p_line_id, p_operation_id, p_measure, p_origin_division_id, p_electrode_type, p_yyyymmdd, p_qty, p_fix, p_loc_flag, p_user_id, p_bucket_type, p_from_yyyymmdd, p_to_yyyymmdd, p_program_id, debug_mode. 결과 컬럼 result_code, err_code, err_message.

SaveProductionPlanFix 입력 컬럼(17개): p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_operation_group, p_scm_site_id, p_line_id, p_item_id, p_operation_id, p_yyyymmdd, p_qty, p_fix_reason, p_origin_division_id, p_electrode_type, p_user_id, p_bucket_type. 결과 컬럼 result_code, result_cnt, err_message.

## 4. 주석 처리된 SP 호출

SCP0011_SAVE_PRODUCTION_PLAN_LINE(2385), SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW(2763~2765), SCP0024_SAVE_PRODUCTION_PLAN_FIX(3258), SCP0013_GET_PLAN_EDIT_INFO(3387), PR_SCM_SYS_LOG_BATCH(3708), GET_DATE_RANGE_1MONTH(4083), SCM0001_GET_SCP_PERIOD(4084)는 주석 처리됨. 전환 대상 아님.

## 5. Oracle 전환 확인 포인트

| # | 대상 SP | 확인 포인트 |
|---:|---|---|
| 1 | SCP0013_GET_PRODUCTION_PLAN_LINEBY | 임시 테이블 12개 GTT 전환, STRING_SPLIT 대체, 함수 4개 Oracle 존재 여부 확인 필요 |
| 2 | SCP0013_GET_PRODUCTION_PLAN_LINEBY | SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER 를 SP 안에서 읽음. 동적 피벗 컬럼 생성 여부와 Oracle 컬럼 1000개 한도 확인 필요 |
| 3 | SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP | 동적 SQL 1건. 문자열 결합 구간 Oracle 문법 변환과 컬럼 한도 확인 필요 |
| 4 | SCP0013_GET_LINE_LIST | STRING_SPLIT 대체, #TMP_LINE GTT 전환 |
| 5 | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | 하위 EXEC 3개 선행 전환 필요, UPDATE 별칭 A 대상 테이블 확인 필요, CC·DD·BB 실체(서브쿼리 별칭 여부) 확인 필요 |
| 6 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | UPDATE ... FROM 별칭 A·B·X, DELETE 별칭 A 를 MERGE 또는 상관 서브쿼리로 변환 필요 |
| 7 | SCP0013_GET_PLAN_EDIT_INFO | 함수 6개 Oracle 존재 여부 확인 필요 |
| 8 | SCM0001_GET_SCP_DAY_PERIOD | CTE_DATE 재귀 CTE 여부 확인 필요 |
| 9 | 저장 2건 | 트랜잭션 경계. PR_SCM_SYS_LOG_BATCH_CALL_TRAN 이름으로 보면 별도 트랜잭션 로그 SP임, 본문 확인 필요 |
| 10 | 전체 | 금지 키워드(DATEADD, CHARINDEX, STRING_SPLIT, GETDATE, ISNULL, IIF, N', NOLOCK) 잔존 여부는 SP 본문 확인 필요. 파서 추출 결과에는 STRING_SPLIT 3개 SP 확인됨 |

난이도 근거(파서 추출 수치):

| SP | 참조 실테이블 | 임시 테이블 | 하위 EXEC | 함수 | 동적 SQL |
|---|---:|---:|---:|---:|---|
| SCP0013_GET_PRODUCTION_PLAN_LINEBY | 27 | 12 | 0 | 5 (STRING_SPLIT 포함) | 미추출 |
| SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | 13 | 5 | 3 | 2 | 미추출 |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | 12 | 4 | 2 | 2 | 미추출 |
| SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP | 7 | 3 | 0 | 1 | 있음 |
| SCP0013_GET_PLAN_EDIT_INFO | 6 | 0 | 0 | 6 | 미추출 |
| 나머지 10개 | 1~4 | 0~1 | 0 | 0~3 | 미추출 |

=== FILE: tobe_design.md ===
# SCP0013 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 컨트롤 | 라벨 원문 | TO-BE 컴포넌트 | 필수 | 초기값 출처 | 변경 시 동작 |
|---:|---|---|---|---|---|---|
| 1 | cboDivision | Division* | ComboBox | Y | 확인 필요 | 기간 재계산(`SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`), Grid 헤더 재생성 |
| 2 | cboOperationGroup | Operation Group* | ComboBox | Y | 확인 필요 | Grid 헤더 재생성 |
| 3 | cboPlanDate | 확인 필요 | ComboBox | 확인 필요 | 확인 필요 | Fix 버튼 활성 판정, 기간 재계산(`SCP.SCM0001_GET_SCP_DAY_PERIOD`), Grid 헤더 재생성 |
| 4 | cboPlanType | 확인 필요 | ComboBox | 확인 필요 | 확인 필요 | Fix 버튼 활성 판정, Grid 헤더 재생성 |
| 5 | cboPlanSeq | 확인 필요 | ComboBox | 확인 필요 | 확인 필요 | Fix 버튼 활성 판정, Grid 헤더 재생성 |
| 6 | cboBucketType | 확인 필요 | ComboBox | 확인 필요 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | Grid 헤더 재생성, 버킷 컬럼 표시 |
| 7 | dCalendar | 확인 필요 | 기간 입력 | 확인 필요 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | |
| 8 | clbPlantSite | 확인 필요 | MultiSelect | 확인 필요 | 확인 필요 | ClbPlantSite_SelectedIndexChanged, 호출 API 없음 |
| 9 | cboCellTypeGr | Cell Type Gr | MultiSelect | N | 확인 필요 | Line 목록 재조회(`SCP.SCP0013_GET_LINE_LIST`) |
| 10 | clbLine | 확인 필요 | MultiSelect | 확인 필요 | `SCP.SCP0013_GET_LINE_LIST` | |
| 11 | cboElectrode | Electrode | MultiSelect | N | LookupCommon 코드 확인 필요 | |
| 12 | clbExtraSpec | Extra Spec | MultiSelect | N | `SCP.SCP0013_GET_EXTRA_SPEC` (진입점 확인 필요) | |
| 13 | txtItemId + btnItemId | 확인 필요 | 입력 + 버튼 | N | | btnItemId_Click, 호출 API 없음 |
| 14 | txtModel | 확인 필요 | 입력 | N | | |
| 15 | txtNickName | 확인 필요 | 입력 | N | | |
| 16 | chkAll | ALL | checkbox | N | | Grid 헤더 재생성 |
| 17 | chkSum | Sum | checkbox (숨김, 기본 체크) | N | | M_, W_ 컬럼 표시 |
| 18 | chkLineAssign | Line Assign | checkbox (숨김, 기본 체크) | N | | 확인 필요 |

조회 SP 파라미터 목록은 Fact Pack 에 없음. SCP0013_GET_PRODUCTION_PLAN_LINEBY 본문 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | 핸들러 | 호출 API 후보 (순서는 경로 기준) | 화면 후처리 |
|---|---|---|---|
| 화면 진입 | Form_Load | `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCM.SCM_SYS_GET_SPREAD_TITLE`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Grid 생성 |
| 조회 | FindButton | `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | Set_Ratio, Set_FixCellColor(FIX_KEY), Set_FPOperationColor, SetSpreadColumn |
| NEW | BtnNew_Click | `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | 동작 차이(조회와 비교) 확인 필요 |
| 저장 | SaveButton | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` → SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET → `SCP.PR_SCM_SYS_LOG_BATCH` → 재조회 | result_code, err_code, err_message 처리 |
| Fix | btnFix_Click | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` → SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET → `SCP.PR_SCM_SYS_LOG_BATCH` → 재조회 | result_code, result_cnt, err_message 처리 |
| Unfix | btnUnfix_Click | Fix 와 같은 API | p_active_flag 값 확인 필요 |
| Measure | BtnMeasure_Click | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Grid 헤더 재생성 |
| W26, W52, W | BtnW26_Click, BtnW52_Click, BtnWLast_Click | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 설정 |
| Load% | BtnLoad_Click | 팝업 연결 확인 필요 | |
| 팝업 진입, 팝업 조회 | Form_Load, btnButtonList_UsrButtonList_Click_Detected | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | LinLoad Grid |
| Grid 값 변경 | SpdMain_Changed | 없음 | CalculateSum, CalculateDailyQty, CalculateDailyQty2 화면 계산 |
| 붙여넣기 | SpdMain_ClipboardPasting, SpdMain_ClipboardPasted | 없음 | 확인 필요 |
| 셀 클릭, 더블클릭, 스크롤 | SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 없음 | 확인 필요 |

TO-BE 엔드포인트 경로와 Controller 이름은 미확정임.

## 3. division별 Grid 변형 요약

| 시트 | division | 표시 컬럼(메타 기본 기준) | 추가 조건 |
|---|---|---|---|
| Line | 40 | 기본 9컬럼 + CELL_TYPE_GROUP_CODE, EXTRA_SPEC | |
| Line | 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 기본 9컬럼 | |
| Line | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 기본 9컬럼 + ORIGIN_DIVISION_ID, ELECTRODE_TYPE | Operation Group "E" 이면 UNIT, CELL_ID 추가 |
| LinLoad | 14개 division | 하드코딩 4컬럼 | 차이 없음 |

기본 9컬럼: DIVISION_ID, SCM_SITE_DESCRIPTION, OPERATION_GROUP_NAME, OPERATION_ID, LINE_ID, ITEM_ID, MODEL_ID, NICK_NAME, MEASURE_NAME. 위 표는 코드 분기 조건 대입 결과이고 division 변수 출처는 확인 필요. 파서 집계는 40 = 12 (판단불가 5), 그 외 = 11 (판단불가 5)임.

날짜 컬럼은 division 무관하게 cboBucketType, chkSum 으로 표시가 바뀜.

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 권한 컬럼 값은 Fact Pack 에 없음, 확인 필요 |
| 저장 가능 판정 | 저장, Fix, Unfix 앞에 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출함 |
| 편집 가능 판정 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` 결과 osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq, new_edit_mode 를 EditButton, Set_FPOperationColor 에서 읽음 |
| Fix 버튼 활성 | Set_FixButtonEnabled 가 cboPlanDate, cboPlanType, cboPlanSeq 변경 때 실행되고 dtPlanSeq.Rows[0] CODE 를 읽음 |
| 사용자 기록 | 저장 파라미터 p_user_id, p_program_id 있음 |
| 기타 메타 | TB_FX_SearchCondition 4814행, TB_FX_Favorite 317행, SCM_MST_TITLESET_USER 37행 |

## 5. 미확정 사항

| # | 항목 |
|---:|---|
| 1 | 조회조건 라벨 원문 10건(cboPlanDate, cboPlanType, cboPlanSeq, cboBucketType, dCalendar, clbPlantSite, clbLine, txtItemId, txtModel, txtNickName) |
| 2 | spdMain Dock, Size 와 본 화면 Grid 영역 비율 |
| 3 | GetExtraSpecAll, GetLastPlanVersion 호출 진입점 |
| 4 | BtnLoad_Click 와 팝업 연결, 넘기는 조건값 |
| 5 | btnFix 와 btnUnfix 의 p_active_flag 값 |
| 6 | SetColumnModelVisible 대상 컬럼 |
| 7 | DAILY 버킷 W_ 컬럼 최종 표시값 |
| 8 | dtElectrodeType LookupCommon 코드값 |
| 9 | Fix 저장 때 PR_SCM_SYS_LOG_BATCH 화면 호출과 SP 안 호출 중복 여부 |
| 10 | 조회 SP 파라미터 목록, 동적 피벗 컬럼 수 |
| 11 | 메뉴 권한 C/R/U/D 값 |
| 12 | usrButton1 용도 |
