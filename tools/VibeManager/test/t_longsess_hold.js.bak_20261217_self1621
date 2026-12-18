// 2026-12-08 사용자 요청 시험: 긴 대화 알림
//   ① 작업 진행 중(응답 안 끝남, 작업 목록 남음) 세션은 새 대화로 옮기기 대상에서 뺌, 끝난 뒤(end_turn, 목록 끝)에 올림
//   ② 진행 중 표시가 남아도 30분 동안 기록이 안 바뀌면 끝난 것으로 셈
//   ③ 보류 = 1시간 알림에서 뺌, 지나면 다시 올림
//   ④ 세션이 스스로 압축(compact_boundary)하면 알림에서 뺌
//   ⑤ VMA, VMU 창이 응답 중이면 뺌
//   ⑥ 화면: 상황판 줄과 ORBIT 팝업에 보류, 지우기, 새 세션 단추와 보낼 메시지
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 400)); if (!c) ok = false; };
const LS = require(path.join(dir, 'orch-longsess'));
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'lshold-')); const root = path.join(home, 'Proj'); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(vibeDir, { recursive: true });
const pd = path.join(home, '.claude', 'projects', root.replace(/[^A-Za-z0-9]/g, '-')); fs.mkdirSync(pd, { recursive: true }); // orch-busy sessionDirs 와 같은 폴더 이름(영문, 숫자 밖 글자 = -)
const U = { input_tokens: 10, cache_read_input_tokens: 400000, cache_creation_input_tokens: 0 };
const A = (stop, content, extra) => JSON.stringify(Object.assign({ type: 'assistant', entrypoint: 'claude-desktop', sessionId: 'S', timestamp: '2026-12-08T09:00:00Z', message: { model: 'claude-opus-5-5', stop_reason: stop, usage: U, content: content || [{ type: 'text', text: 'x' }] } }, extra || {}));
const Uq = (t) => JSON.stringify({ type: 'user', entrypoint: 'claude-desktop', message: { content: t } });
const Ur = () => JSON.stringify({ type: 'user', entrypoint: 'claude-desktop', message: { content: [{ type: 'tool_result', tool_use_id: 't', content: 'ok' }] } });
const todo = (st) => A('tool_use', [{ type: 'tool_use', name: 'TodoWrite', input: { todos: st.map((s, i) => ({ content: 'a' + i, status: s })) } }]);
const W = (n, lines, ageMin) => { const f = path.join(pd, n + '.jsonl'); fs.writeFileSync(f, lines.join('\n') + '\n'); const t = (Date.now() - (ageMin || 0) * 60000) / 1000; fs.utimesSync(f, t, t); return f; };
(async () => {
  // ① 진행 중과 끝남
  const pr = LS.parseTail([Uq('일'), A('tool_use', [{ type: 'tool_use', name: 'Read', input: {} }]), Ur()].join('\n'));
  chk('① 마지막 줄이 도구 결과 = 응답 진행 중', pr.turnOpen === true && LS.busyWhy(pr, Date.now(), Date.now(), 30) === '응답 진행 중', pr);
  const pd2 = LS.parseTail([Uq('일'), A('end_turn')].join('\n'));
  chk('① 마지막 응답 end_turn, 목록 없음 = 끝남', pd2.turnOpen === false && LS.busyWhy(pd2, Date.now(), Date.now(), 30) === '', pd2);
  const pt = LS.parseTail([todo(['completed', 'in_progress', 'pending']), Ur(), A('end_turn')].join('\n'));
  chk('① 응답은 끝났지만 작업 목록 2건 남음 = 진행 중', pt.todoLeft === 2 && LS.busyWhy(pt, Date.now(), Date.now(), 30) === '작업 목록 2건 남음', pt);
  const pt2 = LS.parseTail([todo(['completed', 'completed']), Ur(), A('end_turn')].join('\n'));
  chk('① 작업 목록 다 끝남 = 끝남', pt2.todoLeft === 0 && LS.busyWhy(pt2, Date.now(), Date.now(), 30) === '', pt2);
  // ② 오래 멈춘 진행 중 = 끝난 것으로 셈
  chk('② 진행 중 표시라도 31분 동안 기록 안 바뀜 = 끝남', LS.busyWhy(pr, Date.now() - 31 * 60000, Date.now(), 30) === '');
  // ④ 압축
  const pc = LS.parseTail([Uq('일'), A('end_turn'), JSON.stringify({ type: 'system', subtype: 'compact_boundary' }), JSON.stringify({ type: 'user', isCompactSummary: true, message: { content: '요약' } })].join('\n'));
  chk('④ 마지막 응답 뒤 압축 표시 = 압축함', pc.compacted === true && LS.busyWhy(pc, Date.now(), Date.now(), 30) === '압축함', pc);
  const pc2 = LS.parseTail([JSON.stringify({ type: 'system', subtype: 'compact_boundary' }), Uq('다음'), A('end_turn')].join('\n'));
  chk('④ 압축 뒤 새 응답이 있으면 그 응답 맥락으로 판정(압축 표시 무시)', pc2.compacted === false, pc2);
  // scan 통합
  const fBusy = W('busy', [Uq('일'), A('tool_use', [{ type: 'tool_use', name: 'Read', input: {} }]), Ur()], 1);
  const fDone = W('done', [Uq('일'), A('end_turn')], 1);
  const fComp = W('comp', [Uq('일'), A('end_turn'), JSON.stringify({ type: 'system', subtype: 'compact_boundary' })], 1);
  const fStale = W('stale', [Uq('일'), A('tool_use', [{ type: 'tool_use', name: 'Read', input: {} }]), Ur()], 40);
  const fVm = W('vmsess', [Uq('일'), A('end_turn')], 1);
  const sc = async (extra) => { const held = []; const r = await LS.scan(Object.assign({ root, home, vibeDir, limit: 300000, idleMin: 30, held }, extra || {})); return { ids: r.map(x => path.basename(x.file, '.jsonl')).sort().join(','), held }; };
  LS._memo.clear();
  let r = await sc();
  chk('① ② ④ scan = 끝난 세션(done)과 오래 멈춘 세션(stale)만, 진행 중(busy)과 압축(comp) 뺌', r.ids === 'done,stale,vmsess', r);
  chk('① ④ 뺀 사유 기록', r.held.some(h => /busy/.test(h.file) && h.why === '응답 진행 중') && r.held.some(h => /comp/.test(h.file) && h.why === '압축함'), r.held);
  // ⑤ VMA 창 응답 중
  r = await sc({ vm: [{ session: 'vmsess', win: 'VMA', busy: true }] });
  chk('⑤ VMA 창 응답 중 = 뺌', !r.ids.includes('vmsess') && r.held.some(h => /vmsess/.test(h.file) && h.why === '응답 진행 중'), r);
  r = await sc({ vm: [{ session: 'vmsess', win: 'VMA', busy: false }] });
  chk('⑤ VMA 창 응답 끝 = 올림(창 표시 VMA)', r.ids.includes('vmsess'), r);
  // ③ 보류
  const z = LS.snooze({ vibeDir, file: fDone });
  chk('③ 보류 기록 = 1시간', z.until - z.at === LS.SNOOZE_MS && LS.SNOOZE_MS === 3600000, z);
  r = await sc();
  chk('③ 보류한 세션은 알림에서 뺌', !r.ids.includes('done') && r.held.some(h => /done/.test(h.file) && h.why === '보류'), r);
  r = await sc({ now: Date.now() + LS.SNOOZE_MS + 60000 });
  chk('③ 1시간 지나면 다시 올림', r.ids.includes('done'), r);
  // ⑥ 화면, 처리기 문구
  const oc = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8'); const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('⑥ 단추 3종(보류, 지우기, 새 세션)과 메시지 3종', /snooze:\['보류'/.test(oc) && /clear:\['지우기'/.test(oc) && /new:\['새 세션'/.test(oc) && /return b\('snooze'\)\+b\('clear'\)\+b\('new'\);/.test(oc) && oc.includes("'orch:longSnooze':act==='clear'?'orch:longClear':'orch:longNew'"));
  chk('⑥ 상황판 줄과 ORBIT 팝업 둘 다 단추', oc.includes("longBtns(i,'data-lx')") && oc.includes("longBtns(n,'data-ja')") && oc.includes("if(r.kind==='long'&&/^(snooze|clear|new)$/.test(btn.dataset.act))"));
  chk('⑥ 처리기 3종 + VMA 응답 중 표시', wb.includes("case 'orch:longSnooze': case 'orch:longClear': case 'orch:longNew':") && wb.includes('busy: !!w.claudeProc }))'));
  { const a = wb.indexOf("case 'orch:longSnooze': case 'orch:longClear': case 'orch:longNew':"); const seg = wb.slice(a, wb.indexOf("const ep = m.entrypoint === 'claude-vscode'", a));
    chk('⑥ VMA 새 세션 = 새 창(fresh), 열린 VMA 를 앞으로만 가져오지 않음(12-08 결함)', a > 0 && seg.includes('open(wb.api, { free: true, fresh: true })') && !seg.includes('open(wb.api, { free: true });'));
    const o = wb.slice(wb.indexOf('function open(api, opts) {')); chk('⑥ open(): fresh 면 기존 창 찾기를 건너뜀', /if \(!orch && !fresh\) \{/.test(o.slice(0, 2000))); }
  try { fs.rmSync(home, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
