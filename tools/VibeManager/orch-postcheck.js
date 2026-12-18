// 개선안 20261130112708_SELF_3: 반영 뒤 확인 목록(개선안 파일 postChecks) 중 파일로 잴 수 있는 종류만 닫는다.
//   종류: facts(사실 탐지 묶음 키 없음) · proposal(다른 안 상태) · gate(반영 시각 뒤 게이트 시험 실패 0) · fragment(실행할 명령이 없는 조각)
//   창 다시 로드, CheckList, 기간 경과 항목과 종류를 가리지 못한 항목은 open 으로 둔다. 조건이 하나라도 더 적힌 항목도 닫지 않는다.
//   닫은 항목 = status closed, closedAt, closedBy(종류), closedWhy(근거). 이력에 1줄. Claude 호출 없음. 끄기 = harness.json orch.postCheckClose false
'use strict';
const fs = require('fs');
const path = require('path');
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { }
let vfy = null; try { vfy = require('./orch-verify'); } catch (e) { errlog.note('orch-postcheck', 'loadVerify', e); }

const one = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const NUM = /^(?:[①-⑳]|\(?\d{1,2}\)|단계\s*\d+\s*:)\s*/;
const body = s => one(s).replace(NUM, '');
// 파일로 잴 수 없는 항목(창 다시 로드, CheckList, 기간 경과, 관찰). 글(text)만 본다
const KEEP = /CheckList|다시\s*로드|관찰|실가동|\d+\s*(?:시간|일)\s*(?:동안|관찰|경과|집계|이 지난|지난)|\d+일/;
const FRAGMENT = /^\(?(?:반영 전\s*)?(?:미실행|미측정|미확인)\)?[\s.,]*$/;
// 묶음 건수 말고 다른 조건이 같이 적힌 항목은 닫지 않는다
const EXTRA = /바뀌|바뀐|바뀜|동일|같음|같은지|증가|원문|다른 묶음|기록|예외|대조/;
const msOf = s => { const t = Date.parse(String(s || '').replace(' ', 'T')); return Number.isFinite(t) ? t : 0; };
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return null; } };
const mtime = f => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };

// 2026-12-18 개선안 20261217230704_SELF: AS-IS 사실 폴더 = o.outDir, 없으면 vibe-ctx resolve 의 outDir(프로젝트 layout), 해석 실패면 NSCM 종전 폴더
function factsOut(o) {
  if (o.outDir) return o.outDir;
  let d = ''; try { d = require('./vibe-ctx').resolve({ cfg: { projectRoot: o.root }, env: {} }).outDir || ''; } catch (ex) { errlog.note('orch-postcheck', 'factsOut', ex); d = ''; }
  return d || path.join(o.root || '', 'Doc/asisfacts');
}

/** 근거 파일을 한 번 읽어 둔다. o = { orchDir, root, get, outDir } */
function context(o) {
  const self = path.join(o.orchDir, 'selfcheck'); let rows = null; let facts; let csvMs = null;
  return {
    get: o.get, fmt: o.fmt || (ms => new Date(ms).toISOString()),
    facts() { if (facts === undefined) facts = readJson(path.join(self, 'work_FACTS.json')); return facts; },
    factsCsvMs() { if (csvMs == null) csvMs = mtime(path.join(factsOut(o), 'endpoint_usage.csv')); return csvMs; },
    gates() {
      if (rows) return rows;
      let t = ''; try { t = fs.readFileSync(path.join(self, 'history.jsonl'), 'utf8'); } catch { }
      rows = t.split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } })
        .filter(r => r && /^개선안 반영 게이트/.test(r.why || '') && Array.isArray(r.ran) && r.ran.includes('S2') && !r.stale && !(r.reused || []).includes('S2'));
      return rows;
    },
  };
}

function byFragment(x) { return FRAGMENT.test(body(x.text)) ? `실행할 명령이 없는 조각('${one(x.text)}')` : ''; }

/** 'facts_scan ... 묶음 키 N → M'. 적힌 키가 전부 탐지 결과에 없을 때만 */
function byFacts(x, ctx, since) {
  const t = body(x.text); if (!/facts_scan/.test(t) || EXTRA.test(t)) return '';
  const keys = [...new Set((t.match(/\b[0-9a-f]{8}\b/g) || []).filter(k => !/^20\d{6}$/.test(k)))]; if (!keys.length) return '';
  const j = ctx.facts(); if (!j || !Array.isArray(j.clusters)) return '';
  if (j.cluster_count !== j.clusters.length) return ''; // 앞부분만 담긴 결과로는 없음을 확인하지 못함
  if (!(msOf(j.at) > since) || !(ctx.factsCsvMs() > since)) return ''; // 반영 뒤 재추출과 탐지가 있어야 함
  const have = new Set(j.clusters.map(c => String(c.key || '').split('|')[1]));
  return keys.some(k => have.has(k)) ? '' : `work_FACTS.json(${j.at}) 묶음 ${j.clusters.length}개에 ${keys.join(', ')} 없음`;
}

/** '<개선안 id> 상태: ... 종결'. 그 안이 확인 목록을 쓴 뒤 반영 완료가 됐을 때만 */
function byProposal(x, ctx, since) {
  const m = /^(\d{14}_[A-Z]+(?:_\d+)?)\s*상태\s*[:：]/.exec(body(x.text)); if (!m || !/종결|반영 완료|applied/.test(x.text)) return '';
  const p = ctx.get(m[1]); if (!p || p.status !== 'applied' || p.reverted || !(Number(p.appliedMs) > since)) return '';
  return `${m[1]} status applied${p.closedBy ? `, closedBy ${p.closedBy}` : ''}, 시각 ${ctx.fmt(Number(p.appliedMs))}`;
}

/** 'node --check <VM .js> · run_all.js · 웹뷰 파일이면 t_webview_syntax.js' 뿐인 항목. 시작이 확인 목록 뒤인 게이트 회차의 시험 실패 0 */
function byGate(x, ctx, since) {
  const parts = body(x.text).split(/\s+·\s+|,\s+/).map(one).filter(Boolean); let all = false, syntax = false;
  for (const p of parts) {
    if (/^node (?:tools\/VibeManager\/)?test\/run_all\.js(?: tools\/VibeManager)?(?: (?:전체 )?(?:통과|PASS|ALL PASS))?\.?$/.test(p)) all = true;
    else if (/^node --check tools\/VibeManager\/[\w.-]+\.js$/.test(p)) syntax = true;
    else if (!/^웹뷰 파일이면 node (?:tools\/VibeManager\/)?test\/t_webview_syntax\.js(?: tools\/VibeManager)?\.?$/.test(p)) return '';
  }
  if (!all) return '';
  const good = (r, id) => /^(?:ok|warn):/.test((r.status || {})[id] || ''); // warn = 오래 걸린 시험 표시(실패 0)
  const r = ctx.gates().find(g => msOf(g.at) - (Number(g.sec) || 0) * 1000 > since && good(g, 'S2') && (!syntax || good(g, 'S1')));
  return r ? `${r.at} 게이트 S2 ${r.status.S2}(시험 실패 0)${syntax ? `, S1 ${r.status.S1}` : ''}` : '';
}

const KINDS = { fragment: byFragment, facts: byFacts, proposal: byProposal, gate: byGate };
/** 항목 1개. 닫을 근거가 있으면 { kind, why }, 없으면 null */
function evidence(x, ctx) {
  if (!x || x.status !== 'open') return null; const since = msOf(x.at); if (!since) return null;
  const t = one(x.text); if (KEEP.test(t)) return null;
  if (vfy && vfy.classify(t, {}).when === 'later') return null;
  for (const [kind, fn] of Object.entries(KINDS)) { const why = fn(x, ctx, since); if (why) return { kind, why }; }
  return null;
}

/** o = { list(), get(id), save(pr), log(pr, by, what), orchDir, root, now(), dry }. 반환 = 닫은(dry 면 닫을) 목록 */
function sweep(o) {
  const ctx = context(o); const out = [];
  for (const p0 of o.list()) {
    if (p0.status !== 'applied' || !Array.isArray(p0.postChecks)) continue;
    if (!p0.postChecks.some(x => evidence(x, ctx))) continue;
    const pr = o.dry ? p0 : o.get(p0.id); // 쓰기 직전에 다시 읽음
    if (!pr || pr.status !== 'applied' || !Array.isArray(pr.postChecks)) continue;
    const done = [];
    for (const x of pr.postChecks) {
      const e = evidence(x, ctx); if (!e) continue;
      done.push({ id: pr.id, n: x.n, kind: e.kind, why: e.why });
      if (!o.dry) Object.assign(x, { status: 'closed', closedAt: o.now(), closedBy: e.kind, closedWhy: e.why.slice(0, 300) });
    }
    if (!done.length) continue;
    out.push(...done);
    if (!o.dry) { o.log(pr, 'VMO', `반영 뒤 확인 ${done.length}건 닫음, 남은 ${pr.postChecks.filter(x => x.status === 'open').length}건: ${done.map(d => `v${d.n} ${d.why}`).join(' / ').slice(0, 900)}`); o.save(pr); }
  }
  return out;
}

module.exports = { sweep, evidence, context, KEEP };
