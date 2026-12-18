// 개선안 20261128202935_SELF 시험: 결과 JSON 문법 오류 위치(행:열) · 같은 세션에 JSON 만 1회 다시 요청 · 큰 그림 점검, 컨설팅 기록 문구
//   임시 폴더, 실제 Claude 호출 없음(가짜 runClaude). 사용: node test/t_json_retry.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const agent = require(path.join(dir, 'orch-agent'));
const FENCE = '```';
// 77행 3열 오류: 2~76행 끝 쉼표 뒤 77행 '  }' (2026-11-28 11:57 로그와 같은 유형 · 끝 쉼표)
const lines = ['{']; for (let i = 2; i <= 76; i++) lines.push(`  "k${i}": ${i},`); lines.push('  }');
const BAD = `설명\n${FENCE}json\n${lines.join('\n')}\n${FENCE}`;
const GOOD = o => `${FENCE}json\n${JSON.stringify(o)}\n${FENCE}`;
(async () => {
  chk('jsonOrRetry, jsonParseError 내보냄', typeof agent.jsonOrRetry === 'function' && typeof agent.jsonParseError === 'function');
  const e = agent.jsonParseError(BAD);
  chk('괄호 누락 텍스트 오류 위치 77:3', e && e.pos === '77:3', JSON.stringify(e));
  chk('정상 JSON, 블록 없음 = null', agent.jsonParseError(GOOD({ a: 1 })) === null && agent.jsonParseError('블록 없음') === null);
  // 가짜 runClaude: 받은 인자를 기록하고 정해진 텍스트를 돌려줌
  const calls = []; let reply = GOOD({ summary: '고침', proposals: [] });
  const runner = async (pr, o) => { calls.push({ pr, o }); return { ok: true, text: reply, session: 's-2', log: 'r2.log' }; };
  const r1 = await agent.jsonOrRetry({ ok: true, text: BAD, session: 's-1' }, { label: '큰 그림 점검', runner, allowedTools: ['Read'] });
  chk('다시 받기 1회 · resume 인자 = 첫 세션', calls.length === 1 && calls[0].o.resume === 's-1' && !calls[0].o.runner, JSON.stringify(calls.map(c => c.o)));
  chk('다시 받기 지시문에 위치 77:3, JSON 1개만', /77:3/.test(calls[0].pr) && /고친 JSON 코드 블록 1개만 출력/.test(calls[0].pr), calls[0].pr);
  chk('다시 받은 JSON 사용', r1.retried && r1.out && r1.out.summary === '고침' && r1.err === null);
  calls.length = 0; reply = BAD;
  const r2 = await agent.jsonOrRetry({ ok: true, text: BAD, session: 's-1' }, { runner });
  chk('다시 받아도 오류면 재요청 1회로 끝(반복 없음)', calls.length === 1 && r2.retried && !r2.out && r2.err && r2.err.pos === '77:3', JSON.stringify({ n: calls.length, err: r2.err }));
  calls.length = 0;
  const r3 = await agent.jsonOrRetry({ ok: true, text: GOOD({ a: 1 }), session: 's-1' }, { runner });
  chk('정상 JSON = 재요청 없음', calls.length === 0 && r3.out && r3.out.a === 1 && !r3.retried);
  const r4 = await agent.jsonOrRetry({ ok: true, text: BAD, session: '' }, { runner });
  chk('세션 없음 = 재요청 없음, 오류 위치만', calls.length === 0 && !r4.retried && r4.err && r4.err.pos === '77:3');
  const r5 = await agent.jsonOrRetry({ ok: true, text: '블록 없음', session: 's-1' }, { runner });
  chk('JSON 블록 없음 = 재요청 없음', calls.length === 0 && !r5.retried && r5.err === null);

  // 큰 그림 점검, 컨설팅 기록 문구(임시 폴더)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jsonretry-')); const vibeDir = path.join(root, '.vibe'); const mem = path.join(root, 'mem');
  for (const d of [path.join(vibeDir, 'orch'), path.join(root, 'tools', 'Harness'), mem]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { visionRetired: false } })); // 2026-12-08 큰 그림 점검 끔(기본) 해제
  let claudeN = 0; const fixRun = async () => { claudeN++; return { ok: true, text: reply, session: 's-2', log: 'r2.log' }; };
  const fake = { withLock: async (id, fn) => fn(), say: () => { }, lastJsonBlock: agent.lastJsonBlock,
    jsonOrRetry: (r, o) => agent.jsonOrRetry(r, Object.assign({}, o, { runner: fixRun })),
    runClaude: async () => { claudeN++; return { ok: true, code: 0, text: BAD, session: 's-1', log: 'v.log', ms: 1 }; } };
  const imp = { list: () => [], add: () => ({ id: 'P1' }), digest: () => ({ events: 1 }) };
  const mods = { 'orch-agent': fake, 'orch-improve': imp, 'orch-selfcheck': { result: () => ({ checks: {} }) }, 'orch-watch': { list: () => [] }, 'orch-usercheck': { pendingPrompts: () => [] } };
  const v = require(path.join(dir, 'orch-vision'));
  v.init({ paths: () => ({ root, vibeDir }), vmDir: dir, memDir: mem, planFile: path.join(root, 'none.md'), mods, noTimer: true, settings: () => ({ visionEnabled: true, visionEveryDays: 1 }) });
  reply = BAD; claudeN = 0; const vr = await v.run(true);
  const vm = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'vision', 'meta.json'), 'utf8'));
  chk('큰 그림 점검: 다시 받기 실패 문구 · 호출 2회', !vr.ok && vm.lastResult === 'JSON 문법 오류 77:3, 다시 받기 실패' && claudeN === 2 && vm.retryLog === 'r2.log', `${vm.lastResult} / ${claudeN}`);
  reply = GOOD({ summary: '고침', purposes: [], proposals: [{ title: '안', evidence: 'e' }] }); claudeN = 0; const vr2 = await v.run(true);
  chk('큰 그림 점검: 다시 받은 JSON 으로 개선안 등록', vr2.ok && vr2.added === 1 && claudeN === 2, JSON.stringify(vr2));
  const cs = require(path.join(dir, 'orch-consult'));
  cs.init({ paths: () => ({ root, vibeDir }), noTimer: true, mods: { 'orch-agent': fake, 'orch-improve': imp } });
  reply = BAD; claudeN = 0; const cr = await cs.run(true);
  const cm = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'consult', 'meta.json'), 'utf8'));
  chk('컨설팅: 다시 받기 실패 문구 · 호출 2회', !cr.ok && cm.lastResult === 'JSON 문법 오류 77:3, 다시 받기 실패' && claudeN === 2, `${cm.lastResult} / ${claudeN}`);
  reply = GOOD({ summary: '고침', assessment: [], roadmap: [], proposals: [{ title: '안', evidence: 'e', targets: ['x'] }] }); claudeN = 0; const cr2 = await cs.run(true);
  chk('컨설팅: 다시 받은 JSON 으로 개선안 등록', cr2.ok && cr2.added === 1 && claudeN === 2, JSON.stringify(cr2));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
