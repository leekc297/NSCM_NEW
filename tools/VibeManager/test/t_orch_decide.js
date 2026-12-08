// 2026-12-04 사용자 지시 '사용자 판단이 필요해 멈춰 있으면 ORBIT 모드든 일반 모드든 팝업이나 선택 창 · 사용자 판단 최소화' 시험(orch-decide.js)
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
const asked = []; let answer = '나중에'; const lb = b => b.map(y => typeof y === 'string' ? y : y.label).join();
D.init({ paths: () => ({ root, vibeDir }), ask: (t, b, o) => { asked.push({ t, b, o }); return Promise.resolve(answer); }, everyMs: 3600000 });
(async () => {
  const pd = D.pending(deps);
  chk('① 판단 대기 = BATCH JOB 순서 안 사람 승인 대상(B) + 사람 결정 질문 1건. 자동 대상(A), 승인 기다림(C), 끝난 안(E) 제외', pd.length === 2 && pd[0].key === 'prop:B' && pd[1].kind === 'q', JSON.stringify(pd.map(x => x.key)));
  chk('① 권장안 문장 읽기', D.recOf('…할지. 권장안: P5 에서는 초안만 두고 적용은 P9 이동 때 함. 적용을 고르면') === 'P5 에서는 초안만 두고 적용은 P9 이동 때 함.');
  D.tick(deps); await new Promise(r => setTimeout(r, 30));
  chk('② 선택 창 2개(개선안 = 승인, 반려, 나중에 · 질문 = 권장안대로, 나중에)', asked.length === 2 && lb(asked[0].b) === '승인,반려,나중에' && lb(asked[1].b) === '권장안대로,나중에' && /30분 안에 고르지 않으면 권장안으로 진행/.test(asked[1].t), JSON.stringify(asked.map(a => lb(a.b))));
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
  chk('⑥ 확장 시작 때 연결(투명 팝업 먼저, 열린 VM 창 없으면 VS Code 알림), 끌 때 정리', ext.includes("require('./orch-decide').init({ paths, ask: (text, buttons, o) => workbench.decideAsk(text, buttons, o) || vscode.window.showWarningMessage(text, { modal: true, detail:") && ext.includes("...buttons.map(x => typeof x === 'string' ? x : x.label)), /* 2026-12-04") && ext.includes("require('./orch-decide').dispose();"));
  // ⑦ 2026-12-07 사용자 지시 '권장안이 무슨 일을 하는지 설명, 권장안 밖 선택지도 목록으로'
  { const pv = D.propView({ title: 'hook 바꾸는 안', why: '실행 hook', p: { plain: { what: '저장 전 검사 hook 에 X 규칙 추가', risk: '저장이 막힐 수 있음', undo: '개선안 탭 되돌리기' }, targets: ['.claude/hooks/a.ps1', 'b.js', 'c.js', 'd.js'] } });
    const dk = Object.fromEntries(pv.detail);
    chk('⑦ 개선안 팝업 설명 = 하는 일, 승인 사유, 바꾸는 파일(3개 + 외 n개), 영향, 되돌리기', dk['하는 일'] === '저장 전 검사 hook 에 X 규칙 추가' && dk['사람 승인 사유'] === '실행 hook' && dk['바꾸는 파일'] === '.claude/hooks/a.ps1, b.js, c.js 외 1개' && dk['영향'] === '저장이 막힐 수 있음' && dk['되돌리기'] === '개선안 탭 되돌리기', JSON.stringify(pv.detail));
    chk('⑦ 개선안 선택지 3개 = 승인(권장, 하는 일 설명), 반려, 나중에 + 설명 있음', lb(pv.buttons) === '승인,반려,나중에' && pv.buttons[0].rec === true && pv.buttons.every(x => x.desc) && /파일 4개/.test(pv.buttons[0].desc), JSON.stringify(pv.buttons));
    const pv0 = D.propView({ title: 'T', why: 'W', p: { before_after: 'A → B', rollback: 'x.bak' } });
    chk('⑦ 쉬운 설명(plain) 없는 안 = 변경 전후, rollback 으로 채움', Object.fromEntries(pv0.detail)['하는 일'] === 'A → B' && Object.fromEntries(pv0.detail)['되돌리기'] === 'x.bak');
    const h = { title: '팩 이름 규칙', question: 'NSCM 이름 규칙을 새 팩에도 적용할지. 권장 이유: 공통 검사', options: [{ label: '새 팩 제외', does: '새 팩은 이름 검사를 빼고 판정' }, { label: '모두 적용', does: '새 팩도 NSCM 이름이 아니면 오류' }, '보류'], rec: 1 };
    const o = D.optsOf(h);
    chk('⑦ 질문 선택지 읽기(글자 선택지도 받음), 권장 번호', o.options.length === 3 && o.recIdx === 1 && o.options[2].label === '보류' && D.optsOf({ options: [{ label: 'A' }], rec: 'A' }).recIdx === 0 && D.optsOf({}).recIdx === -1, JSON.stringify(o));
    const s3 = R(); s3.human.push(h); W(s3); const qi = s3.human.length - 1;
    const pq = D.pending({ imp, eligible: () => ({ ok: true }) }).find(x => x.kind === 'q' && x.i === qi);
    const qv = D.qView(pq);
    chk('⑦ 질문 팝업 = 질문 설명 + 선택지 3개(권장 = 모두 적용) + 나중에', lb(qv.buttons) === '새 팩 제외,모두 적용,보류,나중에' && qv.buttons[1].rec === true && qv.buttons[0].desc === '새 팩은 이름 검사를 빼고 판정' && Object.fromEntries(qv.detail)['질문'].startsWith('NSCM 이름 규칙'), JSON.stringify(qv));
    chk('⑦ 권장안 문장 = 권장 선택지(자동 결정 때 기록)', pq.rec === '모두 적용: 새 팩도 NSCM 이름이 아니면 오류', pq.rec);
    D.dispose(); const got = []; D.init({ paths: () => ({ root, vibeDir }), ask: (t, b, op) => { got.push({ t, b, op }); return Promise.resolve('새 팩 제외'); }, everyMs: 3600000 });
    D.tick({ imp, eligible: () => ({ ok: true }) }); await new Promise(r => setTimeout(r, 30));
    const dq = R().human[qi].decision;
    chk('⑦ 권장 밖 선택지를 고름 = 선택(라벨: 하는 일) 기록, 팝업에 설명 표 보냄', dq && dq.choice === '선택(새 팩 제외: 새 팩은 이름 검사를 빼고 판정)' && dq.by === '사용자(선택 창)' && got.some(g => Array.isArray(g.op.detail) && g.op.detail.length), JSON.stringify(dq));
  }
  // ⑧ 팝업 화면(웹뷰): 설명 표, 선택지 목록(단추 + 고르면 하는 일, 권장 표시), 숫자 키는 라벨로 회신
  { const dp = require(path.join(dir, 'decide-popup')); let pjs = true; try { new Function(dp.JS); } catch (e) { pjs = false; }
    chk('⑧ 웹뷰 스크립트 구문 통과, 설명 표(vmd-d), 선택지 목록(vmd-o, 권장 표시), 키 회신 = 라벨', pjs && dp.JS.includes("el('div','vmd-d')") && dp.JS.includes("'vmd-o'+(rec?' rec':'')") && dp.JS.includes("' (권장)'") && dp.JS.includes('pick(m,lab(m.buttons[n-1]))') && /\.vmd-o\.rec\{/.test(dp.CSS));
    const posts = []; const pr = dp.ask([{ post: m => posts.push(m) }], 'T', [{ label: '승인', desc: 'D', rec: true }], { key: 'k1', detail: [['하는 일', 'X']] });
    chk('⑧ 창에 보낸 메시지에 설명 표, 선택지 객체 그대로', posts[0] && posts[0].detail[0][1] === 'X' && posts[0].buttons[0].desc === 'D');
    dp.answer({ id: posts[0].id, choice: '승인' }); chk('⑧ 회신 = 라벨 글자', (await pr) === '승인'); }
  D.dispose(); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
