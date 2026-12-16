# SCP0053 Oracle 전환

## 1. 호출 SP 인벤토리
| SP | FoxQuery 키 | 상태 | EXEC 체인 | 참조 테이블 | 임시 테이블 | 함수 |
|---|---|---|---|---|---|---|
| SCP0053_GET_SCP_BOM | SCP.SCP0053_GET_SCP_BOM | MATCH | 없음 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_BOM_SN, SCM_MST_ALTER_BOM_MODEL, SCM_MST_BOM_ENG_SN, SCM_MST_ALTER_BOM | #TBLSCP0053_PARENTITEM, #TBLSCP0053_CHILDITEM, #TBLSCP0053_ALTERRAW, #TBLSCP0053_RAW, #TBLSCP0053_ALLRAW | STRING_SPLIT, FN_NEXT_DAY |
| SCP0053_SAVE_SCP_BOM | SCP.SCP0053_SAVE_SCP_BOM | MATCH | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCM_MST_ALTER_BOM_H | SCM_MST_ALTER_BOM (SELECT, UPDATE), SCM_MST_ALTER_BOM_H (INSERT), SCM_SYS_LOG_BATCH (INSERT) | 없음 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 2. 공통코드 분기
- SCP0053_GET_SCP_BOM 이 SCM_ADM_LOOKUP_MASTER_DETAIL 을 SELECT 함
- 조회하는 LOOKUP 코드값은 추출되지 않음. SP 원문 확인 필요
- code=X → 테이블 분기 추출 0건

## 3. FoxQuery 미등록, 직접호출 SP
- 미등록 0건. 엔드포인트 2건 MATCH
- 직접 SQL 호출 0건
- 주석 처리된 호출 0건

## 4. 전환 확인 포인트
| SP | 항목 | 내용 |
|---|---|---|
| SCP0053_GET_SCP_BOM | STRING_SPLIT | MSSQL 전용 함수. 절대 금지 ⑩ 대상. Oracle 분리 방식으로 바꿈 |
| SCP0053_GET_SCP_BOM | 임시 테이블 5개 | INSERT 후 SELECT 구조. GTT 또는 WITH 절 전환 대상 |
| SCP0053_GET_SCP_BOM | FN_NEXT_DAY | Oracle 쪽 같은 이름 함수 존재 여부 확인 필요 |
| SCP0053_SAVE_SCP_BOM | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 배열 문자열 분리 함수. Oracle 전환본 존재 여부 확인 필요 |
| SCP0053_SAVE_SCP_BOM | PR_SCM_MST_ALTER_BOM_H | 이력 INSERT SP. Oracle 전환본 존재 여부 확인 필요 |
| SCP0053_SAVE_SCP_BOM | PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 배치 로그 SP. Oracle 전환본 존재 여부 확인 필요 |
| SCP0053_SAVE_SCP_BOM | 반환 | 오류 결과셋 ERR_MESSAGE 컬럼을 화면이 읽음 (SaveData_Main:530). OUT 파라미터 또는 커서로 같은 값 반환 필요 |
| SCP0053_SAVE_SCP_BOM | UPDATE 컬럼 | SCM_MST_ALTER_BOM 갱신 컬럼 미추출. 확인 필요 |

## 5. 난이도 근거
| SP | 근거 |
|---|---|
| SCP0053_GET_SCP_BOM | 참조 테이블 6개, 임시 테이블 5개, MSSQL 함수 STRING_SPLIT 1건 |
| SCP0053_SAVE_SCP_BOM | 참조 테이블 3개, 하위 SP 2개, 사용자 함수 2개 |

- SP 본문 줄수, 파라미터 수는 미추출. 확인 필요
