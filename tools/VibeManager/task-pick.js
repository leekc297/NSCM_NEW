// VMA 작업 고르기(2026-12-04 사용자 지시 '지난 Claude Code 프롬프트 목록을 취합해서 직접 입력하지 않아도 작업을 선택.
//   자주 했던 작업은 답을 얻기까지의 과정을 기억해서 바로 답을 낼 수 있도록')
//   목록 = .vibe/prompt_catalog/catalog.json (scripts/prompt_catalog.py 가 만듦 · 대분류 → 중분류 → 상세)
//   고른 작업 = 지난 프롬프트 글 + 지난 과정(실행 횟수, 걸린 시간 중간값, 자주 쓴 단계)을 입력 칸에 채움. 보내기는 사용자가 함
//   2026-12-04 02:11 '단순작업, 반복 거의 없던 작업 제거' → 같은 날 02:3x 사용자 지시 '단순작업과 반복이 거의 없던 작업도 빼지 말고 보이도록'
//     지금 = 빼지 않음(대분류 진행·회신, 미분류 포함 전부). 중분류 안에서 화면ID, 숫자를 가린 글이 비슷한 것(글자 2자 묶음 겹침 0.4 이상)만 한 작업으로 묶음
//     정렬 = 보낸 날 수, 횟수 많은 것 먼저. 단순작업(isSimple)은 지우지 않고 설명에 '단순' 표시
//   2026-12-04 '클로드 계정에서 사용했던 목록': 출처 = 이 PC Claude Code 전 프로젝트 + claude.ai 내보내기 파일. NSCM 밖 출처는 설명에 출처 이름
//   vscode 를 쓰지 않는 순수 함수만 둠(시험 test/t_task_pick.js). POPUP 은 workbench.js tpOpen, 자료는 case 'pickTask'
const fs = require('fs');
const path = require('path');

const REBUILD = '↻ 목록 다시 취합';
const SIMPLE_CAT1 = new Set(['진행·회신', '미분류']);
const MIN_DAYS = 1; // 02:3x 지시로 2 → 1(빼지 않음)
const SIM = 0.4;
const MIN_LEN = 12;

function catalogPath(root) { return path.join(root, '.vibe', 'prompt_catalog', 'catalog.json'); }

function load(root) {
  try { const c = JSON.parse(fs.readFileSync(catalogPath(root), 'utf8')); return c && Array.isArray(c.tree) ? c : null; } catch { return null; }
}

function day(s) { const m = /^\d{4}-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? `${m[1]}-${m[2]}` : ''; }

function secText(s) { if (!(s > 0)) return ''; return s < 60 ? `${Math.round(s)}초` : `${Math.round(s / 60)}분`; }

function oneLine(s, n) { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; }

// 비교용 글: 붙여 넣은 자료 뒤는 버리고 화면ID, 숫자를 가림
function normText(s) {
  return String(s || '').replace(/<pasted_content[\s\S]*$/i, '').replace(/\b[A-Z]{2,4}\d{3,4}[A-Z]?\b/g, '#ID').replace(/\d+/g, '0').replace(/\s+/g, ' ').trim().slice(0, 160);
}

// 단순작업(상세 1건 단위): 짧은 글, 붙여 넣은 결과 자료 회신, 실행 룰 머리말
function isSimple(d) {
  const raw = String((d && d.text) || ''); const k = normText(raw);
  if (/<pasted_content/i.test(raw)) return true;
  if (/={5,}|-{6,}|>>Query Run/.test(raw)) return true;
  if (k.length < MIN_LEN) return true;
  if (/^(답변, 진행 보고|\[작업 모드)/.test(k)) return true;
  if (/^(R0 )?(실행 )?결과/.test(k) || /파일\s*입니다\.?$/.test(k) || /결과\s*(를\s*)?(회신|첨부|보냅|보내)|회신\s*(합|드립)니다/.test(k)) return true;
  return false;
}

function bigrams(s) { const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; }
function jac(a, b) { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); }

// 중분류 안 상세를 비슷한 글끼리 묶은 작업 목록(빼는 것 없음). 대표 = 묶음에서 가장 최근 글
function groupsOf(sub) {
  const xs = ((sub && sub.details) || []).map(d => { const k = normText(d.text); return { d, b: bigrams(k) }; });
  const gs = [];
  for (const x of xs) {
    let best = null, bv = 0;
    for (const g of gs) { const v = jac(x.b, g[0].b); if (v > bv) { bv = v; best = g; } }
    if (best && bv >= SIM) best.push(x); else gs.push([x]);
  }
  const out = [];
  for (const g of gs) {
    const ds = g.map(x => x.d); const n = ds.reduce((a, d) => a + (d.n || 1), 0);
    const days = new Set(); for (const d of ds) for (const x of d.days || []) days.add(x);
    if (days.size < MIN_DAYS) continue;
    const rep = ds.slice().sort((a, b) => String(b.last || '').localeCompare(String(a.last || '')))[0];
    const rec = ds.filter(d => d.recipe).sort((a, b) => (b.recipe.runs || 0) - (a.recipe.runs || 0))[0];
    const screens = []; for (const d of ds) for (const s of d.screens || []) if (!screens.includes(s)) screens.push(s);
    const projs = []; for (const d of ds) for (const q of d.projs || []) if (!projs.includes(q)) projs.push(q);
    out.push({ detail: rep.detail || rep.text, text: rep.text, last: rep.last, n, days: days.size, kinds: ds.length, screens: rep.screens || [], allScreens: screens, projs, simple: isSimple(rep), recipe: (rec && rec.recipe) || null });
  }
  return out.sort((a, b) => b.days - a.days || b.n - a.n || String(b.last || '').localeCompare(String(a.last || '')));
}

// 고르기 목록 대분류, 중분류(작업이 1개 이상). 빼는 대분류 없음(SIMPLE_CAT1 은 '단순' 표시 판단에만 남김)
function pickTree(cat) {
  const out = [];
  for (const t of (cat && cat.tree) || []) {
    const subs = (t.subs || []).map(s => Object.assign({}, s, { groups: groupsOf(s) })).filter(s => s.groups.length);
    if (subs.length) out.push({ cat1: t.cat1, subs, n: subs.reduce((a, s) => a + s.groups.length, 0) });
  }
  return out;
}

// 1단계 = 대분류. 맨 위에 목록 다시 취합
function level1(cat) {
  const out = [{ label: REBUILD, description: cat && cat.at ? `취합 ${String(cat.at).slice(0, 16).replace('T', ' ')}` : '목록 없음', rebuild: true }];
  for (const t of pickTree(cat)) {
    out.push({ label: t.cat1, description: `작업 ${t.n}개`, detail: t.subs.map(s => `${s.cat2} ${s.groups.length}`).join(', '), node: t });
  }
  return out;
}

// 2단계 = 중분류
function level2(node) {
  return ((node && node.subs) || []).filter(s => s.groups && s.groups.length).map(s => ({
    label: s.cat2,
    description: [`작업 ${s.groups.length}개`, s.medianSec ? `중간 ${secText(s.medianSec)}` : ''].filter(Boolean).join(' · '),
    detail: (s.screens || []).slice(0, 5).map(x => `${x[0]} ${x[1]}`).join(', '),
    node: s,
  }));
}

// 3단계 = 반복한 작업(비슷한 글 묶음). 많이 한 것, 최근 것 먼저
function level3(sub) {
  return ((sub && sub.groups) || []).map(g => ({
    label: oneLine(g.detail || g.text, 90),
    description: [`${g.n}회 · ${g.days}일`, day(g.last), (g.projs || []).filter(q => q !== 'NSCM').join(', '), g.simple ? '단순' : '', g.allScreens.length > 1 ? `화면 ${g.allScreens.length}개` : '', g.recipe && g.recipe.medianSec ? `중간 ${secText(g.recipe.medianSec)}` : ''].filter(Boolean).join(' · '),
    detail: oneLine(g.text, 160),
    node: g,
  }));
}

// 입력 칸에 채울 글 = 지난 프롬프트 + 지난 과정. 과정 단계는 작업 것이 없으면 중분류 공통 단계
//   글에 화면ID 가 없고 대표 글 화면이 있으면 앞에 화면ID(VMU 창에서 화면을 고른 채 보낸 글). 화면 1개면 단계의 'SCP#' 자리도 그 화면ID
function prefillText(sub, d) {
  const scr = ((d && d.screens) || []).filter(Boolean);
  let text = String((d && d.text) || '').trim();
  if (scr.length && !scr.some(s => text.includes(s))) text = `${scr.join(', ')} ${text}`;
  const r = d && d.recipe;
  const one = scr.length === 1 ? /^([A-Z]+)\d+/.exec(scr[0]) : null;
  const steps = ((r && r.steps && r.steps.length ? r.steps : (sub && sub.common)) || []).slice(0, 5).map(s => s.step).filter(Boolean)
    .map(s => one ? s.split(one[1] + '#').join(scr[0]) : s);
  const bits = [];
  if (r && r.runs) bits.push(`지난 ${r.runs}회`);
  if (r && r.medianSec) bits.push(`걸린 시간 중간값 ${secText(r.medianSec)}`);
  if (steps.length) bits.push(`자주 쓴 단계: ${steps.join(', ')}`);
  return bits.length ? `${text}\n\n[지난 과정 참고: ${bits.join(' · ')}]` : text;
}

// 2026-12-04 사용자 지시 '작업 고르기 선택 시 하단 POPUP 으로 대분류, 이후 중분류, 상세 목록까지. 상단에서 고르는 것은 어려움'
//   웹뷰 POPUP 에 넘길 3단계 자료. 상세마다 입력 칸에 채울 글(text)을 미리 만들어 둠
// 2026-12-04 사용자 지시 '작업 고르기 중 UI 전용에 대해서 VMU 에서 사용': ui = 화면 작업(대분류 화면 검증, DB·화면 보완, 이관·검증 쿼리, 또는 VM 도구, VMO 밖 대분류에서 글에 화면 ID 있음)
//   scr = 대표 글 화면 ID(VMU 가 지금 화면 ID 로 바꿀 때 씀)
const UI_CAT1 = new Set(['화면 검증', 'DB·화면 보완', '이관·검증 쿼리']);
const VM_CAT1 = new Set(['VM 도구', 'VMO·BATCH JOB']);
// 2026-12-04 사용자 지시 '작업 고르기 대분류 맨 아래 TimeLine, 전체 목록 시간순, 수행 일자 시간 표기': at = 대표 글 마지막 수행 시각(한국 시각 YYYY-MM-DD HH:MM)
function kst(s) { const t = Date.parse(String(s || '')); if (!isFinite(t)) return ''; return new Date(t + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' '); }
function isUi(cat1, g) { return UI_CAT1.has(cat1) || (!VM_CAT1.has(cat1) && !!(g && g.allScreens && g.allScreens.length)); }
function pickData(cat) {
  return pickTree(cat).map(t => ({
    cat1: t.cat1, n: t.n,
    subs: t.subs.map(s => ({ cat2: s.cat2, n: s.groups.length,
      items: level3(s).map(x => ({ label: x.label, desc: x.description, full: oneLine(x.node.text, 600), text: prefillText(s, x.node), ui: isUi(t.cat1, x.node), scr: (x.node.screens || []).slice(0, 3), at: kst(x.node.last) })) })),
  }));
}

// POPUP 머리 = 모은 범위(이 PC Claude Code 글 수, claude.ai 내보내기 글 수 또는 '내보내기 파일 없음')
function srcText(cat) {
  const sc = (cat && cat.sources) || {}; const cc = sc.claudeCode || {}; const ai = sc.claudeAi || [];
  const an = ai.reduce((a, x) => a + (x.prompts || 0), 0); const bad = ai.filter(x => x.error).length;
  const a = ai.length ? `claude.ai ${an}건${bad ? ` (읽기 실패 파일 ${bad}개)` : ''}` : 'claude.ai 내보내기 파일 없음';
  return cat ? `Claude Code ${cc.prompts != null ? cc.prompts : (cat.prompts || 0)}건 · ${a}` : '';
}

// 2026-12-04 사용자 '작업 고르기 클릭 시 목록 읽는 중에 시간이 많이 소요. 사전에 취합해서 JSON 파일로, 당일 프롬프트도 바로 바로 취합/분류'
//   pick.json = POPUP 이 그대로 쓰는 자료(at, src, tree). prompt_catalog.py 가 취합 끝에 이 파일을 만듦(node task-pick.js --build)
//   웹뷰가 이 파일을 직접 읽음(확장 프로세스가 다른 일로 멈춰도 열림). 당일 글은 확장 쪽 refresh 가 백그라운드로 다시 취합
function pickPath(root) { return path.join(root, '.vibe', 'prompt_catalog', 'pick.json'); }
// 2026-12-04 사용자 지시 '작업 고르기 첫 메뉴 = Routine work / 구분선 / History / Timeline. Routine work 에 자주 하는 업무 등록(BATCH JOB 속도개선, UI 속도개선)'
//   routine = routine_work.json(대분류 → 중분류 → 상세). 상세 모양은 pickData 상세와 같음(VMU 는 ui 인 것만 보임). 파일이 없거나 깨지면 빈 목록
const ROUTINE_FILE = path.join(__dirname, 'routine_work.json');
// arg = 파일 또는 프로젝트 루트 폴더. 루트면 저장소 tools/VibeManager/routine_work.json 을 먼저 읽음(설치 폴더에 복사하지 않아도 저장소에서 고친 정형업무가 보임), 없으면 이 파일 옆
function routineFile(arg) {
  if (!arg) return ROUTINE_FILE;
  try { if (fs.statSync(arg).isDirectory()) { const f = path.join(arg, 'tools', 'VibeManager', 'routine_work.json'); return fs.existsSync(f) ? f : ROUTINE_FILE; } } catch { }
  return arg;
}
function routine(file) {
  let j; try { j = JSON.parse(fs.readFileSync(routineFile(file), 'utf8').replace(/^﻿/, '')); } catch { return []; }
  return ((j && j.tree) || []).map(t => {
    const subs = (t.subs || []).map(s => {
      const items = (s.items || []).filter(x => x && x.text).map(x => Object.assign({ label: String(x.label || oneLine(x.text, 90)), desc: String(x.desc || '정형업무'), full: oneLine(x.text, 600), text: String(x.text).trim(), ui: !!x.ui, scr: [], at: '' },
        Array.isArray(x.fields) && x.fields.length ? { fields: x.fields.filter(f => f && f.key && f.type) } : {})); // fields = 누르면 입력 POPUP(웹뷰 tfOpen)
      return { cat2: String(s.cat2 || ''), n: items.length, items };
    }).filter(s => s.n);
    return { cat1: String(t.cat1 || ''), n: subs.reduce((a, s) => a + s.n, 0), subs };
  }).filter(t => t.n);
}
// 2026-12-04 사용자 지시 '값 입력, 선택은 VS Code 상단 입력 상자 대신 POPUP': 입력 POPUP 선택 목록(batch, screens, parts) = scripts/routine_options.py 가 만든 파일
//   fillText = 입력 값으로 글 만들기(웹뷰 tfText 와 같은 규칙: {key} 자리에 값, 값이 빈 칸이 있는 줄은 뺌, 여러 값은 쉼표로)
function optsPath(root) { return path.join(root, '.vibe', 'prompt_catalog', 'routine_options.json'); }
function readOpts(root) { try { const j = JSON.parse(fs.readFileSync(optsPath(root), 'utf8')); return j && Array.isArray(j.batch) ? j : null; } catch { return null; } }
function fillText(text, vals) {
  const v = k => { const x = vals && vals[k]; return Array.isArray(x) ? x.filter(Boolean).join(', ') : String(x == null ? '' : x).trim(); };
  return String(text || '').split('\n').filter(l => !/\{([^{}\s]+)\}/.test(l) || l.match(/\{([^{}\s]+)\}/g).every(m => v(m.slice(1, -1)))).map(l => l.replace(/\{([^{}\s]+)\}/g, (m, k) => v(k))).join('\n');
}
function pickJson(cat) {
  const at = cat && cat.at ? String(cat.at).slice(0, 16).replace('T', ' ') : '';
  return { type: 'pickData', at, err: cat ? '' : '목록이 없습니다. 다시 취합을 누르세요', src: srcText(cat), tree: pickData(cat), routine: routine() };
}
function build(root) {
  const cat = load(root); if (!cat) return null;
  const j = pickJson(cat); const f = pickPath(root); const tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(j), 'utf8'); fs.renameSync(tmp, f); // 웹뷰가 쓰는 중인 파일을 읽지 않게 바꿔치기
  return j;
}
function readPick(root) { try { const j = JSON.parse(fs.readFileSync(pickPath(root), 'utf8')); return j && Array.isArray(j.tree) ? j : null; } catch { return null; } }

module.exports = { optsPath, readOpts, fillText, routine, ROUTINE_FILE, kst,isUi, UI_CAT1, VM_CAT1, pickPath, pickJson, build, readPick, srcText, pickData, REBUILD, SIMPLE_CAT1, MIN_DAYS, SIM, MIN_LEN, catalogPath, load, level1, level2, level3, prefillText, pickTree, groupsOf, isSimple, normText, _t: { day, secText, oneLine } };

if (require.main === module && process.argv[2] === '--build') { // python prompt_catalog.py 가 취합 끝에 부름
  const t0 = Date.now(); const j = build(process.argv[3] || process.cwd());
  console.log(j ? `pick.json 작업 ${j.tree.reduce((a, c) => a + c.subs.reduce((b, s) => b + s.items.length, 0), 0)}개 ${Date.now() - t0}ms` : 'catalog.json 없음');
  process.exit(j ? 0 : 1);
}
