# 새 판(V10 ~) 사본에 한 번에 반영 : ① 사전점검 시트 본문 ② 새 시트 「검증쿼리(사전점검)」(쿼리 없는 목록 5열) ③ 새 시트 「목록별쿼리(사전점검)」(목록 + TO-BE · AS-IS SQL). 기존 검증쿼리 시트는 건드리지 않음
# 전제 : 사전점검 시트가 원본 틀(1행 머리글 · 2행 구역 머리 · 3 ~ 8행 빈 자료 행 · 9행 사이 행 · 10행 구역 머리 · 11 ~ 18행) 그대로
param([string]$Path, [string]$ScnJson, [string]$VqJson, [string]$Note1, [string]$Note2)
$ErrorActionPreference = 'Stop'
$d = Get-Content -Raw -Encoding UTF8 $ScnJson | ConvertFrom-Json
$vq = Get-Content -Raw -Encoding UTF8 $VqJson | ConvertFrom-Json
$NEW = '검증쿼리(사전점검)'      # 쿼리 없는 목록. gen_sql_files.py 안내 문구가 이 이름을 씀
$NEWQ = '목록별쿼리(사전점검)'   # 목록 + SQL 2열
# 중복 확인(R314) : ID, TO-BE SQL(주석 · 공백 차이 무시, 빈 값 · '-' 제외). 0건이 아니면 Excel 을 열기 전에 중단
$seenId = New-Object 'System.Collections.Generic.Dictionary[string,string]'
$seenSql = New-Object 'System.Collections.Generic.Dictionary[string,string]'
$dupId = @(); $dupSql = @()
foreach ($v in $vq) {
    $id = ([string]$v[0]).Trim()
    if ($seenId.ContainsKey($id)) { $dupId += $id } else { $seenId[$id] = $id }
    $key = [regex]::Replace([string]$v[5], '(?s)/\*(?!\+).*?\*/', ' ')
    $key = [regex]::Replace($key, '\s+', ' ').Trim()
    if ($key -eq '' -or $key -eq '-') { continue }
    if ($seenSql.ContainsKey($key)) { $dupSql += "$($seenSql[$key])=$id" } else { $seenSql[$key] = $id }
}
"중복 확인 : 쿼리 $($vq.Count)건 · ID 중복 $($dupId.Count)건 · TO-BE SQL 중복 $($dupSql.Count)건"
if ($dupId.Count -or $dupSql.Count) { throw "중복이 있어 중단. 1행으로 묶은 뒤 다시 실행 : ID 중복 $($dupId.Count)건($($dupId -join ', ')) · TO-BE SQL 중복 $($dupSql.Count)건($($dupSql -join ', '))" }
# 복사 표시 지움. 5.1 은 $xl.CutCopyMode 에 0 · $false 를 넣으면 XlCutCopyMode 변환 오류라 COM 에 직접 넘김
function Clear-CutCopy($app) { [void]$app.GetType().InvokeMember('CutCopyMode', [Reflection.BindingFlags]::SetProperty, $null, $app, @([bool]$false)) }
$xl = New-Object -ComObject Excel.Application
$xl.Visible = $false; $xl.DisplayAlerts = $false; $xl.ScreenUpdating = $false
try {
    $wb = $xl.Workbooks.Open($Path)
    if ($wb.ReadOnly) { throw '파일이 다른 Excel 에 열려 있어 읽기 전용으로 열림. 저장되지 않으므로 중단' }
    foreach ($s in $wb.Worksheets) { if ($s.Name -eq $NEW -or $s.Name -eq $NEWQ) { throw "이미 $($s.Name) 시트가 있음" } }
    # ── 1. 사전점검 ───────────────────────────────────────────────────────
    $ws = $wb.Worksheets.Item('사전점검')
    if (-not ([string]$ws.Cells.Item(2, 1).Value2).StartsWith('■') -or -not ([string]$ws.Cells.Item(10, 1).Value2).StartsWith('■') -or [string]$ws.Cells.Item(4, 5).Value2 -ne '') { throw '사전점검 시트가 원본 틀과 다름' }
    $T = 301
    [void]$ws.Rows.Item(2).Copy($ws.Rows.Item($T)); [void]$ws.Rows.Item(4).Copy($ws.Rows.Item($T + 1)); [void]$ws.Rows.Item(9).Copy($ws.Rows.Item($T + 2))
    [void]$ws.Range('2:18').EntireRow.Delete(); $T = $T - 17
    $r = 2; $no = 0; $si = 0
    foreach ($s in $d.sections) {
        $si++
        [void]$ws.Rows.Item($T).Copy($ws.Rows.Item($r)); $ws.Cells.Item($r, 1).Value2 = [string]$s.title; $r++
        foreach ($row in $s.rows) {
            $no++
            [void]$ws.Rows.Item($T + 1).Copy($ws.Rows.Item($r))
            $ws.Cells.Item($r, 1).Value2 = $no
            for ($c = 0; $c -lt 7; $c++) { [string]$txt = [string]$row[$c]; if ($txt -match '^\d+$') { $txt = "'" + $txt }; $ws.Cells.Item($r, $c + 2).Value2 = [string]$txt }   # 단위 40 은 문자로(테스트케이스 시트와 같게). $T(행 번호)와 대소문자만 달라 같은 변수가 되므로 이름을 $txt 로 씀
            $ws.Cells.Item($r, 10).Value2 = '-'
            [void]$ws.Rows.Item($r).AutoFit(); $r++
        }
        if ($si -lt $d.sections.Count) { [void]$ws.Rows.Item($T + 2).Copy($ws.Rows.Item($r)); $r++ }
    }
    [void]$ws.Range("$($T):$($T + 2)").EntireRow.Delete()
    Clear-CutCopy $xl
    "사전점검 : 케이스 $($no)건 · 마지막 행 $($r - 1)"
    # ── 2. 목록별쿼리 시트 = 검증쿼리 복사본(서식 · 폭 그대로) ───────────────────
    $q = $wb.Worksheets.Item('검증쿼리')
    [void]$q.Copy([Type]::Missing, $q)
    $n = $wb.Worksheets.Item($q.Index + 1)
    if ($n.Name -eq $q.Name -or [string]$n.Cells.Item(2, 1).Value2 -ne [string]$q.Cells.Item(2, 1).Value2) { throw '검증쿼리 복사본 위치가 예상과 다름' }
    $n.Name = $NEWQ
    $n.Cells.Item(1, 6).Value2 = 'TO-BE SQL(Oracle)'
    [void]$n.Cells.Item(1, 6).Copy(); [void]$n.Cells.Item(1, 7).PasteSpecial(-4122); $n.Cells.Item(1, 7).Value2 = 'AS-IS SQL(MSSQL)'
    $n.Range('G1').ColumnWidth = [double]$n.Range('F1').ColumnWidth
    [void]$n.Cells.Item(2, 6).Copy(); [void]$n.Cells.Item(2, 7).PasteSpecial(-4122)      # 2행 = 자료 행 서식 틀
    $last = $n.UsedRange.Row + $n.UsedRange.Rows.Count - 1
    [void]$n.Range("3:$last").EntireRow.Delete()
    $r = 2
    foreach ($v in $vq) {
        if ($r -gt 2) { [void]$n.Rows.Item(2).Copy(); [void]$n.Rows.Item($r).PasteSpecial(-4122) }
        for ($c = 0; $c -lt 7; $c++) { $n.Cells.Item($r, $c + 1).Value2 = [string]$v[$c] }
        $lines = [Math]::Max(([string]$v[5]).Split("`n").Count, ([string]$v[6]).Split("`n").Count)
        $n.Rows.Item($r).RowHeight = [Math]::Min(409, [Math]::Max(48, 12 * $lines)); $r++
    }
    $lastVq = $r - 1; $r++
    $noteRow = 0; for ($k = 34; $k -le 60; $k++) { if (([string]$q.Cells.Item($k, 1).Value2).StartsWith('※')) { $noteRow = $k; break } }
    if (-not $noteRow) { throw '검증쿼리 시트 안내 줄을 찾지 못함' }
    foreach ($txt in @($Note1, $Note2)) { [void]$q.Rows.Item($noteRow).Copy(); [void]$n.Rows.Item($r).PasteSpecial(-4122); $n.Cells.Item($r, 1).Value2 = [string]$txt; $r++ }
    Clear-CutCopy $xl
    [void]$n.Activate(); $w = $xl.ActiveWindow; $w.FreezePanes = $false; $w.ScrollRow = 1; $w.ScrollColumn = 1; [void]$n.Range('A2').Select(); $w.FreezePanes = $true; [void]$n.Range('A1').Select()
    "$NEWQ : 쿼리 $($vq.Count)건(행 2 ~ $lastVq) · 안내 2줄 · 위치 = $NEW 다음"
    # ── 3. 목록 시트 = 목록별쿼리 복사본에서 SQL 2열 · 안내 줄을 뺀 5열. 목록별쿼리 앞 ───
    [void]$n.Copy($n)
    $l = $wb.Worksheets.Item($n.Index - 1)
    if ($l.Name -eq $q.Name -or [string]$l.Cells.Item(2, 1).Value2 -ne [string]$n.Cells.Item(2, 1).Value2) { throw '목록별쿼리 복사본 위치가 예상과 다름' }
    $l.Name = $NEW
    [void]$l.Range("$($lastVq + 1):$r").EntireRow.Delete()
    [void]$l.Range('F:G').EntireColumn.Delete()
    [void]$l.Range("2:$lastVq").EntireRow.AutoFit()
    "$NEW : 목록 $($lastVq - 1)행 · 5열 · 위치 = 검증쿼리 다음"
    [void]$wb.Worksheets.Item(1).Activate()
    $wb.Save(); $wb.Close($false)
    '저장 완료'
}
finally {
    $xl.ScreenUpdating = $true
    $xl.Quit()
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($xl)
}
