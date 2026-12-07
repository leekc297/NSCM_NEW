'use strict';
// react19-vite-tailwind 팩 계약(contract v1, 축 tobeFe). 개선안 20261204233545_SELF, 2026-12-05.
// 대상 = SAMWON_PartnerERP packages/web(React 19, Vite 6, Tailwind 4, TanStack Table). SAMWON 저장소는 읽기만 함.
//   루트             = 환경 변수 SAMWON_ROOT, 없으면 pack.json values.rootDefault
//   screens          = App.tsx 의 <Route ... element={...<X />...}> 중 X 가 @/features 에서 온 컴포넌트(정적 import, React.lazy import)
//   components       = 화면 파일의 JSX 대문자 태그
//   apiCalls         = @/services/api-client 기본 import 이름(api).get, post, put, delete, patch 호출. proc 는 빈 값(FE 는 SP 이름을 모름)
//   gridColumns      = createColumnHelper 변수의 accessor, display 호출
//   genGate.check    = SAMWON CLAUDE.md 금지사항 1(console.log), 2(style={{}} 인라인), api-client 우회(axios 직접 import, fetch 호출)
//   genGate.scaffold = 생성기 없음 → null(미검증)
//   주석 줄(//, /*, *, {/* 로 시작)은 셈에서 뺌
// CLI: node contract.js screens | apiCalls <화면> | gridColumns <화면> | components <화면> | check [경로...]
const fs = require('fs');
const path = require('path');

const PACK_DIR = __dirname;
const PACK = JSON.parse(fs.readFileSync(path.join(PACK_DIR, 'pack.json'), 'utf8').replace(/^﻿/, ''));
const V = PACK.values;

function root() { return path.resolve(process.env[V.rootEnv] || V.rootDefault); }
const rel = f => path.relative(root(), f).replace(/\\/g, '/');
const readText = f => fs.readFileSync(f, 'utf8').replace(/^﻿/, '');
const isComment = l => /^\s*(\/\/|\/\*|\*|\{\s*\/\*)/.test(l);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 위치 → 줄 번호(1부터)
function lineIndex(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  const lines = text.split('\n');
  return {
    lineOf(pos) { let lo = 0, hi = starts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= pos) lo = m; else hi = m - 1; } return lo + 1; },
    commentAt(pos) { return isComment(lines[this.lineOf(pos) - 1] || ''); },
  };
}

// '(' 바로 뒤 위치부터 짝이 맞는 ')' 까지 인자 목록. 문자열(' " `)과 괄호 깊이를 따짐
function readArgs(text, i) {
  const args = [];
  let depth = 0, cur = '', q = null, tplDepth = 0;
  for (; i < text.length; i++) {
    const c = text[i];
    if (q) {
      cur += c;
      if (c === '\\') { cur += text[++i] || ''; continue; }
      if (q === '`' && c === '$' && text[i + 1] === '{') { tplDepth++; cur += text[++i]; continue; }
      if (q === '`' && tplDepth && c === '}') { tplDepth--; continue; }
      if (c === q && !tplDepth) q = null;
      continue;
    }
    if (c === '\'' || c === '"' || c === '`') { q = c; cur += c; continue; }
    if (c === '(' || c === '[' || c === '{') depth++;
    if (c === ')' || c === ']' || c === '}') {
      if (depth === 0 && c === ')') { if (cur.trim()) args.push(cur.trim()); return args; }
      depth--;
    }
    if (c === ',' && depth === 0) { args.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  return args;
}
const unquote = s => { const m = /^(['"`])([\s\S]*)\1$/.exec(String(s || '').trim()); return m ? m[2] : String(s || '').trim(); };

function webDir(feRoot) {
  if (!feRoot) return path.join(root(), V.webDir);
  const r = path.resolve(feRoot);
  if (fs.existsSync(path.join(r, V.appFile))) return path.join(r, V.webDir);
  return r;
}

// '@/features/x/y' → 실제 파일
function resolveAlias(spec, web) {
  const base = path.join(web, 'src', spec.slice(V.aliasPrefix.length));
  for (const s of ['', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts', '/index.jsx', '/index.js']) {
    const f = base + s;
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}

// tobeFacts.screens: [{screen, path, route, routes, component}]
function screens(feRoot) {
  const web = webDir(feRoot);
  const app = path.join(web, 'src', path.basename(V.appFile));
  if (!fs.existsSync(app)) return null;
  const text = readText(app);
  const fa = esc(V.featuresAlias);
  const imp = {};
  for (const m of text.matchAll(new RegExp(`import\\s+(\\w+)\\s+from\\s+['"](${fa}[^'"]+)['"]`, 'g'))) imp[m[1]] = m[2];
  for (const m of text.matchAll(new RegExp(`(?:const|let|var)\\s+(\\w+)\\s*=\\s*(?:React\\.)?lazy\\(\\s*\\(\\)\\s*=>\\s*import\\(\\s*['"](${fa}[^'"]+)['"]\\s*\\)\\s*\\)`, 'g'))) imp[m[1]] = m[2];
  const byComp = new Map();
  text.split(/\r?\n/).forEach(l => {
    if (isComment(l) || !/<Route\b/.test(l)) return;
    const pm = /\bpath=["']([^"']*)["']/.exec(l);
    const route = pm ? pm[1] : (/\bindex\b/.test(l) ? '(index)' : '');
    for (const t of l.matchAll(/<([A-Z]\w*)\b/g)) {
      const comp = t[1];
      if (!imp[comp]) continue;
      if (!byComp.has(comp)) {
        const file = resolveAlias(imp[comp], web);
        byComp.set(comp, { screen: path.basename(imp[comp]), path: file || '', route, routes: [route], component: comp, spec: imp[comp] });
      } else byComp.get(comp).routes.push(route);
    }
  });
  return [...byComp.values()];
}

function screenFile(screen) {
  if (!screen) return null;
  const list = screens();
  if (!list) return null;
  const key = String(screen).toUpperCase();
  const s = list.find(x => x.screen.toUpperCase() === key || x.component.toUpperCase() === key || x.route.toUpperCase() === key);
  return s && s.path && fs.existsSync(s.path) ? s.path : null;
}

// tobeFacts.components: [{id, type, label}]
function components(screen) {
  const f = screenFile(screen);
  if (!f) return null;
  const text = readText(f);
  const li = lineIndex(text);
  const out = [];
  for (const m of text.matchAll(/<([A-Z][\w.]*)\b/g)) {
    if (li.commentAt(m.index)) continue;
    const tail = text.slice(m.index, m.index + 400);
    const end = tail.indexOf('>');
    const attrs = end > 0 ? tail.slice(0, end) : tail;
    const lb = /\b(?:title|label|header)=\s*["']([^"']*)["']/.exec(attrs);
    out.push({ id: `${rel(f)}:${li.lineOf(m.index)}`, type: m[1], label: lb ? lb[1] : '' });
  }
  return out;
}

// api-client 기본 import 이름 목록
function apiNames(text) {
  const names = [];
  for (const m of text.matchAll(new RegExp(`import\\s+(\\w+)\\s*(?:,\\s*\\{[^}]*\\})?\\s+from\\s+['"]${esc(V.apiClient)}(?:\\.ts|\\.js)?['"]`, 'g'))) names.push(m[1]);
  return names;
}

// tobeFacts.apiCalls: [{endpoint, proc, params, http, line}]
function apiCallsInText(text, f) {
  const names = apiNames(text);
  if (!names.length) return [];
  const li = lineIndex(text);
  const re = new RegExp(`\\b(${names.map(esc).join('|')})\\s*\\.\\s*(${V.httpMethods.join('|')})\\s*(?:<[^()]*?>)?\\s*\\(`, 'g');
  const out = [];
  for (const m of text.matchAll(re)) {
    if (li.commentAt(m.index)) continue;
    const args = readArgs(text, m.index + m[0].length);
    out.push({ endpoint: unquote(args[0]), proc: '', params: args.slice(1).join(', '), http: m[2].toUpperCase(), line: li.lineOf(m.index), file: rel(f) });
  }
  return out;
}
function apiCalls(screen) {
  const f = screenFile(screen);
  return f ? apiCallsInText(readText(f), f) : null;
}

// tobeFacts.gridColumns: [{grid, binding, header, visible, kind, line}]
function gridColumnsInText(text, f) {
  const helpers = [];
  for (const m of text.matchAll(new RegExp(`(?:const|let|var)\\s+(\\w+)\\s*=\\s*${esc(V.columnHelperFn)}\\s*(?:<[^()]*?>)?\\s*\\(`, 'g'))) helpers.push(m[1]);
  if (!helpers.length) return [];
  const li = lineIndex(text);
  const re = new RegExp(`\\b(${helpers.map(esc).join('|')})\\s*\\.\\s*(${V.columnKinds.join('|')})\\s*\\(`, 'g');
  const out = [];
  for (const m of text.matchAll(re)) {
    if (li.commentAt(m.index)) continue;
    const args = readArgs(text, m.index + m[0].length);
    const opts = (m[2] === 'accessor' ? args[1] : args[0]) || '';
    const hm = /\bheader\s*:\s*(['"`])([^'"`]*)\1/.exec(opts);
    const im = /\bid\s*:\s*(['"`])([^'"`]*)\1/.exec(opts);
    const binding = m[2] === 'accessor' ? (/^(['"`])/.test(args[0] || '') ? unquote(args[0]) : (im ? im[2] : String(args[0] || ''))) : (im ? im[2] : '');
    out.push({ grid: m[1], binding, header: hm ? hm[2] : '', visible: !/\bhidden\s*:\s*true\b/.test(opts), kind: m[2], line: li.lineOf(m.index), file: rel(f) });
  }
  return out;
}
function gridColumns(screen) {
  const f = screenFile(screen);
  return f ? gridColumnsInText(readText(f), f) : null;
}

// 파일 또는 폴더(하위 포함) → .ts .tsx .js .jsx 파일 목록(이름 순)
function listSrc(targets) {
  const list = Array.isArray(targets) ? targets : [targets || V.srcDir];
  const out = [];
  const walk = p => {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isFile()) { if (/\.(tsx?|jsx?)$/i.test(p) && !/\.d\.ts$/i.test(p)) out.push(p); return; }
    for (const e of fs.readdirSync(p).sort()) { if (e === 'node_modules' || e.startsWith('.')) continue; walk(path.join(p, e)); }
  };
  for (const t of list) walk(path.isAbsolute(String(t)) ? String(t) : path.join(root(), String(t)));
  return out;
}

const RULES = [
  { rule: '금지사항 1 console.log', re: /\bconsole\.log\s*\(/ },
  { rule: '금지사항 2 style 인라인', re: /\bstyle=\{\{/ },
  { rule: 'api-client 우회 axios 직접 import', re: /\bfrom\s+['"]axios['"]|\brequire\(\s*['"]axios['"]\s*\)/, skipApiClient: true },
  { rule: 'api-client 우회 fetch 호출', re: /(?<![.\w$])fetch\s*\(/, skipApiClient: true },
];

// genGate.check: 금지 패턴 위반 목록 [{file, line, rule}]. 대상 파일이 없으면 null
function check(files) {
  const list = listSrc(files);
  if (!list.length) return null;
  const apiFile = path.resolve(root(), V.apiClientFile);
  const out = [];
  for (const f of list) {
    const isApi = path.resolve(f) === apiFile;
    readText(f).split(/\r?\n/).forEach((l, i) => {
      if (isComment(l)) return;
      for (const r of RULES) if (!(r.skipApiClient && isApi) && r.re.test(l)) out.push({ file: rel(f), line: i + 1, rule: r.rule });
    });
  }
  return out;
}

const tobeFacts = { screens, components, apiCalls, gridColumns };
const genGate = { scaffold() { return null; }, check };

module.exports = {
  name: PACK.name,
  pack: PACK.name,
  axis: PACK.axis,
  provides: PACK.provides.slice(),
  root,
  listSrc,
  apiCallsInText,
  gridColumnsInText,
  tobeFacts,
  genGate,
  rules: () => RULES.map(r => r.rule),
  skills: () => PACK.skills.recommended.slice(),
};

if (require.main === module) {
  const [cmd, ...rest] = process.argv.slice(2);
  const show = o => console.log(JSON.stringify(o, null, 1));
  if (cmd === 'screens') { const s = screens(); show({ root: root().replace(/\\/g, '/'), screens: s ? s.length : null, noFile: s ? s.filter(x => !x.path).map(x => x.screen) : null }); }
  else if (cmd === 'apiCalls' || cmd === 'gridColumns' || cmd === 'components') show(tobeFacts[cmd](rest[0]));
  else if (cmd === 'check') { const items = check(rest.length ? rest : undefined); show({ root: root().replace(/\\/g, '/'), files: listSrc(rest.length ? rest : undefined).length, total: items ? items.length : null, items }); }
  else { console.log('사용: node contract.js screens | apiCalls <화면> | gridColumns <화면> | components <화면> | check [경로...]'); process.exit(2); }
}
