// 2026-12-04 사용자 지시 'VMO 사건 창 목록은 사용자 승인 없이 에이전트가 자동 진행 · 사용자 판단 최소화'
//   orch.agentAllIncidents 기본 true = 모든 규칙(R12 포함) 에이전트 담당 · false = 종전 agentRules 만
//   사용: node test/t_agent_all_incidents.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const WL = require(path.join(dir, 'orch-worklist'));
chk('① 장부 담당: 기본 = R12 도 에이전트', WL.ownerOfIncident({ rule: 'R12' }, {}) === 'agent' && WL.ownerOfIncident({ rule: 'R15' }, {}) === 'agent');
chk('① 장부 담당: 코드 조치 규칙(R7) = 코드 그대로', WL.ownerOfIncident({ rule: 'R7' }, {}) === 'code');
chk('① 장부 담당: agentAllIncidents false = 종전(R12 자가진단)', WL.ownerOfIncident({ rule: 'R12' }, { agentAllIncidents: false, agentRules: ['R1'] }) === 'selfdiag');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agall-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: true, agentRules: ['R1'], agentMaxPerHour: 20 } }));
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000 });
(async () => {
  const inc = watch.raise('R12', { screen: '', sig: 'R12|S13|U43|t', key: 'S13', title: 'VM 자가진단 S13 시험', evidence: {} });
  await new Promise(r => setTimeout(r, 400)); agent.enqueue(inc.id, false); await new Promise(r => setTimeout(r, 1500));
  const acts = (watch.get(inc.id) || {}).actions || [];
  chk('② 사건 창 R12 = 사람 누름 없이 에이전트 조치 시작, 담당 아님 기록 없음', acts.some(a => /^Claude 조치 시작/.test(String(a.what || ''))) && !acts.some(a => /^에이전트 담당 아님/.test(String(a.what || ''))), JSON.stringify(acts.map(a => a.what)).slice(0, 300));
  const src = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
  chk('③ 기본값 agentAllIncidents true', /snapKeepDays: 14, agentAllIncidents: true[,}]/.test(src));
  try { agent.dispose(); } catch { } try { watch.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
