// 2026-12-16 개선안 20261212192218_VISION: paths() 가 3초 기억한 값을 돌려줄 때 claudeModel getter(모델 목록 정렬)를 다시 부르지 않는지 확인
//   extension.js 의 paths() 원문 1줄을 그대로 꺼내 돌린다. pathsCompute 는 vibe-ctx resolve 와 같은 getter 를 가진 객체를 돌려주는 대역
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || path.join(__dirname, '..');
const src = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
const ml = require(path.join(dir, 'model-list.js'));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('PASS ' + m); } else { fail++; console.log('FAIL ' + m); } };

const line = src.split(/\r?\n/).find(l => /^function paths\(\) \{/.test(l));
ok(!!line, 'extension.js 에 function paths() 줄 있음');
if (!line) { console.log(`PASS ${pass} FAIL ${fail}`); process.exit(1); }

function run(cfg) {
  let calls = 0;
  const pathsCompute = () => ({
    root: 'C:/x', claudeModelSet: cfg.set, modelList: cfg.list,
    get claudeModel() { calls++; return ml.defaultModel(this); },
  });
  const make = new Function('pathsCompute', `let pathsMemo = null, pathsMemoAt = 0;\n${line}\nreturn { paths, reset: () => { pathsMemo = null; } };`);
  const h = make(pathsCompute);
  const vals = new Set();
  for (let i = 0; i < 100; i++) vals.add(h.paths().claudeModel);
  const first = calls;
  const a = h.paths(); a.claudeModel = 'changed'; // 돌려준 사본을 바꿔도 기억한 값은 그대로
  const b = h.paths();
  h.reset(); h.paths();
  return { calls: first, callsAfterReset: calls, vals: [...vals], copyIsolated: b.claudeModel !== 'changed' && a !== b };
}

const list = [{ id: 'claude-opus-4-1' }, { id: 'claude-opus-5-5' }, { id: 'claude-sonnet-5-5' }];
const cases = [
  { name: '설정 값', set: 'claude-sonnet-5-5', list },
  { name: '빈 설정', set: '', list },
  { name: '빈 목록', set: '', list: [] },
];
for (const c of cases) {
  const want = ml.defaultModel({ claudeModelSet: c.set, modelList: c.list });
  const r = run(c);
  console.log(`  ${c.name}: defaultModel 호출 ${r.calls}번(100번 부름), 값 ${r.vals.join(',')}, 기대 ${want}`);
  ok(r.calls === 1, `${c.name}: 100번 불러 defaultModel 호출 1번`);
  ok(r.vals.length === 1 && r.vals[0] === want, `${c.name}: claudeModel 값이 종전 계산과 같음(${want})`);
  ok(r.copyIsolated, `${c.name}: 돌려준 값은 사본`);
  ok(r.callsAfterReset === 2, `${c.name}: 기억을 지우면 다시 계산(호출 ${r.callsAfterReset}번)`);
}
console.log(`PASS ${pass} FAIL ${fail}`);
process.exit(fail ? 1 : 0);
