# SCP0019 소스 링크

기준 폴더: AS-IS GSCM 소스 루트. 경로 `CS` = `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs`, `DS` = 같은 폴더 `SCP0019_WorkingTime.Designer.cs`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:59](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L59) | <field:dtDayWeek> | 59 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [CS:574](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L574) | GetBucketType | 574 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [CS:713](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L713) | FindData_Main | 713 | SCP.SCP0019_GET_WORKING_TIME |
| [CS:929](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L929) | SaveData_Main | 929 | SCP.SCP0019_SAVE_WORKING_TIME_ROW |
| [CS:930](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L930) | SaveData_Main | 930 | SCP.SCP0019_SAVE_WORKING_TIME_ROW |
| [CS:931](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L931) | SaveData_Main | 931 | SCP.SCP0019_SAVE_WORKING_TIME_ROW |
| [CS:1456](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L1456) | GetDivision | 1456 | SCM.SCM0001_GET_DIVISION |
| [CS:1464](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L1464) | SetChangedPeriod | 1464 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] |
| [CS:1494](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L1494) | GetSpdTitle | 1494 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| [CS:1509](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L1509) | 확인 필요 | 1509 | SCP.GET_DATE_RANGE_1MONTH (주석 처리됨) |
| [CS:1510](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L1510) | 확인 필요 | 1510 | SCP.SCM0001_GET_SCP_PERIOD (주석 처리됨) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:155](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L155) | .ctor | 155 | this.Load += Form_Load |
| [CS:381](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L381) | InitEvent | 381 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [CS:382](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L382) | InitEvent | 382 | spdMain.TopChange += SpdMain_TopChange |
| [CS:383](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L383) | InitEvent | 383 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| [CS:384](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L384) | InitEvent | 384 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [CS:387](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L387) | InitEvent | 387 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [CS:388](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L388) | InitEvent | 388 | clbPlantSite.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| [CS:389](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L389) | InitEvent | 389 | clbBuilding.SelectedIndexChanged += ClbBuilding_SelectedIndexChanged |
| [CS:390](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L390) | InitEvent | 390 | clbOperation.SelectedIndexChanged += ClbOperation_SelectedIndexChanged |
| [CS:392](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L392) | InitEvent | 392 | cboDayWeek.SelectedIndexChanged += CboDayWeek_SelectedIndexChanged |
| [CS:394](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L394) | InitEvent | 394 | btnInput.Click += BtnInput_Click |

## 3. Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:229](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L229) | CreateSpread | 229 | AddSheet "Working Time" |
| [CS:244](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L244) | InitSpread | 244 | GetSpdTitle 호출 |
| [CS:248](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L248) | InitSpread | 248 | if(spdInfo.SheetName == "Working Time") |
| [CS:283](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L283) | InitSpread | 283 | SetSheetHeaderColumn(siMain, 3) |
| [CS:286](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L286) | InitSpread | 286 | InitSpreadDateColumn(spdInfo, OSP_YN 인덱스 + 1) |
| [CS:288](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L288) | InitSpread | 288 | SetSpreadColumn(siMain) |
| [CS:336](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L336) | InitSpreadDateColumn | 336 | AddNumColumn 날짜 컬럼, 폭 70 |
| [CS:340](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L340) | InitSpreadDateColumn | 340 | SAT 파랑, SUN 빨강 |
| [CS:347](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L347) | InitSpreadDateColumn | 347, 353, 363, 374, 376 | ColumnHeaderSpan 대분류, 소분류 |
| [CS:430](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L430) | EditButton | 430 | GetSheetInfo(spdMain.Name, ActiveSheetIndex) |
| [CS:488](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L488) | cboBucketType_SelectedIndexChanged | 488, 493 | SetSpreadColumn |
| [CS:509](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L509) | chkSum_CheckedChanged | 509, 514 | SetSpreadColumn |
| [CS:522](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L522) | SetSpreadColumn | 522 | chkSum.Checked = true |
| [CS:530](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L530) | SetSpreadColumn | 530~562 | Bucket별 D_, W_, M_ 컬럼 Visible |
| [CS:754](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L754) | FindData_Main | 754 | 조회 결과 행 있을 때 SetSpreadColumn |
| [DS:755](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.Designer.cs#L755) | InitializeComponent | 755~758 | ColumnHeaderDefaultEnhanced 정렬, NoteIndicatorColor Red |

## 4. 조회조건, 저장 데이터

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:178](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L178) | DefineProperty | 178 | chkSum.Checked = false |
| [CS:594](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L594) | RefreshPlantSiteByDivision | 594 | GetCheckedListValue |
| [CS:603](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L603) | RefreshBuilding | 603 | GetCheckedListValue |
| [CS:617](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L617) | RefreshLine | 617, 618, 619, 624 | GetCheckedListValue |
| [CS:685](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L685) | FindData_Main | 685, 686 | GetCheckedListValue 조회조건 |
| [CS:843](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L843) | SaveData_Main | 843~874 | 저장 파라미터 dr 설정 |
| [CS:906](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L906) | SaveData_Main | 906, 907 | 첫 행, 마지막 행 p_loc_flag |
| [CS:921](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L921) | SaveData_Main | 921 | row["A"] |
| [CS:932](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L932) | SaveData_Main | 932 | GetChanges (ROW_ID) |
| [CS:1210](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L1210) | CboDayWeek_SelectedIndexChanged | 1210, 1213, 1216 | txtInpuValue Enabled, Text |
| [CS:1368](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L1368) | GetDayOfWeek | 1368, 1369 | COLUMN_NAME, DAY_CODE |
| [CS:1470](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0019_WorkingTime/SCP0019_WorkingTime.cs#L1470) | SetChangedPeriod | 1470, 1471 | FROM_VALUE, TO_VALUE |
