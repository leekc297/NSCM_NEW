// 개선안 20261214144232_SELF 시험: 반영 뒤 게이트 합격 판정(gateVerdict)을 먼저 종료한 안, 묶음에 남은 안, 1건 반영이 같이 쓰고, 넘긴 시험 실패(coveredFails)를 끝까지 추적
//   임시 저장소 + 가짜 claude. 실제 Claude 호출 없음. 사용: node test/t_gate_verdict.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gverdict-')); const vibeDir = path.join(root, '.vibe'); const inst = path.join(root, 'installed'); const NL = '\n';
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { batchMode: true, busyCheck: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfRepairEnabled: false, waveEarlyClose: true } }));
const val = v => `module.exports = { value: ${v} };${NL}`; const NAMES = ['a', 'b', 'c'];
for (const n of NAMES) W(`tools/VibeManager/${n}.js`, val(1));
W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}'); W('tools/VibeManager/CHANGELOG.md', `## 종전 절${NL}`);
W('tools/VibeManager/test/run_all.js', fs.readFileSync(path.join(dir, 'test', 'run_all.js'), 'utf8'));
const T = (name, cond) => W(`tools/VibeManager/test/${name}`, `const path=require('path');const v=n=>require(path.join(process.argv[2],n)).value;const ok=${cond};console.log(ok?'PASS':'FAIL','값 확인');console.log(ok?'ALL PASS':'SOME FAIL');process.exit(ok?0:1);${NL}`);
T('t_a.js', "v('a.js')!==5"); T('t_c.js', "v('c.js')!==7");
for (const f of [...NAMES.map(n => `${n}.js`), 'package.json', 'quick.json', 'steps.json', 'CHANGELOG.md']) W(`installed/${f}`, fs.readFileSync(path.join(root, 'tools/VibeManager', f), 'utf8'));
W('.gitignore', `.vibe/${NL}installed/${NL}`);
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
// 가짜 claude: .vibe/modes.json { 글자: { v: 값, d: 걸리는 ms } } 대로 파일을 고침
const fake = path.join(vibeDir, 'fake_claude.js');
W('.vibe/fake_claude.js', [
  "const fs=require('fs'),path=require('path');const NL=String.fromCharCode(10);let inp='',done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes(NL))go();});",
  "function go(){if(done)return;done=true;const t=JSON.parse(inp.split(NL)[0]).message.content[0].text;const f=/tools.VibeManager.([abc])\\.js/.exec(t.slice(t.indexOf('[개선안]')))[1];const m=JSON.parse(fs.readFileSync(path.join('.vibe','modes.json'),'utf8'))[f];",
  "fs.writeFileSync(path.join('tools','VibeManager',f+'.js'),'module.exports = { value: '+m.v+' };'+NL);const o=x=>console.log(JSON.stringify(x));const r={applied:true,verified:true,changed_files:[],verify_result:'ok',note:''};",
  "setTimeout(()=>{o({type:'system',subtype:'init',session_id:'s'+f});o({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:'tools/VibeManager/'+f+'.js'}},{type:'text',text:'결과'+NL+'```json'+NL+JSON.stringify(r)+NL+'```'}]}});o({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0,session_id:'s'+f});setTimeout(()=>process.exit(0),50);},m.d);}"].join(NL));
const fakeCmd = path.join(vibeDir, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, extDir: inst, claude: fakeCmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const lostEv = []; const emit0 = ev.emit; ev.emit = (t, d) => { if (t === 'gate.coverlost') lostEv.push(d); return emit0(t, d); };
require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const bt = require(path.join(dir, 'orch-batch'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify() { } }); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false }); bt.init({ paths: () => p });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x).slice(0, 700))); if (!c) ok = false; };
const modes = m => W('.vibe/modes.json', JSON.stringify(m));
const files = o => { for (const n of NAMES) for (const d of ['tools/VibeManager', 'installed']) W(`${d}/${n}.js`, val((o || {})[n] || 1)); };
let seq = 0;
const add = (n, tests, auto) => {
  seq++; const w = '가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허'[seq].repeat(4);
  const r = im.add({ title: `${n} 값 ${w}`, evidence: `근거 ${w}`, targets: [`tools/VibeManager/${n}.js`], before_after: `변경 ${w}`, sig: `verdict ${n} ${w}`, check: 'S5' }, 'self');
  const q = im.get(r.id); const t = (tests || []).map(x => `tools/VibeManager/test/${x}`); q.targets = [`tools/VibeManager/${n}.js`, ...t]; q.testsAdded = auto ? t : []; q.testsChecked = true; q.gated = true; im.save(q); return r.id;
};
const order = ids => W('.vibe/orch/batch.json', JSON.stringify({ id: 'BTV', phase: 'run', order: ids, ids, deps: {} }));
const set = (id, status, extra) => { const q = im.get(id); Object.assign(q, { status }, extra); im.save(q); };
const hist = (id, re) => (im.get(id).history || []).filter(h => re.test(h.what)).length; const cov = id => im.get(id).coveredFails || [];
const PRE = { ok: true, text: '', detail: [], detailKeys: [], keyText: [] };
const failGate = (f, n) => { const t = `S2 ${f} 실패: exit 1 · PASS 10 · FAIL ${n} · FAIL 값`; return { ok: false, text: '', detail: [t], detailKeys: [`S2|${f}`], keyText: [t] }; };
const stub = g => ({ gate: async () => g, rerunTests: async l => ({ ok: false, files: l, failed: l, detailKeys: g.detailKeys, keyText: g.keyText, sec: 0 }) });
const judge = (g, o) => im._gateVerdict(Object.assign({ sc: stub(g), selfPre: PRE, g, gOpt: {} }, o));
(async () => {
  // ① 12-12 19:11 재현: 뒤 차례 안의 testsAdded 에만 그 시험이 있음
  { const a = add('a'), b = add('b'), d = add('c', ['t_orch_agent.js'], true); order([a, b, d]); const g = failGate('t_orch_agent.js', 3);
    const one = await judge(g, { id: a }); const wv = await judge(g, { ctx: im._waveCtx([im.get(a), im.get(b)]) });
    chk('① 자동으로 더한 시험은 고칠 대상으로 세지 않음(1건, 묶음 covered 0건, bad 참)', [one, wv].every(v => v.covered.length === 0 && v.newBad.length === 1 && v.bad === true) && !cov(d).length, [one, wv]);
    for (const x of [a, b, d]) set(x, 'rejected'); }
  // ④ 넘겨받을 안이 같은 묶음에 있음
  { const a = add('a'), d = add('b', ['t_a.js']); order([a, d]); const g = failGate('t_a.js', 1);
    const wv = await judge(g, { ctx: im._waveCtx([im.get(a), im.get(d)]) }); const self = await judge(g, { id: d });
    chk('④ 넘겨받을 안이 같은 묶음이거나 판정 중인 안 자신 = covered 0건, bad 참', [wv, self].every(v => v.covered.length === 0 && v.bad === true) && !cov(d).length, [wv, self]);
    for (const x of [a, d]) set(x, 'rejected'); }
  // ② 먼저 종료한 a 와 자기 시험 실패로 묶음에 남은 c. 뒤 차례 d 가 그 시험을 직접 적음
  files(); modes({ a: { v: 2, d: 300 }, c: { v: 7, d: 1500 } });
  { const a = add('a'), c = add('c', ['t_c.js']), d = add('b', ['t_c.js']); order([a, c, d]); await im.approveWave([a, c], 'VMO 자동'); const A = im.get(a), C = im.get(c);
    chk('② 먼저 종료한 안과 묶음에 남은 안의 판정이 같음(반영 완료)', !!A.earlyClosed && !C.earlyClosed && A.status === 'applied' && C.status === 'applied', [A.status, A.earlyClosed, C.status, C.earlyClosed, C.history.slice(-3)]);
    chk('③ 묶음: 뒤 차례 안이 직접 적은 시험 실패 = covered 1건, 두 안 이력에 이유', cov(d).length === 1 && cov(d)[0].file === 't_c.js' && cov(d)[0].from === `${a},${c}` && hist(d, /넘겨받음/) === 1 && [a, c].every(x => hist(x, /되돌리지 않음\(t_c\.js → /) === 1), [cov(d), A.history.slice(-2), C.history.slice(-2)]);
    set(d, 'rejected', { coveredFails: undefined }); }
  files(); modes({ a: { v: 2, d: 300 }, c: { v: 7, d: 1500 } });
  { const a = add('a'), c = add('c', ['t_c.js']); order([a, c]); await im.approveWave([a, c], 'VMO 자동');
    chk('② 넘겨받을 안이 없으면 남은 안 c 는 대기로 되돌림', im.get(c).status === 'pending', im.get(c).history.slice(-2)); for (const x of [a, c]) set(x, 'rejected'); }
  // ③ 1건 반영
  const handOver = async () => { files(); modes({ a: { v: 5, d: 100 }, b: { v: 3, d: 100 }, c: { v: 4, d: 100 } }); const a = add('a'), d = add('b', ['t_a.js']); order([a, d]); const r = await im.approve(a, 'VMO 자동'); return { a, d, r }; };
  const x5 = await handOver();
  chk('③ 1건 반영: covered 1건, 합격', im.get(x5.a).status === 'applied' && cov(x5.d).length === 1 && cov(x5.d)[0].from === x5.a && /^S2 t_a\.js /.test(cov(x5.d)[0].text) && !!cov(x5.d)[0].at, [x5.r, im.get(x5.a).history.slice(-3), cov(x5.d)]);
  // ⑤ 넘겨받은 안이 고치지 않고 대체로 끝남
  set(x5.d, 'superseded'); const n5 = add('c'); await im.approve(n5, 'VMO 자동');
  chk('⑤ superseded 로 끝나고 시험이 계속 실패 = gate.coverlost 1건, 두 안 이력', lostEv.length === 1 && lostEv[0].file === 't_a.js' && lostEv[0].from === x5.a && lostEv[0].by === x5.d && [x5.a, x5.d].every(x => hist(x, /넘긴 시험 실패가 남음/) === 1), [lostEv, im.get(n5).history]);
  const m5 = add('b'); await im.approve(m5, 'VMO 자동');
  chk('⑤ 다음 게이트에서 다시 쓰지 않음, 자동 되돌리기 없음', hist(m5, /^반영 전 게이트/) === 1 && lostEv.length === 1 && hist(x5.d, /넘긴 시험 실패가 남음/) === 1 && im.get(x5.a).status === 'applied', [lostEv, im.get(m5).history]);
  set(x5.d, 'rejected', { coveredFails: undefined });
  // ⑥ 넘겨받은 안이 반영돼 시험이 통과
  const x6 = await handOver(); const had = cov(x6.d).length; lostEv.length = 0; files({ a: 1 }); set(x6.d, 'applied'); const n6 = add('c'); await im.approve(n6, 'VMO 자동');
  chk('⑥ 반영 뒤 시험 통과 = coveredFails 비움, gate.coverlost 0건', had === 1 && hist(n6, /^반영 전 게이트/) === 1 && !cov(x6.d).length && hist(x6.d, /통과 확인/) === 1 && lostEv.length === 0, [had, cov(x6.d), lostEv, im.get(n6).history]);
  set(x6.d, 'applied', { coveredFails: [{ file: 't_a.js', text: 'x', from: x6.a, at: '' }] }); const z = im._settleCovered({ ok: false, text: '시험 결과 없음', detail: [], detailKeys: ['S1|a.js'] });
  chk('⑥ 시험 결과가 없는 반영 전 게이트는 건너뜀', z.lost === 0 && z.cleared === 0 && cov(x6.d).length === 1, z);
  chk('자리를 놓음', agent.status().busy === false);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
