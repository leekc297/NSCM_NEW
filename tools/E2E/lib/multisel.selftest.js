// multisel.nextClick(2026-12-02 T792) 자기 시험. 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(__dirname, '..', '..', '..', 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const m = { exports: {} }; new Function('module', 'exports', 'require', ts.transpileModule(fs.readFileSync(path.join(__dirname, 'multisel.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports, require);
const { nextClick, nextToSet } = m.exports; let fail = 0; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fail++; };
const O = (...a) => ['SELECT ALL', '81 A', '40 B', '82 C'].map((text, i) => ({ text, on: a.includes(i) }));
const W = /^\s*40(\s|$)/;
const run = (st) => { const s = st.map(o => ({ ...o })); for (let k = 0; k < 20; k++) { const i = nextClick(s, W); if (i < 0) return [i, s.filter(o => o.on).map(o => o.text).join()]; if (i === 0) { const v = !s[0].on; s.forEach(o => { o.on = v; }); } else s[i].on = !s[i].on; } return [99, '']; };
chk('아무것도 안 고름(ALL) → 40 만', run(O()).join('|') === '-1|40 B');
chk('81 선택 → 40 만', run(O(1)).join('|') === '-1|40 B');
chk('전부 선택 → 40 만', run(O(0, 1, 2, 3)).join('|') === '-1|40 B');
chk('이미 40 만 → 누르지 않음', nextClick(O(2), W) === -1);
chk('후보 없음 = -2', nextClick(O(), /^99/) === -2);
const run2 = (st, want) => { const s = st.map(o => ({ ...o })); for (let k = 0; k < 20; k++) { const i = nextToSet(s, want); if (i < 0) return s.filter((o, n) => n && o.on).map(o => o.text).join(); if (i === 0) { const v = !s[0].on; s.forEach(o => { o.on = v; }); } else s[i].on = !s[i].on; } return 'LOOP'; };
chk('빈 묶음 = 전부 끔(ALL)', run2(O(3), []) === '');
chk('전부 선택 → 전부 끔', run2(O(0, 1, 2, 3), []) === '');
chk('82 → 81, 40 묶음', run2(O(3), ['81 A', '40 B']) === '81 A,40 B');
chk('전부 선택 유지', run2(O(0, 1, 2, 3), ['81 A', '40 B', '82 C']) === '81 A,40 B,82 C');
console.log(fail ? `SOME FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
