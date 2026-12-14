// 에이전트 진단 대기열 저장·되살리기(2026-11-20): 자가 복구가 넘긴 사건(R14 20261120_160650)이 창 다시 로드 때 메모리 대기열과 함께 사라져 '조치 중'으로 멈춘 결함
//   · enqueue = .vibe/orch/agent_queue.json 에 기록 · restoreQueue = 해결 안 된 사건만 다시 넣고 '조치 중'은 '열림'으로 · 해결된 사건·없는 사건은 건너뜀
//   · 개선안 20261130215843_VISION: 실행 중 사건 저장 · 창 종료 끊김(열림, 시도 수 원복) · dispose 뒤 drain 중단 · 풀린 사건 건너뜀(사람이 누른 실행은 열림으로 바꾼 뒤 시작)
//   사용: node test/t_orch_agent_persist.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agp-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } })); // 진단 실행은 하지 않음(대기열만 시험)
fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000 });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const qf = path.join(vibeDir, 'orch', 'agent_queue.json'); const rq = () => { try { return JSON.parse(fs.readFileSync(qf, 'utf8')); } catch { return null; } };
const sleep = t => new Promise(r => setTimeout(r, t)); const waitFor = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await sleep(100); } return false; };
(async () => {
  const a = watch.raise('R14', { screen: 'SCP0028', sig: 'R14|t|1', title: '시험 사건 A', evidence: {} });
  const b = watch.raise('R1', { screen: 'SCP0005', sig: 'R1|t|2', title: '시험 사건 B', evidence: {} });
  const c = watch.raise('R1', { screen: 'SSP0005', sig: 'R1|t|3', title: '시험 사건 C', evidence: {} });
  const ia = (a && a.id) || a; const ib = (b && b.id) || b; const ic = (c && c.id) || c;
  chk('시험 사건 3건 생성', !!(ia && ib && ic), JSON.stringify([ia, ib, ic]));
  agent.enqueue(ia, false);
  const q1 = rq(); chk('enqueue = 파일에 기록', Array.isArray(q1) && q1.some(x => x.id === ia), JSON.stringify(q1));
  // 창 다시 로드 모의: 파일에 3건(조치 중 · 해결 · 없는 사건)을 두고 되살림
  watch.update(ia, { status: 'acting' }, { by: '시험', what: '자가 복구 중' });
  watch.update(ib, { status: 'resolved' }, { by: '시험', what: '해결' });
  await new Promise(r => setTimeout(r, 200)); // 앞 drain 이 끝나게(agentEnabled false = 건너뜀)
  fs.writeFileSync(qf, JSON.stringify([{ id: ia, manual: false }, { id: ib, manual: false }, { id: 'NO_SUCH', manual: false }]));
  const n = agent.restoreQueue();
  chk('해결 안 된 사건만 되살림(1건)', n === 1, n);
  chk('조치 중이던 사건 = 열림으로 되돌림', (watch.get(ia) || {}).status === 'open', (watch.get(ia) || {}).status);
  chk('해결된 사건은 그대로', (watch.get(ib) || {}).status === 'resolved');
  const q2 = rq(); chk('되살린 뒤 파일에 그 사건만', Array.isArray(q2) && q2.length >= 1 && q2.every(x => x.id === ia), JSON.stringify(q2));
  // 개선안 20261130215843_VISION: 가짜 claude 로 실제 프로세스를 띄워 확인(hang = 답 없이 대기, ok = 결과 JSON)
  await sleep(300); // 되살린 사건의 drain 이 끝나게(agentEnabled false = 건너뜀)
  // 개선안 20261201033659_SELF: 확장 프로세스가 claude 종료 전에 끝나 running 으로 남은 사건 = 되살릴 때 그 시도 1회를 뺌. 대기만 하던 사건은 시도 수 그대로
  {
    const af = path.join(vibeDir, 'orch', 'agent_attempts.json'); const sigA = 'R14|t|1'; const sigC = 'R1|t|3'; const t1 = Date.now() - 60000; const t2 = Date.now() - 1000; const t3 = Date.now() - 2000;
    fs.writeFileSync(af, JSON.stringify({ [sigA]: [t1, t2], [sigC]: [t3] }));
    watch.update(ia, { status: 'acting' }, { by: '시험', what: '조치 중(창 종료 모의)' }); watch.update(ic, { status: 'acting' }, { by: '시험', what: '조치 중(대기 항목 모의)' });
    fs.writeFileSync(qf, JSON.stringify([{ id: ia, manual: false, extra: '', running: true, attMs: t2 }, { id: ic, manual: false, extra: '' }]));
    agent.restoreQueue(); const ah = JSON.parse(fs.readFileSync(af, 'utf8'));
    chk('running 사건 되살림 = 그 시도 1회 뺌(2 → 1, 앞 시도 남음)', JSON.stringify(ah[sigA]) === JSON.stringify([t1]), JSON.stringify(ah[sigA]));
    chk('running 아닌 사건 되살림 = 시도 수 그대로(1)', JSON.stringify(ah[sigC]) === JSON.stringify([t3]), JSON.stringify(ah[sigC]));
    chk('running 사건 되살림 = 열림', (watch.get(ia) || {}).status === 'open', (watch.get(ia) || {}).status);
    fs.writeFileSync(af, '{}'); watch.update(ic, { status: 'open' }, { by: '시험', what: '열림' }); await sleep(300);
  }
  const fake = path.join(root, 'fake.js');
  fs.writeFileSync(fake, [
    "const fs=require('fs');let d=false;process.stdin.on('data',()=>{if(d)return;d=true;fs.appendFileSync('.vibe/calls.txt','x\\n');",
    "const out=o=>console.log(JSON.stringify(o));out({type:'system',subtype:'init',session_id:'s'});",
    "if(fs.readFileSync('.vibe/mode.txt','utf8')==='hang'){setInterval(()=>{},1000);return;}",
    "out({type:'assistant',message:{content:[{type:'text',text:'```json\\n'+JSON.stringify({cause_class:'env',cause:'c',status:'resolved'})+'\\n```'}]}});out({type:'result',is_error:false,session_id:'s'});setTimeout(()=>process.exit(0),30);});",
  ].join('\n'));
  p.claude = path.join(root, 'fake.cmd'); fs.writeFileSync(p.claude, `@node "${fake}" %*\r\n`);
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: true, agentTimeoutMin: 1, agentMaxPerHour: 50 } }));
  const mode = m => fs.writeFileSync(path.join(vibeDir, 'mode.txt'), m); const calls = () => { try { return fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').trim().split('\n').length; } catch { return 0; } };
  const att = sig => { try { return (JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'agent_attempts.json'), 'utf8'))[sig] || []).length; } catch { return 0; } };
  const mk = n => watch.raise('R1', { screen: 'SCP0005', sig: `R1|v|${n}`, title: `시험 사건 V${n}`, evidence: {} }).id;
  await waitFor(() => !agent.status().busy && !agent.status().queued);
  const off = agent.status().queued; chk('새 시험 앞 대기열 0', off === 0, off);
  // ① 실행 중 사건 저장
  mode('hang'); const v1 = mk(1); await waitFor(() => calls() === 1);
  const q3 = rq(); chk('실행 중 사건이 agent_queue.json 에 남음', !!(q3 && q3.some(x => x.id === v1 && x.running)), JSON.stringify(q3));
  chk('조치 시작 때 시도 1회', att('R1|v|1') === 1, att('R1|v|1'));
  chk('실행 중 항목에 시도 시각(attMs) 저장', !!(q3 && q3.some(x => x.id === v1 && x.running && Number(x.attMs) > 0)), JSON.stringify(q3)); // 개선안 20261201033659_SELF
  // 개선안 20261201150350_SELF: 되살리기는 지금 조치 중인 사건을 건너뜀
  agent.restoreQueue(); const gr = watch.get(v1);
  chk('되살리기 = 실행 중 사건 상태 그대로(acting)', gr.status === 'acting' && agent.status().current === v1, `${gr.status} ${agent.status().current}`);
  chk('되살리기 = 실행 중 사건에 되살림 기록 0건', !gr.actions.some(x => /대기열 되살림/.test(x.what || '')), gr.actions.map(x => x.what).join(' | '));
  // ② 창 종료 끊김 + ③ dispose 뒤 다음 사건을 꺼내지 않음
  const v2 = mk(2); agent.dispose(); await waitFor(() => !agent.status().busy); await sleep(400);
  const g1 = watch.get(v1); const last = g1.actions[g1.actions.length - 1].what;
  chk('창 종료 끊김 = 열림', g1.status === 'open' && last === '창 종료로 끊김, 창이 다시 열리면 이어서', `${g1.status} ${last}`);
  chk('창 종료 끊김 = 시도 수 원복', att('R1|v|1') === 0, att('R1|v|1'));
  chk('dispose 뒤 다음 사건 시작 안 함', calls() === 1 && watch.get(v2).status === 'open' && agent.status().queued === 2, `${calls()} ${watch.get(v2).status} ${agent.status().queued}`);
  const q4 = rq(); chk('끊긴 사건이 맨 앞, 다음 사건도 파일에 남음', JSON.stringify((q4 || []).map(x => x.id)) === JSON.stringify([v1, v2]) && !q4.some(x => x.running), JSON.stringify(q4));
  // 다시 열면 이어서 진행
  mode('ok'); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 50 });
  await waitFor(() => watch.get(v1).status === 'resolved' && watch.get(v2).status === 'resolved' && !agent.status().busy);
  chk('다시 열면 두 사건을 이어서 조치', watch.get(v1).status === 'resolved' && watch.get(v2).status === 'resolved' && calls() === 3, `${watch.get(v1).status} ${watch.get(v2).status} ${calls()}`);
  const q5 = rq(); chk('끝난 사건은 파일에서 빠짐', Array.isArray(q5) && q5.length === 0, JSON.stringify(q5));
  // ④ 기다리는 사이 풀린 사건은 manual 이어도 건너뜀 · 풀린 사건을 사람이 누르면 열림으로 바꾼 뒤 시작
  watch.update(ic, { status: 'open' }, { by: '시험', what: '열림' }); const tok = agent.reserve('시험', { manual: true }); agent.enqueue(ic, true);
  watch.update(ic, { status: 'resolved' }, { by: '시험', what: '대기 중 풀림' }); agent.release(tok); await sleep(600);
  chk('기다리는 사이 풀린 사건 건너뜀(manual)', calls() === 3 && watch.get(ic).status === 'resolved' && agent.status().queued === 0, `${calls()} ${watch.get(ic).status}`);
  agent.enqueue(ic, true); await waitFor(() => calls() === 4 && !agent.status().busy);
  chk('풀린 사건을 사람이 누르면 열림으로 바꾼 뒤 시작', calls() === 4 && watch.get(ic).actions.some(x => /resolved → open/.test(x.what)), calls());
  try { agent.dispose(); } catch { } try { watch.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
