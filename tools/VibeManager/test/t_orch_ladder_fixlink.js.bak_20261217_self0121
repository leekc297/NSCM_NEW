// 개선안 20261213043228_SELF(앞 반영 20261211155710_SELF 시험 원문): 진단 사다리가 사용자 지적을 '고친 안'을 묶음 진단 안 id 와 근거 글로 짝지음. 자가진단은 근거가 맞을 때만 selfKey 를 저장
//   표본 = .vibe/orch/proposals 실제 기록(제목, sig, selfKey 그대로, 근거는 일부를 옮김)과 ladder.json L3|usercheck|U8 runs
//   사용: node test/t_orch_ladder_fixlink.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fixlink-')); const vibeDir = path.join(root, '.vibe'); const p = { root, vibeDir };
const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const now = Date.now(); const UID = 'U8'; const KEY = 'S13|U8|prop'; const BK = 'L3|usercheck|U8';
const QUOTE = 'VMO 개선안 6:54 이후에도 발생 이력이 있다고 회신받았는데, 화면에 표기가 되지 않습니다.';
W('tools/Harness/harness.json', { orch: {} });
W('tools/VibeManager/user_checks.json', { items: [{ id: UID, at: '2026-11-20 09:20', quote: QUOTE, detector: 'uiShown', status: 'active' }] });
W('.vibe/orch/selfcheck/result.json', { checks: { S13: { items: [{ key: KEY, uid: UID, level: 'fail', what: 'U8 VMO prop 화면 표시 누락', detail: 'd', ms: now - 60000 }] } } });
W('.vibe/orch/ladder.json', { bundles: { [BK]: { key: BK, level: 'L3', kind: 'usercheck', title: 't', status: 'resolved', evidence: [], runs: [{ at: '2026-12-02T09:14:18+09:00', ms: 1796170458049, level: 'L3', proposal: '20261202091416_SELF', proposals: ['20261202091416_SELF', '20261202091417_SELF'] }] } } });
const base = { status: 'applied', source: 'self', kind: 'fix', appliedMs: now - 10 * 86400000, history: [] };
const WRONG = Object.assign({ id: '20261201120856_SELF', selfKey: KEY, sig: 'worklist selfdiag handler ref 개선안 진행 대기', title: '자가진단 담당 사건에 처리 중인 개선안(handler.ref)이 있어도 열린 일 장부가 60분마다 다시 진단에 넘겨 Claude 를 부르는 결함', evidence: '입력 openIncidents 20261201_090105_R12_ALL: 사건 파일에 handler {by selfdiag, ref 20261201090516_SELF, 09:05:16} 가 있고 그 개선안은 pending 인데 09:41:08, 10:47:27 조치 기록에서 다시 진단에 넘김. 20261201_041515_R12_ALL(U3): handler ref 20261201043355_SELF_2', targets: ['tools/VibeManager/orch-worklist.js'] }, base);
const RUN = Object.assign({ id: '20261202091416_SELF', selfKey: '', sig: 'vmo view contract lastmsof pick viewms 단일 함수', title: 'VMO 개선안, 사건 목록 보기 계약 단일화', evidence: 'workbench.js:3287 orchWatch.list(150)', targets: ['tools/VibeManager/orch-viewlist.js'] }, base);
const INC = Object.assign({ id: '20261120131343_SELF_2', selfKey: 'S13|U8|inc', sig: 'vmo inc time fields', title: 'VMO Events 탭에 사건 발생 시각(ms, lastMs) 전달, 조치 없는 새 사건이 7일 보기에서 빠지던 결함 정정', evidence: `workbench.js:2600 postIncidents 가 웹뷰로 보내는 항목에 ms, lastMs 가 없음. 사용자 원문 "${QUOTE}"`, targets: ['tools/VibeManager/workbench.js'] }, base);
const L = require(path.join(dir, 'orch-ladder')); let props = []; const added = [];
const improve = { list: () => props, get: id => props.find(x => x.id === id) || null, add: (o, src) => { added.push(Object.assign({ src }, o)); return { id: `N${added.length}` }; } };
const agentL = { withLock: (k, fn) => fn(), say() { }, lastJsonBlock: t => JSON.parse(t), runClaude: async () => ({ ok: true, text: JSON.stringify({ summary: 's', proposals: [{ title: '구조 안', evidence: 'x', targets: ['tools/VibeManager/orch-watch.js'], sig: 's1' }] }), log: '' }) };
/** U8 묶음 후보(L2, L3)의 key 와 근거에 있는 안 id */
const linked = list => { props = list; const cs = L.scan().filter(c => /\|usercheck(-first)?\|U8$/.test(c.key)); return { keys: cs.map(c => c.key), ids: cs.flatMap(c => c.evidence.map(e => e.proposal).filter(Boolean)) }; };
const FENCE = '`'.repeat(3);
(async () => {
  L.init({ paths: () => p, improve, agent: agentL, history: { stats: () => null } });
  let r = linked([WRONG]);
  chk('① selfKey S13|U8|prop, 글에 U8 없는 20261201120856_SELF = 고친 안에서 빠짐, 묶음 없음', !r.ids.length && !r.keys.length, JSON.stringify(r));
  r = linked([WRONG, RUN]);
  chk('② runs 에 있는 20261202091416_SELF(selfKey 빈 값) = L3 근거에 들어감, 20261201120856_SELF 는 없음', r.keys.join() === BK && r.ids.join() === RUN.id, JSON.stringify(r));
  r = linked([INC]);
  chk('③ selfKey S13|U8|inc, 근거에 U8 지적 원문이 있는 20261120131343_SELF_2 = 종전대로 들어감(항목 key 가 달라 L2)', r.ids.join() === INC.id && r.keys.join() === 'L2|usercheck|U8', JSON.stringify(r));
  chk('③-2 번호 경계: U80 은 U8 이 아님, 묶음 key 안의 U8 은 맞음', !!L.mentionsUid && !L.mentionsUid({ title: 'U80 보완' }, UID, KEY, '') && L.mentionsUid({ evidence: '진단 사다리 묶음 L3|usercheck|U8' }, UID, KEY, ''));
  await L.diagnose({ key: BK, level: 'L3', kind: 'usercheck', title: 't', why: 'w', evidence: [{ src: 'applied', what: 'x' }, { src: 'S13', key: KEY, what: 'w' }] });
  await L.diagnose({ key: 'L3|edits|a.js', level: 'L3', kind: 'edits', title: 't', why: 'w', evidence: [{ src: 'S9', what: 'w' }] });
  chk('묶음 진단 안 등록: usercheck = selfKey 첫 S13 항목 key, check S13. 다른 종류 = selfKey 없음', added.length === 2 && added[0].selfKey === KEY && added[0].check === 'S13' && !added[1].selfKey, JSON.stringify(added.map(a => [a.selfKey, a.check])));
  // ④ 자가진단 등록: 실제 orch-improve 저장 파일로 확인
  const M = n => require(path.join(dir, n)); const sc = M('orch-selfcheck'); const agent = M('orch-agent'); const imp = M('orch-improve');
  M('orch-watch').init({ paths: () => p, timer: false }); imp.init({ paths: () => p, timer: false }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] });
  M('orch-history').init({ paths: () => p, timer: false }); sc.init({ paths: () => p, vmDir: dir, extDir: dir, timer: false, incidents: false, autoSync: false, inventory: false, docStyle: false });
  W('.vibe/orch/selfcheck/result.json', { checks: { S13: { id: 'S13', status: 'fail', count: 1, items: [{ key: KEY, uid: UID, level: 'fail', what: 'w', detail: 'd' }] }, S9: { id: 'S9', status: 'warn', count: 1, items: [{ key: 'S9|file|orch-watch.js', what: 'w', detail: 'd' }] } } });
  const mk = (title, key, evidence, sig) => ({ title, key, check: key.split('|')[0], evidence, sig, targets: ['tools/VibeManager/orch-worklist.js'] });
  const out = [mk(WRONG.title, KEY, WRONG.evidence, 'handler ref'), mk('U8 목록 자르기 보완', KEY, '근거 줄', 'list cut'), mk('입력에 없는 key', 'S13|U8|none', 'U8 근거', 'unknown key'), mk('반복 수정 정리', 'S9|file|orch-watch.js', '근거 줄', 'repeat edit')];
  const run0 = agent.runClaude; const saved = []; let dr = null;
  for (const o of out) { const one = o; agent.runClaude = async () => ({ ok: true, code: 0, ms: 1, log: '', text: `${FENCE}json\n${JSON.stringify({ proposals: [one], summary: '' })}\n${FENCE}` }); dr = await sc.diagnose(true); saved.push(imp.listAll().find(x => x.title === o.title) || {}); }
  agent.runClaude = run0; const [a, b, c, d] = saved.map(x => (x.id ? JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'proposals', `${x.id}.json`), 'utf8')) : {}));
  chk('④ 자가진단 key 가 근거 글과 맞지 않음 = selfKey 빈 값, aiKey 남음', !!a.id && a.selfKey === '' && a.aiKey === KEY, JSON.stringify({ dr, selfKey: a.selfKey, aiKey: a.aiKey }));
  chk('④-2 글에 U8 있음 = selfKey 저장, aiKey 없음', b.selfKey === KEY && b.aiKey === undefined, JSON.stringify([b.selfKey, b.aiKey]));
  chk('④-3 입력 checks 에 없는 key = selfKey 빈 값, aiKey 남음', !!c.id && c.selfKey === '' && c.aiKey === 'S13|U8|none', JSON.stringify([c.selfKey, c.aiKey]));
  chk('④-4 사용자 지적 밖 항목 key(S9) = 입력에 있으면 종전대로 저장', d.selfKey === 'S9|file|orch-watch.js' && d.aiKey === undefined, JSON.stringify([d.selfKey, d.aiKey]));
  try { sc.dispose(); } catch { /* 시험 정리 */ }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 시험 정리 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
