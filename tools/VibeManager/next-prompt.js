'use strict';
// 2026-12-04 사용자 지시 '추천 프롬프트 = 추천해 주세요가 아닌 추천받은 프롬프트를 제안'(VMA, VMU 공통)
//   실행이 끝났는데 남은 항목, 추가 조치가 없으면 요청 글과 결론을 Claude(haiku)에 한 번 보내 사용자가 다음에 보낼 지시문 1개를 받음.
//   받은 글은 입력 칸에 연하게 보이고 Tab, → 로 입력(workbench.js suggSet). 실패, 시간 초과면 화면에 먼저 띄운 기본 추천 글이 그대로 남음
//   끄기 = 설정 > 환경설정 > VMO > 추천 프롬프트 AI(vm-settings-env.js nextPromptRow). 값 = harness.json orch.nextPromptAi false
const PROMPT = [
  '아래는 AI 작업 창에서 사용자가 보낸 요청과 AI 결론이다. 사용자가 이어서 보낼 다음 프롬프트 1개를 써라.',
  '규칙: 한국어 한 문장, 120자 이내, \'~해 주세요\' 로 끝나는 지시문. 결론에 나온 화면ID, 파일명, 기능 이름을 그대로 넣는다.',
  '\'추천해 주세요\', \'제안해 주세요\', \'알려 주세요\' 처럼 되묻는 글, 이미 끝난 일, 결론에 없는 일은 쓰지 않는다. 따옴표, 머리말, 설명 없이 문장만 출력.',
  '결론이 클라우드 실행 결과(점검 쿼리, 검증 쿼리) 회신을 기다리면 다음 단계 대신 \'점검 결과 회신합니다.\' 만 쓴다(2026-12-04 사용자 지시: 작업 순서).',
  '사용자가 직접 할 일(제공한 SQL, 이관 파일을 클라우드에 실행, 적용, 회신)을 AI 에게 시키는 지시문으로 쓰지 않는다. 결론의 남은 항목이 사용자 몫뿐이면 AI 가 할 다음 작업을 쓴다(2026-12-04 사용자 지시).',
  '창 다시 로드 뒤 확인은 추천하지 않음. VS Code 창을 다시 로드한 뒤 확인하는 일은 사용자 몫이다(2026-12-10 사용자 지시 R571).',
  '[산출물 내용] 은 결론이 링크한 파일의 문장 번호와 문장 머리다. 산출물 내용에 이미 든 설정이나 문장을 다른 객체에 다시 넣자는 지시문은 쓰지 않는다.',
  '',
].join('\n');
const MAX = 160;
/** 한 줄로 정리. 되묻는 글, 제외 주제 낱말(ex)이 든 글이면 null */
function clean(s, ex) {
  let t = String(s || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean)[0] || '';
  t = t.replace(/^(추천\s*(프롬프트)?\s*[:：]\s*|다음\s*프롬프트\s*[:：]\s*|[-*•]\s*|\d+[.)]\s*)/, '').replace(/^["'“‘`]+|["'”’`]+$/g, '').trim();
  if (t.length < 4) return null;
  // 2026-12-10 R450: '제안해 주세요', '추천 부탁', '골라 주세요' 처럼 되묻는 글도 버림
  if (/추천해\s*주세요|알려\s*주세요|무엇을\s*할까요|제안해\s*주세요|추천\s*(부탁|바랍니다)|골라\s*주세요/.test(t)) return null;
  // 2026-12-04 사용자 지시: 사용자가 할 일(클라우드 적용, 실행)을 되묻거나 AI 에게 시키는 글은 버림
  if (/(넣을|적용할|실행할|반영할)까요/.test(t) || /클라우드(에|에서)\s*(적용|실행|반영)/.test(t)) return null;
  // 2026-12-10 R464: 사용자가 진행하지 않겠다고 한 주제(excluded) 낱말이 들면 버림
  if (hitExcluded(t, ex)) return null;
  // 개선안 20261217122939_SELF(R571): 창 다시 로드 뒤 확인 글은 버림. 판정 = workbench.js reloadChk 와 같음
  if (/(다시 ?로드|리로드|reload)/i.test(t) && /확인/.test(t)) return null;
  return t.length > MAX ? t.slice(0, MAX) : t;
}
/** 제외 주제 낱말 목록. 원장 = <root>/.vibe/orch/user_excluded.json { topics: [{ words: [..], why, at }] 또는 '낱말' } + harness.json orch.excludeTopics(같은 형식). 없으면 [] */
function words(v) { const out = []; for (const x of Array.isArray(v) ? v : []) { if (typeof x === 'string') out.push(x); else if (x && Array.isArray(x.words) && x.off !== true) out.push(...x.words); } return out.map(w => String(w || '').trim()).filter(w => w.length >= 2); }
function excluded(p) {
  const fs = require('fs'); const path = require('path'); const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return null; } };
  const root = typeof p === 'string' ? p : ((p && p.root) || '');
  const led = root ? read(path.join(root, '.vibe', 'orch', 'user_excluded.json')) : null;
  let h = null; try { h = require('./vibe-ctx').readHarnessOf(p); } catch { h = null; }
  return [...new Set([...words(led && (Array.isArray(led) ? led : led.topics)), ...words(h && h.orch && h.orch.excludeTopics)])];
}
function hitExcluded(t, ex) { const lo = String(t || '').toLowerCase(); return (Array.isArray(ex) ? ex : []).some(w => lo.includes(String(w).toLowerCase())); }
/* 2026-12-10 사용자 지시 '방금 입력했던 프롬프트가 추천 프롬프트로 보임, 보완': 추천 글이 사용자가 보낸 글과 같거나 비슷하면(공백, 기호 뺀 글 포함 관계 또는 두 글자 묶음 겹침 0.6 이상) 버림.
   VM 머리말(' — 참고 후: ' 앞)은 빼고 비교 */
function bare(t) { t = String(t || ''); const K = ' — 참고 후: '; const i = t.indexOf(K); return i >= 0 ? t.slice(i + K.length) : t; }
function norm(t) { return bare(t).replace(/\[추가 요청[^\]]*\][^\n]*\n?/g, '').toLowerCase().replace(/[^0-9a-z가-힣]/g, ''); }
function similar(a, b) { const x = norm(a), y = norm(b); if (!x || !y) return 0; if (x === y) return 1; if (Math.min(x.length, y.length) >= 8 && (x.includes(y) || y.includes(x))) return 1;
  const bg = t => { const m = new Map(); for (let i = 0; i < t.length - 1; i++) { const k = t.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; }; const A = bg(x), B = bg(y); let c = 0; for (const [k, v] of A) c += Math.min(v, B.get(k) || 0);
  const dice = (2 * c) / Math.max(1, x.length - 1 + y.length - 1); const sh = Math.min(x.length, y.length); /* 짧은 글이 긴 글 안에 든 비율. 15자 이상이고 0.8 이상일 때만(화면ID 만 같은 짧은 요청은 되풀이로 보지 않음) */ const cov = sh >= 15 ? c / Math.max(1, sh - 1) : 0; return cov >= 0.8 ? Math.max(dice, cov) : dice; }
const ECHO_MIN = 0.6;
/* 2026-12-12 R479: 결론이 링크한 산출물(.sql, .md)의 문장 번호와 머리를 AI 에 같이 보내고, .sql 문장과 같은 추천은 버림.
   프로젝트 폴더 안 파일만, 5개까지, 파일마다 앞 400KB 만 읽음 */
const HEAD = 120, ART_MAX = 3000, ART_FILES = 5, READ_MAX = 400 * 1024;
const PLUS = /^(SET\s+(?!ROLE|TRANSACTION|CONSTRAINT)|(PROMPT|WHENEVER|SPOOL|DEFINE|UNDEFINE|COLUMN|EXIT)\b|@)/i;
const PLSQL = /^(DECLARE|BEGIN)\b|^CREATE\s+(OR\s+REPLACE\s+)?((NON)?EDITIONABLE\s+)?(PACKAGE|PROCEDURE|FUNCTION|TRIGGER|TYPE)\b/i;
const one = t => t.replace(/\s+/g, ' ').trim();
/** SQL 글을 문장으로 나눔. PL/SQL 블록은 '/' 줄까지 1문장, SQL*Plus 설정 줄은 뺌. 문장 앞 주석은 제목으로 60자까지 붙임 */
function sqlHeads(text) {
  const out = []; let title = [], buf = [], pl = false, rem = false;
  const end = () => {
    const b = one(buf.join(' ')); const c = one(title.join(' ')).slice(0, HEAD / 2);
    if (b) out.push(((c ? c + ' | ' : '') + b).slice(0, HEAD));
    title = []; buf = []; pl = false;
  };
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim();
    if (rem) { title.push(l.replace(/\*\/.*$/, '')); if (l.includes('*/')) rem = false; continue; }
    if (l === '/') { end(); continue; }
    if (!buf.length) {
      if (!l || PLUS.test(l)) continue;
      if (l.startsWith('--')) { const c = l.replace(/^[-=\s]+|[-=\s]+$/g, ''); if (c && !/^SOURCE-FRESH/.test(c)) title.push(c); continue; }
      if (l.startsWith('/*')) { title.push(l.replace(/^\/\*+|\*+\/.*$/g, '')); rem = !l.includes('*/'); continue; }
      pl = PLSQL.test(l);
    }
    buf.push(l);
    if (!pl && /;\s*(--.*|\/\*.*\*\/)?$/.test(l)) end();
  }
  end(); return out;
}
/** md 글 = 제목, 목록, 표 줄 */
function mdHeads(text) { return text.split(/\r?\n/).map(one).filter(l => /^(#{1,6} |[-*] |\d+[.)] |\|)/.test(l) && !/^[|\s:-]+$/.test(l)).map(l => l.slice(0, HEAD)); }
/** 결론 글의 [이름](경로) 링크 중 .sql, .md 를 열어 [{ name, sql, heads }] 로 냄. 못 여는 파일, 프로젝트 밖 파일은 건너뜀 */
function artifacts(p, result) {
  const fs = require('fs'); const path = require('path'); const out = []; const seen = new Set();
  const root = typeof p === 'string' ? p : ((p && p.root) || ''); if (!root) return out;
  for (const m of String(result || '').matchAll(/\[[^\]\n]*\]\(<?([^()\n<>]+?\.(sql|md))(?:[:#][^()\n<>]*)?>?\)/gi)) {
    if (out.length >= ART_FILES) break;
    let fd = null;
    try {
      let rel = m[1]; try { rel = decodeURI(rel); } catch { /* % 글자가 든 이름 */ }
      const f = fs.realpathSync(path.resolve(root, rel)); const r = path.relative(fs.realpathSync(root), f);
      if (!r || r.startsWith('..') || path.isAbsolute(r) || seen.has(f)) continue;
      seen.add(f); fd = fs.openSync(f, 'r'); const b = Buffer.alloc(Math.min(READ_MAX, fs.fstatSync(fd).size)); fs.readSync(fd, b, 0, b.length, 0);
      const text = b.toString('utf8').replace(/^﻿/, ''); const sql = m[2].toLowerCase() === 'sql'; const heads = sql ? sqlHeads(text) : mdHeads(text);
      if (heads.length) out.push({ name: path.basename(f), sql, heads });
    } catch { /* 없는 파일 */ } finally { if (fd !== null) fs.closeSync(fd); }
  }
  return out;
}
/** AI 에 보낼 글. 합계 ART_MAX 자 이하, 파일마다 같은 몫 */
function artText(arts) {
  const share = Math.floor(ART_MAX / Math.max(1, arts.length));
  return arts.map(a => { let t = a.name.slice(0, HEAD); for (let i = 0; i < a.heads.length; i++) { const l = `\n${i + 1}. ${a.heads[i]}`; if (t.length + l.length >= share) break; t += l; } return t; }).join('\n');
}
/** 추천이 .sql 문장과 같거나, 그 파일에 있는 'N번 문장' 을 다시 넣자는 글이면 true. md 줄에는 남은 일도 있어 비교하지 않음 */
function inArtifacts(t, arts) {
  const n = /넣|추가/.test(t) && /(\d+)\s*번\s*문장/.exec(t);
  return arts.some(a => a.sql && ((n && +n[1] >= 1 && +n[1] <= a.heads.length) || a.heads.some(h => similar(t, h) >= ECHO_MIN)));
}
function enabled(p) { try { const h = require('./vibe-ctx').readHarnessOf(p); return !(h && h.orch && h.orch.nextPromptAi === false); } catch { return true; } }
/** p = paths, ask = 사용자 요청 글, result = 결론 줄들. 반환 Promise<string|null> */
function make(p, ask, result, o) {
  if (require('./ai-gate').check(p).stop) return Promise.resolve(null); // 2026-12-12 R509: 자동 호출이라 AI 한도 상한을 넘으면 시작하지 않음(force 도 같음). 화면의 기본 추천 글은 그대로 남음
  o = o || {}; if (!o.force && !enabled(p)) return Promise.resolve(null);
  const arts = artifacts(p, result); const art = artText(arts); // 2026-12-12 R479
  const body = `[요청]\n${String(ask || '').slice(0, 1500)}\n\n[결론]\n${String(result || '').slice(-3500)}${art ? `\n\n[산출물 내용]\n${art}` : ''}${o.id ? `\n\n[화면ID] ${o.id}` : ''}`;
  const ex = o.excluded || excluded(p); const prompt = ex.length ? `${PROMPT}추천하지 않을 주제(사용자가 진행하지 않겠다고 함): ${ex.join(', ')}. 이 낱말이 든 지시문은 쓰지 않는다.\n` : PROMPT; // 2026-12-10 R464
  const asks = [ask].concat(Array.isArray(o.recent) ? o.recent : []); const clean2 = t => { const c = clean(t, ex); return c && (asks.some(a => similar(c, a) >= ECHO_MIN) || inArtifacts(c, arts)) ? null : c; }; // 2026-12-10 보낸 글 되풀이 버림, 2026-12-12 산출물에 든 문장 버림
  return require('./vma-title').ai(p, body, { prompt, clean: clean2, maxIn: 9000, timeoutMs: o.timeoutMs || 60000, model: o.model, cp: o.cp });
}
module.exports = { artifacts, artText, similar, norm, ECHO_MIN, make, clean, enabled, excluded, hitExcluded, PROMPT, MAX };
