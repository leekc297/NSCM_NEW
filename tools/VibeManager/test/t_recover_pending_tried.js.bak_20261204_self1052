// 2026-12-03 사용자 지적 'BATCH JOB 반영 전 점검 28분째': 병렬 묶음을 고른 뒤(pending + autoTried) 반영 전 게이트 중 창 다시 로드 → 자동 반영 대기에서 영영 빠짐.
//   VMO 시작 때(recoverStale) pending + autoTried 안 = 시도로 세지 않고 다시 대기, 2건 이상이면 같이 다시 시작 표시(resumeWave)
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rcvtried-')); const vibeDir = path.join(root, '.vibe'); const propDir = path.join(vibeDir, 'orch', 'proposals');
fs.mkdirSync(propDir, { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_FE', orch: { enabled: true, selfEnabled: true } }));
const readP = id => JSON.parse(fs.readFileSync(path.join(propDir, `${id}.json`), 'utf8'));
const writeP = p => fs.writeFileSync(path.join(propDir, `${p.id}.json`), JSON.stringify(p));
const fake = (name, exp) => { const f = path.join(dir, `${name}.js`); const m = new Module(f); m.filename = f; m.loaded = true; m.exports = exp; require.cache[f] = m; };
fake('orch-improve', { get: readP, save: writeP, VERIFY_RULE: 'v', list: () => fs.readdirSync(propDir).map(f => readP(f.slice(0, -5))) });
writeP({ id: '20261203132040_SELF', status: 'pending', auto: true, gated: true, autoTried: true, autoTries: 1, autoMs: 1, history: [] });
writeP({ id: '20261203132041_SELF', status: 'pending', auto: true, gated: true, autoTried: true, autoTries: 2, autoMs: 1, history: [] });
writeP({ id: '20261203132042_SELF', status: 'pending', history: [] });
writeP({ id: '20261203132043_SELF', status: 'applied', autoTried: true, history: [] });
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: path.join(root, 'tools', 'VibeManager'), timer: false, incidents: false });
const n = sc.recoverStale();
const a = readP('20261203132040_SELF'), b = readP('20261203132041_SELF');
chk('① 고르다 끊긴 안(pending + autoTried) = 다시 대기, 시도 횟수 되돌림', n === 2 && a.autoTried === false && a.autoTries === 0 && b.autoTries === 1 && /창 다시 로드/.test(a.history[0].what), `n=${n}`);
chk('② 2건 이상 = 같이 다시 시작 표시(resumeWave)', !!a.resumeWave && a.resumeWave === b.resumeWave);
chk('③ 고르지 않은 대기 안, 반영 끝난 안은 그대로', !readP('20261203132042_SELF').history.length && readP('20261203132043_SELF').autoTried === true && !readP('20261203132042_SELF').resumeWave);
try { sc.dispose && sc.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
