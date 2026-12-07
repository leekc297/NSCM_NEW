# PR_SCP_XLS_PSI_GLOBAL_SMALL 속도 개선 클라우드 이관 패키지 (2026-12-04)

- 대상: SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_SMALL, SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_SMALL_S. 표식 [E20261204-DS2]
- 바뀐 곳: 두 프로시저 본문 BEGIN 다음 줄에 동적 표본 2 세션 설정 2줄(EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2'). 다른 줄 그대로
- 근거: 임시 테이블(통계 없음)을 쓰는 SP 진입 직후 설정하는 기준(2026-08-06 사용자 지시). 사내에서 세션 동적 표본 0(클라우드 계획 조건)으로 실행하면 6289줄 MERGE INTO GT_XPGS_PSI_GLOBAL_SMALL_AUTO 가 표본 417개를 차지함
- 사내 적용: ZIOUI1 2026-12-04 18:14:49. PR_SCP_XLS_PSI_GLOBAL_SMALL 6541줄, PR_SCP_XLS_PSI_GLOBAL_SMALL_S 8802줄, VALID, 오류 0
- 클라우드 원문 판: 미확인. 상세 점검 쿼리 [S0] 회신으로 확인. 12_PATCH_DS2 는 클라우드 원문 위에 2줄만 넣으므로 원문 판이 달라도 적용됨

## 실행 순서

| 순서 | 파일 | 하는 일 | 기대값 |
|---|---|---|---|
| 1 | A_DB/00_PRECHECK.sql | 접속 DB, 실행 중 세션, 대상 상태 조회 | 2번 0행, 3번 VALID, DS2_YN N |
| 2 | A_DB/12_PATCH_DS2.sql | 두 프로시저 원문 보관(ZB_SCP_XLS_PSI_GLOBAL_SMALL_20261204) 뒤 BEGIN 다음 줄에 설정 추가, 컴파일 | [적용] 2줄, MARK_CNT 각 1 |
| 3 | A_DB/90_VERIFY.sql | 상태, 부르는 객체 INVALID, 보관 원문 확인 | VALID, ERR_CNT 0, DS2_YN Y, 2번 0행, 3번 2행. 클라우드 원문이 사내와 같으면 LINES_CHARS = CORP_LINES_CHARS(6541 / 305578, 8802 / 411306) |
| 원복 | A_DB/99_ROLLBACK.sql | 보관 원문으로 되돌림 | [원복] 2줄 |

- 파일마다 전체 실행(F5, SQL*Plus @파일). 값 입력 없음
- 12_PATCH_DS2 를 다시 실행하면 [건너뜀] 으로 끝남. 0열 BEGIN 줄이 없으면 ORA-20999 로 멈추고 바꾼 것 없음. 컴파일 오류면 원문으로 되돌리고 ORA-20998

## 사내 측정(ZIOUI1, 40 사업부 1470::MA::1, 계획 20261116, 실행 뒤 ROLLBACK)

| 실행 | 소요 | 논리 읽기 | 디스크 읽기 | 결과 | 표본 상위 | 근거 로그 |
|---|---|---|---|---|---|---|
| 개선 전, 사내 기본 설정 | 262.9초 | 9,280,400 | 168,337 | 20,350행 | 1428줄 79개, 264줄 46개, 718줄 30개(디스크 읽기) | 06_measure_BASE_MA.log |
| 개선 전, 세션 동적 표본 0 | 525.7초 | 미기록 | 미기록 | 20,350행, 해시 같음 | 6289줄 MERGE 417개 | 06_measure_BASE_MA_DS0.log, 07_live.py 18:11:09 조회 |
| 개선 후, 세션 동적 표본 0 에서 호출 | 75.9초 | 9,427,220 | 1 | 20,350행, 해시 같음 | PR_SCP_XLS_PSI_GLOBAL_SMALL_S 294줄 27개 | 06_measure_DS2_MA_DS0.log |

- 결과 해시 cb8c05bf16d5d79cf816c79eaca440a1 세 번 같음
- 첫 실행 262.9초는 디스크 읽기 168,337 건이 섞인 값(첫 실행). 같은 데이터를 다시 읽은 뒤 잰 75.9초와 바로 비교하지 않음
- 진단 폴더: _artifacts/_diagnostics/SCP_XLS_PSI_GLOBAL_SMALL_PERF_20261204

## 사내 리허설(sqlplus 파일 전체 실행)

| 순서 | 결과 | 로그 |
|---|---|---|
| 00 → 12 → 12 다시 | [적용] 2개, [건너뜀] 2개 | 12_test_S1_* |
| 99 | [원복] 2개, 두 원문 = 착수 원문 | 12_test_S2_*, 10_snap_S2.log |
| 00 → 12 → 90 | [적용] 2개, 90 기대값 일치, 두 원문 = 사내 적용본(해시 같음) | 12_test_S3_*, 10_snap_S3.log |

## 시험하지 않은 경로

- 클라우드 실제 회차 소요. 상세 점검 쿼리 BATCH_상세점검_PR_SCP_XLS_PSI_GLOBAL_SMALL_20261204_1756_일괄.sql 회신으로 회차별 병목을 확인
- 사내 배치 로그 40 회차: 11-26 21:16 끝 47분 52초, 11-27 11:37 끝 53분 23초, 11-27 11:46 ~ 11:50 끝 3회 각 1분 03초. 사내 원문 LAST_DDL 11-27 11:48:47. 두 긴 회차의 원인과 클라우드 원문 판 차이는 미확인
