// 개선안 20261209072450_SELF: 동시 실행에서만 실패한 시험(run_all.js parRerun)과 게이트에서 흔들린다고 뺀 시험을 원장(.vibe/orch/selfcheck/flaky_tests.jsonl)에 쌓고,
//   7일 안 같은 파일 2번 이상이면 S2 경고 항목(키 S2|flaky|<파일>). 판정(ok, 게이트)은 그대로. 사용: node test/t_selfcheck_flaky_ledger.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flakyled-')); const vibeDir = path.join(root, '.vibe'); const vm = path.join(root, 'tools', 'VibeManager');
  const Wf = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
  Wf('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { selfTestTimeoutSec: 60 } })); fs.mkdirSync(vibeDir, { recursive: true });
  // 가짜 run_all.js: RESULT 줄에 t_x.js 가 동시 실행 실패 뒤 단독 통과(parRerun)
  const RES = { files: [{ file: 't_x.js', ok: true, code: 0, pass: 3, fail: 0, failLines: [], last: 'ALL PASS', ms: 100, parRerun: '동시 실행 중 실패' }, { file: 't_y.js', ok: true, code: 0, pass: 2, fail: 0, failLines: [], last: 'ALL PASS', ms: 50 }], pass: 5, fail: 0, sec: 1, skipped: [], parRerun: [{ file: 't_x.js', first: { code: 1, failLines: ['FAIL x 값 다름'] } }] };
  Wf('tools/VibeManager/test/run_all.js', `console.log('ALL OK'); console.log('RESULT ' + ${JSON.stringify(JSON.stringify(RES))});\n`);
  const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: vm, timer: false, incidents: false, docStyle: false });
  const led = sc._flakyFile(); const lines = () => (fs.existsSync(led) ? fs.readFileSync(led, 'utf8').split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)) : []);
  const flaky = r => r.items.filter(x => x.key === 'S2|flaky|t_x.js');
  // 1) parRerun 1회 = 원장 1줄, 항목 0건, 판정 그대로
  const r1 = await sc._s2();
  chk('1 원장 경로 = .vibe/orch/selfcheck/flaky_tests.jsonl', led === path.join(vibeDir, 'orch', 'selfcheck', 'flaky_tests.jsonl'), led);
  chk('1 parRerun 1회 = 원장 1줄(src s2, 첫 실패 줄)', lines().length === 1 && lines()[0].file === 't_x.js' && lines()[0].src === 's2' && lines()[0].first === 'FAIL x 값 다름', JSON.stringify(lines()));
  chk('1 1회 = 흔들림 항목 0건, 상태 ok', flaky(r1).length === 0 && r1.status === 'ok', `${r1.status} ${r1.items.length}`);
  chk('1 info.parRerun 에 파일', JSON.stringify(r1.info.parRerun) === '["t_x.js"]');
  // 2) parRerun 2회 = 항목 1건(W), 실패 항목 없음, 재사용·동기화 조건(s2Pass) 참
  const r2 = await sc._s2(); const it = flaky(r2);
  chk('2 2회 = S2|flaky|t_x.js 항목 1건', it.length === 1 && it[0].level === 'warn' && /S2 t_x\.js 동시 실행에서 흔들림 2회/.test(it[0].what), JSON.stringify(it));
  chk('2 상세 = 첫 실패 줄, 마지막 시각', it[0] && /첫 실패 FAIL x 값 다름/.test(it[0].detail) && /마지막 /.test(it[0].detail), it[0] && it[0].detail);
  chk('2 실패 항목 없음(상태 warn, 판정 무변경)', r2.status === 'warn' && !r2.items.some(x => x.level !== 'warn'), r2.status);
  chk('2 원장 항목뿐인 경고 = s2Pass 참', sc._s2Pass(r2) === true);
  chk('2 다른 경고가 섞이면 s2Pass 거짓', sc._s2Pass({ status: 'warn', items: [{ level: 'warn', key: 'S2|slow|t_y.js' }] }) === false && sc._s2Pass({ status: 'fail', items: [] }) === false);
  // 3) 7일 밖 줄은 세지 않음
  const now = Date.now();
  chk('3 8일 뒤 기준 = 항목 0건', sc.flakyItems(now + 8 * 86400000).length === 0);
  // 4) 30일 지난 줄 제거
  const keepN = lines().length; fs.appendFileSync(led, JSON.stringify({ at: 'x', ms: now - 31 * 86400000, file: 't_old.js', first: 'FAIL old', src: 's2' }) + '\n');
  chk('4 쓰기 전 오래된 줄 있음', lines().some(x => x.file === 't_old.js'));
  sc.flakyNote([], now);
  chk('4 쓸 때 30일 지난 줄 제거', !lines().some(x => x.file === 't_old.js') && lines().length === keepN, JSON.stringify(lines().map(x => x.file)));
  // 5) flakyRecheck 가 뺀 시험 = 원장 1줄(src gate, 안 id)
  const { _flakyRecheck: flakyRecheck } = require(path.join(dir, 'orch-improve'));
  const T = f => `S2 ${f} 실패: exit 1 · PASS 1 · FAIL 1 · FAIL ${f} 값 다름`;
  const g = { ok: false, bad: ['S2'], text: 't', detail: [T('t_z.js'), T('t_w.js')], detailKeys: ['S2|t_z.js', 'S2|t_w.js'], keyText: [T('t_z.js'), T('t_w.js')] };
  const fsc = { flakyNote: sc.flakyNote, rerunTests: async files => ({ ok: false, files, failed: ['t_w.js'], detailKeys: ['S2|t_w.js'], keyText: [T('t_w.js')], sec: 1 }), gate: async () => g };
  const before = lines().length;
  const fr = await flakyRecheck({ sc: fsc, selfPre: { detail: [], detailKeys: [], keyText: [] }, g, newBad: g.detail.slice(), gOpt: {}, ctx: null, id: 'P_TEST' });
  const add = lines().slice(before);
  chk('5 flakyRecheck 판정 그대로(t_w 만 남음)', fr.mode === 'tests' && fr.newBad.length === 1 && /t_w\.js/.test(fr.newBad[0]), JSON.stringify(fr.newBad));
  chk('5 drop 기록 1줄(src gate, id, 파일)', add.length === 1 && add[0].file === 't_z.js' && add[0].src === 'gate' && add[0].id === 'P_TEST' && /exit 1/.test(add[0].first), JSON.stringify(add));
  // 6) 게이트 전체 다시 실행 경로의 drop 도 기록
  const fsc2 = { flakyNote: sc.flakyNote, rerunTests: async () => null, gate: async () => ({ ok: false, detail: [T('t_w.js')], detailKeys: ['S2|t_w.js'], keyText: [T('t_w.js')] }) };
  const b2 = lines().length; await flakyRecheck({ sc: fsc2, selfPre: { detail: [], detailKeys: [], keyText: [] }, g, newBad: g.detail.slice(), gOpt: {}, ctx: null, id: 'P_TEST2' });
  const add2 = lines().slice(b2); chk('6 게이트 전체 경로 drop 1줄', add2.length === 1 && add2[0].file === 't_z.js' && add2[0].id === 'P_TEST2', JSON.stringify(add2));
  // 7) flakyNote 없는 sc(종전 가짜) = 기록 없이 판정만
  const b3 = lines().length; await flakyRecheck({ sc: { rerunTests: fsc.rerunTests, gate: fsc.gate }, selfPre: { detail: [], detailKeys: [], keyText: [] }, g, newBad: g.detail.slice(), gOpt: {}, ctx: null });
  chk('7 flakyNote 없으면 기록 없음', lines().length === b3);
  try { sc.dispose && sc.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
