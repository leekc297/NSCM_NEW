# SCP0023 Oracle 전환 정리

## 1. 호출 SP 인벤토리
| SP | 호출 위치 | EXEC 체인 | 참조 테이블 |
|---|---|---|---|
| SCP0023_GET_OUTSOURCING_CAPA | FindData_Main:365 | 없음 | SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OUTSOURCING_CAPA |
| SCP0023_SAVE_OUTSOURCING_CAPA | SaveData:296 | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_MST_OUTSOURCING_CAPA_HIST | SCP_MST_OUTSOURCING_CAPA(MERGE), SCM_SYS_LOG_BATCH(INSERT), SCP_MST_OUTSOURCING_CAPA_H(INSERT) |
| UP_FX_GetCommonDataList | SetChangedControl:328, GetSpdTitle:158 | 없음 | SCM_MST_SITE, SCM_MST_SHEET_COLUMNS |

- SCM_SYS_LOG_BATCH, SCP_MST_OUTSOURCING_CAPA_H INSERT 가 SAVE SP 본문인지 하위 EXEC SP 인지 Fact Pack 에서 구분 안 됨. 확인 필요

## 2. 공통코드 분기
| code | 테이블 | 비고 |
|---|---|---|
| PlantSiteByDivisionOSP | SCM_MST_SITE | STRING_SPLIT 사용 |
| SpreadTitle | SCM_MST_SHEET_COLUMNS | 호출 메서드 GetSpdTitle 진입점 미연결 |

## 3. FoxQuery 미등록, 직접 호출 SP
- 없음. 엔드포인트 4건 MATCH 2건, BIZ_MATCH 2건

## 4. 전환 확인 포인트
| SP | 항목 | 내용 |
|---|---|---|
| SCP0023_GET_OUTSOURCING_CAPA | 임시 테이블 2개 | #TBLDYNAMICPIVOT_SCP0023_NICKITEM, #TBLDYNAMICPIVOT_SCP0023_PLANT → GTT 또는 WITH 절 |
| SCP0023_GET_OUTSOURCING_CAPA | STRING_SPLIT | MSSQL 함수. Oracle 분리 함수로 바꿈 |
| SCP0023_GET_OUTSOURCING_CAPA | 동적 SQL | 임시 테이블명에 DYNAMICPIVOT 있음. 동적 피벗 여부 미확인, SP 원문 확인 필요 |
| SCP0023_SAVE_OUTSOURCING_CAPA | MERGE | SCP_MST_OUTSOURCING_CAPA. Oracle MERGE 문법으로 바꿈 |
| SCP0023_SAVE_OUTSOURCING_CAPA | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 배열 문자열 분리 참조. Oracle 대응 함수 존재 여부 확인 필요 |
| SCP0023_SAVE_OUTSOURCING_CAPA | EXEC 2건 | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_MST_OUTSOURCING_CAPA_HIST 전환 여부 확인 필요 |
| UP_FX_GetCommonDataList | STRING_SPLIT | PlantSiteByDivisionOSP 분기 |

## 5. 난이도 근거
| SP | 변환 항목 수 | 근거 |
|---|---:|---|
| SCP0023_GET_OUTSOURCING_CAPA | 4 | 임시 테이블 2, STRING_SPLIT 1, 동적 피벗 미확인 1 |
| SCP0023_SAVE_OUTSOURCING_CAPA | 4 | MERGE 1, 배열 분리 참조 2, 하위 EXEC SP 묶음 1 |
