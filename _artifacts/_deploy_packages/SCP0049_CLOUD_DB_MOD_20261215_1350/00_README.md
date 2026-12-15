# SCP0049 클라우드 이관 패키지(DB) 2026-12-15 13:50

- 대상: PACKAGE BODY PKG_SCP0049, P_GET_CAPA 결과 조회문 첫 줄 1곳
- 변경 전: SELECT XA.DIVISION_ID
- 변경 후: SELECT 뒤에 OPT_PARAM('optimizer_dynamic_sampling' 2) 힌트, 변경 표시 [E20261215-SCP0049DS2] 주석
- 이유: 클라우드 표본 추정 수준 0 이라 임시 표 GT_SCP0049_ALL 추정 408행(실제 528K행). 품목 마스터를 행마다 읽음(3차 회신 사업부 40 묶음 ALL 1,531,377 블록 10.31초)
- 사내 ZIOUI1 결과: 표본 추정 0 세션 1,325,325 → 122,081 블록, 6.42 → 5.92초. 7조건 정렬 해시 일치
- 앞 패키지 SCP0049_CLOUD_DB_MOD_20261215_1143 의 3구간([E20261215-SCP0049ITEMJOIN])이 있어야 진행함
- 사내 시험: 이미 반영본 SKIP, 99 되돌림 결과 = 적용 전 원문, 20 재적용 결과 = 사내 적용 원문, 90 실행 오류 0

## 실행 순서 (클라우드, SCM_MGR, 파일마다 전체 F5)

1. A_DB/00_PRECHECK_CLOUD.sql: 읽기 전용. 앞 변경 3, 이번 변경 0, 첫 줄 1 확인
2. A_DB/20_PKG_PKG_SCP0049_DS2.sql: Output 창에서 APPLY 또는 SKIP 확인
3. A_DB/90_VERIFY.sql: 읽기 전용. 실행 폴더의 UI_SCP0049_20261215_1350_VERIFY.log 회신
4. A_DB/99_ROLLBACK.sql: 문제 있을 때만. 이번 1곳만 되돌림

## 14:10 추가 (20번이 끝나지 않을 때)

- 원인 확인 쿼리: A_DB/91_HANG_CHECK.sql. 멈춘 창은 두고 새 창에서 실행. 20번 세션 대기 이름이 library cache pin 이고 막는 세션이 PKG_SCP0049 를 실행 중이면 그 세션 호출이 끝날 때까지 PKG 교체가 기다림
- 사내 재현: PKG_SCP0049 를 100초 쓰는 세션이 있는 동안 20번이 30초 넘게 끝나지 않음(library cache pin, 막는 세션 = 실행 중 세션). 중간에 끊으면 원문 그대로임. 대기(INACTIVE) 연결만 있으면 2.0초에 교체됨
- A_DB/20_PKG_PKG_SCP0049_DS2_V2.sql: PKG_SCP0049 를 60초 넘게 실행 중인 세션이 있으면 바꾸지 않고 ORA-20016 으로 멈추고 그 세션을 적음. 사내 시험 멈춤 1.36초, 대기 연결만 있을 때 적용 2.47초, 재실행 SKIP
- A_DB/90_VERIFY_V2.sql: [H6] 인덱스 사용 문장 조회를 GT_SCP0049 문장만 보도록 줄임(사내 6.37 → 2.77초). 결과 파일 UI_SCP0049_20261215_1410_VERIFY.log
- 실행 순서: 00 → 20_V2 → 90_VERIFY_V2 (99 는 문제 있을 때만)
