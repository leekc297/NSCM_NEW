// 개선안 20261212211926_SELF 시험: 사건 조치 중 VMA, VMU 대화가 바꾼 파일과 작업 이력 수집이 쓴 WORKLOG.md 를 범위 밖 변경(mine)에서 나눔. 임시 폴더 + 가짜 claude, Claude 호출 없음
//   표본 = 사건 20261209_220930_R12_ALL_5 의 2026-12-10 13:30:03~13:33:57 조치(claude.end, history.collect 값과 대화 로그의 쓰기 명령을 옮겨 적음)
//   사용: node test/t_orch_agent_outside.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agentout-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const CL = 'tools/VibeManager/CHANGELOG.md', WL = 'tools/VibeManager/WORKLOG.md', OR = 'tools/VibeManager/orchestra.js', TN = 'tools/VibeManager/test/t_need_act.js'; const FILES = [CL, WL, OR, TN];
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 60, agentTimeoutMin: 1, autoApplyAll: true, needUserAuto: false } }));
W('tools/Harness/verify/sort_check.py', 'ORIGINAL\n'); W('.gitignore', '.vibe/\n'); for (const f of FILES) W(f, 'ORIGINAL\n');
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });

// 대화 로그의 셸 명령 3개(쓰는 부분). 수정 도구 호출 0건
const TALK = [
  String.raw`cd /c/Projects/NSCM/tools/VibeManager; date '+%H:%M:%S'; cp orchestra.js orchestra.js.bak_20261210_needright; node -e "
const fs=require('fs');const f='orchestra.js';let s=fs.readFileSync(f,'utf8');
s=s.replace('a','b');
fs.writeFileSync(f,s);" && node --check orchestra.js && timeout 60 node test/t_webview_syntax.js 2>&1 | tail -1; timeout 60 node test/t_need_act.js 2>&1 | tail -1`,
  String.raw`cd /c/Projects/NSCM/tools/VibeManager; node -e "
const fs=require('fs');const f='test/t_need_act.js';let s=fs.readFileSync(f,'utf8');
s=s.replace('a','b');fs.writeFileSync(f,s);"; grep -n "nr" test/t_need_act.js | cut -c1-200; timeout 60 node test/t_need_act.js 2>&1 | tail -3
cp CHANGELOG.md CHANGELOG.md.bak_20261210_needright; T=$(date '+%H:%M'); { printf '%s\n' "## x $T" ""; cat CHANGELOG.md; } > ../../.vibe/orch/tmp_cl.md && mv ../../.vibe/orch/tmp_cl.md CHANGELOG.md; timeout 120 node scripts/sync_install.js orchestra.js CHANGELOG.md 2>&1 | tail -2`,
  String.raw`cd /c/Projects/NSCM/tools/VibeManager; sed -i '1s/a/b/' CHANGELOG.md; head -6 CHANGELOG.md > ../../.vibe/orch/tmp_c.md; rm ../../.vibe/orch/tmp_c.md; timeout 120 node scripts/sync_install.js CHANGELOG.md 2>&1 | tail -1`,
];
const talkLog = cmds => cmds.map((c, i) => JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: `t${i}`, name: 'Bash', input: { command: c } }] } })).join('\n') + '\n';
const LOG = '.vibe\\logs\\2026-12-10T13-32-22_claude_wb2.log'.replace(/\\/g, path.sep); W('.vibe/logs/2026-12-10T13-32-22_claude_wb2.log', talkLog(TALK));
// 에이전트 로그의 셸 명령 중 파일 이름이 든 것
const AGENT = [
  'cd /c/Projects/NSCM; sed -n 1420,1450p tools/VibeManager/orch-usercheck.js; grep -c "U49" .vibe/orch/events.jsonl',
  'cd /c/Projects/NSCM; grep -n "dupOf" tools/VibeManager/orch-agent.js tools/VibeManager/orch-ledger*.js 2>/dev/null | head -30',
  'cd /c/Projects/NSCM; grep -n "dupOf" .vibe/orch/open_proposals.md | head',
];
const at = s => Date.parse(`2026-12-10T${s}+09:00`); const T0 = at('13:30:03'), T1 = at('13:33:57');
const END = { at: '2026-12-10T13:33:03+09:00', ms: 1796877183131, type: 'claude.end', src: 'vm', exit: 0, ms_run: 40258, log: LOG, runId: 'VMA2_1796877142831_ai', wb: 2, win: 'vma', screen: '', source: 'prompt' };
const HIST = { at: '2026-12-10T13:33:27+09:00', ms: 1796877207858, type: 'history.collect', src: 'vm', pid: 73260, total: 13047, sec: 9.5 };

// 가짜 claude: .vibe/plan.json 대로 파일을 바꾸고 사건 기록을 덧붙인 뒤 결과 JSON 을 냄
const fake = path.join(root, '.vibe', 'fake_claude.js');
fs.writeFileSync(fake, `
const fs=require('fs'),path=require('path');let inp='',done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});
function go(){if(done)return;done=true;const out=o=>console.log(JSON.stringify(o));out({type:'system',subtype:'init',session_id:'s'});
 const o=JSON.parse(fs.readFileSync(path.join('.vibe','plan.json'),'utf8'));for(const f of o.files)fs.writeFileSync(f,'CHANGED '+Math.random());
 fs.mkdirSync(path.join('.vibe','orch'),{recursive:true});for(const e of o.events)fs.appendFileSync(path.join('.vibe','orch','events.jsonl'),JSON.stringify(Object.assign({},e,{ms:Date.now()}))+'\\n');
 for(const c of o.cmds)out({type:'assistant',message:{content:[{type:'tool_use',name:'Bash',input:{command:c}}]}});
 out({type:'assistant',message:{content:[{type:'text',text:'\`\`\`json\\n'+JSON.stringify(o.result)+'\\n\`\`\`'}]}});
 out({type:'result',is_error:false,num_turns:1,duration_ms:10,total_cost_usd:0,session_id:'s'});setTimeout(()=>process.exit(0),50);}
`);
const fakeCmd = path.join(root, '.vibe', 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, claude: fakeCmd, claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], notify: () => { }, restoreDelayMs: 600000 });
require(path.join(dir, 'orch-selfcheck')).init({ paths: () => p, timer: false });
let ok = true; const chk = (name, cond, extra) => { console.log(cond ? 'PASS' : 'FAIL', name, extra || ''); if (!cond) ok = false; };
const waitFor = async (fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await new Promise(r => setTimeout(r, 100)); } return false; };

const talksOf = evs => (agent.otherTalks ? agent.otherTalks(T0, T1, evs) : []); const histOf = evs => (agent.historyRan ? agent.historyRan(T0, T1, evs) : false);
const J = (evs, o) => agent.judgeOutside(Object.assign({ outside: FILES, writes: [], cmds: AGENT, screen: 'ALL', root, chains: [], runChains: [], talks: talksOf(evs), history: histOf(evs) }, o));
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort()); const oth = j => j.others.flatMap(x => x.files); const cnt = j => `mine ${j.mine.length}, others ${oth(j).length}, runlog ${j.runlog.length} ${JSON.stringify(j)}`;
let n = 0;
const run = async (events, cmds) => {
  n++; W('.vibe/plan.json', JSON.stringify({ files: FILES, events, cmds, result: { cause_class: 'engine', cause: 'c', actions: [], changed_files: [], verify: 'v', status: 'proposal', next_for_user: '', proposal: { title: `범위 안 ${n}`, evidence: 'e', targets: ['tools/Harness/verify/sort_check.py'], before_after: 'a→b', verify: 'v', rollback: 'r', impact: 'fix' } } }));
  const i = watch.raise('R12', { screen: 'ALL', sig: `R12|OUT${n}`, title: `대화 파일 판정 시험 ${n}`, evidence: {} }); await waitFor(() => watch.get(i.id).agent);
  const g = watch.get(i.id); const what = g.actions[g.actions.length - 1].what; watch.update(i.id, { status: 'closed' }); return { status: g.status, handler: g.handler, proposal: g.proposal, what };
};
(async () => {
  // 2) 13:30 사건 파일 4개
  const a = J([END, HIST]); chk('v2 13:30 사건 = mine 0, others 3(VMA2 대화), runlog 1(WORKLOG.md)', a.mine.length === 0 && same(oth(a), [CL, OR, TN]) && a.others.length === 1 && a.others[0].screen === 'VMA2' && a.others[0].chain === '대화' && same(a.runlog, [WL]), cnt(a));
  // 3) history.collect 없음
  const b = J([END]); chk('v3 history.collect 없음 = mine 1(WORKLOG.md), others 3, runlog 0', same(b.mine, [WL]) && same(oth(b), [CL, OR, TN]) && b.runlog.length === 0, cnt(b));
  // 4) 에이전트가 건드린 파일
  const c = J([END, HIST], { cmds: AGENT.concat(['cat tools/VibeManager/WORKLOG.md']) }); chk('v4 명령 글에 WORKLOG.md 있음 = WORKLOG.md 는 mine', same(c.mine, [WL]) && c.runlog.length === 0, cnt(c));
  const c2 = J([END, HIST], { writes: [path.join(root, WL), path.join(root, OR)] }); chk('수정 도구로 쓴 파일 = 대화 로그, 수집 기록이 있어도 mine', same(c2.mine, [WL, OR]) && c2.runlog.length === 0, cnt(c2));
  // 유지 조건
  const sec = s => at(s); const H = (ms, s) => J([END, Object.assign({}, HIST, { ms, sec: s })]);
  chk('수집이 조치 전에 끝남, 조치 뒤에 시작함 = WORKLOG.md 는 mine', same(H(sec('13:30:02'), 9.5).mine, [WL]) && same(H(sec('13:34:10'), 9.5).mine, [WL]));
  chk('수집이 조치 시작, 끝에 걸침 = runlog', same(H(sec('13:30:05'), 9.5).runlog, [WL]) && same(H(sec('13:34:00'), 9.5).runlog, [WL]));
  const d = J([HIST], { outside: ['WORKLOG.md', 'tools/Other/WORKLOG.md', 'x/tools/VibeManager/WORKLOG.md', WL] }); chk('경로 전체가 같은 파일만 수집 기록으로 봄', d.mine.length === 3 && same(d.runlog, [WL]), cnt(d));
  const T = (o, x) => J([Object.assign({}, END, o), HIST], x).mine.length;
  chk('에이전트 실행(source orch), 창 번호 0, 로그 없음 = 대화로 세지 않음(mine 3)', T({ source: 'orch' }) === 3 && T({ wb: 0 }) === 3 && T({ log: '' }) === 3);
  chk('조치 구간 밖 대화 = 세지 않음(mine 3)', T({ ms: at('13:30:02') }) === 3 && T({ ms: at('13:40:00') }) === 3);
  chk('대화 로그를 읽지 못함 = mine 3', T({ log: '.vibe/logs/none.log' }) === 3);
  const e = J([END, HIST], { outside: ['nscm-fe/CHANGELOG.md', 'nscm-fe/src/x.ts', OR] }); chk('쓴 기록 없는 파일, 이름만 같은 다른 폴더 파일 = mine', same(e.mine, ['nscm-fe/CHANGELOG.md', 'nscm-fe/src/x.ts']) && same(oth(e), [OR]), cnt(e));
  W('.vibe/logs/read.log', talkLog(['cd /c/Projects/NSCM/tools/VibeManager; grep -n x orchestra.js'])); chk('대화가 읽기만 한 파일 = mine', T({ log: '.vibe/logs/read.log' }, { outside: [OR] }) === 1);
  chk('VMU 창 이름', (talksOf([Object.assign({}, END, { win: 'wb', wb: 3 })])[0] || {}).screen === 'VMU3');
  // 5) 사건 조치 흐름. 사건 기록 시각은 가짜 claude 가 지금 시각으로 적음(대화 실행 시간 10ms, 수집 0.01초)
  const E1 = Object.assign({}, END, { ms_run: 10 }), H1 = Object.assign({}, HIST, { sec: 0.01 });
  const r = await run([E1, H1], AGENT); chk('v5 사건 조치 = need-user 로 바뀌지 않고 개선안 처리(조치 중, 담당 autoapply)', r.status === 'acting' && !!r.proposal && r.handler && r.handler.by === 'autoapply' && r.handler.ref === r.proposal && !/허용 범위 밖/.test(r.what), `${r.status} ${r.what}`);
  chk('조치 기록에 대화 이름과 파일 3개, WORKLOG.md 는 따로, 빈 화면 목록 없음', /다른 작업\(VMA2 대화\)이 바꾼 파일 3개: /.test(r.what) && r.what.includes(`작업 이력 수집이 쓴 파일: ${WL}`) && !/조치 구간 체인\(/.test(r.what), r.what);
  fs.rmSync(path.join(vibeDir, 'orch', 'events.jsonl'), { force: true });
  const r2 = await run([], AGENT); chk('대화, 수집 기록 없음 = 종전과 같음(사람 확인, 4개)', r2.status === 'need-user' && /허용 범위 밖 파일 변경 4개/.test(r2.what), r2.what);
  console.log(ok ? 'ALL PASS' : 'FAILED'); try { agent.dispose && agent.dispose(); } catch { /* 종료 */ } process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
