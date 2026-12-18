// 2026-12-04 사용자 지시 'orch-agent.js 의 사람 확인 경로에 권장안을 남기도록' 시험. 임시 폴더만 씀
//   ① Claude 비정상 종료(R7) 코드 조치 = 사람 확인 + 권장안(rec) → 자동 승인이 권장안으로 대기열에 넣음
//   ② 코드 조치 권장안은 같은 문제 조치 상한과 무관(사건마다 1회)
//   ③ 사람 확인 줄의 다음 행동 = 권장안
//   ④ 사람 확인으로 넘기는 경로 전부 권장안을 남김(직접 'need-user' 쓰는 곳 0), 권장안 진행은 코드 조치를 다시 돌리지 않음
//   사용: node test/t_need_rec.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'needrec-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_ONLY', orch: { busyCheck: false, agentEnabled: false, autoApplyAll: true, coreAutoApply: true, agentMaxAttempts: 2 } }));
const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], needAutoMs: 0 });
(async () => {
  let release = null; const hold = agent.withLock('test_hold', () => new Promise(r => { release = r; })); // 에이전트를 바쁘게 둠 = 넣은 조치가 대기열에서 기다림
  const i1 = watch.raise('R7', { screen: '', sig: 'R7|응답 중 종료', title: 'Claude 비정상 종료 (exit 1). 응답 중 종료', evidence: { cls: '응답 중 종료', log: '.vibe/logs/x.log', label: '개선안 반영 게이트 측정' } });
  await agent.codeAction(watch.get(i1.id));
  const a = watch.get(i1.id);
  chk('① R7 코드 조치 = 사람 확인 + 권장안(끊긴 작업 새 세션 1회, 이미 끝난 작업이면 해결 처리)', !!a.rec && /새 세션으로 1회 다시 실행/.test(a.rec) && /개선안 반영 게이트 측정/.test(a.rec) && /이미 끝낸 작업이면 다시 실행하지 않고/.test(a.rec) && (a.actions || []).some(x => /권장안: /.test(x.what)), a);
  await new Promise(r => setTimeout(r, 300)); // needUser 가 100ms 뒤 autoNeedUser 를 부름
  let q = []; try { q = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'agent_queue.json'), 'utf8')); } catch { }
  const b = watch.get(i1.id);
  chk('① 자동 승인 = 열림 + 권장안을 지시로 대기열', b.status === 'open' && !!b.autoRec && q.some(x => x.id === i1.id && /^권장안 자동 진행\(/.test(x.extra) && /새 세션으로 1회/.test(x.extra)), { st: b.status, q });
  // ② 조치 상한 도달한 서명이어도 코드 조치 권장안은 1회 진행
  const hf = path.join(vibeDir, 'orch', 'agent_attempts.json'); const sig = 'R8|tcp'; const sig3 = 'R8|tcp2'; const tt = [Date.now() - 1000, Date.now() - 500, Date.now() - 100]; fs.writeFileSync(hf, JSON.stringify({ [sig]: tt, [sig3]: tt })); // 같은 서명은 같은 사건으로 묶이므로 서명을 나눔
  const i2 = watch.raise('R5', { screen: '', sig, title: 'TCP', evidence: {} });
  watch.update(i2.id, { status: 'need-user', rec: 'tools/x.js 확인 뒤 다시 조치' }, { by: 'VMO', what: '시험' });
  const i3 = watch.raise('R5', { screen: '', sig: sig3, title: 'TCP2', evidence: {} });
  watch.update(i3.id, { status: 'need-user', agent: { next_for_user: 'tools/y.js 확인' } }, { by: 'VMO', what: '시험' });
  const n = agent.autoNeedUser();
  chk('② 코드 조치 권장안 = 조치 상한과 무관하게 1회 진행, 에이전트 다음 행동은 종전대로 상한 적용', watch.get(i2.id).status === 'open' && watch.get(i3.id).status === 'need-user' && n === 1, { n, s2: watch.get(i2.id).status, s3: watch.get(i3.id).status });
  const i4 = watch.raise('R5', { screen: '', sig: 'x|fe', title: 'FE', evidence: {} });
  watch.update(i4.id, { status: 'need-user', rec: 'nscm-fe/src/a.tsx 수정' }, { by: 'VMO', what: '시험' });
  agent.autoNeedUser();
  chk('② 금지 목록 대상 권장안(DB MODE 의 FE) = 사람 확인 그대로', watch.get(i4.id).status === 'need-user' && !watch.get(i4.id).autoRec);
  const top = watch.needUserTop(10).find(x => x.id === i4.id);
  chk('③ 사람 확인 줄 다음 행동 = 권장안', !!top && top.next === '권장안: nscm-fe/src/a.tsx 수정', top);
  const src = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
  const direct = (src.match(/status: 'need-user'/g) || []).length;
  chk('④ 사람 확인으로 넘기는 곳 = needUser 도우미 1곳만(직접 쓰는 곳 0), 호출 11곳', direct === 1 && (src.match(/needUser\(/g) || []).length >= 12, { direct, calls: (src.match(/needUser\(/g) || []).length });
  chk('④ 권장안 진행, 열린 일 장부 다시 넘김은 코드 조치를 다시 돌리지 않고 권장안은 조치 상한을 보지 않음', src.includes("if (!String(job.extra || '').trim() && QUICK_RULES.test(inc.rule)) return R('code', 'quick');") && src.includes("job.manual ? true : String(job.extra || '').startsWith(REC_PFX) ? 'rec' : false") && src.includes('claudeAction(inc2, job.extra, gateManual(job), ro)') && src.includes("if (manual !== 'rec' && n >= cfg.agentMaxAttempts)"));
  chk('④ 에이전트 결과가 사람 확인인데 다음 행동이 비면 권장안(허용 범위 밖 파일 변경은 빼고 사람 확인 그대로)', src.includes("if (patch.status === 'need-user' && !propId && !outMine && !String(out.next_for_user || '').trim()) patch.rec =") && src.includes('outMine = jo.mine.length;'));
  agent.stop('시험'); if (release) release({ ok: true }); await hold; await new Promise(r2 => setTimeout(r2, 200)); agent.stop('시험');
  try { agent.dispose(); } catch { } try { watch.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
