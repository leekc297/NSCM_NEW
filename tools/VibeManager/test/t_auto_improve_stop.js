// .claude/hooks/auto-improve-on-stop.js(Stop hook): 개선 세션만 이어서 진행(2026-11-26 18:4x 사용자 결정 '개선 세션만으로 좁힘')
//   임시 저장소(AUTO_IMPROVE_ROOT)와 가짜 세션 기록으로 본다. 실제 .vibe 에는 쓰지 않는다
//   사용: node test/t_auto_improve_stop.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const hook = path.join(dir, '..', '..', '.claude', 'hooks', 'auto-improve-on-stop.js');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
if (!fs.existsSync(hook)) { console.log('SKIP hook 파일 없음(설치 폴더에서 실행)', hook); console.log('ALL PASS'); process.exit(0); }
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aistop-')); const pd = path.join(root, '.vibe', 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true });
const hj = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(hj), { recursive: true });
const setH = orch => fs.writeFileSync(hj, JSON.stringify({ orch }));
setH({});
const now = Date.now();
fs.writeFileSync(path.join(pd, '20261126000001_SELF.json'), JSON.stringify({ id: '20261126000001_SELF', status: 'pending', title: '안 1', targets: ['tools/VibeManager/a.js'], ms: now }));
const tr = (name, lines) => { const f = path.join(root, name); fs.writeFileSync(f, lines.map(l => JSON.stringify(l)).join('\n')); return f; };
const trImprove = tr('improve.jsonl', [{ type: 'assistant', message: { content: [{ type: 'tool_use', input: { command: 'node tools/VibeManager/claim_proposal.js done 20261126000000_SELF "x"' } }] } }]);
const trNormal = tr('normal.jsonl', [{ type: 'user', message: { content: 'DMF0082 화면 수정' } }]);
const run = (tp, sid, envX) => { const r = cp.spawnSync(process.execPath, [hook], { input: JSON.stringify({ session_id: sid, transcript_path: tp }), encoding: 'utf8', env: Object.assign({}, process.env, { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', VIBE_HARNESS: '', VIBE_ORCH: '', AUTO_IMPROVE_ON_STOP: '', AUTO_IMPROVE_ROOT: root }, envX || {}) }); let j = null; try { j = r.stdout ? JSON.parse(r.stdout) : null; } catch { j = null; } return { code: r.status, j, raw: r.stdout + r.stderr }; };
let r = run(trNormal, 'n1'); chk('일반 세션 = 이어가기 없음(출력 없음)', r.code === 0 && !r.j, r.raw);
r = run(trImprove, 'i1'); chk('개선 세션 = 종료 막음, 대기 안 목록', r.code === 0 && r.j && r.j.decision === 'block' && /20261126000001_SELF/.test(r.j.reason), r.raw.slice(0, 200));
r = run(path.join(root, 'none.jsonl'), 'n2'); chk('세션 기록 없음 = 이어가기 없음', !r.j, r.raw);
setH({ autoImproveScope: 'all' }); r = run(trNormal, 'n3'); chk("orch.autoImproveScope 'all' = 일반 세션도 막음(예전 동작)", r.j && r.j.decision === 'block', r.raw.slice(0, 200));
setH({}); r = run(trImprove, 'i2', { CLAUDE_CODE_ENTRYPOINT: 'cli' }); chk('데스크톱 밖(VM 이 띄운 claude) = 이어가기 없음', !r.j, r.raw);
setH({ autoImproveOnStop: false }); r = run(trImprove, 'i3'); chk('orch.autoImproveOnStop false = 이어가기 없음', !r.j, r.raw);
// 2026-11-30 개선안 20261130104101_SELF(R286): BATCH JOB 목록의 안, 마무리 뒤로 미룬 안은 후보 아님
{ setH({}); const bf = path.join(root, '.vibe', 'orch', 'batch.json'); const pf = path.join(pd, '20261126000001_SELF.json'); const p0 = fs.readFileSync(pf, 'utf8');
  fs.writeFileSync(bf, JSON.stringify({ phase: 'run', order: ['20261126000001_SELF'], ids: [] })); r = run(trImprove, 'b1'); chk('BATCH JOB 목록에 있는 안 = 후보 아님', !r.j, r.raw.slice(0, 200));
  fs.writeFileSync(bf, JSON.stringify({ phase: 'scope', ids: ['20261126000001_SELF'] })); r = run(trImprove, 'b2'); chk('범위 확정 중 목록(ids)의 안 = 후보 아님', !r.j, r.raw.slice(0, 200));
  fs.writeFileSync(bf, '{깨짐'); r = run(trImprove, 'b3'); chk('BATCH JOB 기록을 읽지 못함 = 종전대로 후보', r.j && r.j.decision === 'block', r.raw.slice(0, 200)); fs.unlinkSync(bf);
  fs.writeFileSync(pf, JSON.stringify(Object.assign(JSON.parse(p0), { batchWait: 'B1', autoWaitMs: now + 1200000 }))); r = run(trImprove, 'b4'); chk('마무리 뒤로 미룬 안(batchWait) = 후보 아님', !r.j, r.raw.slice(0, 200)); fs.writeFileSync(pf, p0); }
// 2026-11-27 개선안 20261127105120_SELF: 자가진단 실패(열린 R12 사건, 개선안 없음)도 후보. 개선안이 그 사건을 가리키면 뺌. 둘 다 없으면 종료 허용
{ setH({}); const sd = path.join(root, '.vibe', 'orch', 'selfcheck'); const idd = path.join(root, '.vibe', 'orch', 'incidents'); fs.mkdirSync(sd, { recursive: true }); fs.mkdirSync(idd, { recursive: true });
  fs.renameSync(path.join(pd, '20261126000001_SELF.json'), path.join(root, 'moved.json')); // 대기 개선안 0건으로
  const key = 'S5|workbench.postVision|abc'; const inc = '20261127_095610_R12_ALL';
  fs.writeFileSync(path.join(sd, 'result.json'), JSON.stringify({ checks: { S5: { items: [{ level: 'fail', key, what: 'workbench.postVision 오류 1회(새 서명)' }, { level: 'warn', key: 'S5|warnkey', what: '주의' }] } } }));
  fs.writeFileSync(path.join(sd, 'raised.json'), JSON.stringify({ [key]: inc, 'S5|warnkey': '20261127_000000_R12_ALL' }));
  fs.writeFileSync(path.join(idd, `${inc}.json`), JSON.stringify({ id: inc, status: 'open' }));
  r = run(trImprove, 's1'); chk('대기 개선안 0건 + 개선안 없는 자가진단 실패 1건 = 종료 막음, 사건 id 표시', r.j && r.j.decision === 'block' && r.j.reason.includes(inc) && /자가진단 실패 1건/.test(r.j.reason) && !r.j.reason.includes('S5|warnkey'), r.raw.slice(0, 300));
  fs.writeFileSync(path.join(pd, '20261127000002_SELF.json'), JSON.stringify({ id: '20261127000002_SELF', status: 'applied', incident: inc, title: '고친 안' }));
  r = run(trImprove, 's2'); chk('그 사건을 가리키는 개선안이 있음 = 후보 아님(종료 허용)', !r.j, r.raw.slice(0, 200));
  fs.unlinkSync(path.join(pd, '20261127000002_SELF.json')); fs.writeFileSync(path.join(idd, `${inc}.json`), JSON.stringify({ id: inc, status: 'resolved' }));
  r = run(trImprove, 's3'); chk('사건이 해결됨 = 후보 아님', !r.j, r.raw.slice(0, 200)); }
// 2026-12-04 개선안 20261130144533_SELF(R285): 다른 작업이 고치는 파일과 대상이 겹치는 안은 후보 아님. 자기 세션 편집은 겹침 아님
{ setH({}); fs.renameSync(path.join(root, 'moved.json'), path.join(pd, '20261126000001_SELF.json'));
  for (const f of fs.readdirSync(path.join(root, '.vibe', 'orch', 'selfcheck'))) fs.unlinkSync(path.join(root, '.vibe', 'orch', 'selfcheck', f)); // 자가진단 후보 0건으로
  fs.mkdirSync(path.join(root, 'tools', 'VibeManager'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'VibeManager', 'a.js'), '');
  r = run(trImprove, 'o0'); chk('겹치는 작업 없음 = 후보(종료 막음)', r.j && r.j.decision === 'block' && /20261126000001_SELF/.test(r.j.reason), r.raw.slice(0, 200));
  const ap = path.join(pd, '20261204000003_SELF.json'); fs.writeFileSync(ap, JSON.stringify({ id: '20261204000003_SELF', status: 'applying', targets: ['tools/VibeManager/a.js'], ms: now }));
  r = run(trImprove, 'o1'); chk('VMO 반영 중 안과 대상이 겹침 = 후보 아님', !r.j, r.raw.slice(0, 200)); fs.unlinkSync(ap);
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'aistoph-')); const key = root.replace(/\\/g, '/').replace(/[^A-Za-z0-9]/g, '-').toLowerCase(); const sdir = path.join(home, '.claude', 'projects', key); fs.mkdirSync(sdir, { recursive: true });
  const edit = sid => JSON.stringify({ type: 'assistant', entrypoint: 'claude-desktop', sessionId: sid, timestamp: new Date().toISOString(), message: { content: [{ type: 'tool_use', name: 'Edit', input: { file_path: path.join(root, 'tools', 'VibeManager', 'a.js') } }] } });
  fs.writeFileSync(path.join(sdir, 'other.jsonl'), JSON.stringify({ type: 'user', message: { content: 'a.js 수정' } }) + '\n' + edit('othr0001-x'));
  r = run(trImprove, 'mine0001-y', { AUTO_IMPROVE_HOME: home }); chk('다른 세션이 최근 고친 파일과 겹침 = 후보 아님', !r.j, r.raw.slice(0, 200));
  r = run(trImprove, 'othr0001-x', { AUTO_IMPROVE_HOME: home }); chk('자기 세션 편집만 겹침 = 후보(종료 막음)', r.j && r.j.decision === 'block' && /20261126000001_SELF/.test(r.j.reason), r.raw.slice(0, 200));
  try { fs.rmSync(home, { recursive: true, force: true }); } catch { } }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
