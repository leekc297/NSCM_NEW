// 개선안 20261214225437_SELF: 시간 제한으로 끊긴 반영의 편집 보관과 이어서 하기, 지시문의 끊기는 시각 시험. 임시 폴더와 가짜 claude 만 씀
//   사용: node test/t_apply_partial.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'applypart-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const R = rel => { try { return fs.readFileSync(path.join(root, rel), 'utf8'); } catch { return null; } };
const A = 'tools/VibeManager/a.js', N = 'tools/VibeManager/n.js', O = 'tools/VibeManager/o.js';
const A0 = 'module.exports = { value: 1, name: "a" };\n', A9 = A0.replace('value: 1', 'value: 9'), N1 = 'module.exports = 1;\n', O0 = 'module.exports = 0;\n';
const setCfg = o => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: Object.assign({ noHumanStop: false, batchMode: false, agentEnabled: false, agentTimeoutMin: 30, selfTestTimeoutSec: 60, selfAutoApplyMaxPerDay: 0, selfRepairEnabled: true }, o || {}) }));
setCfg(); W(A, A0); W(O, O0); W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}');
W('tools/VibeManager/CHANGELOG.md', '## 종전 절\n- 내용\n'); W('tools/VibeManager/test/t_a.js', "console.log('ALL PASS');\n"); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(root, 'tools', 'VibeManager', 'test', 'run_all.js'));
W('.gitignore', '.vibe/\ninstalled/\n'); fs.mkdirSync(path.join(root, 'installed'), { recursive: true });
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
// 가짜 claude: 시작 때 지시문과 대상 파일 내용을 남기고 steps.json 의 편집을 한 뒤 끝내거나(result) 멈춤
W('.vibe/fake.js', `
const fs = require('fs'); let inp = ''; let done = false; process.stdin.on('data', d => { inp += d; if (inp.includes('\\n')) go(); });
const rd = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
function go() { if (done) return; done = true; const s = JSON.parse(rd('.vibe/plan.json')); const out = o => console.log(JSON.stringify(o));
  fs.appendFileSync('.vibe/calls.txt', (inp.includes('실패 원인 진단') ? 'repair' : 'apply') + '\\n'); fs.writeFileSync('.vibe/start.json', JSON.stringify({ prompt: JSON.parse(inp.split('\\n')[0]).message.content[0].text, a: rd('${A}'), n: rd('${N}') }));
  out({ type: 'system', subtype: 'init', session_id: 's' }); let i = 0;
  for (const e of s.edits || []) { i++; if (e.text != null) fs.writeFileSync(e.f, e.text); else { const t = rd(e.f); if (!t.includes(e.old)) throw new Error('old 없음'); fs.writeFileSync(e.f, t.replace(e.old, e.neu)); }
    out({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'u' + i, name: e.text != null ? 'Write' : 'Edit', input: e.text != null ? { file_path: e.f, content: e.text } : { file_path: e.f, old_string: e.old, new_string: e.neu } }] } }); }
  if (!s.result) { setTimeout(() => fs.writeFileSync('.vibe/ready.txt', '1'), 300); setTimeout(() => process.exit(0), 60000); return; }
  out({ type: 'assistant', message: { content: [{ type: 'text', text: '\`\`\`json\\n' + JSON.stringify(s.result) + '\\n\`\`\`' }] } }); out({ type: 'result', is_error: false, num_turns: 1, total_cost_usd: 0.01, session_id: 's' }); setTimeout(() => process.exit(0), 50); }
`);
const cmd = path.join(vibeDir, 'fake.cmd'); fs.writeFileSync(cmd, `@node "${path.join(vibeDir, 'fake.js')}" %*\r\n`);
const p = { root, vibeDir, extDir: path.join(root, 'installed'), claude: cmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const st = require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const slow = require(path.join(dir, 'orch-slow'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify() { } }); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
const orchCfg = () => JSON.parse(R('tools/Harness/harness.json')).orch; const batch = () => { try { return JSON.parse(R('.vibe/orch/batch.json')); } catch { return null; } };
slow.init({ paths: () => p, cfg: orchCfg, imp: () => im, state: batch, timer: false, events: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const sleep = ms => new Promise(r => setTimeout(r, ms)); const lost = []; ev.on(e => { if (e && e.type === 'apply.lost') lost.push(e); });
const CUT = [{ f: A, old: 'value: 1', neu: 'value: 9' }, { f: N, text: N1 }]; const GOOD = { applied: true, verified: true, changed_files: [A], verify_result: '확인', note: '' };
let seq = 0; const mk = (t, src) => im.add({ title: `${t} 시험 ${++seq}`, evidence: 'x', targets: [A, `${N} (신규)`], before_after: `${t} 1 → 9`, verify: '', sig: `part-${String.fromCharCode(96 + seq)}` }, src || 'incident').id;
const start = () => JSON.parse(R('.vibe/start.json')); const calls = () => (R('.vibe/calls.txt') || '').split('\n').filter(Boolean); const snap = id => path.join(vibeDir, 'orch', 'snap', `prop_${id}`);
const part = id => { try { return JSON.parse(fs.readFileSync(path.join(snap(id), 'partial', 'partial.json'), 'utf8')); } catch { return null; } };
const failN = x => x.history.filter(h => /^반영 실패/.test(h.what)).length; const clean = () => R(A) === A0 && R(N) === null && R(O) === O0;
/** 편집 뒤 멈춘 반영을 by 로 끊음 */
async function cut(id, by, edits) { W('.vibe/plan.json', JSON.stringify({ edits })); fs.rmSync(path.join(vibeDir, 'ready.txt'), { force: true }); const pr = im.approve(id, '사용자'); for (let i = 0; i < 300 && !fs.existsSync(path.join(vibeDir, 'ready.txt')); i++) await sleep(100); await sleep(200); agent.stop(by); const r = await pr; return { r, x: im.get(id) }; }
async function run(id, edits, result) { W('.vibe/plan.json', JSON.stringify({ edits, result })); const r = await im.approve(id, '사용자'); return { r, x: im.get(id) }; }
function end(id) { const x = im.get(id); x.reason = '시험 정리'; x.status = 'rejected'; delete x.approvedWait; im.save(x); W(A, A0); W(O, O0); fs.rmSync(path.join(root, N), { force: true }); }
const show = o => JSON.stringify({ r: o.r, st: o.x.status, h: o.x.history.slice(-3).map(h => h.what.slice(0, 160)), a: R(A), n: R(N) });
(async () => {
  // (가) 결과 줄 없음, 시간 초과, 기존 파일 1개 수정과 새 파일 1개(자가 보완 안 = 반영 전 게이트, 실패 진단 대상)
  let id = mk('보관', 'self'); let c = await cut(id, '시간 초과', CUT); let j = part(id);
  chk('가 되돌린 뒤 저장소 = 반영 전 내용', clean(), show(c));
  chk('가 보관본 2개 파일, 끊긴 때 내용', !!j && j.n === 2 && fs.readFileSync(path.join(snap(id), 'partial', 'files', A), 'utf8') === A9 && fs.readFileSync(path.join(snap(id), 'partial', 'files', N), 'utf8') === N1, JSON.stringify(j));
  chk('가 상태 pending, partialN 1, 반영 실패 이력 0건, 사람 승인 유지', c.r.interrupted === true && c.x.status === 'pending' && c.x.partialN === 1 && failN(c.x) === 0 && !!c.x.approvedWait && c.x.approvedWait.by === '사용자', show(c));
  const rf = await sc.repairFailedNext(false); chk('가 실패 진단 호출 0회', rf.none === true && !calls().includes('repair'), JSON.stringify(rf));
  // (나) 다음 시도 = 끊긴 때 내용에서 시작, 앞 실행 기록 경로. (다) 검증 실패면 첫 시도 전 내용
  const log1 = j.logs[0].replace(/\\/g, '/'); c = await run(id, [{ f: A, old: 'name: "a"', neu: 'name: "b"' }], Object.assign({}, GOOD, { verified: false, verify_result: '기대와 다름' })); let s = start();
  chk('나 시작 때 대상 2개 파일 = 끊긴 때 내용', s.a === A9 && s.n === N1, JSON.stringify([s.a, s.n]));
  chk('나 지시문에 앞 실행 기록 경로와 이어서 하기', s.prompt.includes('[앞 시도의 편집이 들어가 있음]') && s.prompt.includes(log1) && fs.existsSync(path.join(root, log1)) && /전부 다시 확인한다/.test(s.prompt));
  chk('다 이어서 한 시도의 검증 실패 = 반영 실패, 첫 시도 전 내용, 새 파일 없음', c.x.status === 'apply-failed' && clean(), show(c));
  chk('다 앞 실행과 이번 실행의 편집을 거꾸로 적용(사본으로 덮지 않음)', !fs.readdirSync(path.join(root, 'tools/VibeManager')).some(f => /^a\.js\.bak_prerestore_/.test(f)) && c.x.history.some(h => /AI 편집 2건만 되돌림\(반영 전과 같음\)/.test(h.what)), show(c));
  chk('다 끝난 시도 뒤 보관본 지움', part(id) === null); end(id);
  // 이어서 해서 합격 · partialN 지움 · 사용자 되돌리기도 첫 시도 전 내용
  id = mk('합격'); await cut(id, '시간 초과', CUT); c = await run(id, [{ f: A, old: 'name: "a"', neu: 'name: "b"' }], GOOD);
  chk('합격 이어서 한 시도 합격 = 반영 완료, 두 시도 편집이 다 남음, partialN 지움', c.r.ok === true && c.x.status === 'applied' && R(A) === A9.replace('"a"', '"b"') && R(N) === N1 && c.x.partialN === undefined, show(c));
  im.revert(id, '사용자'); chk('합격 뒤 되돌리기 = 첫 시도 전 내용', clean(), JSON.stringify([R(A), R(N)])); end(id);
  // 이어서 한 시도가 창 종료로 끊김 = 첫 시도 전 내용, 보관본은 남아 다시 씀
  id = mk('창 종료'); await cut(id, '시간 초과', CUT); c = await cut(id, 'VS Code 종료', [{ f: A, old: 'name: "a"', neu: 'name: "c"' }]);
  chk('창 종료: 이어서 한 시도 되돌림 = 첫 시도 전 내용, 보관본 남음', clean() && c.x.status === 'pending' && !!part(id), show(c)); end(id);
  // (라) 보관 뒤 대상 파일이 바뀜
  id = mk('대상 바뀜'); await cut(id, '시간 초과', CUT); const other = A0 + '// 다른 작업\n'; W(A, other); c = await run(id, [], GOOD); s = start();
  chk('라 대상 파일이 바뀌면 보관본을 쓰지 않고 처음부터, 보관본 지움', s.a === other && s.n === null && !s.prompt.includes('[앞 시도의 편집이 들어가 있음]') && part(id) === null && c.x.history.some(h => /^보관한 편집을 쓰지 않고 처음부터 함: 대상 파일이 보관 뒤 바뀜/.test(h.what)), show(c)); end(id);
  // (마) 두 번째 시간 초과
  id = mk('두 번째'); await cut(id, '시간 초과', CUT); lost.length = 0; c = await cut(id, '시간 초과', [{ f: A, old: 'name: "a"', neu: 'name: "d"' }]);
  chk('마 두 번째 시간 초과 = apply-failed, 첫 시도 전 내용, 보관본 없음, apply.lost 1줄', c.x.status === 'apply-failed' && failN(c.x) === 1 && clean() && part(id) === null && lost.length === 1 && lost[0].id === id && lost[0].why === '두 번째 시간 초과', show(c) + JSON.stringify(lost)); end(id);
  // (바) 시간 초과 보류 → 보류 풀기 → 이어서
  id = mk('보류'); lost.length = 0; c = await cut(id, '시간 초과 보류', CUT); slow._park(im, id, 'slow', 1900, '시험', null);
  chk('바 시간 초과 보류 = 보관본 남음, 보류(park slow), partialN 없음, apply.lost 0줄', !!part(id) && part(id).stoppedBy === '시간 초과 보류' && im.get(id).park.group === 'slow' && c.x.partialN === undefined && clean() && lost.length === 0, show(c));
  slow.release(id); c = await run(id, [], GOOD); s = start(); chk('바 보류를 푼 뒤 시도가 보관본에서 이어서 함', s.a === A9 && s.n === N1 && c.x.status === 'applied', show(c)); end(id);
  // (사) 대상 밖 AI 편집
  id = mk('대상 밖'); lost.length = 0; c = await cut(id, '시간 초과', [...CUT, { f: O, old: '= 0', neu: '= 5' }]);
  chk('사 대상 밖 AI 편집 = 보관 안 함, 반영 실패, apply.lost 1줄(id, sec, why)', part(id) === null && c.x.status === 'apply-failed' && clean() && lost.length === 1 && lost[0].id === id && lost[0].sec >= 0 && /대상 밖/.test(lost[0].why), show(c) + JSON.stringify(lost)); end(id);
  id = mk('편집 없음'); lost.length = 0; c = await cut(id, '시간 초과', []); chk('사 편집이 없던 시간 초과 = 종전대로 반영 실패, apply.lost 0줄', c.x.status === 'apply-failed' && lost.length === 0 && part(id) === null, show(c)); end(id);
  // (아) 끊기는 시각
  const left = () => { const m = start().prompt.match(/이 반영은 (\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) 에 끊긴다\(지금부터 (\d+)분\)[^\n]*/g) || []; const t = m.length === 1 ? /은 (\S+) (\S+) 에.*부터 (\d+)분/.exec(m[0]) : null; return { n: m.length, text: m[0] || '', min: t ? (new Date(`${t[1]}T${t[2]}`).getTime() - t0) / 60000 : null }; };
  const near = (x, v) => x.n === 1 && x.min !== null && Math.abs(x.min - v) < 0.5; let t0 = Date.now();
  id = mk('시각 밖'); W('.vibe/orch/batch.json', JSON.stringify({ id: 'B1', phase: 'run', order: ['없는 안'] })); W('.vibe/orch/batch_slow_state.json', JSON.stringify({ [id]: { spent: 1200 } })); t0 = Date.now(); await run(id, [], GOOD); let L = left();
  chk('아 BATCH JOB 순서 밖 안 = agentTimeoutMin 30분, 지시문 1줄, 긴 명령 안내', near(L, 30) && /시작하지 않는다.*1회만 돌린다.*통과로 적지 않는다/.test(L.text), JSON.stringify(L)); end(id);
  const spent = async o => { setCfg(o); const i = mk('시각 안'); W('.vibe/orch/batch.json', JSON.stringify({ id: 'B1', phase: 'run', order: [i] })); W('.vibe/orch/batch_slow_state.json', JSON.stringify({ [i]: { spent: 1200 } })); t0 = Date.now(); await run(i, [], GOOD); const l = left(); end(i); return l; };
  L = await spent(); chk('아 반영 시도 시간 합 20분 = 남은 10분 기준 시각', near(L, 10), JSON.stringify(L));
  L = await spent({ batchSlowMin: 0 }); chk('아 batchSlowMin 0 = agentTimeoutMin 30분', near(L, 30), JSON.stringify(L));
  L = await spent({ agentTimeoutMin: 5 }); chk('아 agentTimeoutMin 5분이 더 짧으면 5분', near(L, 5), JSON.stringify(L));
  fs.rmSync(path.join(vibeDir, 'orch', 'batch.json'), { force: true });
  // (자) 끄기
  setCfg({ applyPartial: false }); id = mk('끄기'); lost.length = 0; c = await cut(id, '시간 초과', CUT);
  chk('자 orch.applyPartial false = 반영 실패, 보관본 없음, 끊기는 시각 줄 없음, apply.lost 0줄', c.x.status === 'apply-failed' && failN(c.x) === 1 && part(id) === null && clean() && !/에 끊긴다/.test(start().prompt) && lost.length === 0, show(c)); end(id); setCfg();
  // 이어서 하는 도중 창이 닫힌 뒤 복구(recoverInterrupted): 앞 실행 편집까지 되돌림
  id = mk('복구'); await cut(id, '시간 초과', CUT); { const rp = require(path.join(dir, 'orch-replay')); const x = im.get(id); im._backupTargets(x); const t = rp.takePartial({ root, snapDir: snap(id), pr: x }); x.status = 'applying'; x.applyStartMs = Date.now() + 120000; im.save(x); const mid = R(A) === A9; im.recoverInterrupted(id); chk('복구: 이어서 하던 도중 창 다시 로드 = 첫 시도 전 내용, 보관본 남음', t.ok && mid && clean() && !!part(id), JSON.stringify([t, R(A), R(N)])); } end(id);
})().catch(e => chk('예외 없음', false, e && e.stack)).then(async () => {
  slow.dispose(); sc.dispose(); im.dispose(); agent.dispose(); watch.dispose(); st.dispose(); await sleep(150); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
});
