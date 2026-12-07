#!/usr/bin/env node
'use strict';
// react19-vite-tailwind 팩 자기 시험. 개선안 20261204233545_SELF, 2026-12-05
//   node tools/packs/tobe-fe/react19-vite-tailwind/selftest.js
// T1 pack.json 과 contract_v1.json 대조(selftest_all.js checkPack 키 빈칸 0, 미검증 계약 genGate.scaffold 1건)
// T2 계약 함수 제공
// T3 화면 수 = App.tsx 줄 단위 정규식으로 센 수, 화면 파일 전부 있음
// T4 API 호출 합계 = 화면 파일 줄 단위 정규식 합계, proc 빈 값
// T5 그리드 컬럼 합계 = 화면 파일 줄 단위 정규식 합계
// T6 컴포넌트 1화면 건수 = 줄 단위 정규식 건수, 없는 화면 null
// T7 genGate.check 임시 파일 지적 위치, scaffold null
// T8 SAMWON packages/web/src 쓰기 0(시험 전후 해시), contract.js 쓰기 호출 없음
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const SAMPLE = 'CM_BOARD_010';
const results = [];
const T = (name, ok, detail) => { results.push({ name, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' | ' + detail : ''}`); };
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const readText = f => fs.readFileSync(f, 'utf8').replace(/^﻿/, '');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const listFiles = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'node_modules' ? [] : listFiles(path.join(d, e.name))) : [path.join(d, e.name)]) : [];
const snap = d => { const m = {}; for (const f of listFiles(d)) { const s = fs.statSync(f); m[f] = `${s.size}:${s.mtimeMs}:${sha(f)}`; } return m; };
const diffSnap = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]);
const commentLine = l => /^\s*(\/\/|\/\*|\*|\{\s*\/\*)/.test(l);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-react19-selftest-'));
let before = null, srcDir = null;
try {
  const pack = readJson(path.join(__dirname, 'pack.json'));
  const V = pack.values;
  const C = require('./contract');
  srcDir = path.join(C.root(), V.srcDir);
  before = snap(srcDir);

  // T1
  const cv = readJson(path.join(ROOT, 'tools', 'packs', 'contract_v1.json'));
  const axis = cv.axes.find(x => x.key === 'tobeFe');
  const sa = require(path.join(ROOT, 'tools', 'packs', 'selftest_all.js'));
  const ck = sa.checkPack(pack, __dirname, cv, {});
  // 축 이름 비교(selftest_all.js:75)는 축마다 NSCM 팩 이름 1개만 받음. 이 팩 대상 밖이라 따로 셈
  const nameErr = ck.errors.filter(e => e.startsWith(`축 tobeFe 팩 이름 `));
  const otherErr = ck.errors.filter(e => !nameErr.includes(e));
  const covered = axis ? axis.required.every(r => pack.provides.includes(r) || (pack.contracts && pack.contracts[r])) : false;
  T('T1 pack.json', axis && pack.axis === 'tobeFe' && covered && pack.contracts.genGate.scaffold === null && !ck.keyGaps.length && !otherErr.length
    && ck.unverified.length === 1 && ck.unverified[0] === 'genGate.scaffold' && pack.skills.recommended.includes('vercel-react-best-practices'),
    `필수 ${axis ? axis.required.join(',') : '없음'} · 키 빈칸 ${ck.keyGaps.length} · 미검증 계약 ${ck.unverified.join(',') || '없음'} · 이름 비교 오류 ${nameErr.length}(대상 밖) · 그 밖 오류 ${otherErr.length}${otherErr.length ? ' ' + otherErr.join(',') : ''}`);

  // T2
  const need = cv.contracts.filter(c => [...pack.provides, ...Object.keys(pack.contracts)].includes(c.name)).flatMap(c => c.functions.map(fn => `${c.name}.${fn.name}`));
  const lack = need.filter(k => { const [c, fn] = k.split('.'); return !C[c] || typeof C[c][fn] !== 'function'; });
  T('T2 계약 함수', need.length === 6 && !lack.length, `필요 ${need.length}개 · 없음 ${lack.length}개${lack.length ? ' ' + lack.join(',') : ''}`);

  // T3 줄 단위 독립 계산: @/features 를 import 하는 줄의 이름 → <Route 줄에 나오는 이름(중복 제거)
  const appText = readText(path.join(C.root(), V.appFile)).split(/\r?\n/);
  const featNames = new Set();
  for (const l of appText) {
    if (commentLine(l) || l.indexOf(`'${V.featuresAlias}`) < 0 && l.indexOf(`"${V.featuresAlias}`) < 0) continue;
    const m = /^\s*(?:import|const|let|var)\s+(\w+)/.exec(l);
    if (m) featNames.add(m[1]);
  }
  const routed = new Set();
  for (const l of appText) if (!commentLine(l) && l.includes('<Route')) for (const t of l.matchAll(/<(\w+)/g)) if (featNames.has(t[1])) routed.add(t[1]);
  const scr = C.tobeFacts.screens(null);
  const noFile = scr ? scr.filter(s => !s.path || !fs.existsSync(s.path)) : [];
  T('T3 화면', Array.isArray(scr) && scr.length > 0 && scr.length === routed.size && !noFile.length && scr.some(s => s.screen === SAMPLE),
    `계약 ${scr ? scr.length : 'null'} · 정규식 ${routed.size} · 파일 없음 ${noFile.length}`);

  // T4, T5 화면 파일(중복 제거)마다 줄 단위 독립 계산
  const files = [...new Set((scr || []).map(s => s.path))];
  let apiC = 0, apiR = 0, gridC = 0, gridR = 0, procNotEmpty = 0;
  const methods = V.httpMethods.join('|');
  for (const f of files) {
    const lines = readText(f).split(/\r?\n/);
    const apiN = [], helpN = [];
    for (const l of lines) {
      const a = new RegExp(`^\\s*import\\s+(\\w+).*from\\s+['"]${V.apiClient.replace(/[/@]/g, '\\$&')}['"]`).exec(l);
      if (a) apiN.push(a[1]);
      const h = new RegExp(`(?:const|let|var)\\s+(\\w+)\\s*=\\s*${V.columnHelperFn}\\b`).exec(l);
      if (h) helpN.push(h[1]);
    }
    for (const l of lines) {
      if (commentLine(l)) continue;
      for (const n of apiN) apiR += (l.match(new RegExp(`\\b${n}\\s*\\.\\s*(?:${methods})\\s*(?:<[^()]*?>)?\\s*\\(`, 'g')) || []).length;
      for (const n of helpN) gridR += (l.match(new RegExp(`\\b${n}\\s*\\.\\s*(?:accessor|display)\\s*\\(`, 'g')) || []).length;
    }
    const text = readText(f);
    const ac = C.apiCallsInText(text, f), gc = C.gridColumnsInText(text, f);
    apiC += ac.length; gridC += gc.length; procNotEmpty += ac.filter(x => x.proc !== '').length;
  }
  T('T4 API 호출', apiC > 0 && apiC === apiR && procNotEmpty === 0, `화면 파일 ${files.length} · 계약 ${apiC} · 정규식 ${apiR} · proc 값 있음 ${procNotEmpty}`);
  T('T5 그리드 컬럼', gridC > 0 && gridC === gridR, `계약 ${gridC} · 정규식 ${gridR}`);

  // T6
  const comp = C.tobeFacts.components(SAMPLE);
  const sFile = scr.find(s => s.screen === SAMPLE).path;
  let compR = 0;
  for (const l of readText(sFile).split(/\r?\n/)) if (!commentLine(l)) compR += (l.match(/<[A-Z][\w.]*\b/g) || []).length;
  const api1 = C.tobeFacts.apiCalls(SAMPLE), grid1 = C.tobeFacts.gridColumns(SAMPLE);
  T('T6 1화면 읽기', comp && comp.length === compR && C.tobeFacts.components('NO_SUCH_SCREEN') === null && C.tobeFacts.apiCalls('NO_SUCH_SCREEN') === null
    && C.tobeFacts.gridColumns('NO_SUCH_SCREEN') === null && api1 && api1.length > 0 && grid1 && grid1.length > 0 && grid1.every(g => g.binding && 'header' in g && 'visible' in g),
    `${SAMPLE} 컴포넌트 ${comp ? comp.length : 'null'}/${compR} · API ${api1 ? api1.length : 'null'} · 그리드 컬럼 ${grid1 ? grid1.length : 'null'} · 없는 화면 null`);

  // T7 임시 파일 2개(SAMWON 밖)
  const bad = path.join(tmp, 'Bad.tsx'), good = path.join(tmp, 'Good.tsx');
  fs.writeFileSync(bad, [
    "import axios from 'axios';",
    "export default function Bad() { console.log('x');",
    "  const v = <div style={{ width: 10 }} />;",
    "  fetch('/api/x'); refetch(); obj.fetch(1);",
    "  // console.log('주석');",
    '  return v; }',
  ].join('\n'), 'utf8');
  fs.writeFileSync(good, "import api from '@/services/api-client';\nexport default function Good() { return <div className=\"w-10\" />; }\n", 'utf8');
  const got = C.genGate.check([bad, good]);
  const want = ['1:api-client 우회 axios 직접 import', '2:금지사항 1 console.log', '3:금지사항 2 style 인라인', '4:api-client 우회 fetch 호출'];
  const gotKeys = got ? got.map(x => `${x.line}:${x.rule}`).sort() : [];
  T('T7 genGate', got && JSON.stringify(gotKeys) === JSON.stringify(want) && got.every(x => x.file.endsWith('Bad.tsx'))
    && C.genGate.check([path.join(tmp, 'none')]) === null && C.genGate.scaffold(SAMPLE, {}) === null,
    `지적 ${got ? got.length : 'null'}건(기대 4) · Good.tsx 0건 · 없는 경로 null · scaffold null`);
} catch (e) {
  T('예외', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : String(e));
} finally {
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) { }
}

// T8
try {
  const after = before ? snap(srcDir) : {};
  const changed = before ? diffSnap(before, after) : ['시작 스냅샷 없음'];
  const csrc = readText(path.join(__dirname, 'contract.js'));
  const writes = /\b(writeFile|appendFile|mkdir|rmSync|unlink|rename|copyFile)\w*\s*\(/.test(csrc);
  T('T8 SAMWON 쓰기 0', before && Object.keys(before).length > 0 && !changed.length && !writes,
    `감시 파일 ${before ? Object.keys(before).length : 0}개 · 바뀐 것 ${changed.length}개 · contract.js 쓰기 호출 ${writes ? '있음' : '없음'}`);
} catch (e) { T('T8 SAMWON 쓰기 0', false, String(e)); }

const fail = results.filter(r => !r.ok).length;
console.log(fail ? `FAIL ${fail}/${results.length}` : `ALL PASS ${results.length}/${results.length}`);
process.exit(fail ? 1 : 0);
