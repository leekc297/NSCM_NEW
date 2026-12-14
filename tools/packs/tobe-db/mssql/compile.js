#!/usr/bin/env node
'use strict';
// tobeDb mssql 팩 DDL 컴파일 실행기(개선안 20261209014509_SELF, 2026-12-13)
//   부르는 곳 = tools/Harness/generative/g4_db.js --compile (pack.json tobeDb.compile)
//   입력, 결정 파일, 금지 접속 = tools/Harness/generative/ddl_compile.js 와 같음(compile_env.json > project.json generative.compileEnv, tobe·asis 금지)
//   실행 = GO 로 묶음을 나눠 트랜잭션 1개 안에서 실행하고 ROLLBACK. keep true 이고 오류 0 일 때만 COMMIT
//   스키마 = 접속 기본 스키마. 결정 schema 가 기본 스키마와 다르면 실행하지 않음(MSSQL 은 세션에서 스키마를 못 바꿈)
//   미측정 = 결정 없음, mode none, 금지 접속, AS-IS·사내 DB 와 같은 서버·DB, 접속 실패, DDL 파일 없음. gate false
//   출력 = <루트>/vibe/gen/db/compile_result.json. 결과 모양은 ddl_compile.js run() 과 같음
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const DC = require(path.join(ROOT, 'tools', 'Harness', 'generative', 'ddl_compile.js'));
const DB_DIR = DC.DB_DIR;
const FILES = ['00_common.sql', '01_tables.sql', '02_history_lang.sql', '03_constraints_indexes.sql'].map(n => `${DB_DIR}/${n}`)
  .concat(['10_auth.sql', '11_approval.sql', '12_header_approval.sql', '13_constraints_indexes.sql'].map(n => `vibe/gen/auth/${n}`));

const PY = String.raw`
import sys, json, os, re
try: sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
req = json.load(open(sys.argv[1], encoding='utf-8'))
stmts = []
for f in req['files']:
    txt = open(f, encoding='utf-8-sig').read()
    for b in re.split(r'(?im)^[ \t]*GO[ \t]*;?[ \t]*$', txt):
        if re.sub(r'(?m)^\s*--.*$', '', b).strip(): stmts.append({'file': os.path.basename(f), 'sql': b.strip()})
out = {'statements': len(stmts), 'errors': [], 'executed': 0, 'connected': False, 'committed': False}
def done():
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0)
if req.get('splitOnly'):
    out['list'] = stmts; done()
sys.path.insert(0, req['dbconnDir'])
import dbconn
def stop(why):
    out['connectError'] = why; done()
try:
    cfg = dbconn.load_cfg(); me = dbconn.resolve(req['conn'], cfg)
except Exception as e:
    stop(type(e).__name__ + ' ' + str(e)[:200])
if me['type'] != 'mssql': stop('접속 종류 ' + me['type'] + ': mssql 아님')
key = lambda r: (str(r.get('host')).lower(), str(r.get('port')), str(r.get('database')).lower())
for n in req['forbidden']:
    try: other = dbconn.resolve(n, cfg)
    except Exception: continue
    if other['type'] == 'mssql' and key(other) == key(me): stop("접속 '" + n + "' 와 같은 서버·DB 라 실행 안 함")
try:
    cx = dbconn.connect(req['conn'], cfg, write=True); cx.autocommit = False
except Exception as e:
    stop(dbconn.mask(str(e), cfg).splitlines()[0][:300])
cur = cx.cursor()
cur.execute('SELECT SCHEMA_NAME()'); out['schema'] = cur.fetchone()[0]
if req.get('schema') and str(out['schema']).upper() != req['schema'].upper():
    cx.close(); stop('기본 스키마 ' + str(out['schema']) + ' 가 결정 schema ' + req['schema'] + ' 와 다름')
out['connected'] = True
for i, s in enumerate(stmts):
    try:
        cur.execute(s['sql'])
        while cur.nextset(): pass
        out['executed'] += 1
    except Exception as e:
        msg = dbconn.mask(str(e.args[1] if len(e.args) > 1 else e), cfg).splitlines()[0][:300]
        out['errors'].append({'n': i + 1, 'file': s['file'], 'head': s['sql'][:120], 'error': msg})
        cur.execute('SELECT XACT_STATE()'); st = cur.fetchone()[0]
        if st == -1 or (st == 0 and out['executed']):
            out['stoppedAt'] = i + 1; break
if req.get('keep') and not out['errors']: cx.commit(); out['committed'] = True
else: cx.rollback()
cx.close(); done()
`;

function py(req) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mssql_compile_'));
  try {
    const f = path.join(tmp, 'req.json');
    fs.writeFileSync(f, JSON.stringify(Object.assign({ dbconnDir: path.join(ROOT, 'tools', 'DbConn'), forbidden: Object.keys(DC.FORBIDDEN_CONN) }, req)), 'utf8');
    const r = cp.spawnSync('python', ['-', f], { input: PY, encoding: 'utf8', windowsHide: true, timeout: 600000, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
    if (r.error) throw new Error(`python 실행 실패: ${r.error.message}`);
    const line = String(r.stdout || '').trim().split(/\r?\n/).pop() || '';
    if (r.status !== 0 || !line.startsWith('{')) throw new Error(`python 종료 ${r.status}: ${String(r.stderr || '').trim().split(/\r?\n/).slice(-2).join(' ')}`);
    return JSON.parse(line);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// 실행 여부 판정. 실행 못 하면 why 1줄
function plan(decision, files) {
  const env = decision && decision.env;
  if (!env) return { run: false, why: `컴파일 환경 결정 없음(${DB_DIR}/compile_env.json, project.json generative.compileEnv 둘 다 없음)` };
  const mode = String(env.mode || '').toLowerCase();
  if (mode === 'none') return { run: false, why: `결정 = 컴파일 안 함(${decision.from} mode none)` };
  if (mode !== 'conn') return { run: false, why: `결정 mode 값 모름: ${env.mode || '없음'} (none, conn)` };
  const conn = String(env.conn || '').trim();
  if (!conn) return { run: false, why: `결정 mode conn 인데 conn(접속 이름) 없음(${decision.from})` };
  const ban = DC.FORBIDDEN_CONN[conn.toLowerCase()];
  if (ban) return { run: false, why: `접속 '${conn}' = ${ban}. 시험 전용 접속을 tools/DbConn/dbconn.json 에 따로 등록해야 함` };
  if (!files.length) return { run: false, why: `DDL 파일 없음(${DB_DIR}/00~03 .sql). g4_db.js 먼저 실행` };
  return { run: true, conn, schema: env.schema ? String(env.schema) : '', keep: env.keep === true };
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const rel = FILES.filter(f => fs.existsSync(path.join(r, f)));
  const files = rel.map(f => path.join(r, f));
  const decision = DC.readDecision(r);
  const p = plan(decision, files);
  const out = { step: 'G4-compile', at: o.at || new Date().toISOString(), dialect: 'mssql', decisionFrom: decision.from, files: rel };
  const unmeasured = why => Object.assign(out, { run: false, measured: false, gate: false, status: 'unmeasured', why, statusText: `컴파일 미측정: ${why}` });
  if (!p.run) unmeasured(p.why);
  else {
    const res = (o.runner || py)({ files, conn: p.conn, schema: p.schema, keep: p.keep });
    if (!res.connected) unmeasured(`접속 '${p.conn}' 실패: ${res.connectError || '사유 없음'}`);
    else {
      const errs = res.errors || [];
      const pass = errs.length === 0 && res.executed === res.statements;
      Object.assign(out, { run: true, measured: true, conn: p.conn, schema: res.schema || '', statements: res.statements, executed: res.executed, errorCount: errs.length, errors: errs,
        stoppedAt: res.stoppedAt || null, kept: !!res.committed, gate: pass, status: pass ? 'pass' : 'fail',
        statusText: `컴파일 오류 ${errs.length}건 · 묶음 ${res.statements}개 실행 ${res.executed}개${res.stoppedAt ? ` · ${res.stoppedAt}번째에서 멈춤(뒤 묶음 미실행)` : ''}` });
    }
  }
  fs.mkdirSync(path.join(r, DB_DIR), { recursive: true });
  fs.writeFileSync(path.join(r, DB_DIR, 'compile_result.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
  return out;
}

module.exports = { plan, run, py };
