# 새 프로젝트 기본 파일 틀

VM 멀티 프로젝트 플랜(Doc/VM_MULTI_PROJECT_PLAN_20261202.md) 5.2절 8번 '생성' 단계가 새 프로젝트 루트에 놓는 파일의 틀. 개선안 20261204194541_SELF, 2026-12-04.

## 파일 목록

| 틀 파일 | 만들 위치(새 프로젝트 루트 기준) | 내용 |
|---|---|---|
| CLAUDE.md.tpl | CLAUDE.md | 매 턴 로드되는 진입점. 프로젝트, 절대 원칙, 응답 모드, 라우팅, 금지 목록 |
| _claude/rules/00-fe-screen.md.tpl | .claude/rules/00-fe-screen.md | FE 화면 경로 규약 빈 틀 |
| _claude/rules/01-be.md.tpl | .claude/rules/01-be.md | BE 경로 규약 빈 틀 |
| _claude/rules/02-db-sql.md.tpl | .claude/rules/02-db-sql.md | DB, SQL 경로 규약 빈 틀 |
| _claude/rules/03-analysis-docs.md.tpl | .claude/rules/03-analysis-docs.md | 분석 산출물 규약 빈 틀 |
| _claude/settings.draft.json.tpl | .claude/settings.draft.json | 실행 hook 초안. 사람이 확인한 뒤 settings.json 으로 이름 바꿈 |
| vibe/harness.json.tpl | vibe/harness.json | 프로젝트 harness 값. CORE 기본값(harness.default.json, 개선안 20261204194548_SELF) 위에 덮어씀 |
| vibe/rules/README.md.tpl | vibe/rules/README.md | 프로젝트 룰 폴더 빈 틀 |
| .env.example.tpl | .env.example | DB 접속값 키 목록. 값은 비움 |

## 자리표시

- 형식은 `{{이름}}`. 이름 사전 = placeholders.csv. 원문에 중괄호 두 개를 그대로 써야 하면 `{{lb}}` 로 적음(vibe-merge.js 예약어)
- 값 채우기 = `tools/VibeManager/vibe-merge.js` 의 `renderText(틀, 값, { names })`. 사전에 없는 이름, 값 빠짐은 오류로 멈춤
- JSON 틀에 넣는 경로와 정규식은 JSON 이스케이프한 값(`repoRootJson`, `screenIdRuleJson`)을 씀
- values.nscm.json = NSCM 값. 틀 시험용이며 NSCM 저장소 파일을 다시 만들 때 쓰지 않음

## 생성 규칙

- 만들 위치에 파일이 있으면 덮지 않고 차이만 보여 줌(플랜 5.2-8)
- 파일 이름 끝의 `.tpl` 을 떼고 만듦
- 틀 폴더 `_claude/` 는 `.claude/` 로 바꿔 만듦. 저장소 안 `.claude` 이름 폴더는 Claude Code 설정 경로로 읽히고 쓰기 권한 확인이 걸려서 틀에는 `_claude` 로 둠
- hook 파일 본문은 BASE 기준 파일(Doc/vm_multi_project/p3/base/.claude/hooks)에서 복사함. 이 폴더에는 없음

## 시험

```
node -e "<values.nscm.json 으로 *.tpl 전부 renderText, 남은 '{{' 수와 JSON 틀 JSON.parse 결과 출력>"
```

2026-12-04 반영 때 결과는 개선안 결과 JSON verify_result 에 적음.
