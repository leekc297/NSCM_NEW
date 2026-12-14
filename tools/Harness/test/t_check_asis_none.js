#!/usr/bin/env node
'use strict';
// check.js --final 의 'FE 대조표(__asis-mapping__.md) 없음' 차단에 프로젝트 AS-IS 유무를 적용하는지 시험. 개선안 20261214141436_SELF(2026-12-14).
//   임시 프로젝트를 만들고 환경변수 VIBE_PROJECT 로 지정해 check.js --final --no-static --json 을 돌림. 저장소 Doc 에는 쓰지 않음(genOutDir, asisOutDir = 임시 폴더).
//   화면 폴더 경로에 'features' 가 없어 tsc 는 돌지 않음.
//   사용: node tools/Harness/test/t_check_asis_none.js   판정: 'FAIL ' 줄 0, 마지막 줄 ALL PASS, exit 0
const fs = require('fs'); const path = require('path'); const os = require('os'); const cp = require('child_process');
const HERE = path.resolve(__dirname, '..'); const REPO = path.resolve(HERE, '..', '..');
const HARNESS_JSON = (() => { try { return require(path.join(REPO, 'tools', 'VibeManager', 'vibe-ctx')).harnessFile(); } catch (_) { return path.join(HERE, 'harness.json'); } })();
const cfg0 = JSON.parse(fs.readFileSync(HARNESS_JSON, 'utf8').replace(/^﻿/, ''));
const ID = 'ZZT0001';
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const put = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t, 'utf8'); };

// 경우: asis = project.json 의 asis 값(null = project.json 없음), facts = 화면 AS-IS 자료 폴더 있음, want = 지적 건수 기대값
const CASES = [
  { name: 'asis false', asis: false, facts: false, want: 0 },
  { name: 'asis true', asis: true, facts: false, want: 1 },
  { name: 'project.json 없음', asis: null, facts: false, want: 1 },
  { name: 'asis false, 화면 자료 폴더 있음', asis: false, facts: true, want: 1 },
];

const repoDirs = [path.join(REPO, 'Doc', 'gen', ID), path.join(REPO, 'Doc', 'verify', ID)];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'chkasis-'));
try {
  CASES.forEach((c, i) => {
    const root = path.join(tmp, `p${i + 1}`); const gen = path.join(root, 'Doc', 'gen'); const asis = path.join(root, 'Doc', 'asisfacts');
    const page = path.join(root, 'pages', 'asis-none-test');
    if (c.asis !== null) put(path.join(root, 'vibe', 'project.json'), JSON.stringify({ id: 'CHKASIS', name: 'CHKASIS', asis: c.asis }));
    put(path.join(page, 'asis-none-test.constants.ts'), `export const MENU_ID = '${ID}' as const;\n`);
    put(path.join(page, 'index.ts'), 'export {};\n');
    put(path.join(root, 'Doc', 'verify', ID, 'mapping_trace_summary.json'), JSON.stringify({ version: 2, fe_mapping_missing: true, verdict: {} }));
    fs.mkdirSync(gen, { recursive: true }); fs.mkdirSync(c.facts ? path.join(asis, 'screens', ID) : asis, { recursive: true });
    const cfgF = path.join(root, 'harness.test.json'); put(cfgF, JSON.stringify(Object.assign({}, cfg0, { genOutDir: gen, asisOutDir: asis }), null, 1));
    const r = cp.spawnSync(process.execPath, [path.join(HERE, 'check.js'), '--page', page, '--id', ID, '--config', cfgF, '--final', '--no-static', '--json'],
      { cwd: root, env: Object.assign({}, process.env, { VIBE_PROJECT: root }), encoding: 'utf8', timeout: 60000, windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
    let j = null; try { j = JSON.parse(r.stdout); } catch { j = null; }
    if (!j || !Array.isArray(j.findings)) { chk(`${c.name}: check.js JSON 출력`, false, `exit ${r.status} ${(r.stderr || r.stdout || '').trim().slice(0, 300)}`); return; }
    const hit = j.findings.filter(x => x.code === 'VC1' && x.msg.startsWith('FE 대조표(__asis-mapping__.md) 없음'));
    chk(`${c.name}: FE 대조표 없음 지적 ${c.want}건`, hit.length === c.want && hit.every(x => x.level === 'BLOCK'), `실측 ${hit.length}건 ${hit.map(x => x.level).join(',')}`);
    // 추적 결과를 읽었는지 확인(읽지 못하면 0건이 거짓 통과가 됨)
    chk(`${c.name}: 대조표 추적 결과를 임시 폴더에서 읽음`, !j.findings.some(x => x.code === 'VC1' && x.msg.startsWith('대조표 검증 추적 없음')));
  });
  chk(`저장소 Doc/gen/${ID}, Doc/verify/${ID} 없음`, repoDirs.every(d => !fs.existsSync(d)));
} finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* 임시 폴더 지우기 실패 */ } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
