<#
  To-Be 신규 화면 — 프로그램ID 하나로: As-is Fact Pack 확인 → 골격 생성(gen.js) → nscm-fe 적용 → 1차 게이트 → GEN_NOTES 출력 → (옵션) Claude Code 기동
  사용:  powershell -NoProfile -ExecutionPolicy Bypass -File new-screen.ps1 DMF0052 [-Feature demand] [-Page edi-summary] [-NoApply] [-Claude]
#>
param([Parameter(Mandatory=$true)][string]$Id, [string]$Feature, [string]$Page, [switch]$NoApply, [switch]$Claude)
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
# 2026-12-03 VMO 20261202234729_SELF: harness.json = vibe-ctx.harnessFile()(NSCM = 종전 $here\harness.json). node 해석 실패 = 종전 경로
$harnessFile = Join-Path $here "harness.json"
try { $hf = & node -e "process.stdout.write(require(process.argv[1]).harnessFile())" (Join-Path $here "..\VibeManager\vibe-ctx.js") 2>$null; if ($LASTEXITCODE -eq 0 -and $hf -and (Test-Path $hf)) { $harnessFile = "$hf" } } catch {}
$cfg = Get-Content $harnessFile -Raw -Encoding UTF8 | ConvertFrom-Json
# 2026-12-16 VMO 20261213154425_SELF: 경로 키 상대 값 = 프로젝트 루트(tools\Harness 두 단계 위) 기준 절대 경로
$projRoot = (Resolve-Path (Join-Path $here "..\..")).Path
foreach ($k in 'feRoot','beRoot','asisOutDir','asisSrcRoot','tobeOutDir','genOutDir','analysisRoot','gapDir','rulesDir','tobePkgDir','dbconnDir','vibeRulesDir','verifyDir') { $v = $cfg.$k; if ($v -and -not [System.IO.Path]::IsPathRooted($v)) { $cfg.$k = Join-Path $projRoot $v } }
$Id = $Id.ToUpper()
if (-not (Test-Path (Join-Path $cfg.asisOutDir "screens\$Id"))) { Write-Host "As-is Fact Pack 없음: $($cfg.asisOutDir)\screens\$Id — AsisFacts pack 먼저" -ForegroundColor Red; exit 1 }
if (-not (Test-Path (Join-Path $cfg.asisOutDir "agent\$Id\unit_test.md"))) { Write-Host "참고: Agent 문서(단위테스트 초안) 없음 — tools\AsisFacts\agent.ps1 $Id 를 먼저 돌리면 it.todo 가 함께 생성됩니다" -ForegroundColor Yellow }
$args1 = @($Id); if ($Feature) { $args1 += @('--feature', $Feature) }; if ($Page) { $args1 += @('--page', $Page) }; if (-not $NoApply) { $args1 += '--apply' }
Write-Host "1/3 골격 생성" -ForegroundColor Cyan
& node (Join-Path $here "gen.js") @args1 --config $harnessFile
if ($LASTEXITCODE -eq 3) { Write-Host "페이지 폴더가 이미 있어 적용하지 않았습니다. Doc\gen\$Id 와 수동 병합하세요." -ForegroundColor Yellow }
elseif ($LASTEXITCODE -ne 0) { exit 1 }
$genDir = Join-Path $cfg.genOutDir $Id
$pageRel = (Get-Content (Join-Path $genDir "register.json") -Raw -Encoding UTF8 | ConvertFrom-Json).routePath
$pageDir = if ($NoApply) { Get-ChildItem -Directory (Join-Path $genDir "features\*\src\pages\*") | Select-Object -First 1 -ExpandProperty FullName } else { Join-Path $cfg.feRoot ("features\" + ($pageRel -replace '/', '\src\pages\')) }
Write-Host "2/3 1차 게이트" -ForegroundColor Cyan
& node (Join-Path $here "check.js") --page $pageDir --config $harnessFile
Write-Host "3/3 다음 할 일 — $genDir\GEN_NOTES.md" -ForegroundColor Cyan
Get-Content (Join-Path $genDir "GEN_NOTES.md") -Raw -Encoding UTF8
if ($Claude) {
  Push-Location (Split-Path $cfg.feRoot -Parent)
  $claudeExe = if ($env:CLAUDE_BIN) { $env:CLAUDE_BIN } else { "claude" }  # VibeManager 가 고른 최신 CLI 우선 (PATH claude 구버전 → 400 방지)
  & $claudeExe "tools/Harness/prompts/new_screen.md 를 읽고 화면 $Id 의 TODO(이식) 를 채워주세요. 골격 위치: $pageDir, 메모: Doc/gen/$Id/GEN_NOTES.md (SCP·SSP 는 GEN_NOTES §11 의 VALIDATION 취합 화면 파일로 검증 대조 — new_screen.md 6-2)"
  Pop-Location
}
