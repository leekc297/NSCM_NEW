# SCP0120 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 동작 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|---|
| SCP0121_GET_SEARCH_INFO | GetPlanGroupByUserID:306 | 조회 | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 없음. 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO INSERT 후 SELECT |
| SCP0120_GET_LOOKUP_MASTER | FindData_Main:399 | 조회 | SELECT SCP_OPMZ_LOOKUP_MASTER | 없음 |
| SCP0120_GET_LOOKUP_MASTER_DETAIL | FindData_Sub:438 | 조회 | SELECT SCP_OPMZ_LOOKUP_MASTER_DETAIL | 없음 |
| SCP0120_SAVE_LOOKUP_MASTER | SaveData:630, 632 | 저장 | INSERT/UPDATE SCP_OPMZ_LOOKUP_MASTER, UPDATE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCP_OPMZ_LOOKUP_MASTER_H, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, SCP0120_SCP_OPT_LOOKUP_MASTER_HIST |
| SCP0120_DELETE_LOOKUP_MASTER | SaveData:631 | 삭제 | SELECT/DELETE SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE SCP_OPMZ_LOOKUP_MASTER, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH |
| SCP0120_SAVE_LOOKUP_MASTER_DETAIL | SaveData:747, 749 | 저장 | INSERT/UPDATE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH |
| SCP0120_DELETE_LOOKUP_MASTER_DETAIL | SaveData:748 | 삭제 | DELETE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH |

- 주석 처리됨: SCP0120_ConstraintMgmt.cs:783 `SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL`. 전환 대상 아님
- SCP_OPMZ_LOOKUP_MASTER_H INSERT 는 SCP0120_SAVE_LOOKUP_MASTER 전이 객체에 포함됨. SCP0120_SCP_OPT_LOOKUP_MASTER_HIST 가 직접 INSERT 하는지 미확인

## 2. 공통코드 분기

| 호출 | 분기 | 경로 | 테이블 |
|---|---|---|---|
| `biz:CommonData.CommonDataList` | code=LookupCommon | Data.Common → Data.CallBizCommonData → UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.YesOrNo` | Type.YesOrNo | Data.Common → Data.CallBizData | 미확인 |

- LookupCommon 호출 인자에 CConstVariable.System 이 들어감 (grid_code 191줄). 값 미확인

## 3. FoxQuery 미등록, 직접 호출 SP

| 구분 | 건수 |
|---|---:|
| FoxQuery 미등록 | 0 |
| 직접 호출 SP | 0 |
| FoxQuery MATCH | 7 |
| BIZ_MATCH | 2 |

## 4. 전환 확인 포인트

| 번호 | 대상 | 확인 내용 |
|---:|---|---|
| 1 | SCP0121_GET_SEARCH_INFO | MSSQL 임시 테이블 3개(#DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO) 사용함. GTT 또는 WITH 절 전환 필요 |
| 2 | SCP0121_GET_SEARCH_INFO | 참조 테이블 11개. SCP0121 화면과 공용 SP 임. 화면 단독 수정 금지 대상 여부 확인 필요 |
| 3 | PR_SCM_SYS_LOG_BATCH | 저장, 삭제 SP 4개가 호출함. Oracle 공통 로그 SP 존재 여부 확인 필요 |
| 4 | SCP0120_SAVE_LOOKUP_MASTER | 하위 SP SCP0120_SCP_OPT_LOOKUP_MASTER_HIST 함께 전환 필요. 마스터 저장 시 SCP_OPMZ_LOOKUP_MASTER_DETAIL 도 UPDATE 함 |
| 5 | SCP0120_DELETE_LOOKUP_MASTER | 상세 SELECT → 상세 DELETE → 마스터 DELETE 순서 유지 필요 |
| 6 | SaveData 630~632, 747~749 | 마스터 3건, 상세 3건 호출 트랜잭션 단위 미확인 |
| 7 | FindData_Main, FindData_Sub, GetPlanGroupByUserID | FoxUserInfoContext.Current.NowGroupID 를 사용함 (384, 483, 295줄). SP 파라미터 전달 여부 확인 필요 |
| 8 | 테이블 구분 | 데이터 SCP_OPMZ_LOOKUP_*, 콤보 SCM_ADM_LOOKUP_* 로 다름. TO-BE 테이블 매핑 확인 필요 |

## 5. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0120_GET_LOOKUP_MASTER | 하 | 단일 테이블 SELECT, EXEC 없음 |
| SCP0120_GET_LOOKUP_MASTER_DETAIL | 하 | 단일 테이블 SELECT, EXEC 없음 |
| SCP0120_DELETE_LOOKUP_MASTER_DETAIL | 하 | 단일 테이블 DELETE, 로그 SP 1개 |
| SCP0120_SAVE_LOOKUP_MASTER_DETAIL | 하 | 단일 테이블 INSERT/UPDATE, 로그 SP 1개 |
| SCP0120_DELETE_LOOKUP_MASTER | 중 | 테이블 2개 DELETE 순서, 로그 SP 1개 |
| SCP0120_SAVE_LOOKUP_MASTER | 중 | 테이블 3개 변경, 하위 SP 2개 |
| SCP0121_GET_SEARCH_INFO | 중 | 참조 테이블 11개, 임시 테이블 3개 |
