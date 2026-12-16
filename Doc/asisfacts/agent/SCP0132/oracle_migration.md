# SCP0132 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 참조 테이블 | EXEC 체인 | 기타 참조 |
|---|---|---|---|---|
| SCP0132_GET_SEARCH_INFO | GetSearchInfo:217 | SELECT SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SCP_MST_FINAL_ITEM | 없음 | 없음 |
| SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | FindData_Main:464 | SELECT SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY | 없음 | STRING_SPLIT |
| SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SaveData:814 | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 3개 SP 모두 FoxQuery 등록 상태 MATCH.

## 2. 공통코드 분기

| 호출 | 분기 | 처리 | 테이블 |
|---|---|---|---|
| biz:CommonData.YesOrNo (InitControls:171) | UsrComboBox.DataBind case Type.YesOrNo | Data.Common > Data.CallBizData | 확인 필요 |
| biz:CommonData.YesOrNo (<field:dtValidYn>:50) | Data.Common case Type.YesOrNo | Data.CallBizData | 확인 필요 |

- 바인딩 메타 컬럼 CODE, NAME.

## 3. FoxQuery 미등록, 직접호출 SP

- 미등록 SP 0건, 직접 SQL 호출 0건.

## 4. 전환 확인 포인트

| 번호 | SP | 확인 내용 |
|---:|---|---|
| 1 | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | MSSQL STRING_SPLIT 사용. Oracle 문자열 분리 함수로 바꿔야 함 |
| 2 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 함수 Oracle 존재 여부 확인 필요 |
| 3 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | PR_SCM_SYS_LOG_BATCH Oracle 전환 여부 확인 필요 |
| 4 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | 1개 테이블 INSERT, UPDATE, DELETE 분기. 행 상태 구분 파라미터와 PRE_KEY_VALUES 컬럼 사용 방식 확인 필요 |
| 5 | SCP0132_GET_SEARCH_INFO | 참조 테이블 6개 Oracle 존재 여부 확인 필요. 결과셋 수와 화면 콤보 대응 확인 필요 |
| 6 | 3개 SP 공통 | SP 본문 미포함. ISNULL, GETDATE, DATEADD 등 다른 MSSQL 키워드 잔존 여부 미확인 |
| 7 | 메타 | SCM_MST_SHEET_COLUMNS SIPM_MIN_QYT 컬럼명과 SP 결과 컬럼명 일치 여부 확인 필요 |

- dbo.SCM_ADM_DB_SCRIPT_BACKUP 에 SCP0132 값 27행 있음. 스크립트 이력 비교 대상임.

## 5. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0132_GET_SEARCH_INFO | SELECT 6개 테이블, MSSQL 전용 함수 추출 0건 |
| SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | SELECT 1개 테이블, STRING_SPLIT 1종 |
| SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | DML 3종 1개 테이블, 로그 SP EXEC 1건, 사용자 함수 2종 |
