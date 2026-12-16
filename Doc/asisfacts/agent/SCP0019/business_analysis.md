# SCP0019 Working Time 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0019 |
| 화면명 | Working Time (Designer.cs:854 `this.Text`) |
| 클래스 | SCP0019_WorkingTime |
| 업무 목적 | Division, Plant Site, Building, Operation, Line 단위 일자별 Working Time 조회, 저장 |
| 저장 대상 테이블 | SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT, 이력 SCP_MST_WORKING_TIME_H |
| 조회 단위 | Bucket DAILY, WEEKLY, MONTHLY (SetSpreadColumn 코드 비교값) |
| 버튼 진입점 | FindButton, SaveButton |
| 메뉴 메타 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 13행, TB_FX_Favorite 13행, TB_FX_SearchCondition 152행 |
| 범위 제외 | 주석 처리된 호출 2건(1509, 1510 줄) |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load > InitControls > GetBucketType 이 `DM.DM0003_GET_BUCKET_TYPE_CODE` 호출함. Form_Load > CreateSpread > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출함 | cboBucketType 목록 채움. Working Time 시트 생성, 고정 컬럼 14개와 날짜 컬럼 생성함 |
| S2 | 조회조건 입력 후 조회 | FindButton > FindData_Main 이 clbPlantSite 등 체크 목록 값을 GetCheckedListValue(685, 686)로 읽고 `SCP.SCP0019_GET_WORKING_TIME` 호출함. InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 다시 호출함 | 날짜 컬럼 다시 만들고 결과 행 표시함. 결과 행이 있으면(siMain.GetMaxRowIndex() > 0) SetSpreadColumn(754) 실행함 |
| S3 | Bucket 변경 | cboBucketType_SelectedIndexChanged 가 SetSpreadColumn 호출함(488, 493) | D_, W_, M_ 접두 컬럼 표시 전환함. 서버 호출 없음 |
| S4 | Sum 체크 변경 | chkSum_CheckedChanged 가 SetSpreadColumn 호출함(509, 514) | W_, M_ 컬럼 표시값 chkSum.Checked 로 바뀜. chkSum 은 Designer:434 Visible false |
| S5 | Day of the week 선택 | CboDayWeek_SelectedIndexChanged 가 txtInpuValue.Enabled false(1210) 또는 true(1213) 설정, Text "" 설정(1216) | txtInpuValue 입력 가능 여부 전환, 값 비움. 분기 조건 확인 필요 |
| S6 | Input Value 입력 후 Input 클릭 | BtnInput_Click 실행함 | 처리 내용 확인 필요 |
| S7 | 그리드 값 수정 후 저장 | SaveButton > SaveData_Main 이 FPExtensions.GetChanges(932)로 변경 행 추출 후 `SCP.SCP0019_SAVE_WORKING_TIME_ROW` 호출함(929, 930, 931) | SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT 반영 후 FindData_Main 재조회함 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
   ├ InitControls > GetBucketType ............ DM.DM0003_GET_BUCKET_TYPE_CODE
   └ CreateSpread(AddSheet "Working Time", 헤더 3행)
       └ InitSpread
           ├ SetSheetHeaderColumn(siMain, 3) .. SCM_MST_SHEET_COLUMNS 14행
           ├ GetSpdTitle ...................... SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
           ├ InitSpreadDateColumn(OSP_YN 다음 위치부터)
           └ SetSpreadColumn
[조회]
  FindButton > FindData_Main ................. SCP.SCP0019_GET_WORKING_TIME
   ├ InitSpread > GetSpdTitle ................ SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
   └ siMain.GetMaxRowIndex() > 0 이면 SetSpreadColumn(754)
[저장]
  SaveButton > SaveData_Main
   ├ 파라미터 행 구성(843~874), p_loc_flag 첫 행(906), 마지막 행(907) 설정
   ├ GetChanges(932) 변경 행 추출, row["A"](921) 읽음
   ├ SCP.SCP0019_SAVE_WORKING_TIME_ROW (929, 930, 931)
   └ FindData_Main 재조회
[진입점 미연결, 호출 시점 확인 필요]
  GetDivision(1456) .......................... SCM.SCM0001_GET_DIVISION
  SetChangedPeriod(1464) ..................... biz:CommonData.CommonDataList [code=PERIOD_{p:value}]
  <field:dtDayWeek>(59) ...................... biz:CommonData.CommonDataList [code=LookupCommon]
```

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| R1 | 필수값 | Division, Period 라벨에 `*` 표시 있음. 미입력 검증 코드는 Fact Pack 에 없음, 확인 필요 | props.csv 604 "Division*", 840 "Period*" |
| R2 | 버킷 | Bucket DAILY: 태그 D_ 또는 W_ 로 시작하는 컬럼 Visible true(530). 태그 M_ 또는 W_ 로 시작하는 컬럼 Visible chkSum.Checked(535) | grid_code.csv 530, 535 |
| R3 | 버킷 | DAILY 에서 W_ 컬럼은 530, 535 두 if 에 모두 걸림. 같은 반복 안에서 차례로 실행되면 최종값 chkSum.Checked 임. 실행 순서 원문 확인 필요 | grid_code.csv 530, 535 |
| R4 | 버킷 | Bucket WEEKLY: D_ 숨김(542), W_ 표시(546), M_ chkSum.Checked(551) | grid_code.csv 542, 546, 551 |
| R5 | 버킷 | Bucket MONTHLY: D_, W_ 숨김(558), M_ 표시(562) | grid_code.csv 558, 562 |
| R6 | Sum | chkSum 초기값 Checked false(DefineProperty:178). SetSpreadColumn:522 에서 Checked true 설정함. 522 실행 조건 확인 필요 | props.csv 178, 522 |
| R7 | 날짜 컬럼 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 숫자 컬럼 1개 추가함. 헤더 COLUMN_LABEL_NAME, 필드 COLUMN_NAME, 폭 70. sColumnName.IndexOf("B_") > 0 인 행은 else 분기 밖이라 처리 내용 확인 필요 | grid_code.csv 336 |
| R8 | 날짜 컬럼 | DAY_CODE SAT 글자 파랑, SUN 글자 빨강 | grid_code.csv 340 |
| R9 | 날짜 헤더 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 이 바뀌는 지점마다 ColumnHeaderSpan, 높이 20, 가운데 정렬 | grid_code.csv 347, 353, 363, 374, 376 |
| R10 | 조회 후 처리 | 결과 행이 있을 때(siMain.GetMaxRowIndex() > 0)만 SetSpreadColumn 실행함 | grid_code.csv 754 |
| R11 | 저장 대상 | FPExtensions.GetChanges 가 ROW_ID 로 변경 행 추출함 | Fact Pack 4-2, SaveData_Main:932 |
| R12 | 저장 파라미터 | 공통 A, p_active_flag, p_division_id, p_plant_site_id, p_factory_id, p_operation_id, p_line_id, p_created_by, p_last_updated_by, p_loc_flag(843~854). 일자 단위 p_yyyymmdd, p_working_time, p_is_save_defalut, p_working_time_default(861~864, 869~872). debug_mode(874) | meta_reads.csv |
| R13 | 저장 파라미터 | p_loc_flag 를 첫 행(906)과 마지막 행(907)에 따로 설정함. 설정값 확인 필요 | meta_reads.csv 906, 907 |
| R14 | 저장 분기 | 861~864 블록과 869~872 블록 분기 조건, 929·930·931 세 호출 분기 조건 Fact Pack 에 없음, 확인 필요 | endpoints.csv |
| R15 | 저장 후 | 저장 뒤 FindData_Main 재조회함 | flow.csv SaveButton > SaveData_Main > FindData_Main |
| R16 | 저장 SP | SCP0019_SAVE_WORKING_TIME_ROW 가 MERGE, DELETE 둘 다 수행함. DELETE 실행 조건 확인 필요 | endpoints.csv objects |
| R17 | 이력 | 저장 SP 가 PR_SCP_MST_WORKING_TIME_HIST 호출, SCP_MST_WORKING_TIME_H INSERT 함 | endpoints.csv objects |

- 파라미터명 `p_is_save_defalut` 는 원문 철자임

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList (코드분기, DB 보강) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | <field:dtDayWeek>:59 |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value}] | 확인 필요 | 확인 필요. 결과 FROM_VALUE, TO_VALUE 읽음(1470, 1471) | 없음 | SetChangedPeriod:1464 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType:574 |
| `SCM.SCM0001_GET_DIVISION` | SCM0001_GET_DIVISION | SCM_MST_DIVISION | 없음 | GetDivision:1456 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | GetSpdTitle:1494 |
| `SCP.SCP0019_GET_WORKING_TIME` | SCP0019_GET_WORKING_TIME | SCP_MST_WORKING_TIME, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCM_MST_LINE_OSP, SCP_MST_WORKING_TIME_DEFAULT | #TBLDYNAMICPIVOT_SCP0019 (임시 테이블). STRING_SPLIT 사용, 동적 SQL 있음 | FindData_Main:713 |
| `SCP.SCP0019_SAVE_WORKING_TIME_ROW` | SCP0019_SAVE_WORKING_TIME_ROW (EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_MST_WORKING_TIME_HIST) | 확인 필요 | MERGE/DELETE SCP_MST_WORKING_TIME, MERGE/DELETE SCP_MST_WORKING_TIME_DEFAULT, INSERT SCM_SYS_LOG_BATCH, INSERT SCP_MST_WORKING_TIME_H | SaveData_Main:929, 930, 931 |

- 참조 객체는 EXEC 전이 포함 목록임. 객체마다 어느 SP 가 쓰는지 구분 안 됨, 확인 필요
- 화면설계서 §5 액션 명세, 단위테스트 근거 열이 같은 엔드포인트 이름을 씀

## 6. Division·권한별 변형

| 구분 | 내용 |
|---|---|
| Grid 메타 | SCM_MST_SHEET_COLUMNS 14행. division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 10열, 숨김 4열 동일 |
| 숨김 컬럼 | DIVISION_NAME, FACTORY_ID, OPERATION_ID, PLANT_SITE_ID |
| 코드 분기 | division 값을 비교하는 분기 0건 |
| 권한 | TB_FX_GroupMenuAuth 13행 있음. 그룹별 C/R/U/D 값 Fact Pack 에 없음, 확인 필요 |
| 저장 조회조건 | TB_FX_SearchCondition 152행. TO-BE 반영 범위 확인 필요 |

## 7. 외부 인터페이스

- 저장 SP 가 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 호출, SCM_SYS_LOG_BATCH INSERT 함. 배치 로그 기록임
- 화면 밖 시스템 연계는 Fact Pack 에 없음

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetDivision(1456) 호출 시점, cboDivision 목록 출처 | flow.csv 진입점 미연결 |
| 2 | SetChangedPeriod(1464) 호출 시점, PERIOD_{p:value} 코드값, FROM_VALUE·TO_VALUE 를 dCalendar 기본값으로 쓰는지 여부 | flow.csv, meta_reads.csv 1470, 1471 |
| 3 | dtDayWeek(59) LookupCommon 코드값, cboDayWeek 목록 연결 여부 | endpoints.csv 59 |
| 4 | clbPlantSite, clbBuilding, clbOperation, clbLine 목록 조회 엔드포인트. RefreshPlantSiteByDivision(594), RefreshBuilding(603), RefreshLine(617~624)과 이벤트 연결 | Fact Pack 4-2 |
| 5 | SpdMain_CellDoubleClick, SpdMain_TopChange, BtnInput_Click 처리 내용 | 핸들러 본문 사실 없음 |
| 6 | 저장 호출 929, 930, 931 분기 조건, p_loc_flag 값 | endpoints.csv, meta_reads.csv |
| 7 | 저장 SP DELETE 실행 조건 | endpoints.csv objects |
| 8 | DAILY Bucket W_ 컬럼 최종 표시값 | grid_code.csv 530, 535 |
| 9 | SetSpreadColumn:522 chkSum.Checked true 실행 조건 | props.csv 522 |
| 10 | EditButton(430) 활성 여부, 동작 | grid_code.csv 430 |
| 11 | 주석 처리된 호출 SCP.GET_DATE_RANGE_1MONTH(1509), SCP.SCM0001_GET_SCP_PERIOD(1510)는 현행 기능 아님. 분석 범위에서 제외함 | commented_calls.csv |
