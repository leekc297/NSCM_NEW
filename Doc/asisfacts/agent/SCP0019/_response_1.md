=== FILE: analysis.md ===
# SCP0019 Working Time AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0019 |
| 화면명 | Working Time (Designer.cs:854 `this.Text`) |
| 도메인 | SCP |
| 클래스 | SCP0019_WorkingTime |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.csproj |
| 메뉴 메타 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 13행, TB_FX_Favorite 13행, TB_FX_SearchCondition 152행 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs | 1529 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs | 927 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\Properties\AssemblyInfo.cs | 37 |
| shared | Fact Pack 에 없음. 프레임워크 메서드 SpreadInfo.GetSpdTitle, SpreadInfo.SetSheetHeaderColumn, CString.GetCheckedListValue, FPExtensions.GetChanges 호출만 있음 | - |
| legacy | 없음 | - |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load > InitControls > GetBucketType | 574 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH | DM0003_GET_BUCKET_TYPE_CODE |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 1494 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| button:FindButton | FindButton > FindData_Main | 713 | `SCP.SCP0019_GET_WORKING_TIME` | MATCH | SCP0019_GET_WORKING_TIME |
| button:FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | 1494 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| button:SaveButton | SaveButton > SaveData_Main | 929 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` | MATCH | SCP0019_SAVE_WORKING_TIME_ROW |
| button:SaveButton | SaveButton > SaveData_Main | 930 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` | MATCH | SCP0019_SAVE_WORKING_TIME_ROW |
| button:SaveButton | SaveButton > SaveData_Main | 931 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` | MATCH | SCP0019_SAVE_WORKING_TIME_ROW |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main | 713 | `SCP.SCP0019_GET_WORKING_TIME` | MATCH | SCP0019_GET_WORKING_TIME |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread > GetSpdTitle | 1494 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| 진입점 미연결 | GetDivision | 1456 | `SCM.SCM0001_GET_DIVISION` | MATCH | SCM0001_GET_DIVISION |
| 진입점 미연결 | SetChangedPeriod | 1464 | `biz:CommonData.CommonDataList` [code=PERIOD_{p:value}] | BIZ_MATCH | 없음 |
| 진입점 미연결 | <field:dtDayWeek> | 59 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 없음 |

- 저장 후 FindData_Main 재조회함 (SaveButton > SaveData_Main > FindData_Main)
- 조회마다 InitSpread 가 GetSpdTitle 을 다시 불러 날짜 컬럼을 다시 만듦
- 진입점 미연결 3건은 정적 파서가 호출 경로를 찾지 못한 건임. 실제 호출 시점 확인 필요

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 (EXEC 전이 포함) |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList (코드분기) | SELECT SCM_ADM_LOOKUP_MASTER, SELECT SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value}] | BIZ_MATCH | 1 | 확인 필요 | 확인 필요 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH | 1 | DM0003_GET_BUCKET_TYPE_CODE | SELECT SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCM.SCM0001_GET_DIVISION` | MATCH | 1 | SCM0001_GET_DIVISION | SELECT SCM_MST_DIVISION |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SELECT SCM_SYS_CALENDAR_M |
| `SCP.SCP0019_GET_WORKING_TIME` | MATCH | 1 | SCP0019_GET_WORKING_TIME | INSERT #TBLDYNAMICPIVOT_SCP0019, SELECT SCP_MST_WORKING_TIME, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCM_MST_LINE_OSP, SCP_MST_WORKING_TIME_DEFAULT, REF STRING_SPLIT, 동적 SQL |
| `SCP.SCP0019_SAVE_WORKING_TIME_ROW` | MATCH | 3 | SCP0019_SAVE_WORKING_TIME_ROW | EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC PR_SCP_MST_WORKING_TIME_HIST, MERGE/DELETE SCP_MST_WORKING_TIME, MERGE/DELETE SCP_MST_WORKING_TIME_DEFAULT, INSERT SCM_SYS_LOG_BATCH, INSERT SCP_MST_WORKING_TIME_H |

### 3-1. 저장 파라미터 (SaveData_Main:843~874)

| 줄 | 컬럼 |
|---|---|
| 843~854 | A, p_active_flag, p_division_id, p_plant_site_id, p_factory_id, p_operation_id, p_line_id, p_created_by, p_last_updated_by, p_loc_flag |
| 861~864 | p_yyyymmdd, p_working_time, p_is_save_defalut, p_working_time_default |
| 869~872 | p_yyyymmdd, p_working_time, p_is_save_defalut, p_working_time_default |
| 874 | debug_mode |
| 906 | dsInput.Tables[0].Rows[0]["p_loc_flag"] 설정 |
| 907 | dsInput.Tables[0].Rows[nRowCnt - 1]["p_loc_flag"] 설정 |
| 921 | row["A"] 읽음 |
| 932 | FPExtensions.GetChanges 가 ROW_ID 읽음 |

- 파라미터명 `p_is_save_defalut` 는 원문 철자임
- 861~864 블록과 869~872 블록의 분기 조건은 Fact Pack 에 없음. 확인 필요

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 확인된 동작 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:155 | InitControls > GetBucketType, CreateSpread > InitSpread 호출함 |
| spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:381 | 확인 필요 |
| spdMain | TopChange | `SpdMain_TopChange` | InitEvent:382 | 확인 필요 |
| cboBucketType | SelectedIndexChanged | `cboBucketType_SelectedIndexChanged` | InitEvent:383 | SetSpreadColumn 호출함 (488, 493) |
| chkSum | CheckedChanged | `chkSum_CheckedChanged` | InitEvent:384 | SetSpreadColumn 호출함 (509, 514) |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:387 | 확인 필요. RefreshPlantSiteByDivision(594) 연결 여부 미확인 |
| clbPlantSite | SelectedIndexChanged | `ClbPlantSite_SelectedIndexChanged` | InitEvent:388 | 확인 필요. RefreshBuilding(603) 연결 여부 미확인 |
| clbBuilding | SelectedIndexChanged | `ClbBuilding_SelectedIndexChanged` | InitEvent:389 | 확인 필요. RefreshLine(617~624) 연결 여부 미확인 |
| clbOperation | SelectedIndexChanged | `ClbOperation_SelectedIndexChanged` | InitEvent:390 | 확인 필요. RefreshLine 연결 여부 미확인 |
| cboDayWeek | SelectedIndexChanged | `CboDayWeek_SelectedIndexChanged` | InitEvent:392 | txtInpuValue.Enabled false(1210) 또는 true(1213), txtInpuValue.Text "" (1216) |
| btnInput | Click | `BtnInput_Click` | InitEvent:394 | 확인 필요 |

## 5. Grid 구성

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 단계 | 위치 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:229 | AddSheet "Working Time", 헤더 3행, 1, 35 인자 |
| 고정 컬럼 | InitSpread:283 | SetSheetHeaderColumn(siMain, 3). SCM_MST_SHEET_COLUMNS 14행 읽음 |
| 날짜 컬럼 | InitSpread:286 → InitSpreadDateColumn:336 | GetSpdTitle(SCP0009_GET_SHEET_CALENDAR_3SPAN) 결과 행마다 AddNumColumn. 헤더 COLUMN_LABEL_NAME, 필드 COLUMN_NAME, 폭 70. OSP_YN 컬럼 다음부터 추가함 |
| 날짜 헤더 병합 | InitSpreadDateColumn:347~376 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 으로 ColumnHeaderSpan, 높이 20, 가운데 정렬 |
| 주말 색 | InitSpreadDateColumn:340 | DAY_CODE SAT 파랑, SUN 빨강 |
| 표시 전환 | InitSpread:288, FindData_Main:754 → SetSpreadColumn | Bucket 값과 Sum 체크로 D_, W_, M_ 접두 컬럼 표시 전환 |

### 5-1. Bucket별 표시 전환 (SetSpreadColumn)

| Bucket | D_ 컬럼 | W_ 컬럼 | M_ 컬럼 | 근거 줄 |
|---|---|---|---|---|
| DAILY | 표시 | 530 표시 후 535 chkSum.Checked 로 다시 설정 | chkSum.Checked | 530, 535 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 542, 546, 551 |
| MONTHLY | 숨김 | 숨김 | 표시 | 558, 562 |

- DAILY 에서 W_ 조건이 530, 535 두 if 에 걸림. 파서 분기 경로상 별도 if 임. 최종값 원문 확인 필요
- chkSum: Designer 434 Visible false, DefineProperty:178 Checked false, SetSpreadColumn:522 Checked true. 522 실행 조건 확인 필요

### 5-2. division별 차이

| 시트 | 메타 행 | 표시 | 숨김 | division 14개 (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) |
|---|---:|---:|---:|---|
| Working Time | 14 | 10 | 4 | 14개 division 10열 동일 |

- 숨김 컬럼: DIVISION_NAME, FACTORY_ID, OPERATION_ID, PLANT_SITE_ID
- 코드에서 division 값을 비교하는 Grid 분기 0건
- 날짜 컬럼 수는 기간과 Bucket 에 따라 바뀜. 메타 표에 포함되지 않음

## 6. 주석 처리된 호출

| 줄 | 값 |
|---:|---|
| 1509 | SCP.GET_DATE_RANGE_1MONTH (주석 처리됨) |
| 1510 | SCP.SCM0001_GET_SCP_PERIOD (주석 처리됨) |

## 7. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetDivision(1456) 호출 시점. cboDivision 목록 출처 | flow.csv 진입점 미연결 |
| 2 | SetChangedPeriod(1464) 호출 시점. PERIOD_{p:value} 코드값과 FROM_VALUE, TO_VALUE 사용처 | flow.csv 진입점 미연결, meta_reads 1470~1471 |
| 3 | dtDayWeek 필드(59) LookupCommon 코드값. cboDayWeek 목록 연결 여부 | endpoints.csv 59 |
| 4 | Plant Site, Building, Operation, Line 목록을 채우는 엔드포인트 | Fact Pack 에 해당 엔드포인트 없음 |
| 5 | SpdMain_CellDoubleClick, SpdMain_TopChange, BtnInput_Click 동작 | 핸들러 본문 사실 없음 |
| 6 | SaveData_Main 929, 930, 931 세 호출 지점의 분기 조건 | endpoints.csv |
| 7 | InitSpreadDateColumn 에서 sColumnName.IndexOf("B_") > 0 인 컬럼 처리 | grid_code.csv 336 else 분기만 있음 |
| 8 | EditButton(430) 버튼 활성 여부와 동작 | grid_code.csv 430 GetSheetInfo 만 있음 |
| 9 | usrButton1(75x23) 배치 위치, Text | props.csv Text 없음, 부모 없음 |

=== FILE: source_links.md ===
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

=== FILE: web_components.md ===
# SCP0019 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | 초기 상태 | TO-BE 후보 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 196x20 | 필수 표시(*) | ComboBox (단일 선택) |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 필수 표시(*) | 기간 선택 (From~To) |
| clbPlantSite | UsrCheckedList | Plant Site | 159x21 | - | MultiSelect |
| clbBuilding | UsrCheckedList | Building | 100x21 | Visible false | MultiSelect (숨김) |
| clbOperation | UsrCheckedList | Operation | 247x21 | - | MultiSelect |
| clbLine | UsrCheckedList | Line | 220x21 | - | MultiSelect |
| cboBucketType | UsrCombo | Bucket | 235x20 | - | ComboBox |
| chkSum | UsrCheckBox | Sum | 192x20 | Visible false, Checked false | CheckBox (숨김) |
| cboDayWeek | UsrCombo | Day of the week | 149x20 | - | ComboBox |
| txtInpuValue | TextBox | Input Value | 178x20 | CboDayWeek 변경 시 Enabled 전환 | InputNumber 후보. 입력 형식 확인 필요 |
| btnInput | UsrButton | Input | 77x20 | - | Button |
| usrButton1 | UsrButton | Text 없음 | 75x23 | 부모 없음 | 확인 필요 |
| spdMain | FpSpread | - | 1192x553 | Dock Fill | Wijmo FlexGrid |
| usrConditionPanel1 | UsrConditionPanel | - | 1192x96 | Dock Top, HidePanel | 조회조건 영역 |

## 2. 화면 배치

- SplitContainer 없음
- usrConditionPanel1 Dock Top 높이 96, spdMain Dock Fill 높이 553
- 상/하 비율 96 : 553 (14.8% : 85.2%)
- 조회조건 영역 안 usrLayoutControl2(1192x96) 가 컨트롤 11개 배치함

## 3. 시트별 Grid 컬럼

### 3-1. Working Time (메타 SCM_MST_SHEET_COLUMNS, 연결 규칙 META+코드연결)

| 순서 | 컬럼 | 라벨 | 출처 | 표시 (14개 division 공통) |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Division | META | 표시 |
| 2 | DIVISION_NAME | Division | META | 숨김 |
| 3 | PLANT_SITE_ID | PLANT_SITE_ID | META | 숨김 |
| 4 | PLANT_SITE_NAME | Plant Site | META | 표시 |
| 5 | FACTORY_ID | FACTORY_ID | META | 숨김 |
| 6 | FACTORY_NAME | Building | META | 표시 |
| 7 | OPERATION_ID | OPERATION_ID | META | 숨김 |
| 8 | OPERATION_NAME | Operation | META | 표시 |
| 9 | LINE_ID | Line Code | META | 표시 |
| 10 | LINE_NAME | Line | META | 표시 |
| 11 | MEASURE | Measure | META | 표시 |
| 12 | WORKING_TIME_DEFAULT | Working Time Default | META | 표시 |
| 13 | LAST_INPUT_DATE | Last Input Date | META | 표시 |
| 14 | OSP_YN | OSP_YN | META | 표시 |
| 15~ | COLUMN_NAME (SCP0009_GET_SHEET_CALENDAR_3SPAN 결과) | COLUMN_LABEL_NAME | DB루프 | Bucket, Sum 기준 표시 전환 |

- 순서 1~14 는 grid_effective.csv 행 순서와 다름. 메타 SORT_ORDER_NO 값 확인 필요
- 날짜 컬럼은 OSP_YN 다음부터 추가함 (InitSpread:286)
- 날짜 컬럼: 숫자형, 폭 70, SAT 글자 파랑, SUN 글자 빨강
- 컬럼 헤더 3행. 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합
- 헤더 셀 NoteIndicatorColor Red, 정렬 General (Designer.cs:755~758)

### 3-2. 날짜 컬럼 표시 규칙 (SetSpreadColumn)

| Bucket | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | Sum 체크 값 (530 표시 후 535 재설정, 원문 확인 필요) | Sum 체크 값 |
| WEEKLY | 숨김 | 표시 | Sum 체크 값 |
| MONTHLY | 숨김 | 숨김 | 표시 |

### 3-3. division별 표시 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Working Time | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |

- division 분기 코드 0건. 차이 없음

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Working Time | META+코드연결 | CreateSpread:229 AddSheet, InitSpread:248 SheetName 비교 후 SetSheetHeaderColumn:283 |

- 시트 1개. 마스터-디테일 연결 없음

=== FILE: oracle_migration.md ===
# SCP0019 Oracle 전환 대상

## 1. 호출 SP 인벤토리

| SP | 엔드포인트 | 호출 지점 | 참조 테이블 | EXEC 체인 | 난이도 |
|---|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | DM.DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:574 | SCM_ADM_LOOKUP_MASTER_DETAIL (SELECT) | 없음 | 하. SELECT 1개 테이블 |
| SCM0001_GET_DIVISION | SCM.SCM0001_GET_DIVISION | GetDivision:1456 | SCM_MST_DIVISION (SELECT) | 없음 | 하. SELECT 1개 테이블 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:1494 | SCM_SYS_CALENDAR_M (SELECT) | 없음 | 하. SELECT 1개 테이블 |
| SCP0019_GET_WORKING_TIME | SCP.SCP0019_GET_WORKING_TIME | FindData_Main:713 | SCP_MST_WORKING_TIME, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCM_MST_LINE_OSP, SCP_MST_WORKING_TIME_DEFAULT (SELECT), #TBLDYNAMICPIVOT_SCP0019 (INSERT) | 없음 | 상. 임시 테이블, STRING_SPLIT, 동적 SQL 피벗 |
| SCP0019_SAVE_WORKING_TIME_ROW | SCP.SCP0019_SAVE_WORKING_TIME_ROW | SaveData_Main:929, 930, 931 | SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT (MERGE, DELETE), SCM_SYS_LOG_BATCH, SCP_MST_WORKING_TIME_H (INSERT) | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_MST_WORKING_TIME_HIST | 중. MERGE 2개 테이블, 하위 SP 2개 |

## 2. 공통코드 분기

| 엔드포인트 | code | 처리 객체 | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList | PERIOD_{p:value} | 확인 필요 | 확인 필요. 결과 컬럼 FROM_VALUE, TO_VALUE 읽음 (SetChangedPeriod:1470~1471) |

## 3. FoxQuery 미등록, 직접호출 SP

- 미등록 0건. 활성 엔드포인트 5개 MATCH
- 직접호출 SP 0건
- 주석 처리됨 2건: SCP.GET_DATE_RANGE_1MONTH(1509), SCP.SCM0001_GET_SCP_PERIOD(1510). 전환 대상 아님

## 4. Oracle 전환 확인 포인트

| 번호 | SP | 확인 내용 |
|---:|---|---|
| 1 | SCP0019_GET_WORKING_TIME | STRING_SPLIT 사용함. 절대 금지 ⑩ MSSQL 키워드. 체크리스트 값 분리 로직 Oracle 변환 필요 |
| 2 | SCP0019_GET_WORKING_TIME | #TBLDYNAMICPIVOT_SCP0019 임시 테이블 INSERT. GTT 또는 WITH 절 변환 필요 |
| 3 | SCP0019_GET_WORKING_TIME | 동적 SQL (DYNAMIC@SCP0019_GET_WORKING_TIME). 날짜 컬럼 피벗 문장 원문 확인 필요. 기간이 길면 Oracle 컬럼 1000개 한도(ORA-01792) 점검 필요 |
| 4 | SCP0019_GET_WORKING_TIME | 결과 컬럼명 접두 D_, W_, M_ 를 화면이 표시 전환에 씀. 변환 후 컬럼명 유지 필요 |
| 5 | SCP0019_SAVE_WORKING_TIME_ROW | MERGE, DELETE 대상 SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT. MSSQL MERGE 문법과 Oracle MERGE 문법 대조 필요 |
| 6 | SCP0019_SAVE_WORKING_TIME_ROW | p_loc_flag 를 첫 행, 마지막 행에 설정함 (SaveData_Main:906~907). 행 단위 호출의 시작, 끝 처리 원문 확인 필요 |
| 7 | SCP0019_SAVE_WORKING_TIME_ROW | 하위 SP PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_MST_WORKING_TIME_HIST 의 Oracle 존재 여부 미확인 |
| 8 | SCP0019_SAVE_WORKING_TIME_ROW | 파라미터명 p_is_save_defalut 원문 철자. 변환 시 이름 유지 여부 결정 필요 |
| 9 | SCP0009_GET_SHEET_CALENDAR_3SPAN | 결과 컬럼 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 을 화면이 읽음. 컬럼명, 순서 유지 필요 |

=== FILE: tobe_design.md ===
# SCP0019 TO-BE 설계 입력

## 1. 조회조건

| 컨트롤 | 라벨 | 필수 | 목록 출처 | 비고 |
|---|---|---|---|---|
| cboDivision | Division* | 필수 | SCM0001_GET_DIVISION 후보. GetDivision 진입점 미연결, 확인 필요 | 변경 시 CboDivision_SelectedIndexChanged |
| dCalendar | Period* | 필수 | 기본 기간 출처 확인 필요 (SetChangedPeriod PERIOD_{p:value}) | |
| clbPlantSite | Plant Site | 확인 필요 | 확인 필요 | 다중 선택 |
| clbBuilding | Building | 확인 필요 | 확인 필요 | AS-IS Visible false |
| clbOperation | Operation | 확인 필요 | 확인 필요 | 다중 선택 |
| clbLine | Line | 확인 필요 | 확인 필요 | 다중 선택 |
| cboBucketType | Bucket | 확인 필요 | DM0003_GET_BUCKET_TYPE_CODE | 값 DAILY, WEEKLY, MONTHLY 코드 비교 있음 |
| chkSum | Sum | 해당없음 | - | AS-IS Visible false, 기본 false |

### 1-1. Grid 편집 보조 컨트롤

| 컨트롤 | 라벨 | 동작 |
|---|---|---|
| cboDayWeek | Day of the week | 목록 출처 LookupCommon 후보 (dtDayWeek 필드:59). 변경 시 txtInpuValue Enabled, Text 초기화 |
| txtInpuValue | Input Value | 입력값 |
| btnInput | Input | BtnInput_Click 동작 확인 필요 |

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 로드 | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | Bucket 콤보 조회 |
| 화면 로드 | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 조회 |
| 조회 | FindButton > FindData_Main | SCP0019_GET_WORKING_TIME, SCP0009_GET_SHEET_CALENDAR_3SPAN | 메인 조회 + 날짜 헤더 조회 |
| 저장 | SaveButton > SaveData_Main | SCP0019_SAVE_WORKING_TIME_ROW (호출 지점 3곳) | 변경 행 저장 후 재조회 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 없음 | 클라이언트 컬럼 표시 전환 |
| Sum 변경 | chkSum_CheckedChanged | 없음 | 클라이언트 컬럼 표시 전환 |
| Division 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 하위 조건 재조회 후보 |
| Plant Site, Building, Operation 변경 | ClbPlantSite_SelectedIndexChanged, ClbBuilding_SelectedIndexChanged, ClbOperation_SelectedIndexChanged | 확인 필요 | 하위 조건 재조회 후보 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 확인 필요 | 확인 필요 |
| Input 버튼 | BtnInput_Click | 확인 필요 | 확인 필요 |

## 3. division별 Grid 변형

- Working Time 시트 1개. 14개 division 표시 10열, 숨김 4열 동일
- division 분기 코드 0건
- 날짜 컬럼 수는 Period, Bucket 값으로 바뀜. Bucket, Sum 표시 규칙은 web_components.md 3-2 표 적용

## 4. 권한(C/R/U/D)

- TB_FX_GroupMenuAuth 13행 있음. 그룹별 C/R/U/D 값 Fact Pack 에 없음. 확인 필요
- AS-IS 버튼 진입점 FindButton, SaveButton 확인함. EditButton(430) 메서드 있음, 활성 조건 확인 필요
- 저장 SP 가 MERGE, DELETE 둘 다 수행함. 삭제 버튼 진입점 Fact Pack 에 없음. DELETE 실행 조건 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | Division, Plant Site, Building, Operation, Line 목록 조회 엔드포인트와 연쇄 조건 |
| 2 | Period 기본값 출처 (SetChangedPeriod 진입점 미연결, PERIOD_{p:value} 코드값) |
| 3 | Day of the week, Input Value, Input 버튼의 일괄 입력 규칙 |
| 4 | 저장 호출 3곳(929, 930, 931) 분기와 p_loc_flag 값 |
| 5 | DAILY Bucket 에서 W_ 컬럼 최종 표시값 (530, 535) |
| 6 | chkSum 화면 숨김 상태에서 SetSpreadColumn:522 Checked true 실행 조건 |
| 7 | 메타 14컬럼 표시 순서 (SORT_ORDER_NO) |
| 8 | usrButton1 용도 |
| 9 | TB_FX_SearchCondition 152행 저장 조회조건의 TO-BE 반영 범위 |
