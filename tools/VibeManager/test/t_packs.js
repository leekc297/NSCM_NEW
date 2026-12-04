// t_packs.js : 팩 selftest 일괄 실행기 tools/packs/selftest_all.js 시험 (VM 멀티 프로젝트 P5, 개선안 20261204080749_SELF, 2026-12-04)
//   사용: node test/t_packs.js [VibeManager 폴더]
//   사례
//     F1 형식 검사 음성 사례(가짜 pack.json, 임시 폴더): 축 없음, 필수 계약 없음, 팩 이름 다름, selftest 파일 없음, members 파일 없음 = FAIL
//     F2 같은 뜻 키(pack, requires_tools, entry.selftest)를 받음. skills, members 빈칸은 keyGaps, --strict 면 FAIL
//     F3 contracts 에 적고 함수가 null 인 계약 = 미검증 계약(FAIL 아님)
//     R1 실제 7팩: pack.json 검사와 팩 selftest 실행 결과 팩별 PASS(contract_v1.json axes 7축 팩 이름 전부 있음)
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
for (const p of packs) ok(p.ok, `R1 팩 ${p.name}(${p.axis}) selftest ${p.run ? `종료 코드 ${p.run.code} ${Math.round(p.run.ms / 100) / 10}s` : '실행 안 함'}${p.errors.length ? ' 오류 ' + p.errors.join(' / ') : ''}`);
const want = cv.axes.map(a => a.nscm).sort();
ok(res && res.ok && r.status === 0 && packs.map(p => p.name).sort().join() === want.join(), `R1 팩 ${res ? `${res.pass}/${res.packs}` : '결과 줄 없음'} · 기대 ${want.length}팩 · 종료 코드 ${r.status}${r.error ? ' ' + r.error.code : ''}`);

console.log(`결과 PASS ${passes} FAIL ${fails}`);
if (fails) console.log('SOME FAIL');
process.exit(fails ? 1 : 0);
