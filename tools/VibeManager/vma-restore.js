'use strict';
// 2026-12-03 사용자 지시 '오픈되어 있는 VMA 창은 리로드 시 리로드 이전 상태로 오픈'
//   VMA 창마다 키(vmaKey)를 두고 .vibe/orch/vma/<키>.json(창 이름, 대화 세션) 과 <키>.jsonl(Console 기록 = History 녹화와 같은 종류)을 남긴다.
//   VS Code 가 다시 로드 때 VMA 창(viewType vibeManager.vma)을 되살리면(extension.js 직렬화 복원) 이 기록으로 이름, 세션, Console 을 다시 채운다.
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const MAX_BYTES = 8 * 1024 * 1024;   // 기록 파일이 이보다 크면 뒤쪽 절반만 남김
const MAX_MSGS = 4000;               // 복원 때 보내는 최근 메시지 수
const MAX_MSG = 200000;              // 메시지 1건 최대 길이(넘으면 기록 안 함)
const KEEP_DAYS = 30;                // 이보다 오래 손대지 않은 기록은 시작 때 지움(오래 열어 둔 창 기록을 지우지 않게 30일)
const FLUSH_MS = 1000;

const okKey = k => /^[a-z0-9]{6,32}$/.test(String(k || ''));
const newKey = () => Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
const dirOf = p => path.join(p.vibeDir, 'orch', 'vma');
const logOf = (p, k) => path.join(dirOf(p), k + '.jsonl');
const metaOf = (p, k) => path.join(dirOf(p), k + '.json');
const note = (w, e) => { try { require('./orch-errlog').note('vma-restore', w, e); } catch { /* 기록기 없음 */ } };

const BUF = new Map(); // 키 → { p, lines, t }
function flush(k) {
  const b = BUF.get(k); if (!b) return; if (b.t) { clearTimeout(b.t); b.t = null; } if (!b.lines.length) return;
  const f = logOf(b.p, k); const lines = b.lines; b.lines = [];
  try {
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.appendFileSync(f, lines.join('\n') + '\n', 'utf8');
    if (fs.statSync(f).size > MAX_BYTES) { const L = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean); fs.writeFileSync(f, L.slice(-Math.floor(L.length / 2)).join('\n') + '\n', 'utf8'); }
  } catch (e) { note('flush', e); }
}
function flushAll() { for (const k of [...BUF.keys()]) flush(k); }
/** Console 메시지 1건 기록(1초 모아 쓰기) */
function rec(p, k, m) {
  if (!okKey(k) || !m) return false; let s; try { s = JSON.stringify(m); } catch { return false; } if (!s || s.length > MAX_MSG) return false;
  let b = BUF.get(k); if (!b) { b = { p, lines: [], t: null }; BUF.set(k, b); } b.p = p; b.lines.push(s);
  if (!b.t) { b.t = setTimeout(() => flush(k), FLUSH_MS); if (b.t.unref) b.t.unref(); } return true;
}
/** 기록 읽기(최근 MAX_MSGS 건) */
function read(p, k) {
  if (!okKey(k)) return []; flush(k); let t = ''; try { t = fs.readFileSync(logOf(p, k), 'utf8'); } catch { return []; }
  const out = []; for (const l of t.split('\n').filter(Boolean).slice(-MAX_MSGS)) { try { out.push(JSON.parse(l)); } catch { /* 깨진 줄 건너뜀 */ } } return out;
}
/** Console 지우기 = 기록도 비움 */
function clear(p, k) { if (!okKey(k)) return; const b = BUF.get(k); if (b) { if (b.t) clearTimeout(b.t); BUF.delete(k); } try { fs.rmSync(logOf(p, k), { force: true }); } catch (e) { note('clear', e); } }
function saveMeta(p, k, patch) {
  if (!okKey(k)) return null; const cur = loadMeta(p, k) || {}; const v = Object.assign({}, cur, patch || {}, { key: k, at: new Date().toISOString() });
  // 2026-12-10 개선안 20261204122137_INC: vm_errors.jsonl saveMeta UNKNOWN open 16건(12-04 ~ 12-09). 임시 파일에 쓰고 바꾸기 + 일시 실패 재시도
  try { fs.mkdirSync(dirOf(p), { recursive: true }); const fr = require('./fs-retry'); (fr.writeFileAtomic || fr.writeFileSyncRetry)(metaOf(p, k), JSON.stringify(v, null, 1), 'utf8'); } catch (e) { note('saveMeta', e); } return v;
}
function loadMeta(p, k) { if (!okKey(k)) return null; try { return JSON.parse(fs.readFileSync(metaOf(p, k), 'utf8')); } catch { return null; } }
/** 오래된 기록 지우기(시작 때 1번) */
function prune(p, days = KEEP_DAYS, now = Date.now()) {
  let n = 0; let names = []; try { names = fs.readdirSync(dirOf(p)); } catch { return 0; }
  for (const f of names) { if (!/\.(jsonl?|json)$/.test(f)) continue; const fp = path.join(dirOf(p), f); try { if (now - fs.statSync(fp).mtimeMs > days * 86400000) { fs.rmSync(fp, { force: true }); n++; } } catch { /* 다른 곳에서 지움 */ } }
  return n;
}
/** 복원 때 보낼 메시지 목록: 기록 + 끊긴 실행 끝 줄 + 안내 줄 */
function replayList(p, k, meta) {
  const msgs = read(p, k); let open = false;
  for (const m of msgs) { if (m.type === 'chat' && m.role === 'user') open = true; else if (m.type === 'run' && m.state === 'done') open = false; }
  const out = msgs.slice();
  if (open) out.push({ type: 'run', state: 'done', ok: false, text: '⏸ 창 다시 로드로 끊김. 위쪽 재개 띠가 있으면 거기서 이어서 실행' });
  let mt = null; try { mt = fs.statSync(logOf(p, k)).mtime; } catch { /* 기록 없음 */ } void meta;
  if (msgs.length) out.push({ type: 'chat', role: 'meta', text: `🔄 다시 로드 전 Console 복원 ${msgs.length}건${mt ? ` (마지막 기록 ${mt.toLocaleString('sv-SE').slice(0, 19)})` : ''}` });
  return out;
}
module.exports = { okKey, newKey, rec, read, flush, flushAll, clear, saveMeta, loadMeta, prune, replayList, dirOf, MAX_MSGS };
