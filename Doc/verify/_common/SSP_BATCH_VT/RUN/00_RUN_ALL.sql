-- 준비부터 종류 1, 2, 3 실행, 증빙까지 한 번에. 같은 폴더에서 실행. 문자와 메일 차단은 남으므로 시각 조건 파일까지 끝난 뒤 07_FINISH.sql 실행
@@01_PREPARE.sql
@@02_RUN_1_SKIP.sql
@@03_RUN_2_ERROR.sql
@@04_RUN_3_ALERT.sql
@@06_EVIDENCE_1_SKIP.sql
@@06_EVIDENCE_2_ERROR.sql
@@06_EVIDENCE_3_ALERT.sql
PROMPT 끝. 문자와 메일 차단 중. 시각 조건 파일(05_RUN_TIME_*)을 실행한 뒤 증빙을 다시 만들고 07_FINISH.sql 실행
