// 2026-12-03 사용자 지시 '동시 실행 건 중 먼저 끝난 것은 게이트 대기 없이 종료하고 다음 작업이 가능하면 진행' 시험(orch-improve.js earlyGate, waveFinal)
//   임시 저장소 + 가짜 claude(안마다 편집 시간 다름). 실제 Claude 호출 없음
//   사용: node test/t_wave_early_close.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wearly-')); const vibeDir = path.join(root, '.vibe'); const inst = path.join(root, 'installed'); const NL = String.fromCharCode(10);
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }; const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const H = early => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { batchMode: true, busyCheck: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfRepairEnabled: false, waveEarlyClose: early } }));
H(true);
const A0 = 'module.exports = { value: 1 };' + NL;
for (const f of ['a.js', 'b.js', 'c.js']) W(`tools/VibeManager/${f}`, A0);
W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}'); W('tools/VibeManager/CHANGELOG.md', '## 종전 절' + NL);
fs.mkdirSync(path.join(root, 'tools', 'VibeManager', 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(root, 'tools', 'VibeManager', 'test', 'run_all.js'));
W('tools/VibeManager/test/t_all.js', "const path=require('path');const ok=['a','b','c'].every(n=>require(path.join(process.argv[2],n+'.js')).value>0);console.log(ok?'PASS':'FAIL','값 양수');console.log(ok?'ALL PASS':'SOME FAIL');process.exit(ok?0:1);" + NL);
W('tools/VibeManager/test/t_c.js', "const path=require('path');const ok=require(path.join(process.argv[2],'c.js')).value!==7;console.log(ok?'PASS':'FAIL','c 값 7 아님');console.log(ok?'ALL PASS':'SOME FAIL');process.exit(ok?0:1);" + NL);
fs.mkdirSync(inst, { recursive: true }); for (const f of ['a.js', 'b.js', 'c.js', 'package.json', 'quick.json', 'steps.json', 'CHANGELOG.md']) fs.copyFileSync(path.join(root, 'tools', 'VibeManager', f), path.join(inst, f));
W('.gitignore', '.vibe/' + NL + 'installed/' + NL);
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
const fake = path.join(vibeDir, 'fake_claude.js'); fs.mkdirSync(vibeDir, { recursive: true });
// modes.json = { a: { v: 값, d: 편집 시간 ms } }
fs.writeFileSync(fake, [
  "const fs=require('fs'),path=require('path');let inp='',done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes(String.fromCharCode(10)))go();});",
  "function go(){if(done)return;done=true;const t=JSON.parse(inp.split(String.fromCharCode(10))[0]).message.content[0].text;const j=t.slice(t.indexOf('[개선안]'));const f=/tools.VibeManager.([abc])\\.js/.exec(j)[1];const m=JSON.parse(fs.readFileSync(path.join('.vibe','modes.json'),'utf8'))[f];",
  "const t0=Date.now();fs.writeFileSync(path.join('tools','VibeManager',f+'.js'),'module.exports = { value: '+m.v+' };'+String.fromCharCode(10));",
  "setTimeout(()=>{const o=x=>console.log(JSON.stringify(x));const r={applied:true,verified:true,changed_files:[],verify_result:'ok',note:''};fs.appendFileSync(path.join('.vibe','runs.txt'),f+' '+t0+' '+Date.now()+String.fromCharCode(10));",
  "o({type:'system',subtype:'init',session_id:'s'+f});o({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:'tools/VibeManager/'+f+'.js'}},{type:'text',text:'결과'+String.fromCharCode(10)+'```json'+String.fromCharCode(10)+JSON.stringify(r)+String.fromCharCode(10)+'```'}]}});o({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0,session_id:'s'+f});setTimeout(()=>process.exit(0),50);},m.d);}"].join(NL));
const fakeCmd = path.join(vibeDir, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, extDir: inst, claude: fakeCmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const bt = require(path.join(dir, 'orch-batch'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); const nts = []; im.init({ notify: (text, kind, key) => { nts.push({ text, kind, key }); } }); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false }); bt.init({ paths: () => p });
let gates = 0; const g0 = sc.gate; sc.gate = o => { gates++; return g0(o); };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x).slice(0, 500))); if (!c) ok = false; };
const modes = m => fs.writeFileSync(path.join(vibeDir, 'modes.json'), JSON.stringify(m));
let seq = 0; const add = (n, extra) => { seq++; const w = 'qwertyuiopasdfgh'[seq].repeat(4); const t = [`tools/VibeManager/${n}.js`, ...(extra || [])]; const r = im.add({ title: `${n} 값 ${w}`, evidence: `근거 ${n} ${w}`, targets: t, before_after: `변경 ${n} ${w}`, sig: `early ${n} ${w}`, check: 'S5' }, 'self'); const q = im.get(r.id); q.targets = t; q.gated = true; im.save(q); return r.id; };
const reset = () => { for (const f of ['a', 'b', 'c']) { W(`tools/VibeManager/${f}.js`, A0); fs.copyFileSync(path.join(root, 'tools', 'VibeManager', `${f}.js`), path.join(inst, `${f}.js`)); } try { fs.unlinkSync(path.join(vibeDir, 'runs.txt')); } catch { } gates = 0; };
const runsOf = () => Object.fromEntries(fs.readFileSync(path.join(vibeDir, 'runs.txt'), 'utf8').trim().split(NL).map(l => { const a = l.split(' '); return [a[0], { s: Number(a[1]), e: Number(a[2]) }]; }));
const hasLog = (id, re) => (im.get(id).history || []).some(h => re.test(h.what));
(async () => {
  // ① a 는 0.3초, b 는 6초 편집. a 는 b 를 기다리지 않고 반영 완료
  reset(); modes({ a: { v: 2, d: 300 }, b: { v: 3, d: 6000 } }); const a1 = add('a'), b1 = add('b');
  let r = await im.approveWave([a1, b1], 'VMO 자동'); let rn = runsOf(); const A = im.get(a1), B = im.get(b1);
  chk('① 둘 다 반영 완료', r && r[a1].ok && r[b1].ok && A.status === 'applied' && B.status === 'applied', [A.status, B.status, A.history.slice(-3)]);
  chk('① 먼저 끝난 a = 늦은 b 의 AI 편집이 끝나기 전에 반영 완료(묶음 게이트 대기 없음)', A.earlyClosed && A.appliedMs < rn.b.e, { aApplied: A.appliedMs, bAiEnd: rn.b.e });
  chk('① a 기록 = 먼저 종료 점검 문구, 묶음 끝 게이트 통과 확인', hasLog(a1, /먼저 종료 점검\(묶음 끝 판정 전\)/) && hasLog(a1, /묶음 끝 게이트 통과\(먼저 종료 확인\)/), A.history.slice(-4));
  chk('① 바탕화면 알림 = 반영 완료(먼저 종료, 묶음 끝 판정 전)(2026-12-05 사용자 지시)', nts.some(n => n.key === a1 && n.kind === 'applied' && n.text.startsWith('개선안 반영 완료(먼저 종료, 묶음 끝 판정 전).')), nts.filter(n => n.key === a1));
  chk('① 설치 폴더 a.js 복사됨', /value: 2/.test(fs.readFileSync(path.join(inst, 'a.js'), 'utf8')));
  chk('① 묶음 게이트 = 반영 전 1회 + 묶음 끝 1회', gates === 2, gates);
  // ② a 먼저 종료, b 가 전체 시험을 깨뜨림 → 묶음 끝 게이트에서 a 도 되돌림
  reset(); modes({ a: { v: 2, d: 300 }, b: { v: -5, d: 4000 } }); const a2 = add('a'), b2 = add('b');
  await im.approveWave([a2, b2], 'VMO 자동'); const A2 = im.get(a2), B2 = im.get(b2);
  chk('② 먼저 종료한 a 도 대기로 되돌림, 1건씩 다시, 실패로 세지 않음', A2.status === 'pending' && A2.noWave && !A2.autoTried && hasLog(a2, /먼저 종료했지만 묶음 끝 게이트에서 새로 어긋남/), [A2.status, A2.history.slice(-2)]);
  chk('② 되돌릴 때 바탕화면 알림(반영 실패 종류, 바로 보임)(2026-12-05 사용자 지시)', nts.some(n => n.key === a2 && n.kind === 'apply-failed' && /^먼저 종료한 반영 되돌림\(묶음 끝 판정에서 시험 어긋남\), (\d+건 이하 묶음으로|1건씩) 다시\. /.test(n.text)), nts.filter(n => n.key === a2));
  chk('② b 도 대기', B2.status === 'pending' && B2.noWave, [B2.status, B2.history.slice(-2)]);
  chk('② 저장소와 설치 폴더 a.js 되돌림', R('tools/VibeManager/a.js') === A0 && fs.readFileSync(path.join(inst, 'a.js'), 'utf8') === A0, [R('tools/VibeManager/a.js'), fs.readFileSync(path.join(inst, 'a.js'), 'utf8')]);
  // ③ c 의 시험 파일(t_c.js)이 대상 = 먼저 종료 점검에서 그 시험 실행. 실패면 먼저 종료 안 함(묶음 게이트 대기)
  reset(); modes({ a: { v: 2, d: 4000 }, c: { v: 7, d: 300 } }); const a3 = add('a'), c3 = add('c', ['tools/VibeManager/test/t_c.js']);
  await im.approveWave([a3, c3], 'VMO 자동'); const C3 = im.get(c3);
  chk('③ 그 안 시험 실패 = 먼저 종료 안 함(사유 기록), 묶음 게이트로 판정', hasLog(c3, /먼저 종료 안 함: 시험 실패/) && !C3.earlyClosed, C3.history.slice(-4));
  // ④ 끄기(orch.waveEarlyClose false) = 종전처럼 모두 끝난 뒤 반영
  H(false); reset(); modes({ a: { v: 2, d: 300 }, b: { v: 3, d: 4000 } }); const a4 = add('a'), b4 = add('b');
  await im.approveWave([a4, b4], 'VMO 자동'); rn = runsOf(); const A4 = im.get(a4);
  chk('④ 끄면 a 는 b 의 AI 편집이 끝난 뒤 반영', A4.status === 'applied' && !A4.earlyClosed && A4.appliedMs >= rn.b.e, { aApplied: A4.appliedMs, bAiEnd: rn.b.e });
  H(true);
  // ⑤ 빈 자리 채우기: 먼저 종료한 안은 진행 수에서 빠지고, 대상 파일은 묶음 끝까지 겹침에서 뺌
  const src = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); const bsrc = fs.readFileSync(path.join(dir, 'orch-batch.js'), 'utf8');
  chk('⑤ 진행 수(active)에서 먼저 종료한 안 뺌, held 로 대상 파일 잡아 둠', /active\(\) \{ return prs\.filter\(p => !dropped\.has\(p\.id\) && !early\.has\(p\.id\)\); \}/.test(src) && /held: \[\.\.\.liveCtx\.early\.keys\(\)\]/.test(src) && /const used = \[\.\.\.run, \.\.\.\(x\.held \|\| \[\]\)\]\.map\(filesOf\)/.test(bsrc));
  chk('⑤ 먼저 종료 뒤 빈 자리에 다음 차례(autoApplyNext join)', /autoApplyNext\(false, \{ join: true \}\)/.test(src) && /early && early\.ok && ctx && ctx\.open/.test(src));
  // ⑥ 2026-12-05 사용자 'batch job 에서 동일 작업이 반복': b 가 전체 시험(t_all.js)을 깨뜨려도, BATCH JOB 순서표의 뒤 차례 안 d 가 t_all.js 를 고칠 대상이면 되돌리지 않음
  reset(); modes({ a: { v: 2, d: 300 }, b: { v: -5, d: 4000 } }); const a6 = add('a'), b6 = add('b'); const d6 = add('d', ['tools/VibeManager/test/t_all.js']);
  const bF = path.join(vibeDir, 'orch', 'batch.json'); fs.mkdirSync(path.dirname(bF), { recursive: true }); fs.writeFileSync(bF, JSON.stringify({ id: 'BT6', phase: 'run', order: [a6, b6, d6], ids: [a6, b6, d6], deps: { [d6]: [a6, b6] } }));
  await im.approveWave([a6, b6], 'VMO 자동'); const A6 = im.get(a6);
  chk('⑥ 뒤 차례 안이 고칠 시험 실패 = 먼저 종료한 a 되돌리지 않음, 기록에 이유', A6.status === 'applied' && hasLog(a6, /뒤 차례 안이 고칠 대상이라 되돌리지 않음\(t_all\.js → /) && !hasLog(a6, /먼저 종료했지만 묶음 끝 게이트에서/), [A6.status, A6.history.slice(-2)]);
  chk('⑥ 고칠 안 d 는 대기 그대로', im.get(d6).status === 'pending');
  fs.unlinkSync(bF);
  // ⑦ 같은 안이 묶음 끝 되돌림을 상한(3번)까지 반복하면 묶음에서 빼고 1건씩
  reset(); modes({ a: { v: 2, d: 300 }, b: { v: -5, d: 4000 } }); const a7 = add('a'), b7 = add('b'); const A7 = im.get(a7);
  A7.history = (A7.history || []).concat([1, 2].map(i => ({ at: `2026-12-05T09:0${i}:00+09:00`, by: 'VMO', what: '먼저 종료했지만 묶음 끝 게이트에서 새로 어긋남(시험 기록)' }))); im.save(A7);
  await im.approveWave([a7, b7], 'VMO 자동'); const A7b = im.get(a7);
  chk('⑦ 되돌림 3번째 = 1건씩(묶음에서 뺌)', A7b.status === 'pending' && A7b.noWave === true && !A7b.waveMax && im.EARLY_REVERT_MAX === 3, [A7b.status, A7b.noWave, A7b.waveMax]);
  chk('자리를 놓음', agent.status().busy === false);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
