// 개선안 20261218063628_SELF: S13 등 자가진단 항목이 해결(resolved, 조치자 무관), 닫힘(closed) 사건과 같은 표본이면 새 사건 없이 횟수만 올림
//   사용: node test/t_orch_selfcheck_samesample.js <VibeManager 폴더>
//   표본 = 2026-12-11~12-17 사건 쌍 5개(앞 사건 resolved by VMO 4, closed by 사용자 1, 뒤 항목 key, detail 같음) + detail 다른 U75 쌍 1 + 24시간 지난 표본 1
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'samesample-')); const vibeDir = path.join(root, '.vibe');
const mk = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); };
mk(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
fs.mkdirSync(path.join(root, 'tools', 'VibeManager'), { recursive: true });
const p = { root, vibeDir, extDir: path.join(root, 'installed') };
const watch = require(path.join(dir, 'orch-watch')); const sc = require(path.join(dir, 'orch-selfcheck'));
watch.init(p, {}); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const H = 3600000; const iso = ms => new Date(ms).toISOString();
const r12 = () => watch.list(400).filter(i => i.rule === 'R12').length;
const rf = path.join(vibeDir, 'orch', 'selfcheck', 'raised.json');
/** 앞 사건을 만들고 status, 마지막 조치자, 닫은 시각을 적음 */
const mkDone = (key, detail, status, by, closedAgoMs, ev) => {
  const x = watch.raise('R12', { screen: '', sig: `R12|${key}`, key: key.split('|')[0], title: key, detail, evidence: Object.assign({ check: key.split('|')[0], key, file: '', result: '' }, ev || {}) });
  watch.update(x.id, { status }, { by, what: status === 'closed' ? '사용자 지움' : '다시 점검한 결과 사라짐', grade: 'A' });
  const w = watch.get(x.id); w.actions[w.actions.length - 1].at = iso(Date.now() - closedAgoMs); fs.writeFileSync(path.join(vibeDir, 'orch', 'incidents', `${x.id}.json`), JSON.stringify(w)); // get 은 파일을 읽으므로 파일에 씀
  return x.id;
};
const res = (key, detail, extra) => ({ checks: { [key.split('|')[0]]: { items: [Object.assign({ level: 'fail', key, what: key, detail }, extra || {})] } } });
const clear = () => { for (const i of watch.list(400)) fs.rmSync(path.join(vibeDir, 'orch', 'incidents', `${i.id}.json`), { force: true }); fs.rmSync(rf, { force: true }); };
const run = (key, detail, extra) => { const n0 = r12(); const fr = sc._syncIncidents(res(key, detail, extra), [key.split('|')[0]], {}); return { fr, added: r12() - n0 }; };

// 사건 쌍 5개(근거 사건 폴더 20261216_234913_R12_ALL_3→20261217_064707_R12_ALL 등). 앞 사건과 뒤 항목의 key, detail 같음
const PAIRS = [
  ['VMO resolved 1(20261216_234913_R12_ALL_3)', 'S13|U70|a', 'resolved', 'VMO', 1.1 * H],
  ['VMO resolved 2(20261216_234914_R12_ALL_2)', 'S13|U71|b', 'resolved', 'VMO', 1.2 * H],
  ['VMO resolved 3(20261216_234916_R12_ALL_2)', 'S13|U72|c', 'resolved', 'VMO', 1.0 * H],
  ['VMO resolved 4(20261216_234916_R12_ALL_3)', 'S13|U73|d', 'resolved', 'VMO', 1.0 * H],
  ['사용자 closed(20261211_153724_R12_ALL_3)', 'S13|U74|e', 'closed', '사용자', 2.4 * H],
];
let zero = 0;
for (const [n, key, st, by, ago] of PAIRS) {
  const id = mkDone(key, `detail ${key}`, st, by, ago); const c0 = watch.get(id).count || 1;
  const r = run(key, `detail ${key}`); const w = watch.get(id);
  if (r.added === 0 && r.fr.length === 0) zero++;
  chk(`(쌍) ${n} + 같은 key, detail = 새 사건 0, 앞 사건 횟수 +1, 조치 줄`, r.added === 0 && r.fr.length === 0 && w.count === c0 + 1 && w.status === st && /같은 표본 다시 나옴/.test((w.actions.slice(-1)[0] || {}).what || ''), JSON.stringify([r, w.count, w.status]));
}
chk('(합) 사건 쌍 5개 = 새 사건 0건', zero === 5, String(zero));
clear();
// detail 다른 U75 쌍(20261217_105706_R12_ALL_2→20261217_175349_R12_ALL) = 새 사건 1건
{ mkDone('S13|U75|x', 'detail 앞', 'resolved', 'VMO', 5.2 * H); const r = run('S13|U75|x', 'detail 뒤');
  chk('(U75) detail 다름 = 새 사건 1건', r.added === 1 && r.fr.length === 1, JSON.stringify(r)); }
clear();
// 24시간 지난 표본 = 새 사건 1건
{ mkDone('S13|U76|y', 'detail 같음', 'resolved', 'VMO', 25 * H); const r = run('S13|U76|y', 'detail 같음');
  chk('(24시간) 닫은 뒤 25시간 지난 같은 표본 = 새 사건 1건', r.added === 1 && r.fr.length === 1, JSON.stringify(r)); }
clear();
// 표본 시각: 둘 다 있으면 항목 값 <= 사건 값이고 detail 같을 때만 건너뜀. 새 사건 evidence 에 sampleMs 저장
{ const t = Date.now(); mkDone('S13|U77|z', 'd', 'resolved', 'VMO', 1 * H, { sampleMs: t - 2 * H });
  let r = run('S13|U77|z', 'd', { lastMs: t - 2 * H }); chk('(표본 시각) 같은 lastMs, 같은 detail = 새 사건 0', r.added === 0, JSON.stringify(r));
  r = run('S13|U77|z', 'd', { lastMs: t - 1 * H }); const ni = r.fr[0] ? watch.get(r.fr[0]) : null;
  chk('(표본 시각) 새 lastMs = 새 사건 1, evidence.sampleMs 저장', r.added === 1 && ni && ni.evidence.sampleMs === t - 1 * H, JSON.stringify([r, ni && ni.evidence])); }
clear();
// 감지기 ms 만 있는 항목 = detail 같을 때만 건너뜀
{ const t = Date.now(); mkDone('S1|ms.js', 'd1', 'resolved', 'VMO', 1 * H, { sampleMs: t - 3 * H });
  const r = run('S1|ms.js', 'd2', { ms: t - 3 * H }); chk('(ms 만) 같은 ms, detail 다름 = 새 사건 1', r.added === 1, JSON.stringify(r)); }
clear();
// S1~S12 코드 점검 = 종전대로. VMO 가 resolved 로 닫은 뒤 같은 detail 로 다시 깨지면 새 사건 1건
{ mkDone('S1|good.js', 'same', 'resolved', 'VMO', 1 * H); const r = run('S1|good.js', 'same');
  chk('(S1) VMO resolved 뒤 같은 detail 다시 깨짐 = 새 사건 1건(종전 유지)', r.added === 1, JSON.stringify(r)); }
clear();
fs.rmSync(root, { recursive: true, force: true });
console.log(ok ? 'ALL OK' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
