// 2026-11-20 사용자 지시 'VMO 에도 미검증 건수 표기' — chain.unv 사건 → orch-state 체인 스냅샷 unv → VMO 실행 카드 칩
const path = require('path'); const Module = require('module');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const s = require(path.join(dir, 'orch-state')); const m = Date.now(); const b = { runId: 'RUNV1', screen: 'SCP0028', wb: 1, pid: process.pid, chainLabel: 'CheckList' };
s.apply(Object.assign({ type: 'chain.start', ms: m, steps: 6 }, b));
let c = s.snapshot().chains.find(x => x.runId === 'RUNV1'); chk('측정 전 = 건수 없음', c && c.unv === null, JSON.stringify(c && c.unv));
s.apply(Object.assign({ type: 'chain.unv', ms: m + 1, round: 1, go: true, total: 30, actionable: 13, human: 0, at: '2026-11-20 22:15:05' }, b));
c = s.snapshot().chains.find(x => x.runId === 'RUNV1'); chk('chain.unv → 스냅샷 unv', c && c.unv && c.unv.total === 30 && c.unv.actionable === 13 && c.unv.round === 1 && c.unv.go === true, JSON.stringify(c && c.unv));
s.apply(Object.assign({ type: 'chain.unv', ms: m + 2, round: 2, go: false, total: 22, actionable: 0, human: 1, at: '2026-11-20 23:00:00' }, b));
c = s.snapshot().chains.find(x => x.runId === 'RUNV1'); chk('다음 회차 = 최신 값으로 바뀜', c.unv.total === 22 && c.unv.round === 2 && c.unv.go === false);
const html = require(path.join(dir, 'orchestra')).html({ root: 'C:/x', vibeDir: 'C:/x/.vibe', extDir: dir, language: 'ko' }, { tab: '' });
chk('VMO 실행 카드에 건수 칩 함수', /function aUnv\(u\)/.test(html) && /aUnv\(c\.unv\)/.test(html) && html.includes("'미검증 '+u.total+'건 · 처리 대상 '+u.actionable+'건'"));
// 개선안 20261201112957_SELF(규칙 R325): 칩에 결정, 집계 건수 · 늘어난 사유는 title · 값 없는 옛 사건은 종전 문구
{ const fa = html.match(/function aUnvAdd\(a\)\{[\s\S]*?\n(?=function aUnv\(u\))/), fb = html.match(/function aUnv\(u\)\{[\s\S]*?<\/span>'; \}/);
  chk('aUnvAdd, aUnv 함수 추출', !!(fa && fb));
  if (fa && fb) { const mk = ko => new Function('KO', 'esc', fa[0] + fb[0] + '; return aUnv;')(ko, x => String(x)); const f = mk(true), fe = mk(false);
    const old = f({ round: 1, go: true, total: 30, actionable: 13, human: 0, at: 'T' });
    chk('옛 사건 = 종전 문구, 결정, 집계 없음', old.includes('>미검증 30건 · 처리 대상 13건</span>') && !old.includes('결정'), old);
    const nw = f({ round: 2, go: true, total: 103, actionable: 13, human: 0, decide: 7, aggregate: 40, at: 'T', added: { prev: 41, delta: 62, byReason: { '새 규칙': 50, '재측정': 12 } } });
    chk('새 사건 = 결정 7, 집계 40, 늘어남 +62 칩', nw.includes('미검증 103건 · 처리 대상 13건 · 결정 7건 · 집계 40건 · 늘어남 +62</span>'), nw);
    chk('늘어난 사유 = title', /title="[^"]*앞 회차 41건 → 103건, 62건 늘어남 \(사유 새 규칙 50, 재측정 12\)"/.test(nw), nw);
    const dn = f({ round: 3, go: false, total: 20, actionable: 0, human: 0, decide: 2, aggregate: 18, at: 'T', added: { prev: 22, delta: 0 } });
    chk('줄었으면 늘어남 없음', dn.includes('결정 2건 · 집계 18건</span>') && !dn.includes('늘어남'), dn);
    const en = fe({ round: 1, go: true, total: 5, actionable: 1, human: 0, decide: 3, aggregate: 1, at: 'T' });
    chk('영문 = decide, aggregate', en.includes('unverified 5 · actionable 1 · decide 3 · aggregate 1</span>'), en);
    // 개선안 20261214045538_SELF: 해소 원장 회차 = 열린 행, 닫힘, 전체
    const wk = f({ round: 1, go: true, total: 12, actionable: 12, human: 0, at: 'T', wl: { open: 12, closed: 146, total: 158 } });
    chk('wl 사건 → 카드 문구에 닫힘, 전체', wk.includes('>해소 원장 열린 행 12건(닫힘 146/전체 158)</span>') && !wk.includes('미검증'), wk);
    const we = fe({ round: 1, go: true, total: 12, actionable: 12, human: 0, at: 'T', wl: { open: 12, closed: 146, total: 158 } });
    chk('wl 영문 문구', we.includes('>worklist open 12 (closed 146/total 158)</span>'), we); } }
const wb = require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8');
chk('workbench 가 이번 측정 분류 결과(fresh)만 사건으로', /if \(fresh && jo && jo\.after[^\n]*evt\(p, 'chain\.unv'/.test(wb));
// 개선안 20261201065648_REVIEW_3: 사건 at 은 기록 시각, 측정 시각은 unvAt
s.apply(Object.assign({ type: 'chain.unv', ms: m + 3, round: 3, go: false, total: 20, actionable: 0, human: 0, at: '2026-12-04T10:00:00+09:00', unvAt: '2026-12-04 09:58:01' }, b));
c = s.snapshot().chains.find(x => x.runId === 'RUNV1'); chk('unvAt 있는 사건 = unv.at 은 unvAt', c.unv.at === '2026-12-04 09:58:01', c.unv.at);
s.apply(Object.assign({ type: 'chain.unv', ms: m + 4, round: 4, go: false, total: 19, actionable: 0, human: 0, at: '2026-11-25 02:47:03' }, b));
c = s.snapshot().chains.find(x => x.runId === 'RUNV1'); chk('unvAt 없는 옛 사건 = unv.at 은 at', c.unv.at === '2026-11-25 02:47:03', c.unv.at);
s.apply(Object.assign({ type: 'chain.unv', ms: m + 5, round: 2, go: true, total: 103, actionable: 13, human: 0, decide: 7, aggregate: 40, added: { prev: 41, delta: 62, rows: 62, byReason: { '새 규칙': 50, '재측정': 12 } }, at: '2026-12-17 00:20:00' }, b));
c = s.snapshot().chains.find(x => x.runId === 'RUNV1'); chk('스냅샷 unv = 결정 7, 집계 40, 늘어남 62 보존', c.unv.decide === 7 && c.unv.aggregate === 40 && c.unv.added && c.unv.added.delta === 62, JSON.stringify(c.unv));
s.apply(Object.assign({ type: 'chain.unv', ms: m + 6, round: 3, go: false, total: 20, actionable: 0, human: 0, decide: '2', at: '2026-12-17 00:21:00' }, b));
c = s.snapshot().chains.find(x => x.runId === 'RUNV1'); chk('숫자 아닌 결정, 없는 늘어남 = 남기지 않음', !('decide' in c.unv) && !('aggregate' in c.unv) && c.unv.added === null, JSON.stringify(c.unv));
// 개선안 20261214045538_SELF: 해소 원장 회차 사건(wl) → 스냅샷 wl · 다음 사건에 wl 없으면 지워짐
s.apply(Object.assign({ type: 'chain.unv', ms: m + 7, round: 1, go: true, total: 12, actionable: 12, human: 0, wl: { open: 12, closed: 146, total: 158 }, at: '2026-12-17 00:30:00' }, b));
c = s.snapshot().chains.find(x => x.runId === 'RUNV1'); chk('wl 사건 → 스냅샷 wl', c.unv.wl && c.unv.wl.open === 12 && c.unv.wl.closed === 146 && c.unv.wl.total === 158, JSON.stringify(c.unv));
s.apply(Object.assign({ type: 'chain.unv', ms: m + 8, round: 2, go: false, total: 20, actionable: 0, human: 0, at: '2026-12-17 00:31:00' }, b));
c = s.snapshot().chains.find(x => x.runId === 'RUNV1');
{ const fb2 = html.match(/function aUnv\(u\)\{[\s\S]*?<\/span>'; \}/), fa2 = html.match(/function aUnvAdd\(a\)\{[\s\S]*?\n(?=function aUnv\(u\))/);
  const txt = (fa2 && fb2) ? new Function('KO', 'esc', fa2[0] + fb2[0] + '; return aUnv;')(true, x => String(x))(c.unv) : '';
  chk('wl 없는 다음 사건 = wl 지워짐, 종전 문구', !('wl' in c.unv) && txt.includes('>미검증 20건 · 처리 대상 0건</span>'), JSON.stringify(c.unv) + ' ' + txt); }
const oe = require(path.join(dir, 'orch-events')).emit('x', { at: '옛값', ms: 1, src: 'py', pid: 7 });
chk('emit 의 at, ms 는 data 가 덮어쓰지 못함', /T/.test(oe.at) && oe.at.includes('+09:00') && oe.ms !== 1 && oe.src === 'py' && oe.pid === 7, JSON.stringify(oe));
chk('workbench 가 측정 시각을 unvAt 로 넘김', /evt\(p, 'chain\.unv'[^\n]*unvAt: jo\.at/.test(wb) && !/evt\(p, 'chain\.unv'[^\n]*[{ ,]at: jo\.at/.test(wb));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
