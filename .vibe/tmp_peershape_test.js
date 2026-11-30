// 개선안 20261127134521_SELF 자기 시험: spec 의 peerShape 를 그대로 잘라 실제 원장 행 5건에 돌린다
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const ts = require(path.join(ROOT, 'tools', 'E2E', 'node_modules', 'typescript'));
const { parseCsv } = (() => { // probe.ts parseCsv 와 같은 RFC4180 파서
  return { parseCsv: (t) => { t = t.replace(/^﻿/, ''); const rows = []; let row = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; } else if (ch === '"') q = true; else if (ch === ',') { row.push(f); f = ''; } else if (ch === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += ch; } if (f || row.length) { row.push(f); rows.push(row); } const h = rows.shift(); return rows.filter(r => r.length > 1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i] ?? '']))); } };
})();
const spec = fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', '_verify.spec.ts'), 'utf8');
const grab = (start, end) => { const a = spec.indexOf(start); const b = spec.indexOf(end, a); if (a < 0 || b < 0) throw new Error('not found ' + start); return spec.slice(a, b); };
const src = grab('const methodOf =', '\n/**') + '\n' + grab('function resolveSrc(', '\n/**') + '\n' + grab('type PeerShape', '\n/**');
const js = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const cases = [['SSP0023', 'V-11d3d2b7', 'key', 'ERP_SO_NO'], ['SSP0023', 'V-eefdeac8', 'key', 'ERP_SO_NO'], ['SSP0023', 'V-d0dcb421', 'key', 'ERP_SO_NO'], ['SSP0015', 'V-ab138d95', 'paste', ''], ['SCP0037', 'V-3e69ded9', 'paste', ''], ['SSP0024', 'V-86f49ec4', '?', '']];
let fail = 0;
for (const [id, rid, want, wantKey] of cases) {
  const ACTS = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', id, 'actions.csv'), 'utf8'));
  const led = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'verify', id, 'verify_ledger.csv'), 'utf8'));
  const x = led.find(r => r.row_id === rid);
  if (!x) { console.log(`${id} ${rid} 원장 행 없음`); continue; }
  const fn = new Function('ACTS', 'condTruncated', js + '\nreturn { resolveSrc, peerShape };')(ACTS, (s) => /GetColumnInd|DefColumns/.test(s) && !/GetColumnIndex\(\s*DefColumns\.[A-Z0-9_]+/.test(s.split('||').pop() || s));
  const s = fn.resolveSrc(x.condition, x.asis_ref); const sh = fn.peerShape(x, s);
  const ok = want === '?' ? true : (sh && sh.kind === want && (!wantKey || sh.key === wantKey));
  if (!ok) fail++;
  console.log(`${ok ? 'OK ' : 'NG '} ${id} ${rid} ${x.rule_id} src=${s} target=${x.target} shape=${JSON.stringify(sh)} method=${(/\.(\w+)(?:\s|$)/.exec(x.asis_ref.split('·')[0].trim()) || [])[1]}`);
}
// 형태 아님(종전 처리) 표본: 반복 변수 없는 자기 칸 대입
const fnN = new Function('ACTS', 'condTruncated', js + '\nreturn { peerShape };')([], () => false);
const n1 = fnN.peerShape({ condition: 'if (e.Column == s.GetColumnIndex(DefColumns.A))', expected: 'SetValue(e.Row, s.GetColumnIndex(DefColumns.A), "0")', asis_ref: 'X.cs:1 X.Grid_EditChange' }, 'A');
if (n1 !== null) fail++; console.log(`${n1 === null ? 'OK ' : 'NG '} 반복 변수 없음 → null`);
const n2 = fnN.peerShape({ condition: 'if (e.Column == s.GetColumnIndex(DefColumns.A)) ▸ for (i < s.ActiveSheet.RowCount) ▸ if (a == b)', expected: 'SetValue(i, s.GetColumnIndex(DefColumns.A), v)', asis_ref: 'X.cs:1 X.Grid_EditChange' }, 'A');
if (!n2 || n2.kind !== 'nokey') fail++; console.log(`${n2 && n2.kind === 'nokey' ? 'OK ' : 'NG '} 키 칸 못 읽음 → nokey`);
console.log(fail ? `FAIL ${fail}` : 'PASS');
process.exit(fail ? 1 : 0);
