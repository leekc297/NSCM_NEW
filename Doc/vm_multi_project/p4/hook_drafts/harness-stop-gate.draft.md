# harness-stop-gate.ps1 해석기 경유 초안 (적용 안 함)

- 대상: `tools/Harness/hooks/harness-stop-gate.ps1` (Stop hook, 최종 게이트)
- 원본 sha256: `27923cdfae050c18e5bb76e4a0a83ef130f2ebd98fc47956953cce4d0258a503` (2026-12-03 03:30 측정, 초안 작성 뒤 변경 없음)
- 바꾸는 줄: 15, 16, 59, 63줄. `C:\Projects\NSCM` 고정 문자열 5곳을 해석기 값으로 바꿈
- 해석기: `tools/VibeManager/vibe-ctx.js` 의 `resolve({ cwd })` 를 `node -e` 로 부르고 root, harnessDir, tobeDir, genDir, vibeDir 만 받음

## 15~16줄 경로

변경 전
```powershell
$fe = "C:\Projects\NSCM\nscm-fe"; $harness = "C:\Projects\NSCM\tools\Harness"
if (-not (Test-Path "$fe\.git") -and -not (Test-Path "C:\Projects\NSCM\.git")) { exit 0 }
```

변경 후
```powershell
# 해석기(vibe-ctx.js resolve) → 실패하면 종전 고정 경로. hook 위치 tools\Harness\hooks 기준 저장소 = ..\..\..
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$ctxJs = Join-Path $repo 'tools\VibeManager\vibe-ctx.js'
$vc = $null
if (Test-Path $ctxJs) {
  try { $vc = (& node -e 'const c=require(process.argv[1]).resolve({cwd:process.argv[2]});process.stdout.write(JSON.stringify({root:c.root,harnessDir:c.harnessDir,tobeDir:c.tobeDir,genDir:c.genDir,vibeDir:c.vibeDir}))' $ctxJs $repo 2>$null) | ConvertFrom-Json } catch { $vc = $null }
}
if ($vc -and $vc.root) { $root = $vc.root; $fe = $vc.tobeDir; $harness = $vc.harnessDir; $genDir = $vc.genDir; $vibeDir = $vc.vibeDir }
else { $root = 'C:\Projects\NSCM'; $fe = "$root\nscm-fe"; $harness = "$root\tools\Harness"; $genDir = "$root\Doc\gen"; $vibeDir = "$root\.vibe" }
if (-not (Test-Path "$fe\.git") -and -not (Test-Path "$root\.git")) { exit 0 }
```

## 59줄 Doc\gen

변경 전
```powershell
  if (-not $m.Success -or -not (Test-Path "C:\Projects\NSCM\Doc\gen\$($m.Groups[1].Value)")) { continue }
```

변경 후
```powershell
  if (-not $m.Success -or -not (Test-Path (Join-Path $genDir $m.Groups[1].Value))) { continue }
```

## 63줄 사건 기록 파일

변경 전
```powershell
  $evF = "C:\Projects\NSCM\.vibe\orch\events.jsonl"; $gid = $m.Groups[1].Value; $gt0 = Get-Date
```

변경 후
```powershell
  $evF = Join-Path $vibeDir 'orch\events.jsonl'; $gid = $m.Groups[1].Value; $gt0 = Get-Date
```

## 차이 설명

| 항목 | 변경 전 | 변경 후 |
|---|---|---|
| FE 폴더 | `C:\Projects\NSCM\nscm-fe` | resolve tobeDir (project.json paths.fe, legacy = `<root>\nscm-fe`) |
| 하네스 폴더(harness.json, check.js, gate_baseline.tsv) | `C:\Projects\NSCM\tools\Harness` | resolve harnessDir |
| Doc\gen | `C:\Projects\NSCM\Doc\gen` | resolve genDir |
| events.jsonl | `C:\Projects\NSCM\.vibe\orch\events.jsonl` | `<vibeDir>\orch\events.jsonl` |
| 저장소 위치 | `C:\Projects\NSCM` 밖으로 옮기면 hook 이 바로 종료(게이트 안 돔) | hook 위치 기준 저장소를 찾아 게이트 진행 |
| 해석기 못 읽음 | 해당 없음 | 종전 고정 경로로 진행 |
| 호출 비용 | 없음 | Stop 때 node 실행 1회. 측정 54ms(check_drafts.js, 2026-12-03, NSCM) |

- NSCM 측정값: root `C:\Projects\NSCM`, harnessDir `C:\Projects\NSCM\tools\Harness`, tobeDir `C:\Projects\NSCM\nscm-fe`, genDir `C:\Projects\NSCM\Doc\gen`, vibeDir `C:\Projects\NSCM\.vibe`. 종전 값 5개와 같음
- `resolve()` 에 VS Code 설정(cfg)을 넘기지 않음. hook 은 VS Code 밖에서 돌므로 legacy 경로는 기본값을 씀. NSCM 은 VS Code 설정 `tobeDir` 등을 바꾸지 않아 기본값과 같음(측정값 위 5개)
- NSCM_HARNESS_JSON, NSCM_GATE_BASELINE, NSCM_GATE_DRYRUN 시험 변수는 그대로 둠
- 적용은 실행 hook 변경이라 사용자 승인 대상. 적용 때 시험: NSCM_GATE_DRYRUN=1 로 대상 폴더 목록이 종전과 같은지 비교 1건
