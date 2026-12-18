// 2026-11-27 사용자 지시('사람이 진행한 데스크톱 작업과 VS Code 에서 보완한 것 모두 VMO 가 자발적으로 도출해서 보완할 수 있도록'):
//   VMO 자가진단 S16 의 세션 작업 이어받기.
//   ① 작업 영역 목록(tools/Harness/rules/vmo_work_areas.csv)에서 VMO 가 맡은 영역(status covered · scan_cmd)의 탐지기를 돌려 묶음을 점검 항목(S16|A|<영역>|…)으로 올리고,
//      새로 생기거나 늘어난 묶음을 그 영역 진단 지시(hint 파일)로 Claude 진단(읽기 전용) → 개선안(자가진단 SELF · 자동 반영 대상).
//   ② 사람 세션 기록(~/.claude/projects/c--Projects-NSCM*/*.jsonl, entrypoint claude-desktop · claude-vscode)을 tools/Harness/verify/session_work_scan.py 로 모아
//      VMO 가 맡지 않은 영역의 반복 작업(W)과 맡은 영역인데 사람이 계속 고친 곳(G)을 점검 항목(S16|W|…)으로 올리고,
//      이어받기 진단 → 그 영역 탐지기·진단 지시·목록 행을 만드는 개선안(다음부터 ①이 맡음) · 사람 판단 영역 표시 · 세션이 남긴 미완료 이어 하기.
//   새 영역을 맡기는 데 이 파일을 고칠 필요가 없다(목록 행 + 탐지기 + 진단 지시만).
//   설정 harness.json orch: sessionWorkEnabled(기본 켬) · sessionWorkDays(7) · sessionWorkDiagGapHours(6) · workAreaDiagGapHours(6) · lockfactsScanEnabled(LOCKFACTS 영역 끄기)
//   호출: orch-checkerscan.js check()·maybeDiagnose() (S16 점검 · 작업 종료 뒤 orch-afterwork.js)
'use strict';
const fs = require('fs'); const path = require('path'); const { spawn } = require('./proc-registry').cp('orch-sessionwork');
let errlog = { note() { } }; try { errlog = require('./orch-errlog'); } catch { /* 없음 */ }
let getPaths = null;
const P = () => getPaths();
const two = n => String(n).padStart(2, '0');
const nowLocal = (ms) => { const d = ms ? new Date(ms) : new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); require('./fs-retry').writeFileSyncRetry(f + '.t', JSON.stringify(v, null, 1), 'utf8'); require('./fs-retry').renameSyncRetry(f + '.t', f); } catch (e) { errlog.note('orch-sessionwork', 'writeJson', e); } };
const selfDir = () => path.join(P().vibeDir, 'orch', 'selfcheck');
// 개선안 20261217230708_SELF: 하네스 폴더 = paths().harnessDir, 규칙 폴더 = paths().rulesDir(없으면 harness.json 위치 기준)
const harnessDirOf = () => { const p = P(); return (p && p.harnessDir) || path.dirname(require('./vibe-ctx').harnessFileOf(p)); };
const rulesDirOf = () => { const p = P(); return (p && p.rulesDir) || path.join(harnessDirOf(), 'rules'); };
const SW_SCRIPT = () => path.join(harnessDirOf(), 'verify', 'session_work_scan.py');
const AREAS = () => path.join(rulesDirOf(), 'vmo_work_areas.csv');
const swOut = () => path.join(selfDir(), 'session_work.json');
const swMeta = () => path.join(selfDir(), 'session_work_diag.json');
const areaOut = a => path.join(selfDir(), `work_${a}.json`);
const areaMeta = a => path.join(selfDir(), `work_${a}_diag.json`);
const rel = f => path.relative(P().root, f).replace(/\\/g, '/');
const DEF = { sessionWorkEnabled: true, sessionWorkDays: 7, sessionWorkDiagGapHours: 6, workAreaDiagGapHours: 6 };

function init(o) { getPaths = o.paths; }
function ready() { return !!getPaths; }
function cfg(extra) { const h = require('./vibe-ctx').readHarnessOf(P()); return Object.assign({}, DEF, (h && h.orch) || {}, extra || {}); }

/** 따옴표를 아는 작은 CSV 읽기 → [{열: 값}] */
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  const s = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += ch;
  }
  if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  const head = rows.shift() || [];
  return rows.filter(r => r.some(x => x)).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])));
}
// 개선안 20261205162004_SELF(플랜 3.8.3): kinds 열 = 그 프로젝트 종류에서만 켬(빈칸 = 모든 종류, 여러 종류는 공백으로 나눔). 종류 = 맥락 project.kind, 없으면 conversion
const kindOf = () => { try { const p = P(); return (p && p.project && p.project.kind) || 'conversion'; } catch { return 'conversion'; } };
const kindOk = (a, kind) => { const ks = String(a.kinds || '').split(/[\s;|]+/).filter(Boolean); return !ks.length || ks.includes(kind); };
function areas(kind) { try { const k = kind || kindOf(); return parseCsv(fs.readFileSync(AREAS(), 'utf8')).filter(a => kindOk(a, k)); } catch { return []; } }
function areaOn(a, c) { if (a.status !== 'covered' || !a.scan_cmd) return false; if (a.area === 'LOCKFACTS' && c.lockfactsScanEnabled === false) return false; return c[`work_${a.area}_enabled`] !== false; }

function runPy(script, args, timeoutSec) {
  return new Promise(resolve => {
    let out = ''; let done = false;
    const fin = code => { if (done) return; done = true; clearTimeout(t); resolve({ code, out }); };
    let ch; try { ch = spawn('python', [path.resolve(P().root, script), ...args], { cwd: P().root, windowsHide: true }); } catch (e) { resolve({ code: -1, out: String(e.message || e) }); return; }
    ch.stdout.on('data', d => { out += d; }); ch.stderr.on('data', d => { out += d; });
    ch.on('error', e => { out += String(e.message || e); fin(-1); }); ch.on('close', c => fin(c));
    const t = setTimeout(() => { try { ch.kill(); } catch { } fin(-2); }, (timeoutSec || 600) * 1000);
  });
}

const areaKey = (a, c) => `S16|A|${a}|${String(c.key || '').slice(0, 64)}`;
const workKey = c => `S16|W|${c.key}`;
function areaItems(a, j) { return (j && j.clusters || []).map(c => ({ level: 'warn', key: areaKey(a.area, c), rows: c.count, what: `${a.name} ${c.kind || ''} ${String(c.what || '').slice(0, 90)} ${c.count}건/${(c.screens || []).length}화면`, detail: (c.refs || []).slice(0, 4).join(', ') })); }
function workItems(j) { return (j && j.clusters || []).map(c => ({ level: 'warn', key: workKey(c), rows: c.count, lastEdit: c.last_edit || '', what: `세션 작업 ${c.kind === 'W' ? '이어받기' : '놓친 것 점검'} ${String(c.what || '').slice(0, 110)}`, detail: (c.refs || []).slice(0, 4).join(', ') })); }

/** 점검 → { items, info } (orch-checkerscan.check 가 S16 항목에 더함) */
async function check() {
  if (!getPaths) return { items: [], info: { skip: '초기화 전' } };
  const c = cfg(); const items = []; const info = { areas: {} };
  // 세션 작업 먼저(보완 대상 발굴 DISCOVER 의 D7 이 이 결과를 읽음)
  if (c.sessionWorkEnabled !== false) {
    const r = await runPy(SW_SCRIPT(), ['--if-changed', '--out', swOut(), '--days', String(c.sessionWorkDays || 7)], 900);
    const j = r.code === 0 ? readJson(swOut(), null) : null;
    if (j) { items.push(...workItems(j)); info.sessionWork = { at: j.at, sessions: j.sessions_human, areas: (j.areas || []).length, totals: j.totals }; }
    else info.sessionWork = { skip: `session_work_scan.py exit ${r.code} · ${String(r.out).slice(-160)}` };
  }
  for (const a of areas()) {
    if (!areaOn(a, c)) continue;
    const r = await runPy(a.scan_cmd, ['--if-changed', '--out', areaOut(a.area)], 600);
    const j = r.code === 0 ? readJson(areaOut(a.area), null) : null;
    // VMO 20261129170151_SELF: 탐지기는 전체 묶음을 냄. S16 표시는 앞 20개, 진단(diagArea)은 전체에서 새 묶음을 고름
    if (j) { items.push(...areaItems(a, j).slice(0, 20)); info.areas[a.area] = { at: j.at, totals: j.totals, clusters: j.cluster_count, ignored: Object.values(j.ignored || {}).reduce((x, y) => x + y, 0) }; }
    else info.areas[a.area] = { skip: `${a.scan_cmd} exit ${r.code} · ${String(r.out).slice(-160)}` };
  }
  return { items, info };
}

const LEFT_MAX = 3; // 같은 묶음을 남은 원인으로 다시 올리는 횟수 상한(넘으면 seen 에 기록, 건수가 늘면 다시 진단)
const newItems = (items, seen) => items.filter(it => !seen[it.key] || (it.rows || 0) > (seen[it.key].rows || 0));
// VMO 20261129043433_SELF: 세션 작업 항목은 진단(seen.at) 뒤 새 편집(lastEdit)이 있으면 다시 진단(7일 범위가 움직여 횟수가 줄어도 오름). 시각이 없으면 횟수 비교
const newWork = (items, seen) => items.filter(it => { const s = seen[it.key]; return s && s.at && it.lastEdit ? it.lastEdit > s.at : newItems([it], seen).length > 0; });
const HEAD = [
  '.claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 파일을 고치지 않는다(읽기만). 결과는 개선안으로만 낸다.',
  "VMO 목적(2026-11-26 사용자 지시): VM 의 파싱 → 분석 → 개발 → 보완 → 시험 → CheckList 가 제대로 돌도록 필요한 것을 스스로 찾아 보완한다. 2026-11-27 사용자 지시: '사람이 진행한 테스크톱에서의 작업과 VSCODE 에서 보완한 것 모두 VMO 가 자발적으로 도출해서 보완할 수 있도록'.",
];
const TAIL = [
  '- 개선안마다 근거(입력 항목 key, 파일:줄, 세션 id 앞 8자와 요청 인용, T번호)를 적는다. 확인하지 못한 것은 올리지 않고 summary 에 적는다. 최대 3건.',
  '- 대상 아님: 실행 hook·.claude/settings·작업 모드·DB 객체 적용·AS-IS 원문({ASIS})·원장과 CheckList 결과물 직접 수정·DB MODE 의 {FEBE}. 계정·비밀값은 옮기지 않는다.',
  '- targets 는 저장소 기준 경로. impact = fix(결함 수정·기능 추가) 또는 core(판정 기준 자체를 바꿈).',
  "- 3건에 들지 못해 올리지 못한 원인의 입력 항목 key 는 remaining 배열에 입력의 key 그대로 적는다(summary 에 '남은 원인'을 적었어도 적는다). 다음 진단 입력에 다시 오른다. 올릴 것이 없는 항목과 미확인 항목은 넣지 않는다. 남은 것이 없으면 빈 배열.",
  `- ${require('./orch-proptarget').FIELDS_RULE}`,
  '- 결과는 마지막에 JSON 블록 하나: {"summary": "…", "remaining": ["입력 항목 key"], "proposals": [{"key": "…", "title": "…", "evidence": "…", "targets": ["…"], "newFiles": [], "deletes": [], "before_after": "…", "verify": "…", "rollback": "…", "impact": "fix"}]}',
];
// 개선안 20261201162150_SELF: verify 작성 규칙을 결과 형식 줄 앞에 둠. TAIL 은 모듈을 읽을 때 만들어지므로 orch-improve 는 부를 때 불러 순환 참조를 피함
// 개선안 20261218022118_SELF: {ASIS}, {FEBE} = 선택한 프로젝트 경로(orch-selfcheck pathWords). 못 읽으면 NSCM 값
function tail() {
  const w = require('./orch-selfcheck').pathWords('·'); // 값을 못 읽으면 pathWords 가 NSCM 값
  const T = TAIL.map(s => s.replace('{ASIS}', w.asis).replace('{FEBE}', w.febe));
  return [...T.slice(0, -1), `- ${require('./orch-improve').VERIFY_RULE}`, T[T.length - 1]];
}
function areaPrompt(a, inRel) {
  let hint = ''; try { hint = fs.readFileSync(path.join(P().root, a.hint), 'utf8'); } catch { hint = `(진단 지시 파일 ${a.hint || '없음'} 을 읽지 못함 · 영역 이름과 탐지기 출력만으로 판단)`; }
  return [...HEAD, `이번 일은 VMO 작업 영역 ${a.area}(${a.name}) 진단이다. 입력 파일 ${inRel} 을 읽는다(items = 탐지기 ${a.scan_cmd} 의 새 묶음).`, '아래는 이 영역 진단 지시다.', hint, '공통 규칙', ...tail()].join('\n');
}
function workPrompt(inRel) {
  const H = rel(harnessDirOf()); // 개선안 20261218011815_SELF: 지시 문구 속 하네스 폴더 = 선택한 프로젝트 값
  return [...HEAD,
    `이번 일은 사람 세션 작업 이어받기 진단이다. 입력 파일 ${inRel} 을 읽는다. items = ${rel(SW_SCRIPT())} 가 최근 사람 세션(데스크톱·VS Code)에서 모은 작업 영역별 기록(세션 요청, 고친 파일과 횟수, 실행한 검증 명령, 결함 기록 T번호 행)이다. 영역 목록 = ${rel(AREAS())}.`,
    '필요하면 세션 기록 원문 ~/.claude/projects/c--Projects-NSCM/<세션 id>.jsonl 을 Grep 으로 더 본다(요청·고친 내용 확인용).',
    'kind W = VMO 가 맡지 않은 영역에서 사람이 반복해 보완한 작업. 셋 중 하나로 판정한다.',
    `  (가) 같은 방식으로 다시 찾을 수 있는 보완(결함 찾기 → 원인 확인 → 고침 → 검증 → 기록이 반복됨) → VMO 가 맡도록 세 가지를 한 개선안으로: ① 탐지기 ${H}/verify/<영역 소문자>_scan.py (계약: --if-changed --out <json> · --selftest · 출력 {at, totals, clusters:[{key, kind, what, count, screens, refs, samples}], cluster_count, ignored, fingerprint} · 읽기만) ② 진단 지시 ${H}/prompts/vmo_work_<영역 소문자>.md (입력, 할 일, 고칠 때 조건, verify 순서, 기록. 예시 ${H}/prompts/vmo_work_lockfacts.md, 참고 탐지기 ${H}/verify/lockfacts_scan.py) ③ 영역 목록의 그 행 status=covered, detector, scan_cmd, hint. VM 코드(tools/VibeManager)는 고칠 필요 없다(orch-sessionwork.js 가 목록을 읽어 돈다). 탐지기는 세션이 고친 결함(T번호 행·고친 파일)을 다시 찾아내는지로 검증한다.`,
    '  (나) 세션마다 사람 판단이 필요한 일(화면별 업무 판단·사용자 결정·승인 대상) → 영역 목록의 그 행 status=human, note 에 근거(세션 요청 인용).',
    '  (다) 세션이 남긴 미완료(기록의 남은 것·미확인·다음 단계)가 있고 VMO 가 할 수 있으면 그 일을 이어 하는 개선안.',
    'kind G = VMO 가 맡은 영역인데 사람이 계속 고친 곳. 맡은 점검 결과(.vibe/orch/selfcheck/work_<영역>.json, S16 원장 판정 결함은 checker_scan.json, VM 자가진단은 .vibe/orch/selfcheck 결과)가 세션이 고친 결함을 잡았는지 세션 기록(T번호 행·고친 파일)과 대조한다. 못 잡은 유형이면 탐지기·진단 지시를 보완하는 개선안. 잡고 있었으면 summary 에만 적는다.',
    `verify 에 넣을 것: 새로 만들거나 고친 탐지기 '--selftest ALL PASS' · 탐지기 실행 결과 JSON 생성 · 'python ${rel(SW_SCRIPT())}' 에서 그 영역이 W 에서 빠짐(covered 또는 human) · 'python ${H}/verify/engine_selfcheck.py PASS'.`,
    '공통 규칙', ...tail()].join('\n');
}

async function diagRun(o, meta, metaF, fresh, inF, input, prompt, label, lockKey) {
  const agent = o.agent; const imp = o.imp;
  writeJson(inF, input);
  const r = await agent.withLock(lockKey, async () => agent.runClaude(prompt, { label, permissionMode: 'default', allowedTools: ['Read', 'Glob', 'Grep'] }));
  if (r && r.busy) return { busy: true };
  meta.lastMs = Date.now(); meta.lastAt = nowLocal();
  const out = agent.lastJsonBlock ? agent.lastJsonBlock(r && r.text) : null;
  let added = 0, dups = 0;
  if (out && Array.isArray(out.proposals)) {
    for (const p of out.proposals.slice(0, 3)) {
      if (!p || !p.title || !p.evidence) continue;
      const a = imp.add(Object.assign({}, p, { selfKey: p.key || '', check: 'S16' }), 'self'); if (a.id) added++; else dups++;
    }
  }
  // VMO 20261130205030_SELF: 결과 remaining 에 있는 묶음은 seen 에 넣지 않아 다음 진단에 다시 오름(묶음마다 LEFT_MAX 번까지). 입력 key 는 탐지기 key(영역) 또는 S16 key(세션 작업)
  // VMO 20261201062850_SELF: 결과 JSON 이 없으면(out null) 입력 묶음 전부를 remaining 과 같게 남김(LEFT_MAX 상한 뒤 seen)
  const remain = new Set((out && Array.isArray(out.remaining) ? out.remaining : []).map(k => String(k).trim()));
  meta.seen = meta.seen || {}; meta.left = meta.left || {}; meta.remaining = [];
  fresh.forEach((it, i) => {
    const inKey = String(((input.items || [])[i] || {}).key || ''); const n = meta.left[it.key] || 0;
    if ((!out || remain.has(it.key) || remain.has(inKey)) && n < LEFT_MAX) { meta.left[it.key] = n + 1; meta.remaining.push(it.key); return; }
    meta.seen[it.key] = { rows: it.rows, at: meta.lastAt }; delete meta.left[it.key];
  });
  meta.lastResult = out ? `개선안 ${added}건${dups ? `, 중복 ${dups}건` : ''}` : `결과 JSON 없음(exit ${r && r.code})`; meta.summary = String((out && out.summary) || '').slice(0, 600);
  writeJson(metaF, meta);
  if (added && o.notify) { try { o.notify(`VMO ${label}: 개선안 ${added}건(자동 반영 대상)`); } catch { } }
  return { ok: !!out, added, dups };
}

/** 맡은 영역 1개 진단(새로 생기거나 늘어난 묶음 8개까지) */
async function diagArea(a, o) {
  const c = cfg(o.cfg); const meta = readJson(areaMeta(a.area), { seen: {} }); const gap = (Number(c.workAreaDiagGapHours) || 6) * 3600000;
  if (meta.lastMs && Date.now() - meta.lastMs < gap) return { skipped: true, why: '진단 간격 전' };
  const j = readJson(areaOut(a.area), null); if (!j) return { skipped: true, why: `${rel(areaOut(a.area))} 없음` };
  const fresh = newItems(areaItems(a, j), meta.seen || {}).slice(0, 8);
  if (!fresh.length) return { skipped: true, why: '새 항목 없음' };
  const inF = path.join(selfDir(), `work_${a.area}_diag_in.json`);
  const input = { at: nowLocal(), area: a, scanAt: j.at, totals: j.totals, ignored: j.ignored, items: fresh.map(it => Object.assign({ key: it.key, what: it.what }, (j.clusters || []).find(cl => areaKey(a.area, cl) === it.key) || {})) };
  return diagRun(o, meta, areaMeta(a.area), fresh, inF, input, areaPrompt(a, rel(inF)), `작업 영역 ${a.area} 진단(S16)`, `workarea_${a.area}`);
}

/** 사람 세션 작업 이어받기 진단(새로 생기거나 늘어난 영역 2개까지 · 편집 많은 순) */
async function diagWork(o) {
  const c = cfg(o.cfg); if (c.sessionWorkEnabled === false) return { skipped: true, why: '꺼짐' };
  const meta = readJson(swMeta(), { seen: {} }); const gap = (Number(c.sessionWorkDiagGapHours) || 6) * 3600000;
  if (meta.lastMs && Date.now() - meta.lastMs < gap) return { skipped: true, why: '진단 간격 전' };
  const j = readJson(swOut(), null); if (!j) return { skipped: true, why: 'session_work.json 없음' };
  // 한 번에 이어받기(W) 1개 + 놓친 것 점검(G) 1개 · 각각 편집 많은 순(편집이 많은 VM 영역 G 가 W 를 밀어내지 않게)
  const fr = newWork(workItems(j), meta.seen || {}).sort((x, y) => (y.rows || 0) - (x.rows || 0));
  const fresh = [fr.find(x => x.key.startsWith('S16|W|W|')), fr.find(x => x.key.startsWith('S16|W|G|'))].filter(Boolean);
  if (!fresh.length) return { skipped: true, why: '새 항목 없음' };
  const reg = areas();
  const inF = path.join(selfDir(), 'session_work_diag_in.json');
  const input = { at: nowLocal(), scanAt: j.at, days: j.days, sessions: j.sessions_human, items: fresh.map(it => { const cl = (j.clusters || []).find(x => workKey(x) === it.key) || {}; const ar = (j.areas || []).find(x => x.area === cl.area) || {}; return { key: it.key, kind: cl.kind, what: it.what, area: ar, registry: reg.find(x => x.area === cl.area) || null }; }) };
  return diagRun(o, meta, swMeta(), fresh, inF, input, workPrompt(rel(inF)), '세션 작업 이어받기 진단(S16)', 'sessionwork');
}

/** S16 진단에 붙는 부분 = 맡은 영역 전부 + 세션 작업 이어받기. 반환 { added, dups, areas, work } */
async function maybeDiagnose(o) {
  o = o || {}; if (!getPaths || !o.agent || !o.imp) return { skipped: true, why: '모듈 없음' };
  const c = cfg(o.cfg); const res = { areas: {}, added: 0, dups: 0 };
  for (const a of areas()) {
    if (!areaOn(a, c)) continue;
    try { const d = await diagArea(a, o); res.areas[a.area] = d; res.added += d.added || 0; res.dups += d.dups || 0; } catch (e) { errlog.note('orch-sessionwork', `diagArea ${a.area}`, e); res.areas[a.area] = { error: e.message }; }
  }
  try { const d = await diagWork(o); res.work = d; res.added += d.added || 0; res.dups += d.dups || 0; } catch (e) { errlog.note('orch-sessionwork', 'diagWork', e); res.work = { error: e.message }; }
  return res;
}

module.exports = { init, ready, check, maybeDiagnose, diagArea, diagWork, areas, kindOk, parseCsv, areaPrompt, workPrompt, areaItems, workItems, newItems, newWork };
