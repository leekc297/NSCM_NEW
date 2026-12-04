# -*- coding: utf-8 -*-
"""SSP 출하계획 CUTOFF 속도 개선 2건 적용 · 사내 ZIOUI1 (SCM_MGR)
  1) PR_SSP_PLN_SHIP_PLAN_CUTOFF 133~138행 ERP 재고 확인 : ORG_CUTOFF_DATE 조건 + ROWNUM = 1
  2) PR_SSP_ANL_SHIP_PLAN_CUTOFF 757행 WH_STOCK · 891행 BALANCE : 행마다 GT 전체를 읽던 스칼라 서브쿼리 → 일자별 합 누계(분석함수) / 사전 합계 외부조인
  python 09_apply_tuning.py fetch    : DB 원문(ALL_SOURCE) 새로 조회 → *.ASIS.sql 저장, 변경본 *.TOBE.sql 생성
  python 09_apply_tuning.py apply    : FRESH-GATE(현재 원문 == ASIS) 통과 시 TOBE 컴파일, VALID·ALL_ERRORS 0·DB==TOBE 확인
  python 09_apply_tuning.py restore  : FRESH-GATE(현재 원문 == TOBE) 통과 시 ASIS 로 원복
"""
import sys, pathlib, datetime
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

HERE = pathlib.Path(__file__).resolve().parent
MAIN, SUB = 'PR_SSP_PLN_SHIP_PLAN_CUTOFF', 'PR_SSP_ANL_SHIP_PLAN_CUTOFF'
HIST = " * 2026.12.03   ZIONEX       속도 개선 : "

# ---------------------------------------------------------------- 1) 메인 SP ERP 재고 확인
MAIN_OLD = """            SELECT COUNT(*)
              INTO N_ERP_STOCK_CNT
              FROM SCM_DNM_STOCK_V
             WHERE CUTOFF_DATE = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD')   /* '20190825' */
               AND COMPANY_ID  = V_COMPANY_ID                         /* 'G480' */
               AND STOCK_TYPE  = 'INVENTORY';"""
MAIN_NEW = """            /* 2026.12.03 속도 : N_ERP_STOCK_CNT 는 166행 > 0 판정에만 쓰므로 1건 확인(ROWNUM = 1)에서 멈춤.
               ORG_CUTOFF_DATE(원장 마감일 = CUTOFF_DATE + 1) 조건으로 원장 마감일 인덱스를 탐. 대상 행은 CUTOFF_DATE 조건과 같음 */
            SELECT COUNT(*)
              INTO N_ERP_STOCK_CNT
              FROM SCM_DNM_STOCK_V
             WHERE CUTOFF_DATE     = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD')       /* '20190825' */
               AND ORG_CUTOFF_DATE = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD') + 1
               AND COMPANY_ID      = V_COMPANY_ID                             /* 'G480' */
               AND STOCK_TYPE      = 'INVENTORY'
               AND ROWNUM          = 1;"""
MAIN_HIST_AFTER = " * 2026.10.26   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환\n"
MAIN_HIST = HIST + "ERP 재고 확인(SCM_DNM_STOCK_V) ORG_CUTOFF_DATE 조건 + 1건 확인\n"

# ---------------------------------------------------------------- 2) 하위 SP WH_STOCK
WH_OLD_HEAD = """             /* 전일 PROD_PLAN , 전일 SHIP_PLAN */
             , (SELECT NVL(SUM(CASE SA.MEASURE WHEN 'SHIP_PLAN'     THEN -1 * NVL(SA.QTY, 0)
                                               WHEN 'INTN_MOVEMENT' THEN -1 * NVL(SA.QTY, 0)
                                               WHEN 'PROD_PLAN'     THEN      NVL(SA.QTY, 0)
                                               ELSE 0.0
                                END), 0)
                  FROM GT_SSP_ANL_SHIP_PLAN_C SA
                 WHERE 1 = 1
                   AND SA.DIVISION_ID         = Z.DIVISION_ID
                   AND SA.COMPANY_ID          = Z.COMPANY_ID
                   AND SA.PLAN_START_YYYYMMDD = Z.PLAN_START_YYYYMMDD
                   AND SA.ITEM_ID             = Z.ITEM_ID
                   AND SA.FROM_SITE           = Z.FROM_SITE
                   AND SA.MEASURE IN ('SHIP_PLAN', 'PROD_PLAN', 'INTN_MOVEMENT')
                   AND SA.YYYYMMDD            >= V_DATA_START_YYYYMMDD
                   AND SA.YYYYMMDD            <  Z.YYYYMMDD)
               /* 당일  재고 */
               + NVL(BOH.QTY, 0)  AS QTY"""
WH_NEW_HEAD = """             /* 전일 PROD_PLAN , 전일 SHIP_PLAN (2026.12.03 속도 : 스칼라 서브쿼리 -> Z.PREV_QTY 누계) */
             , Z.PREV_QTY
               /* 당일  재고 */
               + NVL(BOH.QTY, 0)  AS QTY"""
WH_OLD_Z = """          FROM (SELECT DISTINCT
                       IZ.DIVISION_ID
                     , IZ.COMPANY_ID
                     , IZ.PLAN_START_YYYYMMDD
                     , IZ.ITEM_ID
                     , IZ.FROM_SITE
                     , IZ.YYYYMMDD
                  FROM GT_SSP_ANL_SHIP_PLAN_C IZ"""
WH_NEW_Z = """          FROM (SELECT IZ.DIVISION_ID
                     , IZ.COMPANY_ID
                     , IZ.PLAN_START_YYYYMMDD
                     , IZ.ITEM_ID
                     , IZ.FROM_SITE
                     , IZ.YYYYMMDD
                     /* 2026.12.03 속도 : 원본 스칼라 서브쿼리(같은 키, V_DATA_START_YYYYMMDD <= 일자 < 당일 합)
                        = 일자별 합의 앞 일자까지 누계. ITEM_ID, FROM_SITE 가 NULL 이면 원본 등호가 성립하지 않아 0 */
                     , CASE WHEN IZ.ITEM_ID IS NULL OR IZ.FROM_SITE IS NULL THEN 0
                            ELSE NVL(SUM(SUM(CASE IZ.MEASURE WHEN 'SHIP_PLAN'     THEN -1 * NVL(IZ.QTY, 0)
                                                             WHEN 'INTN_MOVEMENT' THEN -1 * NVL(IZ.QTY, 0)
                                                             WHEN 'PROD_PLAN'     THEN      NVL(IZ.QTY, 0)
                                                             ELSE 0.0
                                              END))
                                        OVER (PARTITION BY IZ.DIVISION_ID, IZ.COMPANY_ID, IZ.PLAN_START_YYYYMMDD, IZ.ITEM_ID, IZ.FROM_SITE
                                                  ORDER BY IZ.YYYYMMDD
                                                  ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0)
                       END  AS PREV_QTY
                  FROM GT_SSP_ANL_SHIP_PLAN_C IZ"""

# ---------------------------------------------------------------- 2) 하위 SP BALANCE
BAL_OLD = """             , B.QTY - (SELECT SUM(SC.QTY)
                          FROM GT_SSP_ANL_SHIP_PLAN_C SC
                         WHERE 1 = 1
                           AND B.DIVISION_ID         = SC.DIVISION_ID
                           AND B.COMPANY_ID          = SC.COMPANY_ID
                           AND B.PLAN_START_YYYYMMDD = SC.PLAN_START_YYYYMMDD
                           AND B.ITEM_ID             = SC.ITEM_ID
                           AND B.FROM_SITE           = SC.FROM_SITE
                           AND B.YYYYMMDD            = SC.YYYYMMDD
                           AND SC.MEASURE IN ('SHIP_PLAN')
                         GROUP BY SC.DIVISION_ID
                                , SC.COMPANY_ID
                                , SC.PLAN_START_YYYYMMDD
                                , SC.ITEM_ID
                                , SC.FROM_SITE
                                , SC.YYYYMMDD)  AS QTY
             , B.INCOTERMS
             , B.TRANSPORT_MODE
             , B.PROJECT_CODE
             , B.FCST_TYPE
             , '-'         AS CONFIRM_ID
          FROM GT_SSP_ANL_SHIP_PLAN_C B
         WHERE 1 = 1
           AND B.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           AND B.MEASURE             = 'WH_STOCK'
           AND B.COMPANY_ID          = V_COMPANY_ID
           AND B.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;   /* '20180429' */"""
BAL_NEW = """             /* 2026.12.03 속도 : 스칼라 서브쿼리 -> 같은 키, 일자 SHIP_PLAN 합(SC) 외부조인. SC 가 없으면 NULL (원본 서브쿼리 0행과 같음) */
             , B.QTY - SC.SHIP_QTY  AS QTY
             , B.INCOTERMS
             , B.TRANSPORT_MODE
             , B.PROJECT_CODE
             , B.FCST_TYPE
             , '-'         AS CONFIRM_ID
          FROM GT_SSP_ANL_SHIP_PLAN_C B
             , (SELECT S.DIVISION_ID
                     , S.COMPANY_ID
                     , S.PLAN_START_YYYYMMDD
                     , S.ITEM_ID
                     , S.FROM_SITE
                     , S.YYYYMMDD
                     , SUM(S.QTY)  AS SHIP_QTY
                  FROM GT_SSP_ANL_SHIP_PLAN_C S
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
           AND B.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD    /* '20180429' */
           AND SC.DIVISION_ID(+)         = B.DIVISION_ID
           AND SC.COMPANY_ID(+)          = B.COMPANY_ID
           AND SC.PLAN_START_YYYYMMDD(+) = B.PLAN_START_YYYYMMDD
           AND SC.ITEM_ID(+)             = B.ITEM_ID
           AND SC.FROM_SITE(+)           = B.FROM_SITE
           AND SC.YYYYMMDD(+)            = B.YYYYMMDD;"""
SUB_HIST_AFTER_PREFIX = " * 2026.11.30   ZIONEX       BOD 가 없는 행이 있으면 오류 처리"
SUB_HIST = HIST + "WH_STOCK, BALANCE 스칼라 서브쿼리 -> 누계(분석함수), 사전 합계 외부조인\n"

PLAN = {
    MAIN: [(MAIN_OLD, MAIN_NEW)],
    SUB: [(WH_OLD_HEAD, WH_NEW_HEAD), (WH_OLD_Z, WH_NEW_Z), (BAL_OLD, BAL_NEW)],
}


def connect():
    u, p, d = ora.conn_info()
    c = oracledb.connect(user=u, password=p, dsn=d)
    cur = c.cursor()
    cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")   # 헤더에 스키마가 없어 DDL 기본 스키마 = SCM_MGR
    cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','CURRENT_SCHEMA') FROM DUAL")
    assert cur.fetchone() == ('ZIOUI1', 'SCM_MGR')
    cur.execute("ALTER SESSION SET DDL_LOCK_TIMEOUT=60")
    return c


def fetch(cur, name):
    cur.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'), STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=name)
    meta = cur.fetchone()
    cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=name)
    return meta, ''.join(r[0] for r in cur.fetchall())


def transform(name, src):
    out = src
    for old, new in PLAN[name]:
        assert out.count(old) == 1, f'{name}: 대상 구문 {out.count(old)}곳 (원문이 바뀌었음)'
        out = out.replace(old, new)
    if name == MAIN:
        assert out.count(MAIN_HIST_AFTER) == 1
        out = out.replace(MAIN_HIST_AFTER, MAIN_HIST_AFTER + MAIN_HIST)
    else:
        i = out.index(SUB_HIST_AFTER_PREFIX)
        j = out.index('\n', i) + 1
        assert out.count(SUB_HIST_AFTER_PREFIX) == 1
        out = out[:j] + SUB_HIST + out[j:]
    return out


def ddl(name, src):
    assert src.startswith('PROCEDURE') and src.split(None, 2)[1].strip('"') == name, src[:80]
    return 'CREATE OR REPLACE ' + src


def compile_(cur, name, src):
    cur.execute(ddl(name, src))
    meta, now = fetch(cur, name)
    cur.execute("SELECT LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n", n=name)
    err = cur.fetchall()
    print(f'  {name} STATUS {meta} ERRORS {len(err)} {err[:5]} DB==적용본 {now == src}', flush=True)
    assert meta[1] == 'VALID' and not err and now == src


def path(name, kind):
    return HERE / f'09_{name}.{kind}.sql'


def main(cmd):
    c = connect()
    cur = c.cursor()
    stamp = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    print(cmd, stamp, flush=True)
    if cmd == 'fetch':
        for name in PLAN:
            meta, base = fetch(cur, name)
            tobe = transform(name, base)
            path(name, 'ASIS').write_text(base, encoding='utf-8', newline='')
            path(name, 'TOBE').write_text(tobe, encoding='utf-8', newline='')
            print(f'  FETCHED {name} LAST_DDL {meta} 줄 {base.count(chr(10))} → {tobe.count(chr(10))}', flush=True)
    elif cmd == 'apply':
        for name in PLAN:   # FRESH-GATE: 적용 직전 DB 원문 재조회 == 착수 기준본
            _, now = fetch(cur, name)
            assert now == path(name, 'ASIS').read_text(encoding='utf-8'), f'FRESH-GATE 실패 {name}: 착수 후 DB 원문 변경 — 중단'
        for name in PLAN:
            compile_(cur, name, path(name, 'TOBE').read_text(encoding='utf-8'))
        print('APPLIED', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), flush=True)
    elif cmd == 'restore':
        for name in PLAN:
            _, now = fetch(cur, name)
            assert now == path(name, 'TOBE').read_text(encoding='utf-8'), f'FRESH-GATE 실패 {name}: 적용 후 DB 원문 변경 — 중단'
        for name in PLAN:
            compile_(cur, name, path(name, 'ASIS').read_text(encoding='utf-8'))
        print('RESTORED', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), flush=True)
    cur.execute("SELECT OBJECT_NAME, OBJECT_TYPE FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID' AND OBJECT_NAME LIKE 'PR_SSP_%' ORDER BY 1")
    print('  INVALID PR_SSP_%', cur.fetchall(), flush=True)


if __name__ == '__main__':
    main(sys.argv[1])
