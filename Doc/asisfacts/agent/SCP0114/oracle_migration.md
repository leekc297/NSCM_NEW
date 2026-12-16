# SCP0114 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 본, 줄 | 동작 | 참조 객체 | EXEC 체인 |
|---|---|---|---|---|
| SCP0114_GET_CAPA_LINE_MASTER | Master 729, Report 442 | 조회 | SELECT SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE | 없음 |
| SCP0114_SAVE_CAPA_LINE_MASTER | Master 908 | 저장 | INSERT, UPDATE SCP_MST_CAPA_LINE / INSERT, UPDATE SCP_MST_CAPA_ELTR_LINE / INSERT SCM_SYS_LOG_BATCH / SELECT SCM_ADM_LOOKUP_MASTER_DETAIL / SELECT CTE_DATE / REF FN_MULTY_TIME, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, FN_WEEKOFDAY_DATE | PR_SCM_SYS_LOG_BATCH, SP_EXECUTESQL, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| UP_FX_SaveMenuItemInfo | Report 578, 580 | 메뉴 항목 저장 | SELECT, MERGE TB_FX_MENUITEMINFO | 없음 |
| UP_FX_DeleteMenuItemInfo | Report 579 | 메뉴 항목 삭제 | DELETE TB_FX_MENUTITLEINFO, TB_FX_MENUITEMINFO, TB_FX_USERMENUAUTH, TB_FX_USERMENUAUTHEXTENSION, TB_FX_GROUPMENUAUTH, TB_FX_GROUPMENUAUTHEXTENSION | 없음 |

- FoxQuery 키: SCP.SCP0114_GET_CAPA_LINE_MASTER, SCP.SCP0114_SAVE_CAPA_LINE_MASTER, SystemManager.UP_FX_SaveMenuItemInfo, SystemManager.UP_FX_DeleteMenuItemInfo. 상태 MATCH 4건
- Master 1129~1131 줄 SCP0114_SAVE_CAPA_LINE_MASTER 호출 3건은 주석 처리됨. 인벤토리 집계 제외함
- UP_FX_SaveMenuItemInfo, UP_FX_DeleteMenuItemInfo 는 Report 본 SaveData 의 prop 호출 지점임. 화면 기능 여부 확인 필요

## 2. 공통코드 분기

| 코드 | 호출 | 경로 | 원천 테이블 |
|---|---|---|---|
| YesOrNo | biz:CommonData.YesOrNo (Master 89, Report 88) | Data.Common[case Type.YesOrNo] → Data.CallBizData | 확인 필요 |

- 사용처: VALID_YN 콤보 컬럼(Master Level5 "Valid Y/N*", Report Level1~5 "UseYN*")
- 필드 초기화(<field:dtYesOrNo>)라 진입점 미연결로 분류됨

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 호출 없음(엔드포인트 5건 중 MATCH 4건, BIZ_MATCH 1건)
- 화면 코드의 SQL 문자열 직접 호출 없음
- SCP0114_SAVE_CAPA_LINE_MASTER 내부 SP_EXECUTESQL 동적 SQL 1개 이상 있음. 문장 수 확인 필요

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 확인 내용 |
|---:|---|---|
| 1 | SCP0114_SAVE_CAPA_LINE_MASTER SP_EXECUTESQL | EXECUTE IMMEDIATE 또는 DBMS_SQL 로 바꿈. 동적 SQL 원문, 바인드 변수 확인 필요 |
| 2 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 문자열 배열 분할 함수. Oracle 쪽 같은 이름 함수 존재 확인 필요 |
| 3 | FN_MULTY_TIME, FN_WEEKOFDAY_DATE | Oracle 쪽 함수 존재, 반환형 확인 필요 |
| 4 | CTE_DATE | WITH 절 이름. 재귀 CTE 여부 확인 필요 |
| 5 | PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 배치 로그 SP. CALL_TRAN 이름으로 별도 트랜잭션 호출 여부 확인 필요(Oracle 은 AUTONOMOUS_TRANSACTION 대응) |
| 6 | SCM_ADM_LOOKUP_MASTER_DETAIL | 조회 조건 컬럼 확인 필요 |
| 7 | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE | 저장 SP 가 두 테이블 INSERT, UPDATE 함. 분기 조건 확인 필요. 조회 SP 는 두 테이블 SELECT |
| 8 | UP_FX_SaveMenuItemInfo MERGE | Oracle MERGE 문법으로 바꿈. 키 컬럼 확인 필요 |
| 9 | UP_FX_DeleteMenuItemInfo | 6개 테이블 DELETE 순서, 트랜잭션 범위 확인 필요 |
| 10 | 저장 파라미터 | Report SaveData 가 dr["A"], spreadSeq, RegtUserID 읽음(553~570 줄). Master SaveData 파라미터는 Fact Pack 에 없음 |

## 5. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0114_GET_CAPA_LINE_MASTER | 하 | SELECT 2개 테이블, EXEC 없음 |
| SCP0114_SAVE_CAPA_LINE_MASTER | 상 | SP_EXECUTESQL 동적 SQL, 분할 함수 2개, 사용자 함수 2개, CTE, 로그 SP 2개, 테이블 2개 INSERT·UPDATE |
| UP_FX_SaveMenuItemInfo | 하 | SELECT, MERGE 1개 테이블 |
| UP_FX_DeleteMenuItemInfo | 하 | DELETE 6개 테이블, EXEC 없음 |
