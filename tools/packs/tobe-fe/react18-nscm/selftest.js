#!/usr/bin/env node
'use strict';
// react18-nscm 팩 자기 시험. 2026-12-04 VMO 20261204080743_SELF
//   node tools/packs/tobe-fe/react18-nscm/selftest.js
// T1 pack.json 과 contract_v1.json 대조, T2 계약 함수 제공, T3 SCP0005 TO-BE 사실을 임시 폴더에 만들어 Doc/tobefacts 현재 파일과 해시 비교,
// T4 계약 읽기 함수 건수, T5 check.js 1화면 읽기 전용(Doc/gen, Doc/tobefacts, nscm-fe 쓰기 0)
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const SCREEN = 'SCP0005';
const results = [];
const T = (name, ok, detail) => { results.push({ name, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' | ' + detail : ''}`); };
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const listFiles = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'node_modules' ? [] : listFiles(path.join(d, e.name))) : [path.join(d, e.name)]) : [];
const snap = dirs => { const m = {}; for (const d of dirs) for (const f of listFiles(d)) { const s = fs.statSync(f); m[f] = `${s.size}:${s.mtimeMs}:${sha(f)}`; } return m; };
const diffSnap = (a, b) => { const keys = new Set([...Object.keys(a), ...Object.keys(b)]); return [...keys].filter(k => a[k] !== b[k]).map(k => path.relative(ROOT, k)); };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-react18-selftest-'));
try {
  // T1
  const pack = readJson(path.join(__dirname, 'pack.json'));
  const cv = readJson(path.join(ROOT, 'tools', 'packs', 'contract_v1.json'));
  const axis = cv.axes.find(x => x.key === 'tobeFe');
  const missingImpl = Object.values(pack.impl).flat().filter(f => !fs.existsSync(path.join(ROOT, f)));
  T('T1 pack.json', axis && pack.axis === 'tobeFe' && axis.nscm === pack.name && axis.required.every(r => pack.provides.includes(r))
    && pack.skills.recommended.includes('vercel-react-best-practices') && !missingImpl.length,
    `provides ${pack.provides.join(',')} · 필수 ${axis ? axis.required.join(',') : '없음'} · 구현 파일 없음 ${missingImpl.length}건`);

  // T2
  const C = require('./contract');
  const need = cv.contracts.filter(c => pack.provides.includes(c.name)).flatMap(c => c.functions.map(fn => `${c.name}.${fn.name}`));
  const lack = need.filter(k => { const [c, fn] = k.split('.'); return !C[c] || typeof C[c][fn] !== 'function'; });
  T('T2 계약 함수', !lack.length, `필요 ${need.length}개 · 없음 ${lack.length}개${lack.length ? ' ' + lack.join(',') : ''}`);

  // 쓰기 감시 대상
  const tfCfg = readJson(path.join(ROOT, 'tools', 'TobeFacts', 'tobefacts.json'));
  const hCfg = require(path.join(ROOT, 'tools', 'VibeManager', 'vibe-ctx')).absHarnessPaths(readJson(path.join(ROOT, 'tools', 'Harness', 'harness.json')), ROOT);  // 2026-12-16 VMO 20261213154425_SELF
  const idx = require(path.join(ROOT, 'tools', 'TobeFacts', 'src', 'util')).readCsv(path.join(tfCfg.outDir, 'screens', '_index.csv')).find(r => r.menu_id === SCREEN);
  const pageDir = idx ? path.join(tfCfg.feRoot, 'features', idx.feature, 'src', 'pages', idx.page_dir) : null;
  const curDir = path.join(tfCfg.outDir, 'screens', SCREEN);
  const watch = [curDir, path.join(hCfg.genOutDir, SCREEN), pageDir].filter(Boolean);
  const before = snap(watch);

  // T3
  const out = path.join(tmp, 'tobefacts');
  const b = C.tobeFacts.build({ outDir: out });
  const newDir = path.join(out, 'screens', SCREEN);
  const names = [...new Set([...listFiles(curDir), ...listFiles(newDir)].map(f => path.relative(f.startsWith(out) ? newDir : curDir, f)))];
  const mism = names.filter(n => !fs.existsSync(path.join(curDir, n)) || !fs.existsSync(path.join(newDir, n)) || sha(path.join(curDir, n)) !== sha(path.join(newDir, n)));
  T('T3 TO-BE 사실 해시', b.status === 0 && names.length > 0 && !mism.length, `추출 종료 코드 ${b.status} · ${SCREEN} 파일 ${names.length}개 · 불일치 ${mism.length}개${mism.length ? ' ' + mism.join(',') : ''}`);

  // T4
  const scr = C.tobeFacts.screens(null);
  const cnt = t => { const f = path.join(curDir, t + '.csv'); return fs.existsSync(f) ? require(path.join(ROOT, 'tools', 'TobeFacts', 'src', 'util')).readCsv(f).length : -1; };
  const comp = C.tobeFacts.components(SCREEN), api = C.tobeFacts.apiCalls(SCREEN), grid = C.tobeFacts.gridColumns(SCREEN);
  const epLive = require(path.join(ROOT, 'tools', 'TobeFacts', 'src', 'util')).readCsv(path.join(curDir, 'endpoints.csv')).filter(r => r.commented !== '1').length;
  T('T4 계약 읽기 함수', Array.isArray(scr) && scr.some(s => s.screen === SCREEN && s.path === pageDir) && comp && comp.length === cnt('controls') && api && api.length === epLive && grid && grid.length === cnt('grid_columns')
    && C.tobeFacts.components('NO_SUCH_SCREEN') === null,
    `화면 ${scr ? scr.length : 'null'} · 컴포넌트 ${comp ? comp.length : 'null'}/${cnt('controls')} · API ${api ? api.length : 'null'}/${epLive} · 그리드 컬럼 ${grid ? grid.length : 'null'}/${cnt('grid_columns')} · 없는 화면 null`);

  // T5
  const v = pageDir && fs.existsSync(pageDir) ? C.genGate.check([pageDir], { outDir: path.join(tmp, 'gen') }) : null;
  const after = snap(watch);
  const changed = diffSnap(before, after);
  T('T5 check.js 읽기 전용 1화면', Array.isArray(v) && !changed.length && fs.existsSync(path.join(tmp, 'gen', SCREEN, 'CHECK.md')),
    `${pageDir ? path.relative(ROOT, pageDir) : '페이지 폴더 없음'} · 지적 ${v ? v.length : 'null'}건 · 감시 파일 ${Object.keys(before).length}개 중 바뀐 것 ${changed.length}개${changed.length ? ' ' + changed.join(',') : ''}`);
} catch (e) {
  T('예외', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : String(e));
} finally {
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) { }
}
const fail = results.filter(r => !r.ok).length;
console.log(fail ? `FAIL ${fail}/${results.length}` : `ALL PASS ${results.length}/${results.length}`);
process.exit(fail ? 1 : 0);
