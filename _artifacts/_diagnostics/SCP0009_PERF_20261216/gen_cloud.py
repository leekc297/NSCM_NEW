# 클라우드 PKG_SCP0009 주간 저장 수정 패키지 생성 [E20261216-SCP0009WKUPD]
# 기준본(클라우드 추정 원문) = 사내 수정 전 원문에서 사내 전용 2026.12.15 AJS 4줄을 되돌린 본문(6,572줄, 클라우드 W4 회신 줄 수와 같음)
# 클라우드 원문은 회신에 1~5,000줄만 담겨 전체 교체 대신 구간 패치(기준 문구 1건 확인)로 적용
import io, difflib, os, sys
D = os.path.dirname(os.path.abspath(__file__)) + '/'
ROOT = 'C:/Projects/NSCM/'
PKG = ROOT + '_artifacts/_deploy_packages/SCP0009_CLOUD_DB_MOD_20261216_1145/'
TAG = '[E20261216-SCP0009WKUPD]'

def norm(s):
    return s.replace('\r\n', '\n')

cb = norm(io.open(D + 'body_before.sql', encoding='utf-8', newline='').read()).split('\n')
ca = norm(io.open(D + 'body_after.sql', encoding='utf-8', newline='').read()).split('\n')
# FRESH-GATE: 사내 ZIOUI1 현재 PKG_SCP0009 본문을 다시 읽어 11:18:34 적용본(body_after.sql)과 같은지 확인
sys.path.insert(0, ROOT + '_artifacts/_diagnostics'); import ora, oracledb
_u, _p, _d = ora.conn_info(); _c = oracledb.connect(user=_u, password=_p, dsn=_d); _cur = _c.cursor()
_cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0009' AND TYPE='PACKAGE BODY' ORDER BY LINE")
_live = ''.join(r[0] for r in _cur.fetchall())
_n = lambda s: '\n'.join(x.rstrip() for x in norm(s).split('\n')).strip()
assert _n(_live) == _n('\n'.join(ca)), 'FRESH-GATE 불일치: 사내 원문이 적용본과 다름'
_cur.execute("SELECT TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); print('FRESH-GATE OK', _cur.fetchone()[0]); _c.close()
# 사내 전용 2026.12.15 AJS 되돌림(사내 L1061 삭제, L1081~1083 → 1줄)
assert cb[1060].endswith('--  2026.12.15 AJS') and 'ROWNUM > 0' in cb[1060]
assert cb[1080].startswith('--') and cb[1082].endswith('--  2026.12.15 AJS')
orig1080 = cb[1080][2:].replace('  --  2026.12.15 AJS', '')
assert orig1080 == "         || '           AND C2.LOOKUP_TYPE(+) = ''CELL_TYPE'') C' || CHR(10)));", orig1080
def revert(L):
    assert L[1060] == cb[1060] and L[1080:1083] == cb[1080:1083]
    return L[:1060] + L[1061:1080] + [orig1080] + L[1083:]
cloud_before = revert(cb); cloud_after = revert(ca)
print('cloud_before lines', len(cloud_before) - (1 if cloud_before[-1] == '' else 0), 'after', len(cloud_after))
a = '\n'.join(cloud_before); b = '\n'.join(cloud_after)
io.open(D + 'cloud_body_before.sql', 'w', encoding='utf-8', newline='\n').write(a)
io.open(D + 'cloud_body_after.sql', 'w', encoding='utf-8', newline='\n').write(b)

al = a.splitlines(keepends=True); bl = b.splitlines(keepends=True)
sm = difflib.SequenceMatcher(None, al, bl, autojunk=False)
hunks = []
for g in sm.get_grouped_opcodes(3):
    i1, i2, j1, j2 = g[0][1], g[-1][2], g[0][3], g[-1][4]
    o = ''.join(al[i1:i2]); n = ''.join(bl[j1:j2])
    while a.count(o) != 1:
        i1 = max(0, i1 - 1); j1 = max(0, j1 - 1); i2 += 1; j2 += 1
        o = ''.join(al[i1:i2]); n = ''.join(bl[j1:j2])
    hunks.append((i1, i2, j1, j2, o, n))
t = a
for h in hunks:
    assert t.count(h[4]) == 1
    p = t.index(h[4]); t = t[:p] + h[5] + t[p + len(h[4]):]
assert t == b, 'forward mismatch'
# 되돌리기 시뮬레이션(새 문구 → 기준 문구)
t2 = b
for h in hunks:
    assert t2.count(h[5]) == 1, 'reverse anchor not unique'
    p = t2.index(h[5]); t2 = t2[:p] + h[4] + t2[p + len(h[5]):]
assert t2 == a, 'reverse mismatch'
delta = len(b) - len(a); ntag = b.count(TAG)
print('hunks', len(hunks), 'delta', delta, 'tag', ntag)

def q(s):
    for o, c in (('~', '~'), ('!', '!'), ('#', '#'), ('^', '^')):
        if (c + "'") not in s:
            return "q'" + o + s + c + "'"
    raise SystemExit('no quote')
def lit(var, s):
    out = ['    %s := NULL;' % var]
    for k in range(0, len(s), 20000):
        out.append('    %s := %s || %s;' % (var, var, q(s[k:k + 20000])))
    return '\n'.join(out)

FUNCS = '''    FUNCTION cnt(c CLOB, t CLOB) RETURN PLS_INTEGER IS
        n PLS_INTEGER := 0; p PLS_INTEGER := 1;
    BEGIN
        LOOP
            p := DBMS_LOB.INSTR(c, t, p);
            EXIT WHEN NVL(p, 0) = 0;
            n := n + 1; p := p + DBMS_LOB.GETLENGTH(t);
        END LOOP;
        RETURN n;
    END;
    PROCEDURE hunk(k PLS_INTEGER) IS
    BEGIN
        v_cnt := cnt(v_new, v_o);
        IF v_cnt <> 1 THEN
            RAISE_APPLICATION_ERROR(-20011, '중단 — PACKAGE BODY {OBJ} 변경 ' || k || ' 기준 문구 ' || v_cnt || '건(1 기대) · 클라우드 원문이 기준본과 다름. 원문 무변경');
        END IF;
        v_pos := DBMS_LOB.INSTR(v_new, v_o);
        v_new := SUBSTR(v_new, 1, v_pos - 1) || v_n || SUBSTR(v_new, v_pos + DBMS_LOB.GETLENGTH(v_o));
    END;
'''
ACCT = '''DECLARE
    g_user   VARCHAR2(128) := SYS_CONTEXT('USERENV', 'SESSION_USER');
    g_schema VARCHAR2(128) := SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA');
    g_miss   VARCHAR2(1000);
BEGIN
    IF g_user <> 'SCM_MGR' OR g_schema <> 'SCM_MGR' THEN
        DBMS_OUTPUT.PUT_LINE('STOP    실행 계정 ' || g_user || ' · CURRENT_SCHEMA ' || g_schema || ' — SCM_MGR 이 아님');
        DBMS_OUTPUT.PUT_LINE('        조치: SCM_MGR 계정으로 접속해 이 파일을 다시 실행(CURRENT_SCHEMA 만 다르면 ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR 실행 뒤)');
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || g_user || ' / CURRENT_SCHEMA ' || g_schema || ' 가 SCM_MGR 아님 — 변경 전에 멈춤');
    END IF;
    SELECT LISTAGG(R.P, ', ') WITHIN GROUP (ORDER BY R.P) INTO g_miss
      FROM (SELECT 'CREATE PROCEDURE' P FROM DUAL) R
     WHERE NOT EXISTS (SELECT 1 FROM SESSION_PRIVS S WHERE S.PRIVILEGE IN (R.P, REPLACE(R.P, 'CREATE ', 'CREATE ANY ')));
    IF g_miss IS NOT NULL THEN
        DBMS_OUTPUT.PUT_LINE('STOP    권한 없음: ' || g_miss || ' (실행 계정 ' || g_user || ')');
        RAISE_APPLICATION_ERROR(-20981, '권한 없음: ' || g_miss || ' — 변경 전에 멈춤');
    END IF;
    DBMS_OUTPUT.PUT_LINE('OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE PROCEDURE');
END;
/
'''
RUNNING = """/* 실행 중인 저장 세션 확인. 저장, RTF 실행 중이면 컴파일이 잠금 대기(ORA-04021)로 멈추므로 먼저 멈춤. GV$ 조회 권한이 없으면 WARN 만 출력 */
DECLARE
    v_run PLS_INTEGER;
BEGIN
    EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM GV$SESSION S'
                   || ' WHERE S.STATUS = ''ACTIVE'''
                   || '   AND NOT (S.INST_ID = SYS_CONTEXT(''USERENV'', ''INSTANCE'') AND S.SID = SYS_CONTEXT(''USERENV'', ''SID''))'
                   || '   AND EXISTS (SELECT 1 FROM GV$SQLAREA Q WHERE Q.INST_ID = S.INST_ID AND Q.SQL_ID = S.SQL_ID'
                   || '                 AND UPPER(Q.SQL_TEXT) LIKE ''%PKG'' || ''_SCP0009.%'')'
       INTO v_run;
    IF v_run > 0 THEN
        RAISE_APPLICATION_ERROR(-20982, 'PKG_SCP0009 실행 중 세션 ' || v_run || '건 — 끝난 뒤 다시 실행. 원문 무변경');
    END IF;
    DBMS_OUTPUT.PUT_LINE('OK      PKG_SCP0009 실행 중 세션 0건');
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE = -20982 THEN RAISE; END IF;
        DBMS_OUTPUT.PUT_LINE('WARN    실행 중 세션 확인 못함(' || SQLERRM || ') — 저장, RTF 실행이 없는 시각에 실행');
END;
/
"""


def _inner(blk):
    b = blk.strip()
    assert b.endswith('/'); b = b[:-1].rstrip()
    if b.startswith('/*'): b = b[b.index('*/') + 2:].lstrip()
    return '\n'.join('    ' + x if x else x for x in b.split('\n')) + '\n'
GUARD_IN = '    /* 계정, 실행 중 세션 확인(앞 블록이 실패해도 여기서 다시 멈춤) */\n' + _inner(ACCT) + _inner(RUNNING)

def patch_block(reverse, src_view, owner_pred, obj, guards=True):
    hs = []
    for k, (i1, i2, j1, j2, o, n) in enumerate(hunks, 1):
        oo, nn = (n, o) if reverse else (o, n)
        hs.append('\n    -- 변경 %d: 기준본 L%d~%d ↔ 수정본 L%d~%d\n' % (k, i1 + 1, i2, j1 + 1, j2))
        hs.append(lit('v_o', oo) + '\n' + lit('v_n', nn) + '\n    hunk(%d);\n' % k)
    want_tag_src, want_tag_new = (ntag, 0) if reverse else (0, ntag)
    d = -delta if reverse else delta
    act = '되돌림' if reverse else '적용'
    s = ('DECLARE\n    v_raw CLOB;\n    v_src CLOB;\n    v_new CLOB;\n    v_o   CLOB;\n    v_n   CLOB;\n'
         '    v_cnt PLS_INTEGER;\n    v_pos PLS_INTEGER;\n    v_st  VARCHAR2(30);\n    v_err PLS_INTEGER;\n'
         + FUNCS.replace('{OBJ}', obj) +
         'BEGIN\n@@GUARD@@    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);\n'
         "    FOR r IN (SELECT TEXT FROM %s WHERE %sNAME = '%s' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP\n"
         '        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);\n    END LOOP;\n'
         '    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN\n'
         "        RAISE_APPLICATION_ERROR(-20010, '중단 — PACKAGE BODY %s 없음. 원문 무변경');\n    END IF;\n"
         '    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));\n') % (src_view, owner_pred, obj, obj)
    s += ("    IF cnt(v_src, '%s') = %d THEN\n"
          "        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY %s — 이미 %s 상태(변경 표시 %d건) · 원문 무변경');\n"
          '        RETURN;\n    END IF;\n'
          "    IF cnt(v_src, '%s') <> %d THEN\n"
          "        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY %s 변경 표시 ' || cnt(v_src, '%s') || '건(%d 기대). 원문 무변경');\n"
          '    END IF;\n    v_new := v_src;\n') % (TAG, want_tag_new, obj, act, want_tag_new, TAG, want_tag_src, obj, TAG, want_tag_src)
    s = s.replace('@@GUARD@@', GUARD_IN if guards else '')
    s += ''.join(hs)
    s += ("    IF cnt(v_new, '%s') <> %d OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> %d THEN\n"
          "        RAISE_APPLICATION_ERROR(-20012, '중단 — 조립 뒤 변경 표시 ' || cnt(v_new, '%s') || '(%d 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '(%d 기대). 원문 무변경');\n"
          '    END IF;\n') % (TAG, want_tag_new, d, TAG, want_tag_new, d)
    s += ("    BEGIN\n        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_new;\n"
          '    EXCEPTION WHEN OTHERS THEN\n        NULL;   -- 컴파일 오류 동반 생성도 예외로 옴 → 아래 STATUS 로 판정\n    END;\n'
          "    SELECT STATUS INTO v_st FROM %s WHERE %sOBJECT_NAME = '%s' AND OBJECT_TYPE = 'PACKAGE BODY';\n"
          "    SELECT COUNT(*) INTO v_err FROM %s WHERE %sNAME = '%s' AND TYPE = 'PACKAGE BODY';\n"
          "    IF v_st <> 'VALID' OR v_err > 0 THEN\n"
          "        FOR e IN (SELECT LINE, POSITION, TEXT FROM %s WHERE %sNAME = '%s' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP\n"
          "            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);\n        END LOOP;\n"
          "        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;   -- 원문 자동 복원\n"
          "        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY %s 컴파일 실패(' || v_st || ', 오류 ' || v_err || ') → 원문 복원함');\n"
          '    END IF;\n'
          "    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY %s — %d개 구간 %s · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));\n"
          'END;\n/\n') % (src_view.replace('SOURCE', 'OBJECTS'), owner_pred, obj,
                          src_view.replace('SOURCE', 'ERRORS'), owner_pred, obj,
                          src_view.replace('SOURCE', 'ERRORS'), owner_pred, obj, obj, obj, len(hunks), act)
    return s

CHECK = '''/* 확인 — VALID, 오류 0, 변경 표시 건수 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0009' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0009' ORDER BY TYPE, SEQUENCE;
SELECT COUNT(*) AS TAG_LINES, %d AS EXPECT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0009' AND TYPE = 'PACKAGE BODY' AND TEXT LIKE '%%E20261216-SCP0009WKUPD%%';
SELECT MAX(LINE) AS BODY_LINES, %d AS EXPECT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0009' AND TYPE = 'PACKAGE BODY';
'''

FRESH = '-- SOURCE-FRESH: SCM_MGR PKG_SCP0009 BODY (클라우드 W4 회신 LAST_DDL 2026-12-12 15:15:10, 6,572줄) · 사내 ZIOUI1 원문 FETCHED=2026-12-16 10:51:00 · 클라우드 회신 FETCHED=2026-12-16 11:30:04\n'
nl_a = len(cloud_before) - (1 if cloud_before[-1] == '' else 0)
nl_b = len(cloud_after) - (1 if cloud_after[-1] == '' else 0)

def head(title, what):
    return (FRESH + '/* %s\n * 패키지 SCP0009_CLOUD_DB_MOD_20261216_1145 · 생성 _artifacts/_diagnostics/SCP0009_PERF_20261216/gen_cloud.py · 2026-12-16\n'
            ' * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)\n * %s\n */\nSET DEFINE OFF\nSET SERVEROUTPUT ON SIZE UNLIMITED\n') % (title, what)

if len(sys.argv) > 1 and sys.argv[1] == 'rehearsal':
    obj = 'PKG_SCP0009_ZC'
    fw = patch_block(False, 'ALL_SOURCE', "OWNER = 'SCM_MGR' AND ", obj, False)
    rv = patch_block(True, 'ALL_SOURCE', "OWNER = 'SCM_MGR' AND ", obj, False)
    io.open(D + 'rehearsal_fw.sql', 'w', encoding='utf-8', newline='\n').write(fw)
    io.open(D + 'rehearsal_rv.sql', 'w', encoding='utf-8', newline='\n').write(rv)
    print('rehearsal written'); sys.exit(0)

os.makedirs(PKG + 'A_DB', exist_ok=True)
f20 = (head('20_PKG_PKG_SCP0009 — 주간 저장 원장 UPDATE 반복 밖 이동 %s' % TAG,
            '클라우드 원문 위 %d개 구간만 교체(기준 문구 1건 확인). 컴파일 오류면 원문 자동 복원. 결과 = Output 창 SKIP/APPLY/ERROR 줄' % len(hunks))
       + ACCT + RUNNING + patch_block(False, 'USER_SOURCE', '', 'PKG_SCP0009') + '\n' + CHECK % (ntag, nl_b))
f99 = (head('99_ROLLBACK — 20 파일 적용을 되돌림(문제 시에만)', '변경 표시 %d건이 있을 때만 %d개 구간을 기준 문구로 되돌림. 표시 0건이면 SKIP' % (ntag, len(hunks)))
       + ACCT + RUNNING + patch_block(True, 'USER_SOURCE', '', 'PKG_SCP0009') + '\n' + CHECK % (0, nl_a))
io.open(PKG + 'A_DB/20_PKG_PKG_SCP0009.sql', 'w', encoding='utf-8', newline='\n').write(f20)
io.open(PKG + 'A_DB/99_ROLLBACK.sql', 'w', encoding='utf-8', newline='\n').write(f99)
print('package written', len(f20), len(f99), 'lines', nl_a, '->', nl_b)
