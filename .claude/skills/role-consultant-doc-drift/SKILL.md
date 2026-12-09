---
name: role-consultant-doc-drift
description: 컨설턴트 Role 이 VM 문서(Doc/VMO_ROLES_PLAN_*.md, Doc/VM_*.md)의 Role 표와 코드 정의(tools/VibeManager/orch-roles.js ROLES), BRAND.md 예전 이름을 대조할 때 쓴다. Grep, Read 손 대조 대신 doc_drift.js 1회 실행으로 Role 키 누락, 쓰기 폴더 차이, 예전 이름 남은 파일:라인을 뽑는다.
---

# VM 문서, 코드 Role 정의 대조

게시: tools/Role/consultant/skills/role-consultant-doc-drift/SKILL.md 에 두면 orch-roles.js publishSkills() 가 .claude/skills/role-consultant-doc-drift/ 로 복사함. 초안 Doc/VMO_ROLES/consultant/SKILL_role-consultant-doc-drift.md 에서 2026-12-09 옮김.

## 실행

```
node tools/Role/consultant/doc_drift.js            # Doc/VMO_ROLES/consultant/doc_drift_<YYYYMMDD>.md, .json 저장
node tools/Role/consultant/doc_drift.js --no-write # 화면 출력만
node tools/Role/consultant/doc_drift.js --selftest # 자기 시험(임시 폴더 사례 2개)
```

- `--docs a.md,b.md`: 대조 문서 지정. 고치기 전 판과 비교할 때 `git show HEAD:<문서> > %TEMP%\x.md` 뒤 `--docs` 로 넘김
- `--strict`: 1건 이상이면 종료 코드 1
- `--root`, `--roles`, `--brand`, `--out`, `--date`: 경로, 일자 바꿈

## 근거 파일

- tools/Role/consultant/doc_drift.js: 도구 본체
- tools/VibeManager/orch-roles.js:16~36 ROLES 8개, module.exports 에 ROLES 있음(require 로 k, ko, en, write, skills 읽음)
- tools/VibeManager/BRAND.md:11 '예전 이름' 칸(VIMOBIT, Vibe_Manager), :31 PULSE 행(ORBIT 에서 바꿈, 그 전 이름 JARVIS)
- Doc/VMO_ROLES_PLAN_20261208.md 1절 표(처음 플랜 5개), 7절 표(코드 기준 8개, 2026-12-08 23:01)

## 판정 기준

- Role 표 = 머리에 '키' 또는 '역할 키' 칸이 있는 표. Doc/VM_*.md 4개는 Role 표 없음(2026-12-08 측정)
- Role 키 누락 = 코드 키가 표에도 없고 본문에 ko, en 이름도 없음. 본문 언급만 있으면 참고로만 적음
- 쓰기 폴더 차이 = 표 쓰기 칸 경로가 코드 write 경로 아래에 없음. 괄호 부연은 버림. 코드에만 있는 경로는 건수 제외
- 예전 이름 = 대소문자 구분. 파일 이름 orch-orbit.js, orch-jarvis.js 는 소문자라 안 잡힘. '바꿈', '예전 이름', '그 전 이름' 줄은 이력으로 봄

## 2026-12-08 측정

- 현재 판: 0건(23:05)
- HEAD 판 Doc/VMO_ROLES_PLAN_20261208.md: 4gl 누락 1, 쓰기 폴더 차이 3(20줄 consultant, 22줄 solution, 23줄 fe), ORBIT 41줄 1
- Doc/VM_PROMPT_CATALOG_20261204.md:291 'Vibe_manager', :312 'Vibe Manager' 는 사용자 프롬프트 원문 인용. 표기가 달라 잡지 않음
