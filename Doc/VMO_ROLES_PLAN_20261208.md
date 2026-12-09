# VMO 역할 담당자 플랜 (2026-12-08)

- 요청(2026-12-08): VMO 컨설팅 범위 확대. 감시, 자가진단, 보완은 그대로 두고 역할 5개(컨설턴트, DBA, Solution 엔지니어, FE 엔지니어, DB 엔지니어)를 둔다. 역할마다 스킬을 스스로 쌓고, 필요하면 git 에서 스킬을 받아 쓴다. VMO 에 역할별 작업 감시 창을 둔다. 간단한 작업은 바로 하고, 플랜이나 BATCH JOB 이 필요한 작업은 BATCH JOB 으로 넘긴다. 역할별 담당자 수를 늘려 병렬로 돌린다.
- 대상 프로젝트: NSCM_NEW(C:\Projects\NSCM). VM 프로젝트 기능(VM_MULTI_PROJECT_PLAN_20261202.md)이 들어오면 역할 원장을 프로젝트별로 나눔.
- 현재 구조(12-08 07:50 소스 확인)

| 구분 | 파일 | 현재 동작 |
|---|---|---|
| 컨설팅 | orch-consult.js 217줄 | 하루 1회 또는 직접 요청. 주제 낱말로 전문가 5종(db, ui, csharp, react, spring) 고름. 결과 = 보고서 + 개선안 최대 6건 |
| 큰 그림 | orch-vision.js | 사용자 목적과 맞는지 점검. 개선안 등록 |
| 에이전트 | orch-agent.js 725줄 | 사건 1건씩 조치. 자리 1개(busy, withLock, reserve). runClaude = claude CLI 1회 실행 |
| BATCH JOB | orch-batch.js 675줄 | 개선안 묶음을 범위 확정 → 플랜 → 순차 또는 병렬(최대 10) 반영. request(o) = 요청 줄에 추가 |
| 스킬 | orch-consult.js skillInstalled, vibe-ctx.js STAGE_SKILLS | 설치된 스킬 이름만 프롬프트에 넣음. 설치, 축적 기능 없음 |
| AI 한도 | ai-gate.js | 주간 90% 이상이면 VMO 자동 작업 멈춤. 12-08 07:15 기준 94% |

## 1. 역할 정의

| 역할 키 | 이름 | 맡는 일 | 쓰기 범위(작업 모드 따름) | 시작 스킬 |
|---|---|---|---|---|
| consultant | 컨설턴트 | VMO 전체 역할과 그림, 컨셉, 방향 컨설팅. 솔루션 문서(소개 자료, 매뉴얼, 플랜 문서) 작성. 다른 역할에 과제 배정 | Doc/VMO_ROLES/, Doc/ | writing-plans, baoyu-diagram, drawio, anthropic-skills:docx, anthropic-skills:pptx |
| dba | DBA | DB 개선, 튜닝, 보완. 실행 계획, 인덱스, 통계, 잠금. 사내 ZIOUI1 적용, 클라우드 패키지 작성 | Doc/_analysis/, DB 객체(사내 상시 승인), 클라우드 .sql | db, systematic-debugging |
| solution | Solution 엔지니어 | BE, FE 프레임워크 설계, 보완, 관리(foundation, shared, BaseService, 공통 규약) | nscm-fe/packages/foundation/, nscm-fe/packages/shared/, nscm-be/(UI/DB MODE 만 수정, DB MODE = 가이드) | java-springboot, vercel-react-best-practices |
| fe | FE 엔지니어 | 화면 상세 개발, 보완 | nscm-fe/features/, nscm-fe/apps/web/(UI/DB MODE 만 수정, DB MODE = 가이드) | vercel-react-best-practices, frontend-design, webapp-testing |
| dbeng | DB 엔지니어 | DB 배치 작업(스케줄러 JOB, 배치 PKG) 개발, 보완 | DB 객체, 배치 SQL | db |

- 기존 감시, 사건 조치, 자가진단, 개선안 반영, BATCH JOB 은 바꾸지 않음. 역할 작업은 같은 runClaude 를 쓰되 에이전트 자리(busy)를 잡지 않음.
- 기존 컨설팅 전문가 5종(db, ui, csharp, react, spring)은 컨설턴트가 주제에 따라 부르는 관점으로 남김.

## 2. 단계별 구현 항목

| 단계 | 항목 | 내용 | 대상 파일 |
|---|---|---|---|
| R1 | 역할 원장 | 역할 5개 정의, 담당자 수(역할마다 1~N), 쓰기 범위, 시작 스킬. 설정 harness.json orch.roles(없으면 기본값). 원장 .vibe/orch/roles/<역할>/ | orch-roles.js(새 파일) |
| R2 | 작업 큐 | 작업 = { id, role, title, text, from(사용자, 사건, 개선안, 컨설턴트), size, status, worker, files, t0, t1, result, batchId }. 상태 대기 → 분류 → 진행 → 완료, 실패, BATCH 이관 | orch-roles.js |
| R3 | 담당자 풀(병렬) | 역할마다 담당자 수만큼 동시 실행. 전체 상한 orch.roleMaxTotal(기본 4). 같은 파일을 고치는 작업은 동시에 돌리지 않음(작업 files 겹침 검사). PC 메모리 부족, CPU 과부하면 새 작업 시작 보류(orch-mem, orch-busy 기준) | orch-roles.js |
| R4 | 작업 분류 | 담당자 첫 단계 = 읽기 전용 분류(JSON: size small 또는 batch, 이유, 고칠 파일, 플랜 초안). small = 같은 담당자가 바로 수행. batch = R5 로 넘김 | orch-roles.js |
| R5 | BATCH JOB 이관 | batch 작업 = orch-batch.request({ title, text, role }) 로 요청 줄에 추가. BATCH JOB 끝나면 역할 작업 상태를 완료 또는 실패로 갱신. BATCH 카드에 역할 이름 표시 | orch-batch.js, orch-roles.js |
| R6 | 스킬 축적 | 역할별 skills.json(이름, 출처, 설치 시각, 사용 횟수, 마지막 사용, 쓴 작업). 작업 끝 회고에서 부족했던 지식 → 스킬 후보. find-skills(npx skills find)로 검색. 프로젝트 지식은 역할 스킬 파일로 직접 작성(.claude/skills/role-<역할>-<주제>/SKILL.md) | orch-roles.js, orch-skills.js(새 파일) |
| R7 | git 스킬 받기 | 허용 출처(orch.roleSkillSources, 기본 anthropics/skills, vercel-labs/agent-skills, dotnet/skills, oracle 공식 저장소)는 자동 설치. 그 밖 출처는 VMO 승인 팝업 1회. 설치 전 SKILL.md, 스크립트 파일 목록을 원장에 남김 | orch-skills.js |
| R8 | 작업 발굴 | 사건, 개선안, 자가진단 결과를 역할에 배정(대상 경로, 규칙, 낱말 기준). 컨설턴트 정기 검토 결과의 과제를 역할 큐에 넣음. 감시와 사건 조치는 종전대로 에이전트가 함 | orch-roles.js, orch-consult.js |
| R9 | 역할 창 | VMO 새 탭 '역할'. 역할 카드 5개: 담당자 수(＋, －), 진행 중, 대기, 완료, BATCH 이관 건수, 누적 스킬, 최근 작업 10건(로그 열기). 작업 넣기 입력칸(역할 고르기). PULSE 보기 객체 '역할' 추가(파일 이름 orch-orbit.js 는 유지) | orchestra.js, orch-orbit.js, workbench.js(메시지) |
| R10 | 시험, 문서 | 단위 시험(가짜 runClaude), 전체 시험, 사전(dict) 항목, CHANGELOG, 메모리 | test/t_orch_roles.js 외 |

## 3. 결정 항목(12-08 회신: D1 = 전부 멈춤, D2 = DB 배치 프로그램. 나머지 권장안)

| 번호 | 결정 | 권장안 | 다른 안 |
|---|---|---|---|
| D1 | AI 한도 90% 이상일 때 역할 작업 | 확정: 전부 멈춤(사람이 넣은 작업 포함, ai-gate 기준) | 사람 지시만 실행 |
| D2 | DB 엔지니어의 Batch Job 뜻 | 확정: DB 배치(Oracle 스케줄러 JOB, 배치 PKG) 개발, 보완. VMO BATCH JOB 은 모든 역할이 쓰는 실행 방식 | VMO BATCH JOB 운영 담당 |
| D3 | git 스킬 설치 | 허용 출처 자동, 그 밖은 승인 팝업 | 전부 승인 팝업 |
| D4 | 담당자 수 기본값 | 역할마다 1, 전체 상한 4. 역할 창에서 역할마다 최대 4까지 늘림 | 역할마다 2 |
| D5 | 작업 모드 | FE, Solution 엔지니어는 DB MODE 에서 가이드만 씀(check-work-mode 와 같음) | 없음 |
| D6 | 컨설턴트 문서 위치 | 확정: Doc/VMO_ROLES/, Doc/(orch-roles.js:18 write 값) | Doc/VMO_ROLES/consultant/(코드에 없음) |

## 4. 진행 순서와 확인 방법

- 순서: R1 → R2 → R3 → R4 → R5 → R6 → R7 → R8 → R9 → R10. plan_state.py 에 R1~R10 등록, 끝낸 항목 done 표시.
- 확인: 단위 시험은 가짜 runClaude 로 분류, 병렬, 파일 겹침, BATCH 이관, 스킬 원장, 한도 멈춤을 검사함. 실제 Claude 호출 확인은 AI 주간 한도 90% 미만이거나 D1 의 사람 지시 작업으로 함.
- 미확인: npx skills 가 이 PC 에서 git 저장소를 받을 수 있는지(R7 시작 때 확인).

## 5. 진행 결과(2026-12-08 10:05)

- R1~R10 끝. plan_state.py 기록 비움.
- 추가 지시 반영: 큰 그림 점검 중단(컨설턴트가 이어받음), 컨설팅 범위 VM 솔루션 안으로 한정, 상황판 역할 줄, 보완 탭(사건, 개선안, 자가진단 하위 탭 3개).
- 시험: t_orch_roles 29, t_orch_skills 15, t_webview_syntax 122 PASS. 전체 run_all(09:39~09:45) FAIL 중 이번 작업 밖 2개 남음(t_spec_ctx, t_vm_intro).
- 미확인: 실제 Claude 역할 실행(AI 주간 한도 90% 이상이라 D1 로 멈춤), npx skills add 실제 받기, VS Code 다시 로드 뒤 화면.

## 6. 추가 반영(2026-12-08 10:35)

- 사용자: 원래 목적 = Role 이 스스로 문제를 찾아 해결. 작업 넣기는 VMA, VMW, VMU 에서 하므로 VMO 에서 없앰. 담당자 수는 작업 수에 따라 자동.
- 스스로 점검: 역할마다 240분에 1번 읽기 전용 점검 → 찾은 문제 3건 이하를 자기 큐에 넣고 종전 분류, 수행, BATCH JOB 이관으로 해결. 같은 문제 7일 안 다시 안 넣음.
- Role 추가: Security Specialist, PM(여러 Role 에 걸친 작업을 나눔). Role 탭 = Role 마다 세로 줄.
- 미확인: 실제 Claude 점검 실행(주간 한도 95%, 10:08 기록), 다시 로드 뒤 화면.

## 7. 현재 정의(orch-roles.js 기준, 2026-12-08 23:01 소스 확인)

- 근거: tools/VibeManager/orch-roles.js:16~36 ROLES 8개. 1절 표는 처음 플랜 5개이고 Role 정의는 이 절을 따름.
- 3D 보기 이름은 PULSE(tools/VibeManager/BRAND.md:31). 예전 이름은 쓰지 않음.

| 순서 | 키 | 이름 | 쓰기 폴더 | 스킬 | 코드 줄 |
|---|---|---|---|---|---|
| 1 | consultant | 컨설턴트 | Doc/VMO_ROLES/, Doc/ | writing-plans, baoyu-diagram, drawio | 17~18 |
| 2 | pm | PM | Doc/VMO_ROLES/pm/ | writing-plans | 20~21 |
| 3 | dba | DBA | _apply_corporate/, Doc/_analysis/, Doc/PERF_점검/, Doc/VMO_ROLES/dba/ | db, systematic-debugging | 22~23 |
| 4 | dbeng | DB 엔지니어 | _apply_corporate/, Doc/_batch/, Doc/VMO_ROLES/dbeng/ | db | 24~25 |
| 5 | security | 보안전문가 | Doc/VMO_ROLES/security/ | security-review, systematic-debugging | 27~28 |
| 6 | solution | Solution 엔지니어 | nscm-fe/packages/foundation/, nscm-fe/packages/shared/, nscm-be/, Doc/VMO_ROLES/solution/ | java-springboot, vercel-react-best-practices | 29~30 |
| 7 | fe | FE 엔지니어 | nscm-fe/features/, nscm-fe/apps/web/, Doc/VMO_ROLES/fe/ | vercel-react-best-practices, frontend-design, webapp-testing | 31~32 |
| 8 | 4gl | 4GL 엔지니어 | GSCM/_asis_local/, GSCM/tools/AsisLocal/, GSCM/_build_logs/, Doc/VMO_ROLES/4gl/ | winforms-expert, csharp-expert, systematic-debugging | 34~35 |

- 1절 표에서 바뀐 값: 컨설턴트 스킬에서 anthropic-skills:docx, anthropic-skills:pptx 빠짐. DBA, DB 엔지니어 쓰기 폴더는 위 표 값임.
- 넘긴 과제(Solution 엔지니어): orch-roles.js:16 순서 주석에 pm, 4gl 이 없음. 코드 배열 순서는 consultant, pm, dba, dbeng, security, solution, fe, 4gl 임.
