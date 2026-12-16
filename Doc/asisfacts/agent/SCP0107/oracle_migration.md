# SCP0107 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | EXEC 체인 | 참조 객체 |
|---|---|---|---|
| SCM0002_GET_TITLESET_POPUP | POPUP GetTitleSet:410 | SCM0002_SET_DEFAULT_TITLESET_POPUP | FN_SCM_SYS_NVL, SELECT SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, INSERT SCM_MST_TITLESET_USER |
| SCP0083_GET_DIO_REPORT_H | POPUP FindData:445 | 없음 | 동적 SQL 1곳. 참조 테이블 미추출 |
| SCP0104_GET_SPREAD_TITLE | GetSpdTitle:1204 | 없음 | FN_SCP0104_GET_SPREAD_TITLE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M |
| SCP0107_GET_CAPA_TEEP_ASSEMBLY | SetQueryInfoGet:1598 (_sheet_name=ASSEMBLY) | 없음 | 아래 표 |
| SCP0107_GET_CAPA_TEEP_ELTR | SetQueryInfoGet:1598 (_sheet_name=ELTR) | 없음 | 아래 표 |

### SCP0107_GET_CAPA_TEEP_ASSEMBLY, SCP0107_GET_CAPA_TEEP_ELTR 참조 객체
파서 출력은 두 SP 합집합임. EXEC:SCP0107_GET_CAPA_TEEP_ELTR 뒤에 처음 나온 객체만 ELTR 쪽으로 구분함. 앞쪽 객체를 ELTR 도 쓰는지는 확인 필요.

| 구분 | ASSEMBLY 구간 | ELTR 구간 (처음 등장) |
|---|---|---|
| 실테이블 | SCP_MST_CAPA_LINE, SCP_MST_CAPA_VERSION, SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, SCM_MST_OPERATION_SN, SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M | SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF |
| 함수 | FN_SCP0104_GET_SPREAD_TITLE, STRING_SPLIT, SCM_ARR_SPL_CNT | 없음 |
| 임시 테이블 #TBLSCP0107_ | DATE_COLS, PLAN_TP, MEASURE_ALL, MEASURE_VISIBLE, MEASURE, DAY_CNT, RAW_TEMP_ALL, YYYYMM_DDN, OPERATION_KEY, OPERATION_TOTAL, YYYYMM_DDN_DV, OPERATION_KEY_DV, OPERATION_TOTAL_DV, RAW_ALL, RAW (15개) | EQP, TOTAL_KEY, TOTAL_KEY_DV (3개) |
| 임시 테이블 #TBLSCP0104_ | CODE_ALL, SITE, COMPANY, PLANT, FACTORY, LINE, OPERATION (7개) | 없음 |
| 동적 SQL | DYNAMIC@SCP0107_GET_CAPA_TEEP_ASSEMBLY | DYNAMIC@SCP0107_GET_CAPA_TEEP_ELTR |

- 임시 테이블 합계 25개. #TBLSCP0104_ 7개는 SCP0104 계열과 이름이 같음
- FN_SCP0104_GET_SPREAD_TITLE 은 SCP0104_GET_SPREAD_TITLE 과 SCP0107 조회 SP 가 같이 씀

## 2. 공통코드 분기

| 호출 | 분기 | 테이블 |
|---|---|---|
| biz:CommonData.YesOrNo | Data.Common[case Type.YesOrNo] > Data.CallBizData | 확인 필요 |
| SP 내부 LOOKUP | SCP0104_GET_SPREAD_TITLE, SCP0107 조회 SP | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |

- SCM_ADM_LOOKUP_MASTER_DETAIL 에 SCP0107 값이 든 행 2건 있음
- 조회조건 UsrCheckedList 7개, UsrCombo 2개 목록 데이터 SP 는 추출되지 않음. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

| 항목 | 결과 |
|---|---|
| FoxQuery 미등록 | 0건 (5개 엔드포인트 MATCH 3, MATCH_PATTERN 1, BIZ_MATCH 1) |
| 동적 SP 이름 | 1건. `SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}` 이 시트 이름으로 ASSEMBLY, ELTR 를 고름 |
| 다른 화면 SP 호출 | SCP0083_GET_DIO_REPORT_H (팝업), SCM0002_GET_TITLESET_POPUP (팝업), SCP0104_GET_SPREAD_TITLE (메인) |
| 주석 처리됨 호출 | 0건 |

## 4. 관련 메타 행

| 메타 테이블 | 행 수 |
|---|---:|
| SCM_MST_SHEET_COLUMNS | 50 (ASSEMBLY 25, ELTR 25) |
| SCM_MST_SHEET_MEASURE | 56 (ASSEMBLY 28, ELTR 28) |
| SCM_MST_TITLESET_USER | 137 |
| SCM_ADM_LOOKUP_MASTER_DETAIL | 2 |
| SCM_ADM_DB_SCRIPT_BACKUP | 49 |
| TB_FX_GroupMenuAuth | 5 |
| TB_FX_Favorite | 3 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |

## 5. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | STRING_SPLIT | MSSQL 키워드 금지 목록 대상. SCP0107 조회 SP 에서 참조함 |
| 2 | 임시 테이블 25개 | # 임시 테이블을 GTT 또는 WITH 절로 바꿈. #TBLSCP0104_ 7개는 SCP0104 쪽 GTT 와 이름 충돌 여부 확인 필요 |
| 3 | 동적 SQL 3곳 | SCP0083, SCP0107 ASSEMBLY, SCP0107 ELTR. EXECUTE IMMEDIATE 또는 SYS_REFCURSOR 로 바꿈 |
| 4 | 날짜 컬럼 피벗 | #TBLSCP0107_DATE_COLS, YYYYMM_DDN 이 날짜 컬럼을 만듦. 조회 기간 최대 길이와 Oracle 컬럼 1000개 한도(ORA-01792) 확인 필요 |
| 5 | SCM0002_GET_TITLESET_POPUP 의 INSERT | 조회 SP 가 SCM_MST_TITLESET_USER 에 INSERT 함. Oracle 에서 커밋 위치 확인 필요 |
| 6 | SCM_ARR_SPL_CNT, FN_SCM_SYS_NVL | Oracle 쪽 같은 이름 함수 존재 여부 확인 필요 |
| 7 | SP 이름 분기 | TO-BE 에서 PKG 프로시저 2개 유지 또는 시트 구분 파라미터 1개로 합칠지 결정 필요 |

## 6. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0107_GET_CAPA_TEEP_ASSEMBLY | 상 | 임시 테이블 22개, 동적 SQL, STRING_SPLIT, 날짜 피벗 |
| SCP0107_GET_CAPA_TEEP_ELTR | 상 | 동적 SQL, 임시 테이블 3개 이상(ASSEMBLY 공유분 확인 필요) |
| SCP0083_GET_DIO_REPORT_H | 확인 필요 | 동적 SQL 만 추출됨. 본문 미확인 |
| SCM0002_GET_TITLESET_POPUP | 중 | EXEC 1단계, INSERT 포함 |
| SCP0104_GET_SPREAD_TITLE | 하 | 테이블 2개, 함수 1개 |
