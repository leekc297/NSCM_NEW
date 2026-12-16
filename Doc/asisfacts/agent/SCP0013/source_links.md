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
