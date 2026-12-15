// t_packs.js : 팩 selftest 일괄 실행기 tools/packs/selftest_all.js 시험 (VM 멀티 프로젝트 P5, 개선안 20261204080749_SELF, 2026-12-04)
//   사용: node test/t_packs.js [VibeManager 폴더]
//   사례
//     F1 형식 검사 음성 사례(가짜 pack.json, 임시 폴더): 축 없음, 필수 계약 없음, 팩 이름 다름, selftest 파일 없음, members 파일 없음 = FAIL
//     F2 같은 뜻 키(pack, requires_tools, entry.selftest)를 받음. skills, members 빈칸은 keyGaps, --strict 면 FAIL
//     F3 contracts 에 적고 함수가 null 인 계약 = 미검증 계약(FAIL 아님). 선택 계약(asisLive)과 provides 에도 있는 계약도 같음. 적지 않은 선택 계약 = 오류 0, 미검증 0
//     R1 실제 팩 전부(NSCM 7팩 + P7 새 팩): pack.json 검사와 팩 selftest 실행 결과 팩별 PASS(contract_v1.json axes 7축 NSCM 팩 이름 전부 있음,
//        새 팩은 NSCM 팩 이름 규칙만 빼고 판정, 2026-12-05 개선안 20261204230934_SELF)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const REPO = path.resolve(VM, '..', '..');
const SA = path.join(REPO, 'tools', 'packs', 'selftest_all.js');
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };

let sa;
try { sa = require(SA); } catch (e) { console.log('LOAD_FAIL selftest_all.js ' + e.message); process.exit(1); }
const cv = JSON.parse(fs.readFileSync(path.join(REPO, 'tools', 'packs', 'contract_v1.json'), 'utf8').replace(/^﻿/, ''));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_packs_'));
try {
  const dir = path.join(tmp, 'tobe-db', 'oracle19c');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'selftest.js'), 'process.exit(0)\n');
  const base = { name: 'oracle19c', axis: 'tobeDb', provides: ['dbConvert'], skills: ['db'], requires: [], members: [], selftest: 'selftest.js' };
  const chk = (over, opt) => sa.checkPack(Object.assign({}, base, over), dir, cv, opt);

  // F1
  ok(chk({}).errors.length === 0, 'F1 기준 pack.json 오류 0');
  ok(chk({ axis: 'noSuchAxis' }).errors.some(e => e.includes('없는 축')), 'F1 contract_v1.json 에 없는 축 = 오류');
  ok(chk({ provides: ['tobeDb'] }).errors.some(e => e.includes('필수 계약 없음 dbConvert')), 'F1 축 필수 계약(dbConvert) 없음 = 오류');
  ok(chk({ name: 'mssql2' }).errors.some(e => e.includes('팩 이름')), 'F1 축 팩 이름 다름 = 오류');
  ok(chk({ selftest: 'nope.js' }).errors.some(e => e.includes('selftest 파일 없음')), 'F1 selftest 파일 없음 = 오류');
  ok(chk({ members: [{ file: 'tools/packs/__no_such_file__.js' }] }).errors.some(e => e.includes('members 파일 없음 1건')), 'F1 members 파일 없음 = 오류');
  ok(chk({ provides: 'dbConvert' }).errors.some(e => e.includes('provides 가 목록이 아님')), 'F1 provides 형식 오류');
  const noName = Object.assign({}, base); delete noName.name;
  ok(sa.checkPack(noName, dir, cv).errors.includes('키 없음 name'), 'F1 name 없음 = 오류');

  // F2
  const alias = { pack: 'oracle19c', axis: 'tobeDb', provides: ['dbConvert'], requires_tools: ['node'], entry: { selftest: 'selftest.js' } };
  const ra = sa.checkPack(alias, dir, cv);
  ok(ra.errors.length === 0 && ra.keys.name === 'pack' && ra.keys.requires === 'requires_tools' && ra.keys.selftest === 'entry.selftest', `F2 같은 뜻 키 받음(${JSON.stringify(ra.keys)})`);
  ok(ra.keyGaps.join(',') === '키 없음 skills,키 없음 members', `F2 빈 키 = keyGaps(${ra.keyGaps.join(',')})`);
  ok(sa.checkPack(alias, dir, cv, { strict: true }).errors.includes('키 없음 skills'), 'F2 --strict 면 빈 키 = 오류');
  const noSt = Object.assign({}, alias); delete noSt.entry;
  ok(sa.checkPack(noSt, dir, cv).keys.selftest === '팩 폴더 selftest 파일', 'F2 selftest 키 없으면 팩 폴더 selftest.js 사용');

  // F3
  const r3 = chk({ provides: ['tobeDb'], contracts: { dbConvert: { convert: null, rules: null, when_missing: '미검증' } } });
  ok(r3.errors.length === 0 && r3.unverified.join() === 'dbConvert.convert,rules', `F3 null 계약 = 미검증 계약(${r3.unverified.join()})`);
  // F3 선택 계약(asisLang 축 asisLive), provides 에도 있는 필수 계약. 2026-12-14 개선안 20261212132935_SELF(합친 안 20261212133714_SELF)
  const live = { name: 'csharp-winforms', axis: 'asisLang', provides: ['asisParser'] };
  const r3o = chk(Object.assign({}, live, { contracts: { asisLive: { open: null, query: null, when_missing: '미검증' } } }));
  ok(r3o.errors.length === 0 && r3o.unverified.join() === 'asisLive.open,query', `F3 선택 계약 asisLive null 함수 = 미검증 계약(오류 ${r3o.errors.length}, ${r3o.unverified.join()})`);
  const r3n = chk(live);
  ok(r3n.errors.length === 0 && r3n.unverified.length === 0, `F3 선택 계약 asisLive 적지 않음 = 오류 ${r3n.errors.length}, 미검증 ${r3n.unverified.length}`);
  const r3p = chk({ contracts: { dbConvert: { convert: null, when_missing: '미검증' } } });
  ok(r3p.errors.length === 0 && r3p.unverified.join() === 'dbConvert.convert', `F3 provides 에 있는 계약의 null 함수 = 미검증 계약(${r3p.unverified.join()})`);
} catch (e) {
  ok(false, '예외 ' + (e && e.stack ? e.stack.split('\n').slice(0, 2).join(' / ') : e));
} finally {
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) { }
}

// R1
const r = cp.spawnSync(process.execPath, [SA], { cwd: REPO, encoding: 'utf8', timeout: 280000, windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
const lines = String(r.stdout || '').split(/\r?\n/);
const packs = lines.filter(l => l.startsWith('PACK ')).map(l => { try { return JSON.parse(l.slice(5)); } catch { return null; } }).filter(Boolean);
const resLine = lines.find(l => l.startsWith('RESULT '));
let res = null; try { res = JSON.parse(resLine.slice(7)); } catch { }
// 2026-12-05 개선안 20261204230934_SELF: P7 새 팩(축마다 NSCM 기본 팩 밖의 팩)도 검사. selftest_all.js 의 '축 팩 이름 nscm 과 다름' 오류는
//   NSCM 기본 팩 이름 규칙이라 새 팩에서는 빼고 판정(그 외 오류, selftest 종료 코드는 그대로 판정). NSCM 7팩은 이름 규칙까지 그대로 판정
const nscmOf = Object.fromEntries(cv.axes.map(a => [a.key, a.nscm]));
const isNscm = p => nscmOf[p.axis] === p.name;
const nameRule = p => e => !isNscm(p) && e === `축 ${p.axis} 팩 이름 ${nscmOf[p.axis]} 과 다름(${p.name})`;
const realErr = p => (p.errors || []).filter(e => !nameRule(p)(e));
for (const p of packs) { const er = realErr(p); ok(!er.length, `R1 팩 ${p.name}(${p.axis}${isNscm(p) ? ', NSCM' : ', 새 팩'}) selftest ${p.run ? `종료 코드 ${p.run.code} ${Math.round(p.run.ms / 100) / 10}s` : '실행 안 함'}${er.length ? ' 오류 ' + er.join(' / ') : ''}`); }
const want = cv.axes.map(a => a.nscm).sort();
const nscmPacks = packs.filter(isNscm), newPacks = packs.filter(p => !isNscm(p));
const allOk = packs.length > 0 && packs.every(p => !realErr(p).length);
// selftest_all.js 종료 코드: 새 팩 중 이름 규칙 오류가 남은 팩이 있으면 1, 없으면 0
// 2026-12-05 사용자 지시 'BATCH 반복 수행 보완': 개선안 20261204233547_SELF(axes[].packs 이름도 통과)가 반영되면 이름 오류 0, 종료 코드 0 이 되는데
//   종전 기대값(새 팩이 있으면 1)이 그대로라 15:48 묶음 끝 판정에서 먼저 종료한 3건(000556, 000549, 233547)이 함께 되돌려짐. 반영 전, 뒤 둘 다 맞게 이름 오류 수로 기대값을 정함
const nameErrN = newPacks.filter(p => (p.errors || []).some(nameRule(p))).length;
const wantStatus = nameErrN ? 1 : 0;
ok(res && allOk && r.status === wantStatus && nscmPacks.map(p => p.name).sort().join() === want.join() && res.missingPacks.length === 0, `R1 팩 ${packs.filter(p => !realErr(p).length).length}/${packs.length}(NSCM ${nscmPacks.length}, 새 팩 ${newPacks.length}) · 기대 NSCM ${want.length}팩 · 종료 코드 ${r.status}(기대 ${wantStatus})${r.error ? ' ' + r.error.code : ''}`);

console.log(`결과 PASS ${passes} FAIL ${fails}`);
if (fails) console.log('SOME FAIL');
process.exit(fails ? 1 : 0);
