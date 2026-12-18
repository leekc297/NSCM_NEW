// 2026-11-30 검증 쿼리 자동 회신(vq-route.js, verify_query.py) 시험. DB 접속 불필요
//   사용: node test/t_vq_route.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process'); const { EventEmitter } = require('events');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const vq = require(path.join(dir, 'vq-route.js'));
for (const t of ['클라우드에서 SQL ERROR 발생합니다. 검증쿼리 제공해주세요', '결과 회신합니다', '결과 아래와 같이 보냅니다', '클라우드에서 20 실행 시 아래 오류 발생', 'ORA-01031 권한']) chk(`거름 통과: ${t.slice(0, 20)}`, vq.looks(t));
for (const t of ['CHECKLIST 건수현황 보여주세요.', 'Request Info 의 Boarder 를 변경', '진행해주세요']) chk(`거름 제외: ${t.slice(0, 20)}`, !vq.looks(t));
chk('종료 코드 3 = 요청 아님', vq.verdict(3, '', 'a').state === 'none');
chk('종료 코드 0 = 회신', vq.verdict(0, 'md', 'Doc/a.md').state === 'ok' && vq.verdict(0, 'md', 'Doc/a.md').note.includes('Doc/a.md'));
chk('종료 코드 1 = 일부, 이어서 처리 지시', vq.verdict(1, 'md', 'a').state === 'part' && /이어서 처리/.test(vq.verdict(1, 'md', 'a').note));
{ const rp = vq.verdict(0, '# SSP0046\n## 회신 결과 해석\n읽은 자료', 'Doc/r.md').note; const rq = vq.verdict(0, '# SSP0046\n## SQL', 'Doc/q.md').note;
  chk('회신 결과 해석 = 원인, 근거 값, 조치 본문 + 링크 지시', /원인, 근거 값, 조치를 답변 본문에 적고/.test(rp) && rp.includes('Doc/r.md') && !/5줄 이내/.test(rp));
  chk('그 밖의 종류 = 요약 5줄과 링크 문구 유지', /결과 요약 5줄 이내와 링크만/.test(rq) && !/근거 값/.test(rq)); }
chk('결과 파일 없음 = 실패(AI 로 진행)', vq.verdict(0, '', 'a').state === 'fail' && vq.verdict(2, 'md', 'a').state === 'fail');
// 실행(가짜 자식 프로세스)
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vq-')); const W = (r, s) => { const f = path.join(root, r); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W('tools/Analysis/verify_query/verify_query.py', '');
const p = { root, vibeDir: path.join(root, '.vibe'), verifyDir: path.join(root, 'Doc', 'verify'), python: 'python' };
const mk = () => { const posts = []; return { posts, inst: 1, procs: new Map(), post: m => posts.push(m), updateBusy() { } }; };
const fake = (code, md, delay = 5) => (cmd, args) => { const c = new EventEmitter(); c.stdout = new EventEmitter(); c.stderr = new EventEmitter(); c.pid = 999999; c.args = args; setTimeout(() => { if (md) fs.writeFileSync(args[args.indexOf('--out') + 1], md); c.emit('close', code); }, delay); fake.last = args; return c; };
(async () => {
  let wb = mk(); let r = await vq.prepare(wb, p, 'SSP0046', '검증쿼리 제공해주세요', { spawn: fake(0, '결과') });
  chk('회신 = Console 답변 1건 + 소요 1건, AI 지시 붙음', r && r.note && wb.posts.filter(x => x.role === 'assistant').length === 1 && wb.posts.some(x => /자동 회신 [\d.]+초/.test(x.text)), JSON.stringify(wb.posts.map(x => x.role)));
  chk('화면 ID 전달', fake.last[fake.last.indexOf('--id') + 1] === 'SSP0046');
  chk('끝나면 실행 목록에서 빠짐, 요청 임시 파일 지움', wb.procs.size === 0 && fs.readdirSync(path.join(root, '.vibe', 'tmp')).length === 0);
  // 2026-12-10 R332 실행 금지 글 = --no-run 전달 + 미실행 안내. '20번 실행 시 오류' 는 걸리지 않음
  chk('실행 금지 글 감지', vq.noRun('실행하지 말고 쿼리만 제공해주세요.') && !vq.noRun('클라우드에서 20번 실행 시 아래 오류 발생'));
  chk('기본 = --no-run 없음', !fake.last.includes('--no-run'));
  wb = mk(); r = await vq.prepare(wb, p, 'SSP0046', '검증쿼리 실행하지 말고 쿼리만 제공해주세요.', { spawn: fake(0, '결과') });
  chk('실행 금지 = --no-run 전달, note 에 미실행', fake.last.includes('--no-run') && r && /실행 금지\. DB 를 실행하지 않고 미실행으로 표시/.test(r.note));
  chk("실행 금지 note 에 '사내 실행 결과' 없음, 기본 note 에는 있음", r && !/사내 실행 결과/.test(r.note) && /적힌 SQL 파일을 다시 만들지 않고/.test(r.note) && /사내 실행 결과/.test(vq.verdict(0, 'md', 'a').note), (String(r && r.note).match(/적힌 SQL[^,]*/) || [''])[0]);
  wb = mk(); r = await vq.prepare(wb, p, 'SSP0046', '클라우드에서 20번 실행 시 아래 오류 발생 ORA-01031', { spawn: fake(0, '결과') });
  chk('20번 실행 오류 글 = --no-run 없음', !fake.last.includes('--no-run') && r && !/실행 금지/.test(r.note));
  wb = mk(); r = await vq.prepare(wb, p, 'SSP0046', '쿼리 뜻이 뭔가요', { spawn: fake(3, '') }); chk('요청 아님 = 글 없이 AI 로', r === null && wb.posts.length === 0);
  wb = mk(); r = await vq.prepare(wb, p, 'SSP0046', '검증쿼리', { spawn: fake(1, '') }); chk('결과 없음 = 알림 1건 뒤 AI 로', r === null && wb.posts.length === 1 && /AI 로 진행/.test(wb.posts[0].text));
  wb = mk(); { const pr = vq.prepare(wb, p, '', '검증쿼리', { spawn: fake(1, '', 30) }); for (const [, x] of wb.procs) x.stopped = true; r = await pr; } chk('중지 단추 = AI 를 부르지 않음', r && r.stopped && wb.posts.length === 0);
  wb = mk(); r = await vq.prepare(wb, p, '', '검증쿼리', { spawn: () => { throw new Error('x'); } }); chk('실행 못함 = AI 로', r === null);
  W('tools/Harness/harness.json', JSON.stringify({ orch: { vqPrepare: false } })); r = await vq.prepare(mk(), p, '', '검증쿼리', { spawn: fake(0, 'x') }); chk('끄기 orch.vqPrepare false', r === null);
  // 정의
  const rd = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^﻿/, ''));
  const tasks = rd('steps.json').steps.flatMap(g => g.tasks || []); const items = rd('quick.json').groups.flatMap(g => g.items || []);
  for (const t of ['VQ.sqlerror', 'VQ.user', 'VQ.reply', 'VQ.find']) chk(`메뉴와 단계 ${t}`, tasks.some(x => x.id === t && /verify_query\.py$/.test(x.script)) && items.some(x => x.task === t));
  const wbjs = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); chk('프롬프트 경로 연결', /require\('\.\/vq-route'\)\.prepare\(wb, p, id, t\)/.test(wbjs) && /const prun = mkRun\(ptxt\);/.test(wbjs));
  // 생성기 자체 시험. 설치 폴더에는 tools/Analysis 가 없어 저장소에서만
  const py = path.resolve(dir, '..', 'Analysis', 'verify_query', 'verify_query.py');
  if (fs.existsSync(py)) { const s = cp.spawnSync('python', [py, 'selftest'], { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' }) }); chk('verify_query.py selftest', s.status === 0, String(s.stdout).split(/\r?\n/).filter(x => /^FAIL/.test(x)).join(' / ') || String(s.stderr).slice(0, 200)); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
