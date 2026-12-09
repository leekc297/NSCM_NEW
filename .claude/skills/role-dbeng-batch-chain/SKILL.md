---
name: role-dbeng-batch-chain
description: 배치 진입 SP(예 PR_SCP_ENG_CONTROL, PKG_SCP0134)가 부르는 SP 순서를 원문에서 뽑을 때 쓴다. 스케줄러 JOB 체인이 없어 선후 관계를 JOB 으로 볼 수 없을 때, 호출마다 원문 줄, IF/CASE/EXCEPTION 분기 안 여부, 직전 PR_SCM_SYS_LOG_BATCH PROGRAM_NAME 과 LOG_MESSAGE 를 붙인 md, csv 를 batch_chain.py 로 만든다.
---

# 배치 호출 순서 추출(DB 엔지니어 역할)

근거 파일
- 추출기 `tools/Role/dbeng/batch_chain.py` (머리 주석에 호출 판정, 분기, PROGRAM_NAME 규칙, 추출 한계)
- 시험 `tools/Role/dbeng/test_batch_chain.py`, 픽스처 `tools/Role/dbeng/batch_chain_fixture_nested.sql`(중첩, 순환, 패키지 로컬 호출), `batch_chain_fixture_if.sql`(IF, ELSIF, ELSE, CASE, LOOP, EXCEPTION)
- 사내 접속 `tools/Role/dbeng/batch_orphan_check.py` connect() (tools/DbConn dbconn 'tobe')
- 결과 예 `Doc/VMO_ROLES/dbeng/batch_chain_PR_SCP_ENG_CONTROL_20261209.md`, `.csv`

## 쓰는 법
```
python tools/Role/dbeng/batch_chain.py PR_SCP_ENG_CONTROL                       사내 ZIOUI1 ALL_SOURCE(SCM_MGR) 조회만
python tools/Role/dbeng/batch_chain.py PKG_SCP0134 --src-dir <원문 폴더>        *.sql, *.pkb, *.prc 머리(CREATE PROCEDURE 등)로 찾음
python tools/Role/dbeng/batch_chain.py PKG_SCP0134.P_X --depth 3
python tools/Role/dbeng/batch_chain.py PR_SCP_ENG_CONTROL --log-sp PR_SCM_SYS_LOG_BATCH,PR_SCP_SYS_LOG_BATCH
python tools/Role/dbeng/test_batch_chain.py [--db]
```
- 출력 `Doc/VMO_ROLES/dbeng/batch_chain_<진입>_<일자>.md`, `.csv`. 표준 출력 마지막 줄 JSON(rows, missing, dynamic, check)
- 패키지 이름만 주면 스펙에 선언된 프로시저, 함수를 본문 순서로 진입 단위로 펼침
- 단계 열 `3.2.1` = 진입의 3번째 호출 → 그 안 2번째 → 그 안 1번째. 순번은 펼친 순서 1..N
- 상태 = 펼침, 하위 호출 없음, 원문 없음, 순환(펼치지 않음), 깊이 한도, 로그(--with-log 때)
- 원문 대조 표: 진입 원문에서 --grep 패턴 든 줄 중 줄 첫머리(또는 THEN, ELSE, BEGIN, LOOP 뒤)가 호출 이름인 줄과 추출기 줄을 줄 번호로 맞춤. 어긋나면 종료코드 1

## 사내 ZIOUI1 에서 확인한 사실(2026-12-09)
- PR_SCP_ENG_CONTROL = SCM_MGR PROCEDURE 1,337줄. 원문 'PR_SCP_|PKG_SCP' 든 줄 83, 그중 호출 줄 25, 추출기 25 일치
- 깊이 1 호출 31건(PR_SCP_, PKG_SCP 25 + PR_SCM_MST_PLAN_FP_RELEASE_ID 1 + SCM_ADM_SMS_SEND_BATCH 5). 깊이 8 한도로 펼치면 1,058행, 최대 깊이 6, 원문 없는 호출 0, 동적 호출 줄 39, 실행 25~29초
- 2026-10-13 주석에 미존재로 적힌 PR_SCP_PLN_ELEC_DEMAND_CELL_PLAN, PR_SCP_PLN_ASSEMBLY_YIELD_AVG, PR_SCP_PLN_ELEC_YIELD_AVG 는 지금 원문이 있어 펼쳐짐
- PKG_SCP0049.P_SAVE_NEW_VERSION(본문 14774~15957줄)은 PR_SCM_SYS_LOG_BATCH 4번만 부름
- PR_SCM_SYS_LOG_BATCH 인자 10개, 1번째 P_PROGRAM_NAME, 4번째 P_LOG_MESSAGE
- PR_SCP_SYS_LOG_BATCH 도 SCM_SYS_LOG_BATCH 에 직접 씀(ALL_DEPENDENCIES 참조 = SCM_SYS_LOG_BATCH TABLE). 인자 11개, 1번째 P_PROGRAM_NAME, 4번째 P_LOG_MESSAGE. 부르는 객체 207개
- 기본값(PR_SCM_SYS_LOG_BATCH 만)이면 1,058행 중 580행이 PR_SCP_SYS_LOG_BATCH 호출이고 PROGRAM_NAME 채움 174행. 두 SP 를 --log-sp 로 같이 주면 478행, PROGRAM_NAME 채움 284행
- SCM_ADM_SMS_SEND_BATCH 의 PROGRAM_NAME 은 식 `$$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2)` 라 식 원문으로 나옴

## 추출 한계
- EXECUTE IMMEDIATE, DBMS_SCHEDULER, DBMS_JOB 동적 호출은 줄만 md 에 적고 대상 미추적
- 식 안 함수 호출(SELECT FN_X, v := FN_X)은 행 없음. 같은 이름 오버로드는 앞쪽 1개로 펼침
- 같은 SP 를 여러 곳에서 부르면 부를 때마다 다시 펼침(실행 순서 그대로). 행이 --max-rows(3000)를 넘으면 잘리고 md 에 적힘
