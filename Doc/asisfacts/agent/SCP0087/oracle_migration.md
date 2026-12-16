# SCP0087 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 엔드포인트 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|---|
| SCP0087_GET_MDM_CLASS_MASTER | FindData_Main:216 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` | SELECT SCM_MST_ITEM_CLASS_M, SELECT SCM_MST_ITEM_CLASS_SN, INSERT SCM_MST_ITEM_CLASS_M | 없음 |
| SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | SaveData_Main:330 | `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` | SELECT SCM_MST_ITEM_CLASS_M, UPDATE A (별칭), INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:395 | `SCP.PR_SCM_SYS_LOG_BATCH` | INSERT SCM_SYS_LOG_BATCH | 없음 |

참조 테이블 3개: SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_CLASS_SN, SCM_SYS_LOG_BATCH.

## 2. 저장 SP 파라미터와 결과

| 구분 | 컬럼 | 근거 |
|---|---|---|
| 입력 | CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE | SaveData_Main:298~305 |
| 결과 | result_code, err_code, err_message | SaveData_Main:335, 343, 345 |

## 3. 공통코드 분기

| 컨트롤 | 코드 | 경로 | 대상 테이블 |
|---|---|---|---|
| cboUseFlag | Type.YesOrNo | UsrComboBox.DataBind → Data.Common → Data.CallBizData (`biz:CommonData.YesOrNo`) | Fact Pack 에 없음, 확인 필요 |

콤보는 CODE, NAME 컬럼을 읽음 (UsrComboBox.DataBind).

## 4. FoxQuery 미등록, 직접호출 SP

- FoxQuery 미등록 SP 없음. 엔드포인트 5건 상태가 MATCH 3건, BIZ_MATCH 2건임
- 저장은 FoxQuery 직접 호출 대신 AppService.GeneralRunProcedureCustomTable 에 procedure 키 SaveMDMClassMaster 를 넘겨 SP 를 부름
- 주석 처리된 호출 0건

## 5. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0087_GET_MDM_CLASS_MASTER | 조회 SP 에 INSERT SCM_MST_ITEM_CLASS_M 있음. 조회 중 쓰기 조건과 트랜잭션 처리 확인 필요 |
| 2 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | UPDATE 대상이 별칭 A 로만 추출됨. 실제 테이블 확인 필요 |
| 3 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | PR_SCM_SYS_LOG_BATCH_CALL_TRAN 호출함. Oracle 쪽 동일 SP 존재와 자율 트랜잭션 여부 확인 필요 |
| 4 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | 결과 컬럼 result_code, err_code, err_message 를 화면이 읽음. Oracle 결과 커서 컬럼명 대소문자 맞춤 필요 |
| 5 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | 행 단위 호출인지, 화면이 행마다 반복 호출하는지 확인 필요 |
| 6 | PR_SCM_SYS_LOG_BATCH | 저장 SP 안에서 CALL_TRAN 으로 로그를 남기고 화면도 395줄에서 별도로 로그를 남김. 로그 중복 기록 여부 확인 필요 |
| 7 | SCP0087_GET_MDM_CLASS_MASTER | 조회 파라미터 목록 Fact Pack 에 없음. MSSQL 원문 확인 필요 |

## 6. 난이도

- 하. 근거: SP 3개, 참조 테이블 3개, EXEC 체인 1단계(PR_SCM_SYS_LOG_BATCH_CALL_TRAN), division 분기 0건
- SP 본문은 Fact Pack 에 없음. 동적 SQL, MSSQL 전용 함수 사용 여부 미확인
