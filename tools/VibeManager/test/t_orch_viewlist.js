// VMO 개선안, 사건 목록 보기 계약(orch-viewlist.js, 개선안 20261202091416_SELF) 시험
//   보낼 행(pick)과 마지막 활동 시각(lastMsOf)을 화면(workbench.js → orchestra.js)과 감지기(orch-usercheck.js noteUi)가 같이 쓰는지 확인
//   표본: 20261201090516_SELF verify 의 재현 사례(12-01, 11-24, 11-20, 11-30)
//   사용: node test/t_orch_viewlist.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const vl = require(path.join(dir, 'orch-viewlist'));
const SRC = n => fs.readFileSync(path.join(dir, n), 'utf8');
const pad = (n, w) => String(n).padStart(w, '0'); const p2 = n => pad(n, 2);
const locT = ms => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
const now = Math.floor(Date.now() / 1000) * 1000; const M = 60000; const H = 3600000; const DAY = 86400000;

// 웹뷰 함수(orchestra.js 템플릿 안 브라우저 코드)를 소스에서 꺼내 실행
const orchLines = SRC('orchestra.js').split(/\r?\n/); const line = re => orchLines.find(l => re.test(l)) || '';
const fTs = line(/^\s*function tsOf\(/); const fInc = line(/^\s*function incLast\(/); const fPr = line(/^\s*function prLast\(/);
chk('orchestra.js 에 tsOf, incLast, prLast 줄 있음', !!fTs && !!fInc && !!fPr);
let web = null; try { web = new Function(`${fTs}\n${fInc}\n${fPr}\nreturn { incLast, prLast };`)(); } catch (e) { chk('웹뷰 함수 실행', false, e.message); }
chk('orchestra.js incLast, prLast 가 viewMs 를 먼저 씀', /x\.viewMs/.test(fInc) && /x\.viewMs/.test(fPr));

// 호스트가 보내는 행(workbench.js postProposals, postIncidents 와 같은 순서: pick → viewMs). 사건은 actions 끝 4건만 보냄
const sendProp = rows => vl.pick('prop', rows, 100).map(x => Object.assign({}, x, { viewMs: vl.lastMsOf('prop', x) }));
const sendInc = rows => vl.pick('inc', rows, 150).map(x => ({ viewMs: vl.lastMsOf('inc', x), id: x.id, at: x.at, lastAt: x.lastAt || '', ms: x.ms || 0, lastMs: x.lastMs || 0, status: x.status, actions: (x.actions || []).slice(-4) }));
// 종전 자르기(이름 역순 100건, 150건, 400건)
const byNameDesc = rows => rows.slice().sort((a, b) => (a.id < b.id ? 1 : a.id > b.id ? -1 : 0));
const oldProp = rows => byNameDesc(rows).slice(0, 100); const oldInc = rows => byNameDesc(rows).slice(0, 150);
const newest = (rows, f) => rows.reduce((m, x) => Math.max(m, f(x)), 0);

// 감지기(orch-usercheck.js noteUi)를 임시 폴더에서 실행
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'viewlist-')); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'vm');
for (const d of [path.join(vibeDir, 'orch'), path.join(root, 'tools', 'Harness'), vmd]) fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
fs.copyFileSync(path.join(dir, 'user_checks.json'), path.join(vmd, 'user_checks.json'));
let INC = [], PROP = [];
const mods = {
  'orch-watch': { list: lim => byNameDesc(INC).slice(0, lim || 200), listAll: () => byNameDesc(INC) },
  'orch-improve': { list: () => byNameDesc(PROP), listAll: () => byNameDesc(PROP), meta: () => ({ enabled: true, lastMs: now }) },
  'orch-state': { snapshot: () => ({ chains: [] }) },
};
const uc = require(path.join(dir, 'orch-usercheck'));
uc.init({ paths: () => ({ root, vibeDir }), vmDir: vmd, mods, events: () => [], sessionDirs: [] });
const uiF = path.join(vibeDir, 'orch', 'usercheck', 'ui.json'); const ui = () => JSON.parse(fs.readFileSync(uiF, 'utf8'));
const note = (tab, rows, lastOf) => { try { fs.rmSync(uiF, { force: true }); } catch { /* 없음 */ } return uc.noteUi({ tab, received: rows.length, newestMs: newest(rows, lastOf) }) || {}; };

// 개선안 표본: id = 등록 시각 차례(이름 순 = 등록 순), 전부 applied, ms = 등록 시각
const mkProps = n => Array.from({ length: n }, (_, i) => { const ms = now - 10 * DAY + i * 15 * M; return { id: `2026${pad(i, 10)}_SELF`, ms, at: locT(ms), status: 'applied', history: [{ at: locT(ms + M), by: 'vmo', what: '반영' }] }; });

// ① 12-01 재현: 840건, 이름 역순 175번째가 pending 이고 이력 08:59:24(지금 기준 5분 전)가 전체 최신
{
  PROP = mkProps(840); const tgt = byNameDesc(PROP)[174]; tgt.status = 'pending'; tgt.history = [{ at: locT(now - 5 * M), by: 'vmo', what: '반영 실패 뒤 대기' }];
  const want = now - 5 * M; chk('① 표본: 175번째 pending 이력이 전체 최신', vl.lastMsOf('prop', tgt) === want && newest(PROP, x => vl.lastMsOf('prop', x)) === want);
  const sent = sendProp(PROP);
  chk('① pick 첫 행 = 이름 역순 175번째 pending', sent[0] && sent[0].id === tgt.id, sent[0] && sent[0].id);
  chk('① 보낸 건수 = 끝나지 않은 1건 + 나머지 100건', sent.length === 101, String(sent.length));
  const r = note('prop', sent, web.prLast); chk('① noteUi gapMs 0', r.gapMs === 0, JSON.stringify(r));
  chk('① ui.json miss 기록 없음', (ui().miss || []).length === 0);
  // ⑦ 종전 자르기(이름 역순 100건)면 175번째가 빠져 10분 넘게 어긋남 → 감지 유지
  const old = oldProp(PROP); chk('⑦ 종전 자르기 100건에 175번째 없음', !old.some(x => x.id === tgt.id));
  const r7 = note('prop', old, web.prLast); chk('⑦ 종전 자르기 = noteUi gapMs > 600000', r7.gapMs > 600000, JSON.stringify(r7));
  const m = (ui().miss || [])[0] || {}; chk('⑦ ui.json miss 에 received < total, srcId 기록', m.received < m.total && m.srcId === tgt.id && m.gapMs > 600000, JSON.stringify(m));
}
// ② 11-24 재현: 269건 중 끝난 안(이름 역순 150번째 applied)의 활동이 전체 최신
{
  PROP = mkProps(269); const tgt = byNameDesc(PROP)[149]; tgt.history.push({ at: locT(now - 2 * M), by: 'vmo', what: '효력 확인' });
  const sent = sendProp(PROP);
  chk('② 끝난 안의 최신 활동 = 보낸 행에 포함(첫 행)', sent[0] && sent[0].id === tgt.id && sent.length === 100, `${sent[0] && sent[0].id} ${sent.length}`);
  chk('② 종전 자르기에는 없음', !oldProp(PROP).some(x => x.id === tgt.id));
  const r = note('prop', sent, web.prLast); chk('② noteUi gapMs 0', r.gapMs === 0, JSON.stringify(r));
}
// 20261201090516_SELF verify ③ 11-25 재현(280건 중 107번째), ④ 11-27 재현(422건 중 321번째): 끝난 안의 활동이 전체 최신 → 포함
for (const [n, k, tag] of [[280, 106, '③ 11-25 280건 중 107번째'], [422, 320, '④ 11-27 422건 중 321번째']]) {
  const rows = mkProps(n); const tgt = byNameDesc(rows)[k]; tgt.history.push({ at: locT(now - 3 * M), by: 'vmo', what: '효력 확인' });
  const sent = sendProp(rows);
  chk(`${tag} 포함`, sent.some(x => x.id === tgt.id) && sent.length === 100 && !oldProp(rows).some(x => x.id === tgt.id), String(sent.length));
}
// verify ⑤ pending 152건 중 67건이 이름 역순 100번째 밖 → 152건 전부, ⑥ 끝난 안만 300건 → 100건
{
  const rows = mkProps(400); const desc = byNameDesc(rows); for (const x of desc.slice(15, 100).concat(desc.slice(100, 167))) x.status = 'pending';
  const pend = rows.filter(x => x.status === 'pending'); const outside = pend.filter(x => !oldProp(rows).includes(x));
  chk('⑤ 표본: pending 152건, 100번째 밖 67건', pend.length === 152 && outside.length === 67, `${pend.length} ${outside.length}`);
  const sent = sendProp(rows); chk('⑤ 보낸 행의 pending 152건', sent.filter(x => x.status === 'pending').length === 152 && sent.length === 252, String(sent.length));
  chk('⑥ 끝난 안만 300건 → 100건', sendProp(mkProps(300)).length === 100);
}
// ⑥ 개선안: 같은 표본에서 웹뷰 prLast(viewMs) = 호스트 lastMsOf
{
  const sent = sendProp(PROP); const byId = new Map(PROP.map(x => [x.id, x]));
  chk('⑥ 개선안 전 행 웹뷰 prLast = 호스트 lastMsOf', sent.length > 0 && sent.every(x => x.viewMs > 0 && web.prLast(x) === vl.lastMsOf('prop', byId.get(x.id))));
  const noMs = { id: 'X', at: locT(now - H), status: 'pending', history: [] };
  chk('⑥ ms 없는 개선안: lastMsOf = at, 웹뷰 종전 계산과 같음', vl.lastMsOf('prop', noMs) === now - H && web.prLast(noMs) === now - H);
}

// 사건 표본: id = 발생 시각 차례, 전부 resolved
const mkIncs = n => Array.from({ length: n }, (_, i) => { const ms = now - 12 * DAY + i * 20 * M; return { id: `2026${pad(i, 10)}_R5_SCP0005`, ms, lastMs: ms, at: locT(ms), status: 'resolved', actions: [{ at: locT(ms + M), by: 'vmo', what: '조치' }] }; });

// ③ 11-20 재현: 사건에 ms 없음, actions 없음, at 만 있음 → 화면 시각 = 감지기 시각
{
  INC = mkIncs(10); const tgt = { id: '2026z_R6_ALL', at: locT(now - 3 * M), status: 'open', actions: [] }; INC.push(tgt);
  const sent = sendInc(INC); const row = sent.find(x => x.id === tgt.id);
  chk('③ at 만 있는 사건 lastMsOf = at', vl.lastMsOf('inc', tgt) === now - 3 * M, String(vl.lastMsOf('inc', tgt)));
  chk('③ 웹뷰 incLast = 호스트 lastMsOf', !!row && web.incLast(row) === now - 3 * M);
  const r = note('inc', sent, web.incLast); chk('③ 화면 시각 = 감지기 시각(noteUi gapMs 0)', r.gapMs === 0, JSON.stringify(r));
  chk('③ lastAt 만 있는 사건도 같은 값', vl.lastMsOf('inc', { id: 'Y', lastAt: locT(now - 7 * M) }) === now - 7 * M);
}
// ④ 11-30 재현: 사건 400건 중 이름 순 200번째가 open(이름 역순 201번째 = 종전 150건 밖)
{
  INC = mkIncs(400); const tgt = INC[199]; tgt.status = 'open';
  const sent = sendInc(INC);
  chk('④ 이름 순 200번째 open 사건 포함', sent.some(x => x.id === tgt.id) && sent.length === 151, String(sent.length));
  chk('④ 종전 자르기 150건에는 없음', !oldInc(INC).some(x => x.id === tgt.id));
  for (const st of ['acting', 'need-user']) { tgt.status = st; chk(`④ ${st} 사건도 포함`, sendInc(INC).some(x => x.id === tgt.id)); }
  tgt.status = 'resolved'; chk('④ 끝난 상태로 바뀌면 건수 제한 적용(150건)', sendInc(INC).length === 150);
}
// ⑤ 이름 역순 401번째 사건의 actions 가 전체 최신 → 감지기 원본 최신이 그 사건
{
  INC = mkIncs(450); const tgt = byNameDesc(INC)[400]; tgt.actions.push({ at: locT(now - 4 * M), by: 'vmo', what: '다시 조치' });
  chk('⑤ 표본: list(400) 에는 그 사건 없음', !mods['orch-watch'].list(400).some(x => x.id === tgt.id) && mods['orch-watch'].listAll().some(x => x.id === tgt.id));
  const old = oldInc(INC); const r0 = note('inc', old, web.incLast);
  const m = (ui().miss || [])[0] || {}; chk('⑤ 감지기 원본 최신 = 401번째 사건(원본 450건)', m.srcId === tgt.id && m.total === 450 && r0.gapMs > 600000, JSON.stringify(m));
  const sent = sendInc(INC); chk('⑤ 보낸 행 첫 행 = 그 사건', sent[0] && sent[0].id === tgt.id);
  const r = note('inc', sent, web.incLast); chk('⑤ noteUi gapMs 0', r.gapMs === 0, JSON.stringify(r));
  // ⑥ 사건: 보낸 행은 actions 끝 4건만 실어도 viewMs 로 같은 값
  tgt.actions = [{ at: locT(now - 1 * M), by: 'vmo', what: '최신 조치' }].concat(Array.from({ length: 5 }, (_, i) => ({ at: locT(now - 9 * H + i * M), by: 'vmo', what: '옛 조치' })));
  const sent6 = sendInc(INC); const byId = new Map(INC.map(x => [x.id, x])); const row = sent6.find(x => x.id === tgt.id);
  chk('⑥ 사건 전 행 웹뷰 incLast = 호스트 lastMsOf', sent6.every(x => x.viewMs > 0 && web.incLast(x) === vl.lastMsOf('inc', byId.get(x.id))));
  chk('⑥ actions 끝 4건 밖 조치가 최신이어도 viewMs 로 일치', !!row && row.actions.length === 4 && web.incLast(row) === now - 1 * M && web.incLast(Object.assign({}, row, { viewMs: 0 })) < now - 1 * M);
}

// 실제 모듈 listAll: 이름 자르기 없음, 종전 list 는 그대로
{
  const p = { root, vibeDir }; const incDir = path.join(vibeDir, 'orch', 'incidents'); const propDir = path.join(vibeDir, 'orch', 'proposals');
  fs.mkdirSync(incDir, { recursive: true }); fs.mkdirSync(propDir, { recursive: true });
  for (let i = 0; i < 405; i++) fs.writeFileSync(path.join(incDir, `20261101_${pad(i, 6)}_R5_X.json`), JSON.stringify({ id: `20261101_${pad(i, 6)}_R5_X`, ms: now - i * M, status: 'resolved' }));
  for (let i = 0; i < 120; i++) fs.writeFileSync(path.join(propDir, `202611010${pad(i, 5)}_SELF.json`), JSON.stringify({ id: `202611010${pad(i, 5)}_SELF`, ms: now - i * M, status: 'applied' }));
  const wsrc = SRC('orch-watch.js'); const isrc = SRC('orch-improve.js');
  chk('orch-watch.js, orch-improve.js 에 listAll 정의와 내보내기', /function listAll\(/.test(wsrc) && /\blist, listAll, get\b/.test(wsrc) && /function listAll\(/.test(isrc) && /\blist, listAll, get\b/.test(isrc));
  // 감시기 init 은 타이머와 서버 감시를 띄우므로 부르지 않고, 목록 함수만 임시 폴더에 맞춰 실행
  const cut = (src, name) => { const ls = src.split(/\r?\n/); const i = ls.findIndex(l => new RegExp(`^function ${name}\\(`).test(l)); let j = i; while (j < ls.length && !/^}/.test(ls[j]) && !(j === i && /}\s*$/.test(ls[i]) && !/{\s*$/.test(ls[i]))) j++; return ls.slice(i, j + 1).join('\n'); };
  const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
  let wl = null; try { wl = new Function('fs', 'path', 'readJson', 'incDir', `${cut(wsrc, 'list')}\n${cut(wsrc, 'listAll')}\nreturn { list, listAll };`)(fs, path, readJson, incDir); } catch (e) { chk('orch-watch list, listAll 실행', false, e.message); }
  if (wl) chk('orch-watch listAll = 405건 전부, list(400) = 400건, list() = 200건', wl.listAll().length === 405 && wl.list(400).length === 400 && wl.list().length === 200, `${wl.listAll().length} ${wl.list(400).length} ${wl.list().length}`);
  let il = null; try { il = new Function('fs', 'path', 'readJson', 'propDir', `${cut(isrc, 'list')}\n${cut(isrc, 'listAll')}\nreturn { list, listAll };`)(fs, path, readJson, () => propDir); } catch (e) { chk('orch-improve list, listAll 실행', false, e.message); }
  if (il) chk('orch-improve listAll = 120건 전부, list() 와 같은 건수', il.listAll().length === 120 && il.list().length === 120, `${il.listAll().length}`);
}

// 정적: 종전 자르기 문구가 남지 않았고 화면, 감지기가 계약 모듈을 씀
{
  const wb = SRC('workbench.js'); const us = SRC('orch-usercheck.js'); const or = SRC('orchestra.js');
  const cnt = (s, lit) => s.split(lit).length - 1;
  chk("workbench.js 'orchImprove.list().slice(0, 100)' 0곳", cnt(wb, 'orchImprove.list().slice(0, 100)') === 0);
  chk("workbench.js 'orchWatch.list(150)' 0곳", cnt(wb, 'orchWatch.list(150)') === 0);
  chk("orch-usercheck.js 'w.list(400)' 0곳", cnt(us, 'w.list(400)') === 0);
  chk('workbench.js viewMs 2곳 이상, orchestra.js viewMs 2곳 이상', cnt(wb, 'viewMs') >= 2 && cnt(or, 'viewMs') >= 2, `${cnt(wb, 'viewMs')} ${cnt(or, 'viewMs')}`);
  const lp = wb.split(/\r?\n/).find(l => /wb\.postProposals\s*=/.test(l)) || ''; const li = wb.split(/\r?\n/).find(l => /wb\.postIncidents\s*=/.test(l)) || '';
  chk('postProposals = pick(prop, listAll) + viewMs lastMsOf', /pick\('prop', orchImprove\.listAll\(\), 100\)/.test(lp) && /viewMs: vl\.lastMsOf\('prop', x\)/.test(lp));
  chk('postIncidents = pick(inc, listAll) + viewMs lastMsOf', /pick\('inc', orchWatch\.listAll\(\), 150\)/.test(li) && /viewMs: require\('\.\/orch-viewlist'\)\.lastMsOf\('inc', x\)/.test(li));
  chk('postProposals autoSkip 읽기 = map 밖 1곳', cnt(lp, 'scq.status().autoSkip') === 1 && lp.indexOf('scq.status().autoSkip') < lp.indexOf('.map(x =>'));
  { // 2026-12-14 VM 창 멈춤: 저장 245건이 잇달아 와도 개선안 목록은 1번만 다시 그림, 창을 닫으면 예약도 지움
    const src = wb.split(/\r?\n/).find(l => /const unP = \(\) =>/.test(l)) || ''; let fn = null, off = 0, posts = 0; const q = []; const st = (g, ms) => { q.push({ g, ms, on: true }); return q.length; }; const ct = i => { if (i) q[i - 1].on = false; };
    const unP = new Function('orchImprove', 'wb', 'setTimeout', 'clearTimeout', `${src}\nreturn unP;`)({ on: g => { fn = g; return () => { off++; }; } }, { postProposals: () => { posts++; } }, st, ct);
    for (let i = 0; i < 245; i++) fn(); const now = posts; const n1 = q.length; q.filter(z => z.on).forEach(z => { z.on = false; z.g(); });
    chk('저장 245건 = 목록 갱신 1번(1초 뒤)', now === 0 && n1 === 1 && q[0].ms === 1000 && posts === 1, [now, n1, posts]);
    fn(); const n2 = q.length; unP(); chk('다음 저장은 다시 예약, 창을 닫으면 예약과 구독 해제', n2 === 2 && !q[1].on && off === 1, [n2, off]); }
  const fMore = line(/^\s*function moreLine\(/); let more = null; try { more = new Function('KO', `${fMore}\nreturn moreLine;`)(true); } catch (e) { chk('moreLine 실행', false, e.message); }
  chk('orchestra.js 200건 넘으면 그 밖 N건 1줄', !!more && more(250, 200).indexOf('그 밖 50건, 검색으로 보임') >= 0 && more(200, 200) === '' && cnt(or, 'h+=moreLine(rows.length,200)') === 2);
  chk('noteUi 원본 시각 = orch-viewlist lastMsOf', /viewlist\.lastMsOf\('prop', p\)/.test(us) && /viewlist\.lastMsOf\('inc', i\)/.test(us) && /w\.listAll \? w\.listAll\(\)/.test(us));
}
// 경계: 빈 값, 숫자 at, n 0
chk('lastMsOf 빈 값 = 0', vl.lastMsOf('prop', null) === 0 && vl.lastMsOf('inc', {}) === 0 && vl.lastMsOf('prop', { at: '글자' }) === 0);
// 개선안 20261210165322_INC: 날짜만 있는 시각 = 로컬 자정(종전 UTC 자정 = 09:00)
{ const d = { history: [{ at: '2026-12-10' }] }; const want = new Date(2026, 11, 10).getTime(); chk('날짜만 있는 시각 = 로컬 자정(화면, 감지기 같은 값)', vl.lastMsOf('prop', d) === want && !!web && web.prLast(d) === want, `${vl.lastMsOf('prop', d)} ${web && web.prLast(d)} ${want}`); }
chk('pick n 0 = 끝나지 않은 행만', vl.pick('prop', [{ id: 'a', status: 'applied', ms: 2 }, { id: 'b', status: 'apply-failed', ms: 1 }, null], 0).map(x => x.id).join() === 'b');
chk('pick 결과 = 마지막 활동 시각 내림차순', vl.pick('inc', [{ id: 'a', status: 'closed', ms: 1 }, { id: 'b', status: 'open', ms: 2 }, { id: 'c', status: 'resolved', ms: 3 }], 5).map(x => x.id).join() === 'c,b,a');

try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
