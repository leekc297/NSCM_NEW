// 개선안 20261203095819_INC: 같은 서명 과거 사건의 개선안이 대기(pending, approved, applying)면 새 사건은 Claude 조치를 부르지 않고 그 개선안에 묶음
//   실례 2026-12-03 R5|미검증 해소 확인 사건이 08:16, 09:44 두 번 Claude 조치를 부름. 두 번 결론 = 20261203082747_INC(pending)
//   사용: node test/t_agent_bind_pending.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agbind-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(od, 'incidents'), { recursive: true }); fs.mkdirSync(path.join(od, 'proposals'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: true, agentMaxPerHour: 50, agentMaxAttempts: 9, needUserAuto: false } }));
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const W = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 2));
const prop = (id, status) => W(path.join(od, 'proposals', `${id}.json`), { id, status, title: '시험 개선안', targets: ['tools/VibeManager/orch-x.js'], sig: 'x' });
const pastInc = (id, sig, propId) => W(path.join(od, 'incidents', `${id}.json`), { id, at: '2026-12-03 08:16:00', ms: Date.now() - 6 * 3600000, rule: 'R5', ruleName: 'R5', title: '미검증 해소 확인', screen: '', sig, count: 1, status: 'need-user', proposal: propId, actions: [] });
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000, needAutoMs: 0 });
const wait = ms => new Promise(r => setTimeout(r, ms));
const claudeCalls = inc => ((watch.get(inc.id) || {}).actions || []).filter(a => /^Claude 조치 시작/.test(String(a.what || ''))).length;
(async () => {
  // ① 대기 개선안이 있는 같은 서명 = Claude 호출 0회, 묶음 기록
  prop('P_PEND', 'pending'); pastInc('20261203_081600_R5_ALL', 'R5|미검증 해소 확인|A', 'P_PEND');
  const b = watch.raise('R5', { screen: '', sig: 'R5|미검증 해소 확인|A', title: '미검증 해소 확인', evidence: {} });
  await wait(1500);
  const b2 = watch.get(b.id) || {}; const acts = (b2.actions || []).map(a => String(a.what || ''));
  chk('① 같은 서명 대기 개선안 있음 = Claude 호출 0회', claudeCalls(b) === 0, `호출 ${claudeCalls(b)}회 · ${JSON.stringify(acts).slice(0, 300)}`);
  chk('① 사건 actions 에 대기 개선안 P_PEND 에 묶음', acts.some(w => w.includes('대기 개선안 P_PEND 에 묶음')), JSON.stringify(acts).slice(0, 300));
  chk('① 사건에 개선안 연결, 열림 아님', b2.proposal === 'P_PEND' && /^(acting|need-user)$/.test(b2.status), `${b2.proposal} ${b2.status}`);
  // ② 과거 개선안이 끝남(applied) = 종전대로 Claude 조치 시작
  prop('P_DONE', 'applied'); pastInc('20261203_081700_R5_ALL', 'R5|미검증 해소 확인|B', 'P_DONE');
  const c = watch.raise('R5', { screen: '', sig: 'R5|미검증 해소 확인|B', title: '미검증 해소 확인', evidence: {} });
  await wait(1500);
  chk('② 과거 개선안 반영 완료 = 종전대로 Claude 조치 시작 1회', claudeCalls(c) === 1, `호출 ${claudeCalls(c)}회`);
  // ③ 사람이 누른 실행(manual) = 묶지 않고 Claude 조치
  agent.enqueue(b.id, true); await wait(1500);
  chk('③ 사건 탭 직접 실행 = 대기 개선안이 있어도 Claude 조치 시작', claudeCalls(b) === 1, `호출 ${claudeCalls(b)}회`);
  try { agent.dispose(); } catch { } try { watch.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
