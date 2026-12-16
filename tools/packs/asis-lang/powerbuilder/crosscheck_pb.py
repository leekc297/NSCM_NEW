#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""PowerBuilder 해석기 교차검증: 구현 A(parser/*.js) 와 구현 B(parser_py/pb_parse.py) 결과를 파일, 종류, 행 단위로 비교.

개선안 20261204230924_SELF(2026-12-04). 근거 tools/packs/contract_v1.json 44행 crosscheck, samwon_tool_review.md 72행.

하는 일
  - 원천 폴더의 PowerBuilder 내보낸 파일(srd srw sru srm sra srf srs srp srj, zip 등 다른 확장자 제외)을 파일마다
    구현 A(node, pbscript.parseFile / srd.parseSrdFile) 와 구현 B(pb_parse.parse_file) 로 각각 해석
  - 두 결과를 같은 사실 행(종류별 키)으로 바꿔 집합 비교. 한쪽에만 있는 행 = 차이 행
  - 차이 행마다 원인 분류(CAUSES 규칙. 규칙에 안 맞으면 '원인 미분류')
  - 출력 <out>/crosscheck.json (요약, 종류 정의, 맞춤 규칙, 종류별 행 수, 차이 행 목록과 원인)

맞춤 규칙(NORMALIZE): 두 구현이 같은 사실을 다른 표기로 내는 곳만 맞춤. 사실 자체를 빼는 맞춤은 하지 않음.

사용
  python -u crosscheck_pb.py --root <asis_source> --out <폴더> [--limit N] [--only srw,sru]
  python -u crosscheck_pb.py --selftest
종료 코드 0 = 차이 0, 1 = 차이 있음, 2 = 실행 불가(폴더, node 없음)
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
PARSER_A = os.path.join(HERE, 'parser')
PARSER_B = os.path.join(HERE, 'parser_py')
EXTS = ('srd', 'srw', 'sru', 'srm', 'sra', 'srf', 'srs', 'srp', 'srj')
SCRIPT_EXTS = ('srw', 'sru', 'srm', 'sra', 'srf', 'srs')
TRUNC_SIZE = 32770
DIFF_KEEP = 20000  # crosscheck.json 에 싣는 차이 행 상한. 넘으면 종류별 건수는 그대로, 행은 앞부분만

# 종류 정의: 키 열(행 동일 판정), 대상 형식
KINDS = {
    'file': ('파일 기본(줄 수, 인코딩, sha256, 잘림)', ('lines', 'encoding', 'sha256', 'truncated'), EXTS),
    'class': ('클래스 이름과 조상', ('name', 'ancestor'), SCRIPT_EXTS),
    'control': ('type 블록 컨트롤(이름, 클래스, 부모, 줄)', ('name', 'type', 'parent', 'line'), SCRIPT_EXTS),
    'event_script': ('이벤트 스크립트(대상, 이벤트, 줄)', ('target', 'event', 'line'), SCRIPT_EXTS),
    'event_decl': ('이벤트 선언(대상, 이벤트, 줄)', ('target', 'event', 'line'), SCRIPT_EXTS),
    'function': ('함수, 서브루틴(이름, 종류, 줄, 끝 줄)', ('name', 'kind', 'line', 'end_line'), SCRIPT_EXTS),
    'variable': ('변수 블록 선언 줄', ('line',), SCRIPT_EXTS),
    'external': ('type prototypes 외부 함수 선언 줄', ('line', 'name'), SCRIPT_EXTS),
    'struct_field': ('구조체 필드(이름, 줄)', ('name', 'line'), SCRIPT_EXTS),
    'unclosed': ('끝 줄 없는 스크립트(시작 줄)', ('line',), SCRIPT_EXTS),
    'sql': ('임베디드 SQL 문장(시작 줄, 분류)', ('line', 'cat'), SCRIPT_EXTS),
    'sql_sp': ('SP 선언 SP 이름', ('line', 'sp'), SCRIPT_EXTS),
    'sql_tables': ('임베디드 SQL 참조 테이블', ('line', 'tables'), SCRIPT_EXTS),
    'retrieve': ('retrieve 호출(대상, 줄)', ('target', 'line'), SCRIPT_EXTS),
    'update': ('update 호출(대상, 줄)', ('target', 'line'), SCRIPT_EXTS),
    'dataobject': ('dataobject 문자열 대입(대상, DW, 줄)', ('target', 'dw', 'line'), SCRIPT_EXTS),
    'open': ('창 열기 함수 호출(함수, 줄)', ('fn', 'line'), SCRIPT_EXTS),
    'messagebox': ('messagebox 호출 줄', ('line',), SCRIPT_EXTS),
    'dw_release': ('DataWindow 판', ('release',), ('srd',)),
    'dw_source': ('DataWindow 데이터 원천 분류와 SP 이름', ('cat', 'sp'), ('srd',)),
    'dw_tables': ('DataWindow SQL 참조 테이블', ('tables',), ('srd',)),
    'dw_update': ('DataWindow 갱신 테이블, updatewhere', ('table', 'updatewhere'), ('srd',)),
    'dw_arg': ('DataWindow 인자(순서, 이름, 형)', ('seq', 'name', 'type'), ('srd',)),
    'dw_column': ('DataWindow 열(순서, 이름, dbname, key)', ('seq', 'name', 'dbname', 'key'), ('srd',)),
    'dw_column_ctl': ('DataWindow 열 표시 컨트롤 줄', ('seq', 'line'), ('srd',)),
    'dw_dddw': ('DataWindow 열 DDDW 이름', ('seq', 'dddw'), ('srd',)),
    'dw_compute': ('DataWindow 계산 열(이름, 줄)', ('name', 'line'), ('srd',)),
    'pipe_source': ('파이프라인 원천 이름', ('name',), ('srp',)),
    'pipe_tables': ('파이프라인 조회 SQL 참조 테이블', ('tables',), ('srp',)),
    'pipe_dest': ('파이프라인 대상 테이블', ('name',), ('srp',)),
    'pipe_dest_col': ('파이프라인 대상 열 이름', ('name',), ('srp',)),
    'srj_entry': ('빌드 설정 줄(줄, 키, 값)', ('line', 'key', 'value'), ('srj',)),
}

NORMALIZE = [
    'N1 이름, 클래스, 대상, 함수 이름은 소문자로 비교(PowerBuilder 이름은 대소문자 구분 없음)',
    'N2 줄 수: A = split(\'\\n\') 개수, B = 줄바꿈 수 + 끝 줄바꿈 없으면 1. A 는 파일이 줄바꿈으로 끝나면 1 을 뺌',
    'N3 인코딩 표기: B utf-8-sig = A utf-8-bom',
    'N4 SQL 분류: SELECT, INSERT, UPDATE, DELETE = DML:<동사>, 커서 선언 = CURSOR, 프로시저 선언 = SP, '
    'execute immediate, prepare, execute dynamic, dynamic cursor/procedure 선언 = DYNAMIC, execute <이름> = EXEC, '
    'open, close, fetch = CURSOR_OP, commit, rollback = TXN:<동사>, connect, disconnect = TXN:CONNECT',
    'N5 테이블, SP 이름: 대문자, [ ] " 제거, 순서 무시(정렬)',
    'N6 DataWindow 원천 분류: SP, PBSELECT, SQL, NONE. B 의 첫 단어 분류(SELECT 등)는 SQL',
    'N7 이름 없는 계산 열: A 빈 이름 = B compute_<줄>',
    'N8 B 의 DDDW 칸 값 values(코드값 목록)은 DDDW 이름이 아니라 비교에서 뺌',
    'N9 B 의 dataobject 대입은 문자열 값만(변수 대입은 A 가 행을 내지 않음)',
    'N10 messagebox: B 의 f_messagebox* 는 함수 호출(call) 행에 있어 call 행 이름으로 셈',
    'N11 테이블, SP 이름 앞 기본 스키마 dbo. 는 뺌(A 는 빼고 B 는 둠. MSSQL 기본 스키마 dbo 라 같은 객체)',
]

# ---------------------------------------------------------------- 구현 A 실행(node)
JS_DUMP = r"""
'use strict';
const fs = require('fs');
const path = require('path');
const dir = process.argv[2];
const listFile = process.argv[3];
const P = require(path.join(dir, 'pbscript'));
const D = require(path.join(dir, 'srd'));
const S = require(path.join(dir, 'sql'));
const files = fs.readFileSync(listFile, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const out = fs.openSync(process.argv[4], 'w');
const lc = s => String(s || '').toLowerCase();
for (const f of files) {
  const ext = path.extname(f).slice(1).toLowerCase();
  const rec = { file: path.basename(f), ext };
  try {
    const buf = fs.readFileSync(f);
    rec.bytes = buf.length;
    rec.endsNl = buf.length > 0 && buf[buf.length - 1] === 0x0a;
    if (ext === 'srd') {
      // 파일 정보는 factpack.js fileInfoOf 와 같은 방식
      const crypto = require('crypto');
      rec.lines = buf.toString('utf8').split('\n').length;
      rec.encoding = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf ? 'utf-8-bom' : 'utf-8';
      rec.sha256 = crypto.createHash('sha256').update(buf).digest('hex');
      rec.truncated = buf.length === P.TRUNCATED_SIZE;
      const dw = D.parseSrdFile(f, { truncated: rec.truncated });
      rec.dw = {
        release: dw.release, sqlKind: dw.sqlKind, sp: dw.sp, sql: dw.sql,
        tables: dw.sqlKind === 'SP' ? [] : S.extractTables(dw.sql || ''),
        update: dw.updateTableRaw, updatewhere: dw.updatewhere,
        args: dw.args.map(a => [a.name, a.type]),
        columns: dw.columns.map((c, i) => ({ seq: i + 1, name: c.name, dbname: c.dbname, key: c.key, line: c.controlLine, dddw: c.dddw ? c.dddw.name : '' })),
        computes: dw.computes.map(c => ({ name: c.name, line: c.line })),
      };
    } else {
      const o = P.parseFile(f, {});
      rec.lines = o.file.lines; rec.encoding = o.file.encoding; rec.sha256 = o.file.sha256;
      rec.truncated = o.file.truncatedBySize; rec.parseError = o.file.parseError;
      if (ext === 'srp') {
        rec.pipe = (o.sections || []).map(s => ({ name: s.name, attrs: s.attrs, tables: s.tables || [], columns: s.columns.map(c => c.name || '') }));
      } else if (ext === 'srj') {
        rec.entries = (o.entries || []).map(e => [e.line, e.key, e.value]);
      } else {
        rec.name = o.name; rec.ancestor = o.ancestor;
        rec.controls = (o.controls || []).map(c => [c.name, c.inherited ? c.ancestorObject + '`' + c.ancestorControl : c.cls, c.within, c.line]);
        rec.decls = [];
        for (const h of [o, ...(o.controls || [])]) for (const d of h.declaredEvents || []) rec.decls.push([d.owner, d.name, d.line]);
        rec.events = (o.events || []).map(e => [e.owner, e.name, e.line]);
        rec.functions = (o.functions || []).map(fn => [fn.name, fn.fnKind, fn.line, fn.endLine || 0]);
        rec.variables = (o.variables || []).map(v => [v.scope, v.line, v.text]);
        rec.prototypes = (o.prototypes || []).map(v => [v.scope, v.line, v.text]);
        rec.fields = [];
        for (const h of [o, ...(o.controls || [])]) for (const fd of h.fields || []) rec.fields.push([h === o ? '' : h.name, fd.name, fd.line]);
        rec.unclosed = (o.unclosed || []).map(u => u.line);
        rec.sql = []; rec.retrieves = []; rec.updates = []; rec.dataobjects = []; rec.opens = []; rec.msgs = [];
        for (const s of [...(o.events || []), ...(o.functions || [])]) {
          const an = s.analysis;
          for (const st of an.statements) rec.sql.push({ kind: st.kind, line: st.line, sp: st.sp || '', tables: st.tables || [], text: String(st.text).slice(0, 80) });
          for (const r of an.retrieves) rec.retrieves.push([r.target, r.line]);
          for (const r of an.updates) rec.updates.push([r.target, r.line]);
          for (const r of an.dataobjects) rec.dataobjects.push([r.target, r.dw, r.line]);
          for (const r of an.openCalls) rec.opens.push([r.fn, r.line]);
          for (const r of an.messages) rec.msgs.push([r.fn, r.line]);
        }
      }
    }
  } catch (e) {
    rec.error = String(e && e.stack || e).slice(0, 400);
  }
  fs.writeSync(out, JSON.stringify(rec) + '\n');
}
fs.closeSync(out);
"""


def run_a(files, timeout=900):
    """구현 A 결과 {파일 이름: rec}."""
    node = shutil.which('node')
    if not node:
        raise RuntimeError('node 없음')
    tmp = tempfile.mkdtemp(prefix='pbxc_')
    try:
        js = os.path.join(tmp, 'dump.js')
        lst = os.path.join(tmp, 'files.txt')
        outp = os.path.join(tmp, 'a.jsonl')
        with open(js, 'w', encoding='utf-8') as f:
            f.write(JS_DUMP)
        with open(lst, 'w', encoding='utf-8') as f:
            f.write('\n'.join(files))
        p = subprocess.run([node, js, PARSER_A, lst, outp], capture_output=True, text=True, encoding='utf-8',
                           errors='replace', timeout=timeout)
        if p.returncode != 0:
            raise RuntimeError('구현 A 실행 실패 rc=%s %s' % (p.returncode, (p.stderr or '')[-800:]))
        res = {}
        with open(outp, encoding='utf-8') as f:
            for ln in f:
                if ln.strip():
                    r = json.loads(ln)
                    res[r['file']] = r
        return res
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def load_b():
    if PARSER_B not in sys.path:
        sys.path.insert(0, PARSER_B)
    import pb_parse  # noqa: E402
    return pb_parse


# ---------------------------------------------------------------- 맞춤 함수
def lo(s):
    return str(s or '').strip().lower()


def sp_norm(n):
    n = str(n or '').replace('[', '').replace(']', '').replace('"', '').strip().upper()
    return n[4:] if n.startswith('DBO.') else n


def tab_norm(names):
    out = set()
    for n in names or []:
        n = sp_norm(n)
        if n:
            out.add(n)
    return ';'.join(sorted(out))


def a_sql_cat(st):
    k = st['kind']
    t = st.get('text', '')
    if k in ('SELECT', 'INSERT', 'UPDATE', 'DELETE'):
        return 'DML:' + k
    if k in ('SP', 'CURSOR'):
        if re.match(r'declare\s+\S+\s+dynamic\b', t, re.I):
            return 'DYNAMIC'
        return k
    if k == 'DYNAMIC':
        return 'DYNAMIC'
    if k == 'EXEC':
        return 'DYNAMIC' if re.match(r'execute\s+dynamic\b', t, re.I) else 'EXEC'
    if k in ('OPEN', 'CLOSE', 'FETCH'):
        return 'CURSOR_OP'
    if k in ('COMMIT', 'ROLLBACK'):
        return 'TXN:' + k
    if k in ('CONNECT', 'DISCONNECT'):
        return 'TXN:CONNECT'
    return k


def b_sql_cat(act, raw):
    k = act['kind']
    if k == 'sql':
        if re.match(r'declare\b', raw, re.I):
            return 'CURSOR'
        w = re.match(r'\s*\(?\s*(\w+)', raw)
        w = w.group(1).upper() if w else ''
        return 'DML:' + w
    return {'sp': 'SP', 'dynamic_sql': 'DYNAMIC', 'sp_exec': 'EXEC', 'cursor': 'CURSOR_OP',
            'commit': 'TXN:COMMIT', 'rollback': 'TXN:ROLLBACK', 'connect': 'TXN:CONNECT'}.get(k, k.upper())


SQL_ACT = ('sql', 'sp', 'dynamic_sql', 'sp_exec', 'commit', 'rollback', 'connect', 'cursor')


def facts_a(r):
    """구현 A rec → {kind: set(tuple)}."""
    F = defaultdict(set)
    ext = r['ext']
    if r.get('error'):
        F['error'].add(('A 예외', r['error'][:200]))
        return F
    lines = r.get('lines', 0) - (1 if r.get('endsNl') else 0)
    F['file'].add((str(lines), r.get('encoding', ''), r.get('sha256', ''), 'Y' if r.get('truncated') else ''))
    if ext == 'srd':
        d = r['dw']
        F['dw_release'].add((str(d['release'] or ''),))
        cat = 'SP' if d['sqlKind'] == 'SP' else 'PBSELECT' if d['sqlKind'] == 'PBSELECT' else \
            'SQL' if d['sqlKind'] == 'SQL' else 'NONE'
        F['dw_source'].add((cat, sp_norm(d['sp']) if cat == 'SP' else ''))
        if cat in ('SQL', 'PBSELECT'):
            F['dw_tables'].add((tab_norm(d['tables']),))
        if d['update']:
            F['dw_update'].add((d['update'].strip().upper(), str(d['updatewhere'])))
        for i, (n, t) in enumerate(d['args'], 1):
            F['dw_arg'].add((str(i), lo(n), lo(t)))
        for c in d['columns']:
            F['dw_column'].add((str(c['seq']), lo(c['name']), lo(c['dbname']), 'Y' if c['key'] else ''))
            if c['line']:
                F['dw_column_ctl'].add((str(c['seq']), str(c['line'])))
            if c['dddw']:
                F['dw_dddw'].add((str(c['seq']), lo(c['dddw'])))
        for c in d['computes']:
            F['dw_compute'].add((lo(c['name']) or 'compute_%d' % c['line'], str(c['line'])))
        return F
    if ext == 'srp':
        for s in r.get('pipe', []):
            if s['name'] == 'SOURCE':
                F['pipe_source'].add((lo(s['attrs'].get('name', '')),))
            elif s['name'] == 'RETRIEVE':
                F['pipe_tables'].add((tab_norm(s['tables']),))
            elif s['name'] == 'DESTINATION':
                F['pipe_dest'].add((lo(s['attrs'].get('name', '')),))
                for c in s['columns']:
                    F['pipe_dest_col'].add((lo(c),))
        return F
    if ext == 'srj':
        for ln, k, v in r.get('entries', []):
            F['srj_entry'].add((str(ln), k.upper(), v))
        return F
    F['class'].add((lo(r.get('name')), lo(r.get('ancestor'))))
    for n, t, p, ln in r.get('controls', []):
        F['control'].add((lo(n), lo(t), lo(p), str(ln)))
    for o, n, ln in r.get('events', []):
        F['event_script'].add((lo(o), lo(n), str(ln)))
    for o, n, ln in r.get('decls', []):
        F['event_decl'].add((lo(o), lo(n), str(ln)))
    for n, k, ln, e in r.get('functions', []):
        F['function'].add((lo(n), lo(k), str(ln), str(e or '')))
    for sc, ln, t in r.get('variables', []):
        F['variable'].add((str(ln),))
    for sc, ln, t in r.get('prototypes', []):
        if sc != 'type prototypes':
            continue
        m = re.match(r'^(?:(?:public|private|protected|global)\s+)?(?:function\s+\S+|subroutine)\s+([^\s(]+)\s*\(', t, re.I)
        if m:
            F['external'].add((str(ln), lo(m.group(1))))
    for owner, n, ln in r.get('fields', []):
        F['struct_field'].add(((lo(owner) + '.' if owner else '') + lo(n), str(ln)))
    for ln in r.get('unclosed', []):
        F['unclosed'].add((str(ln),))
    for st in r.get('sql', []):
        cat = a_sql_cat(st)
        F['sql'].add((str(st['line']), cat))
        if cat == 'SP':
            F['sql_sp'].add((str(st['line']), sp_norm(st['sp'])))
        if cat.startswith('DML:') or cat == 'CURSOR':
            F['sql_tables'].add((str(st['line']), tab_norm(st['tables'])))
    for t, ln in r.get('retrieves', []):
        F['retrieve'].add((lo(t), str(ln)))
    for t, ln in r.get('updates', []):
        F['update'].add((lo(t), str(ln)))
    for t, dw, ln in r.get('dataobjects', []):
        F['dataobject'].add((lo(t), lo(dw), str(ln)))
    for fn, ln in r.get('opens', []):
        F['open'].add((lo(fn), str(ln)))
    for fn, ln in r.get('msgs', []):
        F['messagebox'].add((str(ln),))
    return F


def facts_b(res, meta, ext):
    F = defaultdict(set)
    fr = res['files.csv'][0]
    trunc = any(p['prop'] == 'truncated' for p in res['props.csv'])
    enc = 'utf-8-bom' if fr['encoding'] == 'utf-8-sig' else fr['encoding']
    F['file'].add((str(fr['lines']), enc, fr['sha256'], 'Y' if trunc else ''))
    props = res['props.csv']
    if ext == 'srd':
        rel = [p['value'] for p in props if p['prop'] == 'release']
        F['dw_release'].add((rel[0] if rel else '',))
        kind = next((p['value'] for p in props if p['prop'] == 'sql_kind'), '없음')
        eps = [e for e in res['endpoints.csv'] if e['site_kind'] == 'datawindow']
        cat = 'NONE' if kind == '없음' else 'SP' if kind == 'SP' else 'PBSELECT' if kind == 'PBSELECT' else 'SQL'
        sp = ''
        if cat == 'SP' and eps:
            sp = eps[0]['candidate'] if eps[0]['candidate'].lower() != meta['class'].lower() else ''
        F['dw_source'].add((cat, sp_norm(sp)))
        if cat in ('SQL', 'PBSELECT') and eps:
            F['dw_tables'].add((tab_norm(eps[0]['objects'].split(';') if eps[0]['objects'] else []),))
        upd = [e for e in res['endpoints.csv'] if e['site_kind'] == 'datawindow_update']
        for e in upd:
            F['dw_update'].add((e['candidate'].strip().upper(), e['detail'].split('=', 1)[1] if '=' in e['detail'] else ''))
        args = [p['value'] for p in props if p['prop'] == 'argument']
        for i, a in enumerate(args, 1):
            n, _, t = a.partition(' ')
            F['dw_arg'].add((str(i), lo(n), lo(t)))
        keys = {lo(p['target']) for p in props if p['prop'] == 'key'}
        seq = 0
        for g in res['grid_columns_asis.csv']:
            if g['class'] != 'column':
                continue
            seq += 1
            F['dw_column'].add((str(seq), lo(g['column']), lo(g['source']), 'Y' if lo(g['column']) in keys else ''))
            line = g['ref'].rsplit(':', 1)[1]
            if line:
                F['dw_column_ctl'].add((str(seq), line))
            if g['combo_data_type'] and g['combo_data_type'] != 'values':
                F['dw_dddw'].add((str(seq), lo(g['combo_data_type'])))
        for g in res['grid_columns_asis.csv']:
            if g['class'] == 'compute':
                F['dw_compute'].add((lo(g['column']), g['ref'].rsplit(':', 1)[1]))
        return F
    if ext == 'srp':
        for e in res['endpoints.csv']:
            if e['site_kind'] == 'pipeline_source':
                F['pipe_source'].add((lo(e['candidate']) if e['candidate'].lower() != meta['class'].lower() else '',))
                F['pipe_tables'].add((tab_norm(e['objects'].split(';') if e['objects'] else []),))
            elif e['site_kind'] == 'pipeline_destination':
                F['pipe_dest'].add((lo(e['candidate']),))
        for m in res['members.csv']:
            if m['kind'] == 'field':
                F['pipe_dest_col'].add((lo(m['member']),))
        return F
    if ext == 'srj':
        for p in props:
            if p['prop'] in ('export_header', 'export_comments'):
                continue
            F['srj_entry'].add((str(p['line']), p['prop'].upper(), p['value']))
        return F
    anc = next((p['value'] for p in props if p['prop'] == 'ancestor'), '')
    F['class'].add((lo(meta.get('class')), lo(anc)))
    for c in res['controls.csv']:
        F['control'].add((lo(c['name']), lo(c['type']), lo(c['parent']), str(c['line'])))
    for e in res['events.csv']:
        if e['op'] == 'script':
            F['event_script'].add((lo(e['target']), lo(e['event']), str(e['line'])))
        elif e['op'] == 'declare':
            F['event_decl'].add((lo(e['target']), lo(e['event']), str(e['line'])))
    for m in res['members.csv']:
        if m['kind'] in ('function', 'subroutine'):
            F['function'].add((lo(m['member']), m['kind'], str(m['line']), str(m['end_line'])))
        elif m['kind'] == 'external':
            F['external'].add((str(m['line']), lo(m['member'])))
        elif m['kind'] == 'field':
            F['struct_field'].add((lo(m['member']), str(m['line'])))
    for p in props:
        if p['prop'] == 'variable':
            F['variable'].add((str(p['line']),))
        elif p['prop'] == 'parse_error':
            m = re.match(r'끝 줄 없음: (\d+)행 (.*)$', p['value'])
            if m and re.match(r'(event|(public|private|protected|global)?\s*(function|subroutine)|function|subroutine)\b',
                              m.group(2).strip(), re.I):
                F['unclosed'].add((m.group(1),))
    for a in res['actions.csv']:
        k = a['kind']
        ln = str(a['line'])
        if k in SQL_ACT:
            cat = b_sql_cat(a, a['raw'])
            F['sql'].add((ln, cat))
            if cat == 'SP':
                F['sql_sp'].add((ln, sp_norm(a['target'])))
            if cat.startswith('DML:') or cat == 'CURSOR':
                F['sql_tables'].add((ln, tab_norm(a['value'].split(' ') if a['value'] else [])))
        elif k == 'retrieve':
            F['retrieve'].add((lo(re.sub(r'\s+', '', a['target'])), ln))
        elif k == 'save':
            F['update'].add((lo(re.sub(r'\s+', '', a['target'])), ln))
        elif k == 'dwswap' and a['endpoint']:
            F['dataobject'].add((lo(a['target']), lo(a['endpoint']), ln))
        elif k == 'open':
            F['open'].add((_open_fn(a['raw'], a['target']), ln))
        elif k == 'msg':
            F['messagebox'].add((ln,))
        elif k == 'call' and re.match(r'f_messagebox', a['target'].split('.')[-1], re.I):
            F['messagebox'].add((ln,))
    return F


def _open_fn(raw, target):
    """B open 행 raw 에서 함수 이름. 같은 줄에 여러 open 이면 대상 인자로 고름."""
    for m in re.finditer(r'\b(open|openwithparm|opensheet|opensheetwithparm|openuserobject|openuserobjectwithparm'
                         r'|openwithparam)\s*\(\s*' + re.escape(target or ''), raw or '', re.I):
        return m.group(1).lower()
    m = re.search(r'\b(open\w*)\s*\(', raw or '', re.I)
    return m.group(1).lower() if m else 'open'


# ---------------------------------------------------------------- 원인 분류
def a_strip_lines(text):
    """구현 A(pbscript.scanCode) 방식 주석 제거: // 줄 끝까지, /* 는 첫 */ 에서 닫음(중첩 없음). 줄 수 유지."""
    out, i, n = [], 0, len(text)
    while i < n:
        c = text[i]
        if c == '/' and text[i + 1:i + 2] == '/':
            while i < n and text[i] != '\n':
                i += 1
            continue
        if c == '/' and text[i + 1:i + 2] == '*':
            e = text.find('*/', i + 2)
            end = n if e < 0 else e + 2
            out.append('\n' * text.count('\n', i, end))
            i = end
            continue
        if c in ('"', "'"):
            q = c
            out.append(c)
            i += 1
            while i < n:
                d = text[i]
                if d == '~':
                    out.append(text[i:i + 2])
                    i += 2
                    continue
                out.append(d)
                i += 1
                if d == q or d == '\n':
                    break
            continue
        out.append(c)
        i += 1
    return ''.join(out).split('\n')


class FileCtx:
    """차이 있는 파일 1개의 원인 판정 자료. A, B 줄 번호 = \\r\\n, \\n 기준. 단독 CR 은 두 구현 모두 줄 안 문자."""

    def __init__(self, path, B):
        with open(path, 'rb') as f:
            raw = f.read()
        self.size = len(raw)
        self.truncated = self.size == TRUNC_SIZE
        try:
            t = raw.decode('utf-8-sig')
        except UnicodeDecodeError:
            t = raw.decode('cp949', errors='replace')
        t = t.lstrip('﻿')
        a_text = t.replace('\r\n', '\n')
        self.a_lines = a_text.split('\n')
        self.b_lines = a_text.split('\n')
        self.a_code = a_strip_lines(a_text)
        self.b_code = B.strip_comments(self.b_lines)
        self.text = a_text

    def line(self, side, ln):
        ls = self.a_lines if side == 'A' else self.b_lines
        return ls[ln - 1] if 0 < ln <= len(ls) else ''

    def comment_mismatch(self, ln):
        if not (0 < ln <= len(self.a_code)) or ln > len(self.b_code):
            return False
        return bool(self.a_code[ln - 1].strip()) != bool(self.b_code[ln - 1].strip())

    def type_name_before(self, side, ln):
        ls = self.a_lines if side == 'A' else self.b_lines
        for k in range(min(ln, len(ls)) - 1, -1, -1):
            m = re.match(r'^type\s+(\S+)\s+from\b', ls[k], re.I)
            if m:
                return m.group(1)
            if re.match(r'^end\s+type\b', ls[k], re.I) and k < ln - 1 and not re.match(r'^\s*event\b', ls[k + 1], re.I):
                return None
        return None


LINE_KINDS = {'control', 'event_script', 'event_decl', 'function', 'variable', 'external', 'struct_field',
              'unclosed', 'sql', 'sql_sp', 'sql_tables', 'retrieve', 'update', 'dataobject', 'open', 'messagebox',
              'dw_column_ctl', 'dw_compute', 'srj_entry'}

CAUSE_TEXT = {
    'C03': '잘린 파일(32,770바이트) 끝 문장: B 는 ; 없는 마지막 SQL 을 문장으로 냄, A 는 내지 않음',
    'C04': '중첩 블록 주석(/* 안 /*): B 는 중첩을 세어 바깥 */ 에서 닫고, A 는 첫 */ 에서 닫아 그 사이 코드를 읽음',
    'C05': '잘린 파일(32,770바이트) 마지막 줄이 중간에서 끊김(type 줄의 within 이 잘림): B 는 컨트롤로 읽고 A 는 읽지 않음',
    'C10': '참조 테이블 추출 규칙 차이. 이름별 원인은 name_causes',
    'C10a': 'WITH 절 CTE 이름: A 는 표에서 빼고 B 는 표로 셈',
    'C10b': '2자 이하 이름(별칭): A 는 표에서 빼고 B 는 표로 셈',
    'C10c': 'DB 이름 붙은 3단 이름(DRAWING.DBO.X): A 는 마지막 이름만, B 는 전체 이름',
    'C10d': '테이블 바로 뒤 (NOLOCK) 힌트: A 는 이름 뒤 ( 를 표 반환 함수 호출로 보고 뺌',
    'C10e': 'FROM 뒤 하위 질의, 쉼표 목록 등 읽는 범위 차이(이름별 원인 미분류)',
    'C10f': 'SQL 안 블록 주석, -- 주석 속 테이블: B 는 주석을 지우지 않고 표로 셈, A 는 지우고 셈',
    'C52': '같은 열 id 의 표시 컨트롤이 2개 이상: A 는 보이는 컨트롤 줄, B 는 첫 컨트롤 줄',
    'C20': '변수 블록 안 블록 주석 줄: A 는 // 로 시작하는 줄만 빼고 나머지를 변수 줄로 셈',
    'C22': '& 로 이어 쓴 외부 함수 선언: B 는 괄호가 한 줄에 닫혀야 읽음',
    'C32': '객체 메서드 .open( : B 는 창 열기 호출로 셈, A 는 앞이 . 이면 뺌',
    'C35': '같은 호출의 줄 번호 차이: & 로 이어 쓴 문장 안 ; 뒤 호출에 B 는 문장 끝 줄을 씀',
    'C36': '조건식 안 dataobject 비교: A 는 대입으로 셈',
    'C37': '이어 붙인 dataobject 문자열: A 는 첫 문자열 조각을 DW 이름으로, B 는 식 전체를 DW 이름으로 냄',
    'C38': 'choose case 식 안 호출: B 는 choose case 줄에서 호출 행을 내지 않음',
    'C41': 'within 없는 type 줄: A 는 type 줄 정규식에 within 이 있어야 읽음',
    'C42': 'pbm_ 이 붙은 이벤트 선언: B 선언 정규식이 pbm_ 꼬리를 받지 않음',
    'C43': '이름에 - 가 든 메뉴 항목(m_-3 등): A 는 type 줄을 읽지 않음, B 는 앞 항목 소속으로 읽음',
    'C51': '주석으로 시작하는 DataWindow SQL: B 는 첫 단어를 못 찾아 원천 없음으로 판정',
}


def _last_nonempty(lines):
    for k in range(len(lines), 0, -1):
        if lines[k - 1].strip():
            return k
    return 0


def _no_comment(text):
    t = re.sub(r'/\*.*?\*/', ' ', text, flags=re.S)
    return re.sub(r'(--|//)[^\n]*', ' ', t)


def table_name_causes(names, other_names, text, kind='', other_empty=False):
    """테이블 묶음 차이 이름별 원인 코드."""
    out = {}
    nc = _no_comment(text)
    sql_comment_head = kind == 'dw_tables' and re.search(r'(retrieve|procedure)="\s*/\*', text)
    for nm in names:
        base = nm.split('.')[-1]
        word = r'(?<![\w$#.])' + re.escape(base) + r'(?![\w$#])'
        if other_empty and sql_comment_head:
            out[nm] = 'C51'
        elif not re.search(word, nc, re.I) and re.search(word, text, re.I):
            out[nm] = 'C10f'
        elif re.search(r'(?<![\w$#])' + re.escape(base) + r'\s*(\([^)]*\)\s*)?as\s*\(', nc, re.I):
            out[nm] = 'C10a'
        elif len(base) <= 2:
            out[nm] = 'C10b'
        elif nm.count('.') >= 2 and base in other_names or \
                any(o.count('.') >= 2 and o.split('.')[-1] == nm for o in other_names):
            out[nm] = 'C10c'
        elif re.search(r'(?<![\w$#.])' + re.escape(base) + r'\s*\(\s*nolock\s*\)', text, re.I):
            out[nm] = 'C10d'
        else:
            out[nm] = 'C10e'
    return out


def cause(code, extra=''):
    return code + ' ' + CAUSE_TEXT.get(code, extra) if code in CAUSE_TEXT else code + ' ' + extra


def classify(kind, side, d, other_rows, cols, ctx, fn):
    """차이 행 1개 원인. 규칙에 안 맞으면 '원인 미분류'."""
    if kind == 'error':
        return '실행 예외'
    ln = 0
    if 'line' in d:
        try:
            ln = int(d['line'])
        except ValueError:
            ln = 0
    sl = ctx.line(side, ln).strip() if ln else ''
    low = sl.lower()
    # 파일 공통 원인. 단독 CR 은 두 구현 모두 줄 안 문자라 따로 원인을 두지 않음
    if kind in LINE_KINDS and ln and ctx.comment_mismatch(ln):
        return cause('C04')
    if ctx.truncated and kind in ('sql', 'sql_tables', 'sql_sp') and ln and \
            not any(';' in c for c in ctx.b_code[ln - 1:]):
        return cause('C03')
    if ctx.truncated and ln and ln == _last_nonempty(ctx.b_lines):
        return cause('C05')
    if kind == 'dw_column_ctl':
        ids = re.findall(r'^column\(band=\S+ id=(\d+)\s', ctx.text, re.M)
        if ids.count(d['seq']) > 1:
            return cause('C52')
    # 같은 키, 다른 줄(호출 종류만)
    if 'line' in d and kind in ('retrieve', 'update', 'dataobject', 'open', 'messagebox', 'sql', 'sql_sp', 'sql_tables'):
        key = tuple(v for c, v in zip(cols, [d[c] for c in cols]) if c != 'line')
        li = cols.index('line')
        for r in other_rows:
            rk = tuple(v for i, v in enumerate(r) if i != li)
            if rk == key and r[li] != d['line'] and abs(int(r[li]) - ln) <= 30:
                return cause('C35')
    if kind in ('control', 'struct_field') and side == 'B':
        tl = next((ctx.line('B', k) for k in range(ln, 0, -1) if re.match(r'^type\s', ctx.line('B', k), re.I)), '')
        if tl and not re.search(r'\swithin\s', tl, re.I):
            return cause('C41')
    if kind == 'event_decl':
        if side == 'A' and re.search(r'\bpbm_', low):
            return cause('C42')
        tn = ctx.type_name_before(side, ln)
        if tn and re.search(r'[^\w$#]', tn):
            return cause('C43')
        if side == 'B':
            tn_b = None
            for k in range(ln - 1, 0, -1):
                m = re.match(r'^type\s+(\S+)\s+from\b', ctx.line('B', k), re.I)
                if m:
                    tn_b = m.group(1)
                    break
            if tn_b and re.search(r'[^\w$#]', tn_b):
                return cause('C43')
    if kind == 'external' and side == 'A' and sl.endswith('&'):
        return cause('C22')
    if kind == 'variable' and side == 'A' and ln and ln <= len(ctx.b_code) and not ctx.b_code[ln - 1].strip():
        return cause('C20')
    if kind == 'open' and side == 'B' and re.search(r'\.\s*open\w*\s*\(', sl, re.I):
        return cause('C32')
    if kind == 'dataobject':
        if side == 'A' and re.search(r'\bdataobject\s*=\s*["\'][^"\']*["\']\s*(then|and|or)\b', low):
            return cause('C36')
        if re.search(r'dataobject\s*=\s*["\'][^"\']*["\']\s*\+', low):
            return cause('C37')
    if kind == 'messagebox' and side == 'A' and re.match(r'^choose\s+case\b', low):
        return cause('C38')
    if kind == 'dw_source' and re.search(r'(retrieve|procedure)="\s*/\*', ctx.text):
        return cause('C51')
    if kind in ('sql_tables', 'dw_tables', 'pipe_tables'):
        pn = pair_names(kind, d, other_rows, ctx)
        codes = set(pn['name_causes'].values())
        if len(codes) == 1:
            return cause(codes.pop())
        return cause('C10')
    return '원인 미분류'


def pair_names(kind, d, other_rows, ctx):
    """테이블 묶음 종류: 같은 키(줄)의 다른 쪽 행과 견준 이름 차이와 이름별 원인.
    이쪽에만 있는 이름이 없으면(이쪽이 덜 읽음) 다른 쪽에만 있는 이름으로 원인을 매김."""
    mine = set(filter(None, d['tables'].split(';')))
    if 'line' in d:
        other = [r for r in other_rows if r[0] == d['line']]
    else:
        other = list(other_rows)
    theirs = set(filter(None, other[0][-1].split(';'))) if other else set()
    here, there = sorted(mine - theirs), sorted(theirs - mine)
    basis = here if here else there
    nc = table_name_causes(basis, theirs if here else mine, ctx.text, kind, not other)
    return {'names_only_here': here, 'names_only_other': there, 'name_causes': nc}


def compare(root, files, a_res, B):
    kinds_cnt = {k: {'A': 0, 'B': 0, 'only_A': 0, 'only_B': 0} for k in KINDS}
    diffs = []
    per_file = Counter()
    for full in files:
        fn = os.path.basename(full)
        ext = fn.rsplit('.', 1)[1].lower()
        ra = a_res.get(fn)
        try:
            res, meta = B.parse_file(full, root, 'only')
            fb = facts_b(res, meta, ext)
        except Exception as e:  # noqa: BLE001
            fb = {'error': {('B 예외', repr(e)[:200])}}
        fa = facts_a(ra) if ra else {'error': {('A 결과 없음', '')}}
        ctx = None
        for k in sorted(set(fa) | set(fb)):
            sa, sb = fa.get(k, set()), fb.get(k, set())
            if k not in kinds_cnt:
                kinds_cnt[k] = {'A': 0, 'B': 0, 'only_A': 0, 'only_B': 0}
            kinds_cnt[k]['A'] += len(sa)
            kinds_cnt[k]['B'] += len(sb)
            cols = list(KINDS[k][1]) if k in KINDS else ['what', 'detail']
            for side, only, other in (('A', sa - sb, sb - sa), ('B', sb - sa, sa - sb)):
                kinds_cnt[k]['only_' + side] += len(only)
                if only and ctx is None:
                    ctx = FileCtx(full, B)
                for row in sorted(only):
                    d = dict(zip(cols, row))
                    item = {'file': fn, 'kind': k, 'only_in': side, 'row': d,
                            'cause': classify(k, side, d, other, cols, ctx, fn)}
                    if 'line' in d and d['line'].isdigit():
                        item['src_line'] = ctx.line(side, int(d['line'])).strip()[:200]
                    if k in ('sql_tables', 'dw_tables', 'pipe_tables'):
                        item.update(pair_names(k, d, other, ctx))
                    diffs.append(item)
                    per_file[fn] += 1
    return kinds_cnt, diffs, per_file


def collect(root, only=None, limit=None):
    out = []
    skipped = Counter()
    for dp, _dn, fns in os.walk(root):
        for f in sorted(fns):
            ext = f.rsplit('.', 1)[-1].lower() if '.' in f else ''
            if ext not in EXTS:
                skipped[ext or '(없음)'] += 1
                continue
            if only and ext not in only:
                continue
            out.append(os.path.join(dp, f))
    out.sort(key=lambda p: os.path.basename(p).lower())
    if limit:
        out = out[:limit]
    return out, skipped


def main_run(root, outdir, only=None, limit=None):
    t0 = time.time()
    started = time.strftime('%Y-%m-%d %H:%M:%S')
    if not os.path.isdir(root):
        print('원천 폴더 없음: ' + root)
        return 2
    files, skipped = collect(root, only, limit)
    by_ext = Counter(os.path.basename(f).rsplit('.', 1)[1].lower() for f in files)
    print('대상 %d파일 %s, 제외 %s' % (len(files), dict(sorted(by_ext.items())), dict(skipped)), flush=True)
    ta = time.time()
    a_res = run_a(files)
    print('구현 A 해석 %d파일 %.1f초' % (len(a_res), time.time() - ta), flush=True)
    B = load_b()
    tb = time.time()
    kinds_cnt, diffs, per_file = compare(root, files, a_res, B)
    print('구현 B 해석, 비교 %.1f초' % (time.time() - tb), flush=True)
    total = len(diffs)
    causes = Counter(d['cause'] for d in diffs)
    by_kind_cause = defaultdict(Counter)
    for d in diffs:
        by_kind_cause[d['kind']][d['cause'] + ' / only_' + d['only_in']] += 1
    report = {
        'tool': 'tools/packs/asis-lang/powerbuilder/crosscheck_pb.py',
        'proposal': '20261204230924_SELF',
        'started': started,
        'finished': time.strftime('%Y-%m-%d %H:%M:%S'),
        'seconds': round(time.time() - t0, 1),
        'root': root,
        'impl_a': 'tools/packs/asis-lang/powerbuilder/parser/pbscript.js, srd.js, sql.js',
        'impl_b': 'tools/packs/asis-lang/powerbuilder/parser_py/pb_parse.py',
        'files': len(files),
        'files_by_ext': dict(sorted(by_ext.items())),
        'excluded_by_ext': dict(skipped),
        'files_with_diff': len(per_file),
        'diff_rows': total,
        'result': 'diff 0' if total == 0 else 'diff %d' % total,
        'kinds': {k: {'desc': KINDS[k][0] if k in KINDS else '실행 예외', 'key': list(KINDS[k][1]) if k in KINDS else [],
                      **v} for k, v in kinds_cnt.items()},
        'normalize': NORMALIZE,
        'causes': dict(causes.most_common()),
        'cause_codes': CAUSE_TEXT,
        'table_name_causes': dict(Counter(c for d in diffs for c in d.get('name_causes', {}).values()).most_common()),
        'unclassified_rows': sum(1 for d in diffs if d['cause'] == '원인 미분류'),
        'causes_by_kind': {k: dict(v.most_common()) for k, v in sorted(by_kind_cause.items())},
        'top_files': dict(per_file.most_common(30)),
        'diff_rows_kept': min(total, DIFF_KEEP),
        'diffs': diffs[:DIFF_KEEP],
    }
    os.makedirs(outdir, exist_ok=True)
    outp = os.path.join(outdir, 'crosscheck.json')
    with open(outp, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('종류별 행 수(A/B/A만/B만):')
    for k, v in kinds_cnt.items():
        print('  %-14s %7d %7d %6d %6d' % (k, v['A'], v['B'], v['only_A'], v['only_B']))
    print('원인별:')
    for c, n in causes.most_common():
        print('  %6d %s' % (n, c))
    print('차이 %d행, 차이 있는 파일 %d / %d, %.1f초' % (total, len(per_file), len(files), time.time() - t0))
    print('원인 미분류 %d행' % report['unclassified_rows'])
    print('출력 ' + outp)
    # 차이 행 수는 해석기 상태에 걸린 값. 종료 코드는 원인 미분류 행이 있을 때만 1
    return 0 if report['unclassified_rows'] == 0 else 1


# ---------------------------------------------------------------- 자기 시험
def selftest():
    tmp = tempfile.mkdtemp(prefix='pbxc_st_')
    ok = fail = 0

    def check(name, cond, info=''):
        nonlocal ok, fail
        if cond:
            ok += 1
            print('PASS ' + name)
        else:
            fail += 1
            print('FAIL ' + name + (' : ' + str(info) if info else ''))

    try:
        src = os.path.join(tmp, 'src')
        os.makedirs(src)

        def w(fn, lines):
            with open(os.path.join(src, fn), 'w', encoding='utf-8-sig', newline='\r\n') as f:
                f.write('\n'.join(lines) + '\n')
        w('w_t.srw', [
            '$PBExportHeader$w_t.srw', 'forward', 'global type w_t from window', 'end type',
            'type dw_1 from datawindow within w_t', 'end type', 'end forward', '',
            'global type w_t from window', 'event ue_go ( )', 'end type', 'global w_t w_t', '',
            'type variables', 'string is_a', 'end variables', '',
            'public function integer wf_x (string as_a);return 1', 'end function', '',
            'event open;dw_1.retrieve(is_a)', 'select a into :is_a from T_A where b = 1;', 'end event', '',
            'type dw_1 from datawindow within w_t', 'string dataobject = "d_x"', 'end type', '',
            'event dw_1::clicked;dw_1.dataobject = "d_y"', 'dw_1.update()', 'open(w_pop)', 'messagebox("a","b")',
            'end event', '',
        ])
        # 원천 srd 2,352개는 첫 줄이 release(머리 줄 $PBExportHeader$ 0개)라 표본도 같은 형식
        w('d_x.srd', [
            'release 10.5;', 'datawindow(units=0 processing=1 )',
            'table(column=(type=char(10) update=yes updatewhereclause=yes key=yes name=a dbname="T_A.a" )',
            ' retrieve="SELECT a FROM T_A WHERE a = :as_a" update="T_A" updatewhere=1 updatekeyinplace=no '
            'arguments=(("as_a", string)) )',
            'column(band=detail id=1 x="1" y="1" height="1" width="1" name=a )',
            'compute(band=detail expression="a + 1" x="1" y="1" height="1" width="1" name=c1 )',
        ])
        files, _ = collect(src)
        a_res = run_a(files)
        B = load_b()
        kc, diffs, _ = compare(src, files, a_res, B)
        check('표본 2파일 A 결과', len(a_res) == 2, len(a_res))
        for k in ('class', 'control', 'event_script', 'event_decl', 'function', 'variable', 'sql', 'retrieve',
                  'update', 'dataobject', 'open', 'messagebox', 'dw_release', 'dw_column', 'dw_arg', 'dw_compute',
                  'dw_update', 'dw_tables', 'file'):
            check('종류 %s 양쪽 행 있음' % k, kc[k]['A'] > 0 and kc[k]['B'] > 0, kc.get(k))
        check('합성 표본 차이 0', not diffs, diffs[:5])
        # 결함 주입: B 결과에서 이벤트 스크립트 1행을 빼면 차이 1행이 나와야 함
        orig = B.parse_file

        def broken(path, root=None, variant='current', registered=None):
            res, meta = orig(path, root, variant, registered)
            res['events.csv'] = [e for e in res['events.csv'] if e['op'] != 'script' or e['event'] != 'open']
            return res, meta
        B.parse_file = broken
        try:
            _kc2, d2, _ = compare(src, files, a_res, B)
        finally:
            B.parse_file = orig
        hit = [d for d in d2 if d['kind'] == 'event_script' and d['only_in'] == 'A']
        check('결함 주입(B 이벤트 1행 삭제) → A만 차이 1행', len(hit) == 1, d2[:3])
        check('결함 주입 원인 = 미분류(알려진 규칙으로 덮지 않음)', hit and hit[0]['cause'] == '원인 미분류', hit[:1])
        # 단독 CR 이 든 파일에서도 B 이벤트 1행 삭제는 원인 미분류로 드러나야 함
        src_cr = os.path.join(tmp, 'src_cr')
        os.makedirs(src_cr)
        with open(os.path.join(src_cr, 'w_cr.srw'), 'w', encoding='utf-8-sig', newline='\r\n') as f:
            f.write('\n'.join([
                '$PBExportHeader$w_cr.srw', 'forward', 'global type w_cr from window', 'end type', 'end forward', '',
                'global type w_cr from window', 'end type', 'global w_cr w_cr', '',
                '// note\rcr', '',
                'event open;messagebox("a","b")', 'end event', '',
            ]) + '\n')
        files_cr, _ = collect(src_cr)
        a_cr = run_a(files_cr)
        B.parse_file = broken
        try:
            _kc3, d3, _ = compare(src_cr, files_cr, a_cr, B)
        finally:
            B.parse_file = orig
        hit_cr = [d for d in d3 if d['kind'] == 'event_script' and d['only_in'] == 'A']
        check('단독 CR 파일 결함 주입(B 이벤트 1행 삭제) 원인 = 미분류',
              len(hit_cr) == 1 and hit_cr[0]['cause'] == '원인 미분류', d3[:3])
        check('맞춤 SQL 분류', a_sql_cat({'kind': 'EXEC', 'text': 'execute dynamic c1'}) == 'DYNAMIC'
              and b_sql_cat({'kind': 'sql'}, 'declare c cursor for select 1') == 'CURSOR')
        check('맞춤 테이블(dbo. 뺌)', tab_norm(['dbo.[T_a]', 'T_B', 't_b']) == 'T_A;T_B')
        tx = 'a\n/* x /* y */ z */\nb\r\nc'
        check('A 방식 주석 제거(중첩 없음)', a_strip_lines(tx.replace('\r\n', '\n'))[1].strip() == 'z */')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('crosscheck_pb.py selftest %d/%d' % (ok, ok + fail))
    print('ALL PASS' if not fail else 'FAIL %d' % fail)
    return 0 if not fail else 1


def main(argv=None):
    ap = argparse.ArgumentParser(description='PowerBuilder 해석기 구현 A, B 교차검증')
    ap.add_argument('--root')
    ap.add_argument('--out')
    ap.add_argument('--only', help='확장자 목록(쉼표)')
    ap.add_argument('--limit', type=int)
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args(argv)
    if a.selftest:
        return selftest()
    if not a.root or not a.out:
        ap.print_help()
        return 2
    only = set(x.strip().lower() for x in a.only.split(',')) if a.only else None
    try:
        return main_run(a.root, a.out, only, a.limit)
    except RuntimeError as e:
        print('실행 불가: %s' % e)
        return 2


if __name__ == '__main__':
    sys.exit(main())
