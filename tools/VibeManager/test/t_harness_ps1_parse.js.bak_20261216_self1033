// tools/Harness/new-screen.ps1 구문 검사(2026-12-03 개선안 20261203091611_SELF)
//   반영 세션의 PowerShell 직접 실행이 권한 확인에 막혀(20261203024544_SELF 05:54:51, 09:12:34) VMO 의 run_all.js 가 대신 돌린다.
//   PowerShell 파서 ParseFile 로 구문 오류 수를 세고 0 이면 PASS. powershell.exe 없음, 시간 초과(120초, 이 PC 5.1 기동 33~36초 측정 2026-12-11), 출력 해석 실패는 FAIL(미측정을 통과로 세지 않음)
const cp = require('child_process'); const path = require('path'); const fs = require('fs');
const target = path.resolve(__dirname, '..', '..', 'Harness', 'new-screen.ps1');
let failed = 0; const t0 = Date.now(); const took = () => ` (${Date.now() - t0}ms)`;
const fail = m => { failed++; console.log('FAIL ' + m + took()); };
if (!fs.existsSync(target)) fail(`new-screen.ps1 없음 ${target}`);
else {
  const lit = target.replace(/'/g, "''");
  const cmd = `$e=$null; $t=$null; [void][System.Management.Automation.Language.Parser]::ParseFile('${lit}',[ref]$t,[ref]$e); Write-Output ('ERRCOUNT=' + @($e).Count); foreach($x in @($e)){ Write-Output ('ERR ' + $x.Extent.StartLineNumber + ': ' + $x.Message) }`;
  const r = cp.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', timeout: 120000, windowsHide: true });
  if (r.error) fail(`powershell.exe 실행 실패 ${r.error.code || r.error.message}`);
  else {
    const out = String(r.stdout || ''); const m = out.match(/ERRCOUNT=(\d+)/);
    if (!m) fail(`파서 출력 해석 실패 code=${r.status} ${String(r.stderr || '').slice(0, 200)}`);
    else if (Number(m[1]) !== 0) fail(`new-screen.ps1 구문 오류 ${m[1]} ${out.split(/\r?\n/).filter(l => l.startsWith('ERR ')).slice(0, 3).join(' | ')}`);
    else console.log('PASS new-screen.ps1 구문 오류 0' + took());
  }
}
console.log(failed ? 'SOME FAIL' : 'ALL PASS');
process.exit(failed ? 1 : 0);
