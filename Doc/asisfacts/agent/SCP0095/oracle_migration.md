# SCP0095 Oracle 전환 점검

## 1. 호출 SP 인벤토리
| SP | 호출 메서드:줄 | 영구 테이블 | EXEC, 함수 | 임시 테이블 |
|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:393 | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| SCM0001_GET_SCP_DAY_PERIOD | GetDayRange:830 | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | FN_MULTY_TIME, FN_WEEKOFDAY_DATE | CTE_DATE(CTE) |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:956 | SCM_SYS_CALENDAR_M | 없음 | 없음 |
| SCP0095_GET_GLOBAL_PSI_ELEC | FindDataMain:763, FindDataMainParallel:799 | SCM_MST_PLAN, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCP_RPT_ELEC_PSI, SCM_SYS_CALENDAR_M, SCP_MST_OPERATION_LT, SCM_MST_SITE | EXEC PR_SCM_SYS_LOG_BATCH, FN_SCM_SYS_NVL, STRING_SPLIT | 23개 |

### 1-1. SCP0095_GET_GLOBAL_PSI_ELEC 임시 테이블 23개
| 묶음 | 임시 테이블 |
|---|---|
| Measure | #T_SCP0095_MEASURE |
| 원본, 집계 | #T_SCP0095_ELEC_RAW_ALL, #T_SCP0095_ELEC_RAW, #T_SCP0095_ELEC_DATA, #T_SCP0095_ELEC_DATA_ALL, #T_SCP0095_ELEC_DATA_SUM |
| 피벗 | #T_SCP0095_ELEC_PIVOT(CREATE 문), #T_SCP0095_ELEC_PIVOT_SUM |
| LT | #T_SCP0095_ELEC_LT_RAW, #T_SCP0095_ELEC_LT_RAW_ALL, #T_SCP0095_ELEC_LT_FIRST, #T_SCP0095_ELEC_LT_ETC |
| ELEC EOH | #T_SCP0095_ELEC_RAW_EOH, #T_SCP0095_ELEC_DATA_EOH_SUB, #T_SCP0095_ELEC_DATA_EOH |
| EOH | #T_SCP0095_EOH_RAW_EOH, #T_SCP0095_EOH_RAW, #T_SCP0095_EOH_RAW_SUB, #T_SCP0095_EOH_RAW_DATE_SUB1 ~ SUB5 |

- DML: UPDATE 2건(A 별칭, #T_SCP0095_EOH_RAW_DATE_SUB4), DELETE 1건(#T_SCP0095_EOH_RAW_DATE_SUB4)
- UPDATE:A 대상 테이블 원문 확인 필요
- 영구 테이블 쓰기는 PR_SCM_SYS_LOG_BATCH 로그 호출 1건. 그 외 영구 테이블 INSERT, UPDATE, DELETE 없음

## 2. 공통코드 분기
| 호출 | code | 분기 SP | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | COMPANY_EE | UP_FX_GetCommonDataList | SCM_MST_COMPANY_SN |

- 경로: Data.Common[case Type.COMPANY_EE] > Data.CallBizCommonData
- cboCompany 항목 출처. getCompany:168 에서 CODE 값 사용

## 3. FoxQuery 미등록, 직접 호출 SP
- FoxQuery 키 5개 상태 MATCH 4개, BIZ_MATCH 1개. 미등록 0건
- 직접 SQL 문자열 호출 0건
- cboPlanType 항목(InitPlanType:338~343)은 엔드포인트 추출 없음. 코드 내 DataTable 구성 여부 확인 필요

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 | 사실 | 확인 내용 |
|---:|---|---|---|
| 1 | SCP0095_GET_GLOBAL_PSI_ELEC | #임시 테이블 23개 | GTT 또는 WITH 절 전환 방식 결정 |
| 2 | SCP0095_GET_GLOBAL_PSI_ELEC | REF STRING_SPLIT | MSSQL 전용 함수. 절대 금지 ⑩ 대상. Oracle 분리 함수 또는 REGEXP_SUBSTR + CONNECT BY 로 바꿈 |
| 3 | SCP0095_GET_GLOBAL_PSI_ELEC | CREATE #T_SCP0095_ELEC_PIVOT | 날짜 컬럼 동적 생성 여부 원문 확인 필요. 동적 피벗이면 Oracle 1000칸 한도(ORA-01792) 점검 |
| 4 | SCP0095_GET_GLOBAL_PSI_ELEC | FN_SCM_SYS_NVL | Oracle 함수 존재 여부 미확인 |
| 5 | SCP0095_GET_GLOBAL_PSI_ELEC | EXEC PR_SCM_SYS_LOG_BATCH | 조회 SP 안 로그 쓰기. Oracle 측 PR_SCM_SYS_LOG_BATCH 존재 여부 미확인 |
| 6 | SCP0095_GET_GLOBAL_PSI_ELEC | SCM_MST_TITLESET_USER 24행, SCM_MST_SHEET_MEASURE 10행 | 사용자별 Measure 선택 반영 로직 이관 확인 |
| 7 | SCM0001_GET_SCP_DAY_PERIOD | CTE_DATE, FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 재귀 CTE 여부 원문 확인 필요. 함수 2개 Oracle 존재 여부 미확인 |
| 8 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M 단일 조회 | 결과 컬럼 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 유지 |
| 9 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL 단일 조회 | 코드값 DAILY, WEEKLY, MONTHLY 유지. 화면 SetSpreadColumn 비교값임 |
| 10 | 4개 SP 공통 | TO-BE PKG 존재 여부 | 사내 ZIOUI1 대상 조회 미실행, 미확인 |

## 5. 난이도 근거
| SP | 근거 |
|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | 테이블 1개 SELECT |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 테이블 1개 SELECT |
| SCM0001_GET_SCP_DAY_PERIOD | 테이블 2개, 함수 2개, CTE 1개 |
| SCP0095_GET_GLOBAL_PSI_ELEC | 영구 테이블 7개, 임시 테이블 23개, STRING_SPLIT, CREATE 1건, UPDATE 2건, DELETE 1건 |
