# SSP BATCH VALIDATION 일괄 실행과 증빙

대상: 클라우드 DB 시험 담당. SQL*Plus 또는 SQL Developer(F5). 이 폴더를 통째로 받아 이 폴더에서 실행. SQL*Plus 는 NLS_LANG=KOREAN_KOREA.AL32UTF8. DBeaver 에서는 실행되지 않음.

## 시작 전

1. SP 수정 패키지 SSP_BATCH_FIX6_CLOUD_20261130 적용(10_PATCH.sql). 적용 전이면 01_PREPARE 가 멈춤
2. 시험 대상 SP 를 부르는 잡을 끔. 켜져 있으면 01_PREPARE 가 잡 이름을 보이고 멈춤
3. 화면 사용자가 없는 시간에 실행. 시작은 13시를 권장(09, 11, 16, 22시에 걸리면 SMS-01 이, 09시에 걸리면 ALLESS-21 이 NODATA)

## 실행

| 순서 | 파일 | 내용 |
|---|---|---|
| 1 | 01_PREPARE.sql | 시험 엔진, 케이스 목록 339건, 점검, 문자와 메일 차단 |
| 2 | 02_RUN_1_SKIP.sql | 1. 건너뜀 173건 |
| 3 | 03_RUN_2_ERROR.sql | 2. 오류 123건 |
| 4 | 04_RUN_3_ALERT.sql | 3. 알림 14건 |
| 5 | 05_RUN_TIME_09, 11, 16, 22.sql | 시각 조건 24건(7, 5, 5, 7). 파일 이름의 시각에 실행 |
| 6 | 06_EVIDENCE_1_SKIP, 2_ERROR, 3_ALERT.sql | 증빙 HTML 3개. 다시 실행하면 새로 만들어짐 |
| 7 | 06_EVIDENCE_LIST.sql | 증빙 표(Excel 로 내려받는 용도) |
| 8 | 07_FINISH.sql | 원복 확인, 문자와 메일 차단 해제 |

1~4 와 6 을 한 번에 실행하려면 00_RUN_ALL.sql. 5, 6, 8 은 그 뒤에 따로 실행.

- 케이스마다 실행 → 판정 → 원복 → 원복 대조까지 하고 다음으로 넘어감. 오류가 나도 계속함
- 세션이 끊기면 같은 파일을 다시 실행. 남은 원복을 먼저 하고, 오늘 PASS 한 케이스는 건너뜀
- 실행 로그는 SSP_VT_*.log, 증빙은 SSP_VT_EVIDENCE_*.html 로 저장됨. HTML 은 브라우저 인쇄에서 PDF 로 저장
- 차단은 07_FINISH.sql 까지 유지됨. 그동안 실제 문자와 메일 알림도 나가지 않음
- 05_RUN_TIME_MON.sql(KPI-17~20)은 월요일 06~21시, 05_RUN_TIME_MON01.sql(KPI-16)은 월요일 01시에만 판정됨
- 시험 백업 테이블 ZZ_SSPVT_B_* 가 남음. 증빙을 받은 뒤 상위 폴더 99_CLEANUP.sql 로 삭제. 삭제하면 증빙을 다시 만들 수 없음

## 증빙 Excel

받은 SSP_VT_EVIDENCE_*.html 을 EVIDENCE_CLOUD_20261201 폴더에 넣고 TO_EXCEL.bat 실행(NSCM 프로젝트가 있는 PC). 시각 조건 실행 뒤 다시 받은 HTML 은 덮어쓰거나 하위 폴더에 넣음. 같은 케이스는 판정이 있는 것 중 늦은 실행을 씀. 다른 DB 의 HTML 이 섞이거나 파일이 끝까지 저장되지 않았으면 만들지 않고 사유를 보임.

## 판정

PASS = 기대대로 동작. FAIL = 기대와 다름. NODATA = 시험할 자료가 없거나 시각이 아님(데이터 변경 없음). SRCDIFF = 클라우드 SP 원문이 사내와 다름. ABORT = 시험 쿼리 오류(원복됨).

사내에서도 FAIL 인 5건: ALLESS-08, SEND-25, SEND-27(AS-IS 와 같은 동작), SMS-52, SMS-53(로그 SP 결함).
