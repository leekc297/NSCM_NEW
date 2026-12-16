# SCP0001 Oracle 전환 분석

## 1. 호출 SP 인벤토리
| SP | 구분 | 참조 테이블 | EXEC 체인 | 함수, 기타 참조 |
|---|---|---|---|---|
| SCP0001_GET_PLANT_SITE | 조회 | SCM_MST_SITE, SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN | 없음 | STRING_SPLIT |
| SCP0001_GET_LOCATION | 조회 | SCM_MST_LOCATION, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | |
| DM0004_GET_SALES_SITE_CUSTOMER_DATA | 조회 (DM 도메인) | SCM_MST_SITE_CUSTOMER, SCM_MST_CUSTOMER, SCM_MST_SITE, TB_FX_USER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | FN_GET_DEPT_LIST |
| SCP0001_GET_LOCATION_OSP | 조회 | SCM_MST_OSP_SLOC, SCM_MST_SITE | 없음 | |
| SCP0001_SAVE_PLANT_SITE | 저장 | MERGE SCM_MST_SITE, INSERT SCM_MST_SITE_H, INSERT SCM_SYS_LOG_BATCH, UPDATE A, SELECT SCM_MST_SITE_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_HIST, SCP0001_SAVE_SCM_MST_VENDOR | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, FN_GET_CALC_SHIP_FROZEN_DAY_CNT |
| SCP0001_SAVE_LOCATION | 저장 | MERGE SCM_MST_LOCATION, INSERT SCM_MST_LOCATION_H, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_LOCATION_HIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | 저장 | SELECT/UPDATE/INSERT SCM_MST_SITE_CUSTOMER, INSERT SCM_MST_SITE_CUSTOMER_H, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, PR_DM_MST_SITE_CUSTOMER_HIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0001_SAVE_LOCATION_OSP | 저장 | MERGE SCM_MST_OSP_SLOC, INSERT SCM_MST_OSP_SLOC_H, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_LOCATION_OSP_HIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- FoxQuery 엔드포인트 8건 모두 MATCH 임.
- 하위 EXEC SP 6종: PR_SCM_SYS_LOG_BATCH(4건 공통), PR_SCM_MST_SITE_HIST, SCP0001_SAVE_SCM_MST_VENDOR, PR_SCM_MST_LOCATION_HIST, PR_DM_MST_SITE_CUSTOMER_HIST, PR_SCM_MST_LOCATION_OSP_HIST.

## 2. 공통코드 분기
| 엔드포인트 | code | 처리 SP | 테이블 | MSSQL 함수 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | BuildingByPlant | UP_FX_GetCommonDataList | SCM_MST_FACTORY_SN | STRING_SPLIT |
| biz:CommonData.CommonDataList | Location | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | |
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | |
| biz:CommonData.CommonDataList | OperationByBuilding | UP_FX_GetCommonDataList | SCM_MST_LINE_SN, SCM_MST_OPERATION_SN | STRING_SPLIT |
| biz:CommonData.CommonDataList | SaleSiteByDivision | UP_FX_GetCommonDataList | SCM_MST_SITE | STRING_SPLIT |
| biz:CommonData.CommonDataList | StorageID | UP_FX_GetCommonDataList | SCM_MST_SLOC, SCM_ADM_LOOKUP_MASTER_DETAIL | |
| biz:CommonData.CommonDataList_SCP_ALL | LINK_PLANT_SITE_CODE | UP_FX_GetCommonDataList_SCP_ALL | SCM_MST_SITE, SCM_MST_PLANT_SN | |
| biz:CommonData.YesOrNo | | 미추출 | 미추출 | |

## 3. FoxQuery 미등록, 직접 호출
- FoxQuery 미등록 SP 0건.
- 엔드포인트가 추출되지 않은 데이터 호출 3건. 처리 SP 확인 필요.

| 호출 | 위치 | 용도 |
|---|---|---|
| Data.UserSiteByEndCustomer(NowGroupID, UserId, division, "ALL") | Dsdm_Changed:1599, SpdSub_ComboSelChange:1926 | Customer SCM_SITE_ID 콤보 |
| Data_SCP.Common(Data_SCP.Type.StorageByDivPlant, false, division, sPlant) | SpdSub_ComboSelChange:1938 | Location(OSP) STORAGE_ID 콤보 |
| BLUtils.GetDivisionWithoutEE(false, "") | InsertRow:1437, 1493 | DIVISION_ID 콤보 |

## 4. 전환 확인 포인트
| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0001_GET_PLANT_SITE | STRING_SPLIT 참조. Oracle 분리 방식(예: 공용 분리 함수)으로 바꿈 |
| 2 | UP_FX_GetCommonDataList | code BuildingByPlant, OperationByBuilding, SaleSiteByDivision 분기에 STRING_SPLIT 참조함 |
| 3 | 저장 SP 4건 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 배열 문자열 분리함. Oracle 측 동일 객체 존재 여부 확인 필요 |
| 4 | SCP0001_SAVE_PLANT_SITE, SAVE_LOCATION, SAVE_LOCATION_OSP | MERGE 문 3건. Oracle MERGE 문법 전환 대상임 |
| 5 | SCP0001_SAVE_PLANT_SITE | UPDATE:A 는 별칭 UPDATE 임. MSSQL UPDATE ... FROM 형태 여부와 대상 테이블 확인 필요 |
| 6 | SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | SELECT 뒤 UPDATE/INSERT 분기 구조임. MERGE 전환 여부 판단 필요 |
| 7 | 이력 SP 4종 | PR_SCM_MST_SITE_HIST, PR_SCM_MST_LOCATION_HIST, PR_DM_MST_SITE_CUSTOMER_HIST, PR_SCM_MST_LOCATION_OSP_HIST 도 전환 범위에 넣음 |
| 8 | DM0004_GET_SALES_SITE_CUSTOMER_DATA | DM0004 화면과 공용 SP 임. 한쪽 변경 시 두 화면 영향 확인 필요 |
| 9 | FN_GET_DEPT_LIST, FN_GET_CALC_SHIP_FROZEN_DAY_CNT | 함수 2종 Oracle 존재 여부 확인 필요 |
| 10 | 메타 | SCM_MST_SHEET_COLUMNS 73행, TB_FX_SearchCondition 30행, TB_FX_GroupMenuAuth 13행, TB_FX_Favorite 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 이관 대상임 |

## 5. 난이도
판정 기준: 하위 EXEC 2건 이상 또는 MSSQL 함수 참조 = 상, MERGE 또는 UPDATE/INSERT 분기 = 중, 단순 SELECT = 하.

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0001_SAVE_PLANT_SITE | 상 | EXEC 3건, MERGE, UPDATE A, 함수 1건 |
| SCP0001_SAVE_LOCATION | 상 | EXEC 2건, MERGE |
| SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | 상 | EXEC 2건, UPDATE/INSERT 분기 |
| SCP0001_SAVE_LOCATION_OSP | 상 | EXEC 2건, MERGE |
| SCP0001_GET_PLANT_SITE | 상 | STRING_SPLIT |
| DM0004_GET_SALES_SITE_CUSTOMER_DATA | 하 | SELECT 5테이블, 함수 1건 |
| SCP0001_GET_LOCATION | 하 | SELECT 4테이블 |
| SCP0001_GET_LOCATION_OSP | 하 | SELECT 2테이블 |
