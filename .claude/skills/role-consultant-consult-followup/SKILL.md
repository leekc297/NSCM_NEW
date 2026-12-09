---
name: role-consultant-consult-followup
description: 지난 VMO 컨설팅 보고서(.vibe/orch/consult/*.md)에서 올린 개선안이 반영됐는지, 로드맵 행 중 개선안으로 이어지지 않은 행이 무엇인지 대조할 때 쓴다. 손으로 proposals/<id>.json 을 하나씩 열지 않고 consult_followup.js 를 돌린다.
---

# 컨설팅 보고서 할 일 반영 상태 대조

## 실행
- 대조: `node tools/Role/consultant/consult_followup.js` (2026-12-09 실측 0.04초)
- 자기 시험: `node tools/Role/consultant/consult_followup.js --selftest` (SELFTEST PASS 확인)
- 옵션: `--root <저장소>`, `--out <출력 폴더>`, `--date YYYYMMDD`
- 출력: `Doc/VMO_ROLES/consultant/consult_followup_<YYYYMMDD>.md`, `.json`

## 읽는 원본과 형식 (이 저장소에서 확인함)
- `.vibe/orch/consult/<YYYYMMDD_HHMMSS>.md`: `## 개선 로드맵` 표(시점, 항목, 이유, 효과 측정), `## 이번에 올린 개선안` 번호 목록. 목록 줄 형식 `1. 제목 (20261202141408_VISION) · fix · 대상 ...`
- `last.md` 는 마지막 보고서와 같은 내용 사본임. 합계에서 빼고 `sameContentAs` 에 원본 파일을 적음
- `.vibe/orch/proposals/<id>.json` 6줄 `status`(applied, superseded, open 등). 제목은 `컨설팅: ` 이 앞에 붙음
- `.vibe/orch/open_proposals.md` 줄 형식 `- <id> | 제목 | 대상: ...`

## 로드맵 행 연결 규칙
- 로드맵 행에는 개선안 id 가 적혀 있지 않음(2026-12-09 보고서 9개 76행 확인)
- 행에 id 가 있으면 그 id, 없으면 같은 보고서 개선안 제목과 글자 2개 묶음 Dice 점수로 연결
- 0.35 이상 = 연결, 0.20~0.35 = 확인 필요(후보 id 표시), 0.20 미만 = 없음
- 0.23 사례: last.md 28줄 '진입 확인을 엔진 점검보다 먼저 실행' 과 20261202141410_VISION_2 는 같은 내용인데 문구가 달라 확인 필요로 나옴. 확인 필요 행은 사람이 보고 판단함

## 2026-12-09 실측
- 보고서 10개(합계 9), 개선안 50건 = applied 43, superseded 7, 파일 없음 0, open 목록 0
- last.md 33~37줄 5건 = applied 4, superseded 1(20261202141410_VISION_2)
- 로드맵 76행 중 id 없는 행 46행, 그중 확인 필요 12행
