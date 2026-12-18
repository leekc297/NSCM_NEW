// orch-selfcheck.js S7 확장 멈춤 합계(개선안 20261215030341_SELF)
//   임시 host_block.jsonl 표본 7가지로 실패, 경고, 항목 없음, 겹침 1번, 절전 빼기, 파일 없음을 본다
//   사용: node test/t_selfcheck_hostblock.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const sc = require(path.join(dir, 'orch-selfcheck'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hblk-'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NOW = Date.parse('2026-12-16T12:00:00+09:00');
const iso = ms => new Date(ms).toISOString();
const line = (a, sec, o) => JSON.stringify(Object.assign({ at: iso(a), from: iso(a), to: iso(a + sec * 1000), ms: sec * 1000, tasks: [{ name: '화면 전송 개선안', ms: 100 }], profiles: [], pid: 1, proc: 'ext' }, o || {}));
const write = (name, rows) => { const f = path.join(tmp, name); fs.writeFileSync(f, rows.join('\n') + '\n'); return f; };
const spread = (k, sec) => Array.from({ length: k }, (_, i) => line(NOW - 3600000 + i * Math.floor(3600000 / k) + 1000, sec));

// ① 3초 200건
{ const r = sc._hostBlockScan(write('a.jsonl', spread(200, 3)), { now: NOW });
  chk('① 3초 200건 = 실패 1건, key S7|hostBlock', r && r.item && r.item.level === 'fail' && r.item.key === 'S7|hostBlock' && r.info.n === 200, r && JSON.stringify(r.info && { n: r.info.n, pct: r.info.pct })); }
// ② 3초 70건 = 5.8%
{ const r = sc._hostBlockScan(write('b.jsonl', spread(70, 3)), { now: NOW });
  chk('② 3초 70건 = 경고 1건', r && r.item && r.item.level === 'warn' && r.info.pct === 5.8, r && r.info && r.info.pct); }
// ③ 3초 10건
{ const r = sc._hostBlockScan(write('c.jsonl', spread(10, 3)), { now: NOW });
  chk('③ 3초 10건 = 항목 없음', r && !r.item && r.info.n === 10); }
// ④ 오래된 줄, proc 이 ext 가 아닌 줄
{ const rows = spread(10, 3).concat([line(NOW - 2 * 3600000, 600), line(NOW - 1800000, 600, { proc: 'engine' }), line(NOW - 1700000, 600, { proc: undefined })]);
  const r = sc._hostBlockScan(write('d.jsonl', rows), { now: NOW });
  chk('④ 60분보다 오래된 줄, ext 아닌 줄 = 세지 않음', r && r.info.n === 10 && r.info.sec === 30 && !r.item, r && JSON.stringify({ n: r.info.n, sec: r.info.sec })); }
// ⑤ 겹친 줄 2개
{ const a = NOW - 600000; const r = sc._hostBlockScan(write('e.jsonl', [line(a, 10), line(a + 5000, 10, { tasks: [] })]), { now: NOW });
  chk('⑤ 겹친 줄 2개 = 1번만 셈', r && r.info.n === 1 && r.info.sec === 15, r && JSON.stringify({ n: r.info.n, sec: r.info.sec })); }
// ⑥ 절전 구간과 겹친 멈춤
{ const rows = spread(200, 3); const r0 = sc._hostBlockScan(write('f.jsonl', rows), { now: NOW });
  const r = sc._hostBlockScan(path.join(tmp, 'f.jsonl'), { now: NOW, sleeps: [{ from: NOW - 3600000, to: NOW - 1800000 }] });
  chk('⑥ 절전 구간과 겹친 멈춤 = 뺌', r && r0 && r.info.n === 100 && r.info.sec === 300 && r0.info.sec === 600, r && JSON.stringify({ n: r.info.n, sec: r.info.sec })); }
// ⑦ 파일 없음
{ let r, err = null; try { r = sc._hostBlockScan(path.join(tmp, 'none.jsonl'), { now: NOW }); } catch (e) { err = e; }
  chk('⑦ 파일 없음 = 항목 없음, 오류 없음', !err && r === null); }
// 분모 = 확장 시작 뒤 시간(10분 전 시작, 3초 10건 = 30초/600초 = 5%)
{ const rows = Array.from({ length: 10 }, (_, i) => line(NOW - 500000 + i * 40000, 3)); const r = sc._hostBlockScan(write('g.jsonl', rows), { now: NOW, startMs: NOW - 600000 });
  chk('시작 뒤 시간 분모 = 경고', r && r.info.spanMin === 10 && r.info.pct === 5 && r.item && r.item.level === 'warn', r && JSON.stringify(r.info && { span: r.info.spanMin, pct: r.info.pct })); }
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
console.log(ok ? 'OK' : 'NG'); process.exit(ok ? 0 : 1);
