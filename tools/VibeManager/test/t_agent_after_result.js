// 2026-12-04 사용자 지시 'BATCH JOB 이 며칠째 다음 단계로 진행 안 됨, 근본 원인 해결' 시험
//   ① 결과 줄(result) 뒤 백그라운드 명령 때문에 끝나지 않는 Claude = 정해진 초 뒤 끊고 결과대로 성공 판정(시간 초과 아님)
//   ② 결과 줄 없이 멈춘 Claude = 종전대로 시간 초과(실패)
//   ③ BATCH JOB 양보 판정의 마지막 활동 시각 = 목록 안 항목의 마지막 기록(실패, 다시 시도 포함)
//   사용: node test/t_agent_after_result.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'afterres-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentTimeoutMin: 1, agentAfterResultSec: 3 } }));
fs.mkdirSync(vibeDir, { recursive: true });
// 가짜 claude: mode.txt = hang(결과 줄 뒤 keep_alive 만 보내며 끝나지 않음, 08:22 실측 모양) | stuck(결과 줄 없이 멈춤)
const fake = path.join(root, 'fake_claude.js');
fs.writeFileSync(fake, `
const fs=require('fs'),path=require('path');let inp='';process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});let done=false;
function go(){if(done)return;done=true;const mode=fs.readFileSync(path.join('.vibe','mode.txt'),'utf8').trim();const out=o=>console.log(JSON.stringify(o));
 out({type:'system',subtype:'init',session_id:'s1'});
 if(mode==='stuck'){setInterval(()=>out({type:'keep_alive'}),1000);return;}
 out({type:'assistant',message:{content:[{type:'text',text:'끝'}]}});out({type:'result',subtype:'success',is_error:false,num_turns:3,duration_ms:10,total_cost_usd:0,session_id:'s1'});
 setInterval(()=>out({type:'keep_alive'}),1000);}
`);
const fakeCmd = path.join(root, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, claude: fakeCmd, claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], notify: () => { } });
const setMode = m => fs.writeFileSync(path.join(vibeDir, 'mode.txt'), m);
(async () => {
  try {
    setMode('hang'); let t0 = Date.now(); const r = await agent.runClaude('시험', { label: '결과 뒤 대기' }); const s1 = (Date.now() - t0) / 1000;
    chk('① 결과 뒤 끝나지 않음 = 3초 설정 뒤 끊고 성공(시간 초과 아님)', r.ok === true && r.afterResultKill === true && r.timedOut === false && !!r.result, `ok=${r.ok} after=${r.afterResultKill} timedOut=${r.timedOut} ${s1.toFixed(1)}초`);
    chk('① 걸린 시간 = 60초 시간 초과보다 짧음(3초 + 종료)', s1 < 20, s1.toFixed(1));
    setMode('stuck'); t0 = Date.now(); const r2 = await agent.runClaude('시험', { label: '결과 없이 멈춤' }); const s2 = (Date.now() - t0) / 1000;
    chk('② 결과 줄 없이 멈춤 = 시간 초과 실패(끊기 규칙 안 탐)', r2.ok === false && r2.timedOut === true && r2.afterResultKill === false, `ok=${r2.ok} timedOut=${r2.timedOut} ${s2.toFixed(1)}초`);
  } catch (e) { chk('실행 오류 없음', false, e.stack); }
  // ③ 양보 판정의 마지막 활동 시각
  const sc = require(path.join(dir, 'orch-selfcheck'));
  const at = ms => new Date(ms + 9 * 3600000).toISOString().replace('Z', '+09:00');
  const now = Date.parse('2026-12-04T08:50:00+09:00');
  const props = {
    A: { status: 'applied', history: [{ at: at(Date.parse('2026-12-04T08:17:43+09:00')) }] },
    B: { status: 'pending', history: [{ at: at(Date.parse('2026-12-04T08:48:14+09:00')) }, { at: at(Date.parse('2026-12-04T08:49:54+09:00')) }] },
  };
  const imp = { get: id => props[id] };
  const le = sc._lastEndOf({ order: ['A', 'B'], lastEndMs: 0 }, imp, now);
  chk('③ 실패 뒤 다시 시도(pending) 기록도 활동으로 셈(08:49:54, 종전 08:17:43 → 08:50 양보 꺼짐)', le === Date.parse('2026-12-04T08:49:54+09:00'), new Date(le).toISOString());
  const src = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
  chk('④ 결과 뒤 끊기 = 프로세스 묶음(taskkill /T), 끝 기록에 afterResultKill', /afterKill = true;[^\n]*taskkill', \['\/pid', String\(child\.pid\), '\/T', '\/F'\]/.test(src) && /afterResultKill: afterKill, resultError/.test(src));
  try { agent.dispose && agent.dispose(); } catch { } try { watch.dispose && watch.dispose(); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
