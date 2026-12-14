# -*- coding: utf-8 -*-
r"""
run_sql — 하네스가 생성한 SQL*Plus 스타일 스크립트(<ID>_PKG.sql, <ID>_registration.sql)를 python-oracledb 로 실행한다 (SQL*Plus/SQLcl 불필요)
  python run_sql.py <file.sql> [--commit] [--define V_X=val ...]
  지원: DEFINE V_X = 'v' 치환(&V_X / &V_X.), SET/PROMPT/UNDEFINE/SPOOL 무시, PL/SQL 블록(DECLARE|BEGIN|CREATE … 끝의 '/' 줄), 일반 문장은 줄 끝 ';'
  CREATE PACKAGE 후 USER_ERRORS 를 출력한다. --commit 없으면 끝에 ROLLBACK (등록 SQL 은 BLOCK 8 결과를 보고 --commit 으로 재실행하거나, 결과가 좋으면 바로 --commit)
  DBMS_OUTPUT 을 수집해 보여준다. 종료코드: 0 전부 성공 / 1 문장 오류 또는 컴파일 오류
  / 4 --commit 인데 문구 마스터 INSERT, MERGE 가 사용자 확인 전(2026-12-09, msg_guard.py · 확인 = VM 팝업 또는 node tools/VibeManager/msg-guard.js run <요청 ID>)
"""
import sys as _sys
try: _sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dbconn

def split_script(text, defines):
    out, buf, in_block, in_comment = [], [], False, False
    for raw in text.splitlines():
        line = raw.rstrip('\n')
        # 블록 주석(/* … */) 은 PL/SQL 블록 밖에서는 통째로 제거 — 주석 안의 ';' 가 문장 경계로 오인되지 않도록
        if not in_block:
            if in_comment:
                j = line.find('*/')
                if j < 0: continue
                line = line[j + 2:]; in_comment = False
            line = re.sub(r'/\*(?!\+).*?\*/', '', line)  # 2026-11-23 /*+ 힌트 */ 는 남김(지우면 실행 계획이 달라짐)
            k = line.find('/*')
            if k >= 0 and "'" not in line[:k] and not line[k:].startswith('/*+'):
                line = line[:k]; in_comment = True
            if not line.strip(): continue
        s = line.strip()
        m = re.match(r"^DEFINE\s+(\w+)\s*=\s*'?(.*?)'?\s*(?:--.*)?$", s, re.I)
        if m and not in_block: defines[m.group(1)] = m.group(2).strip(); continue
        if not in_block and re.match(r'^(SET|PROMPT|UNDEFINE|SPOOL|WHENEVER|COLUMN|TTITLE|REM)\b', s, re.I): continue
        if not in_block and (s == '' or s.startswith('--')) and not buf: continue
        if not in_block and re.match(r'^(DECLARE|BEGIN|CREATE\s+(OR\s+REPLACE\s+)?(PACKAGE|PROCEDURE|FUNCTION|TRIGGER|TYPE)\b)', s, re.I):
            in_block = True
        if in_block:
            if s == '/':
                out.append(('block', '\n'.join(buf))); buf = []; in_block = False
            else: buf.append(line)
            continue
        buf.append(line)
        code = re.sub(r"'(?:[^']|'')*'", "''", s)
        if code.rstrip().endswith(';') and not re.search(r'--.*;$', code):
            stmt = '\n'.join(buf).strip(); buf = []
            stmt = re.sub(r';\s*$', '', stmt)
            out.append(('sql', stmt))
    if buf and ''.join(buf).strip(): out.append(('block' if in_block else 'sql', '\n'.join(buf)))
    return out

def subst(stmt, defines):
    def rep(m): k = m.group(1); return defines.get(k, m.group(0))
    return re.sub(r'&(\w+)\.?', rep, stmt)

def main():
    # 2026-12-03 VMO 20261202071254_SELF: 사용법에 없는 '-' 인자('x.sql --comit', '--define=V=1', 값 없는 '--define')는
    #   종전에 버려져 쓰기 접속과 실행까지 갔음(CREATE 는 ROLLBACK 안 됨) → 접속 전에 사용법만 출력하고 2 로 끝냄. --help, -h = 사용법 0
    a = sys.argv[1:]; args, bad, defs, commit, want_help = [], [], [], False, False
    i = 0
    while i < len(a):
        x = a[i]
        if x == '--define':
            if i + 1 >= len(a) or a[i + 1].startswith('-'): bad.append(x); i += 1; continue
            defs.append(a[i + 1]); i += 2; continue
        if x == '--commit': commit = True
        elif x in ('--help', '-h'): want_help = True
        elif x.startswith('-'): bad.append(x)
        else: args.append(x)
        i += 1
    if bad:
        print(f"사용법에 없는 옵션: {' '.join(bad)} (허용 = --commit, --define V_X=값)\n{__doc__}", file=sys.stderr); sys.exit(2)
    if want_help: print(__doc__); sys.exit(0)
    if not args: sys.exit(__doc__)
    path = args[0]
    defines = {}
    for d in defs: k, _, v = d.partition('='); defines[k.strip()] = v.strip().strip("'")
    text = open(path, encoding='utf-8-sig').read()
    # 2026-12-09 사용자 지시 'VM 에서 MSG 를 생성하는 케이스가 있으면 생성하지 않도록. 생성 시 사용자 확인 후 데이터 생성':
    #   --commit 이고 문구 마스터 INSERT, MERGE 가 있으면 사용자 확인(msg_guard, 원장 .vibe/orch/msg_requests.json) 전에는 접속하지 않고 4 로 끝냄. 미리보기(ROLLBACK)는 그대로
    if commit:
        import msg_guard
        ok, why = msg_guard.check(path, open(path, 'rb').read(), [sys.executable, os.path.abspath(__file__)] + sys.argv[1:], os.getcwd(), dbconn.ROOT)
        if not ok: print(f'중단: {why}', file=sys.stderr); sys.exit(4)
        if why: print(why)
    stmts = split_script(text, defines)
    cfg = dbconn.load_cfg(); cx = dbconn.connect('tobe', cfg, write=True); cur = cx.cursor()
    print(f"접속: {dbconn.describe('tobe', cfg)} · 문장 {len(stmts)} · DEFINE {defines}")
    cur.callproc('DBMS_OUTPUT.ENABLE', [None])
    fail = 0; compiled = []
    for i, (kind, stmt) in enumerate(stmts, 1):
        sql = subst(stmt, defines).strip()
        if not sql: continue
        head = re.sub(r'\s+', ' ', sql)[:90]
        try:
            cur.execute(sql)
            if re.match(r'^\s*(SELECT|WITH)\b', sql, re.I):  # 2026-11-23 WITH 조회도 결과를 가져옴(종전 OK 만 찍고 실행 결과 미확인)
                rows = cur.fetchmany(50); cols = [d[0] for d in cur.description]
                print(f"[{i}] SELECT → {len(rows)}행"); print('     ' + ' | '.join(cols))
                for r in rows: print('     ' + ' | '.join('' if v is None else str(v) for v in r))
            else:
                print(f"[{i}] OK  {head}")
            m = re.match(r'^\s*CREATE\s+OR\s+REPLACE\s+PACKAGE\s+(BODY\s+)?(?:\w+\.)?(\w+)', sql, re.I)
            if m: compiled.append((m.group(2).upper(), 'PACKAGE BODY' if m.group(1) else 'PACKAGE'))
        except Exception as e:
            fail += 1; print(f"[{i}] FAIL {head}\n     {dbconn.mask(str(e), cfg).splitlines()[0][:300]}")
        # DBMS_OUTPUT
        line = cur.var(str); status = cur.var(int)
        while True:
            cur.callproc('DBMS_OUTPUT.GET_LINE', (line, status))
            if status.getvalue() != 0: break
            print('     > ' + (line.getvalue() or ''))
    for name, typ in compiled:
        cur.execute("SELECT LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = :n AND TYPE = :t ORDER BY SEQUENCE", n=name, t=typ)
        errs = cur.fetchall()
        if errs: fail += 1; print(f"컴파일 오류 {typ} {name}: {len(errs)}건"); [print(f"     L{l}:{p} {t.strip()[:200]}") for l, p, t in errs[:30]]
        else: print(f"컴파일 OK {typ} {name}")
    if commit and not fail: cx.commit(); print('COMMIT')
    else: cx.rollback(); print('ROLLBACK' + ('' if commit else ' (--commit 없음)') + (' — 오류 있음' if fail else ''))
    cx.close(); sys.exit(1 if fail else 0)

if __name__ == '__main__': main()
