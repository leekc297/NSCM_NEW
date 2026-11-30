// run_all.js 가 예외로 끝난 시험의 stderr 끝 20줄을 errTail 로 남기는지(2026-11-27 S-Y 보고: t_claude_usage.js PASS 6 뒤 예외, 원인 미확인)
//   임시 폴더에서만 실행. 사용: node test/t_run_all_errtail.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'raet-')); fs.mkdirSync(path.join(tmp, 'test'));
const NL = String.fromCharCode(10);
fs.writeFileSync(path.join(tmp, 'test', 't_boom.js'), ["console.log('PASS 하나');", "function inner() { throw new Error('일부러 낸 예외 qz7'); }", 'inner();'].join(NL));
fs.writeFileSync(path.join(tmp, 'test', 't_fine.js'), ["console.log('PASS 둘');", "console.error('경고 줄');", "console.log('ALL PASS');"].join(NL));
const r = cp.spawnSync(process.execPath, [path.join(dir, 'test', 'run_all.js'), tmp, '--json'], { encoding: 'utf8', timeout: 60000 });
const ln = String(r.stdout || '').split(/\r?\n/).reverse().find(l => l.startsWith('RESULT ')); let j = null; try { j = JSON.parse(ln.slice(7)); } catch { j = null; }
const boom = j && j.files.find(x => x.file === 't_boom.js'); const fine = j && j.files.find(x => x.file === 't_fine.js');
chk('예외로 끝난 시험 = 실패 · errTail 에 예외 문구와 위치', !!boom && !boom.ok && Array.isArray(boom.errTail) && boom.errTail.some(l => /일부러 낸 예외 qz7/.test(l)) && boom.errTail.some(l => /t_boom\.js/.test(l)), JSON.stringify(boom && boom.errTail));
chk('errTail 20줄 이하', !!boom && boom.errTail.length <= 20);
chk('통과한 시험 = errTail 없음(stderr 가 있어도)', !!fine && fine.ok && fine.errTail === undefined, JSON.stringify(fine));
const r2 = cp.spawnSync(process.execPath, [path.join(dir, 'test', 'run_all.js'), tmp], { encoding: 'utf8', timeout: 60000 });
chk('사람용 출력에 실패 시험의 stderr 끝줄 표시', /\| .*일부러 낸 예외 qz7/.test(String(r2.stdout || '')));
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
