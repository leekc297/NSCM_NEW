// 반영 도중 창 다시 로드로 끊긴 개선안(2026-11-20 반영 실패 원인 보완 · 끊긴 반영 7건)
//   recoverInterrupted: 그 반영의 AI 실행 기록을 찾아 AI 편집만 되돌리고(다른 작업 편집 유지) 다시 대기 · 실패로 세지 않음(autoTries 하나 줄임)
//   기록을 못 찾으면 사본 복원 + 덮기 전 파일 보관
//   사용: node test/t_orch_apply_recover.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'apprec-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
W('tools/Harness/harness.json', JSON.stringify({ orch: { agentEnabled: false } }));
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000 });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const mkProp = (id, rel, before) => {
  W(rel, before); const sd = path.join(vibeDir, 'orch', 'snap', `prop_${id}`); fs.mkdirSync(path.join(sd, 'files', path.dirname(rel)), { recursive: true });
  fs.writeFileSync(path.join(sd, 'files', rel), before); fs.writeFileSync(path.join(sd, 'before.json'), JSON.stringify({ at: '', kept: [rel], absent: [] }));
  const pr = { id, at: '', ms: Date.now(), source: 'self', self: true, gated: true, status: 'applying', title: '시험 개선안', targets: [rel], history: [{ at: '', by: 'VMO', what: '승인' }, { at: '', by: 'VMO', what: '반영 시작' }], autoTries: 1, applyStartMs: Date.now() - 1000 };
  fs.mkdirSync(path.join(vibeDir, 'orch', 'proposals'), { recursive: true }); fs.writeFileSync(path.join(vibeDir, 'orch', 'proposals', `${id}.json`), JSON.stringify(pr)); return pr;
};
(async () => {
  // ① 기록 있음: AI 가 a.js 를 고치던 중 끊김 · 같은 시간 다른 작업도 같은 파일을 고침
  const rel = 'tools/VibeManager/a.js'; mkProp('P1', rel, "const x = 1;\nconst label = 'Claude';\n");
  fs.writeFileSync(path.join(root, rel), "const x = 2; // AI\nconst label = 'AI Agent';\n");
  const logRel = '.vibe/logs/2026-11-20T16-00-00_claude_orch.log';
  W(logRel, ['$ claude -p', '--- prompt ---', '[개선안]', '{', '  "id": "P1",', '  "title": "시험"', '}', '--- output ---',
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'Edit', input: { file_path: path.join(root, rel), old_string: 'const x = 1;', new_string: 'const x = 2; // AI' } }] } }),
    JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'ok' }] } })].join('\n') + '\n');
  const r1 = im.recoverInterrupted('P1'); const p1 = im.get('P1');
  chk('AI 편집만 되돌림 · 다른 작업 편집 유지', R(rel) === "const x = 1;\nconst label = 'AI Agent';\n", JSON.stringify(R(rel)));
  chk('다시 대기(pending) · 실패로 세지 않음(autoTries 1 → 0)', p1.status === 'pending' && p1.autoTried === false && p1.autoTries === 0, JSON.stringify({ s: p1.status, t: p1.autoTries }));
  chk('이력 문구 = AI 편집만 되돌림 · 실패로 세지 않음', /AI 편집만 되돌림/.test(r1.note) && /실패로 세지 않음/.test(r1.note), r1.note);
  // ② 기록 없음: 사본 복원 + 덮기 전 파일 보관
  const rel2 = 'tools/VibeManager/b.js'; mkProp('P2', rel2, 'let y = 1;\n'); fs.writeFileSync(path.join(root, rel2), 'let y = 9;\n');
  const r2 = im.recoverInterrupted('P2');
  const keep = fs.readdirSync(path.join(root, 'tools', 'VibeManager')).filter(n => /^b\.js\.bak_prerestore_/.test(n));
  chk('기록 없음 = 사본 복원', R(rel2) === 'let y = 1;\n' && /사본 복원/.test(r2.note), r2.note);
  chk('덮기 전 파일 보관', keep.length === 1 && fs.readFileSync(path.join(root, 'tools', 'VibeManager', keep[0]), 'utf8') === 'let y = 9;\n', keep.join(','));
  // ③ 자가진단 recoverStale 경로: 반영 시작 뒤 끊긴 안 = recoverInterrupted 로(종전 apply-failed)
  const rel3 = 'tools/VibeManager/c.js'; mkProp('P3', rel3, 'c = 1;\n'); fs.writeFileSync(path.join(root, rel3), 'c = 2;\n');
  const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => p, vmDir: dir, timer: false, incidents: false, autoSync: false, inventory: false, docStyle: false });
  sc.recoverStale(); const p3 = im.get('P3');
  chk('자가진단 recoverStale = 다시 대기(apply-failed 아님)', p3.status === 'pending' && R(rel3) === 'c = 1;\n', p3.status);
  chk('사람 승인 없이 시작한 반영 = 끊겨도 approvedWait 안 만듦', !p1.approvedWait && !p3.approvedWait);
  // ④ 2026-12-04 사람 승인으로 시작한 반영이 창 다시 로드로 끊김 = 승인 유지(approvedWait 되살림). 실례 20261204035313_SELF 07:11:17
  const rel4 = 'tools/VibeManager/d.js'; const pr4 = mkProp('P4', rel4, 'd = 1;\n'); pr4.applyBy = { by: '사용자(VMA)', ms: 123 }; fs.writeFileSync(path.join(vibeDir, 'orch', 'proposals', 'P4.json'), JSON.stringify(pr4)); fs.writeFileSync(path.join(root, rel4), 'd = 2;\n');
  const r4 = im.recoverInterrupted('P4'); const p4 = im.get('P4');
  chk('④ 사람 승인 반영 끊김 = approvedWait 되살림(by, 승인 시각 유지)', p4.status === 'pending' && p4.approvedWait && p4.approvedWait.by === '사용자(VMA)' && p4.approvedWait.ms === 123 && /사람 승인 유지/.test(r4.note), JSON.stringify(p4.approvedWait));
  // ⑤ 개선안 20261213001630_INC: 주인이 끝난 뒤에도 남아 있던 반영 Claude 를 먼저 끝내고 복원(실례 2026-12-12 childPid 6604 가 복원 뒤 22:27:05 파일을 다시 씀)
  if (process.platform === 'win32') {
    const { spawn, spawnSync } = require('child_process'); const st = require(path.join(dir, 'orch-state'));
    const fake = W('fake_claude.js', "const fs=require('fs');const f=process.argv[2];setTimeout(()=>{setInterval(()=>{try{fs.writeFileSync(f,'AI LATE '+Date.now())}catch{}},200)},1000);setTimeout(()=>process.exit(0),20000);\n");
    const evf = path.join(vibeDir, 'orch', 'events.jsonl'); const ev = (wave, pid, childPid, ms) => fs.appendFileSync(evf, JSON.stringify({ at: '', ms, type: 'apply.start', src: 'vm', pid, label: '개선안 반영 시험', wave, childPid }) + '\n');
    const sleep = ms => new Promise(r => setTimeout(r, ms)); const deadOwner = spawnSync(process.execPath, ['-e', '0']).pid;
    const run = (id, rel) => { mkProp(id, rel, 'v = 0;\n'); const c = spawn(process.execPath, [fake, path.join(root, rel)], { stdio: 'ignore', windowsHide: true }); c.on('error', () => { }); return c; };
    // ⑤-1 주인이 끝남 + 시작 시각 맞음 = 종료 → 복원. 3초 뒤에도 반영 전 내용
    const c5 = run('P5', 'tools/VibeManager/e.js'); ev('P5', deadOwner, c5.pid, Date.now()); await sleep(1300);
    const r5 = im.recoverInterrupted('P5'); await sleep(3000);
    chk('⑤-1 주인이 끝난 남은 반영 Claude = 종료, 3초 뒤 파일 = 반영 전', r5.kill && r5.kill.state === 'killed' && !st.pidAlive(c5.pid) && R('tools/VibeManager/e.js') === 'v = 0;\n' && /남아 있던 반영 Claude PID \d+ 종료/.test(r5.note), JSON.stringify([r5.kill, R('tools/VibeManager/e.js').slice(0, 30)]));
    // ⑤-2 주인이 살아 있음(다른 창) = 종료하지 않음
    const owner = spawn(process.execPath, ['-e', 'setTimeout(()=>{},20000)'], { stdio: 'ignore', windowsHide: true });
    const c6 = run('P6', 'tools/VibeManager/f.js'); ev('P6', owner.pid, c6.pid, Date.now());
    const r6 = im.recoverInterrupted('P6');
    chk('⑤-2 주인이 살아 있으면 종료하지 않음', r6.kill && r6.kill.state === 'ownerLive' && st.pidAlive(c6.pid), JSON.stringify(r6.kill));
    // ⑤-3 시작 시각이 apply.start 와 5초 넘게 다름(PID 재사용) = 종료하지 않음
    const c7 = run('P7', 'tools/VibeManager/g.js'); ev('P7', deadOwner, c7.pid, Date.now() - 30000);
    const r7 = im.recoverInterrupted('P7');
    chk('⑤-3 시작 시각이 다른 PID 는 종료하지 않음', r7.kill && r7.kill.state === 'otherStart' && st.pidAlive(c7.pid), JSON.stringify(r7.kill));
    for (const c of [owner, c6, c7]) { try { c.kill(); } catch { } }
    await sleep(300);
  }
  const src = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8');
  chk('④ 반영 시작 = 사람 승인을 applyBy 로 보관', src.includes('if (waited) pr.applyBy = { by: waited.by, ms: waited.ms }; else if (by && !isAutoBy(by)) pr.applyBy = { by, ms: Date.now() }; else delete pr.applyBy;'));
  try { sc.dispose(); } catch { } try { agent.dispose(); } catch { } try { watch.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
