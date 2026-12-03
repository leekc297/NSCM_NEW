# check-work-mode.ps1 해석기 경유 초안 (적용 안 함)

- 대상: `.claude/hooks/check-work-mode.ps1` (PreToolUse, Write/Edit/Bash/PowerShell 전)
- 원본 sha256: `16420c40fef9a9110587a2a1d72f87b8413c1415e25b549564cff6a13163a117` (2026-12-03 03:30 측정, 초안 작성 뒤 변경 없음)
- 바꾸는 줄: 15줄(설정 파일 경로). 16줄 이후는 그대로 둠
- 해석기: `tools/VibeManager/vibe-ctx.js` 의 `harnessFileOf(root)` 를 `node -e` 로 부름

## 15줄 설정 파일 경로

변경 전
```powershell
  $cfgPath = if ($env:NSCM_HARNESS_JSON) { $env:NSCM_HARNESS_JSON } else { Join-Path $PSScriptRoot '..\..\tools\Harness\harness.json' }
```

변경 후
```powershell
  # NSCM_HARNESS_JSON(시험용) 우선 → 해석기(vibe-ctx.js harnessFileOf) → 종전 상대 경로
  $cfgPath = $env:NSCM_HARNESS_JSON
  if (-not $cfgPath) {
    $repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
    $ctxJs = Join-Path $repo 'tools\VibeManager\vibe-ctx.js'
    if (Test-Path $ctxJs) {
      try { $cfgPath = [string](& node -e 'process.stdout.write(require(process.argv[1]).harnessFileOf(process.argv[2]))' $ctxJs $repo 2>$null) } catch { $cfgPath = '' }
    }
    if (-not $cfgPath) { $cfgPath = Join-Path $PSScriptRoot '..\..\tools\Harness\harness.json' }
  }
```

## 차이 설명

| 항목 | 변경 전 | 변경 후 |
|---|---|---|
| 설정 파일 | NSCM_HARNESS_JSON 또는 hook 기준 `..\..\tools\Harness\harness.json` | NSCM_HARNESS_JSON 우선, 없으면 해석기 값, 해석기 실패면 종전 경로 |
| 다른 layout 프로젝트 | tools 가 저장소 밖이면 설정을 못 읽고 통과(차단 안 됨) | project.json paths.harness 의 harness.json 을 읽어 DB MODE 차단 유지 |
| 호출 비용 | 파일 1개 읽기 | node 실행 1회 추가. 측정 57ms(check_drafts.js, 2026-12-03, NSCM) |
| 해석기 못 읽음 | 해당 없음 | 종전 경로로 진행 |

- NSCM 측정값: 해석기 경로 `C:\Projects\NSCM\tools\Harness\harness.json`. 종전 값과 같음
- PreToolUse 는 도구 호출마다 돌므로 57ms 가 호출마다 붙음. 대안: PowerShell 안에서 `vibe\project.json` 을 직접 위로 찾는 방식(node 실행 없음). 대안은 해석기 단일 진입 원칙(플랜 3.5절)에서 벗어나므로 이번 초안은 node 경유로 둠. 적용 결정 때 고름
- `node -e` 인자: `process.argv[1]` = vibe-ctx.js 경로, `process.argv[2]` = 저장소 루트. check_drafts.js 에서 같은 한 줄을 돌려 값 확인함
- 적용은 실행 hook 변경이라 사용자 승인 대상. 적용 때 시험: NSCM_HARNESS_JSON 시험 그대로 + DB_ONLY 에서 `nscm-fe/` Edit 차단 1건, DB_FE 통과 1건
