// orch-mem.js: VMO 메모리 감시 R18 (2026-12-02 사용자 지시 '불필요하게 메모리 사용하는 부분을 정리해서 VM 이 더 많은 메모리를 사용', 플랜 Doc/VM_MEMORY_PLAN_20261202.md M3, M4-3)
//   배경: 2026-12-02 14:58 측정 = 커밋 45.1/54.3GB, 사용 가능 9.0GB, 부모가 끝난 프로세스 88건(623MB)이 11-25 부터 남음. VM 은 이 상태를 모르고 작업을 더 띄웠다.
//   주기 memMin(기본 5)분마다 PowerShell 1회로 잰다. 결과 = .vibe/orch/mem.jsonl 1줄(2MB 넘으면 mem.1.jsonl), 최신 상태 .vibe/orch/mem_state.json
//   ① 커밋 사용률 >= memCommitHoldPct(85, 결정 MD5) 또는 사용 가능 < verifyLoadMemFreeMinMB(tools/E2E/e2e.config.json, 3072) = hold.
//      hold 동안 VMO 자동 AI 작업(자가진단, 자동 보완, BATCH JOB 의 Claude 호출)을 멈춤: orch-agent.js aiLimit() 가 hold() 를 같이 봄. 사용자가 직접 시킨 일은 진행
//   ② 부모가 끝난 프로세스(tail, python, node, bash, sh, cmd, powershell, pwsh) 중 orphanMin(10)분 넘은 것:
//      VM 원장(proc-registry.js procs.jsonl)에 있거나 원장 프로세스가 살아 있던 동안 그 아래에서 생긴 것 = 자동 종료(결정 MD3). 그 밖 = 알림만
//      제외: 포트를 듣는 프로세스(서버), keep 원장 프로세스, DB 장시간 실행 감시(db_orphan_sessions.py --watch, 설계상 부모 없음)
//   ③ 같은 명령줄로 30분 넘게 도는 python, node 2건 이상 = 중복 알림(원장 등록분은 먼저 뜬 1건만 남기고 종료)
//   알림 = orch-watch R18(notice, 에이전트 호출 없음). 같은 내용은 orch-watch dedupe 로 횟수만 올림
//   끄기 = harness.json orch.memWatch false
'use strict';
const fs = require('fs');
const path = require('path');
const reg = require('./proc-registry');
// 2026-12-10 개선안 20261204122139_INC: mem_state.json 쓰기 UNKNOWN open 실패(vm_errors.jsonl 12-03 ~ 12-09 8건) = 임시 파일 쓰고 바꾸기, 일시 실패 재시도
const { writeFileAtomic } = require('./fs-retry');
const cp = reg.cp('orch-mem');
let errlog = { note() { } }; try { errlog = require('./orch-errlog'); } catch { /* 없음 */ }

const DEF = { memWatch: true, memMin: 5, memCommitHoldPct: 85, orphanMin: 10, dupMin: 30 };
const NAMES = ['tail.exe', 'python.exe', 'node.exe', 'bash.exe', 'sh.exe', 'cmd.exe', 'powershell.exe', 'pwsh.exe'];
const EXEMPT = /db_orphan_sessions\.py\b.*--watch/;
// 2026-12-08 사용자 지적('오늘 흐름에 R18 부모가 끝난 프로세스 1건 ... 해결 이 반복'): BE 를 띄운 cmd /c gradlew.bat bootRun 셸(pid 35992)이 10:13 부터 5분마다 알림.
//   BE java(8080)는 Gradle 데몬 아래에서 떠서 셸 자손이 포트를 듣지 않음 → 서버로 못 알아봄. 서버 띄우는 명령줄 = 제외
const SERVER_CMD = /gradlew(\.bat)?\b.*\bbootRun\b|\bvite(\.cmd)?\b|\bfe_start\.cmd\b|\basis_iis\.cmd\b|\biisexpress\b|\bnpm(\.cmd)?\s+run\s+(dev|start)\b/i;
let getPaths = null; let timer = null; let busy = false; let last = null; let raiseFn = null; let manualHold = null; let last0 = null; // last0 = 지난 측정에서 알린 pid(같은 묶음 다시 알리지 않음)
const P = () => getPaths();
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
function cfg() { const h = readJson(require('./vibe-ctx').harnessFileOf(P()), {}); return Object.assign({}, DEF, (h && h.orch) || {}); }
function freeMin() { const e = readJson(path.join(P().root, 'tools', 'E2E', 'e2e.config.json'), {}); const v = Number(e && e.verifyLoadMemFreeMinMB); return v > 0 ? v : 3072; }
const two = n => String(n).padStart(2, '0');
const nowLocal = ms => { const d = new Date(ms == null ? Date.now() : ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };

const PS = String.raw`$ErrorActionPreference='SilentlyContinue'
$o=Get-CimInstance Win32_OperatingSystem
$all=Get-CimInstance Win32_Process
$ids=@{}; foreach($p in $all){ $ids[[int]$p.ProcessId]=1 }
$pm=@{}; foreach($g in Get-Process){ $pm[[int]$g.Id]=[int]($g.PrivateMemorySize64/1MB) }
$listen=@{}; foreach($c in Get-NetTCPConnection -State Listen){ $listen[[int]$c.OwningProcess]=1 }
$names=@(__NAMES__)
$cand=@(); foreach($p in $all){ if($names -contains $p.Name.ToLower()){ $cand += [pscustomobject]@{pid=[int]$p.ProcessId; ppid=[int]$p.ParentProcessId; name=$p.Name; orphan=(-not $ids[[int]$p.ParentProcessId]); listen=[bool]$listen[[int]$p.ProcessId]; start=$p.CreationDate.ToString('o'); mb=$pm[[int]$p.ProcessId]; cmd=([string]$p.CommandLine).Substring(0,[math]::Min(400,([string]$p.CommandLine).Length))} } }
$top=@{}; foreach($p in $all){ $n=$p.Name; if(-not $top[$n]){ $top[$n]=0 }; $top[$n]+=$pm[[int]$p.ProcessId] }
$tree=@(); foreach($p in $all){ $tree += ,@([int]$p.ProcessId,[int]$p.ParentProcessId,[int][bool]$listen[[int]$p.ProcessId]) }
$t5=$top.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 5 | ForEach-Object { "$($_.Name):$($_.Value)" }
[pscustomobject]@{ totalMB=[int]($o.TotalVisibleMemorySize/1024); freeMB=[int]($o.FreePhysicalMemory/1024); commitLimitMB=[int]($o.TotalVirtualMemorySize/1024); commitUsedMB=[int](($o.TotalVirtualMemorySize-$o.FreeVirtualMemory)/1024); top=($t5 -join ';'); procs=$cand; tree=$tree } | ConvertTo-Json -Depth 4 -Compress`;

function measure() {
  return new Promise(resolve => {
    const script = PS.replace('__NAMES__', NAMES.map(n => `'${n}'`).join(','));
    cp.execFile('powershell', ['-NoProfile', '-NonInteractive', '-Command', script], { windowsHide: true, timeout: 90000, maxBuffer: 16 * 1024 * 1024 }, (e, so) => {
      if (e) { resolve(null); return; }
      try { const j = JSON.parse(String(so || '').trim()); j.procs = Array.isArray(j.procs) ? j.procs : (j.procs ? [j.procs] : []); resolve(j); } catch { resolve(null); }
    });
  });
}

/** 판정만(부수 효과 없음). m = measure() 결과, hist = proc-registry history(), now = ms */
function judge(m, hist, now, c, fmin) {
  c = Object.assign({}, DEF, c || {}); const out = { kill: [], alert: [], dupKill: [], dupAlert: [], hold: false, why: '' };
  if (!m) return out;
  const pct = m.commitLimitMB > 0 ? Math.round(m.commitUsedMB * 1000 / m.commitLimitMB) / 10 : 0; out.commitPct = pct;
  const whys = []; if (pct >= c.memCommitHoldPct) whys.push(`커밋 ${pct}%(기준 ${c.memCommitHoldPct}%)`); if (m.freeMB < fmin) whys.push(`사용 가능 ${m.freeMB}MB(기준 ${fmin}MB)`);
  out.hold = whys.length > 0; out.why = whys.join(', ');
  const ageMin = p => (now - Date.parse(p.start)) / 60000;
  // 서버를 띄운 껍데기(cmd /c gradlew bootRun, fe_start.cmd, asis_iis.cmd)는 부모가 없어도 자손이 포트를 들으면 서버로 봄
  const kids = new Map(); const lis = new Set(); for (const t of (Array.isArray(m.tree) ? m.tree : [])) { if (!Array.isArray(t)) continue; if (!kids.has(t[1])) kids.set(t[1], []); kids.get(t[1]).push(t[0]); if (t[2]) lis.add(t[0]); }
  const serves = pid => { const seen = new Set(); const st = [pid]; while (st.length) { const x = st.pop(); if (seen.has(x)) continue; seen.add(x); if (lis.has(x)) return true; for (const k of kids.get(x) || []) if (k !== x) st.push(k); } return false; };
  const inLedger = p => { const r = hist.get(p.pid); return r && Math.abs(r.start - Date.parse(p.start)) < 10000 ? r : null; };
  const underLedger = p => { const r = hist.get(p.ppid); if (!r) return null; const t = Date.parse(p.start); return t >= r.start - 1000 && t <= (r.end || now) + 5000 ? r : null; };
  for (const p of m.procs) {
    if (!p.orphan || p.listen || serves(p.pid) || EXEMPT.test(p.cmd || '') || SERVER_CMD.test(p.cmd || '') || !(ageMin(p) >= c.orphanMin)) continue;
    const r = inLedger(p) || underLedger(p);
    if (r && r.keep) continue;
    (r ? out.kill : out.alert).push(Object.assign({ via: r ? r.mod : '' }, p));
  }
  const groups = new Map();
  for (const p of m.procs) { if (!/^(python|node)\.exe$/i.test(p.name) || !p.cmd || p.listen || !(ageMin(p) >= c.dupMin)) continue; const k = p.cmd.trim().toLowerCase(); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); }
  for (const g of groups.values()) {
    if (g.length < 2) continue; g.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
    for (const p of g.slice(1)) { if (out.kill.some(x => x.pid === p.pid)) continue; (inLedger(p) ? out.dupKill : out.dupAlert).push(p); }
  }
  return out;
}

const append = (f, o, max) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); try { if (fs.statSync(f).size > max) fs.renameSync(f, f.replace(/\.jsonl$/, '.1.jsonl')); } catch { } fs.appendFileSync(f, JSON.stringify(o) + '\n', 'utf8'); } catch (e) { errlog.note('orch-mem', 'append', e); } };
const short = p => `${p.name} ${p.pid}(${p.mb || 0}MB, ${String(p.start).slice(5, 16).replace('T', ' ')}~) ${String(p.cmd || '').replace(/\s+/g, ' ').slice(0, 90)}`;

async function tick(o) {
  if (busy || !getPaths) return null; const c = cfg(); if (c.memWatch === false && !(o && o.force)) return null;
  busy = true;
  try {
    const now = Date.now(); const m = await ((o && o.measure) || measure)(); const orch = path.join(P().vibeDir, 'orch');
    const prev = last0 || readJson(path.join(orch, 'mem_state.json'), {}) || {}; // 덮어쓰기 전에 지난 알림 pid 를 읽음(창 다시 로드 뒤에도 같은 묶음 안 알림)
    if (!m) { last = { at: nowLocal(now), ok: false, hold: false, why: '측정 실패' }; return last; }
    const j = judge(m, reg.history(now - 14 * 86400000), now, c, freeMin());
    const killed = [];
    for (const p of j.kill.concat(j.dupKill)) { if (reg.killTree(p.pid, true)) killed.push(p); }
    const vm = process.memoryUsage();
    last = { at: nowLocal(now), ok: true, totalMB: m.totalMB, freeMB: m.freeMB, commitUsedMB: m.commitUsedMB, commitLimitMB: m.commitLimitMB, commitPct: j.commitPct, hold: j.hold, why: j.why,
      top: m.top, vmRssMB: Math.round(vm.rss / 1048576), vmHeapMB: Math.round(vm.heapUsed / 1048576), vmLive: reg.live().length,
      killed: killed.map(p => ({ pid: p.pid, name: p.name, mb: p.mb, via: p.via || '', cmd: String(p.cmd || '').slice(0, 160) })), alert: j.alert.length, dupAlert: j.dupAlert.length };
    append(path.join(orch, 'mem.jsonl'), last, 2 * 1024 * 1024);
    try { writeFileAtomic(path.join(orch, 'mem_state.json'), JSON.stringify(last, null, 2), 'utf8'); } catch (e) { errlog.note('orch-mem', 'state', e); }
    const say = raiseFn || (() => null);
    if (j.hold) say('R18', { notice: true, dedupeNotice: true, ruleName: 'PC 메모리 부족', sig: 'R18|hold', title: `PC 메모리 부족. ${j.why}. VMO 자동 AI 작업 멈춤(직접 지시는 진행)`, detail: `상위 프로그램 ${m.top} · 측정 ${last.at}` });
    // 같은 pid 묶음은 한 번만 알림(새 pid 가 생기면 다시). 종전 = 5분마다 새 알림 → 오늘 흐름에 '해결' 반복
    const seen = k => new Set((prev[k] || []).map(Number));
    const fresh = (list, k) => { const s = seen(k); return list.some(p => !s.has(Number(p.pid))); };
    last.alertPids = j.alert.map(p => p.pid); last.dupPids = j.dupAlert.map(p => p.pid); last0 = { alertPids: last.alertPids, dupPids: last.dupPids };
    try { writeFileAtomic(path.join(orch, 'mem_state.json'), JSON.stringify(last, null, 2), 'utf8'); } catch (e) { errlog.note('orch-mem', 'state', e); }
    if (j.alert.length && fresh(j.alert, 'alertPids')) say('R18', { notice: true, dedupeNotice: true, ruleName: 'PC 메모리 부족', sig: 'R18|orphan', title: `부모가 끝난 프로세스 ${j.alert.length}건(VM 원장에 없음, 자동 종료 안 함)`, detail: j.alert.slice(0, 20).map(short).join('\n'), evidence: { pids: j.alert.map(p => p.pid) } });
    if (j.dupAlert.length && fresh(j.dupAlert, 'dupPids')) say('R18', { notice: true, dedupeNotice: true, ruleName: 'PC 메모리 부족', sig: 'R18|dup', title: `같은 명령으로 도는 프로세스 중복 ${j.dupAlert.length}건(VM 원장에 없음)`, detail: j.dupAlert.slice(0, 20).map(short).join('\n'), evidence: { pids: j.dupAlert.map(p => p.pid) } });
    return last;
  } catch (e) { errlog.note('orch-mem', 'tick', e); return null; } finally { busy = false; }
}

/** VMO 자동 AI 작업을 멈출지. 최신 측정 기준(측정 전·실패 = 멈추지 않음). 시험용 manualHold */
function hold() {
  if (manualHold) return manualHold;
  const s = last || (getPaths ? readJson(path.join(P().vibeDir, 'orch', 'mem_state.json'), null) : null);
  if (!s || !s.ok || !s.hold) return { stop: false, why: '' };
  const age = Date.now() - (Date.parse(String(s.at).replace(' ', 'T')) || 0); if (age > 20 * 60000) return { stop: false, why: '' }; // 20분 넘은 측정은 쓰지 않음
  return { stop: true, why: `PC 메모리 부족(${s.why}, 측정 ${s.at})` };
}

function init(paths, o) {
  getPaths = paths; raiseFn = (o && o.raise) || null; if (timer) clearInterval(timer);
  let ms = 5 * 60000; try { ms = Math.max(1, Number(cfg().memMin) || 5) * 60000; } catch { }
  timer = setInterval(() => { tick().catch(() => { }); }, ms); if (timer.unref) timer.unref();
  const first = setTimeout(() => { tick().catch(() => { }); }, 30000); if (first.unref) first.unref();
  return true;
}
function dispose() { if (timer) { clearInterval(timer); timer = null; } }
const _setHold = h => { manualHold = h; };
module.exports = { init, dispose, tick, hold, judge, measure, _setHold, DEF, NAMES };
