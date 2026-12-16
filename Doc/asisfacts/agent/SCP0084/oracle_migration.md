# SCP0084 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 엔드포인트 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|
| SCP0084_GET_LONG_TERM_STOCK | SCP.SCP0084_GET_LONG_TERM_STOCK | SELECT 13개: W_CELL_CF_BOM, SCP_ANL_LONG_TERM_STOCK, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, W_CELL_CF, SCP_MST_PIC_INFO, SCP_MST_NO_USE_3M, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN | 없음 |
| SCP0084_GET_MONTH_RANGE | SCP.SCP0084_GET_MONTH_RANGE | SELECT SCP_ANL_LONG_TERM_STOCK | 없음 |
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo | UPDATE A, SELECT SCP_ANL_LONG_TERM_STOCK, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH | 없음 |

## 2. 공통코드 분기

- 코드값 분기(code=X → 테이블) 사실 없음
- SCP0084_GET_LONG_TERM_STOCK 이 SCM_ADM_LOOKUP_MASTER_DETAIL 을 SELECT 함. 사용 LOOKUP 코드 미확인
- InitControls:155~164 콤보 3개 CODE, NAME 원천 미확인

## 3. FoxQuery 미등록, 직접호출 SP

- FoxQuery 미등록 0건. SCP. 엔드포인트 3개 MATCH
- 저장은 FoxQuery 대신 biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo] 로 호출함
- 호출 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable
- 해석 SP: SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET. 이름 접미사 ROW_DATASET 와 CustomTable 호출 방식으로 행 단위 테이블 파라미터 입력임. 파라미터 형식 확인 필요

## 4. Oracle 전환 확인 포인트

| 대상 | 내용 |
|---|---|
| SCP0084_GET_LONG_TERM_STOCK | STRING_SPLIT 참조 1건. 다중 선택 조건(Division, Plant, Long Term Type) 분리로 사용 여부 확인 필요. Oracle 대체 구문 필요 |
| SCP0084_GET_LONG_TERM_STOCK | SELECT 테이블 13개. _SN, W_CELL_CF, W_CELL_CF_BOM 객체가 테이블인지 뷰인지 미확인 |
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | UPDATE A 별칭 사용. UPDATE ... FROM 조인 문법이면 MERGE 또는 상관 서브쿼리로 바꿈. 원문 확인 필요 |
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | 입력 10개(YYYYMM, PLANT_ID, DIVISION_ID, ITEM_ID, CHARG, DEVALUATION_AGE, MEMO, USER_ID, PROGRAM_ID, DEBUG_MODE). 행 단위 호출 구조로 바꿀지 결정 필요 |
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | 결과 컬럼 result_code, err_code, err_message 반환 형식 유지 필요 |
| PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 저장 SP 안 로그 호출. 트랜잭션 분리 방식 Oracle 대응(자율 트랜잭션 여부) 확인 필요 |
| SCP0084_GET_MONTH_RANGE | 결과 MAX_YYYYMM, MIN_YYYYMM 2컬럼 |
| PR_SCM_SYS_LOG_BATCH | 공통 로그 SP. 화면 전용 변환 대상 아님 |

## 5. 난이도 근거

- 조회 SP 1개가 테이블 13개를 읽고 STRING_SPLIT 를 씀
- 저장 SP 1개가 UPDATE 별칭 문법과 로그 EXEC 체인 1단계를 가짐
- 나머지 SP 2개는 단일 테이블 SELECT, INSERT 임
