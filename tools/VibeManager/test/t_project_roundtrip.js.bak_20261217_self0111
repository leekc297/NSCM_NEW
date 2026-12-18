// t_project_roundtrip.js : 빈 시험 프로젝트 왕복 시험 (VM 멀티 프로젝트 P2, 개선안 20261202171752_SELF, 2026-12-02)
//   사용: node test/t_project_roundtrip.js [VibeManager 폴더] [--write]
//     --write = 결과를 Doc/vm_multi_project/p2/roundtrip.json 에 씀(VM 폴더 기준 ../../Doc). 없으면 쓰지 않음(VMO 게이트 S2 실행 때 저장소 파일을 바꾸지 않게)
//   순서 NSCM → 시험 프로젝트(RTTEST) → NSCM. 실제 vm-project-switch.js, vibe-ctx.js resolve(), vm-projects.js 를 씀
//     임시 HOME = 프로젝트 목록(~/.vibe-manager/projects.json) 자리. 임시 빈 프로젝트 = vibe/project.json 만(layout 없음 = 기본값)
//     가짜 vscode 메모 = workspaceState, globalState(Map). 감시 모듈(proc-registry, orch-errlog, orch-events, server-service, orch-state, orch-watch)과
//     실행 판정 모듈(workbench, jobs, job-runner, orch-batch, orch-improve, orch-agent)은 가짜. 실제 감시, 서버, NSCM .vibe 에 쓰지 않음
//   비교
//     P1 paths 33키(project 제외) NSCM 출발 값 = 돌아온 값
//     P2 메모 키 6종(vm-state-key.js KEYS) NSCM 값 전후 같음, 시험 프로젝트 값은 '<id>:<키>' 로 따로 저장
//     P3 NSCM .vibe 안 orch/batch.json, orch/batch_requests.json, jobs 목록, runs.log, runs_<yyyymmdd>.log(runs-log.js files()), orch/incidents 파일 sha256·수정 시각 전후 같음(읽기만)
//        달라진 파일은 이 프로세스 쓰기 기록에 있으면 FAIL, 없으면 'INFO 다른 프로세스가 바꾼 파일'. 전환 구간 자식 프로세스 0(2026-12-16 개선안 20261214145813_INC)
//     P4 이 프로세스가 NSCM 폴더 아래에 쓴 파일 0(fs, fs.promises 쓰기 함수 감싸 기록)
//     P7 판정 함수 표본 4건
//     P5 시험 프로젝트 쪽에 생긴 파일 목록, 그중 NSCM 경로가 들어간 파일 0, 시험 프로젝트 상태의 경로 키 중 NSCM 루트를 가리키는 키 0
//     P6 감시 시작 인자 = 시험 프로젝트 때 시험 .vibe, 돌아온 뒤 NSCM .vibe · orch-errlog 기록 0 · VIBE_PROJECT 시험 뒤 원래 값
//   임시 폴더는 시험 끝에 지움
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const ARGS = process.argv.slice(2);
const VM = path.resolve(ARGS.find(a => !a.startsWith('--')) || path.join(__dirname, '..'));
const WRITE = ARGS.includes('--write');
const NSCM = path.resolve(VM, '..', '..');
const OUT = path.join(NSCM, 'Doc', 'vm_multi_project', 'p2', 'roundtrip.json');
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };

// ── 자식 프로세스 기록(개선안 20261214145813_INC): 자식이 NSCM .vibe 에 쓰면 쓰기 기록에 안 남으므로 전환 구간에 띄우면 FAIL ──
//   모듈이 require 때 함수를 떼어 가도 잡도록 모듈을 불러오기 전에 감싸고, trapActive 일 때만 기록
const cp = require('child_process');
const spawns = []; let trapActive = false;
for (const n of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork']) {
  const o = cp[n]; if (typeof o !== 'function') continue;
  cp[n] = function (...a) { if (trapActive) spawns.push({ fn: n, cmd: String(a[0]).slice(0, 80) }); return o.apply(this, a); };
}

let sw, ctxMod, keyMod, projMod, runsLog;
try {
  sw = require(path.join(VM, 'vm-project-switch.js'));
  ctxMod = require(path.join(VM, 'vibe-ctx.js'));
  keyMod = require(path.join(VM, 'vm-state-key.js'));
  projMod = require(path.join(VM, 'vm-projects.js'));
  runsLog = require(path.join(VM, 'runs-log.js'));
} catch (e) { console.log('LOAD_FAIL ' + e.message); process.exit(1); }

const ENV0 = Object.prototype.hasOwnProperty.call(process.env, 'VIBE_PROJECT') ? process.env.VIBE_PROJECT : undefined;
const low = s => String(s || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
const under = (p, root) => { const a = low(p), b = low(root); return a === b || a.startsWith(b + '/'); };

// ── NSCM .vibe 대상 파일(읽기만) ──
function nscmTargets() {
  const v = path.join(NSCM, '.vibe'); const out = [];
  const add = f => { try { if (fs.statSync(f).isFile()) out.push(f); } catch { } };
  add(path.join(v, 'orch', 'batch.json')); add(path.join(v, 'orch', 'batch_requests.json')); for (const f of runsLog.files(v, 0)) add(f); // 옛 runs.log + 날짜 파일 전체
  try { for (const n of fs.readdirSync(path.join(v, 'orch', 'incidents')).sort()) add(path.join(v, 'orch', 'incidents', n)); } catch { }
  return out;
}
function snapNscm() {
  const files = {};
  for (const f of nscmTargets()) { try { const st = fs.statSync(f); files[path.relative(NSCM, f).replace(/\\/g, '/')] = { sha256: crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'), mtimeMs: st.mtimeMs, size: st.size }; } catch { } }
  let jobs = []; try { jobs = fs.readdirSync(path.join(NSCM, '.vibe', 'jobs')).sort(); } catch { }
  return { files, jobs, jobsSha: crypto.createHash('sha256').update(jobs.join('\n')).digest('hex') };
}

// ── 이 프로세스의 fs 쓰기 기록(NSCM 폴더 아래 쓰기 = 새어 쓴 것) ──
const writes = [];
const WRAP = ['writeFileSync', 'appendFileSync', 'mkdirSync', 'renameSync', 'unlinkSync', 'rmSync', 'rmdirSync', 'copyFileSync', 'createWriteStream', 'writeFile', 'appendFile', 'mkdir', 'rename', 'unlink', 'rm', 'copyFile'];
const orig = {};
function trapOn() {
  for (const n of WRAP) {
    if (typeof fs[n] !== 'function') continue; orig[n] = fs[n];
    fs[n] = function (p, ...rest) { const t = typeof p === 'string' ? p : (p && p.toString ? p.toString() : ''); writes.push({ fn: n, path: t }); if (/^(renameSync|rename|copyFileSync|copyFile)$/.test(n) && typeof rest[0] === 'string') writes.push({ fn: n, path: rest[0] }); return orig[n].call(this, p, ...rest); };
  }
  orig.openSync = fs.openSync;
  fs.openSync = function (p, flags, ...rest) { if (typeof flags === 'string' && /[wa+x]/.test(flags)) writes.push({ fn: 'openSync', path: String(p) }); return orig.openSync.call(this, p, flags, ...rest); };
  // fs.promises 쓰기 함수도 기록(개선안 20261214145813_INC)
  const fp = fs.promises;
  for (const n of PWRAP) {
    if (typeof fp[n] !== 'function') continue; origP[n] = fp[n];
    fp[n] = function (p, ...rest) { const t = typeof p === 'string' ? p : (p && p.toString ? p.toString() : ''); if (n !== 'open' || (typeof rest[0] === 'string' && /[wa+x]/.test(rest[0]))) writes.push({ fn: 'promises.' + n, path: t }); if (/^(rename|copyFile)$/.test(n) && typeof rest[0] === 'string') writes.push({ fn: 'promises.' + n, path: rest[0] }); return origP[n].call(this, p, ...rest); };
  }
  trapActive = true;
}
const PWRAP = ['writeFile', 'appendFile', 'mkdir', 'rename', 'unlink', 'rm', 'rmdir', 'copyFile', 'truncate', 'open'];
const origP = {};
function trapOff() { trapActive = false; for (const n of Object.keys(orig)) fs[n] = orig[n]; for (const n of Object.keys(origP)) fs.promises[n] = origP[n]; }

// ── P3 판정(개선안 20261214145813_INC): 달라진 NSCM .vibe 파일을 이 프로세스 쓰기 기록과 대조 ──
//   기록에 있으면 own(FAIL), 없으면 other(다른 프로세스가 바꾼 것 = INFO). 해시, 수정 시각, jobs 목록에 같은 함수를 씀
function judgeChanged(changed, ws) {
  const own = [], other = [];
  for (const n of changed) { const abs = path.join(NSCM, n); (ws.some(w => under(w.path, abs)) ? own : other).push(n); }
  return { own, other };
}
const top5 = a => a.slice(0, 5).join(', ') + (a.length > 5 ? ` 외 ${a.length - 5}개` : '');
const infoLine = other => (other.length ? `INFO 다른 프로세스가 바꾼 파일 ${top5(other)}` : '');

// ── 임시 HOME, 임시 빈 프로젝트 ──
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_rt_'));
const HOME = path.join(TMP, 'home');
const TROOT = path.join(TMP, 'RTTEST');
const TID = 'RTTEST';
fs.mkdirSync(path.join(TROOT, 'vibe'), { recursive: true }); fs.mkdirSync(HOME, { recursive: true });
fs.writeFileSync(path.join(TROOT, 'vibe', 'project.json'), JSON.stringify({ id: TID, name: '빈 시험 프로젝트' }, null, 2) + '\n', 'utf8');
const listFiles = (dir, base) => { let out = []; let ents = []; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; } for (const e of ents.sort((a, b) => (a.name < b.name ? -1 : 1))) { const f = path.join(dir, e.name); if (e.isDirectory()) out = out.concat(listFiles(f, base)); else out.push(path.relative(base, f).replace(/\\/g, '/')); } return out; };
const tFiles0 = listFiles(TROOT, TROOT);

// ── 가짜 vscode 메모 ──
const memento = () => { const m = new Map(); return { _m: m, get: (k, d) => (m.has(k) ? m.get(k) : d), update: (k, v) => { if (v === undefined) m.delete(k); else m.set(k, v); return Promise.resolve(); }, keys: () => [...m.keys()] }; };
const ctx = { workspaceState: memento(), globalState: memento() };
const store = k => (k.store === 'globalState' ? ctx.globalState : ctx.workspaceState);
const SEED = {}; for (const k of keyMod.KEYS) { SEED[k.name] = `NSCM 값 ${k.name}`; store(k).update(keyMod.key('NSCM', k.name), SEED[k.name]); }
for (const e of keyMod.EXCLUDE) ctx.globalState.update(e.name, 'PC 캐시 값');

// ── paths(): 실제 resolve(), 3초 기억값 대신 resetPaths 전까지 기억 ──
const CFG = { get: () => undefined };
let memo = null;
const paths = () => { if (!memo) memo = ctxMod.resolve({ cfg: CFG, workspaceFolders: [NSCM], extensionPath: VM, env: process.env, home: HOME, registryHome: HOME, platform: process.platform }); return memo; };
const resetPaths = () => { memo = null; };
const KEYS33 = ['root', 'toolsDir', 'harnessDir', 'outDir', 'tobeDir', 'tobeOutDir', 'rulesDir', 'gapDir', 'genDir', 'vibeDir', 'extDir', 'promptsDir', 'dbconnDir', 'reconDir', 'e2eDir', 'dbOutDir', 'reconOutDir', 'e2eOutDir', 'goldenDir', 'checklistDir', 'python', 'powershell', 'node', 'claude', 'claudeModel', 'modelList', 'permissionMode', 'language', 'claudeDelay', 'agentDriver', 'agentModel', 'excludeScreens', 'envFiles'];
const PATH_KEYS = KEYS33.slice(0, 20).filter(k => k !== 'extDir');
const pick33 = p => { const o = {}; for (const k of KEYS33) o[k] = k === 'excludeScreens' ? (p[k] || []).map(String) : p[k]; return o; };

// ── 가짜 감시·판정 모듈 ──
const inits = []; const notes = [];
const fakeWrite = (vibeDir, name, data) => { if (!under(vibeDir, TMP)) return; fs.mkdirSync(vibeDir, { recursive: true }); fs.writeFileSync(path.join(vibeDir, name), JSON.stringify(data) + '\n', 'utf8'); };
const mods = {
  'proc-registry': { init(d) { inits.push(['proc-registry', d]); fakeWrite(d, 'proc_registry.json', { vibeDir: d }); }, killAll() { inits.push(['killAll', '']); } },
  'orch-errlog': { init(d) { inits.push(['orch-errlog', d]); }, note(m, f, e) { notes.push(`${m}.${f}: ${e && e.message ? e.message : e}`); } },
  'orch-events': { init(d) { inits.push(['orch-events', d]); fakeWrite(path.join(d, 'orch'), 'events.jsonl', { vibeDir: d }); } },
  'server-service': { init(p) { inits.push(['server-service', p.root]); }, dispose() { } },
  'orch-state': { init(p) { inits.push(['orch-state', p.vibeDir]); fakeWrite(path.join(p.vibeDir, 'orch'), 'state.json', { root: p.root }); }, dispose() { } },
  'orch-watch': { init(p) { inits.push(['orch-watch', p.root]); }, dispose() { } },
  'orch-agent': { status() { return { current: '' }; } },
  'job-runner': { running() { return []; } },
  'orch-batch': { state() { return { id: 'RT', phase: 'closed' }; } },
  'orch-improve': { list() { return []; } },
  'workbench': { busyChains() { return 0; }, projectChanged(api) { const id = api.paths().project.id; for (const k of keyMod.KEYS) store(k).get(keyMod.key(id, k.name)); return 2; } },
  'jobs': { projectChanged() { return 1; } }
};

const diff = [];
const result = { at: '', vm: 'tools/VibeManager', testProject: { id: TID, files0: tFiles0, layout: '' }, steps: [], paths: {}, memo: {}, nscmVibe: {}, testSide: {}, ownWritesUnderNscm: [], errlog: [], diff };
try {
  delete process.env.VIBE_PROJECT;
  projMod.add({ id: 'NSCM', name: 'NSCM', root: NSCM }, { home: HOME });
  projMod.add({ id: TID, name: '빈 시험 프로젝트', root: TROOT }, { home: HOME });
  sw._reset(); sw.init({ paths, resetPaths, ctx, mods, log: m => result.steps.push(m) });

  const s0 = snapNscm();
  trapOn();
  const p0 = paths(); const a0 = pick33(p0);
  sw.startWatch(p0);
  const r1 = sw.switchTo(TID, { registry: { home: HOME } });
  const pT = paths(); const aT = pick33(pT);
  result.testProject.layout = pT.project.layout;
  // 시험 프로젝트에서 창 상태를 씀(창 3종이 쓰는 키 함수 그대로)
  for (const k of keyMod.KEYS) store(k).update(keyMod.key(TID, k.name), `${TID} 값 ${k.name}`);
  const iT = inits.length;
  const r2 = sw.switchTo('NSCM', { registry: { home: HOME } });
  const p1 = paths(); const a1 = pick33(p1);
  trapOff();
  const s1 = snapNscm();
  result.at = new Date().toISOString();

  // P1
  ok(r1.ok === true && r2.ok === true, `P1 전환 NSCM → ${TID} ok=${r1.ok}${r1.reasons ? ' ' + r1.reasons.join('/') : ''}${r1.error ? ' ' + r1.error : ''}, ${TID} → NSCM ok=${r2.ok}${r2.reasons ? ' ' + r2.reasons.join('/') : ''}${r2.error ? ' ' + r2.error : ''}`);
  ok(Object.keys(a0).length === 33 && low(p0.root) === low(NSCM) && p0.project.id === 'NSCM', `P1 출발 paths ${Object.keys(a0).length}키, 루트 ${p0.root}, 프로젝트 ${p0.project.id}(${p0.project.source})`);
  ok(low(pT.root) === low(TROOT) && pT.project.id === TID && pT.project.layout === ctxMod.LEGACY_LAYOUT, `P1 시험 프로젝트 루트 ${pT.root}, 프로젝트 ${pT.project.id}, layout 기본값 ${pT.project.layout}`);
  const lT = ctxMod.projectRoot({ VIBE_PROJECT: TID }, NSCM, HOME); const lN = ctxMod.projectRoot({ VIBE_PROJECT: 'NSCM' }, NSCM, HOME);
  ok(low(lT) === low(TROOT) && low(lN) === low(NSCM), `P1 경량 projectRoot 목록 id ${TID} = ${lT}, NSCM = ${lN}`);
  const pd = KEYS33.filter(k => JSON.stringify(a0[k]) !== JSON.stringify(a1[k]));
  for (const k of pd) diff.push(`paths.${k}: ${JSON.stringify(a0[k])} → ${JSON.stringify(a1[k])}`);
  result.paths = { keys: KEYS33.length, from: { source: p0.project.source }, back: { source: p1.project.source }, diffKeys: pd, testSideDiffKeys: KEYS33.filter(k => JSON.stringify(a0[k]) !== JSON.stringify(aT[k])).length };
  ok(pd.length === 0, `P1 돌아온 paths 33키 = 출발 값 (다른 키 ${pd.length}${pd.length ? ': ' + pd.join(',') : ''}), 출발 ${p0.project.source} · 돌아옴 ${p1.project.source}`);

  // P2
  const md = []; const tk = [];
  for (const k of keyMod.KEYS) {
    const v = store(k).get(keyMod.key('NSCM', k.name)); if (v !== SEED[k.name]) md.push(`${k.store}.${k.name}: ${JSON.stringify(SEED[k.name])} → ${JSON.stringify(v)}`);
    const tkName = keyMod.key(TID, k.name); if (tkName !== `${TID}:${k.name}` || store(k).get(tkName) !== `${TID} 값 ${k.name}`) tk.push(tkName);
  }
  const ex = ctx.globalState.get('vibeManager.claudeVer');
  for (const m of md) diff.push(`memo.${m}`);
  result.memo = { keys: keyMod.KEYS.map(k => `${k.store}.${k.name}`), nscmDiff: md.length, testKeys: keyMod.KEYS.map(k => keyMod.key(TID, k.name)), testKeyBad: tk, excludedShared: ex === 'PC 캐시 값', projectSelection: ctx.workspaceState.get(sw.SEL_KEY) };
  ok(md.length === 0, `P2 메모 키 ${keyMod.KEYS.length}종 NSCM 값 전후 같음 (다른 값 ${md.length})`);
  ok(tk.length === 0 && ex === 'PC 캐시 값', `P2 시험 프로젝트 값 '${TID}:<키>' ${keyMod.KEYS.length - tk.length}/${keyMod.KEYS.length}, PC 캐시 키 공용 유지 ${ex === 'PC 캐시 값'}, 창 선택 ${ctx.workspaceState.get(sw.SEL_KEY)}`);

  // P3
  const names = [...new Set(Object.keys(s0.files).concat(Object.keys(s1.files)))].sort();
  const shaD = names.filter(n => !s0.files[n] || !s1.files[n] || s0.files[n].sha256 !== s1.files[n].sha256);
  const mtD = names.filter(n => !s0.files[n] || !s1.files[n] || s0.files[n].mtimeMs !== s1.files[n].mtimeMs);
  const jobsD = s0.jobs.filter(n => !s1.jobs.includes(n)).concat(s1.jobs.filter(n => !s0.jobs.includes(n))).map(n => `.vibe/jobs/${n}`);
  const jSha = judgeChanged(shaD, writes), jMt = judgeChanged(mtD, writes), jJobs = judgeChanged(jobsD, writes);
  for (const n of jSha.own) diff.push(`nscm.sha256 ${n}`);
  for (const n of jMt.own.filter(x => !jSha.own.includes(x))) diff.push(`nscm.mtime ${n}`);
  for (const n of jJobs.own) diff.push(`nscm.jobs ${n}`);
  for (const s of spawns) diff.push(`spawn ${s.fn} ${s.cmd}`);
  const otherAll = [...new Set(jSha.other.concat(jMt.other, jJobs.other))];
  result.nscmVibe = { files: names.length, incidents: names.filter(n => n.includes('/incidents/')).length, jobs: s0.jobs.length, shaDiff: shaD, mtimeDiff: mtD, jobsSame: s0.jobsSha === s1.jobsSha, otherProcess: otherAll, spawns: spawns.length, filesSha: Object.fromEntries(['.vibe/orch/batch.json', '.vibe/orch/batch_requests.json', '.vibe/runs.log'].map(n => [n, s1.files[n] ? s1.files[n].sha256 : '없음'])) };
  if (otherAll.length) console.log(infoLine(otherAll));
  const ownShaJobs = jSha.own.concat(jJobs.own);
  ok(ownShaJobs.length === 0 && spawns.length === 0, `P3 NSCM .vibe 파일 ${names.length}개(사건 ${result.nscmVibe.incidents}개, 실행 기록 ${names.filter(n => /\/runs[^/]*\.log$/.test(n)).length}개) sha256 같음, jobs 목록 ${s0.jobs.length}개 같음 (이 프로세스가 바꾼 파일 ${ownShaJobs.length}${ownShaJobs.length ? ': ' + top5(ownShaJobs) : ''}, 다른 프로세스 ${otherAll.length}, 전환 구간 자식 프로세스 ${spawns.length}${spawns.length ? ': ' + spawns.slice(0, 5).map(s => s.fn + ' ' + s.cmd).join(', ') : ''})`);
  ok(jMt.own.length === 0, `P3 NSCM .vibe 파일 ${names.length}개 수정 시각 같음 (이 프로세스가 바꾼 파일 ${jMt.own.length}${jMt.own.length ? ': ' + top5(jMt.own) : ''}, 다른 프로세스 ${jMt.other.length})`);

  // P4
  const own = writes.filter(w => under(w.path, NSCM)).map(w => `${w.fn} ${w.path}`);
  result.ownWritesUnderNscm = own; result.ownWritesTotal = writes.length;
  for (const w of own) diff.push(`write ${w}`);
  ok(own.length === 0, `P4 이 프로세스의 NSCM 폴더 아래 쓰기 ${own.length}건 (전체 쓰기 ${writes.length}건 = 임시 폴더)`);

  // P5
  const tFiles1 = listFiles(TROOT, TROOT);
  const added = tFiles1.filter(f => !tFiles0.includes(f));
  const nscmRe = [low(NSCM), low(NSCM).replace(/\//g, '\\\\')];
  const leakFiles = tFiles1.filter(f => { const t = low(fs.readFileSync(path.join(TROOT, f), 'utf8')); return nscmRe.some(s => t.includes(s)); });
  const leakKeys = PATH_KEYS.filter(k => typeof aT[k] === 'string' && !under(aT[k], TROOT));
  for (const f of leakFiles) diff.push(`leak.file ${f}`);
  for (const k of leakKeys) diff.push(`leak.path ${k}=${aT[k]}`);
  result.testSide = { added, leakFiles, leakPathKeys: leakKeys, pathKeysChecked: PATH_KEYS.length };
  ok(added.length > 0 && added.every(f => f.startsWith('.vibe/')), `P5 시험 프로젝트에 생긴 파일 ${added.length}개(${added.join(', ')}) 모두 시험 .vibe 아래`);
  ok(leakFiles.length === 0, `P5 시험 프로젝트 파일 중 NSCM 경로가 들어간 파일 ${leakFiles.length}개`);
  ok(leakKeys.length === 0, `P5 시험 프로젝트 상태 경로 키 ${PATH_KEYS.length}개 중 시험 루트 밖을 가리키는 키 ${leakKeys.length}개${leakKeys.length ? ': ' + leakKeys.join(',') : ''}`);

  // P6
  const vT = path.join(TROOT, '.vibe'), vN = path.join(NSCM, '.vibe');
  const mid = inits.slice(0, iT).filter(x => x[0] !== 'killAll').slice(-6); const back = inits.slice(iT).filter(x => x[0] !== 'killAll');
  const midOk = mid.length === 6 && mid.every(([, d]) => under(d, TROOT));
  const backOk = back.length === 6 && back.every(([, d]) => under(d, NSCM));
  result.inits = { toTest: mid.map(([n, d]) => `${n} ${path.relative(TMP, d).replace(/\\/g, '/') || '.'}`), back: back.map(([n, d]) => `${n} ${under(d, NSCM) ? 'NSCM' : d}`) };
  ok(midOk, `P6 시험 프로젝트 전환 때 감시 시작 6건 모두 시험 루트(${vT}) 기준 (${mid.length}건)`);
  ok(backOk, `P6 돌아올 때 감시 시작 6건 모두 NSCM 루트(${vN}) 기준 (${back.length}건)`);
  ok(!inits.some(x => x[0] === 'killAll'), 'P6 서버 프로세스 정리(killAll) 안 부름');
  result.errlog = notes;
  ok(notes.length === 0, `P6 orch-errlog 기록 ${notes.length}건${notes.length ? ': ' + notes.join(' / ') : ''}`);

  // P7 판정 함수 표본(개선안 20261214145813_INC)
  const BJ = '.vibe/orch/batch.json', bjAbs = path.join(NSCM, BJ);
  const t1 = judgeChanged([BJ], []);
  ok(t1.own.length === 0 && t1.other.length === 1 && infoLine(t1.other) === `INFO 다른 프로세스가 바꾼 파일 ${BJ}`, `P7 표본 쓰기 기록에 없는 batch.json 변경 = 실패 ${t1.own.length}, ${infoLine(t1.other)}`);
  const t2 = judgeChanged([BJ], [{ fn: 'writeFileSync', path: bjAbs }]);
  ok(t2.own.length === 1 && t2.own[0] === BJ && t2.other.length === 0, `P7 표본 쓰기 기록에 있는 batch.json 변경 = 실패 ${t2.own.length}(${top5(t2.own)})`);
  const w0 = writes.length, sp0 = spawns.length;
  trapOn();
  fs.promises.writeFile(path.join(TMP, 'no_dir', 'p7.txt'), 'x').catch(() => { }); // 없는 폴더 = 실제로 쓰지 않음, 호출 기록만 확인
  cp.spawnSync(process.execPath, ['-e', '0']);
  trapOff();
  const pw = writes.slice(w0).filter(w => w.fn === 'promises.writeFile');
  ok(pw.length === 1, `P7 표본 fs.promises.writeFile 쓰기 기록 ${pw.length}건`);
  const sp = spawns.slice(sp0); spawns.length = sp0;
  ok(sp.length === 1, `P7 표본 전환 구간 자식 프로세스 실행 = 실패 ${sp.length}건(${sp.map(s => s.fn).join(', ')})`);
} catch (e) { fails++; trapOff(); console.log('FAIL 예외 ' + (e && e.stack || e)); diff.push(`예외 ${e && e.message}`); }
finally {
  if (ENV0 === undefined) delete process.env.VIBE_PROJECT; else process.env.VIBE_PROJECT = ENV0;
  sw._reset();
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { }
}

ok(process.env.VIBE_PROJECT === ENV0, `시험 뒤 VIBE_PROJECT 원래 값(${ENV0 === undefined ? '없음' : ENV0})`);
ok(!fs.existsSync(TMP), `임시 폴더 지움 ${!fs.existsSync(TMP)}`);
result.diffLines = diff.length; result.pass = passes; result.fail = fails; result.result = fails ? 'FAIL' : 'ALL PASS';
if (WRITE) {
  // 임시 폴더 이름은 실행마다 달라 기록에서 뺌(시험 프로젝트는 RTTEST 로만 적음)
  const txt = JSON.stringify(result, (k, v) => (typeof v === 'string' ? v.split(TMP).join('<TMP>') : v), 2) + '\n';
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, txt, 'utf8');
  console.log(`기록 ${path.relative(NSCM, OUT).replace(/\\/g, '/')} diff ${diff.length}줄`);
}
console.log(`\n${fails ? 'FAIL' : 'ALL PASS'} ${passes}/${passes + fails}`);
process.exit(fails ? 1 : 0);
