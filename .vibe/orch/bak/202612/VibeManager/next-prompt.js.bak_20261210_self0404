'use strict';
// 2026-12-04 사용자 지시 '추천 프롬프트 = 추천해 주세요가 아닌 추천받은 프롬프트를 제안'(VMA, VMU 공통)
//   실행이 끝났는데 남은 항목, 추가 조치가 없으면 요청 글과 결론을 Claude(haiku)에 한 번 보내 사용자가 다음에 보낼 지시문 1개를 받음.
//   받은 글은 입력 칸에 연하게 보이고 Tab, → 로 입력(workbench.js suggSet). 실패, 시간 초과면 화면에 먼저 띄운 기본 추천 글이 그대로 남음
//   끄기 = harness.json orch.nextPromptAi false
const PROMPT = [
  '아래는 AI 작업 창에서 사용자가 보낸 요청과 AI 결론이다. 사용자가 이어서 보낼 다음 프롬프트 1개를 써라.',
  '규칙: 한국어 한 문장, 120자 이내, \'~해 주세요\' 로 끝나는 지시문. 결론에 나온 화면ID, 파일명, 기능 이름을 그대로 넣는다.',
  '\'추천해 주세요\', \'알려 주세요\' 처럼 되묻는 글, 이미 끝난 일, 결론에 없는 일은 쓰지 않는다. 따옴표, 머리말, 설명 없이 문장만 출력.',
  '결론이 클라우드 실행 결과(점검 쿼리, 검증 쿼리) 회신을 기다리면 다음 단계 대신 \'점검 결과 회신합니다.\' 만 쓴다(2026-12-04 사용자 지시: 작업 순서).',
  '사용자가 직접 할 일(제공한 SQL, 이관 파일을 클라우드에 실행, 적용, 회신)을 AI 에게 시키는 지시문으로 쓰지 않는다. 결론의 남은 항목이 사용자 몫뿐이면 AI 가 할 다음 작업을 쓴다(2026-12-04 사용자 지시).',
  '',
].join('\n');
const MAX = 160;
/** 한 줄로 정리. 되묻는 글이면 null */
function clean(s) {
  let t = String(s || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean)[0] || '';
  t = t.replace(/^(추천\s*(프롬프트)?\s*[:：]\s*|다음\s*프롬프트\s*[:：]\s*|[-*•]\s*|\d+[.)]\s*)/, '').replace(/^["'“‘`]+|["'”’`]+$/g, '').trim();
  if (t.length < 4) return null;
  if (/추천해\s*주세요|알려\s*주세요|무엇을\s*할까요/.test(t)) return null;
  // 2026-12-04 사용자 지시: 사용자가 할 일(클라우드 적용, 실행)을 되묻거나 AI 에게 시키는 글은 버림
  if (/(넣을|적용할|실행할|반영할)까요/.test(t) || /클라우드(에|에서)\s*(적용|실행|반영)/.test(t)) return null;
  return t.length > MAX ? t.slice(0, MAX) : t;
}
function enabled(p) { try { const h = JSON.parse(require('fs').readFileSync(require('./vibe-ctx').harnessFileOf(p), 'utf8').replace(/^﻿/, '')); return !(h && h.orch && h.orch.nextPromptAi === false); } catch { return true; } }
/** p = paths, ask = 사용자 요청 글, result = 결론 줄들. 반환 Promise<string|null> */
function make(p, ask, result, o) {
  o = o || {}; if (!o.force && !enabled(p)) return Promise.resolve(null);
  const body = `[요청]\n${String(ask || '').slice(0, 1500)}\n\n[결론]\n${String(result || '').slice(-3500)}${o.id ? `\n\n[화면ID] ${o.id}` : ''}`;
  return require('./vma-title').ai(p, body, { prompt: PROMPT, clean, maxIn: 6000, timeoutMs: o.timeoutMs || 60000, model: o.model, cp: o.cp });
}
module.exports = { make, clean, enabled, PROMPT, MAX };
