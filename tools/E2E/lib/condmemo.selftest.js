// condmemo(2026-12-01 행이 나온 조회조건 재사용) 자체 시험. 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..', '..', '..');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(ROOT, 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const load = () => { const m = { exports: {} }; new Function('module', 'exports', 'require', '__dirname', ts.transpileModule(fs.readFileSync(path.join(__dirname, 'condmemo.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020', esModuleInterop: true } }).outputText)(m, m.exports, require, __dirname); return m.exports; };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cmemo-')); const F = path.join(dir, 'a', '_cond_memo.jsonl'); process.env.COND_MEMO_FILE = F; delete process.env.CL_MUTATE; delete process.env.COND_RUN_ID;
process.env.VERIFY_ID = 'SSP0005'; process.env.VERIFY_RUN_ID = 'R1'; let c = load(); let fail = 0; const chk = (n, v) => { console.log(v ? 'PASS' : 'FAIL', n); if (!v) fail++; };
chk('파일 없음 = null', c.findMemo(['SSP0005|A']) === null);
c.saveMemo('SSP0005|A', { via: 'v1', req: { label: 'Company', idx: 4 } }); c.saveMemo('SSP0005|X', { via: 'none', none: true });
c = load(); // 작업자가 다시 뜬 것과 같음
chk('새 작업자가 같은 조건을 읽음', (c.findMemo(['SSP0005|A']) || {}).req.idx === 4); chk('대안 없음은 파일에 쓰지 않음', c.findMemo(['SSP0005|X']) === null);
chk('최소 행 수 표시가 달라도 같은 시트 조건을 찾음', (c.findMemo(['SSP0005#min3|A']) || {}).via === 'v1'); chk('다른 시트는 찾지 않음', c.findMemo(['SSP0005|B']) === null); chk('같이 나간 조회의 시트 후보로 찾음', (c.findMemo(['SSP0005|calendar', 'SSP0005|A']) || {}).via === 'v1');
c.saveMemo('SSP0005|A', { via: 'v2', div: '81' }); chk('가장 최근 것', c.findMemo(['SSP0005|A']).via === 'v2');
process.env.VERIFY_RUN_ID = 'R2'; chk('다른 실행 7일 안 = 씀', c.findMemo(['SSP0005|A']).via === 'v2'); c.saveMemo('SSP0005|A', { via: 'v3', div: '40' }); process.env.VERIFY_RUN_ID = 'R1'; chk('같은 실행 먼저', c.findMemo(['SSP0005|A']).via === 'v2');
fs.appendFileSync(F, JSON.stringify({ t: 'memo', run: 'R0', ms: Date.now() - 8 * 86400000, key: 'SSP0005|Z', memo: { via: 'old' } }) + '\n{"t":"me'); chk('7일 지난 것, 쓰다 만 줄 = 버림', c.findMemo(['SSP0005|Z']) === null); fs.appendFileSync(F, '\n');
c.noteZero('SSP0005|A', 'div:81', 'u1'); chk('0행 후보: 같은 실행, 같은 계정', c.zeroSet(['SSP0005#min2|A'], 'u1').has('div:81')); chk('0행 후보: 다른 계정 = 아님', c.zeroSet(['SSP0005|A'], 'u2').size === 0); process.env.VERIFY_RUN_ID = 'R2'; chk('0행 후보: 다른 실행 = 아님', c.zeroSet(['SSP0005|A'], 'u1').size === 0); process.env.VERIFY_RUN_ID = 'R1';
const now = Date.now(); const K = (o) => Object.assign({ menu: 'SSP0005', sheet: 'A', btn: 'SEARCH', body: '{"c": "AE00"}', at: new Date(now - 4000).toISOString(), rows: 0, rowsSure: true, done: true, doneAt: now - 3000 }, o); const cal = K({ sheet: 'calendar', body: '{}', rows: 436 });
const s = c.emptySig([K(), cal], now - 5000); chk('제목 조회에 행이 있어도 본 조회 0행이면 지문', !!s); c.noteEmpty(s); c = load(); chk('같은 응답 묶음 = 아는 0행', c.knownEmpty(c.emptySig([cal, K(), cal], now - 5000)));
chk('저장 뒤 본 조회에 행이 생기면 다른 묶음', !c.knownEmpty(c.emptySig([K({ rows: 1 }), cal], now - 5000))); chk('조건이 다르면 다른 묶음', !c.knownEmpty(c.emptySig([K({ body: '{"c":"HQ00"}' }), cal], now - 5000)));
chk('응답 처리 중, 행 수 모름 = 지문 없음', c.emptySig([K({ done: false })], now - 5000) === '' && c.emptySig([K({ rowsSure: undefined, rows: null })], now - 5000) === '' && c.emptySig([cal], now - 5000) === '' && c.emptySig([], now) === ''); chk('저장 응답은 지문에서 뺌', c.emptySig([K(), cal, K({ btn: 'SAVE', rows: 3 })], now - 5000) === s);
process.env.VERIFY_RUN_ID = 'R2'; chk('아는 0행은 같은 실행에서만', !c.knownEmpty(s)); process.env.VERIFY_RUN_ID = 'R1';
chk('서버 0행 판정', c.serverZero([K(), cal]) && !c.serverZero([K({ rows: 7849 }), K({ sheet: 'x' })]) && !c.serverZero([]) && !c.serverZero([K({ done: false })]));
process.env.CL_MUTATE = 'x'; chk('변이 시험 = 읽지도 쓰지도 않음', c.findMemo(['SSP0005|A']) === null); delete process.env.CL_MUTATE; delete process.env.VERIFY_RUN_ID; chk('실행 번호 없음 = 쓰지 않음', c.findMemo(['SSP0005|A']) === null);
// 2026-12-02 20261202065118_SELF: eg_chain 은 COND_RUN_ID 만 받는다. 시험 = 켜짐, 둘 다 없음 = 꺼짐, VERIFY_RUN_ID 우선
const last = () => JSON.parse(fs.readFileSync(F, 'utf8').trim().split('\n').pop());
process.env.COND_RUN_ID = 'C1'; chk('COND_RUN_ID 만 있음 = 켜짐(읽기, 쓰기)', (c.findMemo(['SSP0005|A']) || {}).via === 'v3' && (c.saveMemo('SSP0005|C', { via: 'c1' }), last().run === 'C1' && last().key === 'SSP0005|C') && (c.noteZero('SSP0005|C', 'div:1', 'u1'), c.zeroSet(['SSP0005|C'], 'u1').has('div:1')));
delete process.env.COND_RUN_ID; const n0 = fs.readFileSync(F, 'utf8'); c.saveMemo('SSP0005|D', { via: 'd1' }); chk('둘 다 없음 = 꺼짐(읽기, 쓰기)', c.findMemo(['SSP0005|A']) === null && fs.readFileSync(F, 'utf8') === n0);
process.env.COND_RUN_ID = 'C1'; process.env.VERIFY_RUN_ID = 'R1'; c.saveMemo('SSP0005|E', { via: 'e1' }); chk('VERIFY_RUN_ID 우선', last().run === 'R1' && last().key === 'SSP0005|E' && c.findMemo(['SSP0005|A']).via === 'v2' && c.zeroSet(['SSP0005|C'], 'u1').size === 0); delete process.env.COND_RUN_ID; delete process.env.VERIFY_RUN_ID;
fs.rmSync(dir, { recursive: true, force: true }); console.log(fail ? `SOME FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
