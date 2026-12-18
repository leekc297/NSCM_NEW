// 2026-11-23 사용자 지시 'VMO EVENTS 반영 실패 사유 찾아 보완' 시험 — 임시 폴더, 실제 Claude 호출 없음
//   ① 게이트 항목 비교는 PASS, FAIL 건수를 뺀 키(시험을 늘린 개선안이 반영 전 실패를 새 실패로 세던 12:46, 16:18 실패)
//   ② 반영 실패 때 AI 가 대상 밖에 만든 새 파일 = .bak_failed_<개선안> 으로 치움, 대상 밖 기존 파일 = AI 편집만 되돌림, AI 가 안 쓴 파일 = 그대로(12:11 되돌림 뒤 남은 시험 2개)
//   ③ .claude/settings.json 이 든 안 = 자동 반영 대상 아님, 승인해도 AI 를 부르지 않음(18:12 acceptEdits 권한 거부)
//   사용: node test/t_orch_applyfail.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'applyfail-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8'); const has = rel => fs.existsSync(path.join(root, rel));
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { agentEnabled: false, coreAutoApply: true } }));
const p = { root, vibeDir, extDir: path.join(root, 'installed'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); ev.init(vibeDir);
const agent = require(path.join(dir, 'orch-agent')); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] });
const im = require(path.join(dir, 'orch-improve')); im.init({ notify: () => { } });
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
(async () => {
  // ① 게이트 키
  const gk = im._gateKey;
  const pre = 'S2 t_orch_usercheck.js 실패: exit 1 · PASS 133 · FAIL 1 · FAIL U3 장부 막힘 2건 = 실패 1항목(S13|U3|worklist) [] / SOME FAIL';
  const post = 'S2 t_orch_usercheck.js 실패: exit 1 · PASS 137 · FAIL 1 · FAIL U3 장부 막힘 2건 = 실패 1항목(S13|U3|worklist) [] / SOME FAIL';
  chk('① 같은 실패, PASS 건수만 다름 = 같은 키', gk(pre) === gk(post), gk(post));
  chk('① 실패 내용이 다르면 다른 키', gk(pre) !== gk(post.replace('U3 장부', 'U5 장부')));
  chk('① 실패 이름의 숫자(U3, R12)는 남김', /FAIL U3 장부/.test(gk(post)) && !/PASS \d/.test(gk(post)));
  const u0 = "S1 orch-orbit.js 정의 안 된 이름 '$': 170, 170, 170, 170, 170줄 · 실행되는 순간 ReferenceError(창 다시 로드 뒤에만 도는 경로는 시험에서 드러나지 않음)";
  chk('① S1 정의 안 된 이름, 줄 번호만 다름 = 같은 키(12-02 171801_SELF)', gk(u0) === gk(u0.replace(/170/g, '175')), gk(u0));
  chk('① S1 정의 안 된 이름, 이름이 다르면 다른 키', gk(u0) !== gk(u0.replace("'$'", "'esc'")));
  chk('① S2 밖 항목은 그대로',gk('S4 inventory_check CHAIN_FILES: 없는 파일 1 - run_verify.py:451 x.py') === 'S4 inventory_check CHAIN_FILES: 없는 파일 1 - run_verify.py:451 x.py');

  // ② 대상 밖 정리
  const tgt = 'tools/VibeManager/orch-x.js'; W(tgt, "module.exports = { a: 1 };\n");
  const oldRel = 'tools/VibeManager/test/t_old.js'; W(oldRel, "// 시험\nconst n = 1;\n");
  const otherRel = 'tools/VibeManager/other.js'; W(otherRel, "// 다른 세션 파일\n");
  await new Promise(r => setTimeout(r, 50));
  const pr = { id: 'P_TEST', applyStartMs: Date.now() };
  await new Promise(r => setTimeout(r, 50));
  const newRel = 'tools/VibeManager/orch-new.js'; const newTest = 'tools/VibeManager/test/t_new.js';
  W(newRel, "module.exports = {};\n"); W(newTest, "console.log('ALL PASS');\n");
  fs.writeFileSync(path.join(root, oldRel), "// 시험\nconst n = 1;\nconst u3 = 'worklist';\n");
  fs.appendFileSync(path.join(root, otherRel), "// 다른 세션이 반영 중에 고침\n");
  const ab = f => path.join(root, f).replace(/\\/g, '/');
  const lines = [
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'Write', input: { file_path: ab(newRel), content: 'module.exports = {};\n' } }] } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 't2', name: 'Write', input: { file_path: ab(newTest), content: "console.log('ALL PASS');\n" } }] } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 't3', name: 'Edit', input: { file_path: ab(oldRel), old_string: 'const n = 1;\n', new_string: "const n = 1;\nconst u3 = 'worklist';\n" } }] } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 't4', name: 'Edit', input: { file_path: ab(tgt), old_string: 'a: 1', new_string: 'a: 2' } }] } },
  ];
  const logRel = '.vibe/logs/x_claude_orch.log'; W(logRel, lines.map(x => JSON.stringify(x)).join('\n') + '\n');
  const snap = { kept: [tgt], absent: [] };
  const ro = im._revertOutside(pr, [tgt, newRel, newTest, oldRel, otherRel, 'nscm-fe/src/a.ts'], snap, logRel);
  chk('② AI 가 만든 새 파일 2개 = 치움', !has(newRel) && !has(newTest) && has(`${newRel}.bak_failed_P_TEST`) && has(`${newTest}.bak_failed_P_TEST`) && ro.moved.length === 2, JSON.stringify(ro.moved));
  chk('② 대상 밖 기존 파일 = AI 편집만 되돌림', R(oldRel) === "// 시험\nconst n = 1;\n" && ro.undone.includes(oldRel), JSON.stringify(R(oldRel)));
  chk('② AI 가 안 쓴 파일(다른 세션) = 그대로', /다른 세션이 반영 중에 고침/.test(R(otherRel)));
  chk('② 대상 파일은 건드리지 않음(restoreTargets 몫)', /a: 1/.test(R(tgt)));
  chk('② 기록 문구에 치운 파일과 되돌린 파일', /대상 밖 새 파일 2개 치움/.test(ro.note) && /AI 편집 되돌림/.test(ro.note), ro.note);
  chk('② 실행 기록이 없으면 아무것도 안 함', im._revertOutside(pr, [otherRel], snap, '').note === '');

  // ④ 2026-11-25 git 이 추적하는 기존 파일을 AI 가 통째로 다시 써도(생성 시각이 반영 뒤) 치우지 않음(07:20 extension.js 사고)
  const cp = require('child_process'); const g = (...a) => cp.spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: root, windowsHide: true });
  const trk = 'tools/VibeManager/extension_t.js'; W(trk, '// 기존\nconst a = 1;\n');
  const gi = g('init', '-q'); g('add', trk); g('commit', '-q', '-m', 't');
  if (gi.status === 0) {
    fs.writeFileSync(path.join(root, trk), '// 기존\nconst a = 2;\n');
    const log2 = '.vibe/logs/y_claude_orch.log'; W(log2, JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'w1', name: 'Write', input: { file_path: ab(trk), content: '// 기존\nconst a = 2;\n' } }] } }) + '\n');
    const ro2 = im._revertOutside({ id: 'P_TRK', applyStartMs: 1 }, [trk], { kept: [], absent: [] }, log2);
    chk('④ git 추적 파일 = 생성 시각이 뒤여도 치우지 않음(이름 그대로)', has(trk) && !has(`${trk}.bak_failed_P_TRK`) && !ro2.moved.includes(trk), JSON.stringify(ro2));
    const nf = 'tools/VibeManager/brand_new.js'; W(nf, 'x'); const log3 = '.vibe/logs/z_claude_orch.log'; W(log3, JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'w2', name: 'Write', input: { file_path: ab(nf), content: 'x' } }] } }) + '\n');
    const ro3 = im._revertOutside({ id: 'P_NEW', applyStartMs: 1 }, [nf], { kept: [], absent: [] }, log3);
    chk('④ git 저장소 안에서도 추적 안 되는 새 파일은 종전처럼 치움', !has(nf) && has(`${nf}.bak_failed_P_NEW`), JSON.stringify(ro3.moved));
  } else chk('④ git 없음 → 건너뜀', true);
  // ③ .claude/settings.json
  const base = { id: 'P_SET', source: 'self', impact: 'fix', status: 'pending', title: 'hook 등록', targets: ['tools/VibeManager/orch-x.js', '.claude/settings.json'] };
  const e1 = sc.autoEligible(base);
  chk('③ 대상에 .claude/settings.json = 자동 반영 대상 아님', e1.ok === false && /Claude 반영 세션이 고칠 수 없음/.test(e1.why), e1.why);
  chk('③ 코드 대상만이면 자동 반영 대상', sc.autoEligible(Object.assign({}, base, { targets: ['tools/VibeManager/orch-x.js'] })).ok === true);
  chk('③ harness.json 은 그대로 자동(coreAutoApply)', sc.autoEligible(Object.assign({}, base, { targets: ['tools/Harness/harness.json'] })).ok === true);
  const added = im.add(Object.assign({}, base, { id: undefined }));
  const pid = (added && (added.id || (added.proposal && added.proposal.id))) || (im.list().find(x => x.title === 'hook 등록') || {}).id;
  const r = pid ? await im.approve(pid, '사용자') : { ok: true, why: '추가 실패' };
  const after = pid ? im.get(pid) : null;
  chk('③ 사람이 승인해도 AI 를 부르지 않고 이유를 남김', r.ok === false && /acceptEdits/.test(r.why) && after && after.status === 'pending' && (after.history || []).some(h => /고칠 수 없어 반영하지 않음/.test(h.what)), JSON.stringify(r));
  // ⑤ 개선안 20261210120348_INC: 반영 전부터 실패한 시험이 이 안의 대상이면 이력에 원인 안 id(12-10 06:29 20261209070758_INC 의 t_tokwatch.js 사례)
  const tw = 'tools/VibeManager/test/t_tw.js', src = 'tools/VibeManager/tw.js'; W(src, 'module.exports = { n: 1 };\n'); W(tw, "const t = require('../tw.js');\nchk('T5', t.n === 2);\n");
  const edLog = (name, file, old, neu) => { const l = `.vibe/logs/${name}_claude_orch.log`; W(l, JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'e1', name: 'Edit', input: { file_path: ab(file), old_string: old, new_string: neu } }] } }) + '\n'); return l; };
  const Q = (id, status, log, targets) => im.save({ id, status, title: id, targets: targets || [tw], history: [{ at: '', by: 'VMO', what: '병렬 반영에서 합격하지 못함', log }] });
  Q('20261210000001_INC', 'pending', edLog('q1', tw, "chk('T5', t.n === 1);", "chk('T5', t.n === 2);"), [src, tw]);
  Q('20261210000002_INC', 'pending', edLog('q2', tw, 'x', '지금 파일에 없는 편집')); Q('20261210000003_INC', 'applied', '.vibe/logs/q1_claude_orch.log');
  const sFail = f => `S2 ${f} 실패: exit 1 · PASS 0 · FAIL 1 · FAIL T5`; const preG = fs0 => ({ ok: false, text: '시험 실패', detail: fs0.map(sFail), detailKeys: fs0.map(f => `S2|${f}`), keyText: fs0.map(sFail) });
  const me = { id: 'P_ME', targets: [src], testsAdded: [tw] };
  let pf = im._preFailCause(me, preG(['t_tw.js']));
  chk('⑤ 편집이 남은 진행 중 안만 원인(편집 없는 안, 반영 완료 안은 뺌)', pf.length === 1 && pf[0].causes.map(c => c.id).join() === '20261210000001_INC' && pf[0].checked === 2, JSON.stringify(pf));
  chk('⑤ 실패한 시험이 대상 밖이면 표시 없음', im._preFailCause(me, preG(['t_other.js'])).length === 0 && im._preFailCause(me, { ok: true, detail: [], detailKeys: [] }).length === 0);
  Q('20261210000004_INC', 'pending', edLog('q4', src, '{ n: 2 }', '{ n: 1 }'), [src]);
  pf = im._preFailCause(me, preG(['t_tw.js'])); chk('⑤ 시험이 부르는 소스에 남은 편집도 원인(시험 파일을 고친 안이 앞)', pf[0].causes.map(c => c.id).join() === '20261210000001_INC,20261210000004_INC', im._preFailText(pf));
  W(tw, "chk('T5', t.n === 3);\n"); pf = im._preFailCause(me, preG(['t_tw.js'])); chk('⑤ 남은 편집 없음 = 원인 미확인으로 적음', pf[0].causes.length === 0 && /원인 미확인/.test(im._preFailText(pf)), im._preFailText(pf));
  W(tw, "const t = require('../tw.js');\nchk('T5', t.n === 2);\n");
  { const g0 = sc.gate, r0 = agent.runClaude, s0 = sc.syncInstalled; let asked = '';
    sc.gate = async () => preG(['t_tw.js']); sc.syncInstalled = () => ({ copied: [], fail: [] });
    agent.runClaude = async t => { asked = t; return { ok: true, code: 0, ms: 10, log: '', text: '```json\n{ "applied": true, "verified": true, "changed_files": [], "verify_result": "x", "note": "" }\n```' }; };
    const a5 = im.add({ title: 'tw 값 고침', evidence: 'e', targets: [src, tw], verify: '', impact: 'fix' }, 'self'); const r5 = await im.approve(a5.id, '사용자'); const p5 = im.get(a5.id); const H = p5.history.map(h => h.what);
    const iC = H.findIndex(x => /^대상 시험 t_tw\.js 이 반영 전부터 실패: 원인 안 20261210000001_INC/.test(x)), iP = H.findIndex(x => /^게이트 통과/.test(x));
    chk('⑤ 반영 이력: 합격 판정 앞에 원인 안 id, 판정은 종전대로 합격', r5.ok === true && p5.status === 'applied' && iC >= 0 && iP > iC, JSON.stringify(H));
    chk('⑤ 게이트 기록과 반영 지시문에도 원인 안 id', !!(p5.gate && p5.gate.preFail && p5.gate.preFail[0].causes[0].id === '20261210000001_INC') && /원인 안 20261210000001_INC/.test(asked));
    sc.gate = g0; agent.runClaude = r0; sc.syncInstalled = s0; }
  // ⑥ 개선안 20261211183839_INC: 로컬 서버 미기동으로 끝난 실행형 안 = 반영할 수 없는 안(환경 대기). 글 = 20261203090809_SELF 12-11 17:46:24, 20261203090811_SELF 12-11 17:58:48 기록
  { const uc = require(path.join(dir, 'orch-usercheck'));
    const e1 = "반영 실패. 반영 안 됨: 원인 분류 env. 로컬 AS-IS 서버(IIS Express 8086) 미기동. 실측을 돌려도 exit 5 빈 run 폴더만 생기고 Doc/asislive/<ID>/latest.json 이 FAIL run 에서 서버 미기동 run 으로 바뀌므로 실행하지 않음. 사용자 할 일: VM '🖥 AS-IS IIS Start' 로 서버 기동 → python too · 대상 파일 0개 복원";
    const e2 = '반영 실패. 반영 안 됨: 환경 문제: AS-IS 로컬 서버(IIS Express 8086) 미기동으로 런처가 로그인 전에 종료됨. 이 개선안은 실행 기록 1건을 만드는 안이라 서버가 없으면 반영할 수 없어 applied false. 8086 기동 뒤 같은 명령을 1회 실행하면 반영됨. 이 실행 중 SSP0023 의 다른 run 폴더와 파일은 수정하지 않음 · 대상 파일 0개 복원';
    const env = k => k.kind === 'notApplicable' && k.na === '환경 대기';
    for (const [id, w] of [['20261203090809_SELF', e1], ['20261203090811_SELF', e2]]) {
      const k = uc.applyFailKind(w); chk(`⑥ ${id} 글 = notApplicable 환경 대기`, env(k), JSON.stringify(k));
      const kr = uc.applyFailKind({ what: w, kind: 'fail', cause: '대상 어긋남' }); chk(`⑥ ${id} kind fail 로 기록된 줄 = notApplicable 환경 대기`, env(kr), JSON.stringify(kr)); }
    const n1 = uc.applyFailKind('반영 실패. 반영 안 됨: 근거 값이 다름 · 대상 밖 변경 환경 문제.md 는 그대로 남음'); chk('⑥ 대조: 꼬리 글의 환경 문제는 보지 않음', n1.kind === 'fail' && n1.na === '', JSON.stringify(n1));
    const n2 = uc.applyFailKind({ what: '반영 실패. 검증 실패: 서버(8086) 미기동 문구가 화면에 안 나옴', kind: 'fail', cause: '검증' }); chk('⑥ 대조: 반영 안 됨이 아닌 검증 실패는 fail 유지', n2.kind === 'fail' && n2.cause === '검증', JSON.stringify(n2));
    // U21 detail 건수
    const now = Date.parse('2026-12-11T18:38:39+09:00'); const mk = (id, at, what) => ({ id, title: id, status: 'pending', targets: ['tools/VibeManager/orch-x.js'], history: [{ at, by: 'VMO', what, kind: 'fail', cause: '대상 어긋남' }] });
    const det = uc.DETECTORS && uc.DETECTORS.applyFailRepeat; const x = { now, cfg: {}, state: {}, events: [], proposals: [mk('T_E1', '2026-12-11T17:46:24+09:00', e1), mk('T_E2', '2026-12-11T17:58:48+09:00', e2), mk('T_F1', '2026-12-11T18:00:00+09:00', '반영 실패. 반영 안 됨: 근거 값이 다름'), mk('T_F2', '2026-12-11T18:10:00+09:00', '반영 실패. 반영 안 됨: 근거 줄이 다름')] };
    const items = det ? det({ id: 'U21', params: { countMin: 2 } }, x) : []; const f = items.filter(i => i.level === 'fail');
    chk('⑥ U21: 환경 대기 2건은 빼고 나머지 2건만 셈, detail 에 제외 건수', f.length === 1 && /반영 안 됨 2건/.test(f[0].what) && /반영할 수 없는 안 환경 대기 2건 제외/.test(f[0].detail), JSON.stringify(items.map(i => [i.level, i.what, i.detail])));
    const only = det ? det({ id: 'U21', params: { countMin: 2 } }, Object.assign({}, x, { state: {}, proposals: x.proposals.slice(0, 2) })) : null; chk('⑥ U21: 환경 대기 2건뿐이면 올리지 않음', !!only && !only.some(i => i.level === 'fail'), JSON.stringify(only)); }
  // ⑦ 개선안 20261212163027_SELF: 반영 실패 진단이 revise 로 고쳐 올린 안에 원래 안의 작업 항목(work) 표시를 넘김
  { const r0 = agent.runClaude; let rn = 0; const wtOf = n => `Doc/VMO_ROLES/t/work_out${n}.md`;
    agent.runClaude = async () => { rn++; return { ok: true, code: 0, ms: 5, log: '', text: '```json\n' + JSON.stringify({ decision: 'revise', cause: 'x.md:1 기대값 틀림', reason: '', proposal: { title: `작업 산출물 다시 ${rn}(고친 안)`, evidence: `e${rn}`, targets: [wtOf(rn)], before_after: `없음 -> 있음 ${rn}`, verify: '', rollback: '', sig: rn === 1 ? 'work-fix-alpha' : 'work-fix-beta' } }) + '\n```' }; };
    const runRev = async (title, work) => { const a = im.add(Object.assign({ title, evidence: 'e', targets: [wtOf(rn + 1)], verify: '', before_after: 'b', impact: 'fix' }, work ? { work: true } : {}), 'self'); const p0 = im.get(a.id); p0.status = 'apply-failed'; im.save(p0);
      const rr = await sc.repairFailedNext(true); const nx = rr && rr.next ? im.get(rr.next) : null; if (nx) { nx.status = 'rejected'; im.save(nx); } return { rr, src: im.get(a.id), nx }; };
    const w1 = await runRev('작업 산출물 만들기', true);
    chk('⑦ work true 인 실패 안을 revise = 고친 안에도 work true', !!(w1.src && w1.src.work === true && w1.rr && w1.rr.decision === 'revise' && w1.nx && w1.nx.work === true), JSON.stringify([w1.rr, w1.src && w1.src.work, w1.nx && w1.nx.work]));
    const w2 = await runRev('일반 산출물 만들기', false);
    chk('⑦ 대조: work 없는 실패 안을 revise = 고친 안에 work 없음', !!(w2.rr && w2.rr.decision === 'revise' && w2.nx && !w2.nx.work), JSON.stringify([w2.rr, w2.nx && w2.nx.work]));
    agent.runClaude = r0; }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
