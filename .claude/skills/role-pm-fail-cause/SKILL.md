---
name: role-pm-fail-cause
description: PM Role 이 역할 실패 작업(.vibe/orch/roles/<역할>/tasks.json 상태 fail)을 원인 4종(skill-write-denied, outside-scope, user-step, other)으로 나누고 맡을 곳(역할 키, vmo, user)과 스킬 초안 경로를 볼 때 쓴다. result 를 하나씩 읽지 않고 role_tasks_scan.js --causes 1회 실행으로 받는다.
---

# 역할 실패 작업 원인 분류

## 실행

```
node tools/Role/pm/role_tasks_scan.js --causes            # 루트 = 현재 폴더
node tools/Role/pm/role_tasks_scan.js C:\Projects\NSCM --causes
node tools/Role/pm/fail_cause.js [루트]                   # 원인 분류만
node tools/Role/pm/fail_cause.test.js                     # 표본 시험
```

- 종료 코드: 항상 0. 예외는 `error` 키에 적음
- `--causes` 없으면 출력이 종전과 같음(causes 키 없음). 기존 sameCause 와 다른 키는 그대로

## 출력 키(--causes 일 때 추가)

| 키 | 내용 |
|---|---|
| causes | `[{cause, ids, roles, draft, target, count}]`. cause 와 target 이 같은 작업끼리 묶음 |
| causeCount | `{skill-write-denied, outside-scope, user-step, other}` 건수 |
| causeItems | `[{id, role, cause, target, why}]` 작업마다 판정 근거 |

출력 예(2026-12-09 03:10 저장소):

```
"causeCount": {"skill-write-denied":10,"outside-scope":4,"user-step":3,"other":1}
{"cause":"user-step","ids":["RT20261208_232102_4gl_23","RT20261208_231845_fe_19","RT20261208_230950_solution_11"],"roles":["4gl","fe","solution"],"draft":[],"target":"user","count":3}
```

## 판정 순서(고정, 1건 1원인)

1. skill-write-denied: changed, files, outside 중 `.claude/skills/` 경로가 있고, 다음 중 하나
   - result, log 에 쓰기 권한 거부, 권한 승인 대기, 쓰기 승인, 복사 승인 문구
   - outside 에 `.claude/skills/` 경로
   - from self-cap 인데 ref `cap:<역할>:<topic>` 의 topic 이 `.vibe/orch/roles/<역할>/caps.json` items(+ CAPS_BUILTIN)에 없음
   - target = vmo. draft = changed, files 의 `.claude/` 밖 SKILL md, 글에 적힌 SKILL md(있는 파일만), `tools/Role/<역할>/skills/role-<역할>-<topic>/SKILL.md`(있으면)
2. outside-scope: result, log 에 '범위 밖' 문구, outside 비어 있지 않음, files 중 어느 역할 write 에도 없는 파일 중 하나
   - target = 고칠 파일 전부를 write 로 가진 다른 역할 첫째, 없으면 vmo
3. user-step: result, log 에 승인, DB MODE, 미측정, 사용자 (재)판정, 사람 확인 문구. target = user
4. other: 나머지. target = 작업 역할

- `.claude/skills/` 경로가 있어도 거부 문구, outside, caps 누락이 없으면 1번이 아님(RT20261208_232102_4gl_23 은 IIS Express 기동 승인 대기라 user-step)
- write 판정은 orch-roles.js :238 과 같이 `.vibe/`, `tools/Role/<역할>/`, `.claude/skills/role-<역할>-` 를 그 역할 범위 안으로 봄

## 근거 파일

- tools/Role/pm/fail_cause.js: classify(by, {root, roles?}), judge, loadRoles, ownersOf
- tools/Role/pm/role_tasks_scan.js: parseArgs `--causes`, module.exports 에 loadAll 추가
- tools/VibeManager/orch-roles.js: :16-36 ROLES write, :69 harness `orch.roles.<역할>.write` 덮어쓰기, :238 outside 계산, :324-326 CAPS_BUILTIN, capsOf, :377 self-cap 작업 ref `cap:<역할>:<topic>`
- .vibe/orch/roles/*/tasks.json: fail 작업 키 result, log, changed, files, outside, from, ref
- .vibe/orch/roles/security/caps.json(topic secret-scan), .vibe/orch/roles/consultant/caps.json(topic consult-followup)

## 2026-12-09 측정

- fail_cause.test.js 9건 통과, role_tasks_scan.test.js 12건 통과
- 저장소 실행 03:10:37: fail 18건 = skill-write-denied 10, outside-scope 4, user-step 3, other 1(RT20261208_230117_pm_1), 종료 코드 0
- outside-scope 4건 중 RT20261209_030245_consultant_9(03:03:41 실패)는 PM 나눔 RT20261209_030232_pm_7(03:02:32) 뒤에 생겨 PM 기대값 3건에 없음
- harness.json orch.roles 덮어쓰기 없음(null)
