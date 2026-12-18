// t_proj_cfg.js : 2번째 시험 프로젝트 전환 시험 (개선안 20261217230712_SELF, BATCH JOB B20261217_161711 요청 3)
//   사용: node test/t_proj_cfg.js [VibeManager 폴더]
//   %TEMP% 에 시험 프로젝트를 만들고 VIBE_PROJECT 로 고른 뒤 해석기(vibe-ctx.js)와 팩 계약(orch-dict.js)이 그 값을 읽는지 확인
//     vibe/project.json  paths.fe 'web', be 'api', doc 'docs', asisSrc 'LEGACY', packs 다른 이름(tobeBe 'tb-test', tobeFe 'tf-test')
//     vibe/harness.json  repairScope DB_FE, asisLiveUser 'tester', orch 값
//     tools/packs/<축>/<팩>/contract.js  BE 로그 폴더, BE 포트, FE 포트
//   사례
//     P1 NSCM(VIBE_PROJECT 없음) 값 기록
//     P2 시험 프로젝트 resolve(): tobeDir, beDir, verifyDir, outDir, tobeOutDir, genDir, gapDir, checklistDir, e2eOutDir, project.paths.asisSrc
//     P3 readHarnessOf, harnessFileOf, loadHarness: repairScope, asisLiveUser, orch 값, verifyDir 상대 경로 풀기
//     P4 packList, packsDirOf, orch-dict pack: 팩 이름, beLogDir, bePort, fePort, checkerScan, screenSync
//     P5 NSCM 으로 다시 고르면 P1 값과 같음
//   시험 폴더는 끝에 지우고 VIBE_PROJECT 는 원래 값으로 되돌림
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const REPO = path.resolve(VM, '..', '..');
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };
const same = (a, b) => path.resolve(String(a || '')).toLowerCase() === path.resolve(String(b || '')).toLowerCase();

let vc, dict;
try { vc = require(path.join(VM, 'vibe-ctx.js')); } catch (e) { console.log('LOAD_FAIL vibe-ctx.js ' + e.message); process.exit(1); }
try { dict = require(path.join(VM, 'orch-dict.js')); } catch (e) { console.log('LOAD_FAIL orch-dict.js ' + e.message); process.exit(1); }

const ENV0 = Object.prototype.hasOwnProperty.call(process.env, 'VIBE_PROJECT') ? process.env.VIBE_PROJECT : undefined;
const setEnv = v => { if (v === undefined) delete process.env.VIBE_PROJECT; else process.env.VIBE_PROJECT = v; };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_proj_cfg_'));
const w = (rel, s) => { const f = path.join(TMP, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === 'string' ? s : JSON.stringify(s, null, 2)); return f; };

// NSCM 기준 값(VIBE_PROJECT 없음, 작업 폴더 = 저장소 루트)
const snap = env => {
  vc.liteReset(); if (dict.pack._reset) dict.pack._reset();
  const r = vc.resolve({ cfg: {}, env, workspaceFolders: [REPO], cwd: REPO, home: path.join(TMP, 'nohome') });
  const h = vc.readHarnessOf(r);
  return {
    root: r.root, id: r.project.id, layout: r.project.layout, tobeDir: r.tobeDir, beDir: r.beDir, verifyDir: r.verifyDir, outDir: r.outDir, tobeOutDir: r.tobeOutDir,
    genDir: r.genDir, gapDir: r.gapDir, e2eOutDir: r.e2eOutDir, checklistDir: r.checklistDir, harnessFile: vc.harnessFileOf(r), repairScope: h.repairScope, asisLiveUser: h.asisLiveUser,
    beLogDir: dict.pack.beLogDir(r.root), bePort: dict.pack.bePort(r.root), fePort: dict.pack.fePort(r.root), checkerScan: dict.pack.checkerScan(r.root), screenSync: dict.pack.screenSync(r.root),
    packsDir: vc.packsDirOf(r)
  };
};

try {
  // P1
  setEnv(undefined);
  const before = snap({});
  ok(same(before.root, REPO) && before.layout === vc.LEGACY_LAYOUT, `P1 NSCM 루트=${before.root} layout=${before.layout}`);
  ok(/nscm-fe$/i.test(before.tobeDir) && /nscm-be$/i.test(before.beDir) && /verify$/i.test(before.verifyDir), `P1 NSCM FE=${path.basename(before.tobeDir)} BE=${path.basename(before.beDir)} 검증=${before.verifyDir}`);

  // 시험 프로젝트 만들기
  w('vibe/project.json', {
    id: 'PJTEST', name: '전환 시험', kind: 'conversion', layout: 'standalone', screenId: '^T[A-Z]{2}\\d{4}$',
    paths: { fe: 'web', be: 'api', doc: 'docs', asisSrc: 'LEGACY' },
    packs: { tobeBe: 'tb-test', tobeFe: 'tf-test' },
    tools: { checkerScan: 'tools/Chk/scan.py', screenSync: 'tools/Sync/sync.py' }
  });
  w('vibe/harness.json', { repairScope: 'DB_FE', asisLiveUser: 'tester', verifyDir: 'docs/verify', orch: { rerunMax: 7, aiWeeklyStopPct: 77, backupMaxMB: 33 } });
  w('tools/packs/tobe-be/tb-test/pack.json', { name: 'tb-test', label: 'BE 시험 팩' });
  w('tools/packs/tobe-fe/tf-test/pack.json', { name: 'tf-test', label: 'FE 시험 팩' });
  w('tools/packs/tobe-be/tb-test/contract.js', "module.exports = { tobeBe: { logDir: () => 'api/logs', port: () => 9090 } };\n");
  w('tools/packs/tobe-fe/tf-test/contract.js', "module.exports = { tobeFe: { port: () => 3300 } };\n");

  // P2
  setEnv(TMP);
  vc.liteReset(); dict.pack._reset();
  const r = vc.resolve({ cfg: {}, env: process.env, workspaceFolders: [REPO], cwd: REPO, home: path.join(TMP, 'nohome') });
  ok(same(r.root, TMP) && r.project.source === 'env:VIBE_PROJECT' && r.project.id === 'PJTEST', `P2 루트=${r.root} 출처=${r.project.source} id=${r.project.id}`);
  ok(same(r.tobeDir, path.join(TMP, 'web')), `P2 FE 폴더 = web (${r.tobeDir})`);
  ok(same(r.beDir, path.join(TMP, 'api')), `P2 BE 폴더 = api (${r.beDir})`);
  ok(same(r.verifyDir, path.join(TMP, 'docs', 'verify')), `P2 검증 폴더 = docs/verify (${r.verifyDir})`);
  ok(same(r.outDir, path.join(TMP, 'docs', 'asisfacts')) && same(r.tobeOutDir, path.join(TMP, 'docs', 'tobefacts')), `P2 asisfacts, tobefacts = docs 아래 (${r.outDir}, ${r.tobeOutDir})`);
  ok(same(r.genDir, path.join(TMP, 'docs', 'gen')) && same(r.gapDir, path.join(TMP, 'docs', 'gap')) && same(r.e2eOutDir, path.join(TMP, 'docs', 'e2e')), `P2 gen, gap, e2e 결과 = docs 아래`);
  ok(r.project.paths.asisSrc === 'LEGACY', `P2 AS-IS 원본 폴더 paths.asisSrc = LEGACY (${r.project.paths.asisSrc})`);
  ok(r.project.screenIdRe && r.project.screenIdRe.test('TAB0001') && !r.project.screenIdRe.test('SCP0001'), 'P2 화면 ID 규칙 = 시험 프로젝트 값');
  const nscmLeak = Object.entries({ tobeDir: r.tobeDir, beDir: r.beDir, verifyDir: r.verifyDir, outDir: r.outDir, genDir: r.genDir, checklistDir: r.checklistDir }).filter(([, v]) => /nscm-fe|nscm-be|[\\/]Projects[\\/]NSCM/i.test(String(v)));
  ok(nscmLeak.length === 0, `P2 NSCM 경로가 남은 값 ${nscmLeak.length}건${nscmLeak.length ? ' ' + JSON.stringify(nscmLeak) : ''}`);

  // P3
  const hf = vc.harnessFileOf(r);
  ok(same(hf, path.join(TMP, 'vibe', 'harness.json')), `P3 harness.json = vibe/harness.json (${hf})`);
  const h = vc.readHarnessOf(r);
  ok(h.repairScope === 'DB_FE' && h.asisLiveUser === 'tester', `P3 repairScope=${h.repairScope} asisLiveUser=${h.asisLiveUser}`);
  ok(h.orch && h.orch.rerunMax === 7 && h.orch.aiWeeklyStopPct === 77 && h.orch.backupMaxMB === 33, `P3 orch 값 rerunMax=${h.orch && h.orch.rerunMax} aiWeeklyStopPct=${h.orch && h.orch.aiWeeklyStopPct} backupMaxMB=${h.orch && h.orch.backupMaxMB}`);
  ok(same(h.verifyDir, path.join(TMP, 'docs', 'verify')), `P3 harness verifyDir 상대 경로 → 프로젝트 루트 기준 (${h.verifyDir})`);
  vc.liteReset();
  const lh = vc.loadHarness(process.env, REPO, path.join(TMP, 'nohome'));
  ok(lh.repairScope === 'DB_FE' && lh.asisLiveUser === 'tester' && same(vc.projectRoot(process.env, REPO, path.join(TMP, 'nohome')), TMP), `P3 경량 진입 loadHarness, projectRoot = 시험 프로젝트`);

  // P4
  ok(same(vc.packsDirOf(r), path.join(TMP, 'tools', 'packs')), `P4 팩 폴더 = 시험 프로젝트 tools/packs (${vc.packsDirOf(r)})`);
  const pl = vc.packList(r);
  const pn = Object.fromEntries(pl.map(p => [p.axis, `${p.name}${p.missing ? '(없음)' : ''}${p.error ? '(' + p.error + ')' : ''}`]));
  ok(pn.tobeBe === 'tb-test' && pn.tobeFe === 'tf-test', `P4 팩 이름 ${JSON.stringify(pn)}`);
  dict.pack._reset();
  const bl = dict.pack.beLogDir(r.root), bp = dict.pack.bePort(r.root), fp = dict.pack.fePort(r.root);
  ok(bl === 'api/logs' && bp === 9090 && fp === 3300, `P4 팩 계약 beLogDir=${bl} bePort=${bp} fePort=${fp}`);
  ok(dict.pack.checkerScan(r.root) === 'tools/Chk/scan.py' && dict.pack.screenSync(r.root) === 'tools/Sync/sync.py', `P4 checkerScan=${dict.pack.checkerScan(r.root)} screenSync=${dict.pack.screenSync(r.root)}`);
  dict.pack._reset();
  ok(dict.pack.beLogDir() === 'api/logs' && dict.pack.fePort() === 3300, `P4 루트 인자 없이 = VIBE_PROJECT 프로젝트 (beLogDir=${dict.pack.beLogDir()} fePort=${dict.pack.fePort()})`);

  // P5
  setEnv(undefined);
  const after = snap({});
  const diff = Object.keys(before).filter(k => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
  ok(diff.length === 0, `P5 NSCM 으로 다시 고른 값 ${Object.keys(before).length}개 중 다른 값 ${diff.length}개${diff.length ? ' ' + diff.map(k => `${k}: ${before[k]} → ${after[k]}`).join(', ') : ''}`);
  ok(before.beLogDir === dict.pack.NSCM_VAL.beLogDir && before.fePort === dict.pack.NSCM_VAL.fePort && before.bePort === dict.pack.NSCM_VAL.bePort, `P5 NSCM 팩 값 beLogDir=${before.beLogDir} bePort=${before.bePort} fePort=${before.fePort}`);
} catch (e) { fails++; console.log('FAIL 예외 ' + (e && e.stack || e)); }
finally {
  setEnv(ENV0); try { vc.liteReset(); dict.pack._reset(); } catch { /* 없음 */ }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { console.log('시험 폴더 지우기 실패 ' + TMP + ' ' + e.message); }
}

ok(process.env.VIBE_PROJECT === ENV0 && !fs.existsSync(TMP), `시험 뒤 VIBE_PROJECT 원래 값(${ENV0 === undefined ? '없음' : ENV0}), 시험 폴더 지움`);
console.log(`\n${fails ? 'FAIL' : 'ALL PASS'} ${passes}/${passes + fails}`);
process.exit(fails ? 1 : 0);
