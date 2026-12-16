// orch-cofix.js: 대기 안에 함께 담긴 고침이 이미 소스에 있으면 그 대상 파일을 안에서 뺌(개선안 20261214230644_VISION)
//   사례 = 대기 안 33건이 't_orch_agent.js 실패 원인을 함께 고침' 항목으로 orch-improve.js 를 대상에 두었는데,
//   그 고침(orch-improve.js:218)은 20261212192641_INC 가 먼저 반영함. orch-improve.js 는 묶음에 1건만 들어가서 33건이 겹침으로 기다림
//   판정: before_after 를 (1)(2) 번호 항목으로 나눔. '이미 있으면 그대로' 표시가 before_after 어디든 있고, 항목의 '후 =' 뒤 구간 코드 줄이 그 항목이 가리키는 파일에 다 있으면 끝난 항목(20261216042258_SELF)
//   끝난 항목만 가리키는 파일 = 대상에서 뺌. 다른 항목이 같은 파일을 가리키면 그대로 둠. testsAdded 중 뺀 파일 때문에 더한 시험도 뺌
//   원래 대상 = targetsTrimmed, 사유 = history. 반영 중이거나 대기(pending)가 아닌 안은 건드리지 않음
'use strict';
const fs = require('fs'); const path = require('path');

const DONE_MARK = /이미 있으면 그대로|이미 있으면 두|같은 줄이 이미 있으면/;
const norm = s => String(s || '').replace(/\\/g, '/').replace(/^\.\//, '');
const ws = s => String(s || '').replace(/\s+/g, ' ').trim();
const base = f => norm(f).split('/').pop();

/** before_after 를 번호 항목으로 나눔. 번호가 없으면 [] */
function items(text) {
  const t = String(text || ''); const re = /(?:^|\s)\((\d{1,2})\)\s*/g; const at = []; let m;
  while ((m = re.exec(t))) at.push({ n: Number(m[1]), s: m.index, b: m.index + m[0].length });
  return at.map((a, i) => ({ n: a.n, text: t.slice(a.b, i + 1 < at.length ? at[i + 1].s : t.length).trim() }));
}

/** 항목 글에서 코드 줄 후보: 한글이 없는 구간 중 ';', '===', '=>' 가 있고 괄호 짝이 맞는 15자 이상 */
function codeLines(text) {
  const out = [];
  for (const raw of String(text || '').split(/[가-힣]+/)) {
    let c = raw.trim().replace(/[,.]+$/, '').trim(); if (c.length < 15 || !/;|===|=>/.test(c)) continue;
    const o = (c.match(/\(/g) || []).length; const z = (c.match(/\)/g) || []).length; if (o !== z) continue;
    out.push(c);
  }
  return out;
}

/** 항목 글에서 '후 =' 뒤 구간만 이어 붙임(다음 '전 =' 앞까지). 전, 후 표시가 없으면 글 전체. 전 구간만 있으면 '' (개선안 20261216042258_SELF) */
function afterPart(text) {
  const t = String(text || ''); const re = /(^|[^가-힣])(전|후)\s*[=:]/g; const at = []; let m;
  while ((m = re.exec(t))) at.push({ k: m[2], s: m.index + m[1].length, b: m.index + m[0].length });
  if (!at.length) return t;
  return at.map((a, i) => (a.k === '후' ? t.slice(a.b, i + 1 < at.length ? at[i + 1].s : t.length) : '')).join(' ').trim();
}

/** 항목이 가리키는 대상 파일(파일 이름이 글에 있음). 긴 이름부터 맞춰 't_orch_improve.js' 가 'orch-improve.js' 를 잘못 잡지 않게 함 */
function filesOfItem(text, targets) {
  const t = String(text || ''); const hit = [];
  for (const f of targets) { const b = base(f); if (!b) continue; const re = new RegExp(`(^|[^A-Za-z0-9_.-])${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`); if (re.test(t)) hit.push(f); }
  return hit;
}

const fileCache = new Map(); /** 절대 경로 → { mt, text } */
function readSrc(abs) {
  let st; try { st = fs.statSync(abs); } catch { return null; }
  const c = fileCache.get(abs); if (c && c.mt === st.mtimeMs) return c.text;
  let text = ''; try { text = ws(fs.readFileSync(abs, 'utf8')); } catch { return null; }
  fileCache.set(abs, { mt: st.mtimeMs, text }); return text;
}

/** testsAdded 중 base(모듈 이름)를 부르는 시험인지 */
function testUses(root, testRel, modBase) {
  const s = readSrc(path.join(root, testRel)); if (s == null) return false;
  const esc = modBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`['"\`/]${esc}(?:\\.js)?['"\`]`).test(s);
}

/** 계산만 함. 반환 = { drop: [파일], dropTests: [시험], why: [글], keep } */
function judge(p, root) {
  const res = { drop: [], dropTests: [], why: [] };
  if (!p || p.status !== 'pending') return res;
  const added = new Set((p.testsAdded || []).map(norm));
  const own = (p.targets || []).map(norm).filter(t => !added.has(t));
  const its = items(p.before_after); if (its.length < 2) return res; // 함께 담긴 항목이 없으면 볼 것 없음
  const markAll = DONE_MARK.test(String(p.before_after || '')); // 표시는 같은 안의 다른 항목에 있어도 인정
  const info = its.map(it => ({ n: it.n, files: filesOfItem(it.text, own), mark: markAll, code: codeLines(afterPart(it.text)) }));
  const doneOf = it => {
    if (!it.mark || !it.code.length || !it.files.length) return false;
    const srcs = it.files.map(f => readSrc(path.join(root, f))).filter(s => s != null); if (!srcs.length) return false;
    return it.code.every(c => srcs.some(s => s.includes(ws(c))));
  };
  const done = info.map(doneOf);
  if (!done.some(Boolean) || done.every(Boolean)) return res; // 전부 끝났으면 안 전체 판단(이 모듈 밖)
  const cand = new Set(); info.forEach((it, i) => { if (done[i]) it.files.forEach(f => cand.add(f)); });
  for (const f of cand) {
    const other = info.some((it, i) => !done[i] && it.files.includes(f)); if (other) continue;
    res.drop.push(f); res.why.push(`(${info.filter((it, i) => done[i] && it.files.includes(f)).map(it => it.n).join(')(')}) 항목의 코드 줄이 ${f} 에 이미 있음`);
  }
  if (!res.drop.length) return res;
  const dropSet = new Set(res.drop); const keepMods = own.filter(t => !dropSet.has(t)).map(t => /^tools\/VibeManager\/([^/]+)\.js$/i.exec(t)).filter(Boolean).map(m => m[1]);
  const dropMods = res.drop.map(t => /^tools\/VibeManager\/([^/]+)\.js$/i.exec(t)).filter(Boolean).map(m => m[1]);
  if (dropMods.length) for (const t of added) if (dropMods.some(b => testUses(root, t, b)) && !keepMods.some(b => testUses(root, t, b))) res.dropTests.push(t);
  return res;
}

/** p 를 고침. 바뀌면 true. nowText = 기록 시각 글 */
function trim(p, root, nowText) {
  const j = judge(p, root); if (!j.drop.length) return false;
  const gone = new Set([...j.drop, ...j.dropTests]);
  if (!Array.isArray(p.targetsTrimmed)) p.targetsTrimmed = (p.targets || []).slice();
  p.targets = (p.targets || []).filter(t => !gone.has(norm(t)));
  if (Array.isArray(p.testsAdded)) p.testsAdded = p.testsAdded.filter(t => !gone.has(norm(t)));
  p.history = p.history || [];
  p.history.push({ at: nowText || '', by: 'VMO', what: `함께 담긴 고침이 소스에 이미 들어감. 대상에서 뺌:${j.drop.join(', ')}${j.dropTests.length ? `, 그 파일 때문에 더한 시험 ${j.dropTests.length}개` : ''}. 사유 ${j.why.join(' / ')}. 원래 대상은 targetsTrimmed` });
  return true;
}

const seen = new Map(); /** 안 id → 마지막으로 본 키(내용 + 관련 파일 수정 시각) */
function keyOf(p, root) {
  const its = items(p.before_after); const own = (p.targets || []).map(norm);
  const fs2 = new Set(); if (DONE_MARK.test(String(p.before_after || ''))) for (const it of its) filesOfItem(it.text, own).forEach(f => fs2.add(f));
  const mt = [...fs2].map(f => { try { return fs.statSync(path.join(root, f)).mtimeMs; } catch { return 0; } }).join(',');
  return `${p.status}|${(p.targets || []).length}|${String(p.before_after || '').length}|${mt}`;
}
/** pending 안 목록을 돌며 바뀐 안만 다시 봄. save(p) 로 저장. 반환 = 바꾼 id 목록 */
function sweep(list, root, save, nowText) {
  const out = [];
  for (const p of list || []) {
    if (!p || p.status !== 'pending' || !DONE_MARK.test(String(p.before_after || ''))) continue;
    const k = keyOf(p, root); if (seen.get(p.id) === k) continue;
    if (trim(p, root, nowText)) { try { save(p); out.push(p.id); } catch { /* 다음 차례 */ } seen.set(p.id, keyOf(p, root)); } else seen.set(p.id, k);
  }
  return out;
}
const reset = () => { seen.clear(); fileCache.clear(); };

module.exports = { items, codeLines, afterPart, filesOfItem, judge, trim, sweep, reset };
