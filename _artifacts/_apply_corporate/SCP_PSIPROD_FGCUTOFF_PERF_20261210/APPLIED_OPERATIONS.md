# PR_SCP_ANL_PSI_PRODUCTION, PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF 속도 개선 사내 ZIOUI1 적용 (2026-12-10)

| 시각 | 객체 | 작업 | 결과 |
|---|---|---|---|
| 10:39 | SCM_MGR.GT_PSIP_ONHAND | 임시 테이블 생성(ON COMMIT DELETE ROWS, 칸 13개). 파일 _artifacts/_diagnostics/SCP_PSIPROD_FGCUTOFF_PERF_20261210/18_GT_PSIP_ONHAND.sql | 생성 |
| 10:45 | SCM_MGR.GT_PSIP_ONHAND | GRANT SELECT TO RL_SCM_SEL(다른 GT_PSIP_* 와 같은 권한) | 권한 1건 |
| 10:50:23 | SCM_MGR.ZB_SCP_PSIPROD_FGC_20261210 | 10_PATCH 가 적용 전 원문 보관 표 생성, 2행 | PSI 65,953자(LAST_DDL 12-05 16:20:22), FG 9,703자(LAST_DDL 12-05 16:11:08) |
| 10:50:23 ~ 10:50:59 | 두 프로시저 | 리허설 R1 ~ R4(적용, 원복, 바꿀 곳 불일치 멈춤, 재적용). 순서는 패키지 README 리허설 표 | 최종 TOBE |
| 10:50:45 | SCM_MGR.PR_SCP_ANL_PSI_PRODUCTION | 10_PATCH 최종 적용 | VALID, 오류 0, 849줄 |
| 10:50:59 | SCM_MGR.PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | 10_PATCH 최종 적용 | VALID, 오류 0, 257줄 |
| 10:22 ~ 10:59 | 시험 사본 프로시저 7개(PR_SCP_ANL_PSI_PRODUCTION_B1210P, _B1210F, _T1210F, _U1210F, PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF_B1210, _T1210, _U1210) | 생성, 측정 뒤 삭제 | 남은 객체 0(24_cleanup.log) |
| 10:23 ~ 10:55 | SCM_MGR.SCM_SYS_LOG_BATCH | 시험 사본 실행 로그 25행(PROGRAM_NAME 끝 _PERF1210) | 대상 프로시저 로그와 이름이 달라 남겨 둠 |
| 10:50:44 ~ 10:50:56 | SCM_MGR.PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | 리허설 R3 용 시험 원문(바꿀 줄 공백 1개 다름) 컴파일 뒤 착수 원문 다시 컴파일 | 착수 원문 해시 591061878937 확인 |

- 적용 기준 원문: 2026-12-10 10:17 ~ 10:46 조회. PSI 835줄 해시 1891180533102, FG 255줄 해시 591061878937
- 적용 뒤 원문: PSI 849줄 해시 1900990763402, FG 257줄 해시 599382940309
- 시험 사본 측정 10회(05_fill 1회, 07_measure 6회, 15_fg 3회) ROLLBACK. 결과 표 SCP_ANL_PSI_PRODUCTION, SCP_ANL_SHIPMENT_PLAN_FG_C 에 남긴 행 없음
- 결과 비교: 패키지 README 사내 측정 표
- 되돌림: _artifacts/_deploy_packages/SCP_PSIPROD_FGCUTOFF_PERF_CLOUD_20261210/A_DB/99_ROLLBACK.sql
