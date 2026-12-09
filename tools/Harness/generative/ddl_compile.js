// G4 DDL 컴파일 실행 경로(개선안 20261208230523_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6 G4 게이트 'DB 팩 컴파일'
//          tools/packs/tobe-db/oracle19c/pack.json tobeDb.note 'selftest 는 표본 문자열 검사만 함. 사내 DB 접속과 쓰기 없음'
//   입력 = <루트>/vibe/gen/db/db_design.json(g4_db.js 결과) + 00~03 .sql · <루트>/vibe/gen/auth/10~13 .sql(있으면)
//          컴파일 환경 결정 = <루트>/vibe/gen/db/compile_env.json > project.json generative.compileEnv
//            { "mode": "none" | "conn", "conn": "<tools/DbConn/dbconn.json 접속 이름>", "schema": "<시험 스키마, 없으면 접속 기본>",
//              "keep": false, "decidedBy": "", "at": "" }
//   실행 = mode conn + 방언 oracle19c 일 때만. 시험 스키마에 문장마다 실행하고 오류를 모음. 끝나면 이번에 만든 객체를 거꾸로 지움(keep true 면 남김)
//          임시 스키마는 만들지 않음(사용자 생성 권한 필요). 결정에 적은 스키마 안에서 만든 객체만 지움
//   미측정 = 결정 없음, mode none, 금지 접속(사내 DB 'tobe', 읽기 전용 'asis'), 접속 이름 없음, 방언 mssql(실행기 없음), DDL 파일 없음, 접속 실패
//            결과 status unmeasured, gate false, why 1줄. 게이트를 통과로 쓰지 않음
//   출력 = <루트>/vibe/gen/db/compile_result.json · db_design.json compile 칸 갱신
//   종료 코드 0 = 컴파일 오류 0(게이트 통과) · 1 = 컴파일 오류 있음 · 3 = 컴파일 미측정 · 2 = 오류
//   사용: node ddl_compile.js <프로젝트 루트> [--json] · node ddl_compile.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const DB_DIR = 'vibe/gen/db';
const AUTH_DIR = 'vibe/gen/auth';
const DB_FILES = ['00_common.sql', '01_tables.sql', '02_history_lang.sql', '03_constraints_indexes.sql'];
const AUTH_FILES = ['10_auth.sql', '11_approval.sql', '12_header_approval.sql', '13_constraints_indexes.sql'];
// 사내 DB(ZIOUI1) 쓰기 금지 · AS-IS 는 읽기 전용. 결정에 적어도 실행하지 않음
const FORBIDDEN_CONN = { tobe: '사내 DB(ZIOUI1) 접속이라 쓰기 금지', asis: 'AS-IS 읽기 전용 접속' };
const REPO = path.resolve(__dirname, '..', '..', '..');
const DBCONN_DIR = path.join(REPO, 'tools', 'DbConn');

const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));

// 컴파일 환경 결정 읽기. 근거 경로를 같이 돌려줌
function readDecision(root) {
  const f = path.join(root, DB_DIR, 'compile_env.json');
  if (fs.existsSync(f)) return { env: readJson(f), from: `${DB_DIR}/compile_env.json` };
  const pj = path.join(root, 'vibe', 'project.json');
  if (fs.existsSync(pj)) {
    const p = readJson(pj);
    const g = (p.generative && typeof p.generative === 'object') ? p.generative : p;
    if (g.compileEnv && typeof g.compileEnv === 'object') return { env: g.compileEnv, from: 'vibe/project.json generative.compileEnv' };
  }
  return { env: null, from: '' };
}

// 실행 여부 판정. 실행 못 하면 why 1줄
function plan(decision, dialect, files) {
  const env = decision && decision.env;
  if (!env) return { run: false, why: `컴파일 환경 결정 없음(${DB_DIR}/compile_env.json, project.json generative.compileEnv 둘 다 없음)` };
  const mode = String(env.mode || '').toLowerCase();
  if (mode === 'none') return { run: false, why: `결정 = 컴파일 안 함(${decision.from} mode none)` };
  if (mode !== 'conn') return { run: false, why: `결정 mode 값 모름: ${env.mode || '없음'} (none, conn)` };
  const conn = String(env.conn || '').trim();
  if (!conn) return { run: false, why: `결정 mode conn 인데 conn(접속 이름) 없음(${decision.from})` };
  if (FORBIDDEN_CONN[conn.toLowerCase()]) return { run: false, why: `접속 '${conn}' = ${FORBIDDEN_CONN[conn.toLowerCase()]}. 시험 전용 접속을 tools/DbConn/dbconn.json 에 따로 등록해야 함` };
  if (dialect !== 'oracle19c') return { run: false, why: `방언 ${dialect || '없음'} 컴파일 실행기 없음(oracle19c 만 있음)` };
  if (!files.length) return { run: false, why: `DDL 파일 없음(${DB_DIR}/00~03 .sql). g4_db.js 먼저 실행` };
  if (env.schema && !/^[A-Za-z][A-Za-z0-9_$#]{0,127}$/.test(String(env.schema))) return { run: false, why: `시험 스키마 이름 형식 아님: ${env.schema}` };
  return { run: true, conn, schema: env.schema ? String(env.schema).toUpperCase() : '', keep: env.keep === true };
}

// 문장에서 만든 객체(지울 대상) 뽑기
function createdObject(sql) {
  const s = String(sql).replace(/^\s*--.*$/mg, '').trim();
  const m = s.match(/^CREATE\s+(?:OR\s+REPLACE\s+)?(?:GLOBAL\s+TEMPORARY\s+)?(?:UNIQUE\s+|BITMAP\s+)?(TABLE|INDEX|SEQUENCE|VIEW|SYNONYM|PACKAGE\s+BODY|PACKAGE|PROCEDURE|FUNCTION|TRIGGER|TYPE)\s+("?[A-Za-z0-9_$#."]+"?)/i);
  if (!m) return null;
  return { type: m[1].toUpperCase().replace(/\s+/g, ' '), name: m[2].replace(/"/g, '').toUpperCase() };
}

// 지우는 순서 = 만든 순서의 반대. 표는 CASCADE CONSTRAINTS PURGE
function dropSql(obj) {
  if (obj.type === 'TABLE') return `DROP TABLE ${obj.name} CASCADE CONSTRAINTS PURGE`;
  if (obj.type === 'PACKAGE BODY') return null; // PACKAGE 를 지우면 같이 지워짐
  return `DROP ${obj.type} ${obj.name}`;
}

const PY = String.raw`
import sys, json, os, re
try: sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
req = json.load(open(sys.argv[1], encoding='utf-8'))
sys.path.insert(0, req['dbconnDir'])
import run_sql
stmts = []
for f in req['files']:
    txt = open(f, encoding='utf-8-sig').read()
    for kind, body in run_sql.split_script(txt, {}):
        if body.strip(): stmts.append({'file': os.path.basename(f), 'kind': kind, 'sql': body})
out = {'statements': len(stmts), 'errors': [], 'executed': 0, 'connected': False}
if req.get('splitOnly'):
    out['list'] = stmts; print(json.dumps(out, ensure_ascii=False)); sys.exit(0)
import dbconn
try:
    cx = dbconn.connect(req['conn'], dbconn.load_cfg(), write=True)
except Exception as e:
    out['connectError'] = dbconn.mask(str(e)) if hasattr(dbconn, 'mask') else type(e).__name__
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0)
out['connected'] = True
cur = cx.cursor()
if req.get('schema'): cur.execute('ALTER SESSION SET CURRENT_SCHEMA=' + req['schema'])
created = []
for i, s in enumerate(stmts):
    try:
        cur.execute(s['sql']); out['executed'] += 1
        if s['kind'] == 'block':
            m = re.match(r'\s*CREATE\s+(?:OR\s+REPLACE\s+)?(PACKAGE\s+BODY|PACKAGE|PROCEDURE|FUNCTION|TRIGGER|TYPE)\s+"?([\w$#.]+)', s['sql'], re.I)
            if m:
                cur.execute("SELECT line, position, text FROM all_errors WHERE owner = SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') AND name = :n AND type = :t ORDER BY sequence", n=m.group(2).split('.')[-1].upper(), t=re.sub(r'\s+', ' ', m.group(1).upper()))
                errs = cur.fetchall()
                if errs: out['errors'].append({'n': i + 1, 'file': s['file'], 'head': s['sql'][:120], 'error': '; '.join(f'{l}/{p} {t.strip()}' for l, p, t in errs[:5])})
        created.append(i)
    except Exception as e:
        out['errors'].append({'n': i + 1, 'file': s['file'], 'head': s['sql'][:120], 'error': str(e).splitlines()[0][:300]})
out['createdIdx'] = created
cx.commit()
print(json.dumps(out, ensure_ascii=False))
cx.close()
`;

const PY_DROP = String.raw`
import sys, json
try: sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
req = json.load(open(sys.argv[1], encoding='utf-8'))
sys.path.insert(0, req['dbconnDir'])
import dbconn
cx = dbconn.connect(req['conn'], dbconn.load_cfg(), write=True); cur = cx.cursor()
if req.get('schema'): cur.execute('ALTER SESSION SET CURRENT_SCHEMA=' + req['schema'])
res = []
for s in req['drops']:
    try: cur.execute(s); res.append({'sql': s, 'ok': True})
    except Exception as e: res.append({'sql': s, 'ok': False, 'error': str(e).splitlines()[0][:200]})
cx.close()
print(json.dumps(res, ensure_ascii=False))
`;

function py(code, req, timeoutMs) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ddl_compile_'));
  const reqFile = path.join(tmp, 'req.json');
  try {
    fs.writeFileSync(reqFile, JSON.stringify(Object.assign({ dbconnDir: DBCONN_DIR }, req)), 'utf8');
    const r = cp.spawnSync('python', ['-', reqFile], { input: code, encoding: 'utf8', timeout: timeoutMs || 600000, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
    if (r.error) throw new Error(`python 실행 실패: ${r.error.message}`);
    const line = String(r.stdout || '').trim().split(/\r?\n/).pop() || '';
    if (r.status !== 0 || !line.startsWith('{') && !line.startsWith('[')) throw new Error(`python 종료 ${r.status}: ${String(r.stderr || '').trim().split(/\r?\n/).slice(-2).join(' ')}`);
    return JSON.parse(line);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

function ddlFiles(root) {
  const a = DB_FILES.map(n => path.join(root, DB_DIR, n)).filter(f => fs.existsSync(f));
  if (!a.length) return [];
  return a.concat(AUTH_FILES.map(n => path.join(root, AUTH_DIR, n)).filter(f => fs.existsSync(f)));
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const at = o.at || new Date().toISOString();
  const designFile = path.join(r, DB_DIR, 'db_design.json');
  const design = fs.existsSync(designFile) ? readJson(designFile) : null;
  const dialect = design && design.dialect ? design.dialect : '';
  const files = ddlFiles(r);
  const decision = readDecision(r);
  const p = plan(decision, dialect, files);
  const base = { step: 'G4-compile', at, dialect, decisionFrom: decision.from, files: files.map(f => path.relative(r, f).replace(/\\/g, '/')) };
  let out;
  if (!p.run) {
    out = Object.assign(base, { run: false, measured: false, gate: false, status: 'unmeasured', why: p.why, statusText: `컴파일 미측정: ${p.why}` });
  } else {
    const runner = o.runner || py;
    const res = runner(PY, { files, conn: p.conn, schema: p.schema });
    if (!res.connected) {
      const why = `접속 '${p.conn}' 실패: ${res.connectError || '사유 없음'}`;
      out = Object.assign(base, { run: false, measured: false, gate: false, status: 'unmeasured', conn: p.conn, schema: p.schema, statements: res.statements, why, statusText: `컴파일 미측정: ${why}` });
    } else {
      const created = res.createdIdx || []; // 성공한 문장 순서
      const list = runner(PY, { files, splitOnly: true }).list || [];
      const objs = created.map(i => list[i] && createdObject(list[i].sql)).filter(Boolean);
      let dropped = [];
      if (!p.keep && objs.length) {
        const drops = objs.slice().reverse().map(dropSql).filter(Boolean);
        dropped = runner(PY_DROP, { conn: p.conn, schema: p.schema, drops });
      }
      const errs = res.errors || [];
      const dropFail = dropped.filter(d => !d.ok);
      out = Object.assign(base, {
        run: true, measured: true, conn: p.conn, schema: p.schema || '(접속 기본)', statements: res.statements, executed: res.executed,
        errorCount: errs.length, errors: errs, created: objs.length, kept: p.keep, dropped: dropped.length - dropFail.length, dropFailed: dropFail,
        gate: errs.length === 0, status: errs.length === 0 ? 'pass' : 'fail',
        statusText: errs.length === 0 ? `컴파일 오류 0 · 문장 ${res.statements}개 실행 ${res.executed}개` : `컴파일 오류 ${errs.length}건 · 문장 ${res.statements}개`,
      });
    }
  }
  fs.mkdirSync(path.join(r, DB_DIR), { recursive: true });
  fs.writeFileSync(path.join(r, DB_DIR, 'compile_result.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
  if (design) {
    design.compile = { run: out.run, measured: out.measured, gate: out.gate, status: out.status, why: out.why || out.statusText, at, result: `${DB_DIR}/compile_result.json` };
    fs.writeFileSync(designFile, JSON.stringify(design, null, 2) + '\n', 'utf8');
  }
  return out;
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const f1 = ['x.sql'];
  ok(!plan({ env: null }, 'oracle19c', f1).run, 'C1 결정 없음 = 미측정');
  ok(!plan({ env: { mode: 'none' }, from: 'x' }, 'oracle19c', f1).run, 'C2 mode none = 미측정');
  const fb = plan({ env: { mode: 'conn', conn: 'tobe' }, from: 'x' }, 'oracle19c', f1);
  ok(!fb.run && /사내 DB/.test(fb.why), 'C3 사내 DB 접속 = 실행 안 함');
  ok(!plan({ env: { mode: 'conn', conn: 'gen_local' }, from: 'x' }, 'mssql', f1).run, 'C4 mssql = 실행기 없음 미측정');
  ok(!plan({ env: { mode: 'conn', conn: 'gen_local', schema: 'A;DROP' }, from: 'x' }, 'oracle19c', f1).run, 'C5 스키마 이름 형식 아님 = 실행 안 함');
  ok(plan({ env: { mode: 'conn', conn: 'gen_local', schema: 'gen_t' }, from: 'x' }, 'oracle19c', f1).schema === 'GEN_T', 'C6 결정 conn = 실행, 스키마 대문자');
  const o1 = createdObject('CREATE TABLE ITEM (\n ITEM_CD VARCHAR2(20) NOT NULL)');
  const o2 = createdObject('CREATE UNIQUE INDEX IX_ITEM_01 ON ITEM (ITEM_CD)');
  ok(o1 && o1.type === 'TABLE' && o1.name === 'ITEM' && o2 && o2.type === 'INDEX' && !createdObject('ALTER TABLE ITEM ADD CONSTRAINT FK1'), 'C7 만든 객체 뽑기(표, 인덱스) · ALTER 제외');
  ok(dropSql(o1) === 'DROP TABLE ITEM CASCADE CONSTRAINTS PURGE', 'C8 표 지우기 문장');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ddl_compile_st_'));
  try {
    fs.mkdirSync(path.join(dir, DB_DIR), { recursive: true });
    fs.writeFileSync(path.join(dir, DB_DIR, 'db_design.json'), JSON.stringify({ step: 'G4', dialect: 'oracle19c', compile: { run: false } }));
    fs.writeFileSync(path.join(dir, DB_DIR, '01_tables.sql'), '-- t\nCREATE TABLE ITEM (\n  ITEM_CD VARCHAR2(20) NOT NULL,\n  CONSTRAINT PK_ITEM PRIMARY KEY (ITEM_CD)\n);\nCREATE INDEX IX_ITEM_01 ON ITEM (ITEM_CD);\n');
    const u = run(dir, { at: 'T' });
    ok(u.status === 'unmeasured' && u.gate === false && /결정 없음/.test(u.why) && readJson(path.join(dir, DB_DIR, 'db_design.json')).compile.status === 'unmeasured', 'C9 결정 없는 프로젝트 = 미측정, gate false, db_design.json compile 갱신');
    let sp = null;
    try { sp = py(PY, { files: [path.join(dir, DB_DIR, '01_tables.sql')], splitOnly: true }, 60000); } catch (e) { sp = { err: e.message }; }
    ok(sp && sp.statements === 2 && createdObject(sp.list[0].sql).name === 'ITEM', `C10 run_sql.split_script 로 문장 2개 나눔${sp && sp.err ? ' · ' + sp.err : ''}`);
    fs.writeFileSync(path.join(dir, DB_DIR, 'compile_env.json'), JSON.stringify({ mode: 'conn', conn: 'gen_local', schema: 'GEN_T' }));
    const calls = [];
    const fake = (code, req) => {
      calls.push(req);
      if (req.splitOnly) return py(PY, req, 60000);
      if (req.drops) return req.drops.map(s => ({ sql: s, ok: true }));
      return { connected: true, statements: 2, executed: 2, errors: [], createdIdx: [0, 1] };
    };
    const m = run(dir, { at: 'T', runner: fake });
    const dropReq = calls.find(c => c.drops);
    ok(m.status === 'pass' && m.gate === true && dropReq && dropReq.drops[0] === 'DROP INDEX IX_ITEM_01' && dropReq.drops[1] === 'DROP TABLE ITEM CASCADE CONSTRAINTS PURGE', 'C11 가짜 접속 오류 0 = 통과, 만든 객체 거꾸로 지움');
    const fake2 = (code, req) => req.splitOnly ? py(PY, req, 60000) : (req.drops ? [] : { connected: true, statements: 2, executed: 1, errors: [{ n: 2, error: 'ORA-00942' }], createdIdx: [0] });
    const e = run(dir, { at: 'T', runner: fake2 });
    ok(e.status === 'fail' && e.gate === false && e.errorCount === 1, 'C12 컴파일 오류 1건 = 실패');
    const e2 = run(dir, { at: 'T', runner: () => ({ connected: false, statements: 2, connectError: 'KeyError gen_local' }) });
    ok(e2.status === 'unmeasured' && e2.gate === false && /접속 'gen_local' 실패/.test(e2.why), 'C13 접속 실패 = 미측정, gate false');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const root = args.find(x => !x.startsWith('--'));
  if (!root) { console.error('사용: node ddl_compile.js <프로젝트 루트> [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root);
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else console.log(`G4 DDL 컴파일 ${res.status === 'pass' ? '통과' : res.status === 'fail' ? '실패' : '미측정'} · ${res.statusText}`);
    process.exit(res.status === 'pass' ? 0 : res.status === 'fail' ? 1 : 3);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { DB_DIR, FORBIDDEN_CONN, readDecision, plan, createdObject, dropSql, run, selftest };
