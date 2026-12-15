# PKG_SSP0046 3차: MKT 존재 확인, 피벗 2단계 집계, BOH 누적 1번, 부서 뷰는 팀 조건 때만. ASIS(DB 새 원문) -> TOBE, _PT, pairs.json
import sys,re,json,pathlib,oracledb,difflib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; wr=lambda f,s:open(H/f,'w',encoding='utf-8',newline='').write(s)
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
def src(t): k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0046' AND TYPE=:t ORDER BY LINE",t=t); return ''.join(r[0] for r in k.fetchall())
a=open(H/'PKG_SSP0046.BODY.ASIS.sql',encoding='utf-8',newline='').read(); s=a; P=[]
assert a==src('PACKAGE BODY'),'DB 원문이 받아 둔 판과 다름'
CR=a.count('\n')==a.count('\r\n'); RAW=a; a=s=a.replace('\r\n','\n'); assert CR or a==RAW,'줄 끝이 섞임'
def r(nm,o,n):
    global s
    assert s.count(o)==1 and a.count(o)==1,(nm,s.count(o),a.count(o)); s=s.replace(o,n); P.append((nm,o,n))
def cut(x,y,i=0): i=a.index(x,i); return a[i:a.index(y,i)+len(y)]
o="    V_MKT_TO_YYYYMMDD           VARCHAR2(8 CHAR);\n"
r('변수',o,o+"    V_MKT_CNT                   NUMBER              := 0;   /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046GATE] : MKT_FCST 대상 있음 여부 */\n")
o=cut("    /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT]                                         */\n","      INTO V_MKT_FROM_YYYYMMDD\n")
LT=['LT_DEPARTURE_INLAND','LT_WAIT_SHIPPING','LT_VOYAGE','LT_LAY_OFF_CLEARANCE','LT_ARRIVAL_INLAND']
neg=' + '.join(f'LEAST(NVL(R.{x}, 0), 0)' for x in LT); posi=' + '.join(f'GREATEST(NVL(R.{x}, 0), 0)' for x in LT)
att=lambda n:f"CASE WHEN REGEXP_LIKE(NVL(B.{n}, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.{n}, '0')) ELSE 0 END"
g=f"""    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046GATE]                                        */
    /*   MKT_FCST 대상이 없으면 BOD 뷰를 쓰는 아래 4문장을 실행하지 않는다(대상 0건이면 결과도 0건). */
    /*   1) 사업부에 대상 PLANT 가 있는지  2) 그 PLANT 로 지정된 MKT_FCST 가 있는지 확인           */
    /*   일자 범위는 뷰의 LT_TOTAL 구성 항목을 더한 값으로 잡아 아래 범위보다 좁지 않다.            */
    SELECT COUNT(*)
      INTO V_MKT_CNT
      FROM SCM_MST_SITE
     WHERE DIVISION_ID     = V_DIVISION_ID
       AND SITE_TYPE       = 'PLANT'
       AND OPERATION_GROUP = CASE WHEN V_BIZ_TYPE = 'P' THEN 'W' ELSE 'Z' END
       AND VALID_YN        = 'Y';

    IF V_MKT_CNT > 0
    THEN
        SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + GREATEST(-36500, NVL(MIN({neg}), 0)), 'YYYYMMDD')
             , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + LEAST(36500, NVL(MAX({posi}
                                                                               + {att('ATTRIBUTE4')}
                                                                               + {att('ATTRIBUTE5')}), 0)) + 6, 'YYYYMMDD')
          INTO V_MKT_FROM_YYYYMMDD
             , V_MKT_TO_YYYYMMDD
          FROM SCP_MST_BOD B
             , SCP_MST_DISTRIBUTION_ROUTE R
         WHERE B.ROUTE_ID    = R.ROUTE_ID
           AND B.DIVISION_ID = V_DIVISION_ID;

        SELECT COUNT(*)
          INTO V_MKT_CNT
          FROM DM_PLN_MKT_FCST A
             , SCM_MST_SITE B
             , SCM_MST_SITE C
         WHERE A.DIVISION_ID       = B.DIVISION_ID
           AND A.ATTRIBUTE10       = B.SCM_SITE_ID
           AND B.SITE_TYPE         = 'PLANT'
           AND B.OPERATION_GROUP   = CASE WHEN V_BIZ_TYPE = 'P' THEN 'W' ELSE 'Z' END
           AND B.VALID_YN          = 'Y'
           AND A.DIVISION_ID       = C.DIVISION_ID
           AND A.SCM_SITE_ID       = C.SCM_SITE_ID
           AND C.SITE_TYPE         = 'SALES'
           AND C.VALID_YN          = 'Y'
           AND NVL(C.ATTRIBUTE2, 'N') = 'Y'
           AND A.MEASURE           = 'MKT_FCST'
           AND A.YYYYMMDD         >= V_MKT_FROM_YYYYMMDD
           AND A.YYYYMMDD         <= V_MKT_TO_YYYYMMDD
           AND A.QTY               > 0
           AND A.DIVISION_ID       = V_DIVISION_ID
           AND ROWNUM              = 1;
    END IF;

    IF V_MKT_CNT > 0
    THEN
"""
r('MKT 존재 확인 시작',o,g+o)
o="       AND C.ETD_YYYYMMDD   >= V_FROM_YYYYMMDD\n       AND C.ETD_YYYYMMDD   <= V_TO_YYYYMMDD;\n"
r('MKT 존재 확인 끝',o,o+"    END IF;   /* [E20261214-SSP0046GATE] */\n")
# 1415 : 두 측정값을 1번 조인으로
i=a.index("--         , '-'                                                               AS BOD_ID\n         , '/'                                                               AS BOD_ID\n         , 'WH_BOH_PLAN' ")
i=a.rindex("    SELECT A.DIVISION_ID\n",0,i); j=a.index("            , A.FROM_SITE;\n",i)+len("            , A.FROM_SITE;\n"); o=a[i:j]; assert o.count('UNION ALL')==1
A1=o.index("      FROM (SELECT DISTINCT XA.DIVISION_ID"); A2=o.index("     UNION ALL\n"); body=o[A1:A2]; hd=o[:o.index("         , 'WH_BOH_PLAN' ")]
assert body.replace("'TOTAL_PLAN', 'PACK_FP'","'TOTAL_REQ', 'PACK_FP'")==o[o.index("      FROM (SELECT DISTINCT XA.DIVISION_ID",A2):].replace(";\n","\n")
assert body.count("'PACK_FP'")==1
n=("    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046BOH] 달력 × 계획 부등호 조인 2번을 일자별 누적 합계로 바꿈                */\n"
   "    /*   PLAN_EV, REQ_EV = 그 날 더하고 뺄 양, IN_QTY = 다음 날부터 더하는 양(PACK_FP, INSP_PLAN). 시작일 전 입고는 첫날에 더함 */\n"+hd+
"""         , M.MEASURE                                                        AS MEASURE
         , A.YYYYMMDD
         , CASE WHEN M.MEASURE = 'WH_BOH_PLAN' THEN A.PLAN_QTY ELSE A.REQ_QTY END + NVL(B.QTY, 0) AS QTY
         , 9                                                                AS SEQ
      FROM (SELECT D.DIVISION_ID
                 , D.ITEM_ID
                 , D.NICK_NAME
                 , D.FROM_SITE
                 , D.YYYYMMDD
                 , SUM(NVL(C.PLAN_EV, 0)) OVER (PARTITION BY D.DIVISION_ID, D.ITEM_ID, D.NICK_NAME, D.FROM_SITE ORDER BY D.YYYYMMDD)
                 - NVL(C.IN_QTY, 0)                                         AS PLAN_QTY
                 , SUM(NVL(C.REQ_EV, 0))  OVER (PARTITION BY D.DIVISION_ID, D.ITEM_ID, D.NICK_NAME, D.FROM_SITE ORDER BY D.YYYYMMDD)
                 - NVL(C.IN_QTY, 0)                                         AS REQ_QTY
              FROM (SELECT DISTINCT XA.DIVISION_ID
                         , XA.ITEM_ID
                         , XA.NICK_NAME
                         , XA.FROM_SITE
                         , A.BASIS_YYYYMMDD                                 AS YYYYMMDD
                      FROM SCM_SYS_CALENDAR_M A
                         , (SELECT DISTINCT DIVISION_ID
                                 , ITEM_ID
                                 , NICK_NAME
                                 , FROM_SITE
                              FROM GT_SSP0046_SHIP_ROW
                           ) XA
                     WHERE A.BASIS_YYYYMMDD >= V_FROM_YYYYMMDD
                       AND A.BASIS_YYYYMMDD <= V_TO_YYYYMMDD
                   ) D
                 , (SELECT X.DIVISION_ID
                         , X.FROM_SITE
                         , X.ITEM_ID
                         , X.EFF_YYYYMMDD
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN')           THEN X.QTY
                                    WHEN X.MEASURE = 'TOTAL_PLAN' AND X.AFTER_YN = 'Y' THEN -1 * X.QTY
                                    ELSE 0
                               END)                                         AS PLAN_EV
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN')           THEN X.QTY
                                    WHEN X.MEASURE = 'TOTAL_REQ'  AND X.AFTER_YN = 'Y' THEN -1 * X.QTY
                                    ELSE 0
                               END)                                         AS REQ_EV
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN') AND X.BEFORE_YN = 'N' THEN X.QTY
                                    ELSE 0
                               END)                                         AS IN_QTY
                      FROM (SELECT P.DIVISION_ID
                                 , P.FROM_SITE
                                 , P.ITEM_ID
                                 , P.MEASURE
                                 , GREATEST(P.YYYYMMDD, V_FROM_YYYYMMDD)                        AS EFF_YYYYMMDD
                                 , CASE WHEN P.YYYYMMDD > V_FROM_YYYYMMDD THEN 'Y' ELSE 'N' END AS AFTER_YN
                                 , CASE WHEN P.YYYYMMDD < V_FROM_YYYYMMDD THEN 'Y' ELSE 'N' END AS BEFORE_YN
                                 , NVL(P.QTY, 0)                                                AS QTY
                              FROM GT_SSP0046_PLAN P
                             WHERE P.MEASURE IN ('TOTAL_PLAN', 'TOTAL_REQ', 'PACK_FP', 'INSP_PLAN')
                           ) X
                     GROUP BY X.DIVISION_ID
                            , X.FROM_SITE
                            , X.ITEM_ID
                            , X.EFF_YYYYMMDD
                   ) C
             WHERE D.DIVISION_ID = C.DIVISION_ID(+)
               AND D.FROM_SITE   = C.FROM_SITE(+)
               AND D.ITEM_ID     = C.ITEM_ID(+)
               AND D.YYYYMMDD    = C.EFF_YYYYMMDD(+)
           ) A
         , GT_SSP0046_BOH B
         , (SELECT 'WH_BOH_PLAN' AS MEASURE FROM DUAL
             UNION ALL
            SELECT 'WH_BOH_REQ'  AS MEASURE FROM DUAL
           ) M
     WHERE A.DIVISION_ID = B.DIVISION_ID(+)
       AND A.ITEM_ID     = B.ITEM_ID(+)
       AND A.FROM_SITE   = B.FROM_SITE(+);
""")
r('BOH 누적 1번',o,n)
# 1571
o=cut("                          WHERE XA.TO_SITE     = SA.SCM_SITE_ID\n","                            AND (TRIM(V_TEAM_ID) IS NULL OR XB.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))\n",a.index("/* 조회 FILTER 조건 부정확으로 PIVOT"))
pre="                              , SCM_MST_SITE SA\n                              , SCM_MST_SITE_ITEM_DEPT_V XB\n"
n=o.replace("                            AND XA.DIVISION_ID = XB.DIVISION_ID(+)\n                            AND XA.TO_SITE     = XB.SCM_SITE_ID(+)\n                            AND XA.ITEM_ID     = XB.ITEM_ID(+)\n","")
t="                            AND (TRIM(V_TEAM_ID) IS NULL OR XB.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))\n"; assert n!=o and t in n
n=n.replace(t,"""                            /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046DEPT] 팀 조건이 있을 때만 부서 뷰를 읽음 */
                            AND (TRIM(V_TEAM_ID) IS NULL OR EXISTS (SELECT 1
                                                                      FROM SCM_MST_SITE_ITEM_DEPT_V XB
                                                                     WHERE XB.DIVISION_ID = XA.DIVISION_ID
                                                                       AND XB.SCM_SITE_ID = XA.TO_SITE
                                                                       AND XB.ITEM_ID     = XA.ITEM_ID
                                                                       AND XB.DEPT_ID    IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ',')))))
""")
r('부서 뷰 팀 조건',pre+o,pre.replace("                              , SCM_MST_SITE_ITEM_DEPT_V XB\n","")+n)
# 피벗
o=cut("    FOR C1 IN (SELECT YYYYMMDD\n                 FROM (SELECT 'W_' ||","    END LOOP;\n"); n=o
def rr(x,y):
    global n
    assert n.count(x)==1,(n.count(x),x); n=n.replace(x,y)
rr("SELECT YYYYMMDD\n","SELECT YYYYMMDD\n                    , WEEK_KEY\n")
rr("AS YYYYMMDD\n                            , A.BASIS_START_DATE","AS YYYYMMDD\n                            , NULL                                                      AS WEEK_KEY\n                            , A.BASIS_START_DATE")
rr("AS YYYYMMDD\n                            , MIN(A.BASIS_START_DATE)","AS YYYYMMDD\n                            , NULL                                                      AS WEEK_KEY\n                            , MIN(A.BASIS_START_DATE)")
rr("AS YYYYMMDD\n                            , A.BASIS_YYYYMMDD","AS YYYYMMDD\n                            , MIN(SUBSTR(A.BASIS_YYYYMM, -4) || A.ISO_WEEK)             AS WEEK_KEY\n                            , A.BASIS_YYYYMMDD")
l=[x for x in n.split('\n') if "A.YYYYMMDD = '''" in x]; assert len(l)==1
m=l[0].replace("CASE WHEN A.YYYYMMDD = ''' || C1.YYYYMMDD || ''' THEN A.QTY ELSE 0 END","CASE WHEN A.ISO_WEEK = ''' || C1.WEEK_KEY || ''' THEN A.QTY_' || TO_CHAR(MOD(TO_NUMBER(SUBSTR(C1.YYYYMMDD, -2)), 7)) || ' ELSE 0 END"); assert m.count('WEEK_KEY')==2
rr(l[0],m)
n="""    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046PVT] 주 단위로 먼저 더한 뒤 화면 칸으로 펼침                 */
    /*   QTY_0 ~ QTY_6 = 일(DD)을 7로 나눈 나머지별 수량. 같은 월, 같은 주 안에서 나머지가 겹치는 날은 없음     */
    /*   SCM_MST_SITE 조인은 뺌 : 기본키(DIVISION_ID, SCM_SITE_ID) 1행 외부 조인이고 SHIP_FROZEN 은 묶음 칸에만 씀 */
"""+n
r('피벗 칸',o,n)
keys=['DIVISION_ID','ITEM_ID','FROM_SITE','TO_SITE','DEPT','END_CUSTOMER','PROJECT_CODE','INCOTERMS','FCST_TYPE','TR_MODE','MEASURE','YYYYMM','ISO_WEEK']
q=lambda x:"           || '"+x+"' || CHR(10)\n"
f="           || '  FROM GT_SSP0046_PIVOT A' || CHR(10)\n"
n=q('  FROM (SELECT '+', '.join(keys))+q('             , MAX(NICK_NAME) AS NICK_NAME, MAX(BOD_ID) AS BOD_ID, SUM(QTY) AS QTY')+''.join(q(f'             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = {x} THEN QTY ELSE 0 END) AS QTY_{x}') for x in range(7))+q('          FROM GT_SSP0046_PIVOT')+q('         GROUP BY '+', '.join(keys)+') A')
r('피벗 안쪽 집계',f,n)
o="           || '     , SCM_ADM_USER_M D' || CHR(10)\n           || '     , SCM_MST_SITE E' || CHR(10)\n"; r('피벗 SITE 표',o,o.split('\n')[0]+'\n')
o="           || '   AND C.BIZ_TYPE      = ''' || V_BIZ_TYPE || '''' || CHR(10)\n           || '   AND A.DIVISION_ID   = E.DIVISION_ID(+)' || CHR(10)\n           || '   AND A.FROM_SITE     = E.SCM_SITE_ID(+)' || CHR(10)\n           || '   AND E.VALID_YN(+)   = ''Y''' || CHR(10)\n"; r('피벗 SITE 조인',o,o.split('\n')[0]+'\n')
o="           || '        , NVL(E.SHIP_FROZEN, 0)' || CHR(10)\n           || '        , A.MEASURE' || CHR(10)\n"; r('피벗 SITE 묶음',o,o.split('\n')[1]+'\n')
# 닉네임 : 품목 표 전체 읽기 대신 품목별 기본키 읽기
o=cut("         , (SELECT DIVISION_ID\n                 , ITEM_ID\n                 , MAX(NVL(NICK_NAME, ''))  ","           ) XA\n")
r('ROW DATA 닉네임',o,"""         , (SELECT X.DIVISION_ID                                                /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046NICK] 품목마다 기본키로 읽음 */
                 , X.ITEM_ID
                 , (SELECT MAX(M.NICK_NAME)
                      FROM SCM_MST_ITEM_SN M
                     WHERE M.ITEM_ID     = X.ITEM_ID
                       AND M.DIVISION_ID = X.DIVISION_ID
                       AND M.ACTIVE_FLAG = 'Y'
                       AND ROWNUM       >= 1)                               AS NICK_NAME
              FROM (SELECT DIVISION_ID, ITEM_ID FROM GT_SSP0046_PLAN
                     UNION
                    SELECT DIVISION_ID, ITEM_ID FROM GT_SSP0046_SHIP_REQ) X
             WHERE X.DIVISION_ID = V_DIVISION_ID
           ) XA
""")
o=cut("                , (SELECT DIVISION_ID\n                        , ITEM_ID\n                        , MAX(NICK_NAME) ","                  ) C\n")
r('병합 닉네임',o,"""                , (SELECT X.DIVISION_ID                                         /* [E20261214-SSP0046NICK] */
                        , X.ITEM_ID
                        , (SELECT MAX(M.NICK_NAME)
                             FROM SCM_MST_ITEM_SN M
                            WHERE M.ITEM_ID     = X.ITEM_ID
                              AND M.DIVISION_ID = X.DIVISION_ID
                              AND M.ACTIVE_FLAG = 'Y'
                              AND ROWNUM       >= 1)                        AS NICK_NAME
                     FROM (SELECT DISTINCT DIVISION_ID, ITEM_ID FROM GT_SSP0046_PIVOT) X
                    WHERE X.DIVISION_ID = V_DIVISION_ID
                  ) C
""")
# 재고 기준일 : 3일치 재고를 모두 읽던 MAX 를 최근 일자부터 1행만 읽게, 재고 적재는 쓰는 사업부(81)만
o=cut("    SELECT TO_CHAR(MAX(CUTOFF_DATE), 'YYYYMMDD')\n      INTO V_CUTOFF_DATE\n","       AND CUTOFF_DATE  = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD');\n")
n=o[o.index("    INSERT INTO GT_SSP0046_STOCK\n"):]
r('재고 기준일',o,"""    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046STK] 최근 일자부터 읽어 첫 1행에서 멈춤. 재고 임시 표는 81 재고 계산에만 쓰므로 81 만 담음 */
    IF V_DIVISION_ID = '81'
    THEN
    SELECT TO_CHAR(MAX(CUTOFF_DATE), 'YYYYMMDD')
      INTO V_CUTOFF_DATE
      FROM (SELECT CUTOFF_DATE
              FROM (SELECT CUTOFF_DATE
                      FROM SSP_DNM_STOCK_C
                     WHERE DIVISION_ID  = V_DIVISION_ID
                       AND STOCK_TYPE  IN ('INVENTORY', 'WIP')
                       AND CUTOFF_DATE  > TO_DATE(V_STOCK_YYYYMMDD, 'YYYYMMDD')         /* 현재일 - 3 */
                       AND CUTOFF_DATE <= TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD')          /* 변수 : 현재일 */
                     ORDER BY CUTOFF_DATE DESC)
             WHERE ROWNUM = 1);

"""+n+"    END IF;   /* [E20261214-SSP0046STK] */\n")
LFA,LFS=a,s
if CR: a=RAW; s=s.replace('\n','\r\n'); P=[(x,o.replace('\n','\r\n'),w.replace('\n','\r\n')) for x,o,w in P]
wr('PKG_SSP0046.BODY.TOBE.sql',s); json.dump(P,open(H/'pairs.json','w',encoding='utf-8'),ensure_ascii=False)
pt=lambda t:'CREATE OR REPLACE '+re.sub(r'PKG_SSP0046\b','PKG_SSP0046_PT',t)
wr('PT.BODY.sql',pt(s)); wr('PT.SPEC.sql',pt(open(H/'PKG_SSP0046.SPEC.ASIS.sql',encoding='utf-8',newline='').read()))
print('바꾼 곳',[(n,len(o),len(w)) for n,o,w in P]); open(H/'diff.txt','w',encoding='utf-8').write('\n'.join(difflib.unified_diff(LFA.split('\n'),LFS.split('\n'),lineterm='',n=2)))
