// orch-cofix.js: 함께 담긴 고침이 이미 소스에 있으면 대상에서 뺌(개선안 20261214230644_VISION). 임시 폴더
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const C = require(path.join(dir, 'orch-cofix'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cofix-')); const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W('tools/VibeManager/orch-improve.js', "function a(i, same) {\n  if (i.status === 'acting' && !same) continue;\n}\n");
W('tools/VibeManager/orch-state.js', 'x');
W('tools/VibeManager/test/t_orch_improve.js', "require('../orch-improve')");
W('tools/VibeManager/test/t_both.js', "require('../orch-improve'); require('../orch-state')");
const BA = "(1) orch-improve.js linkIncidents: 후 = same 계산 줄 바로 뒤에 if (i.status === 'acting' && !same) continue; 를 넣음. 같은 줄이 이미 있으면 그대로 둠. (2) orch-state.js: why_last 를 둠";
const mk = o => Object.assign({ id: 'P1', status: 'pending', before_after: BA, targets: ['tools/VibeManager/orch-state.js', 'tools/VibeManager/orch-improve.js', 'tools/VibeManager/test/t_orch_improve.js', 'tools/VibeManager/test/t_both.js'], testsAdded: ['tools/VibeManager/test/t_orch_improve.js', 'tools/VibeManager/test/t_both.js'] }, o || {});

{ const p = mk(); const ch = C.trim(p, root, 't');
  chk('코드 줄이 있으면 대상에서 빠짐, 그 파일 때문에 더한 시험도 빠짐, 다른 모듈도 쓰는 시험은 남음', ch && p.targets.join() === 'tools/VibeManager/orch-state.js,tools/VibeManager/test/t_both.js' && p.testsAdded.join() === 'tools/VibeManager/test/t_both.js' && p.targetsTrimmed.length === 4 && /orch-improve\.js/.test(p.history[0].what), p); }
{ const p = mk({ before_after: BA.replace("if (i.status === 'acting' && !same) continue;", "if (i.status === 'done' && !same) continue;") }); const ch = C.trim(p, root, 't');
  chk('코드 줄이 없으면 그대로', !ch && p.targets.length === 4 && !p.targetsTrimmed, p); }
{ const p = mk({ before_after: BA + '. (3) orch-improve.js 의 잇기 결과를 기록함' }); const ch = C.trim(p, root, 't');
  chk('다른 항목이 같은 파일을 쓰면 그대로', !ch && p.targets.length === 4, p); }
{ const p = mk({ status: 'applying' }); const ch = C.trim(p, root, 't');
  chk('반영 중인 안은 건드리지 않음', !ch && p.targets.length === 4, p); }
{ C.reset(); const saved = []; const a = mk(); const b = mk({ id: 'P2', status: 'applying' });
  const r1 = C.sweep([a, b], root, p => saved.push(p.id), 't'); const r2 = C.sweep([a, b], root, p => saved.push(p.id), 't');
  chk('sweep = pending 안만 1번 저장, 바뀐 것 없으면 다시 보지 않음', r1.join() === 'P1' && r2.length === 0 && saved.join() === 'P1', { r1, r2, saved }); }
{ const ba = "(1) orch-improve.js linkIncidents: 전 = open 사건을 이음. 후 = same 계산 줄 뒤에 if (i.status === 'acting' && !same) continue; 를 넣음. (2) orch-state.js: why_last 를 둠. 이미 있으면 그대로 둠";
  const p = mk({ before_after: ba }); const ch = C.trim(p, root, 't');
  chk('표시가 다른 항목에 있고 후 구간 코드 줄이 파일에 있으면 빠짐', ch && !p.targets.includes('tools/VibeManager/orch-improve.js') && p.targets.includes('tools/VibeManager/orch-state.js'), p); }
{ const ba = "(1) orch-improve.js linkIncidents: 전 = if (i.status === 'acting' && !same) continue; 를 뺌. (2) orch-state.js: why_last 를 둠. 이미 있으면 그대로 둠";
  const p = mk({ before_after: ba }); const ch = C.trim(p, root, 't');
  chk('전 구간에만 코드 줄이 있으면 그대로', !ch && p.targets.length === 4 && !p.targetsTrimmed, p); }
{ chk('번호 항목 나누기', C.items(BA).map(i => i.n).join() === '1,2'); }
fs.rmSync(root, { recursive: true, force: true });
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
