// orch-selfcheck.js autoEligible: 삭제 안 판정 = 제목 낱말 대신 대상 경로와 안 종류(2026-11-21 개선안 20261121000933_SELF 사고 · 20261121120359_VISION_2)
//   사용: node test/t_orch_selfcheck_eligible.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'selfel-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
const p = { root, vibeDir, extDir: path.join(root, 'installed') };
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
// 실사건 표본 ① 20261121000933_SELF: 제목에 '근거 삭제로 표시'·'근거 로그' 낱말, 대상은 전부 VM 코드
const real1 = { id: '20261121000933_SELF', source: 'self', impact: 'fix', self: true,
  title: '사용자 지적 재발 판정에서 감지기 추가 개선안을 수정본에서 빼고, 근거 로그가 지워져 사라진 항목은 resolved 대신 근거 삭제로 표시',
  targets: ['tools/VibeManager/orch-ladder.js', 'tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/test/t_orch_ladder_recur_time.js'] };
const e1 = sc.autoEligible(real1);
chk('20261121000933_SELF = 자동 반영(code)', e1.ok === true && e1.kind === 'code', JSON.stringify(e1));
// 실사건 표본 ② 20261119215147_SELF_2: .vibe/logs 로그 2개 삭제 = delete 유지
const real2 = { id: '20261119215147_SELF_2', source: 'self', self: true, title: '서버 로그 2개 삭제(.vibe/logs be_bootrun, 58,885,136,326바이트)',
  targets: ['.vibe/logs/be_bootrun_20261112_1031.log', '.vibe/logs/be_bootrun_20261114_0148.log'] };
const e2 = sc.autoEligible(real2);
chk('20261119215147_SELF_2 = 생성물 삭제(delete)', e2.ok === true && e2.kind === 'delete', JSON.stringify(e2));
// 코드 파일 삭제 = 승인 유지(제목이 대상 파일 이름을 들어 지운다고 함 · 삭제 목록 필드)
const e3 = sc.autoEligible({ self: true, title: 'a.js 파일 삭제', targets: ['tools/VibeManager/a.js'] });
chk('대상 파일 이름을 든 도구 파일 삭제 = 자동(2026-11-24 사용자 지시, 반영 전 사본 있음)', e3.ok === true, JSON.stringify(e3));
const e4 = sc.autoEligible({ self: true, title: '옛 모듈 정리', targets: ['tools/VibeManager/old.js'], deletes: ['tools/VibeManager/old.js'] });
chk('삭제 목록 필드(도구 파일) = 자동(2026-11-24 사용자 지시)', e4.ok === true, JSON.stringify(e4));
{ const e5 = sc.autoEligible({ self: true, title: '옛 화면 정리', targets: ['nscm-fe/src/old.tsx'], deletes: ['nscm-fe/src/old.tsx'] }); chk('삭제 목록 필드(FE 파일) = 승인', e5.ok === false, JSON.stringify(e5)); }
const e5 = sc.autoEligible({ self: true, title: '스냅샷 정리', targets: ['.vibe/orch/snap/prop_1/'], deletes: ['.vibe/orch/snap/prop_1/'] });
chk('생성물 대상 + 삭제 목록 필드 = delete', e5.ok === true && e5.kind === 'delete', JSON.stringify(e5));
const e6 = sc.autoEligible({ self: true, title: '로그 쓰기 수정', targets: ['.vibe/logs/x.log'] });
chk('생성물 대상인데 삭제 안 아님 = 승인', e6.ok === false && /삭제 안이 아님/.test(e6.why), JSON.stringify(e6));
const e7 = sc.autoEligible({ self: true, title: '로그 삭제 판정 수정', targets: ['nscm-fe/a.ts'] });
chk('범위 밖 대상 = 승인(자동 범위 밖)', e7.ok === false && /자동 범위 밖/.test(e7.why), JSON.stringify(e7));
// 2026-12-04 사용자 지시 'VMO 오케스트라, 사용자 판단 최소화': 임시 폴더(%TEMP%) 아래 = 자동, 그 밖 저장소 밖 경로 = 승인 유지. 실례 20261204035313_SELF
{ const tmp = os.tmpdir().split(path.sep).join('/');
  const t1 = sc.autoEligible({ self: true, title: 'P4 다시 판정', targets: ['Doc/vm_multi_project/p4/REPORT.md', tmp + '/p4_regate'] });
  chk('임시 폴더 대상 + 저장소 문서 = 자동(code)', t1.ok === true, JSON.stringify(t1));
  const t2 = sc.autoEligible({ self: true, title: '임시 스크립트', targets: ['%TEMP%/p4_regate/prep.py', 'tools/VibeManager/a.js'] });
  chk('%TEMP% 표기 대상 = 자동', t2.ok === true, JSON.stringify(t2));
  const t3 = sc.autoEligible({ self: true, title: '밖 경로', targets: ['D:/other/x.py'] });
  chk('임시 폴더 밖 저장소 밖 경로 = 승인 유지', t3.ok === false && /저장소 밖 경로/.test(t3.why), JSON.stringify(t3));
  const t4 = sc.autoEligible({ self: true, title: '상위 경로', targets: [tmp + '/../x.py'] });
  chk('임시 폴더에서 .. 로 나가는 경로 = 승인 유지', t4.ok === false, JSON.stringify(t4));
  const ag = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
  chk('Claude 실행에 임시 폴더 --add-dir', ag.includes("args.push('--add-dir', s)") && ag.includes("[require('os').tmpdir()].concat(Array.isArray(cfg.outsideAutoRoots)")); }
// 개선안 20261217230706_SELF: legacy-in-repo 가 아닌 프로젝트 = paths.tools, paths.doc 접두로 자동 범위 계산. legacy = 종전 목록
{ const pjf = path.join(root, 'vibe', 'project.json');
  const t0 = sc.autoEligible({ self: true, title: 'legacy 도구', targets: ['tools/Harness/x.py'] });
  chk('legacy(project.json 없음) tools/Harness/x.py = 자동', t0.ok === true, JSON.stringify(t0));
  chk('legacy projRoots = 같은 목록', JSON.stringify(sc.projRoots(['tools/Harness/', 'Doc/verify/', '.vibe/'], root)) === JSON.stringify(['tools/Harness/', 'Doc/verify/', '.vibe/']));
  fs.mkdirSync(path.dirname(pjf), { recursive: true }); fs.writeFileSync(pjf, JSON.stringify({ id: 'T', layout: 'project', paths: { tools: 'vibe-tools', doc: path.join(root, 'docs') } }));
  // CORE 기본값(templates/project/harness.default.json)은 orch.autoApplyAll true 라 자동 범위 목록을 거치지 않음. 시험 프로젝트 값으로 끔
  fs.writeFileSync(path.join(root, 'vibe', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false, autoApplyAll: false } }));
  chk('non-legacy projRoots = paths.tools, paths.doc 접두', JSON.stringify(sc.projRoots(['tools/Harness/', 'Doc/verify/', '.vibe/', 'tools'], root)) === JSON.stringify(['vibe-tools/Harness/', 'docs/verify/', '.vibe/', 'vibe-tools']), JSON.stringify(sc.projRoots(['tools/Harness/', 'Doc/verify/', '.vibe/', 'tools'], root)));
  const t1 = sc.autoEligible({ self: true, title: '시험 프로젝트 도구', targets: ['vibe-tools/Harness/x.py'] });
  chk('non-legacy vibe-tools/Harness/x.py = 자동(code)', t1.ok === true && t1.kind === 'code', JSON.stringify(t1));
  const t2 = sc.autoEligible({ self: true, title: '옛 접두', targets: ['tools/Harness/x.py'] });
  chk('non-legacy tools/Harness/x.py = 자동 범위 밖', t2.ok === false && /자동 범위 밖/.test(t2.why), JSON.stringify(t2));
  fs.rmSync(path.dirname(pjf), { recursive: true, force: true }); }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
