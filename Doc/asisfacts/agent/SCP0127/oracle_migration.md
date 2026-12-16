# SCP0127 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 메서드:줄 | 구분 | 참조 테이블 | EXEC 체인 | 함수, 기타 참조 |
|---|---|---|---|---|---|
| SCP0127_GET_SEARCH_INFO | GetSearchInfo:207 | 조회 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | STRING_SPLIT |
| SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | FindData_Main:434 | 조회 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, SCP_OPMZ_PLAN_GR_M | 없음 | STRING_SPLIT |
| SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SaveData:786 | 저장 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY(SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- FoxQuery 키 3건 모두 MATCH(SCP.SCP0127_GET_SEARCH_INFO, SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY, SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY)
- DB 보강 컬럼 값 없음

## 2. 공통코드 분기

| 호출 | 분기 | 대상 |
|---|---|---|
| UsrComboBox.DataBind (InitControls:178) | case Type.YesOrNo | biz:CommonData.YesOrNo, Data.CallBizData. 조회 테이블 미추출, 확인 필요 |

- SCP0127_GET_SEARCH_INFO 가 SCM_ADM_LOOKUP_MASTER_DETAIL 을 읽음. 조회하는 LOOKUP 코드 값은 SP 원문 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 SP 0건
- 화면 코드의 SQL 직접 작성 0건
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0127_GET_SEARCH_INFO, SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | STRING_SPLIT 사용함. MSSQL 전용 함수라 Oracle 분리 함수 또는 표준 패키지로 바꿔야 함 |
| 2 | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함. Oracle 쪽 동일 함수 존재 여부 확인 필요 |
| 3 | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | PR_SCM_SYS_LOG_BATCH EXEC 체인 있음. Oracle 전환본 존재 여부 확인 필요 |
| 4 | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | 한 SP 안에서 SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY INSERT, UPDATE, DELETE 처리함. 행 상태 구분 파라미터 형식 SP 원문 확인 필요 |
| 5 | 저장 키 | Grid PRE_KEY_VALUES 컬럼이 기존 키 전달에 쓰이는지 SP 원문 확인 필요 |
| 6 | 원문 이력 | dbo.SCM_ADM_DB_SCRIPT_BACKUP 에 SCP0127 값 행 56건 있음. 최신 원문 선택 기준 확인 필요 |
| 7 | 메타 | SCM_MST_SHEET_COLUMNS 17행, TB_FX_SearchCondition 6행, TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 이관 대상임 |

- 난이도 근거: 호출 SP 3개, 참조 테이블 8개, MSSQL 전용 함수 STRING_SPLIT 2개 SP, 외부 함수 2개, EXEC 체인 1개
- SP 본문 줄수, 동적 SQL, 임시 테이블 사용 여부 미추출. 확인 필요
