# SCP0124 Oracle 전환 점검

## 1. 호출 SP 인벤토리

| SP | 호출 지점 | EXEC 체인 | 실 테이블 SELECT | 임시 테이블 | 함수, 내장 참조 | 쓰기 |
|---|---|---|---|---|---|---|
| SCP0121_GET_SEARCH_INFO | GetSearchInfo:187 (진입점 미연결) | SCP0121_GET_SEARCH_INFO 1단 | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN (11개) | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO (3개) | 없음 | 임시 테이블 INSERT만 |
| SCP0124_GET_PLAN_GROUP_DASHBOARD | FindData_Main:321 | SCP0124_GET_PLAN_GROUP_DASHBOARD 1단 | SCP_OPMZ_PLAN_GR_ACTV_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, OPMZ_ACTIVITY, SCM_SYS_CALENDAR_M, SCP_OPMZ_PLAN_GR_LINE_M, SCM_ADM_LOOKUP_MASTER_DETAIL (8개) | #OPMZ_LAST_ACTV_CD (1개) | STRING_SPLIT, FN_CHAR_TO_DATE | 임시 테이블 INSERT만 |

- 두 SP 내부에서 다른 SP 를 부르는 EXEC 전이 0건

## 2. 공통코드 분기

| 엔드포인트 | code | 처리 SP | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.YesOrNo | YesOrNo | 없음 (DB 보강 없음) | 없음. 프레임워크 고정값 여부 확인 필요 |

- LookupCommon 으로 조회하는 LOOKUP_TYPE 값은 Fact Pack 에 없음. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 SP 0건. 두 SP 상태 MATCH
- 화면 코드 직접 SQL 0건
- 주석 처리됨 호출 0건

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 사실 | 확인 포인트 |
|---:|---|---|---|
| 1 | SCP0124_GET_PLAN_GROUP_DASHBOARD | REF:STRING_SPLIT | MSSQL 내장 함수임. Oracle 에서 구분자 분리 방식(REGEXP_SUBSTR + CONNECT BY 또는 공용 분리 함수)으로 바꿈. 금지 키워드 잔존 0건 확인 필요 |
| 2 | SCP0124_GET_PLAN_GROUP_DASHBOARD | REF:FN_CHAR_TO_DATE | Oracle 에 같은 함수 존재 여부 확인 필요 |
| 3 | SCP0124_GET_PLAN_GROUP_DASHBOARD | #OPMZ_LAST_ACTV_CD | 임시 테이블 1개. WITH 절 또는 GTT 전환 대상임 |
| 4 | SCP0121_GET_SEARCH_INFO | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | 임시 테이블 3개. WITH 절 또는 GTT 전환 대상임 |
| 5 | SCP0124_GET_PLAN_GROUP_DASHBOARD | OPMZ_ACTIVITY | SCM_, SCP_ 접두어 없는 테이블임. Oracle 스키마, 동의어 존재 확인 필요 |
| 6 | SCP0121_GET_SEARCH_INFO | SP 이름 접두어 SCP0121 | 다른 화면과 공유 SP 임. TO-BE 에 이미 변환된 객체가 있으면 재사용 여부 확인 필요 |
| 7 | SCP0124_GET_PLAN_GROUP_DASHBOARD | GetCheckedListValue 2회 (FindData_Main:301, 304) | 체크 목록 값이 구분자 문자열로 넘어감. STRING_SPLIT 분리 대상 파라미터와 대응 확인 필요 |
| 8 | 메타 | SCM_MST_SHEET_COLUMNS 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행, TB_FX_GroupMenuAuth 3행 | TO-BE 메타 테이블 이관 대상임 |
| 9 | 메타 | SCM_ADM_DB_SCRIPT_BACKUP 17행 | SP 변경 이력 백업 행임. 이관 대상 여부 확인 필요 |

## 5. 난이도 근거

| SP | 실 테이블 | 임시 테이블 | MSSQL 전용 참조 | 쓰기 |
|---|---:|---:|---|---|
| SCP0121_GET_SEARCH_INFO | 11 | 3 | 0건 | 없음 |
| SCP0124_GET_PLAN_GROUP_DASHBOARD | 8 | 1 | STRING_SPLIT 1건 | 없음 |

- 두 SP 조회 전용임. 트랜잭션 처리 없음
- SP 본문 줄수, 동적 SQL 사용 여부는 Fact Pack 에 없음. 확인 필요
