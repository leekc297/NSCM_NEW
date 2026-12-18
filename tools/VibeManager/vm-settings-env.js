'use strict';
// 2026-12-07 사용자 지시 '환경설정에 있는 목록도 전부 설정으로 기능 넣어주시고, 환경설정 아래에 설정 기능 하나만 남겨주세요',
//   '환경설정내 실제 설정항목만 설정으로 이동하고 나머지 기능은 이동하던지, 필요없으면 삭제', '설정내부의 CATEGORY 재정리나 목록 재취합은 필요 시 진행'
//   VM 설정 화면 '환경설정' 탭의 원천 = quick.json area 'settings' 그룹(설정 항목). 메뉴에서 쓰던 같은 작업(steps.json S8.*, work-mode)을 그대로 씀.
//   값 = harness.json(작업이 쓰는 곳)에서 읽음. 바꾸기 = 그 작업의 스크립트를 고른 값으로 바로 실행(메뉴의 선택 팝업 없이 같은 인자).
//   분류 = 작업 모드 / CheckList, AI 검토 / VMO / 실측 화면 / 그 밖. 새 설정 항목은 quick.json 설정 항목 그룹에 넣으면 이 탭에 나옴.
const fs = require('fs'); const path = require('path');
// 하위 프로세스 = 프로세스 원장(proc-registry) 경유. 시험은 api._execFile 로 바꿔 끼움
const execFileOf = api => api._execFile || ((...a) => require('./proc-registry').cp('vm-settings-env').execFile(...a));

const CATS = ['작업 모드', 'CheckList, AI 검토', 'VMO', '실측 화면', '그 밖'];
/** 스크립트별 harness.json 키, 저장 값 → 선택 값, 키가 없을 때 스크립트 기본 값(각 .py 의 기본과 같음) */
const VALUES = {
  'set_harness_flag.py': a => ({ key: a[0], fmt: v => v === true ? 'ON' : v === false ? 'OFF' : null }),
  'set_llm_review.py': () => ({ key: 'llmReview', fmt: v => v == null ? null : (v ? 'ON' : 'OFF'), def: 'OFF' }), // set_llm_review.py: bool(cfg.get('llmReview'))
  'set_auto_improve_scope.py': () => ({ key: 'orch.autoImproveScope', fmt: v => v == null ? null : (v === 'all' ? 'ALL' : 'IMPROVE'), def: 'IMPROVE' }),
  'set_vmo_rerun.py': () => ({ key: 'orch.rerunAfterFix', fmt: v => v == null ? null : String(v).toUpperCase(), def: 'RERUN' }),
  'set_ai_stop_pct.py': a => a[0] === 'WEEKLY' ? { key: 'orch.aiWeeklyStopPct', fmt: v => v == null || v === '' ? null : String(Number(v)), def: '100' } : { key: 'orch.aiSessionStopPct', fmt: v => v == null || v === '' ? null : String(Number(v)), def: 'SAME' }, // 2026-12-07 set_ai_stop_pct.py: 주간 키 없음 = 100, 5시간 키 없음 = 주간과 같음
  'set_live_view.py': a => a[0] === 'ASIS' ? { key: 'asisLiveView', fmt: v => v == null ? null : String(v), def: 'capture' } : { key: 'e2eView', fmt: v => v == null ? null : String(v), def: 'hidden' } // set_live_view.py KEYS
};
const getKey = (o, k) => k.split('.').reduce((x, s) => (x && typeof x === 'object' ? x[s] : undefined), o);
/** set_harness_flag.py DEFAULTS 원문에서 키별 기본(True/False) */
function flagDefaults(harnessDir) {
  const out = {}; try { const s = fs.readFileSync(path.join(harnessDir, 'verify', 'set_harness_flag.py'), 'utf8'); for (const m of s.matchAll(/^\s*'([A-Za-z.]+)':\s*\('[^']*',\s*(True|False)\)/gm)) out[m[1]] = m[2] === 'True' ? 'ON' : 'OFF'; } catch { /* 없음 */ }
  return out;
}
function harnessOf(p) { try { const f = require('./vibe-ctx').harnessFileOf(p); return { file: f, j: JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')) }; } catch (e) { return { file: '', j: {}, err: e.message }; } }

function catOf(row) {
  if (row.kind === 'work-mode') return '작업 모드';
  if (row.script === 'set_live_view.py') return '실측 화면';
  if (row.script === 'set_ai_stop_pct.py') return 'CheckList, AI 검토'; // 2026-12-07 사용자: AI 검토 상단 설정(상한)을 설정에. orch.* 키지만 AI 검토 묶음
  if (row.key && /^orch\./.test(row.key)) return 'VMO';
  if (row.key) return 'CheckList, AI 검토';
  return '그 밖';
}

/** prompt-panel.loadQuick 과 같은 파일 순서(.vibe → tools/VibeManager → 확장 폴더) + quick-tpl 펼침. vscode 없이 읽음 */
function loadQuick(p) {
  for (const f of [path.join(p.root || '', '.vibe', 'quick.json'), path.join(p.root || '', 'tools', 'VibeManager', 'quick.json'), path.join(p.extDir || '', 'quick.json')]) if (fs.existsSync(f)) return require('./quick-tpl').expand(JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')));
  return { groups: [] };
}
// 개선안 20261214140323_SELF: 항목 kinds = 그 프로젝트 종류(project.json kind)에서만 보임. workbench.js projectKind, quickByKind 와 같은 기준
//   workbench.js 는 vscode 를 읽어 이 파일(vscode 없이 씀)에서 부르지 않음. 같은 결과는 test/t_quick_common.js 가 확인
function projectKind(root) { try { const pj = require('./vibe-ctx').loadProject(root); const k = pj && !pj.error && pj.data && pj.data.kind; return k ? String(k) : 'conversion'; } catch { return 'conversion'; } }
function quickByKind(groups, kind) {
  const k = String(kind || 'conversion'); const hide = it => !!it && Array.isArray(it.kinds) && !it.kinds.includes(k); const src = groups || [];
  return src.map(g => ((g.items || []).some(hide) ? Object.assign({}, g, { items: g.items.filter(it => !hide(it)) }) : g)).filter((g, i) => (g.items || []).length || !(src[i].items || []).length);
}
/** 설정 항목 줄. api = extension wbApi(paths, findTask) */
function rows(api) {
  const p = api.paths(); const H = harnessOf(p); const fd = flagDefaults(p.harnessDir || path.dirname(H.file || ''));
  let g = null; try { g = quickByKind(loadQuick(p).groups, projectKind(p.root)).find(x => x.area === 'settings'); } catch { /* 없음 */ }
  let items = (g && g.items) || [];
  try { const cr = require('./chain-runner'); if (!cr.projectHasAsis(p.root)) items = items.filter(it => !cr.needsAsis(it)); } catch { /* 판별 실패 = 다 보임 */ }
  return items.map((it, i) => {
    const r = { i, label: it.label, label_en: it.label_en || '', hint: it.hint || '', kind: it.kind, options: [], value: '', isDef: false, key: '', script: '', item: it };
    if (it.kind === 'work-mode') {
      const db = (getKey(H.j, 'repairScope') || 'DB_ONLY') !== 'DB_FE'; r.key = 'repairScope'; r.value = db ? 'DB_ONLY' : 'DB_FE'; r.valueLabel = db ? 'DB MODE' : 'UI/DB MODE'; // workbench.workMode 와 같은 판별
      r.options = [{ value: 'DB_FE', label: 'UI/DB MODE', description: '제약 없이 개발·수정, Git Download & Merge 때 로컬 소스 보호, 클라우드 이관 = DB + FE·BE' }, { value: 'DB_ONLY', label: 'DB MODE', description: 'DB·META 만 개발·수정, FE·BE 는 가이드만, 클라우드 이관 = DB 만' }];
      r.isDef = getKey(H.j, 'repairScope') == null;
    } else if (it.kind === 'task') {
      const t = api.findTask(it.task); if (!t) { r.err = `작업 정의 없음: ${it.task}`; return r; }
      r.task = t.id; r.script = path.basename(String(t.script || '')); const inp = (t.inputs || []).find(x => Array.isArray(x.options) && x.options.length);
      // 2026-12-07 사용자 지시 '설정 시 현재 설정에 대해서 명확하게 인식될 수 있도록 표기': 단추 글 = 선택지 설명 앞부분(켜기, 끄기(기본), 창 없이 실행 …), 값(ON 등)은 설명 끝에
      if (inp) { r.input = inp.name; r.prompt = inp.prompt || ''; r.options = inp.options.map(o => { if (typeof o === 'string') return { value: o, label: o }; const v = o.value || o.label; const d = String(o.description || ''); const head = d.split(' — ')[0].trim(); return { value: v, label: head && head.length <= 24 ? head : v, description: d }; }).filter(o => o.value !== 'STATUS'); }
      const lit = (t.args || []).filter(a => !/\$\{/.test(a)); const vm = VALUES[r.script] && VALUES[r.script](lit);
      if (vm) { r.key = vm.key; const raw = getKey(H.j, vm.key); let v = vm.fmt(raw); if (v == null) { r.isDef = true; v = vm.def || fd[vm.key] || ((r.options.find(o => /\(기본\)/.test(o.description || '')) || {}).value) || ''; } r.value = v; }
    }
    if (!r.valueLabel) { const o = r.options.find(x => x.value === r.value); r.valueLabel = o ? String(o.label).replace(/\s*\(기본\)$/, '') : (r.value || '(없음)'); }
    r.cat = catOf(r); return r;
  }).concat(roleUseRow(H, items.length), nextPromptRow(H, items.length + 1), historyAutoRows(H, items.length + 2));
}
/** 2026-12-08 사용자 지시 '설정에서 사용할 Role 을 멀티로 선택': VMO 묶음 'VMO 사용할 Role'(여러 개 고름). 값 = 쓸 Role 키를 쉼표로(ROLES 순서). 저장 = set_role_use.py → orch.roleUse */
function roleUseRow(H, i) {
  let R = null; try { R = require('./orch-roles'); } catch { return []; }
  const all = R.ROLES.map(x => x.k); const raw = getKey(H.j, 'orch.roleUse'); const pick = Array.isArray(raw) ? all.filter(k => raw.map(String).includes(k)) : [];
  const val = pick.length ? pick : all;
  return [{ i, kind: 'role-use', multi: true, label: 'VMO 사용할 Role', label_en: 'VMO roles in use', hint: '여러 개 고름. 안 고른 Role 은 VMO Role 탭, 스스로 점검, 작업 배정, 실행에서 빠짐. 1개 이상 고름.', key: 'orch.roleUse', script: 'set_role_use.py',
    options: R.ROLES.map(x => ({ value: x.k, label: x.en, description: `${x.en}(${x.ko}): ${x.duty}` })), value: val.join(','), values: val, isDef: !pick.length,
    valueLabel: pick.length ? R.ROLES.filter(x => pick.includes(x.k)).map(x => x.en).join(', ') : `전부(${all.length}개)`, cat: 'VMO', item: { kind: 'role-use' } }];
}

/** 2026-12-12 개선안 20261212020219_SELF(사용자 지시 R499): 추천 프롬프트 AI 켜기, 끄기. 읽는 곳 = next-prompt.js enabled()(false 만 끔, 키 없음 = 켬) */
function nextPromptRow(H, i) {
  const raw = getKey(H.j, 'orch.nextPromptAi'); const on = raw !== false;
  return [{ i, kind: 'orch-flag', label: '추천 프롬프트 AI (켜기 / 끄기)', label_en: 'AI next prompt on/off', hint: 'VMA, VMU 실행이 끝나면 다음에 보낼 지시문 1개를 AI 로 받아 입력 칸에 연하게 보임. 끄면 기본 추천 글만 보임.', key: 'orch.nextPromptAi', script: '',
    options: [{ value: 'ON', label: '켜기(기본)', description: '켜기(기본): 실행이 끝나면 AI 를 한 번 불러 추천 글을 받음' }, { value: 'OFF', label: '끄기', description: '끄기: AI 를 부르지 않고 기본 추천 글만 보임' }],
    value: on ? 'ON' : 'OFF', valueLabel: on ? '켜기' : '끄기', isDef: raw == null, cat: 'VMO', item: { kind: 'orch-flag' } }];
}
/** 2026-12-13 개선안 20261212020217_SELF(사용자 지시 R499): 작업 이력 자동 수집 켜기, 끄기와 주기(분). 읽는 곳 = orch-history.js autoCfg()(true 만 켬, 주기 기본 60, 최소 5). 이력 탭 체크 상자와 같은 값 */
function historyAutoRows(H, i) {
  const raw = getKey(H.j, 'orch.historyAuto'); const on = raw === true; const rm = getKey(H.j, 'orch.historyAutoMin'); const min = Math.max(5, Number(rm) || 60);
  const mins = [...new Set([10, 30, 60, 120, 240, min])].sort((a, b) => a - b);
  return [{ i, kind: 'orch-flag', label: '작업 이력 자동 수집 (켜기 / 끄기)', label_en: 'Auto-collect work history on/off', hint: 'VMO Issues > History 탭의 자동 수집 체크 상자와 같은 값. 켜면 정한 주기마다 작업 이력 원장을 갱신함. AI 호출 없음.', key: 'orch.historyAuto', script: '',
    options: [{ value: 'ON', label: '켜기', description: '켜기: 정한 주기마다 작업 이력을 모음' }, { value: 'OFF', label: '끄기(기본)', description: "끄기(기본): History 탭의 '지금 수집'을 누를 때만 모음" }],
    value: on ? 'ON' : 'OFF', valueLabel: on ? '켜기' : '끄기', isDef: raw == null, cat: 'VMO', item: { kind: 'orch-flag' } },
  { i: i + 1, kind: 'orch-flag', num: true, label: '작업 이력 자동 수집 주기', label_en: 'Work history collect interval', hint: '자동 수집을 켰을 때 마지막 수집 뒤 이 시간이 지나면 다시 모음.', key: 'orch.historyAutoMin', script: '',
    options: mins.map(n => ({ value: String(n), label: `${n}분${n === 60 ? '(기본)' : ''}`, description: `마지막 수집 뒤 ${n}분이 지나면 다시 모음` })),
    value: String(min), valueLabel: `${min}분`, isDef: rm == null, cat: 'VMO', item: { kind: 'orch-flag' } }];
}
/** harness.json 원문에서 orch.<name> 참, 거짓, 숫자 값만 바꾼 글. 키가 없으면 orch 첫 줄에 넣음. orch 가 없거나 다른 값이 달라지면 null */
function orchFlagText(text, name, on) {
  const want = JSON.parse(text); const m = /"orch"\s*:\s*\{(\s*)/.exec(text);
  if (!m || !want.orch || typeof want.orch !== 'object') return null;
  const had = Object.prototype.hasOwnProperty.call(want.orch, name); want.orch[name] = on;
  const at = m.index + m[0].length; const head = text.slice(0, at); const rest = text.slice(at);
  const out = had ? head + rest.replace(new RegExp('("' + name + '"\\s*:\\s*)(true|false|null|-?\\d+(?:\\.\\d+)?)'), (x, a) => a + on)
    : head + '"' + name + '": ' + on + (rest.startsWith('}') ? '' : ',' + m[1]) + rest;
  try { require('assert').deepStrictEqual(JSON.parse(out), want); return out; } catch { return null; }
}
/** orch-flag 항목 저장. 반환 { ok, code, out } */
function saveOrchFlag(p, row, value) {
  if (!row.options.some(o => o.value === value)) return { ok: false, code: -1, out: '고를 수 없는 값' };
  try {
    if (row.key === 'orch.historyAuto') { // 이력 탭 체크 상자와 같은 저장 함수. 저장 뒤 값을 다시 읽어 확인
      const on = value === 'ON'; const r = require('./orch-history').setAuto(on); if (!r.ok) return { ok: false, code: 3, out: r.why };
      return getKey(harnessOf(p).j, row.key) === on ? { ok: true, code: 0, out: `${row.label} = ${on ? '켬' : '끔'}` } : { ok: false, code: 3, out: `저장 뒤 harness.json 의 ${row.key} 값이 바뀌지 않음` };
    }
    const f = require('./vibe-ctx').harnessFileOf(p); const raw = fs.readFileSync(f, 'utf8'); const bom = raw.charCodeAt(0) === 0xFEFF ? raw[0] : '';
    const out = orchFlagText(raw.slice(bom.length), row.key.replace(/^orch\./, ''), row.num ? Number(value) : value === 'ON');
    if (out == null) return { ok: false, code: 3, out: `harness.json 의 ${row.key} 를 바꾸지 못함(orch 절 확인 필요)` };
    fs.writeFileSync(f, bom + out, 'utf8'); return { ok: true, code: 0, out: `${row.label} = ${row.num ? value + '분' : value === 'ON' ? '켬' : '끔'}` };
  } catch (e) { return { ok: false, code: 3, out: `harness.json 쓰기 실패: ${e.message}` }; }
}

/** 하네스 스크립트 경로(개선안 20261217230704_SELF_2). p.harnessDir = 도구 폴더(verify). 값 파일(harness.json)은 non-legacy 면 <root>/vibe 라 스크립트가 없음. harnessDir 없을 때만 값 파일 폴더 */
function scriptOf(p, name) { return path.join(p.harnessDir || path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'verify', name); }
/** 고른 값으로 그 항목 작업을 바로 실행. 반환 Promise<{ ok, code, out }> */
function runOption(api, row, value) {
  const p = api.paths();
  if (row.kind === 'orch-flag') {
    const r = saveOrchFlag(p, row, value);
    try { api.record('workbench', `설정 화면 ${row.label} → ${value} (exit ${r.code})`); } catch { /* 기록 실패는 무시 */ }
    return Promise.resolve(r);
  }
  return new Promise(resolve => {
    let file, args;
    if (row.kind === 'work-mode') { const code = value === 'DB_FE' ? 'DB_FE' : 'DB_ONLY'; file = scriptOf(p, 'set_scope.py'); args = [code]; }
    else if (row.kind === 'role-use') { // 여러 개 = 쉼표 목록. 전부 고르면 ALL(키 지움 = 기본)
      const ks = String(value || '').split(',').map(s => s.trim()).filter(Boolean); const all = row.options.map(o => o.value);
      if (!ks.length || ks.some(k => !all.includes(k))) return resolve({ ok: false, code: -1, out: !ks.length ? 'Role 을 1개 이상 고름' : '고를 수 없는 값' });
      file = scriptOf(p, 'set_role_use.py'); args = [all.every(k => ks.includes(k)) ? 'ALL' : all.filter(k => ks.includes(k)).join(',')];
    }
    else {
      const t = api.findTask(row.task); if (!t || !row.input || !row.options.some(o => o.value === value)) return resolve({ ok: false, code: -1, out: '고를 수 없는 값' });
      const vars = Object.assign({}, p, { inputs: { [row.input]: value } }); file = api.subst(t.script, vars); args = api.buildArgs(t, vars);
    }
    if (!fs.existsSync(file)) return resolve({ ok: false, code: -1, out: `스크립트 없음: ${file}` });
    execFileOf(api)(p.python || 'python', [file, ...args], { cwd: path.dirname(file), env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }), timeout: 60000, windowsHide: true, encoding: 'utf8' }, (e, so, se) => {
      const out = String(so || '').trim() + (se && String(se).trim() ? '\n' + String(se).trim() : '');
      const code = e ? (typeof e.code === 'number' ? e.code : -1) : 0;
      try { api.record(row.task || 'workbench', `설정 화면 ${row.label} → ${value} (exit ${code})`); } catch { /* 기록 실패는 무시 */ }
      resolve({ ok: code === 0, code, out: out.slice(-1500) });
    });
  });
}
module.exports = { rows, runOption, scriptOf, CATS, VALUES, flagDefaults, catOf, orchFlagText, quickByKind, projectKind };
