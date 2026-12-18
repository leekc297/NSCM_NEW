// 2026-12-03 사용자 지적 3건
//   ① 'BATCH JOB 이 진행 중이지 않은데 다음 작업이 바로 시작하지 못함': autoApplyNext 가 대기 안마다 겹침 자료를 다시 읽음(12:10 실측 건당 410ms, 328건 134.6초) → 1번 읽기(busyFilesOnce)
//      그리고 옛 실행 사건(R5 등) 조치가 자리를 잡아 BATCH JOB 이 멈춤(09:57~10:03) → R1, 지금 도는 화면 사건만 바로 조치
//   ② '다시 작업을 시작한 경우 시작 시간과 걸린 시간 = 새로 시작한 시각부터'
//   ③ 'VMO CPU 90% 이상 표기' = 재현 안 됨, VMO 값 80% 이상이면 Windows 값과 같이 기록(cpu_check.jsonl)
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bstart-')); const vibeDir = path.join(root, '.vibe'); const propDir = path.join(vibeDir, 'orch', 'proposals');
fs.mkdirSync(propDir, { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.mkdirSync(path.join(root, 'tools', 'VibeManager'), { recursive: true }); for (const f of ['a.js', 'b.js']) fs.writeFileSync(path.join(root, 'tools', 'VibeManager', f), '');
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_FE', orch: { enabled: true, selfEnabled: true } }));
const writeP = p => fs.writeFileSync(path.join(propDir, `${p.id}.json`), JSON.stringify(p));
writeP({ id: '20261203000001_SELF', status: 'pending', claimedBy: 'S-X', autoWaitMs: Date.now() + 3600000, targets: ['tools/VibeManager/a.js', 'tools/VibeManager/test/t_a.js'], history: [] });
writeP({ id: '20261203000002_SELF', status: 'pending', targets: ['tools/VibeManager/a.js'], history: [] });
writeP({ id: '20261203000003_SELF', status: 'pending', targets: ['tools/VibeManager/b.js'], history: [] });
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: path.join(root, 'tools', 'VibeManager'), timer: false, incidents: false });
const bf = sc._busyFilesOnce('t');
const g = id => JSON.parse(fs.readFileSync(path.join(propDir, `${id}.json`), 'utf8'));
chk('① 겹침 자료 1번 읽기: 다른 세션이 맡은 대상(시험 파일 빼고)을 돌려줌, 맡은 안 자신은 뺌', bf(g('20261203000002_SELF')).includes('tools/VibeManager/a.js') && !bf(g('20261203000002_SELF')).some(t => /test\//.test(t)) && !bf(g('20261203000001_SELF')).includes('tools/VibeManager/a.js'), JSON.stringify(bf(g('20261203000002_SELF'))));
chk('① 넘겨 받은 겹침 자료로 준비 확인 = 겹친 안은 next, 안 겹친 안은 통과', sc.preflight(g('20261203000002_SELF'), { busyFiles: bf(g('20261203000002_SELF')), root }).kind === 'next' && sc.preflight(g('20261203000003_SELF'), { busyFiles: bf(g('20261203000003_SELF')), root }).kind !== 'next');
const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
chk('① autoApplyNext 준비 확인은 겹침 자료를 넘김(안마다 다시 읽지 않음)', /pf = preflight\(p, \{ busyFiles: bfOf\(p\) \}\)/.test(src) && !/pf = preflight\(p\); \} catch/.test(src));
const ag = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
chk('① 사건 조치 양보 = R1 과 지금 도는 화면 사건만 바로, 나머지(R5 등)는 BATCH JOB 먼저', /const now1 = inc\.rule === 'R1' \|\| QUICK_RULES\.test\(inc\.rule\) \|\| !agentRuleOk\(inc\.rule\) \|\| \(inc\.rule !== 'R12' && liveScreen\(inc\.screen\)\) \|\| OWN_BATCH_SIG/.test(ag) && /pickJob\('drain'/.test(ag) /* 개선안 20261211160727_SELF: 판단은 incGate 한 곳 */ && /batchYield\(k[,)]/.test(ag) /* 개선안 20261204191531_INC: 첫 양보 시각을 둘째 인자로 넘김 */ && /OWN_BATCH_SIG\.test\(/.test(ag)); // 개선안 20261211133933_SELF: BATCH JOB 자신의 막힘 사건은 별도 문장으로 양보에서 뺌 // 개선안 20261204030244_SELF: 코드 조치 규칙(R6~R9)과 agentRules 밖은 양보하지 않음(enqueue 의 quickPass 가 바로 처리)
const B = require(path.join(dir, 'orch-batch'));
const p = { id: 'P', status: 'superseded', supersededBy: 'Q', autoMs: 1000000, history: [] };
const q = { id: 'Q', status: 'applied', autoMs: 5000000, appliedMs: 5300000, history: [] };
const t1 = B.timesOf(p, q, '반영', 6000000);
chk('② 다시 세운 안 = 시작 시각과 걸린 시간을 다시 시작한 시각부터', t1.start === 5000000 && t1.sec === 300, JSON.stringify(t1));
const q2 = { id: 'Q2', status: 'pending', ms: 4000000, history: [] };
chk('② 다시 세운 안을 아직 안 골랐으면 만든 시각부터', B.timesOf(p, q2, '', 6000000).start === 4000000);
const q3 = { id: 'Q3', status: 'applying', autoMs: 5000000, applyStartMs: 5100000, history: [] };
const t3 = B.timesOf(p, q3, '', 5600000);
chk('② 다시 세운 안 진행 중 = 다시 시작한 시각부터 셈', t3.start === 5000000 && t3.sec === 600, JSON.stringify(t3));
const same = { id: 'S', status: 'applied', autoMs: 7000000, appliedMs: 7120000, history: [] };
chk('② 같은 안 다시 시도 = 시도마다 적은 autoMs 부터', B.timesOf(same, same, '반영', 8000000).sec === 120);
chk('① 16:00 멈춤: 개선안 목록이 최신 500개만 읽어도 진행 중 BATCH JOB 의 ids, order, deferred 는 더함', /function propList0?\(\) \{\s*const \{ d, names \} = propNames\(\); const L = names\.slice\(0, 500\)/.test(src) /* 개선안 20261201120857_SELF: 앞 500개 + 끝나지 않은 안 */ && /function propList\(\) \{[\s\S]{0,200}propList0\(\)/.test(src) /* 개선안 20261216031558_SELF: 껍데기 propList 가 propList0 을 부름 */ &&/st\.ids \|\| \[\]\), \.\.\.\(st\.order \|\| \[\]\), \.\.\.\(st\.deferred \|\| \[\]\)/.test(src));
chk('② autoApplyNext 가 시도마다 autoMs 를 새로 적음', /cur\.autoMs = Date\.now\(\); cur\.autoFp = fpNow; imp\.save\(cur\);/.test(src));
const st = fs.readFileSync(path.join(dir, 'orch-state.js'), 'utf8');
// 2026-12-10 개선안 20261210025217_SELF: 80% 조건 없이 5분에 1번 기록 · 칸 src(counter, oscpus)
{ const fn = (st.match(/function cpuCheck\(pct, winMs, cores\) \{[\s\S]*?\n\}/) || [''])[0];
  chk('③ VMO CPU 값과 관계없이 Windows 값과 같이 cpu_check.jsonl 에 기록(5분에 1번, 80 조건 없음, src 칸)', !!fn && !/pct < 80/.test(st) && !/\b80\b/.test(fn) && /cpu_check\.jsonl/.test(fn) && /300000/.test(fn) && /src: useCtr \? 'counter' : 'oscpus'/.test(fn));
  // 개선안 20261210123618_INC(20261213180801_SELF 로 다시 반영): typeperf 전에 읽은 카운터 값을 적지 않고, 끝난 뒤 기다렸다 같은 초 행을 적음
  chk('③ cpu_check 행 = 같은 초 짝(winAt, pair 칸), typeperf 전 값(ctr.now)은 적지 않음', /pair: hit \? 'same-second' : 'none'/.test(fn) && /winAt: /.test(fn) && /setTimeout\(save, CPU_PAIR_WAIT_MS\)/.test(fn) && !/vmoCpu: [^,]*ctr\.now/.test(fn)); }
// 2026-12-10 개선안 20261210012218_SELF 단계 2: 두 화면은 cpuMain(L).sub 를 쓰고, cpuShow 없으면(cpuSource 'oscpus') cpuMain 이 cpuWhen(L) 을 돌려줌
const orc = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
chk('③ 화면 CPU = 측정 시각과 구간 같이 보임(load cpuAt, cpuWin · orchestra cpuWhen)', /function load\(\) \{ const L = \{ cpu: cpuPct, cpuAt, cpuWin, /.test(st) && /function cpuWhen\(L\)/.test(orc) && /sub:cpuWhen\(L\)/.test(orc) && (orc.match(/\+cm\.sub\)/g) || []).length === 2);
try { sc.dispose && sc.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
