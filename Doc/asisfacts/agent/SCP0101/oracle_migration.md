# SCP0101 Oracle 전환 분석

## 1. 호출 SP 인벤토리
| SP | 호출 위치 | 상태 | EXEC 체인 | 읽는 객체 | 쓰는 객체 |
|---|---|---|---|---|---|
| SCP0101_GET_INVENTORY_TREND | Find_Data:301 | MATCH | SCP0101_GET_INVENTORY_TREND → PR_SCM_SYS_LOG_BATCH | 물리 14개 (아래 표) | SCM_SYS_LOG_BATCH (PR_SCM_SYS_LOG_BATCH 경유), 임시 테이블 14개 |
| SCP0084_GET_MONTH_RANGE | GetMonthRange:634 | MATCH | 없음 | SCP_ANL_LONG_TERM_STOCK | 없음 |
| PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:659 | MATCH | 없음 | 없음 | SCM_SYS_LOG_BATCH |

- PR_SCM_SYS_LOG_BATCH 는 화면 엑셀 출력에서 직접 호출 1회, SCP0101_GET_INVENTORY_TREND 안에서 EXEC 1회 호출됨
- SCP0084_GET_MONTH_RANGE 는 SCP0084 화면 SP 이름을 씀. SCP0101 이 공유해서 호출함
- SCP0084_GET_MONTH_RANGE 결과 컬럼 MAX_YYYYMM, MIN_YYYYMM 을 화면이 읽음

### 1-1. SCP0101_GET_INVENTORY_TREND 물리 참조 객체 14개
| 객체 | 작업 |
|---|---|
| SCP_ANL_LONG_TERM_STOCK | SELECT |
| SCP_ANL_MONTH_END_STOCK_R | SELECT |
| SCP_MST_ITEM_CELL_CF | SELECT |
| SCP_MST_FINAL_ITEM | SELECT |
| SCM_MODEL_COMP_TEMP_SN | SELECT |
| SCM_ITEM_M_SN | SELECT |
| SCM_MST_ITEM_SN | SELECT |
| SCM_MST_ITEM_CLASS_SN | SELECT |
| SCM_MST_ITEM_CLASS_M | SELECT |
| SCM_PLANT_M_SN | SELECT |
| SCM_ADM_LOOKUP_MASTER_DETAIL | SELECT |
| W_PLANT | SELECT. 객체 종류 확인 필요 |
| W_EXTRA_SPEC | SELECT. 객체 종류 확인 필요 |
| W_SI | SELECT. 객체 종류 확인 필요 |

## 2. 임시 테이블 14개 (SCP0101_GET_INVENTORY_TREND)
| 임시 테이블 | 작업 |
|---|---|
| #TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS | INSERT, SELECT |
| #TMP_SCP_ANL_LONG_TERM_STOCK_MONTH | INSERT, SELECT |
| #TMP_SCP_ANL_LONG_TERM_STOCK | INSERT, SELECT |
| #TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM | INSERT, SELECT |
| #W_CELL_CF | INSERT, SELECT |
| #W_CELL_CF_BOM | INSERT, SELECT |
| #SCP_MST_FINAL_ITEM | INSERT, SELECT |
| #TMP_ITEM_CLASS | INSERT, SELECT |
| #TMP_LONG_TERM_STOCK_FINISH | INSERT, SELECT |
| #TMP_MONTH_END_STOCK | CREATE, INSERT, SELECT |
| #TMP_MONTH_END_STOCK_MONTH | INSERT, SELECT |
| #TMP_SCP_ANL_LONG_TERM_STOCK_JOIN | INSERT, SELECT |
| #TMP_MONTH_END_STOCK_JOIN | INSERT, SELECT |
| #TMP_MONTH_END_STOCK_FINISH | INSERT, SELECT |

- #TMP_MONTH_END_STOCK 1개만 CREATE 로 추출됨. 나머지 13개는 SELECT INTO 또는 INSERT 대상임. 생성 방식 확인 필요

## 3. 공통코드 분기
| code | 테이블 | 근거 |
|---|---|---|
| 확인 필요 | SCM_ADM_LOOKUP_MASTER_DETAIL | SCP0101_GET_INVENTORY_TREND SELECT 참조. 조회 코드값은 Fact Pack 에 없음 |

- 화면 코드에서 GetCheckedListValue 3회(163, 287, 288줄)가 CODE 컬럼을 읽음. 콤보 데이터 출처 SP, SQL 확인 필요

## 4. FoxQuery 미등록, 직접 호출 SP
- 미등록 0건. 3건 MATCH
- 직접 SQL 호출 0건
- 주석 처리된 호출 0건

## 5. Oracle 전환 확인 포인트
| No | 대상 | 사실 | 전환 항목 |
|---:|---|---|---|
| 1 | SCP0101_GET_INVENTORY_TREND | REF:STRING_SPLIT 추출 | MSSQL STRING_SPLIT 대체 필요. 분리 대상 파라미터 확인 필요 (Division, Plant, Material 후보, 미확인) |
| 2 | SCP0101_GET_INVENTORY_TREND | # 임시 테이블 14개 | GTT 또는 WITH 절로 바꿈. 세션 단위 데이터 정리 방식 결정 필요 |
| 3 | SCP0101_GET_INVENTORY_TREND | EXEC PR_SCM_SYS_LOG_BATCH | PKG 안 프로시저 호출로 바꿈. 파라미터 확인 필요 |
| 4 | SCP0101_GET_INVENTORY_TREND | _SN 접미어 객체 5개 (SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_SN, SCM_PLANT_M_SN) | TO-BE 스키마 존재 여부 확인 필요 |
| 5 | SCP0101_GET_INVENTORY_TREND | W_PLANT, W_EXTRA_SPEC, W_SI | 물리 객체면 TO-BE 존재 확인, WITH 절이면 변환 대상 |
| 6 | SCP0084_GET_MONTH_RANGE | SELECT 1개 객체 | 결과 컬럼 MAX_YYYYMM, MIN_YYYYMM 유지 |
| 7 | PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH 1개 | 공용 로그 프로시저. TO-BE 공용 객체 재사용 여부 확인 필요 |
| 8 | 결과 컬럼 | 화면 메타 47컬럼 + INV_STATUS_HOLD | SP 결과 컬럼명과 메타 COLUMN_NAME 대조 필요. SP 실행 결과 매칭 시트 0건 (grid 단계 미실행) |

## 6. 난이도 근거
| SP | 근거 |
|---|---|
| SCP0101_GET_INVENTORY_TREND | 물리 객체 14개 읽음, 임시 테이블 14개, STRING_SPLIT 1건, EXEC 1건 |
| SCP0084_GET_MONTH_RANGE | 물리 객체 1개 SELECT |
| PR_SCM_SYS_LOG_BATCH | 물리 객체 1개 INSERT |

- SP 본문 줄수, MSSQL 함수 건수(STRING_SPLIT 외)는 Fact Pack 에 없어서 확인 필요
