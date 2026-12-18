// 반영을 대기로 돌리는 자리(orch-improve.js holdBack, 개선안 20261204030917_SELF) 시험. 임시 저장소 + 가짜 claude. 실제 Claude 호출 없음
//   사람 승인으로 시작한 반영이 대기로 돌아가도 승인자가 남는지, 승인 이력이 1줄인지, 다음 시도 시각이 다시 적히는지 봄
//   사용: node test/t_orch_propwait.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'propwait-')); const vibeDir = path.join(root, '.vibe'); const inst = path.join(root, 'installed'); const NL = String.fromCharCode(10);
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }; const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const harness = scope => W('tools/Harness/harness.json', JSON.stringify({ repairScope: scope, orch: { batchMode: true, busyCheck: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfRepairEnabled: false } }));
harness('DB_FE');
const A0 = 'module.exports = { value: 1 };' + NL; const reset = () => { for (const f of ['a', 'b', 'c']) W(`tools/VibeManager/${f}.js`, A0); }; reset();
W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}'); W('tools/VibeManager/CHANGELOG.md', '## 종전 절' + NL);
W('nscm-be/logs/a.log.bak_20261123_self1121', 'L'); W('nscm-fe/x.ts', 'x');
fs.mkdirSync(path.join(root, 'tools', 'VibeManager', 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(root, 'tools', 'VibeManager', 'test', 'run_all.js'));
W('tools/VibeManager/test/t_all.js', "const path=require('path');const ok=['a','b','c'].every(n=>require(path.join(process.argv[2],n+'.js')).value>0);console.log(ok?'PASS':'FAIL','값 양수');console.log(ok?'ALL PASS':'SOME FAIL');process.exit(ok?0:1);" + NL);
fs.mkdirSync(inst, { recursive: true }); for (const f of ['a.js', 'b.js', 'c.js', 'package.json', 'quick.json', 'steps.json', 'CHANGELOG.md']) fs.copyFileSync(path.join(root, 'tools', 'VibeManager', f), path.join(inst, f));
W('.gitignore', '.vibe/' + NL + 'installed/' + NL);
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
// 가짜 claude: good 값 2, bad 값 -5, no 반영 안 됨, hang 끝나지 않음, foreign 값 -5 로 고치고 실행 기록에 없는 c.js 도 바꿈(다른 작업)
const fake = path.join(vibeDir, 'fake_claude.js'); fs.mkdirSync(vibeDir, { recursive: true });
fs.writeFileSync(fake, [
  "const fs=require('fs'),path=require('path');let inp='',done=false;const LF=String.fromCharCode(10);process.stdin.on('data',d=>{inp+=d;if(inp.includes(LF))go();});",
  "function go(){if(done)return;done=true;const t=JSON.parse(inp.split(LF)[0]).message.content[0].text;const f=/tools.VibeManager.([abc])\\.js/.exec(t.slice(t.indexOf('[개선안]')))[1];const mode=JSON.parse(fs.readFileSync(path.join('.vibe','modes.json'),'utf8'))[f];const o=x=>console.log(JSON.stringify(x));",
  "fs.writeFileSync(path.join('tools','VibeManager',f+'.js'),'module.exports = { value: '+(mode==='bad'||mode==='foreign'?-5:2)+' };'+LF);if(mode==='foreign')fs.writeFileSync(path.join('tools','VibeManager','c.js'),'module.exports = { value: 3 };'+LF);",
  "o({type:'system',subtype:'init',session_id:'s'+f});o({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:'tools/VibeManager/'+f+'.js'}}]}});if(mode==='hang'){setTimeout(()=>process.exit(0),60000);return;}",
  "const r={applied:mode!=='no',verified:true,changed_files:[],verify_result:'ok',note:''};const q=String.fromCharCode(96).repeat(3);",
  "setTimeout(()=>{o({type:'assistant',message:{content:[{type:'text',text:q+'json'+LF+JSON.stringify(r)+LF+q}]}});o({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0,session_id:'s'+f});setTimeout(()=>process.exit(0),50);},300);}"].join(NL));
const fakeCmd = path.join(vibeDir, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, extDir: inst, claude: fakeCmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const bt = require(path.join(dir, 'orch-batch'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { }, pumpMs: 3600000 });
sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false }); bt.init({ paths: () => p });
let ok = true, nP = 0, nF = 0; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 500)); if (c) nP++; else { nF++; ok = false; } };
const modes = m => fs.writeFileSync(path.join(vibeDir, 'modes.json'), JSON.stringify(m));
const WORDS = ['가나다라마', '바사아자차', '카타파하거', '너더러머버', '서어저처커', '터퍼허고노', '도로모보소', '오조초코토', '포호구누두', '루무부수우', '주추쿠투푸', '후그느드르'];
let seq = 0; const add = (targets, o) => { const w = WORDS[seq++ % WORDS.length]; const r = im.add(Object.assign({ title: `${w} 표본`, evidence: 'e', targets, before_after: w, sig: `pw ${w} ${seq}`, check: 'S5' }, o), 'self'); const q = im.get(r.id); q.targets = targets; q.gated = true; im.save(q); return r.id; };
const vm = n => [`tools/VibeManager/${n}.js`]; const held = q => q.status === 'pending' && !!q.approvedWait && q.approvedWait.by === '사용자'; const okN = q => q.history.filter(h => h.what === '승인' && h.by === '사용자').length; const brief = q => ({ st: q.status, aw: q.approvedWait, h: q.history.slice(-4).map(h => `${h.by}|${h.what}`.slice(0, 160)) });
(async () => {
  try {
    // ① 반영 중 다른 작업과 겹침: 승인 유지, 10분 동안 대기열이 고르지 않음
    modes({ a: 'foreign' }); const i1 = add(vm('a')); const t1 = Date.now(); const r1 = await im.approve(i1, '사용자'); const q1 = im.get(i1);
    chk('다른 작업과 겹침 보류 = 사람 승인 남음', !!r1.conflict && held(q1), [r1, brief(q1)]); chk('다른 작업과 겹침 보류 = 승인 이력 1줄, 승인 시각 유지', okN(q1) === 1 && !!q1.approvedWait && Math.abs(q1.approvedWait.ms - t1) < 5000, brief(q1));
    const picked = await im.pumpApprovals(); chk('10분 대기 중 = 승인 대기열이 고르지 않음, 다음 시도 시각 10분 뒤 이후', picked === '' && !!q1.approvedWait && q1.approvedWait.nextMs >= t1 + 600000 && im.get(i1).status === 'pending', [picked, brief(im.get(i1))]);
    { const q = im.get(i1); q.status = 'rejected'; im.save(q); } reset();
    // ② 동시 건수 줄임: 반영 전 게이트 중 1건으로 줄임
    modes({ a: 'good', b: 'good' }); const i2a = add(vm('a')), i2b = add(vm('b')); const g0 = sc.gate; sc.gate = o => { if (o && o.baseline) im.shrinkWave(1); return g0(o); }; const r2 = await im.approveWave([i2a, i2b], '사용자'); sc.gate = g0; const q2 = im.get(i2b);
    chk('동시 건수 줄임 = 사람 승인 남음', !!(r2 && r2[i2b].dropped) && held(q2) && okN(q2) === 1, [r2, brief(q2)]); chk('줄이지 않은 안은 반영 완료, 들고 있던 승인 지움', im.get(i2a).status === 'applied' && !im.get(i2a).applyBy && !im.get(i2a).approvedWait, brief(im.get(i2a)));
    { const q = im.get(i2b); q.status = 'rejected'; im.save(q); } reset();
    // ③ 병렬 반영에서 합격하지 못함
    modes({ a: 'no', b: 'good' }); const i3a = add(vm('a')), i3b = add(vm('b')); await im.approveWave([i3a, i3b], '사용자'); const q3 = im.get(i3a);
    chk('병렬 불합격 = 사람 승인 남음', held(q3) && q3.noWave === true && okN(q3) === 1 && /^병렬 반영에서 합격하지 못함/.test(q3.approvedWait.why), brief(q3)); chk('병렬 합격 안 = 반영 완료', im.get(i3b).status === 'applied', brief(im.get(i3b)));
    { const q = im.get(i3a); q.status = 'rejected'; im.save(q); } reset();
    // ④ 먼저 종료한 안이 묶음 끝 게이트에서 어긋남
    modes({ a: 'good', b: 'bad' }); const i4a = add(vm('a')), i4b = add(vm('b')); await im.approveWave([i4a, i4b], '사용자'); const q4 = im.get(i4a);
    chk('먼저 종료 되돌림 = 사람 승인 남음', q4.history.some(h => /^먼저 종료했지만/.test(h.what)) && held(q4) && okN(q4) === 1 && !q4.appliedMs, brief(q4));
    for (const i of [i4a, i4b]) { const q = im.get(i); q.status = 'rejected'; im.save(q); } reset();
    // ⑤ 반영 도중 창 종료. 사람이 승인한 안을 자동 반영 차례가 시작해도 사람 승인이 남음
    for (const by of ['사용자', 'VMO 자동(게이트 통과 조건)']) { modes({ a: 'hang' }); const i5 = add(vm('a')); if (by !== '사용자') { const q = im.get(i5); q.approvedWait = { by: '사용자', ms: 123 }; im.save(q); } const pr5 = im.approve(i5, by); for (let k = 0; k < 120 && im.get(i5).status !== 'applying'; k++) await new Promise(x => setTimeout(x, 250)); await new Promise(x => setTimeout(x, 2000)); agent.stop('VS Code 종료'); const r5 = await pr5; const q5 = im.get(i5);
      chk(`창 종료 끊김(${by === '사용자' ? '사람 시작' : '자동 시작, 승인 시각 유지'}) = 사람 승인 남음`, r5.interrupted === true && held(q5) && q5.interrupted === true && (by === '사용자' || q5.approvedWait.ms === 123), [r5, brief(q5)]); q5.status = 'rejected'; im.save(q5); reset(); }
    // ⑥ 되돌리기 = 승인을 되살리지 않음, 시도 표시 그대로
    modes({ a: 'good' }); const i6 = add(vm('a')); { const q = im.get(i6); q.autoTried = true; im.save(q); } await im.approve(i6, '사용자'); { const q = im.get(i6); q.applyBy = { by: '사용자', ms: 1 }; im.save(q); } const st6 = im.get(i6).status; im.revert(i6, '사용자'); const q6 = im.get(i6);
    chk('사용자 되돌리기 = 대기, 승인 안 남음, 시도 표시 그대로', st6 === 'applied' && q6.status === 'pending' && !q6.approvedWait && q6.autoTried === true && q6.reverted === true, [st6, brief(q6)]); q6.status = 'rejected'; im.save(q6); reset();
    // ⑦ 준비 확인 막힘(DB MODE), 세션 전용: 두 번 승인해도 승인 이력 1줄
    harness('DB_ONLY'); const i7 = add(['nscm-fe/x.ts']); for (let k = 0; k < 2; k++) await im.approve(i7, '사용자'); const q7 = im.get(i7); harness('DB_FE');
    chk('준비 확인 막힘 = 승인 이력 1줄, 막힘 이력 1줄', held(q7) && okN(q7) === 1 && q7.history.filter(h => /^반영 대기/.test(h.what)).length === 1, brief(q7)); q7.status = 'rejected'; im.save(q7);
    const i8 = add(['.claude/hooks/h.js']); for (let k = 0; k < 2; k++) await im.approve(i8, '사용자'); const q8 = im.get(i8);
    chk('세션 전용 = 승인 이력 1줄, 사유 이력 1줄', held(q8) && okN(q8) === 1 && q8.history.filter(h => /^세션 반영 필요/.test(h.what)).length === 1 && q8.waitNote === '승인됨. Claude Code 세션에서 반영', brief(q8));
    // ⑧ 같은 사유로 다시 건너뜀: 다음 시도 시각이 지나면 다시 적음
    { im._noteSkipped({ id: i8 }, '시험 사유'); const a = im.get(i8); const tries = a.approvedWait.tries; const hn = a.history.length; a.approvedWait.nextMs = Date.now() - 1000; im.save(a); im._noteSkipped({ id: i8 }, '시험 사유'); const b = im.get(i8);
      chk('같은 사유 + 다음 시도 시각 지남 = 시각만 다시 적음', b.approvedWait.nextMs > Date.now() && b.approvedWait.tries === tries && b.history.length === hn, brief(b)); b.status = 'rejected'; im.save(b); }
    // ⑨ 삭제 안 + 반영 코드 바뀜 = 창 다시 로드 대기
    const t0 = Date.now() - 3600000; for (const f of ['orch-improve.js', 'orch-selfcheck.js']) { fs.writeFileSync(path.join(inst, f), '// 설치본' + NL); fs.utimesSync(path.join(inst, f), new Date(t0 + 60000), new Date(t0 + 60000)); }
    fs.appendFileSync(path.join(vibeDir, 'orch', 'activations.jsonl'), JSON.stringify({ ms: t0, pid: process.pid, extDir: inst, at: new Date(t0).toISOString() }) + NL);
    const i9 = im.add({ title: 'a.log.bak_20261123_self1121 파일 삭제', evidence: 'S10', targets: ['nscm-be/logs/a.log.bak_20261123_self1121'], before_after: 'b', sig: 'pw-del' }, 'review').id; let r9 = null; for (let k = 0; k < 2; k++) r9 = await im.approve(i9, '사용자'); const q9 = im.get(i9);
    chk('창 다시 로드 대기 = 승인 이력 1줄, 대기 이력 1줄', r9.reload === true && held(q9) && okN(q9) === 1 && q9.history.filter(h => /^창 다시 로드 대기/.test(h.what)).length === 1, [r9, brief(q9)]);
    // ⑨-2 반영 시작 전 창 다시 로드(recoverStale, 개선안 20261212172630_SELF): 사람 승인 applyBy 가 approvedWait 로 남음
    { const i10 = add(vm('a'), { title: '창로드 끊김 표본', before_after: '창로드 끊김', sig: 'pw stale reload' }); const q = im.get(i10); q.status = 'approved'; q.applyBy = { by: '사용자', ms: 456 }; q.history.push({ at: 'x', by: '사용자', what: '승인' }); im.save(q); sc.recoverStale(); const r = im.get(i10);
      chk('반영 시작 전 창 다시 로드 = 대기, 사람 승인 남음, 승인 시각 유지', r.status === 'pending' && !!r.approvedWait && r.approvedWait.by === '사용자' && r.approvedWait.ms === 456 && r.autoTried === false && /^반영 시작 전에 VMO 가 다시 시작됨/.test(r.history.slice(-1)[0].what), brief(r)); r.status = 'rejected'; im.save(r); }
    // ⑩ holdBack 단위: 자동 승인은 승인을 만들지 않음, 반영 실패 유지, 시도 되돌림, 반영을 시작하지 않은 안의 옛 applyBy 는 쓰지 않음
    if (typeof im.holdBack !== 'function') chk('holdBack 내보냄', false); else {
      const mk = o => Object.assign({ id: 'PWUNIT', status: 'applying', history: [], autoTried: true, autoTries: 2 }, o); const U = (o, by, x) => { const q = mk(o); im.holdBack(q, by, x); return q; };
      const u1 = U({}, 'VMO 자동', { why: 'w', undoTry: true, logWhat: 'x' }); chk('자동 승인 = 승인 대기 안 만듦, 시도 1번 되돌림, 이력 1줄', !u1.approvedWait && u1.status === 'pending' && u1.autoTried === false && u1.autoTries === 1 && u1.history.length === 1, u1);
      const u2 = U({ status: 'apply-failed', applyBy: { by: '사용자', ms: 1 } }, '', { keepFailed: true, why: 'w', extra: { autoTries: undefined } }); chk('반영 실패 유지, 확정된 실패의 옛 승인은 되살리지 않음, undefined 칸 지움', u2.status === 'apply-failed' && !u2.approvedWait && !('autoTries' in u2), u2);
      const u3 = U({ status: 'pending', applyBy: { by: '사용자', ms: 1 } }, 'VMO 자동', { why: 'w' }); chk('대기 안에 남은 옛 applyBy = 승인 안 만듦', !u3.approvedWait, u3);
      const f = path.join(vibeDir, 'orch', 'proposals', 'PWUNIT.json'); if (fs.existsSync(f)) fs.unlinkSync(f); }
  } catch (e) { chk('예외 없음', false, e.stack); }
  for (const m of [bt, sc, im, agent, watch]) { try { m.dispose(); } catch { } } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(`PASS ${nP} FAIL ${nF}`); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
