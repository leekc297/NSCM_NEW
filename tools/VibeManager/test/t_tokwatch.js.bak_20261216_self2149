// 2026-12-07 토큰 낭비 점검 S17(orch-tokwatch.js, orch-selfcheck.js s17) 시험. 임시 저장소, 임시 홈만 씀
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const T = require(path.join(dir, 'orch-tokwatch'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'twr-')); const home = fs.mkdtempSync(path.join(os.tmpdir(), 'twh-'));
const W = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v); };
const key = root.replace(/\\/g, '/').replace(/[^A-Za-z0-9]/g, '-').toLowerCase(); const sd = path.join(home, '.claude', 'projects', key);
const now = Date.now(); const iso = m => new Date(now - m * 60000).toISOString();
let seq = 0;
const HEAD = '[실행 룰 A-13] .claude/agents/vm-orchestra.md 의 지킬 것을 따른다. [지금 다른 작업이 고치는 파일(20261201113001_SELF)]\n';
const applyPrompt = id => `${HEAD}이번 일은 사용자가 승인한 개선안 반영이다.\n승인 범위 = 아래 개선안\n.vibe/orch/proposals/${id}.json`;
const u = (t, o) => JSON.stringify(Object.assign({ type: 'user', entrypoint: 'sdk-cli', sessionId: 'S', timestamp: iso(5), message: { content: t } }, o || {}));
const a = (content, cc, o, cr) => { seq++; return JSON.stringify(Object.assign({ type: 'assistant', entrypoint: 'sdk-cli', sessionId: 'S', timestamp: iso(4), message: { id: 'm' + seq, usage: { input_tokens: 5, cache_read_input_tokens: cr == null ? 1000 : cr, cache_creation_input_tokens: cc || 100, output_tokens: 10 }, content } }, o || {})); };
const tu = (id, name, input) => ({ type: 'tool_use', id, name, input });
const tr = (id, len) => u([{ type: 'tool_result', tool_use_id: id, content: 'x'.repeat(len) }]);
const sess = (id, lines) => W(path.join(sd, id + '.jsonl'), lines.map(l => l.split('"sessionId":"S"').join(`"sessionId":"${id}"`)).join('\n') + '\n');
try {
  chk('kindOf: VMO 반영, 실패 진단, 점검, BATCH, VM 작업', T.kindOf(applyPrompt('X')) === 'vmo-apply' && T.kindOf(HEAD + '이번 일은 반영 실패 진단이다') === 'vmo-faildiag' && T.kindOf(HEAD + '이번 일은 자가진단 결과 진단') === 'vmo-check' && T.kindOf(HEAD + '이번 일은 BATCH JOB 항목') === 'vmo-batch' && T.kindOf('[실행 룰 A-13] 화면 작업') === 'vm' && T.kindOf('안녕') === 'other');
  chk('propOf: 글머리 다른 안 id 가 아니라 이번 일 뒤 첫 id', T.propOf(applyPrompt('20261204230921_SELF')) === '20261204230921_SELF');
  chk('callKey: Read 범위, Bash 숫자 #', T.callKey('Read', { file_path: 'C:\\a\\b.js', offset: 10, limit: 5 }) === 'Read C:/a/b.js:10+5' && T.callKey('Bash', { command: 'date +%H 12' }) === 'Bash date +%H #');
  // 같은 안 5개 세션(기준 4 넘음) + 그중 1개는 큰 결과, 같은 호출 반복, 중간 캐시 끊김
  for (let k = 0; k < 5; k++) sess(`ap${k}`, [u(applyPrompt('20261205000542_SELF')), a([tu('t1', 'Read', { file_path: 'C:/p/pack.json' })]), tr('t1', 30000), a([tu('t2', 'Read', { file_path: 'C:/p/pack.json' })]), tr('t2', 30000), a([]), a([], 60000, null, 100), a([tu('e1', 'Edit', { file_path: 'C:/p/x.js' })])]);
  // 편집 없는 긴 반영 세션 3개(경고 기준 3)
  for (let k = 0; k < 3; k++) sess(`ne${k}`, [u(applyPrompt(`2026120610000${k}_SELF`))].concat(Array.from({ length: 12 }, () => a([{ type: 'text', text: '확인' }]))));
  // 사람 세션, 오래된 VM 세션, 하위 에이전트 줄은 제외
  sess('human1', [u('사람 요청', { entrypoint: 'claude-desktop' }), a([], 100, { entrypoint: 'claude-desktop' })]);
  sess('old1', [u(applyPrompt('20261205000542_SELF')), a([])]); const t = (now - 48 * 3600000) / 1000; fs.utimesSync(path.join(sd, 'old1.jsonl'), t, t);
  const r = T.scan({ root, home, now });
  const it = k => r.items.filter(x => x.key.startsWith(k));
  chk('창 안 VM 세션 8개(사람, 48시간 전 제외)', r.info.sessions === 8, r.info.sessions);
  chk('T1 같은 안 5개 세션 = 실패, 세션 이름과 보완 방향 문구', it('S17|T1|20261205000542_SELF').length === 1 && it('S17|T1')[0].level === 'fail' && /5개 세션/.test(it('S17|T1')[0].what) && /결과를 그대로 두고/.test(it('S17|T1')[0].detail), JSON.stringify(it('S17|T1')));
  chk('T2 pack.json 10번 큰 결과 = 경고(다시 읽은 양 기준 미만)', it('S17|T2').length === 1 && it('S17|T2')[0].level === 'warn' && /Read C:\/p\/pack\.json/.test(it('S17|T2')[0].what) && /10번/.test(it('S17|T2')[0].detail), JSON.stringify(it('S17|T2')));
  const r2 = T.scan({ root, home, now, tokBigTokens: 1000 }); chk('T2 다시 읽은 양이 기준 이상이면 실패', r2.items.find(x => x.key.startsWith('S17|T2')).level === 'fail');
  chk('T3 편집 없는 긴 반영 세션 3개 = 경고, 8개 기준 낮추면 실패', it('S17|T3').length === 1 && it('S17|T3')[0].level === 'warn' && T.scan({ root, home, now, tokNoEditMax: 3 }).items.find(x => x.key === 'S17|T3').level === 'fail');
  chk('T4 같은 Read 반복 5번(기준 20 미만이면 없음, 5 로 낮추면 경고)', !it('S17|T4').length && T.scan({ root, home, now, tokSameCallWarn: 5 }).items.find(x => x.key === 'S17|T4').level === 'warn' && r.info.sameCalls === 5);
  chk('T5 중간 캐시 끊김 5번(기준 낮추면 경고)', r.info.cacheBreaks === 5 && T.scan({ root, home, now, tokCacheBreakWarn: 5 }).items.find(x => x.key === 'S17|T5').level === 'warn');
  chk('종류별 합계', r.info.byKind['vmo-apply'] && r.info.byKind['vmo-apply'].sessions === 8);
  chk('같은 파일 크기, 시각이면 다시 읽지 않음(memo)', T._memo.size >= 9);
  // 2026-12-14 안 20261212120851_INC: 반영 안 id = [개선안] 본문의 id. 앞에 먼저 반영된 안 목록이 있어도 그 id 를 쓰지 않음(별도 임시 홈)
  { const prior = '20261204233547_SELF'; const withList = id => `${HEAD}이번 일은 사용자가 승인한 개선안 반영이다.\n- 앞선 반영 ${prior}: 바뀐 파일 a.js\n\n[개선안]\n${JSON.stringify({ id, title: `[개선안] 본문에서 읽음. 앞선 안 ${prior}`, targets: ['a.js'] }, null, 2)}\n\n[반영 전부터 어긋난 항목]\nS2 t_x.js 실패`;
    const t1 = ids => { const h = fs.mkdtempSync(path.join(os.tmpdir(), 'twp-')); try { ids.forEach((id, k) => W(path.join(h, '.claude', 'projects', key, `p${k}.jsonl`), [u(withList(id), { sessionId: `p${k}` }), a([], 100, { sessionId: `p${k}` })].join('\n') + '\n')); const x = T.scan({ root, home: h, now }); return { n: x.info.sessions, keys: x.items.filter(y => y.key.startsWith('S17|T1')).map(y => y.key) }; } finally { fs.rmSync(h, { recursive: true, force: true }); } };
    const d = t1([0, 1, 2, 3, 4, 5].map(k => `2026120500210${k}_SELF`)); chk('T1: 앞선 안 목록이 같고 [개선안] id 가 다른 6개 세션 = 0건', d.n === 6 && d.keys.length === 0, JSON.stringify(d));
    const s = t1(Array(5).fill('20261205054334_SELF')); chk('T1: 앞선 안 목록이 있고 [개선안] id 가 같은 5개 세션 = 그 id 로 1건', s.n === 5 && s.keys.join() === 'S17|T1|20261205054334_SELF', JSON.stringify(s));
    // 안 20261213023714_INC: 앞선 안 목록의 다른 줄 모양 '- <id> <제목>'(세션 c291cd68 표본)
    const titled = `${HEAD}이번 일은 사용자가 승인한 개선안 반영이다.\n- ${prior} 앞선 안 제목\n\n[개선안]\n{\n  "id": "20261210192343_SELF",\n  "title": "x"\n}`;
    chk('propOf: 앞에 - <id> <제목> 줄이 있어도 [개선안] 본문 id', T.propOf(titled) === '20261210192343_SELF', T.propOf(titled));
    const old = `${HEAD}이번 일은 반영 실패 진단이다.\n대상 안 20261204230921_SELF, 앞선 안 ${prior}`;
    chk('propOf: [개선안] 이 없거나 그 뒤에 id 가 없으면 이번 일 뒤 첫 id', T.propOf(old) === '20261204230921_SELF' && T.propOf(`${old}\n[개선안]\n{ "title": "x" }`) === '20261204230921_SELF' && T.propOf(`[개선안]\n{ "id": "${prior}" }`) === ''); }
  // 2026-12-16 안 20261213114920_INC: T1 처음 = start 최솟값, 마지막 = end 최댓값, 한국 시각(파일 이름 순서와 시간 순서가 다른 5개 세션, 사건 20261213_114233_R12_ALL 값)
  { const h = fs.mkdtempSync(path.join(os.tmpdir(), 'twt-')); const pid = '20261212999999_SELF';
    const tm = [['2026-12-12T10:00:00Z', '2026-12-12T12:00:00Z'], ['2026-12-12T08:28:10Z', '2026-12-12T09:00:00Z'], ['2026-12-12T13:00:00Z', '2026-12-13T01:57:28Z'], ['2026-12-12T11:00:00Z', '2026-12-12T23:17:00Z'], ['2026-12-12T09:30:00Z', '2026-12-12T10:00:00Z']];
    try { tm.forEach(([s, e], k) => W(path.join(h, '.claude', 'projects', key, `q${k}.jsonl`), [u(applyPrompt(pid), { sessionId: `q${k}`, timestamp: s }), a([], 100, { sessionId: `q${k}`, timestamp: e })].join('\n') + '\n'));
      const x = T.scan({ root, home: h, now }).items.find(y => y.key === `S17|T1|${pid}`);
      chk('T1: 처음 = start 최솟값, 마지막 = end 최댓값(한국 시각)', !!x && /처음 2026-12-12 17:28, 마지막 2026-12-13 10:57\./.test(x.detail), x && x.detail.slice(0, 120));
    } finally { fs.rmSync(h, { recursive: true, force: true }); } }
  // 2026-12-16 안 20261212163356_SELF: T1 '편집 없음' = 편집 도구도 changed_files 도 없는 세션(T3 와 같은 기준). changed_files 만 있는 같은 안 세션 5개
  { const h = fs.mkdtempSync(path.join(os.tmpdir(), 'twc-')); const pid = '20261212888888_SELF'; const F3 = '```';
    const res = `반영함\n${F3}json\n${JSON.stringify({ applied: true, already_applied: false, changed_files: ['tools/VibeManager/a.js'] })}\n${F3}`;
    try { [0, 1, 2, 3, 4].forEach(k => W(path.join(h, '.claude', 'projects', key, `c${k}.jsonl`), [u(applyPrompt(pid), { sessionId: `c${k}` }), a([{ type: 'text', text: res }], 100, { sessionId: `c${k}` })].join('\n') + '\n'));
      const x = T.scan({ root, home: h, now }).items.find(y => y.key === `S17|T1|${pid}`);
      chk('T1: changed_files 만 있는 같은 안 세션 5개 = 편집 없음 0개', !!x && /편집 없음 0개/.test(x.detail), x && x.detail.slice(0, 120));
    } finally { fs.rmSync(h, { recursive: true, force: true }); } }
  // 2026-12-10 안 20261209044302_INC: T4 = 입력 전체 일치, 편집 뒤 명령 키 지움(세션 폴더 밖 파일로 summarize 만 부름)
  { const one = (n, lines) => { const f = path.join(root, 'same_' + n + '.jsonl'); W(f, lines.join('\n') + '\n'); return T.summarize(f, T.DEF); };
    const c1 = 'node tools/x.js ' + 'a'.repeat(80) + ' --one'; const c2 = 'node tools/x.js ' + 'a'.repeat(80) + ' --two';
    const s1 = one('b80', [u(applyPrompt('X')), a([tu('b1', 'Bash', { command: c1 })]), a([tu('b2', 'Bash', { command: c2 })])]);
    chk('T4: 앞 80자 같고 뒤가 다른 Bash 2개 = same 0(callKey 는 같음)', s1.same === 0 && T.callKey('Bash', { command: c1 }) === T.callKey('Bash', { command: c2 }), s1.same);
    const s2 = one('edit', [u(applyPrompt('X')), a([tu('c1', 'Bash', { command: 'node t.js' })]), a([tu('e9', 'Edit', { file_path: 'C:/p/y.js' })]), a([tu('c2', 'Bash', { command: 'node t.js' })]), a([tu('g1', 'Grep', { pattern: 'q', path: 'C:/p' })]), a([tu('e8', 'Edit', { file_path: 'C:/p/y.js' })]), a([tu('g2', 'Grep', { pattern: 'q', path: 'C:/p' })])]);
    chk('T4: 같은 Bash, Grep 사이에 Edit 가 있으면 same 0', s2.same === 0, s2.same);
    const s3 = one('read', [u(applyPrompt('X')), a([tu('r1', 'Read', { file_path: 'C:/p/z.js' })]), a([tu('r2', 'Read', { file_path: 'C:/p/z.js' })])]);
    chk('T4: 편집 없이 같은 Read 2번 = same 1', s3.same === 1, s3.same);
    const s4 = one('readother', [u(applyPrompt('X')), a([tu('r3', 'Read', { file_path: 'C:/p/z.js' })]), a([tu('e7', 'Edit', { file_path: 'C:/p/other.js' })]), a([tu('r4', 'Read', { file_path: 'C:/p/z.js' })])]);
    chk('T4: 다른 파일 편집 뒤 같은 Read = same 1(고친 파일의 Read 만 지움)', s4.same === 1, s4.same); }
  // 2026-12-10 안 20261210001840_INC: T5 끊김 = cache_read 감소 + 캐시 수명 안 + 압축 없음 + 모델 같음(세션 3db17d4d #131, #267, 155dda61 #6 표본)
  { const t0 = now - 30 * 3600000; let q = 0; const one = (n, lines) => { const f = path.join(root, 'cb_' + n + '.jsonl'); W(f, lines.join('\n') + '\n'); return T.summarize(f, T.DEF); };
    const m = (sec, cr, cc, x) => { q++; return JSON.stringify(Object.assign({ type: 'assistant', entrypoint: 'sdk-cli', sessionId: 'C', timestamp: new Date(t0 + sec * 1000).toISOString(), message: { id: 'cb' + q, model: (x && x.model) || 'claude-opus-5-5', usage: { input_tokens: 5, cache_read_input_tokens: cr, cache_creation_input_tokens: cc, output_tokens: 10 }, content: [] } })); };
    const head = [u(applyPrompt('X')), m(0, 20000, 300000), m(5, 330000, 10000), m(10, 340000, 16000)];
    const e1 = one('expire', head.concat([m(10 + 18998, 17202, 339000)]));
    chk('T5: 간격 18,998초(캐시 만료) = 끊김 0, 만료 1', e1.breaks === 0 && e1.cacheExpire === 1, JSON.stringify({ b: e1.breaks, e: e1.cacheExpire }));
    const cmpLine = JSON.stringify({ type: 'system', subtype: 'compact_boundary', entrypoint: 'sdk-cli', sessionId: 'C', timestamp: new Date(t0 + 40 * 1000).toISOString() });
    const e2 = one('compact', head.concat([cmpLine, u('요약', { isCompactSummary: true }), m(82, 17242, 120000)]));
    chk('T5: 압축 직후(간격 72초) = 끊김 0, 압축 1', e2.breaks === 0 && e2.cacheCompact === 1, JSON.stringify({ b: e2.breaks, c: e2.cacheCompact }));
    const e3 = one('kept', head.concat([m(27, 340500, 59945)]));
    chk('T5: cache_read 유지 + cc 6만 = 끊김 0(큰 새 입력은 T2)', e3.breaks === 0 && e3.cacheKept === 1, JSON.stringify({ b: e3.breaks, k: e3.cacheKept }));
    const e4 = one('break', head.concat([m(70, 17202, 339000)]));
    chk('T5: 간격 60초 + 압축 없음 + cache_read 340K→17K = 끊김 1', e4.breaks === 1 && e4.breakTok === 339000 && !e4.cacheExpire && !e4.cacheCompact, JSON.stringify({ b: e4.breaks }));
    const e5 = one('model', head.concat([m(70, 17202, 339000, { model: 'claude-sonnet-5-5' })]));
    chk('T5: 모델 바뀜 = 끊김 0, 모델 1', e5.breaks === 0 && e5.cacheModel === 1);
    const h1 = JSON.stringify({ type: 'assistant', entrypoint: 'sdk-cli', sessionId: 'C', timestamp: new Date(t0 + 12 * 1000).toISOString(), message: { id: 'cbh', model: 'claude-opus-5-5', usage: { input_tokens: 5, cache_read_input_tokens: 340000, cache_creation_input_tokens: 2000, cache_creation: { ephemeral_1h_input_tokens: 2000 }, output_tokens: 10 }, content: [] } });
    const e6 = one('ttl1h', head.concat([h1, m(12 + 1200, 17202, 339000)]));
    chk('T5: 1시간 캐시면 간격 1,200초도 수명 안 = 끊김 1', e6.breaks === 1 && !e6.cacheExpire, JSON.stringify({ b: e6.breaks, e: e6.cacheExpire })); }
  // 2026-12-12 안 20261209101257_INC: T3 = changed_files 가 있으면 편집, 편집 없는 이유 나눔(세션 0fb82c2d, 0446f00e, 532a307c, 05810b43, 70b984d3 표본). 따로 둔 홈에서 scan
  { const h3 = fs.mkdtempSync(path.join(os.tmpdir(), 'twh3-')); const d3 = path.join(h3, '.claude', 'projects', key); const F3 = '```';
    const js = o => `측정을 마침\n${F3}json\n${JSON.stringify(o)}\n${F3}`; const txt = t => a([{ type: 'text', text: t }]);
    const put = (id, tail) => { const f = path.join(d3, id + '.jsonl'); W(f, [u(applyPrompt('20261209092210_SELF'))].concat(Array.from({ length: 12 }, () => a([tu('p', 'Bash', { command: 'node m.js' })])), tail).join('\n') + '\n'); return T.summarize(f, T.DEF); };
    const m1 = put('meas', [txt(js({ applied: true, already_applied: false, changed_files: ['Doc/p12/flow_test.json'], note: `글 안 ${F3} 표시` }))]);
    chk('T3: 편집 도구 없이 changed_files 1개 = result, changed 1', m1.edits === 0 && m1.endState === 'result' && m1.applied && m1.changed === 1, JSON.stringify({ e: m1.endState, c: m1.changed }));
    const m2 = put('mon', [a([tu('w', 'Monitor', { command: 'x' })]), txt('Monitor 결과를 기다립니다.')]); const m3 = put('bg', [a([tu('w', 'Bash', { command: 'x', run_in_background: true })]), txt('끝날 때까지 기다립니다.')]);
    chk('T3: Monitor, run_in_background 뒤 결과 JSON 없이 끝남 = waitEnd', m2.endState === 'waitEnd' && m3.endState === 'waitEnd', `${m2.endState} ${m3.endState}`);
    const m4 = put('already', [txt(js({ applied: false, already_applied: true, changed_files: [''] }))]); chk('T3: already_applied = 이미 반영, 빈 이름은 changed 0', m4.endState === 'result' && m4.alreadyApplied && m4.changed === 0);
    const m5 = put('none', [txt('원인을 확인합니다.')]); chk('T3: 결과 JSON 없고 대기 아님 = noResult', m5.endState === 'noResult');
    const m6 = put('zero', [a([tu('w', 'Monitor', { command: 'x' })]), txt(js({ applied: false, changed_files: [] }))]); chk('T3: Monitor 를 썼어도 결과 JSON 이 있으면 result', m6.endState === 'result' && !m6.alreadyApplied);
    const x3 = T.scan({ root, home: h3, now }).items.find(x => x.key === 'S17|T3');
    chk('T3: 6개 중 측정 세션을 뺀 5개, 이유별 건수와 토큰', x3 && /세션 5개/.test(x3.what) && /이미 반영 1개 [\d.]+M, 백그라운드 대기 종료 2개 [\d.]+M, 결과 없이 끝남 1개 [\d.]+M, 결과 있고 바뀐 파일 0 1개 [\d.]+M/.test(x3.detail), x3 && x3.detail.slice(0, 160));
    fs.rmSync(h3, { recursive: true, force: true }); }
  // 2026-12-16 안 20261212182225_INC: T2 경고 횟수에서 줄 범위 Read 를 뺌, 실패 기준은 범위 포함(사건 20261212_181420_R12_ALL_2 표본: 세션 4개, 범위 지정 7번)
  { const h = fs.mkdtempSync(path.join(os.tmpdir(), 'twr2-')); const big = 'C:/p/huge.md';
    try { const rg = [[0, 1, 2], [3, 4], [5], [6]]; rg.forEach((ks, s) => W(path.join(h, '.claude', 'projects', key, `r${s}.jsonl`), [u(applyPrompt(`2026121600000${s}_SELF`), { sessionId: `r${s}` })].concat(...ks.map(q => [a([tu(`rg${s}_${q}`, 'Read', { file_path: big, offset: q * 400 + 1, limit: 400 })], 100, { sessionId: `r${s}` }), tr(`rg${s}_${q}`, 25000)]), [a([], 100, { sessionId: `r${s}` })]).join('\n') + '\n'));
      const t2 = x => x.items.filter(y => y.key.startsWith('S17|T2'));
      const g = T.scan({ root, home: h, now }); chk('T2: 세션 4개가 같은 파일을 서로 다른 범위로 7번 읽음 = 0건', t2(g).length === 0, JSON.stringify(t2(g)));
      const gf = t2(T.scan({ root, home: h, now, tokBigTokens: 1000 })); chk('T2: 같은 표본 tokBigTokens 낮춤 = 실패 1건, 범위 지정 7번, 통째 0번', gf.length === 1 && gf[0].level === 'fail' && /7번\(범위 지정 7번, 통째 0번\)/.test(gf[0].detail), JSON.stringify(gf.map(x => [x.level, x.detail.slice(0, 60)])));
    } finally { fs.rmSync(h, { recursive: true, force: true }); }
    const h2 = fs.mkdtempSync(path.join(os.tmpdir(), 'twr3-'));
    try { [0, 1, 2, 3, 4].forEach(s => W(path.join(h2, '.claude', 'projects', key, `f${s}.jsonl`), [u(applyPrompt(`2026121611111${s}_SELF`), { sessionId: `f${s}` }), a([tu(`fl${s}`, 'Read', { file_path: big })], 100, { sessionId: `f${s}` }), tr(`fl${s}`, 25000), a([], 100, { sessionId: `f${s}` })].join('\n') + '\n'));
      const w = T.scan({ root, home: h2, now }).items.filter(y => y.key.startsWith('S17|T2'));
      chk('T2: 통째 읽기 5번 = 경고 1건, lastAt 있음', w.length === 1 && w[0].level === 'warn' && /통째 5번/.test(w[0].detail) && !!w[0].lastAt, JSON.stringify(w.map(x => [x.level, x.lastAt])));
    } finally { fs.rmSync(h2, { recursive: true, force: true }); } }
  // 같은 안: escalate 는 lastAt 이 늦어질 때만 +1
  { const v4 = path.join(root, '.vibe4'); const v5 = path.join(root, '.vibe5'); const it1 = at => ({ items: [{ level: 'warn', what: '큰 결과', key: 'S17|T2|abc', lastAt: at }], info: {} });
    const same = [1, 2, 3].map(() => T.escalate(v4, it1('2026-12-12T05:48:00.000Z'))).pop(); const st4 = JSON.parse(fs.readFileSync(path.join(v4, 'orch', 'tokwatch', 'warn_streak.json'), 'utf8'))['S17|T2|abc'];
    chk('escalate: lastAt 같은 경고 3번 = 경고 유지, n 1, lastAt 저장', same.items[0].level === 'warn' && st4.n === 1 && st4.lastAt === '2026-12-12T05:48:00.000Z', JSON.stringify(st4));
    const later = ['2026-12-12T05:00:00.000Z', '2026-12-12T06:00:00.000Z', '2026-12-12T07:00:00.000Z'].map(t => T.escalate(v5, it1(t)));
    chk('escalate: lastAt 이 매번 늦어짐 = 1, 2번 경고, 3번째 실패', later[0].items[0].level === 'warn' && later[1].items[0].level === 'warn' && later[2].items[0].level === 'fail' && /경고 3번 연속/.test(later[2].items[0].what)); }
  // 하루 기록
  const vibe = path.join(root, '.vibe'); T.ledger(vibe, r, now); T.ledger(vibe, r, now);
  const daily = fs.readFileSync(path.join(vibe, 'orch', 'tokwatch', 'daily.jsonl'), 'utf8').trim().split('\n');
  chk('daily.jsonl 같은 날 1줄, latest.json', daily.length === 1 && JSON.parse(daily[0]).sessions === 8 && fs.existsSync(path.join(vibe, 'orch', 'tokwatch', 'latest.json')));
  // 자가진단 연결
  const sc = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
  chk('selfcheck: S17 이름, 가벼운 점검, RUN 등록', /S17: '토큰 낭비'/.test(sc) && /const LIGHT = \[[^\]]*'S17'/.test(sc) && /const RUN = \{ S17: s17,/.test(sc));
  chk('selfcheck: 스캔 간격 tokWatchMin, 끄기 tokWatchEnabled, harness tok* 키 전달', /tokWatchMin/.test(sc) && /tokWatchEnabled === false/.test(sc) && /\/\^tok\[A-Z\]\/\.test\(k\)/.test(sc));
  chk('dict: S17 설명', /S17: \['토큰 낭비\./.test(fs.readFileSync(path.join(dir, 'orch-dict.js'), 'utf8')));
  const NOTE = require(path.join(dir, 'run-rule')).NOTE; chk('run-rule 4-2 큰 원장, 큰 출력, 같은 호출', NOTE.includes('4-2) 2만 자 넘는 JSON, CSV, md 원장은 통째로 Read 하지 않고') && NOTE.includes('그 사이 편집이 없으면 다시 부르지 않음'));
  // 2026-12-08 토큰 보완: T6 첫 응답 맥락, 경고 연속 올림, 한도 멈춤 중 S17, VMO 호출 MCP 뺌, 설치 복사 스크립트
  chk('T6 첫 응답 맥락: 반영 세션 첫 응답 1105 < 기준 62000 = 없음, 기준 1000 이면 실패(중앙값, 세션 수)', !it('S17|T6').length && r.info.firstN === 8 && r.info.firstMed === 1105 && (() => { const x = T.scan({ root, home, now, tokFirstCtx: 1000 }).items.find(i => i.key === 'S17|T6'); return x && x.level === 'fail' && /중앙값 1105/.test(x.what); })());
  chk('T6 세션 수가 tokFirstMin 미만이면 판정 안 함', !T.scan({ root, home, now, tokFirstCtx: 1000, tokFirstMin: 9 }).items.some(i => i.key === 'S17|T6'));
  chk('DEF: tokFirstCtx 62000(12-08 실측 p90 61,101), tokWarnEscalate 3', T.DEF.tokFirstCtx === 62000 && T.DEF.tokWarnEscalate === 3 && T.DEF.tokFirstMin === 5);
  { const v3 = path.join(root, '.vibe3'); const base = { items: [{ level: 'warn', what: '같은 읽기', key: 'S17|T4' }, { level: 'fail', what: 'x', key: 'S17|T1|A' }], info: {} };
    const e1 = T.escalate(v3, base); const e2 = T.escalate(v3, base); const e3 = T.escalate(v3, base);
    const lv = e => e.items.find(i => i.key === 'S17|T4').level;
    chk('경고 연속 1, 2번 = 경고, 3번 = 실패(경고 3번 연속), 실패 항목은 그대로', lv(e1) === 'warn' && lv(e2) === 'warn' && lv(e3) === 'fail' && /경고 3번 연속/.test(e3.items.find(i => i.key === 'S17|T4').what) && e3.items.find(i => i.key === 'S17|T1|A').level === 'fail');
    const e4 = T.escalate(v3, { items: [], info: {} }); const e5 = T.escalate(v3, base);
    chk('경고가 한 번 빠지면 연속 횟수 처음부터', e4.items.length === 0 && lv(e5) === 'warn' && JSON.parse(fs.readFileSync(path.join(v3, 'orch', 'tokwatch', 'warn_streak.json'), 'utf8'))['S17|T4'].n === 1); }
  chk('check: 스캔 뒤 escalate 를 거쳐 기록', /res = escalate\(o\.vibeDir, res, o\.cfg\)/.test(fs.readFileSync(path.join(dir, 'orch-tokwatch.js'), 'utf8')));
  chk('selfcheck: AI 한도 멈춤 중 S17 차례면 run([S17]), 끄기 tokWatchOnAiStop', /if \(c0LimitS17\(\) && s17Due\(\) && !running && !applying\) \{ try \{ await run\(\['S17'\]/.test(sc) && /tokWatchOnAiStop !== false/.test(sc) && sc.indexOf("await run(['S17']") < sc.indexOf("say('auto', { text: 'AI 주간 한도가 멈춤 기준 아래로"));
  { const ag = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8'); chk('orch-agent runClaude: --strict-mcp-config(opts.mcp, harness agentMcp, mcp__ 허용 도구면 뺌)', /if \(!opts\.mcp && cfg\.agentMcp !== true && !\/mcp__\/\.test\(String\(opts\.allowedTools \|\| ALLOWED_TOOLS\)\)\) args\.push\('--strict-mcp-config'\);/.test(ag) && !/mcp__/.test((/const ALLOWED_TOOLS = '([^']*)'/.exec(ag) || [])[1] || 'mcp__')); }
  { const S = require(path.join(dir, 'scripts', 'sync_install.js')); const vmT = fs.mkdtempSync(path.join(os.tmpdir(), 'svm-')); const inst = fs.mkdtempSync(path.join(os.tmpdir(), 'sin-'));
    W(path.join(vmT, 'a.js'), 'module.exports = 1;\n'); W(path.join(vmT, 'bad.js'), 'module.exports = ;\n'); W(path.join(vmT, 'test', 'b.md'), '# b\n'); W(path.join(inst, 'test', 'b.md'), '# b\n');
    const d = S.sync(['a.js', 'bad.js', 'test/b.md', '../x.js', 'none.js'], { vm: vmT, dirs: [inst], dry: true });
    const s1 = S.sync(['a.js', 'bad.js', 'test/b.md'], { vm: vmT, dirs: [inst] });
    chk('sync_install: dry = 다름만, 복사 = 같음 확인, 구문 오류 .js 안 복사, .. 와 없는 파일 거부', d.diff.join() === 'a.js' && !fs.existsSync(path.join(inst, 'bad.js')) && d.syntax.join() === 'bad.js' && d.bad.join() === '../x.js,none.js' && s1.copied.join() === 'a.js' && s1.same.join() === 'test/b.md' && fs.readFileSync(path.join(inst, 'a.js'), 'utf8') === 'module.exports = 1;\n' && !fs.existsSync(path.join(inst, 'bad.js')));
    try { fs.rmSync(vmT, { recursive: true, force: true }); fs.rmSync(inst, { recursive: true, force: true }); } catch { } }
  chk('10_RULES_KEEP A-13 4-2', fs.readFileSync(path.join(dir, 'rules', '10_RULES_KEEP.md'), 'utf8').includes('4-2. 2만 자 넘는 JSON, CSV, md 원장은'));
} catch (e) { chk('예외 없음', false, e && e.stack); }
(async () => {
  // 자가진단 run(['S17']) 실제 호출(임시 저장소, 사건 연결 끔, 타이머 끔). 임시 저장소 이름의 세션 폴더는 없어 세션 0개
  try {
    const sc = require(path.join(dir, 'orch-selfcheck')); const vibe = path.join(root, '.vibe2');
    sc.init({ paths: () => ({ root, vibeDir: vibe }), timer: false, incidents: false, autoSync: false });
    const res = await sc.run(['S17'], '시험'); const s = res.checks.S17;
    chk('run S17: 결과 ok, 세션 0개, 스캔 시각, 하루 기록 파일', s && s.status === 'ok' && s.info.sessions === 0 && s.scanMsAt > 0 && fs.existsSync(path.join(vibe, 'orch', 'tokwatch', 'daily.jsonl')), JSON.stringify(s && { st: s.status, info: s.info, note: s.note }));
    const res2 = await sc.run(['S17'], '시험'); chk('run S17 다시: 간격(60분) 안이면 지난 스캔 결과', res2.checks.S17.scanMsAt === s.scanMsAt);
    sc.dispose && sc.dispose();
  } catch (e) { chk('run S17 예외 없음', false, e && e.stack); }
  fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(home, { recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
