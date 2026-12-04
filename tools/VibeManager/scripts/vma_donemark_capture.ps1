# 2026-12-04 사용자 지시 'VS Code 실제 탭에서 ✔ 표시 확인': VMA 실행 기록(meta.json)의 end 가 채워지면(= 실행 끝, doneMark 판정 시점)
#   1초, 5초 뒤 화면 전체를 캡처해 탭 이름을 남김. 최대 대기 MaxMin 분
param([string]$Meta, [string]$OutDir, [int]$MaxMin = 60)
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
New-Item -ItemType Directory -Force $OutDir | Out-Null
$log = Join-Path $OutDir 'capture.log'
"$(Get-Date -Format 'HH:mm:ss') 시작 · 기록 $Meta" | Out-File $log -Encoding utf8
$t0 = Get-Date
while (((Get-Date) - $t0).TotalMinutes -lt $MaxMin) {
  try { $m = Get-Content $Meta -Raw -Encoding utf8 | ConvertFrom-Json } catch { $m = $null }
  if ($m -and $m.end) { break }
  Start-Sleep -Seconds 1
}
if (-not ($m -and $m.end)) { "$(Get-Date -Format 'HH:mm:ss') 실행 끝 못 봄(대기 $MaxMin 분 초과)" | Out-File $log -Append -Encoding utf8; exit 1 }
"$(Get-Date -Format 'HH:mm:ss') 실행 끝 기록 end=$($m.end)" | Out-File $log -Append -Encoding utf8
foreach ($w in 1, 5) {
  Start-Sleep -Seconds $(if ($w -eq 1) { 1 } else { 4 })
  $b = [System.Windows.Forms.SystemInformation]::VirtualScreen
  $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
  $g = [System.Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($b.Left, $b.Top, 0, 0, $bmp.Size)
  $f = Join-Path $OutDir ("4_tab_donemark_{0}s.png" -f $w); $bmp.Save($f, [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
  "$(Get-Date -Format 'HH:mm:ss') 캡처 $f" | Out-File $log -Append -Encoding utf8
}
