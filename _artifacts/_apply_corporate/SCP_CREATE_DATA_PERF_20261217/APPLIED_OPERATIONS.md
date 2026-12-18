# 사내 ZIOUI1 적용 기록: PR_SCP_ANL_CREATE_DATA 하위 프로시저 3개 속도 개선 (2026-12-17)

- 접속: ZIOUI1, 스키마 SCM_MGR
- 착수 원문: 2026-12-17 11:34:56 조회. 사본 _artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217/src/<이름>.ASIS.sql
- 적용본: 같은 폴더 src/<이름>.TOBE.sql. 표식 [E20261217-LLHASH], [E20261217-PKHASH] 프로시저마다 1줄

| 프로시저 | 착수 LAST_DDL | 착수 줄 / 글자 | 적용본 줄 / 글자 |
|---|---|---|---|
| PR_SCP_XLS_PSI_GLOBAL_SMALL | 2026-12-08 18:16:55 | 6542 / 305655 | 6543 / 305849 |
| PR_SCP_XLS_PSI_GLOBAL_SMALL_S | 2026-12-05 16:12:38 | 8802 / 411158 | 8803 / 411356 |
| PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S | 2026-12-15 11:18:43 | 3102 / 189691 | 3103 / 189890 |

| 시각 | 작업 | 결과 | 로그 |
|---|---|---|---|
| 11:35 ~ 11:48 | 바꿀 문장 3개를 같은 본문으로 실행해 측정, 매번 ROLLBACK. 임시 테이블 GT_XPGS_LINE_WORKINGTIME_BY_LOSS 144,438행 입력(세션 한정) | 결과 표 변경 없음 | 10_test.log, 12_test_low.log, 13_test_full.log |
| 11:50:13 ~ 11:50:19 | FRESH-GATE(현재 원문 = 착수 원문) 뒤 적용본 3개 컴파일 | VALID, 오류 0, 원문 = 적용본 | 21_apply.log |
| 11:51:50 ~ 11:51:56 | 패키지 리허설용 착수 원문 복원 | VALID | 32_rehearsal_R1.log 앞 |
| 11:51:56 ~ 11:52:54 | 패키지 00 → 10 → 90, 10 → 99, 10 → 90 → 05 | 기대값 일치, 오류 줄 0 | 32_rehearsal_R1~R3.log |
| 11:52:05 | 10_PATCH 가 보관 표 ZB_CRTDATA_PERF_20261217 생성, 착수 원문 3행 보관 | 3행 | 32_rehearsal_R1.log |
| 11:53:49 ~ 11:53:56 | 원문 불일치 시험(SMALL, SMALL_S 착수 원문, PACK_S MERGE 줄에 주석 추가) → 10 | [일치] 2, [중지] 1, ORA-20999, 컴파일 0건 | 33_mismatch.log |
| 11:54:02 ~ 11:54:08 | 적용본 3개 다시 컴파일 | VALID, 오류 0, 원문 = 적용본 | 33_mismatch.log |

- 11:55:46 최종 조회: 3개 VALID, ALL_ERRORS 0, 표식 줄 1, 줄 / 글자 적용본과 같음. 부르는 프로시저 PR_SCP_XLS_CREATE_DATA, PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK VALID. 실행 중 python 세션 0(34_final_state.log)
- 로그 폴더: _artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217
- 남은 것: 보관 표 ZB_CRTDATA_PERF_20261217(3행, 착수 원문)
- 실제 SP 실행(COMMIT 포함)은 하지 않음

## 잔여분 보완: PR_SCP_ANL_TACT_TIME, 일괄 패키지 (2026-12-17 12:52 ~ 13:33)

- 착수 원문: PR_SCP_ANL_TACT_TIME 996줄 / 50788자, LAST_DDL 2026-12-05 16:26:55, 12:52:43 조회. 사본 src/PR_SCP_ANL_TACT_TIME.ASIS.sql
- 적용본: 1105줄 / 57294자. 사본 src/PR_SCP_ANL_TACT_TIME.TOBE.sql. 표식 줄 11

| 시각 | 작업 | 결과 | 로그 |
|---|---|---|---|
| 12:57:15 ~ 13:01:49 | 원문 PR_SCP_ANL_TACT_TIME 실행 뒤 ROLLBACK | 355줄 ORA-01115(SCP_MST_TACT_TIME_EXCEPT 23번 파일 블록 읽기 오류). 결과 표 변경 없음 | 43_tact_BASE1.log |
| 13:03:44 ~ 13:05:24 | 읽기 오류 블록 9개만 뺀 예외 표 사본 ZT_TACT_EXCEPT 생성(2,523,277행, 원래 2,523,861행) | 생성 | 44_mk_except_copy.log |
| 13:05 | 새 임시 표 GT_ANL_TACT_TIME_NEW 생성(ON COMMIT DELETE ROWS, PK 6컬럼) | 생성 | 51_GT_ANL_TACT_TIME_NEW.sql |
| 13:07:47 ~ 13:24:54 | 시험 사본 ZT_TACT_BASE(원문), ZT_TACT_NEW(개선본) 실행 4회, 매번 ROLLBACK | 결과 같음, 결과 표 변경 없음 | 53_tact_BASE.log, 54_tact_NEW.log, 55_tact_NEW_cloudlike.log |
| 13:25:35 | FRESH-GATE(현재 원문 = 착수 원문) 뒤 TACT_TIME 개선본 컴파일 | VALID, 오류 0, 원문 = 적용본 | 56_apply_tact.log |
| 13:25:46 | ZT_TACT_BASE, ZT_TACT_NEW, ZT_TACT_EXCEPT 삭제 | ZT_TACT 객체 0개 | 56_apply_tact.log |
| 13:27:40 ~ 13:27:57 | 리허설용 착수 원문 4개 복원, GT_ANL_TACT_TIME_NEW, ZB_CRTDATA_PERF_20261217 삭제 | VALID | 62_rehearsal_A1.log |
| 13:27:57 ~ 13:31:28 | 일괄 패키지 리허설 A1 ~ A5(00, 10, 90, 99) | A1 TACT_TIME 공백 1칸 차이 → 생성기 수정, A3 ~ A5 기대값 일치, 오류 줄 0 | 62_rehearsal_A1~A5.log |
| 13:28:21 ~ 13:29:15 | 10_PATCH 가 보관 표 ZB_CRTDATA_PERF_20261217 다시 생성, 착수 원문 4행 보관 | 4행 | 63_final_state.log |

- 13:32:59 최종 조회: 4개 VALID, ALL_ERRORS 0, 원문 = 적용본(SMALL 13:31:27, SMALL_S 13:31:27, PACK_S 13:31:28, TACT_TIME 13:31:28). 부르는 프로시저 PR_SCP_ANL_CREATE_DATA, PR_SCP_XLS_CREATE_DATA, PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK VALID. GT_ANL_TACT_TIME_NEW 있음(SYS$TRANSACTION). ZT_TACT 객체 0개(63_final_state.log)
- 남은 것: 보관 표 ZB_CRTDATA_PERF_20261217(4행), 새 임시 표 GT_ANL_TACT_TIME_NEW(프로시저가 씀)
- 사내 SCP_MST_TACT_TIME_EXCEPT 읽기 오류 블록 9개는 고치지 않음. DB 관리자 조치 필요

## 클라우드 3절 불일치 보완: 13:50 판 (2026-12-17 13:40 ~ 13:52)

- 클라우드 13:30 판 회신: [일치] 12곳, TACT_TIME 3절 MERGE [중지] 0건, ORA-20999 408행. 바뀐 프로시저 0개
- 원인: 클라우드 TACT_TIME 실행 문장 b4rmhypwckb2p(사내 DBA_HIST_SQLTEXT 조회)에 사내 3절 조건 2줄('AND (A.YYYYMMDD < V_BUCKET_YYYYMM0 || '01' OR A.LAST_UPDATED_BY <> 'EXCEPT')')이 없음. 조회 결과 70_awr_cloud_sqlid.txt
- 보완: 3절 교체를 기준점 2곳으로 나눔(MERGE 머리 표 이름, MERGE 끝 뒤 당월 이전 행 문장). 바꿀 곳 14곳. 실제 표 쓰는 문장 5곳 확인 추가. 사내 적용본은 종전과 주석 1줄만 다름(1105줄 / 57292자)

| 시각 | 작업 | 결과 | 로그 |
|---|---|---|---|
| 13:47:03 | FRESH-GATE(현재 원문 = 13:31 적용본) 뒤 TACT_TIME 새 적용본 컴파일, 패키지 재생성 | VALID, 오류 0 | 65_step1.log |
| 13:47:40 ~ 13:48:49 | 3개 착수 원문, TACT_TIME 클라우드 판(3절 조건 2줄 뺀 판) 올린 뒤 00, 10, 90, 99, 착수 원문 기준 10, 90, 10 다시 | 클라우드 판 [바꿀 곳] 14곳, 결과 = 클라우드 판 기대본. 99 뒤 클라우드 판 복원. 사내 원문 기준 적용본 일치, 다시 실행 [건너뜀] | 66_rehearsal_C1.log, 66_rehearsal_C2_C4.log |
| 13:49 | 실제 표 확인식 넓힘(JOIN, 쉼표 뒤 포함), 패키지 재생성 | 생성 | 60_gen_all.py |
| 13:49:38 ~ 13:50:44 | 같은 리허설 5단계 다시 | 기대값 일치, 오류 줄 0 | 67_rehearsal_D.log |

- 13:51:47 최종 조회: 4개 VALID(SMALL 13:50:27, SMALL_S 13:50:28, PACK_S 13:50:29, TACT_TIME 13:50:30), 원문 = 적용본. 부르는 프로시저 3개 VALID. ZB_CRTDATA_PERF_20261217 4행(착수 원문, TACT_TIME 50788자). GT_ANL_TACT_TIME_NEW 있음. ZT_TACT 객체 0개(68_final_state.log)

## 클라우드 ORA-04021 보완: 14:16 판 (2026-12-17 14:12 ~ 14:17)

- 클라우드 13:50 판 회신: 3개 [적용], TACT_TIME 컴파일 15분 06초 대기 뒤 ORA-04021. 오류 위치 404행 = TACT_TIME 컴파일 문장
- 보완: 컴파일 전 V$ACCESS 로 실행 중인 세션 확인, 있으면 [사용 중] 줄과 ORA-20996

| 시각 | 작업 | 결과 | 로그 |
|---|---|---|---|
| 14:14:10 | FRESH-GATE(현재 원문 = 적용본) 뒤 TACT_TIME 사내 원문으로 되돌림(클라우드 상태 재현) | VALID | 71_inuse_test.log |
| 14:14:11 ~ 14:15:45 | 세션 B 1행 잠금, 세션 A TACT_TIME 실행(90초 뒤 끊김, 서버 되돌림) 중 10_PATCH | 3.8초, [사용 중], ORA-20996. B ROLLBACK, V$ACCESS 0 | 71_inuse_test.log |
| 14:15:52 ~ 14:16:07 | 10, 90, 10 다시 | TACT_TIME 적용(14:15:53), 다시 실행 [건너뜀] 4 | 72_inuse_after.log |

- 14:16:07 최종: 4개 VALID, 오류 0, 원문 = 적용본(SMALL 13:50:27, SMALL_S 13:50:28, PACK_S 13:50:29, TACT_TIME 14:15:53)

## 쉬는 세션 판정 보완: 14:48 판 (2026-12-17 14:45 ~ 14:49)

- 클라우드 06_WAIT_CHECK 회신: 3번에 DBeaver 세션 3137 INACTIVE(마지막 호출 뒤 273초)만 TACT_TIME 등 4개 참조. 1, 2, 4번 0행. 클라우드 TACT_TIME LAST_DDL 2026-11-27 13:22:49, 보관 원문 45729자
- 사내 재현: 쉬는 세션이 TACT_TIME 참조 중 다른 원문 컴파일 0.1초(74_idle_test2.log). 같은 원문 재컴파일은 Oracle 이 생략해 판정에서 뺌(74_idle_test.log)
- 보완: 실행 중 세션 확인을 V$SESSION STATUS = 'ACTIVE' 로 한정

| 시각 | 작업 | 결과 | 로그 |
|---|---|---|---|
| 14:45:46 ~ 14:46:07 | TACT_TIME 사내 원문으로 되돌린 뒤 쉬는 세션 재현 2회 | 컴파일이 막히지 않음 | 74_idle_test.log, 74_idle_test2.log |
| 14:46:37 ~ 14:48:32 | 14:48 판 실행 중 세션 재현, 쉬는 세션 재현, 90, 10 다시 | [사용 중] 4.0초, [적용] TACT_TIME, 다시 실행 [바꿀 곳] 0곳 | 76_active_idle_test.log |

- 14:48:32 최종: 4개 VALID, 오류 0, 원문 = 적용본(TACT_TIME 14:48:18)

## PR_SCP_ANL_PSI_GLOBAL_SMALL 속도 개선 (2026-12-17 15:25 ~ 15:54)

- 요청: 12-16 클라우드 61분 회차에서 ANL_PSI_GLOBAL_SMALL 455초(사업부 40 회차 12건 283 ~ 992초)
- 착수 원문: 15:25:40 ZIOUI1 조회, LAST_DDL 2026-12-14 10:46:30, VALID, 2955줄(src/PR_SCP_ANL_PSI_GLOBAL_SMALL.ASIS.sql)
- 사내 측정 계획: 1470(WEEKLY 20261116 FN 2회차, 결과 67,582행), 1460(20260907 FN 1회차, PSI_PRODUCTION 1,071,616행, FG 입력 0행)
- 원문 측정(1470): 캐시 빈 첫 회차 300초 넘음(368행 FG 적재 디스크 읽기 201.8초, 620행 Cell BOM 약 85초), 두 번째 125.1초, 클라우드 설정(adaptive 끔, 동적 표본 0) 118.4초

| 표식 | 원문 줄 | 원인 | 바꾼 내용 |
|---|---|---|---|
| [E20261217-GSMALL] | 620 | SCM_MODEL_COMP_TEMP(485만 행, 23만 블록) 전체 읽기, 2회 합계 112.9초 중 I/O 대기 111.1초 | Parent 품목(SCP_MST_FINAL_ITEM) 먼저 읽고 IDX2(DIVISION_ID, PARENT_ITEM_ID) 색인 경로 힌트 |
| [E20261217-GSMALL] | 2124 | GT_APGS_TBL_DIO 12만 행 부등호 자기 조인, CPU 15.4초 | OUT_QTY_SUM 이 일자 순으로 줄지 않는 점을 써서 정렬 한 번으로 첫 일자 계산 |
| [E20261217-GSMALL] | 2253 | GT 135만 행 ATTRIBUTE9 MERGE 12.2초 | MERGE 삭제, 2317행 GT_APGS_PSI_GLOBAL_SMALL2 입력에서 바깥 조인으로 계산(OSP 현장 행은 2275행 UPDATE 값 유지) |
| [E20261217-GSMALL] | 2292, 2296, 2312 | GT 113만 행 ATTRIBUTE10 UPDATE 3개 17.5초 | UPDATE 삭제, 2317행 입력 CASE 로 계산(OPERATION_GROUP 'A' 이면서 ATTRIBUTE1 NULL 인 행도 '3') |
| [E20261217-GSMALL] | 1840 | 동적 표본 0 에서 GT 를 20행으로 잡아 SCP_MST_BOD_N_V 를 행마다 다시 실행, 41.0초 | LEADING(Y X) NO_PUSH_PRED(Y) 로 뷰 먼저 읽고 해시 조인 |

- 세션 동적 표본 2 줄은 넣지 않음. 원문을 클라우드 설정으로 돌려도 118.4초로 사내 기본 125.1초와 같은 수준이고, 계획이 바뀐 문장은 1840행 하나(97_child_cmp.py)
- 368행 FG 적재는 SELECT 에 QTY 가 있어 색인만으로 끝나지 않음. 인덱스 추가 없음(추가 확인 후보)

| 시각 | 작업 | 결과 | 로그 |
|---|---|---|---|
| 15:43:58 ~ 15:47:12 | 원문, 개선본 사본(ZT_) 비교 1470 사내 기본(S1 ~ S4) | GT 3개, 최종 표 해시 같음. 87.2초 → 51.2초 | 93_ab_1470.log |
| 15:47:23 ~ 15:51:07 | 같은 비교 1470 클라우드 설정(S1 ~ S5) | 같음. 116.9초 → 50.7초(1840행 39.8초 → 2.6초) | 93_ab_1470_cloud.log |
| 15:51:08 ~ 15:53:02 | 같은 비교 1460 사내 기본(최종 개선본) | 같음(최종 표 212,050행). 51.4초 → 28.4초 | 93_ab_1460.log |
| 15:53:09 ~ 15:53:20 | 클라우드 패키지 리허설 6단계(PRECHECK, PATCH, VERIFY, PATCH 다시, ROLLBACK, PATCH) | [일치] 7, [적용] 1, 다시 실행 [건너뜀] 8, [원복] 1, 오류 줄 0. 최종 적용 15:53:20 | 99_rehearse_small.log |
| 15:53:28 ~ 15:54:23 | 적용된 실제 프로시저 1470 실행 뒤 ROLLBACK | 37.5초, 결과 67,582행 해시 같음, 읽기 1,904만 → 1,007만 블록 | 81_small_AFTER.log |

- 15:54 최종: PR_SCP_ANL_PSI_GLOBAL_SMALL VALID, 오류 0, 3015줄, 원문 = 적용본(src/PR_SCP_ANL_PSI_GLOBAL_SMALL.TOBE.sql), 표식 7줄. 보관 표 ZB_GSMALL_PERF_20261217 1행(착수 원문 146178자). ZT_ 사본 삭제

## PR_SCP_ANL_PSI_GLOBAL_SMALL 속도 개선 v2 (2026-12-17 16:00 ~ 16:22)

- 근거: 클라우드 16:00 점검 쿼리 회신 [S3]. 1580행 표본 16개, 489행 표본 28개
- 추가 2곳: S6(1580행 FROM_BOH_QTY UPDATE → 해시 조인 MERGE), S7(1137행 Activation 후 공정 Cell 수요 INSERT 힌트)
- FRESH-GATE: 시작 때 사내 원문 = v1(15:53:20 적용본, 147,937자)
- 비교(실제 프로시저 v1 과 v2 사본, 같은 세션, ROLLBACK): 1460 클라우드 설정 136.4 → 26.9초, 1470 클라우드 설정 40.6 → 51.8초. GT 3개, 최종 표 해시 같음
- 적용 절차: v1 99_ROLLBACK 으로 원본 복원(16:19:25) → v2 패키지 리허설 6단계(16:19:26 ~ 16:19:35, 오류 줄 0) → v1 상태 경로 확인(16:20:10 ~ 16:20:17, [건너뜀] 7줄, [일치] 2줄, 오류 줄 0)
- 최종: 2026-12-17 16:20:17, VALID, 오류 0, 3041줄 / 149,344자, 표식 9줄
- 적용 뒤 실제 프로시저(클라우드 설정): 1470 50.3초 결과 67,582행 해시 같음, 1460 26.7초 결과 212,050행 해시 같음. 끝에 ROLLBACK
- 로그: _artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217/105_ab_*_v2b_cloud.log, 107_rehearse_v2.log, 108_v1_path.log, 109_small_AFTER2_*_CLOUD.log
