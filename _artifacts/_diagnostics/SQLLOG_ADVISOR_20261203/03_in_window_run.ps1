# 유지 보수 창(KST 화~토 15:00~19:00, 월요일은 일요일 창이 19:00 까지)이 열려 있을 때 실행함. 처음 읽기 2구간과 2026-12-10 창 밖 2구간 다시 읽기를 잼. 조회만 실행함
# 열린 창이 없으면 종료 코드 3 으로 끝나고 done 파일을 만들지 않음
$d = 'C:\Projects\NSCM\_artifacts\_diagnostics\SQLLOG_ADVISOR_20261203'
$py = Join-Path $d '01_cold_read_outside.py'
$env:PYTHONIOENCODING = 'utf-8'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$tag = 'in' + (Get-Date -Format 'MMdd')
$runs = @(
  @('7180000', '7182999', "${tag}_cold", '03_out_in_a.txt'),
  @('7185000', '7187999', "${tag}_cold", '03_out_in_b.txt'),
  @('7170000', '7172999', "${tag}_reread", '03_out_in_c.txt'),
  @('7175000', '7177999', "${tag}_reread", '03_out_in_d.txt')
)
foreach ($r in $runs) {
  & python -u $py $r[0] $r[1] $r[2] --need-window *> (Join-Path $d $r[3])
  if ($LASTEXITCODE -ne 0) {
    Write-Output ($r[3] + ' 종료 코드 ' + $LASTEXITCODE)
    exit $LASTEXITCODE
  }
}
Set-Content -Path (Join-Path $d '03_in_window_done.txt') -Value ("done " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
