# 2026-12-10 15:05 KST(유지 보수 창 15:00~19:00 안)까지 기다린 뒤 처음 읽기 2구간과 아침 창 밖 2구간 다시 읽기를 잼. 조회만 실행함
$d = 'C:\Projects\NSCM\_artifacts\_diagnostics\SQLLOG_ADVISOR_20261203'
$py = Join-Path $d '01_cold_read_outside.py'
$at = Get-Date '2026-12-10 15:05:00'
$wait = ($at - (Get-Date)).TotalSeconds
if ($wait -gt 0) { Start-Sleep -Seconds ([int]$wait) }
$runs = @(
  @('7180000', '7182999', 'in1210_cold', '03_out_in_a.txt'),
  @('7185000', '7187999', 'in1210_cold', '03_out_in_b.txt'),
  @('7170000', '7172999', 'in1210_reread', '03_out_in_c.txt'),
  @('7175000', '7177999', 'in1210_reread', '03_out_in_d.txt')
)
foreach ($r in $runs) {
  & python -u $py $r[0] $r[1] $r[2] *> (Join-Path $d $r[3])
}
Set-Content -Path (Join-Path $d '03_in_window_done.txt') -Value ("done " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
