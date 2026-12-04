param([string]$tag)
Set-Location C:\Projects\NSCM
Get-Date -Format T
python -u tools/Harness/verify/sheet_data_cond.py --selftest *> ".vibe/tmp/sdc_self_$tag.txt"
Write-Output ('self=' + $LASTEXITCODE)
python -u tools/Harness/verify/sheet_data_cond.py SSP0005 --no-asis --rec-only *> ".vibe/tmp/sdc_$tag.txt"
Write-Output ('run=' + $LASTEXITCODE)
Get-Date -Format T
Copy-Item Doc/verify/SSP0005/sheet_data_cond.json ".vibe/tmp/sdc_$tag.json"
python .vibe/tmp/sdc_summary.py ".vibe/tmp/sdc_$tag.json"
Get-Content ".vibe/tmp/sdc_self_$tag.txt" -Tail 1
Get-Content ".vibe/tmp/sdc_$tag.txt" -TotalCount 16
