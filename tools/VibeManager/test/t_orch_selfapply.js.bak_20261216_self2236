// VM 자가 보완 반영 절차 시험 — 임시 폴더 + 가짜 claude. 실제 Claude 호출 없음
//   승인 → 반영 전 게이트 · 백업 → (가짜 claude 가 저장소 파일 수정) → 반영 뒤 게이트 → 설치 폴더 복사 · CHANGELOG 절 → 되돌리기
//   게이트에서 새로 어긋나면 대상 파일 복원 · 설치 폴더는 그대로 · 반영 실패 기록
//   사용: node test/t_orch_selfapply.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
// 개선안 20261130112708_SELF_2: 시험 전체를 Windows 짧은 날짜 형식 dd/MM/yyyy 로 돌려 CHANGELOG 절 일자가 yyyy-MM-dd 로 남는지 봄
{ const x0 = cp.execFileSync; cp.execFileSync = function (f, a, o) { return f === 'reg' && (a || []).includes('sShortDate') ? '    sShortDate    REG_SZ    dd/MM/yyyy\r\n' : x0.call(this, f, a, o); }; }
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'selfapply-')); const vibeDir = path.join(root, '.vibe'); const inst = path.join(root, 'installed');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8'); const NL = String.fromCharCode(10);
const A0 = "module.exports = { value: 1 };\n";
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { noHumanStop: false, batchMode: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfRepairEnabled: false } })); // ①~⑦ = 진단 고리 없이 종전 재시도 경로 · ⑧ 에서 켬
W('tools/VibeManager/a.js', A0); W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}');
W('tools/VibeManager/CHANGELOG.md', '## (판 번호 없음, VM 저장소) 종전 절 (2026-11-19 10:00)\n- 내용\n');
fs.mkdirSync(path.join(root, 'tools', 'VibeManager', 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(root, 'tools', 'VibeManager', 'test', 'run_all.js'));
W('tools/VibeManager/test/t_a.js', "const a = require(require('path').join(process.argv[2], 'a.js')); const ok = typeof a.value === 'number' && a.value > 0; console.log(ok ? 'PASS' : 'FAIL', 'value 양수'); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);\n");
for (const f of ['a.js', 'package.json', 'quick.json', 'steps.json', 'CHANGELOG.md']) { fs.mkdirSync(inst, { recursive: true }); fs.copyFileSync(path.join(root, 'tools', 'VibeManager', f), path.join(inst, f)); }
W('.gitignore', '.vibe/\ninstalled/\n');
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
const fake = path.join(vibeDir, 'fake_claude.js'); fs.mkdirSync(vibeDir, { recursive: true });
fs.writeFileSync(fake, `
const fs=require('fs'),path=require('path');let inp='';let done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});
function go(){if(done)return;done=true;fs.writeFileSync(path.join('.vibe','last_prompt.txt'),inp);const mode=fs.readFileSync(path.join('.vibe','mode.txt'),'utf8').trim();const out=o=>console.log(JSON.stringify(o));
 if(inp.includes('반영 실패한 개선안의 실패 원인 진단')){ const dec=fs.readFileSync(path.join('.vibe','repair.txt'),'utf8').trim(); fs.appendFileSync(path.join('.vibe','calls.txt'),'repair|'+dec+'\\n'); const j={decision:dec,cause:'tools/VibeManager/test/t_a.js:1 value 양수 기대',reason:dec==='stop'?'사람 판단 필요':'',proposal:dec==='revise'?{title:'a.js 값 7 로(고친 안)',evidence:'t_a.js 기대 양수',targets:['tools/VibeManager/a.js'],before_after:'value -5 -> 7',verify:'',rollback:'',sig:'a-neg-fix'}:{}}; if(dec==='revise'){ try{ Object.assign(j.proposal, JSON.parse(fs.readFileSync(path.join('.vibe','repair_extra.json'),'utf8'))); }catch(e){} } out({type:'system',subtype:'init',session_id:'s'}); out({type:'assistant',message:{content:[{type:'text',text:'\`\`\`json\\n'+JSON.stringify(j)+'\\n\`\`\`'}]}}); out({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0.01,session_id:'s'}); setTimeout(()=>process.exit(0),50); return; }
 fs.appendFileSync(path.join('.vibe','calls.txt'),mode+'|'+(/백업\\(\\.bak\\)은 VMO 가 이미/.test(inp)?'selfprompt':'plain')+'\\n');
 if(mode==='hang'){ fs.writeFileSync(path.join('tools','VibeManager','a.js'),'module.exports = { value: 9 };\\n'); out({type:'system',subtype:'init',session_id:'s'}); out({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:'tools/VibeManager/a.js',old_string:'value: 1',new_string:'value: 9'}}]}}); setTimeout(()=>process.exit(0),60000); return; }
 fs.writeFileSync(path.join('tools','VibeManager','a.js'), mode==='good7' ? 'module.exports = { value: 7 };\\n' : mode==='good' ? 'module.exports = { value: 2 };\\n' : 'module.exports = { value: -5 };\\n');
 const j={applied:true,verified:true,changed_files:['tools/VibeManager/a.js'],verify_result:'확인 명령 없음',note:''};
 out({type:'system',subtype:'init',session_id:'s'});
 out({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:'tools/VibeManager/a.js'}},{type:'text',text:'결과\\n\`\`\`json\\n'+JSON.stringify(j)+'\\n\`\`\`'}]}});
 out({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0.01,session_id:'s'});setTimeout(()=>process.exit(0),50);}
`);
const fakeCmd = path.join(vibeDir, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const setMode = m => fs.writeFileSync(path.join(vibeDir, 'mode.txt'), m);
const p = { root, vibeDir, extDir: inst, claude: fakeCmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const st = require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck'));
ev.init(vibeDir); watch.init(p, {}); const notes = []; agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: t => notes.push(t) });
const scNotes = []; sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false, notify: t => scNotes.push(t) });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const baks = (d, re) => fs.readdirSync(d).filter(f => re.test(f));
(async () => {
  const a = im.add({ title: 'a.js 값 2 로 변경', evidence: 'S5|a 오류 3회', targets: ['tools/VibeManager/a.js'], before_after: 'value 1 → 2', verify: '', rollback: '', sig: 'a-value', check: 'S5', selfKey: 'S5|a' }, 'self');
  let pr = im.get(a.id);
  chk('자가진단 개선안 등록: id 끝 SELF · self 표시', /_SELF$/.test(a.id) && pr.self === true && pr.check === 'S5' && pr.selfKey === 'S5|a' && pr.status === 'pending', a.id);
  // ① 게이트 실패: 시험이 실패하는 수정 → 복원 · 설치 폴더 그대로
  setMode('bad'); let r = await im.approve(a.id, '사용자'); pr = im.get(a.id);
  chk('게이트 실패 = 반영 실패 · 저장소 복원 · 설치 폴더 그대로', r.ok === false && pr.status === 'apply-failed' && R('tools/VibeManager/a.js') === A0 && fs.readFileSync(path.join(inst, 'a.js'), 'utf8') === A0, pr.status);
  chk('실패 기록에 새로 어긋난 항목(S2 t_a.js)', pr.gate && pr.gate.ok === false && pr.gate.newBad.some(x => /S2 t_a\.js/.test(x)) && pr.history.some(h => /게이트에서 새로 어긋난 항목 1건/.test(h.what)), JSON.stringify(pr.gate));
  chk('실패 기록에 반영 전 항목 문장 목록(gate.pre, 최대 20건)', pr.gate && Array.isArray(pr.gate.pre) && pr.gate.pre.length <= 20, JSON.stringify(pr.gate && pr.gate.pre)); // 개선안 20261213161121_SELF
  chk('실패 때 CHANGELOG 그대로', !/VMO 자가 보완/.test(R('tools/VibeManager/CHANGELOG.md')));
  chk('프롬프트 = 자가 보완용(백업 · 설치 폴더 · CHANGELOG 는 VMO)', fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').trim().split(NL).pop() === 'bad|selfprompt');
  // ② 통과: 설치 폴더 복사 · 백업 · CHANGELOG 절
  setMode('good'); r = await im.approve(a.id, '사용자'); pr = im.get(a.id);
  chk('게이트 통과 = 반영 완료 · 저장소 변경', r.ok === true && pr.status === 'applied' && /value: 2/.test(R('tools/VibeManager/a.js')) && pr.gate.ok === true, JSON.stringify(pr.history.slice(-2).map(h => h.what)));
  chk('설치 폴더 복사 1개 · 다시 로드 대기 표시', /value: 2/.test(fs.readFileSync(path.join(inst, 'a.js'), 'utf8')) && pr.synced.join() === 'a.js' && pr.needsReload === true && pr.appliedMs > 0);
  chk('백업: 저장소 .bak_<날짜>_self<시각> · 설치본 같은 태그', baks(path.join(root, 'tools', 'VibeManager'), /^a\.js\.bak_\d{8}_self\d{4}$/).length >= 1 && baks(inst, /^a\.js\.bak_\d{8}_self\d{4}$/).length === 1, baks(inst, /bak/).join(','));
  const cl = R('tools/VibeManager/CHANGELOG.md'); const head = cl.split(NL)[0];
  chk('CHANGELOG 맨 위 절: 제목 · 개선안 id · 확인 · 미확인 · 되돌리기', /^## \(판 번호 없음, VM 저장소 \+ 설치 폴더\) VMO 자가 보완: a\.js 값 2 로 변경 \(\d{4}-\d\d-\d\d \d\d:\d\d\)$/.test(head) && cl.includes(`개선안 ${a.id} 승인`) && /- 확인\(\d\d:\d\d 실행\): 구문 검사 1개 파일 통과, 시험 1\/1개 파일 통과/.test(cl) && /- 미확인: VS Code 실화면/.test(cl) && /- 되돌리기: .*a\.js\.bak_\d{8}_self\d{4}/.test(cl) && cl.includes('종전 절'), head);
  { const pat = require(path.join(dir, 'date-fmt')).pattern(); const us = /\n- 사용자\(([^)]*)\): 개선안/.exec(cl); // 개선안 20261130112708_SELF_2
    chk('CHANGELOG 절: Windows 형식 dd/MM/yyyy 에서도 사용자(일자) = yyyy-MM-dd HH:mm', pat === 'dd/MM/yyyy' && !!us && /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(us[1]), JSON.stringify([pat, us && us[1]])); }
  // ③ 되돌리기: 저장소 · 설치 폴더 복원 · 되돌림 절
  const rv = im.revert(a.id, '사용자'); pr = im.get(a.id);
  chk('되돌리기: 저장소 · 설치 폴더 반영 전 내용 · 상태 승인 대기', rv.ok && R('tools/VibeManager/a.js') === A0 && fs.readFileSync(path.join(inst, 'a.js'), 'utf8') === A0 && pr.status === 'pending', JSON.stringify(rv));
  chk('되돌림 절 추가', /^## \(판 번호 없음, VM 저장소 \+ 설치 폴더\) VMO 자가 보완 되돌림: [^\n]* \(\d{4}-\d\d-\d\d \d\d:\d\d\)\n- 사용자\(\d{4}-\d\d-\d\d \d\d:\d\d\): /.test(R('tools/VibeManager/CHANGELOG.md')));
  // ④ 사건에서 나온 종전 개선안은 종전 절차 그대로(게이트 · 복사 없음)
  const b = im.add({ title: '다른 안', evidence: '근거', targets: ['tools/VibeManager/a.js'], sig: 'other' }, 'incident'); setMode('good'); await im.approve(b.id, '사용자'); const pb = im.get(b.id);
  chk('종전 개선안: 게이트 · 설치 폴더 복사 없음', pb.status === 'applied' && !pb.gate && fs.readFileSync(path.join(inst, 'a.js'), 'utf8') === A0 && fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').trim().split(NL).pop() === 'good|plain');
  // ⑤ 자동 반영(2026-11-19): 기준 = 출처가 아닌 대상 · 생성물 삭제는 7일 지난 것만 · 실패한 안은 VM 파일이 바뀐 뒤 1회 다시
  const E = (title, targets, self) => sc.autoEligible({ self: self !== false, title, targets });
  chk('자동 대상 판정: VM 코드 = 자동(출처 무관)', E('a 값 변경', ['tools/VibeManager/a.js', 'tools/VibeManager/test/t_a.js']).kind === 'code' && E('검사기 수정', ['tools/Harness/verify/x.py']).ok === true && E('사건에서 나온 안', ['tools/VibeManager/a.js'], false).kind === 'code');
  chk('자동 대상 판정: 생성물 삭제 = 자동(delete)', E('서버 로그 2개 삭제', ['.vibe/logs/x.log']).kind === 'delete' && E('옛 백업 파일 삭제', ['tools/VibeManager/a.js.bak_20261030']).kind === 'delete' && E('스냅샷 폴더 삭제', ['.vibe/orch/snap/prop_1/']).kind === 'delete');
  chk('자동 대상 판정: 코드 파일 삭제 · 설정 · 실행 hook · 범위 밖 · 대상 없음 = 승인 필요, 룰 문서 = 자동(2026-11-23 21:4x)', E('a.js 파일 삭제', ['tools/VibeManager/a.js']).ok === true && /설정 파일/.test(E('상한 변경', ['tools/Harness/harness.json']).why) && E('룰', ['tools/VibeManager/rules/10.md']).ok === true && /hook/.test(E('h', ['tools/Harness/hooks/x.ps1']).why) && E('fe', ['nscm-fe/a.ts']).ok === true /* 2026-11-26 사용자 지시(승인 가이드 완화): FE·BE 는 작업 모드를 따름 — 이 시험 설정 repairScope DB_FE = 자동(DB_ONLY 승인은 t_checkerscan.js) */ && E('x', []).ok === false, JSON.stringify([E('a.js 파일 삭제', ['tools/VibeManager/a.js']), E('fe', ['nscm-fe/a.ts'])]));
  const oldLog = path.join(vibeDir, 'logs', 'old.log'); const newLog = path.join(vibeDir, 'logs', 'new.log'); fs.mkdirSync(path.dirname(oldLog), { recursive: true }); fs.writeFileSync(oldLog, 'x'.repeat(1000)); fs.writeFileSync(newLog, 'y'.repeat(500));
  const days = n => new Date(Date.now() - n * 86400000); fs.utimesSync(oldLog, days(8), days(8));
  const c1 = im.add({ title: '서버 로그 2개 삭제', evidence: 'S10', targets: ['.vibe/logs/old.log', '.vibe/logs/new.log'], sig: 'del-logs' }, 'self');
  const c2 = im.add({ title: '상한 값 변경', evidence: 'S12', targets: ['tools/Harness/harness.json'], sig: 'cfg-x', plain: { what: '동시에 도는 화면 수가 3개에서 2개로 줄어듦', risk: '여러 화면 작업이 늦게 끝남', undo: '값을 3으로 되돌림' } }, 'self');
  await new Promise(x => setTimeout(x, 5));
  const c3 = im.add({ title: 'a.js 값 음수로', evidence: '사건 근거', targets: ['tools/VibeManager/a.js'], sig: 'a-neg' }, 'incident');
  setMode('good'); let au = await sc.autoApplyNext(false); let pa = im.get(a.id); let p1 = im.get(c1.id);
  chk('자동 반영 1건째 = 가장 먼저 올라온 코드 안 · 반영 완료 · 승인자 VMO 자동', au.id === a.id && au.ok === true && pa.status === 'applied' && pa.auto === true && pa.history.some(h => /^VMO 자동/.test(h.by) && h.what === '승인') && /value: 2/.test(fs.readFileSync(path.join(inst, 'a.js'), 'utf8')), JSON.stringify(au));
  chk('생성물 삭제: 8일 된 로그만 삭제 · 새 로그는 남김 · 대기 기록', !fs.existsSync(oldLog) && fs.existsSync(newLog) && p1.status === 'pending' && /7일 기준 대기 1개/.test(p1.waitNote) && p1.autoWaitMs > Date.now() && p1.history.some(h => /삭제 1개 1,000바이트/.test(h.what)), JSON.stringify([p1.waitNote, p1.history.map(h => h.what)]));
  const dl = fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'delete_log.jsonl'), 'utf8').trim().split(NL).map(x => JSON.parse(x));
  { const df = require(path.join(dir, 'date-fmt')).fmtDT; const del = (p1.history.find(h => /^삭제 1개/.test(h.what)) || {}).what || ''; // 개선안 20261130071226_SELF(사용자 지시 R27)
    chk('R27: 대기 문구, 삭제 이력, 남긴 이유의 일자 = date-fmt fmtDT · 저장 값(at, 삭제 기록 mtime)은 ISO', p1.waitNote.endsWith(`다음 삭제 가능 ${df(p1.autoWaitMs)}`) && del.includes(`마지막 수정 ${df(days(8).getTime())}`.slice(0, 18)) && !/마지막 수정 [^,)]*T\d\d:/.test(del) && dl[0].kept[0].why === `마지막 수정 ${df(p1.autoWaitMs - 7 * 86400000)}, 7일 미만` &&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(dl[0].deleted[0].mtime) && /^\d{4}-\d\d-\d\dT/.test(dl[0].at), JSON.stringify([p1.waitNote, del, dl[0].kept[0].why, dl[0].deleted[0].mtime])); }
  chk('삭제 기록: 목록 · 크기 · 남긴 이유',dl.length === 1 && dl[0].deleted[0].file === '.vibe/logs/old.log' && dl[0].deleted[0].bytes === 1000 && dl[0].bytes === 1000 && /7일 미만/.test(dl[0].kept[0].why), JSON.stringify(dl[0]));
  chk('승인 대상(설정 파일) = 승인 대기 · 사유 · 업무 말 설명 보관', im.get(c2.id).status === 'pending' && /설정 파일/.test(im.get(c2.id).needsApproval) && im.get(c2.id).plain.risk === '여러 화면 작업이 늦게 끝남');
  setMode('bad'); au = await sc.autoApplyNext(false); let p3 = im.get(c3.id);
  chk('사건에서 나온 코드 안도 자동 · 게이트 실패 → 되돌림', au.id === c3.id && au.ok === false && p3.status === 'apply-failed' && p3.gated === true && p3.gate && p3.gate.ok === false && p3.autoTries === 1 && /value: 2/.test(R('tools/VibeManager/a.js')), JSON.stringify([au, p3.autoTries]));
  const callsN = () => fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').trim().split(NL).length; let n0 = callsN(); au = await sc.autoApplyNext(false);
  chk('실패 직후(VM 파일 그대로) = 다시 하지 않음 · Claude 호출 없음', au.none === true && callsN() === n0, JSON.stringify(au));
  W('tools/VibeManager/extra.js', 'module.exports = 1;\n'); fs.copyFileSync(path.join(root, 'tools', 'VibeManager', 'extra.js'), path.join(inst, 'extra.js'));
  au = await sc.autoApplyNext(false); p3 = im.get(c3.id);
  chk('VM 파일이 바뀐 뒤 = 1회 다시 시도(2회째도 실패)', au.id === c3.id && au.ok === false && p3.autoTries === 2 && callsN() === n0 + 1, JSON.stringify([au, p3.autoTries]));
  W('tools/VibeManager/extra.js', 'module.exports = 2;\n'); fs.copyFileSync(path.join(root, 'tools', 'VibeManager', 'extra.js'), path.join(inst, 'extra.js')); n0 = callsN(); au = await sc.autoApplyNext(false);
  chk('2회 실패한 안 = 파일이 또 바뀌어도 멈춤', au.none === true && callsN() === n0);
  fs.utimesSync(newLog, days(9), days(9)); { const x = im.get(c1.id); x.autoWaitMs = 0; im.save(x); } au = await sc.autoApplyNext(false); p1 = im.get(c1.id);
  chk('7일이 지나면 남은 로그도 삭제 · 반영 완료', !fs.existsSync(newLog) && p1.status === 'applied' && p1.history.some(h => /반영 완료, 생성물 삭제/.test(h.what)), JSON.stringify(p1.history.map(h => h.what)));
  // ⑥ 하루 상한: Claude 로 반영을 시도한 건만 센다(삭제는 제외) · 건너뛴 사유는 상태에 남는다 · 0 = 상한 없음
  const gatedN = im.list().filter(x => x.gated).length; const cfgW = n => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { noHumanStop: false, batchMode: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfAutoApplyMaxPerDay: n } }));
  cfgW(gatedN); const c4 = im.add({ title: 'a.js 값 3 으로', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-3' }, 'self');
  n0 = callsN(); au = await sc.autoApplyNext(false); const sk = sc.status().autoSkip;
  chk('상한 = 시도 건수 = 건너뜀 · Claude 호출 없음 · 사유와 대기 건수 · 삭제 건 세지 않음', gatedN >= 2 && au.skipped && new RegExp(`하루 상한 ${gatedN}건 도달`).test(au.skipped) && au.waiting === 1 && !!au.nextAt && callsN() === n0 && sk && sk.skipped === au.skipped && im.get(c4.id).status === 'pending' && im.list().filter(x => x.gated).length === gatedN, JSON.stringify([gatedN, au, sk && sk.skipped]));
  cfgW(0); setMode('good'); au = await sc.autoApplyNext(false);
  chk('상한 0 = 상한 없음 · 반영 · 건너뜀 사유 지움', au.id === c4.id && au.ok === true && sc.status().autoSkip === null, JSON.stringify(au));
  // ⑦ 되돌릴 때 Claude 가 끝난 뒤 다른 쪽이 고친 파일은 덮지 않는다(2026-11-20 실제 사고: 문구 개선안 되돌림이 같은 시각 다른 세션의 orchestra.js 수정을 지움)
  { const c5 = im.add({ title: 'a.js 값 음수 2', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-neg-2' }, 'self');
    const af = path.join(root, 'tools', 'VibeManager', 'a.js'); let other = false;
    const afterF = path.join(vibeDir, 'orch', 'snap', `prop_${c5.id}`, 'after.json'); // Claude 종료 기록이 생긴 뒤에 다른 쪽이 고친다
    const w = { t: setInterval(() => { if (!other && fs.existsSync(afterF)) { other = true; fs.appendFileSync(af, '// other session line' + NL); } }, 20), close() { clearInterval(this.t); } };
    setMode('bad'); const r5 = await im.approve(c5.id, '사용자'); w.close(); const p5 = im.get(c5.id); const txt = fs.readFileSync(af, 'utf8');
    chk('게이트 실패 되돌림: Claude 뒤 다른 쪽이 고친 파일은 덮지 않음 · 확인 필요 기록', other && r5.ok === false && p5.status === 'apply-failed' && /other session line/.test(txt) && p5.history.some(h => /반영 뒤 다른 쪽이 고친 파일 tools.VibeManager.a\.js 는 되돌리지 않음/.test(h.what)), JSON.stringify([other, txt.slice(0, 80), p5.history.slice(-1)[0].what.slice(-160)]));
    fs.writeFileSync(af, 'module.exports = { value: 2 };' + NL); }
  // ⑧ 반영 실패 자동 해결(2026-11-20): 실패한 안 → 원인 진단(Claude 읽기 전용) → revise = 고친 안을 새로 올려 자동 반영 · retry = 같은 안 다시 · stop = 사람 확인
  { const rp = t => fs.writeFileSync(path.join(vibeDir, 'repair.txt'), t);
    W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { noHumanStop: false, batchMode: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfAutoApplyMaxPerDay: 0, selfRepairEnabled: true } }));
    for (const x of im.list()) if (x.status === 'apply-failed') { x.reason = '시험 정리'; im.save(x); } // 앞 시험의 실패 안은 대상에서 뺀다
    const f1 = im.add({ title: 'a.js 값 음수 3', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-neg-x' }, 'self');
    setMode('bad'); let au = await sc.autoApplyNext(false); chk('준비: 반영 실패', au.id === f1.id && im.get(f1.id).status === 'apply-failed');
    rp('revise'); const n0 = fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8'); let rr = await sc.repairFailedNext(false); const p1 = im.get(f1.id); const nx = rr.next ? im.get(rr.next) : null;
    chk('revise: 원래 안 = 고친 안으로 대체 · 고친 안 등록(깊이 1 · 원래 안 연결) · 진단은 읽기 전용 호출', rr.decision === 'revise' && p1.status === 'superseded' && nx && nx.status === 'pending' && nx.repairOf === f1.id && nx.repairDepth === 1 && nx.repairRoot === f1.id && /repair\|revise/.test(fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').slice(n0.length)), JSON.stringify([rr, p1.status, nx && nx.sig]));
    setMode('good7'); au = await sc.autoApplyNext(false);
    chk('고친 안 자동 반영 · 게이트 통과', au.id === rr.next && au.ok === true && im.get(rr.next).status === 'applied' && /value: 7/.test(R('tools/VibeManager/a.js')), JSON.stringify(au));
    rr = await sc.repairFailedNext(false); chk('고칠 실패 안 없음 = 진단 호출 없음', rr.none === true);
    const f2 = im.add({ title: 'a.js 값 음수 4', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-neg-y' }, 'self'); setMode('bad'); await sc.autoApplyNext(false);
    rp('retry'); rr = await sc.repairFailedNext(false); const p2 = im.get(f2.id);
    chk('retry: 같은 안이 다시 대기로 · 시도 횟수 초기화', rr.decision === 'retry' && p2.status === 'pending' && p2.autoTried === false && p2.autoTries === 0, JSON.stringify([rr, p2.status]));
    setMode('good'); au = await sc.autoApplyNext(false); chk('retry 뒤 자동 반영', au.id === f2.id && au.ok === true);
    // 2026-11-20 정정: 다시 시도한 안이 또 실패하면 다시 진단(종전엔 repair 기록이 남아 영영 빠짐 · 20261120005059_INC)
    { const f5 = im.add({ title: 'a.js 값 음수 7', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-neg-v' }, 'self'); setMode('bad'); await sc.autoApplyNext(false);
      rp('retry'); await sc.repairFailedNext(false); await new Promise(x => setTimeout(x, 1100)); setMode('bad'); await sc.autoApplyNext(false);
      chk('다시 시도 뒤 또 실패 = 반영 실패 상태', im.get(f5.id).status === 'apply-failed', im.get(f5.id).status);
      rp('stop'); const r5 = await sc.repairFailedNext(false); const p5 = im.get(f5.id);
      chk('다시 시도 뒤 또 실패한 안 = 다시 진단(이번 판단 stop · 사람 확인 필요)', r5.id === f5.id && r5.decision === 'stop' && p5.needsUser === true && p5.retryN === 1, JSON.stringify([r5, p5.retryN])); }
    // 개선안 20261130104057_SELF_2: 재진단 뒤 '반영 실패 진단' 줄만 있으면 새 실패 아님, 새 반영 실패 줄이 있으면 다시 진단
    { const f6 = im.add({ title: 'a.js 값 음수 8', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-neg-u' }, 'self'); const D = s => `2026-11-27T${s}+09:00`; const set = extra => { const x = im.get(f6.id); Object.assign(x, { status: 'apply-failed', retryN: 1, repair: { at: D('10:05:00'), decision: 'retry' }, history: [{ at: D('10:00:00'), by: 'VMO', what: '반영 실패. 검증 실패' }, { at: D('10:05:01'), by: 'VMO', what: '반영 실패 진단: 환경 문제로 판단해 다시 시도' }].concat(extra) }); im.save(x); };
      rp('stop'); set([]); const a = await sc.repairFailedNext(false); chk('재진단 뒤 진단 줄만 있음 = 다시 진단하지 않음', a.none === true && im.get(f6.id).repair.decision === 'retry', JSON.stringify(a));
      set([{ at: D('11:00:00'), by: 'VMO', what: '반영 실패. 게이트 실패' }]); const b = await sc.repairFailedNext(false); chk('재진단 뒤 새 반영 실패 = 다시 진단', b.id === f6.id && b.decision === 'stop', JSON.stringify(b)); }
    const f3 = im.add({ title: 'a.js 값 음수 5', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-neg-z' }, 'self'); setMode('bad'); await sc.autoApplyNext(false);
    rp('stop'); rr = await sc.repairFailedNext(false); const p3 = im.get(f3.id);
    chk('stop: 사람 확인 필요 표시 · 업무 말 설명 · 다시 진단하지 않음', rr.decision === 'stop' && p3.needsUser === true && !!p3.plain && (await sc.repairFailedNext(false)).none === true, JSON.stringify([rr, p3.needsUser]));
    const f4 = im.add({ title: 'a.js 값 음수 6', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-neg-w' }, 'self'); { const x = im.get(f4.id); x.repairDepth = 3; x.repairRoot = 'ROOT'; im.save(x); } setMode('bad'); await sc.autoApplyNext(false);
    const nc = fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length; rr = await sc.repairFailedNext(false); const p4 = im.get(f4.id);
    chk('같은 원래 안에서 3번 고친 뒤 = Claude 부르지 않고 멈춤 · 사람 확인 필요', rr.decision === 'stop' && p4.needsUser === true && fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length === nc && /3번 고쳐도/.test(p4.repair.reason), JSON.stringify([rr, p4.repair]));
    // 개선안 20261201181003_SELF: 진단 입력에 대기 중 추가 항목(FU|이 안 · repairOf 사슬) · revise 의 absorbs 중 대상이 새 안에 다 든 것만 superseded
    { const g0 = im.add({ title: 'a.js 값 음수 9', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'a-neg-t' }, 'self'); { const x = im.get(g0.id); x.repairOf = f1.id; im.save(x); }
      setMode('bad'); const ga = await sc.autoApplyNext(false); chk('준비: 추가 항목 시험 안 반영 실패', ga.id === g0.id && im.get(g0.id).status === 'apply-failed', JSON.stringify(ga));
      const FU = (t, key, tg) => im.add({ title: t, evidence: 'FU 근거', targets: tg, before_after: `${t} 전후`, verify: '', sig: `fu-${t}`, selfKey: key, check: 'FU' }, 'self').id;
      const fA = FU('담은 항목', `FU|${g0.id}`, ['tools/VibeManager/a.js']), fB = FU('담지 않은 항목', `FU|${g0.id}`, ['tools/VibeManager/a.js']), fC = FU('대상 다른 항목', `FU|${g0.id}`, ['tools/VibeManager/a.js', 'tools/VibeManager/other.js']);
      const fD = FU('입력에 없는 항목', 'S5|x', ['tools/VibeManager/a.js']), fE = FU('사슬 앞 안의 항목', `FU|${f1.id}`, ['tools/VibeManager/a.js']);
      const fW = FU('맡은 항목', `FU|${g0.id}`, ['tools/VibeManager/a.js']); { const x = im.get(fW); x.claimedBy = 's'; x.autoWaitMs = Date.now() + 600000; im.save(x); } const dH0 = (im.get(fD).history || []).length;
      fs.writeFileSync(path.join(vibeDir, 'repair_extra.json'), JSON.stringify({ title: 'a.js 값 7 로(추가 항목 담은 고친 안)', sig: 'a-neg-abs', absorbs: [fA, fC, fD, fE] }));
      rp('revise'); const gr = await sc.repairFailedNext(false); fs.unlinkSync(path.join(vibeDir, 'repair_extra.json'));
      const lp = fs.readFileSync(path.join(vibeDir, 'last_prompt.txt'), 'utf8'); const inRel = (/입력 파일 (\S+) 을/.exec(lp) || [])[1]; const inp = inRel ? JSON.parse(fs.readFileSync(path.join(root, inRel), 'utf8')) : {};
      const fuIds = (inp.followups || []).map(x => x.id).sort();
      chk('진단 입력 followups = FU|이 안 · FU|사슬 앞 안 · 대기 · 맡지 않은 것만(id, title, before_after, verify, targets)', JSON.stringify(fuIds) === JSON.stringify([fA, fB, fC, fE].sort()) && inp.followups.every(x => x.title && x.before_after && Array.isArray(x.targets) && 'verify' in x), JSON.stringify(fuIds));
      chk('지시문에 absorbs 안내', /proposal\.absorbs/.test(lp) && /absorbs\\*": \[\]/.test(lp));
      const S = id => im.get(id); const gn = gr.next;
      chk('담은 항목은 superseded · supersededBy 새 안 · history 1줄', gr.decision === 'revise' && !!gn && S(fA).status === 'superseded' && S(fA).supersededBy === gn && S(fA).history.filter(h => /대체해 닫음/.test(h.what)).length === 1, JSON.stringify([gr, S(fA).status]));
      chk('사슬 앞 안의 추가 항목도 담으면 superseded', S(fE).status === 'superseded' && S(fE).supersededBy === gn, S(fE).status);
      chk('담지 않은 항목은 pending(새 안 targets 안이어도)', S(fB).status === 'pending' && !S(fB).supersededBy, S(fB).status);
      chk('대상이 다른 항목은 pending · 원래 안 history 에 사유', S(fC).status === 'pending' && S(g0.id).history.some(h => h.what.includes(`추가 항목 ${fC} 는 닫지 않음(대상 파일이 새 안에 다 들지 않음)`)), S(fC).status);
      chk('입력에 없는 id 는 변화 없음 · 원래 안 history 에 사유', S(fD).status === 'pending' && (S(fD).history || []).length === dH0 && !S(fD).supersededBy && S(g0.id).history.some(h => h.what.includes(`추가 항목 ${fD} 는 닫지 않음(진단 입력에 없음)`)), S(fD).status);
      for (const id of [fB, fC, fD, fW, gn]) { const x = id && im.get(id); if (x) { x.status = 'rejected'; delete x.claimedBy; x.autoWaitMs = 0; im.save(x); } } } // 뒤 시험이 고르지 않게 정리(맡은 표시도 지움)
  }
  // ⑨ 창 다시 로드로 끊긴 반영 정리(2026-11-20): 반영 시작 전 = 다시 대기 · 반영 도중 = 반영 실패(중단됨, 진단 대상)
  { const g1 = im.add({ title: '끊긴 안 시작 전', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'stale-before' }, 'self'); { const x = im.get(g1.id); x.status = 'approved'; x.autoTried = true; x.history.push({ at: '2026-11-20T00:30:17+09:00', by: 'VMO 자동', what: '승인' }); im.save(x); }
    const g2 = im.add({ title: '끊긴 안 반영 중', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'stale-during' }, 'self'); { const x = im.get(g2.id); x.status = 'applying'; x.history.push({ at: '2026-11-20T00:30:17+09:00', by: 'VMO 자동', what: '승인' }, { at: '2026-11-20T00:31:00+09:00', by: 'VMO', what: '반영 시작' }); im.save(x); }
    const n = sc.recoverStale(); const a1 = im.get(g1.id), a2 = im.get(g2.id);
    chk('끊긴 반영 정리: 시작 전 = 다시 대기 · 반영 중 = 되돌리고 다시 대기(2026-11-20 실패로 세지 않음)', n === 2 && a1.status === 'pending' && a1.autoTried === false && a2.status === 'pending' && a2.interrupted === true && /다시 시작됨/.test(a2.history.slice(-1)[0].what) && /실패로 세지 않음/.test(a2.history.slice(-1)[0].what), JSON.stringify([n, a1.status, a2.status]));
    for (const x of [a1, a2]) { x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); } }
  // ⑩ 체인 실행 중(2026-11-20): VM 코드 안은 계속 반영 · 실행 중인 작업이 읽는 검증 도구 대상 안은 보류하고 사유를 남김 · 체인이 끝나면 보류 표시를 지움
  { const snap0 = st.snapshot; st.snapshot = () => Object.assign(snap0(), { chains: [{ id: 'fake' }] });
    const h1 = im.add({ title: '검증 도구 수정 보류 시험', evidence: 'S5', targets: ['tools/Harness/verify/x.py'], sig: 'hold-harness' }, 'self');
    const h2 = im.add({ title: 'a.js 체인 중 반영 시험', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'hold-vm' }, 'self');
    setMode('good'); const au = await sc.autoApplyNext(false); const x1 = im.get(h1.id);
    chk('체인 실행 중: VM 코드 안은 반영 · 검증 도구 안은 보류 사유 기록', au.id === h2.id && au.ok === true && x1.status === 'pending' && x1.waitNote === sc.HOLD_NOTE && !x1.autoTried, JSON.stringify([au, x1.status, x1.waitNote]));
    const au2 = await sc.autoApplyNext(false); chk('체인 실행 중: 보류 안만 남으면 건너뜀 사유 반환', au2.skipped === sc.HOLD_NOTE && au2.waiting === 1, JSON.stringify(au2));
    chk('대상 판정: Harness, E2E, Docs, CommonSync = 보류 대상 · VibeManager = 아님', sc.touchesRunTools({ targets: ['tools\\E2E\\lib\\nscm.ts'] }) && sc.touchesRunTools({ targets: ['./tools/Docs/doc_style.py'] }) && !sc.touchesRunTools({ targets: ['tools/VibeManager/a.js'] }));
    st.snapshot = snap0; { const x = im.get(h1.id); x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); } }
  // ⑪ 반영 차례 장부(2026-11-23 개선안 20261123145412_VISION): 자리를 잡은 뒤에만 게이트 · 막힌 맨 앞 안은 줄 뒤로 · repairOf 안이 같은 원인 실패 안보다 앞
  { for (const x of im.list()) if (x.status === 'pending' || x.status === 'apply-failed') { x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); }
    const g0 = sc.gate; let gateN = 0; sc.gate = async o => { gateN++; return g0(o); };
    const q1 = im.add({ title: 'a.js 차례 시험 1', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'order-first' }, 'self'); await new Promise(x => setTimeout(x, 5));
    const q2 = im.add({ title: 'a.js 차례 시험 2', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'order-second' }, 'self');
    const tok = agent.reserve('다른 조치'); setMode('good'); const n0 = callsN(); const b1 = await sc.autoApplyNext(false); const x1 = im.get(q1.id);
    chk('에이전트가 바쁠 때 = 게이트 호출 0회 · Claude 호출 0회 · 시도로 세지 않음', !!tok && b1.busy === true && b1.id === q1.id && gateN === 0 && callsN() === n0 && x1.status === 'pending' && !x1.autoTried && !x1.gated && !x1.autoTries, JSON.stringify([b1, gateN, x1.autoTries]));
    agent.release(tok); const a2 = await sc.autoApplyNext(false);
    chk('맨 앞 안이 보류되면 다음 주기에 다음 안을 고름', a2.id === q2.id && a2.ok === true && im.get(q2.id).status === 'applied' && gateN === 2, JSON.stringify([a2, gateN]));
    { const x = im.get(q1.id); x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); }
    const of = im.add({ title: 'a.js 원래 안(실패)', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'order-orig' }, 'self'); { const x = im.get(of.id); x.status = 'superseded'; x.gate = { ok: false, newBad: ['S2 t_a.js'] }; im.save(x); }
    const sf = im.add({ title: 'a.js 같은 원인 실패 안', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'order-same' }, 'self'); { const x = im.get(sf.id); x.gate = { ok: false, newBad: ['S2 t_a.js'] }; im.save(x); } // 장부에 뒤로 보낸 기록 없이도(등록이 더 이른데도) repairOf 안이 앞
    await new Promise(x => setTimeout(x, 5)); const rf = im.add({ title: 'a.js 원인 고친 안', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'order-fix' }, 'self'); { const x = im.get(rf.id); x.repairOf = of.id; im.save(x); }
    const ord = sc.applyOrder([im.get(sf.id), im.get(rf.id)]).map(x => x.id); setMode('good7'); const a3 = await sc.autoApplyNext(false);
    chk('repairOf 안이 원래 안과 같은 원인으로 실패한 안보다 먼저 나옴(등록은 늦어도)', ord[0] === rf.id && ord[1] === sf.id && a3.id === rf.id && a3.ok === true, JSON.stringify([ord, a3]));
    sc.gate = g0; { const x = im.get(sf.id); x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); } }
  // ⑪-2 개선안 20261126183411_SELF(단계 7): 반영 전 준비 확인. 대상 없음, 보류 사유가 대상 밖 = Claude 없이 반영 실패(준비 확인) · 동시 편집 = 다음 차례 · 신규 표시 = 통과
  { for (const x of im.list()) if (x.status === 'pending' || x.status === 'apply-failed') { x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); }
    chk('준비 확인: 대상 파일 없음(20261124012049_SELF_5 형) = retarget', sc.preflight({ targets: ['tools/VibeManager/CLAUDE.md'] }).kind === 'retarget');
    chk('준비 확인: 삭제 안(생성물 대상, 제목 묶음 표기)의 이미 없는 대상 = retarget 아님', sc.preflight({ title: 'BE 로그 백업 사본 삭제(nscm-be/logs *.log.bak_*)', targets: ['nscm-be/logs/gone.log.bak_20261123_self1121'] }).kind !== 'retarget');
    chk('준비 확인: 보류 사유가 대상 밖 파일(20261126153056_SELF 형) = retarget', sc.preflight({ targets: ['tools/VibeManager/a.js'], needsApproval: '사람 판단 필요: 고칠 곳이 targets(a.js) 밖인 facts_lockrules.py 임' }).kind === 'retarget');
    chk('준비 확인: 동시 편집 파일 입력(20261124014508_SELF_3 형) = next · 시험 파일만 겹치면 통과', sc.preflight({ targets: ['tools/VibeManager/a.js'] }, { busyFiles: ['tools/VibeManager/a.js'] }).kind === 'next' && sc.preflight({ targets: ['tools/VibeManager/a.js', 'tools/VibeManager/test/t_a.js'] }, { busyFiles: ['tools/VibeManager/test/t_a.js'] }).ok);
    chk('준비 확인: 신규 표시 대상·있는 파일 = 통과(게이트 되돌림 안 20261125005937_SELF 형)', sc.preflight({ targets: ['tools/VibeManager/a.js', 'tools/VibeManager/new_mod.js(신규)'] }).ok && sc.preflight({ targets: ['tools/VibeManager/b.js'], before_after: 'b.js 신규 모듈' }).ok);
    const m1 = im.add({ title: '없는 파일 고치기 시험', evidence: 'S5', targets: ['tools/VibeManager/CLAUDE.md'], sig: 'pf-missing' }, 'self'); setMode('good'); const n1 = callsN(); const r1 = await sc.autoApplyNext(false); const x1 = im.get(m1.id);
    chk('준비 확인 retarget = Claude 호출 0회 · 반영 실패(준비 확인) 기록 · preflight 필드', callsN() === n1 && x1.status === 'apply-failed' && x1.preflight && x1.preflight.kind === 'retarget' && /^반영 실패\(준비 확인\): 대상 파일 없음/.test(x1.history.slice(-1)[0].what), JSON.stringify([r1, x1.status, x1.history.slice(-1)[0].what]));
    x1.reason = '시험 정리'; x1.status = 'rejected'; im.save(x1);
    const m2 = im.add({ title: '다른 세션 맡은 파일 시험', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'pf-busy' }, 'self'); const o2 = im.add({ title: '세션이 맡은 안', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'pf-claimed' }, 'self'); { const q = im.get(o2.id); q.claimedBy = 'S-X'; q.autoWaitMs = Date.now() + 3600000; im.save(q); }
    const n2 = callsN(); await sc.autoApplyNext(false); const x2 = im.get(m2.id);
    chk('준비 확인 next(다른 세션이 맡은 안과 같은 파일) = 반영 안 함 · 시도로 세지 않음 · 대기 사유', callsN() === n2 && x2.status === 'pending' && !x2.autoTried && /^준비 확인: 다른 세션이 같은 파일을 고치는 중/.test(x2.waitNote || ''), JSON.stringify([x2.status, x2.waitNote]));
    // 개선안 20261215000635_SELF: 맡음이 풀린 뒤 준비 확인을 통과하면 이번에 고르지 않은 안의 '준비 확인' 사유도 지움 · 다른 대기 사유 글은 그대로
    { const q = im.get(o2.id); q.reason = '시험 정리'; q.status = 'rejected'; delete q.claimedBy; q.autoWaitMs = 0; im.save(q); }
    const m3 = im.add({ title: '준비 확인 사유 남은 다른 안', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'pf-clear-2' }, 'self'); { const q = im.get(m3.id); q.waitNote = '준비 확인: 다른 세션이 같은 파일을 고치는 중(시험)'; im.save(q); }
    const m4 = im.add({ title: '다른 대기 사유 안', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'pf-keep-note' }, 'self'); { const q = im.get(m4.id); q.waitNote = '시간 초과 보류: 시험'; im.save(q); }
    const tk3 = agent.reserve('준비 확인 사유 시험'); const n3 = callsN(); const r3 = await sc.autoApplyNext(false); agent.release(tk3); const y2 = im.get(m2.id), y3 = im.get(m3.id), y4 = im.get(m4.id);
    chk('준비 확인 통과 = 고른 안, 고르지 않은 안의 \'준비 확인\' 사유가 빈 값 · Claude 호출 0회', callsN() === n3 && r3.id === m2.id && !y2.waitNote && !y3.waitNote && y3.status === 'pending', JSON.stringify([r3, y2.waitNote, y3.waitNote, y3.status]));
    chk('준비 확인 통과 = 다른 대기 사유 글은 그대로', y4.waitNote === '시간 초과 보류: 시험' && y4.status === 'pending', JSON.stringify([y4.waitNote, y4.status]));
    for (const id of [m3.id, m4.id]) { const q = im.get(id); q.reason = '시험 정리'; q.status = 'rejected'; im.save(q); }
    for (const id of [m2.id, o2.id]) { const q = im.get(id); q.reason = '시험 정리'; q.status = 'rejected'; delete q.claimedBy; q.autoWaitMs = 0; im.save(q); } } // 개선안 20261127190517_VISION: 승인 반영도 준비 확인을 거치므로 맡음 표시를 풀어 뒤 시험(창 종료 끊김)이 next 로 넘어가지 않게 함
  // ⑫ 개선안 20261126163554_SELF: 반영 지시문의 반영 뒤 검사 목록 = gateSpec · 대상 VM .js 면 문장 규칙(S11) 명령과 반영 전 위반 수
  { const realT = ['tools/VibeManager/orch-watch.js', 'tools/VibeManager/orch-dict.js', 'tools/VibeManager/history.js', 'tools/VibeManager/orch-ladder.js']; // 실패 안 20261124064956_SELF_3, 064957_SELF_3, 064958_SELF_3, 20261125005937_SELF 의 대상
    const specs = realT.map(t => sc.gateSpec([t])); const s11 = specs.filter(L => L.some(x => x.id === 'S11' && /doc_style\.py/.test(x.cmd)));
    chk('gateSpec: 실패 안 4건 대상 모두 S11 포함 · S1, S2, S4 늘 포함', s11.length === 4 && specs.every(L => ['S1', 'S2', 'S4'].every(i => L.some(x => x.id === i))), JSON.stringify(specs.map(L => L.map(x => x.id))));
    const sd = sc.gateSpec(['tools/Docs/doc_style.py', 'tools/VibeManager/a.js']);
    chk('gateSpec: 검사기(doc_style.py) 대상이면 S11 빠짐', !sd.some(x => x.id === 'S11') && sd.length === 3, JSON.stringify(sd.map(x => x.id)));
    const lines = im.gatePromptLines(['tools/VibeManager/a.js', 'tools/VibeManager/b.js'], { style: { ok: true, per: { 'a.js': 3, 'b.js': 0 }, total: 3 } }).join(NL);
    chk('지시문 줄: 게이트 목록 · doc_style.py 명령 · 파일별 반영 전 위반 수', /\[반영 뒤 게이트 검사\]/.test(lines) && /- S11 /.test(lines) && /python tools\/Docs\/doc_style\.py tools\/VibeManager\/a\.js tools\/VibeManager\/b\.js --quiet/.test(lines) && /반영 전 문장 규칙 위반 수: a\.js 3, b\.js 0/.test(lines), lines);
    const lp = fs.readFileSync(path.join(vibeDir, 'last_prompt.txt'), 'utf8');
    chk('반영 지시문(실제 approve 경로)에 게이트 목록과 doc_style.py 포함 · 기준 미측정 표시', /\[반영 뒤 게이트 검사\]/.test(lp) && (lp.match(/doc_style\.py/g) || []).length >= 1 && /반영 전 문장 규칙 위반 수: 미측정/.test(lp), lp.slice(0, 200)); }
  // ⑬ 개선안 20261126163555_SELF: 자동 반영 안 등록 때 원본 VM .js 를 부르는 test/t_*.js 를 대상에 더함
  { const tdir = path.join(root, 'tools', 'VibeManager', 'test'); const made = ['t_um_job.js', 't_om_job.js', 't_orch_ladder.js', 't_other.js'];
    fs.writeFileSync(path.join(tdir, 't_um_job.js'), "// const jr = require(path.join(dir, 'job-runner'));\nconsole.log('ALL PASS');\n");
    fs.writeFileSync(path.join(tdir, 't_om_job.js'), "// require('../job-runner.js')\nconsole.log('ALL PASS');\n");
    fs.writeFileSync(path.join(tdir, 't_orch_ladder.js'), "// require(path.join(dir, 'orch-ladder'))\nconsole.log('ALL PASS');\n");
    fs.writeFileSync(path.join(tdir, 't_other.js'), "// job-runner-x orch-ladderx\nconsole.log('ALL PASS');\n");
    const j1 = im.add({ title: 'job-runner 시험 포함 시험', evidence: 'S5', targets: ['tools/VibeManager/job-runner.js'], sig: 'tt-job' }, 'self'); const p1 = im.get(j1.id);
    chk('job-runner.js 안 = t_um_job.js, t_om_job.js 더함(대상 3개) · testsAdded 기록 · 이름만 비슷한 시험 제외', p1.targets.length === 3 && p1.targets.includes('tools/VibeManager/test/t_um_job.js') && p1.targets.includes('tools/VibeManager/test/t_om_job.js') && p1.testsAdded.length === 2 && !p1.targets.some(t => /t_other/.test(t)), JSON.stringify(p1.targets));
    const j2 = im.add({ title: 'orch-ladder 시험 포함 시험', evidence: 'S5', targets: ['tools/VibeManager/orch-ladder.js'], sig: 'tt-ladder' }, 'self'); const p2 = im.get(j2.id);
    chk('orch-ladder.js 안 = t_orch_ladder.js 더함(대상 2개)', p2.targets.length === 2 && p2.targets[1] === 'tools/VibeManager/test/t_orch_ladder.js', JSON.stringify(p2.targets));
    const j3 = im.add({ title: 'doc_style 시험 포함 시험', evidence: 'S5', targets: ['tools/Docs/doc_style.py'], sig: 'tt-doc' }, 'self'); const p3 = im.get(j3.id);
    chk('대상이 tools/Docs/doc_style.py 뿐 = 더하지 않음', p3.targets.length === 1 && !p3.testsAdded, JSON.stringify(p3.targets));
    const j4 = im.add({ title: '이미 있는 시험 다시 넣지 않음', evidence: 'S5', targets: ['tools/VibeManager/job-runner.js', 'tools/VibeManager/test/t_um_job.js'], sig: 'tt-dup' }, 'self'); const p4 = im.get(j4.id);
    chk('이미 대상에 있는 시험은 다시 넣지 않음', p4.targets.length === 3 && p4.targets.filter(t => /t_um_job/.test(t)).length === 1, JSON.stringify(p4.targets));
    const j5 = im.add({ title: '사건 안은 등록 때 더하지 않음', evidence: 'R1', targets: ['tools/VibeManager/job-runner.js'], sig: 'tt-inc' }, 'incident');
    chk('self, gated 아닌 안 = 등록 때 더하지 않음', im.get(j5.id).targets.length === 1);
    for (const id of [j1.id, j2.id, j3.id, j4.id, j5.id]) { const x = im.get(id); x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); }
    for (const f of made) fs.rmSync(path.join(tdir, f), { force: true }); }
  // ⑮ S-Z 17차: 반영 중 창 종료(stoppedBy 'VS Code 종료') = 반영 실패 아님, AI 편집 되돌리고 다시 대기 · .claude/hooks, settings 대상 = 세션 반영 필요(사용자 승인)
  { const sleep = ms => new Promise(x => setTimeout(x, ms)); let calls0 = 0;
    for (const x of im.list()) if (x.status === 'pending' || x.status === 'apply-failed') { x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); }
    fs.writeFileSync(path.join(root, 'tools', 'VibeManager', 'a.js'), A0);
    const h1 = im.add({ title: 'a.js 값 바꿈(창 종료 시험)', evidence: 'x', targets: ['tools/VibeManager/a.js'], before_after: '1 → 9', sig: 'hang-test' }, 'review');
    setMode('hang'); const pr1 = im.approve(h1.id, '사용자'); await sleep(2500); agent.stop('VS Code 종료'); const r1 = await pr1; const x1 = im.get(h1.id);
    const aNow = fs.readFileSync(path.join(root, 'tools', 'VibeManager', 'a.js'), 'utf8');
    chk('창 종료 끊김: 상태 pending · 끊김 기록 · 반영 실패 기록 없음 · 승인 유지(approvedWait)', r1.interrupted === true && x1.status === 'pending' && x1.history.some(h => /창 종료로 끊김/.test(h.what)) && !x1.history.some(h => /^반영 실패/.test(h.what)) && !!x1.approvedWait, JSON.stringify({ r1, st: x1.status, last: x1.history.slice(-2).map(h => h.what.slice(0, 80)) }));
    chk('창 종료 끊김: AI 편집(value 9) 되돌림 = 반영 전 내용', aNow === A0, JSON.stringify(aNow));
    x1.reason = '시험 정리'; x1.status = 'rejected'; delete x1.approvedWait; im.save(x1);
    // 개선안 20261214193913_INC: VMO 가 스스로 멈춘 반영(AI 멈춤, 시간 초과 보류) = 실패 아님, 대기 · 보류 안은 승인 대기열이 고르지 않음 · 사용자 중지는 종전대로 실패
    { const aF = path.join(root, 'tools', 'VibeManager', 'a.js'); const nCall = () => fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length; const failN = x => x.history.filter(h => /^반영 실패/.test(h.what)).length;
      const end = id => { const x = im.get(id); x.reason = '시험 정리'; x.status = 'rejected'; delete x.approvedWait; im.save(x); fs.writeFileSync(aF, A0); };
      const mk = (title, sig) => im.add({ title, evidence: 'x', targets: ['tools/VibeManager/a.js'], before_after: '1 → 9', sig }, 'self');
      const L1 = mk('a.js 값 바꿈(AI 멈춤 시험)', 'limited-test'); { const x = im.get(L1.id); x.autoTries = 1; x.autoTried = true; im.save(x); }
      const aiGate = require(path.join(dir, 'ai-gate')); const check0 = aiGate.check, gate0 = sc.gate; let gates = 0; const cL = nCall(); setMode('good');
      sc.gate = async (...a) => { const g = await gate0(...a); gates++; aiGate.check = () => ({ stop: true, why: 'PC 메모리 부족(시험)', pct: 85, lim: 85 }); return g; }; // 반영 전 게이트 도중 AI 멈춤으로 바뀜
      let rL; try { rL = await im.approve(L1.id, '사용자'); } finally { aiGate.check = check0; sc.gate = gate0; } const xL = im.get(L1.id);
      chk('AI 멈춤으로 시작 못 함: 게이트 1회 뒤 · 상태 pending · 반영 실패 이력 0건 · Claude 호출 0회 · autoTries 늘지 않음 · 승인 유지', gates === 1 && rL.interrupted === true && xL.status === 'pending' && failN(xL) === 0 && nCall() === cL && (xL.autoTries || 0) <= 1 && xL.autoTried === false && !!xL.approvedWait && xL.history.some(h => h.what === 'AI 호출을 시작하지 못함(PC 메모리 부족(시험)). 다시 대기(실패로 세지 않음)'), JSON.stringify({ gates, rL, st: xL.status, tries: xL.autoTries, last: xL.history.slice(-2).map(h => h.what.slice(0, 80)) })); end(L1.id);
      const is9 = () => /value: 9/.test(fs.readFileSync(aF, 'utf8'));
      const hang = async (id, by) => { setMode('hang'); const pr = im.approve(id, '사용자'); for (let i = 0; i < 200 && !is9(); i++) await sleep(100); const seen = is9(); await sleep(500); agent.stop(by); return { r: await pr, x: im.get(id), seen }; };
      const S1 = mk('a.js 값 바꿈(시간 초과 보류 시험)', 'slow-test'); const t0 = Date.now(); const s = await hang(S1.id, '시간 초과 보류');
      chk('시간 초과 보류로 끊음: 상태 pending · a.js 반영 전 내용 · 반영 실패 이력 0건 · 사람 승인 유지 · 60초 뒤로', s.seen && s.r.interrupted === true && s.x.status === 'pending' && fs.readFileSync(aF, 'utf8') === A0 && failN(s.x) === 0 && !!s.x.approvedWait && s.x.approvedWait.by === '사용자' && s.x.autoWaitMs >= t0 + 60000 && s.x.history.some(h => h.what === '시간 초과 보류로 끊음. AI 편집만 되돌림 · 다시 대기(실패로 세지 않음)'), JSON.stringify({ r: s.r, st: s.x.status, last: s.x.history.slice(-2).map(h => h.what.slice(0, 80)) }));
      { const x = im.get(S1.id); x.park = { group: 'slow' }; x.waitNote = '시간 초과 보류(시험)'; x.approvedWait.holdMs = 0; im.save(x); } setMode('good'); const cP = nCall(); const pidP = await im.pumpApprovals(); const xP = im.get(S1.id);
      chk('시간 초과 보류(park slow) 승인 안 = 승인 대기열이 고르지 않음 · Claude 호출 없음 · 승인과 사유 유지', pidP !== S1.id && nCall() === cP && xP.status === 'pending' && !!xP.approvedWait && xP.approvedWait.why === '시간 초과 보류(시험)', JSON.stringify({ pidP, aw: xP.approvedWait })); end(S1.id);
      const U1 = mk('a.js 값 바꿈(사용자 중지 시험)', 'userstop-test'); const u = await hang(U1.id, '중지 요청');
      chk('대조: 사용자 중지(중지 요청) = 종전대로 반영 실패', u.seen && u.x.status === 'apply-failed' && failN(u.x) === 1, JSON.stringify({ r: u.r, st: u.x.status })); end(U1.id); }
    const T172 = ['tools/VibeManager/orch-ladder.js', '.claude/hooks/check-vm-doc-style(신규 실행 hook, 승인)', '.claude/settings.json(hook 등록, 승인)'];
    chk('준비 확인: 20261126172039_SELF 대상(.claude/hooks, settings 괄호 표기) = session', sc.preflight({ targets: T172 }).kind === 'session' && sc.sessionOnly({ targets: T172 }).join() === '.claude/hooks/check-vm-doc-style,.claude/settings.json', JSON.stringify(sc.sessionOnly({ targets: T172 })));
    const s1 = im.add({ title: 'hook 등록 시험', evidence: 'x', targets: T172, before_after: 'b', sig: 'session-test' }, 'review'); calls0 = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0;
    const rs1 = await im.approve(s1.id, '사용자'); const y1 = im.get(s1.id); const calls1 = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0;
    chk('승인 경로: hook, settings 대상 = Claude 호출 없음 · userHold · 세션 반영 필요 · 반영 실패 아님', rs1.session === true && calls1 === calls0 && y1.userHold === true && /세션 반영 필요/.test(y1.needsApproval || '') && y1.status === 'pending' && !y1.history.some(h => /^반영 실패/.test(h.what)), JSON.stringify({ rs1, st: y1.status }));
    // 개선안 20261130154210_SELF: 사람 승인 = approvedWait, 승인 이력, 승인됨 표시를 남김(lastBlock 이 같아도). 자동 승인은 남기지 않음
    const okN = y => y.history.filter(h => h.what === '승인' && h.by === '사용자').length, soN = y => y.history.filter(h => /^세션 반영 필요/.test(h.what)).length, NOTE = '승인됨. Claude Code 세션에서 반영';
    chk('세션 전용 안 사람 승인 = approvedWait · 승인 이력 1건 · 승인됨 표시', !!y1.approvedWait && y1.approvedWait.by === '사용자' && okN(y1) === 1 && soN(y1) === 1 && y1.waitNote === NOTE, JSON.stringify({ aw: y1.approvedWait, n: y1.waitNote }));
    await im.approve(s1.id, '사용자'); const y2 = im.get(s1.id);
    chk('세션 전용 안 다시 승인 = 이력 1건 유지 · 처음 승인 시각 유지', okN(y2) === 1 && soN(y2) === 1 && !!y1.approvedWait && y2.approvedWait.ms === y1.approvedWait.ms, JSON.stringify(y2.history.slice(-3)));
    await im.approve(s1.id, 'VMO 자동(게이트 통과 조건)'); const y3 = im.get(s1.id); chk('사람 승인 뒤 자동 승인 = 승인 유지 · 승인됨 표시 유지', !!y3.approvedWait && y3.approvedWait.by === '사용자' && y3.waitNote === NOTE);
    const s2 = im.add({ title: 'hook 등록 시험 2', evidence: 'x', targets: ['.claude/hooks/zz_sess.js'], before_after: 'b', sig: 'session-test2' }, 'review');
    await im.approve(s2.id, 'VMO 자동(게이트 통과 조건)'); const a1 = im.get(s2.id); chk('세션 전용 안 자동 승인 = approvedWait 없음 · 세션 반영 필요 표시', !a1.approvedWait && okN(a1) === 0 && a1.waitNote === '세션 반영 필요(사용자 승인)' && a1.userHold === true);
    const rs2 = await im.approve(s2.id, '사용자'); const a2 = im.get(s2.id); chk('자동으로 막힌 뒤(lastBlock 같음) 사람 승인 = 승인 저장 · 막힘 이력 1건', rs2.session === true && rs2.ok === false && !!a2.approvedWait && okN(a2) === 1 && soN(a2) === 1 && a2.waitNote === NOTE && a2.status === 'pending', JSON.stringify({ rs2, h: a2.history }));
    const pidS = await im.pumpApprovals(); const callsS = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0; chk('세션 전용 승인은 승인 대기열이 고르지 않음 · Claude 호출 없음', pidS !== s1.id && pidS !== s2.id && callsS === calls0, JSON.stringify({ pidS }));
    // 개선안 20261201045802_SELF: 자동 반영 차례(준비 확인 session)가 사람 승인 안의 승인됨 표시와 이력을 덮지 않음. 승인 없는 안, 작업 모드 막힘은 종전대로 표시
    { const pfS = { kind: 'session', why: '세션 반영 필요(사용자 승인): .claude/hooks/zz_sess.js 는 Claude 반영 세션이 쓸 수 없음' };
      const ap = JSON.parse(JSON.stringify(a2)); const hn = ap.history.length; const chg = sc._holdMark(ap, pfS);
      chk('세션 전용 안 사람 승인 뒤 자동 반영 차례 = 승인됨 표시, 이력 그대로', chg === false && ap.waitNote === NOTE && ap.history.length === hn, JSON.stringify({ chg, n: ap.waitNote }));
      const na = { id: 'x', history: [] }; chk('승인 없는 세션 전용 안 = 세션 반영 필요 표시 · 이력 1건 · 다시 불러도 1건', sc._holdMark(na, pfS) === true && na.waitNote === '세션 반영 필요(사용자 승인)' && na.userHold === true && na.history.length === 1 && sc._holdMark(na, pfS) === false && na.history.length === 1);
      const md = { id: 'y', history: [], approvedWait: { by: '사용자' } }; chk('작업 모드 막힘 = 승인 있어도 반영 대기(작업 모드) 표시', sc._holdMark(md, { kind: 'mode', why: 'm' }) === true && md.waitNote === '반영 대기(작업 모드)'); }
    a2.reason = '시험 정리'; a2.status = 'rejected'; delete a2.approvedWait; im.save(a2);
    y3.reason = '시험 정리'; y3.status = 'rejected'; delete y3.approvedWait; im.save(y3);
    // S-Z 20차: DB MODE 에서 nscm-be 대상 승인 = Claude 호출 없음 · 반영 전 사본(snap) 없음 · userHold · UI/DB MODE 면 막지 않음
    const hjF = path.join(root, 'tools', 'Harness', 'harness.json'); const hj0 = fs.readFileSync(hjF, 'utf8'); const hj = JSON.parse(hj0); hj.repairScope = 'DB_ONLY'; fs.writeFileSync(hjF, JSON.stringify(hj));
    W('nscm-be/logs/z.log.bak_20261123_self1121', 'Z');
    const m1 = im.add({ title: 'BE 로그 백업 사본 삭제(nscm-be/logs *.log.bak_*)', evidence: 'S10', targets: ['nscm-be/logs/z.log.bak_20261123_self1121'], before_after: 'b', sig: 'mode-test' }, 'self');
    const c0m = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0;
    const rm1 = await im.approve(m1.id, '사용자'); const z1 = im.get(m1.id); const c1m = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0;
    chk('DB MODE + nscm-be 대상 승인 = Claude 호출 없음 · snap 없음 · userHold · 반영 대기(작업 모드) 표시 · 반영 실패 아님', rm1.mode === true && c1m === c0m && !fs.existsSync(path.join(vibeDir, 'orch', 'snap', `prop_${m1.id}`)) && z1.userHold === true && /^반영 대기\(작업 모드\)/.test(z1.needsApproval || '') && !z1.history.some(h => /^반영 실패/.test(h.what)), JSON.stringify({ rm1, st: z1.status }));
    // 개선안 20261127190517_VISION 표본 3건 + 승인 유지, 이력 1회, 승인 대기열 건너뜀
    chk('준비 확인: DB_ONLY + nscm-be 대상 = kind mode', sc.preflight({ targets: ['nscm-be/src/A.java'] }).kind === 'mode' && /^반영 대기\(작업 모드\): DB MODE 라 FE·BE 파일은 실행 hook 이 막음/.test(sc.preflight({ targets: ['nscm-fe/a.ts'] }).why), JSON.stringify(sc.preflight({ targets: ['nscm-be/src/A.java'] })));
    await im.approve(m1.id, '사용자'); const z2 = im.get(m1.id);
    chk('DB MODE 재승인 = 반영 대기(작업 모드) 이력 1회 · 승인 유지(approvedWait) · 상태 pending · snap 없음', z2.history.filter(h => /^반영 대기\(작업 모드\)/.test(h.what)).length === 1 && !!z2.approvedWait && z2.status === 'pending' && !fs.existsSync(path.join(vibeDir, 'orch', 'snap', `prop_${m1.id}`)), JSON.stringify({ st: z2.status, aw: z2.approvedWait, h: z2.history.slice(-3).map(h => h.what.slice(0, 60)) }));
    const c2m = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0; const pid = await im.pumpApprovals(); const c3m = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0;
    chk('승인 대기열: 작업 모드에 막힌 승인은 고르지 않음(Claude 호출 없음)', pid !== m1.id && c3m === c2m, JSON.stringify({ pid }));
    // 승인 반영(approveHeld)이 준비 확인에서 막히면 backupTargets 미호출: 대상 파일 없음(retarget)은 approve 앞 검사가 없어 approveHeld 첫 줄에서 막힘
    const m2 = im.add({ title: '없는 파일 고침', evidence: 'x', targets: ['tools/VibeManager/missing_zz.js'], before_after: 'b', sig: 'held-retarget-test' }, 'self');
    const c4m = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0;
    const rm2 = await im.approve(m2.id, '사용자'); const z3 = im.get(m2.id); const c5m = fs.existsSync(path.join(vibeDir, 'calls.txt')) ? fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').length : 0;
    chk('승인 반영이 준비 확인에 막힘 = backupTargets 미호출(snap 없음) · Claude 호출 없음 · 반영 대기(준비 확인) · 승인 유지', rm2.held === true && rm2.retarget === true && c5m === c4m && !fs.existsSync(path.join(vibeDir, 'orch', 'snap', `prop_${m2.id}`)) && /^반영 대기\(준비 확인\)/.test(z3.needsApproval || '') && !!z3.approvedWait && !z3.history.some(h => /^반영 실패/.test(h.what)), JSON.stringify({ rm2, st: z3.status }));
    z3.reason = '시험 정리'; z3.status = 'rejected'; delete z3.approvedWait; im.save(z3);
    hj.repairScope = 'DB_FE'; fs.writeFileSync(hjF, JSON.stringify(hj)); chk('UI/DB MODE = modeBlocked 없음', sc.modeBlocked({ targets: ['nscm-be/logs/z.log'] }).length === 0);
    chk('준비 확인: DB_FE + nscm-be 대상 = ok', sc.preflight({ targets: ['nscm-be/logs/z.log.bak_20261123_self1121'] }).ok === true, JSON.stringify(sc.preflight({ targets: ['nscm-be/logs/z.log.bak_20261123_self1121'] })));
    fs.writeFileSync(hjF, hj0); const z4 = im.get(m1.id); z4.reason = '시험 정리'; z4.status = 'rejected'; delete z4.approvedWait; im.save(z4); }
  // ⑭ 개선안 20261126223019_SELF: 삭제 안의 생성물 대상 = 반영 전 사본(스냅샷, .bak_) 없음 · 코드 파일 삭제 안 = 사본 1개
  { for (const x of im.list()) if (x.status === 'pending' || x.status === 'apply-failed') { x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); }
    const walk = d => { try { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); } catch { return []; } };
    const snapFiles = id => walk(path.join(vibeDir, 'orch', 'snap', `prop_${id}`, 'files'));
    const logRel = 'nscm-be/logs/a.log.bak_20261123_self1121'; W(logRel, 'L'.repeat(100));
    chk('deleteNoCopy: 로그 백업 삭제 안 = 그 경로 · 코드 파일 삭제 안, 고치는 안 = 없음', sc.deleteNoCopy({ title: 'a.log.bak_20261123_self1121 파일 삭제', targets: [logRel] }).join() === logRel && sc.deleteNoCopy({ title: 'x.js 파일 삭제', targets: ['tools/VibeManager/x.js'] }).length === 0 && sc.deleteNoCopy({ title: '로그 문구 고침', targets: [logRel] }).length === 0);
    // S-Z 15차: 20261126223020_SELF_2 실제 제목, 대상(제목이 묶음 표기 '*.log.bak_20261123_self*') = 5개 모두 사본 없음 · 코드가 섞이면 종전(파일 이름 있어야 삭제 안)
    { const T5 = ['nscm-be/logs/nscm.20261114.log.bak_20261123_self1121', 'nscm-be/logs/nscm.20261114.log.bak_20261123_self1129', 'nscm-be/logs/nscm.20261115.log.bak_20261123_self1121', 'nscm-be/logs/nscm.20261115.log.bak_20261123_self1129', '.vibe/orch/snap/prop_20261122230716_SELF_2'];
      const t5 = 'BE 로그 백업 사본 4개 삭제(nscm-be/logs *.log.bak_20261123_self*, 54.9GB)와 스냅샷 사본 폴더 삭제';
      chk('deleteNoCopy: 223020_SELF_2 실제 제목, 대상 5개 = 5개 모두', sc.deleteNoCopy({ title: t5, targets: T5 }).length === 5, JSON.stringify(sc.deleteNoCopy({ title: t5, targets: T5 })));
      chk('deleteNoCopy: 같은 제목 + 코드 대상 섞임 = 없음 · 삭제 낱말 없는 제목 + 생성물 대상 = 없음', sc.deleteNoCopy({ title: t5, targets: T5.concat(['tools/VibeManager/orch-ladder.js']) }).length === 0 && sc.deleteNoCopy({ title: 'BE 로그 백업 사본 정리 기준', targets: T5 }).length === 0); }
    const d1 = im.add({ title: 'a.log.bak_20261123_self1121 파일 삭제', evidence: 'S10', targets: [logRel], sig: 'del-nocopy' }, 'self');
    setMode('good'); await im.approve(d1.id, '사용자'); const x1 = im.get(d1.id);
    const bakN = baks(path.join(root, 'nscm-be', 'logs'), /^a\.log\.bak_20261123_self1121\.bak_/).length;
    chk('로그 백업 삭제 안: snap/prop_<id>/files 사본 0개 · .bak_<태그> 0개 · 기록 남김', snapFiles(d1.id).length === 0 && bakN === 0 && x1.history.some(h => /삭제 안: 사본 안 만듦\(되돌릴 수 없음\)/.test(h.what)), JSON.stringify([snapFiles(d1.id).length, bakN, x1.status]));
    W('tools/VibeManager/x.js', 'module.exports = 0;\n');
    const d2 = im.add({ title: 'x.js 파일 삭제', evidence: 'S5', targets: ['tools/VibeManager/x.js'], sig: 'del-code' }, 'self');
    setMode('good'); await im.approve(d2.id, '사용자'); const x2 = im.get(d2.id); const sf2 = snapFiles(d2.id);
    chk('코드 파일 삭제 안: 사본 1개 남김 · 사본 안 만듦 기록 없음', sf2.length === 1 && /x\.js$/.test(sf2[0]) && !x2.history.some(h => /사본 안 만듦/.test(h.what)), JSON.stringify([sf2.length, x2.status]));
    // 개선안 20261201080554_SELF: 끝 괄호 표기 대상 = norm 경로로 사본 1개 · 새 파일은 absent 에 정리한 이름
    W('tools/VibeManager/a.js', 'module.exports = 1;\n');
    const d3 = im.add({ title: 'a.js 함수 고침', evidence: 'S5', targets: ['tools/VibeManager/a.js (함수 수정)', 'tools/VibeManager/n_new.js (신규)'], sig: 'paren-target' }, 'self');
    setMode('good'); await im.approve(d3.id, '사용자'); const sf3 = snapFiles(d3.id);
    const b3 = (() => { try { return JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'snap', `prop_${d3.id}`, 'before.json'), 'utf8')); } catch { return {}; } })();
    // 반영 과정이 같은 이름 시험(test/t_a.js)을 대상에 더하므로 a.js 사본 수만 셈
    const ka = sf3.filter(f => /[\\/]VibeManager[\\/]a\.js$/.test(f));
    chk('괄호 표기 대상: snap/prop_<id>/files 의 a.js 사본 1개 · kept 에 a.js · absent = n_new.js · 괄호 붙은 이름 없음', ka.length === 1 && (b3.kept || []).includes('tools/VibeManager/a.js') && JSON.stringify(b3.absent) === JSON.stringify(['tools/VibeManager/n_new.js']) && ![...(b3.kept || []), ...(b3.absent || [])].some(x => /\(/.test(x)), JSON.stringify([ka.length, b3.kept, b3.absent, im.get(d3.id).status]));
    for (const id of [d3.id]) { const q = im.get(id); if (q.status !== 'applied') { q.reason = '시험 정리'; q.status = 'rejected'; im.save(q); } }
    for (const id of [d1.id, d2.id]) { const q = im.get(id); if (q.status !== 'applied') { q.reason = '시험 정리'; q.status = 'rejected'; im.save(q); } } }
  // 개선안 20261214233208_SELF: approve 가 { ok: true, status: 'rejected' }(전제가 없어져 반려)로 돌아오면 알림 = '반려' · 차례 목록에서 뺌
  { for (const x of im.list()) if (x.status === 'pending' || x.status === 'apply-failed') { x.reason = '시험 정리'; x.status = 'rejected'; im.save(x); }
    W('tools/VibeManager/a.js', 'module.exports = 1;\n');
    const rj = im.add({ title: '전제 없어진 안 시험', evidence: 'S5', targets: ['tools/VibeManager/a.js'], sig: 'rej-premise' }, 'self');
    sc.pushBack(rj.id, '시험 앞 차례'); const ap0 = im.approve;
    im.approve = async id => { const x = im.get(id); x.status = 'rejected'; x.reason = '전제가 없어짐(시험)'; im.save(x); return { ok: true, status: 'rejected' }; };
    const n0 = scNotes.length; let rr; try { rr = await sc.autoApplyNext(false); } finally { im.approve = ap0; }
    const nt = scNotes.slice(n0).map(String); const ob = (() => { try { return JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'apply_order.json'), 'utf8')); } catch { return { back: {} }; } })();
    chk('반려로 끝난 자동 반영: 알림에 반려 · 자가 보완 반영 알림 없음 · 차례 목록에 id 없음', rr && rr.id === rj.id && nt.some(t => /반려/.test(t)) && !nt.some(t => /^자가 보완 반영:/.test(t)) && !(rj.id in (ob.back || {})), JSON.stringify({ rr, nt, back: Object.keys(ob.back || {}) })); }
  sc.dispose(); im.dispose(); agent.dispose(); watch.dispose(); st.dispose(); await new Promise(x => setTimeout(x, 150)); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
