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
