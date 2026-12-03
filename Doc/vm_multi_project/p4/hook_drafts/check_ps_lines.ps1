# 초안의 PowerShell node -e 한 줄 2개가 PowerShell 인자 전달로도 같은 값을 내는지 확인
# 실행: powershell -NoProfile -File Doc\vm_multi_project\p4\hook_drafts\check_ps_lines.ps1
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
$ctxJs = Join-Path $repo 'tools\VibeManager\vibe-ctx.js'
$cfgPath = [string](& node -e 'process.stdout.write(require(process.argv[1]).harnessFileOf(process.argv[2]))' $ctxJs $repo 2>$null)
Write-Output ('check-work-mode cfgPath = ' + $cfgPath)
$vc = (& node -e 'const c=require(process.argv[1]).resolve({cwd:process.argv[2]});process.stdout.write(JSON.stringify({root:c.root,harnessDir:c.harnessDir,tobeDir:c.tobeDir,genDir:c.genDir,vibeDir:c.vibeDir}))' $ctxJs $repo 2>$null) | ConvertFrom-Json
Write-Output ('harness-stop-gate root = ' + $vc.root + ' | harness = ' + $vc.harnessDir + ' | fe = ' + $vc.tobeDir + ' | gen = ' + $vc.genDir + ' | vibe = ' + $vc.vibeDir)
