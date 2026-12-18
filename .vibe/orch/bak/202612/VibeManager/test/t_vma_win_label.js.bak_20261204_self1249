// 2026-12-04 사용자 지시 'VMA 에서의 작업이 VMO 의 모니터링에 VMU #1 으로 보임 → VMA 로 정정'
//   ① workbench 실행 사건(proc.start, claude.start)에 win = VMA 창이면 'vma'
//   ② orch-state 가 win 을 들고 있다가 상황(snapshot)에 넘김
//   ③ VMO 모니터링 표기 = win 'vma' 면 VMA, 아니면 종전(VMO, VMU#n)
//   사용: node test/t_vma_win_label.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
chk('① 실행 사건 2곳에 win', wb.includes("const evBase = { wb: this.inst, win: this.free ? 'vma' : '',") && wb.includes("const evCB = { wb: this.inst, win: this.free ? 'vma' : '',"));
const st = require(path.join(dir, 'orch-state'));
const now = Date.now();
st.apply({ at: 'x', ms: now, type: 'claude.start', src: 'vm', pid: process.pid, wb: 1, win: 'vma', screen: '', source: 'prompt', label: 'VMA 시험', childPid: 990001 }, true);
st.apply({ at: 'x', ms: now, type: 'claude.start', src: 'vm', pid: process.pid, wb: 2, screen: 'SSP0046', source: 'prompt', label: 'VMU 시험', childPid: 990002 }, true);
st.apply({ at: 'x', ms: now, type: 'proc.start', src: 'vm', pid: process.pid, wb: 1, win: 'vma', screen: '', label: 'VMA 명령', procId: 'tvw1', childPid: 990003, stream: 'x' }, true);
const s = st.snapshot();
const c1 = (s.claudes || []).find(c => c.label === 'VMA 시험'); const c2 = (s.claudes || []).find(c => c.label === 'VMU 시험'); const p1 = (s.procs || []).find(p => p.label === 'VMA 명령');
chk('② 상황에 win 전달(AI Agent, 명령), 없으면 빈 값', !!c1 && c1.win === 'vma' && !!c2 && c2.win === '' && !!p1 && p1.win === 'vma', JSON.stringify({ c1, c2, p1 }));
const oh = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
const m = oh.match(/function aWin\(w,x\)\{[^\n]*\}/); const m2 = oh.match(/const win = \(w,x\) => [^\n]*;/);
let aWin = null, win = null; try { aWin = new Function(m[0] + ';return aWin;')(); win = new Function('KO', m2[0] + ';return win;')(true); } catch (e) { console.log(e.message); }
chk('③ VMO 표기 = VMA, VMU#n, VMO', !!aWin && aWin(1, 'vma') === 'VMA' && aWin(1, '') === 'VMU#1' && aWin(0) === 'VMO' && aWin(null) === '' && !!win && win(1, 'vma') === 'VMA' && win(3) === 'VMU#3' && win(0) === 'VMO');
chk('③ 표기 부르는 곳 전부 win 함께 넘김', !/aWin\([cp]\.wb\)/.test(oh) && !/[^a]win\([cp]\.wb\)/.test(oh) && (oh.match(/aWin\([cp]\.wb,[cp]\.win\)/g) || []).length === 6 && (oh.match(/[^a]win\([cp]\.wb,[cp]\.win\)/g) || []).length === 3);
try { st.dispose && st.dispose(); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
