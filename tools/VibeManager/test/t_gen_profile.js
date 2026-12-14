// 실효 프로필 계산 시험(개선안 20261208230513_SELF, 2026-12-08) · 대상 tools/Harness/generative/profile.js
//   사용: node test/t_gen_profile.js [VibeManager 폴더]
//   등급 4(S, M, L, E) × 덮어쓰기 표본(없음, audit 덮어쓰기, GMP 규제, 덮어쓰기 + GMP) 통과 확인
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const P = require(path.join(vm, '..', 'Harness', 'generative', 'profile.js'));
let pass = 0, fail = 0;
const ok = (c, name, detail) => { if (c) { pass++; console.log(`PASS ${name}`); } else { fail++; console.log(`FAIL ${name}${detail ? ' ' + detail : ''}`); } };
const keys = Object.keys(P.TABLE);

ok(P.GRADES.join(',') === 'S,M,L,E', '① 등급 4단계 S, M, L, E');
ok(keys.length === 10, '① 3.9.4 표 항목 10개', `${keys.length}`);

for (const g of P.GRADES) {
  // 덮어쓰기 없음
  const e0 = P.effective(g);
  ok(keys.every(k => e0.items[k].grade === g && e0.items[k].source === 'scale' && e0.items[k].value === P.TABLE[k][g]), `② ${g} 덮어쓰기 없음 = 전 항목 등급 ${g}, 출처 scale`);
  // audit 만 E 로 덮어쓰기
  const e1 = P.effective(g, { audit: 'E' });
  ok(e1.items.audit.grade === 'E' && e1.items.audit.source === 'override' && e1.items.audit.value === P.TABLE.audit.E, `③ ${g} audit=E 덮어쓰기 = audit E, 출처 override`);
  ok(keys.filter(k => k !== 'audit').every(k => e1.items[k].grade === g && e1.items[k].source === 'scale'), `③ ${g} audit 외 항목 = 등급 ${g} 그대로`);
  // GMP 규제
  const e2 = P.effective(g, null, { regulation: 'GMP' });
  const want = P.GRADES.indexOf(g) < 2 ? 'L' : g; const wantSrc = P.GRADES.indexOf(g) < 2 ? 'regulation' : 'scale';
  ok(e2.items.audit.grade === want && e2.items.audit.source === wantSrc, `④ ${g} GMP = audit ${want}, 출처 ${wantSrc}`, JSON.stringify(e2.items.audit));
  // audit 를 S 로 낮춰도 GMP 하한
  const e3 = P.effective(g, { audit: 'S', screen: 'E' }, { regulation: ['GMP'] });
  ok(e3.items.audit.grade === 'L' && e3.items.audit.source === 'regulation', `⑤ ${g} audit=S 덮어쓰기 + GMP = audit L, 출처 regulation`);
  ok(e3.items.screen.grade === 'E' && e3.items.screen.source === 'override', `⑤ ${g} screen=E 덮어쓰기 유지`);
}

// 266줄 예시: M 등급인데 규제 때문에 감사는 L 수준
const ex = P.effective('m', null, { regulation: 'gmp' });
ok(ex.scale === 'M' && ex.items.audit.grade === 'L' && ex.items.approval.grade === 'M', '⑥ 3.9.4 예시 M + GMP = 감사 L, 나머지 M');
ok(P.effective('S', null, { regulation: '없음' }).items.audit.grade === 'S', '⑥ 규제 없음 = 하한 없음');
const thrown = f => { try { f(); return false; } catch { return true; } };
ok(thrown(() => P.effective('X')), '⑦ 등급 값 오류 = 예외');
ok(thrown(() => P.effective('S', { nope: 'L' })), '⑦ 없는 항목 덮어쓰기 = 예외');
ok(thrown(() => P.effective('S', { audit: 'Z' })), '⑦ 덮어쓰기 등급 값 오류 = 예외');

// ⑧ 규모 등급 원장 연결(개선안 20261208232015_SELF): 원장 값 일치, 원장 값 변경 반영, 원장 없음·깨짐 = 초안
const catFile = path.join(vm, '..', 'catalog', 'scale_profiles.json');
const cat = JSON.parse(fs.readFileSync(catFile, 'utf8'));
const keyOf = k => ({ localeCurrency: 'i18n', codeNumbering: 'codeScheme', perfOps: 'perf' }[k] || k);
const src = P.TABLE_SOURCE || {};
ok(src.from === 'catalog' && path.resolve(src.file) === path.resolve(catFile) && !src.missing.length, '⑧ 표 출처 = 원장, 빠진 항목 0', JSON.stringify(src));
const diff = [];
for (const it of cat.items) for (const g of P.GRADES) {
  const x = P.effective(g).items[keyOf(it.key)];
  if (!x || x.value !== it.values[g] || x.label !== it.label) diff.push(`${it.key}.${g}`);
}
ok(cat.items.length === 10 && !diff.length, `⑧ 원장 값 일치 ${cat.items.length}항목 × 4등급`, diff.join(','));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gen_profile_'));
try {
  const f = path.join(tmp, 'scale_profiles.json');
  const c2 = JSON.parse(JSON.stringify(cat));
  c2.items.find(i => i.key === 'perfOps').values.L = '시험 값';
  c2.items = c2.items.filter(i => i.key !== 'screen');
  fs.writeFileSync(f, JSON.stringify(c2));
  const t2 = P.loadTable(f);
  ok(P.effective('L', null, { table: t2.table }).items.perf.value === '시험 값', '⑧ 원장 값 변경 = 실효 값에 반영');
  ok(t2.source.missing.join() === 'screen' && t2.table.screen.L === P.DRAFT_TABLE.screen.L, '⑧ 원장에 없는 항목 = 초안 값, missing 에 기록');
  fs.writeFileSync(f, '{ 깨진 원장');
  const t3 = P.loadTable(f);
  ok(t3.source.from === 'draft' && /읽기 실패/.test(t3.source.error) && t3.table === P.DRAFT_TABLE, '⑧ 깨진 원장 = 초안 표, 사유 기록');
  const t4 = P.loadTable(path.join(tmp, 'none.json'));
  ok(t4.source.from === 'draft' && t4.table === P.DRAFT_TABLE, '⑧ 원장 없음 = 초안 표');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS  PASS ${pass}`);
process.exit(fail ? 1 : 0);
