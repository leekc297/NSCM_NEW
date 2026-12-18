// orch-improve.js 시험 — 임시 폴더 + 가짜 claude 로 집계 · 분석 · 승인 반영 · 검증 실패 복원 · 반려 · 되돌리기를 본다. 실제 Claude 호출 없음
//   사용: node test/t_orch_improve.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'improve-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { agentEnabled: false, reviewEveryHours: 24, reviewDays: 7, proposalMaxPerReview: 5, agentTimeoutMin: 1 } }));
W('tools/E2E/e2e.config.json', '{"verifyAdmitRampSec":120}\n'); W('.gitignore', '.vibe/\n');
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
const fake = path.join(root, '.vibe', 'fake_claude.js'); fs.mkdirSync(path.dirname(fake), { recursive: true });
fs.writeFileSync(fake, `
const fs=require('fs'),path=require('path');let inp='';let done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});
function go(){if(done)return;done=true;const mode=fs.readFileSync(path.join('.vibe','mode.txt'),'utf8').trim();const out=o=>console.log(JSON.stringify(o));
 fs.appendFileSync(path.join('.vibe','calls.txt'),mode+'|'+(process.argv.includes('default')?'readonly':'edit')+'\\n');
 let j;
 if(mode==='review') j={proposals:[{title:'입장 간격 120초 → 60초',evidence:'wait admit 3건 합계 1500초(.vibe/orch/events.jsonl)',targets:['tools/E2E/e2e.config.json'],before_after:'verifyAdmitRampSec 120 → 60',verify:'python -c 1',rollback:'값 복원',sig:'admit ramp'},{title:'근거 없는 안',evidence:'',targets:[],before_after:'',verify:'',rollback:''}],summary:'대기 합계가 큼'};
 else { if(mode==='apply-gate')fs.writeFileSync(path.join('tools','VibeManager','GATE_PASS'),'ok\\n');else if(!/^apply-dir/.test(mode))fs.writeFileSync(path.join('tools','E2E','e2e.config.json'),'{"verifyAdmitRampSec":60}\\n'); j={applied:true,verified:mode==='apply-ok'||mode==='apply-gate',changed_files:['tools/E2E/e2e.config.json'],verify_result:mode==='apply-ok'?'OK 17:40':'검증 실패: 값 불일치',note:''}; }
 const tu=[];
 if(mode==='apply-out'){const t=path.join('tools','VibeManager','test','t_out.js');const o=fs.readFileSync(t,'utf8');fs.writeFileSync(t,o.replace('const n = 1;','const n = 1;\\nconst ai = 2;'));tu.push({type:'tool_use',id:'e1',name:'Edit',input:{file_path:path.resolve(t),old_string:'const n = 1;',new_string:'const n = 1;\\nconst ai = 2;'}});fs.appendFileSync(path.join('tools','VibeManager','other_s.js'),'// 다른 세션 편집\\n');}
 if(mode==='apply-dirnew'){const d=path.join('Doc','x','_doc_style');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'a.csv'),'a\\n');tu.push({type:'tool_use',id:'b1',name:'Bash',input:{command:'node gen.js --out Doc/x/_doc_style'}});}
 if(mode==='apply-dirold'){const d=path.join('Doc','y','rows');fs.writeFileSync(path.join(d,'keep.csv'),'k1\\nai\\n');fs.writeFileSync(path.join(d,'new.csv'),'n\\n');fs.writeFileSync(path.join(d,'other_new.csv'),'o\\n');fs.appendFileSync(path.join(d,'other.csv'),'o2\\n');
  tu.push({type:'tool_use',id:'d1',name:'Edit',input:{file_path:path.resolve(d,'keep.csv'),old_string:'k1\\n',new_string:'k1\\nai\\n'}});tu.push({type:'tool_use',id:'d2',name:'Write',input:{file_path:path.resolve(d,'new.csv'),content:'n\\n'}});}
 if(/^apply-dirok/.test(mode)){j.verified=true;j.verify_result='OK';j.changed_files=mode==='apply-dirok1'?[path.join('Doc','w','rows','keep.csv')]:[];}
 if(mode==='apply-dirok1'){const d=path.join('Doc','w','rows');fs.writeFileSync(path.join(d,'keep.csv'),'k1\\nai\\n');fs.writeFileSync(path.join(d,'new.csv'),'n\\n');fs.appendFileSync(path.join(d,'other.csv'),'o2\\n');
  tu.push({type:'tool_use',id:'w1',name:'Edit',input:{file_path:path.resolve(d,'keep.csv'),old_string:'k1\\n',new_string:'k1\\nai\\n'}});tu.push({type:'tool_use',id:'w2',name:'Write',input:{file_path:path.resolve(d,'new.csv'),content:'n\\n'}});}
 out({type:'system',subtype:'init',session_id:'s'});
 if(tu.length)out({type:'assistant',message:{content:tu}});
 out({type:'assistant',message:{content:[{type:'text',text:'결과\\n\`\`\`json\\n'+JSON.stringify(j)+'\\n\`\`\`'}]}});
 out({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0.02,session_id:'s'});setTimeout(()=>process.exit(0),50);}
`);
const fakeCmd = path.join(root, '.vibe', 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const setMode = m => fs.writeFileSync(path.join(vibeDir, 'mode.txt'), m);
const calls = () => { try { return fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').trim().split('\n').filter(Boolean); } catch { return []; } };
const p = { root, vibeDir, claude: fakeCmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events'));
// 개선안 20261201065648_REVIEW_3: emit 은 data 의 at, ms 를 받지 않음 → 지난 시각 사건은 VM 밖 기록기처럼 파일에 직접 덧붙임
const emitAt = (type, data) => { const ms = data.ms; fs.appendFileSync(ev.file(), JSON.stringify(Object.assign({ at: ev.nowLocal(ms), ms, type, src: 'vm', pid: process.pid }, data)) + '\n'); };
const st =require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
ev.init(vibeDir); watch.init(p, {}); const notes = []; agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: t => notes.push(t) });
let ok = true; const chk = (name, cond, extra) => { console.log(cond ? 'PASS' : 'FAIL', name, extra || ''); if (!cond) ok = false; };
const sleep = t => new Promise(r => setTimeout(r, t));
(async () => {
  // 집계용 사건 주입
  for (let i = 0; i < 3; i++) ev.emit('wait.end', { kind: 'admit', screen: 'TST000' + i, sec_wait: 500, gave_up: false });
  ev.emit('step.end', { task: 'S8.checklistRun', name: 'CheckList', actor: 'script', status: 'OK', ms_run: 600000 });
  ev.emit('step.end', { task: 'S8.checklistRun', name: 'CheckList', actor: 'script', status: 'FAIL', ms_run: 200000 });
  ev.emit('chain.end', { chain: 'checklist', chainLabel: 'CheckList', ok: false, ms_run: 800000, claudeRan: 0, claudeSkipped: 1 });
  ev.emit('claude.start', { wb: 0, source: 'orch' }); ev.emit('claude.end', { exit: 0, ms_run: 30000, costUsd: 0.5 }); // 짝 맞춤 집계(개선안 20261130010108_REVIEW)라 시작을 끝 앞에 넣음
  watch.raise('R4', { screen: 'TST0001', sig: 'R4|admit|TST0001', title: '대기 지연', evidence: {} });
  await sleep(300); watch.update(watch.list()[0].id, { status: 'closed' });
  const d = im.digest(7);
  const wa = d.waits.find(x => x.kind === 'admit'); const sp = d.steps.find(x => x.key === 'S8.checklistRun'); const ch = d.chains.find(x => x.chain === 'checklist');
  chk('집계: 대기 3건 1500초', wa && wa.n === 3 && wa.totalSec === 1500, JSON.stringify(wa));
  chk('집계: 단계 2회 · 실패 1 · 합계 800초', sp && sp.n === 2 && sp.fail === 1 && sp.totalSec === 800, JSON.stringify(sp));
  chk('집계: Claude 없이 끝난 체인 1회', ch && ch.runsWithoutClaude === 1 && ch.ok === 0);
  chk('집계: Claude 1회 0.5 USD · 사건 R4 1건', d.claude.calls === 1 && d.claude.costUsd === 0.5 && d.incidents.byRule.R4 === 1, JSON.stringify(d.claude));
  // 끝 사건 없는 대기 2건(없는 PID) · wait.gone 1건 · 끝 사건 없는 Claude 호출 1건 → 집계에 unfinished 로 나온다(개선안 20261119193539_REVIEW_4)
  ev.emit('wait.start', { kind: 'dbwin', screen: 'TST0091', pid: 999991, src: 'py' }); ev.emit('wait.start', { kind: 'dbwin', screen: 'TST0092', pid: 999992, src: 'py' });
  ev.emit('wait.start', { kind: 'dbwin', screen: 'TST0093', pid: 999993, src: 'py' }); ev.emit('wait.end', { kind: 'dbwin', screen: 'TST0093', pid: 999993, src: 'py', sec_wait: 30, gave_up: false });
  ev.emit('wait.gone', { kind: 'dbwin', screen: 'TST0091', waiter_pid: 999991, sec_wait: 1749 }); ev.emit('claude.start', { wb: 0, source: 'orch', childPid: 880001 });
  const openLabel = '끝 기록 없는 호출 '.repeat(20); const t108 = Date.now() - 300000; emitAt('claude.start', { ms: t108, pid: 999994, wb: 1, screen: 'TSTK001', source: 'chain', label: openLabel, childPid: 880002 });
  ev.emit('claude.end', { exit: 0, ms_run: 1000, childPid: 880001 }); // 시작 3 · 끝 2(앞에서 넣은 시작, 끝 1쌍 포함) = 끝 사건 없는 호출 1(TSTK001)
  { const d2 = im.digest(7); const wd = d2.waits.find(x => x.kind === 'dbwin'); const wa2 = d2.waits.find(x => x.kind === 'admit');
    chk('집계: 끝 사건 없는 대기 1건(사라진 대기 1건 제외) · 화면 목록 · 사라진 대기 1건', wd && wd.started === 3 && wd.unfinished === 1 && wd.unfinishedLive === 0 && wd.unfinishedScreens.join(',') === 'TST0092' && wd.gone === 1 && wd.goneSec === 1749 && wd.n === 1 && wd.totalSec === 30, JSON.stringify(wd));
    chk('집계: 기존 항목은 그대로(admit 3건 1500초)', wa2 && wa2.n === 3 && wa2.totalSec === 1500 && wa2.unfinished === 0);
    chk('집계: 끝 사건 없는 Claude 호출 1건', d2.claude.started === 3 && d2.claude.calls === 2 && d2.claude.unfinished === 1, JSON.stringify(d2.claude));
    // 개선안 20261128230405_REVIEW: claude.end 3건, 용도 2종 → byPurpose 2행, n 합 = calls
    const bp = im.claudeByPurpose([{ type: 'claude.end', source: 'orch', label: '개선안 반영 R1 같은 문제', exit: 0, ms_run: 5000 }, { type: 'claude.end', source: 'orch', label: '개선안 반영 R2', exit: 1, ms_run: 3000 }, { type: 'claude.end', source: 'prompt', label: '', exit: 0, ms_run: 1000, timedOut: true }]);
    const bpa = bp.find(x => x.purpose === '개선안 반영'); const bpp = bp.find(x => x.purpose === '프롬프트');
    chk('집계: Claude 용도별 3건 → 2행 · n 합 3 · 소요 큰 순 · 실패 1 · 시간 초과 1', bp.length === 2 && bp.reduce((a, x) => a + x.n, 0) === 3 && bp[0].key === 'orch 개선안 반영' && bpa.n === 2 && bpa.sec === 8 && bpa.fail === 1 && bpp.n === 1 && bpp.timedOut === 1, JSON.stringify(bp));
    // 개선안 20261211215103_REVIEW: Role, BATCH JOB 호출이 '그 밖'에 섞이지 않음
    { const pu = l => (im.claudeByPurpose([{ type: 'claude.end', source: 'orch', label: l, exit: 0, ms_run: 1000 }])[0] || {}).purpose; const rl = ['FE 엔지니어 분류 조치 대기', '컨설턴트 컨설팅 로드맵 진단', 'DB Engineer self check', 'PM 나누기 작업'].map(pu); const bl = ['요청 BATCH JOB 플랜', 'BATCH JOB 범위 멀티 프로젝트', 'R12 VM 자가진단 S13 사용자 지적: U43 BATCH JOB 다음 항목', '개선안 반영 BATCH JOB 카드'].map(pu);
      chk('집계: 용도 Role label = Role 작업', rl.every(x => x === 'Role 작업'), JSON.stringify(rl)); chk('집계: 용도 BATCH label = BATCH JOB, 사건과 개선안 제목 속 BATCH 는 종전 용도', bl.join('|') === 'BATCH JOB|BATCH JOB|진단|개선안 반영', JSON.stringify(bl)); }
    const db = d2.claude.byPurpose; chk('집계: digest claude.byPurpose n 합 = calls', Array.isArray(db) && db.reduce((a, x) => a + x.n, 0) === d2.claude.calls, JSON.stringify(db)); }
  // 개선안 20261201065648_REVIEW_2: 자가진단 4줄 → 게이트 S2 포함 n 2 합 660, S2 미포함 n 1 합 2, 정기 S2 포함 n 1 합 372. applyCost = 게이트 S2 포함 합 + 개선안 반영 AI 시간
  { const G = '개선안 반영 게이트';
    ev.emit('selfcheck', { why: G, ran: ['S1', 'S2', 'S4'], sec: 300, fail: 0 }); ev.emit('selfcheck', { why: G, ran: ['S1', 'S2', 'S4'], sec: 360, fail: 1 });
    ev.emit('selfcheck', { why: G, ran: ['S1', 'S4'], sec: 2, fail: 0 }); ev.emit('selfcheck', { why: '정기 점검', ran: ['S1', 'S2', 'S4'], sec: 372, fail: 0 });
    const ds = im.digest(7); const sc = ds.selfchecks || []; const f = (w, s2) => sc.find(r => r.why === w && r.withS2 === s2) || {};
    const a = f(G, true), b = f(G, false), c = f('정기 점검', true);
    chk('집계: 자가진단 게이트 S2 포함 n 2 합 660 중앙값 330 최대 360 fail 1', a.n === 2 && a.sec === 660 && a.medianSec === 330 && a.maxSec === 360 && a.fail === 1, JSON.stringify(sc));
    chk('집계: 자가진단 게이트 S2 미포함 n 1 합 2, 정기 S2 포함 n 1 합 372', b.n === 1 && b.sec === 2 && c.n === 1 && c.sec === 372, JSON.stringify(sc));
    const ac = ds.applyCost || {}; chk('집계: applyCost 게이트 660초, 개선안 반영 AI 0회, 건당 null(뒤 시험의 Claude 건수를 바꾸지 않게 AI 사건은 넣지 않음)', ac.gateSec === 660 && ac.n === 0 && ac.aiSec === 0 && ac.perApplySec === null, JSON.stringify(ac)); }
  // 개선안 20261214065558_SELF: failTop = why, S2 포함 여부별 failIds 항목 수 상위(건수 내림차순, 같으면 id 순). failIds 없는 옛 기록은 세지 않음
  { const G2 = '시험 failTop 점검';
    ev.emit('selfcheck', { why: G2, ran: ['S1', 'S2'], sec: 5, fail: 2, failIds: ['S2', 'S8'] }); ev.emit('selfcheck', { why: G2, ran: ['S1', 'S2'], sec: 6, fail: 2, failIds: ['S2', 'S5'] });
    ev.emit('selfcheck', { why: G2, ran: ['S1', 'S2'], sec: 7, fail: 1 }); ev.emit('selfcheck', { why: G2, ran: ['S1'], sec: 1, fail: 0, failIds: [] });
    const sc2 = im.digest(7).selfchecks || []; const r2 = sc2.find(r => r.why === G2 && r.withS2) || {}; const r1x = sc2.find(r => r.why === G2 && !r.withS2) || {};
    chk('집계: failTop = S2 2, S5 1, S8 1(옛 기록 제외, 같은 수는 id 순), S2 미포함 행 failTop 빈 배열', JSON.stringify(r2.failTop) === '[{"id":"S2","n":2},{"id":"S5","n":1},{"id":"S8","n":1}]' && Array.isArray(r1x.failTop) && r1x.failTop.length === 0 && sc2.every(r => Array.isArray(r.failTop)), JSON.stringify(sc2.filter(r => r.why === G2))); }
  // 개선안 20261217160306_SELF: newFail = newIncidents 1 이상 회차 수, failItemsMedian = e.fail 중앙값. fail 은 종전대로 어긋난 항목 1개 이상 회차 수
  { const G3 = '시험 newFail 점검';
    ev.emit('selfcheck', { why: G3, ran: ['S1'], sec: 1, fail: 5, newIncidents: 0 }); ev.emit('selfcheck', { why: G3, ran: ['S1'], sec: 1, fail: 3, newIncidents: 1 });
    const r3 = (im.digest(7).selfchecks || []).find(r => r.why === G3) || {};
    chk('집계: 자가진단 newFail 1, failItemsMedian 4, fail 2, n 2', r3.n === 2 && r3.fail === 2 && r3.newFail === 1 && r3.failItemsMedian === 4, JSON.stringify(r3)); }
  // 개선안 20261217160306_SELF: 알림(notice true)은 incidents 에서 빼고 notices 로 셈. 앞 시험이 남긴 상태 기준 전후 차이만 봄
  { const d0 = im.digest(7); const NS = 'R19|awake|TSTN001';
    watch.raise('R19', { notice: true, screen: 'TSTN001', sig: NS, title: '알림 시험', evidence: {} }); watch.raise('R4', { screen: 'TSTN002', sig: 'R4|admit|TSTN002', title: '일반 사건 시험', evidence: {} });
    const d1 = im.digest(7); const n0 = (d0.notices && d0.notices.total) || 0;
    chk('집계: 알림 1건, 일반 사건 1건 → incidents.total +1, notices.total +1, incidents.topRepeats 에 알림 서명 없음, topRepeats 행에 files', d1.incidents.total - d0.incidents.total === 1 && d1.notices && d1.notices.total - n0 === 1 && !d1.incidents.topRepeats.some(r => r.sig === NS) && d1.notices.topRepeats.some(r => r.sig === NS) && d1.incidents.topRepeats.every(r => typeof r.files === 'number'), JSON.stringify({ i0: d0.incidents.total, i1: d1.incidents.total, n0, n1: d1.notices && d1.notices.total })); }
  // 개선안 20261209075233_REVIEW: 안 3건 반영 호출 6번(3, 2, 1번). 되돌림 이력은 기간 안 2줄만 셈. 쓴 기록과 개선안 파일은 끝에 되돌림
  { const evF = ev.file(); const ev0 = fs.readFileSync(evF, 'utf8'); const t = Date.now() - 100000; const pd = path.join(vibeDir, 'orch', 'proposals'); const had = fs.existsSync(pd); fs.mkdirSync(pd, { recursive: true });
    const W1 = '먼저 종료했지만 묶음 끝 게이트에서 새로 어긋남'; const longT = '나'.repeat(150); const pf = [];
    const prop = (id, title, hs) => { const f = path.join(pd, id + '.json'); fs.writeFileSync(f, JSON.stringify({ id, title, status: 'rejected', history: hs.map(h => ({ at: ev.nowLocal(h[0]), by: 'VMO', what: h[1] })) })); pf.push(f); };
    prop('20261201000001_SELF', '가 안', [[t, W1], [t, W1 + ': S2'], [t - 30 * 86400000, W1], [t, '묶음 끝 게이트 통과']]); prop('20261201000002_REVIEW_2', longT, []);
    const call = (i, title, sec, log) => emitAt('claude.end', { ms: t + i, source: 'orch', label: ('개선안 반영 ' + title).slice(0, 140), exit: 0, ms_run: sec * 1000, log });
    const LA = 'x_20261201000001SELF_claude_orch.log', LN = 'x_claude_orch.log';
    call(1, '가 안', 10, LA); call(2, longT, 20, LN); call(3, '가 안', 30, LA); call(4, '다 안', 40, LN); call(5, longT, 50, LN); call(6, '가 안', 60, LA);
    const ar = im.digest(7).applyCost; fs.writeFileSync(evF, ev0); pf.forEach(f => fs.unlinkSync(f)); if (!had) fs.rmdirSync(pd);
    chk('집계: applyCost 호출 6, 고유 안 3, 다시 반영 3번 140초', ar.n === 6 && ar.aiSec === 210 && ar.distinct === 3 && ar.repeatCalls === 3 && ar.repeatSec === 140, JSON.stringify(ar));
    chk('집계: applyCost 묶음 끝 되돌림 기간 안 2줄, 많이 부른 안 2건(로그 이름, 라벨 앞 140자로 id 찾음)', ar.waveReverts === 2 && JSON.stringify(ar.topRepeat) === JSON.stringify([{ id: '20261201000001_SELF', n: 3 }, { id: '20261201000002_REVIEW_2', n: 2 }]), JSON.stringify(ar.topRepeat)); }
  // 개선안 20261130010108_REVIEW: 끝 기록 없는 호출 1건(TSTK001) + run.cut(what claude)로 끊긴 호출 1건(TSTK002) → unfinished 1, unfinishedRows 1행, cutByReload 1. 주인 PID 가 다른 run.cut 항목은 맞추지 않음
  { emitAt('claude.start', { ms: t108 + 1000, pid: 999995, wb: 2, screen: 'TSTK002', source: 'chain', label: '끊긴 호출', childPid: 880003 });
    ev.emit('run.cut', { owner: 999995, runs: [{ what: 'claude', owner: 999996, screen: 'TSTK001', t0: t108 }, { what: 'claude', owner: 999995, screen: 'TSTK002', label: '끊긴 호출', t0: t108 + 1000 }] });
    const c8 = im.digest(7).claude; const rw = c8.unfinishedRows || []; const r0 = rw[0] || {};
    chk('집계: 끝 기록 없는 Claude 호출 목록 1행(화면, 출처, 라벨 80자, pid, childPid, 주인 생존 false)', rw.length === 1 && r0.screen === 'TSTK001' && r0.source === 'chain' && r0.label === openLabel.slice(0, 80) && r0.pid === 999994 && r0.childPid === 880002 && r0.live === false && !!r0.at, JSON.stringify(rw));
    chk('집계: run.cut 으로 끊긴 Claude 호출 = unfinished 에서 빼고 cutByReload 1, started 4, calls 2 그대로', c8.unfinished === 1 && c8.cutByReload === 1 && c8.started === 4 && c8.calls === 2, JSON.stringify({ u: c8.unfinished, cut: c8.cutByReload, s: c8.started, n: c8.calls })); }
  // 개선안 20261209075234_REVIEW: run.cut 기록이 없는 호출. 주인 PID 가 끝났고 시작 뒤 다른 PID 창 로드가 있으면 cutByReload, 주인 PID 가 살아 있거나 뒤 창 로드가 없으면 unfinished. 쓴 기록은 끝에 되돌림
  { const evF = ev.file(); const ev0 = fs.readFileSync(evF, 'utf8'); const actF = path.join(vibeDir, 'orch', 'activations.jsonl'); const act0 = fs.existsSync(actF) ? fs.readFileSync(actF, 'utf8') : null;
    emitAt('claude.start', { ms: t108 - 5000, pid: 999993, screen: 'TSTK003', source: 'orch', label: '주인 끝남', childPid: 880004 });
    emitAt('claude.start', { ms: t108 - 5000, pid: process.pid, screen: 'TSTK004', source: 'orch', label: '주인 살아 있음', childPid: 880005 });
    const act = rows => fs.writeFileSync(actF, rows.map(r => JSON.stringify(r)).join('\n') + '\n'); const scr = c => (c.unfinishedRows || []).map(r => r.screen).sort().join(',');
    act([{ ms: t108 - 9000, pid: 999993 }, { ms: t108 - 2000, kind: 'lock.stopclean' }, { ms: t108 - 1500, pid: 999993 }]); const n9 = im.digest(7).claude;
    chk('집계: 뒤에 다른 PID 창 로드가 없으면 unfinished 그대로 3, cutByReload 1', n9.unfinished === 3 && n9.cutByReload === 1 && scr(n9) === 'TSTK001,TSTK003,TSTK004', JSON.stringify({ u: n9.unfinished, cut: n9.cutByReload, s: scr(n9) }));
    act([{ ms: t108 - 9000, pid: 999993 }, { ms: t108 - 1000, pid: 999992 }]); const c9 = im.digest(7).claude; const k9 = (c9.cutRows || []).find(r => r.screen === 'TSTK003') || {};
    chk('집계: 주인 pid 다음 activation 있음 → cut(cutByReload 2, cutRows by VM 다시 켜짐)', c9.cutByReload === 2 && k9.by === 'VM 다시 켜짐' && k9.pid === 999993 && !scr(c9).includes('TSTK003'), JSON.stringify(c9.cutRows));
    chk('집계: 주인 pid 살아 있음 → unfinished(창 로드보다 늦게 시작한 TSTK001 도 그대로)', c9.unfinished === 2 && scr(c9) === 'TSTK001,TSTK004' && c9.unfinishedRows.find(r => r.screen === 'TSTK004').live === true, JSON.stringify(c9.unfinishedRows));
    fs.writeFileSync(evF, ev0); if (act0 === null) fs.unlinkSync(actF); else fs.writeFileSync(actF, act0); }
  // 개선안 20261120115806_VISION: 끊긴 체인 끝 기록에 실행 단계 수 · chain.start 뒤 chain.end 없는 체인 = 끝 기록 없음
  { const Module = require('module'); const vs = new Proxy({}, { get: (t, k) => { if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) }); if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) }; if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] }; if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s }; return function () { }; } });
    const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
    const wbm = require(path.join(dir, 'workbench')); Module._load = orig;
    const t0 = Date.now() - 60000; const evA = { wb: 7, screen: 'TSTA001', chain: 'abtest', chainLabel: 'CheckList', runId: `TSTA001_${t0}`, job: '' };
    ev.emit('chain.start', Object.assign({ steps: 3, shown: 3 }, evA));
    wbm._liveChains.set(evA.runId, { p, evCh: evA, t0, prog: { runId: evA.runId, screen: 'TSTA001', res: [{ no: 1, name: 'Claude 검토', status: 'OK', code: 0, sec: 10, actor: 'claude', task: '' }], cur: 1, curActor: 'script', curTask: 'S8.checklistRun', steps: 3 } });
    wbm.abortRunningChains('시험: 창 다시 로드');
    const evB = { wb: 8, screen: 'TSTB001', chain: 'notend', chainLabel: 'CheckList', runId: `TSTB001_${t0}`, job: '' };
    ev.emit('chain.start', Object.assign({ steps: 2, shown: 2 }, evB));
    const d4 = im.digest(7); const ca = d4.chains.find(x => x.chain === 'abtest'); const cb = d4.chains.find(x => x.chain === 'notend');
    const endA = fs.readFileSync(ev.file(), 'utf8').split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)).find(e => e.type === 'chain.end' && e.runId === evA.runId);
    chk('abort 끝 기록: Claude 1단계 실행 뒤 끊김 → claudeRan 1 · scriptRan 1(돌던 단계)', endA && endA.aborted === true && endA.claudeRan === 1 && endA.scriptRan === 1 && endA.claudeSkipped === 0, JSON.stringify(endA && { claudeRan: endA.claudeRan, scriptRan: endA.scriptRan, rows: endA.rows }));
    chk('집계: Claude 1단계 실행 뒤 abort 된 체인 → claudeRan 1, 끝 기록 없음 0', ca && ca.n === 1 && ca.claudeRan === 1 && ca.runsWithoutClaude === 0 && ca.noEnd === 0, JSON.stringify(ca));
    chk('집계: chain.start 만 있는 체인 → 끝 기록 없음 1', cb && cb.n === 0 && cb.noEnd === 1 && cb.noEndScreens.join(',') === 'TSTB001' && d4.chainsNoEnd === 1, JSON.stringify(cb) + ' total ' + d4.chainsNoEnd);
    chk('abortCounts: 기록 없는 체인 = 0', JSON.stringify(wbm.abortCounts(null)) === JSON.stringify({ claudeRan: 0, claudeSkipped: 0, scriptRan: 0, rows: [] })); }
  // 중지된 실행은 실패와 따로 센다(개선안 20261120094530_REVIEW): step.end FAIL 2건 중 1건 뒤에 같은 화면 job.item.end cancel → fail 1 · stopped 1
  ev.emit('step.end', { task: 'S8.stopTest', name: 'CheckList', actor: 'script', status: 'FAIL', ms_run: 1000, screen: 'TSTS001' });
  ev.emit('chain.end', { chain: 'stoptest', chainLabel: 'CheckList', ok: false, ms_run: 1000, screen: 'TSTS001' });
  ev.emit('proc.end', { label: 'stoptest proc', exit: 1, ms_run: 1000, server: false, stopped: false, screen: 'TSTS001' });
  ev.emit('job.item.end', { screen: 'TSTS001', status: 'cancel', ms_run: 1000 });
  ev.emit('step.end', { task: 'S8.stopTest', name: 'CheckList', actor: 'script', status: 'FAIL', ms_run: 1000, screen: 'TSTS002' });
  ev.emit('chain.end', { chain: 'stoptest', chainLabel: 'CheckList', ok: false, ms_run: 1000, screen: 'TSTS002' });
  ev.emit('proc.end', { label: 'stoptest proc', exit: 1, ms_run: 1000, server: false, stopped: false, screen: 'TSTS002' });
  ev.emit('job.item.end', { screen: 'TSTS002', status: 'fail', ms_run: 1000 });
  ev.emit('proc.end', { label: 'stoptest proc', exit: 1, ms_run: 1000, server: false, stopped: true, screen: 'TSTS003' });
  // 개선안 20261125123144_REVIEW_2: 단계 끝 CANCEL · stopped true = 중지(stoppedBy) · stopped false(AI 사용 불가) = cancel · 둘 다 중앙값에서 뺌
  ev.emit('step.end', { task: 'S8.cancelTest', actor: 'script', status: 'OK', ms_run: 1000, screen: 'TSTC001' });
  ev.emit('step.end', { task: 'S8.cancelTest', actor: 'script', status: 'CANCEL', stopped: true, note: '취소 사유: 사용자 중지', ms_run: 9000000, screen: 'TSTC002' });
  ev.emit('step.end', { task: 'S8.cancelTest', actor: 'script', status: 'CANCEL', stopped: false, note: 'AI 사용 불가', ms_run: 5000000, screen: 'TSTC003' });
  { const d3 = im.digest(7); const s3 = d3.steps.find(x => x.key === 'S8.stopTest'); const c3 = d3.chains.find(x => x.chain === 'stoptest'); const p3 = d3.procFails.find(x => x.label === 'stoptest proc'); const s8 = d3.steps.find(x => x.key === 'S8.checklistRun');
    chk('집계: 중지 따로 셈(단계 fail 1 · stopped 1)', s3 && s3.n === 2 && s3.fail === 1 && s3.stopped === 1, JSON.stringify(s3));
    chk('집계: 중지 따로 셈(체인 ok 0 · stopped 1 · 프로세스 fail 1 · stopped 2)', c3 && c3.n === 2 && c3.ok === 0 && c3.stopped === 1 && p3 && p3.n === 3 && p3.fail === 1 && p3.stopped === 2 && p3.exits[1] === 1, JSON.stringify(c3) + JSON.stringify(p3));
    chk('집계: 화면 없는 기존 실패는 그대로 fail', s8 && s8.fail === 1 && s8.stopped === 0, JSON.stringify(s8));
    const sc4 = d3.steps.find(x => x.key === 'S8.cancelTest');
    chk('집계: CANCEL stopped true = stopped 1, stoppedBy 1, fail 0', sc4 && sc4.n === 3 && sc4.stopped === 1 && Object.values(sc4.stoppedBy).reduce((a, b) => a + b, 0) === 1 && sc4.fail === 0, JSON.stringify(sc4));
    chk('집계: 중지 원인 other 경로 기록(개선안 20261126214605_REVIEW) = stoppedOther 길이 = stoppedBy.other, 경로 표시만 있음', sc4 && Array.isArray(sc4.stoppedOther) && sc4.stoppedOther.length === sc4.stoppedBy.other && sc4.stoppedOther.length === 1 && sc4.stoppedOther[0].path === '표시만 있음' && sc4.stoppedOther[0].screen === 'TSTC002' && Array.isArray(sc4.stoppedNoBy), JSON.stringify(sc4 && { o: sc4.stoppedOther, b: sc4.stoppedBy }));
    chk('집계: CANCEL stopped false = cancel 1, 취소 소요는 중앙값과 p90 에서 빠짐(1초), cancelSec 14000', sc4 && sc4.cancel === 1 && sc4.medianSec === 1 && sc4.p90Sec === 1 && sc4.cancelSec === 14000, JSON.stringify(sc4)); }
  // 개선안 20261128230404_REVIEW: 체인 실패 표본(chain.end ok false 1건, 중지 기록 없음) → fail 1, failRows 1행(runId, screen, failNo, 실패 단계 task, why 앞 120자)
  { const why = '[FAIL] 엔진 변경 게이트 실패 — 검증 도구를 고친 뒤 다시 실행\nKeyError: \'order\'' + 'x'.repeat(200);
    ev.emit('step.end', { task: 'S8.failTest', actor: 'script', status: 'FAIL', ms_run: 1000, screen: 'TSTF001', runId: 'TSTF001_1', why });
    ev.emit('chain.end', { chain: 'failtest', chainLabel: 'CheckList', ok: false, failNo: 1, ms_run: 1000, screen: 'TSTF001', runId: 'TSTF001_1', stopped: false, rows: [{ no: 1, task: 'S8.failTest', actor: 'script', status: 'FAIL', exit: 3 }, { no: 2, task: 'S8.engineGate', actor: 'script', status: 'NOT_RUN' }] });
    const cf = im.digest(7).chains.find(x => x.chain === 'failtest'); const fr = cf && cf.failRows && cf.failRows[0];
    chk('집계: 체인 실패 표본 = fail 1, stopped 0, failRows 1행(runId, screen, failNo, task, why 120자)', cf && cf.n === 1 && cf.ok === 0 && cf.fail === 1 && cf.stopped === 0 && cf.failRows.length === 1 && fr.runId === 'TSTF001_1' && fr.screen === 'TSTF001' && fr.failNo === 1 && fr.task === 'S8.failTest' && fr.why.length === 120 && fr.why.startsWith('[FAIL] 엔진 변경 게이트 실패') && !/\n/.test(fr.why), JSON.stringify(cf)); }
  // 개선안 20261201065648_REVIEW: 단계 소요에서 AI 자리 대기를 뺀 netMedianSec, waitSec. ms_wait 없는 옛 기록 = 같은 wb, [n/m] 뗀 label = 단계 이름인 claude.wait 합. 소요 표본 없는 단계 medianSec null
  { ev.emit('step.end', { task: 'S8.waitNew', name: 'DMF0006 분석 내용 작성', actor: 'claude', status: 'OK', ms_run: 1185764, ms_wait: 442981, wb: 91, screen: 'TSTW001' });
    ev.emit('claude.wait', { wb: 92, label: '[1/3] 옛 대기 단계', ms_wait: 30000, reason: 'gate' });
    ev.emit('claude.wait', { wb: 93, label: '[1/3] 옛 대기 단계', ms_wait: 50000, reason: 'gate' });
    ev.emit('claude.wait', { wb: 92, label: '수선 1/3', ms_wait: 7000 });
    ev.emit('step.end', { task: 'S8.waitOld', name: '옛 대기 단계', actor: 'claude', status: 'OK', ms_run: 100000, wb: 92, screen: 'TSTW002' });
    ev.emit('step.end', { task: 'S8.allStop', actor: 'script', status: 'CANCEL', stopped: true, ms_run: 5000, screen: 'TSTW003' });
    const dw = im.digest(7); const wn = dw.steps.find(x => x.key === 'S8.waitNew'); const wo = dw.steps.find(x => x.key === 'S8.waitOld'); const ws = dw.steps.find(x => x.key === 'S8.allStop');
    chk('집계: ms_run 1185764, ms_wait 442981 → netMedianSec 742.8, waitSec 443, medianSec 1185.8', wn && wn.netMedianSec === 742.8 && wn.waitSec === 443 && wn.medianSec === 1185.8, JSON.stringify(wn));
    chk('집계: ms_wait 없는 옛 기록 = 같은 wb, 같은 단계 이름 claude.wait 30초만 뺌(다른 wb 50초, 수선 라벨 7초 제외) → waitSec 30, netMedianSec 70', wo && wo.waitSec === 30 && wo.netMedianSec === 70 && wo.medianSec === 100, JSON.stringify(wo));
    chk('집계: 전부 중지인 단계 = medianSec, p90Sec, netMedianSec null', ws && ws.medianSec === null && ws.p90Sec === null && ws.netMedianSec === null && ws.stopped === 1, JSON.stringify(ws));
    const cw = (dw.claude.waits || []).find(x => x.reason === 'gate' && x.step === '옛 대기 단계'); const cb2 = (dw.claude.waits || []).find(x => x.reason === 'busy' && x.step === '수선 1/3');
    chk('집계: claude.waits = reason, 단계 이름별 n 2, 합 80, 중앙값 40, 최대 50 · reason 없는 대기 = busy', cw && cw.n === 2 && cw.sec === 80 && cw.medianSec === 40 && cw.maxSec === 50 && cb2 && cb2.n === 1 && typeof dw.claude.waitedSec === 'number', JSON.stringify(dw.claude.waits));
    // 개선안 20261204193045_REVIEW: queuedAtStart 가 있는 기록만 queuedMedian 에 셈
    for (const q of [0, 2, 3]) ev.emit('claude.wait', { wb: 94, label: '[2/3] 줄 선 단계', ms_wait: 2000, reason: 'gate', limit: 2, activeAtStart: 2, queuedAtStart: q });
    ev.emit('claude.wait', { wb: 94, label: '[2/3] 줄 선 단계', ms_wait: 2000, reason: 'gate' });
    const cq = (im.digest(7).claude.waits || []).find(x => x.reason === 'gate' && x.step === '줄 선 단계');
    chk('집계: 앞에 선 대기 수 0, 2, 3 + 값 없는 옛 기록 1건 → n 4, queuedMedian 2 · 옛 기록만 있는 단계 = null', cq && cq.n === 4 && cq.queuedMedian === 2 && cw.queuedMedian === null, JSON.stringify({ cq, cw })); }
  // 개선안 20261128230406_REVIEW: 같은 job user.stop 4줄 21초 안(by 사용자) → stopActions 1건, screens 4, 중지로 센 단계 소요 합 = cancelSec. 다른 job 중지 1줄 = 따로 1건
  { const t0 = Date.now() - 120000; const scr = ['TSTU001', 'TSTU002', 'TSTU003', 'TSTU004']; const off = [0, 12000, 17000, 21000];
    scr.forEach((s, i) => emitAt('user.stop', { ms: t0 + off[i], wb: `JTST_STOP:${s}`, screen: s, job: 'JTST_STOP', runId: `${s}_1`, by: '사용자', why: 'Workbench 창에서 중지' }));
    emitAt('user.stop', { ms: t0 + 5000, wb: 'JTST_OTHER:TSTU009', screen: 'TSTU009', job: 'JTST_OTHER', runId: 'TSTU009_1', by: '사용자', why: 'Workbench 창에서 중지' });
    emitAt('step.end', { ms: t0 + 1000, task: 'S8.stopActTest', actor: 'script', status: 'CANCEL', stopped: true, ms_run: 100000, screen: 'TSTU001', runId: 'TSTU001_1' });
    emitAt('step.end', { ms: t0 + 13000, task: 'S8.stopActTest', actor: 'script', status: 'FAIL', ms_run: 50000, screen: 'TSTU002', runId: 'TSTU002_1' });
    const sa = im.digest(7).stopActions || []; const a1 = sa.filter(x => x.job === 'JTST_STOP'); const a2 = sa.filter(x => x.job === 'JTST_OTHER');
    chk('집계: 같은 job 중지 4줄 21초 안 → stopActions 1건, screens 4, stops 4, cancelSec 150 · 다른 job 1건 따로', a1.length === 1 && a1[0].screens.length === 4 && a1[0].screens.join(',') === scr.join(',') && a1[0].stops === 4 && a1[0].by === '사용자' && a1[0].why === 'Workbench 창에서 중지' && a1[0].cancelSec === 150 && a2.length === 1 && a2[0].stops === 1 && a2[0].cancelSec === 0, JSON.stringify(sa.filter(x => /^JTST_/.test(x.job)))); }
  // 개선안 20261130010106_REVIEW: claude.result costUsd 는 세션 누적값 → 세션별 증가분만 더함. 값이 줄면 0 을 더하고 새 기준. 창 앞 마지막 값이 첫 기준(옮겨 둔 events_*.jsonl 포함)
  { const DAY = 86400000; const step = fn => { const a = im.digest(7).claude; fn(); const b = im.digest(7).claude; return { usd: Math.round((b.costUsd - a.costUsd) * 1000) / 1000, n: b.costCounted - a.costCounted, sess: (b.costSessions || 0) - (a.costSessions || 0), all: b.costSessions }; };
    const res = (session, costUsd, ms) => (ms ? emitAt : ev.emit)('claude.result', Object.assign({ session, isError: false, turns: 1, costUsd }, ms ? { ms } : {}));
    const t0 = Date.now() - 600000;
    const r1 = step(() => { for (let i = 0; i < 3; i++) res('sess-same', 58.4618406, t0 + i * 1000); });
    chk('비용: 같은 세션 같은 값 3줄 → 58.462 한 번, costCounted 3, costSessions 1', r1.usd === 58.462 && r1.n === 3 && r1.sess === 1 && r1.all === 1, JSON.stringify(r1));
    const r2 = step(() => { [1.237, 0, 0.313].forEach((v, i) => res('sess-down', v, t0 + i * 1000)); });
    chk('비용: 값이 줄어드는 1.237 → 0 → 0.313 = 1.55, costSessions 1', r2.usd === 1.55 && r2.n === 3 && r2.sess === 1, JSON.stringify(r2));
    const r3 = step(() => { res('sess-x', 10, t0); res('sess-y', 4, t0 + 1000); res('sess-x', 12, t0 + 2000); res('sess-y', 5, t0 + 3000); });
    chk('비용: 두 세션이 섞여도 세션별 증가분(12 + 5 = 17), costSessions 2', r3.usd === 17 && r3.n === 4 && r3.sess === 2, JSON.stringify(r3));
    const r4 = step(() => { res('sess-old', 40, Date.now() - 9 * DAY); res('sess-old', 50, Date.now() - 8 * DAY); res('sess-old', 53, t0); });
    chk('비용: 집계 창 앞 마지막 값 50 이 첫 기준 → 53 은 3, costCounted 1', r4.usd === 3 && r4.n === 1 && r4.sess === 1, JSON.stringify(r4));
    const r5 = step(() => { const of = path.join(vibeDir, 'orch', 'events_20260101_000000.jsonl'); const oms = Date.now() - 10 * DAY; fs.writeFileSync(of, JSON.stringify({ ms: oms, type: 'claude.result', session: 'sess-rot', costUsd: 20 }) + '\n'); fs.utimesSync(of, new Date(oms), new Date(oms)); res('sess-rot', 21.5, t0); });
    chk('비용: 옮겨 둔 사건 파일(수정 시각이 창 앞)의 마지막 값 20 이 첫 기준 → 21.5 는 1.5', r5.usd === 1.5 && r5.n === 1 && r5.sess === 1, JSON.stringify(r5));
    const r6 = step(() => { res('', 2, t0); res('', 2, t0 + 1000); });
    chk('비용: 세션 이름 없는 줄은 종전대로 값을 더함(세션 수에 안 셈)', r6.usd === 4 && r6.n === 2 && r6.sess === 0, JSON.stringify(r6)); }
  chk('분석 예정 판단(이력 없음 = 예정)', im.reviewDue() === true);
  // 개선안 20261122000421_SELF: verify 작성 규칙 공용 상수(VERIFY_RULE)가 지시문 5종에 들어가고, 반영 지시에 '편집 전에' 반영 전 값 재기가 들어감
  const prompts = []; const origRun = agent.runClaude; agent.runClaude = (pr, o) => { prompts.push({ label: (o && o.label) || '', pr: String(pr) }); return origRun(pr, o); };
  const VR = im.VERIFY_RULE;
  chk('VERIFY_RULE: 반영 전 값 → 반영 뒤 기대 · 대상 밖 절대값 금지 문구', typeof VR === 'string' && VR.includes('반영 전 N → 반영 뒤 기대 M') && VR.includes('대상 밖 파일 상태에 걸린 절대값을 적지 않는다') && VR.includes('targets 변경으로만 달라지는 값'), VR);
  chk('VERIFY_RULE: 자체 시험은 사용법 형식', VR.includes('사용법 문구에 적힌 형식') && VR.includes('verify_query.py 는 하위 명령 selftest'), VR);
  { const sc = require(path.join(dir, 'orch-selfcheck')); const vi = require(path.join(dir, 'orch-vision')); const la = require(path.join(dir, 'orch-ladder'));
    // 재현: 232523_SELF(대상 tools/Docs/doc_style.py, 검증이 대상 밖 tabview.js 위반 0건에 걸려 실패)의 입력으로 자가진단 지시문을 만든다
    W('.vibe/orch/selfcheck/diag_in.json', JSON.stringify({ failed: [{ id: '20261119232523_SELF', targets: ['tools/Docs/doc_style.py'], evidence: 'tools/Docs/doc_style.py:96 _STR 정규식이 주석과 정규식 리터럴을 가리지 않음', before_after: '.js 는 // 주석, /* */ 주석, 정규식 리터럴을 건너뛴 뒤 문자열만 뽑음' }] }));
    const dp = sc.diagPrompt({ proposalMaxPerDiag: 5 }, '.vibe/orch/selfcheck/diag_in.json');
    chk('자가진단 지시문에 VERIFY_RULE(재현 232523_SELF 입력)', dp.includes(VR) && dp.includes('대상 밖 파일 상태에 걸린 절대값을 적지 않는다') && dp.includes('.vibe/orch/selfcheck/diag_in.json'));
    chk('반영 실패 진단 지시문에 VERIFY_RULE', sc.repairPrompt('.vibe/orch/selfcheck/repair_x.json').includes(VR));
    // 개선안 20261216170404_SELF: 생성물(index.csv) 기대값은 반영 직전 N → N-K 상대값
    chk('자가진단, 반영 실패 진단 지시문에 생성물 상대 기대값 규칙', typeof sc.GEN_VERIFY_RULE === 'string' && sc.GEN_VERIFY_RULE.includes('N → 반영 뒤 N-K') && sc.GEN_VERIFY_RULE.includes('index.csv') && dp.includes(sc.GEN_VERIFY_RULE) && sc.repairPrompt('.vibe/orch/selfcheck/repair_x.json').includes(sc.GEN_VERIFY_RULE));
    vi.init({ paths: () => p, noTimer: true, memDir: path.join(root, 'mem'), planFile: path.join(root, 'plan.md'), vmDir: path.join(root, 'tools', 'VibeManager') });
    let vp = ''; try { vp = vi.buildPrompt({ visionMaxPerRun: 3 }); } catch (e) { vp = `ERR ${e.message}`; }
    chk('Overall Review 지시문에 VERIFY_RULE', vp.includes(VR), vp.slice(0, 80));
    chk('L3 진단 지시문에 VERIFY_RULE', la.structPrompt({ key: 'L3|applyfail|doc_style.py', runs: [] }).includes(VR));
    // 개선안 20261217121958_SELF: 개선안을 만드는 지시문 5곳에 doneProbe 문구([반영 확인 줄])와 형식 칸
    { const T = '[반영 확인 줄]'; const ag = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8'); const am = /const DONE_PROBE_NOTE = '([^']+)'/.exec(ag);
      chk('doneProbe: orch-ladder DONE_PROBE_NOTE = orch-agent.js 문구', typeof la.DONE_PROBE_NOTE === 'string' && la.DONE_PROBE_NOTE.startsWith(T) && (!am || am[1] === la.DONE_PROBE_NOTE), la.DONE_PROBE_NOTE);
      let cp = ''; try { cp = require(path.join(dir, 'orch-consult')).buildPrompt({ consultMaxPerRun: 3 }, [], ''); } catch (e) { cp = `ERR ${e.message}`; }
      const five = { selfcheck: dp, vision: vp, ladderL3: la.structPrompt({ key: 'L3|applyfail|doc_style.py', runs: [] }), ladderL4: la.conceptPrompt({ key: 'L4|struct|x.js', runs: [] }), consult: cp };
      const bad = Object.keys(five).filter(k => !(five[k].includes(T) && five[k].includes('"doneProbe"')));
      chk('doneProbe: 자가진단, 큰 그림 점검, 사다리 L3, L4, 컨설팅 지시문에 문구와 형식 칸', bad.length === 0, bad.join(',') + ' ' + cp.slice(0, 80));
      const md = fs.readFileSync(path.join(dir, '..', '..', '.claude', 'agents', 'vm-orchestra.md'), 'utf8');
      chk('doneProbe: vm-orchestra.md 결과 JSON 형식에 문구와 칸', !fs.existsSync(path.join(dir, '..', '..', '.claude', 'agents', 'vm-orchestra.md')) || (md.includes(T) && md.includes('"doneProbe"'))); } }
  // 개선안 20261122130655_REVIEW: 집계 code = 창 로드 시각 · 설치본보다 오래된 파일 · 창 로드 대기 반영 건수
  { const d0 = im.digest(7); chk('집계 code: 창 로드 기록 없음 → staleFiles 0 · waitingReload 0', d0.code && d0.code.loadedAt === '' && d0.code.staleFiles.length === 0 && d0.code.waitingReload === 0, JSON.stringify(d0.code));
    const ext = path.join(root, 'ext_vm'); const loadMs = Date.now() - 60000; W('ext_vm/old.js', 'x\n'); fs.utimesSync(path.join(ext, 'old.js'), new Date(loadMs - 60000), new Date(loadMs - 60000)); W('ext_vm/new.js', 'y\n'); W('ext_vm/note.md', 'z\n');
    W('.vibe/orch/activations.jsonl', JSON.stringify({ at: 'x', kind: 'lock.stopclean', info: true }) + '\n' + JSON.stringify({ at: 'x', ms: loadMs, pid: 424242, version: 't', extDir: ext }) + '\n');
    const pf = path.join(vibeDir, 'orch', 'proposals', 'T_RELOAD.json'); fs.mkdirSync(path.dirname(pf), { recursive: true });
    fs.writeFileSync(pf, JSON.stringify({ id: 'T_RELOAD', status: 'applied', needsReload: true, appliedMs: Date.now(), title: '창 로드 대기 시험', history: [] }));
    const d5 = im.digest(7); const dj = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'digest.json'), 'utf8'));
    chk('집계 code: 수정 시각이 로드 뒤인 .js 1개 · 창 로드 대기 1건 · digest.json 에 code', d5.code.staleFiles.length === 1 && d5.code.staleFiles[0].file === 'new.js' && d5.code.waitingReload === 1 && d5.code.loadedPid === 424242 && !!d5.code.loadedAt && dj.code && dj.code.staleFiles.length === 1, JSON.stringify(d5.code));
    fs.unlinkSync(pf); } // 아래 분석 시험의 개선안 수(1건)에 섞이지 않게 지움. activations·ext_vm 은 남겨 분석 지시문 첫 줄을 본다
  // 개선안 20261123000946_VISION: 반영 완료(appliedMs)와 효력 시작(effectiveMs) 분리. 재현 = 20261122000421_SELF(needsReload, appliedMs 11-22 00:21:04) · activations 마지막 창 로드 11-21 01:59:17
  { const af = path.join(vibeDir, 'orch', 'activations.jsonl'); const keepAct = fs.readFileSync(af, 'utf8');
    const AP = Date.parse('2026-11-22T00:21:04+09:00'), LD = Date.parse('2026-11-21T01:59:17+09:00');
    fs.writeFileSync(af, JSON.stringify({ at: '2026-11-21T01:59:17+09:00', ms: LD, pid: 1 }) + '\n' + JSON.stringify({ at: 'x', ms: AP + 1000, kind: 'lock.stopclean' }) + '\n');
    const pf = path.join(vibeDir, 'orch', 'proposals', '20261122000421_SELF.json');
    fs.writeFileSync(pf, JSON.stringify({ id: '20261122000421_SELF', status: 'applied', needsReload: true, appliedMs: AP, title: 'verify 작성 규칙 공용화', history: [{ at: '2026-11-22T00:21:04+09:00', by: 'VMO', what: '반영 완료 · 검증 통과.' }] }));
    const p0 = im.get('20261122000421_SELF'); const n0 = im.markEffective(); const p1 = im.get('20261122000421_SELF'); const w0 = im.reloadWait();
    chk('효력 (1) needsReload 안, 반영 뒤 창 로드 없음(kind 줄 제외) → effectiveMs 없음 · 효력 전 null · 로드 대기 1건', im.effectiveMsOf(p0) === null && n0 === 0 && p1.effectiveMs === undefined && w0.n === 1 && w0.ids[0] === '20261122000421_SELF' && /^2026-11-22T00:21/.test(w0.oldestAt) && im.codeInfo().waitingReload === 1, JSON.stringify({ eff: im.effectiveMsOf(p0), n0, w0 }));
    // 개선안 20261210040501_SELF: 창 로드 기록과 사건 기록을 날짜 파일까지 함께 읽음
    { const od = path.join(vibeDir, 'orch'); const n = new Date(); const y = n.getFullYear() * 10000 + (n.getMonth() + 1) * 100 + n.getDate(); const fs3 = [path.join(od, 'activations_' + y + '.jsonl'), path.join(od, 'activations_20200101.jsonl'), path.join(od, 'events_' + y + '.jsonl')]; const ms = Date.now();
      const c0 = im.digest(7).claude.costCounted; const l0 = im.loadTimes().length;
      fs.writeFileSync(fs3[0], JSON.stringify({ at: 'd', ms, pid: 77 }) + '\n'); fs.writeFileSync(fs3[1], JSON.stringify({ at: 'o', ms: 1577800000000, pid: 78 }) + '\n'); fs.writeFileSync(fs3[2], JSON.stringify({ ms: ms - 1000, type: 'claude.result', session: 'sess-dayfile', costUsd: 1 }) + '\n');
      const l1 = im.loadTimes(); const ci = im.codeInfo(); const c1 = im.digest(7).claude.costCounted; for (const f of fs3) fs.unlinkSync(f);
      chk('원장 날짜 파일: 창 로드 시각에 오늘 파일 더함, 2020년 파일 뺌, codeInfo 도 같은 기록', l1.length === l0 + 1 && l1[l1.length - 1] === ms && ci.loadedPid === 77, JSON.stringify({ l0, l1, pid: ci.loadedPid }));
      chk('원장 날짜 파일: events_<yyyymmdd>.jsonl 도 집계에 듦', c1 === c0 + 1, c0 + ' → ' + c1); }
    chk('효력: needsReload 아닌 안 = appliedMs 가 효력 시각', im.effectiveMsOf({ status: 'applied', appliedMs: AP }) === AP);
    const L2 = AP + 3600000; fs.appendFileSync(af, JSON.stringify({ at: 'y', ms: L2, pid: 2 }) + '\n');
    const n1 = im.markEffective(); const p2 = im.get('20261122000421_SELF');
    chk('효력: 반영 뒤 창 로드가 생기면 effectiveMs = 그 로드 시각 · 기록 1줄 · 로드 대기 0건', n1 === 1 && p2.effectiveMs === L2 && im.effectiveMsOf(p2) === L2 && p2.history.some(h => /^효력 시작/.test(h.what)) && im.reloadWait().n === 0 && im.markEffective() === 0, JSON.stringify({ n1, eff: p2.effectiveMs }));
    p2.appliedMs = L2 + 1000; fs.writeFileSync(pf, JSON.stringify(p2));
    chk('효력: 다시 반영(appliedMs 가 effectiveMs 뒤) = 옛 effectiveMs 버림 → 효력 전', im.effectiveMsOf(im.get('20261122000421_SELF')) === null);
    fs.unlinkSync(pf); fs.writeFileSync(af, keepAct); }
  // 분석 → 개선안 등록(근거 없는 안 제외) · 읽기 전용 호출
  setMode('review'); const rv = await im.review(true);
  let ps = im.list();
  chk('분석 → 개선안 1건 등록(근거 없는 안 제외)', rv.ok && rv.added === 1 && ps.length === 1 && ps[0].status === 'pending', JSON.stringify(rv));
  chk('분석은 읽기 전용 권한으로 호출', calls().slice(-1)[0] === 'review|readonly', calls().join(','));
  chk('상시 분석 지시문에 VERIFY_RULE', prompts.some(x => x.label === '상시 분석' && x.pr.includes(VR)), prompts.map(x => x.label).join(','));
  { const rp = prompts.find(x => x.label === '상시 분석'); const first = rp ? rp.pr.split('\n')[0] : '';
    chk('상시 분석 지시문 첫 줄 = 집계 코드가 설치본보다 오래됨: 파일 1개, 창 로드 대기 반영 0건', first.startsWith('집계 코드가 설치본보다 오래됨: 파일 1개, 창 로드 대기 반영 0건') && first.includes('new.js'), first.slice(0, 120)); }
  chk('분석 뒤 다음 분석은 예정 아님 · 알림 1회', im.reviewDue() === false && notes.length === 1, notes.join('|'));
  chk('창 연 뒤 첫 상시 분석 확인(R254): 주기 전이면 돌지 않음 · init 이 firstReview 예약', im._firstReview() === false && /firstTimer = setTimeout\(firstReview/.test(fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8')));
  const rv2 = await im.review(true); chk('같은 안 다시 올리지 않음', rv2.added === 0 && rv2.dups === 1 && im.list().length === 1);
  const id = ps[0].id;
  chk('승인 전에는 대상 파일 그대로', R('tools/E2E/e2e.config.json').includes('120'));
  // 승인 → 반영 → 검증 실패 → 대상 파일 복원
  setMode('apply-bad'); const a1 = await im.approve(id, '사용자');
  chk('검증 실패 → 반영 실패 · 대상 파일 복원', a1.ok === false && im.get(id).status === 'apply-failed' && R('tools/E2E/e2e.config.json').includes('120'), im.get(id).history.slice(-1)[0].what.slice(0, 160));
  // 다시 승인 → 반영 완료
  setMode('apply-ok'); const a2 = await im.approve(id, '사용자');
  chk('승인 → 반영 완료 · 검증 통과', a2.ok === true && im.get(id).status === 'applied' && R('tools/E2E/e2e.config.json').includes('60'), im.get(id).history.slice(-1)[0].what.slice(0, 160));
  chk('반영은 수정 권한으로 호출', calls().slice(-1)[0] === 'apply-ok|edit');
  chk('반영 지시문에 편집 전 verify 실행(반영 전 값)', prompts.filter(x => /^개선안 반영/.test(x.label)).length === 2 && prompts.filter(x => /^개선안 반영/.test(x.label)).every(x => x.pr.includes('편집 전에') && x.pr.includes(im.VERIFY_PRE)));
  agent.runClaude = origRun;
  const a3 = await im.approve(id, '사용자'); chk('반영 완료 건은 다시 승인 불가', a3.ok === false);
  // 되돌리기
  const rb = im.revert(id, '사용자'); chk('되돌리기 → 대상 파일 복원 · 승인 대기로', rb.ok && R('tools/E2E/e2e.config.json').includes('120') && im.get(id).status === 'pending', JSON.stringify(rb.done));
  // 2026-11-23 사용자 지적 'FIX항목을 승인해도 반영이 안 됨': 에이전트가 다른 조치 중일 때 사람 승인은 버리지 않고 대기 → 비면 자동 반영
  { let release; const hold = agent.withLock('시험 잠금', () => new Promise(r => { release = r; })); await sleep(20);
    const nCalls = calls().length;
    const auB = await im.approve(id, 'VMO 자동(게이트 통과 조건)'); chk('바쁠 때 VMO 자동 승인 = 대기 표시 없이 busy', auB.why === 'busy' && !auB.queued && !im.get(id).approvedWait && im.get(id).status === 'pending');
    const q1 = await im.approve(id, '사용자'); const q2 = await im.approve(id, '사용자'); const pq = im.get(id);
    chk('바쁠 때 사람 승인 = 승인 접수(approvedWait) · 승인 대기 상태 · 다시 승인해도 기록 1번', q1.queued === true && q2.queued === true && pq.status === 'pending' && pq.approvedWait && pq.approvedWait.by === '사용자' && pq.history.filter(h => /승인 접수/.test(h.what)).length === 1, JSON.stringify(pq.history.slice(-3)));
    chk('바쁠 때 Claude 호출 없음', calls().length === nCalls);
    chk('바쁠 때 대기 승인 반영 안 함', (await im.pumpApprovals()) === '' && im.get(id).status === 'pending');
    // 개선안 20261201193936_SELF: 같은 사유로 건너뛸 때 nextMs 가 지났으면 nextMs 만 다시 적음(tries, why, 이력 그대로). 지나지 않았으면 저장 안 함
    // 개선안 20261201095103_SELF: 간격 60초 → 10분(저장 10분에 1회 이하)
    { im._noteSkipped({ id }, '시험 사유'); const s0 = im.get(id); const w0 = s0.approvedWait; const h0 = s0.history.length;
      s0.approvedWait.nextMs = Date.now() - 1000; im.save(s0); const t1 = Date.now(); im._noteSkipped({ id }, '시험 사유'); const s1 = im.get(id); const w1 = s1.approvedWait;
      chk('같은 사유 + nextMs 지남 = nextMs 만 다시 적음(10분 뒤) · tries, why, 승인 시각, 이력 그대로', w1.why === '시험 사유' && w1.tries === w0.tries && w1.ms === w0.ms && w1.nextMs >= t1 + 600000 && w1.nextMs <= Date.now() + 600000 && s1.history.length === h0, JSON.stringify({ w0, w1 }));
      const n1 = w1.nextMs; im._noteSkipped({ id }, '시험 사유'); const w2 = im.get(id).approvedWait;
      chk('같은 사유 + nextMs 안 지남 = 그대로(저장 안 함)', w2.nextMs === n1 && w2.tries === w0.tries, JSON.stringify(w2));
      // 개선안 20261201095103_SELF: 에이전트 바쁨 때도 지난 nextMs 만 10분 뒤로 다시 적음. 안 지났으면 그대로
      const s3 = im.get(id); s3.approvedWait.nextMs = Date.now() - 1000; im.save(s3); const h3 = s3.history.length; const t3 = Date.now();
      const r3 = await im.pumpApprovals(); const s4 = im.get(id); const w4 = s4.approvedWait;
      chk('바쁠 때 nextMs 지남 = nextMs 만 10분 뒤로 · why, tries, 이력 그대로 · 반영 안 함', r3 === '' && s4.status === 'pending' && w4.nextMs >= t3 + 600000 && w4.why === '시험 사유' && w4.tries === w0.tries && s4.history.length === h3, JSON.stringify(w4));
      // 개선안 20261210174431_INC: 남은 시간이 30초 이하이면 지나기 전에 미리 다시 적음. 60초 남으면 그대로
      for (const [how, go] of [['같은 사유', async () => im._noteSkipped({ id }, '시험 사유')], ['에이전트 바쁨', () => im.pumpApprovals()]]) for (const [left, again] of [[20000, true], [60000, false]]) {
        const s5 = im.get(id); const n5 = Date.now() + left; s5.approvedWait.nextMs = n5; im.save(s5); const t5 = Date.now(); await go(); const w5 = im.get(id).approvedWait;
        chk(`${how}, ${left / 1000}초 남음 = ${again ? '미리 10분 뒤로 다시 적음' : '그대로'}`, (again ? w5.nextMs >= t5 + 600000 : w5.nextMs === n5) && w5.tries === w0.tries, JSON.stringify(w5)); }
      { const s6 = im.get(id); s6.approvedWait.nextMs = w4.nextMs; im.save(s6); }
      const n4 = w4.nextMs; await im.pumpApprovals();
      chk('바쁠 때 nextMs 안 지남 = 그대로', im.get(id).approvedWait.nextMs === n4); }
    release(); await hold; setMode('apply-ok');
    const pid = await im.pumpApprovals(); const pa = im.get(id);
    chk('에이전트가 비면 대기 승인 자동 반영 · approvedWait 지움', pid === id && pa.status === 'applied' && !pa.approvedWait && R('tools/E2E/e2e.config.json').includes('60') && pa.history.some(h => /대기한 승인으로 반영 시작/.test(h.what)), JSON.stringify(pa.history.slice(-3).map(h => h.what.slice(0, 60))));
    im.revert(id, '사용자'); }
  // 2026-11-23 개선안 20261123145412_VISION: 반영은 에이전트 자리를 먼저 잡고 진행 · 반영 중 다른 일은 busy · 끝나면 자리를 놓음
  { const run0 = agent.runClaude; let seen = null; agent.runClaude = async (p, o) => { const other = await agent.withLock('다른 일', async () => 'ran'); seen = { busy: agent.status().busy, cur: agent.status().current, other }; return run0(p, o); };
    setMode('apply-ok'); const ra = await im.approve(id, '사용자'); agent.runClaude = run0;
    chk('반영은 자리를 잡은 채 진행: 반영 중 다른 일 = busy · 끝나면 자리 놓음', ra.ok === true && seen && seen.busy === true && seen.cur === `prop_${id}` && seen.other && seen.other.busy === true && agent.status().busy === false, JSON.stringify([ra, seen]));
    im.revert(id, '사용자'); }
  // 개선안 20261204071809_SELF: 승인 안을 반영하는 중(pumping)에 온 두 번째 차례도 다른 대기 안의 지난 nextMs 를 10분 뒤로 다시 적음
  { const run0 = agent.runClaude; const wid = 'T_PUMPWAIT'; const wf = path.join(vibeDir, 'orch', 'proposals', `${wid}.json`); let seen = null;
    agent.runClaude = async (p, o) => {
      fs.writeFileSync(wf, JSON.stringify({ id: wid, status: 'pending', title: '반영 중 대기 시험', evidence: 'e', targets: ['tools/E2E/e2e.config.json'], before_after: 'b', verify: '', rollback: 'r', history: [], approvedWait: { by: '사용자', ms: Date.now(), why: '반영 차례 대기', nextMs: Date.now() - 1000, tries: 1 } }));
      const t = Date.now(); const r = await im.pumpApprovals(); const x = im.get(wid); seen = { t, r, st: x.status, w: x.approvedWait, h: x.history.length }; fs.unlinkSync(wf); return run0(p, o); };
    const s5 = im.get(id); s5.approvedWait = { by: '사용자', ms: Date.now(), why: '시험 사유', nextMs: Date.now() + 600000, tries: 1 }; im.save(s5);
    setMode('apply-ok'); const r5 = await im.pumpApprovals(); agent.runClaude = run0;
    chk('반영 중 두 번째 차례에서 지난 nextMs 갱신 · why, tries, 이력 그대로 · 두 번째 반영 없음', r5 === id && im.get(id).status === 'applied' && seen && seen.r === '' && seen.st === 'pending' && seen.w.nextMs >= seen.t + 600000 && seen.w.why === '반영 차례 대기' && seen.w.tries === 1 && seen.h === 0, JSON.stringify([r5, seen]));
    im.revert(id, '사용자'); }
  // 개선안 20261123145412_VISION_2: 반영 실패 = 실행 기록의 AI 편집을 대상 밖 파일까지 되돌림 · 같은 시각 다른 쪽이 고친 대상 밖 파일은 그대로
  //   재현 = 000419_VISION 11:31, 13:13(대상 밖 t_orch_usercheck.js 시험 편집이 '그대로 남음')
  { const outRel = 'tools/VibeManager/test/t_out.js', othRel = 'tools/VibeManager/other_s.js'; W(outRel, '// 시험\nconst n = 1;\n'); W(othRel, '// 다른 세션 파일\n'); await sleep(50);
    setMode('apply-out'); const ao = await im.approve(id, '사용자'); const po = im.get(id); const fl = po.history.filter(h => /^반영 실패/.test(h.what)).slice(-1)[0] || { what: '' };
    chk('반영 실패: 대상 밖 시험 파일에 넣은 AI Edit 되돌림 · 실패 문구 대상 밖 변경에 그 파일 없음', ao.ok === false && po.status === 'apply-failed' && R(outRel) === '// 시험\nconst n = 1;\n' && R('tools/E2E/e2e.config.json').includes('120') && !/대상 밖 변경[^·]*t_out\.js/.test(fl.what) && po.history.some(h => /대상 밖 파일 AI 편집 되돌림: .*t_out\.js/.test(h.what)), JSON.stringify([R(outRel), fl.what.slice(-200)]));
    chk('반영 실패: 같은 시각 다른 쪽이 고친 대상 밖 파일은 그대로 · 문구에 남은 파일로 표시', R(othRel) === '// 다른 세션 파일\n// 다른 세션 편집\n' && /대상 밖 변경 [^·]*other_s\.js 는 AI 가 고치지 않아 그대로 남음/.test(fl.what), fl.what.slice(-200)); }
  // 개선안 20261205140647_SELF: 폴더 대상. 반영 전 = 폴더를 unlink 해 복원 실패 1개, 폴더 안 파일이 '대상 밖 변경'으로 적힘
  { const mkP = (pid, t) => fs.writeFileSync(path.join(vibeDir, 'orch', 'proposals', `${pid}.json`), JSON.stringify({ id: pid, status: 'pending', title: `폴더 대상 시험 ${pid}`, evidence: 'e', targets: [t], before_after: 'b', verify: '', rollback: 'r', history: [] }));
    const run = async (pid, t, mode) => { mkP(pid, t); setMode(mode); const r = await im.approve(pid, '사용자'); const pr = im.get(pid); fs.unlinkSync(path.join(vibeDir, 'orch', 'proposals', `${pid}.json`)); return { r, pr, what: (pr.history.filter(h => /^반영 실패/.test(h.what)).slice(-1)[0] || { what: '' }).what }; };
    const ex = rel => fs.existsSync(path.join(root, rel));
    W('Doc/x/z.md', 'z\n');
    const c1 = await run('T_DIRNEW', 'Doc/x/_doc_style/ (신규)', 'apply-dirnew');
    chk('폴더 대상(신규): 반영 실패 = 복원 실패 0개, 폴더째 .bak_failed_ 로 이름 바뀜, 대상 밖 변경에 a.csv 없음', c1.r.ok === false && c1.pr.status === 'apply-failed' && c1.pr.restored === true && !/복원 실패/.test(c1.what) && !/a\.csv/.test(c1.what) && !ex('Doc/x/_doc_style') && ex('Doc/x/_doc_style.bak_failed_T_DIRNEW/a.csv'), c1.what);
    W('Doc/y/rows/keep.csv', 'k1\n'); W('Doc/y/rows/other.csv', 'o1\n'); await sleep(50);
    const c2 = await run('T_DIROLD', 'Doc/y/rows/', 'apply-dirold');
    chk('폴더 대상(이미 있음): AI 가 만든 새 파일만 치움, AI 편집 되돌림, 다른 작업이 바꾼 파일 2개 그대로, 대상 밖 변경 없음', c2.r.ok === false && c2.pr.restored === true && !/복원 실패|대상 밖 변경/.test(c2.what) && R('Doc/y/rows/keep.csv') === 'k1\n' && !ex('Doc/y/rows/new.csv') && ex('Doc/y/rows/new.csv.bak_failed_T_DIROLD') && ex('Doc/y/rows/other_new.csv') && R('Doc/y/rows/other.csv') === 'o1\no2\n', c2.what);
    const sd = { kept: ['tools/VibeManager/templates/a.md', 'tools/VibeManager/templates/b.md'], dirFiles: ['tools/VibeManager/templates/a.md', 'tools/VibeManager/templates/b.md'], absent: [], dirs: ['tools/VibeManager/templates'], absentDirs: [], skipped: [] };
    const s = im._applySet(sd, ['tools/VibeManager/templates/a.md', 'tools/VibeManager/templates/c.md', 'tools/VibeManager/zz.js'], '', { ok: true, ops: [{ file: 'tools/vibemanager/templates/a.md', kind: 'edit' }] });
    chk('폴더 대상 집합: 폴더 안 파일 = 대상 안, 복사와 CHANGELOG 목록 = 폴더에서 바뀐 파일 2개만', s.outside.join() === 'tools/VibeManager/zz.js' && s.foreign.join() === 'tools/VibeManager/zz.js' && s.vmCopy.sort().join() === 'templates/a.md,templates/c.md' && (s.target || []).slice().sort().join() === 'tools/VibeManager/templates/a.md,tools/VibeManager/templates/c.md', JSON.stringify(s)); }
  // 개선안 20261205131803_SELF: 반영 전 = 결과 JSON changed_files 만 남아 앞 시도와 이번 시도가 대상 안에 쓴 파일이 빠짐(실례 20261204230921_SELF 0건)
  { const W2 = 'T_WROTE'; const cfOf = () => ((im.get(W2).result || {}).changed_files || []).map(x => x.split(String.fromCharCode(92)).join('/')).sort().join();
    W('Doc/w/rows/keep.csv', 'k1\n'); W('Doc/w/rows/other.csv', 'o1\n'); await sleep(50);
    fs.writeFileSync(path.join(vibeDir, 'orch', 'proposals', `${W2}.json`), JSON.stringify({ id: W2, status: 'pending', title: '쓴 파일 기록 시험', evidence: 'e', targets: ['Doc/w/rows/'], before_after: 'b', verify: '', rollback: 'r', history: [] }));
    setMode('apply-dirok1'); const w1 = await im.approve(W2, '사용자');
    chk('쓴 파일 기록: 결과 JSON 에 없던 새 파일을 더함, 적힌 파일은 1번만, 다른 작업이 바꾼 other.csv 는 뺌', w1.ok === true && cfOf() === 'Doc/w/rows/keep.csv,Doc/w/rows/new.csv' && im.get(W2).history.some(h => /없던 대상 파일 1개 더함: Doc\/w\/rows\/new\.csv/.test(h.what)), JSON.stringify([w1, cfOf()]));
    W('Doc/w/rows/new.csv', 'n\n다른 작업\n'); im.revert(W2, '사용자'); // new.csv = 반영 뒤 다른 작업이 고쳐 되돌리지 않음, keep.csv = 되돌림
    chk('쓴 파일 기록: 되돌리지 못해 남은 파일만 개선안에 보관', (im.get(W2).wrote || []).join() === 'Doc/w/rows/new.csv' && R('Doc/w/rows/keep.csv') === 'k1\n', JSON.stringify(im.get(W2).wrote));
    setMode('apply-dirok2'); const w2 = await im.approve(W2, '사용자');
    chk('쓴 파일 기록: 다음 시도 결과가 0건이어도 앞 시도가 쓴 new.csv 를 적음, 되돌린 keep.csv 는 안 적음', w2.ok === true && cfOf() === 'Doc/w/rows/new.csv', JSON.stringify([w2, cfOf()]));
    fs.unlinkSync(path.join(vibeDir, 'orch', 'proposals', `${W2}.json`)); }
  // 개선안 20261214184152_INC: 임시 스크립트가 폴더 대상 안 파일을 셸 명령에 경로 없이 바꿈. 반영 전 = 전부 '다른 작업'으로 보고 그대로 둠(실례 20261203201717_SELF base 30개)
  { const RID = 'T_SAID'; const sdir = path.join(vibeDir, 'orch', 'snap', `prop_${RID}`); const D = 'Doc/s/rows'; const ex = rel => fs.existsSync(path.join(root, rel));
    const fl = ['a.csv', 'b.csv', 'c.csv', 'o.csv'].map(n => `${D}/${n}`);
    for (const f of fl) { W(f, 'v0\n'); const s = path.join(sdir, 'files', f); fs.mkdirSync(path.dirname(s), { recursive: true }); fs.writeFileSync(s, 'v0\n'); }
    fs.writeFileSync(path.join(sdir, 'before.json'), JSON.stringify({ kept: fl, dirFiles: fl, dirs: [D], absent: [], absentDirs: [], skipped: [] }));
    await sleep(30); for (const f of fl) W(f, 'v1 ai\n'); W(`${D}/n.csv`, 'new\n'); // a, b, c, n = AI(임시 스크립트), o = 다른 작업
    const sig = f => { const st = fs.statSync(path.join(root, f)); return `${st.size}|${Math.round(st.mtimeMs)}`; }; const af = {}; for (const f of [...fl, `${D}/n.csv`]) af[f] = sig(f);
    fs.writeFileSync(path.join(sdir, 'after.json'), JSON.stringify({ at: 'x', sig: af, dirNew: [`${D}/n.csv`], log: '' }));
    await sleep(30); W(`${D}/c.csv`, 'v2 AI 끝난 뒤 다른 편집\n');
    const info = { ok: true, ops: [], shells: ['python C:/Temp/fix_base.py'] };
    const rs = im._restoreTargets({ id: RID }, { info, said: [`${D}/a.csv`, path.join(root, D, 'b.csv'), `${D}/c.csv`, `${D}/n.csv`] });
    chk('결과 JSON 폴더 파일(가): 셸 명령에 경로 없이 바꾼 a, b 2개 = 반영 전 내용', R(`${D}/a.csv`) === 'v0\n' && R(`${D}/b.csv`) === 'v0\n', JSON.stringify(rs));
    chk('결과 JSON 폴더 파일(나): changed_files 에 없는 o = 그대로, left', R(`${D}/o.csv`) === 'v1 ai\n' && (rs.left || []).includes(`${D}/o.csv`), JSON.stringify(rs.left));
    chk('결과 JSON 폴더 파일(다): AI 끝난 뒤 바뀐 c = 덮지 않고 skipped', R(`${D}/c.csv`) === 'v2 AI 끝난 뒤 다른 편집\n' && (rs.skipped || []).includes(`${D}/c.csv`) && rs.ok === false, JSON.stringify(rs.skipped));
    chk('결과 JSON 폴더 파일(라): 새로 만든 n = .bak_failed_ 로 이름 바뀜', !ex(`${D}/n.csv`) && ex(`${D}/n.csv.bak_failed_${RID}`), JSON.stringify(rs.done));
    chk('결과 JSON 폴더 파일: left 안내가 note 맨 앞', /^폴더 대상 안에서 다른 작업이 바꾼 파일/.test(rs.note || ''), rs.note); }
  // 반려 → 같은 안 재등록 불가
  im.reject(id, '간격을 줄이면 BE 풀 고갈', '사용자');
  const again = im.add({ title: '입장 간격 120초 → 60초', evidence: 'x', sig: 'admit ramp' }, 'review');
  chk('반려 사유 기록 · 같은 서명 재등록 불가', im.get(id).status === 'rejected' && im.get(id).reason.includes('BE 풀') && again.dup === id && again.status === 'rejected');
  // 개선안 20261120181921_SELF_2: 반영 중 다른 작업이 바꾼 파일(Doc/verify CheckList 결과)은 CHANGELOG 파일 목록·되돌리기 줄에 없고 개수만
  { W('tools/VibeManager/CHANGELOG.md', '# CHANGELOG\n'); W('tools/VibeManager/orch-x.js', 'x\n'); W('tools/VibeManager/orch-x.js.bak_20261120_self1548', 'x0\n'); W('tools/VibeManager/orch-y.js', 'y\n'); // 2026-11-29: 사본과 같으면 목록에서 빠지므로 사본 내용을 다르게
    const okCl = im.changelogSelf({ id: 'T_SELF', title: '시험', evidence: 'e', before_after: 'b' }, { verify_result: 'ALL PASS' }, ['tools/VibeManager/orch-x.js', 'tools/VibeManager/orch-y.js', 'tools/VibeManager/test/t_x.js', 'Doc/verify/SCP0028/e2e_results.json', 'Doc/verify/SCP0028/fixlist.csv'], { text: 'OK' }, { copied: [] }, '20261120_self1548', false, { kept: ['tools/VibeManager/orch-x.js', 'tools/VibeManager/orch-y.js'], ai: ['tools/vibemanager/orch-x.js', 'tools/VibeManager/test/t_x.js'] });
    const sec = R('tools/VibeManager/CHANGELOG.md').split('# CHANGELOG')[0]; const chg = (sec.match(/^- 변경:.*$/m) || [''])[0]; const back = (sec.match(/^- 되돌리기:.*$/m) || [''])[0];
    chk('CHANGELOG: 대상 밖 Doc/verify 파일 → 파일 목록·되돌리기 줄에 없음 · 개수 2개만', okCl && !/Doc\/verify/.test(sec) && /orch-x\.js, tools\/VibeManager\/orch-y\.js, tools\/VibeManager\/test\/t_x\.js\./.test(chg) && /대상 밖 변경 2개\(다른 작업\)/.test(chg), chg);
    chk('CHANGELOG: 되돌리기 줄 = .bak_ 사본 있는 대상만', back.includes('orch-x.js.bak_20261120_self1548') && !back.includes('orch-y.js.bak_') && !back.includes('t_x.js.bak_'), back); }
  // 개선안 20261129062847_SELF: 사본과 바이트가 같은 대상은 파일 목록·되돌리기 줄에서 빠지고 개수만 · 사본 없는 대상(orch-y.js)은 남음
  { W('tools/VibeManager/CHANGELOG.md', '# CHANGELOG\n'); W('tools/VibeManager/orch-x.js', 'x\n'); W('tools/VibeManager/orch-x.js.bak_t29', 'x0\n'); W('tools/VibeManager/test/t_same.js', 's\n'); W('tools/VibeManager/test/t_same.js.bak_t29', 's\n'); W('tools/VibeManager/orch-y.js', 'y\n');
    const okS = im.changelogSelf({ id: 'T_SAME', title: '같은 대상', evidence: 'e', before_after: 'b' }, null, ['tools/VibeManager/orch-x.js'], { text: 'OK' }, { copied: ['orch-x.js'] }, 't29', false, { kept: ['tools/VibeManager/orch-x.js', 'tools/VibeManager/test/t_same.js', 'tools/VibeManager/orch-y.js'], ai: [] });
    const sec = R('tools/VibeManager/CHANGELOG.md').split('# CHANGELOG')[0]; const chg = (sec.match(/^- 변경:.*$/m) || [''])[0]; const back = (sec.match(/^- 되돌리기:.*$/m) || [''])[0];
    let hf = null; try { const ps = require('../orch-history').parseChangelog(sec); hf = ps && ps[0] ? ps[0].files : null; } catch { hf = null; }
    chk('CHANGELOG: 사본과 같은 대상 1개 → 변경 줄·되돌리기 줄에 없음 · 바꾸지 않은 대상 1개 · 사본 없는 대상은 남음', okS && /파일 tools\/VibeManager\/orch-x\.js, tools\/VibeManager\/orch-y\.js\.$/.test(chg) && !/t_same/.test(chg) && !/t_same/.test(back) && back.includes('orch-x.js.bak_t29') && /^- 바꾸지 않은 대상 1개\(/m.test(sec), `${chg} | ${back}`);
    chk('CHANGELOG: orch-history 고친 파일 해석 = 변경 줄 목록 2개 그대로', JSON.stringify(hf) === JSON.stringify(['tools/VibeManager/orch-x.js', 'tools/VibeManager/orch-y.js']), JSON.stringify(hf)); }
  // 개선안 20261129062846_SELF: '창 다시 로드 필요'는 test/ 밖 파일을 복사했을 때만 · 적을 것이 없으면 '- 미확인:' 줄 없음
  { const run = (sy, extra) => { W('tools/VibeManager/CHANGELOG.md', '# CHANGELOG\n'); im.changelogSelf(Object.assign({ id: 'T_RL', title: '창 로드', evidence: 'e', before_after: 'b' }, extra || {}), null, ['tools/VibeManager/orch-x.js'], { text: 'OK' }, sy, 'trl', false); return R('tools/VibeManager/CHANGELOG.md').split('# CHANGELOG')[0]; };
    const s0 = run({ copied: [] }); const s1 = run({ copied: ['orch-x.js'] }); const s2 = run({ copied: ['test/t_x.js'] }); const s3 = run({ copied: [] }, { postChecks: [{ text: '다음 자가진단 S6 건수' }] }); const s4 = run({ copied: [], fail: ['orch-x.js: EBUSY'] });
    chk('CHANGELOG: 복사 0개 → 실화면 문구·미확인 줄 없음', !/실화면/.test(s0) && !/^- 미확인:/m.test(s0), s0);
    chk('CHANGELOG: test/ 밖 파일 복사 → 미확인 VS Code 실화면(창 다시 로드 필요)', /^- 미확인: VS Code 실화면\(창 다시 로드 필요\)\.$/m.test(s1), s1);
    chk('CHANGELOG: test/ 파일만 복사 → 실화면 문구 없음', !/실화면/.test(s2) && !/^- 미확인:/m.test(s2), s2);
    chk('CHANGELOG: 반영 뒤 확인만 있음 → 미확인 줄에 그 문장만 · 복사 실패 → 실화면 + 복사 실패', /^- 미확인: 반영 뒤 확인 1건: 다음 자가진단 S6 건수\.$/m.test(s3) && /^- 미확인: VS Code 실화면\(창 다시 로드 필요\)\. 설치 폴더 복사 실패 1개\.$/m.test(s4), `${s3} | ${s4}`); }
  // 개선안 20261130115502_SELF: changelogSelf 가 cl_records.jsonl 에 1줄(head, id, kind, files, open, reverted)을 붙이고 orch-history 가 그 값을 씀. 기록 쓰기 실패 = CHANGELOG 는 종전대로
  { const rf = path.join(vibeDir, 'orch', 'history', 'cl_records.jsonl'); const rows = () => { try { return fs.readFileSync(rf, 'utf8').split(/\r?\n/).filter(Boolean).map(x => JSON.parse(x)); } catch { return []; } };
    const hist = require(path.join(dir, 'orch-history')); const apply = t => (hist.applyRecords ? hist.applyRecords(hist.parseChangelog(t), rows())[0] : {});
    W('tools/VibeManager/CHANGELOG.md', '# CHANGELOG\n'); const n0 = rows().length; const f1 = ['tools/VibeManager/orch-x.js', 'tools/VibeManager/test/t_x.js'];
    const ok1 = im.changelogSelf({ id: '20261130000001_SELF', title: '결함 문구\n 정리', selfKey: 'S13|R12|x.js', evidence: '"인용 미확인"', before_after: '줄. 파일 줄바꿈 LF 유지. 미실행', postChecks: [{ text: '다음 자가진단. S6 건수' }] }, null, f1, { text: 'OK' }, { copied: ['orch-x.js'], fail: ['a: EBUSY'] }, 'trec', false);
    const sec = R('tools/VibeManager/CHANGELOG.md').split('# CHANGELOG')[0]; const r1 = rows().slice(-1)[0] || {}; const c1 = apply(sec);
    chk('기록 1줄: head = 제목 글, id, kind propagate, files = 변경 줄 목록, open 3건, reverted false', ok1 && rows().length === n0 + 1 && r1.head === sec.split('\n')[0].slice(3).trim() && r1.id === '20261130000001_SELF' && r1.kind === 'propagate' && JSON.stringify(r1.files) === JSON.stringify(f1) && JSON.stringify(r1.open) === JSON.stringify(['VS Code 실화면(창 다시 로드 필요).', '설치 폴더 복사 실패 1개.', '반영 뒤 확인 1건: 다음 자가진단. S6 건수.']) && r1.reverted === false && !/cl_records/.test(sec), JSON.stringify(r1));
    chk('기록 적용: fix propagate, files 2개, unverified 3건, ask 0건', c1.fix === 'propagate' && JSON.stringify(c1.files) === JSON.stringify(f1) && JSON.stringify(c1.unverified) === JSON.stringify(r1.open) && c1.ask.length === 0, JSON.stringify(c1));
    im.changelogSelf({ id: '20261130000002_INC', title: '되돌림' }, null, ['tools/VibeManager/orch-x.js'], null, { copied: [] }, '', true); const r2 = rows().slice(-1)[0] || {};
    chk('기록 1줄: 되돌림 = reverted true, kind defect, open 0건', rows().length === n0 + 2 && r2.reverted === true && r2.kind === 'defect' && r2.open.length === 0 && /되돌림/.test(r2.head), JSON.stringify(r2));
    const ap = fs.appendFileSync; fs.appendFileSync = function (f, ...a) { if (/cl_records\.jsonl$/.test(String(f))) { const e = new Error('EBUSY 주입'); e.code = 'EBUSY'; throw e; } return ap.call(this, f, ...a); };
    let ok3; try { ok3 = im.changelogSelf({ id: 'T_RECFAIL', title: '기록 실패', evidence: 'e', before_after: 'b' }, null, f1, { text: 'OK' }, { copied: [] }, 'trec', false); } finally { fs.appendFileSync = ap; }
    chk('기록 쓰기 실패 = CHANGELOG 절은 종전대로 씀, 기록 줄 수 그대로', ok3 === true && R('tools/VibeManager/CHANGELOG.md').includes('개선안 T_RECFAIL 승인') && rows().length === n0 + 2 && n0 >= 1, `ok3=${ok3} n=${rows().length} n0=${n0}`); }
  // 개선안 20261127005352_SELF: CHANGELOG 쓰기 실패 주입 → 대기 파일 1줄 → 다음 호출 때 두 절 모두 쓰고 대기 파일 0줄
  { const fr = require('../fs-retry'); const orig = fr.writeFileSyncRetry; const origA = fr.writeFileAtomic; const pf = path.join(vibeDir, 'orch', 'changelog_pending.jsonl');
    const cnt = () => { try { return fs.readFileSync(pf, 'utf8').split(/\r?\n/).filter(Boolean).length; } catch { return 0; } };
    W('tools/VibeManager/CHANGELOG.md', '# CHANGELOG\n');
    const busy = () => { const e = new Error('EBUSY 주입'); e.code = 'EBUSY'; throw e; }; fr.writeFileSyncRetry = busy;
    fr.writeFileAtomic = busy; // 2026-12-04 개선안 20261204012035_SELF: orch-improve.js 가 writeFileAtomic 을 먼저 부름(안쪽 writeFileSyncRetry 는 바꿔치기가 걸리지 않음)
    let ok1; try { ok1 = im.changelogSelf({ id: 'T_FAIL1', title: '실패 절', evidence: 'e', before_after: 'b' }, null, ['tools/VibeManager/orch-x.js'], { text: 'OK' }, { copied: [] }, 't1', false); } finally { fr.writeFileSyncRetry = orig;
      fr.writeFileAtomic = origA; }
    const n1 = cnt(); const ok2 = im.changelogSelf({ id: 'T_OK2', title: '성공 절', evidence: 'e', before_after: 'b' }, null, ['tools/VibeManager/orch-x.js'], { text: 'OK' }, { copied: [] }, 't2', false);
    const n2 = cnt(); const cl = R('tools/VibeManager/CHANGELOG.md');
    chk('CHANGELOG 쓰기 실패 → 대기 파일 1줄 → 다음 호출 뒤 0줄 · 두 절 모두 있음', ok1 === false && n1 === 1 && ok2 === true && n2 === 0 && cl.includes('개선안 T_FAIL1 승인') && cl.includes('개선안 T_OK2 승인') && cl.indexOf('# CHANGELOG') > cl.indexOf('T_FAIL1'), `ok1=${ok1} n1=${n1} ok2=${ok2} n2=${n2}`); }
  // 개선안 20261127104158_SELF: 반영 파일 집합 1회 계산(applySet)
  { const snap = { kept: ['tools/VibeManager/orch-a.js', 'tools/VibeManager/test/t_a.js'], absent: ['tools/VibeManager/orch-new.js'], skipped: ['nscm-be/logs/x.log.bak_20261123_self1121'] };
    const files = ['tools/VibeManager/orch-a.js', 'tools/VibeManager/orch-new.js', 'tools/VibeManager/workbench.js', 'tools/VibeManager/orch-helper.js', 'Doc/verify/X/result.json'];
    const info = { ok: true, ops: [{ file: 'tools/VibeManager/orch-a.js', kind: 'edit' }, { file: 'TOOLS/VibeManager/Orch-Helper.js', kind: 'write' }] };
    const s = im._applySet(snap, files, '', info);
    chk('applySet: 반영 중 다른 작업이 바꾼 VM 파일(workbench.js) = foreign · 설치 폴더 복사 목록과 CHANGELOG 파일 목록(ai)에 없음', s.foreign.join() === 'tools/VibeManager/workbench.js' && !s.vmCopy.includes('workbench.js') && !s.ai.some(f => /workbench/.test(f)), JSON.stringify({ foreign: s.foreign, vmCopy: s.vmCopy, ai: s.ai }));
    chk('applySet: AI 가 새로 만든 대상 밖 파일(orch-helper.js, 대소문자 달라도) = aiNew(되돌리기 대상) · 복사 목록 = 대상 3개 + AI 편집 1개', s.aiNew.join() === 'tools/VibeManager/orch-helper.js' && s.vmCopy.sort().join() === ['orch-a.js', 'orch-helper.js', 'orch-new.js', 'test/t_a.js'].sort().join(), JSON.stringify({ aiNew: s.aiNew, vmCopy: s.vmCopy }));
    chk('applySet: 삭제 안 로그 대상 = skipped(백업 안 함) · outside = 대상 밖 변경 3개(측정 산출물 포함)', s.skipped.join() === 'nscm-be/logs/x.log.bak_20261123_self1121' && s.outside.length === 3, JSON.stringify({ skipped: s.skipped, outside: s.outside }));
    const s0 = im._applySet(snap, null, '', info); chk('applySet: 변경 감지 미실행(files null) = 복사 목록은 대상만', s0.vmCopy.sort().join() === 'orch-a.js,test/t_a.js' && s0.outside.length === 0, JSON.stringify(s0.vmCopy));
    chk("applySet: orch-improve.js 의 readOps( 호출 1곳", (fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8').match(/readOps\(/g) || []).length === 1); }
  // 개선안 20261217111245_SELF: AI 편집 판정 1곳(aiWrote), 되돌리기 1곳(undoApply)
  { const snap = { kept: ['tools/VibeManager/orch-a.js'], absent: [], skipped: [] };
    const files = ['tools/VibeManager/orch-a.js', 'tools/VibeManager/vm-settings-env.js', 'tools/VibeManager/orch-selfcheck.js'];
    const info = { ok: true, ops: [{ file: 'tools/VibeManager/orch-a.js', kind: 'edit' }], shells: ["sed -i 's/old/new/' tools/VibeManager/vm-settings-env.js"] };
    const s = im._applySet(snap, files, '', info);
    chk('aiWrote 재현(20261216072202_SELF): 셸로 쓴 대상 밖 VM 파일 = vmCopy, foreign 아님 · 셸이 쓰지 않은 다른 작업 파일 = foreign', s.vmCopy.includes('vm-settings-env.js') && !s.foreign.includes('tools/VibeManager/vm-settings-env.js') && s.foreign.join() === 'tools/VibeManager/orch-selfcheck.js' && s.aiNew.join() === 'tools/VibeManager/vm-settings-env.js', JSON.stringify({ vmCopy: s.vmCopy, foreign: s.foreign, aiNew: s.aiNew }));
    const j = im._aiWrote(snap, null, info, ['tools/VibeManager/said.js']);
    chk('aiWrote: 근거 순서 ops, shell, said-nosig, none · 실행 기록 없음 = null', j('tools/VibeManager/orch-a.js').why === 'ops' && j('tools/VibeManager/vm-settings-env.js').why === 'shell' && j('tools/VibeManager/said.js').why === 'said-nosig' && j('tools/VibeManager/orch-selfcheck.js').ai === false && im._aiWrote(snap, null, { ok: false }, null)('x.js').ai === null, '');
    const src = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8');
    chk('편집 도구 기록, 셸 명령 읽기 = aiWrote 1줄', src.split('\n').filter(l => /info\.ops|info && info\.ops|\(info\.shells|info && info\.shells/.test(l)).length === 1, ''); }
  // 개선안 20261216072202_SELF: 저장소 밖 Write 스크립트를 node 로 돌려 고친 대상 밖 파일(scripted) = changed_files 에 적혔을 때만 설치 폴더 복사, 되돌리지 못함 목록
  { const os = require('os'); const scr = path.join(os.tmpdir(), `vm_t_scripted_${process.pid}.js`); fs.writeFileSync(scr, "const f='tools/VibeManager/vm-settings-env.js'; console.log('ok ' + f);\n");
    const rel = path.relative(root, scr).replace(/\\/g, '/').toLowerCase();
    const snap = { kept: ['tools/VibeManager/orch-a.js'], absent: [], skipped: [] };
    const files = ['tools/VibeManager/orch-a.js', 'tools/VibeManager/vm-settings-env.js', 'tools/VibeManager/orch-selfcheck.js', 'tools/VibeManager/orch-noname.js'];
    const info = { ok: true, ops: [{ file: 'tools/VibeManager/orch-a.js', kind: 'edit' }, { file: rel, kind: 'write' }], shells: [`node "${scr.replace(/\\/g, '/')}"`] };
    const said = ['tools/VibeManager/orch-a.js', 'tools/VibeManager/vm-settings-env.js', 'tools/VibeManager/orch-noname.js'];
    const s = im._applySet(snap, files, '', info, { said });
    chk('scripted ① 스크립트 편집 + changed_files 의 vm-settings-env.js = vmCopy, ai 에 있고 foreign, aiNew 에 없음', s.vmCopy.includes('vm-settings-env.js') && !s.foreign.includes('tools/VibeManager/vm-settings-env.js') && s.ai.includes('tools/VibeManager/vm-settings-env.js') && !s.aiNew.includes('tools/VibeManager/vm-settings-env.js') && s.scripted.join() === 'tools/VibeManager/vm-settings-env.js', JSON.stringify({ vmCopy: s.vmCopy, foreign: s.foreign, scripted: s.scripted }));
    chk('scripted ② changed_files 에 없는 다른 작업 파일(orch-selfcheck.js) = foreign 그대로', s.foreign.includes('tools/VibeManager/orch-selfcheck.js') && !s.vmCopy.includes('orch-selfcheck.js'), JSON.stringify(s.foreign));
    chk('scripted ③ changed_files 에 있으나 명령, 스크립트에 이름 없는 파일(orch-noname.js) = foreign 그대로', s.foreign.includes('tools/VibeManager/orch-noname.js') && !s.vmCopy.includes('orch-noname.js'), JSON.stringify(s.foreign));
    const so = im._applySet(snap, files, '', info, { said, others: f => /vm-settings-env/.test(f) }); const s0 = im._applySet(snap, files, '', info);
    const ro = im._revertOutside({ id: 'T_SCR', applyStartMs: 0 }, files, snap, '', info, s.scripted);
    chk('scripted ④ 반영 실패 때 scripted 파일 = 되돌리지 못함(확인 필요) 목록 · others 이거나 changed_files 없으면 종전(foreign)', ro.left.some(x => x.startsWith('tools/VibeManager/vm-settings-env.js')) && /대상 밖 파일 되돌리지 못함\(확인 필요\): tools\/VibeManager\/vm-settings-env\.js/.test(ro.note) && so.foreign.includes('tools/VibeManager/vm-settings-env.js') && s0.foreign.includes('tools/VibeManager/vm-settings-env.js') && s0.scripted.length === 0, JSON.stringify({ left: ro.left, note: ro.note }));
    try { fs.unlinkSync(scr); } catch { } }
  // 개선안 20261217111245_SELF 재현(20261216093801_INC): 묶음 끝 되돌림이 대상 밖 AI 편집도 되돌림 = undoApply
  { const pid = 'T_UNDO_WAVE'; const sd = path.join(vibeDir, 'orch', 'snap', `prop_${pid}`);
    W('tools/VibeManager/orch-tgt.js', 'const a = 2;\n'); W(`.vibe/orch/snap/prop_${pid}/files/tools/VibeManager/orch-tgt.js`, 'const a = 1;\n'); W('tools/VibeManager/test/t_task_pick.js', 'chk(1);\nchk(R555);\n');
    fs.writeFileSync(path.join(sd, 'before.json'), JSON.stringify({ kept: ['tools/VibeManager/orch-tgt.js'], absent: [], skipped: [] }));
    const info = { ok: true, ops: [{ file: 'tools/vibemanager/orch-tgt.js', kind: 'edit', edits: [{ old: 'const a = 1;', neu: 'const a = 2;', all: false }] }, { file: 'tools/vibemanager/test/t_task_pick.js', kind: 'edit', edits: [{ old: 'chk(1);\n', neu: 'chk(1);\nchk(R555);\n', all: false }] }], shells: [] };
    const rs = im._undoApply({ id: pid, status: 'applied' }, ['tools/VibeManager/orch-tgt.js', 'tools/VibeManager/test/t_task_pick.js'], { rsOpt: { info, said: [] }, log: '' });
    const src = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); const wf = src.slice(src.indexOf('async function waveFinal('), src.indexOf('/** 진행 중인 묶음'));
    chk('undoApply: 대상 + 대상 밖 AI 편집(t_task_pick.js R555 줄) 되돌림 · waveFinal.revert 가 undoApply 를 부르고 ro.undone 을 설치 폴더 복사에 더함', R('tools/VibeManager/orch-tgt.js') === 'const a = 1;\n' && R('tools/VibeManager/test/t_task_pick.js') === 'chk(1);\n' && rs.ro && rs.ro.undone.join() === 'tools/VibeManager/test/t_task_pick.js' && /undoApply\(c, e\.files/.test(wf) && /ro\.undone/.test(wf) && !/restoreTargets\(/.test(wf), JSON.stringify({ done: rs.done, ro: rs.ro, t: R('tools/VibeManager/test/t_task_pick.js') })); }
  // 개선안 20261217111245_SELF 재현: 끊긴 반영 복구(recoverInterrupted)가 대상 밖 AI 편집도 되돌림
  { const pid = 'T_RECOV_OUT'; const sd = path.join(vibeDir, 'orch', 'snap', `prop_${pid}`);
    W('tools/VibeManager/orch-out.js', 'const b = 9;\n'); W(`.vibe/orch/snap/prop_${pid}/before.json`, JSON.stringify({ kept: [], absent: [], skipped: [] }));
    const tu = { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'u1', name: 'Edit', input: { file_path: path.join(root, 'tools/VibeManager/orch-out.js'), old_string: 'const b = 1;', new_string: 'const b = 9;' } }] } };
    const ld = path.join(vibeDir, 'logs'); fs.mkdirSync(ld, { recursive: true }); fs.writeFileSync(path.join(ld, `2099-01-01T00-00-00_${pid}_claude_orch.log`), `"id": "${pid}"\n${JSON.stringify(tu)}\n`);
    fs.writeFileSync(path.join(vibeDir, 'orch', 'proposals', `${pid}.json`), JSON.stringify({ id: pid, status: 'applying', self: true, title: '끊긴 반영 복구 시험', evidence: 'e', targets: ['tools/VibeManager/orch-none.js'], before_after: 'b', verify: '', rollback: 'r', history: [] })); // applyStartMs 없음 = 기존 파일로 보고 AI 편집만 되돌림
    const rr = im.recoverInterrupted(pid, { files: ['tools/VibeManager/orch-out.js'] }); const pr = im.get(pid); try { fs.unlinkSync(path.join(vibeDir, 'orch', 'proposals', `${pid}.json`)); } catch { }
    chk('recoverInterrupted: 대상 밖 AI 편집(orch-out.js) 되돌림, 이력에 대상 밖 되돌림 문구', R('tools/VibeManager/orch-out.js') === 'const b = 1;\n' && /대상 밖 파일 AI 편집 되돌림: tools\/VibeManager\/orch-out\.js/.test(rr.note || '') && pr && pr.status !== 'applying', JSON.stringify({ note: rr.note, t: R('tools/VibeManager/orch-out.js'), st: pr && pr.status })); }
  // 개선안 20261202201843_SELF 재현: before.json 의 orch-orbit.js 19:55:40, Claude 뒤 변경 = GATE_PASS 1개, 게이트 도중 orch-orbit.js 20:08:51, 새로 어긋난 항목 5건
  { const sc = require(path.join(dir, 'orch-selfcheck')); const g0 = sc.gate, pf0 = sc.preflight; const jRel = 'tools/VibeManager/orch-orbit.js'; const jf = path.join(root, jRel);
    const at = (h, mi, s) => { const d = new Date(); d.setHours(h, mi, s, 0); return d; };
    const bad5 = [1, 2, 3, 4, 5].map(i => `S1 구문 실패 ${i}: x${i}.js`);
    const runCase = async (pid, touch) => {
      W(jRel, '// 다른 작업 파일\n'); fs.utimesSync(jf, at(19, 55, 40), at(19, 55, 40)); try { fs.rmSync(path.join(root, 'tools/VibeManager/GATE_PASS'), { force: true }); } catch { }
      fs.writeFileSync(path.join(vibeDir, 'orch', 'proposals', `${pid}.json`), JSON.stringify({ id: pid, status: 'pending', self: true, title: `게이트 겹침 시험 ${pid}`, evidence: 'e', targets: ['tools/VibeManager/GATE_PASS'], before_after: 'b', verify: '', rollback: 'r', history: [] }));
      sc.preflight = () => null; let mid = null;
      sc.gate = async o => { if (o && o.baseline) return { ok: true, bad: [], text: '반영 전', detail: [], style: null, fe: null, eng: null }; const files = (() => { const b = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'snap', `prop_${pid}`, 'before.json'), 'utf8')).git || {}; const a = agent.gitDirty() || {}; return Object.keys(a).filter(f => !(f in b) || b[f] !== a[f]).filter(f => !f.startsWith('.vibe/')); })(); mid = files; if (touch) fs.utimesSync(jf, at(20, 8, 51), at(20, 8, 51)); return { ok: false, bad: ['S1'], text: '반영 뒤', detail: bad5, style: null, fe: null, eng: null, restaled: { n: touch ? 1 : 0, why: touch ? ['VM 파일 변경'] : [] } }; };
      setMode('apply-gate'); let rr; try { rr = await im.approve(pid, 'VMO 자동(게이트 통과 조건)'); } finally { sc.gate = g0; sc.preflight = pf0; }
      const pr = im.get(pid); fs.unlinkSync(path.join(vibeDir, 'orch', 'proposals', `${pid}.json`)); return { rr, pr, mid }; };
    const c1 = await runCase('T_GATE_LATE', true);
    chk('게이트 도중 다른 작업 변경(orch-orbit.js 19:55:40 → 20:08:51) + 새로 어긋남 5건 = pending, waitNote 에 그 파일, 실패로 안 셈', c1.rr && c1.rr.ok === false && c1.pr.status === 'pending' && c1.pr.waitNote === '다른 작업과 겹쳐 10분 뒤 다시(tools/VibeManager/orch-orbit.js)' && c1.mid && c1.mid.join() === 'tools/VibeManager/GATE_PASS' && c1.pr.history.some(h => /게이트 도중 다른 작업이 바꾼 파일 1개: tools\/VibeManager\/orch-orbit\.js · 게이트 다시 잼 1회/.test(h.what)), JSON.stringify({ st: c1.pr.status, wn: c1.pr.waitNote, mid: c1.mid, h: c1.pr.history.slice(-3).map(h => h.what.slice(0, 120)) }));
    const c2 = await runCase('T_GATE_NONE', false);
    chk('게이트 도중 변경 없음 + 새로 어긋남 5건 = apply-failed 유지', c2.rr && c2.rr.ok === false && c2.pr.status === 'apply-failed' && !c2.pr.waitNote && c2.pr.gate && c2.pr.gate.newBad.length === 5, JSON.stringify({ st: c2.pr.status, wn: c2.pr.waitNote, mid: c2.mid })); }
  // 개선안 20261202201841_SELF 재현: 반영 전후 게이트 비교를 항목 고유 키(detailKeys)로
  { const tail = ' · 실행되는 순간 ReferenceError(창 다시 로드 뒤에만 도는 경로는 시험에서 드러나지 않음)';
    const u = (name, ln) => ({ key: `S1|undef|orch-orbit.js|${name}`, text: `S1 orch-orbit.js 정의 안 된 이름 '${name}': ${ln}줄${tail}` });
    const mk = list => ({ detail: list.slice(0, 5).map(x => x.text), detailKeys: list.map(x => x.key), keyText: list.map(x => x.text) });
    const pre = mk([u('JV_OBJS', '169')]); const post = mk([u('JV_OBJS', '174')]);
    chk('게이트 키 비교: 같은 키(S1|undef|orch-orbit.js|JV_OBJS) 169줄 → 174줄 = 새 항목 0', im.gateNewBad(pre, post).length === 0, JSON.stringify(im.gateNewBad(pre, post)));
    const post2 = mk([u('JV_OBJS', '174'), u('NEWNAME', '180')]); const nb2 = im.gateNewBad(pre, post2);
    chk('게이트 키 비교: 반영 뒤에만 있는 키 S1|undef|orch-orbit.js|NEWNAME = 새 항목 1', nb2.length === 1 && /'NEWNAME'/.test(nb2[0]), JSON.stringify(nb2));
    const names = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7']; const pre3 = mk(names.map((n, i) => u(n, String(100 + i)))); const post3 = mk(['A6', 'A7', 'A1'].map((n, i) => u(n, String(200 + i))));
    chk('게이트 키 비교: 반영 전 앞 5건 밖(A6, A7)이 반영 뒤 앞 5건에 옴 = 새 항목 0(종전 문장 비교는 2)', !pre3.detail.some(x => /'A6'/.test(x)) && im.gateNewBad(pre3, post3).length === 0 && im.gateNewBad({ detail: pre3.detail }, { detail: post3.detail }).length === 2, JSON.stringify(im.gateNewBad(pre3, post3))); }
  // 개선안 20261204085857_INC: 자가진단 개선안(selfKey 'S8|X')을 같은 서명 사건(R12|S8|X)에 이음. open, need-user, acting 만
  { const incD = path.join(vibeDir, 'orch', 'incidents'); fs.mkdirSync(incD, { recursive: true });
    const mkI = (id, sig, status) => fs.writeFileSync(path.join(incD, `${id}.json`), JSON.stringify({ id, rule: 'R12', status, ms: Date.now(), title: id, sig, actions: [] }));
    const ref = id => { const h = JSON.parse(fs.readFileSync(path.join(incD, `${id}.json`), 'utf8')).handler; return h ? h.ref : ''; };
    const T = { open: ['T_LNK_OPEN', 'R12|S8|X'], acting: ['T_LNK_ACT', 'R12|S8|X'], done: ['T_LNK_DONE', 'R12|S8|X', 'resolved'], other: ['T_LNK_Y', 'R12|S8|Y'], longer: ['T_LNK_X2', 'R12|S8|X2'] };
    for (const [k, v] of Object.entries(T)) mkI(v[0], v[1], v[2] || (k === 'acting' ? 'acting' : 'open'));
    const a = im.add({ title: 'selfKey 사건 잇기 시험', evidence: '근거', targets: ['tools/VibeManager/T_LNK.js'], selfKey: 'S8|X', check: 'S8' }, 'self');
    const got = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, ref(v[0])]));
    // 개선안 20261204193557_SELF: 등록한 안 파일에 변경 종류(changeKind) 저장. 후속 항목은 부모 안 파일의 값을 이어받음
    { const ids = ['BQ|T_CK', `FU|${a.id}`].map((k, i) => im.add({ title: i ? '후속 항목 종류 저장' : '접수 항목 종류 저장', evidence: 'a', targets: [`tools/VibeManager/T_CK${i}.js`], selfKey: k, check: k.slice(0, 2) }, 'self').id);
      const ck = [a.id, ...ids].map(id => (im.get(id) || {}).changeKind); chk('등록한 안의 changeKind: S8 = defect, BQ = request, S8 안의 FU = defect', ck.join() === 'defect,request,defect', ck.join());
      for (const id of ids) if (id) fs.unlinkSync(path.join(vibeDir, 'orch', 'proposals', `${id}.json`)); }
    chk('selfKey S8|X 개선안 = R12|S8|X 사건(open, acting)의 handler.ref 가 그 안 id', !!a.id && got.open === a.id && got.acting === a.id, JSON.stringify({ a, got }));
    chk('selfKey S8|X 개선안 = R12|S8|Y, R12|S8|X2, 닫힌 사건은 그대로', got.other === '' && got.longer === '' && got.done === '', JSON.stringify(got));
    const none = im.linkIncidents({ id: 'T_LNK_NOKEY', source: 'self', evidence: '근거', sig: 's', selfKey: '' });
    chk('selfKey 빈 개선안 = 잇는 사건 0건', none.length === 0, JSON.stringify(none));
    // 개선안 20261212192641_INC: incident 로 가리킨 사건은 open 이면 잇고 acting 이면 잇지 않음
    mkI('T_LNK_IA', 'R1|T_LNK_IA', 'acting'); mkI('T_LNK_IO', 'R1|T_LNK_IO', 'open');
    const byInc = ['T_LNK_IA', 'T_LNK_IO'].map(x => im.linkIncidents({ id: `P_${x}`, source: 'agent', evidence: '근거', sig: 's', selfKey: '', incident: x }).join());
    chk('incident 로 가리킨 사건: acting = handler 없음, open = handler.ref 가 그 안 id', byInc.join('|') === '|T_LNK_IO' && ref('T_LNK_IA') === '' && ref('T_LNK_IO') === 'P_T_LNK_IO', JSON.stringify({ byInc, ia: ref('T_LNK_IA'), io: ref('T_LNK_IO') }));
    for (const x of ['T_LNK_IA', 'T_LNK_IO']) fs.unlinkSync(path.join(incD, `${x}.json`));
    // 개선안 20261212190723_SELF: 같은 서명 안을 다시 올리면(dup) 새 입력의 selfKey 사건을 첫 안에 이음. applied, rejected 안에는 잇지 않음
    { const o = { title: '같은 서명 사건 잇기 시험', sig: 'dup link sig', evidence: '근거', targets: ['tools/VibeManager/T_DUPL.js'], selfKey: 'S8|DUPX', check: 'S8' };
      const d1 = im.add(o, 'self'); mkI('T_LNK_DUP', 'R12|S8|DUPX', 'open');
      const d2 = im.add(o, 'self');
      chk('같은 서명 두 번째 등록(dup) = 그 사이 생긴 R12|S8|DUPX 사건의 handler.ref 가 첫 안 id', !!d1.id && d2.dup === d1.id && ref('T_LNK_DUP') === d1.id, JSON.stringify({ d1, d2, ref: ref('T_LNK_DUP') }));
      const x = im.get(d1.id); x.status = 'applied'; im.save(x); mkI('T_LNK_DUP2', 'R12|S8|DUPX', 'open');
      const d3 = im.add(o, 'self');
      chk('같은 서명 첫 안이 applied = 새 사건에 잇지 않음', d3.dup === d1.id && ref('T_LNK_DUP2') === '', JSON.stringify({ d3, ref: ref('T_LNK_DUP2') }));
      for (const y of ['T_LNK_DUP', 'T_LNK_DUP2']) fs.unlinkSync(path.join(incD, `${y}.json`));
      if (d1.id) fs.unlinkSync(path.join(vibeDir, 'orch', 'proposals', `${d1.id}.json`)); }
    if (a.id) fs.unlinkSync(path.join(vibeDir, 'orch', 'proposals', `${a.id}.json`)); for (const v of Object.values(T)) fs.unlinkSync(path.join(incD, `${v[0]}.json`)); }
  { // 개선안 20261216235857_INC: 반영 지시문 [고친 모듈의 시험] 줄 = targets 의 VM 모듈을 부르는 시험 목록. VM .js 가 없으면 줄 없음
    const td = path.join(root, 'tools', 'VibeManager', 'test'); fs.mkdirSync(td, { recursive: true });
    fs.writeFileSync(path.join(td, 't_ai_gate.js'), "const a = require('../orch-agent');\n"); fs.writeFileSync(path.join(td, 't_unrel.js'), "const b = require('../orch-x');\n");
    const g1 = im.gatePromptLines(['tools/VibeManager/orch-agent.js']).join('\n');
    chk('고친 모듈의 시험 줄: orch-agent.js 안 = [고친 모듈의 시험] 과 --only t_ai_gate 있음, t_unrel 없음', g1.includes('[고친 모듈의 시험]') && g1.includes('--only t_ai_gate') && !g1.includes('t_unrel'), g1.slice(0, 400));
    const g2 = im.gatePromptLines(['Doc/x.md', 'nscm-fe/a.ts']).join('\n');
    chk('고친 모듈의 시험 줄: VM .js 없는 안 = 줄 없음', !g2.includes('[고친 모듈의 시험]'), g2.slice(0, 120));
    // 개선안 20261217043754_INC: orchestra.js 를 부르는 시험 45개(t_orbit_ask 14번째, t_orch_bjrun 22번째) = --only 목록에 45개 다 있음, 반영 전 실패 시험은 따로 적음
    const on = []; for (let i = 1; i <= 43; i++) on.push(`t_oc${String(i).padStart(2, '0')}`); on.splice(13, 0, 't_orbit_ask'); on.splice(21, 0, 't_orch_bjrun');
    for (const n of on) fs.writeFileSync(path.join(td, `${n}.js`), "const o = require('../orchestra');\n");
    const g3 = im.gatePromptLines(['tools/VibeManager/orchestra.js'], { detailKeys: ['S2|t_orch_bjrun.js'] }).join('\n');
    const oc = /--only (\S+)/.exec(g3); const ol = oc ? oc[1].split(',') : [];
    chk('고친 모듈의 시험 줄: orchestra.js 안 = --only 목록에 t_orbit_ask, t_orch_bjrun 있음, 시험 45개 다 있음', ol.includes('t_orbit_ask') && ol.includes('t_orch_bjrun') && on.length === 45 && on.every(n => ol.includes(n)) && g3.includes('run_all.js tools/VibeManager --only') && g3.includes('orchestra.js: 시험 45개'), g3.slice(0, 300));
    chk('고친 모듈의 시험 줄: 반영 전 실패 시험 = 명령에 두고 따로 적음', /반영 전부터 실패한 시험[^\n]*t_orch_bjrun/.test(g3), g3.slice(-160));
    { // 개선안 20261217043756_INC: 줄 함수 = orch-applyprompt.js(HOT 모듈). hotReload 뒤 orch-improve gatePromptLines 가 바뀐 줄을 냄(창 다시 로드 없음)
      const sc = require(path.join(dir, 'orch-selfcheck.js'));
      chk('orch-applyprompt.js = HOT_MODULES 에 있음', sc.HOT_MODULES.includes('orch-applyprompt.js'), JSON.stringify(sc.HOT_MODULES));
      const hp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_ap_')); const hf = path.join(hp, 'orch-applyprompt.js'); const src0 = fs.readFileSync(path.join(dir, 'orch-applyprompt.js'), 'utf8');
      fs.writeFileSync(hf, src0, 'utf8'); const repoKey = require.resolve(path.join(dir, 'orch-applyprompt.js')); const keep = require.cache[repoKey];
      require(hf); require.cache[repoKey] = require.cache[require.resolve(hf)]; // orch-improve 가 부르는 모듈 자리를 시험 사본으로
      const b1 = im.gatePromptLines(['tools/VibeManager/orch-agent.js']).join('\n');
      fs.writeFileSync(hf, src0.replace('[고친 모듈의 시험] 고친 모듈을', '[고친 모듈의 시험] HOTNEW 고친 모듈을'), 'utf8'); const ft = new Date(Date.now() + 5000); fs.utimesSync(hf, ft, ft);
      const hr = sc.hotReload(['orch-applyprompt.js'], { dir: hp });
      const b2 = im.gatePromptLines(['tools/VibeManager/orch-agent.js']).join('\n');
      chk('hotReload(orch-applyprompt.js) 뒤 gatePromptLines = 바뀐 줄(HOTNEW), 전에는 없음', hr.hot.includes('orch-applyprompt.js') && !b1.includes('HOTNEW') && b2.includes('[고친 모듈의 시험] HOTNEW'), JSON.stringify({ hr, b2: b2.slice(0, 160) }));
      if (keep) require.cache[repoKey] = keep; else delete require.cache[repoKey]; fs.rmSync(hp, { recursive: true, force: true });
    }
    fs.rmSync(path.join(root, 'tools'), { recursive: true, force: true });
  }
  { // 개선안 20261217111246_SELF: doneProbe(반영 뒤 있어야 할 줄)로 이미 반영됐는지 소스로 판정(doneOf)
    const F = 'tools/VibeManager/T_DONEP.js', G2 = 'tools/VibeManager/T_DONEQ.js'; W(F, 'const a = 1;\n'); W(G2, 'const b = 1;\n');
    const pd = path.join(vibeDir, 'orch', 'proposals'); const rm = id => { try { fs.unlinkSync(path.join(pd, `${id}.json`)); } catch { } };
    const L1 = 'const done1 = true;', L2 = 'const done2 = true;';
    // ① 12-16 04:22 사례: 대기 안이 든 고침을 다른 안이 먼저 넣음 → 타이머(trimDoneFix)가 반영 전 대체로 닫고 넣은 안 id 를 적음
    const fx = im.add({ title: 'doneProbe 넣은 안', sig: 'dp fix', evidence: 'e', targets: [F], before_after: 'b', verify: 'v', doneProbe: [{ file: F, has: L1 }] }, 'incident');
    const wt = im.add({ title: 'doneProbe 대기 안 같은 고침', sig: 'dp wait', evidence: 'e', targets: [F], before_after: 'b', verify: 'v', doneProbe: [{ file: F, has: L1 }] }, 'incident');
    W(F, `const a = 1;\n${L1}\n`); { const x = im.get(fx.id); x.status = 'applied'; x.appliedMs = Date.now(); im.save(x); }
    const tr = im.trimDoneFix(); const w1 = im.get(wt.id);
    chk('doneProbe ① 소스에 있는 고침을 든 대기 안 = 타이머가 반영 전 대체, supersededBy = 넣은 안, 이력에 파일:줄', wt.id && w1.status === 'superseded' && w1.supersededBy === fx.id && tr.includes(wt.id) && /T_DONEP\.js:2/.test(JSON.stringify(w1.history)), JSON.stringify({ st: w1.status, by: w1.supersededBy, tr }));
    // ② 20261217012018_INC 사례: 승인 뒤 반영 차례에서 다른 작업이 먼저 넣은 줄이 있으면 AI 호출 0회로 대체
    const ap = im.add({ title: 'doneProbe 반영 차례 안', sig: 'dp apply', evidence: 'e', targets: [G2], before_after: 'b', verify: 'v', doneProbe: [{ file: G2, has: L2 }] }, 'incident');
    W(G2, `const b = 1;\n${L2}\n`); const c0 = calls().length; setMode('apply-ok'); const ar = await im.approve(ap.id, '사용자'); const a2 = im.get(ap.id);
    chk('doneProbe ② 반영 차례에서 줄이 이미 있음 = AI 호출 0회, 대체', calls().length === c0 && a2.status === 'superseded' && ar && ar.done === true, JSON.stringify({ c: calls().length - c0, st: a2.status, ar }));
    // ③ probe 일부만 있음 = 닫지 않고 반영 지시문에 남은 줄만 적음
    W(G2, 'const b = 1;\n'); W(F, `const a = 1;\n${L1}\n`);
    const pt3 = im.add({ title: 'doneProbe 일부 안', sig: 'dp part', evidence: 'e', targets: [F, G2], before_after: 'b', verify: 'v', doneProbe: [{ file: F, has: L1 }, { file: G2, has: L2 }] }, 'incident');
    im.trimDoneFix(); const p3 = im.get(pt3.id); const dl = im._doneLines(p3).join('\n'); const d3 = im.doneOf(p3);
    chk('doneProbe ③ 일부만 있음 = 대기 유지, 지시문에 남은 줄만(T_DONEQ.js) 적음', p3.status === 'pending' && d3.part === true && d3.miss.length === 1 && /남은 1개만/.test(dl) && /T_DONEQ\.js 'const done2/.test(dl) && !/T_DONEP\.js 'const done1/.test(dl), dl.slice(0, 300));
    for (const id of [fx.id, wt.id, ap.id, pt3.id]) rm(id); fs.rmSync(path.join(root, 'tools', 'VibeManager'), { recursive: true, force: true });
  }
  // 뒤 시험의 Claude 건수, 비용 기준을 바꾸지 않게 파일 끝(상태 조회 앞)에 둠
  // 개선안 20261215235349_REVIEW: 용도별 비용. orch 개선안 반영 0.5 USD(claude.end), prompt 0.25 USD(claude.end) + session 만 있는 claude.result 0.1(prompt 세션) + 세션 모르는 claude.result 0.05 → 미확인
    { const rowsOf = d => Object.fromEntries((d.claude.byPurpose || []).map(r => [r.key, r])); const c0 = n => n || 0;
      const a = im.digest(7); const ra = rowsOf(a);
      ev.emit('claude.start', { wb: 0, source: 'orch', label: '개선안 반영 비용 시험', childPid: 880101, session: 'sess-cost-a' }); ev.emit('claude.end', { wb: 0, source: 'orch', label: '개선안 반영 비용 시험', exit: 0, ms_run: 1000, childPid: 880101, session: 'sess-cost-a', costUsd: 0.5 });
      ev.emit('claude.start', { wb: 0, source: 'prompt', label: '', childPid: 880102, session: 'sess-cost-p' }); ev.emit('claude.end', { wb: 0, source: 'prompt', label: '', exit: 0, ms_run: 1000, childPid: 880102, costUsd: 0.25 });
      ev.emit('claude.result', { session: 'sess-cost-p', isError: false, turns: 1, costUsd: 0.1 }); ev.emit('claude.result', { session: 'sess-cost-x', isError: false, turns: 1, costUsd: 0.05 });
      const b = im.digest(7); const rb = rowsOf(b); const dd = k => Math.round((c0((rb[k] || {}).costUsd) - c0((ra[k] || {}).costUsd)) * 1000) / 1000;
      const sum = Math.round((b.claude.byPurpose || []).reduce((s, r) => s + r.costUsd, 0) * 1000) / 1000;
      chk('집계: 용도별 costUsd · 개선안 반영 +0.5, 프롬프트 +0.35(세션 결과 0.1 포함), 미확인 +0.05, 행마다 costUsd, costN 칸, 합계 = claude.costUsd',
        dd('orch 개선안 반영') === 0.5 && dd('prompt 프롬프트') === 0.35 && dd('미확인') === 0.05 && (b.claude.byPurpose || []).every(r => typeof r.costUsd === 'number' && typeof r.costN === 'number') && Math.abs(sum - b.claude.costUsd) < 0.002 && Math.round((b.claude.costUsd - a.claude.costUsd) * 1000) / 1000 === 0.9,
        JSON.stringify({ rows: b.claude.byPurpose, sum, total: b.claude.costUsd }));
      const ub = im.claudeByPurpose([{ type: 'claude.start', source: 'prompt', label: '', session: 's1' }, { type: 'claude.end', source: 'orch', label: '개선안 반영 R1', exit: 0, ms_run: 1000, costUsd: 0.5 }, { type: 'claude.end', source: 'prompt', label: '', exit: 0, ms_run: 500, costUsd: 0.25 }, { type: 'claude.result', session: 's1', costUsd: 0.1 }, { type: 'claude.result', session: 's1', costUsd: 0.3 }]);
      const ubk = Object.fromEntries(ub.map(r => [r.key, r.costUsd])); chk('집계: claudeByPurpose 비용 = 개선안 반영 0.5, 프롬프트 0.25 + 세션 누적 0.3 = 0.55', ubk['orch 개선안 반영'] === 0.5 && ubk['prompt 프롬프트'] === 0.55 && !('미확인' in ubk), JSON.stringify(ub)); }
  const m = im.meta(); chk('상태 조회', m.enabled === true && m.pending === 0 && !!m.lastAt, JSON.stringify(m).slice(0, 160));
  im.dispose(); agent.dispose(); watch.dispose(); st.dispose(); await sleep(100);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
