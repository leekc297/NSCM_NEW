# SCP0128 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 엔드포인트 | 호출 위치 | 참조 테이블 | EXEC 체인 | 외부 함수, 키워드 |
|---|---|---|---|---|---|
| SCP0128_GET_SEARCH_INFO | SCP.SCP0128_GET_SEARCH_INFO | GetSearchInfo:205 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM (SELECT) | 없음 | STRING_SPLIT |
| SCP0128_GET_SAFETY_STOCK | SCP.SCP0128_GET_SAFETY_STOCK | FindData_Main:432 | SCP_OPMZ_SAFETY_STOCK, SCP_OPMZ_PLAN_GR_M (SELECT) | 없음 | STRING_SPLIT |
| SCP0128_SAVE_SAFETY_STOCK | SCP.SCP0128_SAVE_SAFETY_STOCK | SaveData:800 | SCP_OPMZ_SAFETY_STOCK (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 2. 공통코드 분기

| 호출 | 경로 | code | 테이블 |
|---|---|---|---|
| biz:CommonData.YesOrNo | UsrComboBox.DataBind → Data.Common → Data.CallBizData | Type.YesOrNo | 미추출. 확인 필요 |

## 3. FoxQuery 미등록, 직접호출 SP

- FoxQuery 미등록 0건. SP 3개 MATCH
- 화면 코드 안 직접 SQL 0건
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트

| 번호 | SP / 대상 | 사실 | 확인 포인트 |
|---:|---|---|---|
| 1 | SCP0128_GET_SEARCH_INFO, SCP0128_GET_SAFETY_STOCK | STRING_SPLIT 참조 | MSSQL 금지 키워드임. Oracle 분할 함수 또는 컬렉션으로 바꿔야 함. 분할 대상 파라미터는 SP 원문 확인 필요 |
| 2 | SCP0128_SAVE_SAFETY_STOCK | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 쪽 같은 이름 함수 존재 여부 확인 필요 |
| 3 | SCP0128_SAVE_SAFETY_STOCK | 한 SP 안에서 SCP_OPMZ_SAFETY_STOCK INSERT, UPDATE, DELETE | 행 상태(I/U/D) 전달 방식, 키 변경 처리 확인 필요. Grid 에 PRE_KEY_VALUES 컬럼 있음 |
| 4 | SCP0128_SAVE_SAFETY_STOCK | EXEC PR_SCM_SYS_LOG_BATCH, INSERT SCM_SYS_LOG_BATCH | Oracle PR_SCM_SYS_LOG_BATCH 파라미터 순서 대조 필요 |
| 5 | SCP0128_GET_SEARCH_INFO | 저장 경로(SaveData)에서 호출. SCM_MST_SITE_ITEM, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM 참조 | 저장 전 검증용인지 SP 원문 확인 필요 |
| 6 | SCP0128_GET_SEARCH_INFO | SCM_ADM_LOOKUP_MASTER_DETAIL 참조 | LOOKUP 코드 값은 SP 원문 확인 필요 |
| 7 | 3개 SP 공통 | Fact Pack 에 SP 본문, 파라미터 목록 없음 | MSSQL 키워드(DATEADD, CHARINDEX, GETDATE, ISNULL, IIF, N', NOLOCK) 잔존 여부는 원문 확인 필요 |

## 5. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0128_GET_SEARCH_INFO | SELECT 6개 테이블, STRING_SPLIT 1종 |
| SCP0128_GET_SAFETY_STOCK | SELECT 2개 테이블, STRING_SPLIT 1종 |
| SCP0128_SAVE_SAFETY_STOCK | 1개 테이블 I/U/D, 로그 SP EXEC 1건, 배열 분할 함수 2종 |

SP 본문 줄수, 동적 SQL 여부 미추출. 등급은 원문 확인 뒤 정함.
