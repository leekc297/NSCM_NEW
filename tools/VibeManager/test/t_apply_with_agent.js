// 2026-12-10 사용자 지시 '부하가 허용하는 한 여러 작업 동시 진행(첫째 조건 변경)': 사건 조치 에이전트가 일하는 중이어도 부하 기준 안이면 반영 시작.
//   orch-selfcheck.js applyIdle 원문을 떼어 가짜 에이전트, 부하 판정, 설정으로 돌림. 실제 VS Code, .vibe 에 쓰지 않음
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
const m = /function applyIdle\(ag\) \{[^\n]*\n/.exec(src); chk('applyIdle 있음', !!m);
const mk = (cfgV, load) => new Function('cfg', 'loadOk', m[0] + '\nreturn applyIdle;')(() => cfgV, () => load);
const ag = busy => ({ status: () => ({ busy }) });
chk('에이전트 쉼 = 시작', mk({}, false)(ag(false)) === true);
chk('에이전트 일함 + 부하 기준 안 = 같이 시작', mk({}, true)(ag(true)) === true);
chk('에이전트 일함 + 부하 기준 넘음 = 대기', mk({}, false)(ag(true)) === false);
chk('applyWithAgent false = 종전대로 대기', mk({ applyWithAgent: false }, true)(ag(true)) === false);
chk('에이전트 상태 못 읽음 = 일함으로 보고 부하 판정', mk({}, true)({ status: () => { throw new Error('x'); } }) === true && mk({}, false)({ status: () => { throw new Error('x'); } }) === false);
chk('반영 시작 자리 3곳이 applyIdle 사용', (src.match(/applyIdle\(ag\)/g) || []).length >= 4 && !/idle = !ag\.status\(\)\.busy/.test(src));
// 개선안 20261212193545_INC: 묶음 반영이 AI 자리를 못 잡으면 점유 id 를 이벤트(같은 점유 1번)와 BATCH JOB 대기 사유에 남기고 고른 안을 원래 값으로 되돌림
{
  const w = /let lastWaveBusy = '';\n[\s\S]*?function waveBusySkip\([^\n]*\n/.exec(src); chk('waveBusySkip, undoWaveStart 있음', !!w);
  const ev = [], waits = [];
  const f = new Function('bjWait', 'orchEv', (w ? w[0] : '') + '\nreturn { undoWaveStart, waveBusySkip };')(t => waits.push(t), { emit: (n, d) => ev.push({ n, d }) });
  const store = { A: { id: 'A', autoTried: true, autoTries: 2, autoMs: 111, auto: true, gated: true, autoFp: 'x' }, B: { id: 'B', autoTries: 1, autoMs: 222 } };
  const imp = { get: id => store[id], save: () => { } };
  const prevs = {}; for (const id of ['A', 'B']) { const c = store[id]; prevs[id] = { auto: c.auto, gated: c.gated, autoTried: c.autoTried, autoTries: c.autoTries, autoMs: c.autoMs, autoFp: c.autoFp, resumeWave: c.resumeWave }; Object.assign(c, { auto: true, gated: true, autoTried: true, autoTries: (c.autoTries || 0) + 1, autoMs: 999, autoFp: 'new' }); }
  f.undoWaveStart(imp, [{ id: 'A' }, { id: 'B' }], prevs);
  chk('되돌림 = autoTried, autoTries, autoMs 원래 값', store.A.autoTried === true && store.A.autoTries === 2 && store.A.autoMs === 111 && !('autoTried' in store.B) && store.B.autoTries === 1 && store.B.autoMs === 222 && !('auto' in store.B), JSON.stringify(store));
  const r1 = f.waveBusySkip(2, 'INC_X');
  chk('approveWave null = 이벤트 1건과 점유 id', r1 === true && ev.length === 1 && ev[0].n === 'selfcheck.autoskip' && /INC_X/.test(ev[0].d.why) && ev[0].d.owner === 'INC_X' && ev[0].d.picked === 2, JSON.stringify(ev));
  chk('BATCH JOB 대기 사유에 같은 사유', waits.length === 1 && waits[0].includes('AI 자리 사용 중(INC_X)'), JSON.stringify(waits));
  const r2 = f.waveBusySkip(2, 'INC_X');
  chk('같은 점유로 2번째 거절 = 이벤트 추가 0건', r2 === false && ev.length === 1, JSON.stringify(ev));
  f.waveBusySkip(3, 'INC_Y'); chk('점유 id 가 바뀌면 다시 1건', ev.length === 2 && ev[1].d.owner === 'INC_Y');
  chk('반영 경로가 되돌림과 기록을 부름', /if \(!res\) \{ undoWaveStart\(imp, wv, prevs\);[^\n]*waveBusySkip\(wv\.length, owner\)/.test(src) && /prevs\[p\.id\] = \{ auto: cur\.auto, gated: cur\.gated, autoTried: cur\.autoTried,/.test(src));
}
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
