# SCP0130 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 용도 | 참조 테이블 | EXEC 체인 | 기타 참조 |
|---|---|---|---|---|---|
| SCP0130_GET_SEARCH_INFO | GetSearchInfo:245 | 시트 전환 시 조회 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM (SELECT) | 없음 | 없음 |
| SCP0130_GET_VIRTUAL_BOM | FindData_Main:619 | Virtual BOM 조회 | SCP_OPMZ_VIRTUAL_BOM (SELECT) | 없음 | STRING_SPLIT |
| SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | FindData_Main:619 | 입고 예정 조회 | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SCP_OPMZ_VIRTUAL_BOM (SELECT) | 없음 | STRING_SPLIT |
| SCP0130_SVAE_VIRTUAL_BOM | SaveData:952 | Virtual BOM 저장 | SCP_OPMZ_VIRTUAL_BOM (MERGE, SELECT, UPDATE, DELETE), SCM_MST_ITEM_SN (SELECT), C1 (SELECT), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | SaveData:1223 | 입고 예정 저장 | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

SP 이름 원문의 철자 SVAE, RECIEPT 는 AS-IS 그대로 기재함.

## 2. 공통코드 분기

| 코드 | 호출 경로 | 테이블 |
|---|---|---|
| CommonData.YesOrNo | InitControls:193 → UsrComboBox.DataBind → Data.Common(case Type.YesOrNo) → Data.CallBizData | 확인 필요 |

- cboValid 값 원천임. 코드값(Y/N) 목록과 테이블은 Fact Pack 에 없음.
- SCM_ADM_LOOKUP_MASTER_DETAIL 은 SCP0130_GET_SEARCH_INFO 가 읽음. 조회하는 LOOKUP 코드는 확인 필요.
- SCM_ADM_LOOKUP_MASTER_DETAIL_H 에 화면ID 값이 든 행 2건 있음. 내용 확인 필요.

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 엔드포인트 5개 MATCH, 미등록 0건임.
- 직접 SQL 호출 0건임.
- biz 호출 1건(CommonData.YesOrNo)은 FoxQuery 를 거치지 않는 프레임워크 공통 데이터 호출임.
- 주석 처리됨 호출 0건임.

## 4. Oracle 전환 확인 포인트

| No | 대상 SP | 항목 | 근거 |
|---:|---|---|---|
| 1 | SCP0130_GET_VIRTUAL_BOM, SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | STRING_SPLIT 사용. MSSQL 전용 함수라 Oracle 분리 방식으로 바꿔야 함 | REF:STRING_SPLIT |
| 2 | SCP0130_SVAE_VIRTUAL_BOM, SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조. Oracle 쪽 같은 이름 함수 존재 여부 확인 필요 | REF |
| 3 | SCP0130_SVAE_VIRTUAL_BOM | MERGE 문 1건. MSSQL MERGE 구문을 Oracle MERGE INTO 구문으로 바꿔야 함 | MERGE:SCP_OPMZ_VIRTUAL_BOM |
| 4 | SCP0130_SVAE_VIRTUAL_BOM | C1 객체 정체 미확인. CTE 별칭이면 WITH 절 전환 대상임 | SELECT:C1 |
| 5 | 저장 SP 2개 | PR_SCM_SYS_LOG_BATCH 호출, SCM_SYS_LOG_BATCH INSERT. Oracle 쪽 SP, 테이블 존재 여부 확인 필요 | EXEC 체인 |
| 6 | SCP0130_SVAE_VIRTUAL_BOM | SCM_MST_ITEM_SN 조회 용도 미확인 | SELECT |
| 7 | 저장 SP 2개 | 여러 행을 문자열로 받아 분리 후 DML 하는 구조로 확인됨. TO-BE 파라미터 방식 결정 필요 | SCM_ARR_SPL_* 참조 |
| 8 | 전체 | SP 원문 본문은 Fact Pack 에 없음. 원문 기준 ISNULL, GETDATE 등 MSSQL 키워드 잔존 여부 확인 필요 | 없음 |

## 5. 난이도 근거

등급은 매기지 않고 사실만 적음.

| SP | DML 종류 수 | MSSQL 전용 요소 | 외부 SP 호출 | 참조 테이블 수 |
|---|---:|---|---|---:|
| SCP0130_GET_SEARCH_INFO | 0 | Fact Pack 기준 없음 | 없음 | 6 |
| SCP0130_GET_VIRTUAL_BOM | 0 | STRING_SPLIT | 없음 | 1 |
| SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | 0 | STRING_SPLIT | 없음 | 2 |
| SCP0130_SVAE_VIRTUAL_BOM | 4 (MERGE, UPDATE, DELETE, INSERT) | MERGE 구문 | PR_SCM_SYS_LOG_BATCH | 3, C1 별도 |
| SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | 3 (INSERT, UPDATE, DELETE) | Fact Pack 기준 없음 | PR_SCM_SYS_LOG_BATCH | 2 |
