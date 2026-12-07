'use strict';
// PowerBuilder 화면 Fact Pack CSV 생성기(상속 해석, 조상 스크립트 펼침, DW 역할, 잘린 파일 미해결 표시)
// 개선안 20261204230921_SELF(2026-12-05)
// 근거
//  - Doc/vm_multi_project/p0/samwon_tool_review.md:143 run.js 는 상속, DW 역할, 표준버튼 판정 함수만 옮기고 출력부는 Fact Pack CSV 로 새로 씀
//  - Doc/vm_multi_project/p0/pb_gap.md:76~81 조상 창(w_common_r12) 동작이 자식 화면 Fact Pack 에 들어오지 않음
//  - tools/packs/asis-lang/powerbuilder/factpack_ext.json 화면 종류 5개(members, controls, events, endpoints, dw_links)의 헤더와 확장 열
// 옮긴 함수(SAMWON_PartnerERP scripts/pb-analysis/run.js:53~125): chainOf, effectiveControls, dwRole, stdButtonKey
// 바꾼 점
//  - 컨트롤마다 처음 정의한 조상 파일, dataobject 를 지정한 파일과 줄을 기록
//  - 조상 창의 이벤트, 함수, 변수, 임베디드 SQL 을 자식 화면 행으로 펼침(file 열 = 조상 파일)
//  - 잘린 파일(32,770바이트), 없는 조상, 없는 srd, 닫히지 않은 스크립트를 unresolved.csv 와 행의 status 에 표시
// 사용
//   node factpack.js --screen <창 이름> [--src <asis_source 폴더>] [--out <출력 폴더>]
//     --out 없으면 종류별 CSV 를 표준 출력에 씀. 있으면 <출력 폴더>/<창 이름>/<종류>.csv 로 씀
//   node factpack.js --selftest [--src <asis_source 폴더>]
const fs = require('fs');
const os = require('os');
const path = require('path');
const PB = require('./pbscript');
const { parseSrd } = require('./srd');

const DEFAULT_SRC = 'C:/Projects/SAMWON_PartnerERP/asis_source';
const TRUNCATED_SIZE = PB.TRUNCATED_SIZE; // 32,770바이트
const VARIANT = 'current';
const EXT_KIND = { srw: 'window', sru: 'userobject', srf: 'function', srs: 'structure', sra: 'application', srm: 'menu' };
// PowerBuilder 기본 클래스. 소스 폴더에 파일이 없어도 미해결로 보지 않음
const SYSTEM_CLASSES = new Set([
  'window', 'datawindow', 'datastore', 'datawindowchild', 'userobject', 'nonvisualobject', 'structure', 'application', 'menu', 'function_object',
  'commandbutton', 'picturebutton', 'picture', 'statictext', 'statichyperlink', 'singlelineedit', 'multilineedit', 'editmask', 'checkbox',
  'radiobutton', 'groupbox', 'dropdownlistbox', 'dropdownpicturelistbox', 'listbox', 'picturelistbox', 'listview', 'treeview', 'tab', 'userobject',
  'line', 'oval', 'rectangle', 'roundrectangle', 'hscrollbar', 'vscrollbar', 'hprogressbar', 'vprogressbar', 'htrackbar', 'vtrackbar',
  'olecontrol', 'olecustomcontrol', 'oleobject', 'richtextedit', 'graph', 'mdiclient', 'transaction', 'error', 'message', 'dynamicstagingarea',
  'internetresult', 'inet', 'connection', 'pipeline', 'mailsession', 'datetimepicker', 'monthcalendar', 'inkedit', 'inkpicture', 'animation',
  'webbrowser', 'ribbonbar', 'tabpage', 'menucascade', 'dwobject', 'powerobject', 'graphicobject', 'windowobject', 'dragobject',
]);

const HEADERS = {
  'members.csv': ['variant', 'file', 'class', 'member', 'kind', 'modifiers', 'params', 'line', 'end_line', 'lines',
    'ancestor', 'ancestor_chain', 'inherited_from', 'owner_kind'],
  'controls.csv': ['variant', 'file', 'class', 'name', 'type', 'parent', 'line',
    'ancestor', 'inherited', 'ancestor_file', 'dw_role', 'std_button'],
  'events.csv': ['variant', 'file', 'class', 'member', 'line', 'target', 'event', 'handler', 'op',
    'pbm_event', 'call_super', 'super_line', 'ancestor_handler', 'dynamic_target'],
  'endpoints.csv': ['variant', 'file', 'class', 'member', 'line', 'site_kind', 'kind', 'candidate', 'key', 'status', 'sp_or_sql', 'objects', 'via', 'detail',
    'host_vars', 'host_var_dirs', 'sql_verb', 'stmt_end_line', 'transaction', 'owner_kind'],
  'dw_links.csv': ['variant', 'file', 'class', 'member', 'line', 'control', 'control_kind', 'dataobject', 'link_kind', 'dw_file', 'inherited_from'],
  'unresolved.csv': ['file', 'line', 'kind', 'name', 'reason'],
};
// controls.csv 의 dw_role, std_button 은 factpack_ext.json 에 아직 없는 열(개선안 결과 followups 에 정의 추가 후보로 적음)

// ---------------------------------------------------------------- 소스 색인과 파싱 캐시
function makeRepo(src) {
  const index = new Map(); // 이름(소문자) → { file, ext, size }
  for (const f of fs.readdirSync(src)) {
    const ext = path.extname(f).slice(1).toLowerCase();
    if (!/^sr[a-z]$/.test(ext)) continue;
    const name = path.basename(f, path.extname(f)).toLowerCase();
    const size = fs.statSync(path.join(src, f)).size;
    // srd 와 다른 형식이 같은 이름이면 srd 는 따로 둠
    if (ext === 'srd') index.set(name + '.srd', { file: f, ext, size });
    else if (!index.has(name)) index.set(name, { file: f, ext, size });
  }
  const windows = new Set([...index].filter(([, v]) => v.ext === 'srw').map(([k]) => k));
  const objCache = new Map();
  const srdCache = new Map();
  const repo = {
    src, index, windows,
    entry: name => index.get(String(name).toLowerCase()) || null,
    obj(name) {
      name = String(name).toLowerCase();
      if (objCache.has(name)) return objCache.get(name);
      const e = index.get(name);
      let o = null;
      if (e && PB_EXT.has(e.ext)) o = PB.parseFile(path.join(src, e.file), { windows });
      objCache.set(name, o);
      return o;
    },
    srd(name) {
      name = String(name).toLowerCase();
      if (srdCache.has(name)) return srdCache.get(name);
      const e = index.get(name + '.srd');
      let d = null;
      if (e) {
        const text = fs.readFileSync(path.join(src, e.file), 'utf8').replace(/^\uFEFF/, '');
        d = parseSrd(name, text, { truncated: e.size === TRUNCATED_SIZE });
        d.file = e.file;
        d.bytes = e.size;
      }
      srdCache.set(name, d);
      return d;
    },
  };
  return repo;
}
const PB_EXT = new Set(['srw', 'sru', 'srf', 'srs', 'sra', 'srm']);

// ---------------------------------------------------------------- 상속 해석(run.js:53~80 옮김)
// 조상 목록. 시작 이름 포함, 가까운 순. 소스에 없는 이름은 system 또는 missing 으로 끝냄
function chainOf(repo, name) {
  const out = [];
  const seen = new Set();
  let end = '';
  name = String(name || '').toLowerCase();
  while (name && !seen.has(name)) {
    seen.add(name);
    out.push(name);
    const o = repo.obj(name);
    if (!o) { end = SYSTEM_CLASSES.has(name) ? 'system' : 'missing'; break; }
    name = o.ancestor;
  }
  if (name && seen.has(name) && !end) end = 'cycle';
  return { chain: out, end };
}

// 유효 컨트롤: 조상부터 자식 순으로 덮어씀. definedIn = 처음 정의한 파일의 객체 이름
function effectiveControls(repo, name, cache = new Map()) {
  name = String(name).toLowerCase();
  if (cache.has(name)) return cache.get(name);
  const result = new Map();
  cache.set(name, result);
  const o = repo.obj(name);
  if (!o || !o.controls) return result;
  if (o.ancestor) {
    for (const [k, v] of effectiveControls(repo, o.ancestor, cache)) {
      result.set(k, { ...v, props: { ...v.props }, propSrc: { ...v.propSrc } });
    }
  }
  for (const c of o.controls) {
    const ex = result.get(c.name);
    const propSrc = {};
    for (const k of Object.keys(c.props)) propSrc[k] = { obj: name, line: c.propLines[k] || c.line };
    if (c.inherited && ex) {
      Object.assign(ex.props, c.props);
      Object.assign(ex.propSrc, propSrc);
      ex.overrides.push({ obj: name, line: c.line, spec: c.ancestorObject + '`' + c.ancestorControl });
      ex.lastObj = name;
      ex.lastLine = c.line;
    } else {
      result.set(c.name, {
        name: c.name, cls: c.cls || (ex ? ex.cls : ''), definedIn: name, definedLine: c.line, within: c.within,
        inheritedSpec: c.inherited ? c.ancestorObject : '', props: { ...c.props }, propSrc,
        overrides: [], lastObj: name, lastLine: c.line,
      });
    }
  }
  return result;
}

// DW 역할(run.js:90~105 옮김). chain = 컨트롤 클래스의 조상 목록
function dwRole(ctl, chain) {
  const has = re => chain.some(c => re.test(c));
  if (has(/^uo_dw_button/)) return '버튼';
  if (has(/^uo_dw_popup_title/)) return '타이틀';
  if (has(/^uo_calendar/)) return '달력';
  if (has(/^uo_dw_condition/)) return '조건';
  if (has(/^uo_dw_print/)) return '출력';
  if (has(/^uo_dw_list/)) return '조회';
  if (has(/^uo_dw_entry/)) return '상세';
  if (/^dw_c\d*$/.test(ctl.name)) return '조건';
  if (/^dw_print/.test(ctl.name)) return '출력';
  if (/^dw_(t|l|list)\d*$/.test(ctl.name)) return '조회';
  if (/^dw_(data|e|d)\d*$/.test(ctl.name)) return '상세';
  return '기타';
}

// 표준버튼(run.js:107~125 옮김)
const STD_BUTTONS = new Map([
  ['retrieve', '조회'], ['insert', '등록'], ['update', '수정'], ['delete', '삭제'], ['copy', '복사'], ['detail', '상세'],
  ['save', '저장'], ['find', '찾기'], ['insertrow', '행추가'], ['deleterow', '행삭제'],
  ['first', '처음'], ['prior', '이전'], ['next', '다음'], ['last', '마지막'],
  ['ok', '확인'], ['cancel', '취소'], ['close', '닫기'], ['download', '다운로드'], ['preview', '미리보기'], ['print', '인쇄'],
]);
function stdButtonKey(ctl, chain) {
  for (const c of chain) {
    let m = /^uo_p_button_(?:popup_)?(\w+)$/.exec(c);
    if (m && STD_BUTTONS.has(m[1])) return m[1];
    m = /^uo_(\w+)$/.exec(c);
    if (m && STD_BUTTONS.has(m[1]) && chain.includes('picture')) return m[1];
  }
  const m = /^pb_(\w+)$/.exec(ctl.name);
  if (m && STD_BUTTONS.has(m[1]) && chain.includes('picturebutton')) return m[1];
  // 조상 창의 p_ 그림 컨트롤 버튼(w_common p_retrieve 등)
  const p = /^p_(\w+)$/.exec(ctl.name);
  if (p && STD_BUTTONS.has(p[1]) && chain.includes('picture')) return p[1];
  return '';
}

// ---------------------------------------------------------------- 스크립트 보조
// call super 위치: before | after | middle | none | override
function superPlace(body, hasAncestorHandler) {
  const stmts = String(body || '').split('\n').map(s => s.replace(/\/\/.*$/, '').trim()).filter(Boolean);
  // 첫 줄은 'event x;' 뒤 나머지라 ';' 로 이어진 문장일 수 있음
  const flat = [];
  for (const s of stmts) for (const p of s.split(';').map(x => x.trim()).filter(Boolean)) flat.push(p);
  const idx = flat.findIndex(s => /^call\s+super::/i.test(s));
  if (idx < 0) return hasAncestorHandler ? 'override' : 'none';
  if (idx === 0) return 'before';
  if (idx === flat.length - 1) return 'after';
  return 'middle';
}
function superLine(body, baseLine) {
  const ls = String(body || '').split('\n');
  for (let i = 0; i < ls.length; i++) if (/(^|;)\s*call\s+super::/i.test(ls[i])) return baseLine + i;
  return '';
}
// triggerevent/postevent 문자열 이벤트 이름. 받는 객체가 함수 호출 결과면 runtime
const RE_DYN = /(\)\s*\.\s*)?(?:([\p{L}\p{N}_$#.\[\]]+)\s*\.\s*)?(trigger|post)event\s*\(\s*(["'])([^"']+)\4/giu;
function dynamicTargets(body) {
  const out = [];
  let m;
  RE_DYN.lastIndex = 0;
  while ((m = RE_DYN.exec(String(body || '')))) {
    const target = m[1] ? 'runtime' : (m[2] || 'this').toLowerCase();
    out.push(target + '.' + m[5].toLowerCase());
  }
  return [...new Set(out)];
}
const flat1 = s => String(s || '').replace(/\s+/g, ' ').trim();
const VERB = { SELECT: 'SELECT', INSERT: 'INSERT', UPDATE: 'UPDATE', DELETE: 'DELETE', CURSOR: 'DECLARE', SP: 'DECLARE', EXEC: 'EXECUTE', FETCH: 'FETCH', OPEN: 'OPEN', CLOSE: 'CLOSE', DYNAMIC: 'EXECUTE' };
const EP_KIND = { SELECT: 'embedded_sql', INSERT: 'embedded_sql', UPDATE: 'embedded_sql', DELETE: 'embedded_sql', DYNAMIC: 'embedded_sql', CURSOR: 'embedded_cursor', SP: 'embedded_cursor', EXEC: 'embedded_cursor', FETCH: 'embedded_cursor', OPEN: 'embedded_cursor', CLOSE: 'embedded_cursor' };
function varName(text) {
  const t = String(text).replace(/\/\/.*$/, '').split('=')[0].trim().replace(/\[[^\]]*\]\s*$/, '');
  const parts = t.split(/[\s,]+/).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : t;
}

// ---------------------------------------------------------------- 화면 1개
function buildScreen(repo, screen) {
  screen = String(screen).toLowerCase();
  const out = {};
  for (const k of Object.keys(HEADERS)) out[k] = [];
  const unresolved = out['unresolved.csv'];
  const unr = (file, line, kind, name, reason) => unresolved.push({ file, line, kind, name, reason });

  const self = repo.obj(screen);
  if (!self) throw new Error('화면 소스 없음: ' + screen + ' (' + repo.src + ')');
  const { chain, end } = chainOf(repo, screen);
  // 파일이 있는 객체만(마지막 system 이름 제외)
  const objs = chain.map(n => ({ name: n, o: repo.obj(n) })).filter(x => x.o);
  if (end === 'missing') unr('', '', 'ancestor', chain[chain.length - 1], '조상 파일 없음');
  if (end === 'cycle') unr('', '', 'ancestor', chain.join('>'), '상속 순환');
  const fileOf = n => { const e = repo.entry(n); return e ? e.file : ''; };
  const chainText = n => chainOf(repo, n).chain.slice(1).join(';');
  const screenFile = fileOf(screen);

  for (const { name, o } of objs) {
    const f = o.file;
    if (f.truncatedBySize) unr(fileOf(name), '', 'file', name, '잘린 파일(' + TRUNCATED_SIZE.toLocaleString('en-US') + '바이트)');
    for (const u of o.unclosed || []) unr(fileOf(name), u.line, u.type, u.owner + '::' + u.name, '닫히지 않은 스크립트');
    if (f.parseError) unr(fileOf(name), '', 'file', name, '해석 오류: ' + f.parseError);
  }

  // 유효 컨트롤
  const ctlCache = new Map();
  const eff = effectiveControls(repo, screen, ctlCache);
  const ctlClassChain = new Map();
  for (const c of eff.values()) {
    const cc = chainOf(repo, c.cls);
    ctlClassChain.set(c.name, cc.chain);
    if (cc.end === 'missing') unr(fileOf(c.definedIn), c.definedLine, 'control', c.name, '컨트롤 클래스 파일 없음: ' + cc.chain[cc.chain.length - 1]);
  }
  const ancestorWindows = new Set(objs.map(x => x.name));
  const normParent = w => (ancestorWindows.has(w) ? screen : w);
  const isDwClass = ch => ch.includes('datawindow');
  for (const c of [...eff.values()].sort((a, b) => (a.lastObj === screen ? 0 : 1) - (b.lastObj === screen ? 0 : 1) || a.lastLine - b.lastLine)) {
    const ch = ctlClassChain.get(c.name) || [];
    const inherited = c.definedIn !== screen;
    out['controls.csv'].push({
      variant: VARIANT, file: fileOf(c.lastObj), class: screen, name: c.name, type: c.cls, parent: normParent(c.within), line: c.lastLine,
      ancestor: c.lastObj === screen && inherited ? (c.overrides.length ? c.overrides[c.overrides.length - 1].spec.split('`')[0] : c.definedIn) : c.cls,
      inherited: inherited ? 'Y' : 'N', ancestor_file: inherited ? fileOf(c.definedIn) : '',
      dw_role: isDwClass(ch) ? dwRole(c, ch) : '', std_button: stdButtonKey(c, ch),
    });
  }

  // 이벤트 핸들러 표(조상 해석용): 키 = 주인(창이면 '<window>')::이름
  const ownerKey = (objName, owner) => (owner === objName ? '<window>' : owner);
  const handlers = new Map(); // key → [{obj, ev}] 자식 → 조상 순
  for (const { name, o } of objs) {
    for (const ev of o.events || []) {
      const k = ownerKey(name, ev.owner) + '::' + ev.name;
      if (!handlers.has(k)) handlers.set(k, []);
      handlers.get(k).push({ obj: name, ev });
    }
  }
  // 컨트롤 클래스(uo_dw_list 등)의 창 수준 이벤트
  const classHandler = (ctlName, evName) => {
    for (const cn of ctlClassChain.get(ctlName) || []) {
      const co = repo.obj(cn);
      if (!co || !co.events) continue;
      const ev = co.events.find(e => e.owner === cn && e.name === evName);
      if (ev) return fileOf(cn) + ':' + ev.line;
    }
    return '';
  };
  const ancestorHandler = (objName, ev) => {
    const k = ownerKey(objName, ev.owner) + '::' + ev.name;
    const list = handlers.get(k) || [];
    const i = list.findIndex(x => x.obj === objName);
    const up = i >= 0 ? list[i + 1] : null;
    if (up) return fileOf(up.obj) + ':' + up.ev.line;
    if (ev.owner !== objName && eff.has(ev.owner)) return classHandler(ev.owner, ev.name);
    if (ev.owner === objName) {
      // 창 이벤트가 조상 창에 없으면 창 클래스 체인 밖(기본 클래스)이라 없음
      return '';
    }
    return '';
  };

  // 펼칠 스크립트 목록: 화면과 조상 창 + 화면 스크립트가 직접 부르는 전역 함수(1단)
  const scriptOwners = objs.map(x => ({ ...x, ownerKind: EXT_KIND[x.o.ext] || 'window' }));
  const calledFuncs = new Set();
  for (const { o } of scriptOwners) {
    for (const s of [...(o.events || []), ...(o.functions || [])]) for (const fc of s.analysis.funcs) calledFuncs.add(fc.name);
  }
  for (const fn of [...calledFuncs].sort()) {
    const e = repo.entry(fn);
    if (!e || e.ext !== 'srf') continue;
    const fo = repo.obj(fn);
    if (!fo) continue;
    if (fo.file.truncatedBySize) unr(e.file, '', 'file', fn, '잘린 파일(' + TRUNCATED_SIZE.toLocaleString('en-US') + '바이트)');
    for (const u of fo.unclosed || []) unr(e.file, u.line, u.type, u.owner + '::' + u.name, '닫히지 않은 스크립트');
    scriptOwners.push({ name: fn, o: fo, ownerKind: 'function' });
  }

  // members.csv
  for (const { name, o, ownerKind } of scriptOwners) {
    const file = fileOf(name);
    const base = { variant: VARIANT, file, class: name, ancestor: o.ancestor || '', ancestor_chain: chainText(name), inherited_from: name === screen ? '' : file, owner_kind: ownerKind };
    out['members.csv'].push({ ...base, member: name, kind: 'Class', modifiers: 'global', params: '', line: o.line || '', end_line: '', lines: o.lineCount });
    for (const v of o.variables || []) {
      out['members.csv'].push({ ...base, member: varName(v.text), kind: 'Field', modifiers: v.scope, params: flat1(v.text), line: v.line, end_line: v.line, lines: 1 });
    }
    for (const p of o.prototypes || []) {
      const m = /(?:function|subroutine)\s+\S+\s+([\p{L}\p{N}_$#]+)\s*\(|subroutine\s+([\p{L}\p{N}_$#]+)\s*\(/iu.exec(p.text);
      out['members.csv'].push({ ...base, member: m ? (m[1] || m[2]).toLowerCase() : flat1(p.text), kind: /external/i.test(p.text) || /library/i.test(p.text) ? 'ExternalFunction' : 'Prototype', modifiers: p.scope, params: flat1(p.text), line: p.line, end_line: p.line, lines: 1 });
    }
    for (const fnc of o.functions || []) {
      out['members.csv'].push({ ...base, member: fnc.name, kind: fnc.fnKind === 'subroutine' ? 'Subroutine' : 'Function', modifiers: fnc.access, params: fnc.signature, line: fnc.line, end_line: fnc.endLine || '', lines: fnc.endLine ? fnc.endLine - fnc.line + 1 : '' });
    }
    for (const ev of o.events || []) {
      out['members.csv'].push({ ...base, member: ev.owner + '::' + ev.name, kind: 'Event', modifiers: ev.truncated ? '미해결' : '', params: ev.args.join(', '), line: ev.line, end_line: ev.endLine || '', lines: ev.endLine ? ev.endLine - ev.line + 1 : '' });
    }
  }

  // events.csv (창 체인만. 전역 함수는 이벤트 없음)
  for (const { name, o } of objs) {
    const file = fileOf(name);
    for (const r of o.eventRows || []) {
      if (r.kind === 'decl' && r.scriptLine) continue; // 스크립트 행이 같은 이벤트를 대표함
      const ev = r.kind === 'script' ? o.events.find(e => e.line === r.line) : null;
      const anc = ev ? ancestorHandler(name, ev) : '';
      const target = r.owner === name ? 'this' : r.owner;
      out['events.csv'].push({
        variant: VARIANT, file, class: name, member: r.owner + '::' + r.name, line: r.line, target, event: r.name,
        handler: r.kind === 'script' ? r.owner + '::' + r.name : '', op: 'pb_event', pbm_event: r.pbm || '',
        call_super: ev ? superPlace(ev.body, !!anc) : 'none', super_line: ev ? superLine(ev.body, ev.line) : '',
        ancestor_handler: anc, dynamic_target: ev ? dynamicTargets(ev.body).join(';') : '',
      });
    }
  }

  // endpoints.csv: 임베디드 SQL
  const scripts = [];
  for (const { name, o, ownerKind } of scriptOwners) {
    for (const ev of o.events || []) scripts.push({ obj: name, ownerKind, member: ev.owner + '::' + ev.name, owner: ev.owner, s: ev });
    for (const fn of o.functions || []) scripts.push({ obj: name, ownerKind, member: fn.name, owner: name, s: fn });
  }
  for (const sc of scripts) {
    for (const st of sc.s.analysis.statements) {
      const kind = EP_KIND[st.kind];
      if (!kind) continue; // COMMIT, ROLLBACK, CONNECT, DISCONNECT
      const into = new Set(st.into || []);
      const hv = st.hostVars || [];
      const key = st.sp || st.decl || st.ref || (st.tables || []).join(';');
      out['endpoints.csv'].push({
        variant: VARIANT, file: fileOf(sc.obj), class: sc.obj, member: sc.member, line: st.line, site_kind: 'direct', kind,
        candidate: st.sp || (st.tables || []).join(';'), key, status: sc.s.truncated ? '미해결' : '',
        sp_or_sql: flat1(st.text), objects: (st.tables || []).join(';'), via: sc.member, detail: st.kind,
        host_vars: hv.join(';'), host_var_dirs: hv.map(v => (into.has(v) ? 'out' : 'in')).join(';'),
        sql_verb: VERB[st.kind] || st.kind, stmt_end_line: st.endLine || st.line, transaction: st.using || 'sqlca', owner_kind: sc.ownerKind,
      });
    }
  }

  // dw_links.csv: 정적 지정(유효 컨트롤의 dataobject)과 실행 중 지정
  const dwFile = dwName => {
    const d = repo.srd(dwName);
    if (!d) return '미해결';
    return d.bytes === TRUNCATED_SIZE ? d.file + '(잘림)' : d.file;
  };
  const dwTargets = new Map(); // 컨트롤 → Set(dataobject)
  const addTarget = (c, d) => { if (!dwTargets.has(c)) dwTargets.set(c, new Set()); dwTargets.get(c).add(d); };
  for (const c of eff.values()) {
    const d = (c.props.dataobject || '').toLowerCase();
    if (!d) continue;
    const src = c.propSrc.dataobject || { obj: c.definedIn, line: c.definedLine };
    const ch = ctlClassChain.get(c.name) || [];
    out['dw_links.csv'].push({
      variant: VARIANT, file: fileOf(src.obj), class: screen, member: '', line: src.line, control: c.name,
      control_kind: ch.includes('datawindowchild') ? 'datawindowchild' : ch.includes('datastore') ? 'datastore' : 'datawindow',
      dataobject: d, link_kind: 'static', dw_file: dwFile(d), inherited_from: src.obj === screen ? '' : fileOf(src.obj),
    });
    addTarget(c.name, d);
  }
  for (const sc of scripts) {
    for (const x of sc.s.analysis.dataobjects) {
      const target = x.target === 'this' ? sc.owner : x.target;
      const isCtl = eff.has(target);
      out['dw_links.csv'].push({
        variant: VARIANT, file: fileOf(sc.obj), class: screen, member: sc.member, line: x.line, control: target,
        control_kind: isCtl ? 'datawindow' : 'datastore', dataobject: x.dw, link_kind: 'runtime', dw_file: dwFile(x.dw),
        inherited_from: sc.obj === screen ? '' : fileOf(sc.obj),
      });
      addTarget(target, x.dw);
    }
  }
  for (const r of out['dw_links.csv']) if (r.dw_file === '미해결') unr(r.file, r.line, 'dataobject', r.dataobject, 'srd 파일 없음');

  // endpoints.csv: DataWindow retrieve() 호출 → srd retrieve SQL
  for (const sc of scripts) {
    for (const rt of sc.s.analysis.retrieves) {
      const target = rt.target === 'this' ? sc.owner : rt.target;
      const dws = [...(dwTargets.get(target) || [])];
      if (!dws.length) dws.push('');
      for (const dwName of dws) {
        const d = dwName ? repo.srd(dwName) : null;
        const status = !dwName ? '미해결' : !d ? '미해결' : (d.bytes === TRUNCATED_SIZE || sc.s.truncated ? '미해결' : '');
        out['endpoints.csv'].push({
          variant: VARIANT, file: fileOf(sc.obj), class: sc.obj, member: sc.member, line: rt.line, site_kind: 'direct', kind: 'dw_retrieve',
          candidate: dwName, key: d && d.sp ? d.sp : dwName, status,
          sp_or_sql: d ? flat1(d.sql) : '', objects: d && d.updateTable ? d.updateTable : '', via: target + '.retrieve(' + rt.args + ')',
          detail: !dwName ? 'dataobject 미확인' : !d ? 'srd 파일 없음' : (d.file + (d.retrieve ? ':' + d.retrieve.line : d.procedure ? ':' + d.procedure.line : '')),
          host_vars: d ? d.args.map(a => a.name).join(';') : '', host_var_dirs: d ? d.args.map(() => 'in').join(';') : '',
          sql_verb: d ? (d.sqlKind === 'SP' ? 'EXECUTE' : 'SELECT') : '', stmt_end_line: rt.line, transaction: 'sqlca', owner_kind: sc.ownerKind,
        });
      }
    }
  }
  return { screen, screenFile, chain, out };
}

// ---------------------------------------------------------------- CSV
const q = v => '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"';
function toCsv(kind, rows) {
  const h = HEADERS[kind];
  return '\uFEFF' + [h.map(q).join(','), ...rows.map(r => h.map(c => q(r[c])).join(','))].join('\r\n') + '\r\n';
}
function writeScreen(res, outDir) {
  const dir = path.join(outDir, res.screen);
  fs.mkdirSync(dir, { recursive: true });
  const files = [];
  for (const k of Object.keys(HEADERS)) {
    const p = path.join(dir, k);
    fs.writeFileSync(p, toCsv(k, res.out[k]));
    files.push(p);
  }
  return files;
}

// ---------------------------------------------------------------- 자기 시험
function selftest(argv) {
  const results = [];
  const check = (id, ok, detail) => results.push({ id, ok: !!ok, detail });
  // 1) 합성 소스: 조상 2단, 물려받은 컨트롤, call super, 임베디드 SQL, 잘린 파일, 없는 srd
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pb_factpack_'));
  try {
    const W = (n, lines) => fs.writeFileSync(path.join(dir, n), '\uFEFF' + lines.join('\r\n') + '\r\n');
    W('w_base.srw', [
      'forward', 'global type w_base from window', 'end type', 'type dw_t1 from uo_dw_list within w_base', 'end type', 'end forward', '',
      'global type w_base from window', 'end type', '',
      'event ue_retrieve;if 1 = 1 then', '\tdw_t1.retrieve()', 'end if', 'end event', '',
      'type dw_t1 from uo_dw_list within w_base', 'end type', '',
      'event dw_t1::ue_retrieve;call super::ue_retrieve;', 'end event', '',
    ]);
    W('w_mid.srw', ['global type w_mid from w_base', 'end type', '', 'event ue_retrieve;call super::ue_retrieve;', 'end event', '',
      'type dw_t1 from w_base`dw_t1 within w_mid', 'end type', '']);
    W('w_child.srw', [
      'global type w_child from w_mid', 'end type', '',
      'type dw_t1 from w_mid`dw_t1 within w_child', 'string dataobject = "d_child"', 'end type', '',
      'event dw_t1::ue_retrieve;string ls_a', 'select max(a) into :ls_a from T_A where b = :gs_b;', 'call super::ue_retrieve;', 'lds_1.DataObject = "d_none"',
      'this.triggerevent("ue_x")', 'end event', '',
      'type pb_save from picturebutton within w_child', 'end type', '',
    ]);
    W('uo_dw_list.sru', ['global type uo_dw_list from datawindow', 'end type', '', 'event ue_retrieve;this.retrieve()', 'end event', '']);
    W('d_child.srd', ['release 10.5;', 'datawindow(processing=1 )', 'table(column=(type=char(10) name=a dbname="T_A.a" )', ' retrieve="SELECT a FROM T_A WHERE b = :as_b" arguments=(("as_b", string)) )', '']);
    // 잘린 파일: 32,770바이트, 끝에 닫히지 않은 스크립트
    let t = '\uFEFFglobal type w_cut from window\r\nend type\r\nevent open;int a\r\n';
    const pad = TRUNCATED_SIZE - Buffer.byteLength(t, 'utf8');
    t += 'a'.repeat(pad);
    fs.writeFileSync(path.join(dir, 'w_cut.srw'), t);

    const repo = makeRepo(dir);
    const r = buildScreen(repo, 'w_child');
    const O = r.out;
    check('S1 조상 목록', r.chain.join('>') === 'w_child>w_mid>w_base>window', r.chain.join('>'));
    const ue = O['events.csv'].filter(e => e.event === 'ue_retrieve');
    check('S2 조상 창 ue_retrieve 행 펼침', ue.some(e => e.class === 'w_base' && e.target === 'this' && e.file === 'w_base.srw' && e.line === 11), JSON.stringify(ue.map(e => e.class + ':' + e.line)));
    const childUe = ue.find(e => e.class === 'w_child');
    check('S3 call super middle, 조상 핸들러', childUe && childUe.call_super === 'middle' && childUe.super_line === 10 && childUe.ancestor_handler === 'w_base.srw:19',
      childUe && `${childUe.call_super} ${childUe.super_line} ${childUe.ancestor_handler}`);
    const baseDwUe = ue.find(e => e.class === 'w_base' && e.target === 'dw_t1');
    check('S4 컨트롤 클래스 핸들러', baseDwUe && baseDwUe.call_super === 'before' && baseDwUe.ancestor_handler === 'uo_dw_list.sru:4', baseDwUe && baseDwUe.ancestor_handler);
    const midUe = ue.find(e => e.class === 'w_mid');
    check('S5 창 이벤트 조상 핸들러', midUe && midUe.ancestor_handler === 'w_base.srw:11', midUe && midUe.ancestor_handler);
    const dw = O['controls.csv'].find(c => c.name === 'dw_t1');
    check('S6 물려받은 컨트롤', dw && dw.inherited === 'Y' && dw.ancestor_file === 'w_base.srw' && dw.ancestor === 'w_mid' && dw.type === 'uo_dw_list' && dw.dw_role === '조회' && dw.parent === 'w_child',
      JSON.stringify(dw));
    const pb = O['controls.csv'].find(c => c.name === 'pb_save');
    check('S7 자기 컨트롤, 표준버튼', pb && pb.inherited === 'N' && pb.std_button === 'save' && pb.dw_role === '', JSON.stringify(pb));
    const sql = O['endpoints.csv'].find(e => e.kind === 'embedded_sql');
    check('S8 임베디드 SQL 호스트 변수 방향', sql && sql.host_vars === 'ls_a;gs_b' && sql.host_var_dirs === 'out;in' && sql.objects === 'T_A' && sql.line === 9 && sql.transaction === 'sqlca',
      sql && `${sql.host_vars} ${sql.host_var_dirs} ${sql.objects} ${sql.line}`);
    const rt = O['endpoints.csv'].filter(e => e.kind === 'dw_retrieve');
    check('S9 조상 창 retrieve → 자식 dataobject srd', rt.some(e => e.class === 'w_base' && e.candidate === 'd_child' && e.host_vars === 'as_b' && /SELECT a FROM T_A/.test(e.sp_or_sql) && e.status === ''),
      JSON.stringify(rt.map(e => e.class + ':' + e.candidate + ':' + e.status)));
    const links = O['dw_links.csv'];
    check('S10 dw_links 정적, 실행 중, 미해결', links.some(l => l.link_kind === 'static' && l.control === 'dw_t1' && l.dw_file === 'd_child.srd' && l.line === 5)
      && links.some(l => l.link_kind === 'runtime' && l.control === 'lds_1' && l.control_kind === 'datastore' && l.dw_file === '미해결'),
      JSON.stringify(links.map(l => l.link_kind + ':' + l.control + ':' + l.dw_file)));
    const ev = O['events.csv'].find(e => e.class === 'w_child' && e.event === 'ue_retrieve');
    check('S11 dynamic_target', ev && ev.dynamic_target === 'this.ue_x', ev && ev.dynamic_target);
    check('S12 members 조상 펼침 inherited_from', O['members.csv'].some(m => m.class === 'w_base' && m.inherited_from === 'w_base.srw' && m.member === 'w_base::ue_retrieve'),
      O['members.csv'].map(m => m.member).join(','));
    const rc = buildScreen(repo, 'w_cut');
    const un = rc.out['unresolved.csv'];
    check('S13 잘린 파일 미해결 표시', un.some(u => /잘린 파일\(32,770바이트\)/.test(u.reason)) && un.some(u => u.reason === '닫히지 않은 스크립트')
      && rc.out['members.csv'].some(m => m.kind === 'Event' && m.modifiers === '미해결'), JSON.stringify(un));
    const csv = toCsv('events.csv', O['events.csv']);
    check('S14 CSV 헤더 = factpack_ext.json 열', csv.startsWith('\uFEFF"variant","file","class","member","line","target","event","handler","op","pbm_event","call_super","super_line","ancestor_handler","dynamic_target"\r\n'), csv.slice(0, 60));
    // 헤더가 factpack_ext.json 기본 헤더 + add_columns 순서와 같은지
    const ext = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'factpack_ext.json'), 'utf8'));
    const baseHeaders = {
      'members.csv': ['variant', 'file', 'class', 'member', 'kind', 'modifiers', 'params', 'line', 'end_line', 'lines'],
      'controls.csv': ['variant', 'file', 'class', 'name', 'type', 'parent', 'line'],
      'events.csv': ['variant', 'file', 'class', 'member', 'line', 'target', 'event', 'handler', 'op'],
      'endpoints.csv': ['variant', 'file', 'class', 'member', 'line', 'site_kind', 'kind', 'candidate', 'key', 'status', 'sp_or_sql', 'objects', 'via', 'detail'],
    };
    for (const k of ext.kinds.filter(x => x.scope === 'screen')) {
      const want = k.mode === 'new' ? k.header : [...baseHeaders[k.kind], ...k.add_columns.map(c => c.name)];
      const got = HEADERS[k.kind].slice(0, want.length);
      check('S15 헤더 ' + k.kind, JSON.stringify(got) === JSON.stringify(want), got.join(','));
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  // 2) 표본(pb_gap.md 3.4): w_cm_master_070 ← w_common_r12
  const si = argv.indexOf('--src');
  const src = si >= 0 ? argv[si + 1] : DEFAULT_SRC;
  let blocked = '';
  if (!fs.existsSync(path.join(src, 'w_cm_master_070.srw'))) blocked = '표본 폴더 없음: ' + src;
  if (!blocked) {
    const r = buildScreen(makeRepo(src), 'w_cm_master_070');
    const O = r.out;
    check('G1 조상 w_common_r12', r.chain[1] === 'w_common_r12', r.chain.join('>'));
    const anc = O['events.csv'].find(e => e.file === 'w_common_r12.srw' && e.event === 'ue_retrieve' && e.line === 157);
    check('G2 w_common_r12.srw:157 ue_retrieve 행', !!anc, anc ? JSON.stringify(anc) : '없음');
    const own = O['events.csv'].find(e => e.file === 'w_cm_master_070.srw' && e.line === 136);
    check('G3 w_cm_master_070.srw:136 call super', own && own.target === 'dw_t1' && own.call_super === 'before', own && `${own.call_super} ${own.ancestor_handler}`);
    const pr = O['controls.csv'].find(c => c.name === 'p_retrieve');
    check('G4 w_cm_master_070.srw:90 p_retrieve 물려받음', pr && pr.inherited === 'Y' && pr.line === 90 && pr.ancestor === 'w_common_r12', JSON.stringify(pr));
    const lk = O['dw_links.csv'].find(l => l.control === 'dw_t1' && l.link_kind === 'static');
    check('G5 w_cm_master_070.srw:133 dataobject', lk && lk.line === 133 && lk.dataobject === 'dw_cm_master_070', JSON.stringify(lk));
    const sq = O['endpoints.csv'].find(e => e.file === 'w_cm_master_070.srw' && e.line === 165);
    check('G6 w_cm_master_070.srw:165 임베디드 SQL', sq && sq.kind === 'embedded_sql' && sq.host_vars.split(';').includes('ls_max_time'), sq && sq.host_vars);
  }
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.id} :: ${r.detail}`);
  const fail = results.filter(r => !r.ok).length;
  if (blocked) console.log('BLOCKED 표본 시험: ' + blocked);
  console.log(`factpack.js selftest ${results.length - fail}/${results.length} PASS, FAIL ${fail}${blocked ? ', 표본 BLOCKED' : ''}`);
  return fail ? 1 : 0;
}

module.exports = { makeRepo, chainOf, effectiveControls, dwRole, stdButtonKey, buildScreen, toCsv, writeScreen, HEADERS };

// ---------------------------------------------------------------- 명령줄
if (require.main === module) {
  const argv = process.argv.slice(2);
  const opt = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  if (argv.includes('--selftest')) process.exit(selftest(argv));
  const screen = opt('--screen');
  if (!screen) {
    console.error('사용: node factpack.js --screen <창 이름> [--src <폴더>] [--out <폴더>] | --selftest [--src <폴더>]');
    process.exit(64);
  }
  const src = opt('--src') || DEFAULT_SRC;
  const res = buildScreen(makeRepo(src), screen);
  const outDir = opt('--out');
  if (outDir) {
    for (const f of writeScreen(res, outDir)) console.log(f);
  } else {
    console.log(`# ${res.screen} 조상 ${res.chain.slice(1).join(' > ')}`);
    for (const k of Object.keys(HEADERS)) {
      console.log(`## ${k} ${res.out[k].length}행`);
      process.stdout.write(toCsv(k, res.out[k]).replace(/^\uFEFF/, ''));
    }
  }
}
