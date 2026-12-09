---
name: role-pm-role-task-scan
description: PM Role 이 역할 작업 큐(.vibe/orch/roles/<역할>/tasks.json 전부)를 한 번에 모아 역할별 상태 건수, 실패, 보류, 오래 대기한 작업, 같은 원인 실패, PM 나눔 판정을 볼 때 쓴다. tasks.json 을 하나씩 Read 하지 않고 role_tasks_scan.js 1회 실행으로 JSON 을 받는다.
---

# 역할 작업 큐 모아 보기

## 실행

```
node tools/Role/pm/role_tasks_scan.js                 # 루트 = 현재 폴더, --hours 24
node tools/Role/pm/role_tasks_scan.js C:\Projects\NSCM --hours 48
node tools/Role/pm/role_tasks_scan.test.js            # 시험(임시 폴더 표본), 통과 13건
```

- 입력: 첫 인자 저장소 루트(기본 현재 폴더), `--hours N` 또는 `--hours=N`(기본 24)
- 읽는 파일: `<루트>/.vibe/orch/roles/<역할>/tasks.json` 전부. 폴더 목록 기준, BOM 제거, 배열이 아니면 0건
- 종료 코드: 항상 0. 예외는 `error` 키에 적고 나머지는 빈 값
- 출력은 표준 출력 JSON. 큐가 크면 파일로 받고 `node -e` 로 필요한 키만 봄

## 출력 JSON

| 키 | 내용 |
|---|---|
| roles | `{<역할>:{wait,run,done,fail,hold,batch,stop}}`. wait-file 은 wait, classify, split 은 run 으로 셈. 표에 없는 상태는 other |
| fail | `[{id,role,title,result,endAt}]` 상태 fail |
| hold | fail 과 같은 틀, 상태 hold |
| stale | 상태 wait, wait-file 이면서 updatedAt(없으면 at)이 hours 보다 오래된 작업 `{id,role,title,status,at,updatedAt,result}` |
| sameCause | fail 의 result 앞 80자가 같은 작업 2건 이상 `{cause,roles,ids}` |
| split | children 이 있는 작업마다 `{pmId,status,children:[{id,role,status,after,afterState}],verdict}` |

- afterState: 앞 작업(after) 중 fail, stop, hold 가 있으면 '보류', 나머지 중 done 아닌 것이 있으면 '대기'. orch-roles.js afterWhy() 와 같은 규칙
- verdict: 하위 작업이 모두 done 이면 done, 남은 작업 없이 fail, stop, hold, 없어진 작업(lost)이 섞이면 fail, 그 밖은 '진행'. orch-roles.js syncPm() 과 같은 규칙

## 근거 파일

- tools/Role/pm/role_tasks_scan.js: 도구 본체, module.exports = scan, parseArgs, parseLocal, loadAll, BUCKET. `--causes` 는 실패 원인 분류(role-pm-fail-cause 스킬)
- tools/Role/pm/role_tasks_scan.test.js: 표본(fail 2건 같은 result, hold 1건, 25시간 된 wait 1건, after 사슬 1건, BOM, 빈 폴더)
- tools/VibeManager/orch-roles.js: STATUS_KO, allTasks(), afterWhy(), syncPm()
- .vibe/orch/roles/pm/tasks.json RT20261208_230117_pm_1: 입력, 출력 정의 원문

## 2026-12-09 측정

- 시험 통과 13건, 실패 0건
- 저장소 실행: 역할 8개, fail 18건, hold 0건, stale 0건, sameCause 0건, split 3건
