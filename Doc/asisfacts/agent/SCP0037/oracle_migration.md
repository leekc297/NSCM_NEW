# SCP0037 Oracle 전환 점검

## 1. 호출 SP 인벤토리

| SP | FoxQuery 키 | 호출 위치 | 참조 객체 | EXEC 체인 |
|---|---|---|---|---|
| SCP0037_GET_OPERATION_LT | SCP.SCP0037_GET_OPERATION_LT (MATCH) | FindData:338 | SELECT SCM_MST_SITE_ITEM, SCP_MST_OPERATION_LT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN / REF STRING_SPLIT, UF_FX_STRING_SPLIT | 없음 |
| SCP0037_SAVE_OPERATION_LT | SCP.SCP0037_SAVE_OPERATION_LT (MATCH) | SaveData:476 | CREATE, INSERT, SELECT #TBLDYNAMIC_SCP0037 / SELECT SCM_MST_SITE_ITEM_PRIORITY / MERGE SCP_MST_OPERATION_LT / INSERT SCP_MST_OPERATION_LT_H / INSERT SCM_SYS_LOG_BATCH / REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | PR_SCM_SYS_LOG_BATCH, PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |

- 하위 SP 3개(PR_SCM_SYS_LOG_BATCH, PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN) 전환 여부 확인 필요.
- INSERT SCP_MST_OPERATION_LT_H 를 SAVE SP 본문이 직접 하는지, PR_SCP_MST_OPERATION_LT_HIST 가 하는지 Fact Pack 에서 구분 안 됨. 확인 필요.

## 2. 공통코드 분기

| 엔드포인트 | code | SP | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList | PlantSiteByDivision | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE, REF STRING_SPLIT |
| biz:CommonData.YesOrNo | 없음 | CallBizData | 미추출 |

- LookupCommon 의 LOOKUP_TYPE 값은 미추출. 확인 필요.
- PlantSiteByDivision 이 UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP 중 어느 쪽으로 가는지 미확인.

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 0건. 엔드포인트 2건 MATCH.
- 직접 SQL 호출 0건.
- 주석 처리된 호출 0건.

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | AS-IS | 확인 포인트 |
|---:|---|---|---|
| 1 | SCP0037_GET_OPERATION_LT | STRING_SPLIT, UF_FX_STRING_SPLIT 참조 | MSSQL STRING_SPLIT 금지 키워드. Oracle 분리 함수로 대체 필요 |
| 2 | SCP0037_SAVE_OPERATION_LT | #TBLDYNAMIC_SCP0037 임시 테이블 CREATE, INSERT, SELECT | Oracle GTT 또는 컬렉션으로 대체 필요 |
| 3 | SCP0037_SAVE_OPERATION_LT | MERGE SCP_MST_OPERATION_LT | Oracle MERGE 문법(세미콜론, WHEN NOT MATCHED 조건 위치) 점검 필요 |
| 4 | SCP0037_SAVE_OPERATION_LT | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | 배열 문자열 분리 함수. Oracle 대응 함수 존재 여부 확인 필요 |
| 5 | SCP0037_SAVE_OPERATION_LT | INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 배치 로그 공통 SP. 전환 완료 여부 확인 필요 |
| 6 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | STRING_SPLIT 참조 | 공통 SP. TO-BE 공통 콤보 메타로 대체 여부 확인 필요 |
| 7 | SCM_MST_SITE_ITEM_PRIORITY | SAVE SP 가 SELECT | 저장 검증 또는 값 보완 용도. 본문 확인 필요 |

- SP 본문 원문은 Fact Pack 에 없음. ISNULL, GETDATE, NOLOCK 등 다른 MSSQL 키워드 잔존 여부는 미확인.
- 전환 난이도 근거: SAVE SP 가 임시 테이블 1개, MERGE 1개, 하위 EXEC 3개, 분리 함수 참조 2개를 씀. GET SP 는 테이블 4개 SELECT, 분리 함수 2개 참조함.

## 5. DB 메타

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_MST_SHEET_COLUMNS | 13 |
| dbo.TB_FX_SearchCondition | 50 |
| dbo.TB_FX_GroupMenuAuth | 13 |
| dbo.TB_FX_Favorite | 13 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 4 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |

- SCM_MST_SHEET_COLUMNS 13행은 Grid 컬럼 13개와 같음.
- SCM_ADM_DB_SCRIPT_BACKUP 4행 내용 미추출. 이전 SP 버전 여부 확인 필요.
