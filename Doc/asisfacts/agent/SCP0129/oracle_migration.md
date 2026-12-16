# SCP0129 Oracle 전환 대상

## 1. 호출 SP 인벤토리

| SP | FoxQuery 키 | 호출 위치 | EXEC 체인 | 참조 테이블 | 참조 함수 |
|---|---|---|---|---|---|
| SCP0128_GET_SEARCH_INFO | SCP.SCP0128_GET_SEARCH_INFO | GetSearchInfo:206 | 없음 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM (SELECT 6개) | STRING_SPLIT |
| SCP0129_GET_DEMAND_EXCEPTION | SCP.SCP0129_GET_DEMAND_EXCEPTION | FindData_Main:440 | 없음 | SCP_OPMZ_DEMAND_EXCEPTION (SELECT) | STRING_SPLIT |
| SCP0129_SAVE_DEMAND_EXCEPTION | SCP.SCP0129_SAVE_DEMAND_EXCEPTION | SaveData:759 | PR_SCM_SYS_LOG_BATCH | SCP_OPMZ_DEMAND_EXCEPTION (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- SCP0128_GET_SEARCH_INFO 는 화면 SCP0128 과 같이 쓰는 SP 임. 전환은 SCP0128 과 한 번에 진행해야 함.
- 3건 FoxQuery 상태 MATCH.

## 2. 공통코드 분기

| 호출 | 경로 | 대상 |
|---|---|---|
| biz:CommonData.YesOrNo | UsrComboBox.DataBind[Type.YesOrNo] > Data.Common > Data.CallBizData | biz 계층 고정 Y/N. 조회 테이블 확인 필요 |

code=X 형태 공통코드 조회 없음.

## 3. FoxQuery 미등록, 직접 호출 SP

- 미등록 0건, 직접 호출 0건, 주석 처리된 호출 0건.

## 4. Oracle 전환 확인 포인트

| No | 대상 | 확인 내용 |
|---:|---|---|
| 1 | SCP0128_GET_SEARCH_INFO, SCP0129_GET_DEMAND_EXCEPTION | MSSQL 함수 STRING_SPLIT 사용. Oracle 분할 방식으로 바꿔야 함 (절대 금지 ⑩) |
| 2 | SCP0129_SAVE_DEMAND_EXCEPTION | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 함수의 Oracle 존재 여부 확인 필요 |
| 3 | SCP0129_SAVE_DEMAND_EXCEPTION | 한 SP 에서 SCP_OPMZ_DEMAND_EXCEPTION 에 INSERT, UPDATE, DELETE 처리. 행 상태 구분 파라미터 확인 필요 |
| 4 | SCP0129_SAVE_DEMAND_EXCEPTION | Grid 컬럼 PRE_KEY_VALUES 가 키 변경 UPDATE 조건으로 쓰이는지 SP 본문 확인 필요 |
| 5 | PR_SCM_SYS_LOG_BATCH | 저장 SP 안에서 SCM_SYS_LOG_BATCH 로그 INSERT. Oracle 공통 로그 SP 유무 확인 필요 |
| 6 | SCP0128_GET_SEARCH_INFO | 6개 테이블 참조. 반환 결과셋 개수와 화면 사용 결과셋 확인 필요 |
| 7 | 3개 SP | 파라미터 목록, 결과셋 컬럼 Fact Pack 에 없음. 확인 필요 |
| 8 | SCM_ADM_DB_SCRIPT_BACKUP | 화면ID 포함 28행. 내용 확인 필요 |

## 5. 난이도 근거

| SP | 참조 테이블 수 | DML | MSSQL 함수 | 하위 EXEC |
|---|---:|---|---|---:|
| SCP0128_GET_SEARCH_INFO | 6 | SELECT | STRING_SPLIT | 0 |
| SCP0129_GET_DEMAND_EXCEPTION | 1 | SELECT | STRING_SPLIT | 0 |
| SCP0129_SAVE_DEMAND_EXCEPTION | 2 | SELECT, INSERT, UPDATE, DELETE | 없음 (배열 함수 2개 별도) | 1 |

난이도 등급은 SP 본문 줄수, 동적 SQL 여부가 Fact Pack 에 없어 매기지 않음.
