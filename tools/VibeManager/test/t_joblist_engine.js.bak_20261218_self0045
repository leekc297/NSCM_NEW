// 개선안 20261214230648_VISION 시험: 엔진 프로세스(job-runner init 없음)에서 U17 jobListShown 이 listIds 로 목록을 읽어 판정함
//   ① 초기화 없이 폴더 17개 → 경고 0건, listIds 17건 ② 실행 중 작업 job.json 이 바뀌지 않음(읽기 전용)
//   ③ 폴더 32개, 31번째 중단 작업 → listIds 에 포함 ④ init 뒤 list 와 listIds 의 id 같음
//   사용: node test/t_joblist_engine.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const Module = require('module'); const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => () => { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jlengine-')); const vibeDir = path.join(root, '.vibe'); const jobs = path.join(vibeDir, 'jobs'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const id = k => `J20261201_${String(100000 + k).padStart(6, '0')}`;
const mkJob = (jid, o) => { fs.mkdirSync(path.join(jobs, jid), { recursive: true }); fs.writeFileSync(path.join(jobs, jid, 'job.json'), JSON.stringify(Object.assign({ id: jid, itemLabel: 't', status: 'done', screens: [] }, o || {}), null, 2)); };
const jr = require(path.join(dir, 'job-runner.js'));
const uc = require(path.join(dir, 'orch-usercheck.js')); uc.init({ paths: () => ({ root, vibeDir }) });
const x = () => ({ now: Date.now(), state: {}, cfg: {}, events: [] });
const U = { id: 'U17', params: { limit: 30 } };
try {
  chk('init 전 ready() false, listIds 있음', typeof jr.ready === 'function' && jr.ready() === false && typeof jr.listIds === 'function');
  for (let k = 0; k < 17; k++) mkJob(id(k), k === 16 ? { status: 'running', screens: [{ id: 'SCP0001', status: 'run' }] } : null);
  const runF = path.join(jobs, id(16), 'job.json'); const before = fs.readFileSync(runF, 'utf8');
  const r1 = uc.DETECTORS.jobListShown(U, x());
  chk('① 폴더 17개 = 경고, 실패 0건', r1.length === 0, JSON.stringify(r1).slice(0, 300));
  chk('① listIds 17건', jr.listIds(vibeDir, 30).length === 17);
  chk('② 실행 중 작업 job.json 그대로', fs.readFileSync(runF, 'utf8') === before);
  for (let k = 17; k < 32; k++) mkJob(id(k));
  mkJob(id(1), { status: 'interrupted' }); // 최신순 31번째(32개 중 두 번째로 오래된 폴더)
  const ids = jr.listIds(vibeDir, 30);
  chk('③ 31번째 중단 작업 포함, 32번째 done 제외', ids.includes(id(1)) && !ids.includes(id(0)) && ids.length === 31, `${ids.length}건`);
  const r2 = uc.DETECTORS.jobListShown(U, x());
  chk('③ 폴더 32개 판정 0건', r2.length === 0, JSON.stringify(r2).slice(0, 300));
  chk('init 전 실행 중 작업 job.json 그대로(감지기 2번 뒤)', fs.readFileSync(runF, 'utf8') === before);
  jr.init({ paths: () => ({ root, vibeDir }) });
  const fromList = jr.list(30).map(j => String(j.id)); const fromIds = jr.listIds(vibeDir, 30);
  chk('④ init 뒤 list 와 listIds id 같음', JSON.stringify(fromList) === JSON.stringify(fromIds), `${fromList.length}/${fromIds.length}`);
} catch (e) { chk('예외 없음', false, e && e.stack); }
try { jr.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
