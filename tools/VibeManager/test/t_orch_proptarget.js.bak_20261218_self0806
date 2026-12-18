// 개선안 20261130114449_SELF 시험: 개선안 newFiles, deletes 칸과 orch-proptarget.js 판정. 실제 안 표본 재현, 임시 폴더만 씀
//   사용: node test/t_orch_proptarget.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ptgt-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s || ''); };
const HJ = o => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: Object.assign({ agentEnabled: false }, o) }));
HJ({ autoApplyAll: true }); const V = 'tools/VibeManager/';
for (const n of ['orch-agent', 'orch-vision', 'orch-consult', 'a']) W(`${V}${n}.js`); W(`${V}test/t_orch_improve.js`);
const p = { root, vibeDir, extDir: path.join(root, 'installed') };
const pt = require(path.join(dir, 'orch-proptarget')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const ob = require(path.join(dir, 'orch-batch'));
agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x)); if (!c) ok = false; };
const pf = o => sc.preflight(o, { busyFiles: [] }); const BS = String.fromCharCode(92);
try {
  // 경로 정리
  chk('norm: 역슬래시, 앞 ./, 끝 괄호', pt.norm('.' + BS + 'tools' + BS + 'x.js (신규)') === 'tools/x.js' && pt.norm(' ./a/b.js(hook 등록, 승인) ') === 'a/b.js', [pt.norm('.' + BS + 'tools' + BS + 'x.js (신규)')]);
  chk('newFiles: 괄호 속 신규 = 새 파일 표시, 다른 괄호는 아님', JSON.stringify(pt.newFiles({ targets: ['a.js(신규)', 'b.js (함수 수정)'], newFiles: ['./c.js'] })) === '["c.js","a.js"]', pt.newFiles({ targets: ['a.js(신규)', 'b.js (함수 수정)'], newFiles: ['./c.js'] }));

  // ① 20261128200410_VISION. verify 문구 근거가 없는 글로 줄여도 newFiles 칸으로 통과
  const T1 = [V + 'orch-agent.js', V + 'orch-vision.js', V + 'orch-consult.js', V + 'test/t_json_retry.js'];
  chk('① 20261128200410_VISION + newFiles t_json_retry.js = 통과', pf({ targets: T1, newFiles: [V + 'test/t_json_retry.js'] }).ok === true);
  const N1 = [V + 'json_retry.js'];
  chk('① 글 근거가 없는 새 파일: newFiles 없음 = retarget, newFiles 있음 = 통과', pf({ targets: N1 }).kind === 'retarget' && pf({ targets: N1, newFiles: N1 }).ok === true);
  // ②
  const r2 = pf({ targets: [V + 'orch-agnet.js'], before_after: '전: a → 후: b' });
  chk('② newFiles 없이 오타 경로 = retarget', r2.ok === false && r2.kind === 'retarget' && /대상 파일 없음/.test(r2.why), r2);
  chk('② 다른 파일만 newFiles 에 있음 = retarget', pf({ targets: [V + 'orch-agnet.js'], newFiles: [V + 'zz.js'] }).kind === 'retarget');

  const L4X = '.vibe/logs/z.log';
  // ③ 20261126223020_SELF_2 (deletes 칸 없는 옛 안)
  const T3 = ['nscm-be/logs/nscm.20261114.log.bak_20261123_self1121', 'nscm-be/logs/nscm.20261114.log.bak_20261123_self1129', 'nscm-be/logs/nscm.20261115.log.bak_20261123_self1121', 'nscm-be/logs/nscm.20261115.log.bak_20261123_self1129', '.vibe/orch/snap/prop_20261122230716_SELF_2'];
  const P3 = { title: 'BE 로그 백업 사본 4개 삭제(nscm-be/logs *.log.bak_20261123_self*, 54.9GB)와 스냅샷 사본 폴더 삭제', targets: T3 };
  chk('③ 20261126223020_SELF_2 제목, 대상 5개 = deleteNoCopy 5개', sc.deleteNoCopy(P3).length === 5 && im.isDeleteProposal(P3) === true, sc.deleteNoCopy(P3).length);
  chk('③ deletes: [] = 지우는 안 아님(개선안 20261218041956_INC, 사본 생략 0개)', sc.deleteNoCopy(Object.assign({ deletes: [] }, P3)).length === 0 && pt.isDelete(Object.assign({ deletes: [] }, P3)) === false);
  // 개선안 20261218041956_INC: 제목의 부정 문구('인덱스 삭제 금지')는 지우는 안 근거가 아님. 실제 안 20261217065010_SELF 제목 재현
  const T10 = { title: '사용자 지시 R602 같은 문제: tools/VibeManager/run-rule.js:18 모든 AI 호출 앞 문구에 속도 개선 순서(구간별 실측 먼저, 로컬 먼저 → 클라우드, 2회 미감소면 멈춤, 인덱스 삭제 금지)가 없음.', targets: [V + 'run-rule.js', V + 'test/t_longsess.js'] };
  chk('⑧ 20261217065010_SELF 제목 + run-rule.js 대상 = 지우는 안 아님', pt.isDelete(T10) === false, pt.isDelete(T10));
  chk('⑧ deletes: [] + 제목 x.js 파일 삭제 = 아님', pt.isDelete({ title: 'x.js 파일 삭제', targets: [V + 'x.js'], deletes: [] }) === false);
  chk('⑧ deletes 칸 없음 + 제목 x.js 파일 삭제 = 지우는 안(종전 유지)', pt.isDelete({ title: 'x.js 파일 삭제', targets: [V + 'x.js'] }) === true);
  chk('⑧ fields({deletes: []}) 결과에 deletes 칸 있음, 칸 없는 입력은 칸 없음', JSON.stringify(pt.fields({ targets: [V + 'a.js'], deletes: [] }, root)) === '{"deletes":[]}' && !('deletes' in pt.fields({ targets: [V + 'a.js'] }, root)), pt.fields({ targets: [V + 'a.js'], deletes: [] }, root));
  chk('⑧ deletesAll: 빈 deletes 칸 = 거짓, 부정 문구 제목(로그 파일 삭제 금지) = 거짓', pt.deletesAll({ title: '로그 파일 삭제', targets: [L4X], deletes: [] }) === false && pt.deletesAll({ title: '로그 파일 삭제 금지 표시', targets: [L4X] }) === false && pt.deletesAll({ title: '로그 파일 삭제', targets: [L4X] }) === true);
  chk('③ 삭제 낱말 없는 제목 + deletes 5개 = deleteNoCopy 5개', sc.deleteNoCopy({ title: '사본 정리', targets: T3, deletes: T3 }).length === 5);

  // ④
  const L4 = '.vibe/logs/x.log'; const K = o => { const e = sc.autoEligible(Object.assign({ impact: 'fix', title: '로그 파일 삭제' }, o)); return e.ok ? e.kind : e.why; };
  chk('④ deletes 에 없는 코드 대상이 섞임 = 생성물 삭제 아님(code)', K({ targets: [L4, V + 'a.js'], deletes: [L4] }) === 'code', K({ targets: [L4, V + 'a.js'], deletes: [L4] }));
  chk('④ deletes 에 없는 생성물 대상이 섞임 = 생성물 삭제 아님, 사본 뺄 대상은 deletes 1개', K({ targets: [L4, '.vibe/logs/y.log'], deletes: [L4] }) === 'code' && sc.deleteNoCopy({ title: 'x', targets: [L4, '.vibe/logs/y.log'], deletes: [L4] }).join() === L4);
  chk('④ 대상 전부 deletes = delete, 칸 없는 제목 판정 = 종전대로 delete', K({ targets: [L4], deletes: [L4], title: '정리' }) === 'delete' && K({ targets: [L4] }) === 'delete');
  chk('④ 제목에 삭제 낱말뿐인 코드 안 + 섞인 생성물 = 사본 생략 없음', sc.deleteNoCopy({ title: '로그 삭제 판정 수정', targets: [L4, V + 'a.js'] }).length === 0);
  chk('④ DEL_OK 밖 경로는 deletes 에 있어도 delete 아님', K({ targets: [V + 'a.js'], deletes: [V + 'a.js'], title: '정리' }) === 'code');
  // 괄호 표기 대상: 판정과 삭제가 같은 경로를 봄
  W('.vibe/logs/old.log', 'x'); fs.utimesSync(path.join(root, '.vibe/logs/old.log'), new Date(Date.now() - 8 * 86400000), new Date(Date.now() - 8 * 86400000)); W('.vibe/logs/new.log', 'x');
  const d = im.add({ title: '로그 2개 삭제', evidence: 'S10', targets: ['.vibe/logs/old.log (1MB)', '.vibe/logs/new.log'], deletes: ['.vibe/logs/old.log', '.vibe/logs/new.log'], sig: 'ptgt-paren' }, 'review');
  const rd = sc.autoDelete(im.get(d.id));
  chk('④ 괄호 표기 생성물: 8일 된 것만 삭제, 7일 안 된 것은 남김', rd.deleted.map(x => x.file).join() === '.vibe/logs/old.log' && rd.kept.map(x => x.file).join() === '.vibe/logs/new.log' && fs.existsSync(path.join(root, '.vibe/logs/new.log')), rd);

  // ⑤
  const a5 = im.add({ title: '옛 모듈 정리', evidence: 'x', targets: [V + 'a.js', V + 'b_new.js'], newFiles: [V + 'b_new.js', V + 'a.js', 'no/such/c.js', '../out.js', 'C:/x.js'], deletes: ['./' + V + 'a.js', V + 'zzz.js'], sig: 'ptgt-add' }, 'review');
  const s5 = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'proposals', `${a5.id}.json`), 'utf8'));
  chk('⑤ add(): deletes 는 targets 에 있는 것 1건만 저장', JSON.stringify(s5.deletes) === JSON.stringify([V + 'a.js']), s5.deletes);
  chk('⑤ add(): newFiles 는 저장소에 없고 상위 폴더가 있는 것 1건만 저장', JSON.stringify(s5.newFiles) === JSON.stringify([V + 'b_new.js']), s5.newFiles);
  // 2026-12-10 새 폴더 안 새 파일(tools/Gen/pkg_perf_bench.py 실례): 맨 앞 폴더가 있으면 newFiles 로 저장, 준비 확인 없음 0건
  const a6 = im.add({ title: '생성기 추가', evidence: 'x', targets: [V + 'a.js', 'tools/NewGen/bench.py'], newFiles: ['tools/NewGen/bench.py', 'zz_none/sub/x.py'], sig: 'ptgt-newdir' }, 'review'); const q6 = im.get(a6.id);
  chk('⑥ 새 폴더 안 새 파일 = newFiles 저장(맨 앞 폴더 없는 경로는 버림)', JSON.stringify(q6.newFiles) === JSON.stringify(['tools/NewGen/bench.py']), q6.newFiles);
  chk('⑥ 새 폴더 안 새 파일 = 준비 확인 없는 대상 0건', require(path.join(dir, 'orch-proptarget')).missing(q6, root).length === 0, require(path.join(dir, 'orch-proptarget')).missing(q6, root));
  // 개선안 20261213054324_SELF(R566): 저장소 밖 절대 경로 새 파일. '(신규)' 표시나 newFiles 면 없어도 통과, 표시 없으면 종전대로 없음
  const abN = path.join(root, 'out_abs', 'gen_x.json').split(path.sep).join('/'); const abE = path.join(root, V, 'a.js').split(path.sep).join('/');
  chk('⑦ 저장소 밖 새 파일 (신규) 표시 = 없음 아님', pt.missing({ targets: [abN + ' (신규)'] }, root).length === 0, pt.missing({ targets: [abN + ' (신규)'] }, root));
  chk('⑦ 저장소 밖 새 파일 newFiles 칸 = 없음 아님', pt.missing({ targets: [abN], newFiles: [abN] }, root).length === 0, pt.missing({ targets: [abN], newFiles: [abN] }, root));
  chk('⑦ 저장소 밖 표시 없는 없는 파일 = 없음, 있는 파일 = 통과', pt.missing({ targets: [abN] }, root).length === 1 && pt.missing({ targets: [abE] }, root).length === 0, pt.missing({ targets: [abN, abE] }, root));
  const b5 = im.add({ title: '칸 없는 안', evidence: 'x', targets: [V + 'a.js'], newFiles: [], deletes: [], sig: 'ptgt-none' }, 'review'); const q5 = im.get(b5.id);
  chk('⑤ 빈 배열: newFiles 는 칸을 두지 않음, deletes 는 빈 칸 저장(개선안 20261218041956_INC)', Array.isArray(q5.deletes) && q5.deletes.length === 0 && !('newFiles' in q5), q5);

  // ⑥
  const S6 = '.claude/settings.json(hook 등록, 승인)'; const e6 = sc.autoEligible({ impact: 'fix', title: 'hook', targets: [S6] });
  chk("⑥ '.claude/settings.json(hook 등록, 승인)' = sessionOnly 와 autoEligible 이 같은 경로", sc.sessionOnly({ targets: [S6] }).join() === '.claude/settings.json' && (sc.allowSession() ? e6.ok === true : (e6.ok === false && /^\.claude\/settings\.json 는 /.test(e6.why))), e6); // 2026-12-04 전체 자동(금지 목록에 settings 없음) = 자동 반영

  // 병렬 판정(orch-batch noPar)
  ob.init({ paths: () => p });
  chk('병렬: deletes 칸 = 삭제 안, 빈 칸 = 아님', ob.noPar({ title: 'x', targets: ['tools/Docs/a.py'], deletes: ['tools/Docs/a.py'] }) === '삭제 안' && ob.noPar({ title: 'x', targets: ['tools/Docs/a.py'], deletes: [] }) === '');
  chk('병렬: 제목이 대상 파일 이름을 들어 삭제 = 삭제 안, 삭제 낱말뿐인 코드 안 = 아님', ob.noPar({ title: 'a.py 파일 삭제', targets: ['tools/Docs/a.py'] }) === '삭제 안' && ob.noPar({ title: '로그 삭제 판정 수정', targets: ['tools/Docs/a.py'] }) === '');

  // 결과 JSON 양식 8곳
  const src = n => fs.readFileSync(path.join(dir, `${n}.js`), 'utf8'); const cnt = n => src(n).split('"newFiles": [], "deletes": []').length - 1; const FORMS = { 'orch-improve': 1, 'orch-selfcheck': 2, 'orch-checkerscan': 1, 'orch-consult': 1, 'orch-ladder': 1, 'orch-sessionwork': 1, 'orch-vision': 1 };
  chk('결과 JSON 양식 8곳에 newFiles, deletes 와 뜻 1줄', Object.entries(FORMS).every(([n, k]) => cnt(n) === k && /FIELDS_RULE/.test(src(n))), Object.keys(FORMS).map(n => cnt(n)));
  chk('진단 지시문에 칸 뜻', sc.repairPrompt('x').includes(pt.FIELDS_RULE));
  // 개선안 20261218042811_SELF: 뜻 1줄에 지우는 안은 deletes 에 경로 필수 문구, 판정은 그대로(빈 배열 = 지우는 안 아님)
  chk('⑨ 뜻 1줄에 지우는 안 deletes 경로 필수 문구', /지우는 안은 deletes 에 지울 경로를 적어야 삭제로 판정함/.test(pt.FIELDS_RULE), pt.FIELDS_RULE);
  chk('⑨ 문구대로 deletes:[] + 삭제 제목 = 지우는 안 아님', pt.isDelete({ title: '로그 파일 삭제', targets: ['.vibe/logs/a.log'], deletes: [] }) === false);
} catch (e) { chk('예외 없음', false, e && e.stack); }
try { sc.dispose(); } catch { /* 없음 */ } try { im.dispose(); } catch { /* 없음 */ }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 없음 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
