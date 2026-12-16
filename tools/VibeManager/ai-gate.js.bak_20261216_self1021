'use strict';
// AI 사용률 상한 공통 검사(2026-12-07 사용자 지시 '감시 모듈을 제외한 모든 AI 작업은 상한선이 넘어가면 작업을 할 수 없도록').
// 기준 = tools/Harness/harness.json orch.aiWeeklyStopPct(키 없음 = 100), orch.aiSessionStopPct(키 없음 = 주간 값). 0 = 상한 없음.
// 사용률 = claude-usage.read(.vibe) 의 주간(weekly)과 5시간(five_hour) 값. 재설정 시각이 지나면 풀림.
// PC 메모리 부족(orch-mem hold)도 같은 길로 멈춤(2026-12-02 메모리 플랜 M3-3, M3-4).
// 쓰는 곳: orch-agent.runClaude(VMO 자동·대화 전부), workbench Claude·Copilot 호출(VMU, VMA), copilot-bridge /ask.
// python 쪽(llm_call.py)은 같은 파일을 읽어 같은 기준으로 멈춤.
const fs = require('fs');
const path = require('path');

function readJson(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } }
function num(v) { return v != null && v !== '' && !isNaN(Number(v)) ? Number(v) : null; }

/** 설정 값. 반환 { weekly(숫자, 0 = 없음), session(숫자 | null = 주간과 같음), sessionEff } */
function caps(p) {
  let h = {}; try { h = readJson(require('./vibe-ctx').harnessFileOf(p || {}), {}) || {}; } catch { h = {}; }
  const o = h.orch || {}; const w = num(o.aiWeeklyStopPct); const s = num(o.aiSessionStopPct);
  const weekly = w == null ? 100 : w; return { weekly, session: s, sessionEff: s == null ? weekly : s };
}

/** 지금 AI 호출을 멈춰야 하는지. p = paths()({ root, vibeDir, harnessDir }). 반환 { stop, lim, pct, session?, mem?, resetsAt?, why } */
function check(p, o) {
  p = p || {}; o = o || {};
  if (!o.noMem) { try { const H = require('./orch-mem').hold(); if (H.stop) return { stop: true, lim: null, pct: 'mem', mem: true, why: H.why }; } catch { /* 감시 없음 */ } }
  const c = caps(p); const lim = c.weekly;
  let u = null; try { u = o.usage !== undefined ? o.usage : require('./claude-usage').read(p.vibeDir); } catch { u = null; }
  const fmt = t => { try { return t ? require('./date-fmt').fmtDT(t) : ''; } catch { return ''; } };
  const now = o.now || Date.now();
  const w = u && u.weekly; const pct = w && typeof w.pct === 'number' ? w.pct : null; const reset = (w && w.resetsAt) || 0;
  if (lim > 0 && pct != null && pct >= lim && !(reset && now >= reset)) { const rs = fmt(reset); return { stop: true, lim, pct, resetsAt: reset, why: `AI 주간 한도 ${pct}%(멈춤 기준 ${lim}%)${rs ? `, 재설정 ${rs}` : ''}` }; }
  const sLim = c.sessionEff;
  const fh = u && Array.isArray(u.windows) ? u.windows.find(x => x && x.type === 'five_hour') : null;
  const fPct = fh && typeof fh.pct === 'number' ? fh.pct : null; const fReset = (fh && fh.resetsAt) || 0;
  if (sLim > 0 && fPct != null && fPct >= sLim && !(fReset && now >= fReset)) { const fr = fmt(fReset); return { stop: true, lim: sLim, pct: fPct, session: true, resetsAt: fReset, why: `AI 5시간 한도 ${fPct}%(멈춤 기준 ${sLim}%)${fr ? `, 재설정 ${fr}` : ''}` }; }
  return { stop: false, lim, pct, resetsAt: reset, why: '' };
}

/** 사용자에게 보일 멈춤 글 */
function blockText(L, what) { return `${L.why}. 상한을 넘어 ${what || 'AI 작업'}을 하지 않습니다(감시는 계속). 상한 변경 = 설정 > 환경설정 > CheckList, AI 검토 > AI 주간 한도 상한`; }

/** 상한 표기 글(VMO 상단 등). 예: '90% 상한', '주간 90%, 5시간 80% 상한', '상한 없음' */
function capText(c, KO) {
  KO = KO !== false; const pc = v => `${v}%`;
  if (!(c.weekly > 0) && !(c.sessionEff > 0)) return KO ? '상한 없음' : 'no cap';
  if (c.session == null || c.session === c.weekly) return KO ? `${pc(c.weekly)} 상한` : `cap ${pc(c.weekly)}`;
  const a = c.weekly > 0 ? (KO ? `주간 ${pc(c.weekly)}` : `weekly ${pc(c.weekly)}`) : (KO ? '주간 없음' : 'weekly none');
  const b = c.sessionEff > 0 ? (KO ? `5시간 ${pc(c.sessionEff)}` : `5h ${pc(c.sessionEff)}`) : (KO ? '5시간 없음' : '5h none');
  return KO ? `${a}, ${b} 상한` : `cap ${a}, ${b}`;
}

module.exports = { check, caps, blockText, capText };
