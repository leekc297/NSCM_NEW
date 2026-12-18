// VMW 최근 작업 목록 시험(2026-11-27 사용자 지적 U17 후속): job-runner.js list()
//   ① job.json 을 읽지 못한 작업 = '기록 깨짐' 항목(status broken)으로 목록에 남음 ② limit 밖 running, interrupted, pausing 작업 = 목록 끝에 포함, done 은 빠짐
//   ③ 같은 상태에서 감지기 orch-usercheck jobListShown 판정 0건
//   사용: node test/t_job_list.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const Module = require('module'); const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'joblist-')); const vibeDir = path.join(root, '.vibe'); const jobs = path.join(vibeDir, 'jobs');
const mk = (id, o) => { fs.mkdirSync(path.join(jobs, id), { recursive: true }); fs.writeFileSync(path.join(jobs, id, 'job.json'), typeof o === 'string' ? o : JSON.stringify(Object.assign({ id, itemLabel: 'T', status: 'done', createdAt: '2026-11-27T00:00:00+09:00', screens: [{ id: 'SCP0001', status: 'done' }] }, o || {}))); };
mk('J20261127_100000'); mk('J20261127_090000', '{ 깨짐'); mk('J20261127_080000'); mk('J20261126_070000', { status: 'running' }); mk('J20261126_060000', { status: 'done' }); mk('J20261126_050000', { status: 'pausing' });
const P = () => ({ root, vibeDir, extDir: dir });
const jr = require(path.join(dir, 'job-runner.js')); jr.init({ paths: P });
const ls = jr.list(3); const ids = ls.map(j => j.id);
chk('① 깨진 job.json = 기록 깨짐 항목(status broken, 사유)', ls.some(j => j.id === 'J20261127_090000' && j.status === 'broken' && /JSON 깨짐/.test(j.itemLabel)), JSON.stringify(ls.find(j => j.id === 'J20261127_090000')));
chk('② limit 3 밖 running, pausing 포함 · done 빠짐', ids.includes('J20261126_070000') && ids.includes('J20261126_050000') && !ids.includes('J20261126_060000'), ids.join());
chk('② 순서 = 최신 3개 다음에 limit 밖 실행 중 작업', ids.slice(0, 3).join() === 'J20261127_100000,J20261127_090000,J20261127_080000', ids.join());
chk('① 기록 깨짐 항목 모양 = 웹뷰 paintRecent 가 쓰는 필드(total, counts, itemLabel)', ls.filter(j => j.status === 'broken').every(j => j.total === 0 && j.counts && typeof j.itemLabel === 'string'));
const uc = require(path.join(dir, 'orch-usercheck.js')); uc.init({ paths: P, mods: { 'job-runner': jr } });
const r = uc.DETECTORS.jobListShown({ params: { limit: 3 } }, { now: Date.now(), state: {}, cfg: {}, events: [] });
chk('③ 같은 상태에서 감지기 jobListShown 0건', r.length === 0, JSON.stringify(r));
{ const js = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8');
  chk('④ VMW 웹뷰 상태 글자 broken = 기록 깨짐(jobs.js JK)', /broken:'기록 깨짐'/.test(js));
  chk('④ 기록 깨짐 항목 열기 = 알림(종전 말없이 무시)', /case 'openJob':[^\n]*else post\(\{ type: 'note', text: `기록 깨짐/.test(js)); }
try { jr.dispose && jr.dispose(); } catch { /* 정리 */ }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
