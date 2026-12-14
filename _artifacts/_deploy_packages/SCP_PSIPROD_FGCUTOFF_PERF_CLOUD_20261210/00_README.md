# PR_SCP_ANL_PSI_PRODUCTION, PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF 속도 개선 클라우드 이관 패키지 (2026-12-10)

- 대상: SCM_MGR.PR_SCP_ANL_PSI_PRODUCTION(표식 [E20261210-ONHANDGT] 9곳, [E20261210-DS2] 1곳), SCM_MGR.PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF(표식 [E20261210-FGCDEL] 1곳, [E20261210-DS2] 1곳), 새 임시 테이블 SCM_MGR.GT_PSIP_ONHAND
- 사내 적용: ZIOUI1 2026-12-10 10:50:45(PSI_PRODUCTION 849줄), 10:50:59(FG_CUTOFF 257줄). VALID, 오류 0. 적용 전 원문은 PSI_PRODUCTION 835줄(LAST_DDL 2026-12-05 16:20:22), FG_CUTOFF 255줄(LAST_DDL 2026-12-05 16:11:08)
- 클라우드 원문 기준: 미확인. 점검 쿼리 Doc/PERF_점검/BATCH/SCP/BATCH_속도점검_PR_SCP_ANL_PSI_PRODUCTION_외1_20261210_1017_일괄.sql 의 [L0-1] 회신으로 사내 원문과 줄 수, 해시를 대조함. 원문이 달라도 10_PATCH 는 바꿀 문자열 건수만 맞으면 적용함

## 바뀐 곳

| 프로시저 | 표식 | 바꾼 내용 |
|---|---|---|
| PR_SCP_ANL_PSI_PRODUCTION | [E20261210-ONHANDGT] | 재고 뷰 SCP_OPT_PLANT_ONHAND_V 를 4.1, 4.2, 4.4, 4.5, 6.1, 6.4 단계에서 같은 조건(사업부, 계획 시작일, 계획 유형, 차수)으로 6번 읽던 것을 GT_PSIP_ONHAND 에 1번 담고 6곳은 이 표를 읽음. 6곳의 WHERE, GROUP BY 는 원문 그대로. 시작과 끝의 임시 테이블 비우기에 GT_PSIP_ONHAND 1줄씩 추가 |
| PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | [E20261210-FGCDEL] | 결과 표 SCP_ANL_SHIPMENT_PLAN_FG_C 삭제 문장에 VERSION_NO = 'SP_W_' 계획 시작일 조건 추가. 같은 프로시저 INSERT 가 넣는 값과 같음. PK(DIVISION_ID, VERSION_NO, ...) 범위 읽기가 되어 표 전체(사내 130,075,925행, 29.6GB) 읽기가 없어짐 |
| 두 프로시저 | [E20261210-DS2] | 본문 BEGIN 다음 줄에 동적 표본 2 세션 설정 2줄. 임시 테이블을 쓰는 SP 를 고칠 때 넣는 기준(2026-08-06 사용자 지시) |

- 힌트, 인덱스 변경 없음

## 실행 순서

| 순서 | 파일 | 하는 일 | 기대값 |
|---|---|---|---|
| 1 | A_DB/00_PRECHECK.sql | 접속 DB, 실행 중 세션, GT_PSIP_ONHAND 칸, 대상 상태 조회 | 2번 0행, 3번 0행(처음) 또는 13행, 4번 VALID, APPLIED_YN N |
| 2 | A_DB/01_CHECK_FGC_VERSION.sql | SCP_ANL_SHIPMENT_PLAN_FG_C 전체에서 VERSION_NO 와 계획 시작일 불일치 행 수 | MISMATCH_CNT 0. 0 이 아니면 10_PATCH 를 실행하지 말고 결과 회신 |
| 3 | A_DB/05_CREATE_GT.sql | GT_PSIP_ONHAND 생성(없을 때만), RL_SCM_SEL 조회 권한 | [생성] 또는 [건너뜀], [권한], COL_CNT 13 |
| 4 | A_DB/10_PATCH.sql | 원문 보관(ZB_SCP_PSIPROD_FGC_20261210) 뒤 정해진 문자열 치환, 컴파일 | [적용] 2줄, 컴파일 오류 0건 2줄 |
| 5 | A_DB/90_VERIFY.sql | 상태, 표식 수, INVALID, GT 칸, 보관 원문 | VALID, ERR_CNT 0, MARK_CNT 9 와 1, DS2_CNT 1 과 1, 3번 0행, 4번 13, 5번 2행 |
| 원복 | A_DB/99_ROLLBACK.sql | 보관 원문으로 두 프로시저 되돌림. GT_PSIP_ONHAND 는 남김 | [원복] 2줄, VALID |
| 진단 | A_DB/15_DIFF_SOURCE.sql | 10_PATCH 가 -20011 로 멈췄을 때만. 바꿀 문자열이 들어 있는 줄, 줄 수, 해시 | 결과 회신 |

- 파일마다 전체 실행(F5, SQL*Plus @파일). 값 입력 없음
- 10_PATCH 를 다시 실행하면 [건너뜀] 으로 끝남
- 바꿀 문자열 건수가 기대와 다르면 ORA-20011 로 멈추고 그 프로시저는 바꾼 것 없음. PSI_PRODUCTION 을 먼저 처리하므로 FG_CUTOFF 에서 멈추면 PSI_PRODUCTION 은 적용된 상태임. 컴파일 오류면 원문으로 되돌리고 ORA-20012
- 01_CHECK_FGC_VERSION 은 표 전체를 읽음. 사내 소요 20.0초(python), 19초(sqlplus 10:55:38 ~ 10:55:57)

## 치환 목록(10_PATCH 기대 건수)

| 프로시저 | 찾을 문자열 | 기대 건수 |
|---|---|---|
| PR_SCP_ANL_PSI_PRODUCTION | 줄 처음 BEGIN | 1 |
| PR_SCP_ANL_PSI_PRODUCTION | FROM SCP_OPT_PLANT_ONHAND_V A | 4 |
| PR_SCP_ANL_PSI_PRODUCTION | FROM SCP_OPT_PLANT_ONHAND_V | 2 |
| PR_SCP_ANL_PSI_PRODUCTION | DELETE FROM GT_PSIP_DIO3; | 2 |
| PR_SCP_ANL_PSI_PRODUCTION | /* 4. STOCK 입력 - PSI_TYPE = 'I'  (5종 UNION ALL) */ | 1 |
| PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | 줄 처음 BEGIN | 1 |
| PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD; | 1 |

## 사내 측정(ZIOUI1, 2026-12-10)

PR_SCP_ANL_PSI_PRODUCTION 은 81 사업부 PR 계획(PLAN_ID 1457, 계획 시작일 20260817, 차수 1). 결과 표 삭제, 입력(원문 771 ~ 801줄)과 COMMIT 을 뺀 시험 사본으로 실행 뒤 ROLLBACK 함. 결과 비교는 최종 입력 SELECT(원문 783 ~ 790줄)를 같은 트랜잭션에서 돌린 행 수, 해시 합, 수량 합.

| 측정 | 개선 전 | 개선 후 | 근거 로그 |
|---|---|---|---|
| 사본 전체 실행 1회차 | 178.1초, 논리 읽기 12,463,112 | 62.1초, 논리 읽기 12,404,885 | 07_measure_BASE1.log, 07_measure_AFTER1.log |
| 사본 전체 실행 2회차 | 118.8초, 논리 읽기 12,479,221 | 63.0초, 논리 읽기 12,386,678 | 07_measure_BASE2.log, 07_measure_AFTER2.log |
| 세션 동적 표본 0(클라우드 설정) | 117.6초 | 67.3초(동적 표본 2 설정 포함 최종본) | 07_measure_BASE_DS0.log, 07_measure_FINAL_DS0.log |
| 재고 뷰 읽기 | 268줄 INSERT 1회 58.37 ~ 90.5초(뷰 4번), 599줄 16.22 ~ 28.22초 | 담기 17.33 ~ 18.03초(뷰 1번, 223,799행), 280줄 1.48 ~ 1.92초, 611줄 0.11초 | 같은 로그의 stmt 줄 |

- 결과 같음: 6회 1,592,850행, 해시 합 3422755540530479, 수량 합 -5519119272.040469

PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF 는 81 사업부, 계획 시작일 20261116 고정 시험 사본(COMMIT 제거)으로 실행 뒤 ROLLBACK 함.

| 측정 | 개선 전 | 개선 후 | 근거 로그 |
|---|---|---|---|
| 사본 전체 실행 | 230.1초, 디스크 읽기 3,868,994 | 63.7초(디스크 1,404), 최종본 40.9초(디스크 927) | 15_fg_FB1.log, 15_fg_FT1.log, 15_fg_FU1.log |
| 90줄 삭제 문장 | 155.59초, 논리 읽기 17,885,470, 디스크 3,823,343 | 25.30초, 논리 읽기 14,207,293, 디스크 0 | 같은 로그 |
| 삭제 행 수 | 984,816 | 984,816 | 같은 로그 |

- 결과 같음: 3회 FG_C(81, SP_W_20261116) 1,273,545행, 해시 합 2732860716327873, 수량 합 2717684468.2879176
- 개선 후 삭제 문장 디스크 0 은 직전 개선 전 실행의 ROLLBACK 으로 블록이 메모리에 있던 영향이 있음. 표 전체 읽기 제거 효과는 논리 읽기 차이 3,678,177 과 디스크 읽기 3,823,343 으로 봄
- 진단 폴더: _artifacts/_diagnostics/SCP_PSIPROD_FGCUTOFF_PERF_20261210

## 사내 리허설(sqlplus 파일 전체 실행)

| 순서 | 결과 | 로그 |
|---|---|---|
| 00 → 05 → 10 → 90 | [적용] 2개, 90 기대값 일치, 두 원문 = TOBE | 23_test_R1.out |
| 10 다시 → 99 | [건너뜀] 2개, [원복] 2개 뒤 두 원문 = 착수 원문 | 23_test_R2.out |
| FG_CUTOFF 바꿀 줄 1개 다른 원문 → 10 → 15 | PSI_PRODUCTION [적용], FG_CUTOFF ORA-20011 바꿀 곳 0건, FG 원문 = 시험 원문 그대로 | 23_test_R3.out |
| FG 착수 원문 복원 → 00 → 10 → 90 | PSI [건너뜀], FG [적용], 두 원문 = TOBE | 23_test_R4.out |
| 최종 파일 00 → 01 → 05 → 10 → 90 | 오류 0, MISMATCH_CNT 0, [건너뜀] 2개, 두 원문 = TOBE | 23_test_R5.out |

## 시험하지 않은 경로

- 클라우드 실제 회차 소요. 적용 뒤 다음 회차 배치 로그로 확인(점검 쿼리 [L2], [L2-0] 다시 실행)
- 클라우드 원문이 사내와 다른 경우. 사내 두 원문은 2026-12-05 에 바뀌었고(PSI 16:20:22, FG 16:11:08) 변경 기록이 머리 주석에 없음. 클라우드가 그 전 판이면 10_PATCH 결과로 확인
- 남은 사내 병목(개선 후 사본 기준): PSI_PRODUCTION 654줄 재고 소진일 계산 18.04 ~ 23.04초, 그 밖의 문장은 1 ~ 7초. 결과 표 삭제(1,592,850행)와 입력은 사본에서 뺐으므로 미측정
