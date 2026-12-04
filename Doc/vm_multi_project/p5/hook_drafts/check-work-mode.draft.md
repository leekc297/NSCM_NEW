# check-work-mode.ps1 db-first 팩 계약 경유 초안 (적용 안 함)

- 대상: `.claude/hooks/check-work-mode.ps1` (PreToolUse, Write/Edit/Bash/PowerShell 전)
- 근거: p3 `tpl_code_deferred.csv` EH019 '실행 hook. 실제 hook 반영은 P5'. 경로 해석(15줄)은 p4 초안 `Doc/vm_multi_project/p4/hook_drafts/check-work-mode.draft.md` 가 다룸. 이 초안은 FE·BE 폴더 이름 값만 다룸
- 바꾸는 줄: 30줄(`$src`), 47줄(git -C 패턴), 55줄(차단 문구). 그 밖의 줄은 그대로 둠
- 계약: db-first 팩 `tools/packs/dev-mode/db-first/contract.js` 의 `devMode.allowedTargets()`. 같은 묶음에서 반영 중이라 이 초안 작성 때 읽지 않음. 반환 형식 미확인
- 실행 hook 변경은 사용자 승인 대상. 이 초안 반영으로 `.claude/hooks` 변경 0건

## 계약에서 받을 값 (적용 전 확인 필요)

hook 은 아래 JSON 한 줄을 받는다고 가정함. `allowedTargets()` 반환값이 이 모양이 아니면 node 한 줄에서 변환함.

```json
{"mode":"DB_ONLY","blockedDirs":["nscm-fe","nscm-be"]}
```

- `blockedDirs` = 이 프로젝트의 FE·BE 소스 폴더 중 DB MODE 에서 직접 수정이 허용되지 않은 폴더
- NSCM 기대값: `nscm-fe`, `nscm-be` 2건. 종전 하드코딩 값과 같아야 함

## 30줄 앞에 계약 읽기 추가, 30줄 `$src`

변경 전
```powershell
$src = 'nscm-(fe|be)[/\\]'
```

변경 후
```powershell
# db-first 팩 계약(devMode.allowedTargets)에서 막을 FE·BE 폴더를 읽음 → 실패면 종전 값
$blocked = @('nscm-fe', 'nscm-be')
try {
  $repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
  $packJs = Join-Path $repo 'tools\packs\dev-mode\db-first\contract.js'
  if (Test-Path $packJs) {
    $out = & node -e 'const c=require(process.argv[1]);const t=c.allowedTargets(process.argv[2]);process.stdout.write(JSON.stringify(t))' $packJs $repo 2>$null
    $dirs = @((([string]$out) | ConvertFrom-Json).blockedDirs | Where-Object { $_ })
    if ($dirs.Count -gt 0) { $blocked = $dirs }
  }
} catch { }
$dirAlt = ($blocked | ForEach-Object { [regex]::Escape($_) }) -join '|'
$src = "($dirAlt)[/\\]"
```

## 47줄 git -C 패턴

변경 전
```powershell
    "(?i)\bgit\s+-C\s+[`"']?[^\s`"']*nscm-(fe|be)[^\s`"']*[`"']?\s+(checkout|restore|apply|reset|clean|merge|pull|stash|rm|mv|am|cherry-pick|rebase)\b"
```

변경 후
```powershell
    "(?i)\bgit\s+-C\s+[`"']?[^\s`"']*($dirAlt)[^\s`"']*[`"']?\s+(checkout|restore|apply|reset|clean|merge|pull|stash|rm|mv|am|cherry-pick|rebase)\b"
```

## 55줄 차단 문구

변경 전
```powershell
[Console]::Error.WriteLine("[check-work-mode] 차단 — 현재 작업 모드 = DB MODE (tools/Harness/harness.json repairScope=DB_ONLY). FE(nscm-fe)·BE(nscm-be) 는 직접 수정하지 않습니다.`n대상: $shown`n조치: ...")
```

변경 후 (조치 문구는 원문 그대로 둠)
```powershell
$dirText = $blocked -join ', '
[Console]::Error.WriteLine("[check-work-mode] 차단 — 현재 작업 모드 = DB MODE (tools/Harness/harness.json repairScope=DB_ONLY). FE·BE($dirText) 는 직접 수정하지 않습니다.`n대상: $shown`n조치: ...")
```

## 차이

| 항목 | 변경 전 | 변경 후 |
|---|---|---|
| 막는 폴더 | `nscm-fe`, `nscm-be` 하드코딩(30, 47, 55줄) | 계약 값. 계약 파일 없음, node 실패, 빈 목록이면 종전 2건 |
| 다른 프로젝트 | 폴더 이름이 다르면 DB MODE 에서 차단 안 됨 | 팩 계약의 폴더 이름으로 차단 |
| 호출 비용 | 정규식 비교만 | DB_ONLY 일 때 node 실행 1회 추가. 미측정(측정 방법: p4 `check_drafts.js` 와 같은 방식으로 node 한 줄 100회 평균) |
| p4 초안과 겹침 | 15줄만 바꿈 | 30, 47, 55줄만 바꿈. 두 초안을 함께 적용하면 node 2회. 적용 때 한 번 호출로 합칠지 정함 |

## 되돌리기

- hook 적용 뒤 되돌림: 30, 47, 55줄을 위 '변경 전' 줄로 되돌리고 추가한 계약 읽기 블록을 지움
- 이 초안 되돌림: 이 파일 삭제

## 적용 때 확인 명령

1. 계약 값: `node -e "const c=require('./tools/packs/dev-mode/db-first/contract.js');console.log(JSON.stringify(c.allowedTargets(process.cwd())))"` 기대 `blockedDirs` = `nscm-fe`, `nscm-be`
2. DB_ONLY 차단: `NSCM_HARNESS_JSON` 에 repairScope=DB_ONLY 파일을 두고 `{"tool_name":"Edit","tool_input":{"file_path":"nscm-fe/src/a.tsx"}}` 입력 시 exit 2
3. DB_FE 통과: repairScope=DB_FE 파일로 같은 입력 시 exit 0
4. 계약 실패 대체: contract.js 경로를 없는 경로로 바꾼 사본으로 2번 입력 시 exit 2(종전 값으로 차단)
5. Bash 패턴: `git -C nscm-be reset --hard` 명령 입력 시 DB_ONLY 에서 exit 2
