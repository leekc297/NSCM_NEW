// 2026-12-05 사용자 지시 '다시 로드하지 않으면 작업이 진행되지 않고 대기가 발생할 때는 팝업으로 사용자에게 알려주세요' 시험. 임시 폴더, VS Code, Claude 호출 없음
//   ① reload-ask: 지금 다시 로드 = reload 1회 · 나중에 = reload 없음 · 작업 끝나면 = 체인 0개 때 reload · 팝업이 떠 있는 동안 요청은 겹쳐 띄우지 않음 · 기록 reload.ask/answer
//   ② orch-selfcheck reloadBlockAsk: '창 다시 로드 대기' + 지금도 반영 코드 바뀜 = 팝업 1번 · 같은 막힘 다시 = 안 물음 · 다시 묻기 간격 지남 = 다시 물음 · 표시만 남고 막힘 없음 = 안 물음 · 반영 완료 안 = 안 물음
//   사용: node test/t_reload_block_ask.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
(async () => {
  const RA = require(path.join(dir, 'reload-ask'));
  const mk = (answers, cnt) => { const st = { reloads: 0, shows: [], evs: [], subs: [], count: cnt }; let resolveOpen = null;
    const ra = RA.make({ show: (t, d, b) => { st.shows.push({ t, d, b }); const a = answers.shift(); if (a === 'HOLD') return new Promise(r => { resolveOpen = r; }); return Promise.resolve(a); },
      reload: () => { st.reloads++; }, busyCount: () => st.count, onChainEnd: fn => { st.subs.push(fn); return () => { st.subs = st.subs.filter(x => x !== fn); }; }, emit: (t, x) => st.evs.push({ t, x }) });
    st.release = a => resolveOpen && resolveOpen(a); return { ra, st }; };
  { const { ra, st } = mk([RA.NOW], 0); await ra.ask('막힘', ['orch-improve.js']);
    chk('① 지금 다시 로드 = reload 1회, 체인 0개 = 버튼 1개', st.reloads === 1 && st.shows[0].b.length === 1 && st.shows[0].b[0] === RA.NOW, JSON.stringify(st.shows[0].b));
    chk('① 기록 reload.ask, reload.answer, reload.run', ['reload.ask', 'reload.answer', 'reload.run'].every(t => st.evs.some(e => e.t === t))); }
  { const { ra, st } = mk([undefined], 0); await ra.ask('막힘', []); chk('① 닫기(나중에) = reload 없음, 답 기록 나중에', st.reloads === 0 && st.evs.some(e => e.t === 'reload.answer' && e.x.answer === '나중에')); }
  { const { ra, st } = mk([RA.AFTER], 2); await ra.ask('막힘', [], { busy: true });
    chk('① 체인 2개 = 버튼 2개, 안내에 체인 수', st.shows[0].b.length === 2 && /실행 중 체인 2개/.test(st.shows[0].d), st.shows[0].d);
    chk('① 작업 끝나면 = 체인 남아 있으면 reload 없음, 기다림', st.reloads === 0 && ra.waiting() && st.subs.length === 1);
    st.count = 1; st.subs[0](); chk('① 체인 1개 남음 = 아직 reload 없음', st.reloads === 0);
    st.count = 0; st.subs[0](); chk('① 체인 0개 = reload 1회, 기다림 끝', st.reloads === 1 && !ra.waiting() && st.subs.length === 0); }
  { const { ra, st } = mk(['HOLD'], 0); const p1 = ra.ask('막힘', ['a.js']); const r2 = await ra.ask('막힘2', ['b.js']);
    chk('① 팝업이 떠 있는 동안 요청 = 겹쳐 띄우지 않음', r2.merged === true && st.shows.length === 1);
    st.release(undefined); const r1 = await p1; chk('① 모은 파일은 답과 함께 돌려줌', r1.more.length === 1 && r1.more[0] === 'b.js', JSON.stringify(r1)); }

  // ② orch-selfcheck reloadBlockAsk
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rlblock-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch', 'selfcheck'), { recursive: true });
  const hj = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(hj), { recursive: true }); fs.writeFileSync(hj, JSON.stringify({ orch: { agentEnabled: false } }));
  require(path.join(dir, 'orch-events')).init(vibeDir);
  const imp = require(path.join(dir, 'orch-improve'));
  let props = []; let stale = {}; imp.list = () => props; imp.staleApplyCode = p => stale[p.id] || [];
  const sc = require(path.join(dir, 'orch-selfcheck')); const asks = [];
  sc.init({ paths: () => ({ root, vibeDir, extDir: dir }), timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false, askReloadBlocked: (t, files, info) => asks.push({ t, files, info }) });
  const SF = [{ file: 'orch-improve.js', mtime: '2026-12-05T11:57:12+09:00' }];
  props = [{ id: 'P1', status: 'pending', title: 'sp-first.md 26행 수정', waitNote: '창 다시 로드 대기' }, { id: 'P2', status: 'applied', title: '끝난 안', waitNote: '창 다시 로드 대기' }];
  stale = { P1: SF, P2: SF };
  const t0 = Date.now(); let r = sc.reloadBlockAsk(t0);
  chk('② 막힌 안 1건 = 팝업 1번, 반영 완료 안은 뺌', asks.length === 1 && r && r.ids.join() === 'P1' && /개선안 1건이 '창 다시 로드 대기'로 멈춤/.test(asks[0].t) && asks[0].files[0] === 'orch-improve.js', asks[0] && asks[0].t);
  r = sc.reloadBlockAsk(t0 + 60000); chk('② 같은 막힘 1분 뒤 = 다시 안 물음', r === null && asks.length === 1);
  r = sc.reloadBlockAsk(t0 + 61 * 60000); chk('② 60분 지남 = 다시 물음', asks.length === 2);
  props.push({ id: 'P3', status: 'apply-failed', title: '새 막힘', lastBlock: '창 다시 로드 대기(반영 코드 바뀜: orch-improve.js ...)' }); stale.P3 = SF;
  r = sc.reloadBlockAsk(t0 + 62 * 60000); chk('② 새 안이 막힘 = 바로 다시 물음', asks.length === 3 && r.ids.join() === 'P1,P3');
  props = [{ id: 'P4', status: 'pending', title: '표시만 남음', waitNote: '창 다시 로드 대기' }]; stale = {};
  r = sc.reloadBlockAsk(t0 + 63 * 60000); chk('② 표시만 남고 반영 코드 그대로 = 안 물음', r === null && asks.length === 3);
  props = [{ id: 'P5', status: 'pending', title: '다른 대기', waitNote: '앞 차례 대기: X' }]; stale = { P5: SF };
  r = sc.reloadBlockAsk(t0 + 64 * 60000); chk('② 다른 사유 대기 = 안 물음', r === null && asks.length === 3);
  fs.writeFileSync(hj, JSON.stringify({ orch: { agentEnabled: false, reloadBlockRemindMin: 0 } })); props = [{ id: 'P1', status: 'pending', title: 'x', waitNote: '창 다시 로드 대기' }]; stale = { P1: SF };
  sc.reloadBlockAsk(t0 + 65 * 60000); const n0 = asks.length; sc.reloadBlockAsk(t0 + 500 * 60000);
  chk('② reloadBlockAsk 간격 0 = 같은 막힘은 다시 묻지 않음', asks.length === n0, `${n0} → ${asks.length}`);
  chk('② 기록 파일 reload_block_ask.json', fs.existsSync(path.join(vibeDir, 'orch', 'selfcheck', 'reload_block_ask.json')));
  const src = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
  // 개선안 20261212000039_SELF(R484): 막힘, 반영 뒤 다시 로드 알림, 새 버전 안내가 askReload 하나(reload-ask 인스턴스 1개)로 감
  const fi = src.indexOf('function askReload('); const fe = fi < 0 ? -1 : src.indexOf('\n}', fi); const body = fe < 0 ? '' : src.slice(fi, fe + 2);
  chk('③ extension.js = 가운데 팝업(modal)으로 askReloadBlocked 연결', /askReloadBlocked: askReload\b/.test(src) && /reload-ask[\s\S]{0,300}modal: true/.test(body));
  chk('③ notifyReload, 새 버전 안내도 askReload', /notifyReload: askReload\b/.test(src) && /cmpVer\(newest, mine\) > 0\) askReload\(/.test(src));
  chk('③ 오른쪽 아래 Reload Window 알림 0건, reload-ask 인스턴스 1개', !src.includes("'Reload Window'") && src.split("require('./reload-ask')").length === 2);
  { // askReload 본문을 가짜 vscode 로 실행: 떠 있는 동안 두 번째 요청은 팝업을 겹치지 않고, 지금 다시 로드 = reloadWindow 1회
    const shows = []; const cmds = []; let rel = null;
    const vs = { window: { showWarningMessage: (t, o, ...b) => { shows.push({ t, o, b }); return new Promise(r => { rel = r; }); } }, commands: { executeCommand: c => cmds.push(c) } };
    const req = n => (n === './orch-events' ? { on: () => () => { }, emit: () => { } } : require(path.join(dir, n)));
    const fn = body ? new Function('vscode', 'require', 'workbench', 'log', `let reloadAsk = null;\n${body}\nreturn askReload;`)(vs, req, { _liveChains: new Map() }, () => { }) : () => { };
    fn('반영한 VM 코드 1개 파일', ['workbench.js']); fn('새 버전 설치', []);
    chk('③ 요청 2번 = 모달 1개', shows.length === 1 && shows[0].o.modal === true && shows[0].b[0] === RA.NOW, shows.length);
    if (rel) rel(RA.NOW); await new Promise(r => setTimeout(r, 20));
    chk('③ 지금 다시 로드 = reloadWindow 1회', cmds.join() === 'workbench.action.reloadWindow', cmds.join());
  }
  try { sc.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
