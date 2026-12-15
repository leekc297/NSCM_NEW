# SCP0049 사내 적용 기록 2026-12-15 (6차, 인덱스 없는 임시 표 사용)

- DB: 사내 ZIOUI1, SCM_MGR
- 적용 전 원문 조회 15:27:19, LAST_DDL 2026-12-15 14:00:59 = PKG_SCP0049_BODY.BEFORE.sql
- 15:30:31 GT_SCP0049_ALL_NX(31칸), GT_SCP0049_LTY_NX(15칸) 생성, RL_SCM_SEL SELECT 권한
- 15:30:40 PKG_SCP0049 BODY 표 이름 72곳 바꿈 VALID, 오류 0
- 15:32:25 99_ROLLBACK_NOIX 시험, 원문 = BEFORE 일치
- 15:32~15:33 시험 인덱스 ZZ49_IXA, ZZ49_IXL 을 원래 표에 붙여 재현(repro_orig_ix.json), 15:33:15 40번 다시 APPLY, 재현(repro_nx.json), 40번 다시 실행 SKIP, 시험 인덱스 삭제
- 최종 사내 본문 = PKG_SCP0049_BODY.AFTER.sql (LAST_DDL 15:33:15), 사내 GT_SCP0049 인덱스 0개
- 결과 동일: eq_before.json, eq_after.json 10개 조건 정렬 해시 일치
- 인덱스 상태 시험: ix_mode_test.log (INVISIBLE 유지 비용 같음, UNUSABLE ORA-14451)
- 되돌리기: selftest/99_ROLLBACK_NOIX.sql 또는 PKG_SCP0049_BODY.BEFORE.sql

## 7차 결과 조회 품목 번호 조회 (2026-12-15 15:57)
- 적용 전 원문 조회 15:54:50, LAST_DDL 15:33:15 = PKG_SCP0049_BODY.FRESH7.txt
- 15:57:01 selftest7/40_PKG_SCP0049_ITEMPK APPLY, 15:57:27 99번 되돌림(원문 = FRESH7), 15:57:33 다시 APPLY, 다시 실행 SKIP. 최종 = PKG_SCP0049_BODY.EXPECT_ITEMPK.txt
- 결과 동일: eq_before.json, eq_itempk.json 조건 10개 정렬 해시 일치. 칸 이름 colname_after.txt
- 변형 비교: rqtest_t1.log, rqtest_t2.log
- 1회 272초 원인: ASH 'log file switch (checkpoint incomplete)' 270표본(다른 세션 대량 수정)

## 8차 TACT TIME 월별 적재 1번 읽기 (2026-12-15 16:24)
- 적용 전 원문 조회 16:19:49, 적용 직전 다시 조회 16:24:31, LAST_DDL 15:57:32 = PKG_SCP0049_BODY.FRESH8.txt
- 16:24:33 s8/selftest/40_PKG_SCP0049_TACT1 APPLY(줄 22,726 → 22,704), 16:24:44 99번 되돌림(원문 = FRESH8), 16:24:50 다시 APPLY, 다시 실행 SKIP. 최종 LAST_DDL 16:24:49 = PKG_SCP0049_BODY.AFTER_TACT1.txt
- 변형 비교: s8/tt_a.log, s8/tt_b.log (t0 원래, t1 채택, t2 사업부 조건 추가는 효과 없음)
- 결과 동일: eq_itempk.json, eq_tact1.json 조건 10개 행 수, 칸 수, 정렬 해시, 다른 결과 해시 일치. 묶음 ALL 4건 순서 해시만 다름. 정렬 기준값 같은 행 s8/ties.py(81 2묶음 4행, 40 12묶음 24행)
- 7차 진단 쿼리 사내 실행: Doc/PERF_점검/UI/SCP0049/UI_속도점검_SCP0049_20261215_1630_7차_사내결과.txt

## 9차 LTY_RESULT 복사 제거 (2026-12-15 16:46)
- 적용 전 원문 조회 16:42:07, 적용 직전 다시 조회 16:45:58, LAST_DDL 16:24:49 = s8/src9.txt
- 16:46:01 s8/selftest42/42_PKG_SCP0049_LTYRS APPLY(줄 22,704 → 22,680), 16:46:06 97번 되돌림(원문 = src9), 16:46:12 다시 APPLY, 다시 실행 SKIP
- 결과 동일: eq_tact1.json, eq_ltyrs.json 조건 10개 순서 해시, 정렬 해시 일치
- 화면 흉내 비교: 16:47:56 97번 되돌림 → s8/scr_before.json 측정 → 16:48:18 42번 다시 APPLY. 최종 = s8/a42_3.txt(= a42_1.txt), LAST_DDL 16:48:17. 바뀐 뒤 s8/scr_after.json
- 버린 안: s8/rq_t3.sql(사업부 범위), s8/tt_c.log

## 10차 HJS (2026-12-15 17:18~17:30)
- 17:18:24 색인으로 찾기 안(LANL) 적용 → 묶음 ALL 측정에서 느려짐 → 17:24:17 되돌림. 원문 = src10(LAST_DDL 16:48:17 기준)과 같음 확인
- 17:24:55 HJS 적용, 17:25:00 되돌림(원문 같음), 17:25:05 다시 적용, 다시 실행 SKIP. 최종 LAST_DDL 2026-12-15 17:25:04, 변경 표시 HJS 3
- 조건 10개 eq_hjs.json, 화면 흉내 s10/scr_hjs.json, 10차 진단 사내결과 오류 0
