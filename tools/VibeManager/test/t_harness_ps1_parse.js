// tools/Harness 의 ps1 구문 검사(2026-12-03 개선안 20261203091611_SELF, 2026-12-16 개선안 20261214175456_SELF 로 hook 2개 추가)
//   반영 세션의 PowerShell 직접 실행이 권한 확인에 막혀(20261203024544_SELF 05:54:51, 09:12:34) VMO 의 run_all.js 가 대신 돌린다.
//   대상 = new-screen.ps1, hooks/check-asis-harness.ps1, hooks/harness-gen-context.ps1(.claude/settings.json 이 부르는 실행 hook).
//   PowerShell 파서 ParseFile 로 파일마다 구문 오류 수를 세고 0 이면 PASS. powershell.exe 는 1번만 띄움.
//   powershell.exe 없음, 시간 초과(120초, 이 PC 5.1 기동 33~36초 측정 2026-12-11), 출력 해석 실패는 FAIL(미측정을 통과로 세지 않음)
const cp = require('child_process'); const path = require('path'); const fs = require('fs');
const harness = path.resolve(__dirname, '..', '..', 'Harness');
const targets = ['new-screen.ps1', 'hooks/check-asis-harness.ps1', 'hooks/harness-gen-context.ps1']
  .map(rel => ({ rel, file: path.join(harness, ...rel.split('/')) }));
let failed = 0; const t0 = Date.now(); const took = () => ` (${Date.now() - t0}ms)`;
const fail = m => { failed++; console.log('FAIL ' + m + took()); };
const present = targets.filter(t => {
  if (fs.existsSync(t.file)) return true;
  fail(`${t.rel} 없음 ${t.file}`); return false;
});
if (present.length) {
  const list = present.map((t, i) => `'${String(i)}|${t.file.replace(/'/g, "''")}'`).join(',');
  const cmd = `foreach($it in @(${list})){ $k,$f = $it.Split('|',2); $e=$null; $t=$null; [void][System.Management.Automation.Language.Parser]::ParseFile($f,[ref]$t,[ref]$e); Write-Output ('ERRCOUNT_' + $k + '=' + @($e).Count); foreach($x in @($e)){ Write-Output ('ERR_' + $k + ' ' + $x.Extent.StartLineNumber + ': ' + $x.Message) } }`;
  const r = cp.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', timeout: 120000, windowsHide: true });
  if (r.error) fail(`powershell.exe 실행 실패 ${r.error.code || r.error.message}`);
  else {
    const out = String(r.stdout || ''); const lines = out.split(/\r?\n/);
    present.forEach((t, i) => {
      const m = out.match(new RegExp(`ERRCOUNT_${i}=(\\d+)`));
      if (!m) fail(`${t.rel} 파서 출력 해석 실패 code=${r.status} ${String(r.stderr || '').slice(0, 200)}`);
      else if (Number(m[1]) !== 0) fail(`${t.rel} 구문 오류 ${m[1]} ${lines.filter(l => l.startsWith(`ERR_${i} `)).slice(0, 3).join(' | ')}`);
      else console.log(`PASS ${t.rel} 구문 오류 0` + took());
    });
  }
}
console.log(failed ? 'SOME FAIL' : 'ALL PASS');
process.exit(failed ? 1 : 0);
