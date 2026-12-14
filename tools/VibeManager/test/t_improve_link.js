// 점검, 보완 연결 시험. 2026-12-10 사용자 지시 '한군데에서 보완하면 다른 곳에서는 보완할 필요가 없음'
//   ① 같은 대상 파일 + 비슷한 제목 = 새 안 대신 열린 안에 붙임 ② 먼저 반영된 같은 파일 안 목록(laterOnSame) ③ resolved_by = 대체 처리 ④ 사건 해결 때 같은 문제 사건 함께 닫음
//   사용: node test/t_improve_link.js <VibeManager 폴더>. 실제 Claude 호출 없음
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'imlink-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentEnabled: false } }));
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
ev.init(vibeDir); watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => {} });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
// 실제 열린 안 모양(같은 파일 orch-selfcheck.js 에 39건이 몰린 12-10 16:31 측정)
const a = im.add({ title: '자가진단 S2 시험 실패 반복 원인 보완', evidence: 'e1', targets: ['tools/VibeManager/orch-selfcheck.js', 'tools/VibeManager/test/t_x.js'] }, 'selfcheck');
chk('1 첫 안 등록', a && a.id && !a.dup, JSON.stringify(a).slice(0, 80));
const b = im.add({ title: '자가진단 S2 시험 실패 반복 원인 보완 필요', evidence: 'e2', targets: ['tools/VibeManager/orch-selfcheck.js'] }, 'role:consultant');
chk('2 같은 파일 + 비슷한 제목 = 새 안 없이 붙임', b && b.dup === a.id && b.similar >= 0.8, JSON.stringify(b));
chk('3 붙인 안 이력에 출처', JSON.stringify(im.get(a.id)).includes('role:consultant'));
const c = im.add({ title: '자가진단 S2 시험 실패 반복 보완', evidence: 'e3', targets: ['tools/VibeManager/orch-batch.js'] }, 'x');
chk('4 다른 파일이면 새 안', c && c.id && !c.dup);
const d = im.add({ title: '메모리 경고 기준 낮춤', evidence: 'e4', targets: ['tools/VibeManager/orch-selfcheck.js'] }, 'x');
chk('5 같은 파일이라도 제목이 다르면 새 안', d && d.id && !d.dup);
const e = im.add({ title: '자가진단 S2 실패 반복 보완 시험', evidence: 'e5', targets: ['tools/VibeManager/test/t_x.js'] }, 'x');
chk('6 시험 파일만 겹치면 붙이지 않음', e && e.id && !e.dup);
const f = im.add({ title: '자가진단 S2 시험 실패 반복 원인 보완 필요', evidence: 'e6', targets: ['tools/VibeManager/orch-selfcheck.js'] }, 'selfcheck');
chk('6b 같은 등록 호출에서 함께 나눈 같은 출처 안은 붙이지 않음', f && f.id && !f.dup);
chk('6c 숫자 1자 차이 = 다른 제목', im.titleSim('a.js 차례 시험 1', 'a.js 차례 시험 2') < 0.8);
// ② 먼저 반영된 같은 파일 안
const pa = im.get(a.id); const ap = Object.assign({}, im.get(d.id), { status: 'applied', appliedMs: Date.now() + 1000 }); im.save ? im.save(ap) : fs.writeFileSync(path.join(vibeDir, 'orch', 'proposals', ap.id + '.json'), JSON.stringify(ap));
const L = im.laterOnSame(pa); chk('7 laterOnSame = 뒤에 반영된 같은 파일 안', L.length === 1 && L[0].id === d.id, L.map(x => x.id).join(','));
chk('8 다른 파일 안에는 안 나옴', im.laterOnSame(im.get(c.id)).length === 0);
chk('9b 숫자만 다른 제목 = 다른 안', im.titleSim('목적 점검 D2 개선', '목적 점검 D3 개선') < 0.8);
chk('9 titleSim 같은 제목 1', im.titleSim('가 나다 라마', '가 나다 라마') === 1);
// ③ ④ 원문 확인
const S = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); const G = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
chk('10 반영 지시문에 먼저 반영된 안 목록과 resolved_by', /laterOnSame\(pr\)/.test(S) && /resolved_by 에 그 안 id/.test(S));
chk('11 resolved_by = 목록에 있는 id, 바뀐 파일 0 일 때만 대체', /rbOk = rb && laterOnSame\(pr\)\.some/.test(S) && /rbOk && !files\.length/.test(S) && /cur\.status = 'superseded'; cur\.supersededBy = rb/.test(S));
chk('12 사건 해결 뒤 같은 문제 사건 닫음', /if \(status === 'resolved'\) \{ try \{ sameIssueDone\(inc\)/.test(G) && /key\(x\) !== k/.test(G) && /j\.manual/.test(G));
chk('13 sameIssueDone 대기열 비면 0', agent.sameIssueDone({ id: 'x', rule: 'R1', title: 't' }) === 0);
// 개선안 20261211160454_SELF: 다른 시각에 올라온 같은 출처 안 비교, 제목 '<id> 와 같음', 해결됨 + 시험만 바꾼 반영 = 대체
const tick = () => new Promise(r => setImmediate(r)); const cp = require('child_process');
(async () => {
  await tick(); const par = '20261211000001_SELF'; const fu = (t, f) => im.add({ title: t, evidence: 'e', targets: [f || 'tools/VibeManager/pack-all.js'], selfKey: 'FU|' + par, check: 'FU' }, 'self');
  // 실제 겹친 안 20261205015535_SELF, 20261205052131_SELF 제목
  const g1 = fu('selftest_all.js 축 팩 이름 검사가 NSCM 팩 이름만 허용'); await tick(); const g2 = fu('selftest_all.js 팩 이름 검사가 NSCM 팩 이름만 허용');
  chk('14 같은 부모 후속 안 2건이 다른 시각에 등록되면 두 번째는 첫 안에 붙음', g1.id && g2.dup === g1.id && !g2.id, JSON.stringify([g1, g2]));
  await tick(); const i1 = im.add({ title: '반영을 되돌릴 때 손대지 않은 파일은 그대로 둠', evidence: 'e', targets: ['tools/VibeManager/undo-x.js'], sig: 's1' }, 'incident'); await tick(); const i2 = im.add({ title: '반영을 되돌릴 때 손대지 않은 파일은 그대로 둠', evidence: 'e', targets: ['tools/VibeManager/undo-x.js'], sig: 's2 둘째' }, 'incident');
  chk('14b 같은 출처 사건 안도 다른 시각이면 붙음', i1.id && i2.dup === i1.id, JSON.stringify([i1, i2]));
  await tick(); const s1 = im.add({ title: 'CPU 비교 기록을 1초끼리 짝지음(' + i1.id + ' 와 같음)', evidence: 'e', targets: ['tools/VibeManager/other.js'] }, 'incident');
  chk("15 제목에 '<열린 안 id> 와 같음' = 대상, 제목 겹침과 상관없이 그 안에 붙음", s1.dup === i1.id && !s1.id, JSON.stringify(s1));
  const s2 = im.add({ title: '없는 안을 가리킴(20200101000000_SELF 와 같음)', evidence: 'e', targets: ['tools/VibeManager/other2.js'] }, 'incident'); chk('15b 가리킨 안이 열려 있지 않으면 새 안', !!s2.id);
  await tick(); const p1 = im.add({ title: '부모 안 제목 하나 둘 셋', evidence: 'e', targets: ['tools/VibeManager/par.js'] }, 'self'); await tick(); const p2 = im.add({ title: '부모 안 제목 하나 둘 셋', evidence: 'e', targets: ['tools/VibeManager/par.js'], sig: '후속 서명', selfKey: 'FU|' + p1.id }, 'self');
  chk('16 후속 안은 자기 부모 안에 붙지 않음', !!p2.id && !p2.dup, JSON.stringify(p2));
  await tick(); const q1 = im.add({ title: '개념 글 길게 하나 둘 셋 넷 · 단계 1', evidence: 'e', targets: ['tools/VibeManager/pl.js'], selfKey: 'L4plan|x|1', sig: 'l4plan a step b' }, 'self'); await tick(); const q2 = im.add({ title: '개념 글 길게 하나 둘 셋 넷 · 단계 2', evidence: 'e', targets: ['tools/VibeManager/pl.js'], selfKey: 'L4plan|x|2', sig: 'l4plan a step c' }, 'self');
  chk('16b L4 단계 하위 안끼리는 붙지 않음', !!q1.id && !!q2.id, JSON.stringify([q1, q2]));
  // 반영 경로: Claude, 게이트만 가짜
  W('.gitignore', '.vibe/\n'); W('tools/VibeManager/fin.js', '// 설명\nmodule.exports = 1;\n'); W('tools/VibeManager/test/t_fin.js', '// 1\n'); W('tools/VibeManager/CHANGELOG.md', '## 종전 절\n');
  cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
  const sc = require(path.join(dir, 'orch-selfcheck')); const keep = { gate: sc.gate, pre: sc.preflight, sync: sc.syncInstalled, run: agent.runClaude };
  sc.gate = async () => ({ ok: true, text: '가짜 게이트 통과', detail: [] }); sc.preflight = () => ({ ok: true }); sc.syncInstalled = () => ({ copied: [], fail: [] });
  const F = 'tools/VibeManager/fin.js', TF = 'tools/VibeManager/test/t_fin.js';
  const go = async (n, edits, res) => {
    const word = ['가나', '다라', '마바', '사아', '자차'][n]; const a1 = im.add({ title: word + ' 대상 안', evidence: 'e', targets: [F, TF], before_after: 'x' }, 'self'); await tick();
    const done = im.add({ title: word.split('').reverse().join('') + ' 먼저 끝난 일', evidence: 'e', targets: [F] }, 'incident'); const dn = im.get(done.id); dn.status = 'applied'; dn.appliedMs = Date.now() + 1000; im.save(dn); await tick();
    agent.runClaude = async () => { for (const [f, s] of Object.entries(edits)) W(f, s); return { ok: true, code: 0, ms: 5, costUsd: 0, log: '', text: '```json\n' + JSON.stringify(Object.assign({ verified: true, changed_files: Object.keys(edits), verify_result: 'ok', note: '' }, res, res.resolved_by ? { resolved_by: done.id } : {})) + '\n```' }; };
    const r = await im.approve(a1.id, '시험'); return { r, p: im.get(a1.id), by: done.id };
  };
  const rec = id => fs.readFileSync(path.join(vibeDir, 'orch', 'history', 'cl_records.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(x => x.id === id).pop() || {}; const show = x => JSON.stringify([x.r, x.p.status, x.p.supersededBy, x.p.history.slice(-2).map(h => h.what)]).slice(0, 500);
  const r1 = await go(0, { [TF]: '// 2\n' }, { applied: true, resolved_by: 1 });
  chk('17 resolved_by + 바뀐 파일이 test/ 뿐 = superseded, 시험 변경은 남고 기록', r1.p.status === 'superseded' && r1.p.supersededBy === r1.by && fs.readFileSync(path.join(root, TF), 'utf8') === '// 2\n' && r1.p.history.some(h => /시험, 주석 변경 1개 파일만 남기고 대체 처리: .*t_fin\.js/.test(h.what)), show(r1));
  chk('17b 그 절의 기록 종류 = dup', rec(r1.p.id).kind === 'dup', JSON.stringify(rec(r1.p.id)));
  const r2 = await go(1, { [F]: '// 설명 고침\n// 한 줄 더\nmodule.exports = 1;\n' }, { applied: false, resolved_by: 1 });
  chk('18 주석 줄만 바꾼 반영(applied false) = superseded, 되돌리지 않음', r2.p.status === 'superseded' && /설명 고침/.test(fs.readFileSync(path.join(root, F), 'utf8')), show(r2));
  const r3 = await go(2, { [F]: '// 설명 고침\nmodule.exports = 2;\n' }, { applied: true, resolved_by: 1 });
  chk('19 코드가 바뀌었으면 종전대로 applied', r3.p.status === 'applied' && !r3.p.supersededBy, show(r3));
  const r4 = await go(3, { [TF]: '// 3\n' }, { applied: true });
  chk('20 resolved_by 없이 시험만 바꾼 반영 = applied, 절 종류 defect', r4.p.status === 'applied' && rec(r4.p.id).kind !== 'dup', show(r4));
  const r5 = await go(4, { [TF]: '// 4\n' }, { applied: true, verified: false, resolved_by: 1 });
  chk('21 검증 실패면 resolved_by 가 있어도 대체하지 않음', r5.p.status !== 'superseded' && r5.p.status !== 'applied', show(r5));
  Object.assign(sc, { gate: keep.gate, preflight: keep.pre, syncInstalled: keep.sync }); agent.runClaude = keep.run;
})().catch(e => chk('예외 없음', false, e.stack)).then(() => {
try { agent.dispose && agent.dispose(); watch.dispose && watch.dispose(); im.dispose && im.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
});
