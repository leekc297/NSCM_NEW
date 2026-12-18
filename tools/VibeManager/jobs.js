// 2026-11-19 VMO P8: 업무 작업창 — 업무 1개(문서 생성 · CheckList 등)를 골라 화면 여러 개에 실행한다.
//   Workbench = 화면 1개의 전 기능 / 업무 작업창 = 업무 1개 × 화면 여러 개 / VMO 창 = 기능·감시.
//   실행기 = job-runner.js(창을 닫아도 작업은 계속 돈다 · 다시 열면 이어서 본다). 화면 목록 = FLOW 대상(flow-panel.js targets) + AS-IS DB 프로그램 목록(버튼).
//   받는 메시지(웹뷰→확장): ready · loadAsis · create · openJob · start · pause · stop · retry · log · openWb · openFile
//   보내는 메시지(확장→웹뷰): init · asis · job · log · jobs · note
'use strict';
const vscode = require('vscode');
const cp = require('./proc-registry').cp('jobs');
const fs = require('fs');
const path = require('path');
const jr = require('./job-runner');
const flow = require('./flow-panel');

const panels = new Set();
// 개선안 20261202171748_SELF(VM 멀티 프로젝트 P2): 머리 프로젝트 이름. paths().project 없으면 NSCM
function projOfP(p) { const pj = (p && p.project) || {}; const id = String(pj.id || 'NSCM'); return { id, name: String(pj.name || id) }; }
const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** 프로젝트 전환 때 열린 VMW 창마다 보던 작업을 비우고 'project' 메시지를 보냄(웹뷰가 ready 로 작업 목록을 다시 읽음). 돌려주는 값 = 보낸 창 수 */
function projectChanged(api) {
  const pj = projOfP(api.paths()); let n = 0;
  for (const st of panels) { try { st.cur = ''; st.panel.webview.postMessage({ type: 'project', id: pj.id, name: pj.name }); n++; } catch (ex) { require('./orch-errlog').note('jobs', 'projectChanged', ex); } }
  return n;
}
// 2026-11-23 사용자: VMW 작업 완료 여부와 완료 뒤 산출물 위치를 알 수 있게. 작업이 끝나면 알림 1번(창이 여러 개여도) + 산출물 열기, 폴더 열기, 결과 요약
const notified = new Set();
function notifyEnd(p, jobId) {
  const j = jr.get(jobId); if (!j || notified.has(jobId + '|' + j.endedAt) || !/^(done|stopped)$/.test(j.status)) return; notified.add(jobId + '|' + j.endedAt);
  const inS = j.screens.filter(s => !s.out); const c = {}; for (const s of inS) c[s.status] = (c[s.status] || 0) + 1; const outs = j.screens.flatMap(s => s.outputs || []);
  const ok = (c.done || 0) + (c.warn || 0); const bad = (c.fail || 0) + (c.cancel || 0);
  /* 2026-12-14 개선안 20261214095611_SELF(R590): 확인 필요, 건너뜀 건수를 완료와 나눠 보임. 이름은 웹뷰 SK 와 같음 */
  const msg = `VibeManager VMW ${j.id} ${j.itemLabel.slice(0, 40)}: ${j.status === 'done' ? '끝남' : '중지'} · 완료 ${ok}/${inS.length}${c.hold ? ` · 확인 필요 ${c.hold}` : ''}${c.skip ? ` · 건너뜀 ${c.skip}` : ''}${bad ? ` · 실패 ${bad}` : ''}${outs.length ? ` · 산출물 ${outs.length}개: ${outs.join(', ')}` : ''}`;
  const btns = outs.length ? ['산출물 열기', '폴더 열기', '결과 요약'] : ['결과 요약'];
  (bad ? vscode.window.showWarningMessage : vscode.window.showInformationMessage)(msg, ...btns).then(a => {
    if (a === '산출물 열기') for (const o of outs) vscode.env.openExternal(vscode.Uri.file(path.join(p.root, o)));
    else if (a === '폴더 열기') vscode.commands.executeCommand('revealFileInOS', vscode.Uri.file(path.join(p.root, outs[0])));
    else if (a === '결과 요약') { const f = path.join(p.vibeDir, 'jobs', j.id, 'SUMMARY.md'); if (fs.existsSync(f)) vscode.commands.executeCommand('vscode.open', vscode.Uri.file(f)); }
  }, () => { });
}

/** 2026-12-01 사용자: 실행되었다고 토스트로 알림. 이미 실행 중이면 그 사실을 알림 */
function notifyStart(job, how) { if (!job) return; const ids = jr.openUnits(job); const dup = job.dup || []; vscode.window.showInformationMessage(`VibeManager VMW ${how || '실행 시작'}: ${job.itemLabel.slice(0, 40)} · ${job.unit === 'module' ? '모듈' : '화면'} ${ids.length}개 (${ids.slice(0, 5).join(', ')}${ids.length > 5 ? ` 외 ${ids.length - 5}` : ''}) · ${job.id}${dup.length ? ` · 이미 실행 중이라 뺀 것 ${dup.join(', ')}` : ''}`); }
/** 개선안 20261130124711_INC: 매뉴얼 캡처가 없는 화면 알림 글(job.missingInputs). 없으면 '' */
function missText(job) { const ids = (job && job.missingInputs) || []; return ids.length ? ` · UI 캡처 없음 ${ids.length}화면: ${ids.join(', ')}. UI 캡처 칸에 파일을 넣지 않으면 준비 단계에서 멈춤` : ''; }
/** 개선안 20261130132125_INC: 사내 메뉴에 없는 화면 알림 글(job.unknownScreens). 없으면 '' */
function unknownText(job) { const ids = (job && job.unknownScreens) || []; return ids.length ? ` · 사내 메뉴에 없는 화면 ${ids.length}개: ${ids.join(', ')}. 화면 대응표 TO-BE ID 확인` : ''; }
function notifyDup(dup, jobId) { vscode.window.showWarningMessage(`VibeManager VMW: 이미 실행 중이라 다시 실행하지 않음 · ${dup.join(', ')} · ${jobId}`); }
/** 이어서 실행, 다시 실행 전 확인: 남은 화면이 같은 업무의 다른 작업에서 실행 중이면 막음 */
function dupBlocked(id) { const j = jr.get(id); if (!j) return false; const act = jr.activeUnits(j.itemLabel, id); const open = new Set([...jr.openUnits(j), ...j.screens.filter(s => /^(fail|cancel)$/.test(s.status)).flatMap(s => (j.unit === 'module' ? s.id.split('_') : [s.id]))]); const dup = [...open].filter(u => act.has(u)); if (!dup.length) return false; notifyDup(dup, act.get(dup[0])); return true; }

function screenList(p) {
  const has = f => { try { return fs.existsSync(f); } catch { return false; } };
  let list = []; try { list = flow.targets(p); } catch { list = []; }
  // 개선안 20261201185119_SELF: 화면 범위 규칙(제외, ID 바꿈, 유지)은 flow.targets 가 한 번 적용함. 여기서 다시 거르지 않음. 사내 메뉴에 없는 ID = noMenu 표시
  return list.map(t => ({ id: t.id, title: t.title || '', status: t.status || '', dom: (/^[A-Z]+/.exec(t.id) || [''])[0], noMenu: !!t.noMenu,
    pack: has(path.join(p.outDir, 'screens', t.asis || t.id)), page: has(path.join(p.genDir, t.id, 'register.json')), chk: has(path.join(p.verifyDir || path.join(p.root, 'Doc', 'verify'), t.id, 'run_verify.result.json')) }));
}
function loadAsis(p) {
  return new Promise(res => {
    const script = path.join(p.root, 'tools', 'DbConn', 'list_asis_programs.py'); if (!fs.existsSync(script)) return res({ ok: false, reason: 'tools/DbConn/list_asis_programs.py 없음' });
    let buf = ''; let child; try { child = cp.spawn(p.python || 'python', [script], { cwd: p.root, shell: process.platform === 'win32' }); } catch (e) { return res({ ok: false, reason: e.message }); }
    child.stdout.on('data', d => buf += d.toString('utf8')); child.stderr.on('data', d => buf += d.toString('utf8'));
    child.on('close', () => { try { res(JSON.parse(buf)); } catch { res({ ok: false, reason: (buf || '응답 없음').slice(0, 300) }); } });
    child.on('error', e => res({ ok: false, reason: `python 실행 실패: ${e.message}` }));
  });
}

// 2026-11-20 사용자 지시: 화면 선택에 '최근 선택'. 작업을 시작할 때 업무와 화면 목록을 .vibe/jobs/recent_sel.json 에 남긴다(최근 10개 · 같은 조합은 맨 앞으로)
// 개선안 20261130154219_SELF (R307): 읽을 때 화면 규칙(vmw_screen_rules.csv) 적용. exclude 는 빼고 alias 는 to 로 바꾼 뒤 중복을 없앰. 남은 화면이 0이면 항목을 뺌
function ruledScreens(screens, rules) { return [...new Set((Array.isArray(screens) ? screens : []).flatMap(id => { const r = rules.get(String(id).trim().toUpperCase()); return !r ? [id] : r.rule === 'alias' && r.to ? [r.to] : []; }))]; }
function recentSel(p) { try { const a = JSON.parse(fs.readFileSync(path.join(p.vibeDir, 'jobs', 'recent_sel.json'), 'utf8')); if (!Array.isArray(a)) return []; const rules = jr.screenRules(); return a.map(x => Object.assign({}, x, { screens: ruledScreens(x && x.screens, rules) })).filter(x => x.screens.length).slice(0, 10); } catch { return []; } }
function addRecentSel(p, itemLabel, screens) {
  screens = ruledScreens(screens, jr.screenRules()); if (!screens.length) return recentSel(p);
  const key = `${itemLabel}|${screens.join(',')}`; const now = new Date(); const two = n => String(n).padStart(2, '0');
  const list = recentSel(p).filter(x => `${x.itemLabel}|${(x.screens || []).join(',')}` !== key);
  list.unshift({ at: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())} ${two(now.getHours())}:${two(now.getMinutes())}`, itemLabel, screens: screens.slice(0, 500) });
  try { fs.mkdirSync(path.join(p.vibeDir, 'jobs'), { recursive: true }); fs.writeFileSync(path.join(p.vibeDir, 'jobs', 'recent_sel.json'), JSON.stringify(list.slice(0, 10), null, 1), 'utf8'); } catch (e) { try { require('./orch-errlog').note('jobs', 'addRecentSel', e); } catch { } }
  return list.slice(0, 10);
}
// 개선안 20261124064957_SELF_4 (R158): 최근 선택으로 불러온 화면 가운데 현재 목록에 없는 화면은 명칭이 비었음 → 웹뷰로 보낼 때 TO-BE 메뉴(Doc/tobefacts/db/menu.csv mnu_id → mnu_desc) 명칭을 titles 로 붙임(파일에는 남기지 않음)
function menuTitles(p) {
  const mf = path.join(p.tobeOutDir || path.join(p.root || '', 'Doc', 'tobefacts'), 'db', 'menu.csv'); const m = new Map();
  let txt = ''; try { txt = fs.readFileSync(mf, 'utf8').replace(/^﻿/, ''); } catch { return m; }
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < txt.length; i++) { const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += c; }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const h = (rows.shift() || []).map(c => String(c).trim().toLowerCase()); const ci = h.indexOf('mnu_id'), cd = h.indexOf('mnu_desc'); if (ci < 0 || cd < 0) return m;
  for (const r of rows) { const id = String(r[ci] || '').trim().toUpperCase(), d = String(r[cd] || '').trim(); if (id && d && !m.has(id)) m.set(id, d); }
  return m;
}
/** 화면 1개의 단계 수: fin = 끝난 단계, n = 전체 단계(세는 기준 = 웹뷰 flowSt) */
function flowCnt(s) { const L = (s.flow && s.flow.steps) || []; return { fin: L.filter(f => /^(ok|warn|hold|skip|notrun)$/.test(f.st)).length, n: L.length }; }
/** 작업 목록 + 실행 중 작업의 화면·단계(2026-11-30 실행 중 작업 줄). 실행 중, 일시 중지 작업만 runs 를 붙임 */
function jobItems() { const ls = jr.list(30); for (const x of ls) if (/^(running|pausing|paused)$/.test(x.status)) { const j = jr.get(x.id); x.units = j && x.status !== 'paused' ? jr.openUnits(j) : []; x.runs = ((j && j.screens) || []).filter(s => /^(run|admit|busy)$/.test(s.status)).map(s => ({ id: s.id, step: String(s.step || ''), status: s.status, summary: String(s.summary || ''), startedAt: s.startedAt || '', prog: String(s.prog || ''), out: !!s.out, ...flowCnt(s) })); } return ls; } // 개선안 20261130173534_SELF (R312): 화면 상태, 대기 사유. 20261130173532_SELF (R311): 시작 시각, 진행 문구, 단계 수
function recentSelNamed(p, list) {
  const mn = menuTitles(p); if (!mn.size) return list;
  return (list || []).map(x => { const t = {}; for (const id of (x.screens || [])) { const d = mn.get(String(id).toUpperCase()); if (d) t[id] = d; } return Object.assign({}, x, { titles: t }); });
}

/** 웹뷰 CFG(동시 상한, 부하 기준). harness.json 을 그때마다 다시 읽음(개선안 20261201104235_SELF) */
function cfgOf(p) { const jc = jr.loadCfg(); return { maxPar: jc.jobMaxPar, maxClaude: jc.jobMaxClaude, cpuMax: jc.cpuMax, memMin: jc.memMin, memReserve: jc.memReserve, workerMem: jc.workerMem, rampSec: jc.rampSec, clTargetMin: clTargetMin(p) }; }
function open(api, focusId, restored) { // restored = 다시 로드 뒤 VS Code 가 되살린 VMW 창(extension.js 직렬화 복원, 개선안 20261205202749_SELF)
  jr.init(api);
  // 2026-11-20 사용자 지적 '다시 로드 후 작업 재개 시 WORKBENCH 에서는 재개 되는데 VMW 에 재개된 작업이 보이지 않습니다': 작업 ID 를 받으면 열린 VMW 창이 있을 때 새 창 없이 그 창을 그 작업으로 바꾼다
  if (focusId && panels.size) { const st0 = [...panels][panels.size - 1]; st0.cur = focusId; try { st0.panel.reveal(); st0.panel.webview.postMessage({ type: 'jobs', items: jobItems() }); st0.panel.webview.postMessage({ type: 'job', job: jr.get(focusId) }); } catch { } return; }
  const p0 = api.paths(); const ko = p0.language === 'ko';
  const panel = restored || vscode.window.createWebviewPanel('vibeManager.jobs', 'VMW', vscode.ViewColumn.Active, { enableScripts: true, retainContextWhenHidden: true });
  if (restored) try { panel.webview.options = { enableScripts: true }; panel.title = 'VMW'; } catch { }
  try { panel.iconPath = { light: vscode.Uri.file(path.join(api.ctx.extensionPath, 'media', 'vibe.svg')), dark: vscode.Uri.file(path.join(api.ctx.extensionPath, 'media', 'vibe-color.svg')) }; } catch { }
  const st = { panel, cur: focusId || '' }; panels.add(st); let barT = null;
  const post = m => { try { panel.webview.postMessage(m); } catch { } };
  const un = jr.on((jobId, kind, data) => {
    if (kind === 'end') { post({ type: 'jobs', items: jobItems() }); notifyEnd(api.paths(), jobId); } // 2026-11-26: p 는 이 리스너 범위에 없음(vm_errors.jsonl job-runner.listener 'p is not defined' 3건, 11-26 02:41) → 작업 끝 알림이 나가지 않던 결함
    if (kind === 'start') { post({ type: 'jobs', items: jobItems() }); const cj = st.cur ? jr.get(st.cur) : null; if (jobId !== st.cur && (!cj || cj.status !== 'running')) { st.cur = jobId; post({ type: 'job', job: jr.get(jobId) }); } } // 2026-11-20 시작·재개된 작업을 보이게(보던 작업이 실행 중이면 그대로)
    if (kind === 'job' && !barT) barT = setTimeout(() => { barT = null; post({ type: 'jobs', items: jobItems() }); }, 2000); // 2026-11-30 사용자: 다른 작업을 시작하면 먼저 돌던 작업이 보이지 않음 → 실행 중 작업 줄(runBar) 갱신
    if (jobId !== st.cur) return;
    if (kind === 'job') post({ type: 'job', job: data }); else if (kind === 'log') post({ type: 'log', screen: data.screen, text: data.text, stream: data.stream || '', append: true }); // 개선안 20261124040952_SELF_5: stream 'claude' = AI 답변(마크다운 렌더)
  });
  panel.onDidDispose(() => { try { un(); } catch { } clearTimeout(barT); panels.delete(st); require('./vm-popup').detach(panel); });
  panel.webview.html = require('./tiptheme').inject(require('./vm-popup').inject(html(p0))); require('./vm-popup').attach(panel, 'VMW'); // 2026-12-07 VM 입력 팝업(상단 입력창 대신)
  panel.webview.onDidReceiveMessage(async m => {
    const p = api.paths();
    try {
      switch (m.type) {
        case 'vmerr': require('./orch-errlog').fromWebview('jobs', m); break;
        case 'orch:uiStat': { const uc = require('./orch-usercheck'); if (!uc.ready()) uc.init({ paths: () => api.paths() }); uc.noteUi(m); break; } // 개선안 20261121001943_SELF: VMW 작업 카드(tab job), 화면 목록(tab scr) 보고 → U16, U14 판정 자료
        case 'ready': {
          let mode = ''; try { mode = require('./workbench').workMode(p).db ? 'DB Mode' : 'UI&DB Mode'; } catch { }
          post({ type: 'init', items: jr.batchItems(), screens: screenList(p), jobs: jobItems(), recentSel: recentSelNamed(p, recentSel(p)), mode, cfg: cfgOf(p) }); // clTargetMin = harness.json orch.checklistTargetMin(2026-11-27 개선안 20261127114237_VISION)
          if (!st.cur) { const ls = jr.list(30); const cut = ls.find(x => x.status === 'running') || ls.find(x => x.status === 'interrupted' && (jr.get(x.id) || {}).resumable); if (cut) st.cur = cut.id; } // 2026-11-20 작업 재개: 열 때 실행 중 작업, 없으면 가장 최근 재개 가능 작업을 고름
          if (st.cur) { const j = jr.get(st.cur); if (j) post({ type: 'job', job: j }); }
          break;
        }
        case 'loadAsis': { const d = await loadAsis(p); post({ type: 'asis', ok: !!d.ok, reason: d.reason || '', items: (d.items || []).map(x => ({ id: String(x.id || '').toUpperCase(), title: x.name || '' })) }); break; }
        case 'create': {
          post({ type: 'cfg', cfg: cfgOf(p) }); // 개선안 20261201104235_SELF: 만들 때 harness 상한을 다시 읽어 웹뷰 CFG 갱신
          let job; try { job = jr.create({ dedupe: true, itemLabel: m.itemLabel, screens: m.screens, inputs: m.inputs || {}, onFail: m.onFail, autoAnswer: !!m.autoAnswer, mode: m.mode === 'par' ? 'par' : 'seq', maxPar: m.maxPar }); } catch (e) {
            if (e.dup) { notifyDup(e.dup, e.job); const cj = jr.get(e.job); if (cj) { st.cur = cj.id; post({ type: 'job', job: cj }); } } // 실행 중인 작업을 보여 줌
            post({ type: 'note', text: e.dup ? e.message : `작업을 만들 수 없음: ${e.message}`, bad: true }); post({ type: 'jobs', items: jobItems() }); post({ type: 'created', ok: false }); break;
          }
          st.cur = job.id; jr.start(job.id, '사용자', 'VMW 실행 단추'); post({ type: 'job', job: jr.get(job.id) }); post({ type: 'jobs', items: jobItems() });
          post({ type: 'created', ok: true }); post({ type: 'note', text: `실행 시작: ${job.id}${job.dup ? ` · 이미 실행 중이라 뺀 것 ${job.dup.join(', ')}` : ''}${unknownText(job)}${missText(job)}` }); notifyStart(job);
          post({ type: 'recentSel', items: recentSelNamed(p, addRecentSel(p, String(m.itemLabel || ''), (m.screens || []).map(String))) });
          break;
        }
        case 'pickFile': { // 2026-11-23 사용자 매뉴얼 업무 입력: 양식, 캡처 파일 선택
          const r = await vscode.window.showOpenDialog({ canSelectMany: !!m.many, canSelectFolders: !!m.folder, openLabel: '선택', filters: m.filters && typeof m.filters === 'object' ? m.filters : undefined, defaultUri: m.cur && fs.existsSync(m.cur) ? vscode.Uri.file(path.dirname(m.cur)) : undefined });
          if (r && r[0]) post({ type: 'picked', name: m.name, path: r[0].fsPath, paths: r.map(u => u.fsPath) });
          break;
        }
        case 'openOut': { const f = path.resolve(p.root, String(m.path || '')); if (path.relative(p.root, f).startsWith('..') || !fs.existsSync(f)) { post({ type: 'note', text: `파일 없음: ${m.path}`, bad: true }); break; } if (m.reveal) vscode.commands.executeCommand('revealFileInOS', vscode.Uri.file(f)); else vscode.env.openExternal(vscode.Uri.file(f)); break; } // 2026-11-23 산출물(PPTX 등)은 연결 프로그램으로 열기, 폴더 열기
        case 'openJob': { const j = jr.get(m.id); if (j) { st.cur = j.id; post({ type: 'job', job: j }); } else post({ type: 'note', text: `기록 깨짐: ${String(m.id || '').slice(0, 40)} 의 .vibe/jobs/<작업>/job.json 을 읽지 못해 열 수 없음(오류 기록 vm_errors.jsonl job-runner list)`, bad: true }); break; } // 2026-11-27 U17 후속: 종전에는 말없이 무시
        // 개선안 20261201090238_SELF_2(R319): 결과마다 started 를 보내 웹뷰가 잠근 단추를 풂. 시작하지 못하면 알림 1번(중복은 notifyDup 이 알림)
        case 'start': { const blk = dupBlocked(m.id); const ok = !blk && !!jr.start(m.id, '사용자', 'VMW 이어서 실행 단추'); if (ok) notifyStart(jr.get(m.id), '이어서 실행'); else if (!blk) { post({ type: 'note', text: '실행할 화면이 없거나 이미 실행 중입니다' }); vscode.window.showWarningMessage(`VibeManager VMW 이어서 실행 안 함: 실행할 화면이 없거나 이미 실행 중임 · ${m.id}`); } post({ type: 'started', id: m.id, ok }); break; }
        case 'retry': { const blk = dupBlocked(m.id); const ok = !blk && !!jr.retryFailed(m.id, '사용자', 'VMW 다시 실행 단추'); if (ok) notifyStart(jr.get(m.id), '다시 실행'); else if (!blk) { post({ type: 'note', text: '실패·중지한 화면이 없거나 실행 중입니다' }); vscode.window.showWarningMessage(`VibeManager VMW 다시 실행 안 함: 실패, 중지한 화면이 없거나 실행 중임 · ${m.id}`); } post({ type: 'started', id: m.id, ok }); break; }
        // 개선안 20261201104235_SELF(R320): 진행 중 작업의 동시·순차, 최대 화면 수를 바로 적용. 결과 글 = note, VS Code 알림, 작업 머리줄(job.parNote)
        case 'resumeFail': { const r = jr.resumeFailed(m.screen, { job: m.id, by: '사용자', why: 'VMW 이어서 실행' }); const ok = !r.none; if (ok) notifyStart(jr.get(m.id), r.slow ? `${m.screen} 시간 초과 ${r.slow === 'skip' ? 'SKIP' : '보류'} 화면 이어서 실행` : `${m.screen} 실패 단계부터 이어서 실행`); else { post({ type: 'note', text: `${m.screen} 이어서 실행 안 함: ${r.none}`, bad: true }); vscode.window.showWarningMessage(`VibeManager VMW 이어서 실행 안 함: ${r.none} · ${m.screen}`); } post({ type: 'started', id: m.id, ok }); break; } // 개선안 20261202043220_VISION
        case 'restartFail': { const r = jr.restartFailed(m.id, m.screen, '사용자', `VMW ${m.screen} 처음부터 다시 단추`); const ok = !r.none; if (ok) notifyStart(jr.get(m.id), `${m.screen} 처음부터 다시`); else post({ type: 'note', text: `${m.screen} 다시 실행 안 함: ${r.none}`, bad: true }); post({ type: 'started', id: m.id, ok }); break; }
        case 'par': {
          const r = await jr.setPar(m.id, { mode: m.mode, maxPar: m.maxPar });
          post({ type: 'cfg', cfg: cfgOf(p) }); post({ type: 'parDone', id: m.id }); post({ type: 'note', text: r.text, bad: !r.ok });
          if (r.ok) vscode.window.showInformationMessage(`VibeManager VMW ${m.id}: ${r.text}`); else vscode.window.showWarningMessage(`VibeManager VMW 동시 건수 바꾸지 않음: ${r.text}`);
          const j = jr.get(m.id); if (j && st.cur === j.id) post({ type: 'job', job: j }); post({ type: 'jobs', items: jobItems() });
          break;
        }
        case 'pause': jr.pause(m.id); break;
        case 'del': { // 2026-11-20 작업 삭제 = 중지 후 삭제(확인 뒤)
          const j = jr.get(m.id); if (!j) break; const running = /^(running|pausing)$/.test(j.status);
          const a = await vscode.window.showWarningMessage(`VMW 작업 ${m.id}(${j.itemLabel}, 화면 ${j.screens.length}개)을 삭제합니다.${running ? ' 실행 중인 화면을 먼저 중지합니다.' : ''} 목록, 화면 로그, 재개 기록이 지워지고 되돌릴 수 없습니다.`, { modal: true }, '삭제');
          if (a !== '삭제') break; post({ type: 'note', text: running ? '중지 중 … 끝나면 삭제' : '삭제 중 …' });
          const r = await jr.remove(m.id); if (!r.ok) { post({ type: 'note', text: `삭제 안 함: ${r.why}`, bad: true }); break; }
          if (st.cur === m.id) { st.cur = ''; post({ type: 'job', job: null }); } post({ type: 'jobs', items: jobItems() }); post({ type: 'note', text: `삭제함: ${m.id}${r.progress ? ` · 재개 기록 ${r.progress}건` : ''}` });
          break;
        }
        case 'stop': { const a = await vscode.window.showWarningMessage(ko ? '실행 중인 화면도 중지합니다. 그 화면의 진행분은 없어집니다.' : 'Stop running screens too?', { modal: true }, ko ? '중지' : 'Stop'); if (a) jr.stop(m.id); break; }
        case 'log': post({ type: 'log', screen: m.screen, text: jr.logOf(m.id, m.screen) || readLogFile(p, m.id, m.screen), append: false }); break;
        case 'openWb': {
          require('./workbench').openForScreen(api, m.screen); // 2026-11-20 같은 화면 창이 열려 있으면 그 창 Console, 없으면 새 창
          break;
        }
        case 'openFile': { const f = path.resolve(p.root, String(m.path || '')); if (!path.relative(p.root, f).startsWith('..') && fs.existsSync(f)) api.openPath(f); else post({ type: 'note', text: `파일 없음: ${m.path}` }); break; }
      }
    } catch (e) { post({ type: 'note', text: `오류: ${e.message}`, bad: true }); }
  });
  return st;
}
function readLogFile(p, jobId, screen) { try { const f = path.join(p.vibeDir, 'jobs', jobId, `${screen}.log`); const s = fs.readFileSync(f, 'utf8'); return s.length > 200000 ? s.slice(-200000) : s; } catch { return ''; } }

/** CheckList 1판 목표 시간(분) = harness.json orch.checklistTargetMin(없으면 최상위 checklistTargetMin, 그것도 없으면 30) */
function clTargetMin(p) { try { const h = require('./vibe-ctx').readHarnessOf(p); return Number(h.orch && h.orch.checklistTargetMin) || Number(h.checklistTargetMin) || 30; } catch { return 30; } }
function html(p) {
  const ko = !p || p.language !== 'en'; const T = (k, e) => (ko ? k : e);
  return `<!DOCTYPE html><html lang="${ko ? 'ko' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--b:var(--vscode-panel-border,rgba(128,128,128,.35));--mut:var(--vscode-descriptionForeground);--ok:${require('./webview-kit').OK_COLOR};--warn:var(--vscode-editorWarning-foreground,#d29922);--bad:var(--vscode-errorForeground,#f85149);--acc:var(--vscode-focusBorder,#4c9aff);--run:var(--vscode-charts-blue,#58a6ff);--cl:var(--vscode-charts-purple,#a371f7);--card:var(--vscode-editorWidget-background,rgba(128,128,128,.08));--side:var(--vscode-sideBar-background,rgba(128,128,128,.05));--sel:var(--vscode-list-activeSelectionBackground,rgba(76,154,255,.22))}
*{box-sizing:border-box}
/* 2026-11-20 사용자 선택 'B 스튜디오'(design/jobs_concepts.html): 왼쪽 설정 패널 · 오른쪽 화면 카드 격자 · 아래 로그. 기능은 그대로, 글은 상태와 수치만(나머지는 아이콘과 설명 풍선) */
body{margin:0;font-family:var(--vscode-font-family);font-size:12px;color:var(--vscode-foreground);background:var(--vscode-editor-background);height:100vh;display:flex;flex-direction:column}
.sp{flex:1}
.chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--b);border-radius:999px;padding:2px 10px;font-size:11.5px;white-space:nowrap}
.main{flex:1;min-height:0;display:flex}
.side{width:300px;min-width:260px;border-right:1px solid var(--b);display:flex;flex-direction:column;min-height:0;background:var(--side)}.main.sideOff .side,.main.sideOff .split{display:none}.split{flex:0 0 5px;cursor:col-resize;background:transparent;border-left:1px solid transparent;margin-left:-3px;z-index:2}.split:hover,.split.drag{background:var(--vscode-focusBorder,#007fd4);opacity:.6}body.resizing{cursor:col-resize;user-select:none}.side{flex:0 0 auto}.ico.sideT{font-size:13px}
.right{flex:1;min-width:0;display:flex;flex-direction:column;min-height:0}
.sec{padding:10px 12px;border-bottom:1px solid var(--b);display:flex;flex-direction:column;gap:7px}
.sec h4{margin:0;font-size:10.5px;letter-spacing:.07em;font-weight:600;color:var(--mut);display:flex;align-items:center;gap:6px;text-transform:uppercase}
.sec h4 small{text-transform:none;letter-spacing:0;font-weight:400}
select,input[type=text],input[type=date]{background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,var(--b));border-radius:6px;padding:5px 8px;font-family:inherit;font-size:12px;min-width:0}
/* 2026-11-23 사용자: 작성일(date) 칸만 흰 배경 → 입력 칸과 같은 배경, 달력 아이콘과 펼친 달력도 VS Code 테마 밝기 따름 */
body.vscode-dark input[type=date],body.vscode-high-contrast input[type=date]{color-scheme:dark}
body.vscode-light input[type=date]{color-scheme:light}
input[type=date]::-webkit-calendar-picker-indicator{cursor:pointer;opacity:.75}
.card .outs{margin-top:4px;display:flex;flex-direction:column;gap:3px}
.card .out{font-size:11.5px;padding:4px 6px;border-radius:6px;background:color-mix(in srgb,var(--ok) 14%,transparent);overflow:hidden}
.card .out a.ok{font-weight:600;cursor:pointer}.card .out .opath{color:var(--vscode-descriptionForeground);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* 2026-11-23 사용자: 모듈 영역(입력 칸)이 잘림 → 영역 안 스크롤 + 좁은 창에서 왼쪽 영역 높이 80%(2026-11-30 화면 업무도 같음) · 캡처 파일 여러 개 목록 */
#modSec{flex:1 1 auto;min-height:120px;overflow-y:auto}
.runbar{display:flex;flex-wrap:wrap;gap:6px;padding:4px 14px 2px}.runbar[hidden]{display:none}.runbar button{display:inline-flex;align-items:center;gap:6px;max-width:440px;padding:3px 10px;border:1px solid var(--vscode-input-border,var(--b));border-radius:999px;background:transparent;color:inherit;font-size:11.5px;cursor:pointer}.runbar button span.pg{flex:none;font-variant-numeric:tabular-nums}.runbar button span.t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.runbar button.on{border-color:var(--vscode-focusBorder);background:color-mix(in srgb,var(--vscode-focusBorder) 16%,transparent);font-weight:600}.runbar i{flex:none;width:8px;height:8px;border-radius:50%;background:var(--vscode-charts-yellow,#d29922)}.runbar i.p{background:var(--vscode-descriptionForeground)}
@media (max-width:760px){.side{max-height:80%}}
.flist{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.flist .fi{display:flex;align-items:center;gap:4px;padding:3px 6px;border:1px solid var(--vscode-input-border,var(--b));border-radius:6px;background:color-mix(in srgb,var(--vscode-input-background) 80%,transparent);font-size:11.5px}
.flist .fi span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.flist .fi button{flex:none;border:0;background:transparent;color:inherit;cursor:pointer;opacity:.7;padding:0 2px}
.flist .fi button:hover{opacity:1}
button{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border:none;border-radius:6px;padding:5px 10px;cursor:pointer;font-size:12px}
button:hover{background:var(--vscode-button-secondaryHoverBackground)}
button.pri{background:var(--vscode-button-background);color:var(--vscode-button-foreground);font-weight:600;padding:6px 16px}
button.pri:hover{background:var(--vscode-button-hoverBackground)}
button:disabled{opacity:.4;cursor:default}
.ico{width:28px;height:28px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--b);background:transparent;color:inherit;border-radius:7px;font-size:13px}
.ico:hover:not(:disabled){border-color:var(--acc);background:transparent}
.row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.seg{display:inline-flex;border:1px solid var(--b);border-radius:7px;overflow:hidden}
.seg label{display:flex;align-items:center;padding:4px 10px;font-size:12px;cursor:pointer;border-right:1px solid var(--b);user-select:none}
.seg label:last-child{border-right:none}
.seg input{display:none}
.seg label:has(input:checked){background:var(--sel);color:var(--vscode-list-activeSelectionForeground,inherit)}
.mini{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--b);border-radius:999px;padding:1px 4px 1px 9px;font-size:11.5px}
.mini[hidden]{display:none}
.mini input{width:30px;border:none;background:transparent;text-align:center;padding:2px}
.togg{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--b);border-radius:999px;padding:3px 9px;font-size:11.5px;cursor:pointer}
.togg:has(input:checked){border-color:var(--acc);background:var(--sel)}
.togg input{margin:0}
.hint{color:var(--mut);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.warn{color:var(--warn);font-size:11.5px}
.doms{display:flex;gap:4px;flex-wrap:wrap}
.doms button{padding:2px 9px;border-radius:999px;border:1px solid var(--b);background:transparent;color:inherit;font-size:11px}
.doms button.on{border-color:var(--acc);background:var(--sel);font-weight:600}
.list{flex:1;min-height:80px;overflow:auto;padding:4px 6px}
.it{display:flex;gap:7px;align-items:center;padding:4px 6px;border-radius:6px;cursor:pointer}
.it:hover{background:var(--vscode-list-hoverBackground)}
.it:has(input:checked){background:var(--sel)}
.it b{font-weight:600;min-width:66px}
.it .t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mut)}
.it .f{width:7px;height:7px;border-radius:50%;background:var(--b)}
.it .f.y{background:var(--ok)}
.it .nm{font-size:10px;padding:0 5px;border:1px solid var(--warn);border-radius:8px;color:var(--warn);white-space:nowrap}
.go{padding:10px 12px;border-top:1px solid var(--b);display:flex;flex-direction:column;gap:8px}
.head{display:flex;align-items:center;gap:8px;padding:9px 14px;border-bottom:1px solid var(--b);flex-wrap:wrap}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block;background:var(--b);flex:none}
.d-run{background:var(--run);box-shadow:0 0 0 3px rgba(88,166,255,.2)}.d-done{background:var(--ok)}.d-fail{background:var(--bad)}.d-warn,.d-hold,.d-cancel,.d-busy,.d-admit,.d-pausing,.d-paused,.d-interrupted,.d-stopped{background:var(--warn)}
.note{color:var(--warn);font-size:11.5px}.note.bad{color:var(--bad)}
.grid{flex:1;min-height:60px;overflow:auto;padding:12px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;align-content:start}
.card{background:var(--card);border:1px solid var(--b);border-radius:10px;padding:11px 12px;cursor:pointer;display:flex;flex-direction:column;gap:6px;min-width:0}
.card:hover{border-color:var(--acc)}.card.sel{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}
.card .top{display:flex;align-items:center;gap:8px}
.card .id{font-weight:700;font-size:13.5px}
.card .st{font-size:11px;color:var(--mut)}
.card .tm{font-size:11px;color:var(--mut);white-space:nowrap;flex:none}
.ring{--p:0;width:42px;height:42px;border-radius:50%;background:conic-gradient(var(--run) calc(var(--p)*1%),var(--b) 0);display:grid;place-items:center;margin-left:auto;flex:none}
.ring.done{background:conic-gradient(var(--ok) 100%,var(--b) 0)}.ring.fail{background:conic-gradient(var(--bad) calc(var(--p)*1%),var(--b) 0)}
.ring b{width:32px;height:32px;border-radius:50%;background:var(--vscode-editor-background);display:grid;place-items:center;font-size:10.5px;font-weight:600}
.card .stage{font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.card .clt{font-size:11px;display:flex;flex-direction:column;gap:2px}.card .clt .clb{height:4px;border-radius:2px;background:var(--b);overflow:hidden}.card .clt .clb i{display:block;height:100%;background:var(--ok)}.card .clt.over .clb i{background:var(--vscode-editorWarning-foreground,#d29922)}.card .clt.over .cltx{color:var(--vscode-editorWarning-foreground,#d29922)}
.card .prog{font-size:11px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.card .unv{font-size:11px;font-weight:600;color:var(--warn);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.card .unv.ok{color:var(--ok)} /* 2026-11-20 미검증 건수 */
.card .vd{font-size:11.5px;font-weight:600;color:var(--warn);overflow-wrap:anywhere}.card .vd.ok{color:var(--ok)}.card .vdn{font-size:11.5px;overflow-wrap:anywhere} /* 개선안 20261130233510_VISION_2: 좁은 폭에서 줄바꿈 */
.card .why{font-size:11px;color:var(--bad);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.card .why.ok{color:var(--mut)}
.card .frow{display:flex;gap:6px;margin-top:4px;flex-wrap:wrap}.card .frb{font-size:11px;padding:2px 8px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* 2026-11-23 사용자: 카드를 누르면 상세 프로세스(단계별 진행). 사용자 매뉴얼처럼 Workbench 에서 볼 수 없는 모듈 업무는 자동으로 펼침 */
.detail{display:none;position:relative;flex:0 1 auto;max-height:50%;min-height:80px;overflow:auto;border-top:1px solid var(--b);padding:8px 14px 10px}#dClose{position:absolute;top:6px;right:10px}
.right.dOpen .detail{display:block}.right.dOpen .grid{flex:0 1 auto;max-height:38%}.right.dOpen.dBig .grid{flex:none;max-height:none}.right.dOpen .log{height:20%}.right.dOpen.dBig .detail{flex:1 1 auto;max-height:none}
.dh{display:flex;align-items:center;gap:4px 8px;flex-wrap:wrap;font-size:12px;margin-bottom:6px;padding-right:34px}.dh b{font-size:13px}.dh .hint{color:var(--mut)}
.dbar{height:4px;border-radius:2px;background:var(--b);overflow:hidden;margin:2px 0 8px}.dbar i{display:block;height:100%;background:var(--run)}.dbar i.ok{background:var(--ok)}.dbar i.bad{background:var(--bad)}
.fs{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:6px;font-size:12px}.fs+.fs,.fsx+.fs{margin-top:2px}
.fs .fi{width:16px;text-align:center;flex:none;font-weight:700}.fs .fn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fs .fa{font-size:10.5px;padding:1px 6px;border-radius:8px;border:1px solid var(--b);color:var(--mut);flex:none}.fs .fa.ai{border-color:var(--acc);color:var(--acc)}.fs .ft{font-size:11px;color:var(--mut);flex:none;min-width:64px;text-align:right}
.fs.f-run,.fs.f-repair{background:color-mix(in srgb,var(--run) 14%,transparent)}.fs.f-run .fi,.fs.f-repair .fi{color:var(--run)}.fs.f-ok .fi{color:var(--ok)}.fs.f-warn .fi,.fs.f-hold .fi,.fs.f-cut .fi{color:var(--warn)}.fs.f-fail{background:color-mix(in srgb,var(--bad) 12%,transparent)}.fs.f-fail .fi{color:var(--bad)}.fs.f-wait,.fs.f-skip,.fs.f-notrun{color:var(--mut)}
.fsx{margin:0 0 2px 32px;font-size:11px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fsx.bad{color:var(--bad);white-space:normal}
.dfoot{margin-top:8px;font-size:11.5px}.dfoot .out{margin-top:3px}
@keyframes dpulse{50%{opacity:.35}}.fs.f-run .fi,.fs.f-repair .fi{animation:dpulse 1.2s ease-in-out infinite}
.card .meta{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--mut)}
.card .meta .lk{opacity:.75}.card .meta .lk:hover{opacity:1}
.actor.claude{color:var(--cl)}
a.lk{color:var(--vscode-textLink-foreground);cursor:pointer;text-decoration:none}
.card:focus-visible,.card a.lk:focus-visible,#detail a.lk:focus-visible{outline:2px solid var(--vscode-focusBorder);outline-offset:1px} /* 2026-11-29 개선안 20261129140136_VISION: 키보드로 고른 카드, 링크 테두리 */
.empty{color:var(--mut);padding:14px}
.log{height:30%;min-height:90px;overflow:auto;border-top:1px solid var(--b);font-family:var(--vscode-editor-font-family,monospace);font-size:11.5px;white-space:pre-wrap;word-break:break-all;padding:8px 14px;line-height:1.45}
.log .md{white-space:normal;word-break:normal;font-family:var(--vscode-font-family);font-size:12px;line-height:1.5;margin:4px 0 6px;padding:4px 8px;border-left:2px solid var(--vscode-focusBorder);background:rgba(127,127,127,.05)}
.log .md .mdh{font-weight:600;margin:6px 0 3px}.log .md .mdh1{font-size:14px}.log .md .mdh2{font-size:13px}.log .md .mdh3,.log .md .mdh4{font-size:12px}
.log .md .mdp{margin:2px 0 5px}.log .md .mdlist{margin:2px 0 5px;padding-left:20px}.log .md li{margin:1px 0}
.log .md .mdc{font-family:var(--vscode-editor-font-family,monospace);font-size:11px;background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.12));padding:0 3px;border-radius:3px}
.log .md .mdpre{font-family:var(--vscode-editor-font-family,monospace);font-size:11px;background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.1));padding:6px 8px;border-radius:4px;overflow:auto;white-space:pre;margin:4px 0}
.log .md .mdtw{overflow:auto;margin:4px 0}.log .md .mdt{border-collapse:collapse;font-size:11.5px}.log .md .mdt th,.log .md .mdt td{border:1px solid var(--b);padding:2px 6px;text-align:left;vertical-align:top}.log .md .mdt th{background:rgba(127,127,127,.1)}
.log .md .mdq{margin:4px 0;padding:2px 8px;border-left:3px solid var(--vscode-focusBorder);opacity:.9}.log .md .mdhr{border:0;border-top:1px solid var(--b);margin:6px 0}
.log .md a.mdl{color:var(--vscode-textLink-foreground,#58a6ff);cursor:pointer;text-decoration:none}.log .md a.mdl:hover{text-decoration:underline}
.logh{display:flex;align-items:center;gap:8px;padding:4px 14px;border-top:1px solid var(--b);font-size:11px;color:var(--mut)}
@media (max-width:760px){.main{flex-direction:column}.side{width:auto !important;border-right:none;border-bottom:1px solid var(--b)}.split{display:none}}
@media (max-width:760px){.main.hasRun .right{order:-1}.main.hasRun .side{max-height:45%}} /* 2026-12-01 개선안 20261130131850_SELF(R303): 좁은 창에서 실행 중 작업이 있으면 오른쪽 영역을 위로, 왼쪽 영역 높이 45% */
.ico.hot:not(:disabled){background:var(--vscode-button-background);color:var(--vscode-button-foreground);border-color:transparent}
.head{position:relative;z-index:5}
.jam{position:relative;display:inline-flex}
.jam #jamBtn{width:auto;padding:0 5px;gap:2px}
.jam #jamBtn[aria-expanded=true]{border-color:var(--acc)}
.jamm{display:none;position:absolute;top:calc(100% + 6px);right:0;z-index:20;min-width:190px;padding:5px;flex-direction:column;gap:1px;border-radius:12px;border:1px solid var(--b);background:var(--vscode-menu-background,var(--vscode-editorWidget-background,var(--vscode-editor-background,#fff)));color:var(--vscode-menu-foreground,inherit);box-shadow:0 10px 28px -8px rgba(0,0,0,.55)}
.jamm.on{display:flex}
.jait{display:flex;align-items:center;gap:9px;width:100%;padding:6px 9px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:12px;text-align:left;cursor:pointer;white-space:nowrap}
.jait:hover:not(:disabled),.jait:focus-visible{background:var(--vscode-list-hoverBackground,rgba(127,127,127,.15));outline:none}
.jait:disabled{opacity:.45;cursor:default}
.jait .ji{width:16px;flex:none;text-align:center}.jait .ji svg{width:14px;height:14px;display:inline-block;vertical-align:-2px;fill:none;stroke:var(--acc);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
/* ── 2026-11-20 사용자: VMW 프리미엄 글래스모피즘(은은한 색감) · VMO 와 같은 변수 ── */
:root{--acc:color-mix(in srgb,var(--vscode-focusBorder,#4c9aff) 58%,#8b93a7);--a1:color-mix(in srgb,var(--vscode-charts-blue,#3794ff) 58%,#8b93a7);--a2:color-mix(in srgb,var(--vscode-charts-purple,#a371f7) 55%,#8b93a7);--a3:color-mix(in srgb,var(--vscode-charts-green,#3fb9a8) 50%,#8b93a7);
  --run:color-mix(in srgb,var(--vscode-charts-blue,#58a6ff) 62%,#8b93a7);--cl:color-mix(in srgb,var(--vscode-charts-purple,#a371f7) 62%,#8b93a7);
  --ok:${require('./webview-kit').OK_COLOR};--warn:color-mix(in srgb,var(--vscode-editorWarning-foreground,#d29922) 72%,#8b93a7);--bad:color-mix(in srgb,var(--vscode-errorForeground,#f85149) 70%,#8b93a7);
  --fg:var(--vscode-foreground);--b:color-mix(in srgb,var(--fg) 12%,transparent);--sel:color-mix(in srgb,var(--a1) 20%,transparent);
  --gx1:color-mix(in srgb,var(--fg) 7.5%,transparent);--gx0:color-mix(in srgb,var(--fg) 3%,transparent);--gxb:color-mix(in srgb,var(--fg) 12%,transparent);
  --gxh:inset 0 1px 0 rgba(255,255,255,.10),inset 0 -1px 0 rgba(255,255,255,.02);--gxs:0 16px 40px -18px rgba(0,0,0,.55),0 2px 6px rgba(0,0,0,.18)}
.vscode-light{--gxh:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -1px 0 rgba(255,255,255,.3);--gxs:0 14px 36px -18px rgba(40,60,120,.26),0 2px 6px rgba(40,60,120,.06);--gx1:color-mix(in srgb,#fff 62%,transparent);--gx0:color-mix(in srgb,#fff 40%,transparent);--gxb:color-mix(in srgb,#fff 85%,transparent);--b:color-mix(in srgb,var(--fg) 14%,transparent)}
body{background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--vscode-editor-background) 92%,#24304d),var(--vscode-editor-background) 70%)}
.vmo-aur{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.vmo-aur i{position:absolute;border-radius:50%;filter:blur(90px);opacity:.24;animation:vmoDrift 30s ease-in-out infinite alternate}
.vmo-aur i:nth-child(1){width:600px;height:600px;left:-160px;top:-240px;background:var(--a1)}
.vmo-aur i:nth-child(2){width:520px;height:520px;right:-170px;top:-140px;background:var(--a2);animation-duration:36s}
.vmo-aur i:nth-child(3){width:440px;height:440px;left:36%;bottom:-260px;background:var(--a3);opacity:.14;animation-duration:42s}
.vscode-light .vmo-aur i{opacity:.14}.vscode-light .vmo-aur i:nth-child(3){opacity:.09}
@keyframes vmoDrift{to{transform:translate(50px,34px) scale(1.06)}}
@media (prefers-reduced-motion:reduce){.vmo-aur i{animation:none}}
/* 유리 면: 왼쪽 설정 패널 · 오른쪽 머리줄 · 화면 카드 · 로그 */
.main{padding:8px 8px 0;gap:6px}
.side,.head,.card,.logwrap{background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);border:1px solid var(--gxb);-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%);box-shadow:var(--gxs),var(--gxh)}
.side{border-radius:16px;overflow-x:hidden;overflow-y:auto}.side .go{position:sticky;bottom:0;z-index:1;background:var(--vscode-editor-background)} /* 2026-11-30 개선안 20261130071220_SELF: 넘치면 왼쪽 영역 안 스크롤, 시작 단추는 아래 고정 */
.side .sec,.side .go{border-color:var(--gxb)}
.split{margin-left:-4px;border-radius:4px}
.right{gap:0}
.head{margin:0 6px 4px;border-radius:14px;padding:7px 12px}
.grid{padding:10px 6px 12px;gap:12px}
.card{border-radius:14px;padding:12px 13px}
.card:hover{border-color:color-mix(in srgb,var(--a2) 32%,var(--gxb));box-shadow:0 10px 24px -14px rgba(0,0,0,.6),var(--gxh);transform:translateY(-1px)}
.card.sel{border-color:color-mix(in srgb,var(--a1) 55%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--a1) 45%,transparent) inset,var(--gxs),var(--gxh)}
.card{transition:transform .15s ease,box-shadow .15s ease,border-color .15s ease}
.ring{background:conic-gradient(var(--run) calc(var(--p)*1%),color-mix(in srgb,var(--fg) 10%,transparent) 0)}
.ring.done{background:conic-gradient(var(--ok) 100%,transparent 0)}.ring.fail{background:conic-gradient(var(--bad) calc(var(--p)*1%),color-mix(in srgb,var(--fg) 10%,transparent) 0)}
.ring b{background:color-mix(in srgb,var(--vscode-editor-background) 88%,transparent)}
.d-run{box-shadow:0 0 0 3px color-mix(in srgb,var(--run) 18%,transparent)}
.logwrap{margin:6px 14px 8px;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;height:30%;min-height:110px}
/* 2026-11-30 개선안 20261130071222_SELF(R179): 로그 위 경계 막대. 끌어서 정한 높이(logSet)는 상세 펼침(dOpen, dBig)에서도 같고 자리가 모자라면 카드, 상세가 먼저 줄어듦 */
.hsplit{flex:none;height:7px;margin:auto 14px 0;border-radius:4px;cursor:row-resize;touch-action:none}.hsplit:hover,.hsplit.drag{background:var(--vscode-focusBorder,#007fd4);opacity:.6}.hsplit+.logwrap{margin-top:0;max-height:70vh}
.right.logSet.dOpen .grid,.right.logSet.dOpen .detail{flex:0 1000 auto}.right.logSet.dOpen.dBig .detail{flex:1 1000 0}
.logwrap .logh{border-top:none;border-bottom:1px solid var(--gxb)}
.logwrap .log{height:auto;flex:1;min-height:0;border-top:none}
#log>*{zoom:var(--cz,1)} /* 2026-12-17 R408: Ctrl+휠 배율(webview-kit.js kitZoom) */
.cztip{position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:50;padding:2px 10px;border-radius:10px;font-size:11px;background:var(--vscode-editorWidget-background,#252526);color:var(--vscode-foreground);border:1px solid rgba(128,128,128,.35);box-shadow:0 2px 8px rgba(0,0,0,.3);pointer-events:none}.cztip[hidden]{display:none}
/* 컨트롤 */
.chip,.mini,.togg,.doms button{border-color:var(--gxb);background:var(--gx0);box-shadow:var(--gxh)}
.seg{border-color:var(--gxb);border-radius:9px;background:var(--gx0)}
.seg label{border-right-color:var(--gxb)}
.seg label:has(input:checked),.togg:has(input:checked),.doms button.on{background:linear-gradient(160deg,color-mix(in srgb,var(--fg) 13%,transparent),color-mix(in srgb,var(--fg) 5%,transparent));border-color:var(--gxb);box-shadow:var(--gxh)}
.vscode-light .seg label:has(input:checked),.vscode-light .doms button.on{background:linear-gradient(160deg,#fff,color-mix(in srgb,#fff 70%,transparent))}
.ico{border-color:var(--gxb);background:var(--gx0);box-shadow:var(--gxh);border-radius:8px}
.ico:hover:not(:disabled){border-color:color-mix(in srgb,var(--a1) 45%,var(--gxb));background:var(--gx1)}
button.pri{border-radius:9px;box-shadow:0 6px 16px -8px color-mix(in srgb,var(--vscode-button-background) 70%,transparent)}
select,input[type=text],input[type=date]{border-radius:8px;background:color-mix(in srgb,var(--vscode-input-background) 80%,transparent)}
.mini input{background:transparent}
.it{border-radius:8px}
.it:has(input:checked){background:var(--sel)}
.list::-webkit-scrollbar,.grid::-webkit-scrollbar,.log::-webkit-scrollbar{width:8px;height:8px}
.list::-webkit-scrollbar-thumb,.grid::-webkit-scrollbar-thumb,.log::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--fg) 14%,transparent);border-radius:8px}
@media (max-width:760px){.main{padding:6px 6px 0}.side{border-radius:14px}}
@media (prefers-reduced-transparency:reduce){.vmo-aur{display:none}.side,.head,.card,.logwrap{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--vscode-editor-background)}}
</style></head><body>
<div class="vmo-aur" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="main">
 <div class="side">
  <div class="sec"><h4>${T('업무', 'Job')}<span class="sp"></span><span class="chip" id="mode" title="${T('작업 모드', 'Work mode')}"></span></h4>
    <select id="item"></select>
    <div class="hint" id="itemInfo"></div>
    <div class="warn" id="itemWarn" style="display:none"></div>
    <div class="row" id="askRow" style="display:none"><label class="togg" title=""><input type="checkbox" id="ask"> 🤖 <span id="askTxt" class="hint" style="max-width:220px"></span></label></div>
  </div>
  <div class="sec"><h4>${T('실행', 'Run')}</h4>
    <div class="row"><span class="seg"><label title="${T('부하가 허용하면 동시', 'Parallel if load allows')}"><input type="radio" name="md" value="par" checked>⇉ ${T('동시', 'Parallel')}</label><label title="${T('순차(화면 1개씩)', 'Sequential')}"><input type="radio" name="md" value="seq">→ ${T('순차', 'Serial')}</label></span>
      <span class="mini" title="${T('동시에 돌릴 최대 화면 수', 'Max screens at once')}">${T('최대', 'max')}<input type="text" id="mp" value="3"></span></div>
    <div class="row"><span class="seg"><label title="${T('실패한 화면은 표시하고 다음 화면 계속', 'Continue after a failure')}"><input type="radio" name="of" value="continue" checked>⏭ ${T('계속', 'Continue')}</label><label title="${T('첫 실패에서 중단', 'Stop at first failure')}"><input type="radio" name="of" value="stop">⏹ ${T('중단', 'Stop')}</label></span></div>
    <div class="hint" id="parInfo"></div>
  </div>
  <div class="sec" id="modSec" style="display:none"><h4>${T('모듈', 'Modules')} <small id="mcnt"></small></h4>
    <div class="row" id="rselMod"></div>
    <div class="row" id="mods"></div>
    <div id="jin"></div>
  </div>
  <div class="sec" id="scrSec" style="border-bottom:none;padding-bottom:6px"><h4>${T('화면', 'Screens')} <small id="cnt"></small></h4>
    <div id="jinScr"></div>
    <div class="row"><input type="text" id="q" placeholder="🔍 ${T('ID · 이름', 'id · name')}" style="flex:1">
      <select id="flt" title="${T('필터', 'Filter')}" style="width:76px"><option value="">${T('전체', 'All')}</option><option value="sel">${T('선택한 것', 'Selected')}</option><option value="pack">${T('분석 자료 있음', 'Has fact pack')}</option><option value="nopack">${T('분석 자료 없음', 'No fact pack')}</option><option value="page">${T('화면 생성됨', 'Page generated')}</option><option value="nopage">${T('화면 없음', 'No page')}</option><option value="chk">${T('CheckList 있음', 'Has CheckList')}</option><option value="nochk">${T('CheckList 없음', 'No CheckList')}</option></select></div>
    <div class="doms" id="doms"></div>
    <div class="row"><button class="ico" id="all" title="${T('보이는 것 전체 선택', 'Select shown')}">☑</button><button class="ico" id="none" title="${T('보이는 것 해제', 'Clear shown')}">☐</button><button class="ico" id="clr" title="${T('전체 해제', 'Clear all')}">✕</button><button class="ico" id="asis" title="${T('AS-IS DB(.env.asis)의 사용 중 프로그램 목록을 더함', 'Add programs from the AS-IS DB')}">＋</button>
      <select id="rsel" title="${T('최근에 시작한 업무와 화면 선택을 다시 불러옴', 'Recall a recent selection')}" style="flex:1"><option value="">${T('최근 선택', 'Recent selection')}</option></select></div>
  </div>
  <div class="list" id="list"><div class="empty">${T('화면 목록을 읽는 중', 'Loading')}</div></div>
  <div class="go">
    <div class="row" id="pasteRow"><input type="text" id="paste" placeholder="${T('화면 ID 붙여넣기', 'Paste screen ids')}" style="flex:1" title="${T('예: SCP0111 SSP0014, DMF0042', 'e.g. SCP0111 SSP0014')}"><button class="ico" id="add" title="${T('더하기', 'Add')}">↵</button></div>
    <div class="row"><span id="selTxt" class="hint" style="flex:1"></span><button class="pri" id="go" disabled>▶ ${T('시작', 'Start')}</button></div>
  </div>
 </div>
 <div class="split" id="split" role="separator" aria-orientation="vertical" title="${T('끌어서 왼쪽·오른쪽 너비 조정 · 두 번 누르면 기본 너비', 'Drag to resize · double-click to reset')}"></div>
 <div class="right">
  <div class="head"><button class="ico sideT" id="bSide" title="${T('왼쪽 영역 접기', 'Collapse left panel')}" aria-label="${T('왼쪽 영역 접기', 'Collapse left panel')}" aria-expanded="true">◀</button><span class="hint" id="projHead">${T('프로젝트', 'Project')}: ${escH(projOfP(p).name)}</span><span class="chip"><span class="dot" id="jdot"></span><span id="jst">${T('작업 없음', 'No job')}</span></span><span id="jc" class="hint"></span><span id="jel" class="hint"></span><span id="jt" class="hint" style="max-width:40%"><small id="jm"></small></span><span class="mini" id="jpar" hidden title="${T('이 작업의 동시·순차와 최대 화면 수. 바꾸면 진행 중 작업에 바로 적용함(새 작업 설정과 따로)', 'Parallel and max screens of this job. Applied to the running job at once')}"><select id="jmd" aria-label="${T('이 작업 진행 방식', 'This job mode')}"><option value="par">⇉ ${T('동시', 'Parallel')}</option><option value="seq">→ ${T('순차', 'Serial')}</option></select>${T('최대', 'max')}<input type="text" id="jmp" aria-label="${T('이 작업 최대 화면 수', 'This job max screens')}"></span><span class="sp"></span><span class="note" id="note"></span>
    <span class="jam"><button class="ico" id="jamBtn" aria-haspopup="menu" aria-expanded="false" title="${T('작업 조작', 'Job actions')}" aria-label="${T('작업 조작', 'Job actions')}">⏯<svg viewBox="0 0 10 10" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 3.5l3 3 3-3"/></svg></button><span class="jamm" id="jamMenu" role="menu"><button class="jait" role="menuitem" id="bPause" disabled title="${T('일시 중지(실행 중 화면은 끝까지)', 'Pause')}"><span class="ji">⏸</span><span>${T('일시 중지', 'Pause')}</span></button><button class="jait" role="menuitem" id="bStop" disabled title="${T('중지', 'Stop')}"><span class="ji">⏹</span><span>${T('중지', 'Stop')}</span></button><button class="jait" role="menuitem" id="bRetry" disabled title="${T('실패분만 다시', 'Retry failed')}"><span class="ji">↻</span><span>${T('실패분만 다시', 'Retry failed')}</span></button><button class="jait" role="menuitem" id="bResume" disabled title="${T('작업 재개: 창 다시 로드로 끊긴 화면은 끊긴 단계부터, 시작 전 화면은 처음부터', 'Resume: interrupted screens from the cut step')}"><span class="ji">⏵</span><span>${T('작업 재개', 'Resume')}</span></button><button class="jait" role="menuitem" id="bSum" disabled title="${T('요약 열기', 'Summary')}"><span class="ji"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.5h5.5L12.5 4.5v10h-8.5z"/><path d="M9.5 1.5v3h3M6 8h4.5M6 11h4.5"/></svg></span><span>${T('요약 열기', 'Summary')}</span></button><button class="jait" role="menuitem" id="bDel" disabled title="${T('작업 삭제: 실행 중이면 중지한 뒤 삭제. 목록과 재개 기록에서 지워져 재개할 수 없음', 'Delete job (stops first). Cannot be resumed')}"><span class="ji"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 10h6.6L12 4M6.8 6.5v5M9.2 6.5v5"/></svg></span><span>${T('작업 삭제', 'Delete job')}</span></button></span></span>
    <select id="recent" title="${T('최근 작업 열기', 'Open a recent job')}" style="width:120px"><option value="">◷ ${T('최근 작업', 'Recent jobs')}</option></select></div>
  <div id="runBar" class="runbar" role="tablist" aria-label="${T('실행 중 작업', 'Running jobs')}" hidden></div>
  <div id="jn" class="note" style="padding:0 14px"></div>
  <div class="grid" id="grid"><div class="empty" id="noJob">${T('왼쪽에서 업무와 화면을 고르고 시작', 'Pick a job and screens, then start')}</div></div>
  <div class="detail" id="detail" aria-live="polite"></div>
  <div class="hsplit" id="hsplit" role="separator" aria-orientation="horizontal" title="${T('끌어서 로그 높이 조정 · 두 번 누르면 기본 높이', 'Drag to resize the log · double-click to reset')}"></div>
  <div class="logwrap"><div class="logh"><span>≡ ${T('로그', 'Log')}</span><b id="logWho"></b></div>
  <div class="log" id="log"></div></div>
 </div>
</div>
<script>
const vscode = acquireVsCodeApi(); /* 2026-11-20 사용자 지시 'VMW 의 왼쪽 영역을 펴기/닫기': 접은 상태는 웹뷰 상태(vscode.setState)에 남겨 창을 다시 열어도 유지 */ function paintSide(off){ const m=document.querySelector('.main'); const b=document.getElementById('bSide'); if(!m||!b) return; m.classList.toggle('sideOff',!!off); b.textContent=off?'▶':'◀'; const t=off?(KO?'왼쪽 영역 펴기':'Expand left panel'):(KO?'왼쪽 영역 접기':'Collapse left panel'); b.title=t; b.setAttribute('aria-label',t); b.setAttribute('aria-expanded',off?'false':'true'); } function sideState(){ try { return !!((vscode.getState()||{}).sideOff); } catch(e){ return false; } } function sideW(){ try { return Number((vscode.getState()||{}).sideW)||0; } catch(e){ return 0; } } function setSideW(w){ const sd=document.querySelector('.side'); if(!sd) return; const max=Math.max(260,Math.round(window.innerWidth*0.7)); const v=Math.max(220,Math.min(max,Math.round(w))); sd.style.width=v+'px'; return v; } window.addEventListener('DOMContentLoaded',function(){ if(sideW()) setSideW(sideW()); const sp=document.getElementById('split'); if(sp){ let x0=0,w0=0; const mv=function(e){ setSideW(w0+(e.clientX-x0)); }; const up=function(){ document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up); sp.classList.remove('drag'); document.body.classList.remove('resizing'); const w=document.querySelector('.side').getBoundingClientRect().width; try { vscode.setState(Object.assign({}, vscode.getState()||{}, { sideW: Math.round(w) })); } catch(e){} }; sp.addEventListener('mousedown',function(e){ e.preventDefault(); x0=e.clientX; w0=document.querySelector('.side').getBoundingClientRect().width; sp.classList.add('drag'); document.body.classList.add('resizing'); document.addEventListener('mousemove',mv); document.addEventListener('mouseup',up); }); sp.addEventListener('dblclick',function(){ const sd=document.querySelector('.side'); sd.style.width=''; try { const st=Object.assign({}, vscode.getState()||{}); delete st.sideW; vscode.setState(st); } catch(e){} }); } paintSide(sideState()); const b=document.getElementById('bSide'); if(b) b.onclick=function(){ const off=!document.querySelector('.main').classList.contains('sideOff'); try { vscode.setState(Object.assign({}, vscode.getState()||{}, { sideOff: off })); } catch(e){} paintSide(off); }; }); ${require('./orch-errlog').webviewSnippet('vscode')} const $ = id => document.getElementById(id); const KO = ${ko ? 'true' : 'false'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let items=[], screens=[], sel=new Set(), dom='', job=null, logScreen='';
/* 2026-11-23 사용자 매뉴얼: 모듈 단위 업무(unit module) = 화면 목록 대신 모듈 체크 + 입력 칸(jobInputs). 입력값은 웹뷰 상태(jin)에 남김 */
/* 개선안 20261202171748_SELF: 입력값 칸 = 프로젝트 id 별(NSCM = 종전 jin, 그 밖 = jin:<id>). 'project' 메시지로 칸을 바꿈 */
let PID=${JSON.stringify(projOfP(p).id).replace(/</g, '\\u003c')}; const jinKey=()=>(!PID||String(PID).toUpperCase()==='NSCM')?'jin':'jin:'+PID;
const modSel=new Set(); let JIN={}; try{ JIN=(vscode.getState()||{})[jinKey()]||{}; }catch(e){}
function curItem(){ return items.find(x=>x.label===$('item').value)||null; }
function isMod(){ const it=curItem(); return !!(it&&it.unit==='module'); }
function today(){ const d=new Date(), t=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+t(d.getMonth()+1)+'-'+t(d.getDate()); }
function saveJin(){ try{ const s0=vscode.getState()||{}; s0[jinKey()]=JIN; vscode.setState(s0); }catch(e){} }
function jinVal(f){ const k=f.name; if(f.multi){ const v=JIN[k]; if(v==null&&Array.isArray(f.default)) return f.default.slice(); return Array.isArray(v)?v:(v?[String(v)]:[]); } if(JIN[k]!=null&&JIN[k]!=='') return JIN[k]; return f.type==='date'?today():(f.default||''); }
function baseName(p){ const a=String(p).split(String.fromCharCode(92)).join('/').split('/'); return a[a.length-1]||p; }
/* 2026-11-23 사용자: 모듈 업무에서 최근 선택을 고를 수 없음(화면 영역과 같이 숨겨짐) → 모듈 업무면 최근 선택 목록을 모듈 영역으로 옮김 */
let RSEL_HOME=null; function placeRsel(on){ const r=$('rsel'); if(!r) return; if(!RSEL_HOME) RSEL_HOME={p:r.parentNode,n:r.nextSibling}; if(on){ if(r.parentNode!==$('rselMod')){ $('rselMod').appendChild(r); r.style.flex='1'; } } else if(r.parentNode!==RSEL_HOME.p){ RSEL_HOME.p.insertBefore(r,RSEL_HOME.n); } }
function paintMod(){ const it=curItem(); const on=isMod(); placeRsel(on); { const sd=document.querySelector('.side'); if(sd) sd.classList.toggle('modOn',on); } $('modSec').style.display=on?'':'none'; $('scrSec').style.display=on?'none':''; $('list').style.display=on?'none':''; $('pasteRow').style.display=on?'none':'';
  /* 2026-11-24 VM 소개 자료: 모듈 자리에 대상(EXEC, DEV, SHARE) = moduleLabels 로 한글 이름 표시 */
  $('jinScr').innerHTML=''; $('jin').innerHTML=''; if(!it) return; const JB=$(on?'jin':'jinScr'); /* 2026-11-30 화면 단위 업무(UI 설계서)도 입력칸 */ const ML=it.moduleLabels||{}; $('mods').innerHTML=(it.modules||[]).map(m=>'<label class="togg" title="'+esc(m)+'"><input type="checkbox" data-m="'+esc(m)+'"'+(modSel.has(m)?' checked':'')+'> '+esc(ML[m]||m)+'</label>').join(' ');
  $('mods').querySelectorAll('input[data-m]').forEach(b=>b.onchange=()=>{ if(b.checked) modSel.add(b.dataset.m); else modSel.delete(b.dataset.m); paintSel(); });
  JB.innerHTML=(it.jobInputs||[]).map(f=>{ const lb=esc(KO?(f.label||f.name):(f.label_en||f.label||f.name)); const v=esc(jinVal(f));
    if(f.type==='file'&&f.multi){ const arr=jinVal(f); return '<div class="row" style="align-items:flex-start"><span class="hint" style="width:118px;flex:none;padding-top:4px" title="'+lb+'">'+lb+'</span><div class="flist">'+(arr.length?arr.map((x,i)=>'<div class="fi"><span title="'+esc(x)+'">'+esc(baseName(x))+'</span><button data-rm="'+esc(f.name)+'" data-i="'+i+'" title="'+(KO?'빼기':'Remove')+'">✕</button></div>').join(''):'<span class="hint">'+(KO?'파일 없음 · … 로 추가(여러 개 선택 가능)':'No files · add with …')+'</span>')+'</div><button class="ico" data-pick="'+esc(f.name)+'" title="'+(KO?'추가(여러 개 선택 가능)':'Add files')+'">…</button></div>'; }
    /* 2026-11-24 선택형 입력: checks = 여러 개 고름(값 목록), select = 하나 고름. options = [{v, label}] */
    if(f.type==='checks'){ const arr=jinVal(f); return '<div class="row" style="align-items:flex-start;flex-wrap:wrap"><span class="hint" style="width:118px;flex:none;padding-top:2px" title="'+lb+'">'+lb+'</span><div style="flex:1;display:flex;flex-wrap:wrap;gap:4px 10px">'+(f.options||[]).map(o=>'<label class="togg" title="'+esc(o.hint||'')+'"><input type="checkbox" data-ck="'+esc(f.name)+'" value="'+esc(o.v)+'"'+(arr.includes(o.v)?' checked':'')+'> '+esc(KO?(o.label||o.v):(o.label_en||o.label||o.v))+'</label>').join('')+'</div></div>'; }
    if(f.type==='select') return '<div class="row"><span class="hint" style="width:118px;flex:none" title="'+lb+'">'+lb+'</span><select data-in="'+esc(f.name)+'" style="flex:1">'+(f.options||[]).map(o=>'<option value="'+esc(o.v)+'"'+(String(jinVal(f))===String(o.v)?' selected':'')+'>'+esc(KO?(o.label||o.v):(o.label_en||o.label||o.v))+'</option>').join('')+'</select></div>';
    if(f.type==='file') return '<div class="row" title="'+lb+'"><span class="hint" style="width:118px;flex:none" title="'+lb+'">'+lb+'</span><input type="text" data-in="'+esc(f.name)+'" value="'+v+'" style="flex:1" placeholder="'+(KO?'파일 경로':'file path')+'"><button class="ico" data-pick="'+esc(f.name)+'" title="'+(KO?'찾기':'Browse')+'">…</button></div>';
    return '<div class="row"><span class="hint" style="width:118px;flex:none" title="'+lb+'">'+lb+'</span><input type="'+(f.type==='date'?'date':'text')+'" data-in="'+esc(f.name)+'" value="'+v+'" style="flex:1"></div>'; }).join('');
  JB.querySelectorAll('input[data-in]').forEach(e=>e.oninput=()=>{ JIN[e.dataset.in]=e.value; saveJin(); paintSel(); });
  JB.querySelectorAll('select[data-in]').forEach(e=>e.onchange=()=>{ JIN[e.dataset.in]=e.value; saveJin(); paintSel(); });
  JB.querySelectorAll('input[data-ck]').forEach(e=>e.onchange=()=>{ const f=(it.jobInputs||[]).find(x=>x.name===e.dataset.ck)||{}; const arr=jinVal(f).filter(x=>x!==e.value); if(e.checked) arr.push(e.value); JIN[f.name]=(f.options||[]).map(o=>o.v).filter(v=>arr.includes(v)); saveJin(); paintSel(); });
  JB.querySelectorAll('button[data-pick]').forEach(b=>b.onclick=()=>{ const f=(it.jobInputs||[]).find(x=>x.name===b.dataset.pick)||{}; const cur=f.multi?(jinVal(f)[0]||''):(JIN[f.name]||''); vscode.postMessage({type:'pickFile',name:f.name,filters:f.filters||null,many:!!f.multi,cur:cur}); });
  JB.querySelectorAll('button[data-rm]').forEach(b=>b.onclick=()=>{ const f=(it.jobInputs||[]).find(x=>x.name===b.dataset.rm)||{}; const arr=jinVal(f).slice(); arr.splice(+b.dataset.i,1); JIN[f.name]=arr; saveJin(); paintMod(); paintSel(); });
}
function jinMissing(){ const it=curItem(); if(!it) return []; return (it.jobInputs||[]).filter(f=>f.optional!==true&&(f.multi?!jinVal(f).length:!String(jinVal(f)).trim())).map(f=>KO?(f.label||f.name):(f.label_en||f.name)); }
function jinOut(){ const it=curItem(); const o={}; for(const f of (it&&it.jobInputs)||[]){ if(f.multi){ o[f.name]=jinVal(f).slice(); continue; } let v=String(jinVal(f)).trim(); if(f.type==='date') v=fmtDay(v); /* 2026-11-23 Windows 일자 형식 */ o[f.name]=v; } return o; }
const SK = {wait:'대기',busy:'다른 곳에서 실행 중',admit:'입장 대기',run:'실행',done:'완료',warn:'완료(경고)',hold:'확인 필요',fail:'실패',cancel:'중지',skip:'건너뜀',slowhold:'시간 초과 보류',slowskip:'시간 초과 SKIP'}; /* 2026-12-10 사용자 지시 R573: 이름 '사람 확인 필요' → '확인 필요' */
/* 개선안 20261216092312_SELF(R589): 시간 상한으로 멈춘 hold, skip 화면(job-runner s.slow)은 끝나지 않은 화면. 상태 키 slowhold, slowskip */
function isSlow(s){ return !!(s&&s.slow&&(s.status==='hold'||s.status==='skip')); }
function stKey(s){ return isSlow(s)?'slow'+s.status:s.status; }
function stName(s){ const k=stKey(s); return KO?(SK[k]||s.status):k; }
const JK = {idle:'시작 전',running:'실행 중',pausing:'일시 중지 중',paused:'일시 중지',stopped:'중지',interrupted:'중단됨',done:'끝남',broken:'기록 깨짐'}; /* 2026-11-27 broken = job-runner list() 가 job.json 을 읽지 못한 작업(U17 후속) */
function sec(n){ n=Math.max(0,Math.round(n||0)); if(n<60) return n+(KO?'초':'s'); const m=Math.floor(n/60); if(m<60) return m+(KO?'분 ':'m ')+(n%60)+(KO?'초':'s'); return Math.floor(m/60)+(KO?'시간 ':'h ')+(m%60)+(KO?'분':'m'); }
function note(t,bad){ const n=$('note'); n.textContent=t||''; n.className='note'+(bad?' bad':''); if(t) setTimeout(()=>{ if(n.textContent===t) n.textContent=''; }, 8000); }
function shown(){ const q=$('q').value.trim().toUpperCase(); const f=$('flt').value;
  return screens.filter(s=>(!dom||s.dom===dom)&&(!q||s.id.includes(q)||String(s.title).toUpperCase().includes(q))&&(f===''||(f==='pack'&&s.pack)||(f==='nopack'&&!s.pack)||(f==='page'&&s.page)||(f==='nopage'&&!s.page)||(f==='chk'&&s.chk)||(f==='nochk'&&!s.chk)||(f==='sel'&&sel.has(s.id)))); }
function paintList(){ const rows=shown(); $('cnt').textContent=(KO?'보이는 ':'shown ')+rows.length+' / '+screens.length+(KO?' · 선택 ':' · selected ')+sel.size;
  $('list').innerHTML = rows.length ? rows.slice(0,600).map(s=>'<label class="it"><input type="checkbox" data-id="'+s.id+'"'+(sel.has(s.id)?' checked':'')+'><b>'+esc(s.id)+'</b><span class="t" title="'+esc(s.title)+'">'+esc(s.title)+'</span>'+(s.noMenu?'<span class="nm" title="'+(KO?'사내 메뉴(menu.csv)에 없는 ID. 화면 대응표 TO-BE ID 확인':'Not in menu.csv')+'">'+(KO?'메뉴 없음':'No menu')+'</span>':'')+'<span class="f'+(s.pack?' y':'')+'" title="'+(KO?'AS-IS 분석 자료':'fact pack')+'"></span><span class="f'+(s.page?' y':'')+'" title="'+(KO?'TO-BE 화면 생성':'page')+'"></span><span class="f'+(s.chk?' y':'')+'" title="CheckList"></span></label>').join('')+(rows.length>600?'<div class="empty">'+(KO?'600개까지 표시 — 검색으로 좁히세요':'Showing 600')+'</div>':'') : '<div class="empty">'+(KO?'없음':'None')+'</div>';
  $('list').querySelectorAll('input[data-id]').forEach(c=>c.onchange=()=>{ if(c.checked) sel.add(c.dataset.id); else sel.delete(c.dataset.id); paintSel(); });
  paintSel(); uiStat('scr',{received:screens.length,blank:screens.filter(s=>!String(s.title||'').trim()||String(s.title).trim().toUpperCase()===s.id).map(s=>s.id)}); }
/* 개선안 20261121001943_SELF: 그린 목록을 감시(orch-usercheck noteUi)에 보고. 같은 내용은 60초에 1번, 내용이 바뀌면 바로 */
const UIS={};
function uiStat(tab,o){ const k=JSON.stringify(o); const u=UIS[tab]; const t=Date.now(); if(u&&u.k===k&&t-u.t<60000) return; UIS[tab]={k:k,t:t,o:o}; vscode.postMessage(Object.assign({type:'orch:uiStat',tab:tab},o)); }
/* 개선안 20261201212329_SELF: 작업 보고(job)에 실행 중 작업 줄(paintRunBar)에 그린 작업 ID(barIds, 없으면 빈 배열)를 실음. 카드 보고는 JREP 에 두고 줄을 다시 그릴 때 함께 보냄 */
let JREP=null, BARIDS=[];
function jobStat(o){ if(o) JREP=o; if(JREP) uiStat('job',Object.assign({},JREP,{barIds:BARIDS.slice()})); }
setInterval(()=>{ for(const tab of Object.keys(UIS)){ const u=UIS[tab]; if(tab==='card') continue; /* card 는 그릴 때만 보냄(지난 상태 변경 보고를 다시 보내지 않음) */ if(Date.now()-u.t>=60000) uiStat(tab,u.o); } },60000);
/* 2026-12-01 사용자: 같은 업무로 실행 중인 화면은 다시 실행하지 못하게. 누른 뒤 응답이 올 때까지도 막음 */
let goPend=0;
/* 개선안 20261201090238_SELF_2(R319): 작업 재개, 다시 실행도 누르면 started 응답까지 잠금. 15초 뒤 자동 해제 */
let actPend=0;
function actGo(type){ if(actPend||!job) return; actPend=Date.now(); const t0=actPend; setTimeout(()=>{ if(actPend===t0){ actPend=0; paintJob(); } },15000); $('bResume').disabled=true; $('bRetry').disabled=true; vscode.postMessage({type:type,id:job.id}); }
function busyUnits(){ const l=$('item').value; const b=new Set(); for(const j of JOBS) if(j.itemLabel===l) for(const u of j.units||[]) b.add(u); return b; }
function paintGo(a){ const g=$('go'); const b=busyUnits(); const dup=a.filter(x=>b.has(x)); const all=a.length>0&&dup.length===a.length; if(goPend||all) g.disabled=true;
  g.textContent=goPend?(KO?'시작하는 중':'Starting'):all?(KO?'실행 중':'Running'):'▶ '+(KO?'시작':'Start'); if(dup.length) $('selTxt').textContent+=(KO?' · 실행 중이라 제외: ':' · already running: ')+dup.join(', '); }
function paintSel(){ paintSel0(); paintGo(isMod()?((curItem().modules||[]).filter(m=>modSel.has(m))):[...sel]); }
function paintSel0(){ if(isMod()){ const it=curItem(); const a=(it.modules||[]).filter(m=>modSel.has(m)); const miss=jinMissing(); $('selTxt').textContent=a.length?((KO?'모듈 ':'Modules ')+a.join(', ')+(miss.length?(KO?' · 입력 빠짐: ':' · missing: ')+miss.join(', '):'')):(KO?'선택한 모듈 없음':'No modules selected'); $('go').disabled=!a.length||miss.length>0||!!it.disabled; $('mcnt').textContent=a.length+' / '+(it.modules||[]).length; return; }
  const a=[...sel]; $('selTxt').textContent=a.length?(KO?'선택 '+a.length+'개: ':'Selected '+a.length+': ')+a.join(', '):(KO?'선택한 화면 없음':'No screens selected'); { const itx=items.find(x=>x.label===$('item').value); const miss=jinMissing(); if(a.length&&miss.length) $('selTxt').textContent+=(KO?' · 입력 빠짐: ':' · missing: ')+miss.join(', '); $('go').disabled=!a.length||!$('item').value||miss.length>0||!!(itx&&itx.disabled); } $('cnt').textContent=(KO?'보이는 ':'shown ')+shown().length+' / '+screens.length+(KO?' · 선택 ':' · selected ')+sel.size; }
function paintDoms(){ const ds=[...new Set(screens.map(s=>s.dom))].sort(); $('doms').innerHTML='<button data-d=""'+(dom===''?' class="on"':'')+'>'+(KO?'전체':'All')+'</button>'+ds.map(d=>'<button data-d="'+d+'"'+(dom===d?' class="on"':'')+'>'+d+' '+screens.filter(s=>s.dom===d).length+'</button>').join(''); $('doms').querySelectorAll('button').forEach(b=>b.onclick=()=>{dom=b.dataset.d;paintDoms();paintList();}); }
let CFG={maxPar:3,maxClaude:2,cpuMax:80,memMin:3072,memReserve:6144,workerMem:1721,rampSec:120};
/* 2026-12-12 개선안 20261204140252_SELF: 안내 메모리 기준 = job-runner 입장 판정과 같은 식 max(memMin, memReserve) + workerMem */
function memNeed(){ return Math.max(Number(CFG.memMin)||0,Number(CFG.memReserve)||0)+(Number(CFG.workerMem)||0); }
/* 2026-11-30 사용자: 업무별 동시 상한(quick.json maxPar, maxClaude). 없으면 공용 상한 */
function parCap(it){ return (it&&it.maxPar)||CFG.maxPar; }
let mpItem='';
function mpDefault(){ if($('item').value===mpItem) return; mpItem=$('item').value; $('mp').value=String(parCap(curItem())); }
function paintPar(){ const it=items.find(x=>x.label===$('item').value); const cap=parCap(it), capAi=(it&&it.maxClaude)||CFG.maxClaude; const par=document.querySelector('input[name=md]:checked').value==='par'; let n=Math.max(1,Math.min(cap,parseInt($('mp').value,10)||cap)); $('mp').disabled=!par;
  $('parInfo').textContent=par?((KO?'동시 '+n+'화면까지(상한 '+cap+'). ':'Up to '+n+'. ')+(it&&it.selfAdmit?(KO?'CheckList 는 실행 스크립트가 부하를 재서 스스로 입장을 기다림. ':'CheckList admits itself. '):(KO?'두 번째 화면부터 CPU < '+CFG.cpuMax+'% · 여유 메모리 ≥ '+memNeed()+'MB · 입장 간격 '+CFG.rampSec+'초일 때만 시작, 아니면 순차. ':'2nd+ screen only when load allows. '))+(it&&it.claudeSteps?(KO?'AI Agent 는 동시에 '+capAi+'개까지.':'AI Agent sessions up to '+capAi+'.'):'')):(KO?'같은 화면이 다른 창에서 실행 중이면 뒤로 미룸':'Screens busy elsewhere are deferred'); }
function paintItem0(){ { const it0=items.find(x=>x.label===$('item').value); const w=$('itemWarn'); const msg=it0&&it0.disabled?it0.why:(it0&&it0.newScreen?(KO?'이미 생성된 화면은 건너뜁니다(일괄 작업은 기존 화면을 지우지 않음)':'Screens that already exist are skipped'):''); w.style.display=msg?'':'none'; w.textContent=msg; paintPar(); }
  const it=items.find(x=>x.label===$('item').value); $('itemInfo').textContent=it?((KO?'단계 ':'steps ')+(it.steps||1)+(it.claudeSteps?(KO?' · AI Agent 단계 ':' · AI Agent steps ')+it.claudeSteps:(KO?' · 스크립트만':' · script only'))+(it.hint?' · '+it.hint:'')):''; $('askRow').style.display=it&&it.hasAsk?'':'none'; if(it&&it.hasAsk) $('askTxt').textContent=(KO?'승인이 필요한 단계도 전 화면에 실행: ':'Also run steps that need approval: ')+String(it.askText||'').replace(/\\$\\{id\\}/g,KO?'화면':'screen').slice(0,120); paintSel(); }
// 2026-11-20 B 스튜디오: 화면별 카드(상태 점 · 진행 원 · 지금 단계 · 세부 진행 · 주체 · 소요 · 실패 원인 · 링크)
/* 2026-11-30 사용자 '작업진도와 작업소요 시간이 제대로 보이지 않는 경우': 진도를 로그의 '단계 i/N' 문구로만 세어 AI 단계가 긴 업무(UI 설계서)는 0% 로 남았음 → 끝난 단계 수로도 셈 */
function flowSt(s){ if(!s.flow&&s.n!=null) return {n:s.n,fin:s.fin||0,i:-1,cur:null}; const L=(s.flow&&s.flow.steps)||[]; const i=L.findIndex(f=>f.st==='run'||f.st==='repair'); return {n:L.length,fin:L.filter(f=>/^(ok|warn|hold|skip|notrun)$/.test(f.st)).length,i:i,cur:i<0?null:L[i]}; }
function jobPct(j){ const L=j.screens.filter(s=>!s.out); if(!L.length) return 0; return Math.floor(L.reduce((a,s)=>a+(isSlow(s)?0:['done','warn','hold','fail','cancel','skip'].includes(s.status)?100:s.status==='run'?pctOf(s):0),0)/L.length); }
/* 개선안 20261130173532_SELF (R311): 실행 중 작업 줄의 진도. jobPct 와 같은 식. 자료 = 목록 건수 + runs(flow 대신 단계 수). 대상 제외 화면(out)은 끝난 화면으로 셈 */
function runPct(x,end){ const r=x.runs||[]; const n=(x.total||0)+(x.out||0); if(!n) return 0; const fin=end+(x.out||0)-r.filter(q=>q.out).length; return Math.max(0,Math.min(100,Math.floor((fin*100+r.reduce((a,q)=>a+(q.status==='run'?pctOf(q):0),0))/n))); }
function pctOf(s){ if(s.status==='done'||s.status==='warn') return 100; const t=String(s.prog||''); let p=0; const st=/단계 (\\d+)\\/(\\d+)/.exec(t); if(st){ const i=+st[1], n=+st[2]||1; let f=0; const sub=/(?:시험|세부|AI 묶음) (\\d+)\\/(\\d+)/.exec(t); if(sub&&+sub[2]) f=Math.min(1,+sub[1]/+sub[2]); p=Math.round(((i-1)+f)/n*100); } if(s.status==='run'){ const q=flowSt(s); if(q.n) p=Math.max(p,Math.round(q.fin/q.n*100)); } return Math.max(0,Math.min(99,p)); }
function paintItem(){ mpDefault(); paintMod(); paintItem0(); $('itemInfo').title=$('itemInfo').textContent; $('askTxt').parentNode.title=$('askTxt').textContent; $('parInfo').title=$('parInfo').textContent; }
/* 2026-11-20 사용자 지시 'VMW 카드에도 미검증 건수 표기': 이번 실행의 측정 분류 결과(Workbench 회차 판단 줄)만. 측정 전·이전 실행 값 없음 */
/* 2026-11-27 개선안 20261127114237_VISION(U2 '필요한 시점에 CHECKLIST 작업을 돌려서 볼 수 없다'): CheckList 업무 카드 = 1판 목표(harness.json orch.checklistTargetMin) 대비 경과 막대.
   1판 끝 = 첫 문서 단계 끝(없으면 진행 중 = 지금, 끝난 화면 = endedAt). 목표를 넘으면 경고 색 + 가장 오래 걸린 단계 이름(계산 = webview-kit kitClTarget) */
function clLine(s,j){ if(!j||!/CheckList/i.test(String(j.itemLabel||''))||!s.startedAt||s.status==='wait') return ''; const t0=Date.parse(s.startedAt); if(!t0) return '';
  let end=0; const steps=[]; for(const f of ((s.flow&&s.flow.steps)||[])){ const fs0=Date.parse(f.start||'')||0; const fe=Date.parse(f.end||'')||0; steps.push({name:f.name,sec:f.sec!=null?f.sec:(fe&&fs0?(fe-fs0)/1000:null),startMs:(f.st==='run'||f.st==='repair')?fs0:0}); if(!end&&fe&&kitClDocStep(f.name)) end=fe; }
  if(!end&&s.status!=='run') end=Date.parse(s.endedAt||'')||0;
  const r=kitClTarget({tgtMin:CFG.clTargetMin,startMs:t0,nowMs:Date.now(),endMs:end,steps:steps}); if(!r) return '';
  return '<div class="clt'+(r.over?' over':'')+'" title="'+esc((KO?'CheckList 1판 목표 ':'CheckList first-version target ')+r.tgtMin+(KO?'분 (harness.json orch.checklistTargetMin)':' min'))+'"><span class="cltx">'+(KO?'1판 목표 '+r.tgtMin+'분 중 '+r.min+'분':r.min+' / '+r.tgtMin+' min')+(r.over&&r.longest?(KO?' · 목표 넘음, 가장 오래: ':' · over, longest: ')+esc(r.longest.name)+' '+sec(r.longest.sec):'')+'</span><div class="clb"><i style="width:'+r.pct+'%"></i></div></div>'; }
function unvAdded(a){ if(!a) return ''; if(typeof a==='string') return a; const rs=a.byReason||a.by_reason||{}; const rk=Object.keys(rs); // 2026-12-04 R325 늘어난 행의 종류와 사유(값 없는 옛 기록 = 빈 문자열)
  if(!KO) return 'up '+(a.delta||0)+' from prev round '+(a.prev!=null?a.prev:a.prev_total)+(a.rows!=null?', new rows '+a.rows:'')+(rk.length?', reason '+rk.map(k=>k+' '+rs[k]).join(', '):'');
  return '앞 회차 '+(a.prev!=null?a.prev:a.prev_total)+'건보다 '+(a.delta||0)+'건 늘어남'+(a.rows!=null?', 새 행 '+a.rows+'건':'')+(rk.length?', 사유 '+rk.map(k=>k+' '+rs[k]+'건').join(', '):''); }
function unvLine(u){ if(!u) return ''; const ad=unvAdded(u.added); const t=(KO?((u.round>1?(u.round-1)+'회차 재측정 뒤':'측정 뒤')+' 분류 · '+(u.go?u.round+'회차 보완 진행':'보완 반복 끝')+' · 읽은 시각 '+fmtD(u.at)):('round '+u.round+(u.go?' running':' done')))+(ad?' · '+ad:'');
  const sp=u.decide!=null&&u.aggregate!=null?(KO?' · 결정 '+u.decide+'건 · 집계 '+u.aggregate+'건':' · decide '+u.decide+' · aggregate '+u.aggregate):''; // 2026-12-04 R325 처리 대상, 결정, 집계 나눠 표시(옛 기록 = 종전 표시)
  if(u.wl) return '<div class="unv'+(u.open?'':' ok')+'" title="'+esc(t)+'">'+(KO?'해소 원장 열린 행 '+u.open+'건(닫힘 '+u.closed+'/전체 '+u.all+')':'worklist open '+u.open+' (closed '+u.closed+'/'+u.all+')')+'</div>'; // 개선안 20261202043221_VISION_2 해소 원장 회차 줄
  return '<div class="unv'+(u.total?'':' ok')+'" title="'+esc(t)+'">'+(KO?'미검증 '+u.total+'건 · 처리 대상 '+u.actionable+'건':'unverified '+u.total+' · actionable '+u.actionable)+sp+'</div>'; }
/* 개선안 20261130233510_VISION_2: 끝난 CheckList 화면의 이번 판정 줄과 다음 행동(job-runner s.verdict). 다시 실행 대기, 실행 중이면 그리지 않음 */
function vdOn(s){ return !!s.verdict&&['done','warn','hold','fail','cancel'].includes(s.status); }
function vdSt(s){ return vdOn(s)&&s.status==='done'?(KO?'실행 끝':'run ended'):stName(s); }
/* 개선안 20261216092312_SELF: 시간 초과 보류, SKIP 카드의 이어서 실행 단추(job-runner resumeFailed 가 s.slow 화면을 이어서 실행) */
function slowBox(s){ const w=s.slow||{}; const tip=(KO?'이번 실행 '+(w.sec||0)+'초, 누계 '+(w.total||0)+'초(기준 '+(w.limMin||0)+'분, '+(w.at||'-')+'). 끊긴 단계부터 이어서 실행':'this run '+(w.sec||0)+'s, total '+(w.total||0)+'s. resume from the stopped step');
  return '<div class="frow"><button class="frb pri" data-fr="resume" title="'+esc(tip)+'" aria-label="'+esc(s.id+(KO?' 이어서 실행':' resume'))+'">↻ '+(KO?'이어서 실행':'Resume')+'</button></div>'; }
function vdLine(s){ if(!vdOn(s)) return ''; const v=s.verdict;
  return '<div class="vd'+(v.ok?' ok':'')+'" title="'+esc(v.text)+'">'+esc(v.text)+'</div><div class="vdn">'+(KO?'다음: ':'Next: ')+(v.file?'<a class="lk" data-nx="1" data-out="'+esc(v.file)+'" title="'+esc(v.file)+'">'+esc(v.next)+'</a>':s.md?'<a class="lk" data-nx="1" data-f="'+esc(s.md)+'">'+esc(v.next)+'</a>':esc(v.next))+'</div>'; }
/* 카드를 다시 그려도 초점이 있던 카드, 링크에 초점을 다시 둠(기준 = 작업, 화면 ID, 링크 값). 초점이 다른 곳이면 옮기지 않음 */
function lkKey(a){ return [a.dataset.wb||'',a.dataset.f||'',a.dataset.out||'',a.dataset.rv||'',a.dataset.nx||''].join('|'); }
let gridJob='';
function cardFocusKey(){ const a=document.activeElement; const c=a&&a.closest?a.closest('#grid .card'):null; const same=!!job&&job.id===gridJob; gridJob=job?job.id:''; return c&&same?{s:c.dataset.s,k:a===c?'':lkKey(a)}:null; }
function cardRefocus(g,fk){ if(!fk) return; const c=[...g.querySelectorAll('.card')].find(x=>x.dataset.s===fk.s); if(!c) return; const a=fk.k?[...c.querySelectorAll('a.lk')].find(x=>lkKey(x)===fk.k):null; (a||c).focus({preventScroll:true}); }
/* 2026-11-30 사용자: 화면 상태가 바뀌면 작업 중인 카드로 목록을 옮김. 상태가 같으면 보던 위치 그대로(다시 그릴 때 맨 위로 튀지 않게) */
let gridSig='';
function gridKeep(g,j,top){ const sig=j.id+'|'+j.screens.map(s=>s.id+':'+s.status).join(','); const same=gridSig.split('|')[0]===j.id, chg=sig!==gridSig; gridSig=sig; if(same) g.scrollTop=top; if(!chg) return false;
  const t=j.screens.find(s=>s.status==='run')||j.screens.find(s=>s.status==='admit'||s.status==='busy'); if(!t) return true; const c=[...g.querySelectorAll('.card')].find(x=>x.dataset.s===t.id); if(c) g.scrollTop+=c.getBoundingClientRect().top-g.getBoundingClientRect().top-10; return true; }
/* 개선안 20261202054431_SELF: 실행 중 카드의 진도 글, 경과 글, 목록 안에 보이는지를 VMO 에 보냄(U36 판정 자료). chg = 화면 상태가 바뀌어 목록을 옮긴 그리기. 목록이 숨은 때는 보내지 않음 */
function cardStat(g,j,chg){ if(j.status!=='running'||!g.getClientRects().length) return; const s=j.screens.find(x=>x.status==='run'); if(!s) return; const c=[...g.querySelectorAll('.card')].find(x=>x.dataset.s===s.id); const b=c&&c.querySelector('.ring b'), e=c&&c.querySelector('.meta .el'); let vis=false;
  if(c){ const r=c.getBoundingClientRect(), q=g.getBoundingClientRect(); vis=r.bottom>q.top&&r.top<q.bottom; } uiStat('card',{jobId:j.id,screenId:s.id,pctText:b?b.textContent.trim():'',elText:e?e.textContent.trim():'',runCardVisible:vis,changed:!!chg}); }
/* 개선안 20261201104235_SELF(R320): 보고 있는 작업이 실행 중, 일시 중지 중, 일시 중지, 중단이면 머리줄에 그 작업의 동시·순차와 최대 화면 수. 바꾸면 바로 par 를 보냄.
   입력 중(초점) 또는 보낸 뒤 답(parDone) 전에는 jobs 갱신이 값을 덮지 않음. 새 작업 설정 칸(md, mp)과 따로 씀 */
let jparPend=0, jparT=null;
function jparOn(j){ return !!j&&/^(running|pausing|paused|interrupted)$/.test(j.status); }
function paintJobPar(j){ const w=$('jpar'); const on=jparOn(j); w.hidden=!on; if(!on) return; const ae=document.activeElement; if(ae===$('jmp')||ae===$('jmd')||(jparPend&&Date.now()-jparPend<15000)) return; jparPend=0; $('jmd').value=j.mode==='par'?'par':'seq'; $('jmp').value=String(j.maxPar||1); $('jmp').disabled=j.mode!=='par'; }
function sendJobPar(){ clearTimeout(jparT); jparT=null; if(!jparOn(job)) return; const mode=$('jmd').value==='par'?'par':'seq'; const n=Math.max(1,parseInt($('jmp').value,10)||1); $('jmp').disabled=mode!=='par'; if(mode===job.mode&&n===(job.maxPar||1)) return; jparPend=Date.now(); vscode.postMessage({type:'par',id:job.id,mode:mode,maxPar:n}); }
/* 개선안 20261202043220_VISION: 실패로 끝난 화면 카드의 [N. 단계 이름부터 이어서] [처음부터 다시]. 버튼 설명 = 실패 기록 시각(앞 단계 결과 기준 시각)과 이어서 실행 횟수 */
function frBox(s){ const f=s.failResume||{}; const nm=String(f.name||''); const lb=/^\\d+\\./.test(nm)?nm:((f.pos||f.from||'?')+'. '+nm);
  const tip=(KO?'실패 기록 '+(f.at||'-')+'. 앞 단계는 이 시각까지의 결과를 씀. 오래됐으면 처음부터 다시 실행. 이어서 실행 '+(f.resumeN||0)+'/'+(f.max||0)+'번':'failed at '+(f.at||'-')+'. earlier steps reuse results up to this time. resumes '+(f.resumeN||0)+'/'+(f.max||0));
  return '<div class="frow"><button class="frb pri" data-fr="resume" title="'+esc(tip)+'" aria-label="'+esc(s.id+' '+lb+(KO?'부터 이어서 실행':' resume'))+'">↻ '+esc(lb+(KO?'부터 이어서':' · resume'))+'</button><button class="frb" data-fr="restart" title="'+esc(KO?'실패 단계 기록을 지우고 1단계부터 실행':'drop the failed record and run from step 1')+'" aria-label="'+esc(s.id+(KO?' 처음부터 다시':' restart'))+'">'+(KO?'처음부터 다시':'Restart')+'</button></div>'; }
function paintJob(){ const j=job; const has=!!j; const g=$('grid'); const gTop=g.scrollTop; const fk=cardFocusKey(); g.querySelectorAll('.card').forEach(c=>c.remove()); $('noJob').style.display=has?'none':'';
  if(!has){ $('jst').textContent=KO?'작업 없음':'No job'; $('jdot').className='dot'; $('jc').textContent=''; $('jel').textContent=''; $('jn').textContent=''; $('jm').textContent=''; for(const b of ['bResume','bRetry','bPause','bStop','bSum','bDel']) $(b).disabled=true; paintJobPar(null); jobStat({received:0,jobIds:[]}); paintDetail(); return; }
  const inS=j.screens.filter(s=>!s.out); const c={}; for(const s of inS){ const k=stKey(s); c[k]=(c[k]||0)+1; } const fin=inS.filter(s=>!isSlow(s)&&['done','warn','hold','fail','cancel','skip'].includes(s.status)).length;
  $('jm').textContent=j.id+' · '+j.itemLabel; $('jm').title=j.itemLabel; $('jst').textContent=KO?(JK[j.status]||j.status):j.status; $('jdot').className='dot d-'+(j.status==='running'?'run':j.status==='done'?'done':j.status); $('jc').textContent=fin+'/'+inS.length+' · '+Object.entries(c).map(([k,v])=>(KO?(SK[k]||k):k)+' '+v).join(' · '); { const on=j.status==='running'||j.status==='pausing'; $('jel').innerHTML=(KO?'진도 ':'progress ')+jobPct(j)+'%'+(j.startedAt?(on?(KO?' · 경과 ':' · elapsed ')+'<span class="el" data-t0="'+esc(j.startedAt)+'">'+esc(elTxt(j.startedAt))+'</span>':(j.endedAt?(KO?' · 소요 ':' · took ')+esc(sec((Date.parse(j.endedAt)-Date.parse(j.startedAt))/1000)):'')):''); $('jel').title=j.startedAt?(KO?'시작 ':'start ')+fmtD(j.startedAt)+(!on&&j.endedAt?(KO?' · 끝 ':' · end ')+fmtD(j.endedAt):''):''; } $('jn').textContent=(j.note||'')+(j.resumable?(KO?' · 재개 가능 '+j.resumable+'화면. ⏵ 작업 재개로 끊긴 단계부터 다시 실행':' · resumable '+j.resumable):'')+(j.parNote&&j.parNote.text?((j.note||j.resumable?' · ':'')+(KO?'동시 건수 ':'parallel ')+(j.parNote.at?String(j.parNote.at).slice(11,16)+' ':'')+j.parNote.text):''); $('bResume').classList.toggle('hot',!!j.resumable); paintJobPar(j);
  const run=j.status==='running'||j.status==='pausing'; const left=j.screens.some(s=>s.status==='wait'||s.status==='busy'); const failed=j.screens.some(s=>s.status==='fail'||s.status==='cancel');
  $('bResume').disabled=!!actPend||run||!left; $('bRetry').disabled=!!actPend||run||!failed; $('bPause').disabled=j.status!=='running'; $('bStop').disabled=!run; $('bSum').disabled=false; $('bDel').disabled=false;
  j.screens.forEach((s)=>{ const d=document.createElement('div'); d.className='card'+(s.id===logScreen?' sel':''); d.dataset.s=s.id; const p=pctOf(s); const bad=s.status==='fail'||s.status==='cancel';
    const q=flowSt(s), live=s.status==='run'; const stage=String(s.step||'').replace(/^\\[\\d+\\]\\s*/,''); const why=s.why||s.summary||'';
    d.innerHTML='<div class="top"><span class="dot d-'+esc(s.status)+'"></span><span class="id">'+esc(s.id)+'</span><span class="st">'+esc(vdSt(s))+'</span>'+(live&&s.startedAt?'<span class="tm" title="'+(KO?'시작 ':'start ')+esc(fmtD(s.startedAt))+'">'+(KO?'경과 ':'elapsed ')+'<span class="el" data-t0="'+esc(s.startedAt)+'">'+esc(elTxt(s.startedAt))+'</span></span>':waitTxt(s)?'<span class="tm" title="'+(KO?'대기 시작 ':'waiting since ')+esc(fmtD(s.waitAt))+'">'+waitTxt(s)+'</span>':s.sec?'<span class="tm">'+sec(s.sec)+'</span>':'')+'<div class="ring'+(s.status==='done'||s.status==='warn'?' done':bad?' fail':'')+'" style="--p:'+p+'"><b>'+(s.status==='done'||s.status==='warn'?'✓':bad?'!':s.status==='run'?p+'%':'·')+'</b></div></div>'+vdLine(s)
      +(s.resume?'<div class="why ok" title="'+esc((KO?'창 다시 로드로 끊긴 체인 ':'interrupted chain ')+(s.resume.label||''))+'">↻ '+(KO?(s.resume.restart?'재시작 가능(단계 처음부터) · ':'재개 가능 · ')+esc(s.resume.what||(s.resume.from+'/'+s.resume.of+' 단계부터'))+' · '+esc(s.resume.at):(s.resume.restart?'restartable · ':'resumable · ')+esc(s.resume.what||('step '+s.resume.from+'/'+s.resume.of)))+'</div>':'')
      +(stage?'<div class="stage" title="'+esc(s.step)+'">'+esc(stage)+'</div>':'')+(live&&q.cur?'<div class="prog">'+(KO?'단계 ':'step ')+(q.i+1)+'/'+q.n+(q.cur.start?(KO?' · 이 단계 ':' · this step ')+'<span class="el" data-t0="'+esc(q.cur.start)+'">'+esc(elTxt(q.cur.start))+'</span>':'')+'</div>':'')+clLine(s,j)+unvLine(s.unv)+(s.prog?'<div class="prog" title="'+esc(s.prog)+'">'+esc(s.prog)+'</div>':'')
      +(why&&s.status!=='run'?'<div class="why'+(bad?'':' ok')+'" title="'+esc(why)+'">'+esc(why)+'</div>':'')+(s.failResume&&s.status==='fail'?frBox(s):'')+(isSlow(s)&&!run?slowBox(s):'')
      +((s.outputs||[]).length?'<div class="outs">'+(s.outputs||[]).map(o=>'<div class="out" title="'+esc(o)+'">📦 <a class="lk ok" data-out="'+esc(o)+'">'+esc(o.split('/').pop())+'</a> <a class="lk" data-out="'+esc(o)+'" data-rv="1" title="'+(KO?'폴더 열기':'Reveal')+'">📂</a><div class="opath">'+esc(o)+'</div></div>').join('')+'</div>':'')+(s.actorNote?'<div class="prog" title="'+esc(s.actorNote)+'">'+esc(s.actorNote)+'</div>':'')
      +'<div class="meta">'+(s.actor?'<span class="actor '+(s.actor==='claude'?'claude':'')+'">'+(s.actor==='claude'?'AI Agent':'Script')+'</span>':'')+'<span class="sp"></span>'
      +' <a class="lk" data-wb="'+esc(s.id)+'" title="'+(KO?'이 화면의 VMU 열기':'Open VMU')+'">↗</a>'+(s.md?' <a class="lk" data-f="'+esc(s.md)+'" title="'+(KO?'실행 기록':'Run record')+'">📄</a>':'')+(s.log?' <a class="lk" data-f="'+esc(s.log)+'" title="'+(KO?'로그 파일':'Log file')+'">≡</a>':'')+'</div>';
    d.onclick=e=>{ const fb=e.target.closest('button.frb'); if(fb){ e.stopPropagation(); vscode.postMessage({type:fb.dataset.fr==='resume'?'resumeFail':'restartFail',id:j.id,screen:s.id}); return; } /* 개선안 20261202043220_VISION */ const a=e.target.closest('a.lk'); if(a){ if(a.dataset.out) vscode.postMessage({type:'openOut',path:a.dataset.out,reveal:!!a.dataset.rv}); else if(a.dataset.wb) vscode.postMessage({type:'openWb',screen:a.dataset.wb}); else vscode.postMessage({type:'openFile',path:a.dataset.f}); return; } logScreen=s.id; window._pin=true; detailOpen=true; $('log').textContent=''; vscode.postMessage({type:'log',id:j.id,screen:s.id}); paintJob(); };
    /* 2026-11-29 개선안 20261129140136_VISION: Tab 으로 카드와 링크를 고르고 Enter, Space 로 엶(클릭과 같은 처리). 누르고 있으면 1번만 */
    d.setAttribute('tabindex','0'); d.setAttribute('role','button'); d.setAttribute('aria-label',s.id+' '+vdSt(s)+(vdOn(s)?' '+s.verdict.text:'')+(s.status==='run'?' '+p+'%':''));
    d.querySelectorAll('a.lk').forEach(a=>{ a.setAttribute('tabindex','0'); a.setAttribute('role','link'); a.setAttribute('aria-label',s.id+' '+(a.title||a.textContent)); });
    d.onkeydown=e=>{ if(e.key!=='Enter'&&e.key!==' ') return; const t=e.target; if(t!==d&&!t.matches('a.lk')) return; e.preventDefault(); if(!e.repeat) t.click(); };
    g.appendChild(d); });
  cardRefocus(g,fk);
  { const drawn=g.querySelectorAll('.card').length?[j.id]:[]; jobStat({received:drawn.length,jobIds:drawn,runIds:drawn.length?j.screens.filter(s=>s.resume&&s.resume.runId).map(s=>s.resume.runId):[]}); } /* 개선안 20261125000907_VISION 재개 원장: 카드에 그린 재개 표시의 원장 runId 도 보고 */ /* 카드로 그린 작업만(최근 작업 선택 목록은 넣지 않음) */
  $('logWho').textContent=logScreen||'';
  const runS=j.screens.find(s=>s.status==='run'); if(runS&&(!logScreen||!j.screens.some(s=>s.id===logScreen&&s.status==='run'))&&logScreen!==runS.id&&j.status==='running'&&!window._pin){ logScreen=runS.id; $('logWho').textContent=logScreen; $('log').textContent=''; vscode.postMessage({type:'log',id:j.id,screen:runS.id}); } paintDetail(); cardStat(g,j,gridKeep(g,j,gTop)); }
/* 2026-11-23 사용자 'VMW 작업 현황을 누르면 상세 프로세스': 화면(모듈) 1개의 단계별 진행. 자료 = job-runner 의 s.flow(단계 시작, 끝, 소요, 보완 회차, 세부, 진행 문구) */
let detailOpen=null, detailJob='';
const FK={wait:['○','대기','waiting'],run:['●','실행 중','running'],repair:['🔧','보완','repairing'],ok:['✓','완료','done'],warn:['!','완료(경고)','done (warning)'],hold:['?','확인 필요','needs review'],fail:['✕','실패','failed'],skip:['–','건너뜀','skipped'],notrun:['–','실행 안 함','not run'],cut:['⏸','중단','interrupted']};
function flowOf(j,s){ let L=(s.flow&&s.flow.steps&&s.flow.steps.length)?s.flow.steps.map(function(f){ return Object.assign({},f); }):[]; if(!L.length){ const it=items.find(function(x){ return x.label===j.itemLabel; }); const cd=(it&&it.stepConds)||[]; L=((it&&it.stepNames)||[]).map(function(n,i){ return {no:i+1,name:n,actor:'',st:'wait',cond:!!cd[i]}; }).filter(function(f){ return !f.cond; }); } /* 개선안 20261124040952_SELF_2(R110): 실행 전에는 조건부 단계(검증 보완 · 재수행 · 승인 단계)를 빼고 실행이 정해진 단계만 보임 */ if(s.status!=='run') for(const f of L) if(f.st==='run'||f.st==='repair') f.st='cut'; return L; }
function elTxt(t0){ const ms=Date.parse(t0||''); return isNaN(ms)?'':sec((Date.now()-ms)/1000); }
/* 개선안 20261130173532_SELF_2 (R311): 입장 대기, 다른 곳에서 실행 중 화면의 대기 시간(카드, 상세). waitAt = 대기 시작 시각 */
function waitTxt(s){ return (s.status==='admit'||s.status==='busy')&&s.waitAt?(KO?'대기 ':'waiting ')+'<span class="el" data-t0="'+esc(s.waitAt)+'">'+esc(elTxt(s.waitAt))+'</span>':''; }
function paintDetail(){ const R=document.querySelector('.right'), D=$('detail'); const j=job;
  if(j&&j.id!==detailJob){ detailJob=j.id; detailOpen=null; }
  if(j&&detailOpen===null&&j.unit==='module') detailOpen=true;
  const sid=logScreen||(j&&j.screens.length===1?j.screens[0].id:''); const s=j&&sid?j.screens.find(function(x){ return x.id===sid; }):null;
  const on=!!(j&&s&&detailOpen); R.classList.toggle('dOpen',on); R.classList.toggle('dBig',on&&j.screens.length<=4); if(!on){ D.innerHTML=''; return; }
  const L=flowOf(j,s); const fin=L.filter(function(f){ return /^(ok|warn|hold|skip|notrun)$/.test(f.st); }).length; const bad=s.status==='fail'||s.status==='cancel';
  const cur=L.find(function(f){ return f.st==='run'||f.st==='repair'; });
  const pct=s.status==='done'||s.status==='warn'?100:(L.length?Math.round(fin/L.length*100):0);
  let h='<div class="dh"><b>'+esc(s.id)+'</b><span class="chip"><span class="dot d-'+esc(s.status)+'"></span>'+esc(stName(s))+'</span>'
    +'<span class="hint">'+(KO?'단계 ':'steps ')+fin+'/'+L.length+(KO?' 끝':' done')+'</span>'
    +(s.startedAt?'<span class="hint">'+(KO?'시작 ':'start ')+esc(fmtD(s.startedAt))+'</span>':'')
    +(s.status==='run'&&s.startedAt?'<span class="hint">'+(KO?'경과 ':'elapsed ')+'<span class="el" data-t0="'+esc(s.startedAt)+'">'+esc(elTxt(s.startedAt))+'</span></span>':waitTxt(s)?'<span class="hint" title="'+(KO?'대기 시작 ':'waiting since ')+esc(fmtD(s.waitAt))+'">'+waitTxt(s)+'</span>':(s.sec?'<span class="hint">'+(KO?'소요 ':'took ')+esc(sec(s.sec))+'</span>':''))
    +(s.endedAt&&s.status!=='run'?'<span class="hint">'+(KO?'끝 ':'end ')+esc(fmtD(s.endedAt))+'</span>':'')
    +'<span class="sp"></span><button class="ico" id="dClose" title="'+(KO?'상세 닫기':'Close details')+'">✕</button></div>'
    +'<div class="dbar"><i class="'+(bad?'bad':pct===100?'ok':'')+'" style="width:'+pct+'%"></i></div>';
  if(!L.length) h+='<div class="fsx">'+(KO?'단계 기록 없음. 아래 로그 참조':'No step record. See the log below')+'</div>';
  for(const f of L){ const k=FK[f.st]||['·',f.st,f.st]; const isRun=f.st==='run'||f.st==='repair';
    const t=isRun&&f.start?'<span class="el" data-t0="'+esc(f.start)+'">'+esc(elTxt(f.start))+'</span>':(f.sec!=null&&f.sec!==''?esc(sec(f.sec)):'');
    h+='<div class="fs f-'+esc(f.st)+'" title="'+esc(f.no+'. '+(f.name||'')+' · '+(KO?k[1]:k[2])+(f.start?' · '+(KO?'시작 ':'start ')+fmtD(f.start,true):'')+(f.end?' · '+(KO?'끝 ':'end ')+fmtD(f.end,true):'')+(f.code!=null?' · exit '+f.code:''))+'"><span class="fi">'+k[0]+'</span><span class="fn">'+esc(f.no+'. '+(f.name||''))+'</span>'
      +(f.st==='repair'?'<span class="fa ai">'+(KO?'보완 ':'repair ')+esc(String(f.round||1))+(f.rounds?'/'+esc(String(f.rounds)):'')+'</span>':'')
      +(f.actor?'<span class="fa'+(f.actor==='claude'?' ai':'')+'">'+(f.actor==='claude'?'AI Agent':'Script')+'</span>':'')
      +'<span class="ft">'+(t||esc(KO?k[1]:k[2]))+'</span></div>';
    if(isRun&&f.prog) h+='<div class="fsx" title="'+esc(f.prog)+'">'+esc(f.prog)+'</div>'; if(f.st==='skip'&&f.note) h+='<div class="fsx" title="'+esc(f.note)+'">'+esc(f.note)+'</div>';
    for(const x of (f.subs||[]).slice(isRun?-8:-2)) h+='<div class="fsx" title="'+esc(x.name)+'">· '+esc(x.name)+(x.sec!=null?' · '+x.sec+'s':'')+'</div>'; /* 2026-11-26 R234: 하위 단계 기록이 40개까지 늘어 화면은 최근 8개, 끝난 하위 단계는 소요 표시 */
    if(f.st==='fail'&&s.why) h+='<div class="fsx bad">'+esc(s.why)+'</div>'; }
  if(!cur&&s.status==='run'&&s.prog) h+='<div class="fsx">'+esc(s.prog)+'</div>';
  if(s.status!=='run'&&(s.summary||(s.outputs||[]).length)) h+='<div class="dfoot">'+(s.summary?'<div class="hint" title="'+esc(s.summary)+'">'+esc(s.summary)+'</div>':'')+(s.outputs||[]).map(function(o){ return '<div class="out" title="'+esc(o)+'">📦 <a class="lk ok" data-out="'+esc(o)+'">'+esc(o.split('/').pop())+'</a> <a class="lk" data-out="'+esc(o)+'" data-rv="1" title="'+(KO?'폴더 열기':'Reveal')+'">📂</a> <span class="hint">'+esc(o)+'</span></div>'; }).join('')+'</div>';
  const ae=document.activeElement, dk=ae&&ae!==D&&D.contains(ae)&&D.dataset.s===j.id+'|'+s.id?(ae.id||lkKey(ae)):''; /* 2026-11-30: 다시 그려도 초점이 있던 산출물 링크, 닫기 단추에 초점을 다시 둠(같은 작업, 같은 화면만) */
  const st=D.scrollTop; D.innerHTML=h; D.scrollTop=st; D.dataset.s=j.id+'|'+s.id;
  D.querySelectorAll('a.lk').forEach(function(a){ a.setAttribute('tabindex','0'); a.setAttribute('role','link'); a.setAttribute('aria-label',s.id+' '+(a.dataset.rv?a.title+' ':'')+a.dataset.out); });
  if(dk){ const t=[...D.querySelectorAll('a.lk,#dClose')].find(function(x){ return (x.id||lkKey(x))===dk; }); if(t) t.focus({preventScroll:true}); }
  $('dClose').onclick=function(e){ e.stopPropagation(); detailOpen=false; paintDetail(); const c=[...document.querySelectorAll('#grid .card')].find(function(x){ return x.dataset.s===s.id; }); if(c) c.focus({preventScroll:true}); };
  D.onclick=function(e){ const a=e.target.closest('a.lk'); if(a&&a.dataset.out) vscode.postMessage({type:'openOut',path:a.dataset.out,reveal:!!a.dataset.rv}); };
  D.onkeydown=function(e){ if((e.key!=='Enter'&&e.key!==' ')||!e.target.matches('a.lk')) return; e.preventDefault(); if(!e.repeat) e.target.click(); }; }
setInterval(function(){ document.querySelectorAll('#detail .el,#grid .el,#jel .el,#runBar .el').forEach(function(e){ e.textContent=elTxt(e.dataset.t0); }); },1000);
// 개선안 20261124040952_SELF_5 (R114): AI 답변(stream 'claude', 도구 줄 제외)은 마크다운으로 그림. 스크립트 로그는 글자 그대로
//   2026-11-26 개선안 20261126164322_SELF: 변환 함수(mdEsc, mdInline, mdHtml)와 Ctrl+A 범위 함수 = webview-kit.js 공용 모듈
${require('./webview-kit').script(['md','sel','cl','drag','zoom'])}
// 2026-11-30 개선안 20261130071222_SELF(R179): 로그 높이 = 최소 110px, 최대 창 높이 70%. 웹뷰 상태 logH 에 남김. 0 = 기본 30%
function setLogH(h){ const L=document.querySelector('.logwrap'), R=document.querySelector('.right'); R.classList.toggle('logSet',!!h); if(!h){ L.style.height=''; return 0; } const v=Math.max(110,Math.min(Math.max(110,Math.round(window.innerHeight*0.7)),Math.round(h))); L.style.height=v+'px'; return v; }
function saveLogH(h){ try{ const s0=Object.assign({},vscode.getState()||{}); if(h) s0.logH=h; else delete s0.logH; vscode.setState(s0); }catch(e){} }
(function(){ const sp=$('hsplit'); let h0=0; try{ h0=Number((vscode.getState()||{}).logH)||0; }catch(e){} if(h0) setLogH(h0);
  sp.onpointerdown=function(e){ if(e.button) return; const y0=e.clientY, b=document.querySelector('.logwrap').getBoundingClientRect().height; let v=0; document.body.style.userSelect='none';
    kitDrag(sp,e,function(ev){ v=setLogH(b+y0-ev.clientY); },function(){ document.body.style.userSelect=''; if(v) saveLogH(v); }); };
  sp.ondblclick=function(){ setLogH(0); saveLogH(0); }; })();
function mdEl(cls,txt){const d=document.createElement('div');d.className=(cls?cls+' ':'')+'md';d.innerHTML=mdHtml(txt);return d;}
document.addEventListener('click',e=>{const a=e.target&&e.target.closest?e.target.closest('a.mdl'):null;if(!a)return;e.preventDefault();const h=a.getAttribute('data-href')||'';if(h&&!/^[a-z]+:/i.test(h))vscode.postMessage({type:'openFile',path:h.replace(/#L?[0-9].*$/,'')});});
function isMdChunk(text, stream){ const t=String(text||''); return stream==='claude'&&!/^  · /.test(t)&&t.trim().length>0; }
function logSpan(text){ const s=document.createElement('span'); s.textContent=text; return s; }
function addLog(text, append, stream){ const b=$('log'); const stick=b.scrollHeight-b.scrollTop-b.clientHeight<60; if(!append) b.textContent=''; b.appendChild(append&&isMdChunk(text,stream)?mdEl('mdlog',text):logSpan(text)); /* 개선안 20261217102817_SELF: 글 줄도 span 으로 감싸 #log>* Ctrl+휠 배율 적용 */ if(b.childNodes.length>3000) b.removeChild(b.firstChild); if(stick||!append) b.scrollTop=b.scrollHeight; }
let recentSel=[];
function isModLabel(l){ const it=items.find(function(x){ return x.label===l; }); return !!(it&&it.unit==='module'); }
function paintRecentSel(){ $('rsel').innerHTML='<option value="">'+(KO?'최근 선택':'Recent selection')+(recentSel.length?' ('+recentSel.length+')':'')+'</option>'+recentSel.map(function(r,i){ return '<option value="'+i+'">'+esc(fmtD(r.at)+' · '+String(r.itemLabel).slice(0,24)+' · '+(isModLabel(r.itemLabel)?((KO?'모듈 ':'modules ')+r.screens.join(', ').split('_').join(', ')):(r.screens.length+(KO?'화면: ':' screens: ')+r.screens.slice(0,4).join(', ')))+(r.screens.length>4?(KO?' 외':' …'):''))+'</option>'; }).join(''); $('rsel').disabled=!recentSel.length; }
function applyRecentSel(r){ if(!r) return; if(items.some(function(x){ return x.label===r.itemLabel; })){ $('item').value=r.itemLabel; paintItem(); } /* 2026-11-23 사용자: 최근 선택이 사용자 매뉴얼(모듈 업무) 이면 화면 목록이 아니라 모듈 체크를 고름. 묶음 단위 'DM_SYSTEM' 은 나눠서 */ if(isMod()){ const it=curItem(); const mods=it.modules||[]; modSel.clear(); const got=[]; for(const u of r.screens||[]) for(const m of String(u).split('_')) if(mods.includes(m)&&!modSel.has(m)){ modSel.add(m); got.push(m); } paintMod(); paintSel(); note(got.length?((KO?'최근 선택 불러옴: 모듈 ':'Recalled modules: ')+got.join(', ')):(KO?'최근 선택에 이 업무의 모듈 없음':'No modules in that selection')); return; } const have=new Set(screens.map(function(s){ return s.id; })); sel.clear(); let added=0; for(const id of r.screens){ if(!have.has(id)){ screens.push({id:id,title:(r.titles&&r.titles[id])||'',status:KO?'최근 선택':'recent',dom:(/^[A-Z]+/.exec(id)||[''])[0],pack:false,page:false,chk:false}); added++; } sel.add(id); } if(added) screens.sort(function(a,b){ return a.id.localeCompare(b.id); }); paintDoms(); paintList(); note((KO?'최근 선택 불러옴: ':'Recalled: ')+r.screens.length+(KO?'화면':' screens')+(items.some(function(x){ return x.label===r.itemLabel; })?'':(KO?' · 업무는 지금 목록에 없어 그대로 둠':' · job kept'))); }
/* 2026-11-30 사용자: 실행 중 작업이 여러 개면 전부 보이게. 보는 작업 말고 실행 중인 것이 있을 때만 나옴. 누르면 그 작업으로 바꿈 */
let JOBS=[];
/* 보는 작업은 목록(JOBS)보다 job 상태를 먼저 씀(끝난 작업이 목록에 실행 중으로 남은 동안 표시 클래스를 켜지 않음) */
function hasRunJob(list,cur){ const on=x=>x.status==='running'||x.status==='pausing'||x.status==='paused'; return !!(cur&&on(cur))||list.some(x=>!(cur&&x.id===cur.id)&&on(x)); }
function paintRunBar(){ document.querySelector('.main').classList.toggle('hasRun',hasRunJob(JOBS,job)); const b=$('runBar'); const run=JOBS.filter(x=>x.status==='running'||x.status==='pausing'||x.status==='paused'); const show=run.some(x=>!job||x.id!==job.id); b.hidden=!show; BARIDS=show?run.map(x=>String(x.id)):[]; jobStat(); if(!show){ b.innerHTML=''; return; }
  b.innerHTML=run.map(x=>{ const c=x.counts||{}; const end=(c.done||0)+(c.warn||0)+(c.hold||0)+(c.fail||0)+(c.cancel||0)+(c.skip||0); const r=x.runs||[]; const on=!!(job&&job.id===x.id); const st=KO?(JK[x.status]||x.status):x.status; const whoOf=(q,n)=>{ if(q.status!=='admit'&&q.status!=='busy') return q.id+(q.step?' '+q.step:''); const w=String(q.summary||''); return q.id+' '+(KO?(SK[q.status]||q.status):q.status)+(w?': '+(n?w.slice(0,n):w):''); }; const more=r.length>2?(KO?' 외 ':' +')+(r.length-2):''; const nm=k=>KO?(SK[k]||k):k; const bad=(c.fail||0)+(c.cancel||0); const cnt=((c.done||0)+(c.warn||0))+'/'+x.total+(c.hold?' · '+nm('hold')+' '+c.hold:'')+(c.skip?' · '+nm('skip')+' '+c.skip:'')+(c.slowhold?' · '+nm('slowhold')+' '+c.slowhold:'')+(c.slowskip?' · '+nm('slowskip')+' '+c.slowskip:'')+(bad?' · '+nm('fail')+' '+bad:''); /* R590: 완료(done+warn)/total, 확인 필요, 건너뜀, 실패는 따로. end 는 runPct 에만 씀 */ const lbOf=n=>{ const who=(n?r.slice(0,2):r).map(q=>whoOf(q,n)).join(', ')+(n?more:''); return String(x.itemLabel).slice(0,24)+' · '+cnt+(who?' · '+who:''); }; const lb=lbOf(40), full=lbOf(0);
    return '<button role="tab" data-j="'+esc(x.id)+'" aria-selected="'+on+'"'+(on?' class="on"':'')+' title="'+esc(st+' · '+full)+'"><i'+(x.status==='running'?'':' class="p"')+'></i><span class="t">'+esc(lb)+'</span><span class="pg">'+runPct(x,end)+'%'+(x.startedAt&&x.status!=='paused'?' · <span class="el" data-t0="'+esc(x.startedAt)+'">'+esc(elTxt(x.startedAt))+'</span>':'')+'</span></button>'; }).join('');
  b.querySelectorAll('button[data-j]').forEach(e=>e.onclick=()=>{ if(job&&job.id===e.dataset.j) return; logScreen=''; $('log').textContent=''; vscode.postMessage({type:'openJob',id:e.dataset.j}); }); }
function paintRecent(list){ JOBS=list||[]; paintRunBar(); paintSel(); $('recent').innerHTML='<option value="">'+(KO?'최근 작업':'Recent jobs')+'</option>'+list.map(j=>{ const c=j.counts||{}; return '<option value="'+j.id+'">'+esc(fmtD(j.createdAt)+' · '+(KO?(JK[j.status]||j.status):j.status)+' · '+j.total+(KO?'화면 · ':' screens · ')+j.itemLabel.slice(0,40))+'</option>'; }).join(''); }
window.addEventListener('message', e=>{ const m=e.data||{};
  if(m.type==='init'){ items=m.items||[]; screens=m.screens||[]; if(m.cfg) CFG=m.cfg; mpItem=''; $('mode').textContent=m.mode||''; $('item').innerHTML=items.length?items.map(it=>'<option value="'+esc(it.label)+'">'+esc((KO?it.label:(it.label_en||it.label))+(it.disabled?(KO?'  (DB MODE 에서 실행 안 함)':'  (not in DB mode)'):''))+'</option>').join(''):'<option value="">'+(KO?'일괄 실행할 업무 없음(quick.json batch)':'No batch items')+'</option>'; paintItem(); paintDoms(); paintList(); paintRecent(m.jobs||[]); recentSel=m.recentSel||[]; paintRecentSel(); }
  else if(m.type==='asis'){ if(!m.ok){ note((KO?'AS-IS DB 목록 실패: ':'AS-IS list failed: ')+m.reason,true); return; } let n=0; const have=new Set(screens.map(s=>s.id)); for(const x of m.items){ if(!x.id) continue; if(have.has(x.id)){ const s=screens.find(y=>y.id===x.id); if(s&&!s.title) s.title=x.title; } else { screens.push({id:x.id,title:x.title,status:'AS-IS',dom:(/^[A-Z]+/.exec(x.id)||[''])[0],pack:false,page:false,chk:false}); n++; } } screens.sort((a,b)=>a.id.localeCompare(b.id)); paintDoms(); paintList(); note((KO?'AS-IS DB 목록 ':'AS-IS list ')+m.items.length+(KO?'건 · 새로 더한 화면 ':' · added ')+n); }
  else if(m.type==='job'){ job=m.job; paintJob(); paintRunBar(); }
  else if(m.type==='log'){ if(m.screen===logScreen) addLog(m.text||'', !!m.append, m.stream||''); }
  else if(m.type==='jobs'){ paintRecent(m.items||[]); }
  else if(m.type==='project'){ PID=String(m.id||''); const h=$('projHead'); if(h) h.textContent=(KO?'프로젝트: ':'Project: ')+(m.name||m.id||''); try{ JIN=(vscode.getState()||{})[jinKey()]||{}; }catch(e){ JIN={}; } job=null; logScreen=''; $('log').textContent=''; paintJob(); paintRunBar(); vscode.postMessage({type:'ready'}); } /* 개선안 20261202171748_SELF: 프로젝트 전환 = 머리 이름, 입력값 칸 바꾸고 작업 목록 다시 읽음 */
  else if(m.type==='recentSel'){ recentSel=m.items||[]; paintRecentSel(); }
  else if(m.type==='picked'){ const it=curItem(); const f=((it&&it.jobInputs)||[]).find(x=>x.name===m.name)||{}; const ps=Array.isArray(m.paths)?m.paths:(m.path?[m.path]:[]); if(f.multi){ const arr=jinVal(f).slice(); for(const x of ps) if(!arr.includes(x)) arr.push(x); JIN[m.name]=arr; } else if(ps[0]) JIN[m.name]=ps[0]; saveJin(); paintMod(); paintSel(); }
  else if(m.type==='created'){ goPend=0; paintSel(); }
  else if(m.type==='started'){ actPend=0; paintJob(); }
  else if(m.type==='note'){ note(m.text, m.bad); }
  else if(m.type==='cfg'){ if(m.cfg) CFG=m.cfg; paintPar(); }
  else if(m.type==='parDone'){ jparPend=0; }
});
$('jmd').onchange=sendJobPar; $('jmp').oninput=()=>{ clearTimeout(jparT); jparT=setTimeout(sendJobPar,700); }; $('jmp').onblur=()=>{ if(jparT) sendJobPar(); }; $('jmp').onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); sendJobPar(); } };
document.querySelectorAll('input[name=md]').forEach(r=>r.onchange=()=>{ paintPar(); $('parInfo').title=$('parInfo').textContent; }); $('mp').oninput=()=>{ paintPar(); $('parInfo').title=$('parInfo').textContent; };
$('item').onchange=paintItem; $('q').oninput=paintList; $('flt').onchange=paintList;
$('all').onclick=()=>{ for(const s of shown()) sel.add(s.id); paintList(); }; $('none').onclick=()=>{ for(const s of shown()) sel.delete(s.id); paintList(); }; $('clr').onclick=()=>{ sel.clear(); paintList(); };
$('asis').onclick=()=>{ note(KO?'AS-IS DB 목록 조회 중':'Loading AS-IS list'); vscode.postMessage({type:'loadAsis'}); };
function addPaste(){ const ids=[...new Set((String($('paste').value).toUpperCase().match(/\\b[A-Z]{2,4}\\d{4}[A-Z]?\\b/g)||[]))]; if(!ids.length){ note(KO?'화면 ID 형식이 아님':'No screen ids',true); return; } const have=new Set(screens.map(s=>s.id)); for(const id of ids){ if(!have.has(id)) screens.push({id,title:'',status:KO?'직접 입력':'manual',dom:(/^[A-Z]+/.exec(id)||[''])[0],pack:false,page:false,chk:false}); sel.add(id); } screens.sort((a,b)=>a.id.localeCompare(b.id)); $('paste').value=''; paintDoms(); paintList(); }
${require('./id-input').webviewSnippet()}
${require('./date-fmt').webviewSnippet()}
idInput($('paste')); // 2026-11-23 한글 입력 상태에서도 영문 대문자 ID
$('add').onclick=addPaste; $('paste').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); addPaste(); } });
// 2026-11-23 R4: 실행 로그(#log)를 마지막으로 눌렀으면 Ctrl+A = 로그 글만 선택. 검색칸(q), 붙여넣기 칸(paste) 등 입력칸은 기본 동작
//   VS Code 본체가 보내는 전체 선택 명령도 같은 대상. 2026-11-26 개선안 20261126164322_SELF: webview-kit.js kitSelScope, kitSelAll
kitSelAll(kitSelScope('#log'));
// 2026-12-17 개선안 20261214081534_SELF(R408): 실행 로그 Ctrl+휠 글자 확대, 축소. 맨 아래를 보고 있었으면 배율을 바꾼 뒤에도 맨 아래 유지
kitZoom(vscode,'#log','jobLog',{before:()=>{const b=$('log');return b.scrollHeight-b.scrollTop-b.clientHeight<60;},after:stick=>{if(stick){const b=$('log');b.scrollTop=b.scrollHeight;}}});
$('go').onclick=()=>{ if(goPend) return; goPend=Date.now(); const t0=goPend; setTimeout(()=>{ if(goPend===t0){ goPend=0; paintSel(); } },15000); const mm=isMod(); const order=mm?(curItem().modules||[]).filter(m=>modSel.has(m)):screens.filter(s=>sel.has(s.id)).map(s=>s.id); logScreen=''; $('log').textContent=''; vscode.postMessage({type:'create',itemLabel:$('item').value,screens:order,inputs:jinOut(),onFail:document.querySelector('input[name=of]:checked').value,mode:document.querySelector('input[name=md]:checked').value,maxPar:Math.max(1,Math.min(parCap(curItem()),parseInt($('mp').value,10)||parCap(curItem()))),autoAnswer:$('ask').checked&&$('askRow').style.display!=='none'}); paintSel(); };
$('bResume').onclick=()=>actGo('start'); $('bRetry').onclick=()=>actGo('retry'); $('bPause').onclick=()=>job&&vscode.postMessage({type:'pause',id:job.id}); $('bStop').onclick=()=>job&&vscode.postMessage({type:'stop',id:job.id});
function jamSet(on){ $('jamMenu').classList.toggle('on',on); $('jamBtn').setAttribute('aria-expanded',on?'true':'false'); if(on){ const f=$('jamMenu').querySelector('.jait:not(:disabled)'); if(f) f.focus(); } }
$('jamBtn').onclick=e=>{ e.stopPropagation(); jamSet(!$('jamMenu').classList.contains('on')); };
$('jamMenu').addEventListener('click',e=>{ if(e.target.closest('.jait')) jamSet(false); });
document.addEventListener('click',e=>{ if(!e.target.closest('.jam')) jamSet(false); });
document.addEventListener('keydown',e=>{ if(!$('jamMenu').classList.contains('on')) return; const it=[...document.querySelectorAll('#jamMenu .jait:not(:disabled)')]; const i=it.indexOf(document.activeElement); if(e.key==='Escape'){ jamSet(false); $('jamBtn').focus(); } else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&it.length){ e.preventDefault(); const n=e.key==='ArrowDown'?(i+1)%it.length:(i-1+it.length)%it.length; it[n].focus(); } });
$('bDel').onclick=()=>job&&vscode.postMessage({type:'del',id:job.id}); $('bSum').onclick=()=>job&&vscode.postMessage({type:'openFile',path:'.vibe/jobs/'+job.id+'/SUMMARY.md'});
$('rsel').onchange=()=>{ const v=$('rsel').value; if(v!==''){ applyRecentSel(recentSel[Number(v)]); $('rsel').value=''; } };
$('recent').onchange=()=>{ const v=$('recent').value; if(v){ logScreen=''; $('log').textContent=''; vscode.postMessage({type:'openJob',id:v}); $('recent').value=''; } };
vscode.postMessage({type:'ready'});
</script></body></html>`;
}

module.exports = { notifyStart, dupBlocked, open, html, screenList, recentSel, addRecentSel, recentSelNamed, projectChanged, projOfP };
