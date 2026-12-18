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
chk('① 체인 사건(chain.*, step.*)에 win', wb.includes("const evCh = { wb: this.inst, win: this.free ? 'vma' : '', title: this.free ? freeLabel(this) : '', screen: id,")); // 개선안 20261214141734_SELF 로 title 이 win 뒤에 붙음 // 개선안 20261204092417_SELF(R404)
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
// ④ 2026-12-04 사용자 지시 'VMO 실행 중 목록에서 VMA 도 VMO 처럼 상단에 VMA - 제목'
st.apply({ at: 'x', ms: now, type: 'claude.start', src: 'vm', pid: process.pid, wb: 5, win: 'vma', title: 'VMA', screen: '', source: 'prompt', label: '제목 시험', childPid: 990005 }, true);
st.apply({ at: 'x', ms: now, type: 'vma.title', src: 'vm', pid: process.pid, wb: 5, win: 'vma', title: 'VMA - 마지막 세션 프롬프트 조회' }, true);
st.apply({ at: 'x', ms: now, type: 'vma.title', src: 'vm', pid: process.pid, wb: 6, win: 'vma', title: 'VMA - 다른 창' }, true);
const c5 = (st.snapshot().claudes || []).find(c => c.label === '제목 시험');
chk('④ 시작 사건 title, 제목 바뀜(vma.title) = 같은 창 항목만 갱신해 상황에 넘김', !!c5 && c5.title === 'VMA - 마지막 세션 프롬프트 조회', JSON.stringify(c5));
chk('④ workbench 시작 사건 2곳에 title, 제목 정할 때 vma.title 사건', wb.includes("win: this.free ? 'vma' : '', title: this.free ? freeLabel(this) : '', screen: this.titleId || ''") && wb.includes("win: this.free ? 'vma' : '', title: this.free ? freeLabel(this) : '', screen: (s.id || '').toUpperCase()") && wb.includes("'vma.title', { wb: wb.inst, win: 'vma', title: freeLabel(wb) }"));
chk('④ VMO 카드 = VMA 는 굵은 첫 줄에 VMA - 제목, 옆에 프롬프트 요약(AI Agent, 명령)', oh.includes("(c.win==='vma'&&!c.screen?'<b title=\"'+esc(c.title||'VMA')+'\">'+esc(c.title||'VMA')+'</b><span>'+esc(c.label||c.source||'AI Agent')+'</span>'") && oh.includes("esc(p.screen||(p.win==='vma'?(p.title||'VMA'):'-'))"));
// ⑤ 2026-12-13 R467: 상황판 실행 중 표(AI Agent, 프로세스 행)의 화면 칸도 VMA - 제목
const m5 = oh.match(/const scr = x => [^\n]*;/); let scr = null, scrEn = null; try { scr = new Function('KO', m5[0] + ';return scr;')(true); scrEn = new Function('KO', m5[0] + ';return scr;')(false); } catch (e) { console.log(e.message); }
const r5 = scr ? [scr({ win: 'vma', screen: '', title: 'VMA - 세션 조회' }), scr({ win: 'vma', screen: '', title: '세션 조회' }), scr({ win: 'vma', screen: '', title: 'VMA' }), scr({ win: 'vma', screen: '' }), scr({ win: 'vma', screen: 'SSP0046', title: 'VMA - 세션 조회' }), scr({ win: '', screen: '' }), scrEn({ win: 'vma' })] : [];
chk('⑤ 실행 중 표 화면 칸 = VMA - 제목(접두어 겹침 없음), 제목 없음, 화면 ID 우선, VMU 는 빈 값', JSON.stringify(r5) === JSON.stringify(['VMA - 세션 조회', 'VMA - 세션 조회', 'VMA - 제목 없음', 'VMA - 제목 없음', 'SSP0046', '', 'VMA - untitled']), JSON.stringify(r5));
chk('⑤ AI Agent 행, 프로세스 행 2곳에서 씀', oh.includes("<td>AI Agent</td><td>'+esc(scr(c))+'") && oh.includes("'Process')+'</td><td>'+esc(scr(p))+'"));
// ⑥ 개선안 20261214132701_SELF: 체인 상태와 상황(snapshot chains)에 win 저장, 전달
st.apply({ at: 'x', ms: now, type: 'chain.start', src: 'vm', pid: process.pid, wb: 7, win: 'vma', runId: 'tvw_ch1', screen: '', chain: 'c', chainLabel: 'VMA 체인', steps: 1 }, true);
st.apply({ at: 'x', ms: now, type: 'chain.start', src: 'vm', pid: process.pid, wb: 8, runId: 'tvw_ch2', screen: 'SSP0046', chain: 'c', chainLabel: 'VMU 체인', steps: 1 }, true);
const ch = st.snapshot().chains || []; const k1 = ch.find(c => c.runId === 'tvw_ch1'); const k2 = ch.find(c => c.runId === 'tvw_ch2');
chk('⑥ 상황 chains 에 win 전달(VMA 체인 vma, win 없는 체인 빈 값)', !!k1 && k1.win === 'vma' && !!k2 && k2.win === '', JSON.stringify({ k1: k1 && k1.win, k2: k2 && k2.win }));
// ⑦ 개선안 20261214141734_SELF: 체인 상태와 상황(snapshot chains)에 title 저장, 전달 · vma.title 사건이 체인 제목도 갱신 · 카드, 표 표시
st.apply({ at: 'x', ms: now, type: 'chain.start', src: 'vm', pid: process.pid, wb: 9, win: 'vma', title: 'VMA - 체인 제목', runId: 'tvw_ch3', screen: '', chain: 'c', chainLabel: 'VMA 체인2', steps: 1 }, true);
const k3 = (st.snapshot().chains || []).find(c => c.runId === 'tvw_ch3');
chk('⑦ 상황 chains[].win, title = 넣은 값', !!k3 && k3.win === 'vma' && k3.title === 'VMA - 체인 제목', JSON.stringify({ win: k3 && k3.win, title: k3 && k3.title }));
st.apply({ at: 'x', ms: now, type: 'vma.title', src: 'vm', pid: process.pid, wb: 9, win: 'vma', title: 'VMA - 바뀐 제목' }, true);
const k4 = (st.snapshot().chains || []).find(c => c.runId === 'tvw_ch3'); const k5 = (st.snapshot().chains || []).find(c => c.runId === 'tvw_ch2');
chk('⑦ vma.title = 같은 창 체인 제목만 갱신', !!k4 && k4.title === 'VMA - 바뀐 제목' && !!k5 && k5.title === '', JSON.stringify({ k4: k4 && k4.title, k5: k5 && k5.title }));
chk('⑦ workbench 체인 사건에 title, VMO 체인 카드와 표에 VMA 제목', wb.includes("const evCh = { wb: this.inst, win: this.free ? 'vma' : '', title: this.free ? freeLabel(this) : '', screen: id,") && oh.includes("esc(c.win==='vma'?scr(c):c.screen)") && oh.includes("esc(c.screen||(c.win==='vma'?(c.title||'VMA'):'-'))"));
// ⑧ 개선안 20261214092047_SELF(R431): 응답 중 경고 2곳의 창 이름 = VMA 창이면 VMA, 아니면 VMU#n
const t8 = wb.match(/showWarningMessage\(`\$\{this\.free \? 'VMA' : 'VMU#' \+ this\.inst\}: AI Agent 가 아직 응답 중입니다\.[^`]*`\)/g) || [];
let r8 = []; try { r8 = t8.map(s => { const lit = s.slice('showWarningMessage('.length, -1); const f = new Function('return ' + lit + ';'); return [f.call({ free: true, inst: 2 }), f.call({ free: false, inst: 2 })]; }); } catch (e) { console.log(e.message); }
chk('⑧ 응답 중 경고 2곳 = VMA 창 VMA, 아니면 VMU#2, 고정 VMU#${this.inst} 0곳', t8.length === 2 && r8.every(([a, b]) => a.startsWith('VMA: AI Agent') && b.startsWith('VMU#2: AI Agent')) && !wb.includes('VMU#${this.inst}: AI Agent 가 아직 응답 중입니다'), JSON.stringify(r8));
try { st.dispose && st.dispose(); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
