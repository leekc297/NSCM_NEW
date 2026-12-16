# SCP0002 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 용도 | 호출 위치 | 참조 객체 | EXEC 체인 |
|---|---|---|---|---|
| SCP0002_GET_LINE_MASTER | Plant 시트 조회 | FindData_Plant:468 | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_MST_DIVISION (SELECT), FN_GET_DIVISION_NAME, FN_GET_SCM_SITE_DESCRIPTION, STRING_SPLIT (REF) | 없음 |
| SCP0002_GET_LINE_MASTER_OSP | Packer 시트 조회 | Find_Packer:544 | SCM_MST_LINE_OSP, SCM_MST_SITE (SELECT), STRING_SPLIT (REF) | 없음 |
| SCP0002_SAVE_LINE_MASTER_OSP | Packer 시트 저장 | Save_Data:674 | SCM_MST_LINE_OSP (UPDATE, INSERT), SCM_MST_LINE_OSP_H (INSERT), SCM_SYS_LOG_BATCH (INSERT), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL (REF) | PR_SCM_SYS_LOG_BATCH |
| UP_FX_GetCommonDataList | 공통코드 LocationGroupByCapa | RefreshOperationByBuilding:166 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN (SELECT), STRING_SPLIT (REF) | 없음 |
| 확인 필요 | 공통코드 YesOrNo | InitControls:146, 필드 dtYesOrNo:54 | 확인 필요 | 확인 필요 |

## 2. 공통코드 분기

| code | 경유 | SP | 테이블 |
|---|---|---|---|
| LocationGroupByCapa | Data.Common → Data.CallBizCommonData | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN |
| YesOrNo | Data.Common → Data.CallBizData | 확인 필요 | 확인 필요 |

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 키 3건(SCP.SCP0002_GET_LINE_MASTER, SCP.SCP0002_GET_LINE_MASTER_OSP, SCP.SCP0002_SAVE_LINE_MASTER_OSP) 상태 MATCH. 미등록 0건.
- 직접 호출 SP 0건.
- 주석 처리된 호출 0건.

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | STRING_SPLIT | SCP0002_GET_LINE_MASTER, SCP0002_GET_LINE_MASTER_OSP, UP_FX_GetCommonDataList 3개 SP 가 참조함. MSSQL 함수이므로 Oracle 분리 함수 또는 REGEXP_SUBSTR/CONNECT BY 로 바꿔야 함 |
| 2 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | SCP0002_SAVE_LINE_MASTER_OSP 배열 파라미터 분리 함수. Oracle 대응 객체 존재 여부 확인 필요 |
| 3 | FN_GET_DIVISION_NAME, FN_GET_SCM_SITE_DESCRIPTION | SCP0002_GET_LINE_MASTER 참조 함수. Oracle 대응 객체 존재 여부 확인 필요 |
| 4 | SCM_MST_LINE_OSP_H | 저장 시 이력 INSERT. TO-BE 이력 테이블, 컬럼 확인 필요 |
| 5 | PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH | 저장 SP 안에서 배치 로그 기록. TO-BE 로그 SP 이름 확인 필요 |
| 6 | 저장 방식 | UPDATE 후 INSERT 구조 추출됨. Oracle MERGE 전환 여부는 SP 원문 확인 필요 |
| 7 | 삭제 | SAVE SP 에 DELETE 없음. 삭제 처리 방식 확인 필요 |
| 8 | Plant 시트 저장 | SCM_MST_LINE_SN 저장 SP 없음. 읽기 전용 여부 확인 필요 |
| 9 | 그 밖 MSSQL 키워드 | DATEADD, ISNULL, GETDATE 등 사용 여부는 SP 원문 미추출. 원문 확인 필요 |

## 5. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0002_GET_LINE_MASTER | SELECT 테이블 5개, 함수 3개(STRING_SPLIT 포함) |
| SCP0002_GET_LINE_MASTER_OSP | SELECT 테이블 2개, STRING_SPLIT 1개 |
| SCP0002_SAVE_LINE_MASTER_OSP | 쓰기 테이블 3개(UPDATE 1, INSERT 3문), 배열 분리 함수 2개, 하위 EXEC 1개 |
