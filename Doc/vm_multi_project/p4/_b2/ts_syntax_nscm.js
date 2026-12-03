// nscm.ts 구문 검사(개선안 20261203021531_SELF). 사용: node ts_syntax_nscm.js
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..', '..', '..');
const ts = require(path.join(ROOT, 'nscm-fe', 'node_modules', 'typescript'));
const f = path.join(ROOT, 'tools', 'E2E', 'lib', 'nscm.ts');
const r = ts.transpileModule(fs.readFileSync(f, 'utf8'), { fileName: f, reportDiagnostics: true, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
const d = r.diagnostics || [];
for (const x of d) console.log('ERR', ts.flattenDiagnosticMessageText(x.messageText, '\n'));
console.log('nscm.ts syntax errors', d.length);
process.exit(d.length ? 1 : 0);
