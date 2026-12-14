#!/usr/bin/env node
'use strict';
// doc-spec 팩 자기 시험. 2026-12-05 VMO 20261205161940_SELF
//   node tools/packs/spec/doc-spec/selftest.js
// T1 pack.json 필수 키와 값(이름 doc-spec, 축 spec, 제공 specLedger, 원천 형식 xlsx·md, 결정 D14)
// T2 contract_v1.json spec 축(위치 무관) 필수 계약이 provides 안에 있음
// T3 ledger_ref(specpack_v1.json) 요구 원장 파일 8종
// T4 members 파일 존재, edit=false
// T5 planned 생성기 중 있는 파일마다 --selftest 실행, 종료 코드 0 이 아니면 FAIL. 없는 파일은 미검증 수만 표시(실패 아님)
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const results = [];
const T = (name, ok, detail) => { results.push({ name, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' | ' + detail : ''}`); };
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));

try {
  // T1
  const pack = readJson(path.join(__dirname, 'pack.json'));
  const keys = ['pack', 'name', 'axis', 'provides', 'skills', 'requires', 'selftest', 'source_formats', 'decision', 'members'];
  const lack = keys.filter(k => !(k in pack));
  const ok1 = !lack.length && pack.name === 'doc-spec' && pack.pack === 'doc-spec' && pack.axis === 'spec'
    && pack.provides.includes('specLedger') && ['xlsx', 'md'].every(x => pack.source_formats.includes(x))
    && pack.decision && pack.decision.id === 'D14' && fs.existsSync(path.join(__dirname, pack.selftest));
  T('T1 pack.json', ok1, `키 없음 ${lack.length}개${lack.length ? ' ' + lack.join(',') : ''} · 축 ${pack.axis} · 제공 ${pack.provides.join(',')} · 원천 ${pack.source_formats.join(',')} · 결정 ${pack.decision ? pack.decision.id : '-'}`);

  // T2
  const cv = readJson(path.join(ROOT, 'tools', 'packs', 'contract_v1.json'));
  // spec 축은 계약 판에 따라 axes 또는 다른 목록에 있음. 키 이름으로 찾음
  const found = [];
  const walk = (v, at) => {
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
    else if (v && typeof v === 'object') {
      if (v.key === 'spec' || v.axis === 'spec') found.push({ at, v });
      for (const k of Object.keys(v)) walk(v[k], `${at}.${k}`);
    }
  };
  walk(cv, 'contract_v1');
  const req = [...new Set(found.flatMap(f => [].concat(f.v.required || [], f.v.contracts || [], /contracts\[\d+\]$/.test(f.at) && f.v.name ? [f.v.name] : [])).filter(x => typeof x === 'string'))];
  const hasContract = JSON.stringify(cv).includes('"specLedger"');
  T('T2 계약 축 spec', found.length > 0 && req.length > 0 && req.every(r => pack.provides.includes(r)) && hasContract,
    found.length ? `위치 ${found.map(f => f.at).join(',')} · 필수 ${req.join(',') || '없음'} · 제공 ${pack.provides.join(',')}` : 'contract_v1.json 에 spec 축 없음');

  // T3
  const sp = readJson(path.join(ROOT, pack.ledger_ref));
  const files = Object.keys(sp.files || {});
  T('T3 요구 원장 정의', files.length === 8 && files.includes('sources.csv'), `${pack.ledger_ref} 파일 ${files.length}종`);

  // T4
  const miss = pack.members.filter(m => !fs.existsSync(path.join(ROOT, m.path)));
  T('T4 members', !miss.length && pack.members.every(m => m.edit === false), `${pack.members.length}개 · 없음 ${miss.length}개${miss.length ? ' ' + miss.map(m => m.path).join(',') : ''}`);

  // T5
  const planned = pack.planned || [];
  const notYet = planned.filter(p => !fs.existsSync(path.join(__dirname, p.path)));
  if (notYet.length) console.log(`INFO 생성기 ${planned.length}개 중 아직 없음 ${notYet.length}개(미검증) ${notYet.map(p => p.path).join(',')}`);
  const runs = planned.filter(p => !notYet.includes(p)).map(p => {
    const r = spawnSync('python', ['-u', path.join(__dirname, p.path), '--selftest'],
      { cwd: ROOT, encoding: 'utf8', timeout: 60000, windowsHide: true, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    const lines = `${r.stdout || ''}\n${r.stderr || ''}`.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    const ok = !r.error && r.status === 0;
    console.log(`  ${ok ? '통과' : '실패'} ${p.path} | ${lines.find(x => x.startsWith('결과 ')) || '결과 줄 없음'}`);
    if (!ok) {
      const why = lines.filter(x => x.startsWith('FAIL'));
      console.log(`    종료 코드 ${r.status}${r.error ? ' ' + r.error.message : ''} | ${(why.length ? why : lines.slice(-3)).join(' / ').slice(0, 600)}`);
    }
    return { path: p.path, ok };
  });
  const bad = runs.filter(r => !r.ok);
  if (runs.length) T('T5 생성기 자기 시험', !bad.length, `${runs.length}개 중 통과 ${runs.length - bad.length}개${bad.length ? ' · 실패 ' + bad.map(r => r.path).join(',') : ''}`);
} catch (e) {
  T('예외', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : String(e));
}
const fail = results.filter(r => !r.ok).length;
console.log(`결과 ${results.length - fail}/${results.length} 통과`);
process.exit(fail ? 1 : 0);
