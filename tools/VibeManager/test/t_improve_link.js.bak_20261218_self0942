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
chk('11 resolved_by = 목록에 있는 id, 대상 변경 0, 대상 밖은 실행 기록 읽음 + AI 편집 0 일 때만 대체', /rbOk = rb && laterOnSame\(pr\)\.some/.test(S) && /rbOk && files && !rbHit\.length && \(!files\.length \|\| set\.info\.ok && !set\.aiNew\.length/.test(S) && /cur\.status = 'superseded'; cur\.supersededBy = rb/.test(S));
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
  // 개선안 20261213193322_SELF: 판정은 앞선 반영 전체로 함. 실패 묶음 applyfail|orch-vision.js 2건의 실제 id, resolved_by, 대상 밖 CSV 2개. 해결한 안은 9건 중 가장 먼저 반영됨
  { const TV = ['orch-vision', 'orch-afterwork', 'orch-usercheck'].map(n => `tools/VibeManager/${n}.js`), FIX = '20261210173840_INC', now = Date.now(); for (const t of TV) W(t, 'module.exports = 1;\n');
    const pv = (id, ms, targets, o) => im.save(Object.assign({ id, at: '', ms, source: 'incident', status: 'pending', sig: id, title: id, evidence: 'e', targets, before_after: 'x', verify: '', history: [] }, o));
    const CS = ['20261211155040_INC', '20261210202703_INC']; for (const id of CS) pv(id, now - 7200000, TV, { title: `Role 이 멈춰 있으면 정기 컨설팅을 종전대로 돌림 ${id}` });
    const PR = [FIX]; for (let i = 0; i < 8; i++) PR.push(`2026121099980${i}_INC`); PR.forEach((id, i) => pv(id, now - 9000000, i ? [TV[2]] : TV, { status: 'applied', appliedMs: now - 3600000 + i * 1000 }));
    const OLD = '20261210999810_INC', FAR = '20261210999811_INC'; pv(OLD, now - 9000000, TV, { status: 'applied', appliedMs: now - 7300000 }); pv(FAR, now - 9000000, ['tools/VibeManager/zz-far.js'], { status: 'applied', appliedMs: now - 1000 });
    const ids = im.laterOnSame(im.get(CS[0])).map(x => x.id); chk('21b 앞선 반영 9건이면 가장 이른 안도 laterOnSame 에 있음', ids.length === 9 && ids[8] === FIX, ids.join());
    chk('21c 이 안 등록 전에 반영된 안은 없음', !ids.includes(OLD)); chk('21d 다른 파일 안은 없음', !ids.includes(FAR));
    const CSV = ['Doc/_doc_style/orch-usercheck.js.style.csv', 'Doc/_doc_style/orch-vision.js.style.csv']; const LOG21 = '.vibe/logs/t_link_21e.log'; W(LOG21, '{"type":"system"}\n'); // 개선안 20261212144520_INC: 대상 밖 변경 대체는 실행 기록을 읽은 때만
    for (const id of CS) {
      agent.runClaude = async () => { for (const f of CSV) W(f, `${id}\n`); return { ok: true, code: 0, ms: 5, costUsd: 0, log: LOG21, text: '```json\n' + JSON.stringify({ applied: false, already_applied: false, verified: true, resolved_by: FIX, changed_files: [], verify_result: 'ok', note: `${FIX} 로 해결됨` }) + '\n```' }; };
      const r = await im.approve(id, '시험'); const q = im.get(id); const last = q.history.slice(-1)[0].what;
      chk(`21e ${id}: resolved_by 가 9번째 앞선 반영, 대상 밖 CSV 2개 = superseded`, r.status === 'superseded' && q.supersededBy === FIX && /다른 파일 2개/.test(last) && CSV.every(f => fs.readFileSync(path.join(root, f), 'utf8') === `${id}\n`), JSON.stringify([q.status, q.supersededBy, last]));
    }
    for (const id of [...PR, OLD, FAR]) im.save(Object.assign(im.get(id), { status: 'rejected' })); }
  // 개선안 20261212144520_INC: 사건 20261212_144213_R12_ALL 사례(대상 밖 Doc/_doc_style/orch-selfcheck.js.style.csv 1개). 대상 밖 다른 작업 변경만 = 대체, 대상 변경, 대상 밖 AI 편집, 실행 기록 못 읽음 = 대체 안 함
  { const LOG0 = '.vibe/logs/t_link_noedit.log'; W(LOG0, '{"type":"system"}\n'); const OUT = 'Doc/_doc_style/orch-selfcheck.js.style.csv';
    const LOGAI = '.vibe/logs/t_link_aiedit.log'; W(LOGAI, JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'u1', name: 'Write', input: { file_path: path.join(root, OUT), content: 'x' } }] } }) + '\n');
    const go2 = async (word, edits, logRel) => {
      const a1 = im.add({ title: word + ' 대상 안 다른 작업', evidence: 'e', targets: [F, TF], before_after: 'x' }, 'self'); await tick();
      const done = im.add({ title: word + ' 먼저 반영된 해결 안', evidence: 'e', targets: [F] }, 'incident'); const dn = im.get(done.id); dn.status = 'applied'; dn.appliedMs = Date.now() + 1000; im.save(dn); await tick();
      agent.runClaude = async () => { for (const [f, s] of Object.entries(edits)) W(f, s); return { ok: true, code: 0, ms: 5, costUsd: 0, log: logRel, text: '```json\n' + JSON.stringify({ applied: false, already_applied: false, verified: true, resolved_by: done.id, changed_files: [], verify_result: 'ok', note: `${done.id} 로 해결됨` }) + '\n```' }; };
      const r = await im.approve(a1.id, '시험'); return { r, p: im.get(a1.id), by: done.id };
    };
    const k1 = await go2('하늘', { [OUT]: 'a\n' }, LOG0); const l1 = k1.p.history.slice(-1)[0].what;
    chk('21f 대상 밖 다른 작업 변경 1개, 실행 기록 읽음, AI 편집 0 = superseded, 이력에 파일 이름', k1.p.status === 'superseded' && k1.p.supersededBy === k1.by && l1.includes(OUT) && fs.readFileSync(path.join(root, OUT), 'utf8') === 'a\n', show(k1));
    const k2 = await go2('바다', { [F]: '// 설명\nmodule.exports = 7;\n' }, LOG0);
    chk('21g 대상 파일이 바뀜 = 대체 안 함', k2.p.status !== 'superseded', show(k2));
    const k3 = await go2('구름', { [OUT]: 'b\n' }, LOGAI);
    chk('21h 대상 밖 AI 편집 있음 = 대체 안 함', k3.p.status !== 'superseded', show(k3));
    const k4 = await go2('바람', { [OUT]: 'c\n' }, '');
    chk('21i 실행 기록 못 읽음 + 대상 밖 변경 = 대체 안 함', k4.p.status !== 'superseded', show(k4)); }
  Object.assign(sc, { gate: keep.gate, preflight: keep.pre, syncInstalled: keep.sync }); agent.runClaude = keep.run;
  // 개선안 20261212213341_SELF: 바꿀 내용 없이 열린 안을 기다리라고만 적은 안은 등록하지 않고 그 안에 근거와 사건을 붙임. 제목, 본문, 대상 = 실제 안 3건 원문(대상의 시험 파일은 비교에 쓰지 않아 1개만 둠)
  const IMP = 'tools/VibeManager/orch-improve.js', SC = 'tools/VibeManager/orch-selfcheck.js', TL = 'tools/VibeManager/test/t_improve_link.js'; const A = '20261209162457_SELF', B = '20261210164625_INC';
  const put = (id, title, tg) => im.save({ id, at: '', ms: Date.now(), source: id.split('_')[1] === 'SELF' ? 'self' : 'incident', status: 'pending', sig: 'wait ' + id, title, evidence: 'e', targets: [tg, TL], before_after: 'x', history: [] });
  put(A, '반영 전 게이트 호출에 안 id 넘김', IMP); put(B, '시험 도중 파일 변경 때 회차 멈춤', SC);
  const cnt = () => fs.readdirSync(path.join(vibeDir, 'orch', 'proposals')).filter(x => x.endsWith('.json')).length; const hist = id => im.get(id).history;
  const real = [
    { title: 'U49 반영 전 게이트 305초, 안 id 없음 = 대기 안 2건과 같은 원인', targets: [IMP, SC, TL], evidence: '근거 하나', before_after: '대기 안 20261209162457_SELF(반영 전 게이트에 안 id 넘김)와 20261210164625_INC(시험 도중 파일 변경 시 그 회차를 멈추고 조용해진 뒤 다시 잼)를 반영하면 이번 사건의 두 원인이 없어짐. 새 변경 없음' },
    { title: 'U49 반영 전 게이트 351초, 안 id 없음 = 대기 안 20261210173950_INC 와 같은 원인', targets: [IMP, SC, TL], evidence: '근거 둘', before_after: '새 변경 없음. 20261209162457_SELF(반영 전, 반영 뒤 게이트 호출에 propId 넘김)와 20261210164625_INC(시험 도중 파일 변경 시 회차를 멈추고 조용해진 뒤 다시 잼)를 반영하면 이 사건의 두 원인이 없어짐' },
    { title: '반영 게이트 시험 도중 VM 파일이 바뀌면 그 회차를 바로 멈추고 파일이 조용해진 뒤 다시 잼(기존 안과 같음)', targets: [SC, TL], evidence: '근거 셋', before_after: '대기 안 20261210164625_INC 를 반영하면 됨. 새 변경 없음' }];
  const n0 = cnt(); const inc = watch.raise('R12', { title: '게이트 오래 걸림', key: 'gate-wait' }); const w = []; const h = [];
  for (const o of real) { await tick(); w.push(im.add(Object.assign({}, o, w.length ? {} : { incident: inc.id }), 'incident')); h.push([hist(A).length, hist(B).length]); }
  chk('22 열린 안을 기다리라고만 적은 실제 안 3건 = 새 안 0건, waitOnly', cnt() === n0 && w.every(x => x.waitOnly === true && !x.id && x.status === 'pending') && w.map(x => x.dup).join() === [A, A, B].join(), JSON.stringify([cnt() - n0, w]));
  chk('23 조건에 맞는 열린 안마다 이력에 제목, 근거, 사건 id 1줄', JSON.stringify(h) === '[[1,1],[2,2],[2,3]]' && [A, B].every(id => hist(id)[0].what.includes(real[0].title) && hist(id)[0].what.includes('근거 하나') && hist(id)[0].what.includes(inc.id)), JSON.stringify(h));
  const hd = (watch.get(inc.id) || {}).handler || {}; chk('24 사건 담당 = 반환 dup', !!w[0].dup && hd.ref === w[0].dup && hd.by === 'autoapply', JSON.stringify(hd));
  await tick(); const ne = im.add({ title: '안내 글에 안 번호를 적은 실제 변경', targets: [SC], evidence: 'e', before_after: '전: 안 번호 없음. 후: 안 번호를 적음. 새 변경 없음. ' + B + ' 와 다른 줄임' }, 'incident');
  const ne2 = im.add({ title: '문구 표시 바꾸기', targets: [SC], evidence: 'e', before_after: B + ' 반영 뒤 화면에 새 변경 없음 문구를 보임' }, 'incident');
  chk("25 본문에 '전:', '후:' 가 있거나 '새 변경 없음'이 독립된 문장이 아니면 새 안 등록", !!ne.id && !ne.dup && !!ne2.id && !ne2.dup, JSON.stringify([ne, ne2]));
  await tick(); const no = im.add({ title: '겹치지 않는 대상', targets: ['tools/VibeManager/zz-none.js', TL], evidence: 'e', before_after: real[2].before_after }, 'incident');
  chk('26 시험 파일만 겹치면 새 안 등록', !!no.id && !no.dup, JSON.stringify(no));
  for (const id of [A, B]) { const x = im.get(id); x.status = 'applied'; x.appliedMs = Date.now(); im.save(x); }
  await tick(); const dn = im.add(Object.assign({}, real[0], { sig: '반영된 안만 가리킴' }), 'incident');
  chk('27 가리킨 안이 이미 반영됐으면 새 안 등록', !!dn.id && !dn.dup, JSON.stringify(dn));
  // 개선안 20261212215619_SELF: 같은 안 표시(dupOf, '<id> 와 같음'). 제목, 본문, 대상 = 실제 안 원문
  const UC = 'tools/VibeManager/orch-usercheck.js', O1 = '20261210202522_INC', A2 = '20261210164626_INC'; const setSt = (id, st, ms) => { const x = im.get(id); x.status = st; if (ms) x.appliedMs = ms; im.save(x); }; const mod = (id, o) => im.save(Object.assign(im.get(id), o));
  put(O1, '반영 실패 원인 판정이 VMO 복원 꼬리 글을 대상 어긋남으로 읽고, 할 일 없던 안(바뀐 파일 0건, resolved_by)을 실패로 셈', UC); mod(O1, { source: 'self' }); put(A2, '시험 도중 바뀐 파일 다루기', SC);
  const D1 = { title: '반영 실패 원인 판정에서 VMO 복원 꼬리 글 제외(대기 안과 같음)', evidence: '근거 1848', targets: [UC, IMP, TL], before_after: O1 + ' 의 before_after 와 같음', dupOf: O1 };
  const reg = r => !!r.id && !r.dup; const m0 = cnt(); await tick();
  const inc2 = watch.raise('R12', { title: '같은 안 표시', key: 'declared-dup' }); const d1 = im.add(Object.assign({}, D1, { incident: inc2.id }), 'self');
  chk('28 ① 실제 20261211184853_SELF 입력(dupOf, 출처 같음) = 새 안 0건, declared, 원래 안 이력 1줄, 사건 담당', cnt() === m0 && d1.dup === O1 && d1.declared === true && hist(O1).length === 1 && hist(O1)[0].what.includes(D1.title) && hist(O1)[0].what.includes('근거 1848') && /출처 self/.test(hist(O1)[0].what) && ((watch.get(inc2.id) || {}).handler || {}).ref === O1, JSON.stringify([d1, hist(O1)]));
  const d1b = im.add(Object.assign({}, D1, { dupOf: undefined, sig: '글만 있음' }), 'self'); chk("28b dupOf 없이 before_after 전체가 '<id> 의 before_after 와 같음' = 붙음", d1b.dup === O1 && d1b.declared === true && cnt() === m0, JSON.stringify(d1b));
  const R2 = { title: real[2].title, targets: [SC, TL], evidence: '근거 2032', before_after: '대기 안 ' + A2 + ' 를 반영하면 됨. 새 변경 없음' };
  const d2 = im.add(Object.assign({}, R2, { sig: '둘' }), 'incident'); chk('29 ② 실제 20261210203209_INC 입력(dupOf 없음, before_after 글) = 새 안 0건', d2.dup === A2 && !d2.id && cnt() === m0 && hist(A2).length === 1, JSON.stringify(d2));
  setSt(A2, 'apply-failed'); const d2b = im.add(Object.assign({}, R2, { sig: '둘 실패' }), 'incident'); chk('29b 원래 안이 반영 실패 상태여도 붙음', d2b.dup === A2 && d2b.declared === true && cnt() === m0, JSON.stringify(d2b));
  const rv = im.add({ title: '고친 안 새 제목', evidence: 'e', targets: [SC], before_after: 'x', dupOf: A2, sig: '고친 안#r1' }, 'self'); chk('29c 고친 안(#r1)은 자기가 고치는 반영 실패 안에 붙지 않음', reg(rv), JSON.stringify(rv)); setSt(A2, 'pending');
  const tt = im.add({ title: '전혀 다른 글(' + A2 + ' 과 같음)', evidence: 'e', targets: [SC], before_after: '전: 가. 후: 나.' }, 'incident'); chk("29d 제목 끝 괄호 '(<id> 과 같음)' = 붙음", tt.dup === A2 && tt.declared === true, JSON.stringify(tt));
  const S0 = '20261210999901_INC'; put(S0, '대체된 안', SC); mod(S0, { status: 'superseded', supersededBy: A2 });
  const ch = im.add({ title: '대체된 안을 가리킴', evidence: 'e', targets: [SC], before_after: 'x', dupOf: S0 }, 'incident'); chk('29e 대체된 안이면 supersededBy 를 따라감', ch.dup === A2 && ch.declared === true, JSON.stringify(ch));
  setSt(O1, 'applied', Date.now() - 5000); const d3 = im.add(Object.assign({}, D1, { sig: '셋' }), 'self'); chk('30 ③ dupOf 대상이 applied = 등록하고 pr.dupOf 저장', reg(d3) && im.get(d3.id).dupOf === O1, JSON.stringify(d3));
  setSt(O1, 'pending'); await tick(); const d4 = im.add({ title: '넷째 서로 무관', evidence: 'e', targets: ['tools/VibeManager/zz-four.js', TL], before_after: 'x', dupOf: O1 }, 'self'); chk('31 ④ 시험 아닌 대상이 안 겹침 = 등록', reg(d4), JSON.stringify(d4));
  const d5 = im.add({ title: '다섯째 없는 번호', evidence: 'e', targets: [UC], before_after: 'x', dupOf: '20200101000000_SELF' }, 'self'); chk('32 ⑤ 없는 id = 등록', reg(d5), JSON.stringify(d5));
  const d6 = im.add({ title: '여섯째 덧붙인 변경', evidence: 'e', targets: [UC], before_after: O1 + ' 와 같음: 기록 줄에 원인 칸을 더함' }, 'self'); chk("33 ⑥ '<id> 와 같음: <추가 변경>' = 등록", reg(d6), JSON.stringify(d6));
  const d7 = im.add({ title: '일곱째 다시 올림(' + O1 + ' 와 같음)', evidence: 'e', targets: [UC], before_after: 'x', dupOf: O1, check: 'BQ', selfKey: 'BQ|x' }, 'self'); chk('34 ⑦ check BQ = 등록', reg(d7), JSON.stringify(d7));
  const fp = im.add({ title: '여덟째 후속', evidence: 'e', targets: [UC], before_after: 'x', dupOf: O1, check: 'FU', selfKey: 'FU|' + O1 }, 'self'); chk('34b 후속 안이 부모를 가리킴 = 등록', reg(fp), JSON.stringify(fp));
  // ⑧ 이미 등록된 같은 안의 반영
  let calls = 0, gates = 0; sc.preflight = () => ({ ok: true }); sc.gate = async () => { gates++; return { ok: true, text: '가짜', detail: [] }; }; agent.runClaude = async () => { calls++; return { ok: true, code: 0, ms: 1, text: '' }; };
  setSt(O1, 'applied', Date.now() + 1000); const a8 = await im.approve(d3.id, '시험'); const p8 = im.get(d3.id);
  chk('35 ⑧ 원래 안이 뒤에 applied = superseded, Claude 호출 0번, 게이트 0번, 이력 1줄', a8.ok && p8.status === 'superseded' && p8.supersededBy === O1 && calls === 0 && gates === 0 && p8.history.length === 1 && p8.history[0].what.includes(O1) && !p8.applyBy && !p8.approvedWait, JSON.stringify([a8, calls, gates, p8.history]));
  const e8 = '20261210999902_INC'; put(e8, '이미 등록된 열린 안의 중복', SC); mod(e8, { dupOf: A2, evidence: '근거 열림' }); const hn = hist(A2).length; const b8 = await im.approve(e8, '시험');
  chk('36 원래 안이 열려 있음 = 근거를 더하고 대체', b8.status === 'superseded' && im.get(e8).supersededBy === A2 && hist(A2).length === hn + 1 && hist(A2).pop().what.includes('근거 열림') && im.get(A2).status === 'pending' && calls === 0, JSON.stringify(b8));
  mod(d7.id, { ms: Date.now() - 60000 }); await im.approve(d7.id, '시험'); chk('37 check BQ 안은 반영 때도 대체하지 않음(Claude 호출 1번)', calls === 1 && im.get(d7.id).status !== 'superseded', JSON.stringify([calls, im.get(d7.id).status]));
  const o9 = '20261210999903_INC'; put(o9, '먼저 반영된 뒤 다시 올린 안', UC); mod(o9, { dupOf: O1, ms: Date.now() + 60000 }); await im.approve(o9, '시험'); chk('38 원래 안이 이 안을 만들기 전에 applied = 종전대로 반영 진행', calls === 2 && im.get(o9).status !== 'superseded', JSON.stringify([calls, im.get(o9).status]));
  Object.assign(sc, { gate: keep.gate, preflight: keep.pre }); agent.runClaude = keep.run;
  // 개선안 20261212120854_INC: 같은 대상 파일 대기 안을 반영 세션이 함께 확인(also_resolved). 조건이 맞는 안만 superseded
  { const ZZ = 'tools/VibeManager/zz-co.js', R = '20261216990001_INC', F = '20261216990002_SELF', P1 = '20261216990003_SELF', P2 = '20261216990004_SELF', P3 = '20261216990005_SELF', P4 = '20261216990006_SELF', Q = '20261216990007_SELF';
    const t0 = Date.now() - 100000; for (const id of [R, F, P1, P2, P3, P4]) { put(id, '함께 닫기 ' + id, ZZ); mod(id, { ms: t0 }); }
    put(Q, '함께 닫기 다른 앞선 안', 'tools/VibeManager/zz-other.js'); setSt(Q, 'applied', Date.now()); setSt(F, 'applied', Date.now()); setSt(P4, 'applying');
    const co = im._coPending(im.get(R)).map(x => x.id); chk('39 대기 안 목록 = 같은 파일 pending 만(진행 중 안, 반영된 안 제외)', co.length === 3 && [P1, P2, P3].every(i => co.includes(i)) && !co.includes(P4) && !co.includes(F), co.join());
    const pl = im._priorLines(im.get(R)).join('\n'); chk('40 지시문에 대기 안과 also_resolved 형식', pl.includes('대기 안 ' + P1) && pl.includes('also_resolved') && pl.includes('먼저 반영된 안 ' + F), pl.slice(-400));
    const out = { also_resolved: [{ id: P1, resolved_by: F, verify_result: 'node t.js ALL PASS', note: 'zz-co.js:10' }, { id: P2, resolved_by: F, verify_result: '', note: 'zz-co.js:11' },
      { id: '20200101000000_SELF', resolved_by: F, verify_result: 'x', note: 'y' }, { id: P4, resolved_by: F, verify_result: 'x', note: 'y' }, { id: P3, resolved_by: Q, verify_result: 'x', note: 'y' }] };
    const done = im._alsoResolve(im.get(R), out, [P1, P2, P3, P4]);
    chk('41 조건 맞는 안 = superseded, 이력에 근거', done.length === 1 && done[0] === P1 && im.get(P1).status === 'superseded' && im.get(P1).supersededBy === F && hist(P1).pop().what.includes('zz-co.js:10'), JSON.stringify(done));
    chk('42 verify_result 빈 안 = 대기 그대로', im.get(P2).status === 'pending');
    chk('43 목록 밖 id = 무시, 진행 중 안 = 상태 그대로', !im.get('20200101000000_SELF') && im.get(P4).status === 'applying');
    chk('44 resolved_by 가 그 안의 앞선 반영 목록에 없음 = 대기 그대로', im.get(P3).status === 'pending');
    chk('45 반영 처리에서 also_resolved 호출', /alsoResolve\(pr, out\)/.test(S)); }
  // 개선안 20261217012016_INC: 앞선 반영 없는 대기 안 X(a.js)와 반영 안 P(a.js). X 는 P 가 applied 로 확정될 때만 대체
  { const AJ = 'tools/VibeManager/zz-a.js', X = '20261217990001_INC', P = '20261217990002_SELF', X2 = '20261217990003_INC';
    for (const id of [X, P, X2]) { put(id, '앞선 반영 없음 ' + id, AJ); mod(id, { ms: Date.now() - 50000 }); }
    const pl = im._priorLines(im.get(P)).join('\n');
    chk('46 ① 앞선 반영 없어도 P 지시문에 대기 안 X 줄과 resolved_by 이 안 id 문구', pl.includes('대기 안 ' + X) && pl.includes('먼저 반영된 안 없음') && pl.includes(`resolved_by 에 이 안 id(${P})`), pl.slice(0, 600));
    const pP = im.get(P); const out = { applied: true, also_resolved: [{ id: X, resolved_by: P, verify_result: 'node t.js PASS', note: 'zz-a.js:3' }] };
    const d0 = im._alsoResolve(pP, out, [X]);
    chk('47 ② P 확정 전에는 X 대기 그대로, P 에 보관', d0.length === 0 && im.get(X).status === 'pending' && (pP.coResolveWait || []).length === 1, JSON.stringify(pP.coResolveWait));
    pP.status = 'applied'; const d1 = im._coSettle(pP, true);
    chk('48 ② P applied 확정 = X superseded, supersededBy P, 이력에 근거', d1.join() === X && im.get(X).status === 'superseded' && im.get(X).supersededBy === P && hist(X).pop().what.includes('zz-a.js:3') && !pP.coResolveWait, JSON.stringify(d1));
    const pQ = im.get(X2); const outQ = { applied: true, also_resolved: [{ id: P, resolved_by: X2, verify_result: 'x', note: 'y' }] }; mod(P, { status: 'pending' });
    im._alsoResolve(pQ, outQ, [P]); const d2 = im._coSettle(pQ, false);
    chk('49 ③ 묶음 끝 되돌림(확정 아님) = 대기 안 pending 유지, 보관 버림', d2.length === 0 && im.get(P).status === 'pending' && !pQ.coResolveWait, JSON.stringify(d2));
    const pR = im.get(X2); im._alsoResolve(pR, { applied: false, also_resolved: [{ id: P, resolved_by: X2, verify_result: 'x', note: 'y' }] }, [P]);
    chk('50 applied false 결과 = 보관 안 함', !(pR.coResolveWait || []).length && im.get(P).status === 'pending');
    chk('51 반영 완료, 묶음 끝 통과, 되돌림에서 coSettle 호출', /else if \(!\(early && early\.ok\)\) coSettle\(cur, true\)/.test(S) && /coSettle\(c, true\)/.test(S) && /coSettle\(c, false\)/.test(S)); }
})().catch(e => chk('예외 없음', false, e.stack)).then(() => {
try { agent.dispose && agent.dispose(); watch.dispose && watch.dispose(); im.dispose && im.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
});
