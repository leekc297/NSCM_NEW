// 2026-12-10 개선안 20261210002528_INC: VS Code 밖 node(VMO 엔진 프로세스)에서 flow-panel 을 불러올 수 있어야 함.
//   ① require('./flow-panel') 이 throw 하지 않음
//   ② targets, stageStatus 는 함수, STAGES 는 배열
//   ③ 파일 맨 위(함수 밖)에서 require('vscode') 를 부르지 않음
//   사용: node test/t_flow_panel_novscode.js [VibeManager 폴더]
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
let fp = null; let err = '';
try { fp = require(path.join(dir, 'flow-panel')); } catch (e) { err = String(e && e.message || e).split('\n')[0]; }
chk('① VS Code 밖에서 불러오기', !!fp, err);
chk('② targets, stageStatus 함수 · STAGES 배열', !!fp && typeof fp.targets === 'function' && typeof fp.stageStatus === 'function' && Array.isArray(fp.STAGES));
const src = fs.readFileSync(path.join(dir, 'flow-panel.js'), 'utf8');
const top = src.split(/\r?\n/).filter(l => /^(const|let|var)\s+\w+\s*=\s*require\(['"]vscode['"]\)/.test(l));
chk('③ 맨 위 require(vscode) 없음', top.length === 0, top.join(' | '));
console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);
