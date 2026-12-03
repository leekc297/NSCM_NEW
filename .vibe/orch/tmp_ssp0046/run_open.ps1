Set-Location C:\Projects\NSCM\Doc\e2e
$env:VERIFY_ID = 'SSP0046'
$env:E2E_DEBUG_OPEN = '1'
$env:E2E_RESULTS = 'C:\Projects\NSCM\.vibe\orch\tmp_ssp0046'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME = 'C:\Projects\NSCM\.vibe\orch\tmp_ssp0046\results.json'
node node_modules/@playwright/test/cli.js test _open --grep '@open' --workers 1 --retries 0 --reporter=list *> C:\Projects\NSCM\.vibe\orch\tmp_ssp0046\run.log
Write-Output ('rc=' + $LASTEXITCODE)
