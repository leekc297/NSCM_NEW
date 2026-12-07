# SCP BATCH JOB 속도개선 진행 순서 (2026-12-04)

- 근거 회신: [BATCH_속도점검_PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_20261204_1545_일괄.sql](BATCH_속도점검_PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_20261204_1545_일괄.sql) 클라우드 실행 결과(2026-12-04 15:46:22 ~ 15:46:44, 대화 회신)
- 조회 범위: 2026-11-30 0시 ~ 2026-12-04 15:46 (로그 SCM_SYS_LOG_BATCH). 27위 11개 대상은 2026-11-09 0시 ~ 2026-12-04 15:59 로 다시 조회함(결정 B5)
- 정렬: 끝난 회차 평균 소요 큰 순서, 같으면 최대 소요 큰 순서(결정 P11)
- 보정 소요: [L2] 회차 짝 맞춤이 어긋난 대상은 END 로그 설명의 [분:초] 값, 또는 첫 START ~ END 분 단위 값으로 다시 계산함(결정 B3). 보정한 행은 보정 칸에 적음
- 단위: 분

## 진행 순서

| 순위 | 대상 | 회차 수 | 평균 | 최대 | 최근 소요 | 오류 회차 | 미종료 회차 | 보정 |
|---|---|---|---|---|---|---|---|---|
| 1 | PR_SCP_XLS_PSI_GLOBAL_SMALL | 2 | 39.0 | 40.0 | 38.0 | 0 | 0 | END 설명 40:00(40 FN), 38:02(40 MA). [L2-0] 205회는 단계 로그를 시작으로 셈 |
| 2 | PR_SCP_XLS_PSI_GLOBAL | 9 | 24.9 | 77.1 | 0.5 | 4 | 2 | 없음. 81 사업부 회차 61.8, 70.2, 77.1. 81_UC, 81_ST 회차 0.5~0.8 |
| 3 | PR_SCP_ANL_PSI_GLOBAL_SMALL | 4 | 13.6 | 14.6 | 13.8 | 0 | 0 | 없음 |
| 4 | PR_SCP_ANL_PSI_PRODUCTION | 21 | 9.0 | 14.7 | 0.2 | 0 | 1 | 없음. 미종료 12-03 13:18 시작 |
| 5 | PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | 2 | 7.6 | 14.7 | 0.4 | 0 | 0 | 없음 |
| 6 | PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK | 3 | 6.4 | 8.6 | 5.5 | 0 | 0 | 없음 |
| 7 | PR_SCP_ANL_PSI_GLOBAL | 17 | 4.5 | 8.8 | 0.1 | 0 | 0 | 없음 |
| 8 | PR_SCP_XLS_PSI_GLOBAL_SMALL_S | 4 | 3.7 | 5.3 | 5.3 | 0 | 0 | END 설명 02:19, 04:59, 02:20, 05:18 |
| 9 | PR_SCP_RPT_GLOBAL_PSI_MD_WW | 13 | 3.4 | 8.9 | 0.8 | 0 | 0 | 첫 START ~ END. 81 사업부 회차 6~8.9, 계획 없음 건너뜀 회차 0 |
| 10 | PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S | 3 | 3.3 | 4 | 3 | 0 | 0 | 첫 START ~ END 분 단위. END 설명 소요 칸 비어 있음 |
| 11 | PR_SCP_ANL_PRODUCTION_PLAN_CUTOFF | 2 | 3.1 | 5.9 | 0.2 | 0 | 0 | 없음 |
| 12 | PR_SCP_ANL_TACT_TIME | 15 | 2.8 | 5.9 | 0.1 | 0 | 1 | 없음. 미종료 12-01 17:45 시작 |
| 13 | PR_SCP_XLS_PSI_GLOBAL_S | 8 | 1.5 | 4.2 | 0.1 | 0 | 0 | END 설명(12-01 ~ 12-04). 호출 1번에 START, END 2번씩 기록 |
| 14 | PR_SCP_RPT_GLOBAL_PSI_MD_MM | 13 | 1.3 | 3.7 | 0.4 | 0 | 0 | 없음 |
| 15 | PR_SCP_ANL_CAPA_BALANCE_40 | 2 | 0.4 | 0.4 | 0.4 | 0 | 0 | 없음 |
| 16 | PR_SCP_ANL_WORKING_TIME | 14 | 0.3 | 0.7 | 0.0 | 0 | 0 | 없음 |
| 17 | PR_SCP_ANL_CAPA_BALANCE_8182 | 5 | 0.3 | 0.6 | 0.2 | 0 | 0 | 없음 |
| 18 | PR_SCP_ANL_SHIPMENT_PLAN_SEMI_CUTOFF | 2 | 0.3 | 0.5 | 0.1 | 0 | 0 | 없음 |
| 19 | PR_SCP_ANL_PLAN_N | 2 | 0.3 | 0.3 | 0.3 | 0 | 0 | 없음 |
| 19 | PR_SCP_XLS_BOH_SMALL_CELL | 3 | 0.3 | 0.3 | 0.3 | 0 | 0 | 없음 |
| 21 | PR_SCP_ANL_PSI_PRODUCTION_AMEND | 1 | 0.2 | 0.2 | 0.2 | 0 | 0 | 없음 |
| 22 | PR_SCP_ANL_PROBLEM_REPORT_DEMAND | 21 | 0.0 | 0.0 | 0.0 | 0 | 0 | 없음 |
| 22 | PR_SCP_MST_CAPA_PROD_PLAN_APPLY | 2 | 0.0 | 0.0 | 0.0 | 0 | 0 | 없음 |
| 22 | PR_SCP_RPT_GLOBAL_PSI_STD_DIO | 7 | 0.0 | 0.0 | 0.0 | 0 | 0 | END 설명 00:00, 00:01. [L2] 미종료 6건은 START 2번 기록 탓 |
| 22 | PR_SCP_XLS_BOH | 14 | 0.0 | 0.0 | 0.0 | 0 | 0 | 없음 |
| 26 | PR_SCP_ANL_PSI_GLOBAL_ESS | 5 | 끝난 회차 없음 | | | 0 | 5 | START 5회, END 로그 0회 |
| 27 | PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_ANL_CELL_TRAY_SIMULATION | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_ANL_PSI_ELECTRODE | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_ANL_SUPPLY_PSI_BY_MODEL_82 | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ESS | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ELECTRODE | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_S | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ESS_S | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |
| 27 | PR_SCP_ANL_CAPA_BALANCE_EE | 0 | 4주 클라우드 실행 기록 없음 | | | | | 11-09 ~ 12-04 로그 0건 |

## 회신에서 확인한 값

| 구분 | 내용 |
|---|---|
| 클라우드 원문 판 [L0-1] | 37개 VALID. 사내 원문과 줄 수, 내용이 같은 객체 17개, 다른 객체 20개 |
| 줄 수 차이 큰 객체 | PR_SCP_ANL_CAPA_BALANCE_EE 클라우드 1619줄, 사내 810줄. PR_SCP_ANL_PROBLEM_REPORT_DEMAND 클라우드 551줄, 사내 276줄 |
| 줄 수 차이 작은 객체 | PR_SCP_XLS_PSI_GLOBAL_ELECTRODE 3453/3461, PR_SCP_XLS_PSI_GLOBAL_ESS_S 3199/3208 |
| 오류 회차 | PR_SCP_XLS_PSI_GLOBAL 11-30 13:52, 16:36, 19:03, 20:03 시작 4회 ERROR(2.5~4.9분 뒤) |
| 실행 중 [L4] | 15:46 PR_SCP_XLS_PSI_GLOBAL 524줄 INSERT INTO GT_XGLB_LINE_ASSIGN, 대기 cell multiblock read request |
| SQL 소요 상위 [L5] | PR_SCP_ANL_PSI_GLOBAL 1111줄 DELETE 6회 103.7초. 1120줄 INSERT 6회 67.0초. 688줄 MERGE 6회 53.1초. 671줄 MERGE 6회 50.8초 |
| 계획 진행 [L2-1] | 81 PR 1472(12-03), 40 FN 1472, 40 PR 1472(12-01) 종료 시각 없음 |
| JOB 이력 [L3-1] | 0건. 클라우드에서 대상 JOB 실행 이력 없음 |
| ASH [L8] | 0건 |

## 4주 점검 회신(27위 11개 대상)

- 근거 회신: [BATCH_속도점검_PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR_외10_20261204_1557_일괄.sql](BATCH_속도점검_PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR_외10_20261204_1557_일괄.sql) 클라우드 실행 결과(2026-12-04 15:59:15 ~ 16:01:04, 대화 회신)

| 구분 | 내용 |
|---|---|
| 실행 로그 [L1], 회차 [L2], 순위 [L2-0] | 0행. 11-09 0시 이후 SCM_SYS_LOG_BATCH 에 11개 대상 이름 로그 없음 |
| 같은 쿼리 사내 ZIOUI1 결과 | [L1] 16행, [L2] 53행, [L2-0] 11행(2026-12-04 15:58 검증). 로그 조건은 사내에서 맞음 |
| 클라우드 원문 판 [L0-1] | 11개 VALID. 사내와 같은 객체 3개(ANL_CELL_TRAY_SIMULATION, MST_CAPA_PROD_PLAN_APPLY_ELTR, XLS_PSI_GLOBAL_ELECTRODE_S). 다른 객체 8개. ANL_PSI_ELECTRODE, ANL_SUPPLY_PSI_BY_MODEL_82, ANL_UI_EE_SEARCH_DATA_CREATE, XLS_PSI_GLOBAL_ELECTRODE_BOM, XLS_PSI_GLOBAL_ESS 는 줄 수 같고 내용 다름 |
| JOB 이력 [L3-1], 실행 중 세션 [L4], SQL 소요 [L5], ASH [L8] | 0행 |
| 계획 진행 [L2-1] | 40 FN 1472 12-01 시작, 종료 시각 없음, 경과 4076.9분. 81_UC 30.2분, 81_HD 16.4분, 81_HG 5분(12-04 시작, 종료 시각 없음) |
| 클라우드 소요 측정 | 11개 대상 미측정. 실행 기록이 없어 순위를 정하지 못함 |
| 실행 기록이 없는 원인 | 미확인. 4주 동안 호출이 없었는지, 클라우드 원문이 다른 이름으로 로그를 남기는지 회신만으로 가릴 수 없음 |
