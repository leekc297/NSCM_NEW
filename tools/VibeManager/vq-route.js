// 2026-11-30 사용자: 검증 쿼리(클라우드 SQL ERROR, 속도 점검) 요청 회신이 오래 걸림 → 기존 작업분과 생성기로 먼저 회신
//   프롬프트가 검증 쿼리 요청 모양이면 AI 를 부르기 전에 tools/Analysis/verify_query/verify_query.py ask 를 돌려 결과를 Console 에 보이고,
//   AI 에는 결과 파일 경로와 '남은 항목만' 지시를 붙인다. 분류 정본 = verify_query/kinds.csv(여기 LOOKS 는 python 을 띄울지 거르는 낱말)
//   끄기 = harness.json orch.vqPrepare false
'use strict';
const fs = require('fs'); const path = require('path'); const cp = require('./proc-registry').cp('vq-route');
const LOOKS = /쿼리|QUERY|\bSQL|회신|결과[^\n]{0,10}(보냅|보내)|VQ\||(ORA|PLS)-\d{5}|\d{2}번?\s*실행|경과 시간|-{25,}/i;
const LIMIT_MS = 150000;

// 2026-12-10 사용자 지시 R332('실행하지 말고 쿼리만 제공해주세요.') = 생성기에 --no-run 을 넘겨 사내 DB 실행 생략. '20번 실행 시 오류' 같은 글은 걸리지 않음
const NO_RUN = /실행\s*하지\s*말|실행\s*없이|실행\s*금지|쿼리만\s*(제공|주세요|줘)/;
function looks(text) { return LOOKS.test(String(text || '')); }
function noRun(text) { return NO_RUN.test(String(text || '')); }
function enabled(p) { try { const h = JSON.parse(fs.readFileSync(require('./vibe-ctx').harnessFileOf(p), 'utf8').replace(/^﻿/, '')); return !(h.orch && h.orch.vqPrepare === false); } catch { return true; } }
function stamp(d = new Date()) { const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}_${d.getMilliseconds()}`; }

/** 종료 코드와 결과 파일 → { state: none|ok|part|fail, md, rel, note } */
function verdict(code, md, relOut, noRunReq) {
  if (code === 3) return { state: 'none' };
  if (!md || (code !== 0 && code !== 1)) return { state: 'fail' };
  const state = code === 0 ? 'ok' : 'part';
  // 2026-12-04 R323: 사용자가 회신한 실행 결과 해석(md 에 '## 회신 결과 해석')은 원인, 근거 값, 조치를 본문에 적음
  const reply = /^## 회신 결과 해석/m.test(md);
  const note = ` [검증 쿼리 자동 회신 결과 ${relOut}. 이 내용은 사용자에게 이미 보임] 이 파일을 먼저 읽는다. ${noRunReq ? '적힌 SQL 파일을 다시 만들지 않고' : '적힌 SQL 파일과 사내 실행 결과를 다시 만들거나 다시 조회하지 않고'}, 룰 문서를 새로 열지 않는다(10_RULES_KEEP A-12). `
    + (state === 'part' ? '자동 생성 못함, 오류로 적힌 항목만 이어서 처리한다. ' : '')
    + (reply ? `요청 가운데 이 결과에 없는 항목만 처리하고, 원인, 근거 값, 조치를 답변 본문에 적고 분석 파일 링크 ${relOut} 를 함께 적는다.`
      : '요청 가운데 이 결과에 없는 항목만 처리하고, 없으면 결과 요약 5줄 이내와 링크만 적고 끝낸다. 클라우드 원인은 회신 전에 단정하지 않는다.')
    + (noRunReq ? ' 사용자가 실행 금지. DB 를 실행하지 않고 미실행으로 표시한다(SELECT, EXPLAIN PLAN 포함).' : '');
  return { state, md, rel: relOut, note };
}

/** 반환: null(검증 쿼리 요청 아님, 꺼짐, 실패) | { note, stopped, state } */
// 2026-12-04 16:2x 사용자 'BATCH JOB 에 대한 속도 개선 중에는 (검증 쿼리 자동 회신 카드가) 불필요하게 보이네요'
//   BATCH 실행 로그 회신('===== START BATCH_...')이나 BATCH JOB 속도 개선 글이고 검증 쿼리 결과 줄(VQ|)이 없으면 카드 없이 바로 AI(16:17 카드 = VQ 줄 0개, ORA-30926 뜻 없음, 39초)
const BATCH_PERF = /={3,}\s*START\s+BATCH_|BATCH\s*JOB[^\n]{0,20}속도|속도\s*개선[^\n]{0,20}BATCH/i;
function batchPerf(text) { const t = String(text || ''); return BATCH_PERF.test(t) && !/VQ\|/.test(t); }
function prepare(wb, p, id, text, opt = {}) {
  if (!looks(text) || !enabled(p) || batchPerf(text)) return Promise.resolve(null);
  const py = path.join(p.root, 'tools', 'Analysis', 'verify_query', 'verify_query.py');
  if (!fs.existsSync(py)) return Promise.resolve(null);
  const ts = stamp(); const sid = /^[A-Z]{2,4}\d{4}(_\d{2})?[A-Z]?$/.test(id || '') ? id : '';
  const inF = path.join(p.vibeDir, 'tmp', `vq_${ts}_${wb.inst || 0}.txt`); const outF = path.join(p.root, 'Doc', 'verify', '_vq', 'last', `${sid || 'COMMON'}_${ts}.md`);
  fs.mkdirSync(path.dirname(inF), { recursive: true }); fs.mkdirSync(path.dirname(outF), { recursive: true });
  try { fs.unlinkSync(outF); } catch { /* 앞 결과 없음 */ }
  fs.writeFileSync(inF, String(text), 'utf8');
  const nr = noRun(text);
  const args = ['-u', py, 'ask', '--text-file', inF, '--out', outF].concat(sid ? ['--id', sid] : [], nr ? ['--no-run'] : []);
  return new Promise(res => {
    const t0 = Date.now(); const spawn = opt.spawn || cp.spawn; const rec = { child: null, label: '검증 쿼리 준비' }; const key = `vq${t0}`;
    let out = '', done = false, timer = null;
    const end = r => { if (done) return; done = true; if (timer) clearTimeout(timer); if (wb.procs) wb.procs.delete(key); try { wb.updateBusy(); } catch { /* 닫힌 창 */ } try { fs.unlinkSync(inF); } catch { /* 이미 없음 */ } res(r); };
    let child; try { child = spawn(p.python || 'python', args, { cwd: p.root, windowsHide: true, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' }) }); } catch (e) { end(null); return; }
    rec.child = child; if (wb.procs) wb.procs.set(key, rec); try { wb.updateBusy(); } catch { /* 닫힌 창 */ }
    const onD = d => { out += d.toString('utf8'); }; child.stdout.on('data', onD); child.stderr.on('data', onD);
    timer = setTimeout(() => { rec.timeout = true; try { if (process.platform === 'win32') cp.spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true }); else child.kill(); } catch { /* 이미 끝남 */ } }, opt.limitMs || LIMIT_MS);
    child.on('error', e => { wb.post({ type: 'chat', role: 'meta', text: `검증 쿼리 자동 회신 못함: ${e.message}. AI 로 진행` }); end(null); });
    child.on('close', code => {
      if (rec.stopped) { end({ stopped: true, note: '' }); return; }
      let md = ''; try { md = fs.readFileSync(outF, 'utf8'); } catch { /* 분류 아님 또는 실패 */ }
      const v = verdict(code, md, path.relative(p.root, outF).split(path.sep).join('/'), nr);
      if (v.state === 'none') { end(null); return; }
      if (v.state === 'fail') { wb.post({ type: 'chat', role: 'meta', text: `검증 쿼리 자동 회신 못함(${rec.timeout ? `${Math.round((opt.limitMs || LIMIT_MS) / 1000)}초 초과` : `종료 코드 ${code}`}). AI 로 진행\n${out.trim().split(/\r?\n/).slice(-3).join('\n').slice(0, 400)}` }); end(null); return; }
      wb.post({ type: 'chat', role: 'assistant', text: md });
      wb.post({ type: 'chat', role: 'meta', text: `검증 쿼리 자동 회신 ${((Date.now() - t0) / 1000).toFixed(1)}초. 요청에 남은 항목은 AI 가 이어서 확인` });
      end({ note: v.note, stopped: false, state: v.state });
    });
  });
}

module.exports = { looks, enabled, verdict, prepare, LOOKS, batchPerf, noRun, NO_RUN };
