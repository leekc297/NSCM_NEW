# -*- coding: utf-8 -*-
"""PKG_SSP0045 조회 속도 개선 · 사내 ZIOUI1 (SCM_MGR)
  P_SSP0045_GET_SHIPMENT_REQUEST 915행 GT_SSP0045_SHIP_ROW INSERT 안의 '7. Inspection plan'(SCM_DNM_PLAN_FROZEN_V) 분기를
  별도 INSERT 로 떼고, 특성 공정(LOOKUP OPERATION_CHAR) 목록을 변수 10개 IN 목록으로 넘김
  → 공정 조건이 뷰 안 FP_DAILY_PRODUCTIOIN_PLAN_H 까지 전달되어 읽기량 감소. 공정이 10개를 넘으면 종전 서브쿼리 문장으로 실행.
  python -u 11_apply_tuning.py fetch    : DB 원문(ALL_SOURCE) 새로 조회 → PKG_SSP0045.BODY.ASIS.sql 저장, 변경본 PKG_SSP0045.BODY.TOBE.sql 생성
  python -u 11_apply_tuning.py apply    : FRESH-GATE(현재 원문 == ASIS) 통과 시 TOBE 컴파일, VALID·ALL_ERRORS 0·DB==TOBE 확인
  python -u 11_apply_tuning.py restore  : FRESH-GATE(현재 원문 == TOBE) 통과 시 ASIS 로 원복
"""
import sys, pathlib, datetime
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

HERE = pathlib.Path(__file__).resolve().parent
ASIS = HERE / 'PKG_SSP0045.BODY.ASIS.sql'
TOBE = HERE / 'PKG_SSP0045.BODY.TOBE.sql'

HIST_OLD = " * 2026.09.29   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환\n"
HIST_NEW = HIST_OLD + " * 2026.12.03   ZIONEX       속도 개선 : P_SSP0045_GET_SHIPMENT_REQUEST Inspection plan(SCM_DNM_PLAN_FROZEN_V) 별도 INSERT, 특성 공정 목록 변수 전달\n"

DECL_OLD = "        V_ITEM_TAB                  T_STR_TAB := T_STR_TAB();\n    BEGIN\n\n        V_PLAN_START_YYYYMMDD   := TO_CHAR(SYSDATE, 'YYYYMMDD');\n"
DECL_NEW = """        V_ITEM_TAB                  T_STR_TAB := T_STR_TAB();
        /* 2026.12.03 속도 : 특성 공정(LOOKUP OPERATION_CHAR) 목록. 10개까지 변수 IN 목록으로 넘겨 SCM_DNM_PLAN_FROZEN_V 안 공정 조건으로 전달 */
        V_OP_CHAR_CNT               NUMBER := 0;
        V_FILTER_CNT                NUMBER := 0;
        V_OP_CHAR_01                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_02                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_03                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_04                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_05                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_06                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_07                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_08                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_09                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_10                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
    BEGIN

        V_PLAN_START_YYYYMMDD   := TO_CHAR(SYSDATE, 'YYYYMMDD');
"""

# 915행 INSERT 안 '7. Inspection plan' 분기 (앞 UNION ALL 포함). 원문 그대로 떼어 아래 별도 INSERT 로 옮김
B7_START = """                  UNION ALL
                 /*---------------------------------------------
                  * 7. Inspection plan : FP 특성계획
                  *---------------------------------------------*/
"""
B7_END_MARK = """                          OR FP.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)) )
"""
B7_REPLACE = """                 /* 7. Inspection plan(FP 특성계획, 소형(40) 제외) : 2026.12.03 속도 개선으로 이 INSERT 다음 별도 INSERT 로 옮김 */
"""
OP_SUBQ = """                    AND FP.OPERATION_ID IN (SELECT SEGMENT1
                                              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                             WHERE LOOKUP_TYPE = 'OPERATION_CHAR'
                                               AND VALID_YN    = 'Y')
"""
OP_LIST = """                    AND FP.OPERATION_ID IN ( V_OP_CHAR_01, V_OP_CHAR_02, V_OP_CHAR_03, V_OP_CHAR_04, V_OP_CHAR_05
                                           , V_OP_CHAR_06, V_OP_CHAR_07, V_OP_CHAR_08, V_OP_CHAR_09, V_OP_CHAR_10 )
"""
INS_END = """                , TOT.SEQ
                , TOT.BOD_ID;                                  /* BOD 2단계 개발 */

        /* LT DAY 삭제 */
"""
WRAP_HEAD = """        INSERT INTO GT_SSP0045_SHIP_ROW
        ( DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, TR_MODE, INCOTERMS, BOD_ID
        , LT_DAY, MEASURE, YYYYMMDD, QTY, PROJECT_CODE, FCST_TYPE, SEQ )
        SELECT TOT.DIVISION_ID
             , TOT.ITEM_ID
             , MAX(NVL(I.NICK_NAME, ' '))                     AS NICK_NAME
             , TOT.FROM_SITE
             , TOT.TO_SITE
             , TOT.TR_MODE
             , TOT.INCOTERMS
             , TOT.BOD_ID                                     AS BOD_ID      /* BOD 2단계 개발 */
             , TO_CHAR(MAX(NVL(BOD.LT_TOTAL, 0)))             AS LT_DAY
             , TOT.MEASURE
             , TOT.YYYYMMDD
             , SUM(ROUND(TOT.QTY, 0))                         AS QTY
             , TOT.PROJECT_CODE
             , TOT.FCST_TYPE
             , TOT.SEQ
          FROM (
"""
WRAP_TAIL = """               )  TOT
             , SCP_MST_BOD_N_V         BOD
             /* 7. 분기 품목은 GT_SSP0045_FILTER 품목(915행 INSERT 의 NICK_NAME 대상 품목에 포함)이라 같은 NICK_NAME */
             , ( SELECT ITEM_ID
                      , MAX(NICK_NAME)                        AS NICK_NAME
                   FROM SCM_MST_ITEM_SN
                  WHERE NICK_NAME IS NOT NULL
                    AND ITEM_ID IN (SELECT XE.ITEM_ID
                                      FROM GT_SSP0045_FILTER XE)
                  GROUP BY ITEM_ID )  I
         WHERE TOT.DIVISION_ID   = BOD.DIVISION_ID(+)
           AND TOT.BOD_ID        = BOD.BOD_ID(+)
           AND TOT.ITEM_ID       = I.ITEM_ID(+)
         GROUP BY TOT.DIVISION_ID
                , TOT.ITEM_ID
                , TOT.FROM_SITE
                , TOT.TO_SITE
                , TOT.TR_MODE
                , TOT.INCOTERMS
                , TOT.MEASURE
                , TOT.YYYYMMDD
                , TOT.PROJECT_CODE
                , TOT.FCST_TYPE
                , TOT.SEQ
                , TOT.BOD_ID;
"""


def indent(txt, n):
    return ''.join((' ' * n + ln) if ln.strip() else ln for ln in txt.splitlines(True))


NEW_HEAD = """
        /*---------------------------------------------
         * 7. Inspection plan : FP 특성계획 (소형(40) 제외)
         *    2026.12.03 속도 : 915행 INSERT 에서 떼어 냄. 특성 공정 목록을 변수 IN 목록으로 넘기면
         *    공정 조건이 SCM_DNM_PLAN_FROZEN_V 안 FP_DAILY_PRODUCTIOIN_PLAN_H 까지 전달됨(서브쿼리는 전달 안 됨).
         *    집계 키(MEASURE = 'INSP_PLAN', SEQ = 7, DIVISION_ID <> '40')가 915행 다른 분기와 겹치지 않아 결과 같음.
         *    공정이 10개를 넘으면 종전 서브쿼리 문장으로 실행
         *---------------------------------------------*/
        SELECT COUNT(*)
             , MAX(CASE WHEN RN =  1 THEN SEGMENT1 END), MAX(CASE WHEN RN =  2 THEN SEGMENT1 END)
             , MAX(CASE WHEN RN =  3 THEN SEGMENT1 END), MAX(CASE WHEN RN =  4 THEN SEGMENT1 END)
             , MAX(CASE WHEN RN =  5 THEN SEGMENT1 END), MAX(CASE WHEN RN =  6 THEN SEGMENT1 END)
             , MAX(CASE WHEN RN =  7 THEN SEGMENT1 END), MAX(CASE WHEN RN =  8 THEN SEGMENT1 END)
             , MAX(CASE WHEN RN =  9 THEN SEGMENT1 END), MAX(CASE WHEN RN = 10 THEN SEGMENT1 END)
          INTO V_OP_CHAR_CNT
             , V_OP_CHAR_01, V_OP_CHAR_02, V_OP_CHAR_03, V_OP_CHAR_04, V_OP_CHAR_05
             , V_OP_CHAR_06, V_OP_CHAR_07, V_OP_CHAR_08, V_OP_CHAR_09, V_OP_CHAR_10
          FROM ( SELECT SEGMENT1
                      , ROW_NUMBER() OVER (ORDER BY SEGMENT1)  AS RN
                   FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                  WHERE LOOKUP_TYPE = 'OPERATION_CHAR'
                    AND VALID_YN    = 'Y' )  OC;

        IF V_OP_CHAR_CNT <= 10 THEN
"""
NL = '\n'
CRLF = '\r\n'


def C(x):
    return x


def build(src):
    """ALL_SOURCE 원문 줄바꿈 = CRLF 1998줄 + LF 68줄(2026-12-03 실측). LF 로 맞춰 바꾼 뒤
    바뀌지 않은 줄은 원문 바이트(줄바꿈 포함) 그대로, 새로 생긴 줄은 CRLF 로 되돌림"""
    import difflib
    raw = src.splitlines(True)
    norm = [l.rstrip('\r\n') for l in raw]
    out = build_lf(src.replace(CRLF, NL)).split(NL)
    last_nl = out and out[-1] == ''
    if last_nl:
        out = out[:-1]
    res = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, norm, out, autojunk=False).get_opcodes():
        if op == 'equal':
            res.extend(raw[i1:i2])
        else:
            res.extend(l + CRLF for l in out[j1:j2])
    txt = ''.join(res)
    if not src.endswith(NL) and txt.endswith(CRLF):
        txt = txt[:-2]
    return txt


def build_lf(src):
    for k in (HIST_OLD, DECL_OLD, B7_START, INS_END):
        assert src.count(C(k)) == 1, 'ASIS 표지 불일치: ' + k[:60]
    s = src.replace(C(HIST_OLD), C(HIST_NEW)).replace(C(DECL_OLD), C(DECL_NEW))
    a = s.index(C(B7_START))
    b = s.index(C(B7_END_MARK), a) + len(C(B7_END_MARK))
    branch = s[a:b]
    assert branch.count(C(OP_SUBQ)) == 1 and branch.count('UNION ALL') == 1, '7. 분기 본문 불일치'
    ua = '                  UNION ALL' + NL
    assert s[b:].startswith(ua), '7. 분기 다음이 UNION ALL 아님'
    s = s[:a] + C(B7_REPLACE) + s[b:]
    body = branch[len(ua):]                              # 분기 주석 + SELECT (원문 그대로)
    stmt_list = C(WRAP_HEAD) + body.replace(C(OP_SUBQ), C(OP_LIST)) + C(WRAP_TAIL)
    stmt_subq = C(WRAP_HEAD) + body + C(WRAP_TAIL)
    tail = C("        /* LT DAY 삭제 */" + NL)
    ins_end = C(INS_END)
    # 대상 품목(GT_SSP0045_FILTER)이 비면 7. 분기 결과도 0행(F 조인) → 문장을 건너뜀
    # (2026-12-03 sqlplus 81/P 0행 조회에서 이 문장이 뷰를 먼저 읽어 5.52초, 1,184,668 gets)
    guard = C("        /* 2026.12.03 속도 : 대상 품목이 없으면 Inspection plan 조회 건너뜀(F 조인이라 결과 0행) */" + NL
              + "        SELECT COUNT(*) INTO V_FILTER_CNT FROM GT_SSP0045_FILTER WHERE ROWNUM = 1;" + NL + NL
              + "        IF V_FILTER_CNT > 0 THEN" + NL)
    new_block = (ins_end[:-len(tail)] + guard + indent(C(NEW_HEAD).lstrip(NL), 4) + indent(stmt_list, 8)
                 + C("            ELSE" + NL) + indent(stmt_subq, 8) + C("            END IF;" + NL)
                 + C("        END IF;" + NL + NL) + tail)
    s = s.replace(ins_end, new_block)
    return s


def conn():
    u, p, d = ora.conn_info()
    c = oracledb.connect(user=u, password=p, dsn=d)
    c.call_timeout = 120000
    cur = c.cursor()
    # 원문 머리말에 스키마가 없음(PACKAGE BODY PKG_SSP0045) → DDL 기본 스키마를 SCM_MGR 로 고정
    # (2026-12-03 14:32:03 이 줄 없이 실행해 SYSTEM 에 본문이 생긴 사고 · 11b_drop_stray.py 로 삭제)
    cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
    cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','CURRENT_SCHEMA') FROM DUAL")
    assert cur.fetchone() == ('ZIOUI1', 'SCM_MGR')
    return c, cur


def db_src(cur):
    cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0045' AND TYPE='PACKAGE BODY' ORDER BY LINE")
    return ''.join(r[0] for r in cur.fetchall())


def ddl_time(cur):
    cur.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'), STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0045' AND OBJECT_TYPE='PACKAGE BODY'")
    return cur.fetchone()


def compile_body(cur, src):
    cur.execute('CREATE OR REPLACE ' + src.rstrip().rstrip('/'))


def check(cur):
    cur.execute("SELECT LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0045' ORDER BY SEQUENCE")
    errs = cur.fetchall()
    cur.execute("SELECT OBJECT_TYPE, STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0045'")
    return errs, cur.fetchall()


def rd(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read()


mode = sys.argv[1]
c, cur = conn()
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
if mode == 'fetch':
    src = db_src(cur)
    ASIS.write_text(src, encoding='utf-8', newline='')
    TOBE.write_text(build(src), encoding='utf-8', newline='')
    print(now, 'FETCH', ddl_time(cur), 'ASIS lines', src.count('\n'), 'TOBE lines', rd(TOBE).count('\n'))
elif mode == 'reapply':
    # 클라우드 패키지 시험(10_PATCH 는 CR 을 빼고 적용) 뒤 사내 원문을 TOBE 바이트 그대로 되돌림. CR 제외 내용이 TOBE 와 같을 때만
    cur_src = db_src(cur)
    if cur_src.replace('\r', '') != rd(TOBE).replace('\r', ''):
        print(now, 'REAPPLY 중단 — CR 제외 내용이 TOBE 와 다름', ddl_time(cur))
        sys.exit(3)
    compile_body(cur, rd(TOBE))
    errs, st = check(cur)
    same = db_src(cur) == rd(TOBE)
    print(datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'REAPPLY status', st, 'errors', errs, 'DB==TOBE', same, ddl_time(cur))
    sys.exit(0 if (not errs and same) else 4)
elif mode in ('apply', 'restore'):
    want_now, target = (ASIS, TOBE) if mode == 'apply' else (TOBE, ASIS)
    cur_src = db_src(cur)
    if cur_src != rd(want_now):
        print(now, 'FRESH-GATE 불일치 — 중단', ddl_time(cur))
        sys.exit(3)
    print(now, 'FRESH-GATE 통과', ddl_time(cur))
    compile_body(cur, rd(target))
    errs, st = check(cur)
    same = db_src(cur) == rd(target)
    print(datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), mode.upper(), 'status', st, 'errors', errs, 'DB==target', same, ddl_time(cur))
    sys.exit(0 if (not errs and same and all(s == 'VALID' for _, s in st)) else 4)
