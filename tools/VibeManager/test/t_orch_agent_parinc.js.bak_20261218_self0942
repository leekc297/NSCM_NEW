// orch-agent.js 반영 중 같이 조치(parInc) 시험. 2026-12-10 사용자 지시 '수행 중인 작업을 감시하면서 오류나 버그가 있으면 즉시 보완'
//   개선안 반영이 자리(reserve)를 잡은 동안 난 사건 = 읽기 전용 진단 1건을 먼저 시작, release 뒤 조치 1회(사전 진단 결과를 지시문에 넣음)
//   사용: node test/t_orch_agent_prediag.js <VibeManager 폴더>
//   사전 진단 실행은 agent.runClaude 를 바꿔 끼워 조건(도구, wave)을 보고, 조치 실행은 가짜 claude 로 돌림. 실제 Claude 호출 없음
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agpi-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 20, agentTimeoutMin: 1, agentAllIncidents: false } })); // 2026-12-10 incImmediate false = 종전 사전 진단 동작 시험(같이 조치는 t_orch_agent_parinc.js)
fs.mkdirSync(path.join(root, 'Doc', 'e2e'), { recursive: true });
// 가짜 claude(조치 실행): 받은 지시문에 사전 진단 결과가 있었는지와 사건 ID 를 calls.txt 에 남기고 resolved 결과를 냄
const fake = W('fake_claude.js', `
const fs=require('fs'),path=require('path');let inp='';let done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});
function go(){if(done)return;done=true;let t='';try{t=JSON.parse(inp.split('\\n')[0]).message.content[0].text;}catch(e){}
 const m=/"id": "([^"]+)"/.exec(t);fs.mkdirSync('.vibe',{recursive:true});fs.appendFileSync(path.join('.vibe','calls.txt'),(t.includes('[사전 진단 ')?'pd ':'np ')+(m?m[1]:'-')+'\\n');
 const out=o=>console.log(JSON.stringify(o));out({type:'system',subtype:'init',session_id:'s'});
 out({type:'assistant',message:{content:[{type:'text',text:'\`\`\`json\\n'+JSON.stringify({cause_class:'engine',cause:'c',actions:[],changed_files:[],verify:'v',status:'resolved',next_for_user:''})+'\\n\`\`\`'}]}});
 out({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0,session_id:'s'});setTimeout(()=>process.exit(0),50);}
`);
const fakeCmd = W('fake_claude.cmd', `@node "${fake}" %*\r\n`);
const calls = () => { try { return fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').trim().split('\n').filter(Boolean); } catch { return []; } };
const p = { root, vibeDir, claude: fakeCmd, claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 300 });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sleep = t => new Promise(r => setTimeout(r, t));
const waitFor = async (fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await sleep(100); } return false; };
// 사전 진단 실행 바꿔 끼우기: 부른 지시문, 옵션을 남기고 시험이 끝을 정함
const realRun = agent.runClaude; // 개선안 20261216213338_SELF: 단독 반영 실행이 앞 일의 child 를 덮지 않는지 볼 때 가짜 claude 로 실제 실행
const pdCalls = []; let pdResolve = null;
agent.runClaude = (prompt, opts) => new Promise(res => { pdCalls.push({ prompt, opts }); pdResolve = res; });
const pdDone = j => { const f = pdResolve; pdResolve = null; f({ ok: true, code: 0, text: '```json\n' + JSON.stringify(j) + '\n```', tools: ['Read', 'Grep'], log: '.vibe/logs/x.log' }); };
const pdFail = () => { const f = pdResolve; pdResolve = null; f({ ok: false, code: 1, text: '', tools: ['Read'], stoppedBy: '', log: '' }); };
const starts = id => (watch.get(id).actions || []).filter(a => /^Claude 조치 시작/.test(String(a.what || ''))).length;
// 실제 사건 2건 모양(.vibe/orch/incidents/20261201_065845_R1_SSP0005.json, 20261130_135214_R1_DMF0051.json)
const SSP = () => watch.raise('R1', { screen: 'SSP0005', sig: 'S8.checklistRun | [FAIL] smoke 결과 — 실행 실패 · rc=N', title: '1. CheckList 측정 실패 (exit 6) — 🔎 CheckList 전체기능 재점검', detail: '[FAIL] smoke 결과(Doc/e2e/results/<ID>/_summary.csv · 없으면 공용) — 실행 실패 · rc=6 · 11s', evidence: { runId: 'SSP0005_1796075851121', task: 'S8.checklistRun', actor: 'script', failFrom: 'run', repairs: 0 } });
const DMF = (n) => watch.raise('R1', { screen: 'DMF0051', sig: `UD.prep | [FAIL] <ID> UI 캡처 없음 ${n}`, title: '준비 실패 (exit 4) — 📐 UI 설계서', detail: '[FAIL] DMF0051 UI 캡처 없음. Doc/UserManual/*/captures/DMF0051.png 가 없고 업무 입력의 캡처 파일에서도 찾지 못함', evidence: { runId: `DMF0051_179601433365${n}`, task: 'UD.prep', actor: 'script', failFrom: 'run', repairs: 0 } });
const sc = require(path.join(dir, 'orch-selfcheck')); let loadGood = false; sc.loadOk = () => loadGood;
(async () => {
  await sleep(500);
  // 1) 반영이 자리를 쥠 + 부하 초과 = 종전처럼 사전 진단만, 조치 0건
  const tok = agent.reserve('PROP_X'); chk('자리 잡기', !!tok);
  const a = SSP(); await waitFor(() => pdCalls.length >= 1, 5000); await sleep(400);
  chk('부하 초과 = 사전 진단만, 조치 0건', pdCalls.length === 1 && calls().length === 0 && starts(a.id) === 0, `${pdCalls.length} ${calls().join(',')}`);
  pdFail(); await sleep(500);
  // 2) 부하 기준 안 = 반영 자리를 쥔 채로 바로 조치(wave inc_<사건>), 반영 자리는 그대로
  loadGood = true; agent.kick();
  await waitFor(() => watch.get(a.id).status === 'resolved', 20000);
  chk('부하 기준 안 = 반영 중에도 바로 조치 1회, 해결', starts(a.id) === 1 && watch.get(a.id).status === 'resolved' && calls().includes(`np ${a.id}`), calls().join(','));
  chk('같이 조치 시작 기록', (watch.get(a.id).actions || []).length > 0);
  chk('대기열에서 빠짐', !agent.queueList().some(q => q.id === a.id), JSON.stringify(agent.queueList()));
  chk('반영 자리 유지(held)', agent.status().busy === true);
  // 3) 새 사건 = 들어오자마자 같이 조치
  const b = DMF(1); await waitFor(() => watch.get(b.id).status === 'resolved', 20000);
  chk('반영 중 새 사건 = 바로 조치', starts(b.id) === 1 && watch.get(b.id).status === 'resolved', calls().join(','));
  agent.release(tok); await sleep(300);
  chk('release 뒤 같은 사건 다시 조치 없음', starts(a.id) === 1 && starts(b.id) === 1);
  // 4) 개선안 20261216213338_SELF(원래 안 20261212131316_INC): 사건 조치나 점검이 자리를 쓰는 동안 자동 반영이 자리를 따로 잡음(side)
  const HJ = path.join(root, 'tools/Harness/harness.json'); const hj0 = fs.readFileSync(HJ, 'utf8');
  let endT = null; const talk = agent.withLock('대화', () => new Promise(r => { endT = r; })); await sleep(50); loadGood = true;
  chk('대화 중 = null', agent.reserve('prop_S6') === null); endT(); await talk;
  let endFront = null; const front = agent.withLock('20261212_130000_R12_ALL', () => new Promise(r => { endFront = r; })); await sleep(50);
  loadGood = true; const s1 = agent.reserve('prop_S1'); chk('사건 조치 중 + 부하 기준 안 = reserve 가 표를 줌', !!s1 && s1.side === true && agent.status().current === '20261212_130000_R12_ALL', agent.status().current);
  chk('따로 잡은 자리 = 같은 id withLock 바로 실행, current 그대로', (await agent.withLock('prop_S1', async () => agent.status().current)) === '20261212_130000_R12_ALL' && agent.sideHeld('prop_S1'));
  chk('이미 held = 다른 반영 거절', agent.reserve('prop_S2') === null && /AI 자리 사용 중/.test(agent.sideWhy('prop_S2')));
  agent.release(s1); chk('반영이 먼저 끝나도 앞 일의 current 유지', agent.status().current === '20261212_130000_R12_ALL' && agent.status().busy === true);
  loadGood = false; chk('부하 초과 = null', agent.reserve('prop_S3') === null && agent.sideWhy('prop_S3') === 'AI 자리 사용 중(20261212_130000_R12_ALL)');
  loadGood = true; fs.writeFileSync(HJ, JSON.stringify(Object.assign(JSON.parse(hj0), { orch: Object.assign(JSON.parse(hj0).orch, { applyWithAgent: false }) }))); agent.status();
  chk('applyWithAgent false = null', agent.reserve('prop_S4') === null); fs.writeFileSync(HJ, hj0); agent.status();
  const s5 = agent.reserve('prop_S5'); chk('표 다시 받음', !!s5);
  loadGood = false; endFront(); await front; await sleep(200);
  const c = DMF(9); agent.kick(); await sleep(600);
  chk('앞 일이 먼저 끝나도 held 유지, 새 사건이 주 자리를 잡지 않음', agent.status().busy === true && agent.status().current !== c.id && starts(c.id) === 0, agent.status().current);
  agent.release(s5); await sleep(100);
  // 5) 단독 반영 실행(wave = 안 id) 뒤 앞 일의 childPid 불변
  loadGood = true; await waitFor(() => { if (pdResolve) pdFail(); return watch.get(c.id).status === 'resolved'; }, 30000); await waitFor(() => !agent.status().busy && !agent.queueList().length, 20000); await sleep(200);
  let endF2 = () => { }; const f2 = agent.withLock('20261212_140000_R12_ALL', async () => { const rr = realRun('front', { label: '앞 일' }); await new Promise(r => { endF2 = r; }); return rr; });
  await waitFor(() => agent._slot().childPid > 0, 5000); const pid0 = agent._slot().childPid;
  loadGood = true; const s7 = agent.reserve('prop_S7');
  await realRun('side', { label: '개선안 반영 S7', wave: agent.sideHeld('prop_S7') ? 'S7' : '' });
  chk('단독 반영 실행 뒤 앞 일의 childPid 그대로', !!s7 && pid0 > 0 && agent._slot().childPid === pid0 && agent._slot().heldSide === true, JSON.stringify({ pid0, now: agent._slot() }));
  agent.release(s7); endF2(); await f2;
  agent.dispose(); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
