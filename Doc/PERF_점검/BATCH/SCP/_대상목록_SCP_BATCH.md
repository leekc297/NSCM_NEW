# SCP BATCH JOB 속도개선 대상 목록

- 순위 근거: [PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_진행순서_20261204.md](PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_진행순서_20261204.md)(클라우드 2026-11-30 ~ 12-04 로그)
- 진행 방식: 사용자가 고른 1개 대상씩 상세 분석. 한 대상을 끝낸 뒤 다음 대상을 고름(2026-12-04 사용자 지시)
- 상태 값: 대기, 상세 점검 회신 대기, 2차 상세 점검 회신 대기, 분석 중, 사내 적용, 클라우드 패키지 전달, 종료, 실행 기록 없음
- 갱신: 2026-12-10 11:00 (4, 5위)

| 순위 | 대상 | 회차 수 | 평균(분) | 최대(분) | 상태 | 점검 파일 | 비고 |
|---|---|---|---|---|---|---|---|
| 1 | PR_SCP_XLS_PSI_GLOBAL_SMALL | 2 | 39.0 | 40.0 | 사내 적용(12-04 18:12, 동적 표본 설정), 클라우드 패키지 적용과 상세 점검 회신 대기 | [BATCH_상세점검_PR_SCP_XLS_PSI_GLOBAL_SMALL_20261204_1756_일괄.sql](BATCH_상세점검_PR_SCP_XLS_PSI_GLOBAL_SMALL_20261204_1756_일괄.sql), [클라우드 패키지](../../../../_artifacts/_deploy_packages/SCP_XLS_PSI_GLOBAL_SMALL_PERF_CLOUD_20261204/00_README.md) | 사용자 지정 두 번째 대상(12-04 17:47). 사내 원문 6539줄(LAST_DDL 11-27 11:48:47), 하위 _S 8800줄. 사내 40 회차 11-26 47:52, 11-27 53:23 뒤 11-27 11:46 부터 1:03. 사내 40 MA 세션 동적 표본 0 에서 525.7초(6289줄 MERGE 표본 417개), 설정 추가 뒤 75.9초, 결과 20,350행 같음 |
| 2 | PR_SCP_XLS_PSI_GLOBAL | 9 | 24.9 | 77.1 | 사내 적용(12-04 17:12, 동적 표본 설정 17:52), 클라우드 패키지 적용 회신 대기 | [BATCH_상세점검3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636_일괄.sql](BATCH_상세점검3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636_일괄.sql), [회신 정리](PR_SCP_XLS_PSI_GLOBAL_회신정리_20261204.md), [클라우드 패키지](../../../../_artifacts/_deploy_packages/SCP_XLS_PSI_GLOBAL_PERF_CLOUD_20261204/00_README.md) | 사용자 지정 첫 대상(12-04 16:07). 81 사업부 회차 61.8, 70.2, 77.1분. 원문 4727줄 INSERT 가 회차 표본 79.4~82.2%(12-04 16:24 회신). 사내 4727줄 문장 클라우드 계획 재현 개선 전 1,388초에 중단, 개선 후 1.54초, 결과 차이 0건 |
| 3 | PR_SCP_ANL_PSI_GLOBAL_SMALL | 4 | 13.6 | 14.6 | 대기 |  |  |
| 4 | PR_SCP_ANL_PSI_PRODUCTION | 21 | 9.0 | 14.7 | 사내 적용(12-10 10:50:45), 클라우드 점검 회신과 패키지 적용 회신 대기 | [BATCH_속도점검_PR_SCP_ANL_PSI_PRODUCTION_외1_20261210_1017_일괄.sql](BATCH_속도점검_PR_SCP_ANL_PSI_PRODUCTION_외1_20261210_1017_일괄.sql), [로컬 개선 요소](PSI_PRODUCTION_FG_CUTOFF_로컬개선요소_20261210.md), [클라우드 패키지](../../../../_artifacts/_deploy_packages/SCP_PSIPROD_FGCUTOFF_PERF_CLOUD_20261210/00_README.md) | 재고 뷰 6번 읽기 → GT_PSIP_ONHAND 1번. 사내 사본 118.8 ~ 178.1초 → 62.1 ~ 67.3초, 결과 1,592,850행 같음 |
| 5 | PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | 2 | 7.6 | 14.7 | 사내 적용(12-10 10:50:59), 클라우드 점검 회신과 패키지 적용 회신 대기 | [BATCH_속도점검_PR_SCP_ANL_PSI_PRODUCTION_외1_20261210_1017_일괄.sql](BATCH_속도점검_PR_SCP_ANL_PSI_PRODUCTION_외1_20261210_1017_일괄.sql), [로컬 개선 요소](PSI_PRODUCTION_FG_CUTOFF_로컬개선요소_20261210.md), [클라우드 패키지](../../../../_artifacts/_deploy_packages/SCP_PSIPROD_FGCUTOFF_PERF_CLOUD_20261210/00_README.md) | FG_C 삭제에 VERSION_NO 조건. 사내 사본 230.1초 → 40.9 ~ 63.7초, 결과 1,273,545행 같음 |
| 6 | PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK | 3 | 6.4 | 8.6 | 대기 |  |  |
| 7 | PR_SCP_ANL_PSI_GLOBAL | 17 | 4.5 | 8.8 | 대기 |  |  |
| 8 | PR_SCP_XLS_PSI_GLOBAL_SMALL_S | 4 | 3.7 | 5.3 | 대기 |  |  |
| 9 | PR_SCP_RPT_GLOBAL_PSI_MD_WW | 13 | 3.4 | 8.9 | 대기 |  |  |
| 10 | PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S | 3 | 3.3 | 4 | 대기 |  |  |
| 11 | PR_SCP_ANL_PRODUCTION_PLAN_CUTOFF | 2 | 3.1 | 5.9 | 대기 |  |  |
| 12 | PR_SCP_ANL_TACT_TIME | 15 | 2.8 | 5.9 | 대기 |  |  |
| 13 | PR_SCP_XLS_PSI_GLOBAL_S | 8 | 1.5 | 4.2 | 대기 |  |  |
| 14 | PR_SCP_RPT_GLOBAL_PSI_MD_MM | 13 | 1.3 | 3.7 | 대기 |  |  |
| 15 | PR_SCP_ANL_CAPA_BALANCE_40 | 2 | 0.4 | 0.4 | 대기 |  |  |
| 16 | PR_SCP_ANL_WORKING_TIME | 14 | 0.3 | 0.7 | 대기 |  |  |
| 17 | PR_SCP_ANL_CAPA_BALANCE_8182 | 5 | 0.3 | 0.6 | 대기 |  |  |
| 18 | PR_SCP_ANL_SHIPMENT_PLAN_SEMI_CUTOFF | 2 | 0.3 | 0.5 | 대기 |  |  |
| 19 | PR_SCP_ANL_PLAN_N | 2 | 0.3 | 0.3 | 대기 |  |  |
| 19 | PR_SCP_XLS_BOH_SMALL_CELL | 3 | 0.3 | 0.3 | 대기 |  |  |
| 21 | PR_SCP_ANL_PSI_PRODUCTION_AMEND | 1 | 0.2 | 0.2 | 대기 |  |  |
| 22 | PR_SCP_ANL_PROBLEM_REPORT_DEMAND | 21 | 0.0 | 0.0 | 대기 |  |  |
| 22 | PR_SCP_MST_CAPA_PROD_PLAN_APPLY | 2 | 0.0 | 0.0 | 대기 |  |  |
| 22 | PR_SCP_RPT_GLOBAL_PSI_STD_DIO | 7 | 0.0 | 0.0 | 대기 |  |  |
| 22 | PR_SCP_XLS_BOH | 14 | 0.0 | 0.0 | 대기 |  |  |
| 26 | PR_SCP_ANL_PSI_GLOBAL_ESS | 5 |  |  | 대기 |  | START 5회, END 로그 0회 |
| 27 | PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_ANL_CELL_TRAY_SIMULATION | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_ANL_PSI_ELECTRODE | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_ANL_SUPPLY_PSI_BY_MODEL_82 | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ESS | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ELECTRODE | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_S | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_XLS_PSI_GLOBAL_ESS_S | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
| 27 | PR_SCP_ANL_CAPA_BALANCE_EE | 0 |  |  | 실행 기록 없음 |  | 11-09 ~ 12-04 클라우드 로그 0건 |
