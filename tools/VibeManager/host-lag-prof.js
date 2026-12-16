// 개선안 20261212192224_VISION: 확장 멈춤 기록(host-lag.js)에 CPU 프로파일 상위 함수 5개를 남긴다.
//   근거 = host_block.jsonl 에 프로파일 경로가 있는 줄 342건, 함수 이름이 적힌 줄 0건. 임시 파일이 지워지면 원인을 알 수 없었음.
//   호출 = host-lag.js record 가 offthread.js worker 'hostlag' 로 topOf 를 부름(메인 스레드에서 프로파일을 읽지 않음).
//   셈 = 표본마다 호출 줄기를 따라 올라가며 함수(파일, 이름, 줄)별로 1번씩 센 자식 포함 표본 수. 비율 = 표본 수 / 프로파일 전체 표본 수.
//   대상 = 확장 소스(url 에 .vscode/extensions 또는 VibeManager). 같은 파일(경로, 크기, 수정 시각)은 1번만 읽음. maxMB(기본 50) 넘는 파일은 읽지 않고 사유를 남김.
'use strict';
const fs = require('fs');
const path = require('path');

const CACHE = new Map(); const CACHE_MAX = 50;
const DEF_MATCH = /[\\/]\.vscode[\\/]extensions[\\/]|[\\/]VibeManager[\\/]/i;
const stat = { reads: 0 };

/** url 을 'extensions/' 뒤 경로(없으면 파일 이름)로 줄임 */
function shortFile(url) {
  let u = String(url || ''); try { if (/^file:/i.test(u)) u = decodeURIComponent(u.replace(/^file:\/+/i, '')); } catch { /* 그대로 */ }
  u = u.replace(/\\/g, '/'); const m = u.match(/\/\.vscode\/extensions\/(.+)$/i) || u.match(/\/(VibeManager\/.+)$/i);
  return m ? m[1] : path.basename(u);
}
/** 프로파일 1개 = { samples(전체 표본), fns: Map(key → { file, fn, line, samples }) } */
function parseOne(prof, match) {
  const nodes = Array.isArray(prof && prof.nodes) ? prof.nodes : null; if (!nodes || !nodes.length) throw new Error('nodes 없음');
  const byId = new Map(); for (const n of nodes) byId.set(n.id, n);
  const hit = new Map();
  if (Array.isArray(prof.samples) && prof.samples.length) { for (const s of prof.samples) hit.set(s, (hit.get(s) || 0) + 1); } else { for (const n of nodes) hit.set(n.id, n.hitCount || 0); }
  let total = 0; for (const v of hit.values()) total += v;
  const parent = new Map(); for (const n of nodes) for (const c of n.children || []) parent.set(c, n.id);
  // 자식 포함 표본: 노드별 자기 표본을 위로 올려 더함(아래에서 위 순서)
  const sub = new Map(); const order = []; const roots = nodes.filter(n => !parent.has(n.id)).map(n => n.id);
  const st = roots.slice(); while (st.length) { const id = st.pop(); order.push(id); const n = byId.get(id); for (const c of (n && n.children) || []) st.push(c); }
  for (let i = order.length - 1; i >= 0; i--) { const id = order[i]; const n = byId.get(id); let s = hit.get(id) || 0; for (const c of (n && n.children) || []) s += sub.get(c) || 0; sub.set(id, s); }
  const keyOf = n => { const cf = (n && n.callFrame) || {}; if (!cf.url || !match.test(cf.url)) return ''; return `${cf.url}|${cf.functionName || '(anonymous)'}|${cf.lineNumber}`; };
  // 재귀로 같은 함수가 줄기에 두 번 있으면 바깥 것만 셈
  const fns = new Map(); const onStack = new Map(); const st2 = roots.map(id => ({ id, enter: true }));
  while (st2.length) {
    const f = st2.pop(); const n = byId.get(f.id); const k = keyOf(n);
    if (!f.enter) { if (k) { const c = onStack.get(k) - 1; if (c) onStack.set(k, c); else onStack.delete(k); } continue; }
    if (k) {
      if (!onStack.has(k)) { const cf = n.callFrame; const e = fns.get(k) || { file: shortFile(cf.url), fn: cf.functionName || '(anonymous)', line: (cf.lineNumber | 0) + 1, samples: 0 }; e.samples += sub.get(f.id) || 0; fns.set(k, e); }
      onStack.set(k, (onStack.get(k) || 0) + 1);
    }
    st2.push({ id: f.id, enter: false }); for (const c of (n && n.children) || []) st2.push({ id: c, enter: true });
  }
  return { samples: total, fns };
}
/** 파일 1개 읽기(같은 경로, 크기, 수정 시각이면 앞 결과) */
function readOne(file, o) {
  let s; try { s = fs.statSync(file); } catch { return { file, why: '파일 없음' }; }
  const maxB = (o.maxMB || 50) * 1024 * 1024; if (s.size > maxB) return { file, why: `${(s.size / 1048576).toFixed(1)}MB, ${o.maxMB || 50}MB 넘음` };
  const ck = `${file}|${s.size}|${s.mtimeMs}`; if (CACHE.has(ck)) return Object.assign({}, CACHE.get(ck), { cached: true });
  let r; try { stat.reads++; r = Object.assign({ file }, parseOne(JSON.parse(fs.readFileSync(file, 'utf8')), o.match || DEF_MATCH)); } catch (e) { r = { file, why: `읽기 실패 ${String(e.message || e).slice(0, 80)}` }; }
  if (CACHE.size >= CACHE_MAX) CACHE.delete(CACHE.keys().next().value); CACHE.set(ck, r); return r;
}
/**
 * files = 프로파일 경로 목록. o = { n(기본 5), maxMB(기본 50), match(정규식) }
 * 반환 = { top: [{ file, fn, line, samples, pct }], samples(전체 표본), files: [{ file, why?, cached? }], why(top 이 빈 사유) }
 */
function topOf(files, o) {
  o = o || {}; const n = o.n || 5; const agg = new Map(); let total = 0; const per = [];
  for (const f of files || []) {
    const r = readOne(f, o); per.push(Object.assign({ file: f }, r.why ? { why: r.why } : {}, r.cached ? { cached: true } : {}));
    if (r.why) continue; total += r.samples;
    for (const [k, e] of r.fns) { const a = agg.get(k) || { file: e.file, fn: e.fn, line: e.line, samples: 0 }; a.samples += e.samples; agg.set(k, a); }
  }
  const top = [...agg.values()].sort((a, b) => b.samples - a.samples).slice(0, n).map(e => Object.assign(e, { pct: total ? Math.round(e.samples * 1000 / total) / 10 : 0 }));
  let why = ''; if (!top.length) why = !(files || []).length ? '프로파일 없음' : per.every(p => p.why) ? per.map(p => p.why).join(', ') : '확장 소스 함수 표본 없음';
  return { top, samples: total, files: per, why };
}
module.exports = { topOf, shortFile, _stat: stat, _cache: CACHE };
