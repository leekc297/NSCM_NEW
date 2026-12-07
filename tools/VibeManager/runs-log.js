// runs-log.js: VM 실행 기록(.vibe/runs.log)을 날짜별 파일 .vibe/runs_<yyyymmdd>.log 로 나눠 쓰고 이어 읽음.
//   개선안 20261204152707_SELF(규칙 R350 'VM 이 쓰거나 받는 로그 파일은 날짜별로 나눠 쓰고 보관 일수가 지난 파일은 자동으로 지움', 원 지시 2026-12-02 16:29).
//   2026-12-04 15:25 측정: .vibe/runs.log 248,885B 3,290줄 1개 파일.
//   쓰는 곳 extension.js recordRun, 여는 곳 extension.js openTaskLog, 읽는 곳 orch-history.js runsLogByDay, orch-usercheck.js wbInputs.
//   옛 runs.log 는 지우지 않고 읽기만 함(날짜 파일 앞에 이어 읽음). 정리는 log-retention.js 가 runs_<yyyymmdd>.log 이름 날짜 기준으로 함
'use strict';
const fs = require('fs'); const path = require('path');

const LEGACY = 'runs.log';
const DAILY = /^runs_(\d{8})\.log$/;
const pad = n => String(n).padStart(2, '0');
const ymd = ms => { const d = new Date(ms == null ? Date.now() : ms); return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`; };
const dayEnd = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8) + 1).getTime(); // 그 날짜가 끝나는 시각(로컬)

/** ms(기본 지금) 날짜의 기록 파일 .vibe/runs_<yyyymmdd>.log */
function fileFor(vibeDir, ms) { return path.join(vibeDir, `runs_${ymd(ms)}.log`); }
/** 옛 단일 파일 .vibe/runs.log */
function legacyFile(vibeDir) { return path.join(vibeDir, LEGACY); }
/** 읽을 파일 목록: 옛 runs.log(있으면) + 날짜 파일 중 그 날이 sinceMs 뒤에 끝나는 것(이름순) */
function files(vibeDir, sinceMs) {
  const since = Number(sinceMs) || 0; const out = [];
  const lg = legacyFile(vibeDir); if (fs.existsSync(lg)) out.push(lg);
  let names = []; try { names = fs.readdirSync(vibeDir); } catch { return out; }
  for (const n of names.filter(x => DAILY.test(x)).sort()) { const m = DAILY.exec(n); if (dayEnd(m[1]) > since) out.push(path.join(vibeDir, n)); }
  return out;
}
/** 한 줄 덧붙임(그 시각 날짜 파일) */
function append(vibeDir, line, ms) { fs.mkdirSync(vibeDir, { recursive: true }); fs.appendFileSync(fileFor(vibeDir, ms), line, 'utf8'); }
/** files() 를 이어 읽은 글. 파일 끝 줄바꿈이 없으면 붙여 다음 파일 첫 줄과 섞이지 않게 함 */
function readSince(vibeDir, sinceMs) {
  let txt = '';
  for (const f of files(vibeDir, sinceMs)) { let s = ''; try { s = fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); } catch { continue; } if (!s) continue; txt += s.endsWith('\n') ? s : s + '\n'; }
  return txt;
}
/** files() 의 크기, 수정 시각 묶음(캐시 키). 파일이 없으면 '' */
function stamp(vibeDir, sinceMs) {
  const parts = [];
  for (const f of files(vibeDir, sinceMs)) { try { const st = fs.statSync(f); parts.push(`${path.basename(f)}:${st.size}:${st.mtimeMs}`); } catch { /* 사이에 지워짐 */ } }
  return parts.join('|');
}
/** 열 파일: 오늘 파일, 없으면 가장 늦은 날짜 파일, 없으면 옛 runs.log, 다 없으면 null */
function current(vibeDir) {
  const t = fileFor(vibeDir); if (fs.existsSync(t)) return t;
  const fs2 = files(vibeDir, 0); return fs2.length ? fs2[fs2.length - 1] : null;
}

module.exports = { fileFor, legacyFile, files, append, readSince, stamp, current, DAILY, LEGACY, ymd };
