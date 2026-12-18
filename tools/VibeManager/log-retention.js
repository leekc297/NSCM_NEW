// log-retention.js: 날짜가 지난 서버 로그 정리(2026-12-02 사용자 지시 '남은 로그도 날짜별로 나누고 오래된 건 지우도록').
//   근거(2026-12-02 16:10 측정): nscm-be/logs 251.84GB(하루 로그 nscm.YYYYMMDD.log 11-02~12-01, logback maxHistory 미설정 = 지우지 않음),
//   .vibe/logs/2026-11-23T11-24-48_NSCM_BE.log 64.24GB(11-23 기동 BE 출력 1개 파일).
//   대상 1 = nscm-be/logs/nscm.<yyyymmdd>.log 와 그 .bak_ 사본: 파일 이름의 날짜(사본은 수정 시각)가 보관 일수보다 오래됨. 오늘 로그 nscm.log 는 대상 아님
//   대상 2 = .vibe/logs 의 VM 서버 출력 로그 <yyyy-mm-ddThh-mm-ss>_<대문자 이름>.log 와 분할 파일 _partN(_yyyymmdd).log: 수정 시각이 보관 일수보다 오래됨.
//            실행 중 서버가 쓰는 파일(.vibe/orch/servers.json logF)은 대상 아님. Claude 실행 기록(*_claude_*.log), CheckList 로그도 수정 시각 기준으로 지움(R350)
//   설정: harness.json orch.logKeepDays(기본 7, 0 = 끔), orch.logRetention false = 끔. 기록 .vibe/orch/log_retention.jsonl
'use strict';
const fs = require('fs'); const path = require('path');

const DAY = 86400000;
const BE_DAILY = /^nscm\.(\d{8})\.log(\.bak_.*)?$/i;
const SERVER_LOG = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}_[A-Z][A-Z0-9]*(?:_[A-Z][A-Z0-9]*)*(?:_part\d+(?:_\d{8})?)?\.log$/;
const RUNS_DAILY = /^runs_(\d{8})\.log$/;
// 개선안 20261202174944_SELF(R350): .vibe/logs 의 Claude 실행 기록(<시각>_..claude_..log)과 CheckList 로그(<시각>_..CheckList..log), .vibe/orch 회전 파일
const CLAUDE_LOG = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}_.*claude_.*\.log$/;
const CHECKLIST_LOG = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}_.*CheckList.*\.log$/i;
//   .1.jsonl = 크기 상한 회전(proc-registry, orch-mem), _<yyyymmdd>.jsonl = 날짜 파일. events_<yyyymmdd_hhmmss>.jsonl 은 orch-improve.js:138 이 비용 기준으로 읽어 대상 아님
const ORCH_ROTATED = /^[a-z][a-z0-9_]*?(?:\.1|_(\d{8}))\.jsonl$/i;
// 개선안 20261213140145_SELF: 창 로드 기록 날짜 파일. 지우기 전에 창 로드 줄(kind 없고 ms 있음)을 activations.jsonl 로 옮겨 남김(효력 시각 판정이 읽음). 잠금 정리 줄(kind 있음)은 파일과 함께 지움
const ACT_DAILY = /^activations_\d{8}\.jsonl$/;
function keepLoads(full) {
  const base = path.join(path.dirname(full), 'activations.jsonl'); let old = ''; try { old = fs.readFileSync(base, 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const have = new Set(old.split(/\r?\n/)); const add = [];
  for (const ln of fs.readFileSync(full, 'utf8').split(/\r?\n/)) { if (!ln.trim() || have.has(ln)) continue; let a; try { a = JSON.parse(ln); } catch { continue; } if (a && !a.kind && Number(a.ms) > 0) { add.push(ln); have.add(ln); } }
  if (add.length) fs.appendFileSync(base, (old && !old.endsWith('\n') ? '\n' : '') + add.join('\n') + '\n', 'utf8');
}
const dayEnd = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8) + 1).getTime(); // 그 날짜가 끝나는 시각
const low = s => String(s).replace(/\\/g, '/').toLowerCase();
function readJson(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } }
function beLogRel(root) { try { const v = require('./orch-dict').pack.beLogDir(root); if (typeof v === 'string' && v) return v; } catch { /* 사전 모듈 없음 */ } return 'nscm-be/logs'; }
function cfg(root) { const o = (require('./vibe-ctx').readHarnessOf(root) || {}).orch || {}; const kd = Number(o.logKeepDays); return { off: o.logRetention === false, keepDays: Number.isFinite(kd) && kd >= 0 ? kd : 7 }; }
/** 실행 중 서버 로그(소문자 전체 경로). servers.json logF 와 그 분할 파일의 원 이름 */
function activeLogs(vibeDir) { const a = readJson(path.join(vibeDir, 'orch', 'servers.json'), []); return new Set((Array.isArray(a) ? a : []).map(s => s && s.logF).filter(Boolean).map(low)); }


/** 지울 대상 목록. o = { root, vibeDir, keepDays?, now?, active?(Set) } 반환 [{ file(저장소 기준), full, bytes, why }] */
function candidates(o) {
  const root = o.root; const vibeDir = o.vibeDir || path.join(root, '.vibe'); const now = o.now || Date.now();
  const keepDays = o.keepDays != null ? Number(o.keepDays) : cfg(root).keepDays; if (!(keepDays > 0)) return [];
  const limit = now - keepDays * DAY; const out = []; const active = o.active || activeLogs(vibeDir);
  const ls = d => { try { return fs.readdirSync(d, { withFileTypes: true }).filter(e => e.isFile()).map(e => e.name); } catch { return []; } };
  // 개선안 20261217230656_SELF: BE 로그 폴더 = orch-dict pack.beLogDir(root)(프로젝트 팩 logDir, 없으면 nscm-be/logs)
  const beRel = beLogRel(root); const beDir = path.isAbsolute(beRel) ? beRel : path.join(root, beRel);
  const beLabel = (path.isAbsolute(beRel) ? path.relative(root, beRel) : beRel).replace(/\\/g, '/').replace(/\/+$/, '');
  for (const n of ls(beDir)) {
    const m = BE_DAILY.exec(n); if (!m) continue; const full = path.join(beDir, n); let st; try { st = fs.statSync(full); } catch { continue; }
    const t = m[2] ? st.mtimeMs : dayEnd(m[1]); if (t >= limit) continue;
    out.push({ file: `${beLabel}/${n}`, full, bytes: st.size, why: m[2] ? `사본, 수정 ${new Date(st.mtimeMs).toISOString().slice(0, 10)}` : `로그 날짜 ${m[1]}` });
  }
  const vDir = path.join(vibeDir, 'logs');
  for (const n of ls(vDir)) {
    const kind = SERVER_LOG.test(n) ? '서버 출력 로그' : CLAUDE_LOG.test(n) ? 'Claude 실행 기록' : CHECKLIST_LOG.test(n) ? 'CheckList 로그' : '';
    if (!kind) continue; const full = path.join(vDir, n); if (active.has(low(full))) continue; // 실행 중 서버가 쓰는 파일. 그 서버의 분할 파일(_partN)은 날짜 기준으로 지움
    let st; try { st = fs.statSync(full); } catch { continue; } if (st.mtimeMs >= limit) continue;
    out.push({ file: path.relative(root, full).replace(/\\/g, '/'), full, bytes: st.size, why: `${kind}, 수정 ${new Date(st.mtimeMs).toISOString().slice(0, 10)}` });
  }
  // 대상 4 = .vibe/orch 회전 파일. 날짜 파일은 이름 날짜(오늘 파일 제외), .1.jsonl 은 수정 시각 기준
  const oDir = path.join(vibeDir, 'orch'); const ymdNow = require('./runs-log').ymd(now);
  for (const n of ls(oDir)) {
    const m = ORCH_ROTATED.exec(n); if (!m || /^events_/i.test(n)) continue; const full = path.join(oDir, n); let st; try { st = fs.statSync(full); } catch { continue; }
    if (m[1] ? (m[1] === ymdNow || dayEnd(m[1]) >= limit) : st.mtimeMs >= limit) continue;
    out.push({ file: path.relative(root, full).replace(/\\/g, '/'), full, bytes: st.size, why: m[1] ? `회전 파일 날짜 ${m[1]}` : `회전 파일, 수정 ${new Date(st.mtimeMs).toISOString().slice(0, 10)}` });
  }
  // 대상 3 = .vibe/runs_<yyyymmdd>.log(VM 실행 기록 날짜 파일, runs-log.js): 이름 날짜가 보관 일수보다 오래됨. 오늘 파일, 옛 runs.log 는 대상 아님(개선안 20261204152707_SELF)
  const today = require('./runs-log').ymd(now);
  for (const n of ls(vibeDir)) {
    const m = RUNS_DAILY.exec(n); if (!m || m[1] === today || dayEnd(m[1]) >= limit) continue; const full = path.join(vibeDir, n); let st; try { st = fs.statSync(full); } catch { continue; }
    out.push({ file: path.relative(root, full).replace(/\\/g, '/'), full, bytes: st.size, why: `실행 기록 날짜 ${m[1]}` });
  }
  return out;
}
/** 정리. o.dry = 지우지 않고 목록만. 반환 { off?, keepDays, removed: [], failed: [], bytes } */
function prune(o) {
  const root = o.root; const vibeDir = o.vibeDir || path.join(root, '.vibe'); const c = cfg(root);
  if (c.off && !o.force) return { off: true, removed: [], failed: [], bytes: 0 };
  const keepDays = o.keepDays != null ? Number(o.keepDays) : c.keepDays; const list = candidates(Object.assign({}, o, { vibeDir, keepDays }));
  const removed = [], failed = []; let bytes = 0;
  for (const x of list) { if (o.dry) { removed.push(x); bytes += x.bytes; continue; } try { if (ACT_DAILY.test(path.basename(x.full))) keepLoads(x.full); fs.unlinkSync(x.full); removed.push(x); bytes += x.bytes; } catch (e) { failed.push(Object.assign({}, x, { err: e.code || e.message })); } }
  if (!o.dry && (removed.length || failed.length)) { try { fs.appendFileSync(path.join(vibeDir, 'orch', 'log_retention.jsonl'), JSON.stringify({ at: new Date(o.now || Date.now()).toISOString(), keepDays, bytes, removed: removed.map(x => ({ file: x.file, bytes: x.bytes, why: x.why })), failed: failed.map(x => ({ file: x.file, err: x.err })) }) + '\n', 'utf8'); } catch { /* 기록 실패 무시 */ } }
  return { keepDays, removed, failed, bytes };
}

if (require.main === module) { // node log-retention.js <저장소> [--dry] [--days N]
  const a = process.argv.slice(2); const root = path.resolve(a[0] || path.join(__dirname, '..', '..')); const di = a.indexOf('--days');
  const r = prune({ root, dry: a.includes('--dry'), force: true, keepDays: di >= 0 ? Number(a[di + 1]) : undefined });
  for (const x of r.removed) console.log(`${a.includes('--dry') ? '대상' : '지움'} ${(x.bytes / 1073741824).toFixed(2)}GB ${x.file} (${x.why})`);
  for (const x of r.failed) console.log(`실패 ${x.file} ${x.err}`);
  console.log(`합계 ${r.removed.length}개 ${(r.bytes / 1073741824).toFixed(2)}GB · 보관 ${r.keepDays}일`);
}
module.exports = { prune, candidates, activeLogs, BE_DAILY, SERVER_LOG, RUNS_DAILY, CLAUDE_LOG, CHECKLIST_LOG, ORCH_ROTATED };
