# SSP 배치 전환 차이 6종 수정 (2026-11-30)

대상: 클라우드 DB 담당. 계정 SCM_MGR 권한, SQL*Plus 또는 SQL Developer(F5), UTF-8(SQL*Plus 는 NLS_LANG=KOREAN_KOREA.AL32UTF8).

## 실행 순서

| 순서 | 파일 | 볼 것 |
|---|---|---|
| 1 | A_DB/00_PRECHECK.sql | 2번(실행 중인 잡), 3번(BOD 없는 출하요청), 4번(BOD_ID 빈 확정)이 0행. 5번은 당일 소형 일 계획 |
| 2 | A_DB/10_PATCH.sql | 적용 10줄, 컴파일 오류 0건. 원문이 기준과 다르면 아무것도 바꾸지 않고 멈춤. 다시 실행해도 됨 |
| 3 | A_DB/90_VERIFY.sql | 10행 VALID, 오류 0, 적용 표시 Y. 부르는 객체 INVALID 0행 |
| 원복 | A_DB/99_ROLLBACK.sql | 보관 표 ZB_SSP_FIX6_20261130 의 원문으로 되돌림 |

3번에 행이 나오면 BOD 를 등록한 뒤 적용함. 적용 뒤에는 그 요청 1건 때문에 해당 법인 CUTOFF 전체가 오류로 멈춤(AS-IS 와 같은 동작).

## 바뀐 동작

| SP | 수정 전 | 수정 뒤 |
|---|---|---|
| PR_SSP_PLN_FP_SHIP_TARGET_WA | 안에서 COMMIT, ROLLBACK 해 CUTOFF 와 출하 확정 화면의 작업을 확정하거나 되돌리고 오류를 숨김 | 호출한 쪽 트랜잭션 안이면 COMMIT, ROLLBACK 없음. 오류를 호출한 쪽으로 올림. 잡 단독 실행은 종전과 같음 |
| PR_SSP_ANL_SHIP_PLAN_40 | 당일 일 계획이 없으면 PLAN_ID 를 '/' 로 저장하고 정상 종료 | ORA-20001, ERROR 로그, 문자 52 |
| PR_SSP_ANL_SHIP_PLAN_CUTOFF | BOD 없는 행을 BOD_ID '/' 로 저장 | ORA-20001, 건수와 첫 행 키를 오류 메시지에 남김 |
| PR_SSP_MAIL_SEND_BOD_REGISTRATION | 없는 열을 읽어 ORA-00904 | USER_NM, USER_EML, USER_HPHN 으로 조회 |
| PR_SSP_ANL_SHIP_ERP_DOC_BATCH | DO 번호 11자 이상이면 배치 전체 되돌림 | 30자까지 저장 |
| PR_SSP_XIF_SCS_PROD_PLAN_R, STOCK_RSLT_SUM_R, ASSY_RSLT_SUM_R, BOX_RSLT_SUM_R | IF_SEQ 31자 이상이면 배치 전체 되돌림 | 50자까지 처리 |
| PR_SSP_ANL_ESS_SHIP_CONFIRM | 기준일 9자 이상이면 로그 없이 중단 | 앞 8자로 진행 |

AS-IS 와 다른 점: AS-IS 는 DO 번호를 10자, IF_SEQ 를 30자에서 잘라 씀. 잘린 값이 저장되거나 행이 처리되지 않으므로 원본 길이에 맞춤.

출하 확정 화면 영향: SSP0003, SSP0021, SSP0060 저장에서 WA 법인 송신이 실패하면 저장도 실패하고 오류가 표시됨. 수정 전에는 저장이 되돌려지고 성공으로 표시됨.
