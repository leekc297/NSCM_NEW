// 묶음6 개선안 20261202234730_SELF 검증 실행기. 인자 = 출력 접두어(before|after)
const cp = require('child_process'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..'); const tag = process.argv[2] || 'run';
const out = []; const now = () => new Date().toLocaleString('sv-SE');
out.push('start ' + now());
const vm = path.join(root, 'tools', 'VibeManager');
const files = fs.readdirSync(vm).filter(f => f.endsWith('.js'));
let bad = 0; for (const f of files) { const r = cp.spawnSync(process.execPath, ['--check', path.join(vm, f)], { encoding: 'utf8' }); if (r.status !== 0) { bad++; out.push('CHECK FAIL ' + f + ' ' + (r.stderr || '').split('\n').slice(0, 4).join(' | ')); } }
out.push(`node --check ${files.length} files, fail ${bad}`);
const wv = cp.spawnSync(process.execPath, [path.join(vm, 'test', 't_webview_syntax.js')], { cwd: root, encoding: 'utf8', timeout: 300000 });
const wvo = (wv.stdout || '') + (wv.stderr || ''); fs.writeFileSync(path.join(__dirname, `b6_${tag}_wv.txt`), wvo);
out.push(`t_webview_syntax exit ${wv.status} | ` + wvo.trim().split('\n').slice(-3).join(' | '));
const ra = cp.spawnSync(process.execPath, [path.join(vm, 'test', 'run_all.js'), 'tools/VibeManager'], { cwd: root, encoding: 'utf8', timeout: 1500000, maxBuffer: 1 << 28 });
const rao = (ra.stdout || '') + (ra.stderr || ''); fs.writeFileSync(path.join(__dirname, `b6_${tag}_runall.txt`), rao);
out.push(`run_all exit ${ra.status} | ` + rao.trim().split('\n').slice(-4).join(' | '));
out.push('end ' + now());
fs.writeFileSync(path.join(__dirname, `b6_${tag}_summary.txt`), out.join('\n') + '\n');
process.stdout.write(out.join('\n') + '\n');
