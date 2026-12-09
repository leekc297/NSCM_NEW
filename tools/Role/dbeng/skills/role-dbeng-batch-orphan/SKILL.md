---
name: role-dbeng-batch-orphan
description: SCM_SYS_LOG_BATCH 에서 START 뒤 END, ERROR 가 없는 배치 회차(미종료 회차)의 원인을 회차마다 가리는 점검 쿼리를 만들고 사내 ZIOUI1 에서 검증할 때 씀. 클라우드 회신 JUDGE 해석 포함
---

# 미종료 배치 회차 판정(DB 엔지니어 역할)

2026-12-09 Doc/VMO_ROLES/dbeng/role-dbeng-batch-orphan_SKILL.md 에서 옮김. VM 이 .claude/skills/role-dbeng-batch-orphan/SKILL.md 로 복사함

근거 파일
- 생성기 `tools/Role/dbeng/batch_orphan_check.py` (머리 주석에 회차 정의, 결과 열, 클라우드 회신 해석 규칙 0~8)
- 시험 `tools/Role/dbeng/test_batch_orphan_check.py`
- 공용 함수 출처 `tools/Analysis/perf_check/perf_check.py` (block, batch_text, SCHEMA_NOTES. [L2] 회차 짝짓기, [L2-0] DONE_RUNS)

## 쓰는 법
```
python tools/Role/dbeng/batch_orphan_check.py gen --programs PR_A,PKG_B.P_C --days 14 --owner SCM_MGR [--max 50] [--domain SCP]
python tools/Role/dbeng/batch_orphan_check.py verify Doc/PERF_점검/BATCH/<도메인>/<이름>_statements.json --sqlplus
python tools/Role/dbeng/test_batch_orphan_check.py --db
```
- 출력 `Doc/PERF_점검/BATCH/<도메인>/BATCH_미종료점검_<대상>_<시각>.sql`, `_일괄.sql`, `_statements.json`, verify 뒤 `_검증.txt`, `_사내실행.log`
- 블록 [B0] 스키마 고정, [B1] 로그 + GV$ASH + DBA_HIST ASH + GV$SESSION + JOB, [B2] DBA_HIST 뺌, [B3] 로그 + JOB 만. 권한 오류면 다음 블록 결과를 씀

## 사내 ZIOUI1 에서 확인한 사실(2026-12-08)
- SCM_SYS_LOG_BATCH 는 SCM_MGR 소유, 인덱스 0개, 열 24개(PROGRAM_NAME, LOG_TYPE, EVENT_DATE, LOG_MESSAGE, IN_PARA_DATA 등). LOG_TYPE 값 55종(START, END, ERROR, TXN, 단계 번호 등)
- 30일 범위에서 미종료 회차가 있는 프로그램 상위 25개. PR_SCP_XLS_PSI_GLOBAL_SMALL 1,477건. 대부분 같은 초에 START 가 다시 찍힌 0초 구간
- GV$ACTIVE_SESSION_HISTORY 보존 = 2026-12-08 18:21 부터(약 5시간). DBA_HIST_SNAPSHOT = 2026-11-29 부터
- 세션, DB, 스케줄러 시간대 모두 +09:00
- ALL_SCHEDULER_JOBS(SCM_MGR) 319개, JOB_TYPE = PLSQL_BLOCK, STORED_PROCEDURE. 최근 8일 JOB 회차 = SUCCEEDED 2건뿐
- DBA_HIST ASH 를 대상 매핑 표와 OR 조인하면 [B1] 7.19초. 대상 객체 ID, JOB 이름으로 WHERE 에서 먼저 거른 뒤 조인하면 [B1] 1.09~1.97초(첫 파싱 5.61초 1회)
- 실데이터 판정 표본: PR_SCP_ANL_CAPA_BALANCE_40 2026-12-07 09:08:50 회차 = AWR 표본 410건, 마지막 10:17:05, 세션 없음 → 세션 끊김

## 판정 순서(JUDGE)
실행 중 → JOB 비정상 종료 → 겹친 실행(END 수 맞음) → END 로그 없는 프로그램 → JOB 정상 종료, END 누락 → 세션 끊김 → 근거 없음(다음 실행 시작됨) → 근거 없음

## 주의
- 세션 연결: GV$SESSION 의 현재 호출 시작(SYSDATE - LAST_CALL_ET) 뒤 첫 회차에 붙임. 한 호출에서 같은 프로그램을 여러 번 부르면 첫 회차에만 붙고 PROG_SESS_NOW 로 따로 봄
- 겹친 실행: 이 회차부터 END 가 붙은 첫 회차(OVL_START)까지 회차 수보다 그 회차 END, ERROR 줄 수(OVL_END_CNT)가 같거나 많으면 끊긴 회차로 세지 않음(batch_orphan_check.py 46줄)
- LOG_TYPE 은 UPPER 로 비교함. PR_SCM_SYS_LOG_BATCH 예외 경로가 소문자 'error' 를 남기고(PR_SCM_SYS_LOG_BATCH.sql:128) 이 줄도 회차 종료로 셈
- 같은 초 START 순서는 ROWID 순서. 동시에 도는 회차는 구간이 다음 START 에서 잘려 ASH 표본이 뒤 회차에 붙음
- 시험의 판정 경로 확인은 SCM_SYS_LOG_BATCH 를 합성 인라인 뷰로 바꾸고 L.ROWID 를 L.SEQ 로 바꿔 실행(DB 쓰기 없음)
- '실행 중', 'JOB 비정상 종료' 경로는 사내에 해당 데이터가 없어 실데이터 미검증
