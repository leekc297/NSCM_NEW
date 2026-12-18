// orch-selfcheck.js S6 미확인 추적 묶음 요약(개선안 20261126180321_VISION)
//   임시 이력 원장(종류 5가지 문장)으로 info.groups 건수, items 첫 줄 요약, 상태 변경 0건을 본다
//   사용: node test/t_s6_group.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const Module = require('module');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 's6grp-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const day = n => { const d = new Date(Date.now() - n * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// 창 로드 기록: 1일 전 항목 뒤(지금 1시간 전)
fs.writeFileSync(path.join(vibeDir, 'orch', 'activations.jsonl'), JSON.stringify({ ms: Date.now() - 3600000 }) + '\n');
const entries = [
  { id: 'c1', date: day(1), time: '09:00', title: '창 로드 뒤 확인', unverified: ['창 다시 로드 뒤 실화면 확인'] }, // loaded
  { id: 'c2', date: day(0), time: '23:59', title: '창 로드 대기', unverified: ['VS Code 화면 확인 필요'] }, // reload(로드 기록이 앞)
  { id: 'c3', date: day(10), time: '10:00', title: '실측', unverified: ['CheckList 실측 미실행'] }, // unrun · 7일 넘음
  { id: 'c4', date: day(9), time: '10:00', title: '승인', unverified: ['사용자 승인 대기'] }, // approval · 7일 넘음
  { id: 'c5', date: day(2), time: '10:00', title: '그 밖', unverified: ['설치 폴더 비교 남음'] }, // etc
];
const histF = path.join(dir, 'orch-history.js'); const fake = new Module(histF); fake.filename = histF; fake.loaded = true;
fake.exports = { stats: () => ({}), list: () => ({ items: entries }) }; require.cache[histF] = fake;
const p = { root, vibeDir, extDir: path.join(root, 'installed') };
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
(async () => {
  const unvF = path.join(vibeDir, 'orch', 'selfcheck', 'unverified.json'); const before = fs.existsSync(unvF) ? fs.readFileSync(unvF, 'utf8') : '';
  const res = await sc.run(['S6'], '시험'); const s6 = res.checks.S6;
  const g = s6.info.groups || {};
  // 개선안 20261215033538_SELF(R571): c1, c2 = 창 다시 로드 뒤 화면 확인만 남은 행 = 묶음 요약, 목록, count 에서 빠짐. info.open 은 5 그대로
  chk('groups = 화면 확인 행 뺀 뒤 종류별 건수', g.loaded === 0 && g.reload === 0 && g.unrun === 1 && g.approval === 1 && g.etc === 1, JSON.stringify(g));
  chk('7일 넘은 건수 2', g.over7 === 2, String(g.over7));
  chk('items 첫 줄 = 묶음 요약 3건 + 세지 않은 화면 확인 2건 문구', s6.items[0] && /^묶음 요약 3건/.test(s6.items[0].what) && /창 다시 로드 뒤 화면 확인 2건은 세지 않음\(R571\)/.test(s6.items[0].detail), JSON.stringify(s6.items[0]));
  chk('(가) 요약 뒤 열린 행 3줄, 화면 확인 2건 목록에 없음', s6.items.length === 4 && !s6.items.some(x => /창 다시 로드 뒤 실화면|VS Code 화면 확인 필요/.test(x.what + ' ' + x.detail)), JSON.stringify(s6.items.map(x => x.what)));
  chk('(가) count 3, info.screenOnly 2, info.open 5', s6.count === 3 && s6.info.screenOnly === 2 && s6.info.open === 5 && s6.info.total === 5 && s6.info.reloadOpen === 2, `${s6.count} ${s6.info.screenOnly} ${s6.info.open}`);
  const after = fs.existsSync(unvF) ? fs.readFileSync(unvF, 'utf8') : '';
  chk('(라) 상태 변경 0건(unverified.json 그대로)', before === after);
  // 순수 함수: 열린 행 0건, 판정 함수
  const z = sc._s6Group([]); chk('열린 항목 0건 문장', /열린 항목 0건/.test(z.line), z.line);
  chk('screenOnly 판정(실화면 참, 반영 뒤 확인 거짓, 화면 글 없는 다시 로드 거짓, reload 거짓 거짓)', sc._screenOnly({ reload: true, text: 'VS Code 실화면(창 다시 로드 필요).' }) === true && sc._screenOnly({ reload: true, text: '반영 뒤 확인 1건: 창 다시 로드 뒤 실화면 확인' }) === false && sc._screenOnly({ reload: true, text: '창 다시 로드 필요' }) === false && sc._screenOnly({ reload: false, text: '실화면' }) === false);
  // (나) 반영 뒤 확인 줄은 다시 로드 글이어도 셈
  entries.push({ id: 'c6', date: day(1), time: '09:00', title: '반영 뒤 확인', unverified: ['반영 뒤 확인 1건: 창 다시 로드 뒤 첫 점검에서 새 줄 0건'] });
  const b = (await sc.run(['S6'], '시험')).checks.S6;
  chk('(나) 반영 뒤 확인 줄은 count 와 목록에 남음', b.count === 4 && b.info.open === 6 && b.info.screenOnly === 2 && b.items.some(x => /반영 뒤 확인 1건: 창 다시 로드 뒤 첫 점검/.test(x.detail)), `${b.count} ${JSON.stringify(b.items.map(x => x.what))}`);
  // (다) 화면 확인 행만 열려 있으면 목록 0줄
  const keep = entries.splice(0, entries.length); entries.push(keep[0], keep[1]);
  const o = (await sc.run(['S6'], '시험')).checks.S6;
  chk('(다) 화면 확인 행만 열림 = 목록 0줄, count 0, info.open 2', o.items.length === 0 && o.count === 0 && o.info.open === 2 && o.info.screenOnly === 2, `${o.items.length} ${o.count} ${o.info.open}`);
  entries.splice(0, entries.length, ...keep);
  // 개선안 20261129210411_VISION: 같은 문구 1줄, 다른 문구 유지, 순서, 총 건수 불변(표본 글 = 화면 확인이 아닌 다시 로드 글)
  for (let i = 1; i <= 7; i++) entries.push({ id: `d${i}`, date: day(0), time: '23:59', title: `로드 대기 절 ${i}`, unverified: [`창 다시 로드 필요${i === 1 ? '' : '.'}`] });
  entries.push({ id: 'e1', date: day(1), time: '09:00', title: '로드 뒤 같은 문구', unverified: ['창 다시 로드 필요.'] }); // 문구는 같고 창 로드 상태가 다름
  entries.push({ id: 'g1', date: day(0), time: '23:59', title: '재시작 대기', unverified: ['VM 재시작 뒤 로그 확인 필요'] }); // reload
  entries.push({ id: 'g2', date: day(1), time: '09:00', title: '재시작 뒤 확인', unverified: ['VM 재시작 뒤 설정 확인'] }); // loaded
  const s = (await sc.run(['S6'], '시험')).checks.S6; const rowsOf = s.items.slice(1);
  const gi = rowsOf.filter(x => /^창 로드 대기 7건: 창 다시 로드 필요/.test(x.what));
  chk('같은 문구 7건 = 1줄(절 제목 5개, 외 2건, 가장 오래된 날짜, 다음 행동)', gi.length === 1 && /로드 대기 절 1 \/ .*로드 대기 절 5 외 2건/.test(gi[0].detail) && gi[0].detail.includes(`가장 오래된 날짜 ${day(0)} · 다음 행동 창 다시 로드`), JSON.stringify(gi));
  chk('다른 문구, 다른 창 로드 상태는 따로(요약 뒤 8줄)', rowsOf.length === 8 && new Set(rowsOf.map(x => x.key)).size === 8 && rowsOf.some(x => x.what.includes('로드 뒤 같은 문구')), JSON.stringify(rowsOf.map(x => x.what)));
  const pos = re => rowsOf.findIndex(x => re.test(x.what + ' ' + x.detail));
  const od = [pos(/사용자 승인 대기/), pos(/CheckList 실측/), pos(/설치 폴더 비교/), pos(/VM 재시작 뒤 로그 확인 필요/), pos(/VM 재시작 뒤 설정 확인/)];
  chk('순서 = 승인 대기, 실측 미실행, 그 밖, 창 로드 대기, 화면 확인만 남음', od.every((x, i) => x >= 0 && (!i || x > od[i - 1])), JSON.stringify(od));
  chk('총 건수, 묶음별 건수 불변 · 요약에 다음 행동 8건', s.count === 14 && s.info.total === 16 && s.info.open === 16 && s.info.screenOnly === 2 && s.info.groups.reload === 8 && s.info.groups.loaded === 3 && /^다음 행동 = 창 다시 로드 1회\(창 로드 대기 8건/.test(s.items[0].detail), `${s.count} ${s.items[0].detail}`);
  for (let i = 1; i <= 70; i++) entries.push({ id: `f${i}`, date: day(3), time: '10:00', title: `그 밖 ${i}`, unverified: [`설치 폴더 비교 ${i} 남음`] });
  const c = (await sc.run(['S6'], '시험')).checks.S6; const li = c.items.findIndex(x => /^창 로드 대기 7건/.test(x.what)); const le = c.items.findIndex(x => /설치 폴더 비교 남음/.test(x.detail));
  chk('줄 수가 60을 넘어도 창 로드 대기 묶음이 목록에 남고 순서 유지, 건수 84', c.items.length === 60 && li > le && le > 0 && c.items.some(x => /화면 확인|로드 뒤/.test(x.what)) && c.count === 84, `${c.items.length} ${li} ${le} ${c.count}`);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
