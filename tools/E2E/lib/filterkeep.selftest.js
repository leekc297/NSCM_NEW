// filterkeep 판정 변이 입증(2026-11-01) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(__dirname, '..', '..', '..', 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const src = fs.readFileSync(path.join(__dirname, 'filterkeep.ts'), 'utf8');
const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports);
const { judgeFilterKeep: j } = m.exports;
const B = { n0: 100, n1: 10, n2: 10, n3: 100, label: 'Total: 10 / 100', why: '' };
const cases = [
  ['정상', j(B), 'PASS'], ['건수 표시 없음', j({ ...B, label: '' }), 'PASS'], ['필터 초기화(CR-097 허용 · 건수 표시 일치)', j({ ...B, n2: 100 }), 'PASS'], ['필터 초기화인데 건수 표시 불일치', j({ ...B, n2: 100, label: 'Total: 10' }), 'FAIL'], ['유지도 초기화도 아님', j({ ...B, n2: 50 }), 'FAIL'], ['건수 불일치', j({ ...B, label: 'Total: 100 / 100' }), 'FAIL'], ['해제 안 됨', j({ ...B, n3: 10 }), 'FAIL'], ['필터 효과 없음', j({ ...B, n1: 100 }), 'ERROR'], ['측정 실패', j({ ...B, why: 'x' }), 'ERROR'],
];
let bad = 0; for (const [n, got, want] of cases) { const ok = got.result === want; if (!ok) bad++; console.log(`${ok ? 'OK ' : 'NG '} ${n} → ${got.result}(기대 ${want}) ${got.why}`); }
console.log(`${cases.length - bad}/${cases.length}`); process.exit(bad ? 1 : 0);
