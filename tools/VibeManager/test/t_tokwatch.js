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
const a = (content, cc, o) => { seq++; return JSON.stringify(Object.assign({ type: 'assistant', entrypoint: 'sdk-cli', sessionId: 'S', timestamp: iso(4), message: { id: 'm' + seq, usage: { input_tokens: 5, cache_read_input_tokens: 1000, cache_creation_input_tokens: cc || 100, output_tokens: 10 }, content } }, o || {})); };
const tu = (id, name, input) => ({ type: 'tool_use', id, name, input });
const tr = (id, len) => u([{ type: 'tool_result', tool_use_id: id, content: 'x'.repeat(len) }]);
const sess = (id, lines) => W(path.join(sd, id + '.jsonl'), lines.map(l => l.split('"sessionId":"S"').join(`"sessionId":"${id}"`)).join('\n') + '\n');
try {
  chk('kindOf: VMO 반영, 실패 진단, 점검, BATCH, VM 작업', T.kindOf(applyPrompt('X')) === 'vmo-apply' && T.kindOf(HEAD + '이번 일은 반영 실패 진단이다') === 'vmo-faildiag' && T.kindOf(HEAD + '이번 일은 자가진단 결과 진단') === 'vmo-check' && T.kindOf(HEAD + '이번 일은 BATCH JOB 항목') === 'vmo-batch' && T.kindOf('[실행 룰 A-13] 화면 작업') === 'vm' && T.kindOf('안녕') === 'other');
  chk('propOf: 글머리 다른 안 id 가 아니라 이번 일 뒤 첫 id', T.propOf(applyPrompt('20261204230921_SELF')) === '20261204230921_SELF');
  chk('callKey: Read 범위, Bash 숫자 #', T.callKey('Read', { file_path: 'C:\\a\\b.js', offset: 10, limit: 5 }) === 'Read C:/a/b.js:10+5' && T.callKey('Bash', { command: 'date +%H 12' }) === 'Bash date +%H #');
  // 같은 안 5개 세션(기준 4 넘음) + 그중 1개는 큰 결과, 같은 호출 반복, 중간 캐시 끊김
  for (let k = 0; k < 5; k++) sess(`ap${k}`, [u(applyPrompt('20261205000542_SELF')), a([tu('t1', 'Read', { file_path: 'C:/p/pack.json' })]), tr('t1', 30000), a([tu('t2', 'Read', { file_path: 'C:/p/pack.json' })]), tr('t2', 30000), a([]), a([], 60000), a([tu('e1', 'Edit', { file_path: 'C:/p/x.js' })])]);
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
