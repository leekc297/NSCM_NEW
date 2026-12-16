// 개선안 20261212210900_SELF 시험: 사건 조치 결과에 새 안 없이 dupOf 만 있으면 끝나지 않은 그 안을 사건에 연결. 임시 폴더 + 가짜 claude, Claude 호출 없음
//   사용: node test/t_orch_agent_dupof.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agentdup-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 60, agentTimeoutMin: 1, autoApplyAll: true, needUserAuto: false } }));
W('tools/Harness/verify/sort_check.py', 'ORIGINAL\n'); W('.gitignore', '.vibe/\n');
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true });
// 가짜 claude: 입력 1줄을 읽고 .vibe/res.json 을 결과 JSON 블록으로 냄
const fake = path.join(root, 'fake_claude.js');
fs.writeFileSync(fake, `
const fs=require('fs'),path=require('path');let inp='',done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});
function go(){if(done)return;done=true;const out=o=>console.log(JSON.stringify(o));out({type:'system',subtype:'init',session_id:'s'});
 const j=fs.readFileSync(path.join('.vibe','res.json'),'utf8');out({type:'assistant',message:{content:[{type:'text',text:'\`\`\`json\\n'+j+'\\n\`\`\`'}]}});
 out({type:'result',is_error:false,num_turns:1,duration_ms:10,total_cost_usd:0,session_id:'s'});setTimeout(()=>process.exit(0),50);}
`);
const fakeCmd = path.join(root, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, claude: fakeCmd, claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent')); const wl = require(path.join(dir, 'orch-worklist')); const im = require(path.join(dir, 'orch-improve'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], notify: () => { }, restoreDelayMs: 600000 });
require(path.join(dir, 'orch-selfcheck')).init({ paths: () => p, timer: false });
let ok = true; const chk = (name, cond, extra) => { console.log(cond ? 'PASS' : 'FAIL', name, extra || ''); if (!cond) ok = false; };
const waitFor = async (fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await new Promise(r => setTimeout(r, 100)); } return false; };
const propF = id => path.join(vibeDir, 'orch', 'proposals', `${id}.json`);
const mkProp = (id, status) => W(path.relative(root, propF(id)), JSON.stringify({ id, at: new Date().toISOString(), title: `안 ${id}`, evidence: 'e', targets: ['tools/Harness/verify/sort_check.py'], before_after: 'a→b', verify: 'v', rollback: 'r', impact: 'fix', source: 'self', status, history: [{ at: '', by: 'VMO', what: '등록' }] }));
let n = 0;
const run = async (extra) => { n++; W('.vibe/res.json', JSON.stringify(Object.assign({ cause_class: 'engine', cause: 'c', actions: [], changed_files: [], verify: 'v', status: 'proposal', next_for_user: '', proposal: null }, extra)));
  const i = watch.raise('R10', { screen: `TSTD${n}`, sig: `R10|DUP${n}`, title: `같은 원인 연결 시험 ${n}`, evidence: {} }); await waitFor(() => watch.get(i.id).agent); const g = watch.get(i.id); return { g, what: g.actions[g.actions.length - 1].what }; };
(async () => {
  for (const s of ['pending', 'approved', 'applying', 'apply-failed']) {
    const id = `2026010100000${n}_SELF`; mkProp(id, s); const { g, what } = await run({ dupOf: id }); const pr = im.get(id);
    chk(`${s} 안 = 사건 proposal 연결, 조치 기록`, g.proposal === id && what.includes(`같은 개선안에 연결 ${id}(${s})`), `${g.status} ${what}`);
    chk(`${s} 안 history 에 사건 1줄 더함, 상태 그대로`, pr.status === s && pr.history.length === 2 && pr.history[1].what === `사건 ${g.id} 같은 원인`, JSON.stringify(pr.history));
    chk(`${s} 안 = 장부가 그 안 진행을 기다림`, wl.needUserContract(g, im.get).wait === `개선안 ${id} 진행`);
    if (s === 'apply-failed') chk('apply-failed 안 = 사람 확인 상태, 담당 없음', g.status === 'need-user' && !g.handler, g.status);
    else chk(`${s} 안 = 조치 중, 담당 autoapply`, g.status === 'acting' && g.handler && g.handler.by === 'autoapply' && g.handler.ref === id, JSON.stringify(g.handler || null));
    chk(`${s} 안 = 다시 진단 권장안 없음`, !g.rec, g.rec);
  }
  { const id = '20260101000010_SELF'; mkProp(id, 'applied'); const { g, what } = await run({ dupOf: id });
    chk('applied 안 = 연결 안 함, history 그대로', !g.proposal && g.status === 'need-user' && !/같은 개선안에 연결/.test(what) && im.get(id).history.length === 1, what); }
  { const { g, what } = await run({ dupOf: '20260101000099_SELF' }); chk('없는 안 = 연결 안 함, 파일 안 만듦', !g.proposal && g.status === 'need-user' && !/같은 개선안에 연결/.test(what) && !fs.existsSync(propF('20260101000099_SELF')), what); }
  { const { g, what } = await run({}); chk('dupOf 없음 = 종전과 같음(사람 확인, 다시 진단 권장안)', !g.proposal && g.status === 'need-user' && /다시 진단해/.test(g.rec || '') && !/같은 개선안에 연결/.test(what), g.rec); }
  console.log(ok ? 'ALL PASS' : 'FAILED'); try { agent.dispose && agent.dispose(); } catch { /* 종료 */ } process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
