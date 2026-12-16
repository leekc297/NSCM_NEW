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
