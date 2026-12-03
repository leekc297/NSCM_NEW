# -*- coding: utf-8 -*-
"""PR_SSP_ANL_SHIP_PLAN_CUTOFF WH_STOCK(757행)·BALANCE(891행) 스칼라 서브쿼리 치환안 등가 비교 · 사내 ZIOUI1 · 조회만
법인마다
  1) DB 원문(ALL_SOURCE, 실행 시점 조회) 96~756행을 익명 블록으로 실행해 GT_SSP_ANL_SHIP_PLAN_C 를 SP 와 같게 채움 (GT 만 씀)
  2) WH_STOCK 원문 SELECT vs 치환 SELECT : 전 행 비교(다중집합) + 소요·buffer gets
  3) 원문 WH_STOCK INSERT 실행 → BALANCE 원문 SELECT vs 치환 SELECT 전 행 비교
  4) ROLLBACK (COMMIT 없음)
  python 07_whbal_equiv.py [PLAN_START=20261202] [법인,...]
"""
import sys, re, time, collections
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

PS = sys.argv[1] if len(sys.argv) > 1 else '20261202'
COS = sys.argv[2].split(',') if len(sys.argv) > 2 else ['GM00', 'HD00', 'HG00', 'HM00', 'HQ00', 'MI00', 'NA00', 'NB00', 'NJ00', 'ST00', 'WA00']
GT = 'GT_SSP_ANL_SHIP_PLAN_C'

u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
c.call_timeout = 0
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL")
assert cur.fetchone()[0] == 'ZIOUI1'

cur.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'), STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PR_SSP_ANL_SHIP_PLAN_CUTOFF' AND OBJECT_TYPE='PROCEDURE'")
print('원문 LAST_DDL', cur.fetchone(), 'FETCHED', time.strftime('%Y-%m-%d %H:%M:%S'), flush=True)
cur.execute("SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PR_SSP_ANL_SHIP_PLAN_CUTOFF' AND TYPE='PROCEDURE' ORDER BY LINE")
L = {ln: t.rstrip('\r\n') for ln, t in cur.fetchall()}


def rng(a, b):
    return '\n'.join(L[i] for i in range(a, b + 1))


# 원문 위치 확인 (줄 번호가 바뀌었으면 중단)
assert L[70].strip() == 'IS' and L[96].strip() == 'BEGIN' and L[101].strip() == 'BEGIN'
assert L[757].strip() == 'INSERT' and GT in L[758] and "'WH_STOCK'   AS MEASURE" in L[780]
assert L[774].strip().startswith('SELECT Z.DIVISION_ID') and L[826].strip().startswith(', (SELECT X.DIVISION_ID')
assert L[886].strip().endswith('Z.FROM_SITE;')
assert L[891].strip() == 'INSERT' and "'BALANCE'   AS MEASURE" in L[914]
assert L[908].strip().startswith('SELECT B.DIVISION_ID') and L[943].strip().startswith('AND B.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;')

VARS = ['V_DATA_START_YYYYMMDD', 'V_DIVISION_ID', 'V_COMPANY_ID', 'V_PLAN_START_YYYYMMDD', 'D_PREV_DATE', 'P_COMPANY_ID', 'V_PREV_YYYYMMDD']


def bindify(sql):
    sql = sql.rstrip().rstrip(';')
    return re.sub(r'\b(' + '|'.join(VARS) + r')\b', lambda m: ':' + m.group(1).lower(), sql)


def binds_for(sql, allb):
    names = set(n.lower() for n in re.findall(r':([A-Za-z_]+)', sql))
    return {k: v for k, v in allb.items() if k in names}


WH_ORIG_INS = bindify(rng(757, 886))
WH_ORIG_SEL = bindify(rng(774, 886))
BAL_ORIG_SEL = bindify(rng(908, 943))
BOH_PART = rng(826, 886)   # BOH 인라인 뷰 + 외부조인 조건 원문 그대로

SIGNED = """CASE IZ.MEASURE WHEN 'SHIP_PLAN'     THEN -1 * NVL(IZ.QTY, 0)
                                    WHEN 'INTN_MOVEMENT' THEN -1 * NVL(IZ.QTY, 0)
                                    WHEN 'PROD_PLAN'     THEN      NVL(IZ.QTY, 0)
                                    ELSE 0.0
                     END"""
WH_NEW_SEL = bindify(f"""
        SELECT Z.DIVISION_ID
             , Z.COMPANY_ID
             , Z.PLAN_START_YYYYMMDD
             , Z.ITEM_ID
             , Z.FROM_SITE
             , '-'          AS TO_SITE
             , 'WH_STOCK'   AS MEASURE
             , Z.YYYYMMDD
             , '-'          AS BOD_ID
             /* 전일까지 누계(PROD_PLAN - SHIP_PLAN - INTN_MOVEMENT) + 당일 재고 */
             , Z.PREV_QTY + NVL(BOH.QTY, 0)  AS QTY
             , '-'          AS INCOTERMS
             , '-'          AS TRANSPORT_MODE
             , '-'          AS PROJECT_CODE
             , '-'          AS FCST_TYPE
             , '-'          AS CONFIRM_ID
          FROM (SELECT IZ.DIVISION_ID
                     , IZ.COMPANY_ID
                     , IZ.PLAN_START_YYYYMMDD
                     , IZ.ITEM_ID
                     , IZ.FROM_SITE
                     , IZ.YYYYMMDD
                     /* 원문 스칼라 서브쿼리(같은 키, V_DATA_START_YYYYMMDD <= 일자 < 당일) = 일자별 합의 앞 일자 누계. 키 NULL 이면 원문 등호 불성립 = 0 */
                     , CASE WHEN IZ.ITEM_ID IS NULL OR IZ.FROM_SITE IS NULL THEN 0
                            ELSE NVL(SUM(SUM({SIGNED}))
                                        OVER (PARTITION BY IZ.DIVISION_ID, IZ.COMPANY_ID, IZ.PLAN_START_YYYYMMDD, IZ.ITEM_ID, IZ.FROM_SITE
                                                  ORDER BY IZ.YYYYMMDD
                                                  ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0)
                       END AS PREV_QTY
                  FROM {GT} IZ
                 WHERE 1 = 1
                   AND IZ.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                   AND IZ.MEASURE IN ('SHIP_PLAN', 'PROD_PLAN', 'INTN_MOVEMENT')
                   AND IZ.COMPANY_ID          = V_COMPANY_ID
                   AND IZ.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                   AND IZ.YYYYMMDD           >= V_DATA_START_YYYYMMDD
                 GROUP BY IZ.DIVISION_ID
                        , IZ.COMPANY_ID
                        , IZ.PLAN_START_YYYYMMDD
                        , IZ.ITEM_ID
                        , IZ.FROM_SITE
                        , IZ.YYYYMMDD) Z
{BOH_PART}""")

BAL_NEW_SEL = bindify(f"""
        SELECT B.DIVISION_ID
             , B.COMPANY_ID
             , B.PLAN_START_YYYYMMDD
             , B.ITEM_ID
             , B.FROM_SITE
             , B.TO_SITE
             , 'BALANCE'   AS MEASURE
             , B.YYYYMMDD
             , B.BOD_ID
             , B.QTY - SC.SHIP_QTY  AS QTY   /* 같은 키·일자 SHIP_PLAN 없으면 NULL (원문 스칼라 서브쿼리 0행 = NULL) */
             , B.INCOTERMS
             , B.TRANSPORT_MODE
             , B.PROJECT_CODE
             , B.FCST_TYPE
             , '-'         AS CONFIRM_ID
          FROM {GT} B
             , (SELECT S.DIVISION_ID
                     , S.COMPANY_ID
                     , S.PLAN_START_YYYYMMDD
                     , S.ITEM_ID
                     , S.FROM_SITE
                     , S.YYYYMMDD
                     , SUM(S.QTY)  AS SHIP_QTY
                  FROM {GT} S
                 WHERE 1 = 1
                   AND S.MEASURE             = 'SHIP_PLAN'
                   AND S.COMPANY_ID          = V_COMPANY_ID
                   AND S.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                 GROUP BY S.DIVISION_ID
                        , S.COMPANY_ID
                        , S.PLAN_START_YYYYMMDD
                        , S.ITEM_ID
                        , S.FROM_SITE
                        , S.YYYYMMDD) SC
         WHERE 1 = 1
           AND B.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           AND B.MEASURE             = 'WH_STOCK'
           AND B.COMPANY_ID          = V_COMPANY_ID
           AND B.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
           AND SC.DIVISION_ID(+)         = B.DIVISION_ID
           AND SC.COMPANY_ID(+)          = B.COMPANY_ID
           AND SC.PLAN_START_YYYYMMDD(+) = B.PLAN_START_YYYYMMDD
           AND SC.ITEM_ID(+)             = B.ITEM_ID
           AND SC.FROM_SITE(+)           = B.FROM_SITE
           AND SC.YYYYMMDD(+)            = B.YYYYMMDD""")


def gets():
    cur.execute("SELECT s.VALUE FROM V$MYSTAT s JOIN V$STATNAME n ON n.STATISTIC#=s.STATISTIC# WHERE n.NAME='session logical reads'")
    return cur.fetchone()[0]


def run(sql, b):
    g0 = gets(); t0 = time.time()
    cur.execute(sql, binds_for(sql, b))
    rows = cur.fetchall() if cur.description else cur.rowcount
    return rows, time.time() - t0, gets() - g0


def cmp(tag, co, a, b):
    ca, cb = collections.Counter(a), collections.Counter(b)
    only_a, only_b = ca - cb, cb - ca
    ok = not only_a and not only_b
    print(f"  {tag} 원문 {len(a)}행 / 치환 {len(b)}행 / 일치 {'Y' if ok else 'N'}", flush=True)
    for r in list(only_a.elements())[:3]:
        print('    원문만', r)
    for r in list(only_b.elements())[:3]:
        print('    치환만', r)
    return ok


cur.execute("SELECT SUBSTR(LISTAGG(DIVISION_ID, ',') WITHIN GROUP (ORDER BY DIVISION_ID), 1, 100) FROM SCM_MST_DIVISION WHERE VALID_YN = 'Y' AND ATTRIBUTE3 IN ('81', '82')")
div = cur.fetchone()[0]
cur.execute("SELECT TO_CHAR(TO_DATE(:p,'YYYYMMDD')-1,'YYYYMMDD'), TO_DATE(:p,'YYYYMMDD')-1 FROM DUAL", p=PS)
prev, dprev = cur.fetchone()
print('PLAN_START', PS, 'PREV', prev, 'DIVISION', div, flush=True)

tot = collections.defaultdict(float)
allok = True
for co in COS:
    # 1) GT 채움: 원문 선언부(71~95) + 본문(97~756), 줄 그대로
    blk = ("DECLARE\n    P_COMPANY_ID VARCHAR2(30 CHAR) := '" + co + "';\n    P_PLAN_START_YYYYMMDD VARCHAR2(8 CHAR) := '" + PS + "';\n    R_ERROR_MSG VARCHAR2(4000 CHAR);\n"
           + rng(71, 95) + "\nBEGIN\n" + rng(97, 756) + "\n    END;\nEND;")
    t0 = time.time()
    cur.execute(blk)
    tb = time.time() - t0
    cur.execute(f"SELECT COUNT(*), SUM(CASE WHEN YYYYMMDD IS NULL OR NOT REGEXP_LIKE(YYYYMMDD, '^[0-9]{{8}}$') THEN 1 ELSE 0 END), SUM(CASE WHEN ITEM_ID IS NULL OR FROM_SITE IS NULL THEN 1 ELSE 0 END) FROM {GT}")
    n, bad, nullkey = cur.fetchone()
    print(f"[{co}] GT {n}행 (일자 형식 예외 {bad}, ITEM/FROM_SITE NULL {nullkey}) 채움 {tb:.1f}s", flush=True)
    B = dict(v_data_start_yyyymmdd=PS, v_division_id=div, v_company_id=co, v_plan_start_yyyymmdd=PS,
             d_prev_date=dprev, p_company_id=co, v_prev_yyyymmdd=prev)
    # 2) WH_STOCK
    a, ta, ga = run(WH_ORIG_SEL, B)
    b, tb2, gb = run(WH_NEW_SEL, B)
    print(f"  WH_STOCK 원문 {ta:.2f}s gets={ga} / 치환 {tb2:.2f}s gets={gb}", flush=True)
    allok &= cmp('WH_STOCK', co, a, b)
    tot['WH_ORIG'] += ta; tot['WH_NEW'] += tb2
    # 3) 원문 WH_STOCK INSERT 후 BALANCE
    nins, ti, gi = run(WH_ORIG_INS, B)
    print(f"  WH_STOCK 원문 INSERT {nins}행 {ti:.2f}s gets={gi}", flush=True)
    a, ta, ga = run(BAL_ORIG_SEL, B)
    b, tb2, gb = run(BAL_NEW_SEL, B)
    print(f"  BALANCE 원문 {ta:.2f}s gets={ga} / 치환 {tb2:.2f}s gets={gb}", flush=True)
    allok &= cmp('BALANCE', co, a, b)
    tot['BAL_ORIG'] += ta; tot['BAL_NEW'] += tb2
    c.rollback()
    cur.execute(f"DELETE FROM {GT}")
    c.rollback()

print('== 합계(초)', {k: round(v, 1) for k, v in tot.items()}, flush=True)
print('== 전 법인 전 행 일치', 'Y' if allok else 'N', flush=True)
c.rollback()
