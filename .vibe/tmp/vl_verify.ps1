Set-Location C:\Projects\NSCM
Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
'slice100=' + (Select-String -SimpleMatch 'orchImprove.list().slice(0, 100)' tools/VibeManager/workbench.js).Count
'list150=' + (Select-String -SimpleMatch 'orchWatch.list(150)' tools/VibeManager/workbench.js).Count
foreach ($t in 't_orch_viewlist', 't_orch_usercheck', 't_orch_inc_time') {
  $o = node "tools/VibeManager/test/$t.js" tools/VibeManager 2>&1
  $p = ($o | Select-String '^PASS').Count
  $f = ($o | Select-String '^FAIL').Count
  "$t exit=$LASTEXITCODE pass=$p fail=$f"
  $o | Select-String '^FAIL'
}
foreach ($f in 'orch-improve', 'orch-watch', 'workbench', 'orchestra', 'orch-usercheck') {
  "$f style:"; python tools/Docs/doc_style.py "tools/VibeManager/$f.js" --quiet
  node --check "tools/VibeManager/$f.js"; "check exit=$LASTEXITCODE"
}
