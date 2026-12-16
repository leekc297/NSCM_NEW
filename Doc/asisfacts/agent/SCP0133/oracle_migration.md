# SCP0133 Oracle 전환

## 1. 호출 SP 인벤토리
| SP | 호출 위치 | 구분 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|---|
| SCP0133_GET_SEARCH_INFO | GetSearchInfo:250 | 조회 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_WAREHOUSE_CAPACITY, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_FINAL_ITEM, 임시 테이블 #SCM_SITE(INSERT/SELECT) | 없음 |
| SCP0133_GET_WAREHOUSE_CAPACITY | FindData_Main:644 | 조회 | SCP_OPMZ_WAREHOUSE_CAPACITY | 없음, STRING_SPLIT 참조 |
| SCP0133_GET_WAREHOUSE_ITEM_MAPPING | FindData_Main:644 | 조회 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING | 없음, STRING_SPLIT 참조 |
| SCP0133_SAVE_WAREHOUSE_CAPACITY | SaveData_WhCapa:878 | 저장 | SCP_OPMZ_WAREHOUSE_CAPACITY(SELECT/INSERT/UPDATE/DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 |
| SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SaveData_ItemMapping:1071 | 저장 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING(SELECT/INSERT/UPDATE/DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 |

- FoxQuery 키 접두어 SCP, SP 5개 MATCH
- DB 보강 정보 없음

## 2. 공통코드 분기
| 호출 | 경로 | code | 테이블 |
|---|---|---|---|
| biz:CommonData.YesOrNo | InitControls:184 UsrComboBox.DataBind → Data.Common → Data.CallBizData | Type.YesOrNo | 확인 필요 |
| biz:CommonData.YesOrNo | 필드 dtValidYn:52 Data.Common → Data.CallBizData | Type.YesOrNo | 확인 필요 |

- CallBizData 가 읽는 테이블은 Fact Pack 에 없음
- SCM_ADM_LOOKUP_MASTER_DETAIL 은 SCP0133_GET_SEARCH_INFO 안에서만 참조함

## 3. FoxQuery 미등록, 직접 호출 SP
| 구분 | 건수 |
|---|---:|
| FoxQuery 미등록 | 0 |
| 코드 직접 SQL | 0 |
| 주석 처리됨 | 0 |

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 SP | 항목 | 내용 |
|---:|---|---|---|
| 1 | SCP0133_GET_WAREHOUSE_CAPACITY, SCP0133_GET_WAREHOUSE_ITEM_MAPPING | STRING_SPLIT | MSSQL 함수. 절대 금지 ⑩ 대상, Oracle 분할 방식으로 교체함 |
| 2 | SCP0133_GET_SEARCH_INFO | #SCM_SITE | 임시 테이블 INSERT 후 SELECT. GTT 또는 WITH 절로 교체함 |
| 3 | SCP0133_SAVE_WAREHOUSE_CAPACITY, SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 배열 분할 참조. Oracle 쪽 대응 객체 존재 여부 확인 필요 |
| 4 | SAVE 2종 | PR_SCM_SYS_LOG_BATCH | 로그 SP EXEC. Oracle 이관 여부 확인 필요 |
| 5 | SAVE 2종 | SELECT/INSERT/UPDATE/DELETE 1개 SP 안에 묶음 | 행 상태 구분 값과 PRE_KEY_VALUES 컬럼의 키 변경 처리 방식 확인 필요 |
| 6 | 5종 | SP 본문 | Fact Pack 에 본문 없음. DATEADD, ISNULL, GETDATE 등 잔존 여부는 원문 확인 필요 |

## 5. 난이도 근거
| 항목 | 값 |
|---|---:|
| SP 수 | 5 |
| STRING_SPLIT 참조 SP | 2 |
| 임시 테이블 사용 SP | 1 |
| 배열 분할 참조 SP | 2 |
| 하위 EXEC SP | 1 (PR_SCM_SYS_LOG_BATCH) |
| 쓰기 대상 테이블 | 3 (SCP_OPMZ_WAREHOUSE_CAPACITY, SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, SCM_SYS_LOG_BATCH) |

- SP 본문 줄 수가 Fact Pack 에 없어 등급 판정은 확인 필요
