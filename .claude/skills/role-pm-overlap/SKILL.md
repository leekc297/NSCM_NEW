---
name: role-pm-overlap
description: PM Role 이 대기(wait, wait-file), batch 역할 작업의 대상 파일이 이미 끝난(done) 작업의 changed 경로와 얼마나 겹치는지 볼 때 쓴다. tasks.json 을 하나씩 대조하지 않고 role_tasks_scan.js --overlap 1회 실행으로 겹친 작업, 겹친 경로, coverPct 를 받는다.
---

# 대기, batch 작업과 끝난 작업 대상 파일 겹침

## 실행

```
node tools/Role/pm/role_tasks_scan.js . --overlap          # 루트 = 첫 인자, 없으면 현재 폴더
node tools/Role/pm/role_tasks_scan.js . --overlap --causes # 다른 옵션과 같이 씀
node tools/Role/pm/role_tasks_scan.test.js                 # 표본 시험
```

- 종료 코드: 항상 0. 예외는 `error` 키, overlap 은 빈 배열
- `--overlap` 없으면 overlap 키 없음. 기존 키(roles, fail, hold, stale, sameCause, split, causes)는 그대로

## 출력 키(--overlap 일 때 추가)

`overlap: [{id, role, status, batchId, batchRequest, files, coveredBy:[{id, role, changed}], coverPct}]`

| 키 | 내용 |
|---|---|
| 대상 | status wait, wait-file, batch 작업. files = t.files, 없으면 t.cls.files |
| coveredBy | 모든 역할 done 작업 중 changed 가 대상 files 와 겹친 작업. changed 는 겹친 경로만 |
| coverPct | 겹친 대상 files 고유 수 / 대상 files 수 * 100, 내림 정수 |
| batchRequest | batchId 가 .vibe/orch/batch_requests.json id 에 있으면 true, 없거나 파일이 없거나 형식이 틀리면 false, batchId 없으면 null |

- 겹침 0건 작업은 넣지 않음
- 경로 비교: `\` → `/`, 앞의 `./` 제거 뒤 문자열 일치. `.claude/skills/role-X` 와 `tools/Role/<역할>/skills/role-X` 는 다른 경로로 셈(결정 목록 Doc/verify/_TWO_SCREENS_DECISIONS.md N55)

## 근거 파일

- tools/Role/pm/role_tasks_scan.js: parseArgs `--overlap`(:21), scan(:40) 뒤 overlap(root, byRole), normPath, module.exports
- tools/Role/pm/role_tasks_scan.test.js: put(:13), run(:14), 표본 3 --overlap
- .vibe/orch/roles/consultant/tasks.json:245~301 RT20261209_030245_consultant_10 files, cls.files, batchId
- .vibe/orch/roles/dbeng/tasks.json:379~428 RT20261209_030450_dbeng_17 changed
- .vibe/orch/batch_requests.json: 배열, 항목 키 id, at, after, title, text, sessions, pending, confirm, gate

## 2026-12-09 07:18 측정

- role_tasks_scan.test.js 18건 통과
- 저장소 실행: overlap 4행, 종료 코드 0. RT20261209_030245_consultant_10 coverPct 45, coveredBy consultant_15(2개), dbeng_17(1개), security_19(1개), solution_33(1개). solution_20 은 changed 가 .claude/skills 경로뿐이라 빠짐
