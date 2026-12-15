// orch-agent.js 사전 진단(prediag) 시험. 개선안 20261201160652_VISION
//   개선안 반영이 자리(reserve)를 잡은 동안 난 사건 = 읽기 전용 진단 1건을 먼저 시작, release 뒤 조치 1회(사전 진단 결과를 지시문에 넣음)
//   사용: node test/t_orch_agent_prediag.js <VibeManager 폴더>
//   사전 진단 실행은 agent.runClaude 를 바꿔 끼워 조건(도구, wave)을 보고, 조치 실행은 가짜 claude 로 돌림. 실제 Claude 호출 없음
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agpd-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 20, agentTimeoutMin: 1, agentAllIncidents: false, incImmediate: false } })); // 2026-12-10 incImmediate false = 종전 사전 진단 동작 시험(같이 조치는 t_orch_agent_parinc.js)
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
const pdCalls = []; let pdResolve = null;
agent.runClaude = (prompt, opts) => new Promise(res => { pdCalls.push({ prompt, opts }); pdResolve = res; });
const pdDone = j => { const f = pdResolve; pdResolve = null; f({ ok: true, code: 0, text: '```json\n' + JSON.stringify(j) + '\n```', tools: ['Read', 'Grep'], log: '.vibe/logs/x.log' }); };
const pdFail = () => { const f = pdResolve; pdResolve = null; f({ ok: false, code: 1, text: '', tools: ['Read'], stoppedBy: '', log: '' }); };
const starts = id => (watch.get(id).actions || []).filter(a => /^Claude 조치 시작/.test(String(a.what || ''))).length;
// 실제 사건 2건 모양(.vibe/orch/incidents/20261201_065845_R1_SSP0005.json, 20261130_135214_R1_DMF0051.json)
const SSP = () => watch.raise('R1', { screen: 'SSP0005', sig: 'S8.checklistRun | [FAIL] smoke 결과 — 실행 실패 · rc=N', title: '1. CheckList 측정 실패 (exit 6) — 🔎 CheckList 전체기능 재점검', detail: '[FAIL] smoke 결과(Doc/e2e/results/<ID>/_summary.csv · 없으면 공용) — 실행 실패 · rc=6 · 11s', evidence: { runId: 'SSP0005_1796075851121', task: 'S8.checklistRun', actor: 'script', failFrom: 'run', repairs: 0 } });
const DMF = (n) => watch.raise('R1', { screen: 'DMF0051', sig: `UD.prep | [FAIL] <ID> UI 캡처 없음 ${n}`, title: '준비 실패 (exit 4) — 📐 UI 설계서', detail: '[FAIL] DMF0051 UI 캡처 없음. Doc/UserManual/*/captures/DMF0051.png 가 없고 업무 입력의 캡처 파일에서도 찾지 못함', evidence: { runId: `DMF0051_179601433365${n}`, task: 'UD.prep', actor: 'script', failFrom: 'run', repairs: 0 } });
(async () => {
  await sleep(500);
  // 1) 자리를 쥔 상태(개선안 반영 중) 사건 2건 = 사전 진단 1건만 시작, 읽기 전용 도구, 조치 0건
  const tok = agent.reserve('20261201160652_VISION');
  chk('자리 잡기', !!tok);
  const a = SSP(); await sleep(150); const b = DMF(1);
  await waitFor(() => pdCalls.length >= 1, 5000); await sleep(600);
  const o = (pdCalls[0] || {}).opts || {};
  chk('사전 진단 1건 시작(사건 2건 중 앞 사건)', pdCalls.length === 1 && o.wave === `prediag_${a.id}`, `${pdCalls.length} ${o.wave}`);
  chk('쓰기 도구 0개(Read, Glob, Grep 만, 편집 자동 허용 아님)', o.allowedTools === 'Read,Glob,Grep' && !/Edit|Write|Bash|PowerShell/.test(o.allowedTools) && o.permissionMode === 'default', `${o.allowedTools} ${o.permissionMode}`);
  chk('읽기 전용 지시문', /읽기 전용 사전 진단/.test((pdCalls[0] || {}).prompt || '') && /파일 수정, 프로세스 중지, 다시 실행/.test((pdCalls[0] || {}).prompt || ''));
  chk('사건에 반영 중 진단 시작 기록', (watch.get(a.id).actions || []).some(x => /^반영 중이라 진단 먼저 시작/.test(x.what)) && watch.get(a.id).prediag.status === 'running');
  chk('자리를 쥔 동안 조치 0건', calls().length === 0 && starts(a.id) === 0 && starts(b.id) === 0, calls().join(','));
  pdDone({ cause_class: 'engine', cause: 'smoke 결과 파일 경로 결함', evidence: ['tools/Harness/verify/smoke.py:10'], fix_files: ['tools/Harness/verify/smoke.py'] });
  await waitFor(() => watch.get(a.id).prediag.status === 'done', 3000); await sleep(300);
  chk('사전 진단 결과 저장', watch.get(a.id).prediag.status === 'done' && watch.get(a.id).prediag.fix_files[0] === 'tools/Harness/verify/smoke.py', JSON.stringify(watch.get(a.id).prediag));
  chk('같은 자리에서 두 번째 사전 진단 없음', pdCalls.length === 1 && !watch.get(b.id).prediag);
  // 2) release 뒤 사건마다 조치 1회, 앞 사건 지시문에 사전 진단 결과
  agent.release(tok);
  await waitFor(() => watch.get(a.id).status === 'resolved' && watch.get(b.id).status === 'resolved', 20000);
  chk('release 뒤 claudeAction 사건마다 1회', starts(a.id) === 1 && starts(b.id) === 1 && calls().length === 2, calls().join(','));
  chk('조치 지시문에 사전 진단 결과(진단한 사건만)', calls().includes(`pd ${a.id}`) && calls().includes(`np ${b.id}`), calls().join(','));
  chk('사전 진단은 조치 실행을 바꿔 끼운 쪽으로만 감(조치는 가짜 claude)', pdCalls.length === 1);
  // 3) 자리가 먼저 남 = 조치는 사전 진단 끝을 기다림, 사전 진단 실패 = 종전 조치
  const tok2 = agent.reserve('X_VISION'); const c = DMF(2);
  await waitFor(() => pdCalls.length >= 2, 5000);
  chk('두 번째 자리에서 사전 진단 시작', pdCalls.length === 2 && pdCalls[1].opts.wave === `prediag_${c.id}`);
  agent.release(tok2); await sleep(1500);
  chk('사전 진단이 도는 동안 조치 시작 안 함', starts(c.id) === 0 && calls().length === 2, calls().join(','));
  pdFail();
  await waitFor(() => watch.get(c.id).status === 'resolved', 20000);
  chk('사전 진단 실패 = 기록만, 종전 조치', watch.get(c.id).prediag.status === 'fail' && (watch.get(c.id).actions || []).some(x => /^사전 진단 실패.*종전 조치로 진행/.test(x.what)) && starts(c.id) === 1 && calls().includes(`np ${c.id}`), calls().join(','));
  // 4) agentRules 밖(R12) = 사전 진단 0건
  const tok3 = agent.reserve('Y_VISION'); const n0 = pdCalls.length;
  const r12 = watch.raise('R12', { screen: 'ALL', sig: 'R12|selfcheck|t', title: '자가진단 결과', evidence: { runId: 'ALL_1' } });
  await sleep(1200);
  chk('agentRules 밖(R12) 사전 진단 0건', pdCalls.length === n0 && !watch.get(r12.id).prediag, String(pdCalls.length - n0));
  agent.release(tok3); await sleep(800);
  // 5) 자리를 쥔 반영이 없음 = 종전 순서(바로 조치, 사전 진단 없음)
  const d = DMF(3); const n1 = pdCalls.length;
  await waitFor(() => watch.get(d.id).status === 'resolved', 20000);
  chk('held 없음 = 종전 순서', pdCalls.length === n1 && !watch.get(d.id).prediag && starts(d.id) === 1 && calls().includes(`np ${d.id}`), calls().join(','));
  // 6) prediagNote: 실패나 없음 = 빈 글
  chk('사전 진단 글(없음, 실패 = 빈 글)', agent.prediagNote({}) === '' && agent.prediagNote({ prediag: { status: 'fail' } }) === '');
  console.log(ok ? 'ALL PASS' : 'SOME FAIL');
  agent.dispose(); try { watch.dispose && watch.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
