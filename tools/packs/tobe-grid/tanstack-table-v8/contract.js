'use strict';
// tanstack-table-v8 팩 계약 tobeProbe (contract_v1.json 82~93줄). 개선안 20261204230930_SELF, 2026-12-05
// SAMWON packages/web 렌더 DOM 기준 grid, cond, button, popup 함수.
//   grid   = components/data-grid/DataGrid.tsx 146~441줄(useReactTable 결과 table, 조회 중 행 249~256, 빈 행 258~263, 선택 행 272~274, 하단 총 N 건 387~388)
//   cond   = components/search-form/SearchForm.tsx 101~249줄(필드 종류별 입력), 266~281줄(label + 입력 영역)
//   button = components/layout/MainLayout.tsx 툴바(flex items-center gap-1 px-3 py-1.5 flex-wrap)
//   popup  = components/ui/LookupPopup.tsx 150~197줄(fixed inset-0 z-50, h3 제목, 검색, DataGrid 더블클릭 선택, 닫기), 돋보기 = SearchForm.tsx 219줄 title `${label} 검색`
// page = Playwright Page. 모든 DOM 읽기·조작은 page.evaluate(inPage) 1회로 처리함(React 제어 입력은 값 setter + input/change 이벤트).
// 대상을 못 찾거나 DataGrid 기본 셀처럼 편집기가 없으면 null 을 돌려줌. 호출 측은 contract_v1.json missing_rule 대로 미검증으로 표시함.
// 쓰기 대상 = 열린 화면 DOM 뿐. 파일 쓰기 없음.

const DEFAULT_TIMEOUT = 5000;

// 브라우저 안에서 도는 함수. page.evaluate 가 소스 문자열로 넘기므로 바깥 변수를 쓰지 않음
async function inPage(req) {
  const op = req.op;
  const a = req.args || {};
  const timeout = req.timeout || 5000;
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const POP = 'div.fixed.inset-0';
  const inPopup = (el) => !!el.closest(POP);
  const waitFor = async (fn) => { const t0 = Date.now(); for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > timeout) return null; await sleep(25); } };

  // DataGrid 뿌리 = div.flex.flex-col.rounded.overflow-hidden > div.overflow-auto > table
  const isGrid = (el) => el.matches('div.flex.flex-col.rounded.overflow-hidden') && !!el.querySelector(':scope > div.overflow-auto > table');
  const grids = (scope, withPopup) => Array.from((scope || document).querySelectorAll('div.flex.flex-col.rounded.overflow-hidden')).filter(isGrid).filter((el) => withPopup || !inPopup(el));
  const findGrid = (id) => {
    if (id == null) return grids(document, false)[0] || null;
    if (typeof id === 'number') return grids(document, false)[id] || null;
    const el = document.querySelector(String(id));
    if (!el) return null;
    return isGrid(el) ? el : (grids(el, true)[0] || null);
  };
  const tbl = (g) => g.querySelector(':scope > div.overflow-auto > table');
  const isLoading = (g) => !!tbl(g).querySelector(':scope > tbody .animate-spin');
  const dataRows = (g) => Array.from(tbl(g).querySelectorAll(':scope > tbody > tr')).filter((tr) => !(tr.children.length === 1 && tr.children[0].hasAttribute('colspan')));
  const headers = (g) => { const trs = tbl(g).querySelectorAll(':scope > thead > tr'); const last = trs[trs.length - 1]; return last ? Array.from(last.children).map((th) => norm(th.textContent)) : []; };
  const colIndex = (g, c) => (typeof c === 'number' ? c : headers(g).indexOf(norm(c)));
  // 조회 중 행이 사라질 때까지 대기. React 가 노드를 바꿔 그릴 수 있어 매번 다시 찾음
  const ready = async (find) => (find() ? waitFor(() => { const g = find(); return g && !isLoading(g) ? g : null; }) : null);
  const editorOf = (td) => td.querySelector('input:not([type=checkbox]):not([type=radio]), select, textarea') || td.querySelector('input[type=checkbox], input[type=radio]');
  const isCheck = (el) => el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio');
  const readText = (el) => {
    if (el.tagName === 'SELECT') return el.selectedIndex >= 0 ? norm(el.options[el.selectedIndex].text) : '';
    if (isCheck(el)) return el.checked ? '1' : '0';
    return el.value;
  };
  const readValue = (el) => (el.tagName === 'SELECT' ? el.value : readText(el));
  const toHtmlDate = (el, v) => {
    const s = String(v);
    if (el.type === 'date' && /^\d{8}$/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
    if (el.type === 'date' && /^\d{6}$/.test(s)) return `${parseInt(s.slice(0, 2), 10) > 50 ? '19' : '20'}${s.slice(0, 2)}-${s.slice(2, 4)}-${s.slice(4, 6)}`;
    if (el.type === 'month' && /^\d{6}$/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}`;
    if (el.type === 'month' && /^\d{4}$/.test(s)) return `${parseInt(s.slice(0, 2), 10) > 50 ? '19' : '20'}${s.slice(0, 2)}-${s.slice(2, 4)}`;
    return s;
  };
  const setEl = async (el, v) => {
    if (el.disabled || el.readOnly) return false;
    if (isCheck(el)) {
      const want = v === true || v === 1 || ['1', 'Y', 'y', 'true'].includes(String(v));
      if (el.checked !== want) el.click();
      await sleep(0);
      return el.checked === want;
    }
    if (el.tagName === 'SELECT') {
      const opts = Array.from(el.options);
      const opt = opts.find((o) => o.value === String(v)) || opts.find((o) => norm(o.text) === norm(v));
      if (!opt) return false;
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, opt.value);
      el.dispatchEvent(new Event('change', { bubbles: true }));
      await sleep(0);
      return el.value === opt.value;
    }
    const want = toHtmlDate(el, v);
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, want);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(0);
    return el.value === want;
  };
  const dbl = (el) => el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, detail: 2 }));
  const rowObjects = (g) => {
    const hs = headers(g);
    return dataRows(g).map((tr) => {
      const o = {};
      Array.from(tr.children).forEach((td, i) => {
        if (/(^|\s)px-1(\s|$)/.test(td.className)) return; // _select, _no 열(DataGrid.tsx 282줄)
        const ed = editorOf(td);
        o[hs[i] || `#${i}`] = ed ? readText(ed) : norm(td.textContent);
      });
      return o;
    });
  };

  // SearchForm 필드: label(행 첫 자식) + 입력 영역(다음 형제)
  const findField = (name) => {
    const lb = Array.from(document.querySelectorAll('label')).find((l) => !inPopup(l)
      && l.parentElement && l.parentElement.matches('div.flex.items-center.gap-2.shrink-0') && l.parentElement.firstElementChild === l
      && norm(l.textContent) === norm(name));
    return lb ? lb.nextElementSibling : null;
  };
  const fieldKind = (box) => {
    if (box.querySelector('input[type=checkbox]')) return 'checkbox';
    if (box.querySelector('select')) return 'select';
    const dates = box.querySelectorAll('input[type=date]');
    if (dates.length === 2) return 'daterange';
    if (dates.length === 1) return 'date';
    if (box.querySelector('input[type=month]')) return 'month';
    if (box.querySelector('button[title]')) return 'search';
    return 'text';
  };

  // 툴바 버튼 우선, 없으면 팝업 밖 버튼 전체에서 문구 또는 title 일치
  const TOOLBAR = 'div.flex.items-center.gap-1.flex-wrap';
  const buttons = () => Array.from(document.querySelectorAll('button')).filter((b) => !inPopup(b));
  const findButton = (label) => {
    const all = buttons().filter((b) => norm(b.textContent) === norm(label) || norm(b.title) === norm(label));
    return all.find((b) => b.parentElement && b.parentElement.matches(TOOLBAR)) || all[0] || null;
  };

  // LookupPopup: 제목 h3 가 이름과 같거나 이름을 포함. 못 찾고 열린 팝업이 1개면 그 팝업
  const overlays = () => Array.from(document.querySelectorAll(POP)).filter((o) => o.querySelector('h3'));
  const findPopup = (name) => {
    const os = overlays();
    if (name == null) return os[os.length - 1] || null;
    const n = norm(name);
    const hit = os.filter((o) => { const t = norm(o.querySelector('h3').textContent); return t === n || t.includes(n); });
    if (hit.length) return hit[hit.length - 1];
    return os.length === 1 ? os[0] : null;
  };
  const popGrid = (o) => grids(o, true)[0] || null;

  switch (op) {
    case 'grid.rows': { const g = await ready(() => findGrid(a.gridId)); return g ? dataRows(g).length : null; }
    case 'grid.headers': { const g = findGrid(a.gridId); return g ? headers(g) : null; }
    case 'grid.total': {
      const g = findGrid(a.gridId); if (!g) return null;
      const b = g.querySelector(':scope > div.border-t > span > b');
      return b ? Number(b.textContent.replace(/[^\d.-]/g, '')) : null;
    }
    case 'grid.cell': {
      const g = await ready(() => findGrid(a.gridId)); if (!g) return null;
      const tr = dataRows(g)[a.row]; const ci = colIndex(g, a.col);
      if (!tr || ci < 0 || !tr.children[ci]) return null;
      const td = tr.children[ci]; const ed = editorOf(td);
      return ed ? readText(ed) : norm(td.textContent);
    }
    case 'grid.setCell': {
      const g = await ready(() => findGrid(a.gridId)); if (!g) return null;
      const tr = dataRows(g)[a.row]; const ci = colIndex(g, a.col);
      if (!tr || ci < 0 || !tr.children[ci]) return null;
      const ed = editorOf(tr.children[ci]);
      if (!ed) return null; // DataGrid 기본 셀은 편집기 없음
      return setEl(ed, a.value);
    }
    case 'grid.select': {
      const g = await ready(() => findGrid(a.gridId)); if (!g) return null;
      const tr = dataRows(g)[a.row]; if (!tr) return null;
      if (a.check) {
        const cb = tr.children[0] && tr.children[0].querySelector('input[type=checkbox]');
        if (!cb) return null;
        if (!cb.checked) cb.click();
        return !!(await waitFor(() => cb.checked));
      }
      const td = Array.from(tr.children).find((x) => !editorOf(x)) || tr.children[0];
      td.click();
      return !!(await waitFor(() => /row-selected/.test(tr.className)));
    }
    case 'cond.exists': return !!findField(a.name);
    case 'cond.kind': { const box = findField(a.name); return box ? fieldKind(box) : null; }
    case 'cond.get': {
      const box = findField(a.name); if (!box) return null;
      const k = fieldKind(box);
      if (k === 'daterange') return Array.from(box.querySelectorAll('input[type=date]')).map((x) => x.value);
      const el = k === 'checkbox' ? box.querySelector('input[type=checkbox]') : box.querySelector('select, input, textarea');
      return el ? readValue(el) : null;
    }
    case 'cond.set': {
      const box = findField(a.name); if (!box) return null;
      const k = fieldKind(box);
      if (k === 'daterange') {
        const v = Array.isArray(a.value) ? a.value : String(a.value).split('~').map((s) => s.trim());
        const ins = box.querySelectorAll('input[type=date]');
        const r1 = await setEl(ins[0], v[0] || ''); const r2 = await setEl(ins[1], v[1] || '');
        return r1 && r2;
      }
      const el = k === 'checkbox' ? box.querySelector('input[type=checkbox]') : box.querySelector('select, input, textarea');
      return el ? setEl(el, a.value) : null;
    }
    case 'cond.options': {
      const box = findField(a.name); if (!box) return null;
      const s = box.querySelector('select');
      return s ? Array.from(s.options).map((o) => ({ value: o.value, text: norm(o.text) })) : null;
    }
    case 'button.exists': return !!findButton(a.label);
    case 'button.enabled': { const b = findButton(a.label); return b ? !b.disabled : null; }
    case 'button.click': { const b = findButton(a.label); if (!b) return null; if (b.disabled) return false; b.click(); return true; }
    case 'button.list': return buttons().filter((b) => b.parentElement && b.parentElement.matches(TOOLBAR)).map((b) => norm(b.textContent)).filter(Boolean);
    case 'popup.isOpen': return !!findPopup(a.name);
    case 'popup.title': { const o = findPopup(a.name); return o ? norm(o.querySelector('h3').textContent) : null; }
    case 'popup.open': {
      if (findPopup(a.name)) return true;
      const before = overlays().length;
      const t = buttons().find((b) => norm(b.title) === `${norm(a.name)} 검색`) || findButton(a.name);
      if (!t || t.disabled) return null;
      t.click();
      return !!(await waitFor(() => overlays().length > before));
    }
    case 'popup.search': {
      const o = findPopup(a.name); if (!o) return null;
      const inp = o.querySelector('input[type=text]');
      const btn = Array.from(o.querySelectorAll('button')).find((b) => norm(b.textContent) === '검색');
      if (!inp || !btn) return null;
      await setEl(inp, a.keyword == null ? '' : a.keyword);
      btn.click();
      await sleep(50);
      return !!(await ready(() => popGrid(o)));
    }
    case 'popup.rows': {
      const o = findPopup(a.name); if (!o) return null;
      const g = await ready(() => popGrid(o)); if (!g) return null;
      return rowObjects(g);
    }
    case 'popup.pick': {
      const o = findPopup(a.name); if (!o) return null;
      const g = await ready(() => popGrid(o)); if (!g) return null;
      const rows = dataRows(g);
      let idx = typeof a.row === 'number' ? a.row : -1;
      if (a.row && typeof a.row === 'object') {
        const objs = rowObjects(g);
        idx = objs.findIndex((r) => Object.entries(a.row).every(([k, v]) => r[k] === String(v)));
      }
      const tr = rows[idx]; if (!tr) return null;
      const td = Array.from(tr.children).find((x) => !editorOf(x)) || tr.children[0];
      dbl(td);
      return !!(await waitFor(() => !o.isConnected || !document.body.contains(o)));
    }
    case 'popup.close': {
      const o = findPopup(a.name); if (!o) return null;
      const btns = Array.from(o.querySelectorAll('button'));
      const b = btns.find((x) => norm(x.textContent) === '닫기') || o.querySelector('h3 + button');
      if (!b) return null;
      b.click();
      return !!(await waitFor(() => !document.body.contains(o)));
    }
    default: return null;
  }
}

const call = (page, op, args, opt) => page.evaluate(inPage, { op, args, timeout: (opt && opt.timeout) || DEFAULT_TIMEOUT });

// grid(page, gridId): gridId = 팝업 밖 DataGrid 순번(0부터) 또는 CSS 선택자(그 요소 또는 그 안 첫 DataGrid)
function grid(page, gridId, opt) {
  return {
    rows: () => call(page, 'grid.rows', { gridId }, opt),
    cell: (row, col) => call(page, 'grid.cell', { gridId, row, col }, opt),
    setCell: (row, col, value) => call(page, 'grid.setCell', { gridId, row, col, value }, opt),
    select: (row, o) => call(page, 'grid.select', { gridId, row, check: !!(o && o.check) }, opt),
    headers: () => call(page, 'grid.headers', { gridId }, opt),
    total: () => call(page, 'grid.total', { gridId }, opt),
  };
}

// cond(page, name): name = SearchForm label 문구
function cond(page, name, opt) {
  return {
    get: () => call(page, 'cond.get', { name }, opt),
    set: (value) => call(page, 'cond.set', { name, value }, opt),
    options: () => call(page, 'cond.options', { name }, opt),
    kind: () => call(page, 'cond.kind', { name }, opt),
    exists: () => call(page, 'cond.exists', { name }, opt),
  };
}

// button(page, label): label = 버튼 문구 또는 title. MainLayout 툴바 버튼 우선
function button(page, label, opt) {
  return {
    exists: () => call(page, 'button.exists', { label }, opt),
    enabled: () => call(page, 'button.enabled', { label }, opt),
    click: () => call(page, 'button.click', { label }, opt),
    list: () => call(page, 'button.list', {}, opt),
  };
}

// popup(page, name): name = 조회 조건 label(돋보기 title `${label} 검색`) 또는 팝업 제목
function popup(page, name, opt) {
  return {
    open: () => call(page, 'popup.open', { name }, opt),
    isOpen: () => call(page, 'popup.isOpen', { name }, opt),
    title: () => call(page, 'popup.title', { name }, opt),
    search: (keyword) => call(page, 'popup.search', { name, keyword }, opt),
    rows: () => call(page, 'popup.rows', { name }, opt),
    pick: (row) => call(page, 'popup.pick', { name, row }, opt),
    close: () => call(page, 'popup.close', { name }, opt),
  };
}

const CONTRACT = {
  name: 'tobeProbe',
  axis: 'tobeGrid',
  version: 'v1',
  functions: {
    grid: { args: ['page', 'gridId'], ops: ['rows', 'cell', 'setCell', 'select', 'headers', 'total'] },
    cond: { args: ['page', 'name'], ops: ['get', 'set', 'options', 'kind', 'exists'] },
    button: { args: ['page', 'label'], ops: ['exists', 'enabled', 'click', 'list'] },
    popup: { args: ['page', 'name'], ops: ['open', 'rows', 'pick', 'close', 'isOpen', 'title', 'search'] },
  },
  whenMissing: '미검증',
};

module.exports = { CONTRACT, tobeProbe: { grid, cond, button, popup }, grid, cond, button, popup, inPage, DEFAULT_TIMEOUT };
