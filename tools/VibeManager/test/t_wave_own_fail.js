// 개선안 20261201180703_SELF 시험(20261203065319_SELF: 반영 안 됨은 대기, 1건씩): 병렬 반영에서 안 자체가 실패(실행한 검증 항목 실패)하면 같은 안을 다시 반영하지 않고 반영 실패 진단으로 넘김.
//   임시 저장소 + 가짜 claude(반영과 진단 둘 다). 실제 Claude 호출 없음. 사용: node test/t_wave_own_fail.js <VibeManager 폴더>
//   묶음 재현 = 2026-12-01 사건 5건 모양(014325_SELF_2 = 반영 안 됨, 221219_SELF, 015106_SELF, 015105_SELF, 112710_SELF_2 = 검증 항목 실패)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wown-')); const vibeDir = path.join(root, '.vibe'); const inst = path.join(root, 'installed'); const NL = String.fromCharCode(10);
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const harness = on => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { noHumanStop: false, batchMode: true, busyCheck: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfRepairEnabled: on } }));
harness(true);
const A0 = 'module.exports = { value: 1 };' + NL; const FILES = ['a', 'b', 'c', 'd', 'e'];
for (const f of FILES) W(`tools/VibeManager/${f}.js`, A0);
W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}'); W('tools/VibeManager/CHANGELOG.md', '## 종전 절' + NL);
fs.mkdirSync(path.join(root, 'tools', 'VibeManager', 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(root, 'tools', 'VibeManager', 'test', 'run_all.js'));
W('tools/VibeManager/test/t_all.js', "const path=require('path');const ok=['a','b','c','d','e'].every(n=>require(path.join(process.argv[2],n+'.js')).value>0);console.log(ok?'PASS':'FAIL','값 양수');console.log(ok?'ALL PASS':'SOME FAIL');process.exit(ok?0:1);" + NL);
fs.mkdirSync(inst, { recursive: true }); for (const f of [...FILES.map(x => `${x}.js`), 'package.json', 'quick.json', 'steps.json', 'CHANGELOG.md']) fs.copyFileSync(path.join(root, 'tools', 'VibeManager', f), path.join(inst, f));
W('.gitignore', '.vibe/' + NL + 'installed/' + NL);
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
const fake = path.join(vibeDir, 'fake_claude.js'); fs.mkdirSync(vibeDir, { recursive: true });
// 가짜 claude: 반영 = 파일 편집 뒤 mode(good, bad, no, vfail, exit)대로 결과. 진단 = 입력 파일의 대상 글자로 modes['r_'+글자] 결정(retry, revise, stop)
fs.writeFileSync(fake, [
  "const fs=require('fs'),path=require('path');const NL=String.fromCharCode(10);let inp='',done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes(NL))go();});",
  "const o=x=>console.log(JSON.stringify(x));const fin=(r,s)=>{o({type:'system',subtype:'init',session_id:s});o({type:'assistant',message:{content:[{type:'text',text:'결과'+NL+'```json'+NL+JSON.stringify(r)+NL+'```'}]}});o({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0,session_id:s});setTimeout(()=>process.exit(0),50);};",
  "function go(){if(done)return;done=true;const t=JSON.parse(inp.split(NL)[0]).message.content[0].text;const modes=JSON.parse(fs.readFileSync(path.join('.vibe','modes.json'),'utf8'));",
  "if(t.includes('실패 원인 진단이다')){const rel=/입력 파일 (\\S+) 을/.exec(t)[1];const q=JSON.parse(fs.readFileSync(rel,'utf8')).proposal;const f=/VibeManager.([a-e])\\.js/.exec(JSON.stringify(q.targets))[1];const d=modes['r_'+f]||'stop';fs.appendFileSync(path.join('.vibe','repairs.txt'),f+' '+d+NL);",
  "const k=Date.now()+'_'+f;const r=d==='revise'?{decision:'revise',cause:'검증 기대값이 틀림',reason:'',covered:[],proposal:{title:'고친 안 '+k,evidence:'e',targets:q.targets,newFiles:[],deletes:[],before_after:'x',verify:'',rollback:'r',sig:'fix '+k,absorbs:[]}}:{decision:d,cause:'시험 원인',reason:'사람 판단 필요'};return fin(r,'r'+f);}",
  "const f=/tools.VibeManager.([a-e])\\.js/.exec(t.slice(t.indexOf('[개선안]')))[1];const mode=modes[f];fs.appendFileSync(path.join('.vibe','runs.txt'),f+' '+mode+NL);",
  "fs.writeFileSync(path.join('tools','VibeManager',f+'.js'),'module.exports = { value: '+(mode==='bad'?-5:2)+' };'+NL);",
  "setTimeout(()=>{if(mode==='exit')process.exit(1);fin({applied:mode!=='no',verified:mode!=='vfail',verify_items:[{n:1,result:mode==='vfail'?'fail':'pass',note:'t_all'}],changed_files:[],verify_result:mode,note:mode==='no'?'고칠 곳을 찾지 못함':''},'s'+f);},300);}"].join(NL));
const fakeCmd = path.join(vibeDir, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, extDir: inst, claude: fakeCmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const bt = require(path.join(dir, 'orch-batch'));
const uc = require(path.join(dir, 'orch-usercheck'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } }); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false }); bt.init({ paths: () => p });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x).slice(0, 600))); if (!c) ok = false; };
const modes = m => fs.writeFileSync(path.join(vibeDir, 'modes.json'), JSON.stringify(m)); let stamp = 0;
const add = (n, tag) => { stamp++; const r = im.add({ title: `${tag} ${n} 값 ${String.fromCharCode(97 + (stamp % 26)).repeat(3)}${stamp}`, evidence: 'e', targets: [`tools/VibeManager/${n}.js`], before_after: 'x', verify: '① node tools/VibeManager/test/t_all.js : 반영 뒤 ALL PASS', sig: `own ${tag} ${n} ${stamp}`, check: 'S5' }, 'self'); const q = im.get(r.id); q.targets = [`tools/VibeManager/${n}.js`]; q.gated = true; im.save(q); return r.id; };
const WAVE = /^병렬 반영에서 합격하지 못함/; const reset = () => { for (const f of FILES) W(`tools/VibeManager/${f}.js`, A0); };
/** 마지막 병렬 실패 줄 뒤 기록 */
const after = id => { const h = im.get(id).history || []; let i = -1; h.forEach((x, k) => { if (WAVE.test(String(x.what || ''))) i = k; }); return i < 0 ? null : h.slice(i + 1).map(x => String(x.what || '')); };
const startBeforeDiag = id => { const a = after(id) || []; const k = a.findIndex(w => /^반영 실패 진단/.test(w)); return (k < 0 ? a : a.slice(0, k)).filter(w => /^반영 시작/.test(w)).length; };
(async () => {
  // ① 사건 5건 모양을 병렬 묶음에 넣음
  //   개선안 20261203065319_SELF: 반영 안 됨(014325_SELF_2 모양)은 진단으로 보내지 않고 대기, 1건씩(20261201181002_SELF 기준). 진단 = 실행한 검증 항목 실패 4건
  const CASES = [['a', 'no', '014325_SELF_2'], ['b', 'vfail', '221219_SELF'], ['c', 'vfail', '015106_SELF'], ['d', 'vfail', '015105_SELF'], ['e', 'vfail', '112710_SELF_2']];
  reset(); modes(Object.assign(Object.fromEntries(CASES.map(c => [c[0], c[1]])), { r_a: 'retry', r_b: 'revise', r_c: 'retry', r_d: 'stop', r_e: 'stop' }));
  const ids = CASES.map(c => add(c[0], c[2])); const vids = ids.slice(1);
  chk('자동 반영 기준 = code(시험 전제)', ids.every(i => sc.autoEligible(im.get(i)).kind === 'code'), ids.map(i => sc.autoEligible(im.get(i))));
  let r = await im.approveWave(ids, 'VMO 자동');
  chk('검증 항목 실패 4건 = 반영 실패(진단 대기), 1건씩 표시, 결과 JSON 남김, 편집 되돌림', vids.every(i => im.get(i).status === 'apply-failed' && im.get(i).noWave && im.get(i).result && r[i] && r[i].status === 'apply-failed') && FILES.every(f => fs.readFileSync(path.join(root, 'tools', 'VibeManager', `${f}.js`), 'utf8') === A0), ids.map(i => [im.get(i).status, (im.get(i).history || []).slice(-1)]));
  { const q = im.get(ids[0]); chk('반영 안 됨 1건 = 진단 아님, 대기, 1건씩, 결과 저장 안 함', q.status === 'pending' && q.noWave && !q.result && !(q.history || []).some(h => /원인 진단으로 넘김/.test(h.what)), [q.status, q.noWave, (q.history || []).slice(-1)]); }
  chk('병렬 실패 줄 = 종전 머리말 + 원인 진단으로 넘김(검증 항목 실패 4건)', vids.every(i => (im.get(i).history || []).some(h => WAVE.test(h.what) && /원인 진단으로 넘김\(반영 실패로 세지 않음\)/.test(h.what))));
  for (let k = 0; k < 6; k++) { const d = await sc.repairFailedNext(true); if (!d || !d.id) break; }
  const nexts = vids.map(i => (after(i) || [])[0] || ''); const diagN = nexts.filter(w => /^반영 실패 진단/.test(w)).length; const startN = vids.reduce((s, i) => s + startBeforeDiag(i), 0);
  console.log(`  병렬 실패 뒤 다음 기록 '반영 실패 진단' ${diagN}/4건, 그 앞 '반영 시작' ${startN}건`);
  chk('4건 다 다음 기록 = 반영 실패 진단, 그 앞 반영 시작 0건', diagN === 4 && startN === 0, nexts);
  chk('반영 안 됨 안은 진단하지 않음', !fs.readFileSync(path.join(vibeDir, 'repairs.txt'), 'utf8').split(NL).some(l => /^a /.test(l)));
  // 진단 결과 주입: retry = noWave 로 1건씩 다시 반영, revise = 원래 안 superseded
  const [ia, ib, ic] = ids; const qc = im.get(ic);
  chk('retry = 대기, 1건씩 표시', qc.status === 'pending' && qc.noWave && /1건씩/.test(String(bt.noPar(qc) || '')), [qc.status, qc.noWave, bt.noPar(qc)]);
  chk('revise = 원래 안 superseded, 고친 안 대기', im.get(ib).status === 'superseded' && im.get(ib).supersededBy && im.get(im.get(ib).supersededBy).status === 'pending', [im.get(ib).status, im.get(ib).supersededBy]);
  chk('stop = 사람 확인', ids.slice(3).every(i => im.get(i).needsUser && im.get(i).repair && im.get(i).repair.decision === 'stop'));
  modes({ a: 'good', c: 'good' }); r = await im.approve(ic, 'VMO 자동'); chk('retry 안을 1건씩 다시 반영 = 반영 완료', r && r.ok && im.get(ic).status === 'applied', [r, (im.get(ic).history || []).slice(-2)]);
  r = await im.approve(ia, 'VMO 자동'); chk('반영 안 됨 안을 1건씩 다시 반영 = 반영 완료', r && r.ok && im.get(ia).status === 'applied', [r, (im.get(ia).history || []).slice(-2)]);
  // ② Claude exit 안과 게이트 어긋남 안 = 종전(대기)
  reset(); modes({ c: 'exit', d: 'bad' }); const x1 = add('c', 'exit'), x2 = add('d', 'gate'); await im.approveWave([x1, x2], 'VMO 자동');
  chk('Claude exit 안, 게이트 어긋남 안 = 대기(종전)', [x1, x2].every(i => im.get(i).status === 'pending' && im.get(i).noWave), [x1, x2].map(i => [im.get(i).status, (im.get(i).history || []).slice(-1)]));
  // ③ 사람 승인 안 = 대기(종전)
  reset(); modes({ c: 'no', d: 'vfail' }); const h1 = add('c', 'human'), h2 = add('d', 'human'); await im.approveWave([h1, h2], '사용자');
  chk('사람 승인(by 사용자) 안 = 대기(종전)', [h1, h2].every(i => im.get(i).status === 'pending' && im.get(i).noWave), [h1, h2].map(i => [im.get(i).status, (im.get(i).history || []).slice(-1)]));
  // ④ orch.selfRepairEnabled false = 대기(종전). 5건 모양 그대로 = 다음 기록이 반영 시작(종전 동작 재현)
  harness(false); reset(); modes(Object.fromEntries(CASES.map(c => [c[0], c[1]]))); const off = CASES.map(c => add(c[0], `off ${c[2]}`)); await im.approveWave(off, 'VMO 자동');
  chk('selfRepairEnabled false = 5건 대기(종전)', off.every(i => im.get(i).status === 'pending' && im.get(i).noWave), off.map(i => im.get(i).status));
  reset(); modes(Object.fromEntries(FILES.map(f => [f, 'good']))); await im.approveWave(off, 'VMO 자동');
  const offStart = off.filter(i => { const a = after(i) || []; const k = a.findIndex(w => /^반영 시작/.test(w)); return k >= 0 && !a.slice(0, k).some(w => /^반영 실패 진단/.test(w)); }).length;
  console.log(`  종전 동작: 병렬 실패 뒤 진단 없이 '반영 시작' ${offStart}/5건`);
  chk('종전 동작 = 5건 다 진단 없이 반영 시작', offStart === 5, off.map(i => after(i)));
  harness(true);
  // ⑤ U11: 병렬 실패 줄 = 실패 시각(등록 8시간 전 안)
  const loc = ms => { const d = new Date(ms); const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`; };
  const now = Date.now(); const P = { id: 'U11X', title: 'u11', status: 'apply-failed', ms: now - 8 * 3600000, history: [{ at: loc(now - 60000), by: 'VMO', what: '병렬 반영에서 합격하지 못함: 반영 안 됨: x · AI 편집만 되돌림(대상 파일 1개) · 원인 진단으로 넘김(반영 실패로 세지 않음)' }] };
  const u = { params: { hours: 6 } }; const fails = t => uc.DETECTORS.repairRetry(u, { proposals: [P], now: t }).filter(o => o.level === 'fail').length;
  chk('U11: 병렬 실패 직후(등록 8시간 전) 0건, 실패 뒤 7시간 1건', fails(now) === 0 && fails(now + 7 * 3600000) === 1, [fails(now), fails(now + 7 * 3600000)]);
  chk('자리를 놓음', agent.status().busy === false);
  try { fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
