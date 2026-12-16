# SCP0131 Oracle 전환 점검

## 1. 호출 SP 인벤토리
| SP | 호출 위치 | EXEC 체인 | 참조 테이블/함수 | 작업 |
|---|---|---|---|---|
| SCP0128_GET_SEARCH_INFO | GetSearchInfo:199 | 없음 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM, STRING_SPLIT | SELECT |
| SCP0131_GET_SALES_SITE_PRIORITY | FindData_Main:434 | 없음 | SCP_OPMZ_SALES_SITE_PRIORITY, STRING_SPLIT | SELECT |
| SCP0131_SAVE_SALES_SITE_PRIORITY | SaveData:743 | PR_SCM_SYS_LOG_BATCH | SCP_OPMZ_SALES_SITE_PRIORITY, SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | SELECT, INSERT, UPDATE, DELETE |

- SCP0128_GET_SEARCH_INFO 는 SCP0128 화면 SP 임. SCP0131 저장 경로에서 재사용함
- SCP_OPMZ_SALES_SITE_PRIORITY 를 조회 SP 와 저장 SP 2개가 같이 사용함

## 2. 공통코드 분기
| 엔드포인트 | 분기 | 대상 테이블 |
|---|---|---|
| biz:CommonData.YesOrNo | Data.Common case Type.YesOrNo → Data.CallBizData | Fact Pack 에 없음. 확인 필요 |

SCM_ADM_LOOKUP_MASTER_DETAIL 은 SCP0128_GET_SEARCH_INFO 내부 SELECT 로만 나옴. 조회 LOOKUP 코드값 확인 필요.

## 3. FoxQuery 미등록, 직접 호출 SP
없음. 엔드포인트 3개 MATCH, biz 1개 BIZ_MATCH. 주석 처리됨 호출 0건.

## 4. 전환 확인 포인트
| 대상 | 사실 | 확인 사항 |
|---|---|---|
| STRING_SPLIT | SCP0128_GET_SEARCH_INFO, SCP0131_GET_SALES_SITE_PRIORITY 2개 SP 가 참조함 | MSSQL 금지 키워드. Oracle 분리 함수로 변환 필요 |
| SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | SCP0131_SAVE_SALES_SITE_PRIORITY 가 참조함 | Oracle 쪽 같은 이름 함수 존재 확인 필요 |
| PR_SCM_SYS_LOG_BATCH | 저장 SP 내부 EXEC | Oracle 전환본 존재 확인 필요 |
| SCM_SYS_LOG_BATCH | 저장 SP 가 INSERT 함 | NOT NULL 컬럼 값 확인 필요 |
| 저장 SP 키 | PRE_KEY_VALUES 컬럼이 Grid 메타에 있음 | 키 변경 UPDATE 처리 방식 SP 원문 확인 필요 |
| GetCheckedListValue | Plan Group, SCM Site 다중 선택 CODE 를 넘김(FindData_Main:409, 410, 417) | 구분자 형식 확인 필요. STRING_SPLIT 변환과 같이 봄 |

## 5. 난이도
| SP | 난이도 | 근거 |
|---|---|---|
| SCP0131_GET_SALES_SITE_PRIORITY | 하 | 테이블 1개 SELECT, STRING_SPLIT 1종 |
| SCP0128_GET_SEARCH_INFO | 중 | 테이블 6개 SELECT, STRING_SPLIT 1종. SCP0128 화면 전환본 재사용 가능 여부 확인 필요 |
| SCP0131_SAVE_SALES_SITE_PRIORITY | 중 | 테이블 1개에 INSERT, UPDATE, DELETE, 로그 SP EXEC 1개, 배열 분리 함수 2종 |

SP 본문 줄수, 동적 SQL 여부는 Fact Pack 에 없음. 난이도 재판정 필요.
