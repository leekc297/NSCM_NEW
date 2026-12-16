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
