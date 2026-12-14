# PR_SCP_ANL_PSI_PRODUCTION, PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF 로컬 개선 요소 (2026-12-10)

- 작업 매뉴얼: [BATCHJOB_속도개선_작업매뉴얼.md](../../../routine/BATCHJOB_속도개선_작업매뉴얼.md)
- 진단 폴더: _artifacts/_diagnostics/SCP_PSIPROD_FGCUTOFF_PERF_20261210
- 클라우드 이관 패키지: [00_README.md](../../../../_artifacts/_deploy_packages/SCP_PSIPROD_FGCUTOFF_PERF_CLOUD_20261210/00_README.md)

## 1. 진행 순서(S0-0)

- 점검 쿼리: [BATCH_속도점검_PR_SCP_ANL_PSI_PRODUCTION_외1_20261210_1017_일괄.sql](BATCH_속도점검_PR_SCP_ANL_PSI_PRODUCTION_외1_20261210_1017_일괄.sql). 사내 검증 10:17 PASS, 오류 0, 5초 초과 블록 0, 조회 일수 14
- 오늘 쿼리 회신 전이라 순서는 12-04 회신([진행순서_20261204](PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_진행순서_20261204.md))으로 정함. 회신이 오면 [L2-0] 으로 다시 확인

| 순위 | 대상 | 클라우드 회차 수 | 평균(분) | 최대(분) | 최근(분) | 근거 |
|---|---|---|---|---|---|---|
| 1 | PR_SCP_ANL_PSI_PRODUCTION | 21 | 9.0 | 14.7 | 0.2 | 12-04 회신, 미종료 1회(12-03 13:18 시작) |
| 2 | PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | 2 | 7.6 | 14.7 | 0.4 | 12-04 회신 |

## 2. 원문(S0)

| 프로시저 | 줄 수 | LAST_DDL | 해시 합 | COMMIT | 부르는 곳 |
|---|---|---|---|---|---|
| PR_SCP_ANL_PSI_PRODUCTION | 835 | 2026-12-05 16:20:22 | 1891180533102 | 810줄 1곳, 로그 SP 는 자율 트랜잭션 | PR_SCP_ANL_CREATE_DATA 275줄 |
| PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | 255 | 2026-12-05 16:11:08 | 591061878937 | 213줄 1곳 | PR_SCP_ENG_CONTROL 1218줄, PR_SCP_ENG_CONTROL_OPTRUN |

- 메일 발송, I/F 가드 없음
- 두 원문은 12-05 에 바뀌었고 머리 주석에 그날 기록이 없음. PSI 의 12-05 이전 판은 557줄 문장 안쪽 목록에 TO_SITE, PROD_LINE, INVENTORY_TYPE 이 더 있었음(AWR 문장 fcykrwtqsvwdq). 바꾼 세션 기록 미확인

## 3. 사내 실행 이력(S1)

| 프로시저 | 회차 | 소요 | 근거 |
|---|---|---|---|
| PR_SCP_ANL_PSI_PRODUCTION | 12-07 11:22 ~ 12-08 05:51, 10회(81 사업부 PR 1457) | 2:20 ~ 28:35 | SCM_SYS_LOG_BATCH END 설명. 12-07 11시, 17시 회차 AWR 표본은 지금 없는 객체(OBJECT_ID 175469)에서 12-05 이전 판 문장 fcykrwtqsvwdq 를 실행함(02_hist.log) |
| PR_SCP_ANL_PSI_PRODUCTION | 12-05 16:21(현재 판 첫 회차) | 7:55. AWR 표본 중 리두 로그 전환 대기 440초, CPU 400초 | 14_run_ash.log |
| PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | 11-26 ~ 11-27, START 12건 END 12건 | 8초 ~ 5분 55초(START ~ END 짝 기준. 11-26 19:13 ~ 19:19 는 START 3건과 END 3건이 겹침) | 06_fg_info.log |

- 12-05 이전 판의 PSI 557줄 문장 fcykrwtqsvwdq: 12-05 ~ 12-07 실행당 855.3 ~ 1,316.7초. 달력 575일 × GT_PSIP_TMP 473,338행 데카르트 곱 뒤 ANTI 조인, 임시 공간 쓰기(03_plan.log). 현재 판에서는 같은 자리 문장이 0.89 ~ 1.46초
- FG_CUTOFF 의 사내 AWR 에는 11-26 ~ 11-27 회차 문장 기록이 남아 있지 않음

## 4. 사내 측정과 병목(S2, S3)

측정 방법: 결과 표 쓰기와 COMMIT 을 뺀 시험 사본을 같은 인자로 실행하고 ROLLBACK. 문장별 소요는 V$SQL(PROGRAM_ID 기준)

| 프로시저 | 원문 줄 | 문장 | 소요(초) | 원인 |
|---|---|---|---|---|
| PSI_PRODUCTION | 268 | 4.1 ~ 4.5 재고 입력 INSERT(SCP_OPT_PLANT_ONHAND_V 4번 + 생산계획 뷰 1번) | 58.37 ~ 90.5 | 재고 뷰 1번 읽기가 12.6 ~ 28초. 뷰 안 SCP_EGN_OTPT_PSI_M 파티션 전체 읽기 |
| PSI_PRODUCTION | 599 | 6.4 일별 BOH(같은 뷰 5번째) | 16.22 ~ 28.22 | 같음 |
| PSI_PRODUCTION | 654 | 7.3 재고 소진일 | 18.04 ~ 23.04 | GT_PSIP_DIO2 자기 조인, 품목마다 일자 쌍 비교 |
| FG_CUTOFF | 90 | SCP_ANL_SHIPMENT_PLAN_FG_C 삭제 | 155.59 | 계획 시작일 색인 없음, 표 3,790,768블록 전체 읽기(디스크 3,823,343) |
| FG_CUTOFF | 97 | SCP_ANL_SHIPMENT_PLAN_FG_C 입력 1,273,545행 | 74.32 | 입력 행 수와 색인 3개 유지. 리두 로그 전환 대기 |

## 5. 해결 방안(S7, #129 순서)

| 문장 | 0 측정 | 1 함수 | 1-b 선행 축소 | 2 GTT 적재 | 3 색인 타는 구문 | 4 색인 추가 | 5 힌트 | 결정 |
|---|---|---|---|---|---|---|---|---|
| PSI 268, 599 | 끝 | 해당 없음 | 해당 없음 | 재고 뷰를 GT_PSIP_ONHAND 에 1번 담음 | 해당 없음 | 미검토 | 쓰지 않음 | 2 적용 [E20261210-ONHANDGT] |
| PSI 654 | 끝 | 해당 없음 | 미검토 | 미검토 | 미검토 | 미검토 | 쓰지 않음 | 남김 |
| FG 90 | 끝 | 해당 없음 | 해당 없음 | 해당 없음 | VERSION_NO 조건 추가로 PK 범위 읽기 | 계획 시작일 색인(29.6GB 표, DBA 작업) 제안만 | 쓰지 않음 | 3 적용 [E20261210-FGCDEL] |
| FG 97 | 끝 | 함수 2개는 (SELECT 함수 FROM DUAL) 형태로 이미 캐시됨 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 쓰지 않음 | 남김 |

- FG 90 조건 근거: FG_C 를 쓰는 객체는 이 프로시저뿐(ALL_DEPENDENCIES, 읽기만 PKG_SCP0016). INSERT 가 VERSION_NO 를 'SP_W_' 계획 시작일로 넣음. 사내 FG_C 130,075,925행 중 불일치 0행(22_fgc_version.log). 클라우드는 01_CHECK_FGC_VERSION.sql 로 확인
- 두 프로시저에 동적 표본 2 설정 2줄 추가 [E20261210-DS2](2026-08-06 상시 지시)

## 6. 개선 결과(S8, S9)

| 측정 | 개선 전 | 개선 후 |
|---|---|---|
| PSI 사본 1회차 | 178.1초 | 62.1초 |
| PSI 사본 2회차 | 118.8초 | 63.0초 |
| PSI 사본, 세션 동적 표본 0 | 117.6초 | 67.3초 |
| FG 사본(81, 20261116) | 230.1초 | 63.7초, 최종본 40.9초 |
| FG 90줄 삭제 | 155.59초 | 25.30초 |

- 결과 같음: PSI 최종 입력 SELECT 1,592,850행, 해시 합, 수량 합 6회 일치. FG_C 1,273,545행, 해시 합, 수량 합 3회 일치, 삭제 행 984,816 일치
- 사내 적용: 2026-12-10 10:50:45(PSI), 10:50:59(FG). 기록 [APPLIED_OPERATIONS.md](../../../../_artifacts/_apply_corporate/SCP_PSIPROD_FGCUTOFF_PERF_20261210/APPLIED_OPERATIONS.md)

## 7. 클라우드 회신 뒤 할 일(S5, S6)

- 오늘 점검 쿼리 회신으로 [L0-1] 원문 대조, [L2] 회차별 소요, [L3-1] [L5] 단계, SQL 별 소요를 봄. 클라우드 병목이 위 4절 문장과 다르면 이 문서 4절 뒤에 이어 씀
- 클라우드 원문이 12-05 이전 판이면 PSI 557줄 문장(회차당 855 ~ 1,317초였던 형태)이 클라우드에 남아 있음. 이번 패키지는 그 문장을 바꾸지 않음. 회신 [L0-1] 해시가 다르면 15_DIFF_SOURCE 형태로 원문 차이를 받음
- 미확인: 클라우드 회차별 병목 문장, 클라우드 원문 판, 클라우드 FG_C VERSION_NO 불일치 건수
