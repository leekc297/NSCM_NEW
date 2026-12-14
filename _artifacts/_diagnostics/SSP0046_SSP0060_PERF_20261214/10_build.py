# -*- coding: utf-8 -*-
"""SSP0046, SSP0060 수정본(TOBE)과 시험 사본(_PT) 만들기. 기준 = 01_fetch.py 가 ALL_SOURCE 에서 새로 읽은 ASIS"""
import pathlib,re
H=pathlib.Path(__file__).resolve().parent
rd=lambda f:open(H/f,encoding='utf-8',newline='').read()
def wr(f,s): open(H/f,'w',encoding='utf-8',newline='').write(s)
def rep(s,o,n,nm):
    assert s.count(o)==1,(nm,s.count(o)); return s.replace(o,n)
# ---------- SSP0046
a=rd('PKG_SSP0046.BODY.ASIS.sql'); assert a.count('\r\n')==a.count('\n'); b=a.replace('\r\n','\n')   # 원문 CRLF
P46=[]
def r46(o,n,nm):
    global b; b=rep(b,o,n,nm); P46.append((nm,o,n))
IA_OLD1="""         , (SELECT DISTINCT DIVISION_ID
                 , ITEM_ID
                 , SCP_OPERATION_GROUP
              FROM SCM_MST_ITEM_SN
             WHERE DIVISION_ID         = V_DIVISION_ID
               AND ACTIVE_FLAG         = 'Y'
               AND SCP_OPERATION_GROUP = V_BIZ_TYPE                             /* CELL/PACK 구분 */
           ) IA
     WHERE A.DIVISION_ID       = B.DIVISION_ID
"""
r46(IA_OLD1,"     WHERE A.DIVISION_ID       = B.DIVISION_ID\n",'SHIP_REQ 품목 구분 인라인 뷰 제거')
EX="""       AND EXISTS (SELECT 1                                                     /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] CELL/PACK 구분, 품목 PK 로 확인 */
                     FROM SCM_MST_ITEM_SN IA
                    WHERE IA.ITEM_ID             = A.ITEM_ID
                      AND IA.DIVISION_ID         = A.DIVISION_ID
                      AND IA.ACTIVE_FLAG         = 'Y'
                      AND IA.SCP_OPERATION_GROUP = V_BIZ_TYPE)
"""
r46("""       AND A.DIVISION_ID       = IA.DIVISION_ID
       AND A.ITEM_ID           = IA.ITEM_ID
""",EX,'SHIP_REQ 품목 구분 EXISTS')
IA_OLD2="""         , (SELECT DISTINCT DIVISION_ID
                 , ITEM_ID
                 , SCP_OPERATION_GROUP
              FROM SCM_MST_ITEM_SN
             WHERE DIVISION_ID         = V_DIVISION_ID
               AND SCP_OPERATION_GROUP = V_BIZ_TYPE                             /* CELL/PACK 구분 */
               AND ACTIVE_FLAG         = 'Y'
           ) IA
     WHERE A.DIVISION_ID   = B.DIVISION_ID
"""
r46(IA_OLD2,"     WHERE A.DIVISION_ID   = B.DIVISION_ID\n",'SHIP_PLAN 품목 구분 인라인 뷰 제거')
r46("""       AND A.DIVISION_ID   = IA.DIVISION_ID
       AND A.ITEM_ID       = IA.ITEM_ID
""",EX,'SHIP_PLAN 품목 구분 EXISTS')
i=b.index("    UPDATE GT_SSP0046_PIVOT A\n"); j=b.index("A.DIVISION_ID = B.DIVISION_ID), '');\n",i)+len("A.DIVISION_ID = B.DIVISION_ID), '');\n")
UPD=b[i:j]
MRG="""    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046BOD] 행마다 BOD 뷰를 다시 찾던 UPDATE 를 1번 읽어 붙임 */
    /*   고르는 순서(BOD_VALID_YN DESC, PRIORITY, BOD_ID)와 못 찾은 행의 값(NULL)은 종전과 같음        */
    MERGE INTO GT_SSP0046_PIVOT T
    USING (SELECT A.ROWID                                                  AS RID
                , B.BOD_ID
                , C.NICK_NAME
             FROM GT_SSP0046_PIVOT A
                , (SELECT DIVISION_ID
                        , FROM_SITE
                        , TO_SITE
                        , INCOTERMS
                        , TRANSPORT_MODE
                        , MIN(BOD_ID) KEEP (DENSE_RANK FIRST ORDER BY BOD_VALID_YN DESC                 /* 유효한 것 먼저 */
                                                                    , PRIORITY
                                                                    , BOD_ID)      AS BOD_ID
                     FROM SCP_MST_BOD_V
                    WHERE DIVISION_ID = V_DIVISION_ID
                    GROUP BY DIVISION_ID
                           , FROM_SITE
                           , TO_SITE
                           , INCOTERMS
                           , TRANSPORT_MODE
                  ) B
                , (SELECT DIVISION_ID
                        , ITEM_ID
                        , MAX(NICK_NAME)                                   AS NICK_NAME
                     FROM SCM_MST_ITEM_SN
                    WHERE NICK_NAME  IS NOT NULL
                      AND DIVISION_ID = V_DIVISION_ID
                      AND ACTIVE_FLAG = 'Y'
                      AND ITEM_ID    IN (SELECT ITEM_ID FROM GT_SSP0046_PIVOT)
                    GROUP BY DIVISION_ID
                           , ITEM_ID
                  ) C
            WHERE A.DIVISION_ID = B.DIVISION_ID(+)
              AND A.FROM_SITE   = B.FROM_SITE(+)
              AND A.TO_SITE     = B.TO_SITE(+)
              AND A.INCOTERMS   = B.INCOTERMS(+)
              AND A.TR_MODE     = B.TRANSPORT_MODE(+)
              AND A.DIVISION_ID = C.DIVISION_ID(+)
              AND A.ITEM_ID     = C.ITEM_ID(+)
          ) S
       ON (T.ROWID = S.RID)
     WHEN MATCHED THEN
          UPDATE SET T.BOD_ID    = S.BOD_ID
                   , T.NICK_NAME = S.NICK_NAME;
"""
r46(UPD,MRG,'PIVOT BOD_ID, NICK_NAME')
r46("""               AND DIVISION_ID = V_DIVISION_ID
               AND ACTIVE_FLAG = 'Y'
             GROUP BY DIVISION_ID
                    , ITEM_ID
           ) XA
     WHERE IA.ITEM_ID     = XA.ITEM_ID(+)
""","""               AND DIVISION_ID = V_DIVISION_ID
               AND ACTIVE_FLAG = 'Y'
               AND ITEM_ID    IN (SELECT ITEM_ID FROM GT_SSP0046_PLAN           /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] 화면에 나올 품목만 */
                                   UNION
                                  SELECT ITEM_ID FROM GT_SSP0046_SHIP_REQ)
             GROUP BY DIVISION_ID
                    , ITEM_ID
           ) XA
     WHERE IA.ITEM_ID     = XA.ITEM_ID(+)
""",'ROW DATA 품목 별칭')
b=b.replace('\n','\r\n'); wr('PKG_SSP0046.BODY.TOBE.sql',b)
# ---------- SSP0060
a6=rd('PKG_SSP0060.BODY.ASIS.sql'); c=a6; P60=[]
def r60(o,n,nm):
    global c; c=rep(c,o,n,nm); P60.append((nm,o,n))
i=c.index("                         , (SELECT SA.DIVISION_ID\n                                 , SA.PLAN_START_YYYYMMDD\n"); e="                             WHERE ROWNUM = 1) XB\n"; j=c.index(e,i)+len(e)
r60(c[i:j],"",'ESS 생산계획 버전 인라인 뷰 제거')
r60("""                     WHERE XB.DIVISION_ID = XA.DIVISION_ID
                       AND XB.PLAN_START_YYYYMMDD = XA.PLAN_START_YYYYMMDD
                       AND XB.PLAN_TYPE = XA.PLAN_TYPE
                       AND XB.SEQ = XA.SEQ
""","""                     WHERE XA.PLAN_START_YYYYMMDD = V_ESS_PLAN_START            /* [E20261214-SSP0060VER] 미리 정한 버전 1개만 읽음 */
                       AND XA.PLAN_TYPE = V_ESS_PLAN_TYPE
                       AND XA.SEQ = V_ESS_PLAN_SEQ
""",'ESS 생산계획 버전 조건')
VER="""            /* [E20261214-SSP0060VER] ESS(82) 최신 버전 1개를 먼저 정함. 본 문장에서 SCP_ANL_PRODUCTION_PLAN 전체 파티션을 훑지 않게 함 */
            BEGIN
                SELECT SA.PLAN_START_YYYYMMDD
                     , SA.PLAN_TYPE
                     , SA.SEQ
                  INTO V_ESS_PLAN_START
                     , V_ESS_PLAN_TYPE
                     , V_ESS_PLAN_SEQ
                  FROM (SELECT SB.PLAN_START_YYYYMMDD
                             , SB.PLAN_TYPE
                             , SB.PLAN_SEQ AS SEQ
                          FROM SCP_PLAN_VERSION_V SB
                         WHERE SB.DIVISION_ID = '82'                            /* ESS(82)만 적용 */
                           AND SB.PLAN_CYCLE = 'WEEKLY'
                           AND SB.PLAN_TYPE NOT IN ('TE', 'TM')
                         ORDER BY SB.PLAN_START_YYYYMMDD DESC, SB.PLAN_TYPE_ORDER DESC, SB.PLAN_SEQ DESC) SA
                 WHERE ROWNUM = 1;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    V_ESS_PLAN_START := NULL;
                    V_ESS_PLAN_TYPE := NULL;
                    V_ESS_PLAN_SEQ := NULL;
            END;

"""
k=c.index('/*--//2-1. Ship Req : 출하 요청(Plant향 Ship Req)  DM_PLN_SHIPMENT_REQ'); i=c.rindex("            INSERT INTO GT_0060_ROWDATA\n",0,k)
TAIL="                    , A.ETD_DATE\n                    , A.TO_SCM_SITE_ID;\n\n"; assert c[:i].endswith(TAIL); HEAD=c[i:c.index("            SELECT IA.DIVISION_ID",i)]
o=TAIL+HEAD+"            SELECT IA.DIVISION_ID\n"; print('60 앞 문장 맺음 일치 수',c.count(o)); r60(o,TAIL+VER+HEAD+"            SELECT IA.DIVISION_ID\n",'ESS 생산계획 버전 먼저 정함')
m=c.index("    PROCEDURE P_SSP0060_GET_SHIPMENT_PLAN\n"); q="        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();\n    BEGIN\n        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);\n\n        V_FROM_YYYYMMDD := TO_CHAR(TO_DATE(SUBSTR(REPLACE(P_FROM_YYYYMMDD, '-', ''), 1, 8), 'YYYYMMDD'), 'YYYYMMDD');\n"
print('60 선언부 수',c.count(q)); n=c.index(q,m)
D="        V_ESS_PLAN_START        VARCHAR2(8);                                    /* [E20261214-SSP0060VER] */\n        V_ESS_PLAN_TYPE         VARCHAR2(30);\n        V_ESS_PLAN_SEQ          NUMBER;\n"
o2="        V_QRY_SUM               CLOB;\n        V_EXEC                  CLOB;\n"+q; assert c[n-len(o2)+len(q):n+len(q)]==o2; print('60 선언부(앞 2줄 포함) 수',c.count(o2))
cc=c[:n]+D+c[n:]; P60.append(('선언',o2,o2.replace(q,D+q))); c=cc
r60("""                                  FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE XA
                                 WHERE XA.VALID_YN = 'Y') SA
                         WHERE SA.NUM = 1) F
""","""                                  FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE XA
                                 WHERE XA.VALID_YN = 'Y'
                                   AND XA.CONFIRM_ID || '' IN (SELECT ZA.CONFIRM_ID /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0060DTL] 조회 대상 출하확정 번호만 순번 매김. || '' 는 PK 건너뛰기 읽기를 막음(CONFIRM_ID 가 둘째 칸) */
                                                           FROM SSP_ANL_SHIP_CONFIRM ZA
                                                          WHERE ZA.CHANGE_TYPE = 'C'
                                                            AND ZA.DIVISION_ID = P_DIVISION_ID
                                                            AND ZA.FROM_SITE_COMPANY_ID = P_COMPANY_ID
                                                            AND ZA.YYYYMMDD >= V_DBL_FROM
                                                            AND ZA.YYYYMMDD <= V_DBL_TO
                                                          UNION ALL
                                                         SELECT '-' FROM DUAL)) SA
                         WHERE SA.NUM = 1) F
""",'상세 변경요청 순번 대상 축소')
r60("""                                 WHERE XA.DEPT_ID = XC.DEPT_ID(+)) SA
                         WHERE SA.NUM = 1) E
""","""                                 WHERE XA.DEPT_ID = XC.DEPT_ID(+)
                                   AND (P_DIVISION_ID = 'EE' OR XA.DIVISION_ID = P_DIVISION_ID)    /* [E20261214-SSP0060DTL] 조회 사업부만 */) SA
                         WHERE SA.NUM = 1) E
""",'상세 사이트 품목 순번 대상 축소')
DIV="(CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END)"
SG=c.index("            OPEN O_RC1 FOR\n                SELECT A.DIVISION_ID\n                     , A.ERP_SO_NO\n                     , A.ERP_DO_NO\n",c.index("PROCEDURE P_SSP0060_GET_SHIPMENT_PLAN_DETAIL")); SE=c.index("                  FROM (SELECT XA.DIVISION_ID",SG); seg=c[SG:SE]; new=seg
for f in (f"FN_GET_ITEM_NICKNAME({DIV}, A.ITEM_ID)","FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.FROM_SITE)","FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.TO_SITE)","FN_GET_PROJECT_NAME(A.DIVISION_ID, A.PROJECT_CODE)",f"FN_GET_SITE_CUSTOMER_INFO({DIV}, A.TO_SITE, 'SOLDTO_DESCRIPTION')",f"FN_GET_SITE_CUSTOMER_INFO({DIV}, A.TO_SITE, 'SHIPTO_DESCRIPTION')","FN_GET_SSP_EXPECTED_SHIP_DATE(A.DIVISION_ID, A.BOD_ID, A.YYYYMMDD)"):
    new=rep(new,f,f"(SELECT {f} FROM DUAL)",'상세 함수 '+f[:30])
new=new.replace("                SELECT A.DIVISION_ID\n","                SELECT A.DIVISION_ID                                            /* [E20261214-SSP0060DTL] 이름 조회 함수는 같은 값이면 1번만 부르게 DUAL 로 감쌈 */\n",1)
r60(seg,new,'상세 이름 조회 함수')
wr('PKG_SSP0060.BODY.TOBE.sql',c)
for n,t in (('PKG_SSP0046',b),('PKG_SSP0060',c)):
    wr(n+'_PT.BODY.sql','CREATE OR REPLACE '+re.sub(n+r'\b',n+'_PT',t)); wr(n+'_PT.SPEC.sql','CREATE OR REPLACE '+re.sub(n+r'\b',n+'_PT',rd(n+'.SPEC.ASIS.sql')))
import json; json.dump({'46':P46,'60':P60},open(H/'pairs.json','w',encoding='utf-8'),ensure_ascii=False)
