# SSP BATCH JOB VALIDATION 시험 실행 순서

대상: 클라우드 DB 시험 담당. 계정 SCM_MGR, SQL*Plus 또는 SQL Developer(F5). 파일 인코딩 UTF-8(SQL*Plus 는 NLS_LANG=KOREAN_KOREA.AL32UTF8).

## 실행 순서

먼저 SP 수정 패키지 _artifacts/_deploy_packages/SSP_BATCH_FIX6_CLOUD_20261130/A_DB 를 적용함. 적용하지 않으면 수정한 SP 10개의 케이스가 SRCDIFF 로 중지됨.

1. 00_SETUP.sql: 시험 엔진 설치(패키지 ZZ_SSPVT, 테이블 ZZ_SSPVT_LEDGER, ZZ_SSPVT_BK, ZZ_SSPVT_LOG). 1회
2. 02_PRECHECK.sql: 실행 전 점검. 2번(켜진 잡), 3번(INVALID), 5번(원복 안 된 케이스)이 0건인지 봄. 4번에 나온 프로그램은 클라우드 원문이 사내와 달라 그 케이스가 중지됨
3. 01_BLOCK_SEND.sql: 문자, 메일 수신자를 백업하고 막음
4. 케이스 실행. 둘 중 하나
   - 1건씩: cases/<묶음>/<VT 번호>_1_RUN.sql 실행 → 화면의 PASS, FAIL 과 근거 확인 → <VT 번호>_2_RESTORE.sql 로 원복
   - 묶음 전체: ALL_<묶음>.sql. 건마다 실행하고 바로 원복함
5. 97_REPORT.sql: 판정과 원복 결과
6. 98_UNBLOCK_SEND.sql: 문자, 메일 수신자를 되돌림
7. 99_CLEANUP.sql: 시험 엔진과 백업 테이블 삭제

원복하지 않은 케이스가 있으면 다음 케이스가 시작되지 않음. 세션이 끊겼거나 오류로 멈췄으면 99_RESTORE_ALL.sql 실행.

## 판정 결과

| 값 | 뜻 |
|---|---|
| PASS | VALIDATION 이 기대한 대로 동작함 |
| FAIL | 기대와 다름. 목록 xlsx 의 'SP 결함 대조' 시트에서 먼저 확인 |
| NODATA | 시험할 자료가 없거나 실행 시각이 아님. 데이터 변경 없음 |
| SRCDIFF | SP 원문이 시험 작성 때와 다름. 확인 뒤 실행하려면 같은 세션에서 ZZ_SSPVT.G_FORCE := 'Y' |
| ABORT | 시험 쿼리 오류. 바꾼 데이터는 원복됨 |

원복 결과의 '차이 0건' = 백업한 범위가 실행 전과 같음. '전체 건수 다름'이 나오면 백업 범위 밖에 행이 남았거나 다른 작업이 그 테이블을 바꾼 것이므로 확인함.

## 케이스 종류

| 종류 | 파일 | 내용 |
|---|---|---|
| 건너뜀, 오류, 알림 | ALL_<묶음>.sql | 사내 ZIOUI1 에서 실행해 확인함. 결과는 목록 xlsx |
| 제외(종류 4) | ALL_<묶음>_KIND4.sql | 배치가 끝까지 돌아 계획, 확정, 송신 자료가 생겼다가 지워짐. 사내에서는 파싱만 함 |

## 주의

- 종류 4, SEND-21, SEND-22 는 송신 행을 만들었다가 지움. ERP, SCS, FP, PSCM 송신 배치와 화면의 ERP 호출 배치를 멈춘 뒤 실행. 외부가 먼저 가져간 행은 되돌릴 수 없음
- EE 케이스와 SEND-17 은 SSP_ANL_SHIP_REQ_EE, DM_PLN_MKT_FCST(사업부 40)를 넓게 백업하고 되돌림. 화면 사용자가 없는 시간에 실행
- EE-05 ~ EE-16 은 FP 의 AUTO_PLAN_CALL_FLAG 당일 행이 있어야 실행됨
- 시각 조건이 있는 케이스는 목록 xlsx 의 '실행 가능 시각' 열을 봄(문자 I/F 점검 09, 11, 16, 22시. OTD1 월요일. BOD 메일 09시)
- 알림 메일 5건(MAIL-04, 14, 21, 29, 33)은 메일 패키지까지 감. DB 이름이 OCGSCMD 로 시작할 때만 진행됨
- 로그 행(SCM_SYS_LOG_BATCH, SCM_ADM_SMS_MAIL_SEND_LOG, TB_MAIL_LOG)과 시퀀스 번호는 되돌리지 않음. 실행 시각은 ZZ_SSPVT_LEDGER 에 있음
- 운영 DB(DB 이름 OCGSCMP 로 시작)에서는 실행되지 않음
