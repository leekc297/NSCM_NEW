---
name: role-consultant-noop-apply
description: VMO 개선안이 반영(applied)됐는데 바뀐 파일이 0건인 기록을 찾고, 같은 대상 파일을 먼저 고친 개선안 id, 시각 간격, CHANGELOG 되돌리기 줄 빈칸 여부를 짝지을 때 쓴다. cl_records.jsonl, events.jsonl, proposals/<id>.json 을 손으로 대조하지 않고 noop_apply.js 를 돌린다.
---

# 빈 반영과 먼저 고친 같은 원인 안 대조

## 실행
- 대조: `node tools/Role/consultant/noop_apply.js --date 20261209` (2026-12-09 실측 전체 시험 0.28초)
- 전 반영 기록: `--all` (files 1건 이상 반영도 행으로 냄)
- 파일로 받기: `--out <파일>` / 다른 저장소: `--root <dir>`
- 자기 시험: `node tools/Role/consultant/noop_apply.js --selftest` (ALL PASS 3: 빈 반영, 정상 반영, 되돌림)
- 시험 파일: `node tools/Role/consultant/test_noop_apply.js` (ALL PASS 4)

## 출력 행 칸
- `id`, `applied_at`(KST), `files`(바뀐 파일 수), `targets`(개선안 대상 수, 개선안 파일 없으면 null)
- `prior_id`, `prior_at`, `gap_min`: 같은 대상 파일을 앞서 바꾼 안 중 가장 늦은 것
- `overlap`: 겹친 경로(소문자, `/` 로 맞춤)
- `rollback_empty`: CHANGELOG 되돌리기 줄에 '또는' 뒤 사본 경로가 없으면 true, 절이 없으면 null
- `changelog_line`, `reverted`

## 근거 파일과 판정
- `.vibe/orch/history/cl_records.jsonl`: 행 `{head, id, kind, files, open, reverted}`. 같은 id 에 되돌림 기록(`reverted:true`, head 에 '되돌림')이 따로 붙음. 되돌린 안은 짝 후보에서 뺌. 2026-12-09 기준 1214행, 같은 id 2행 이상 26건.
- `.vibe/orch/events.jsonl`: `type selfcheck.autoapply`, `ok true` 행의 `ms` 를 반영 시각으로 씀(같은 id 여러 번이면 마지막). 없으면 head 끝 `(YYYY-MM-DD HH:MM)`.
- `.vibe/orch/proposals/<id>.json`: `targets` 배열.
- `tools/VibeManager/CHANGELOG.md`: 절 머리 `## ...`, 둘째 줄 `개선안 <id> 승인`, 끝 줄 `- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 <사본들>(설치 폴더는 같은 태그).` 빈 반영은 `또는 (설치 폴더는 같은 태그).` 이고 '변경' 줄에 '파일 없음.', 다음 줄에 '바꾸지 않은 대상 N개(반영 전 사본과 같음, 파일 목록에서 뺌)' 가 있음. 저장소 루트에는 CHANGELOG.md 없음.

## 확인한 사례(2026-12-09)
- 20261209012340_SELF(06:04:32), 20261209013439_SELF(06:08:43) 둘 다 files 0, targets entities.csv, modules.csv. 짝 20261209053332_SELF(05:55:59, entities.csv 바꿈), 간격 8.56분, 12.74분, 되돌리기 줄 빈칸.
- 같은 날 짝 있는 빈 반영 1건 더: 20261209042908_SELF ↔ 20261209045959_SELF(gate3_paths.json, 6.87분).
- 짝 없는 빈 반영 4건: 20261208230509_SELF, 20261209031104_SELF, 20261208230536_SELF, 20261209040258_SELF.
