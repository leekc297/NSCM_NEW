#!/usr/bin/env node
// 2026-12-07 사용자 승인 '토큰 보완 4 큰 파일 줄 범위 목록': 큰 소스에서 함수, 클래스 위치를 줄 범위로 보여 줌. 읽기만 함.
//   실측 12-07(지난 7일 VM AI 세션 1,433개): workbench.js 248번, orch-selfcheck.js 124번, orch-usercheck.js 119번, orch-improve.js 114번 Read.
//   AI 가 위치를 찾으려고 grep 과 Read 를 여러 번 하는 대신 이 목록에서 범위를 보고 그 범위만 Read(offset, limit). 범위 밖이 필요하면 더 읽음(내용을 빼지 않음)
//   사용: node tools/VibeManager/code-map.js <파일> [이름 일부 ...]
//     이름을 주면 그 이름이 든 정의만. 출력 = '시작-끝 종류 이름' 한 줄씩. 끝 = 다음 정의 앞 줄(들여쓰기 0 정의 기준)
'use strict';
const fs = require('fs'); const path = require('path');

// 줄마다 정의 찾기. 들여쓰기 깊이(depth)도 같이 둠. 웹뷰 HTML 안 클라이언트 스크립트 함수(들여쓰기 0, 'function x(') 도 잡힘
const JS = [
  [/^(\s*)(?:export\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/, 'function'],
  [/^(\s*)(?:export\s+)?class\s+([A-Za-z_$][\w$]*)/, 'class'],
  [/^(\s*)(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/, 'function'],
  [/^(\s+)(?:async\s+)?(?!if\b|for\b|while\b|switch\b|catch\b|return\b|function\b)([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*$/, 'method'],
  [/^(\s*)(?:case\s+)('[^']+'|"[^"]+")\s*:/, 'case']
];
const PY = [[/^(\s*)(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/, 'def'], [/^(\s*)class\s+([A-Za-z_]\w*)/, 'class']];

function map(file) {
  const ext = path.extname(file).toLowerCase(); const pats = ext === '.py' ? PY : JS;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/); if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop(); const defs = []; // 끝 줄바꿈 뒤 빈 칸은 줄로 세지 않음
  lines.forEach((ln, i) => { for (const [re, kind] of pats) { const m = re.exec(ln); if (m) { defs.push({ line: i + 1, depth: m[1].length, kind, name: m[2] }); break; } } });
  // 끝 줄 = 같은 깊이 이하의 다음 정의 앞 줄. 없으면 파일 끝
  defs.forEach((d, k) => { let e = lines.length; for (let j = k + 1; j < defs.length; j++) if (defs[j].depth <= d.depth) { e = defs[j].line - 1; break; } d.end = e; });
  return { lines: lines.length, defs };
}

if (require.main === module) {
  const [f, ...names] = process.argv.slice(2);
  if (!f) { console.log('사용: node tools/VibeManager/code-map.js <파일> [이름 일부 ...]'); process.exit(2); }
  const abs = path.resolve(f); if (!fs.existsSync(abs)) { console.log(`파일 없음: ${abs}`); process.exit(1); }
  const m = map(abs); const want = names.map(n => n.toLowerCase());
  const out = m.defs.filter(d => !want.length || want.some(n => d.name.toLowerCase().includes(n)));
  console.log(`# ${path.basename(abs)} ${m.lines}줄, 정의 ${m.defs.length}개${want.length ? `, 이름 '${names.join("', '")}' ${out.length}개` : ''}`);
  for (const d of out) console.log(`${d.line}-${d.end} ${d.kind} ${d.name}`);
}
module.exports = { map };
