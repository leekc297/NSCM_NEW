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
let seq = 0; const add = (n, extra) => { seq++; const w = 'qwertyuiopasdfghjklzxcvbnm가나다라마바사아자차카타파하'[seq].repeat(4); const t = [`tools/VibeManager/${n}.js`, ...(extra || [])]; const r = im.add({ title: `${n} 값 ${w}`, evidence: `근거 ${n} ${w}`, targets: t, before_after: `변경 ${n} ${w}`, sig: `early ${n} ${w}`, check: 'S5' }, 'self'); const q = im.get(r.id); q.targets = t; q.gated = true; im.save(q); return r.id; };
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
  // ⑧ 개선안 20261212134331_SELF: 실패한 시험과 관련된 안만 되돌리고 게이트 1회 다시 실행
  const T = (name, body) => W(`tools/VibeManager/test/${name}`, "const path=require('path');const v=n=>require(path.join(process.argv[2],n)).value;" + body + NL);
  const ONE = cond => `const ok=${cond};console.log(ok?'PASS':'FAIL','값 확인');console.log(ok?'ALL PASS':'SOME FAIL');process.exit(ok?0:1);`;
  const inInst = f => fs.readFileSync(path.join(inst, f), 'utf8');
  T('t_a.js', ONE("v('a.js')!==5")); reset(); modes({ a: { v: 5, d: 300 }, b: { v: 3, d: 300 } }); const a8 = add('a'), b8 = add('b');
  await im.approveWave([a8, b8], 'VMO 자동'); const A8 = im.get(a8), B8 = im.get(b8);
  chk('⑧ a.js 만 읽는 시험 실패 = a 안은 대기로 되돌림, 근거 파일과 다시 실행 결과 기록', A8.status === 'pending' && R('tools/VibeManager/a.js') === A0 && inInst('a.js') === A0 && hasLog(a8, /관련된 안만 먼저 되돌림.*근거 t_a\.js ← tools\/vibemanager\/a\.js/) && hasLog(a8, /게이트 다시 실행 새로 어긋남 0건\. 나머지 1건 반영 완료 유지/), [A8.status, A8.history.slice(-3)]);
  chk('⑧ 같은 묶음의 b 안은 반영 완료 유지(저장소, 설치 폴더), 게이트 = 반영 전, 묶음 끝, 다시 실행 1회씩', B8.status === 'applied' && /value: 3/.test(R('tools/VibeManager/b.js')) && /value: 3/.test(inInst('b.js')) && hasLog(b8, /묶음 끝 게이트 통과.*관련 안 1건 먼저 되돌림/) && gates === 3, [B8.status, gates, B8.history.slice(-2)]);
  // c 는 자기 시험이 실패해 먼저 종료하지 않음. 그 시험이 묶음 끝에서도 실패하면 고르지 않음
  reset(); modes({ a: { v: 5, d: 300 }, b: { v: 3, d: 300 }, c: { v: 7, d: 3000 } }); const a8c = add('a'), b8c = add('b'), c8 = add('c', ['tools/VibeManager/test/t_c.js']); T('t_c.js', ONE("v('c.js')!==7"));
  await im.approveWave([a8c, b8c, c8], 'VMO 자동');
  chk('⑧ 먼저 종료하지 않은 안이 관련된 시험도 실패 = 고르지 않고 전부 되돌림', im.get(a8c).status === 'pending' && im.get(b8c).status === 'pending' && hasLog(b8c, /관련 안만 고르지 않음: t_c\.js 관련 안 \S+ 은 먼저 종료한 안이 아님/), [im.get(a8c).status, im.get(b8c).status, im.get(b8c).history.slice(-2)]);
  // ⑨ a 를 되돌린 뒤에는 b 때문에 다른 시험이 어긋남(처음에는 a 값 5 에 가려짐) → b 도 되돌림
  T('t_hid.js', ONE("v('b.js')!==6||v('a.js')===5")); reset(); modes({ a: { v: 5, d: 300 }, b: { v: 6, d: 300 } }); const a9 = add('a'), b9 = add('b');
  await im.approveWave([a9, b9], 'VMO 자동'); const A9 = im.get(a9), B9 = im.get(b9);
  chk('⑨ 고른 안을 되돌린 뒤 게이트가 다시 어긋나면 b 안도 되돌림', gates === 3 && A9.status === 'pending' && B9.status === 'pending' && R('tools/VibeManager/b.js') === A0 && hasLog(b9, /새로 어긋남\(어느 안 때문인지 가리지 않음\).*t_hid\.js.*게이트 다시 실행 새로 어긋남 1건/), [gates, A9.status, B9.status, B9.history.slice(-2)]);
  fs.unlinkSync(path.join(root, 'tools', 'VibeManager', 'test', 't_hid.js'));
  // ⑩ 실패 문장이 300자에서 잘려 FAIL 줄이 건수보다 적음 → 고르지 않고 전부 되돌림
  T('t_a.js', "const ok=v('a.js')!==5;for(let i=0;i<4;i++)console.log(ok?'PASS':'FAIL','값 확인 '+i+' '+'가'.repeat(120));process.exit(ok?0:1);"); reset(); modes({ a: { v: 5, d: 300 }, b: { v: 3, d: 300 } }); const a10 = add('a'), b10 = add('b');
  await im.approveWave([a10, b10], 'VMO 자동'); const B10 = im.get(b10);
  chk('⑩ 실패 문장의 FAIL 줄 수가 FAIL 건수보다 적으면 전부 되돌림, 다시 실행 안 함', gates === 2 && im.get(a10).status === 'pending' && B10.status === 'pending' && hasLog(b10, /관련 안만 고르지 않음: t_a\.js 실패 줄 \d개만 남음\(FAIL 4\)/), [gates, B10.status, B10.history.slice(-2)]);
  // ⑪ 고르는 기준: 폴더 이름과 다른 팩 이름, 시험이 아닌 항목, 관련 안 없음
  W('tools/Packs/domain/scm/pack.json', '{"name":"domain-scm"}'); W('tools/VibeManager/test/t_packs.js', '// 팩' + NL);
  const rc = (files) => { const ids = files.map(() => add('a')); for (const id of ids) { const q = im.get(id); q.status = 'applied'; im.save(q); } return { ids, isDropped: () => false, filesOf: id => [files[ids.indexOf(id)]], early: new Map(ids.map(id => [id, {}])) }; };
  const PK = 'S2 t_packs.js 실패: exit 1 · PASS 28 · FAIL 1 · FAIL R1 팩 domain-scm(domain, 새 팩) selftest 종료 코드 0 / SOME FAIL';
  const x1 = rc(['tools/packs/domain/scm/entities.csv', 'tools/packs/asis-lang/powerbuilder/pack.json']); const y1 = im._relatedEarly([PK], x1);
  chk('⑪ 실패 줄의 팩 이름 = 그 팩 폴더를 고친 안만 고름', !y1.why && y1.ids.size === 1 && y1.ids.has(x1.ids[0]), [y1.why, [...y1.ids]]);
  chk('⑪ 시험이 아닌 항목, 관련 안을 못 찾은 실패 = 고르지 않음', /시험 실패가 아닌 항목/.test(im._relatedEarly([PK, 'S1 a.js 구문 오류: x'], x1).why) && /찾지 못함/.test(im._relatedEarly([PK], rc(['tools/vibemanager/b.js'])).why));
  // ⑫ 개선안 20261213163017_SELF: earlyGate 세 검사 동시 시작, 검사별 ms, 판정 순서, 구문 오류 첫 파일 사유
  {
    const span = {}; const wait = (k, v, d) => new Promise(r => { span[k] = { s: Date.now() }; setTimeout(() => { span[k].e = Date.now(); r(v); }, d); });
    const fsc = o => ({ engTargets: () => [], styleTargets: r => ({ files: r.filter(f => /\.js$/.test(f)) }), fePages: () => ['P1'],
      rerunTests: () => wait('tests', o.tests || { ok: true, sec: 0.3, keyText: [] }, 300), styleCount: f => wait('style', o.style || { ok: true, per: Object.fromEntries(f.map(x => [x, 0])) }, 300), feGate: () => wait('fe', o.fe || { ok: true, pages: ['P1'], per: { P1: 0 }, total: 0 }, 300) });
    W('tools/VibeManager/test/t_eg.js', 'module.exports = 1;' + NL);
    const cur = { targets: ['tools/VibeManager/a.js', 'tools/VibeManager/test/t_eg.js'] };
    const g1 = await im._earlyGate(cur, { ai: [] }, null, fsc({}));
    const ov = ['tests', 'style', 'fe'].every(k => ['tests', 'style', 'fe'].every(j => span[k].s < span[j].e));
    chk('⑫ 시험, 문장 규칙, 화면 게이트 실행 구간이 겹침', g1.ok && ov, [g1, span]);
    chk('⑫ ms 5칸(syntax, tests, style, fe, eng)과 문구에 검사별 ms', g1.ms && ['syntax', 'tests', 'style', 'fe', 'eng'].every(k => typeof g1.ms[k] === 'number') && g1.ms.tests >= 250 && g1.ms.eng === 0 && /검사별 ms 구문 \d+, 시험 \d+, 문장 규칙 \d+, 화면 게이트 \d+, 엔진 0/.test(g1.text), g1);
    const g2 = await im._earlyGate(cur, { ai: [] }, { style: { ok: true, per: {} } }, fsc({ tests: { ok: false, keyText: ['t_eg.js 실패'] }, style: { ok: true, per: { 'tools/VibeManager/a.js': 3 } }, fe: { ok: false, why: 'x' } }));
    const g3 = await im._earlyGate(cur, { ai: [] }, { style: { ok: true, per: {} } }, fsc({ style: { ok: true, per: { 'tools/VibeManager/a.js': 3 } }, fe: { ok: false, why: 'x' } }));
    chk('⑫ 판정 순서 = 시험, 문장 규칙, 화면 게이트(종전 사유 문구)', !g2.ok && /^시험 실패: t_eg\.js 실패/.test(g2.why) && !g3.ok && /^문장 규칙 위반 늘어남: tools\/VibeManager\/a\.js 0 → 3/.test(g3.why), [g2.why, g3.why]);
    W('tools/VibeManager/a.js', 'module.exports = {;' + NL); W('tools/VibeManager/b.js', 'module.exports = {;' + NL);
    const g4 = await im._earlyGate({ targets: ['tools/VibeManager/b.js', 'tools/VibeManager/a.js', 'tools/VibeManager/c.js'] }, { ai: [] }, null, fsc({}));
    chk('⑫ 구문 오류 여러 파일 = 목록 순서 첫 파일 사유', !g4.ok && /^구문 검사 실패 tools\/VibeManager\/b\.js: /.test(g4.why) && g4.ms.tests === 0, g4.why);
    W('tools/VibeManager/a.js', A0); W('tools/VibeManager/b.js', A0); fs.unlinkSync(path.join(root, 'tools', 'VibeManager', 'test', 't_eg.js'));
  }
  chk('자리를 놓음', agent.status().busy === false);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
