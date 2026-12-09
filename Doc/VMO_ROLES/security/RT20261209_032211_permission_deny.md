# RT20261209_032211 VMU, VMA Claude 실행 권한 기본값과 차단 규칙

- 점검 일시: 2026-12-09
- 위험도: 중
- 비밀값 원문 없음. 파일 이름만 적음.

## 1. 근거

| 파일:라인 | 내용 |
|---|---|
| tools/VibeManager/package.json:619 | `vibeManager.defaultPermissionMode` 기본값 `bypassPermissions` |
| tools/VibeManager/package.json:626 | 설명 문구: 자동승인, 차단 hook 은 그대로 동작 |
| tools/VibeManager/extension.js:108 | `permissionMode: c.get('defaultPermissionMode') \|\| 'bypassPermissions'` |
| tools/VibeManager/workbench.js:444 | `overrides.permissionMode \|\| p.permissionMode \|\| 'bypassPermissions'` |
| tools/VibeManager/workbench.js:448 | `--allowedTools 'Read,Edit,Write,Glob,Grep,Bash(node *),Bash(dir *),Bash(ls *),Bash(type *),Bash(cat *),Bash(python *),Bash(git status*),Bash(git diff*),Bash(git log*)'` |
| tools/VibeManager/workbench.js:1076 | 1.7.1 주석: 기본 모드 자동승인은 사용자가 정한 값 |
| tools/VibeManager/workbench.js:2432 | 화면 선택값 비면 `bypassPermissions` |
| .claude/settings.json | `permissions` 키 없음. allow 0, deny 0, ask 0 |
| .claude/settings.local.json:16 | allow 177건, deny 0건 |
| ~/.claude/settings.json | allow 0, deny 0, defaultMode 없음 |
| .claude/settings.json PreToolUse | 대상 도구 Write, Edit, MultiEdit, NotebookEdit, Bash, PowerShell. Read 도구에 걸린 hook 0건 |
| .claude/hooks/block-dev-commands.ps1:43-44 | 차단 패턴은 pnpm 하위 명령만. git push, git reset --hard, .env 문자열 패턴 0건 |

프로젝트 루트 .env 계열 파일 5개: `.env.asis`, `.env.asis.bak_20260905`, `.env.asis.bak_20261016`, `.env.asis.bak_20261029`, `.env.asis.bak_20261103`.

## 2. 판정

- `bypassPermissions` 에서는 `--allowedTools` 목록 밖 도구도 확인 없이 실행됨. workbench.js:448 목록은 차단 효과 없음.
- deny 규칙 0건(프로젝트, 로컬, 사용자 전역 3곳). Read 도구에 걸린 hook 0건. VMU, VMA 창에서 `.env.asis` 와 백업 4개를 Read 로 읽을 때 막는 장치 없음.
- Bash `git push --force`, `git reset --hard`, `git filter-branch` 를 막는 hook 없음. CLAUDE.md §1-7 승인 의무는 문장으로만 있음.
- 기본값 `bypassPermissions` 는 1.7.1 사용자 결정이라 유지함. 이번 조치는 deny 추가만.

## 3. 조치 가이드 (범위 밖 필요, VM 반영)

대상 파일 `.claude/settings.json`. 최상위에 아래 키 추가. 기존 `hooks` 키는 그대로 둠.

```json
"permissions": {
  "deny": [
    "Read(./.env*)",
    "Read(**/.env*)",
    "Edit(./.env*)",
    "Write(./.env*)",
    "Bash(git push --force*)",
    "Bash(git push -f*)",
    "Bash(git reset --hard*)",
    "Bash(git filter-branch*)"
  ]
}
```

- deny 는 `bypassPermissions` 에서도 적용됨. 기본값을 바꾸지 않고 막을 수 있음.
- `Bash(git push*)` 전체 차단은 넣지 않음. 백업 커밋 푸시 흐름(최근 커밋 BACKUP_20261208_152042)이 있어 막으면 VM 백업이 멈춤. 강제 푸시만 막음.
- `.claude/` 는 이 역할이 쓰지 못하므로 VM 이 반영함.

## 4. 남는 구멍

- `Bash(cat .env.asis)`, `Bash(type .env.asis)`, `Bash(python -c "open('.env.asis')...")`, `Bash(node -e ...)` 는 Read deny 로 막히지 않음. workbench.js:448 이 `Bash(cat *)`, `Bash(type *)`, `Bash(python *)`, `Bash(node *)` 를 허용함.
- 막으려면 block-dev-commands.ps1 에 명령 문자열 안 `\.env` 패턴 차단을 넣어야 함(범위 밖, 별도 안). 도구들이 `.env.asis` 를 읽어 DB 에 붙는 경로(AS-IS 접속)가 있어 python, node 실행 자체는 막으면 안 됨. 명령 문자열에 `.env` 가 직접 나올 때만 막는 방식 권장.
- `.env.asis` 계열의 git 추적, .gitignore 등록 여부: 미확인(git 명령 승인 필요).

## 5. 검증 방법

| 항목 | 명령 | 지금 값 | 반영 후 기대 |
|---|---|---|---|
| deny 건수 | `node -e "console.log((require('./.claude/settings.json').permissions?.deny\|\|[]).length)"` | 0 | 8 |
| .env 읽기 거부 | VMU 창에서 ".env.asis 읽어줘" 1회 | 반영 전 미측정 | Read 거부 메시지 |
| 강제 푸시 거부 | VMU 창에서 `git push --force` 요청 1회(원격 없는 시험 저장소) | 반영 전 미측정 | Bash 거부 |

## 6. 되돌리기

`.claude/settings.json` 의 `permissions` 키 삭제.

## 7. 결정 기록 (Doc/verify/_TWO_SCREENS_DECISIONS.md 양식)

- 항목: VMU, VMA 기본 권한 모드
- 선택: `bypassPermissions` 유지, deny 8건 추가
- 근거: workbench.js:1076 1.7.1 사용자 결정. deny 는 모드와 무관하게 걸림
- 되돌리기: `permissions` 키 삭제
- 다른 선택지: 기본값 `acceptEdits` 로 변경 시 workbench.js:448 목록 밖 도구마다 확인 창이 뜸. `claude -p` 실행에서는 확인 창 없이 거부되어 VMA 작업이 중간에 멈춤
