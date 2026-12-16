// 2026-11-25 BATCHJOB · UI 속도 점검 업무(VMW) 시험 — quick.json 정의, steps.json 단계, 배치 모듈 묶음과 _inputs.json, UI 화면 단위,
//   생성기 입력 검사(모듈 이름, 빈 대상, 화면 ID 형식), 저장 프로시저 이름 걸러내기. DB 접속 불필요
//   사용: node test/t_perf_job.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const rd = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^﻿/, ''));
const all = rd('quick.json').groups.flatMap(g => g.items || []);
const pb = all.find(x => x.chainId === 'perfbatch'); const pu = all.find(x => x.chainId === 'perfui');
chk('quick.json: perfbatch = 모듈 단위(SSP, SCP, DM, SCM), 묶음, 입력 targets · days · verify', !!pb && pb.batch === true && pb.unit === 'module' && pb.combine === true && pb.modules.join() === 'SSP,SCP,DM,SCM' && pb.jobInputs.map(x => x.name).join() === 'targets,days,verify' && pb.jobInputs[0].optional !== true);
// 2026-12-03 개선안 20261202110608_SELF: 실행 확인 건너뛰기 선택칸(Y 실행, N 건너뜀, 기본 Y)
const vsel = f => !!f && f.name === 'verify' && f.type === 'select' && f.default === 'Y' && (f.options || []).map(o => o.v).join() === 'Y,N';
chk('quick.json: perfbatch verify 선택칸(Y, N, 기본 Y)', !!pb && vsel(pb.jobInputs[2]));
chk('quick.json: perfui = 화면 단위(unit 없음), verify 입력 1개, 입력 파일 Doc/PERF_점검/UI/${id}/_inputs.json', !!pu && pu.batch === true && !pu.unit && (pu.jobInputs || []).length === 1 && vsel(pu.jobInputs[0]) && pu.inputsFile === 'Doc/PERF_점검/UI/${id}/_inputs.json');
chk('단계: PF.batch → PF.batchVerify · PF.ui → PF.uiVerify', !!pb && !!pu && pb.steps.map(s => s.task).join() === 'PF.batch,PF.batchVerify' && pu.steps.map(s => s.task).join() === 'PF.ui,PF.uiVerify');
const tasks = rd('steps.json').steps.flatMap(g => g.tasks || []); const T = id => tasks.find(t => t.id === id) || {};
chk('steps.json: perf_check.py batch / ui / verify --kind', /perf_check\.py$/.test(T('PF.batch').script || '') && T('PF.batch').args[0] === 'batch' && T('PF.ui').args[0] === 'ui' && T('PF.batchVerify').args.slice(-2).join() === '--kind,batch' && T('PF.uiVerify').args.slice(-2).join() === '--kind,ui');
chk('산출물 경로: Doc/PERF_점검/BATCH/<모듈>, Doc/PERF_점검/UI/<화면ID>', !!pb && !!pu && pb.outputs[0].startsWith('Doc/PERF_점검/BATCH/${id}/') && pu.outputs[0].startsWith('Doc/PERF_점검/UI/${id}/'));
const py = path.resolve(dir, '..', 'Analysis', 'perf_check', 'perf_check.py');
chk('생성기 파일 있음', fs.existsSync(py), py);
const run = args => cp.spawnSync('python', [py, ...args], { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
const r1 = run(['batch', '--module', 'XYZ']); chk('배치: 틀린 모듈 = 입력 오류(종료 코드 3)', r1.status === 3 && /모듈은/.test(r1.stdout), (r1.stdout || r1.stderr).slice(0, 120));
const r2 = run(['ui', '--module', 'ABC']); chk('UI: 화면 ID 형식 아님 = 입력 오류(종료 코드 3)', r2.status === 3 && /화면 ID 형식/.test(r2.stdout), (r2.stdout || r2.stderr).slice(0, 120));
const r3 = cp.spawnSync('python', ['-c', ['import sys, re; sys.path.insert(0, r"' + path.dirname(py) + '"); import perf_check as P',
  'w = ["P_DMF0045_SAVE_SHIPMENT_REQUEST", "P_SCP0007_SAVE_BOD", "P_X_GET_UPLOAD", "P_X_DEL_ROW", "P_X_CONFIRM_GET"]',
  'r = ["P_DMF0045_GET_SHIPMENT_REQUEST", "P_SCP0007_GET_BOD", "P_X_GET_DELIVERY", "P_X_GET_INSPECTION"]',
  'print(sum(1 for x in w if re.search(P.WRITE_NAME, x)), sum(1 for x in r if not re.search(P.WRITE_NAME, x)))',
  'print(P.split_args("\'a\', \'b\'\'c\', NULL, 1"))', 'print(P.safe_lit("\'x&y:z\'"))'].join('\n')], { encoding: 'utf8' });
const lines = String(r3.stdout).trim().split(/\r?\n/);
chk('저장 낱말 걸러내기: 저장 5개 걸러냄, 조회 4개 통과', lines[0] === '5 4', String(r3.stdout || r3.stderr).slice(0, 200));
chk('호출 인자 나누기(따옴표 안 쉼표, 두 번 쓴 따옴표)', lines[1] === "[\"'a'\", \"'b''c'\", 'NULL', '1']", lines[1]);
chk('리터럴 & : → CHR()', lines[2] === "'x' || CHR(38) || 'y' || CHR(58) || 'z'", lines[2]);
// 2026-12-03 개선안 20261202110608_SELF: verify N = DB 접속 없이 미실행 표시, Y(또는 입력 없음) = DB 접속 시도
const r4 = cp.spawnSync('python', ['-c', ['import sys, os, io, json, tempfile; sys.path.insert(0, r"' + path.dirname(py) + '"); import perf_check as P',
  'P.ROOT = tempfile.mkdtemp()',
  'calls = []',
  'def fake():', '    calls.append(1); raise RuntimeError("DB접속")',
  'P.connect = fake',
  'def mk(rel, unit, v):',
  '    d = os.path.join(P.ROOT, rel, unit); os.makedirs(d)',
  '    for n in ("X.sql", "X_일괄.sql"): io.open(os.path.join(d, n), "w", encoding="utf-8", newline="").write(P.LINE + "\\r\\n-- 머리\\r\\nSELECT 1 FROM DUAL;\\r\\n")',
  '    json.dump(dict(base="X", file="X.sql", batch_file="X_일괄.sql", statements=[]), io.open(os.path.join(d, "_statements.json"), "w", encoding="utf-8"))',
  '    if v is not None: json.dump(dict(verify=v), io.open(os.path.join(d, "_inputs.json"), "w", encoding="utf-8"))',
  '    return d',
  'd = mk("Doc/PERF_점검/UI", "DMF0045", "N")',
  'rc = P.verify("DMF0045", "ui"); rc2 = P.verify("DMF0045", "ui")',
  'v = io.open(os.path.join(d, "X_검증.txt"), encoding="utf-8").read(); s = io.open(os.path.join(d, "X.sql"), encoding="utf-8", newline="").read(); b = io.open(os.path.join(d, "X_일괄.sql"), encoding="utf-8", newline="").read()',
  'print("N", rc, rc2, len(calls), "미실행(사용자 선택 N)" in v, s.count("미실행 쿼리"), b.count("미실행 쿼리"), s.startswith(P.LINE + "\\r\\n" + P.SKIP_MARK + "\\r\\n"))',
  'for rel, u, k, v in (("Doc/PERF_점검/BATCH", "SSP", "batch", "Y"), ("Doc/PERF_점검/UI", "SCP0007", "ui", None)):',
  '    mk(rel, u, v)',
  '    try: P.verify(u, k); print("Y 접속 안 함")',
  '    except RuntimeError: print("Y 접속", len(calls))'].join('\n')], { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
const l4 = String(r4.stdout).trim().split(/\r?\n/).filter(x => /^(N|Y) /.test(x));
chk('verify N = DB 접속 없음, 종료 코드 0, _검증.txt 미실행(사용자 선택 N), 쿼리 파일 2개 머리 주석 미실행 쿼리 1번(두 번 실행해도 1번)', l4[0] === 'N 0 0 0 True 1 1 True', String(r4.stdout || '') + String(r4.stderr || '').slice(-300));
chk('verify Y, 입력 파일 없음 = DB 접속(종전과 같음)', l4[1] === 'Y 접속 1' && l4[2] === 'Y 접속 2', l4.slice(1).join(' / '));
// 2026-12-03 개선안 20261201165944_SELF: write_out 일괄 파일(블록 순서, U4-M 제외, SPOOL), call_block 오류 줄, verify 오류 줄 실패 집계. DB 접속은 가짜
const r5 = cp.spawnSync('python', ['-c', ['import sys, os, io, json, tempfile; sys.path.insert(0, r"' + path.dirname(py) + '"); import perf_check as P',
  'P.ROOT = tempfile.mkdtemp(); NL = chr(10); CRLF = chr(13) + chr(10)',
  'S = [("U0-0", "ALTER SESSION SET CURRENT_SCHEMA = FP_MGR", False), ("U1", "SELECT 1 FROM DUAL", False), ("U4-1", "BEGIN NULL; END;", True), ("U4-M1", "SELECT 2 FROM DUAL", False), ("U9", "ROLLBACK", False)]',
  'parts = [P.block(k, "제목" + k, [], s, pl) for k, s, pl in S]; stmts = [dict(key=k, sql=s, plsql=pl) for k, s, pl in S]',
  'd = os.path.join(P.ROOT, "Doc", "PERF_점검", "UI", "DMF0045")',
  'P.write_out(d, "UI_X", "-- 머리" + NL, parts, stmts, dict(kind="ui"))',
  'b = io.open(os.path.join(d, "UI_X_일괄.sql"), encoding="utf-8", newline="").read(); m = json.load(io.open(os.path.join(d, "_statements.json"), encoding="utf-8"))',
  'mk = "PROMPT ===== ["; order = [ln[len(mk):].split("]")[0] for ln in b.split(CRLF) if ln.startswith(mk)]',
  'print("B", ",".join(order), "[U4-M1]" not in b and "SELECT 2 FROM DUAL" not in b, "SPOOL C:\\\\TRANFILE\\\\RECEIVE\\\\UI_X_RESULT.log APPEND" in b, b.rstrip().endswith("SPOOL OFF"), b.count("WHENEVER SQLERROR EXIT FAILURE ROLLBACK"), ("BEGIN NULL; END;" + CRLF + "/") in b, b.count(CRLF) == b.count(NL), m["batch_file"], len(m["statements"]))',
  'p = dict(full="PKG_X.P_GET", sample=dict(args=["\'A\'"]), args=[dict(name="P_A", pos=1, io="IN", type="VARCHAR2"), dict(name="O_CUR", pos=2, io="OUT", type="REF CURSOR"), dict(name="O_N", pos=3, io="OUT", type="NUMBER")])',
  'cb = P.call_block(p, "U4-1")',
  'print("C", cb.startswith("DECLARE"), cb.rstrip().endswith("END;"), "P_A => \'A\'" in cb, "O_CUR => V_2" in cb, "V_2 ROWS = " in cb, "V_2 열리지 않음" in cb, "[U4-1] 오류 " in cb, "ROLLBACK TO SP_RUN" in cb, cb.index("SAVEPOINT SP_RUN") < cb.index("PKG_X.P_GET("))',
  'OUT = {"BEGIN 1; END;": ["[U4-1] 오류 ORA-01013: user requested cancel"], "BEGIN 2; END;": ["V_2 열리지 않음 : ORA-01001"], "BEGIN 3; END;": ["V_2 ROWS = 3 , COLS = 2", "TOTAL_SEC = 0.10"]}',
  'class V:', '    v = None', '    def getvalue(s): return s.v',
  'class C:', '    q = []',
  '    def execute(s, sql, **k):', '        if "NOTAB" in sql: raise RuntimeError("ORA-00942: table or view does not exist")', '        s.q = list(OUT.get(sql, []))',
  '    def fetchone(s): return ("2026-12-03 00:00:00", "FP_MGR")', '    def fetchall(s): return [(1,)]', '    def var(s, t): return V()',
  '    def callproc(s, name, a):', '        if name == "DBMS_OUTPUT.GET_LINE":', '            a[0].v = s.q.pop(0) if s.q else None; a[1].v = 0 if a[0].v is not None else 1',
  'class T:', '    def rollback(s): pass', '    def close(s): pass',
  'P.connect = lambda: (T(), C())',
  'st = [dict(key="U0-0", sql="ALTER SESSION SET CURRENT_SCHEMA = FP_MGR", plsql=False), dict(key="U1", sql="SELECT 1 FROM DUAL", plsql=False), dict(key="U2", sql="SELECT 1 FROM NOTAB", plsql=False),',
  '      dict(key="U4-1", sql="BEGIN 1; END;", plsql=True), dict(key="U4-2", sql="BEGIN 2; END;", plsql=True), dict(key="U4-3", sql="BEGIN 3; END;", plsql=True), dict(key="U9", sql="ROLLBACK", plsql=False)]',
  'json.dump(dict(m, statements=st), io.open(os.path.join(d, "_statements.json"), "w", encoding="utf-8"))',
  'rc = P.verify("DMF0045", "ui"); v = io.open(os.path.join(d, "UI_X_검증.txt"), encoding="utf-8").read()',
  'fl = [x for x in v.split(NL) if x.startswith("[FAIL] ")]',
  'print("V", rc, len(fl), ",".join(x.split()[1] for x in fl), "결과 : FAIL · 실패 3건" in v)'].join('\n')], { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
const l5 = String(r5.stdout).trim().split(/\r?\n/).filter(x => /^(B|C|V) /.test(x)); const g5 = k => l5.find(x => x.startsWith(k + ' ')) || '';
const e5 = String(r5.stdout || '').slice(-300) + String(r5.stderr || '').slice(-300);
chk('일괄 파일: 블록 순서 = 쿼리 파일 순서, [U4-M*] 뺌, SPOOL <태그>_RESULT.log APPEND ~ SPOOL OFF, 스키마 고정만 오류 때 멈춤, PL/SQL 끝 /, 줄 끝 CRLF, _statements.json batch_file', g5('B') === 'B U0-0,U1,U4-1,U9 True True True 1 True True UI_X_일괄.sql 5', g5('B') || e5);
chk('call_block: SAVEPOINT 뒤 호출, 커서 행 수, 커서 열리지 않음, 오류 줄 [키] 오류, ROLLBACK TO SP_RUN', g5('C') === 'C True True True True True True True True True', g5('C') || e5);
chk('verify 실패 집계: 문장 오류 1, [키] 오류 줄 1, 커서 열리지 않음 1 = 실패 3건, 정상 블록 제외, 종료 코드 1', g5('V') === 'V 1 3 [U2],[U4-1],[U4-2] True', g5('V') || e5);
// 2026-12-03 개선안 20261201172844_SELF: reply 자체 시험(perf_check.py --selftest, DB 접속 없음) 종료 코드 0 + ALL PASS
const r6 = run(['--selftest']); const o6 = String(r6.stdout || '');
chk('reply 자체 시험(--selftest): 종료 코드 0, ALL PASS', r6.status === 0 && /^ALL PASS\s*$/m.test(o6), '종료 코드 ' + r6.status + ', 시험 ' + (o6.match(/^PASS /mg) || []).length + '건 통과, 실패 ' + (o6.match(/^FAIL /mg) || []).length + '건' + (r6.status === 0 ? '' : ' ' + (o6.slice(-200) + String(r6.stderr || '').slice(-200)).replace(/\s*\r?\n\s*/g, ' / ').trim()));
// 업무 만들기(임시 저장소, 단계는 시험용 node)
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'job-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
const bJs = W('tools/t/pb.js', "const fs=require('fs'),path=require('path');const id=process.argv[2];const d=path.join(process.cwd(),'Doc','PERF_점검','BATCH',id);const inp=JSON.parse(fs.readFileSync(path.join(d,'_inputs.json'),'utf8'));fs.writeFileSync(path.join(d,'BATCH_속도점검_'+inp.targets.split(',')[0].trim()+'_20261125_1400.sql'),'x');");
const uJs = W('tools/t/pu.js', "const fs=require('fs'),path=require('path');const id=process.argv[2];const d=path.join(process.cwd(),'Doc','PERF_점검','UI',id);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'UI_속도점검_'+id+'_20261125_1400.sql'),'x');");
const ib = Object.assign({}, pb, { steps: [{ task: 'T.pb', title: '생성' }] }); const iu = Object.assign({}, pu, { steps: [{ task: 'T.pu', title: '생성' }] });
W('.vibe/quick.json', JSON.stringify({ groups: [{ title: 'g', items: [ib, iu] }] }));
const tk = { 'T.pb': { id: 'T.pb', title: '생성', kind: 'node', script: bJs, args: ['${input:id}'], cwd: root }, 'T.pu': { id: 'T.pu', title: '생성', kind: 'node', script: uJs, args: ['${input:id}'], cwd: root } };
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', language: 'ko', quickFile: path.join(vibeDir, 'quick.json') };
const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p, loadSteps: () => ({}), findTask: id => tk[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''), openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
const jr = require(path.join(dir, 'job-runner')); jr.init(api);
const sleep = t => new Promise(r => setTimeout(r, t));
const waitEnd = async (id, ms = 40000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const j = jr.get(id); if (!/^(running|pausing)$/.test(j.status)) { await sleep(150); return j; } await sleep(100); } return jr.get(id); };
(async () => {
  const items = jr.batchItems(); const bb = items.find(x => x.label === ib.label); const bu = items.find(x => x.label === iu.label);
  chk('VMW 업무 목록에 2개 보임(DB MODE 에서도 고를 수 있음)', !!bb && !!bu && !bb.disabled && !bu.disabled && bb.unit === 'module' && bu.unit === 'screen');
  let e1 = ''; try { jr.create({ itemLabel: ib.label, screens: ['SSP'], inputs: { targets: '', days: '14' } }); } catch (e) { e1 = e.message; }
  chk('배치: 대상 이름 빈 값 = 만들지 않음', /입력 빠짐/.test(e1), e1);
  const j = jr.create({ itemLabel: ib.label, screens: ['SSP'], inputs: { targets: 'PR_SSP_ANL_SHIP_PLAN_40', days: '14' } });
  const inp = JSON.parse(fs.readFileSync(path.join(root, 'Doc', 'PERF_점검', 'BATCH', 'SSP', '_inputs.json'), 'utf8'));
  chk('배치 입력 파일 = Doc/PERF_점검/BATCH/<모듈>/_inputs.json', inp.targets === 'PR_SSP_ANL_SHIP_PLAN_40' && inp.days === '14', JSON.stringify(inp));
  jr.start(j.id); const e = await waitEnd(j.id);
  chk('배치 실행 끝 + 산출물 1개', e.screens[0].status === 'done' && (e.screens[0].outputs || []).length === 1, JSON.stringify(e.screens[0].outputs) + ' ' + e.screens[0].why);
  const u = jr.create({ itemLabel: iu.label, screens: ['DMF0045', 'SCP0007'] });
  chk('UI: 화면 2개 = 단위 2개', u.screens.map(s => s.id).join() === 'DMF0045,SCP0007');
  jr.start(u.id); const ue = await waitEnd(u.id);
  chk('UI 실행 끝 + 화면마다 산출물 1개', ue.screens.every(s => s.status === 'done' && (s.outputs || []).length === 1), JSON.stringify(ue.screens.map(s => s.outputs)));
  // 2026-11-25 클라우드 적용 회신 반영(최종 적용본): 현재 스키마 고정, 원문 판 대조, 실행 중 감시, 같은 JOB 다른 단계, 계획 진행 상태
  const pc = require('fs').readFileSync(py, 'utf8');
  chk('생성기: 첫 쿼리 현재 스키마 고정([L0], [U0-0]) + 원문 판 대조([L0-1], [U0-1])', /SCHEMA_SQL = 'ALTER SESSION SET CURRENT_SCHEMA = %s'/.test(pc) && /S\['L0'\] = SCHEMA_SQL/.test(pc) && /S\['U0-0'\] = SCHEMA_SQL/.test(pc) && /S\['L0-1'\] = version_sql/.test(pc) && /S\['U0-1'\] = version_sql/.test(pc));
  chk('생성기: 재실행 감시 [U4-M1]~[U4-M4] + 같은 JOB 다른 단계 + 계획 진행 상태 [L2-1]', ['U4-M1', 'U4-M2', 'U4-M3', 'U4-M4', 'L2-1'].every(k => pc.includes(`S['${k}']`)) && /side \+= \[p for p in re\.findall/.test(pc));
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
