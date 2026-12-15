# PR_SCP_ANL_RTF_SIMULATION_FIXED 속도 개선 요소 (2026-12-15)

- 요청: SCP BATCH JOB 속도 개선. PR_SCP_ANL_RTF_SIMULATION_FIXED, PR_SCP_ANL_PRODUCTION_PLAN_FIXED 2개. 작업 중 PRODUCTION_PLAN_FIXED 는 사용자 지시로 대상에서 뺌
- DB: 사내 ZIOUI1(SCM_MGR). 착수 원문 1776줄, LAST_DDL 2026-12-09 01:03:53(2026-12-15 14:18 조회)
- 진단 폴더: _artifacts/_diagnostics/SCP_FIXED_PERF_20261215
- 클라우드 패키지: [SCP_RTF_SIM_FIXED_PERF_CLOUD_20261215](../../../../_artifacts/_deploy_packages/SCP_RTF_SIM_FIXED_PERF_CLOUD_20261215/00_README.md)
- 클라우드 점검 쿼리: [BATCH_속도점검_PR_SCP_ANL_RTF_SIMULATION_FIXED_20261215_1502_일괄.sql](BATCH_속도점검_PR_SCP_ANL_RTF_SIMULATION_FIXED_20261215_1502_일괄.sql)

## 1. 클라우드 소요 (2026-12-14 회신 로그)

| SP | 회차 | 소요 |
|---|---|---|
| PR_SCP_ANL_RTF_SIMULATION_FIXED | 16:23:01 EE-20261207-PR-01 | ERROR, 315줄 ORA-01403(수요 차수 SELECT INTO 0행) |
| PR_SCP_ANL_PRODUCTION_PLAN_FIXED | 82 MA | END [02:04]. 복사 INSERT 1,069,231행 11:45:24 ~ 11:47:19 |
| PR_SCP_ANL_PRODUCTION_PLAN_FIXED | 17:18:30 시작 | END [04:05]. 복사 3분 53초 |
| PR_SCP_ANL_PRODUCTION_PLAN_FIXED | EE PR 17:42:51 | END [02:15]. 1,115,730행 |
| PR_SCP_ANL_PRODUCTION_PLAN_FIXED | 81_ST, EE PR 16:22 | END [00:10], [00:05] |
| PR_SCP_ANL_PRODUCTION_PLAN_FIXED | 11:36 시작 | 6분 38초 뒤 1049줄 ORA-00979 |
| PR_SCP_ANL_PRODUCTION_PLAN_FIXED | 17:17:07, 17:18:17 시작 | END 없음 |

- RTF_SIMULATION_FIXED 는 클라우드에서 끝난 회차가 회신 로그에 없음. 클라우드 소요는 미측정. 점검 쿼리(14일 범위) [L2] 회신으로 확인함
- 사내 실제 회차: 4분 35초, 1분 56초(12-09), 5분 50초, 6분 14초. 인자 81 / 20261116 / FN / 3

## 2. 병목 (사내 시험 사본, 81 / 20261116 / FN / 3)

| 원문 줄 | 문장 | 개선 전 ASH | 원인 |
|---|---|---|---|
| 1505 | SCP_ANL_SHIPMENT_PLAN_FG 측정값 4000행씩 반복 삭제 | 47초 | 반복마다 같은 색인 구간을 처음부터 읽음. 반복 사이 COMMIT 없음 |
| 1521 | FG MKT_FCST 4000행씩 반복 삭제 | 7초 | 같음 |
| 1299, 1309 | GT_RTFS_G_ST 상관 UPDATE(EOH, EOH2) | 35초, 23초 | 문장마다 513번 실행, V$SQL 29.1초, 29.2초, 논리 읽기 13,165,544, 13,189,752. 행마다 GT_RTFS_GT4 를 다시 읽음 |
| 끝 ORIGIN 갱신 | SCP_ANL_SHIPMENT_PLAN_FG ORIGIN_FROM/TO UPDATE | 11 ~ 12초 | 파티션 키 조건 없음. 사내 계획은 추가 전후 같음(4207247933) |

## 3. 개선 (#129 순서)

| 순서 | 해당 | 내용 |
|---|---|---|
| ① SELECT 목록 함수 제거 | 없음 | 병목 문장에 SELECT 목록 함수 없음 |
| ② 구문 변경 | GSTMRG 2곳, FGDEL 3곳, ORGPRN 1곳 | 상관 UPDATE → MERGE, 반복 삭제 → 1문장 삭제, 파티션 키 조건 |
| ③ 힌트 | 없음 | 쓰지 않음 |
| 동적 표본 | DS2 1곳 | 임시 테이블 쓰는 SP 수정 기준(2026-08-06 사용자 지시) |

## 4. 사내 측정

| 인자 | 측정 | 개선 전 | 개선 후 |
|---|---|---|---|
| 81 / 20261116 / FN / 3 | 사본 전체 | 154.6초, 논리 읽기 56,678,432 | 62.0초, 19,242,004 |
| 81 / 20261116 / FN / 3 | 동적 표본 0 | 129.5초, 53,741,193 | 55.3초, 19,237,390 |
| 40 / 20261116 / FN / 2 | 사본 전체 | 94.6초, 29,843,770 | 47.6초, 19,495,774 |

- 결과 같음: 81 은 1,272,355행, 해시 합 2731736673530625, 수량 합 2703540088.2879176. 40 은 1,920,688행, 해시 합 4126459014460080, 수량 합 -646000755478.9005. CHECK 로그 값 같음
- 개선 후 삭제 1문장(1506줄)은 15초, 대기 direct path write temp. 임시 쓰기 31,775 블록
- 40 개선 후 1회차 125.0초는 14:41 DB 전체 log file switch (checkpoint incomplete) 대기 구간. 2회차 47.6초를 씀

## 5. 적용

- 사내 ZIOUI1 2026-12-15 14:50:46 적용, 패키지 리허설 뒤 15:07:37 최종. VALID, 오류 0, 1767줄
- 적용 기록: [APPLIED_OPERATIONS.md](../../../../_artifacts/_apply_corporate/SCP_RTF_SIM_FIXED_PERF_20261215/APPLIED_OPERATIONS.md)
- 클라우드: 패키지 실행 회신 대기. 적용 뒤 다음 회차 소요는 점검 쿼리 [L2] 로 확인

## 6. PR_SCP_ANL_PRODUCTION_PLAN_FIXED (대상 제외, 측정 기록만)

- 착수 때 사내 원문 567줄로 분석함. 2026-12-15 14:24:31 다른 작업에서 1264줄로 바뀜
- 567줄 판: 82 MA 복사 INSERT 105.8초(1,241,853행). 파티션 전체 읽기 21.9초, 색인 읽기 10.0초(냉 캐시)로 구문 변경 효과 없음
- 1264줄 판: 사본 531.4초. 1058줄 '7. PROD_PLAN_AMEND 빈날짜 채우기' INSERT 513초, 임시 쓰기 2,337,885 블록. AMEND 274,597행과 달력 504일 곱 뒤 HASH JOIN ANTI 가 임시 공간으로 넘침
- 개선안(GT_PP_WORK 미리 집계 497행, 표식 E20261215-AMDFILL, DS2)은 컴파일까지 함. 측정, 적용 안 함
- 시험 사본 ZT_PPF_FIXED_PERF, ZT_PPF_FIXED_PERF2 삭제함
