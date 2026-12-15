# 사내 ZIOUI1 적용 기록: PR_SCP_ANL_RTF_SIMULATION_FIXED 속도 개선 (2026-12-15)

- 접속: ZIOUI1, 스키마 SCM_MGR
- 착수 원문: 1776줄 / 101359자, LAST_DDL 2026-12-09 01:03:53, 2026-12-15 14:18 조회. 사본 _artifacts/_diagnostics/SCP_FIXED_PERF_20261215/PR_SCP_ANL_RTF_SIMULATION_FIXED.ASIS.sql
- 적용본: 1767줄 / 101344자. 사본 같은 폴더 PR_SCP_ANL_RTF_SIMULATION_FIXED.TOBE.sql. 표식 줄 7

| 시각 | 작업 | 결과 | 로그 |
|---|---|---|---|
| 14:21:31 ~ 14:48:39 | 시험 사본 ZT_RTFS_FIXED_PERF 생성, 실행, ROLLBACK | 측정 7회. 결과 표 변경 없음(ROLLBACK) | run_RTF*.log |
| 14:50:46 | FRESH-GATE(현재 원문 = 착수 원문) 뒤 적용본 컴파일 | VALID, 오류 0, 원문 = 적용본 | 41_apply_rtf.log |
| 14:50:55, 15:01 이후 | 시험 사본 ZT_RTFS_FIXED_PERF, ZT_PPF_FIXED_PERF 삭제(42_cleanup.log), PP 측정 중단 뒤 ZT_PPF_FIXED_PERF2 삭제 | 15:08 조회 ZT_*PERF 객체 0개, PERF_ 세션 0개 | 64_final_state.log |
| 15:04:38 | 패키지 리허설용 착수 원문 복원 | VALID | 62_rehearsal.log |
| 15:04:39 ~ 15:06:03 | 패키지 00 → 10 → 90 → 10 → 99 → 10 → 90 | 기대값 일치, 끝 원문 = 적용본 | 62_rehearsal.log |
| 15:04:48, 15:05:26 | 10_PATCH 가 보관 표 ZB_RTFSIMFIX_PERF_20261215 생성, 착수 원문 1행 보관 | 1행 | 62_rehearsal.log |
| 15:07:31 | 원문 불일치 시험용 원문(반복 삭제 1곳 4000 → 3999) 컴파일 → 10 → 05 | ORA-20999, 바꾼 것 없음 | 63_rehearsal_mismatch.log |
| 15:07:37 | 적용본 다시 컴파일 | VALID, 오류 0, 원문 = 적용본 | 63_rehearsal_mismatch.log |
| 15:26:00 ~ 16:13:56 | 82 / 20261116 / MA / 1 사본 측정(개선 전 1,700초 제한 초과 뒤 ROLLBACK, 개선 후 876.4초 뒤 ROLLBACK) | 결과 표 변경 없음 | 71_run82.log |
| 16:14 | 시험 사본 ZT_RTFS_FIXED_PERF 삭제 | ZT_*PERF 객체 0개, PERF_ 세션 0개, 적용본 VALID 15:07:37 그대로 | 76_cleanup2.log |

- 15:08 최종 조회: VALID, ALL_ERRORS 0, 1767줄, ORA_HASH 합 3863204080708, 101344자(64_final_state.log)
- 로그 폴더: _artifacts/_diagnostics/SCP_FIXED_PERF_20261215
- 남은 것: 보관 표 ZB_RTFSIMFIX_PERF_20261215(1행). SCM_SYS_LOG_BATCH 에 시험 사본 이름(ZT_RTFS_FIXED_PERF, ZT_PPF_FIXED_PERF)으로 남은 로그 42행(16:14 조회)
- 실제 SP 실행(COMMIT 포함)은 하지 않음
- PR_SCP_ANL_PRODUCTION_PLAN_FIXED 는 적용하지 않음(사용자 지시로 대상 제외). 14:24:31 원문 변경은 다른 작업임
