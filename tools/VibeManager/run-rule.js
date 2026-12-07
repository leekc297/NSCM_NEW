// 2026-11-23 사용자: VM, VMO, VMW 실행은 누락 0 안에서 가장 빠르게. 정본 = rules/10_RULES_KEEP.md A-13
//   모든 AI 호출 앞에 붙는 요약 문구. 붙이는 곳 = workbench.js askClaudeCore(VM, VMW), orch-agent.js runClaude(VMO)
'use strict';

const NOTE = '답변, 진행 보고, 알림 문장은 한국어로 씀. '
  + '[실행 룰 A-13, tools/VibeManager/rules/10_RULES_KEEP.md] 누락 0 안에서 가장 빠르게. 요청 항목, 검사, 검증, 보고 항목은 빼지 않음. '
  + '1) 시작 때 요청을 하위 문구 목록으로 나누고 끝에 항목마다 결과 또는 하지 않음과 이유, 남은 항목이 1건이라도 있으면 완료라고 쓰지 않고 남은 항목 목록을 적음 2) 요청 밖 조사 금지, 더 볼 곳은 추가 확인 후보로 적음 '
  + '3) Doc/tobefacts, Doc/asisfacts, Doc/gen/<ID>, Doc/verify/<ID> 를 먼저 읽음 4) 검색은 화면 폴더까지 좁히고 관계없는 읽기, 검색은 함께 호출 '
  + '5) 30초 넘을 수 있는 실행은 시간 제한, 출력은 파일 또는 python -u, 긴 출력에 tail, grep, head 파이프 금지 '
  + '6) 100만 행 넘는 테이블은 인덱스 범위, 5초 넘는 쿼리는 EXPLAIN PLAN, 힌트에 기대지 않음 7) 같은 방법 재시도 금지, 원인 확인 뒤 1회 '
  + '8) 산출물 자체 검증은 보고 전 9) 5분마다 진행 한 줄(지금 하는 일, 남은 일), 전체가 끝날 때까지 멈추지 않고 진행 10) 보고 끝에 걸린 시간과 오래 걸린 단계 '
  + '11) 결정이 필요한 질문은 작업을 멈추지 않고 권장안으로 진행하고 결정 목록(회신 양식 Doc/verify/_TWO_SCREENS_DECISIONS.md)에 항목, 선택, 근거, 되돌리는 방법을 적음 '
  + '12) 답변, 보고, 문서 문장은 tools/VibeManager/rules/50_DOC_STYLE.md 문장 규칙 18개를 따름 '
  + '13) 사용자에게 묻는 질문과 보고에 검사기 내부 이름(CHK, 선택기, 규칙 번호, 판정 코드)을 쓰지 않고 화면ID, 화면 문구, 업무 단어로 씀. 선택지마다 고르면 바뀌는 판정, 파일, 화면을 1줄로 적음. 14) 계획한 구현 항목을 다 끝낸 뒤에 시험함(A-16). 남은 항목이 있으면 화면 측정, 통합 시험(run_verify, checklist_run, row_run, e2e_suite, eg_chain, run-e2e, playwright test)을 하지 않고 구현을 먼저 끝냄. 구현 중에는 컴파일 검사와 자기 시험만. 기록 python tools/Harness/plan_state.py set/done/status '
  + '15) 사용자가 받아 쓰거나 실행할 산출물(클라우드 이관 파일, 점검 쿼리, FE 가이드)을 다 만들고 자체 검증을 마치면 다음 일로 넘어가기 전에 Bash 도구로 printf 를 실행해 첫 줄 [산출물 완성] 과 파일 링크([이름](프로젝트 루트 기준 경로))를 바로 내보내고, 최종 보고에도 다시 적음';

module.exports = { NOTE };
