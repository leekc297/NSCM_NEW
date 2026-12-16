// 2026-12-03 사용자 지시 "Extension Host 멈춤 해소 2~4번" 시험. 가짜 세션 기록과 임시 폴더만 씀(실제 .vibe 에 쓰지 않음), Claude 호출 없음
//   ① 세션 기록 스캔 worker 결과 = 같은 스레드 결과(pendingPrompts 목록, 순서, 고친 파일, 워크벤치 사본 거르기). 스냅샷 동기 호출도 같음
//   ② 직렬화 실패 감지기(promptSerialize) worker 결과 = 같은 스레드 결과
//   ③ 작업 이력 취합 worker = 같은 스레드와 같은 원천별 건수, 진행 event 가 메인 구독자에 옴
//   ④ S1 구문 검사 worker = 같은 스레드와 같은 항목
//   ⑤ worker 오류(없는 함수) = 거절, 다음 호출은 정상
//   ⑥ 메인 스레드 멈춤 기록(host-lag): 3.5초 동기 작업(타이머 지연은 직전 tick 뒤 1초부터 재므로 멈춤 길이보다 최대 1초 짧게 잡힘) = host_block.jsonl 1건, 작업 이름 포함
//   사용: node test/t_offthread.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'offthread-')); const vibeDir = path.join(root, '.vibe'); const sd = path.join(root, 'sessions');
fs.mkdirSync(sd, { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch', 'usercheck'), { recursive: true });
const vmT = path.join(root, 'tools', 'VibeManager'); fs.mkdirSync(vmT, { recursive: true });
fs.writeFileSync(path.join(vmT, 'user_checks.json'), JSON.stringify({ items: [{ id: 'U22', detector: 'promptSerialize', status: 'active', params: {} }] }));
fs.writeFileSync(path.join(vmT, 'workbench.js'), '1');
const p = { root, vibeDir, extDir: dir };
const now = Date.now(); const at = k => new Date(now - 3600000 + k * 60000).toISOString(); const loc = k => { const d = new Date(now - 3600000 + k * 60000); const t = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${t(d.getMonth() + 1)}-${t(d.getDate())}T${t(d.getHours())}:${t(d.getMinutes())}:${t(d.getSeconds())}+09:00`; };
const L1 = [
  { type: 'user', entrypoint: 'claude-vscode', timestamp: at(0), message: { role: 'user', content: 'VMA 입력창에 넣은 글이 안 보입니다. 고쳐주세요.' } },
  { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'a1', name: 'Edit', input: { file_path: 'c:\\X\\tools\\VibeManager\\workbench.js', old_string: 'a', new_string: 'b' } }] } },
  { type: 'user', entrypoint: 'claude-vscode', timestamp: at(2), message: { role: 'user', content: '[object Object],[object Object]' } },
  { type: 'user', entrypoint: 'sdk-cli', timestamp: at(5), message: { role: 'user', content: '[화면 ID 없음 · VMA] 규칙 — 참고 후: 워크벤치에서 보낸 지시입니다 확인' } },
];
const L2 = [{ type: 'user', entrypoint: 'sdk-cli', timestamp: at(5), message: { role: 'user', content: '[화면 ID 없음 · VMA] 규칙 — 참고 후: 워크벤치에서 보낸 지시입니다 확인' } }, { type: 'user', entrypoint: 'claude-vscode', timestamp: at(9), message: { role: 'user', content: '두 번째 세션 지시 글입니다' } }];
fs.writeFileSync(path.join(sd, 'aaaa1111.jsonl'), L1.map(x => JSON.stringify(x)).join('\n') + '\n');
fs.writeFileSync(path.join(sd, 'bbbb2222.jsonl'), L2.map(x => JSON.stringify(x)).join('\n') + '\n');
fs.writeFileSync(path.join(vibeDir, 'runs.log'), `${loc(5)}\tworkbench\tstart\t\tprompt: 워크벤치에서 보낸 지시입니다 확인\n`);
const key = q => `${q.ms}|${q.session}|${q.wb || ''}|${q.text}|${(q.edits || []).join(',')}`;
const same = (a, b) => a.length === b.length && a.every((q, i) => key(q) === key(b[i]));

(async () => {
  const ot = require(path.join(dir, 'offthread'));
  const uc = require(path.join(dir, 'orch-usercheck'));
  // ① 같은 스레드
  uc.init({ paths: () => p, sessionDirs: [sd], vmDir: vmT });
  const a = uc.pendingPrompts(0); const psA = uc.DETECTORS.promptSerialize({ id: 'U22', params: {} }, { now: Date.now() });
  chk('① 같은 스레드 프롬프트 4건(사람 3 + 워크벤치 1, 사본 1건 거름)', a.length === 4, JSON.stringify(a.map(x => x.text.slice(0, 12))));
  // ① worker
  ot.enable(true); uc.init({ paths: () => p, sessionDirs: [sd], vmDir: vmT, workerInTest: true });
  const b = await uc.pendingPromptsAsync(0);
  chk('① worker 프롬프트 = 같은 스레드(건수, 순서, 고친 파일, 워크벤치 키)', same(a, b), JSON.stringify(b.map(key)));
  chk('① 동기 호출 SNAP 없음 = 빈 목록(멈추지 않음)', uc.pendingPrompts(0).length === 0 || uc.snapState() !== null);
  const snap = await uc.refreshSnap(); const from = snap ? snap.from + 1 : 0;
  const c = uc.pendingPrompts(from); const a2 = a.filter(x => x.ms > from);
  chk('① SNAP 동기 호출 = 같은 스레드(같은 시작 시각)', !!snap && same(a2, c), `snap ${snap && snap.raw.length} · ${c.length}/${a2.length}`);
  // ② 직렬화 실패 감지기
  const psB = uc.DETECTORS.promptSerialize({ id: 'U22', params: {} }, { now: Date.now() });
  chk('② promptSerialize worker = 같은 스레드(1건)', psA.length === 1 && psB.length === 1 && psA[0].key === psB[0].key, `${psA.length}/${psB.length}`);
  const wb = uc.wbStat(Date.now() - 86400000, Date.now());
  chk('① wbStat SNAP 기준 판정(대기 아님)', !wb.wait, JSON.stringify(wb));
  ot.stop('usercheck');
  // ③ 작업 이력 취합
  const h = require(path.join(dir, 'orch-history'));
  const r1 = path.join(root, 'h1'); const r2 = path.join(root, 'h2'); for (const r of [r1, r2]) fs.mkdirSync(path.join(r, '.vibe'), { recursive: true });
  ot.enable(false); h.init({ paths: () => ({ root: r1, vibeDir: path.join(r1, '.vibe'), extDir: dir }), sessionDirs: [sd], timer: false, writeMd: false });
  const s1 = await h.collect();
  ot.enable(true); h.init({ paths: () => ({ root: r2, vibeDir: path.join(r2, '.vibe'), extDir: dir }), sessionDirs: [sd], timer: false, writeMd: false, workerInTest: true });
  const evs = []; const off = h.on(m => evs.push(m.kind));
  const s2 = await h.collect(); off();
  chk('③ worker 취합 원천별 건수 = 같은 스레드', !!s2 && !s2.error && JSON.stringify(s2.sources) === JSON.stringify(s1.sources), `${JSON.stringify(s1.sources)} / ${JSON.stringify(s2 && (s2.sources || s2.error))}`);
  chk('③ worker 진행 event 가 메인 구독자에 옴(progress, done)', evs.includes('progress') && evs.includes('done'), evs.join(','));
  chk('③ worker 가 결과 파일을 씀(worklog.jsonl)', fs.existsSync(path.join(r2, '.vibe', 'orch', 'history', 'worklog.jsonl')));
  // ④ S1
  const sdir = path.join(root, 's1'); fs.mkdirSync(path.join(sdir, 'test'), { recursive: true });
  fs.writeFileSync(path.join(sdir, 'good.js'), 'module.exports = 1;\n'); fs.writeFileSync(path.join(sdir, 'bad.js'), 'function (\n'); fs.writeFileSync(path.join(sdir, 'quick.json'), '{ x');
  const arg = { vmDir: sdir, root, undef: false };
  const q1 = require(path.join(dir, 'selfcheck-s1')).scan(arg);
  const q2 = await ot.call('selfcheck', { module: 'selfcheck-s1.js', fn: 'scan', args: [arg] });
  chk('④ S1 같은 스레드 = 구문 오류 1 + JSON 오류 1', q1.items.length === 2 && q1.files === 2, JSON.stringify(q1.items.map(i => i.key)));
  // 개선안 20261210222929_SELF: hidden, undef 칸의 실행 시간(' · Xms')은 부하에 따라 달라 지우고 비교(items, files 는 그대로)
  const noMs = q => q && JSON.stringify(Object.assign({}, q, { hidden: String(q.hidden || '').replace(/ · \d+ms/g, ''), undef: String(q.undef || '').replace(/ · \d+ms/g, '') }));
  chk('④ S1 worker = 같은 스레드', noMs(q1) === noMs(q2), `${noMs(q1)} / ${noMs(q2)}`);
  chk('④ ms 만 다른 두 결과 = 같음', noMs({ items: [], files: 1, undef: '0건 · 3ms', hidden: '0건 · 12ms' }) === noMs({ items: [], files: 1, undef: '0건 · 40ms', hidden: '0건 · 7ms' }) && noMs({ items: [], files: 1, hidden: '0건 · 1ms' }) !== noMs({ items: [], files: 2, hidden: '0건 · 1ms' }));
  // ⑤ 오류
  let rej = ''; try { await ot.call('selfcheck', { module: 'selfcheck-s1.js', fn: 'nope', args: [] }); } catch (e) { rej = e.message; }
  chk('⑤ 없는 함수 = 거절', /함수 없음/.test(rej), rej.slice(0, 80));
  const q3 = await ot.call('selfcheck', { module: 'selfcheck-s1.js', fn: 'scan', args: [arg] });
  chk('⑤ 거절 뒤 다음 호출 정상', q3.items.length === 2);
  ot.stopAll(); ot.enable(false);
  // ⑥ 멈춤 기록
  const hl = require(path.join(dir, 'host-lag'));
  const hv = path.join(root, 'hl'); require(path.join(dir, 'orch-events')).init(hv); hl.start({ vibeDir: hv, recordDelayMs: 0, tmpDir: path.join(root, 'none') });
  await new Promise(r => setTimeout(r, 1100));
  hl.wrap('시험 동기 작업', () => { const t = Date.now() + 3500; while (Date.now() < t) { /* 메인 스레드 멈춤 */ } });
  await new Promise(r => setTimeout(r, 1500)); hl.stop();
  const f = path.join(hv, 'orch', 'host_block.jsonl'); const rows = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(x => JSON.parse(x)) : [];
  chk('⑥ 3.5초 멈춤 = 기록 1건(타이머 지연 2초 이상)', rows.length === 1 && rows[0].ms >= 2000, JSON.stringify(rows.map(r => r.ms)));
  // 개선안 20261212192224_VISION: 프로파일 없는 멈춤 = top 칸 없이 바로 기록(worker 요청 안 함)
  chk('⑥ 프로파일 없음 = top 칸 없음', rows.length === 1 && rows[0].profiles.length === 0 && !('top' in rows[0]) && !('topWhy' in rows[0]), JSON.stringify(rows[0] && Object.keys(rows[0])));
  chk('⑥ 기록에 멈춘 동안 돈 작업 이름', rows.length === 1 && rows[0].tasks.some(t => t.name === '시험 동기 작업' && t.ms >= 3400), JSON.stringify(rows[0] && rows[0].tasks));
  // 개선안 20261204130234_SELF: 사건 줄의 ms 는 기록 시각, 멈춘 시간은 blockMs
  const ef = path.join(hv, 'orch', 'events.jsonl'); const evh = fs.existsSync(ef) ? fs.readFileSync(ef, 'utf8').trim().split('\n').map(x => JSON.parse(x)).filter(x => x.type === 'host.block') : [];
  chk('⑥ events.jsonl host.block 사건에 멈춘 시간 blockMs', evh.length === 1 && rows.length === 1 && evh[0].blockMs === rows[0].ms && evh[0].ms > 1e12, JSON.stringify(evh));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
