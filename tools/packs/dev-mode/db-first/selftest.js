#!/usr/bin/env node
'use strict';
// db-first 팩 자기 시험. 2026-12-04 VMO 20261204080747_SELF
//   node tools/packs/dev-mode/db-first/selftest.js
// T1 pack.json 과 contract_v1.json 대조, T2 계약 함수 제공, T3 scope() = harness.json repairScope,
// T4 allowedTargets 표(DB_ONLY 는 nscm-fe, nscm-be 가이드만, DB_FE 는 수정 대상), T5 JS 와 PY 결과 차이(현재 설정, DB_FE 임시 설정, 표에 없는 값, 파일 없음),
// T6 members 파일 존재(check-work-mode.ps1 은 목록만)
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const C = require('./contract');
const ROOT = C.ROOT;
const results = [];
const T = (name, ok, detail) => { results.push({ name, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' | ' + detail : ''}`); };
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(',')}]`
  : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',')}}`
  : JSON.stringify(v);

function pySnapshot(project) {
  const args = ['-I', path.join(__dirname, 'contract.py')];
  if (project) args.push('--project', project);
  for (const exe of ['python', 'py']) {
    const r = spawnSync(exe, args, { encoding: 'utf8', timeout: 30000, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    if (r.error && r.error.code === 'ENOENT') continue;
    if (r.status !== 0) return { err: `${exe} 종료 코드 ${r.status} ${String(r.stderr).trim().slice(0, 200)}` };
    try { return { val: JSON.parse(r.stdout) }; } catch (e) { return { err: `${exe} 출력 해석 실패 ${String(r.stdout).slice(0, 200)}` }; }
  }
  return { err: 'python 실행 파일 없음' };
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-dbfirst-selftest-'));
try {
  // T1
  const pack = readJson(path.join(__dirname, 'pack.json'));
  const cv = readJson(path.join(ROOT, 'tools', 'packs', 'contract_v1.json'));
  const axis = cv.axes.find(x => x.key === 'devMode');
  T('T1 pack.json', axis && pack.axis === 'devMode' && axis.nscm === pack.name && axis.required.every(r => pack.provides.includes(r))
    && Object.values(pack.entry).every(f => fs.existsSync(path.join(__dirname, f))),
    `provides ${pack.provides.join(',')} · 필수 ${axis ? axis.required.join(',') : '없음'}`);

  // T2
  const need = cv.contracts.filter(c => pack.provides.includes(c.name)).flatMap(c => c.functions.map(fn => `${c.name}.${fn.name}`));
  const lack = need.filter(k => { const [c, fn] = k.split('.'); return !C[c] || typeof C[c][fn] !== 'function'; });
  T('T2 계약 함수', need.length > 0 && !lack.length, `필요 ${need.length}개 · 없음 ${lack.length}개${lack.length ? ' ' + lack.join(',') : ''}`);

  // T3
  const raw = readJson(path.join(ROOT, 'tools', 'Harness', 'harness.json')).repairScope;
  const s = C.devMode.scope();
  T('T3 scope()', s === raw && s !== null, `scope() '${s}' · harness.json repairScope '${raw}'`);

  // T4
  const a = C.devMode.allowedTargets('DB_ONLY'), b = C.devMode.allowedTargets('DB_FE');
  const fb = ['nscm-fe', 'nscm-be'];
  const ok4 = a && b && fb.every(x => a.guideOnly.includes(x) && !a.edit.includes(x) && b.edit.includes(x)) && b.guideOnly.length === 0
    && a.edit.includes('db:objects') && C.devMode.allowedTargets('__NONE__') === null;
  T('T4 allowedTargets', ok4, `DB_ONLY 수정 ${a ? a.edit.length : '-'}개, 가이드만 ${a ? a.guideOnly.join(',') : '-'} · DB_FE 수정 ${b ? b.edit.length : '-'}개, 가이드만 ${b ? b.guideOnly.length : '-'}개 · 표에 없는 값 null`);

  // T5
  const fFe = path.join(tmp, 'fe.json'); fs.writeFileSync(fFe, JSON.stringify({ repairScope: 'DB_FE' }));
  const fBad = path.join(tmp, 'bad.json'); fs.writeFileSync(fBad, JSON.stringify({ repairScope: 'XX' }));
  const cases = [['현재 설정', null], ['DB_FE 임시', fFe], ['표에 없는 값', fBad], ['파일 없음', path.join(tmp, 'none.json')]];
  const diffs = [];
  for (const [label, proj] of cases) {
    const js = C.snapshot(proj || undefined);
    const py = pySnapshot(proj);
    if (py.err) diffs.push(`${label}: ${py.err}`);
    else if (canon(js) !== canon(py.val)) diffs.push(`${label}: JS ${canon(js)} / PY ${canon(py.val)}`);
  }
  T('T5 JS, PY 결과', !diffs.length, `비교 ${cases.length}건 · 차이 ${diffs.length}건${diffs.length ? ' ' + diffs.join(' ; ') : ''}`);

  // T6
  const miss = pack.members.filter(m => !fs.existsSync(path.join(ROOT, m.path)));
  T('T6 members', !miss.length && pack.members.every(m => m.edit === false), `${pack.members.length}개 · 없음 ${miss.length}개`);
} catch (e) {
  T('예외', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : String(e));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
const fail = results.filter(r => !r.ok).length;
console.log(`결과 ${results.length - fail}/${results.length} 통과`);
process.exit(fail ? 1 : 0);
