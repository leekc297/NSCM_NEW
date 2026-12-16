# SCP0030 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 용도 | 호출 위치 | 참조 테이블 | EXEC 체인 | 기타 참조 |
|---|---|---|---|---|---|
| SCP0030_GET_BOD_ITEM | BOD ITEM 조회 | FindData_Main:674 | 미추출 (동적 SQL) | 없음 | STRING_SPLIT, DYNAMIC@SCP0030_GET_BOD_ITEM |
| SCP0030_GET_BOD_EXCLUDED_ITEM | Excluded Item 조회 | FindData_Sub:771 | SCP_MST_BOD_ITEM, SCP_MST_BOD, SCM_MST_SITE, SCP_MST_DISTRIBUTION_ROUTE, SCP_OPMZ_BOD_EXCLUDED_ITEM, SCP_MST_FINAL_ITEM (SELECT) | 없음 | STRING_SPLIT |
| SCP0130_GET_SEARCH_INFO | 조회 조건 정보 | GetSearchInfo:836 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM (SELECT) | 없음 | |
| SCP0030_SAVE_BOD_ITEM | BOD ITEM 저장 | SaveData_Main:987 | MERGE SCP_MST_BOD_ITEM, INSERT SCP_MST_BOD_ITEM_H, INSERT SCM_SYS_LOG_BATCH | PR_SCP_MST_BOD_ITEM_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0030_SAVE_BOD_EXCLUDED_ITEM | Excluded Item 저장 | SaveData_Sub:1168 | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- SCP0130_GET_SEARCH_INFO 는 SCP0130 화면 이름의 SP 를 SCP0030 이 호출함. 호출 진입점 미연결 (flow.csv unreached)

## 2. 공통코드 분기

| 필드 | 줄 | 엔드포인트 | code | 처리 SP | 테이블 |
|---|---:|---|---|---|---|
| dtIncoterms | 55 | biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| dtTransMode | 56 | biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| dtValidYN | 57 | biz:CommonData.YesOrNo | YesOrNo | 미추출 (Data.CallBizData) | 미추출 |

- LookupCommon 2건의 LOOKUP_TYPE 값 미추출. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

| 구분 | 건수 |
|---|---:|
| FoxQuery MATCH | 5 |
| FoxQuery 미등록 | 0 |
| 직접 SQL 호출 | 0 |
| 주석 처리된 호출 | 0 |

## 4. 메타 데이터

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_MST_SHEET_COLUMNS | 51 |
| dbo.TB_FX_SearchCondition | 72 |
| dbo.TB_FX_GroupMenuAuth | 12 |
| dbo.TB_FX_Favorite | 15 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 129 |

## 5. Oracle 전환 확인 포인트

| SP | 난이도 | 근거 | 확인 포인트 |
|---|---|---|---|
| SCP0030_GET_BOD_ITEM | 상 | 동적 SQL 1건, STRING_SPLIT 사용, 참조 테이블 미추출 | 동적 SQL 원문 확인 필요. STRING_SPLIT → Oracle 분리 함수 또는 CONNECT BY/JSON_TABLE 치환 |
| SCP0030_GET_BOD_EXCLUDED_ITEM | 중 | SELECT 테이블 6개, STRING_SPLIT 사용 | STRING_SPLIT 치환. 조인 조건 원문 확인 필요 |
| SCP0130_GET_SEARCH_INFO | 중 | SELECT 테이블 6개 | SCP0130 화면과 공용 여부 확인 필요 |
| SCP0030_SAVE_BOD_ITEM | 상 | MERGE 1건, EXEC 체인 2개, 이력 테이블 INSERT, SCM_ARR_SPL_CNT/VAL 배열 분리 | MSSQL MERGE 문법 → Oracle MERGE (WHEN NOT MATCHED BY SOURCE 사용 여부 확인 필요). PR_SCP_MST_BOD_ITEM_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN 전환 여부 확인 필요 |
| SCP0030_SAVE_BOD_EXCLUDED_ITEM | 중 | INSERT, UPDATE, DELETE 1개 테이블, EXEC 1개, SCM_ARR_SPL_CNT/VAL | PR_SCM_SYS_LOG_BATCH 전환 여부 확인 필요. PRE_KEY_VALUES 컬럼으로 키 변경 UPDATE 처리 여부 확인 필요 |

- 저장 SP 2개가 SCM_SYS_LOG_BATCH 에 로그를 남김. TO-BE 로그 PKG 와 맞출 대상임
- 저장 SP 2개가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 구분자 문자열을 나눔. TO-BE 저장 파라미터 방식(행 단위 또는 배열) 확인 필요
- MSSQL 키워드 잔존 검사 대상: STRING_SPLIT 2개 SP (SCP0030_GET_BOD_ITEM, SCP0030_GET_BOD_EXCLUDED_ITEM)
