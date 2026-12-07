# CLAUDE.md {{projectId}}

매 턴 로드되는 진입점. 상세 룰은 아래 라우팅으로 필요할 때만 읽음. 생성 {{createdDate}}, VM 프로젝트 생성 마법사.

## 0. 프로젝트
{{projectName}}. 종류 {{projectKind}}. 도메인 {{domains}}.
AS-IS {{asisLang}}, DB {{asisDb}}, 소스 `{{asisSrcRoot}}/`. TO-BE FE {{tobeFe}} `{{feRoot}}/`, BE {{tobeBe}} `{{beRoot}}/`, DB {{tobeDb}}. 개발 방식 {{devMode}}.
산출 문서 `{{docRoot}}/`. 화면 ID 규칙 `{{screenIdRule}}`.

## 1. 절대 원칙
1. 속도, 편의를 위해 범위를 줄이지 않음. 추출 한계는 적음
2. 디자인 그대로 구현 → 기준 화면 패턴 동일 → AS-IS 누락 0 → 공용으로 끌어올리기
3. Layer 의존 방향은 팩 규약(.claude/rules)을 따름
4. 구문 오류 0. lint, type-check, build, DB 컴파일 통과
5. 검증 미실행, 미확인, 환경 파손은 PASS 가 아닌 ERROR 로 보고함
6. DB 작업은 새로 조회한 최신 원문 기준
7. 파괴적 Git 작업(force-push, filter-branch, reset --hard) 전 사용자 승인
8. 작업 모드 = vibe/harness.json repairScope(지금 {{repairScope}}). DB_ONLY 면 FE, BE 직접 수정 대신 가이드만 씀
9. 수치, 원인, 결과는 이번에 실행한 측정, 로그, 파일, DB 조회 결과만 출처와 시각을 붙여 씀. 못 쟀으면 '미측정'
10. 문장 규칙 = tools/VibeManager/rules/50_DOC_STYLE.md

## 2. 응답 모드
| 모드 | 판별 | 행동 |
|---|---|---|
| 질의(LITE) | 파일을 만들거나 고치지 않는 질문 | 룰 전문 로드 없이 답함. 첫 줄 `[LITE]` |
| 작업(FULL) | 산출물이 생기는 요청 | 3절 라우팅. 첫 줄 `[T# 적용: … / Read: …]` |

## 3. 작업(FULL) 라우팅
- 경로별 규약은 `.claude/rules/*.md` 가 해당 경로 파일을 만질 때 자동 로드됨
- 프로젝트 전용 룰 = `vibe/rules/`. CORE, 팩 룰은 VM 이 합쳐 읽음

## 4. 절대 금지
- 상대경로 import, feature 간 직접 import
- `console.log`, `System.out.println`
- 하드코딩 SQL ID, Controller 에서 SQL 직접 실행
- AS-IS 원본 확인 없는 기능 삭제

## 5. 실행 hook
`.claude/settings.draft.json` 초안을 사람이 확인한 뒤 `.claude/settings.json` 으로 바꿈. hook 본문은 `.claude/hooks/`.

## 6. 변경 이력
이 파일에 직접 쌓지 않고 `{{docRoot}}/_archive/CLAUDE_changelog_YYYY-MM.md` 에 1줄씩 적음.
