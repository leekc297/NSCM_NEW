// 지금 고치는 파일 확인(orch-busy.js, 2026-11-30 사용자 지시). 임시 저장소와 임시 홈만 쓴다
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const B = require(path.join(dir, 'orch-busy'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'busy-')); const home = fs.mkdtempSync(path.join(os.tmpdir(), 'busyh-')); const vibeDir = path.join(root, '.vibe');
const W = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); };
for (const f of ['tools/Harness/verify/a.py', 'tools/Harness/verify/b.py', 'tools/Harness/verify/c.py', 'tools/VibeManager/d.js']) W(path.join(root, f), 'x');
W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: {} });
const now = Date.now(); const iso = m => new Date(now - m * 60000).toISOString();
const line = (min, entry, name, input) => JSON.stringify({ type: 'assistant', entrypoint: entry, timestamp: iso(min), sessionId: 'sess1234-aa', message: { content: [{ type: 'tool_use', name, input }] } });
const key = root.replace(/[^A-Za-z0-9]/g, '-');
W(path.join(home, '.claude', 'projects', key, 's1.jsonl'), [
  line(5, 'claude-desktop', 'Edit', { file_path: path.join(root, 'tools', 'Harness', 'verify', 'a.py') }),
  line(45, 'claude-desktop', 'Edit', { file_path: path.join(root, 'tools', 'VibeManager', 'd.js') }),
  line(3, 'sdk-cli', 'Edit', { file_path: path.join(root, 'tools', 'VibeManager', 'd.js') }),
  line(4, 'claude-vscode', 'Bash', { command: "python - <<'E'\nopen(r'" + path.join(root, 'tools', 'Harness', 'verify', 'b.py') + "','w').write('x')\nE" }),
  line(4, 'claude-desktop', 'Bash', { command: 'grep -n x tools/Harness/verify/c.py' }),
  '{깨진 줄 "tool_use"'].join('\n'));
const P = { root, vibeDir };
let r = B.collect(P, { now, home, fresh: true, proposals: [] });
chk('세션 편집: 30분 안 Edit(a.py)와 쓰는 명령(b.py)만', r.map(x => x.file).sort().join(',') === 'tools/Harness/verify/a.py,tools/Harness/verify/b.py', JSON.stringify(r));
chk('읽기 명령(c.py), 45분 전 편집, VMO 실행(sdk-cli)은 뺌', !r.some(x => /c\.py|d\.js/.test(x.file)));
W(path.join(home, '.claude', 'projects', key, 's2.jsonl'), line(2, 'claude-desktop', 'Write', { file_path: 'C:/Temp/scratch/p.py', content: "p=r'C:\\Projects\\X\\tools\\Harness\\verify\\c.py'\nio.open(p,'w').write(s)" }));
r = B.collect(P, { now, home, fresh: true, proposals: [] });
chk('저장소 밖 패치 스크립트에 적힌 저장소 파일', r.some(x => x.file === 'tools/Harness/verify/c.py'));
W(path.join(home, '.claude', 'projects', key, 's3.jsonl'), [JSON.stringify({ type: 'user', entrypoint: 'claude-vscode', timestamp: iso(2), message: { content: '[실행 룰 A-13] .claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 개선안 반영' } }), line(1, 'claude-vscode', 'Edit', { file_path: path.join(root, 'tools', 'VibeManager', 'd.js') })].join('\n'));
chk('VMO 가 띄운 실행(첫 요청 vm-orchestra.md 글)은 세션으로 보지 않음', !B.collect(P, { now, home, fresh: true, proposals: [] }).some(x => /d\.js/.test(x.file)));
// 2026-11-30 개선안 20261130104059_SELF_2(R285): 실행 룰 A-13 글은 VM, VMW 실행에도 붙음. Workbench 실행은 목록에 넣고 VMO 실행만 뺌
{
  const NOTE = require(path.join(dir, 'run-rule')).NOTE; const f5 = path.join(home, '.claude', 'projects', key, 's5.jsonl'); const ed = e => line(1, e, 'Edit', { file_path: path.join(root, 'tools', 'VibeManager', 'd.js') });
  const run = (entry, text) => { W(f5, [JSON.stringify({ type: 'queue-operation', operation: 'enqueue' }), JSON.stringify({ parentUuid: null, type: 'user', message: { role: 'user', content: [{ type: 'text', text }] }, entrypoint: entry }), ed(entry)].join('\n')); return B.collect(P, { now, home, fresh: true, proposals: [] }).some(x => /d\.js/.test(x.file)); };
  for (const e of ['sdk-cli', 'claude-vscode']) {
    chk(`Workbench 실행(DB MODE 글 + 실행 룰)은 목록에 넣음 ${e}`, run(e, '[작업 모드 = DB MODE, 환경설정 값]\n' + NOTE + '\n[화면 SSP0046] 보완'));
    chk(`Workbench 실행(UI/DB MODE, 앞 글 없음)도 넣음 ${e}`, run(e, NOTE + '\n화면 DMF0004 분석'));
    chk(`사람 세션 가져오기 목록에는 Workbench 실행 없음 ${e}`, !B.sessions(root, { home }).some(x => x.id === 's5'));
    chk(`VMO 실행 글 5종은 뺌 ${e}`, ['.claude/agents/vm-orchestra.md 의 지킬 것을 따른다.', '.claude/agents/vm-orchestra.md 의 조치 등급과 지킬 것을 따른다.', '.claude/agents/vm-orchestra.md 를 먼저 읽고 그 순서', '[보완 절차(사용자 지시 2026-11-30)] 전체', '[지금 다른 작업이 고치는 파일(세션 기록)]'].every(v => !run(e, NOTE + '\n\n' + v)));
    chk(`VMO 글이 6000자 뒤에 있어도 뺌 ${e}`, !run(e, NOTE + '가'.repeat(8000) + '\n.claude/agents/vm-orchestra.md 의 지킬 것을 따른다.'));
  }
  chk('sdk-cli 이고 실행 룰 글이 없으면 뺌', !run('sdk-cli', '다른 도구 호출'));
  // 2026-12-10 개선안 20261201140640_SELF(R332): 실행 금지 요청 규칙 17) 이 붙고 1) ~ 16) 은 그대로
  chk('실행 룰 17) 쿼리만 요청 = DB 실행 없음, 미실행 표시', /17\) 사용자가 실행하지 말라고 하거나 쿼리만 달라고 하면 DB 실행\(SELECT, EXPLAIN PLAN, CALL, EXEC, DML 포함\) 없이/.test(NOTE) && /미실행으로 적음/.test(NOTE) && /8\) 산출물 자체 검증은 보고 전/.test(NOTE) && /16\) 보고는/.test(NOTE) && NOTE.indexOf('16) ') < NOTE.indexOf('17) '));
  // 2026-12-16 개선안 20261213054401_SELF(R571): 18) 창 다시 로드 뒤 확인은 남은 항목에서 뺌, 1) ~ 17) 은 그대로
  chk('실행 룰 18) 창 다시 로드 확인은 남은 항목에 넣지 않음', /18\) VS Code 창 다시 로드 뒤 실제 창 확인은 남은 항목에 넣지 않고 본문에 1줄만 적음\(A-19\)/.test(NOTE) && /남은 항목이 1건이라도 있으면 완료라고 쓰지 않고/.test(NOTE) && NOTE.indexOf('17) ') < NOTE.indexOf('18) '));
  fs.rmSync(f5);
}
W(path.join(home, '.claude', 'projects', key, 's4.jsonl'), [JSON.stringify({ type: 'custom-title', customTitle: '보완 세션' }), JSON.stringify({ type: 'last-prompt', lastPrompt: '계속 진행' }), line(1, 'claude-desktop', 'Edit', { file_path: path.join(root, 'tools', 'VibeManager', 'd.js') })].join('\n'));
{ const ss = B.sessions(root, { home }); const s4 = ss.find(x => x.id === 's4'); chk('세션 목록: 제목, 마지막 요청, VMO 실행 제외', s4 && s4.title === '보완 세션' && s4.ask === '계속 진행' && !ss.some(x => x.id === 's3'), JSON.stringify(ss.map(x => x.id))); }
fs.rmSync(path.join(home, '.claude', 'projects', key, 's4.jsonl'));
const ps = [{ id: '1', status: 'pending', claimedBy: 'S-A', autoWaitMs: now + 1e6, targets: ['tools/VibeManager/d.js (신규)', 'tools/VibeManager/test/t_x.js'] }, { id: '2', status: 'applying', targets: ['tools/Harness/verify/a.py'] }, { id: '3', status: 'pending', claimedBy: 'S-B', autoWaitMs: now - 1, targets: ['tools/q.js'] }, { id: '4', status: 'pending', targets: ['tools/z.js'] }];
const pb = B.propBusy(ps, { now });
chk('맡은 안(만료 제외)과 반영 중 안, 시험 파일 제외', pb.map(x => x.file).join(',') === 'tools/VibeManager/d.js,tools/Harness/verify/a.py', JSON.stringify(pb));
chk('자기 안은 뺌', B.propBusy(ps, { now, excludeId: '2' }).length === 1);
chk('겹침: 대소문자, 역슬래시, 신규 표시 무시 · 기록 문서와 시험 파일은 겹침 아님', B.overlap(['tools\\harness\\verify\\A.py (신규)', 'Doc/verify/_ENGINE_MASTER.md', 'tools/VibeManager/test/t_y.js'], [{ file: 'tools/Harness/verify/a.py' }, { file: 'Doc/verify/_ENGINE_MASTER.md' }, { file: 'tools/VibeManager/test/t_y.js' }]).length === 1);
const nt = B.note(P, { now, home, fresh: true, proposals: ps });
chk('요청 앞 글: 세션과 개선안을 묶어 적음', /sess1234: /.test(nt) && /S-A 1: tools\/VibeManager\/d\.js/.test(nt) && /VMO 반영 2/.test(nt));
// 2026-12-02 개선안 20261201001316_SELF: VM, VMW 용 머리글(wb)과 자기 세션 제외(excludeSession)를 인자로 받음
{
  const f6 = path.join(home, '.claude', 'projects', key, 's6.jsonl'); const o = { now, home, fresh: true, proposals: [] }; const H = '[지금 다른 작업이 고치는 파일(', HW = '[다른 작업이 지금 고치는 파일('; const A = 'tools/Harness/verify/a.py';
  const n0 = B.note(P, o), n1 = B.note(P, Object.assign({ wb: true }, o));
  chk('머리글: 기본 = VMO 용, wb = VM, VMW 용(나머지 글은 같음)', n0.startsWith(H) && n1.startsWith(HW) && n1.replace(HW, H) === n0);
  const listed = t => { W(f6, [JSON.stringify({ type: 'user', entrypoint: 'sdk-cli', message: { content: require(path.join(dir, 'run-rule')).NOTE + '\n' + t } }), line(1, 'sdk-cli', 'Edit', { file_path: path.join(root, 'tools', 'VibeManager', 'd.js') })].join('\n')); return B.collect(P, o).some(x => /d\.js/.test(x.file)); };
  chk('wb 머리글이 붙은 실행의 편집은 목록에 남고 기본 머리글이 붙은 실행은 빠짐', listed(n1) && !listed(n0)); fs.rmSync(f6);
  chk('자기 세션 제외: 전체 ID, 앞 8자', B.note(P, Object.assign({ excludeSession: 'sess1234-aa' }, o)) === '' && B.sessionEdits(root, { now, home, excludeSession: 'sess1234' }).length === 0);
  chk('다른 세션 ID, 빈 값은 빼지 않음', ['other999-bb', '', null, undefined].every(v => B.note(P, Object.assign({ excludeSession: v }, o)) === n0));
  W(f6, line(20, 'claude-desktop', 'Edit', { file_path: path.join(root, A) }).replace('sess1234-aa', 'other999-bb'));
  const r6 = B.collect(P, Object.assign({ excludeSession: 'sess1234-aa' }, o));
  chk('같은 파일을 자기 세션이 더 늦게 고쳤어도 다른 세션 편집은 남음', r6.length === 1 && r6[0].file === A && r6[0].by === 'other999', JSON.stringify(r6));
  B._memo.clear(); const nf = Object.assign({}, o, { fresh: false }); const all = B.collect(P, nf).length;
  chk('60초 기억은 excludeSession 마다 따로', all > 1 && B.collect(P, Object.assign({ excludeSession: 'sess1234-aa' }, nf)).length === 1 && B.collect(P, nf).length === all); B._memo.clear();
  chk('맡은 안과 반영 중 안은 excludeSession 과 무관하게 남음', /S-A 1: /.test(B.note(P, Object.assign({}, o, { proposals: ps, excludeSession: 'sess1234-aa' }))));
  fs.rmSync(f6);
}
W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: { busyCheck: false } });
chk('끄기(busyCheck false) = 빈 글', B.note(P, { now, home, fresh: true, proposals: ps }) === '');
W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: {} });
chk('고치는 것이 없으면 빈 글', B.note(P, { now: now + 9e6, home, fresh: true, proposals: [] }) === '');
// 2026-12-11 개선안 20261205202751_SELF(R415): sessionsAsync, noteAsync = offthread 켬이면 worker, 꺼짐이면 종전 동기 호출. 결과는 동기 호출과 같음
(async () => {
  W(path.join(home, '.claude', 'projects', key, 's7.jsonl'), [JSON.stringify({ type: 'custom-title', customTitle: '비동기 세션' }), line(1, 'claude-desktop', 'Edit', { file_path: path.join(root, 'tools', 'VibeManager', 'd.js') })].join('\n'));
  const o = { now, home, fresh: true, proposals: ps }; const ns = B.note(P, o), ss = JSON.stringify(B.sessions(root, { home }));
  chk('동기 기준값이 비어 있지 않음(s7 세션, 맡은 안)', ns !== '' && /s7/.test(ss), ss);
  const OT = require(path.join(dir, 'offthread')); OT.enable(false);
  chk('offthread 꺼짐: noteAsync, sessionsAsync = 동기 결과', (await B.noteAsync(P, o)) === ns && JSON.stringify(await B.sessionsAsync(root, { home })) === ss);
  if (OT.enable(true)) {
    try {
      const n2 = await B.noteAsync(Object.assign({ fn() { } }, P), o), s2 = JSON.stringify(await B.sessionsAsync(root, { home }));
      const st = OT.status().pools.busy;
      chk('offthread 켬: worker busy 에서 돌고 결과는 동기와 같음', n2 === ns && s2 === ss && st && st.calls === 2, JSON.stringify({ st, same: [n2 === ns, s2 === ss] }));
    } finally { OT.enable(false); }
  } else chk('worker_threads 없음: 켬 시험 건너뜀', true);
})().catch(e => chk('비동기 호출 예외 없음', false, String(e && e.stack || e))).finally(() => {
  fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(home, { recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
});
