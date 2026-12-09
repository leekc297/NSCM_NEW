---
name: role-security-claude-perm
description: VM(VMO, VMU, VMA, 반영)이 Claude 를 띄울 때 쓰는 권한 모드(--permission-mode, permissionMode 기본값), 허용 도구(--allowedTools), bypass 여부, .claude/settings*.json deny 적용 여부를 줄마다 볼 때 쓴다. Grep 손 대조 대신 claude_perm.py 1회 실행으로 claude_perm.csv 를 받는다.
---

# VM Claude 실행 권한 점검

## 실행
```
python tools/Role/security/claude_perm.py            # 결과 Doc/VMO_ROLES/security/claude_perm.csv
python tools/Role/security/test_claude_perm.py       # 시험 PASS 6/6
```
옵션 `--root <저장소>`, `--out <csv>`. 표준 출력 JSON = 행 수, 위험도별 건수, settings 파일별 allow, deny, PreToolUse hook 수.

## 열
파일:라인, 실행 경로(VMO, VMU/VMA, 반영, 기타), 종류(CLI 인자, 모드 값, 허용 도구, 설정 기본값), 권한 모드, 허용 도구(상수 ALLOWED_TOOLS, READ_TOOLS 등은 값으로 풀어 씀), bypass(Y, Y(설정), N), deny 적용, PreToolUse hook 수, 위험도, 비고.

## 판정 기준
- bypass + deny 0건 = high. bypass + deny 1건 이상 = low. bypass 아님 = low.
- bypassPermissions 모드에서는 --allowedTools 목록이 막지 않음. permissions.deny 와 PreToolUse hook 만 막음.
- 모드 글자 없이 `p.permissionMode`, `paths().permissionMode` 를 받는 줄 = 설정 vibeManager.defaultPermissionMode 기본값을 따름(Y(설정)).
- `'--permission-mode', <변수>` 줄은 앞 20줄 변수 정의의 모드 글자를 따름(workbench.js:448 → 444).
- 주석 줄, 파일 이름에 test 가 든 js 는 뺌.

## 이 저장소에서 확인한 사실(2026-12-09 실행)
- 42행, high 14건, low 28건. settings.json deny 0건 PreToolUse hook 4건, settings.local.json allow 177건 deny 0건.
- tools/VibeManager/package.json:619 vibeManager.defaultPermissionMode 기본값 bypassPermissions.
- extension.js:108 permissionMode 기본값 bypassPermissions. workbench.js:444 mode 기본값 bypassPermissions, 448 이 그 값으로 VMU/VMA Claude 를 띄움.
- orch-agent.js:321 VMO 기본 acceptEdits(opts → cfg.agentPermissionMode → 'acceptEdits' 순서), ALLOWED_TOOLS = orch-agent.js:21.
- orch-improve.js:514 반영 대상에 .claude/ 경로가 있으면 bypassPermissions 로 바꿔 orch-agent 로 넘김.
- VMO 진단, 분류, 점검 호출(orch-roles, orch-batch, orch-vision 등)은 default 모드 + 읽기 도구.

## 범위 밖
사용자 전역 ~/.claude/settings.json 의 deny 는 읽지 않음. 필요하면 `--root` 로 따로 보지 말고 별도 확인함.
