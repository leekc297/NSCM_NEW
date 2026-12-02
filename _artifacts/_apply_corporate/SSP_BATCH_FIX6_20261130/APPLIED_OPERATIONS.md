# 사내 ZIOUI1 적용 기록 : SSP 배치 전환 차이 6종 (2026-11-30)

| 시각 | 작업 | 결과 |
|---|---|---|
| 20:47 | 착수 원문 10개 저장(ASIS/) | facts/src 와 같음 |
| 20:53:36 ~ 20:53:37 | 10_PATCH.sql 적용 | 10개 VALID, 오류 0. 적용 직전 FRESH-GATE 스크립트는 경로 오류로 실행되지 않음. 패치가 보관한 직전 원문과 착수 원문을 사후 대조해 10개 같음 |
| 20:54 이후 | INVALID 가 된 PKG_SSP0003, 0021, 0060 BODY 재컴파일(10_PATCH.sql 재실행) | 오류 0 |
| 20:57 ~ 21:08 | 케이스 재실행 7묶음(CUTOFF, P40, ALLESS, RCV_SCS, ERP, SEND, MAIL) | 남은 FAIL: ALLESS-08, SEND-25, SEND-27(AS-IS 와 같은 동작) |
| 21:09 | MAIL-39, MAIL-41 판정식 정정 뒤 재실행 | PASS |
| 21:09:29 ~ 21:09:36 | 99_ROLLBACK.sql → 10_PATCH.sql 리허설 | 원복 10개 = 착수 원문, 재적용 10개 = TOBE/ |
| 21:10 ~ 21:15 | fix6_equiv.py : CUTOFF 수정 전 사본과 수정본을 법인 10개에서 실행, ROLLBACK | 10개 법인 산출 행 수와 해시 같음. 사본 ZZ_FIX6_OLD 삭제 |

- 보관 표 : SCM_MGR.ZB_SSP_FIX6_20261130
- 원복 : _artifacts/_deploy_packages/SSP_BATCH_FIX6_CLOUD_20261130/A_DB/99_ROLLBACK.sql
