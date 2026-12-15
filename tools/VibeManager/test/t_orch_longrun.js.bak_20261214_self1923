// 개선안 20261129140131_VISION 시험: 재추출을 반영 세션 밖에서 실행(orch-longrun.js). 임시 폴더 + 가짜 실행기. run.ps1, Claude 호출 없음
//   사례 1 = 20261128235138_SELF(반영 세션이 run.ps1 을 띄우고 1800479ms 에 끊김, 진단 stop, 뒤에 재추출이 끝나 via DataNoSql 0행)
//   사례 2 = 20261128171003_SELF(11-28 18:03:24 시간 초과. calls, members 등 csv 12개만 새것이고 sites.csv, endpoint_usage.csv 는 11-26 18:57 그대로). 같은 도중 종료에서 원본 폴더 그대로인지 본다
//   사용: node test/t_orch_longrun.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'longrun-')); const vibeDir = path.join(root, '.vibe'); const workBase = path.join(root, 'work');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const harness = o => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: Object.assign({ agentEnabled: false, autoApplyAll: true, longRunDir: workBase, checkerScanEnabled: false, worklistEnabled: false, historyEnabled: false, selfAutoApply: false }, o || {}) }));
harness();
const HEAD = 'seq,file,status,commented,via\r\n'; const row = (n, st, via) => `${n},"21.WebService\\A, B.cs",${st},0,"${via}"\r\n`;
W('tools/AsisFacts/run.ps1', '# 가짜'); W('tools/AsisFacts/run-log.txt', 'x'); W('tools/AsisFacts/_bin/a.dll', 'x'); W('tools/AsisFacts/src/Link.cs', '// src'); W('tools/AsisFacts/asisfacts.json', '﻿' + JSON.stringify({ asisRoot: 'x', outDir: path.join(root, 'Doc', 'asisfacts') }));
const seed = () => { W('Doc/asisfacts/db/meta.csv', 'db'); W('Doc/asisfacts/foxquery_endpoints.csv', 'fox-old'); W('Doc/asisfacts/endpoint_usage.csv', HEAD + row(1, 'UNRESOLVED', 'DataNoSql.ExcuteProcedure > X') + row(2, 'UNRESOLVED', 'DataNoSql.ExcuteProcedure')); W('Doc/asisfacts/calls.csv', 'calls-old'); W('Doc/asisfacts/screens/S1/a.csv', 'same'); W('Doc/asisfacts/screens/S1/b.csv', 'b-old'); W('Doc/asisfacts/agent/keep.md', 'keep'); };
seed();
const age = (rel, ms) => { const d = new Date(ms); fs.utimesSync(path.join(root, rel), d, d); };
const old = () => { for (const f of ['foxquery_endpoints.csv', 'calls.csv', 'endpoint_usage.csv']) age(`Doc/asisfacts/${f}`, Date.now() - 3600000); };
old();
const tree = () => { const o = {}; const w = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) w(f); else o[path.relative(root, f)] = fs.readFileSync(f, 'utf8') + '|' + fs.statSync(f).mtimeMs; } }; w(path.join(root, 'Doc')); return JSON.stringify(o); };
const p = { root, vibeDir, extDir: path.join(root, 'installed'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); ev.init(vibeDir);
const agent = require(path.join(dir, 'orch-agent')); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] });
const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const lr = require(path.join(dir, 'orch-longrun'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const iso = ms => ev.nowLocal(ms);
const prop = (id, o) => W(`.vibe/orch/proposals/${id}.json`, JSON.stringify(Object.assign({ id, ms: Date.now(), status: 'applied', title: id, targets: ['tools/AsisFacts/src/Link.cs'], before_after: '', verify: '', history: [] }, o || {})));
const last = id => im.get(id).history.slice(-1)[0].what;
const evs = t => ev.tail(500).filter(e => e.type === t);
// 가짜 실행기: 작업 폴더 out 에 결과를 쓴다. mode ok | fail | hang(일부만 쓰고 멈춤)
const fake = W('fake_run.js', `const fs=require('fs'),path=require('path');const [mode,tool,rows]=process.argv.slice(2);const c=JSON.parse(fs.readFileSync(path.join(tool,'asisfacts.json'),'utf8'));const o=c.outDir;const w=(r,s)=>{const f=path.join(o,r);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s);};
if(fs.existsSync(path.join(tool,'_bin'))||fs.existsSync(path.join(tool,'run-log.txt')))process.exit(9);
if(!fs.existsSync(path.join(o,'db','meta.csv')))process.exit(8);
w('foxquery_endpoints.csv','fox-new');w('calls.csv','calls-new');if(mode==='hang'){setTimeout(()=>{},600000);return;}if(mode==='fail')process.exit(1);
w('screens/S1/a.csv','same');w('screens/S1/b.csv','b-new');w('screens/S2/c.csv','c-new');w('endpoint_usage.csv',Buffer.from(rows,'base64').toString('utf8'));process.exit(0);`);
let mode = 'ok', rows = HEAD + row(1, 'MATCH', 'Sql.ExcuteProcedure'), launched = 0, other = false, groups = {};
const base = { paths: () => p, otherRunning: () => other, groups: () => groups, command: w => { launched++; return { cmd: process.execPath, args: [fake, mode, w.tool, Buffer.from(rows).toString('base64')] }; } };
const init = o => lr.init(Object.assign({}, base, o || {})); init();
const wait = async (f, ms) => { const t = Date.now() + (ms || 15000); while (Date.now() < t) { if (f()) return true; await new Promise(r => setTimeout(r, 50)); } return false; };
const gap = () => new Promise(r => setTimeout(r, 1100)); // 작업 폴더 이름이 초 단위
const reset = () => { try { fs.rmSync(path.join(vibeDir, 'orch', 'longrun'), { recursive: true, force: true }); } catch { } };
(async () => {
  // ① 반영 지시문과 요청
  const L = im._longrunLines(['tools/AsisFacts/src/Link.cs']).join('\n');
  chk('① AsisFacts 대상 지시문: run.ps1 전체 실행 안 함, longrun 요청 적음', /run\.ps1 전체 실행과 전체 scan 을 하지 않는다/.test(L) && /"longrun"/.test(L));
  chk('① 다른 대상은 지시문 없음', im._longrunLines(['tools/VibeManager/a.js']).length === 0);
  harness({ longRunEnabled: false }); chk('① longRunEnabled false = 지시문 없음, 요청 안 받음', im._longrunLines(['tools/AsisFacts/src/Link.cs']).length === 0 && lr.request({ id: 'x', targets: ['tools/AsisFacts/src/Link.cs'] }, { why: 'x' }) === ''); harness();
  chk('① AsisFacts 대상이 아닌 안의 요청은 받지 않음', lr.request({ id: 'x', targets: ['tools/Docs/a.py'] }, { why: 'x' }) === '' && !lr.load().queue.length);
  chk('① 반영 세션에서 실행기 0회', launched === 0);

  // ② 사례 1: 진단 stop 안 1회 재확인
  const CASE1 = { status: 'apply-failed', needsUser: true, selfKey: 'U|05a0ded7|biz 후보식 X · U|0c3ff317|biz 후보식 Y', before_after: '1단계: tools/AsisFacts/run.ps1 로 재추출해 T715 효과를 잼(전 = 21·22 웹서비스 UNRESOLVED via DataNoSql 52건). 0건이면 코드 수정 없이 수치만 적음', plain: { what: 'x' }, repair: { at: iso(Date.now() - 7200000), decision: 'stop', cause: 'run.ps1 전체 재추출 중 30분 제한', reason: '전체 재추출을 반영 시간 30분 밖에서 따로 돌려야 하므로 사람이 정해야 함' } };
  prop('20261128235138_SELF', Object.assign({}, CASE1, { repair: Object.assign({}, CASE1.repair, { at: iso(Date.now()) }) }));
  chk('② endpoint_usage.csv 가 stop 앞이면 확인 안 함', lr.recheckDue().length === 0);
  prop('20261128235138_SELF', CASE1); prop('20261123000001_SELF', Object.assign({}, CASE1, { repair: Object.assign({}, CASE1.repair, { reason: '사람 판단', cause: 'x' }) }));
  age('Doc/asisfacts/foxquery_endpoints.csv', Date.now()); chk('② 재추출 도중(앞 파일만 새것)이면 확인 안 함', lr.recheckDue().length === 0); old();
  chk('② 대상 = 사유가 재추출인 stop 안 1건', lr.recheckDue().map(x => x.id).join() === '20261128235138_SELF');
  chk('② 글에서 뽑은 항목 3개(via DataNoSql, 묶음 2개)', lr.deriveChecks(CASE1).length === 3, JSON.stringify(lr.deriveChecks(CASE1).map(x => x.label)));
  let r = await lr.tick({}); let c1 = im.get('20261128235138_SELF');
  chk('② 남은 2건 = 남은 수치 이력 1줄, 다시 진단 대기(repair 없음, needsUser false)', r.checked.length === 1 && c1.status === 'apply-failed' && c1.repair === null && c1.needsUser === false && c1.history.length === 1 && /남은 수치 UNRESOLVED via DataNoSql 2건/.test(last(c1.id)), last(c1.id));
  c1.repair = CASE1.repair; c1.needsUser = true; im.save(c1); r = await lr.tick({});
  chk('② 두 번째는 확인 안 함(안마다 1회)', r.checked.length === 0 && im.get(c1.id).history.length === 1);
  prop('20261128235138_SELF', CASE1); W('Doc/asisfacts/endpoint_usage.csv', HEAD + row(1, 'MATCH', 'Sql.ExcuteProcedure') + row(2, 'UNRESOLVED', 'Other.Run')); old();
  groups = { 'U|05a0ded7': 1 }; r = await lr.tick({}); chk('② via 0행이어도 묶음이 1건 남으면 종결 안 함', im.get(c1.id).status === 'apply-failed' && /묶음 U\|05a0ded7 1건/.test(last(c1.id)), last(c1.id));
  prop('20261128235138_SELF', CASE1); groups = null; await lr.tick({}); chk('② 묶음을 못 재면 종결 안 함(미측정 기록)', im.get(c1.id).status === 'apply-failed' && /미측정/.test(last(c1.id)), last(c1.id));
  prop('20261128235138_SELF', CASE1); groups = {}; await lr.tick({}); c1 = im.get(c1.id);
  chk('② 0건 = 종결(applied, closedBy longrun, needsUser false)', c1.status === 'applied' && c1.closedBy === 'longrun' && c1.needsUser === false && /종결/.test(last(c1.id)), last(c1.id));
  chk('② 종결한 안은 되돌리기가 옛 사본을 쓰지 않음', im.revert(c1.id, '사용자').ok === false && im.get(c1.id).status === 'applied');
  chk('② 사유가 재추출이 아닌 stop 안은 그대로', im.get('20261123000001_SELF').repair.decision === 'stop' && !im.get('20261123000001_SELF').history.length);
  prop('20261128235138_SELF', CASE1); await sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false, longrun: base }); await sc.tick();
  chk('② 정기 점검(orch-selfcheck tick) 경로에서도 종결', im.get(c1.id).status === 'applied', im.get(c1.id).status);
  init();

  // ③ 사례 2: 도중 종료 때 원본 폴더 그대로
  seed(); old(); prop('20261128171003_SELF'); const pr = im.get('20261128171003_SELF'); const CK = { label: 'via DataNoSql', file: 'endpoint_usage.csv', where: { status: 'UNRESOLVED', 'via~': 'DataNoSql' }, op: 'eq', expect: 0 };
  chk('③ 요청 = 대기열 1건, 잘못된 항목은 버림', /확인 항목 1개/.test(lr.request(pr, { why: '효과 측정', checks: [CK, { file: '../x.csv', where: {}, expect: 0 }] })) && lr.load().queue.length === 1); im.save(pr);
  let t0 = tree(); mode = 'hang';
  other = true; r = await lr.tick({}); chk('③ 다른 재추출이 있으면 시작 안 함', r.started === false); other = false;
  r = await lr.tick({ chainBusy: true }); chk('③ 측정 체인이 있으면 시작 안 함', r.started === false);
  r = await lr.tick({ agentBusy: true }); chk('③ 에이전트 일이 있으면 시작 안 함', r.started === false && launched === 0);
  r = await lr.tick({}); chk('③ 비면 1개 시작', r.started === true && launched === 1 && lr.load().run.phase === 'run');
  const outDir = path.join(lr.load().run.work, 'out'); await wait(() => fs.existsSync(path.join(outDir, 'calls.csv')));
  r = await lr.tick({}); chk('③ 도는 동안 두 번째를 시작하지 않음', r.started === false && launched === 1);
  chk('③ 도는 동안 원본 그대로', tree() === t0);
  const pid = lr.load().run.childPid; try { if (process.platform === 'win32') cp.spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true }); else process.kill(pid, 'SIGKILL'); } catch { }
  await wait(() => !lr.load().run);
  chk('③ 도중 종료 = 원본 폴더 그대로, 임시 폴더 지움, db 원본 남음, 대기열 유지', tree() === t0 && !fs.existsSync(outDir) && R('Doc/asisfacts/db/meta.csv') === 'db' && lr.load().queue.length === 1 && lr.load().queue[0].tries === 1);
  chk('③ events.jsonl longrun.start, longrun.end 기록', evs('longrun.start').length === 1 && evs('longrun.end').length === 1 && evs('longrun.end')[0].ok === false && evs('longrun.end')[0].ms_run >= 0);
  await gap(); mode = 'fail'; await lr.tick({}); await wait(() => !lr.load().run);
  chk('③ 2번 실패 = 대기열에서 빼고 사람 확인, 원본 그대로', tree() === t0 && !lr.load().queue.length && im.get(pr.id).needsUser === true && /재추출 2번 실패/.test(last(pr.id)), last(pr.id));

  // ④ 창이 닫혀 끊김
  reset(); prop('20261128171003_SELF'); lr.request(im.get(pr.id), { why: 'x', checks: [CK] }); const st = lr.load(); const wk = path.join(workBase, '20200101000000'); fs.mkdirSync(path.join(wk, 'out'), { recursive: true });
  const put = run => { st.run = Object.assign({ ms: Date.now(), work: wk, ids: [pr.id], ownerPid: 999999, childPid: 999999, log: '' }, run); W('.vibe/orch/longrun/state.json', JSON.stringify(st)); };
  put({ phase: 'run', ownerPid: process.ppid }); chk('④ 다른 창이 맡은 실행은 건드리지 않음', lr.recover() === '' && !!lr.load().run);
  put({ phase: 'run' }); chk('④ 실행 도중 끊김 = 임시 폴더만 버리고 대기열 유지', lr.recover() === 'interrupted' && !fs.existsSync(wk) && lr.load().queue.length === 1 && tree() === t0);
  // 교체 도중 끊김: b.csv 는 옮긴 뒤, c.csv 는 새로 넣은 뒤
  fs.mkdirSync(path.join(wk, 'prev', 'screens', 'S1'), { recursive: true }); fs.mkdirSync(path.join(wk, 'out', 'screens', 'S1'), { recursive: true });
  fs.renameSync(path.join(root, 'Doc/asisfacts/screens/S1/b.csv'), path.join(wk, 'prev/screens/S1/b.csv')); W('Doc/asisfacts/screens/S1/b.csv', 'b-new'); W('Doc/asisfacts/screens/S2/c.csv', 'c-new');
  fs.writeFileSync(path.join(wk, 'swap.json'), JSON.stringify([{ rel: 'screens/S1/b.csv', had: true }, { rel: 'screens/S2/c.csv', had: false }, { rel: 'calls.csv', had: true }]));
  put({ phase: 'swap' }); chk('④ 교체 도중 끊김 = 원본 되돌리고 교체 대기', lr.recover() === 'ready' && tree() === t0, lr.load().run.phase);
  reset(); fs.rmSync(wk, { recursive: true, force: true });

  // ⑤ 성공: 한 번에 교체, 확인, 종결
  await gap(); mode = 'ok'; rows = HEAD + row(1, 'MATCH', 'Sql.ExcuteProcedure'); prop('20261128171003_SELF'); { const q = im.get(pr.id); lr.request(q, { why: 'x', checks: [CK] }); im.save(q); }
  t0 = tree(); await new Promise(x => setTimeout(x, 30)); await lr.tick({}); await wait(() => lr.load().run && lr.load().run.phase === 'ready');
  chk('⑤ 끝나도 교체 전까지 원본 그대로', tree() === t0);
  r = await lr.tick({ chainBusy: true }); chk('⑤ 측정 체인이 돌면 교체를 미룸', r.swapped === false && tree() === t0);
  init({ onMove: rel => { if (rel === 'screens/S2/c.csv') throw new Error('EBUSY 시험'); } }); r = await lr.tick({});
  chk('⑤ 교체 도중 오류 = 전부 되돌리고 다시 대기', r.swapped === false && tree() === t0 && lr.load().run.phase === 'ready' && lr.load().run.swapTries === 1);
  init(); r = await lr.tick({}); const bk = lr.load().last.backup;
  chk('⑤ 교체: 바뀐 파일 새 판, 다른 도구 파일 유지, 교체 전 사본 남음', r.swapped === true && R('Doc/asisfacts/calls.csv') === 'calls-new' && R('Doc/asisfacts/screens/S1/b.csv') === 'b-new' && R('Doc/asisfacts/screens/S2/c.csv') === 'c-new' && R('Doc/asisfacts/agent/keep.md') === 'keep' && R('Doc/asisfacts/db/meta.csv') === 'db' && fs.readFileSync(path.join(bk, 'calls.csv'), 'utf8') === 'calls-old', bk);
  chk('⑤ 임시 결과 정리(교체 전 사본만 남음)', fs.readdirSync(path.dirname(bk)).join() === 'prev');
  chk('⑤ 확인 통과 = 종결 이력 1줄, 대기열 빔, longrun.end ok', r.checked.length === 1 && r.checked[0].result === 'pass' && /종결\. via DataNoSql 0건/.test(last(pr.id)) && im.get(pr.id).status === 'applied' && !lr.load().queue.length && evs('longrun.end').pop().ok === true, last(pr.id));

  // ⑥ 반영한 안의 결과가 기대와 다름 = 남은 수치 이력, 다시 진단. 도는 중에 들어온 요청은 앞 결과로 확인하지 않음
  await gap(); rows = HEAD + row(1, 'UNRESOLVED', 'DataNoSql.X'); prop('20261129000002_SELF'); { const q = im.get('20261129000002_SELF'); lr.request(q, { why: 'x', checks: [CK] }); im.save(q); }
  await new Promise(x => setTimeout(x, 30)); await lr.tick({}); prop('20261129000003_SELF'); { const q = im.get('20261129000003_SELF'); lr.request(q, { why: 'x', checks: [CK] }); im.save(q); }
  await wait(() => lr.load().run && lr.load().run.phase === 'ready'); const n1 = launched; await gap(); r = await lr.tick({});
  const p2 = im.get('20261129000002_SELF');
  chk('⑥ 남은 수치 = 이력 1줄, 다시 진단 대기', p2.status === 'apply-failed' && p2.repair === null && /남은 수치 via DataNoSql 1건/.test(last(p2.id)), last(p2.id));
  chk('⑥ 도는 중에 들어온 요청은 앞 결과로 확인하지 않고 새로 돌림', r.checked.map(x => x.id).join() === p2.id && !im.get('20261129000003_SELF').history.length && launched === n1 + 1 && r.started === true);
  await wait(() => lr.load().run && lr.load().run.phase === 'ready');
  // ⑦ 도는 동안 사람이 재추출을 끝냄 = 교체하지 않고 그 결과로 확인
  W('Doc/asisfacts/foxquery_endpoints.csv', 'human'); W('Doc/asisfacts/endpoint_usage.csv', HEAD + row(1, 'MATCH', 'Z')); r = await lr.tick({});
  chk('⑦ 원본이 도중에 바뀌면 교체 안 함, 그 결과로 확인', r.swapped === false && R('Doc/asisfacts/foxquery_endpoints.csv') === 'human' && r.checked.map(x => `${x.id} ${x.result}`).join() === '20261129000003_SELF pass', JSON.stringify(r));
  harness({ longRunEnabled: false }); prop('20261128235138_SELF', CASE1); r = await lr.tick({}); chk('⑧ 끄면 아무것도 하지 않음', r.checked.length === 0 && im.get('20261128235138_SELF').status === 'apply-failed');
  // ⑨ 개선안 20261202062339_SELF: Doc/asisfacts 대상 안, totals 항목
  harness(); reset(); const D = 'Doc/asisfacts'; const TC = { total: 'INPUT_MIXED', op: 'eq', expect: 0 }; const X9 = '20261201182200_SELF';
  prop(X9, { targets: [D], verify: 'facts_scan.py INPUT_MIXED 0, INPUT_STALE 0 → 1' }); const rq = lr.request(im.get(X9), { why: 'x', checks: [TC, { total: 'UNRESOLVED', op: 'eq', expect: 0 }] });
  chk('⑨ Doc/asisfacts 대상 안의 요청을 받음(바로 아래 csv, screens 포함, total 은 INPUT_* 만, 글에서 INPUT_MIXED 0 뽑음)', /확인 항목 1개/.test(rq) && lr.load().queue.length === 1 && [`${D}/`, `${D}/calls.csv`, `${D}/screens/S1/a.csv`].every(t => lr.isFacts([t])) && /Doc\/asisfacts 가 있다/.test(lr.promptLines([D]).join('\n')) && lr.deriveChecks(im.get(X9)).map(c => c.total).join() === 'INPUT_MIXED', rq);
  reset(); chk('⑨ tools/Docs, Doc/asisfacts/db, agent 대상 요청은 거절 유지', ['tools/Docs/a.py', `${D}/db`, `${D}/db/meta.csv`, `${D}/agent/keep.md`].every(t => lr.request({ id: 'x', targets: [t] }, { why: 'x', checks: [TC] }) === '') && !lr.load().queue.length);
  const failed = { status: 'apply-failed', targets: [D], verify: 'facts_scan.py INPUT_MIXED 0', longrun: { checks: [TC] } }; prop(X9, failed); groups = lr.groupMap({ clusters: [{ key: 'U|05a0ded7|a', count: 2 }], totals: { INPUT_MIXED: 13 } }); let s9 = await lr.settle(X9, '시험');
  chk('⑨ total INPUT_MIXED 13 = 남은 수치 기록, 종결 안 함', s9.result === 'fail' && groups['U|05a0ded7'] === 2 && im.get(X9).status === 'apply-failed' && /남은 수치 INPUT_MIXED 13건\(기대 0\)/.test(last(X9)), last(X9));
  prop(X9, failed); groups = lr.groupMap({ clusters: [], totals: { INPUT_MIXED: null } }); s9 = await lr.settle(X9, '시험');
  chk('⑨ total 키가 없으면(값 null) 미측정, 종결 안 함', s9.result === 'unknown' && !('T|INPUT_MIXED' in groups) && im.get(X9).status === 'apply-failed' && /INPUT_MIXED 미측정/.test(last(X9)), last(X9));
  sc.dispose(); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); try { fs.rmSync(root, { recursive: true, force: true }); } catch { } process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
