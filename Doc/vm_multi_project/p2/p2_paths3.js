#!/usr/bin/env node
// p2_paths3.js : 게이트 3 paths() 전후 비교 세 경우 (개선안 20261202171757_SELF, 2026-12-02)
// 저장소 사본 = %TEMP%/vmo_p2_paths3/p2_paths3.js (개선안 20261202191636_SELF, 2026-12-03)
// 사용: node Doc/vm_multi_project/p2/p2_paths3.js <REPO> <OUT_JSON>
//   자식 모드: node p2_paths3.js --child <REPO> <extPath> <claudeFile>  (USERPROFILE·HOME 을 바꾼 프로세스에서 vibe-ctx.resolve 만 계산)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const argv = process.argv.slice(2);
const CHILD = argv[0] === '--child';
const REPO = path.resolve(CHILD ? argv[1] : argv[0]);
const VM_DIR = path.join(REPO, 'tools', 'VibeManager');
const P0 = require(path.join(REPO, 'Doc', 'vm_multi_project', 'p0', 'p0_paths.js'));
const vctx = require(path.join(VM_DIR, 'vibe-ctx.js'));

// cfg 대체 = p1_paths_diff.js 28~44줄과 같은 식. 사용자 settings 는 실제 APPDATA 경로를 씀(자식은 APPDATA 를 바꾸지 않음)
const pkg = JSON.parse(fs.readFileSync(path.join(VM_DIR, 'package.json'), 'utf8').replace(/^﻿/, ''));
const pkgProps = (Array.isArray(pkg.contributes.configuration) ? pkg.contributes.configuration : [pkg.contributes.configuration]).reduce((a, x) => Object.assign(a, x.properties || {}), {});
const userSettings = P0.readJsonc(path.join(process.env.APPDATA, 'Code', 'User', 'settings.json')) || {};
const wsSettings = P0.readJsonc(path.join(REPO, '.vscode', 'settings.json')) || {};
const cfg = { get(key) { const k = 'vibeManager.' + key; if (k in wsSettings) return wsSettings[k]; if (k in userSettings) return userSettings[k]; if (pkgProps[k] && 'default' in pkgProps[k]) return pkgProps[k].default; return undefined; } };
const plain = v => JSON.parse(JSON.stringify(Object.assign({}, v, { excludeScreens: (v.excludeScreens || []).map(r => (r instanceof RegExp ? r.source : r)) })));

function calc(extPath, claudeFile, env) {
  const r = vctx.resolve({ cfg, workspaceFolders: [REPO], extensionPath: extPath, resolveClaude: () => ({ file: claudeFile }), cwd: REPO, env });
  const project = { id: r.project.id, source: r.project.source, file: r.project.file, warnings: r.project.warnings };
  delete r.project;
  return { values: plain(r), project, homedir: os.homedir() };
}

if (CHILD) {
  const env = Object.assign({}, process.env); delete env.VIBE_PROJECT;
  process.stdout.write(JSON.stringify(calc(argv[2], argv[3], env)));
  process.exit(0);
}

const OUT = path.resolve(argv[1]);
const stamp = () => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
const at = stamp();
const base = JSON.parse(fs.readFileSync(path.join(REPO, 'Doc', 'vm_multi_project', 'p0', 'baseline.json'), 'utf8').replace(/^﻿/, ''));
const baseVals = base.paths.values;
// 환경 키 2개는 baseline 값을 그대로 넘김(설치 폴더, Claude CLI 자동 선택은 해석기 계산식 밖)
const extPath = baseVals.extDir, claudeFile = baseVals.claude;
const realReg = vctx.registryFile(os.homedir());

function compare(vals) {
  const keys = [...new Set([...Object.keys(baseVals), ...Object.keys(vals)])];
  const diff = keys.filter(k => JSON.stringify(baseVals[k]) !== JSON.stringify(vals[k])).map(k => ({ key: k, baseline: baseVals[k], after: vals[k] }));
  return { keys_baseline: Object.keys(baseVals).length, keys_after: Object.keys(vals).length, same: keys.length - diff.length, diff: diff.length, diff_rows: diff };
}

const cases = [];
// (가) 목록 파일 없음: 임시 HOME(빈 폴더), VIBE_PROJECT 없음
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmo_p2_home_'));
const homeA = path.join(tmp, 'homeA'); fs.mkdirSync(homeA);
// (나) 임시 HOME 에 목록 파일, NSCM + 시험 프로젝트 2건, lastSelected = 시험 프로젝트
const homeB = path.join(tmp, 'homeB'); fs.mkdirSync(path.join(homeB, '.vibe-manager'), { recursive: true });
const testRoot = path.join(tmp, 'TESTPRJ'); fs.mkdirSync(path.join(testRoot, 'vibe'), { recursive: true });
fs.writeFileSync(path.join(testRoot, 'vibe', 'project.json'), JSON.stringify({ id: 'TESTPRJ', name: '시험 프로젝트', kind: 'new', layout: 'standard' }, null, 2));
const regB = { projects: [{ id: 'NSCM', name: 'NSCM', root: REPO }, { id: 'TESTPRJ', name: '시험 프로젝트', root: testRoot }], lastSelected: 'TESTPRJ', selected: 'TESTPRJ' };
fs.writeFileSync(path.join(homeB, '.vibe-manager', 'projects.json'), JSON.stringify(regB, null, 2));

function child(home) {
  const env = Object.assign({}, process.env, { USERPROFILE: home, HOME: home }); delete env.VIBE_PROJECT;
  const o = cp.execFileSync(process.execPath, [__filename, '--child', REPO, extPath, claudeFile], { env, encoding: 'utf8', timeout: 30000, windowsHide: true });
  return JSON.parse(o);
}
const a = child(homeA);
cases.push({ case: '(가) 목록 파일 없음', setup: { USERPROFILE: a.homedir, registry_file: vctx.registryFile(a.homedir), registry_exists: fs.existsSync(vctx.registryFile(a.homedir)), VIBE_PROJECT: '(없음)' }, project: a.project, compare: compare(a.values) });
const b = child(homeB);
cases.push({ case: '(나) 임시 HOME 목록 파일에 NSCM, 시험 프로젝트 2건, lastSelected = 시험 프로젝트', setup: { USERPROFILE: b.homedir, registry_file: vctx.registryFile(b.homedir), registry_exists: fs.existsSync(vctx.registryFile(b.homedir)), registry: regB, test_project_json: path.join(testRoot, 'vibe', 'project.json'), VIBE_PROJECT: '(없음)' }, project: b.project, compare: compare(b.values) });
// (다) VIBE_PROJECT = NSCM 루트 (실제 HOME, 실제 목록 파일 상태 그대로)
const envC = Object.assign({}, process.env, { VIBE_PROJECT: REPO });
const c = calc(extPath, claudeFile, envC);
cases.push({ case: '(다) VIBE_PROJECT = NSCM 루트', setup: { USERPROFILE: os.homedir(), registry_file: realReg, registry_exists: fs.existsSync(realReg), VIBE_PROJECT: REPO }, project: c.project, compare: compare(c.values) });

fs.rmSync(tmp, { recursive: true, force: true });
const total = cases.reduce((s, x) => s + x.compare.diff, 0);
const out = {
  id: '20261202171757_SELF', made: at, gate: '게이트 3 paths() 전후 비교(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 443줄)',
  baseline: 'Doc/vm_multi_project/p0/baseline.json paths.values (' + base.paths.run_at + ', ' + Object.keys(baseVals).length + '키)',
  resolver: 'tools/VibeManager/vibe-ctx.js resolve()',
  method: 'cfg 대체 = 작업 폴더 .vscode/settings.json → 사용자 settings.json → package.json 기본값(p1_paths_diff.js 와 같은 식). 작업 폴더 = 저장소 루트. extDir, claude 2키는 baseline 값을 extensionPath, resolveClaude 로 넘김(설치 폴더, CLI 자동 선택은 해석기 밖). (가)(나) = USERPROFILE, HOME 을 임시 폴더로 바꾼 자식 node 프로세스에서 계산, 임시 폴더는 계산 뒤 삭제',
  summary: { cases: cases.length, diff_total: total, per_case: cases.map(x => ({ case: x.case, same: x.compare.same, diff: x.compare.diff, root_source: x.project.source, project_id: x.project.id, warnings: x.project.warnings.length })) },
  cases
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n', 'utf8');
process.stdout.write(`[p2_paths3 ${at}] ` + out.summary.per_case.map(x => `${x.case}: 같음 ${x.same}, 차이 ${x.diff}, 출처 ${x.root_source}, id ${x.project_id}`).join(' | ') + ` | 차이 합계 ${total}\n`);
process.exitCode = total === 0 ? 0 : 1;
