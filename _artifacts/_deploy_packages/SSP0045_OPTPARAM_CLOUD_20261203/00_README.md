# SSP0045 조회 문장 실행 계획 설정 고정 (클라우드 이관, 2026-12-03)

대상: SCM_MGR.PKG_SSP0045 PACKAGE BODY 1개. P_SSP0045_GET_SHIPMENT_REQUEST 조회 문장 25곳에 아래 힌트를 넣음.

`/*+ OPT_PARAM('optimizer_adaptive_plans' 'true') OPT_PARAM('optimizer_dynamic_sampling' 2) */`

클라우드 DB 설정(optimizer_adaptive_plans FALSE, optimizer_dynamic_sampling 0)은 바꾸지 않음. 이 프로시저 문장만 사내 설정(TRUE, 2)으로 계획을 세움.

## 선행 조건
앞 패키지 SSP0045_PERF_CLOUD_20261203 적용분이 있어야 함. 00_PRECHECK 의 PREV_APPLIED_YN = Y 확인.

## 실행 순서 (SQL*Plus 또는 SQL Developer F5, SCM_MGR 권한)
| 순서 | 파일 | 내용 |
|---|---|---|
| 1 | A_DB/00_PRECHECK.sql | 조회만 함. 현재 설정, PKG 상태 |
| 2 | A_DB/95_PERF_CHECK.sql | 적용 전 소요 측정 |
| 3 | A_DB/10_PATCH.sql | 원문 보관(ZB_SSP0045_OPTP_20261203) 후 적용. 바꿀 곳이 기준과 다르면 바꾸지 않고 멈춤. 다시 실행하면 건너뜀 |
| 4 | A_DB/90_VERIFY.sql | VALID, 오류 0, HINT_CNT 25, 조회 실행 CODE 0 |
| 5 | A_DB/95_PERF_CHECK.sql | 적용 뒤 소요 측정 |
| 되돌림 | A_DB/99_ROLLBACK.sql | 보관 원문으로 복원 |

## 회신
10_PATCH 의 [확인] 7줄(INSERT GT 사내 19곳 외 각 1곳), 90_VERIFY 출력 전체, 95_PERF_CHECK 적용 전후 출력.

## 사내 시험 (ZIOUI1, 2026-12-03 15:44~15:46)
00 → 10 → 90 → 10(건너뜀) → 99(원복) → 10 → 90 순서 rc 0, 오류 줄 0. 적용 뒤 본문(CR 제외) 2246줄 128,489자로 사내 적용본과 일치. 82/A 조회 CODE 0.
