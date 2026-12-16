# SCP0024 Oracle 전환 정리

## 1. 호출 SP 인벤토리

| SP | 호출 경로 | 현행 여부 | 참조 테이블 | EXEC 체인 | 난이도 |
|---|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:765 | 현행 | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 하 |
| SCP0024_GET_PRODUCTION_PLAN_FIX | FindData_Main:876 | 현행 | SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_CALENDAR_M | 없음 | 상 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:1151 | 현행 | SCM_SYS_CALENDAR_M | 없음 | 하 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GetLastRange:1177 | 현행 | SCM_MST_DIVISION | 없음 | 하 |
| SCM0001_GET_SCP_DAY_PERIOD | GetDayRange:1190 | 현행 | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 중 |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SaveData_FixInfo_U:1494 (procedure=SaveProductionPlanFix) | 현행 | 아래 1-1 | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET | 상 |
| PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:1553 | 현행 | SCM_SYS_LOG_BATCH (I) | 없음 | 하 |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX | SaveData:1012, SaveData_FixInfo:1684 | 진입점 미연결 | SCP_ANL_PRODUCTION_PLAN_FIX (S/I/U/D), SCM_SYS_LOG_BATCH (I), SCP_ANL_PRODUCTION_PLAN_FIX_H (I) | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST | 중 |

난이도 근거
- 상: SCP0024_GET_PRODUCTION_PLAN_FIX 는 임시 테이블 #TBLDYNAMICPIVOT_SCP0024, STRING_SPLIT, 동적 SQL(DYNAMIC@) 사용함.
- 상: SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET 은 임시 테이블 4개, 함수 2개, 별칭 UPDATE 4건(X, B, A, #TBLDYNAMIC_SCP0013FIX), 별칭 DELETE 1건, 이력 SP 1개 사용함.
- 중: SCM0001_GET_SCP_DAY_PERIOD 는 함수 FN_MULTY_TIME, FN_WEEKOFDAY_DATE 와 CTE_DATE 사용함.
- 중: SCP0024_SAVE_PRODUCTION_PLAN_FIX 는 배열 분리 함수 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 과 이력 SP 사용함.

### 1-1. SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET 참조 객체

| 구분 | 객체 |
|---|---|
| 임시 테이블 | #TBLDYNAMIC_SCP0013FIX (CREATE, INSERT, SELECT, UPDATE), #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO |
| 함수 | FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP |
| SELECT | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE |
| INSERT | SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_FIX_H |
| UPDATE (별칭) | X, B, A |
| DELETE (별칭) | A |
| EXEC | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET |

- 임시 테이블 이름 #TBLDYNAMIC_SCP0013FIX 가 SCP0013 이름을 씀. SCP0013 저장 로직과 공유 여부 확인 필요.

## 2. 공통코드 분기

| 호출 | code | 처리 SP | 테이블 | 현행 여부 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList (<field:dtElectrodeType>:291) | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 진입점 미연결 |

- LOOKUP 마스터 코드값(전극 유형 그룹 코드)은 Fact Pack 에 없음. 확인 필요.

## 3. FoxQuery 미등록, 직접 호출 SP

| 대상 | 내용 |
|---|---|
| FoxQuery 미등록 SP | 0건. FoxQuery 호출 8개 엔드포인트 MATCH |
| 비즈 서비스 경유 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]. 키 SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix 가 SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET 에 매칭됨. 화면 DataTable 을 테이블 파라미터로 넘김 (_innerRunProcedureCustomTable) |
| SP 내부 EXEC 전용 | PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET |

## 4. Oracle 전환 시 확인 포인트

| No | SP | 확인 포인트 |
|---:|---|---|
| 1 | SCP0024_GET_PRODUCTION_PLAN_FIX | STRING_SPLIT 사용. 프로젝트 금지 키워드임. Oracle 분리 방식으로 바꿔야 함 |
| 2 | SCP0024_GET_PRODUCTION_PLAN_FIX | 날짜 컬럼 동적 피벗. W52, 일별 기간에서 컬럼 수가 Oracle 1000 한도(ORA-01792)를 넘는지 미측정. pivot_col_limit.py 점검 대상 |
| 3 | SCP0024_GET_PRODUCTION_PLAN_FIX | 결과 컬럼 이름 접두어 D_, W_, M_, "B_" 포함 규칙을 화면 SetSpreadColumn, InitSpreadDateColumn 이 씀. 컬럼 이름 그대로 유지 필요 |
| 4 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | 입력이 테이블 파라미터(DataTable 13컬럼). Oracle 은 GTT 적재 또는 배열 파라미터 방식 결정 필요 |
| 5 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | UPDATE, DELETE 대상이 별칭으로 추출됨. UPDATE 별칭 FROM 조인 구문 여부 원문 확인 필요. 해당하면 MERGE 로 바꿈 |
| 6 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | 결과 셋 컬럼 result_code, result_cnt, err_message 를 화면이 읽음. 반환 형식 유지 필요 |
| 7 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, PR_SCM_SYS_LOG_BATCH | SP 내부와 화면(1553)이 각각 SCM_SYS_LOG_BATCH 에 INSERT 함. 로그 행 수 AS-IS 대조 필요 |
| 8 | SCM0001_GET_SCP_DAY_PERIOD | CTE_DATE 재귀 여부, FN_MULTY_TIME, FN_WEEKOFDAY_DATE Oracle 존재 여부 확인 필요 |
| 9 | SCP0024_SAVE_PRODUCTION_PLAN_FIX | 진입점 미연결. 전환 대상 포함 여부 확인 필요 |
| 10 | 전체 | 사내 ZIOUI1 Oracle 에 이미 전환된 객체 여부는 이번 Fact Pack 범위 밖. 미확인 |
