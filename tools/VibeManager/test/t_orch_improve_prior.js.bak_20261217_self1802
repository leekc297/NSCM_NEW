// 개선안 20261209101258_INC 시험: 반영 지시문의 앞선 반영 줄(같은 대상 파일을 먼저 반영한 안의 id, 바뀐 파일)
//   재현 = 20261209012340_SELF applied 뒤 20261209013439_SELF 반영 지시문(둘 다 tools/packs/domain/mes/entities.csv, modules.csv)
//   사용: node test/t_orch_improve_prior.js <VibeManager 폴더>. Claude 호출 없음
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'imprior-')); const vibeDir = path.join(root, '.vibe'); const pd = path.join(vibeDir, 'orch', 'proposals');
fs.mkdirSync(pd, { recursive: true }); fs.mkdirSync(path.join(root, 'tools/Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools/Harness/harness.json'), JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentEnabled: false } }));
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const E = 'tools/packs/domain/mes/entities.csv', M = 'tools/packs/domain/mes/modules.csv', G3 = 'tools/Harness/generative/g3_model.js';
const t0 = Date.now() - 6 * 3600000; // 안을 만든 시각은 실제 간격을 유지하고 오늘로 옮김(7일 창)
const mk = (id, ms, o) => { const x = Object.assign({ id, at: '', ms, source: 'self', status: 'pending', sig: id, title: id, evidence: '', targets: [E, M], before_after: '', verify: '', rollback: '', history: [] }, o); fs.writeFileSync(path.join(pd, `${id}.json`), JSON.stringify(x)); return x; };
mk('20261209012340_SELF', t0, { title: 'MES 팩 S 등급 공정(PROCESS) 고아 엔터티 해소', status: 'applied', appliedMs: t0 + 16664491, result: { applied: false, already_applied: true, changed_files: [] } });
const me = mk('20261209013439_SELF', t0 + 659618, { title: 'MES S 등급 기준정보 모듈 선택 시 G3 고아 엔터티 PROCESS' });
ev.init(vibeDir); watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => {} });
const lines = x => (typeof im._priorLines === 'function' ? im._priorLines(x) : []); const prior = x => lines(x).filter(s => /^- 앞선 반영 /.test(s));
const A = prior(me); chk('1 20261209012340_SELF 반영 뒤 = 앞선 반영 줄 1개', A.length === 1 && A[0].includes('20261209012340_SELF: 바뀐 파일 없음'), `${A.length}개 ${A[0] || ''}`);
// 실제로 파일을 바꾼 안(20261209053332_SELF)이 더 있으면 그 파일을 적음. 절대 경로는 저장소 기준으로, 겹친 대상 파일이 앞
mk('20261209053332_SELF', t0 + 15000000, { title: 'MES 팩 G3 고아 엔터티', targets: [E, G3], status: 'applied', appliedMs: t0 + 16244211, result: { applied: true, changed_files: [G3, path.join(root, E)] } });
const B = prior(me); const b = B.find(s => s.includes('20261209053332_SELF')) || '';
chk('2 바뀐 파일을 적고 겹친 대상이 앞', B.length === 2 && b.includes(`바뀐 파일 ${E}, ${G3}`), b);
chk('3 지시문 = 바뀐 파일부터 확인, resolved_by 안내 유지', lines(me).some(s => /바뀐 파일을 먼저 읽어/.test(s)) && lines(me).some(s => /resolved_by 에 그 안 id/.test(s)));
// 결과 JSON 이 없는 안 = 대상 파일로 적음
mk('20261209060000_SELF', t0 + 15100000, { status: 'applied', appliedMs: t0 + 16300000 });
chk('4 결과 기록 없는 안 = 바뀐 파일 미확인과 대상', prior(me).some(s => s.includes('20261209060000_SELF: 바뀐 파일 미확인, 대상 ')));
// 개선안 20261217012016_INC: 앞선 반영이 없어도 같은 파일 대기 안 줄은 붙음. 앞선 반영 줄만 0
{ const x2 = lines(mk('X2', t0 + 17000000, {}));
  chk('5 다른 파일 안, 이 안보다 먼저 반영된 안은 없음(앞선 반영 줄 0, 같은 파일 대기 안 줄은 있음)', lines(mk('X1', t0, { targets: ['tools/Docs/a.py'] })).length === 0 && x2.filter(s => /^- 앞선 반영 /.test(s)).length === 0 && x2.some(s => s.startsWith('- 대기 안 20261209013439_SELF')), x2.join(' / ').slice(0, 300)); }
// 개선안 20261213193322_SELF: 8건 상한은 표시에만 씀. 안 10건의 id, 대상, ms, appliedMs 는 실제 기록 값(시각은 간격을 유지하고 오늘로 옮김)
{ const V = n => `tools/VibeManager/${n}.js`; const UCK = V('orch-usercheck'), FIX = '20261210173840_INC'; const sh = Date.now() - 3600000 - 1797154034704;
  const R9 = [[FIX, 1797061785862, [V('orch-vision'), V('orch-afterwork'), UCK]], ['20261209191635_SELF', 1797064750250, [UCK]], ['20261210174431_INC', 1797067926789, [V('orch-improve'), UCK]], ['20261210165322_INC', 1797070014090, [V('orch-viewlist'), V('orchestra'), UCK]], ['20261210202522_INC', 1797072727057, [UCK, V('orch-improve')]],
    ['20261211183839_INC', 1797074879057, [UCK]], ['20261205142214_INC', 1797076403270, [V('orch-batch'), V('orch-propstate'), UCK, V('orch-improve')]], ['20261210122129_INC', 1797114634158, [UCK]], ['20261210024501_INC', 1797154034704, [V('workbench'), UCK]]];
  const T3 = [V('orch-vision'), V('orch-afterwork'), UCK]; const ms0 = 1797044665007 + sh; for (const [id, ms, targets] of R9) mk(id, ms0 - 1000, { status: 'applied', appliedMs: ms + sh, targets });
  const q = mk('20261212120425_INC', ms0, { title: 'Role 이 꺼져 있으면 정기 컨설팅을 종전대로 돌림(20261210173840_INC 와 같음)', targets: T3 }); const P9 = prior(q); const rest = lines(q).filter(s => /^그 밖의 앞선 반영 /.test(s));
  chk('6b 실제 안 20261212120425_INC = 해결한 안 20261210173840_INC 가 첫 줄', (P9[0] || '').includes(`앞선 반영 ${FIX}: `), P9[0]);
  chk('6c 앞선 반영 줄 8개, 나머지 1건은 그 밖의 줄에 id', P9.length === 8 && rest.length === 1 && rest[0] === '그 밖의 앞선 반영 1건: 20261209191635_SELF', JSON.stringify([P9.length, rest]));
  const q2 = mk('20261212120426_INC', ms0, { title: '번호 없는 제목', targets: T3 }), q3 = mk('20261212120427_INC', ms0, { title: '번호 없는 제목', targets: T3, evidence: '20261209191635_SELF 와 견줌' }); const ord = x => prior(x).map(s => (/앞선 반영 (\S+):/.exec(s) || [])[1]).slice(0, 3).join();
  chk('6d 고르는 순서 = 글에 적힌 안, 겹친 대상 수, 최근 반영', ord(q2) === `${FIX},20261210024501_INC,20261210122129_INC` && ord(q3) === `20261209191635_SELF,${FIX},20261210024501_INC`, `${ord(q2)} / ${ord(q3)}`);
  chk('6e 8건 이하면 그 밖의 줄 없음', prior(me).length > 0 && !lines(me).some(s => /^그 밖의 앞선 반영 /.test(s)));
  for (const [id] of R9) im.save(Object.assign(im.get(id), { status: 'rejected' }));
}
const S = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); const ah = S.slice(S.indexOf('async function approveHeld('));
chk('6 approveHeld 지시문이 priorLines 를 씀', /\.\.\.priorLines\(pr\)/.test(ah.slice(0, ah.indexOf('"changed_files": [""]'))));
// 개선안 20261214183016_SELF: 안 작성 뒤 나온 사용자 지시와 obsolete. 실제 안 20261204213557_SELF, 20261203090808_SELF 의 ms, 대상과 R494 원장 행을 씀. Claude, 게이트만 가짜
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const EXT = 'tools/VibeManager/extension.js', OTH = 'tools/VibeManager/other.js', MS1 = 1796387757196, MS2 = 1796256488271, PJ = id => `.vibe/orch/proposals/${id}.json`;
const R494 = { id: 'R494', at: '2026-12-07 14:28', rule: '설정 항목은 설정 화면 1곳에 모으고 환경설정 메뉴에는 설정 진입 메뉴 1개만 둠', scope: 'tools/VibeManager/extension.js 메뉴 트리, menu-view.js, vm-settings-panel.js, vm-settings-env.js, JARVIS, 사이드바 메뉴', status: 'active' };
const rules = items => W('tools/VibeManager/user_rules.json', JSON.stringify({ about: '', items }));
const ruleRow = x => (typeof im._ruleLines === 'function' ? im._ruleLines(x) : []).filter(s => /^- R\d+, /.test(s));
const AUTO = 'VMO 자동(게이트 통과 조건)'; const sc = require(path.join(dir, 'orch-selfcheck'));
(async () => {
  W('.gitignore', '.vibe/\n'); W(EXT, 'module.exports = 1;\n'); W(OTH, 'module.exports = 1;\n'); W('tools/VibeManager/CHANGELOG.md', '## 종전 절\n');
  require('child_process').execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
  sc.gate = async () => ({ ok: true, text: '가짜 게이트 통과', detail: [] }); sc.preflight = () => ({ ok: true }); sc.syncInstalled = () => ({ copied: [], fail: [] });
  const old = { id: 'R407', at: '2026-12-04 18:09', rule: '먼저 나온 지시', scope: EXT, status: 'active' };
  rules([old, R494, Object.assign({}, R494, { id: 'R901', status: 'done' }), Object.assign({}, R494, { id: 'R902', scope: 'tools/VibeManager/menu-view.js, my-extension.js, extension.json' })]);
  const T1 = [EXT, 'tools/VibeManager/test/t_chain_abort.js']; const ex = (id, o) => mk(id, MS1, Object.assign({ title: `스킬 표 ${id}`, targets: T1, before_after: 'x', self: true }, o));
  const one = ruleRow(ex('20261204213557_SELF')); chk('7 안 작성 뒤 지시 R494 가 지시문 줄에 있음', one.some(s => s === `- R494, 2026-12-07 14:28, ${R494.rule}`), one.join(' / '));
  const many = Array.from({ length: 45 }, (_, i) => Object.assign({}, R494, { id: `R${600 + i}`, at: `2026-12-08 10:${String(i).padStart(2, '0')}` }));
  const before = one.join(); rules([...many, R494]); const cut = im._ruleLines ? im._ruleLines(im.get('20261204213557_SELF')) : []; const cutOk = cut.filter(s => /^- R/.test(s)).length === 40 && cut.some(s => /뺀 지시 6건/.test(s)) && !cut.some(s => /^- R494/.test(s));
  fs.writeFileSync(path.join(root, 'tools/VibeManager/user_rules.json'), '{깨짐'); const broken = im._laterRules ? im._laterRules(im.get('20261204213557_SELF')) : null; rules([old, R494]);
  chk('8 먼저 나온 지시, 끝난 지시, 다른 파일 지시는 줄 없음(40건 넘으면 최근 40건과 뺀 건수, 원장을 못 읽으면 빈 목록)', one.length === 1 && !/R407|R901|R902/.test(before) && cutOk && Array.isArray(broken) && !broken.length, JSON.stringify([one.length, cutOk, broken]));
  // 가짜 반영: 안 id 별 결과(res)와 편집(edit). 실행 기록은 실제 형식(stream-json)으로 남김
  const plan = {}; const runs = []; const prompts = {};
  agent.runClaude = async prompt => { const id = /"id": "([^"]+)"/.exec(prompt.slice(prompt.indexOf('[개선안]')))[1]; runs.push(id); prompts[id] = prompt; const q = plan[id]; const log = `.vibe/logs/${id}_${runs.length}.log`;
    if (q.edit) W(q.edit, 'module.exports = 2;\n');
    W(log, `${JSON.stringify({ type: 'assistant', message: { content: q.edit ? [{ type: 'tool_use', id: 'u1', name: 'Write', input: { file_path: path.join(root, q.edit) } }] : [] } })}\n`);
    return { ok: true, code: 0, ms: 5, costUsd: 0, log, text: '```json\n' + JSON.stringify(Object.assign({ applied: false, already_applied: false, verified: false, changed_files: [], verify_result: 'ok', note: '반려 권장' }, q.res)) + '\n```' }; };
  const obs = ref => ({ res: { obsolete: { ref, why: 'extension.js:725 가 설정 1개만 보여 줌' } } }); const st = id => im.get(id); const his = id => JSON.stringify(st(id).history); const cnt = id => runs.filter(x => x === id).length;
  const dec = () => { try { return fs.readFileSync(path.join(vibeDir, 'orch', 'auto_decisions.md'), 'utf8'); } catch { return ''; } };
  const A1 = '20261204213557_SELF', G1 = '20261204213600_SELF'; plan[A1] = obs('R494'); plan[G1] = { edit: OTH, res: { applied: true, verified: true, changed_files: [OTH] } };
  mk(G1, MS1, { title: '다른 파일 고침', targets: [OTH], before_after: 'x', self: true });
  await im.approveWave([A1, G1], AUTO);
  chk('9 병렬 묶음에서도 편집 0건 + R494 = 반려, 1건씩 다시 없음, 결정 기록 1줄, 같은 묶음 안은 반영', st(A1).status === 'rejected' && !/1건씩 다시|합격하지 못함/.test(his(A1)) && cnt(A1) === 1 && dec().split('\n').filter(l => l.includes(`${A1} 반려: `) && l.includes('R494')).length === 1 && st(G1).status === 'applied' && /- R494, /.test(prompts[A1]) && /"obsolete": null/.test(prompts[A1]), JSON.stringify([st(A1).status, st(G1).status, his(A1).slice(-300)]));
  const DT = '20261202132921_SELF', A2 = '20261203090808_SELF'; mk(DT, MS2 - 1000, { status: 'applied', appliedMs: MS2 + 1645000, targets: [OTH] }); mk(A2, MS2, { title: '감지기 개선안 대체 처리', targets: [PJ(DT)], before_after: 'x', self: true });
  plan[A2] = obs(DT); await im.approve(A2, AUTO);
  chk('10 대상 개선안이 안 작성 뒤 이미 반영됨 = 반려', st(A2).status === 'rejected' && dec().includes(`${A2} 반려: `), JSON.stringify([st(A2).status, his(A2).slice(-300)]));
  const legacy = id => st(id).status === 'apply-failed' && !dec().includes(id); const go = async (id, q, by, o) => { ex(id, o); plan[id] = q; await im.approve(id, by || AUTO); return id; };
  const b1 = await go('20261204213701_SELF', obs('R407')), b2 = await go('20261204213702_SELF', obs('R999')), b3 = await go('20261204213703_SELF', obs(DT)), b4 = await go('20261204213704_SELF', { res: {} });
  chk('11 목록에 없는 지시 번호, 대상이 아닌 개선안 id, obsolete 없음 = 종전 경로', [b1, b2, b3, b4].every(legacy), JSON.stringify([b1, b2, b3, b4].map(i => st(i).status)));
  const c1 = await go('20261204213705_SELF', Object.assign(obs('R494'), { edit: EXT }));
  chk('12 AI 편집 1건 있음 = 종전 경로, 편집은 되돌림', legacy(c1) && fs.readFileSync(path.join(root, EXT), 'utf8') === 'module.exports = 1;\n', st(c1).status);
  const d1 = await go('20261204213706_SELF', obs('R494'), '사용자', { approvedWait: { by: '사용자', ms: Date.parse('2026-12-08T09:00') } }), d2 = await go('20261204213707_SELF', obs('R494'), '사용자', { approvedWait: { by: '사용자', ms: Date.parse('2026-12-05T09:00') } });
  chk('13 사람이 지시 뒤에 승인한 안 = 자동 반려 안 함(지시 앞에 승인한 안은 반려)', legacy(d1) && st(d2).status === 'rejected', JSON.stringify([st(d1).status, st(d2).status]));
})().catch(e => chk('예외 없음', false, e.stack)).then(() => {
try { agent.dispose && agent.dispose(); watch.dispose && watch.dispose(); im.dispose && im.dispose(); } catch { /* 정리 실패는 판정과 무관 */ }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
});
