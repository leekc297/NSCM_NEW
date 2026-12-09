---
name: role-pm-resplit
description: PM Role 이 실패한 역할 작업을 다시 나눌 때 쓴다. 고칠 경로가 어느 역할 쓰기 범위에 있는지, 없으면 VMO 개선안과 사용자 승인 중 어디로 넘기는지, 스킬 게시 자리, 끝과 실패 판정, caps.json 기록 조건을 orch-roles.js 원문 줄 기준으로 정함.
---

# PM 다시 나누기 기준

근거 원문: `tools/VibeManager/orch-roles.js` (2026-12-09 기준 줄 번호). 줄이 바뀌면 같은 폴더의 `resplit_check.test.js` 가 FAIL 을 냄.

## 1. 역할 8개 쓰기 범위 (ROLES, :16-36)

| 역할 키 | 줄 | write |
|---|---|---|
| consultant | :18 | Doc/VMO_ROLES/, Doc/ |
| pm | :21 | Doc/VMO_ROLES/pm/ |
| dba | :23 | _apply_corporate/, Doc/_analysis/, Doc/PERF_점검/, Doc/VMO_ROLES/dba/ |
| dbeng | :25 | _apply_corporate/, Doc/_batch/, Doc/VMO_ROLES/dbeng/ |
| security | :28 | Doc/VMO_ROLES/security/ |
| solution | :30 | nscm-fe/packages/foundation/, nscm-fe/packages/shared/, nscm-be/, Doc/VMO_ROLES/solution/ |
| fe | :32 | nscm-fe/features/, nscm-fe/apps/web/, Doc/VMO_ROLES/fe/ |
| 4gl | :35 | GSCM/_asis_local/, GSCM/tools/AsisLocal/, GSCM/_build_logs/, Doc/VMO_ROLES/4gl/ |

Doc/verify/ 아래 결정 목록(`Doc/verify/_TWO_SCREENS_DECISIONS.md`)과 fixlist.csv 는 Doc/ 를 가진 consultant 만 씀.

## 2. 어느 역할에도 없는 경로

- tools/VibeManager/, tools/DbConn/ 은 8개 역할 write 에 없음. 다른 역할로 다시 배정하지 않고 VMO 개선안으로 넘김.
- Claude 실행 권한(bypassPermissions, permissionMode, allowSession)이나 `.claude/settings*`, `.claude/hooks/` 를 바꾸는 항목은 항목 전체를 사용자 승인으로 넘기고 consultant 가 결정 목록에 적음. 근거 RT20261209_030232_pm_5 판정(security_16).
- 한 작업에 경로가 섞이면 경로마다 나눔. 예: dba_10 은 tools/DbConn/golden.py → VMO 개선안, Doc/verify/SCP0007/fixlist.csv → consultant.

## 3. 범위 안으로 치는 경로 (:237-238)

- `.vibe/` 아래 전부.
- `.claude/skills/role-<역할>-`, `tools/Role/<역할>/` (대소문자 무시).
- PM 이 나눈 작업(from=pm, parent 있음)은 `<역할>` 에 pm 도 들어감. tools/Role/pm/ 쓰기가 범위 안임.
- 범위 밖 쓰기는 실패로 바꾸지 않고 task.outside 에 남음(:241-242).

## 4. 스킬 게시 (publishSkills, :190-200)

- 원본 자리: `tools/Role/<역할>/skills/role-<역할>-<주제>/SKILL.md`. 폴더 이름이 `role-<역할>-` 로 시작해야 함(:192).
- SKILL.md 가 없는 폴더는 건너뜀(:195). Doc/VMO_ROLES/ 에 둔 초안, `tools/Role/<역할>/` 바로 아래 `*.SKILL.md` 는 게시되지 않음.
- 폴더 안 파일(하위 폴더 제외)을 `.claude/skills/<폴더>/` 로 복사하고 내용이 같은 파일은 건너뜀(:196).
- 역할 실행은 `.claude/` 에 직접 쓰지 않음. 쓰기 거부로 fail 이 남음.
- 스킬 주인은 스킬이 설명하는 도구의 폴더 역할임. 예: role-task-scan 은 `tools/Role/pm/role_tasks_scan.js` 라서 pm 자리에 씀.

## 5. 끝, 실패 판정

- 역할 작업: `res.ok` 이고 `out.done !== false` 면 done, 그 밖은 fail(:240-242). 사용자 몫이 남았다는 상태값은 없음.
- PM 작업(syncPm, :272-277): 나눈 작업 상태가 전부 done, fail, stop, hold, lost 중 하나가 될 때까지 기다림(:275). 전부 done 이면 done, 하나라도 아니면 fail(:276).
- 사용자 몫이 남아 fail 이 된 작업은 역할 몫(그 역할, done 으로 닫음)과 사용자 몫(consultant 가 결정 목록에 항목, 선택, 근거, 되돌리는 방법을 적음)으로 나눔.

## 6. caps.json 기록 조건

- 역할 작업: ok 이고 `t.from === 'self-cap'` 이고 ref 가 `cap:` 으로 시작할 때만 capAdd(:243). fail 로 끝난 기능 작업은 caps.json 에 남지 않음.
- PM 기능 작업: 하위 작업이 만들므로 syncPm 이 done 일 때 capAdd('pm', ...) 함(:277-278).
- 자리: `.vibe/orch/roles/<역할>/caps.json`(capF :325, capAdd :327, topic 같으면 덮어씀).

## 7. 다시 나누기 순서

1. 실패 작업마다 고칠 경로를 모음.
2. 경로마다 1절 표로 쓸 역할을 찾음. 없으면 2절 규칙으로 VMO 개선안 또는 사용자 승인.
3. 스킬 쓰기 거부면 4절 자리로 옮겨 쓰는 작업을 스킬 주인 역할에 줌.
4. 사용자 몫이 남은 fail 은 5절대로 둘로 나눔.

## 쓰는 법

```
node tools/Role/pm/skills/role-pm-resplit/resplit_check.test.js
```

orch-roles.js 줄 값 대조, 근거 경로 존재, 2026-12-09 PM 점검 16건(pm_4 10건, pm_5 3건, pm_6 3건) 배정 대조를 돌림. 끝 줄 `PASS n/n` 이면 기준이 원문과 같음.
