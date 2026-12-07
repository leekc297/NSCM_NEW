#!/usr/bin/env node
'use strict';
// tanstack-table-v8 팩 자기 시험. 개선안 20261204230930_SELF, 2026-12-05
//   node tools/packs/tobe-grid/tanstack-table-v8/selftest.js
// T1 pack.json 과 contract_v1.json 대조(selftest_all.js checkPack 키 빈칸 0, 축 팩 이름 비교 오류는 대상 밖이라 따로 셈)
// T2 계약 함수 4개(grid, cond, button, popup)와 계약 returns 괄호 안 동작 이름 제공
// T3 contract.js 가 쓰는 DOM 표지가 SAMWON 원본 tsx 에 있음(SAMWON_ROOT 또는 pack.json values.rootDefault)
// grid, cond, button, popup = 정적 HTML 표본(fixtures/samwon_screen.html)을 headless 브라우저(tools/E2E/node_modules/playwright)로 열어 함수별 시험
// 출력 마지막 줄: ALL PASS n/n 또는 FAIL k/n. 종료 코드 0 = 전부 PASS
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const results = [];
const T = (name, ok, detail) => { results.push({ name, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' | ' + detail : ''}`); };
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function main() {
  const pack = readJson(path.join(__dirname, 'pack.json'));
  const C = require('./contract.js');
  const cv = readJson(path.join(ROOT, 'tools', 'packs', 'contract_v1.json'));

  // T1
  try {
    const sa = require(path.join(ROOT, 'tools', 'packs', 'selftest_all.js'));
    const ck = sa.checkPack(pack, __dirname, cv, {});
    // 축 팩 이름 비교(selftest_all.js 75줄)는 축마다 NSCM 팩 이름 1개만 받음. 이 개선안 대상 밖(개선안 20261204233834_SELF)
    const nameErr = ck.errors.filter((e) => e.startsWith('축 tobeGrid 팩 이름 '));
    const otherErr = ck.errors.filter((e) => !nameErr.includes(e));
    T('T1 pack.json', pack.axis === 'tobeGrid' && ck.covered.includes('tobeProbe') && !ck.keyGaps.length && !otherErr.length && !ck.unverified.length,
      `계약 ${ck.covered.join(',') || '없음'} · 키 빈칸 ${ck.keyGaps.length} · 미검증 계약 ${ck.unverified.length} · 이름 비교 오류 ${nameErr.length}(대상 밖) · 그 밖 오류 ${otherErr.length}${otherErr.length ? ' ' + otherErr.join(',') : ''}`);
  } catch (e) { T('T1 pack.json', false, String(e && e.message)); }

  // T2
  const c1 = cv.contracts.find((c) => c.name === 'tobeProbe');
  const need = [];
  for (const f of c1.functions) {
    const m = /\(([^)]*)\)/.exec(f.returns || '');
    need.push({ fn: f.name, ops: m ? m[1].split(/[,\s·]+/).filter(Boolean) : [] });
  }
  const fake = { evaluate: async () => null };
  const lack = [];
  for (const n of need) {
    if (typeof C.tobeProbe[n.fn] !== 'function') { lack.push(n.fn); continue; }
    const obj = C.tobeProbe[n.fn](fake, 'x');
    for (const op of n.ops) if (typeof obj[op] !== 'function') lack.push(`${n.fn}.${op}`);
  }
  T('T2 계약 함수', need.length === 4 && !lack.length, `계약 함수 ${need.map((n) => `${n.fn}(${n.ops.join(',')})`).join(' ')} · 없음 ${lack.length}${lack.length ? ' ' + lack.join(',') : ''}`);

  // T3 SAMWON 원본 tsx 에 DOM 표지가 있는지(표본과 contract.js 가 원본에서 벗어나지 않았는지)
  const V = pack.values || {};
  const sroot = process.env[V.rootEnv || 'SAMWON_ROOT'] || V.rootDefault;
  const marks = pack.domMarks || [];
  const miss = [];
  let seen = 0;
  if (sroot && fs.existsSync(sroot)) {
    for (const mk of marks) {
      const f = path.join(sroot, mk.file);
      const text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
      if (text == null) { miss.push(`${mk.file} 파일 없음`); continue; }
      for (const s of mk.text) { seen++; if (!text.includes(s)) miss.push(`${path.basename(mk.file)}: ${s}`); }
    }
  } else miss.push(`SAMWON 폴더 없음 ${sroot}`);
  T('T3 SAMWON 원본 DOM 표지', marks.length >= 4 && seen > 0 && !miss.length, `원본 ${sroot} · 표지 ${seen}개 · 없음 ${miss.length}${miss.length ? ' ' + miss.slice(0, 3).join(' / ') : ''}`);

  // 브라우저 시험
  let pw = null;
  try { pw = require(path.join(ROOT, 'tools', 'E2E', 'node_modules', 'playwright')); } catch (e) { T('브라우저 준비', false, `playwright 불러오기 실패 ${e.message}`); return; }
  let browser = null; const how = [];
  for (const o of [{ headless: true }, { headless: true, channel: 'chrome' }]) {
    try { browser = await pw.chromium.launch(o); how.push(o.channel || 'chromium'); break; } catch (e) { how.push(`${o.channel || 'chromium'} 실패 ${String(e.message).split('\n')[0].slice(0, 80)}`); }
  }
  if (!browser) { T('브라우저 준비', false, how.join(' / ')); return; }
  try {
    const page = await browser.newPage();
    const url = pathToFileURL(path.join(__dirname, 'fixtures', 'samwon_screen.html')).href;
    await page.goto(url);
    const opt = { timeout: 3000 };

    // grid
    try {
      const g0 = C.grid(page, 0, opt), g1 = C.grid(page, '#g1', opt);
      const r = {
        rows0: await g0.rows(), rows1: await g1.rows(), total0: await g0.total(),
        headers0: await g0.headers(),
        cellIdx: await g0.cell(1, 3), cellName: await g0.cell(0, '수량'),
        cellInput: await g1.cell(0, '비고'), cellSelect: await g1.cell(0, '구분'),
        setNoEditor: await g0.setCell(0, '제목', 'x'),
        setInput: await g1.setCell(0, '비고', '바꿈'), setSelect: await g1.setCell(0, '구분', '일반'),
        sel: await g0.select(2), selCheck: await g0.select(1, { check: true }),
        missGrid: await C.grid(page, 9, opt).rows(), missRow: await g0.cell(9, 0), missCol: await g0.cell(0, '없는열'),
      };
      r.afterInput = await g1.cell(0, '비고'); r.afterSelect = await g1.cell(0, '구분');
      r.selClass = await page.evaluate(() => document.querySelectorAll('#g0 tbody tr')[2].className.includes('row-selected'));
      r.otherSel = await page.evaluate(() => document.querySelectorAll('#g0 tbody tr')[0].className.includes('row-selected'));
      const ok = r.rows0 === 3 && r.rows1 === 1 && r.total0 === 3 && eq(r.headers0, ['', 'NO', 'No', '제목', '수량'])
        && r.cellIdx === '설비 점검' && r.cellName === '1,200' && r.cellInput === '처음' && r.cellSelect === '공지'
        && r.setNoEditor === null && r.setInput === true && r.afterInput === '바꿈' && r.setSelect === true && r.afterSelect === '일반'
        && r.sel === true && r.selClass && !r.otherSel && r.selCheck === true
        && r.missGrid === null && r.missRow === null && r.missCol === null;
      T('grid(rows, cell, setCell, select)', ok, JSON.stringify(r));
    } catch (e) { T('grid(rows, cell, setCell, select)', false, `예외 ${String(e.message).split('\n')[0]}`); }

    // cond
    try {
      const r = {
        kinds: [], text: null, sel: null, opts: null, range: null, chk: null,
      };
      for (const n of ['거래처', '제목', '현재게시물', '기간', '사용']) r.kinds.push(await C.cond(page, n, opt).kind());
      r.rangeBefore = await C.cond(page, '기간', opt).get();
      r.setText = await C.cond(page, '제목', opt).set('공지'); r.text = await C.cond(page, '제목', opt).get();
      r.selBefore = await C.cond(page, '현재게시물', opt).get();
      r.setSel = await C.cond(page, '현재게시물', opt).set('현재게시물'); r.sel = await C.cond(page, '현재게시물', opt).get();
      r.opts = await C.cond(page, '현재게시물', opt).options();
      r.setRange = await C.cond(page, '기간', opt).set('20261101~261130'); r.range = await C.cond(page, '기간', opt).get();
      r.setChk = await C.cond(page, '사용', opt).set('1'); r.chk = await C.cond(page, '사용', opt).get();
      r.miss = await C.cond(page, '없는조건', opt).get(); r.missExists = await C.cond(page, '없는조건', opt).exists();
      r.textOpts = await C.cond(page, '제목', opt).options();
      const ok = eq(r.kinds, ['search', 'text', 'select', 'daterange', 'checkbox']) && eq(r.rangeBefore, ['2026-12-01', '2026-12-05'])
        && r.setText === true && r.text === '공지' && r.selBefore === '%' && r.setSel === true && r.sel === '1'
        && eq(r.opts, [{ value: '%', text: '전체' }, { value: '1', text: '현재게시물' }])
        && r.setRange === true && eq(r.range, ['2026-11-01', '2026-11-30']) && r.setChk === true && r.chk === '1'
        && r.miss === null && r.missExists === false && r.textOpts === null;
      T('cond(get, set)', ok, JSON.stringify(r));
    } catch (e) { T('cond(get, set)', false, `예외 ${String(e.message).split('\n')[0]}`); }

    // button
    try {
      const r = {
        list: await C.button(page, '', opt).list(),
        exists: await C.button(page, '조회', opt).exists(), enabled: await C.button(page, '조회', opt).enabled(),
        click: await C.button(page, '조회', opt).click(),
        saveEnabled: await C.button(page, '저장', opt).enabled(), saveClick: await C.button(page, '저장', opt).click(),
        byTitle: await C.button(page, '조건 접기', opt).exists(),
        miss: await C.button(page, '없는버튼', opt).exists(), missClick: await C.button(page, '없는버튼', opt).click(),
      };
      r.clicks = await page.evaluate(() => window.__clicks);
      const ok = eq(r.list, ['조회', '등록', '저장', '삭제']) && r.exists === true && r.enabled === true && r.click === true
        && r.saveEnabled === false && r.saveClick === false && r.byTitle === true && r.miss === false && r.missClick === null
        && eq(r.clicks, { retrieve: 1 });
      T('button(exists, enabled, click)', ok, JSON.stringify(r));
    } catch (e) { T('button(exists, enabled, click)', false, `예외 ${String(e.message).split('\n')[0]}`); }

    // popup
    try {
      const p = C.popup(page, '거래처', opt);
      const r = { openBefore: await p.isOpen(), missOpen: await C.popup(page, '없는팝업', opt).open() };
      r.open = await p.open(); r.isOpen = await p.isOpen(); r.title = await p.title();
      r.emptyRows = await p.rows();
      r.searchNone = await p.search('없음'); r.noneRows = await p.rows();
      r.search = await p.search('삼원'); r.rows = await p.rows();
      r.pick = await p.pick({ 거래처코드: 'C002' }); r.closedAfterPick = !(await p.isOpen());
      r.condAfterPick = await C.cond(page, '거래처', opt).get();
      r.reopen = await p.open(); r.close = await p.close(); r.closedAfterClose = !(await p.isOpen());
      r.missRows = await p.rows();
      const ok = r.openBefore === false && r.missOpen === null && r.open === true && r.isOpen === true && r.title === '거래처 찾기'
        && eq(r.emptyRows, []) && r.searchNone === true && eq(r.noneRows, [])
        && r.search === true && r.rows && r.rows.length === 2 && r.rows[1]['거래처명'] === '삼원정밀'
        && eq(Object.keys(r.rows[0]), ['거래처코드', '거래처명', '사업자번호', '전화번호'])
        && r.pick === true && r.closedAfterPick && r.condAfterPick === 'C002'
        && r.reopen === true && r.close === true && r.closedAfterClose && r.missRows === null;
      T('popup(open, rows, pick, close)', ok, JSON.stringify(r));
    } catch (e) { T('popup(open, rows, pick, close)', false, `예외 ${String(e.message).split('\n')[0]}`); }
  } finally {
    await browser.close().catch(() => {});
  }
}

const t0 = Date.now();
main().catch((e) => T('예외', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : String(e))).finally(() => {
  const fail = results.filter((r) => !r.ok).length;
  console.log(`${fail ? `FAIL ${fail}/${results.length}` : `ALL PASS ${results.length}/${results.length}`} · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  process.exit(fail || !results.length ? 1 : 0);
});
