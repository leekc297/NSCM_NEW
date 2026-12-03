// 개선안 20261202051535_SELF: 추가 항목(followups)의 dupOf = 끝나지 않은 기존 안에 근거를 더하고 새로 등록하지 않음(orch-batch.js takeFollowups, note). 임시 폴더, 가짜 개선안 저장소
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const B = require(path.join(dir, 'orch-batch'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fudup-')); const vibeDir = path.join(root, '.vibe');
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true }); fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false } }));
B.init({ paths: () => ({ root, vibeDir }) });
// 12-02 대조에서 찾은 같은 원인 4쌍(기존 안 → 뒤 안)
const PAIRS = [
  ['20261201095103_SELF', '20261201193936_SELF', 'orch-improve.js noteSkipped 의 nextMs 보완', ['tools/VibeManager/orch-improve.js', 'tools/VibeManager/test/t_orch_improve.js']],
  ['20261201082649_SELF', '20261201125314_SELF', 'orch-checkerscan.js 의 S16 K1~K6 서명 비교 보완', ['tools/VibeManager/orch-checkerscan.js']],
  ['20261201154537_SELF', '20261201172546_SELF', "ui_design.py asis_id_of 101행 '신규' 처리", ['tools/Docs/ui_design.py']],
  ['20261201073424_SELF', '20261201163043_SELF_2', 'playwright.config.ts results.json 쓰기 재시도', ['nscm-fe/playwright.config.ts']]
];
const mkImp = db => { const adds = []; return { adds, add: (o, s) => { adds.push([o, s]); const id = `NEW${adds.length}`; db[id] = Object.assign({ id, status: 'pending', history: [] }, o); return { id }; }, get: id => db[id] ? JSON.parse(JSON.stringify(db[id])) : null, save: p => { db[p.id] = p; return p; } }; };
const fu = (title, targets, dupOf) => Object.assign({ title, evidence: `근거 ${title}`, targets, before_after: 'a → b', verify: '', rollback: '', impact: 'fix' }, dupOf ? { dupOf } : {});
(async () => {
  // v2: 4쌍 = 등록 0건, 기존 안 history 1줄, 원래 안 history 1줄
  const db = {}; for (const [a, , t, ts] of PAIRS) db[a] = { id: a, status: 'pending', title: t, targets: ts, history: [] };
  const imp = mkImp(db); const cur = { id: 'CUR1' };
  const r = B.takeFollowups({ followups: PAIRS.map(([a, b, t, ts]) => fu(`${t} (${b})`, ts.filter(x => !/test\//.test(x)), a)) }, cur, imp);
  chk('4쌍 dupOf = 등록 0건', r.length === 0 && imp.adds.length === 0, imp.adds.map(x => x[0].title));
  chk('기존 안마다 history 1줄, 원래 안 id 와 근거', PAIRS.every(([a, b]) => db[a].history.length === 1 && db[a].history[0].what.includes('CUR1') && db[a].history[0].what.includes(b)), PAIRS.map(([a]) => db[a].history));
  chk('원래 안 history = 기존 안에 더한 추가 항목 4건', (cur.history || []).length === 1 && cur.history[0].what === `기존 안에 더한 추가 항목 4건: ${PAIRS.map(p => p[0]).join(', ')}`, cur.history);
  // v3: dupOf 가 없는 id, 끝난 안, 대상이 겹치지 않는 안 = 종전대로 1건 등록
  for (const st of ['applied', 'rejected', 'superseded']) {
    const d2 = { OLD: { id: 'OLD', status: st, targets: ['tools/x.js'], history: [] } }; const i2 = mkImp(d2);
    const n = B.takeFollowups({ followups: [fu('끝난 안과 같은 것', ['tools/x.js'], 'OLD')] }, { id: 'C' }, i2);
    chk(`끝난 안(${st}) = 1건 등록, 기존 안 history 그대로`, n.length === 1 && i2.adds.length === 1 && d2.OLD.history.length === 0, [n, d2.OLD]);
  }
  const d3 = { OLD: { id: 'OLD', status: 'pending', targets: ['tools/x.js', 'tools/VibeManager/test/t_x.js'], history: [] } }; const i3 = mkImp(d3);
  const n3 = B.takeFollowups({ followups: [fu('없는 id', ['tools/x.js'], 'NOPE'), fu('시험 파일만 겹침', ['tools/y.js', 'tools/VibeManager/test/t_x.js'], 'OLD'), fu('대상 안 겹침', ['tools/z.js'], 'OLD')] }, { id: 'C' }, i3);
  chk('없는 id, 시험 파일만 겹침, 대상 안 겹침 = 3건 등록', n3.length === 3 && d3.OLD.history.length === 0, [n3, d3.OLD.history]);
  const d4 = { C: { id: 'C', status: 'applying', targets: ['tools/x.js'], history: [] } }; const i4 = mkImp(d4);
  chk('dupOf 가 지금 반영 중인 원래 안 자신 = 1건 등록', B.takeFollowups({ followups: [fu('자기 자신', ['tools/x.js'], 'C')] }, { id: 'C' }, i4).length === 1);
  const d5 = { OLD: { id: 'OLD', status: 'approved', targets: ['tools/x.js'], history: [] } };
  const i5 = { adds: [], add(o, s) { this.adds.push([o, s]); return { id: 'N' }; } };
  chk('get, save 가 없는 호출 = 종전대로 1건 등록', B.takeFollowups({ followups: [fu('get 없음', ['tools/x.js'], 'OLD')] }, { id: 'C' }, i5).length === 1);
  // v4: dupOf 없는 followups = 종전과 같은 호출(넘기는 값, 출처)
  const d6 = { OLD: { id: 'OLD', status: 'pending', targets: ['tools/x.js'], history: [] } }; const i6 = mkImp(d6); const f6 = fu('dupOf 없음', ['tools/x.js']);
  const n6 = B.takeFollowups({ followups: [f6] }, { id: 'P1' }, i6);
  chk('dupOf 없음 = 종전 호출(selfKey FU|P1, check FU, self)', n6.length === 1 && JSON.stringify(i6.adds[0]) === JSON.stringify([Object.assign({}, f6, { selfKey: 'FU|P1', check: 'FU' }), 'self']) && d6.OLD.history.length === 0, i6.adds);
  const d7 = { OLD: { id: 'OLD', status: 'apply-failed', targets: ['tools/x.js'], history: [] } }; const i7 = mkImp(d7); const c7 = { id: 'INC9' };
  const n7 = B.takeFollowups({ followups: [fu('사건 조치 같은 것', ['tools/x.js'], 'OLD'), fu('사건 새 것', ['tools/q.js'])] }, c7, i7, { incident: 'INC9' });
  chk('사건 조치 경로도 dupOf = 근거 더함, 나머지는 incident 출처 1건', n7.length === 1 && i7.adds[0][1] === 'incident' && d7.OLD.history.length === 1 && /사건 조치/.test(d7.OLD.history[0].what), [n7, i7.adds, d7.OLD.history]);
  // note(): 끝나지 않은 안 목록 파일과 dupOf 문장
  const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true });
  const put = (id, status, targets) => fs.writeFileSync(path.join(pd, `${id}.json`), JSON.stringify({ id, status, title: `제목 ${id}`, targets }));
  put('A1', 'pending', ['tools/a.js', 'tools/VibeManager/test/t_a.js']); put('A2', 'planned', ['tools/b.js']); put('A3', 'applied', ['tools/c.js']); put('A4', 'rejected', ['tools/d.js']); put('A5', 'apply-failed', ['tools/e.js']);
  const nt = B.note(); const of = path.join(vibeDir, 'orch', 'open_proposals.md'); const md = fs.existsSync(of) ? fs.readFileSync(of, 'utf8') : '';
  chk('목록 파일 = 끝나지 않은 안 3건, 끝난 안 없음, 시험 파일 대상 없음', /끝나지 않은 개선안 3건/.test(md) && /- A1 \| 제목 A1 \| 대상: tools\/a\.js\n/.test(md) && /- A2 /.test(md) && /- A5 /.test(md) && !/A3|A4|t_a\.js/.test(md), md);
  chk('요청 앞 문구에 목록 경로와 dupOf 규칙', nt.includes('.vibe/orch/open_proposals.md') && /dupOf/.test(nt) && /일부만 같으면 dupOf 를 쓰지 않는다/.test(nt) && /followups/.test(nt), nt);
  fs.rmSync(of, { force: true }); fs.mkdirSync(of); const nt2 = B.note();
  chk('목록 파일 쓰기 실패 = 종전 지시문(경로, dupOf 없음)', /followups/.test(nt2) && !/open_proposals|dupOf/.test(nt2), nt2);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
