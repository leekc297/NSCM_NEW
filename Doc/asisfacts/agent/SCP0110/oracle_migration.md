# SCP0110 Oracle 전환

## 1. 호출 SP 인벤토리
| SP | 유형 | 호출 수 | 참조 테이블 | EXEC 체인 |
|---|---|---:|---|---|
| SCP0110_GET_GROUP_MASTER | 조회 | 2 (397, 498) | SCP_MST_ITEM_GROUP | 없음 |
| SCP0110_GET_MODEL_LIST | 조회 | 3 (219, 434, 573) | SCP_MST_ITEM_GROUP_DETAIL, SCP_MST_ITEM_GROUP, SCP_MST_FINAL_ITEM, SCM_MST_PROJECT | 없음, REF STRING_SPLIT |
| SCP0110_SAVE_GROUP_MASTER | 저장 | 1 (733) | SCP_MST_ITEM_GROUP (SELECT, UPDATE, INSERT, DELETE), SCP_MST_ITEM_GROUP_DETAIL (UPDATE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0110_SAVE_MODEL_LIST | 저장 | 1 (884) | SCP_MST_ITEM_GROUP_DETAIL (SELECT, UPDATE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- FoxQuery 키 SCP.SCP0110_GET_GROUP_MASTER, SCP.SCP0110_GET_MODEL_LIST, SCP.SCP0110_SAVE_GROUP_MASTER, SCP.SCP0110_SAVE_MODEL_LIST 4건 MATCH
- SAVE_GROUP_MASTER 가 SCP_MST_ITEM_GROUP 행 DELETE 와 SCP_MST_ITEM_GROUP_DETAIL UPDATE 를 같이 함. 그룹 삭제 시 상세 처리 순서는 SP 본문 확인 필요
- SAVE_MODEL_LIST 는 SCP_MST_ITEM_GROUP_DETAIL UPDATE 만 있음. INSERT, DELETE 없음

## 2. 공통코드 분기
| code | 호출 위치 | SP | 참조 테이블 |
|---|---|---|---|
| LineByOperation | DefineProperty:152 | UP_FX_GetCommonDataList | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, REF STRING_SPLIT |
| LookupCommon | InitControls:201 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |

- LookupCommon 으로 조회하는 LOOKUP 코드값은 Fact Pack 에 없음. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP
- 미등록 0건
- 직접 호출 SP 0건
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0110_GET_MODEL_LIST | MSSQL STRING_SPLIT 참조함. Oracle 분할 함수로 바꿔야 함 |
| 2 | UP_FX_GetCommonDataList [LineByOperation] | STRING_SPLIT 참조함. 공통 SP 전환 상태 확인 필요 |
| 3 | SCP0110_SAVE_GROUP_MASTER, SCP0110_SAVE_MODEL_LIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 구분자 문자열 파라미터를 나눔. Oracle 함수 존재 여부 확인 필요 |
| 4 | PR_SCM_SYS_LOG_BATCH | 저장 SP 2개가 호출함. Oracle 전환본 존재 여부 확인 필요 |
| 5 | SCP0110_SAVE_GROUP_MASTER | 한 SP 안에서 INSERT, UPDATE, DELETE 를 처리함. 트랜잭션, 예외 처리 구간 SP 본문 확인 필요 |
| 6 | SP 원문 | dbo.SCM_ADM_DB_SCRIPT_BACKUP 에 SCP0110 행 13건 있음. 최신 원문 기준 대조 필요 |

## 5. 난이도 근거
- MSSQL 전용 함수 참조 2곳 (GET_MODEL_LIST, UP_FX_GetCommonDataList 의 STRING_SPLIT)
- 사용자 정의 분할 함수 참조 2개 SP (SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL)
- 쓰기 대상 테이블 3개 (SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL, SCM_SYS_LOG_BATCH)
- SP 본문 줄 수, 동적 SQL 여부는 Fact Pack 에 없음. 확인 필요
