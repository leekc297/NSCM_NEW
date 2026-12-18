// 개선안 20261217110854_SELF 시험: 반영 세대가 바뀌면 VMO 엔진을 일이 없을 때 새로 띄움(엔진 안 부분 다시 읽기 engineHotReload 를 뺌)
//   (가) 세대가 바뀐 뒤 부른 함수가 새 판 값을 돌려줌(엔진 pid 바뀜, selfcheck.enginegen 이벤트 1건)
//   (나) 기다리는 호출이 있으면 엔진을 끊지 않음(그 호출과 뒤 호출이 같은 엔진에서 끝남). 그 뒤 호출에서 바꿈
//   (다) 엔진 안 S16, S17 스캔 중이면 교체를 미룸. 스캔이 끝난 응답 뒤 호출에서 바꿈
//   (라) vm_errors 970줄 재현: 옛 판 orch-evkind.js(userEnd 없음)를 엔진이 먼저 읽은 뒤 새 판을 복사하고 세대를 올리면 reloadResumeMissing 에서 'EK.userEnd is not a function' 없음
//   (마) 엔진 쪽 selfcheck.hotreload(proc engine) 줄 0건
//   VibeManager 의 .js, .json 을 임시 폴더로 복사해 그 사본으로 엔진을 띄움. 사용: node test/t_engine_hotreload.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'enghot-')); const vibeDir = path.join(root, '.vibe');
const vmT = path.join(root, 'tools', 'VibeManager'); fs.mkdirSync(vmT, { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch', 'selfcheck'), { recursive: true });
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
for (const f of fs.readdirSync(dir)) if (/\.(js|json)$/i.test(f) && fs.statSync(path.join(dir, f)).isFile()) fs.copyFileSync(path.join(dir, f), path.join(vmT, f));
const p = { root, vibeDir, extDir: path.join(root, 'inst') };
const slowSrc = v => `module.exports = { slow: ms => new Promise(r => setTimeout(() => r(process.pid), ms)), pid: () => process.pid, v: () => '${v}' };\n`;
const fakeSrc = "let on = false; module.exports = { set(b) { on = !!b; const sc = require('./orch-selfcheck'); sc._scanBusy = () => on; return on; } };\n";
fs.writeFileSync(path.join(vmT, 't_genmod.js'), slowSrc('v1')); fs.writeFileSync(path.join(vmT, 't_scanfake.js'), fakeSrc);
const evkFile = path.join(vmT, 'orch-evkind.js'); const evkSrc = fs.readFileSync(evkFile, 'utf8');

(async () => {
  require(path.join(vmT, 'orch-events')).init(vibeDir);
  const eng = require(path.join(vmT, 'vmo-engine'));
  const sc = require(path.join(vmT, 'orch-selfcheck'));
  sc.init({ paths: () => p, vmDir: vmT, timer: false, autoSync: false, incidents: false, hotStale: false });
  const init = () => ({ paths: p, opts: { timer: false, autoSync: false, incidents: false, hotStale: false } });
  const callM = (module, fn, args) => eng.call({ module, fn, args: args || [], init: init() }, { timeoutMs: 120000 });
  eng.enable(true);
  chk('엔진 쪽 부분 다시 읽기 함수 없음(engineHotReload)', typeof sc.engineHotReload === 'undefined' && typeof sc.engineGen === 'function');
  // (가) 세대 바뀐 뒤 새 판 값
  const v0 = await callM('t_genmod.js', 'v'); const pid1 = (await eng.ping()).pid;
  fs.writeFileSync(path.join(vmT, 't_genmod.js'), slowSrc('v2'));
  const a1 = sc.applySynced(['t_genmod.js']);
  chk('(가) applySynced 뒤 세대 올라감, 엔진은 옛 세대', eng.status().gen === 1 && eng.status().engGen === 0, JSON.stringify({ a1: a1.off, st: eng.status() }).slice(0, 200));
  const v1 = await callM('t_genmod.js', 'v'); const pid2 = (await eng.ping()).pid;
  chk('(가) 세대 바뀐 뒤 부른 함수 = 새 판 값 v2', v0 === 'v1' && v1 === 'v2', `${v0} → ${v1}`);
  chk('(가) 엔진 새로 뜸(pid 바뀜, 세대 1)', pid1 > 0 && pid2 > 0 && pid1 !== pid2 && eng.status().engGen === 1, `${pid1}/${pid2}`);
  // (나) 호출 중에는 끊지 않음
  fs.writeFileSync(path.join(vmT, 't_genmod.js'), slowSrc('v3'));
  const slow = callM('t_genmod.js', 'slow', [1500]);
  sc.applySynced(['t_genmod.js']);
  const mid = callM('t_genmod.js', 'pid');
  const [sp, mp] = await Promise.all([slow, mid]);
  chk('(나) 기다리는 호출 중 세대 바뀜 = 같은 엔진에서 끝남(끊지 않음)', sp === pid2 && mp === pid2, `${sp}/${mp}/${pid2}`);
  const v3 = await callM('t_genmod.js', 'v'); const pid3 = (await eng.ping()).pid;
  chk('(나) 호출이 끝난 뒤 다음 호출에서 바꿈 = v3, 새 pid', v3 === 'v3' && pid3 !== pid2, `${v3} ${pid3}`);
  // (다) S16, S17 스캔 중이면 미룸
  await callM('orch-selfcheck.js', '_scanBusy'); const sb = await callM('t_scanfake.js', 'set', [true]);
  chk('(다) 엔진이 스캔 중을 알림', sb === true && eng.status().scan === true, JSON.stringify(eng.status()).slice(0, 200));
  fs.writeFileSync(path.join(vmT, 't_genmod.js'), slowSrc('v4'));
  sc.applySynced(['t_genmod.js']);
  const vs = await callM('t_genmod.js', 'v'); const pidS = (await eng.ping()).pid;
  chk('(다) 스캔 중 = 교체 미룸(옛 판 v3, pid 같음)', vs === 'v3' && pidS === pid3, `${vs} ${pidS}/${pid3}`);
  await callM('t_scanfake.js', 'set', [false]);
  const v4 = await callM('t_genmod.js', 'v'); const pid4 = (await eng.ping()).pid;
  chk('(다) 스캔 끝난 뒤 호출에서 바꿈 = v4, 새 pid', v4 === 'v4' && pid4 !== pid3, `${v4} ${pid4}`);
  // (라) vm_errors 970줄 재현
  const oldEvk = evkSrc.replace(/module\.exports = \{ is, userEnd,/, 'module.exports = { is,');
  chk('(라) 옛 판 만들기(userEnd 뺀 내보내기)', oldEvk !== evkSrc);
  fs.writeFileSync(evkFile, oldEvk); sc.applySynced(['orch-evkind.js']);
  await callM('orch-evkind.js', 'is', [{}, '']).catch(() => null); // 새 엔진이 옛 판 evkind 를 먼저 읽음
  const u = { id: 'U13', params: { waitMin: 30 } }; const x = { events: [{ type: 'job.add', ms: Date.now() - 60000, job: 'J1' }], now: Date.now() };
  fs.writeFileSync(evkFile, evkSrc); // 새 판 복사(세대 올리기 전)
  let e0 = ''; try { await callM('orch-usercheck.js', 'DETECTORS.reloadResumeMissing', [u, x]); } catch (e) { e0 = e.message; }
  chk('(라) 세대 올리기 전 = 옛 판 evkind 를 쥔 엔진에서 userEnd 오류 재현', /userEnd is not a function/.test(e0), e0.slice(0, 120));
  sc.applySynced(['orch-usercheck.js', 'orch-evkind.js']);
  let e1 = ''; let r1 = null; try { r1 = await callM('orch-usercheck.js', 'DETECTORS.reloadResumeMissing', [u, x]); } catch (e) { e1 = e.message; }
  chk('(라) 세대 올린 뒤 reloadResumeMissing = userEnd 오류 없음', !/userEnd is not a function/.test(e1) && Array.isArray(r1), `${e1.slice(0, 120)} ${JSON.stringify(r1).slice(0, 80)}`);
  // 이벤트
  const evf = path.join(vibeDir, 'orch', 'events.jsonl');
  const lines = fs.existsSync(evf) ? fs.readFileSync(evf, 'utf8').trim().split('\n').filter(Boolean) : [];
  const gen = lines.filter(l => l.includes('selfcheck.enginegen')); const hr = lines.filter(l => l.includes('selfcheck.hotreload') && l.includes('"proc":"engine"'));
  chk('selfcheck.enginegen 이벤트 5건(gen, oldGen, files)', gen.length === 5 && /"oldGen"/.test(gen[0]) && /"files"/.test(gen[0]), `${gen.length}건 ${(gen[0] || '').slice(0, 160)}`);
  chk('(마) selfcheck.hotreload proc engine 0건', hr.length === 0, `${hr.length}건`);
  eng.enable(false);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); try { require(path.join(vmT, 'vmo-engine')).stop(); } catch { } process.exit(1); });
