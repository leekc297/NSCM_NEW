// 2026-12-04 사용자 지시 '사용자 판단이 필요해 멈춰 있으면 자비스 모드든 일반 모드든 팝업이나 선택 창 · 사용자 판단 최소화' 시험(orch-decide.js)
//   사용: node test/t_orch_decide.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'decide-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { decideAutoMin: 30 } }));
const stF = path.join(vibeDir, 'orch', 'batch.json');
const D = require(path.join(dir, 'orch-decide'));
const props = { A: { status: 'pending', title: '자동 안' }, B: { status: 'pending', title: 'hook 바꾸는 안' }, C: { status: 'pending', title: '승인 기다림 안', approvedWait: { by: '사용자' } }, E: { status: 'applied', title: '끝난 안' } };
const calls = []; const imp = { get: id => props[id], approve: async (id, by) => { calls.push(['approve', id, by]); }, reject: (id, r, by) => { calls.push(['reject', id, by]); } };
const deps = { imp, eligible: p => (p.title === 'hook 바꾸는 안' ? { ok: false, why: '실행 hook' } : { ok: true }) };
const W = st => fs.writeFileSync(stF, JSON.stringify(st)); const R = () => JSON.parse(fs.readFileSync(stF, 'utf8'));
W({ id: 'B1', phase: 'run', order: ['A', 'B', 'C', 'E'], human: [{ title: 'hook 적용', question: '초안을 적용할지. 권장안: P5 에서는 초안만 두고 적용은 P9 이동 때 함. 적용을 고르면 …' }] });
const asked = []; let answer = '나중에';
D.init({ paths: () => ({ root, vibeDir }), ask: (t, b) => { asked.push({ t, b }); return Promise.resolve(answer); }, everyMs: 3600000 });
(async () => {
  const pd = D.pending(deps);
  chk('① 판단 대기 = BATCH JOB 순서 안 사람 승인 대상(B) + 사람 결정 질문 1건. 자동 대상(A), 승인 기다림(C), 끝난 안(E) 제외', pd.length === 2 && pd[0].key === 'prop:B' && pd[1].kind === 'q', JSON.stringify(pd.map(x => x.key)));
  chk('① 권장안 문장 읽기', D.recOf('…할지. 권장안: P5 에서는 초안만 두고 적용은 P9 이동 때 함. 적용을 고르면') === 'P5 에서는 초안만 두고 적용은 P9 이동 때 함.');
  D.tick(deps); await new Promise(r => setTimeout(r, 30));
  chk('② 선택 창 2개(개선안 = 승인, 반려, 나중에 · 질문 = 권장안대로, 나중에)', asked.length === 2 && asked[0].b.join() === '승인,반려,나중에' && asked[1].b.join() === '권장안대로,나중에' && /30분 안에 고르지 않으면 권장안으로 진행/.test(asked[1].t), JSON.stringify(asked.map(a => a.b)));
  D.tick(deps); chk('② 30분 안에는 다시 묻지 않음', asked.length === 2);
  chk('② 물은 시각 기록(askMs)', Number(R().human[0].askMs) > 0);
  // ③ 30분 지남 = 권장안 자동
  const st = R(); st.human[0].askMs = Date.now() - 31 * 60000; W(st);
  const done = D.tick(deps);
  chk('③ 30분 응답 없음 = VMO 가 권장안으로 정하고 기록', done.includes('q:B1:0') && /^권장안\(P5 에서는 초안만/.test(R().human[0].decision.choice) && /VMO 자동\(30분 응답 없음, 권장안\)/.test(R().human[0].decision.by), JSON.stringify(R().human[0].decision));
  // ④ 단추 = 승인
  D.dispose(); answer = '승인'; asked.length = 0; D.init({ paths: () => ({ root, vibeDir }), ask: (t, b) => { asked.push({ t, b }); return Promise.resolve(answer); }, everyMs: 3600000 });
  D.tick(deps); await new Promise(r => setTimeout(r, 30));
  chk('④ 승인 단추 = 사람 승인으로 반영 시작(approve, by 사용자(선택 창)), 정한 질문은 다시 묻지 않음', calls.some(c => c[0] === 'approve' && c[1] === 'B' && c[2] === '사용자(선택 창)') && asked.length === 1, JSON.stringify(calls));
  // ⑤ 질문 단추 = 권장안대로
  const s2 = R(); s2.human.push({ title: '두 번째', question: '권장안: 그대로 둠.' }); W(s2); D.dispose(); answer = '권장안대로'; D.init({ paths: () => ({ root, vibeDir }), ask: (t, b) => Promise.resolve(answer), everyMs: 3600000 });
  D.tick({ imp, eligible: () => ({ ok: true }) }); await new Promise(r => setTimeout(r, 30));
  chk('⑤ 권장안대로 단추 = 사람이 정함 기록', R().human[1].decision && R().human[1].decision.by === '사용자(선택 창)' && R().human[1].decision.choice === '권장안(그대로 둠.)', JSON.stringify(R().human[1].decision));
  const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
  chk('⑥ 확장 시작 때 연결(투명 팝업 먼저, 열린 VM 창 없으면 VS Code 알림), 끌 때 정리', ext.includes("require('./orch-decide').init({ paths, ask: (text, buttons, o) => workbench.decideAsk(text, buttons, o) || vscode.window.showWarningMessage(text, ...buttons),") && ext.includes("require('./orch-decide').dispose();"));
  D.dispose(); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
