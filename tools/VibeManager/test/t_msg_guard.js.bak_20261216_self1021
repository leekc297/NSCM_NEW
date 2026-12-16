'use strict';
// 문구(MSG) 생성 사용자 확인 시험(2026-12-09). node tools/VibeManager/test/t_msg_guard.js
const fs = require('fs'); const path = require('path'); const os = require('os'); const cp = require('child_process');
const g = require('../msg-guard');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const T = 'SCM_ADM' + '_MSG_M';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'msgguard_')); const od = path.join(root, '.vibe', 'orch');
const userEnv = { CLAUDE_CODE_ENTRYPOINT: 'sdk-cli' }; const autoEnv = { VIBE_ORCH: '1', VIBE_HARNESS: '1' };
const bash = (command, env) => g.hookCheck({ tool_name: 'Bash', tool_input: { command }, cwd: root }, root, env || userEnv);

// 1 문장 판정
ok(g.detect(`INSERT INTO SCM_MGR.${T} (MSG_ID) VALUES ('MSG01001')`).n === 1, '1-1 INSERT');
ok(g.detect(`INSERT ALL\n INTO ${T} (MSG_ID) VALUES ('LBL01001')\n INTO ${T} (MSG_ID) VALUES ('LBL01002') SELECT 1 FROM DUAL`).n === 2, '1-2 INSERT ALL 2건');
ok(g.detect(`MERGE INTO "SCM_MGR"."${T}" T USING DUAL`).ids.length === 0, '1-3 MERGE');
ok(g.detect(`INSERT INTO ${T}_AUDIT_LOG (EVENT_TP) VALUES ('I')`) === null, '1-4 감사 표 제외');
ok(g.detect(`SELECT * FROM ${T}`) === null && g.detect(`UPDATE ${T} SET USE_YN='N'`) === null, '1-5 조회, 고치기 제외');
ok(g.detect(`INSERT INTO ${T} (MSG_ID) VALUES ('MSG01001')`).ids[0] === 'MSG01001', '1-6 문구 ID');

// 2 명령 안 SQL
const inl = `python -c "cur.execute(\\"INSERT INTO SCM_MGR.${T} (MSG_ID, LANG_CD) VALUES ('MSG01009','KO')\\")"`;
const b1 = bash(inl); ok(b1 && /확인 요청 MSG/.test(b1.block) && /MSG01009/.test(b1.block), '2-1 python -c INSERT 막음');
ok(g.pending(od).length === 1, '2-2 확인 요청 1건');
bash(inl); ok(g.pending(od).length === 1 && g.pending(od)[0].hits === 2, '2-3 같은 내용 = 같은 요청');
ok(bash(`grep -n "INSERT INTO ${T}" x.sql`) === null, '2-4 grep 통과');
ok(bash(`cat > a.sql <<'E'\nINSERT INTO ${T} (MSG_ID) VALUES ('X')\nE`) === null, '2-5 파일 쓰기만 통과');
const id1 = g.pending(od)[0].id; g.approve(od, id1, '시험');
ok(bash(inl) === null, '2-6 승인 뒤 통과');

// 3 파일
const sq = path.join(root, 'reg.sql'); fs.writeFileSync(sq, `INSERT INTO ${T} (MSG_ID, LANG_CD) VALUES ('LBL01077', 'KO');\n`);
const b3 = bash(`python tools/DbConn/run_sql.py ${sq.replace(/\\/g, '/')} --commit`); ok(b3 && /reg\.sql/.test(b3.block) && /LBL01077/.test(b3.block), '3-1 .sql 파일 막음');
ok(bash(`python tools/DbConn/run_sql.py reg.sql --commit`) !== null, '3-2 상대 경로도 막음');
const id3 = g.pending(od).find(r => r.file === 'reg.sql').id; g.approve(od, id3, '시험');
ok(bash(`python tools/DbConn/run_sql.py reg.sql --commit`) === null, '3-3 승인 뒤 통과');
fs.appendFileSync(sq, `INSERT INTO ${T} (MSG_ID, LANG_CD) VALUES ('LBL01078', 'KO');\n`);
ok(bash(`python tools/DbConn/run_sql.py reg.sql --commit`) !== null, '3-4 내용 바뀌면 다시 막음');

// 4 자동 세션
const b4 = bash(inl.replace('MSG01009', 'MSG01010'), autoEnv); ok(b4 && /VM 자동 세션이라 승인할 수 없습니다/.test(b4.block), '4-1 자동 세션 안내');
ok(bash('node tools/VibeManager/msg-guard.js approve MSGX', autoEnv) !== null, '4-2 자동 세션 승인 명령 막음');
ok(bash('echo [] > .vibe/orch/msg_requests.json', autoEnv) !== null, '4-3 자동 세션 원장 덮어쓰기 막음');
ok(g.hookCheck({ tool_name: 'Write', tool_input: { file_path: path.join(od, 'msg_requests.json') } }, root, autoEnv) !== null, '4-4 자동 세션 원장 Write 막음');
ok(g.hookCheck({ tool_name: 'Write', tool_input: { file_path: path.join(od, 'msg_requests.json') } }, root, userEnv) === null, '4-5 사람 창 Write 통과');
const cli = cp.spawnSync(process.execPath, [path.join(__dirname, '..', 'msg-guard.js'), 'approve', 'MSGX'], { env: Object.assign({}, process.env, { VIBE_ORCH: '1', CLAUDE_PROJECT_DIR: root }), encoding: 'utf8' });
ok(cli.status === 3, '4-6 CLI 자동 세션 승인 거부');

// 5 거부
const r5 = g.pending(od).find(r => /MSG01010/.test(r.cmd)); g.deny(od, r5.id, '시험', '필요 없음');
const b5 = bash(inl.replace('MSG01009', 'MSG01010'), autoEnv); ok(b5 && /사용자가 거부함/.test(b5.block), '5-1 거부 뒤 막음');

// 6 팝업 승인 뒤 VM 실행
const js = path.join(root, 'ins.js'); fs.writeFileSync(js, `// INSERT INTO ${T} (MSG_ID) VALUES ('MSG01111')\nconsole.log('ran')\n`);
bash(`node ins.js`); const r6 = g.pending(od).find(r => r.file === 'ins.js'); ok(!!r6 && r6.rerun === true, '6-1 .js 요청, 다시 실행 가능');
fs.writeFileSync(path.join(root, 'pw.sql'), `INSERT INTO ${T} (MSG_ID) VALUES ('MSG01222');
`); const pw = bash(`sqlplus scott/tiger@db @pw.sql`); const r6b = g.load(od).filter(r => /scott/.test(r.cmd)).pop();
ok(pw && r6b && r6b.rerun === false && !/tiger/.test(r6b.cmd), '6-2 비밀번호 명령 = 저장 안 함, 다시 실행 안 함');
g.approve(od, r6.id, '시험');
g.runApproved(od, r6.id, '시험').then(x => {
  ok(x.ok && g.load(od).find(r => r.id === r6.id).status === 'done', '6-3 VM 실행 끝 = done');
  ok(/ran/.test(fs.readFileSync(x.log, 'utf8')), '6-4 실행 기록');
  const b6 = bash('node ins.js'); ok(b6 && /이미 실행함/.test(b6.block), '6-5 실행 끝난 내용 다시 막음');

  // 7 팝업 내용
  const v = require('../orch-decide').msgView(g.load(od).find(r => r.file === 'reg.sql'));
  ok(v.buttons.map(b => b.label).join() === '승인,거부,나중에' && /LBL01077/.test(JSON.stringify(v.detail)), '7-1 팝업 단추, 문구 ID');

  // 8 파이썬 판(run_sql.py) 같은 원장
  const pyCode = `import sys;sys.path.insert(0,r'${path.join(__dirname, '..', '..', 'DbConn')}');import msg_guard;p=r'${sq}';ok,w=msg_guard.check(p,open(p,'rb').read(),['python','run_sql.py',p,'--commit'],r'${root}',r'${root}');print('OK' if ok else 'NO');print(w)`;
  const py1 = cp.spawnSync('python', ['-c', pyCode], { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
  ok(/^NO/.test(py1.stdout) && /확인 요청 MSG/.test(py1.stdout), `8-1 파이썬 판 막음 ${py1.stderr}`);
  const idp = (py1.stdout.match(/확인 요청 (MSG\w+)/) || [])[1]; ok(idp && g.load(od).some(r => r.id === idp && r.status === 'pending'), '8-2 같은 원장(같은 지문 대기 요청 재사용)');
  const hb = bash('python tools/DbConn/run_sql.py reg.sql --commit'); ok(hb && new RegExp(idp).test(hb.block), '8-3 hook 과 같은 지문');
  g.approve(od, idp, '시험');
  const py2 = cp.spawnSync('python', ['-c', pyCode], { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
  ok(/^OK/.test(py2.stdout), '8-4 승인 뒤 파이썬 판 통과');

  // 9 저장소 안 생성기와 hook 자신은 막지 않음
  const real = path.resolve(__dirname, '..', '..', '..');
  ok(g.hookCheck({ tool_name: 'Bash', tool_input: { command: 'node tools/Harness/gen-register-sql.js DMF0001' }, cwd: real }, real, userEnv) === null, '9-1 등록 SQL 생성기 통과');
  ok(g.hookCheck({ tool_name: 'Bash', tool_input: { command: 'node tools/VibeManager/test/t_msg_guard.js' }, cwd: real }, real, userEnv) === null, '9-2 이 시험 통과');

  fs.rmSync(root, { recursive: true, force: true });
  console.log(`t_msg_guard PASS ${pass} FAIL ${fail}`); process.exit(fail ? 1 : 0);
});
