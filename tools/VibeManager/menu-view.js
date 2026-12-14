'use strict';
// VIMAESTRO 2.0.0 — 사이드바 "전체 메뉴" 웹뷰 (2026-11-11 사용자 지시 · 2026-11-12 배치 = 아코디언)
//   · 항목 원천 = 기존 MenuProvider(트리) 그대로. 이 파일은 트리 항목을 읽어 그리기만 한다 → 항목·명령 누락 없음.
//     (quick.json 그룹 · 서브그룹 · NSCM 전환 단계 · DoD · 룰/Hook/하네스 · 환경설정 모두 같은 getChildren 결과)
//   · 클릭 = 트리 항목의 command 를 그대로 executeCommand. 트리의 인라인 버튼(Hook 켜기/끄기 · 열기)은 행 오른쪽 버튼.
//   · 아이콘 = 컬러 이모지 배제. 라벨 앞 이모지·codicon id 를 단일 색상 선 아이콘(SVG, currentColor)으로 치환.
//     quick.json 라벨은 바꾸지 않는다(다른 코드가 라벨 접두로 항목을 찾음).
//   · 메뉴 이름·고정 문구는 언어 설정 vibeManager.language 를 따른다(ko = 한글 · en = 영문). 괄호 설명은 두 언어 모두 화면에서 뺀다.
//   · 구 트리는 설정 vibeManager.menuStyle = "tree" 로 되돌릴 수 있다(뷰 vibeManager.menuTree).
const vscode = require('vscode');
// 개선안 20261202171748_SELF(VM 멀티 프로젝트 P2): 지금 프로젝트 id(paths().project.id, 없으면 NSCM)
const projIdOf = api => { try { return String(((api.paths() || {}).project || {}).id || 'NSCM'); } catch { return 'NSCM'; } };

// ───────────────────────── 단일 색상 아이콘 (24×24 · stroke=currentColor) ─────────────────────────
const C9 = '<circle cx="12" cy="12" r="9"/>';
const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  analyze: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 11h5M11 8.5v5"/>',
  clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5v-1a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M8.5 10.5h7M8.5 14.5h7"/>',
  doc: '<path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v4h4M9 12h6M9 16h6"/>',
  docedit: '<path d="M12 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-6"/><path d="M17.5 3.5l3 3L13 14l-3.5.5.5-3.5z"/>',
  folder: '<path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
  folderopen: '<path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 11.5h18"/>',
  rocket: '<path d="M12 3c3 2 4.5 5 4.5 8.5V16h-9v-4.5C7.5 8 9 5 12 3z"/><path d="M7.5 13L5 16v3l2.5-1.5M16.5 13l2.5 3v3l-2.5-1.5M10 19.5l2 2 2-2"/><circle cx="12" cy="10" r="1.5"/>',
  plussquare: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8.5v7M8.5 12h7"/>',
  ruler: '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4.5M15 8v3M18.5 8v2"/>',
  cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10.5a4 4 0 0 1-.5 8z"/>',
  cloudup: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10.5a4 4 0 0 1-.5 8z"/><path d="M12 16.5v-5M9.8 13.5l2.2-2.2 2.2 2.2"/>',
  cloudcheck: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10.5a4 4 0 0 1-.5 8z"/><path d="M9.5 14l2 2 3.5-3.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  checkcircle: C9 + '<path d="M8 12.5l2.8 2.8L16 9.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  xcircle: C9 + '<path d="M9 9l6 6M15 9l-6 6"/>',
  alert: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  info: C9 + '<path d="M12 11v5.5M12 7.5v.3"/>',
  undo: '<path d="M8 5L4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  wrench: '<path d="M15.5 3.5a5 5 0 0 0-6.2 6.2l-5.8 5.8a2.1 2.1 0 0 0 3 3l5.8-5.8a5 5 0 0 0 6.2-6.2l-3 3-2.5-.5-.5-2.5z"/>',
  zap: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  repeat: '<path d="M4 11V9.5a3 3 0 0 1 3-3h11M15 3.5l3 3-3 3M20 13v1.5a3 3 0 0 1-3 3H6M9 20.5l-3-3 3-3"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-3.5M4 4v4h4M4 13a8 8 0 0 0 14.5 3.5M20 20v-4h-4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>',
  list: '<path d="M8.5 7h11M8.5 12h11M8.5 17h11M4.5 7h.3M4.5 12h.3M4.5 17h.3"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  flow: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="12" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.5 6H12a3.5 3.5 0 0 1 3.5 3.5M8.5 18H12a3.5 3.5 0 0 0 3.5-3.5"/>',
  bars: '<path d="M5 19v-4M10 19v-8M15 19V8M20 19V5"/>',
  chartbar: '<path d="M4 20h16M7 20v-7M12 20V6M17 20V10"/>',
  chartline: '<path d="M4 4v16h16M7.5 15l4-4.5 3 2.5 4.5-6"/>',
  clock: C9 + '<path d="M12 7.5V12l3 2"/>',
  terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7 9.5l3 2.5-3 2.5M12.5 14.5H17"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  users: '<circle cx="9" cy="8.5" r="3"/><path d="M3 19.5a6 6 0 0 1 12 0M15.5 5.8a3 3 0 0 1 0 5.4M17.5 14.3a6 6 0 0 1 3.5 5.2"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7.5h6"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>',
  server: '<rect x="4" y="4" width="16" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="16" height="6.5" rx="1.5"/><path d="M7.5 7.2h.3M7.5 16.8h.3"/>',
  monitor: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  stopcircle: C9 + '<rect x="9" y="9" width="6" height="6" rx="1"/>',
  power: '<path d="M12 3.5v8M7 6.5a7.5 7.5 0 1 0 10 0"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  globe: C9 + '<path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  download: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14"/>',
  upload: '<path d="M12 15.5v-11M7.5 9L12 4.5 16.5 9M5 19.5h14"/>',
  plug: '<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21"/>',
  database: '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
  layers: '<path d="M12 3.5l9 5-9 5-9-5zM3.5 13l8.5 4.7 8.5-4.7M3.5 17l8.5 4.5 8.5-4.5"/>',
  gear: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2.5V6M12 18v3.5M2.5 12H6M18 12h3.5M5.3 5.3l2.5 2.5M16.2 16.2l2.5 2.5M5.3 18.7l2.5-2.5M16.2 7.8l2.5-2.5"/>',
  nut: '<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><circle cx="12" cy="12" r="3"/>',
  compass: C9 + '<path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  beaker: '<path d="M9 3h6M10 3v6l-5.2 9a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9V3M7.5 15h9"/>',
  pencil: '<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5zM14.5 6l3.5 3.5"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  notebook: '<rect x="6" y="3" width="13" height="18" rx="2"/><path d="M4 7.5h3M4 12h3M4 16.5h3M10.5 8h5"/>',
  package: '<path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9zM3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
  window: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9h18M6.5 6.8h.3M9.5 6.8h.3"/>',
  tree: '<path d="M6 4v13a2 2 0 0 0 2 2h3M6 9h5"/><rect x="11" y="6.5" width="9" height="5" rx="1.2"/><rect x="11" y="16.5" width="9" height="5" rx="1.2"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z"/>',
  pin: '<path d="M12 21.5s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10.5" r="2.3"/>',
  circle: '<circle cx="12" cy="12" r="7.5"/>',
  circlefill: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
  slash: C9 + '<path d="M5.8 5.8l12.4 12.4"/>',
  dot: '<circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
  minus: '<path d="M6 12h12"/>',
  commit: '<circle cx="12" cy="12" r="3.5"/><path d="M2.5 12h6M15.5 12h6"/>',
  table: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 10h18M9 10v9.5"/>',
  bulb: '<path d="M9.5 17.5h5M10 20.5h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.2-1 2v1h-5v-1c0-.8-.4-1.5-1-2z"/>',
  columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
  star: '<path d="M12 3l1.8 5.7 5.7 1.8-5.7 1.8L12 18l-1.8-5.7-5.7-1.8 5.7-1.8z"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 13.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5.5"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  mask: '<path d="M4 5h16v6a8 8 0 0 1-16 0zM8 9.5h2M14 9.5h2M9 14c1.8 1.3 4.2 1.3 6 0"/>'
};
// 라벨 앞 이모지(변형 선택자 U+FE0F 제거 후) → 아이콘 이름
const EMOJI = {
  '🔬': 'analyze', '🔎': 'search', '🔍': 'search', '📋': 'clipboard', '📝': 'docedit', '🗂': 'folder', '🚀': 'rocket', '🧩': 'plussquare', '📏': 'ruler',
  '☁': 'cloud', '👀': 'eye', '👁': 'eye', '✅': 'checkcircle', '✔': 'check', '↩': 'undo', '🛠': 'wrench', '🔧': 'wrench', '🧯': 'zap', '🚒': 'repeat',
  '🔗': 'link', '🩺': 'pulse', '🧾': 'list', '🧰': 'grid', '➕': 'plus', '🛰': 'flow', '📶': 'bars', '🕒': 'clock', '💻': 'terminal', '👤': 'user', '👥': 'users',
  '📈': 'chartline', '📊': 'chartbar', '📜': 'book', '📑': 'filter', '📂': 'folderopen', '📁': 'folder', '🔄': 'refresh', '🔁': 'repeat', '☕': 'server', '🎨': 'monitor',
  '🛑': 'stopcircle', '🟥': 'stop', '🟧': 'stop', '🌐': 'globe', '⬇': 'download', '⬆': 'upload', '📤': 'upload', '🔌': 'plug', '🗄': 'database', '🏗': 'layers',
  '🔩': 'nut', '🧭': 'compass', '🎭': 'mask', '🧪': 'beaker', '✎': 'pencil', '🎛': 'sliders', '📒': 'notebook', '🖥': 'server', '📦': 'package', '🪟': 'window',
  '🖼': 'window', '🌲': 'tree', '⚙': 'gear', '📍': 'pin', '✴': 'star', '★': 'star', '☆': 'star', '✱': 'star', '⚡': 'zap', '📄': 'doc', '🧱': 'layers', '🧹': 'refresh',
  '🎯': 'compass', '🔭': 'analyze', '🪛': 'wrench', '📱': 'monitor', '🔒': 'shield', '🧠': 'bulb', '💡': 'bulb', '❌': 'xcircle', '⚠': 'alert', 'ℹ': 'info', '▶': 'play', '⏹': 'stop', '🔀': 'repeat', '🚦': 'chartline'
};
// 같은 이모지를 쓰는 항목을 라벨로 구분 (☁️ 3종)
const LABEL_ICON = [[/룰|Hook|Rules/i, '🧩', 'shield'], [/완료 표시|mark.*(done|complete|applied)/i, '☁', 'cloudcheck'], [/수정본|전체|package/i, '☁', 'cloudup']];
// 트리 제공자의 codicon id → 아이콘 이름
const CODICON = {
  'pass-filled': 'checkcircle', error: 'xcircle', warning: 'alert', info: 'info', 'circle-outline': 'circle', 'circle-large-outline': 'circle', 'circle-large-filled': 'circlefill',
  play: 'play', 'run-all': 'play', book: 'book', law: 'book', markdown: 'doc', note: 'docedit', 'go-to-file': 'doc', table: 'table', lightbulb: 'bulb', plug: 'plug',
  'git-commit': 'commit', library: 'book', 'circle-slash': 'slash', check: 'check', 'root-folder': 'folder', 'settings-gear': 'gear', 'symbol-property': 'dot', 'symbol-variable': 'dot',
  dash: 'minus', 'symbol-class': 'window', shield: 'shield', database: 'database', rocket: 'rocket', sync: 'refresh', beaker: 'beaker', sparkle: 'star', terminal: 'terminal',
  'terminal-powershell': 'terminal', globe: 'globe', checklist: 'clipboard', diff: 'columns', folder: 'folder', file: 'doc'
};
const COLOR = { 'testing.iconPassed': 'ok', 'testing.iconFailed': 'bad', errorForeground: 'bad', 'testing.iconQueued': 'warn' };
const LEAD = /^\s*(?:(?:\p{Extended_Pictographic}|[★☆✎✱])[\uFE0F\u200D]*\s*)+/u;
const FIRST = /(?:\p{Extended_Pictographic}|[★☆✎✱])/u;

function labelOf(el) { const l = el && el.label; return typeof l === 'string' ? l : ((l && l.label) || ''); }
function splitLabel(label) {
  const m = LEAD.exec(label); if (!m) return { emoji: '', text: label };
  const first = (FIRST.exec(m[0]) || [''])[0];
  return { emoji: first, text: label.slice(m[0].length) || label };
}
function iconFor(el, label, sp) {
  if (sp.emoji) {
    for (const [re, em, name] of LABEL_ICON) if (em === sp.emoji && re.test(label)) return { name, mapped: true };
    const name = EMOJI[sp.emoji]; return { name: name || 'dot', mapped: !!name };
  }
  const id = el.iconPath && el.iconPath.id;
  if (id) { const name = CODICON[id]; return { name: name || 'dot', mapped: !!name }; }
  return { name: '', mapped: true };
}

// 표시 이름 = 괄호 설명을 뗀 이름. 같은 목록 안에서 겹치면(예: Cloud Package (modified)/(full)) 구분을 위해 원문을 둔다. 원문·힌트는 툴팁.
const bare = t => { let s = String(t), prev; do { prev = s; s = s.replace(/\s*[(（][^()（）]*[)）]/g, ''); } while (s !== prev); s = s.replace(/\s{2,}/g, ' ').trim(); return s || String(t); };
// 괄호를 떼면 서로 같아지는 항목의 표시 이름 (원문 기준 · quick.json 의 label_en 은 체인이 참조하므로 바꾸지 않는다)
// 언어 설정(vibeManager.language)을 따른다 — load()/html() 이 매번 EN 을 갱신 (사용자 2026-11-11: 한글 설정이면 한글 메뉴)
let EN = false;
const NAME_KO = [[/^새 화면 \(from AS-IS\)/, '새 화면 · AS-IS'], [/^새 화면 \(from 설계서\)/, '새 화면 · 설계서'], [/^클라우드 이관 패키지\s*\(수정본\)/, '클라우드 이관 패키지 · 수정본'], [/^클라우드 이관 패키지\s*\(전체\)/, '클라우드 이관 패키지 · 전체'], [/^자동보완 \(CheckList/, '자동보완 반복']];
const NAME = [[/^New Screen \(from AS-IS\)/, 'New Screen from AS-IS'], [/^New Screen \(from Design Doc\)/, 'New Screen from Design Doc'], [/^Cloud Package \(modified\)/, 'Cloud Package · Modified'], [/^Cloud Package \(full\)/, 'Cloud Package · Full'], [/^Auto Fix \(CheckList/, 'Auto Fix Loop']];
const named = t => { for (const [re, to] of (EN ? NAME : NAME_KO)) if (re.test(t)) return to; return tr(bare(t)); };
function nameAll(nodes) {
  const cnt = new Map(); for (const n of nodes) { n.name = named(n.text); cnt.set(n.name, (cnt.get(n.name) || 0) + 1); }
  for (const n of nodes) { if (cnt.get(n.name) > 1) n.name = tr(n.text); if (n.kids) nameAll(n.kids); }
}
// 트리 제공자에 한글로 박혀 있는 이름 → 영문 (quick.json·steps.json 은 *_en 필드를 쓰므로 여기 없음)
const TR = [
  [/^화면 ID 를 선택하세요.*$/, 'Select a Screen ID'], [/^화면 (\S+)$/, 'Screen $1'], [/^완료 정의$/, 'Definition of Done'], [/^FE 게이트$/, 'FE Gate'], [/^PKG 게이트$/, 'PKG Gate'],
  [/^파이프라인·테스트·신뢰도$/, 'Pipeline · Tests · Confidence'], [/^파이프라인 결과$/, 'Pipeline Result'], [/^FE 수선 기록$/, 'FE Repair Log'], [/^PKG 이식 기록$/, 'PKG Port Log'], [/^생성 메모$/, 'Generation Notes'],
  [/^메타 등록 SQL$/, 'Meta Registration SQL'], [/^PKG 골격$/, 'PKG Skeleton'], [/^E2E 플랜$/, 'E2E Plan'], [/^E2E 결과\s*/, 'E2E Results '], [/^골든 테스트\s*/, 'Golden Tests '], [/^ID 하나로 끝까지$/, 'Run Whole Pipeline'],
  [/^이관 룰셋$/, 'Migration Rule Set'], [/^룰 사전$/, 'Rule Dictionary'], [/^룰 문서 · 색인 · 참고자료$/, 'Rule Docs · Index · References'], [/^참고: /, 'Ref: '], [/^루트 /, 'Root '],
  [/^등록된 hook 없음$/, 'No hooks registered'], [/^지적 없음.*$/, 'No findings'], [/^게이트 미실행.*$/, 'Gate not run'], [/^읽기 실패: /, 'Read failed: '], [/^(.+?) 없음( — .*)?$/, '$1 not found'], [/^오류: /, 'Error: ']
];
function tr(t) { if (!EN) return t; for (const [re, to] of TR) { if (re.test(t)) return t.replace(re, to); } return t; }
// 2.1.0(D2): 왼쪽 레일 아이콘 아래 짧은 이름 (구획 전체 이름은 오른쪽 제목·툴팁)
const RAIL = [[/^(UI\b|분석·생성·보완|analysis · build)/i, 'Screen', '화면'], [/progress|진행 현황/i, 'Progress', '진행'], [/^module$|^vm 모듈|^vm modules/i, 'VM', 'VM'], [/overview|report/i, 'Reports', '리포트'], /* 2026-12-07 'Overview & Reports' → 'VM 모듈'(VMO, VMW, VMU, VMA) */ [/^server/i, 'Server', '서버'], [/^git/i, 'Git', 'Git'], [/migration steps|전환 단계/i, 'Steps', '단계'], [/definition of done|완료 정의/i, 'DoD', 'DoD'], [/rules|hook|하네스|룰/i, 'Rules', '룰'], [/settings|환경설정/i, 'Settings', '설정']];
function railName(t) { for (const [re, en, ko] of RAIL) if (re.test(t)) return EN ? en : ko; const w = String(t).split(/[\s·(]+/)[0] || String(t); return w.length > 9 ? w.slice(0, 8) + '…' : w; }

class MenuViewProvider {
  // api: { menuTree, paths }
  constructor(api) {
    this.api = api; this.view = null; this.reg = new Map(); this.seq = 0; this.timer = null; this.unmapped = new Set();
    api.menuTree.onDidChangeTreeData(() => this.changed());
  }
  changed() { if (!this.view) return; const lang = this.api.paths().language === 'ko' ? 'ko' : 'en'; if ((this.lang && lang !== this.lang) || (this.pid != null && projIdOf(this.api) !== this.pid)) { try { /* 프로젝트가 바뀌면 웹뷰 상태 칸(boot.pid)이 달라 다시 그림 */ this.view.webview.html = require('./tiptheme').inject(this.html()); } catch { } return; } clearTimeout(this.timer); this.timer = setTimeout(() => { try { this.view.webview.postMessage({ type: 'changed' }); } catch { } }, 150); }
  resolveWebviewView(view) {
    this.view = view; view.webview.options = { enableScripts: true };
    view.webview.html = require('./tiptheme').inject(this.html());
    view.onDidDispose(() => { if (this.view === view) this.view = null; });
    view.onDidChangeVisibility(() => { if (view.visible) this.changed(); });
    view.webview.onDidReceiveMessage(m => this.onMessage(m));
  }
  kids(el) { try { return this.api.menuTree.getChildren(el) || []; } catch (e) { return [Object.assign(new vscode.TreeItem(`오류: ${e.message}`, 0), { iconPath: new vscode.ThemeIcon('error') })]; } }
  // 트리 항목 1개 → 웹뷰용 데이터. 펼침(Expanded) 항목은 자식까지 함께 싣는다(구획 제목 + 내용).
  ser(el, depth) {
    const id = 'n' + (++this.seq); this.reg.set(id, el);
    const label = labelOf(el); const sp = splitLabel(label); const ic = iconFor(el, label, sp);
    if (!ic.mapped) this.unmapped.add(sp.emoji || ('$(' + (el.iconPath && el.iconPath.id) + ')'));
    const tip = el.tooltip ? (typeof el.tooltip === 'string' ? el.tooltip : (el.tooltip.value || '')) : '';
    const st = el.collapsibleState === 2 ? 'open' : el.collapsibleState === 1 ? 'closed' : 'none';
    const ctx = el.contextValue || '';
    const n = { id, key: label, text: sp.text, tile: !!sp.emoji, icon: ic.name, tone: COLOR[(el.iconPath && el.iconPath.color && el.iconPath.color.id) || ''] || '',
      desc: el.description === true ? '' : String(el.description || ''), tip, run: !!(el.command && el.command.command), st,
      act: ctx === 'hook' ? 'toggle' : (/^(rule|hookfile|doc)$/.test(ctx) && el.target && (st !== 'none' || !(el.command && el.command.command))) ? 'open' : '' };
    if (st === 'open' && depth < 5) n.kids = this.kids(el).map(k => this.ser(k, depth + 1));
    return n;
  }
  load(m) {
    const p = this.api.paths(); const ko = p.language === 'ko'; EN = !ko;
    if (!p.root) return { type: 'view', seq: m.seq, noRoot: true, sections: [], tab: '', stack: [], crumbs: [], nodes: [] };
    this.reg.clear(); this.seq = 0;
    const roots = this.kids(undefined);
    const sections = roots.map(r => { const label = labelOf(r); const sp = splitLabel(label); const title = tr(bare(sp.text)); return { key: label, title, short: railName(title), icon: iconFor(r, label, sp).name || 'folder', count: r.description === true ? '' : String(r.description || '') }; });
    let cur = roots.find(r => labelOf(r) === m.tab) || roots[0]; const tab = cur ? labelOf(cur) : '';
    const stack = []; const crumbs = [];
    let list = cur ? this.kids(cur) : [];
    // 펼침 항목 안쪽의 접힌 항목까지 찾아 들어간다 (화면에는 구획으로 풀려 보이므로)
    const find = (items, key, d) => { for (const it of items) { if (it.collapsibleState === 1 && labelOf(it) === key) return it; if (it.collapsibleState === 2 && d < 5) { const f = find(this.kids(it), key, d + 1); if (f) return f; } } return null; };
    for (const key of (Array.isArray(m.stack) ? m.stack : [])) { const hit = find(list, key, 0); if (!hit) break; stack.push(key); crumbs.push(tr(bare(splitLabel(key).text))); cur = hit; list = this.kids(hit); }
    const nodes = list.map(k => this.ser(k, 0)); nameAll(nodes);
    return { type: 'view', seq: m.seq, sections, tab, stack, crumbs, nodes, ko };
  }
  async onMessage(m) {
    try {
      if (!m || !m.type) return;
      if (m.type === 'load') { this.view && this.view.webview.postMessage(this.load(m)); return; }
      if (m.type === 'settings') { await vscode.commands.executeCommand('vibeManager.openSettings'); return; }
      const el = this.reg.get(m.id); if (!el) return;
      if (m.type === 'run' && el.command && el.command.command) await vscode.commands.executeCommand(el.command.command, ...(el.command.arguments || []));
      else if (m.type === 'act' && m.act === 'toggle') await vscode.commands.executeCommand('vibeManager.toggleHook', el);
      else if (m.type === 'act' && m.act === 'open') await vscode.commands.executeCommand('vibeManager.openItem', el);
    } catch (e) { vscode.window.showErrorMessage(`VIMAESTRO 메뉴: ${e.message}`); }
  }
  html() {
    const nonce = Array.from({ length: 24 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]).join('');
    // 메뉴 이름을 영문으로 통일했으므로(사용자 지시) 메뉴 안 고정 문구도 영문
    EN = this.api.paths().language !== 'ko'; this.lang = EN ? 'en' : 'ko'; this.pid = projIdOf(this.api);
    const boot = { icons: ICONS, pid: this.pid, s: EN
      ? { search: 'Search menu', back: 'Back', empty: 'No items', none: 'No matches', noroot: 'Project root not found. Set vibeManager.projectRoot.', settings: 'Open Settings', toggle: 'Toggle hook on/off', open: 'Open', needId: 'Needs a screen ID' }
      : { search: '메뉴 검색', back: '뒤로', empty: '항목이 없습니다', none: '검색 결과가 없습니다', noroot: '프로젝트 루트를 찾지 못했습니다. 설정 vibeManager.projectRoot 를 지정하세요.', settings: '설정 열기', toggle: 'Hook 켜기/끄기', open: '열기', needId: '화면 ID 필요' } };
    return `<!doctype html><html lang="${this.lang}"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${CSS}</style></head><body>
<div id="sw"><span class="si" id="sic"></span><input id="q" type="search" autocomplete="off" spellcheck="false"></div>
<main id="acc"></main>
<script type="application/json" id="boot">${JSON.stringify(boot).replace(/</g, '\\u003c')}</script>
<script nonce="${nonce}">(${client.toString()})();</script>
</body></html>`;
  }
}

// 2026-11-17 사용자: 주황 강조색(#D77A56 · 라이트 #C55F3D) → 글자색. 대분류·아이콘 색 = 글자색, 바탕 틴트도 글자색 기준
const CSS = `
:root{--acc:var(--fg);--fg:var(--vscode-sideBar-foreground,var(--vscode-foreground));--dim:var(--vscode-descriptionForeground,#8b8b8b);
--bg:var(--vscode-sideBar-background,var(--vscode-editor-background));--line:var(--vscode-widget-border,var(--vscode-sideBarSectionHeader-border,rgba(128,128,128,.28)));
--card:color-mix(in srgb,var(--fg) 5%,transparent);--tint:color-mix(in srgb,var(--acc) 13%,transparent);--tint2:color-mix(in srgb,var(--acc) 24%,transparent);
--ok:var(--vscode-testing-iconPassed,#3fb950);--bad:var(--vscode-testing-iconFailed,#f85149);--warn:var(--vscode-testing-iconQueued,#d29922);
--g1:color-mix(in srgb,var(--fg) 5%,transparent);--g2:color-mix(in srgb,var(--fg) 9%,transparent);--gb:color-mix(in srgb,var(--fg) 14%,transparent)}
/* 2026-11-26 R181: VMO 와 같은 글래스모피즘 양식(--g1 · --gb · .glass) · 묶음 상자(.ai) · 머리줄(.ah · #hd) */
.glass{background:var(--g1);border:1px solid var(--gb);border-radius:12px;-webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%);box-shadow:0 6px 22px rgba(0,0,0,.16)}
@media (prefers-reduced-transparency:reduce){.glass,.ah{-webkit-backdrop-filter:none;backdrop-filter:none}}
*{box-sizing:border-box}html,body{height:100%}
body.vscode-dark,body.vscode-high-contrast{color-scheme:dark}body.vscode-light,body.vscode-high-contrast-light{color-scheme:light}
body{margin:0;padding:0;display:flex;flex-direction:column;font:12px/1.35 var(--vscode-font-family);color:var(--fg);background:var(--bg);overflow:hidden}
svg{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;display:block;flex:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit}
button:focus-visible,input:focus-visible{outline:1px solid var(--vscode-focusBorder,var(--acc));outline-offset:1px}
#hd{display:flex;align-items:center;gap:6px;padding:4px 6px 4px;margin:4px 6px 6px}
.ht{flex:1;min-width:0}#crumb{font-size:10.5px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:14px}
h1{margin:0;font-size:14px;font-weight:600;letter-spacing:-.01em;line-height:1.2;text-wrap:balance;overflow-wrap:anywhere}
#cnt{font-size:10.5px;color:var(--dim);font-variant-numeric:tabular-nums;padding-bottom:3px;white-space:nowrap}
.ib{width:26px;height:26px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:16px;color:var(--acc);background:var(--tint);flex:none;margin-bottom:1px}
.ib:hover{background:var(--tint2)}
#sw{position:relative;margin:8px 8px 6px;flex:none}
#q{width:100%;height:26px;border-radius:6px;border:1px solid transparent;background:var(--card);color:var(--fg);padding:0 12px 0 30px;font:inherit}
#q::placeholder{color:var(--dim)}#q:focus{border-color:var(--vscode-focusBorder,var(--acc));outline:0}
.si{position:absolute;left:9px;top:6px;font-size:14px;color:var(--dim);pointer-events:none}
#acc{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:0 0 14px}
.ai{margin:6px 6px 0}.ai.glass{box-shadow:0 3px 12px rgba(0,0,0,.12)}
.ah{display:flex;align-items:center;gap:8px;width:100%;height:34px;padding:0 8px;position:sticky;top:0;z-index:3;border-radius:11px;background:color-mix(in srgb,var(--bg) 78%,transparent);-webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%);color:var(--fg)}
.ai.on>.ah{border-radius:11px 11px 0 0;border-bottom:1px solid var(--gb)}.ah::after{border-radius:inherit}
.ah::after{content:"";position:absolute;inset:0;pointer-events:none;background:transparent}.ah:hover::after{background:var(--card)}.ai.on>.ah::after{background:var(--tint)}
.ah .aic{width:22px;height:22px;border-radius:7px;background:var(--tint);color:var(--acc);display:flex;align-items:center;justify-content:center;font-size:14px;flex:none}
.ai.on>.ah .aic{background:var(--tint2);color:var(--fg)}
.ah .at{flex:1;min-width:0;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ai.on>.ah .at{color:var(--acc)}
.ah .ac{font-size:10.5px;color:var(--dim);font-variant-numeric:tabular-nums;white-space:nowrap;flex:none;max-width:40%;overflow:hidden;text-overflow:ellipsis}
.ah .acv{font-size:12px;color:var(--dim);transition:transform .14s ease;flex:none}.ai.on>.ah .acv{transform:rotate(90deg);color:var(--acc)}
.ap{padding:2px 0 8px}
/* 단계 들여쓰기(트리 선 없이 단계 구분): 하위 아이콘의 시작 = 상위 이름의 시작.
   대분류 이름 38px → 중분류 아이콘 38px(접기 화살표는 그 왼쪽 20px) · 중분류 이름 56px → 그 안 메뉴 아이콘 56px · 대분류 바로 아래 메뉴 아이콘 38px */
#main{padding:0 4px 0 0}
#main>.rows{margin-left:30px}
.sec>.sb>.rows{margin-left:48px}
.sec{margin-top:4px}.sec:first-child{margin-top:0}
.sh{display:flex;align-items:center;gap:5px;width:100%;padding:5px 6px 5px 20px;border-radius:5px;font-size:11px;font-weight:600;color:var(--dim);letter-spacing:.02em;position:sticky;top:34px;background:var(--bg);z-index:1}
.sh:hover{color:var(--fg)}
.sh .fd{font-size:11px;transition:transform .12s ease}.sec.fold>.sh .fd{transform:rotate(0)}.sec:not(.fold)>.sh .fd{transform:rotate(90deg)}
.sh svg{font-size:13px}.sh .st{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sh .sd{font-weight:500;font-variant-numeric:tabular-nums;text-align:right}
.sec.fold>.sb{display:none}#main.searching .sec.fold>.sb{display:block}
.sec .sec{margin-left:18px}.sec .sec>.sh{position:static}
.tone-ok{color:var(--ok)}.tone-bad{color:var(--bad)}.tone-warn{color:var(--warn)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:10px 4px;margin-bottom:6px}
.tile{display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 2px;border-radius:12px;min-width:0;position:relative}
.tile .ic{width:46px;height:46px;border-radius:14px;background:var(--tint);color:var(--acc);display:flex;align-items:center;justify-content:center;font-size:23px;transition:transform .12s ease,background .12s ease}
.tile:hover .ic{background:var(--tint2)}.tile:active .ic{transform:scale(.92)}
.tile .lb{font-size:11px;line-height:1.25;text-align:center;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;max-width:100%}
.tile.dir .ic{border:1px dashed color-mix(in srgb,var(--acc) 55%,transparent);background:transparent}
.rows{margin:0 0 2px}
.row{display:flex;align-items:center;gap:6px;width:100%;padding:0 4px 0 8px;min-height:26px;border-radius:5px;position:relative}
.row.hit:hover{background:var(--tint)}.row.hit:active{background:var(--tint2)}
.row .ri{font-size:15px;color:var(--acc);width:16px;display:flex;justify-content:center;flex:none}
.row .ri.tone-ok{color:var(--ok)}.row .ri.tone-bad{color:var(--bad)}.row .ri.tone-warn{color:var(--warn)}
.row .rt{flex:1;min-width:0;display:flex;align-items:baseline;gap:6px}.row .rl{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .rd{font-size:10.5px;color:var(--dim);white-space:nowrap;flex:none;max-width:45%;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.row .rb{flex:1;min-width:0;display:flex;align-items:center;gap:6px;min-height:26px}
.row .cv{font-size:13px;color:var(--dim)}
.row .ab{width:24px;height:24px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--acc);flex:none}
.row .ab:hover{background:var(--tint2)}
.msg{color:var(--dim);text-align:center;padding:28px 8px;text-wrap:balance}
.msg button{display:inline-block;margin-top:10px;padding:5px 12px;border-radius:13px;background:var(--tint);color:var(--acc)}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){.tile .ic,.sh .fd,.ah .acv{transition:none}}
`;

// 웹뷰 안에서 실행되는 코드 — 함수 본문이 그대로 문자열로 주입된다(외부 변수 참조 금지)
function client() {
  const vscode = acquireVsCodeApi();
  const B = JSON.parse(document.getElementById('boot').textContent); const S = B.s; const IC = B.icons;
  // 개선안 20261202171748_SELF: 웹뷰 상태 칸 = 프로젝트 id 별. NSCM(기본) = 종전 최상위, 그 밖 = 'p:<id>' 칸
  const PK = (!B.pid || String(B.pid).toUpperCase() === 'NSCM') ? '' : 'p:' + B.pid;
  const st0 = vscode.getState() || {};
  let st = Object.assign({ tab: '', stack: [], fold: {}, closed: false }, PK ? (st0[PK] || {}) : st0);
  if (!st.fold || typeof st.fold !== 'object') st.fold = {};
  const save = () => { if (!PK) { vscode.setState(st); return; } const a = Object.assign({}, vscode.getState() || {}); a[PK] = st; vscode.setState(a); };
  let seq = 0; let cur = null; let lastKey = '';
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const svg = name => { const s = el('span'); s.style.display = 'contents'; s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IC[name] || IC.dot) + '</svg>'; return s.firstChild; };
  const ask = () => { seq++; vscode.postMessage({ type: 'load', seq, tab: st.tab, stack: st.stack }); };

  const tipOf = n => [n.text, n.desc === 'ID' ? S.needId : n.desc, n.tip].filter((v, i, a) => v && a.indexOf(v) === i).join('\n');

  $('sic').appendChild(svg('search'));
  $('q').placeholder = S.search; $('q').setAttribute('aria-label', S.search);
  $('q').oninput = () => filter();
  window.addEventListener('message', e => {
    const m = e.data || {};
    if (m.type === 'changed') return ask();
    if (m.type !== 'view' || (m.seq && m.seq !== seq)) return;
    cur = m; st = { tab: m.tab, stack: m.stack, fold: st.fold || {}, closed: !!st.closed }; save(); draw();
  });

  function tile(n) {
    const dir = n.st === 'closed';
    const b = el('button', 'tile' + (dir ? ' dir' : '')); b.dataset.s = (n.name + ' ' + n.text + ' ' + n.desc + ' ' + n.tip).toLowerCase(); b.title = tipOf(n);
    const ic = el('span', 'ic' + (n.tone ? ' tone-' + n.tone : '')); ic.appendChild(svg(n.icon)); b.appendChild(ic);
    b.appendChild(el('span', 'lb', n.name));
    b.onclick = () => { if (dir) { st.stack = st.stack.concat([n.key]); $('q').value = ''; ask(); } else vscode.postMessage({ type: 'run', id: n.id }); };
    return b;
  }
  function row(n) {
    const dir = n.st === 'closed'; const hit = dir || n.run;
    const r = el('div', 'row'); r.dataset.s = (n.name + ' ' + n.text + ' ' + n.desc + ' ' + n.tip).toLowerCase();
    const body = el(hit ? 'button' : 'div', 'rb'); body.title = tipOf(n);
    const ri = el('span', 'ri' + (n.tone ? ' tone-' + n.tone : '')); if (n.icon) ri.appendChild(svg(n.icon)); body.appendChild(ri);
    const rt = el('span', 'rt'); rt.appendChild(el('div', 'rl', n.name)); if (n.desc && n.desc !== 'ID') rt.appendChild(el('div', 'rd', n.desc)); body.appendChild(rt);
    if (dir) { const cv = el('span', 'cv'); cv.appendChild(svg('chevron')); body.appendChild(cv); }
    if (dir) body.dataset.dir = n.key;
    if (hit) { r.classList.add('hit'); body.onclick = () => { if (dir) { st.stack = st.stack.concat([n.key]); $('q').value = ''; ask(); } else vscode.postMessage({ type: 'run', id: n.id }); }; }
    r.appendChild(body);
    if (n.act) { const a = el('button', 'ab'); a.appendChild(svg(n.act === 'toggle' ? 'power' : 'external')); a.title = n.act === 'toggle' ? S.toggle : S.open; a.setAttribute('aria-label', a.title); a.onclick = () => vscode.postMessage({ type: 'act', act: n.act, id: n.id }); r.appendChild(a); }
    return r;
  }
  // 2.1.0(D2): 모든 항목 = 한 줄 행(타일 격자 없음). 펼침 항목 = 접고 펼 수 있는 구획(머리 버튼 + 내용). 접힘 상태는 탭·경로·구획 이름 키로 보존
  function render(nodes, host, path) {
    let rows = null;
    for (const n of nodes) {
      if (n.st === 'open') {
        rows = null;
        const fk = path + '\u0001' + n.key; const sec = el('section', 'sec' + (st.fold[fk] ? ' fold' : ''));
        const sh = el('button', 'sh'); sh.dataset.fk = 's\u0001' + fk; sh.dataset.s = (n.name + ' ' + n.desc).toLowerCase(); sh.setAttribute('aria-expanded', st.fold[fk] ? 'false' : 'true');
        const fd = el('span', 'fd'); fd.appendChild(svg('chevron')); sh.appendChild(fd);
        if (n.icon) { const i = svg(n.icon); if (n.tone) i.classList.add('tone-' + n.tone); sh.appendChild(i); }
        sh.appendChild(el('span', 'st', n.name)); if (n.desc) sh.appendChild(el('span', 'sd' + (n.tone ? ' tone-' + n.tone : ''), n.desc));
        sh.title = tipOf(n);
        sh.onclick = () => { const f = !sec.classList.contains('fold'); sec.classList.toggle('fold', f); sh.setAttribute('aria-expanded', f ? 'false' : 'true'); if (f) st.fold[fk] = 1; else delete st.fold[fk]; save(); };
        const sb = el('div', 'sb'); render(n.kids || [], sb, fk);
        sec.appendChild(sh); sec.appendChild(sb); host.appendChild(sec); continue;
      }
      if (!rows) { rows = el('div', 'rows'); host.appendChild(rows); } const r = row(n); r.querySelectorAll('button').forEach(b => { b.dataset.fk = (b.classList.contains('ab') ? 'a' : 'r') + '\u0001' + path + '\u0001' + n.key; }); rows.appendChild(r);
    }
  }
  function filter() {
    const q = $('q').value.trim().toLowerCase(); const main = $('main'); if (!main) return; let shown = 0; main.classList.toggle('searching', !!q);
    main.querySelectorAll('.tile,.row').forEach(e => { const ok = !q || e.dataset.s.indexOf(q) >= 0; e.hidden = !ok; if (ok) shown++; });
    main.querySelectorAll('.grid,.rows').forEach(g => { g.hidden = !g.querySelector('.tile:not([hidden]),.row:not([hidden])'); });
    // 안쪽 구획부터 판정 — 보이는 항목이 없는 구획은 제목째 숨긴다
    Array.from(main.querySelectorAll('.sec')).reverse().forEach(s => { s.hidden = !!q && !s.querySelector('.tile:not([hidden]),.row:not([hidden])'); });
    const old = $('nomatch'); if (old) old.remove();
    if (q && !shown) { const m = el('div', 'msg', S.none); m.id = 'nomatch'; main.appendChild(m); }
  }
  // 2.0.3(아코디언): 구획 머리줄을 위아래로 쌓고, 누른 구획만 그 자리에서 펼친다(한 번에 하나). 펼친 구획을 다시 누르면 접힌다.
  //   안쪽 접힌 항목(▸)으로 들어가면 펼친 구획 안에 뒤로 버튼과 경로가 나온다
  // 2026-11-30 R282: 다시 그린 뒤 초점이 있던 머리 단추, 항목에 초점을 다시 둠. 이름이 같은 항목은 순번으로 구분. 다른 창을 쓰는 중이면 메뉴로 돌아올 때 되돌림
  //   하위 항목으로 들어가면 뒤로 단추, 뒤로 가면 들어갔던 항목에 초점. 그 항목이 접힌 구획 안이면 구획 머리, 없어졌으면 뒤로 단추나 대분류 머리
  let want = null; let last = null;
  const sameKey = k => Array.from($('acc').querySelectorAll('button')).filter(b => b.dataset.fk === k);
  function refocus() {
    if (!want || !document.hasFocus()) return;
    const w = want; want = null; const ae = document.activeElement; if (ae && ae !== document.body) return;
    const hit = w.dir != null ? Array.from($('acc').querySelectorAll('button')).filter(x => x.dataset.dir === w.dir) : sameKey(w.k);
    const b = hit[w.i] || hit[0] || (w.nav ? sameKey('back')[0] || sameKey('h\u0001' + cur.tab)[0] : null);
    for (let s = b, t = b; t; s = s.parentElement && s.parentElement.closest('.sec.fold'), t = s && s.querySelector('.sh')) { t.focus({ preventScroll: !w.nav }); if (document.activeElement === t) break; }
  }
  window.addEventListener('focus', refocus);
  function draw() {
    const m = cur; const acc = $('acc'); const key = m.tab + '\u0001' + m.stack.join('\u0001'); const same = key === lastKey; const top = acc.scrollTop; lastKey = key;
    const ae = document.activeElement; if (ae && ae !== acc && acc.contains(ae)) { const k = ae.dataset.fk || ''; want = k ? { k, i: sameKey(k).indexOf(ae) } : null;
      if (last && last.tab === m.tab && m.stack.length > last.stack.length) want = { k: 'back', i: 0, nav: true };
      else if (last && last.tab === m.tab && m.stack.length < last.stack.length) want = { dir: last.stack[m.stack.length], i: 0, nav: true };
    } else if (ae && ae !== document.body) want = null;
    last = { tab: m.tab, stack: m.stack };
    acc.textContent = '';
    if (m.noRoot) { $('sw').hidden = true; const d = el('div', 'msg', S.noroot); const b = el('button', '', S.settings); b.onclick = () => vscode.postMessage({ type: 'settings' }); d.appendChild(el('br')); d.appendChild(b); acc.appendChild(d); return; }
    $('sw').hidden = false; let onItem = null;
    for (const s of m.sections) {
      const on = s.key === m.tab && !st.closed;
      const item = el('section', 'ai glass' + (on ? ' on' : '')); const h = el('button', 'ah'); h.dataset.fk = 'h\u0001' + s.key; h.setAttribute('aria-expanded', on ? 'true' : 'false');
      const ic = el('span', 'aic'); ic.appendChild(svg(s.icon)); h.appendChild(ic);
      h.appendChild(el('span', 'at', s.title)); if (s.count) h.appendChild(el('span', 'ac', s.count));
      const cv = el('span', 'acv'); cv.appendChild(svg('chevron')); h.appendChild(cv);
      h.title = s.title + (s.count ? ' · ' + s.count : '');
      h.onclick = () => { if (on) { st.closed = true; save(); draw(); } else { st = { tab: s.key, stack: [], fold: st.fold || {}, closed: false }; save(); $('q').value = ''; ask(); } };
      item.appendChild(h);
      if (on) {
        onItem = item; const ap = el('div', 'ap');
        if (m.stack.length) {
          const hd = el('div', 'glass'); hd.id = 'hd'; const back = el('button', 'ib'); back.id = 'back'; back.dataset.fk = 'back'; back.appendChild(svg('back')); back.title = S.back; back.setAttribute('aria-label', S.back);
          back.onclick = () => { st.stack = st.stack.slice(0, -1); $('q').value = ''; ask(); };
          const ht = el('div', 'ht'); const cr = el('div', '', m.crumbs.slice(0, -1).join(' › ')); cr.id = 'crumb'; const t = el('h1', '', m.crumbs[m.crumbs.length - 1]); t.id = 'title'; ht.appendChild(cr); ht.appendChild(t);
          hd.appendChild(back); hd.appendChild(ht); ap.appendChild(hd);
        }
        const main = el('div'); main.id = 'main'; ap.appendChild(main);
        if (!m.nodes.length) main.appendChild(el('div', 'msg', S.empty)); else render(m.nodes, main, key);
        item.appendChild(ap);
      }
      acc.appendChild(item);
    }
    filter();
    if (same || !onItem) acc.scrollTop = top; else { acc.scrollTop = 0; acc.scrollTop = Math.max(0, Math.round(onItem.getBoundingClientRect().top - acc.getBoundingClientRect().top)); } // 새로 펼친 구획의 머리줄을 맨 위로(offsetTop 은 검색창 높이가 섞여 첫 행이 가려졌다)
    refocus();
  }
  ask();
}

module.exports = { MenuViewProvider, ICONS, EMOJI, CODICON };
