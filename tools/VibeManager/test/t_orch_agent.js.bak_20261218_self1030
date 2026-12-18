// orch-agent.js 시험 — 임시 폴더 + 가짜 claude(스트림 JSON 을 흉내 내는 node 스크립트)로 조치 흐름을 본다. 실제 Claude 호출 없음
//   사용: node test/t_orch_agent.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 10, agentTimeoutMin: 1, needUserAuto: false } }));
W('tools/Harness/verify/sort_check.py', 'ORIGINAL\n'); W('nscm-fe/src/x.ts', 'FE ORIGINAL\n'); W('.gitignore', '.vibe/\n');
fs.mkdirSync(path.join(root, 'Doc', 'e2e'), { recursive: true });
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true });
// 가짜 claude: 입력 1줄을 읽고 FAKE_MODE 에 따라 파일을 고친 뒤 결과 JSON 을 낸다
const fake = path.join(root, 'fake_claude.js');
fs.writeFileSync(fake, `
const fs=require('fs'),path=require('path');let inp='';process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});let done=false;
function go(){if(done)return;done=true;const mode=fs.existsSync(path.join('.vibe','mode.txt'))?fs.readFileSync(path.join('.vibe','mode.txt'),'utf8').trim():'ok';
 const out=o=>console.log(JSON.stringify(o));out({type:'system',subtype:'init',session_id:'sess-1'});
 if(mode==='cut'){fs.appendFileSync(path.join('.vibe','calls.txt'),mode+'\\n');out({type:'tool_progress',tool_name:'Bash',elapsed_time_seconds:30});setTimeout(()=>process.exit(1),50);return;} // 결과 줄 없이 exit 1(개선안 20261120094530_REVIEW_3)
 fs.mkdirSync('.vibe',{recursive:true});fs.appendFileSync(path.join('.vibe','calls.txt'),mode+'\\n');
 if(mode==='edit'||mode==='outside'){fs.writeFileSync(path.join('tools','Harness','verify','sort_check.py'),'FIXED\\n');fs.writeFileSync(path.join('tools','Harness','verify','new_helper.py'),'NEW\\n');}
 if(mode==='outside')fs.writeFileSync(path.join('nscm-fe','src','x.ts'),'FE CHANGED\\n');
 if(mode==='fu'){const j=fs.readFileSync(path.join('.vibe','fu.json'),'utf8');out({type:'assistant',message:{content:[{type:'text',text:'\`\`\`json\\n'+j+'\\n\`\`\`'}]}});out({type:'result',is_error:false,num_turns:1,duration_ms:10,total_cost_usd:0,session_id:'sess-1'});setTimeout(()=>process.exit(0),50);return;} // 결과 JSON 을 파일에서 읽음(개선안 20261130142048_INC)
 if(mode==='other'){const o=JSON.parse(fs.readFileSync(path.join('.vibe','other.json'),'utf8'));for(const f of o.files){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,'CHANGED '+Math.random());}for(const t of o.tools)out({type:'assistant',message:{content:[{type:'tool_use',name:t.name,input:t.input}]}});out({type:'assistant',message:{content:[{type:'text',text:'\`\`\`json\\n'+JSON.stringify(o.result)+'\\n\`\`\`'}]}});out({type:'result',is_error:false,num_turns:1,duration_ms:10,total_cost_usd:0,session_id:'sess-1'});setTimeout(()=>process.exit(0),50);return;} // 조치 중 바뀐 파일, 쓴 도구를 파일에서 읽음(개선안 20261130153320_INC)
 out({type:'assistant',message:{content:[{type:'tool_use',name:(mode==='edit'||mode==='outside')?'Edit':'Read',input:{file_path:'a.log'}},{type:'text',text:'원인 확인.\\n\`\`\`json\\n'+JSON.stringify({cause_class:'engine',cause:'sort_check.py:1 정렬 키 비교 결함',actions:[{grade:'B',what:'수정',result:'ok'}],changed_files:['tools/Harness/verify/sort_check.py'],verify:'selftest OK',status:/^prop/.test(mode)?'proposal':'resolved',next_for_user:'',proposal:mode==='prop'?{title:'FE 정렬 기준 변경',evidence:'e',targets:['nscm-fe/src/x.ts'],before_after:'a→b',verify:'v',rollback:'r'}:mode==='propauto'?{title:'정렬 검사 도구 보완',evidence:'e',targets:['tools/Harness/verify/sort_check.py'],before_after:'a→b',verify:'v',rollback:'r'}:null})+'\\n\`\`\`'}]}});
 if(mode==='noresult'){setTimeout(()=>process.exit(1),50);return;} // 결과 JSON 은 냈지만 result 줄 없이 exit 1(종료 단계에서 끊긴 경우)
 out({type:'result',is_error:false,num_turns:2,duration_ms:10,total_cost_usd:0.01,session_id:'sess-1'});setTimeout(()=>process.exit(0),50);}
`);
const fakeCmd = path.join(root, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const setMode = m => (fs.mkdirSync(path.join(root, '.vibe'), { recursive: true }), fs.writeFileSync(path.join(root, '.vibe', 'mode.txt'), m));
const calls = () => { try { return fs.readFileSync(path.join(root, '.vibe', 'calls.txt'), 'utf8').trim().split('\n').filter(Boolean).length; } catch { return 0; } };
const p = { root, vibeDir, claude: fakeCmd, claudeModel: '' };
const st = require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); /* 2026-11-26: init 5초 뒤 reloadSweep 이 손으로 올린 사건(원인 기록 없음)을 '다시 읽어 올린 중복'으로 해결해 5단계가 5초에 걸리면 실패했음. 이 시험은 reloadSweep 을 확인하지 않음 */ const notes = []; agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], notify: (inc, what) => notes.push(what), restoreDelayMs: 1500 /* 개선안 20261201150350_SELF: 기본 5초면 부하에 따라 (마)와 겹치거나 안 겹쳐 결과가 갈렸음. 겹침은 (마)에서 restoreQueue 를 직접 불러 확인 */ });
let ok = true; const chk = (name, cond, extra) => { console.log(cond ? 'PASS' : 'FAIL', name, extra || ''); if (!cond) ok = false; };
const sleep = t => new Promise(r => setTimeout(r, t));
const waitFor = async (fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await sleep(150); } return false; };
const R = f => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  chk('결과 JSON 추출', agent.lastJsonBlock('x\n```json\n{"cause_class":"env","status":"resolved"}\n```').cause_class === 'env');
  // 개선안 20261204223909_INC: 문자열 안 백틱 3개, 블록 2개, 깨진 블록
  { const B = '```';
    const inStr = 'x\n' + B + 'json\n{"cause_class":"engine","note":"' + B + 'json 표시 뒤 ' + B + ' 에서 자름","status":"proposal"}\n' + B + '\n끝';
    const r1 = agent.lastJsonBlock(inStr);
    chk('결과 JSON 추출: 문자열 안 백틱 3개 블록', !!r1 && r1.status === 'proposal' && r1.note.includes(B), JSON.stringify(r1));
    chk('jsonParseError: 문자열 안 백틱 3개 블록 = 오류 없음', agent.jsonParseError(inStr) === null);
    const two = B + 'json\n{"status":"first"}\n' + B + '\n중간\n' + B + 'json\n{"status":"second"}\n' + B;
    chk('결과 JSON 추출: 블록 2개 중 뒤', (agent.lastJsonBlock(two) || {}).status === 'second');
    const broken = 'x\n' + B + 'json\n{"status": "a",}\n' + B;
    chk('결과 JSON 추출: 깨진 블록 null', agent.lastJsonBlock(broken) === null);
    const pe = agent.jsonParseError(broken);
    chk('jsonParseError: 깨진 블록 = 오류와 위치', !!pe && !!pe.message && /^\d+:\d+$/.test(pe.pos), JSON.stringify(pe));
    chk('jsonParseError: 블록 없음 = null', agent.jsonParseError('글만 있음') === null); }
  // 1) R9 죽은 잠금 = 코드 조치(Claude 호출 없음)
  W('Doc/e2e/_run.verify.TST0001.lock', JSON.stringify({ pid: 999999, started: 'x', args: 'verify TST0001' }));
  const i9 = watch.raise('R9', { screen: 'TST0001', sig: 'R9|_run.verify.TST0001.lock', title: '죽은 잠금', evidence: { file: 'Doc/e2e/_run.verify.TST0001.lock', pid: 999999 } });
  await waitFor(() => watch.get(i9.id).status === 'resolved');
  chk('R9 잠금 삭제 · 해결 · Claude 호출 0', watch.get(i9.id).status === 'resolved' && !fs.existsSync(path.join(root, 'Doc/e2e/_run.verify.TST0001.lock')) && calls() === 0, watch.get(i9.id).actions.map(a => a.what).join(' | '));
  // 2) R1 → Claude 조치(B 등급 수정) → 해결 · 스냅샷 · 되돌리기
  setMode('edit');
  const i1 = watch.raise('R1', { screen: 'TST0001', sig: 'S8.verify | sort FAIL', title: 'S8.verify 실패 (exit 6)', detail: '[FAIL] sort', evidence: { log: 'a.log' } });
  await waitFor(() => /resolved|need-user/.test(watch.get(i1.id).status) && watch.get(i1.id).agent);
  const g1 = watch.get(i1.id);
  chk('Claude 조치 → 해결', g1.status === 'resolved' && g1.agent.cause_class === 'engine', g1.status + ' ' + g1.actions.map(a => a.what).join(' | ').slice(0, 200));
  chk('수정 파일 감지(변경 1 · 신규 1)', g1.snap === i1.id && JSON.stringify(g1.actions[g1.actions.length - 1].files) === JSON.stringify(['tools/Harness/verify/sort_check.py', 'tools/Harness/verify/new_helper.py(신규)']), JSON.stringify(g1.actions[g1.actions.length - 1].files));
  chk('파일을 고쳤으면 알림', notes.length === 1);
  const rv = agent.revert(i1.id);
  chk('되돌리기', rv.ok && R('tools/Harness/verify/sort_check.py') === 'ORIGINAL\n' && !fs.existsSync(path.join(root, 'tools/Harness/verify/new_helper.py')), JSON.stringify(rv));
  // 3) 허용 범위 밖(nscm-fe) 변경 → 사용자 확인 필요
  setMode('outside');
  const i2 = watch.raise('R1', { screen: 'TST0002', sig: 'S8.verify | other FAIL', title: 'S8.verify 실패', evidence: {} });
  await waitFor(() => watch.get(i2.id).agent);
  const g2 = watch.get(i2.id);
  chk('범위 밖 변경 → 사용자 확인 필요', g2.status === 'need-user' && /허용 범위 밖 파일 변경 1개: nscm-fe\/src\/x\.ts/.test(g2.actions[g2.actions.length - 1].what), g2.actions[g2.actions.length - 1].what.slice(0, 260));
  // 4) 개선안(C 등급) → proposals 파일
  setMode('prop');
  const i3 = watch.raise('R10', { screen: 'TST0003', sig: 'R10|TST0003', title: 'CheckList 판정 정체', evidence: {} });
  await waitFor(() => watch.get(i3.id).agent);
  const g3 = watch.get(i3.id); const pf = g3.proposal ? path.join(vibeDir, 'orch', 'proposals', g3.proposal + '.json') : '';
  chk('개선안 등록', g3.status === 'need-user' && pf && fs.existsSync(pf) && JSON.parse(fs.readFileSync(pf, 'utf8')).status === 'pending', g3.proposal);
  chk('자동 반영 기준 밖 개선안 = 승인 대기 · 사용자 확인 필요', /개선안 등록 \S+\(승인 대기/.test(g3.actions[g3.actions.length - 1].what) && !g3.handler, g3.actions[g3.actions.length - 1].what.slice(0, 200));
  // 4-2) 개선안 20261128162907_SELF: orch.autoApplyAll true + 자동 반영 기준 통과(tools/ 대상) = 자동 반영 순서 대기 · 사건은 조치 중(담당 autoapply)
  W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 10, agentTimeoutMin: 1, autoApplyAll: true, needUserAuto: false } }));
  require(path.join(dir, 'orch-selfcheck')).init({ paths: () => p, timer: false });
  setMode('propauto');
  const i3b = watch.raise('R10', { screen: 'TST0004', sig: 'R10|TST0004', title: 'CheckList 판정 정체', evidence: {} });
  await waitFor(() => watch.get(i3b.id).agent);
  const g3b = watch.get(i3b.id); const w3b = g3b.actions[g3b.actions.length - 1].what;
  chk('자동 반영 기준 통과 개선안 = 자동 반영 순서 대기 · 조치 중', g3b.status === 'acting' && g3b.proposal && g3b.handler && g3b.handler.by === 'autoapply' && g3b.handler.ref === g3b.proposal && !!g3b.progressAt && /개선안 등록 \S+\(자동 반영 순서 대기\)/.test(w3b) && !/승인 대기/.test(w3b), `${g3b.status} ${JSON.stringify(g3b.handler)} ${w3b.slice(0, 200)}`);
  watch.update(i3b.id, { status: 'closed' });
  W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 30, agentTimeoutMin: 1, needUserAuto: false } })); // 4-3 이 7회 더 부르므로 상한 30
  // 4-3) 개선안 20261130142048_INC: 결과의 followups 를 개선안으로 등록
  const propDir = path.join(vibeDir, 'orch', 'proposals'); const props = () => fs.readdirSync(propDir).map(f => JSON.parse(fs.readFileSync(path.join(propDir, f), 'utf8')));
  const PR = (title, o) => Object.assign({ title, evidence: 'e', targets: ['tools/Harness/verify/sort_check.py'], before_after: 'a→b', verify: 'v', rollback: 'r', impact: 'fix' }, o); let fuN = 0;
  const fuRun = async (proposal, followups, status) => { setMode('fu'); const n = ++fuN; W('.vibe/fu.json', JSON.stringify({ cause_class: 'engine', cause: 'c', actions: [], changed_files: [], verify: 'v', status: status || 'proposal', next_for_user: '', proposal, followups })); const before = new Set(props().map(x => x.id));
    const i = watch.raise('R10', { screen: `TSTF${n}`, sig: `R10|FU${n}`, title: `추가 항목 시험 ${n}`, evidence: {} }); await waitFor(() => watch.get(i.id).agent); const g = watch.get(i.id); return { g, add: props().filter(x => !before.has(x.id)), what: g.actions[g.actions.length - 1].what }; };
  const f1 = await fuRun(PR('본 안'), [PR('추가 안')]); const main1 = f1.add.find(x => x.title === '본 안'), fu1 = f1.add.find(x => x.title === '추가 안');
  chk('proposal 1건 + fix followup 1건 = 개선안 2건, 사건 proposal 은 첫 번째', f1.add.length === 2 && main1 && fu1 && f1.g.proposal === main1.id && fu1.source === 'incident' && fu1.incident === f1.g.id && fu1.sig === '추가 안' && f1.g.status === 'acting' && f1.g.handler && f1.g.handler.ref === main1.id && f1.what.includes(fu1.id), f1.what); watch.update(f1.g.id, { status: 'closed' });
  const f2 = await fuRun(null, [PR('승인 안', { impact: 'core' })], 'resolved'); chk('core followup = 등록 0건, 조치 기록에 제목', f2.add.length === 0 && /승인 필요 추가 항목 1건\(등록 안 함\): 승인 안/.test(f2.what) && f2.g.status === 'resolved' && !f2.g.proposal, f2.what);
  const f3 = await fuRun(null, [PR('근거 없는 안', { evidence: '' })], 'resolved'); chk('근거 없는 followup = 등록 0건', f3.add.length === 0 && /등록하지 않은 추가 항목 1건: 근거 없는 안\(근거 없음\)/.test(f3.what), f3.what);
  const f4 = await fuRun(null, [PR('같은 안'), PR('같은 안')], 'resolved'); chk('같은 제목 2번 = 1건, 사건은 해결 그대로', f4.add.length === 1 && f4.g.status === 'resolved' && !f4.g.handler && !f4.g.proposal, f4.what);
  const f5 = await fuRun(PR('본 안 2'), undefined); chk('followups 없음 = 개선안 1건, 추가 항목 문구 없음', f5.add.length === 1 && f5.g.proposal === f5.add[0].id && !/추가 항목/.test(f5.what), f5.what);
  // 실제 사건 2건(20261130_123722_R11_DMF0022, 20261130_131831_R11_DMF0043_02) 결과의 followups 모양
  const f6 = await fuRun(null, [PR('동시 실행 체인이 쓴 문서를 VMO 조치의 허용 범위 밖 변경으로 세는 문제', { targets: ['tools/VibeManager/orch-agent.js'] })], 'proposal'); chk('DMF0022 형태(fix) = 1건 등록', f6.add.length === 1 && f6.add[0].impact === 'fix', f6.what);
  const f7 = await fuRun(null, [PR('조치 중 다른 화면 체인이 바꾼 산출물을 에이전트의 범위 밖 변경으로 세는 문제', { impact: 'core' })], 'proposal'); chk('DMF0043_02 형태(core) = 기록만', f7.add.length === 0 && /승인 필요 추가 항목 1건/.test(f7.what), f7.what);
  // 4-4) 개선안 20261130153320_INC: 동시에 도는 다른 화면 체인의 파일은 범위 밖 변경에서 뺌
  W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 60, agentTimeoutMin: 1, needUserAuto: false } }));
  const evF = path.join(vibeDir, 'orch', 'events.jsonl'); const chainEv = (type, screen, o) => fs.appendFileSync(evF, JSON.stringify(Object.assign({ at: '', ms: Date.now(), type, src: 'vm', pid: process.pid, screen, chain: 'uidesign', runId: `${screen}_t` }, o)) + '\n');
  let otN = 0; const bash = cmd => ({ name: 'Bash', input: { command: cmd } });
  const otRun = async (files, tools, o) => { const n = ++otN; o = o || {}; setMode('other'); W('.vibe/other.json', JSON.stringify({ files, tools, result: { cause_class: 'engine', cause: 'c', actions: [], changed_files: [], verify: 'v', status: o.status || 'proposal', next_for_user: '', proposal: o.status ? null : PR(`범위 안 ${n}`), followups: o.followups } }));
    const before = new Set(props().map(x => x.id)); const i = watch.raise('R10', { screen: o.screen || '', sig: `R10|OT${n}`, title: `범위 밖 판정 시험 ${n}`, evidence: {} });
    let restored = null; if (o.restore) { for (let t = Date.now(); Date.now() - t < 20000 && !(watch.get(i.id).status === 'acting' && agent.status().current === i.id);) await sleep(10); const running = agent.status().current === i.id && !watch.get(i.id).agent; agent.restoreQueue(); restored = { running, status: watch.get(i.id).status }; }
    await waitFor(() => watch.get(i.id).agent); const g = watch.get(i.id); const what = g.actions[g.actions.length - 1].what; watch.update(i.id, { status: 'closed' }); return { status: g.status, handler: g.handler, restored, acts: g.actions, what, add: props().filter(x => !before.has(x.id)) }; };
  const A = 'Doc/UIDesign/DMF0082/content/analysis.json', F = 'Doc/gen/DMF0082/FULLRUN.md'; const need = (r, f) => r.status === 'need-user' && !r.handler && r.what.includes('허용 범위 밖 파일 변경') && r.what.includes(f);
  const oR = await otRun([A, F], [bash('ls tools')], { restore: true, screen: 'TSTR' }); chk('(마) 조치가 도는 중 되살리기 = 조치 중 그대로, 되살림 기록 0건, 담당 없음', oR.restored && oR.restored.running && oR.restored.status === 'acting' && need(oR, A) && !oR.acts.some(x => /대기열 되살림/.test(x.what || '')), JSON.stringify([oR.restored, oR.handler || null]) + ' ' + oR.what);
  const o0 = await otRun([A, F], [bash('ls tools')]); chk('(마) 겹치는 체인 없음 = 사용자 확인 필요', need(o0, A) && /변경 2개/.test(o0.what), o0.what);
  chainEv('chain.start', 'DMF0082');
  const o1 = await otRun([A, F], [bash('node tools/VibeManager/test/t_jobs_focus.js')]); chk('(가) 다른 체인 DMF0082 파일 2개 = 개선안 상태 유지, 기록에 화면, 체인, 파일', o1.status === 'acting' && o1.handler && o1.handler.by === 'autoapply' && /다른 작업\(DMF0082 uidesign\)이 바꾼 파일 2개: /.test(o1.what) && o1.what.includes(A) && o1.what.includes(F) && !/허용 범위 밖/.test(o1.what), o1.what);
  const o2 = await otRun([A, F], [{ name: 'Edit', input: { file_path: path.join(root, A) } }]); chk('(나) 같은 파일을 Edit 로 씀 = 사용자 확인 필요(그 파일만)', need(o2, A) && /변경 1개/.test(o2.what) && /다른 작업\(DMF0082 uidesign\)이 바꾼 파일 1개/.test(o2.what), o2.what);
  const o3 = await otRun([A], [bash('python x.py > analysis.json')]); chk('(다) 명령 글에 파일 이름이 있음 = 사용자 확인 필요', need(o3, A), o3.what);
  const o3b = await otRun([A], [{ name: 'PowerShell', input: { command: 'Set-Content ANALYSIS.json 1' } }]); chk('(다) PowerShell 명령 글도 봄', need(o3b, A), o3b.what);
  const o4 = await otRun(['nscm-fe/features/dmf0082/DMF0082.ts', 'tools/VibeManager/DMF0082.js', '.claude/DMF0082.md', 'nscm-be/DMF0082.java'], [bash('ls')]); chk('(라) nscm-fe, nscm-be, .claude, tools/VibeManager 는 화면 ID 가 있어도 사용자 확인 필요', need(o4, 'nscm-fe/features/dmf0082/DMF0082.ts') && /변경 4개/.test(o4.what) && !/다른 작업\(/.test(o4.what), o4.what);
  const o5 = await otRun([A], [bash('ls')], { screen: 'DMF0082' }); chk('사건 화면과 같은 체인의 파일 = 사용자 확인 필요', need(o5, A), o5.what);
  const o6 = await otRun([A], [bash('ls')], { status: 'resolved', followups: [PR('범위 밖 추가 안')] }); chk('(바) followups 1건 = 개선안 1건 등록, 해결 유지', o6.status === 'resolved' && o6.add.length === 1 && o6.add[0].title === '범위 밖 추가 안' && o6.what.includes(o6.add[0].id), o6.what);
  chainEv('chain.end', 'DMF0082'); await sleep(20);
  const o7 = await otRun([A], [bash('ls')]); chk('체인이 조치 전에 끝남 = 사용자 확인 필요', need(o7, A), o7.what);
  { const T0 = Date.now(); chk('끝 기록 없는 체인 = 기록한 프로세스가 없으면 세지 않음', agent.otherChains('', T0, T0, [{ type: 'chain.start', ms: T0 - 9, screen: 'DMF0082', runId: 'r', pid: 999999 }]).length === 0 && agent.otherChains('', T0, T0, [{ type: 'step.start', ms: T0 - 9, screen: 'DMF0082', runId: 'r', pid: process.pid }]).length === 1);
    const ch = [{ screen: 'DMF0043', chain: 'c' }]; chk('DMF0043 체인 = DMF0043_02, DMF00431 경로와 맞지 않음', agent.judgeOutside({ outside: ['Doc/gen/DMF0043_02/a.md', 'Doc/gen/DMF00431/a.md', 'Doc/gen/DMF0043/a.md', 'Doc/DMF0043_이름.xlsx'], chains: ch, root }).mine.length === 2);
    // 개선안 20261202111247_SELF(R334): 다른 프로젝트 FE, BE 폴더 = vibe/project.json paths.fe, paths.be
    const pr = fs.mkdtempSync(path.join(os.tmpdir(), 'vm-keep-')); fs.mkdirSync(path.join(pr, 'vibe')); fs.writeFileSync(path.join(pr, 'vibe', 'project.json'), JSON.stringify({ id: 'PX', paths: { fe: 'px-web/', be: 'px.api' } }), 'utf8');
    const ch2 = [{ screen: 'DMF0043', chain: 'c' }]; const jk = agent.judgeOutside({ outside: ['px-web/DMF0043.ts', 'px.api/DMF0043.java', 'pxXapi/DMF0043.java', 'nscm-fe/DMF0043.ts', '.claude/DMF0043.md', 'tools/VibeManager/DMF0043.js'], chains: ch2, root: pr });
    chk('다른 프로젝트 FE, BE 폴더와 공통 .claude, tools/VibeManager = 빼지 않음, 그 프로젝트에 없는 nscm-fe 와 점 글자 그대로 = 다른 체인', jk.mine.join(',') === 'px-web/DMF0043.ts,px.api/DMF0043.java,.claude/DMF0043.md,tools/VibeManager/DMF0043.js' && jk.others.length === 1 && jk.others[0].files.join(',') === 'pxXapi/DMF0043.java,nscm-fe/DMF0043.ts', JSON.stringify(jk));
    try { fs.rmSync(pr, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
  // 11-30 사건 8건의 조치 구간, 파일 목록, 체인 기록(events.jsonl)과 파일 이름이 나온 명령(실행 로그)
  const at = h => Date.parse(`2026-11-30T${h}+09:00`); const CH = 'DMF0014 12:30:18 13:06:13|DMF0020 12:33:16 13:13:16|DMF0021 12:35:17 13:18:29|DMF0035 12:39:26 13:20:40|DMF0040 12:41:26 13:39:37|DMF0042 13:06:14 13:52:13|DMF0043 13:13:17 13:57:39|DMF0043_02 13:18:30 13:18:31|DMF0044 13:20:32 14:04:13|DMF0048 13:22:35 14:07:34|DMF0049 13:39:37 14:35:13|DMF0053 13:56:19 14:38:55|DMF0068 13:58:24 14:37:10|DMF0072 14:04:14 14:41:51|DMF0074 14:07:35 14:43:54|DMF0082 14:37:15 15:07:49|SYS0001 14:39:16 14:55:02|SYS0002 14:41:17 15:12:17|SYS0003 14:43:20 15:16:13|SYS0004 14:45:23 15:21:16';
  const evs = CH.split('|').map(s => s.split(' ')).flatMap(([screen, a, b]) => [{ type: 'chain.start', ms: at(a), screen, chain: 'uidesign', runId: screen + a, pid: 1 }, { type: 'chain.end', ms: at(b), screen, chain: 'uidesign', runId: screen + a, pid: 1 }]).sort((x, y) => x.ms - y.ms);
  const pre = (p, s) => s.trim().split(/\s+/).map(x => p + x); const FACT = 'asis_diff asis_items auth calls grid measures'; const TOBE = 'tobe_controls tobe_endpoints tobe_events tobe_files tobe_items tobe_messages tobe_procedures_dts wiring'; const csv = s => s.split(' ').map(x => x + '.csv').join(' ');
  const P44 = 'GET_EXCHANGE_POPUP_SPREAD_TITLE GET_MEASURE GET_SALES_REPORTS_DATA GET_SALES_VERSION_POPUP GET_SCM_MST_EXCHANGE_RATE_POPUP GET_SCM_MST_EXCHANGE_RATE_POPUP_DATA GET_SPREAD_TITLE GET_TEXTBOX MOBILE_REPORT_CREATE SALES_REPORT_DEPT_CREATE SALES_REPORT_EXCHANGE_RATE_CREATE SALES_REPORT_PRODUCT_CREATE SAVE_BIZ_PLAN_VERSION_COPY SAVE_DM_EXCHANGE_RATE_REPORT SAVE_SALES_PLAN_REPORT_C SAVE_SALES_PLAN_REPORT_C_CF SAVE_SALES_PLAN_VERSION_COPY SAVE_TEXTBOX'.split(' ').map(x => `PKG_DMF0044.P_DMF0044_${x}.sql`).join(' ');
  const f44 = [...pre('Doc/UIDesign/DMF0035/', 'content/design.json marked/DMF0035.png'), ...pre('Doc/UIDesign/DMF0044/', 'captures/DMF0044.png content/_fp.json plan.json'), ...pre('Doc/UIDesign/DMF0044/facts/', csv(`${FACT} tobe_asis_refs tobe_grid_columns ${TOBE}`)), ...pre('Doc/UIDesign/DMF0044/facts/procs/', `DMF0002_GET_TITLESET_POPUP.sql PKG_DMF0000.P_DMF0000_GET_COMMON_SPREAD_TITLE.sql ${P44} PR_DM_SYS_LOG_BATCH.sql PR_SCM_SYS_LOG_BATCH.sql SCM0002_SET_TITLESET_POPUP.sql`), ...pre('Doc/', 'db/probe_20261130_132034.md gen/DMF0035/FULLRUN.md gen/DMF0044/FULLRUN.md 화면설계서/DMF0035_DemandPlanWaterfall_UI설계서_v1.0.xlsx')];
  const f48 = [...pre('Doc/UIDesign/DMF0048/', 'captures/DMF0048.png content/_fp.json plan.json'), ...pre('Doc/UIDesign/DMF0048/facts/', csv(`${FACT} tobe_asis_refs tobe_grid_columns ${TOBE}`)), ...pre('Doc/UIDesign/DMF0048/facts/procs/', 'DMF0002_GET_TITLESET_POPUP.sql PKG_DMF0048.P_DMF0048_GET_DM_PLN_SALES_MONITORING.sql PKG_DMF0048.P_DMF0048_GET_SPREAD_TITLE.sql PR_GET_DAY_RANGE.sql PR_SCM_SYS_LOG_BATCH.sql SCM0002_SET_TITLESET_POPUP.sql'), ...pre('Doc/', 'db/probe_20261130_132236.md gen/DMF0048/FULLRUN.md')];
  const fS1 = [...pre('Doc/', 'gen/DMF0082/FULLRUN.md gen/SYS0001/FULLRUN.md'), ...pre('Doc/UIDesign/SYS0001/', 'content/_fp.json plan.json'), ...pre('Doc/UIDesign/SYS0001/facts/', csv(`${FACT} ${TOBE}`)), ...pre('Doc/UIDesign/SYS0001/facts/procs/', 'PKG_SYS0001.SYS0001_GET_MAIN_DATA.sql PKG_SYS0001.SYS0001_SAVE_MAIN_DATA.sql')];
  const S = [ // [사건, 화면, 조치 시작, 끝, 에이전트 결과, 파일, 파일 이름이 나온 명령, 파일 수, 남는 파일 수]
    ['20261130_123722_R1_DMF0022', 'DMF0022', '12:44:48', '12:47:11', 'need-user', ['Doc/UIDesign/DMF0014/content/analysis.json'], [], 1, 0],
    ['20261130_123722_R11_DMF0022', 'DMF0022', '12:47:12', '12:48:51', 'proposal', pre('Doc/', 'gen/DMF0014/FULLRUN.md 화면분석서/DMF0014_CustomerFCSTUpload_분석서_v1.0.xlsx'), [], 2, 0],
    ['20261130_131830_R1_DMF0043_02', 'DMF0043_02', '13:18:52', '13:21:25', 'proposal', f44, ['grep -n "0043" Doc/UserManual/DM/plan.json', 'cat Doc/gen/DMF0043_02/FULLRUN.md'], 48, 4],
    ['20261130_131831_R11_DMF0043_02', 'DMF0043_02', '13:21:25', '13:23:03', 'proposal', f48, ['cat Doc/gen/DMF0043_02/FULLRUN.md'], 27, 2],
    ['20261130_135214_R1_DMF0051', 'DMF0051', '14:15:10', '14:18:34', 'resolved', pre('Doc/UIDesign/', 'DMF0053/content/analysis.json DMF0068/content/analysis.json'), [], 2, 0],
    ['20261130_135214_R11_DMF0051', 'DMF0051', '14:18:35', '14:20:49', 'proposal', pre('Doc/', 'gen/DMF0053/FULLRUN.md gen/DMF0068/FULLRUN.md 화면분석서/DMF0053_CustomerFCSTWaterfall_분석서_v1.0.xlsx 화면분석서/DMF0068_DemandManager_분석서_v1.0.xlsx'), ['cat Doc/gen/DMF0051/FULLRUN.md'], 4, 2],
    ['20261130_140930_R12_ALL', '', '14:51:26', '14:53:12', 'proposal', [F, A], [], 2, 0],
    // 개선안 20261201231052_INC: SYS0001 체인(14:39:16~14:55:02)이 조치 구간에 돌았으므로 자기 화면 FULLRUN.md 1개가 실행 기록으로 빠짐 19 → 18
    ['20261130_144921_R5_SYS0001', 'SYS0001', '14:53:14', '14:55:47', 'resolved', fS1, ["open('Doc/asisfacts/calls.csv')", 'cat Doc/UIDesign/SYS0001/plan.json'], 20, 18]];
  for (const [id, scr, a, b, res, files, cmds, n, left] of S) { const runChains = agent.otherChains(scr, at(a), at(b), evs, true); const chains = runChains.filter(c => c.screen !== scr); const j = agent.judgeOutside({ outside: files, writes: [], cmds, screen: scr, root, chains, runChains }); const un = j.others.reduce((x, y) => x + y.files.length, 0);
    chk(`11-30 표본 ${id}`, files.length === n && j.mine.length === left && un + j.runlog.length === n - left, `에이전트 결과 ${res} · 파일 ${files.length} · 다른 작업 ${un}(${j.others.map(x => `${x.screen} ${x.files.length}`).join(', ')}) · 실행 기록 ${j.runlog.length} · 남음 ${j.mine.length}, ${j.mine.length ? `사용자 확인 필요로 바뀜: ${j.mine.slice(0, 4).join(', ')}` : '바뀌지 않음'}`); }
  // 개선안 20261201231052_INC: 12-01 SCP0028 사건 2건의 조치 구간, 체인 기록(events.jsonl 20:09:01~02 시작, SSP0014 22:11:44 끝), 범위 밖 파일
  { const at1 = h => Date.parse(`2026-12-01T${h}+09:00`);
    const ev1 = [['SCP0028', '20:09:01'], ['SSP0005', '20:09:02'], ['SSP0014', '20:09:02']].map(([screen, h]) => ({ type: 'chain.start', ms: at1(h), screen, chain: 'checklist', runId: screen + h, pid: 1 })).concat([{ type: 'chain.end', ms: at1('22:11:44'), screen: 'SSP0014', chain: 'checklist', runId: 'SSP001420:09:02', pid: 1 }, { type: 'chain.end', ms: at1('23:30:00'), screen: 'SCP0028', chain: 'checklist', runId: 'SCP002820:09:01', pid: 1 }, { type: 'chain.end', ms: at1('23:30:00'), screen: 'SSP0005', chain: 'checklist', runId: 'SSP000520:09:02', pid: 1 }]);
    // 사건 1 의 15개 = 조치 기록에 남은 8개 + 기록이 잘린 7개(같은 형식, 파일 이름은 뒤 실행이 덮어써 미확인)
    const acct = '22840 24716 28292 31664 36116 37660 37996 38040 40001 40002 40003 40004 40005 40006 40007'.split(' ').map(p => `Doc/e2e/_run.acct.${p}.json`);
    const f2 = ['Doc/gen/SSP0014/FULLRUN.md', 'Doc/e2e/_run.dbwin.SSP0014.lock', 'Doc/e2e/_run.verify.SSP0014.lock', 'Doc/gen/SCP0028/FULLRUN.md', 'Doc/e2e/_run.acct.10216.json'];
    const J = (t0, t1, files, cmds, writes) => { const runChains = agent.otherChains('SCP0028', at1(t0), at1(t1), ev1, true); return agent.judgeOutside({ outside: files, writes: writes || [], cmds: cmds || [], screen: 'SCP0028', root, chains: runChains.filter(c => c.screen !== 'SCP0028'), runChains }); };
    const j1 = J('20:42:11', '20:45:35', acct); chk('12-01 사건 20261201_202530 파일 15개 = 실행 기록 15, 남음 0', acct.length === 15 && j1.mine.length === 0 && j1.runlog.length === 15, JSON.stringify(j1.mine));
    const j2 = J('22:03:52', '22:06:09', f2); chk('12-01 사건 20261201_215920 파일 5개 = 다른 작업 3, 실행 기록 2, 남음 0', j2.mine.length === 0 && j2.runlog.length === 2 && j2.others.reduce((x, y) => x + y.files.length, 0) === 3, JSON.stringify(j2));
    const A2 = 'Doc/UIDesign/SCP0028/content/analysis.json', own2 = ['Doc/gen/SCP0028/FULLRUN.md', 'Doc/e2e/_run.acct.10216.json'];
    const n0 = agent.judgeOutside({ outside: own2, screen: 'SCP0028', root, chains: [], runChains: [] }); chk('체인 없음 = 사용자 확인 그대로', n0.mine.length === 2 && n0.runlog.length === 0, JSON.stringify(n0));
    const n1 = J('22:03:52', '22:06:09', own2, ['cat Doc/gen/SCP0028/FULLRUN.md', 'type _run.acct.10216.json']); chk('명령 글에 파일 이름 있음 = 사용자 확인 그대로', n1.mine.length === 2 && n1.runlog.length === 0, JSON.stringify(n1));
    const n2 = J('22:03:52', '22:06:09', own2, ['python -u tools/Harness/row_run.py SCP0028 12']); chk('명령에 row_run.py 실행 있음 = 사용자 확인 그대로', n2.mine.length === 2 && n2.runlog.length === 0, JSON.stringify(n2));
    const n3 = J('22:03:52', '22:06:09', own2, [], [path.join(root, 'Doc/gen/SCP0028/FULLRUN.md')]); chk('수정 도구로 쓴 FULLRUN.md = 사용자 확인 그대로', n3.mine.length === 1 && n3.runlog.length === 1, JSON.stringify(n3));
    const n4 = J('22:03:52', '22:06:09', [A2, 'Doc/gen/SSP0005/FULLRUN.md', 'tools/VibeManager/_run.acct.1.json']); chk('자기 화면 analysis.json, KEEP 경로 = 사용자 확인 그대로 · 다른 화면 FULLRUN.md = 다른 작업', n4.mine.length === 2 && n4.mine.includes(A2) && n4.runlog.length === 0 && n4.others.length === 1, JSON.stringify(n4));
    const n5 = J('22:03:52', '22:06:09', ['Doc/gen/SCP0028/FULLRUN.md'], ['grep x a.txt']); const n5b = agent.judgeOutside({ outside: ['Doc/gen/SCP0028/FULLRUN.md'], screen: 'SCP0028', root, chains: [{ screen: 'SSP0014', chain: 'c' }], runChains: [{ screen: 'SSP0014', chain: 'c' }] });
    chk('자기 화면 체인이 돌 때만 자기 FULLRUN.md 를 뺌', n5.runlog.length === 1 && n5b.mine.length === 1 && n5b.runlog.length === 0, JSON.stringify([n5, n5b])); }
  // 개선안 20261214133642_INC: 문장 검사 보고(Doc/_doc_style/*.style.csv) = 검사 산출물(report). 수정 도구로 쓴 것만 사용자 확인
  { const RP = 'Doc/_doc_style/workbench.js.style.csv', CLG = 'tools/VibeManager/CHANGELOG.md'; const R = o => agent.judgeOutside(Object.assign({ outside: [RP], writes: [], cmds: [], screen: '', root, chains: [], runChains: [] }, o));
    const is = (j, m, p) => JSON.stringify(j.mine) === JSON.stringify(m) && JSON.stringify(j.report) === JSON.stringify(p); const v = j => `mine ${j.mine.length}, report ${(j.report || []).length}`;
    const r1 = R(); chk('보고 (1) 12-14 사건 20261214_121042 보고 파일 1개 = 남음 0, 보고 1', is(r1, [], [RP]), v(r1));
    const r2 = R({ cmds: ['python tools/Docs/doc_style.py tools/VibeManager/workbench.js --quiet', `cat ${RP}`] }); chk('보고 (2) 명령 글에 보고 파일 이름 있음 = 남음 0, 보고 1', is(r2, [], [RP]), v(r2));
    const r3 = R({ writes: [path.join(root, RP)] }); chk('보고 (3) 수정 도구로 쓴 보고 파일 = 사용자 확인 그대로', is(r3, [RP], []), v(r3));
    const r4 = R({ outside: [RP, CLG] }); chk('보고 (4) 보고 파일과 CHANGELOG.md = CHANGELOG.md 만 남음', is(r4, [CLG], [RP]), v(r4));
    const r5 = R({ outside: ['Doc/_doc_style/a.md'] }); chk('보고 (5) 같은 폴더의 다른 확장자 = 사용자 확인 그대로', is(r5, ['Doc/_doc_style/a.md'], []), v(r5)); }
  // 5) 같은 서명 3번째 = 자동 조치 중단(Claude 호출 없음)
  setMode('ok'); const c0 = calls();
  watch.update(i1.id, { status: 'closed' });
  const i4 = watch.raise('R1', { screen: 'TST0001', sig: 'S8.verify | sort FAIL', title: 'S8.verify 실패 (exit 6)', evidence: {} });
  await waitFor(() => watch.get(i4.id).agent); const c1 = calls();
  watch.update(i4.id, { status: 'closed' });
  const i5 = watch.raise('R1', { screen: 'TST0001', sig: 'S8.verify | sort FAIL', title: 'S8.verify 실패 (exit 6)', evidence: {} });
  await waitFor(() => watch.get(i5.id).status === 'need-user');
  chk('같은 서명 2회 조치 뒤 3번째 = 사용자 확인 필요', c1 === c0 + 1 && calls() === c1 && watch.get(i5.id).status === 'need-user', `${c0}→${c1}→${calls()} ${watch.get(i5.id).actions.map(a => a.what).join('|')}`);
  // 5-2) 결과 JSON 뒤 result 줄 없이 exit 1 = 결과대로 처리 · 비정상 종료는 기록만 (개선안 20261119193539_REVIEW_2)
  setMode('noresult'); const iN = watch.raise('R1', { screen: 'TST0005', sig: 'noresult|x', title: '결과 뒤 비정상 종료 시험', evidence: {} });
  await waitFor(() => watch.get(iN.id).agent); const gN = watch.get(iN.id); const lastN = gN.actions[gN.actions.length - 1].what;
  chk('결과 JSON 뒤 exit 1 = 결과대로 해결 · 종료 상태 기록', gN.status === 'resolved' && /결과 JSON 뒤 비정상 종료\(exit 1 · result 줄 없음\)/.test(lastN), gN.status + ' ' + lastN.slice(0, 200));
  // 5-3) 결과 줄 없이 exit 1 = claude.end 에 exit 1, hasResult false, lastType, stoppedBy '' 기록 · R7 분류 '결과 줄 없이 끊김(마지막 tool_progress:Bash)' (개선안 20261120094530_REVIEW_3)
  setMode('cut'); const iC = watch.raise('R1', { screen: 'TST0006', sig: 'cut|x', title: '결과 줄 없이 끊김 시험', evidence: {} });
  await waitFor(() => watch.get(iC.id).status === 'need-user' && watch.get(iC.id).actions.some(a => /Claude 조치 실패/.test(a.what || '')));
  const evLines = () => { try { return fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return {}; } }); } catch { return []; } };
  const ceC = evLines().filter(e => e.type === 'claude.end' && /결과 줄 없이 끊김 시험/.test(e.label || '')).pop() || {};
  chk('결과 줄 없이 exit 1 → claude.end exit 1 · hasResult false · lastType · stoppedBy 빈 값', ceC.exit === 1 && ceC.hasResult === false && ceC.lastType === 'tool_progress:Bash' && ceC.stoppedBy === '', JSON.stringify({ exit: ceC.exit, hasResult: ceC.hasResult, lastType: ceC.lastType, stoppedBy: ceC.stoppedBy }));
  await waitFor(() => watch.list(200).some(x => x.rule === 'R7' && /결과 줄 없이 끊김/.test(x.sig || '')), 5000);
  const r7c = watch.list(200).find(x => x.rule === 'R7' && /결과 줄 없이 끊김/.test(x.sig || ''));
  chk('R7 분류 = 결과 줄 없이 끊김(마지막 tool_progress:Bash)', !!r7c && /결과 줄 없이 끊김\(마지막 tool_progress:Bash\)/.test(r7c.title), r7c ? r7c.title : '사건 없음');
  // 5-4) 중지 주체가 있는 끝 기록 = R7 대상 아님
  const nR7 = watch.list(200).filter(x => x.rule === 'R7').length;
  watch.onEvent({ type: 'claude.end', ms: Date.now(), src: 'vm', pid: process.pid, wb: 0, screen: '', source: 'orch', label: '중지 시험', exit: 1, hasResult: false, lastType: 'system:init', stoppedBy: 'VS Code 종료' });
  await sleep(200);
  chk('stoppedBy 있으면 R7 없음', watch.list(200).filter(x => x.rule === 'R7').length === nR7);
  // 6) 자동 대상이 아닌 규칙(R7)은 코드 분류만
  W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 10, agentTimeoutMin: 1, needUserAuto: false } })); // 2026-12-04 이 시험은 사람 확인 종전 경로를 봄. 권장안 자동 진행(needUserAuto)은 t_need_rec.js, t_need_user_auto.js
  const c7 = calls();
  const i7 = watch.raise('R7', { screen: 'TST0001', sig: 'R7|로그인 만료', title: 'Claude 비정상 종료', evidence: { cls: '로그인 만료' } });
  await waitFor(() => watch.get(i7.id).status === 'need-user');
  chk('R7 분류 안내 · Claude 호출 없음 · 권장안(rec) 남김', watch.get(i7.id).status === 'need-user' && calls() === c7 && /로그인 자동 처리/.test(watch.get(i7.id).rec || '')); // 2026-12-04 권장안 자동 진행은 needUserAuto false 로 이 항목에서 끔(자동 진행은 t_need_rec.js)
  const s = agent.status(); chk('상태 조회', s.enabled === true && s.busy === false, JSON.stringify(s));
  // 2026-12-10 R328(개선안 20261201113000_SELF): 중지 표시 화면 = 사람이 쓴 문장 안 중지 낱말과 같은 문장의 화면 ID 만
  const ss = agent.stopScreensOf;
  chk('같은 문장의 중지 낱말, 화면 ID = 표시', JSON.stringify(ss('SCP0028 실행 중지해 주세요')) === '["SCP0028"]', JSON.stringify(ss('SCP0028 실행 중지해 주세요')));
  const pasteLog = '이 오류 원인을 봐주세요\n2026-12-10 10:00:01 SCP0028 단계 중단 stop\n[ERROR] SSP0014 kill';
  chk('붙여 넣은 로그의 중단, stop 과 화면 ID = 표시 안 함', ss(pasteLog).length === 0, JSON.stringify(ss(pasteLog)));
  const twoSent = 'SCP0028 결과를 확인해 주세요. SSP0014 는 멈춰 주세요.';
  chk('다른 문장의 화면 ID = 표시 안 함', JSON.stringify(ss(twoSent)) === '["SSP0014"]', JSON.stringify(ss(twoSent)));
  chk('화면 ID 없는 중지 지시 = 표시 안 함', ss('지금 실행 중지해 주세요').length === 0);
  // 개선안 20261210125021_VISION 단계 1: 자리 잡기, 놓기 = ai.slot take/free · 반영 Claude 시작 = apply.start 1건(claude.start '개선안 반영' 과 같은 수)
  { const evs = () => { try { return fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return {}; } }); } catch { return []; } };
    const n0 = evs().length; setMode('ok'); await waitFor(() => !agent.status().busy, 30000);
    const tok = agent.reserve('prop_TSLOT'); chk('reserve 자리 잡음', !!tok);
    await agent.withLock('prop_TSLOT', () => agent.runClaude('시험', { label: '개선안 반영 자리 기록 시험' })); await agent.withLock('prop_TSLOT', () => agent.runClaude('시험', { label: '개선안 반영 자리 기록 시험 2' })); agent.release(tok);
    await agent.withLock('selfdiag_T', async () => 1);
    const nw = evs().slice(n0); const cs = nw.filter(e => e.type === 'claude.start' && e.source === 'orch' && /^개선안 반영/.test(e.label || '')).length; const as = nw.filter(e => e.type === 'apply.start').length;
    const sl = nw.filter(e => e.type === 'ai.slot').map(e => `${e.state}:${e.owner}:${e.kind}`);
    chk('apply.start 수 = claude.start(source orch, 개선안 반영) 수 = 2', cs === 2 && as === 2, `claude.start ${cs} apply.start ${as}`);
    chk('ai.slot = reserve take, release free(kind apply) · withLock 다른 일 take/free(kind other)', JSON.stringify(sl) === JSON.stringify(['take:prop_TSLOT:apply', 'free:prop_TSLOT:apply', 'take:selfdiag_T:other', 'free:selfdiag_T:other']) && nw.filter(e => e.type === 'ai.slot' && e.state === 'free').every(e => Number.isFinite(e.ms_run)), JSON.stringify(sl)); }
  { // 개선안 20261213170850_SELF(R584): snapshot, diffAfter 는 비동기 git 점검(gitDirtyAsync). before.json 기록 뒤 반환, 범위 밖 변경 감지 유지
    const sp = agent.snapshot('T_ASYNC_GIT'); chk('snapshot = Promise(메인 스레드 막는 동기 git status 없음)', sp && typeof sp.then === 'function');
    const sn = await sp; const bj = JSON.parse(fs.readFileSync(path.join(sn.dir, 'before.json'), 'utf8'));
    chk('snapshot 반환 때 before.json git 기록 있음', bj.git && typeof bj.git === 'object', JSON.stringify(bj.git).slice(0, 200));
    W('Doc/out_async.txt', 'X ' + Date.now());
    const dp = agent.diffAfter(sn); chk('diffAfter = Promise', dp && typeof dp.then === 'function');
    const df = await dp; chk('diffAfter 범위 밖 변경 감지(Doc/out_async.txt)', Array.isArray(df.outside) && df.outside.includes('Doc/out_async.txt'), JSON.stringify(df.outside));
  }
  agent.dispose(); watch.dispose(); st.dispose(); await sleep(100);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
