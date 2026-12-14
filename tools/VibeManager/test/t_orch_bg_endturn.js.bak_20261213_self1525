// 개선안 20261204192004_INC 시험: 반영 세션이 백그라운드 시험을 기다리며 결과 JSON 없이 턴을 끝냄(.vibe/logs/2026-12-04T17-33-39_claude_orch.log 끝 4줄)
//   ① 로그 끝 4줄(Monitor 거절 뒤 result 'run_all 이 아직 도는 중입니다. 끝나면 알림이 옵니다.', keep_alive, exit 1) = 분류 '시험 대기 중 종료'
//   ② 같은 세션에 이어 하기 지시 1회 → 전경 시험 뒤 결과 JSON 을 받음(R7 사건 0건)
//   ③ 이어 하기 지시에 답하지 않음 = 백그라운드 대기 상한 뒤 끊고 '시험 대기 중 종료'(R7 사건 0건)
//   ④ 결과 JSON 을 요구하지 않은 요청, JSON 이 있는 결과 = 분류 없음
//   ⑤ 결과 JSON 을 요구한 요청 앞에 전경 시험 지시가 붙음
//   사용: node test/t_orch_bg_endturn.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bgendturn-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentTimeoutMin: 1, agentAfterResultSec: 3, agentAfterResultBgSec: 6 } }));
fs.mkdirSync(vibeDir, { recursive: true });
// 로그 끝 4줄(2026-12-04T17-33-39_claude_orch.log). result 줄은 판정에 쓰는 키만 남김
const LOG_TAIL = [
  '{"type":"result","subtype":"success","is_error":false,"num_turns":74,"result":"run_all 이 아직 도는 중입니다. 끝나면 알림이 옵니다.","permission_denials":[{"tool_name":"Monitor"}],"terminal_reason":"completed","session_id":"s1"}',
  '{"type":"keep_alive"}',
  '',
  '--- exit 1 ---',
];
// 가짜 claude: mode.txt = cont(이어 하기 지시에 결과 JSON 으로 답함) | ignore(답하지 않고 keep_alive 만)
const fake = path.join(root, 'fake_claude.js');
fs.writeFileSync(fake, `
const fs=require('fs'),path=require('path');const mode=fs.readFileSync(path.join('.vibe','mode.txt'),'utf8').trim();const out=o=>console.log(JSON.stringify(o));
const tail=JSON.parse(fs.readFileSync(path.join('.vibe','tail.json'),'utf8'));let buf='',n=0,ka=null;
fs.writeFileSync(path.join('.vibe','prompt1.txt'),'');
process.stdin.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\\n'))>=0){const ln=buf.slice(0,i);buf=buf.slice(i+1);if(ln.trim())msg(ln);}});
function msg(ln){n++;const t=((JSON.parse(ln).message||{}).content||[{}])[0].text||'';fs.appendFileSync(path.join('.vibe','prompt'+n+'.txt'),t);
 if(n===1){out({type:'system',subtype:'init',session_id:'s1'});
  out({type:'assistant',message:{content:[{type:'tool_use',id:'tb1',name:'PowerShell',input:{command:'node tools/VibeManager/test/run_all.js tools/VibeManager',run_in_background:true}}]}});
  out({type:'system',subtype:'task_started',task_id:'bg1',tool_use_id:'tb1',is_backgrounded:true,task_type:'local_bash'});
  out({type:'assistant',message:{content:[{type:'text',text:'run_all 이 아직 도는 중입니다. 끝나면 알림이 옵니다.'}]}});
  console.log(tail[0]);ka=setInterval(()=>console.log(tail[1]),1000);return;}
 if(n===2&&mode==='cont'){clearInterval(ka);out({type:'system',subtype:'init',session_id:'s1'});
  out({type:'assistant',message:{content:[{type:'text',text:'전경 실행 결과 PASS 3\\n\\x60\\x60\\x60json\\n{"applied":true,"verified":true}\\n\\x60\\x60\\x60'}]}});
  out({type:'result',subtype:'success',is_error:false,num_turns:76,result:'done',session_id:'s1'});setTimeout(()=>process.exit(0),200);}
}
`);
fs.writeFileSync(path.join(vibeDir, 'tail.json'), JSON.stringify(LOG_TAIL));
const fakeCmd = path.join(root, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, claude: fakeCmd, claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], notify: () => { } });
const setMode = m => { fs.writeFileSync(path.join(vibeDir, 'mode.txt'), m); for (const f of ['prompt1.txt', 'prompt2.txt']) try { fs.unlinkSync(path.join(vibeDir, f)); } catch { } };
const R7 = () => watch.listAll().filter(i => i.rule === 'R7').length;
// claude.end 끝 기록(orch-agent.js evt 와 같은 키)을 감시기에 넣음
const feed = (r, label) => watch.onEvent({ type: 'claude.end', ms: Date.now(), wb: 0, screen: '', source: 'orch', label, exit: r.code, hasResult: !!r.result, lastType: r.lastType || '', stoppedBy: r.stoppedBy || '', afterResultKill: r.afterResultKill === true, resultError: !!(r.result && r.result.is_error), endKind: r.endKind || '', anyOutput: !!r.text, stderrTail: r.stderr || '', log: r.log || '' });
const PROMPT = '개선안 반영. 마지막 출력은 아래 형식의 JSON 코드 블록 1개다.\n```json\n{ "applied": true }\n```';
(async () => {
  try {
    const bw = typeof agent.bgWaitEnd === 'function' ? agent.bgWaitEnd : () => '(함수 없음)';
    const resLine = JSON.parse(LOG_TAIL[0]);
    chk('① 로그 끝 4줄 결과 줄(열린 백그라운드 1개) = 시험 대기 중 종료', bw(resLine, resLine.result, 1, PROMPT) === '시험 대기 중 종료', bw(resLine, resLine.result, 1, PROMPT));
    chk('① 열린 백그라운드 0개여도 대기 문구면 시험 대기 중 종료', bw(resLine, resLine.result, 0, PROMPT) === '시험 대기 중 종료', bw(resLine, resLine.result, 0, PROMPT));
    chk('④ 결과 JSON 을 요구하지 않은 요청 = 분류 없음', bw(resLine, resLine.result, 1, '사건 없이 온 사용자 지시이므로 답만 쓴다') === '');
    chk('④ 결과 JSON 이 있는 턴 = 분류 없음', bw(resLine, '```json\n{"applied":true}\n```', 1, PROMPT) === '');
    const r7a = R7();
    setMode('cont'); let t0 = Date.now(); const r = await agent.runClaude(PROMPT, { label: '반영 시험 대기 이어 하기' }); const s1 = (Date.now() - t0) / 1000;
    const p2 = fs.existsSync(path.join(vibeDir, 'prompt2.txt')) ? fs.readFileSync(path.join(vibeDir, 'prompt2.txt'), 'utf8') : '';
    chk('② 분류 = 시험 대기 중 종료', r.endKind === '시험 대기 중 종료', `endKind=${r.endKind}`);
    chk('② 같은 세션에 이어 하기 지시 1회(전경 실행 요구)', /전경 실행/.test(p2), p2.slice(0, 60));
    chk('② 이어 한 턴의 결과 JSON 을 받고 성공(exit 0)', r.ok === true && r.code === 0 && !!agent.lastJsonBlock(r.text), `ok=${r.ok} code=${r.code} turns=${r.turns} ${s1.toFixed(1)}초`);
    feed(r, '반영 시험 대기 이어 하기');
    chk('② R7 사건 0건', R7() === r7a, `R7 ${r7a} → ${R7()}`);
    setMode('ignore'); t0 = Date.now(); const r2 = await agent.runClaude(PROMPT, { label: '반영 시험 대기 무응답' }); const s2 = (Date.now() - t0) / 1000;
    chk('③ 이어 하기에 답 없음 = 대기 상한(시험 6초) 뒤 끊고 시험 대기 중 종료', r2.endKind === '시험 대기 중 종료' && r2.afterResultKill === true && r2.timedOut === false && s2 < 30, `endKind=${r2.endKind} after=${r2.afterResultKill} code=${r2.code} ${s2.toFixed(1)}초`);
    feed(r2, '반영 시험 대기 무응답');
    chk('③ R7 사건 0건', R7() === r7a, `R7 ${r7a} → ${R7()}`);
    const p1 = fs.existsSync(path.join(vibeDir, 'prompt1.txt')) ? fs.readFileSync(path.join(vibeDir, 'prompt1.txt'), 'utf8') : '';
    chk('⑤ 결과 JSON 요청 앞 전경 시험 지시', /\[시험 실행\][^\n]*timeout 을 건 전경 실행/.test(p1));
    feed({ code: 1, result: null, text: '', stderr: '' }, '대조 결과 줄 없이 exit 1');
    chk('⑥ 대조: 결과 줄 없이 exit 1 = R7 1건(감시기가 끝 기록을 판정함)', R7() === r7a + 1, `R7 ${r7a} → ${R7()}`);
    // 개선안 20261209143628_INC: 결과 줄을 받은 뒤 exit 1. 성공 결과 뒤 끊음 = 사건 없음, 오류 결과 = 결과 글로 분류(.vibe/logs/2026-12-04T05-34-26_claude_orch.log)
    const base = { type: 'claude.end', wb: 0, screen: '', source: 'orch', exit: 1, hasResult: true, anyOutput: true, stoppedBy: '', stderrTail: '', lastType: 'keep_alive' };
    let n0 = R7(); watch.onEvent({ ...base, ms: Date.now(), label: '성공 결과 뒤 끊음', afterResultKill: true, resultError: false, log: 'a.log' });
    chk('⑦ 성공 결과 뒤 VMO 가 끊은 exit 1 = R7 0건', R7() === n0, `R7 ${n0} → ${R7()}`);
    n0 = R7(); watch.onEvent({ ...base, ms: Date.now() + 1, label: '로그인 만료 결과', lastType: 'result:success', afterResultKill: false, resultError: true, resultText: 'Failed to authenticate: this login reached its time limit and cannot be renewed. Run `claude auth login` to sign in again', log: 'b.log' });
    const li = watch.listAll().find(i => i.rule === 'R7' && i.evidence && i.evidence.log === 'b.log') || {};
    chk('⑧ 오류 결과(로그인 만료 글) = R7 1건, 분류 로그인 만료', R7() === n0 + 1 && /로그인 만료/.test(li.title || ''), `R7 ${n0} → ${R7()} ${li.title || ''}`);
    n0 = R7(); watch.onEvent({ ...base, ms: Date.now() + 2, label: '기타 오류 결과', afterResultKill: false, resultError: true, resultText: 'API Error 500', log: 'c.log' });
    const li2 = watch.listAll().find(i => i.rule === 'R7' && i.evidence && i.evidence.log === 'c.log') || {};
    chk('⑨ 오류 결과(분류 낱말 없음) = 결과 오류(응답 중 종료 아님)', /결과 오류/.test(li2.title || '') && !/응답 중 종료/.test(li2.title || ''), li2.title || `R7 ${n0} → ${R7()}`);
  } catch (e) { chk('실행 오류 없음', false, e.stack); }
  try { agent.dispose && agent.dispose(); } catch { } try { watch.dispose && watch.dispose(); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
