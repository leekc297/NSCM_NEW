'use strict';
// 2026-12-07 사용자 지시 'AI MODEL 의 경우 매일 최초 실행 시 최신 MODEL 목록을 재취합. 현재 설정된 MODEL 목록의 경우 최신 모델과는 다릅니다'
//   모델 목록(VM 설정 modelList, VMU·VMA 모델 드롭다운)을 Anthropic 모델 목록 API(GET /v1/models)에서 다시 모음.
//   언제 = VM 이 켜질 때(활성화 20초 뒤) 오늘(로컬 날짜) 아직 모으지 않았으면 1번. 실패하면 다음 VM 시작 때 다시(같은 날 성공 전까지).
//   인증 = Claude Code 로그인 정보(claude-usage.js 와 같음, ~/.claude/.credentials.json). 토큰은 화면, 로그, 파일에 남기지 않음.
//   목록 = API 가 준 모델 전부(최근 출시 순, 이름 = display_name 에서 'Claude ' 뺌) + 별칭(opus, sonnet, haiku) + 지금 목록에 있던 사용자 항목(claude- 로 시작하지 않는 id).
//   결과 = vm-settings modelList 에 저장, 모은 날짜·건수·오류 = vm-settings meta modelList.
//   시험 1회(2026-12-07 14:17) = HTTP 200, 14개(claude-fable-5-2 … claude-haiku-4-5-20251001).
const fs = require('fs'); const path = require('path'); const os = require('os');
const ALIASES = [{ id: 'opus', label: 'opus (최신 Opus 별칭)' }, { id: 'sonnet', label: 'sonnet (최신 Sonnet 별칭)' }, { id: 'haiku', label: 'haiku (최신 Haiku 별칭)' }];

function today(d) { const x = d || new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }
function token() {
  try { const c = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', '.credentials.json'), 'utf8')); const o = c && c.claudeAiOauth; if (!o || !o.accessToken) return { why: '로그인 정보 없음' }; if (o.expiresAt && o.expiresAt < Date.now()) return { why: '로그인 토큰 만료(Claude Code 를 쓰면 갱신)' }; return { t: o.accessToken }; } catch { return { why: '로그인 정보 읽기 실패' }; }
}
/** GET /v1/models 한 쪽. done(err, json) */
function getPage(tk, after, done) {
  let fin = false; const end = (e, j) => { if (!fin) { fin = true; done(e, j); } };
  try {
    const req = require('https').request({ host: 'api.anthropic.com', path: '/v1/models?limit=100' + (after ? '&after_id=' + encodeURIComponent(after) : ''), method: 'GET', timeout: 15000,
      headers: { Authorization: 'Bearer ' + tk, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'oauth-2025-04-20', 'User-Agent': 'vibe-manager' } }, res => {
      let b = ''; res.setEncoding('utf8'); res.on('data', c => { b += c; if (b.length > 2e6) req.destroy(); });
      res.on('end', () => { if (res.statusCode !== 200) return end(`모델 목록 HTTP ${res.statusCode}`); try { end(null, JSON.parse(b)); } catch { end('모델 목록 응답 해석 실패'); } });
    });
    req.on('timeout', () => { req.destroy(); end('모델 목록 시간 초과(15초)'); });
    req.on('error', e => end('모델 목록 조회 실패: ' + String(e && e.code || e && e.message || e).slice(0, 80)));
    req.end();
  } catch (e) { end('모델 목록 조회 실패: ' + String(e && e.message || e).slice(0, 80)); }
}
/** API 모델 전부(쪽 넘김 has_more/last_id, 10쪽까지). 반환 Promise<{ ok, models:[{id, display_name, created_at}], why }> */
function fetchModels(get) {
  const tk = token(); if (!tk.t) return Promise.resolve({ ok: false, why: tk.why });
  const page = get || getPage; const out = [];
  return new Promise(resolve => {
    const step = (after, n) => page(tk.t, after, (e, j) => {
      if (e) return resolve({ ok: false, why: e });
      for (const m of (j && j.data) || []) if (m && m.id) out.push({ id: String(m.id), display_name: String(m.display_name || m.id), created_at: String(m.created_at || '') });
      if (j && j.has_more && j.last_id && n < 10) step(j.last_id, n + 1); else resolve(out.length ? { ok: true, models: out } : { ok: false, why: '모델 목록이 비어 있음' });
    });
    step('', 1);
  });
}
// 2026-12-07 사용자 지시 '모델 명 표기시 최신모델, 고사양모델에서 낮은 순으로 SORT. 페이블이 먼저, OPUS, 그 이후 순서'
//   순서 = 등급(Fable → Opus → Sonnet → Haiku → 그 밖 claude-) → 같은 등급 안에서 버전 높은 순 → 출시일 최근 순.
//   claude- 가 아닌 항목(별칭 opus·sonnet·haiku, 사용자 항목)은 claude- 모델 뒤에 원래 순서대로.
const TIERS = ['fable', 'opus', 'sonnet', 'haiku'];
function rankOf(id) {
  const t = String(id || '').toLowerCase().split('-'); if (t[0] !== 'claude') return { c: 0 };
  const fam = t.find(x => TIERS.includes(x)); const ver = t.filter(x => /^\d{1,2}$/.test(x)).map(Number);
  return { c: 1, tier: fam ? TIERS.indexOf(fam) : TIERS.length, ver };
}
/** 등급·버전 순 정렬(안정 정렬). x = { id, created_at? } */
function order(list) {
  return (list || []).map((x, i) => ({ x, i, r: rankOf(x && x.id) })).sort((a, b) => {
    if (a.r.c !== b.r.c) return b.r.c - a.r.c; if (!a.r.c) return a.i - b.i;
    if (a.r.tier !== b.r.tier) return a.r.tier - b.r.tier;
    for (let k = 0; k < Math.max(a.r.ver.length, b.r.ver.length); k++) { const d = (b.r.ver[k] || 0) - (a.r.ver[k] || 0); if (d) return d; }
    const c = String(b.x.created_at || '').localeCompare(String(a.x.created_at || '')); return c || a.i - b.i;
  }).map(o => o.x);
}
/** 드롭다운 목록 만들기: API 모델(등급·버전 순) + 별칭 + 지금 목록의 사용자 항목 */
function build(models, cur) {
  const list = order(models).map(m => ({ id: m.id, label: m.display_name.replace(/^Claude\s+/, '') }));
  const seen = new Set(list.map(x => x.id));
  for (const a of ALIASES) if (!seen.has(a.id)) { list.push(a); seen.add(a.id); }
  for (const x of cur || []) if (x && x.id && !seen.has(x.id) && !/^claude-/.test(x.id)) { list.push({ id: String(x.id), label: String(x.label || x.id) }); seen.add(x.id); }
  return list;
}
/** 오늘 아직 모으지 않았으면 모음. o.force = 날짜와 관계없이. 반환 Promise<{ ran, ok, n, why, added, removed }> */
async function refreshDaily(o = {}) {
  const vs = o.settings || require('./vm-settings'); const meta = vs.meta('modelList') || {};
  if (!o.force && meta.okDay === today(o.now)) return { ran: false, ok: true, n: (vs.get('modelList') || []).length, why: '오늘 이미 모음' };
  const r = await fetchModels(o.get);
  if (!r.ok) { vs.meta('modelList', Object.assign({}, meta, { lastTry: new Date().toISOString(), err: r.why })); return { ran: true, ok: false, why: r.why }; }
  const cur = vs.get('modelList') || []; const next = build(r.models, cur);
  const ids = a => new Set(a.map(x => x.id)); const a0 = ids(cur), a1 = ids(next);
  const added = [...a1].filter(x => !a0.has(x)), removed = [...a0].filter(x => !a1.has(x));
  const err = vs.set('modelList', next); if (err) return { ran: true, ok: false, why: err };
  vs.meta('modelList', { okDay: today(o.now), at: new Date().toISOString(), n: next.length, api: r.models.length, err: '', added, removed });
  return { ran: true, ok: true, n: next.length, api: r.models.length, added, removed };
}
// 2026-12-08 사용자 지시 'vm 사용시 새창을 열거나 할 때 기본 모델은 Opus 의 최상위 모델. 플랜 수립 때만 일시적으로 Fable, 플랜 종료 시 Opus 로 자동 전환'
//   top(list, tier) = 목록(modelList)에서 그 등급의 최상위 claude- 모델. 없으면 별칭(opus), fable 은 별칭이 없어 '' 
//   pick(p, mode, chosen) = 이번 실행에 넘길 --model. mode 'plan' = 설정 planModel(비우면 최상위 Fable, 'off' = 바꾸지 않음) → 그 밖 = 창에서 고른 모델 → 설정 claudeModel → 최상위 Opus
function top(list, tier) { const hit = order((list || []).filter(x => x && x.id)).find(x => { const r = rankOf(x.id); return r.c && TIERS[r.tier] === tier; }); return hit ? String(hit.id) : (ALIASES.some(a => a.id === tier) ? tier : ''); }
function defaultModel(p) { const v = String((p && p.claudeModelSet) || '').trim(); return v || top(p && p.modelList, 'opus') || 'opus'; }
function planModel(p) { const v = String((p && p.planModel) || '').trim(); if (v.toLowerCase() === 'off') return ''; return v || top(p && p.modelList, 'fable') || ''; }
function pick(p, mode, chosen) { if (mode === 'plan') { const m = planModel(p); if (m) return m; } return String(chosen || '').trim() || defaultModel(p); }
module.exports = { refreshDaily, fetchModels, build, order, today, ALIASES, top, defaultModel, planModel, pick };
