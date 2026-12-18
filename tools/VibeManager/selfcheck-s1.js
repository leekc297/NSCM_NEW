// 2026-12-03 자가진단 S1(구문) 검사 본체. orch-selfcheck.js s1 에서 옮김(내용 같음). 확장에서는 offthread worker 가 부르고, 시험은 같은 스레드에서 부른다.
//   옮긴 이유 = 사용자 지시 "Extension Host 멈춤 해소": VM .js 70개 vm.Script 컴파일과 eslint 를 확장 메인 스레드에서 동기로 돌림(12-03 22:56 측정 1,322ms)
//   반환 항목 = { what, detail, key, file } (판정 등급 fail 은 orch-selfcheck.js 가 붙임)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const Module = require('module');

const readText = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const lsDir = d => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } };
const vmJsFiles = dir => lsDir(dir).filter(e => e.isFile() && /\.js$/.test(e.name)).map(e => e.name).sort();

// 2026-11-27 09:50 창 다시 로드 뒤 workbench.postVision 'p is not defined'(정의 안 된 이름). node 구문 검사(vm.Script)는 이런 이름을 잡지 못함.
//   FE 폴더(harness feRoot)에 설치된 eslint 의 Linter 로 no-undef 규칙 1개만 VM .js 에 적용(46개 파일 1.2초 실측 10:1x). eslint 가 없으면 이 검사만 건너뜀.
//   허용 = node, ES2021 전역 + 웹뷰 HTML 안 스크립트 이름(UNDEF_WEBVIEW). 타입 검사, 린트 전체 실행 아님(사용자 지시 2026-09-02 FE type-check, lint 자동 실행 금지와 별개)
//   개선안 20261202040955_SELF: 함수 글을 웹뷰에 넣는 코드의 브라우저 이름을 더함. 변수 이름과 겹치는 전역(name, event, status, parent, open, close)은 넣지 않음
const UNDEF_WEBVIEW = ['document', 'window', 'acquireVsCodeApi', 'navigator', 'MutationObserver', 'ResizeObserver', 'IntersectionObserver', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'KeyboardEvent', 'MouseEvent', 'HTMLElement', 'Element', 'Node', 'CSS'];
let undefLinter = null;
// 개선안 20261217230654_SELF: FE 폴더와 harness.json 을 프로젝트 고정 경로 대신 vibe-ctx 로 풂(feRoot = 절대 경로로 풀린 값)
const harnessOf = root => { try { return require('./vibe-ctx').readHarnessOf(root) || {}; } catch { return {}; } };
// 개선안 20261218001922_INC: resolve 가 고른 프로젝트 root 가 받은 root 와 다르면(등록 안 된 임시 폴더 등) 선택 프로젝트 FE 를 쓰지 않고 '' 를 돌림
const sameDir = (a, b) => path.resolve(String(a || '')).replace(/[\\/]+$/, '').toLowerCase() === path.resolve(String(b || '')).replace(/[\\/]+$/, '').toLowerCase();
const tobeDirOf = root => { const fe = harnessOf(root).feRoot; if (fe) return path.isAbsolute(fe) ? fe : path.join(root, fe); try { const r = require('./vibe-ctx').resolve({ cwd: root }); return r && sameDir(r.root, root) ? (r.tobeDir || '') : ''; } catch { return ''; } };
function undefNames(dir, root, files) {
  const t0 = Date.now(); const fe = tobeDirOf(root); if (!fe) return { hits: [], skip: 'FE 폴더 없음(harness feRoot)' }; const base = path.join(fe, 'node_modules');
  if (!undefLinter) { try { const { Linter } = require(path.join(base, 'eslint', 'lib', 'api.js')); const g = require(path.join(base, 'globals')); const globals = Object.assign({}, g.node, g.es2021); for (const n of UNDEF_WEBVIEW) globals[n] = 'readonly'; undefLinter = { linter: new Linter({ configType: 'flat' }), config: [{ files: ['**/*.js'], languageOptions: { ecmaVersion: 'latest', sourceType: 'commonjs', globals }, rules: { 'no-undef': 'error' } }] }; } catch (e) { return { hits: [], skip: `eslint 없음(${String(e.message).slice(0, 80)})` }; } }
  const by = new Map();
  for (const f of files) { let msgs = []; try { msgs = undefLinter.linter.verify(readText(path.join(dir, f)), undefLinter.config, { filename: f }); } catch { continue; } for (const m of msgs) { if (m.ruleId == null && m.fatal) { const k = `${f}|구문`; if (!by.has(k)) by.set(k, { file: f, name: `해석 실패: ${String(m.message).slice(0, 60)}`, lines: [m.line || 0] }); continue; } if (m.ruleId !== 'no-undef') continue; /* filename 은 상대 이름(설정 files '**' + '/*.js' 가 실행 폴더 기준이라 절대 경로면 '설정 없음'으로 0건, 11-27 10:2x 시험에서 확인) */ const nm = (/'([^']+)'/.exec(m.message) || [])[1] || m.message; const k = `${f}|${nm}`; if (!by.has(k)) by.set(k, { file: f, name: nm, lines: [] }); by.get(k).lines.push(m.line); } }
  return { hits: [...by.values()], ms: Date.now() - t0 };
}
// 2026-12-10 개선안 20261210181705_SELF: 웹뷰 CSS 가 hidden 속성을 덮어써 빈 상자가 보이는 결함 검사.
//   12-02 orchestra.js .needtop{display:flex} 가 id=bNeed, bEng 의 hidden 을 덮어써 상단에 노란 상자 2개가 보였고 S1~S16 이 0건이었음.
//   대상 = 단일 클래스 규칙 .<클래스>{display:flex|grid|block|inline-flex|inline-block|inline-grid} 와, 그 클래스를 가진 태그 중 hidden 속성이 있거나 getElementById/$('id') 로 .hidden= 을 거는 요소.
//   막는 규칙 = .<클래스>[hidden]{display:none}, [hidden]{display:none!important}, 클래스 규칙보다 뒤의 [hidden]{display:none}, 태그 안 style display:none. aria-hidden, .hidden== 비교는 제외.
const HID_SHOW = /(?:^|;)\s*display\s*:\s*(flex|grid|block|inline-flex|inline-block|inline-grid)\s*(?:!important\s*)?(?:;|$)/;
const HID_NONE = /(?:^|;)\s*display\s*:\s*none\s*(!important)?\s*(?:;|$)/;
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** 파일 글 1개 검사. 반환 [{ cls, display, ids, line }] (클래스마다 1건) */
function hiddenScanSrc(src, file) {
  src = String(src || ''); const lineOf = i => src.slice(0, i).split('\n').length;
  const show = new Map(); const blockCls = new Set(); const plainHid = []; let hidImportant = false;
  const RULE = /([^{}<>;]+)\{([^{}]*)\}/g; let m;
  while ((m = RULE.exec(src))) {
    const k = m[1].lastIndexOf('*/'); const sel = k < 0 ? m[1] : m[1].slice(k + 2); /* 앞 규칙 뒤 주석(orchestra.js:280)은 선택자에서 뺌 */
    const parts = sel.split(',').map(s => s.trim()); const body = m[2];
    const sh = HID_SHOW.exec(body); const nn = HID_NONE.exec(body);
    for (const p of parts) {
      let c;
      if (sh && (c = /^\.([\w-]+)$/.exec(p))) show.set(c[1], { display: sh[1], at: m.index });
      if (nn && (c = /^\.([\w-]+)\[hidden\]$/.exec(p))) blockCls.add(c[1]);
      if (nn && /^\*?\[hidden\]$/.test(p)) { if (nn[1]) hidImportant = true; else plainHid.push(m.index); }
    }
  }
  if (!show.size || hidImportant) return [];
  const out = new Map();
  const TAG = /<[a-zA-Z][\w-]*(\s[^<>]*?)?\/?>/g;
  while ((m = TAG.exec(src))) {
    const at = m[1] || ''; const cm = /\sclass\s*=\s*(["'])([^"']*)\1/.exec(at); if (!cm) continue;
    if (/\sstyle\s*=\s*(["'])[^"']*display\s*:\s*none/.test(at)) continue;
    const idm = /\sid\s*=\s*(["'])([^"']*)\1/.exec(at); const id = idm ? idm[2] : '';
    let hid = /\shidden(?=[\s>/=]|$)/.test(at);
    if (!hid && id) { const q = reEsc(id); hid = new RegExp(`(?:getElementById|\\$)\\(\\s*['"]${q}['"]\\s*\\)\\.hidden\\s*=(?!=)`).test(src); if (!hid) { const vm2 = new RegExp(`\\b(\\w+)\\s*=\\s*(?:document\\.)?(?:getElementById|\\$)\\(\\s*['"]${q}['"]\\s*\\)`).exec(src); if (vm2) hid = new RegExp(`\\b${reEsc(vm2[1])}\\.hidden\\s*=(?!=)`).test(src.slice(vm2.index, vm2.index + 600)); } }
    if (!hid) continue;
    for (const c of cm[2].split(/\s+/)) {
      const s = show.get(c); if (!s || blockCls.has(c) || plainHid.some(i => i > s.at)) continue;
      if (!out.has(c)) out.set(c, { cls: c, display: s.display, ids: [], line: lineOf(m.index), file });
      out.get(c).ids.push(id || '(id 없음)');
    }
  }
  return [...out.values()];
}
/** VM .js 파일 목록 검사. 반환 { hits, ms } */
function hiddenScan(dir, files) {
  const t0 = Date.now(); const hits = [];
  for (const f of files) for (const h of hiddenScanSrc(readText(path.join(dir, f)), f)) hits.push(h);
  return { hits, ms: Date.now() - t0 };
}
/** a = { vmDir, root, undef(정의 안 된 이름 검사 켬) }. 반환 { items, files, undef, hidden } */
function scan(a) {
  const dir = a.vmDir; const items = []; const files = vmJsFiles(dir);
  const add = (what, detail, key, file) => items.push({ what, detail: String(detail || '').slice(0, 600), key, file });
  for (const f of files) { const src = readText(path.join(dir, f)); try { new vm.Script(Module.wrap(src.replace(/^#!.*/, '')), { filename: f }); } catch (e) { add(`${f} 구문 오류`, `${e.message} (${String(e.stack || '').split('\n')[0]})`, `S1|${f}`, f); } }
  // 2026-11-26: 제어 문자(0x00~0x1F 중 탭, 줄바꿈 제외) 검사. 쓰기 스크립트가 '\b' 를 백스페이스(0x08)로 넣어도 JS 는 구문 오류가 아니라 정규식만 틀어짐
  //   (11-26 orch-selfcheck.js s8 정규식, tools/Harness/verify/form_scen_gen.py:47, facts_lockrules.py:328 실측). VM .js 와 test/*.js 를 본다
  { const CTRL = /[\x00-\x08\x0B\x0C\x0E-\x1F]/; const tests = lsDir(path.join(dir, 'test')).filter(e => e.isFile() && /\.js$/.test(e.name)).map(e => `test/${e.name}`);
    for (const f of [...files, ...tests]) { const src = readText(path.join(dir, f)); const m = CTRL.exec(src); if (!m) continue; const line = src.slice(0, m.index).split('\n').length; add(`${f} 제어 문자`, `${line}줄 0x${m[0].charCodeAt(0).toString(16).padStart(2, '0')} · 쓰기 스크립트 이스케이프 확인(\\b, \\x08 등)`, `S1|ctrl|${f}`, f); } }
  for (const f of ['package.json', 'quick.json', 'steps.json']) { const t = readText(path.join(dir, f)); if (!t) continue; try { JSON.parse(t.replace(/^﻿/, '')); } catch (e) { add(`${f} JSON 오류`, e.message, `S1|${f}`, f); } }
  const u = a.undef ? undefNames(dir, a.root, files) : { hits: [], skip: '꺼짐(harness orch.selfUndefCheck · 로컬 lint 실행 금지 지시 2026-06-17 과 겹쳐 사용자 결정 대기)' };
  // 개선안 20261218001919_INC: 구문 오류로 이미 S1|<파일> 이 올라간 파일은 eslint '해석 실패' 항목을 다시 올리지 않음(파일 1개 = 키 2개, R12 사건 2건이던 중복)
  const synBad = new Set(items.filter(i => i.key === `S1|${i.file}`).map(i => i.file));
  for (const h of u.hits) if (!(/^해석 실패: /.test(h.name) && synBad.has(h.file))) add(`${h.file} 정의 안 된 이름 '${h.name}'`, `${h.lines.slice(0, 5).join(', ')}줄 · 실행되는 순간 ReferenceError(창 다시 로드 뒤에만 도는 경로는 시험에서 드러나지 않음)`, `S1|undef|${h.file}|${h.name}`, h.file);
  const hs = hiddenScan(dir, files);
  for (const h of hs.hits) add(`${h.file} 숨김 덮어씀 .${h.cls}`, `${h.line}줄 id=${h.ids.join(', ')} · .${h.cls}{display:${h.display}} 이 hidden 을 덮어써 빈 상자로 보임 · .${h.cls}[hidden]{display:none} 추가`, `S1|hidden|${h.file}|${h.cls}`, h.file);
  return { items, files: files.length, undef: u.skip || `${u.hits.length}건 · ${u.ms}ms`, hidden: `${hs.hits.length}건 · ${hs.ms}ms` };
}
// 2026-12-14 개선안 20261210200115_SELF: 편집 직후 hook(.claude/hooks/check-vm-doc-style.py)이 고친 파일 1개만 검사할 때 부름
/** 파일 1개의 정의 안 된 이름 검사. root = 프로젝트 루트. 반환 { hits: [{ file, name, lines }], ms } 또는 { hits: [], skip } */
function undefFile(file, root) {
  let on = false; try { on = harnessOf(root).orch.selfUndefCheck === true; } catch { /* 설정을 못 읽으면 꺼짐(orch-selfcheck.js 기본값과 같음) */ }
  if (!on) return { hits: [], skip: '꺼짐(harness orch.selfUndefCheck)' };
  return undefNames(path.dirname(file), root, [path.basename(file)]);
}
module.exports = { scan, UNDEF_WEBVIEW, hiddenScanSrc, hiddenScan, undefFile };
// 사용: node selfcheck-s1.js --undef <파일> → 결과 JSON 1줄
if (require.main === module && process.argv[2] === '--undef' && process.argv[3]) process.stdout.write(JSON.stringify(undefFile(path.resolve(process.argv[3]), path.join(__dirname, '..', '..'))) + '\n');
