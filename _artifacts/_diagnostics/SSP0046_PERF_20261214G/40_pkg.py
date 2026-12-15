# 클라우드 이관 패키지 SSP0046 V3. 기준 = V2 적용본(클라우드 회신 YYYYYYYY)
import pathlib,json
B=pathlib.Path(__file__).resolve().parent; s=(B.parent/'SSP0046_SSP0060_PERF_20261214/40_pkg.py').read_text(encoding='utf-8')
def rp(s,o,n): assert s.count(o)>=1,o; return s.replace(o,n)
h=s[:s.index('# ---- SSP0046:')]; h=rp(h,"dt='20261214'","dt='20261214_V3'"); h=rp(h,"'^' not in o+w","'`' not in o+w"); h=rp(h,"A(q'^{o}^', q'^{w}^')","A(q'`{o}`', q'`{w}`')")
h=rp(h,"'DM_PLN_MKT_FCST', 'SSP_ANL_SHIP_CONFIRM', 'SCP_ANL_PRODUCTION_PLAN', 'SCM_ITEM_M'","'DM_PLN_MKT_FCST', 'SCP_EGN_OTPT_SIPM_M'")
g={'__file__':str(B/'40_pkg.py')}; exec(h,g)
a=g['rd'](B/'PKG_SSP0046.BODY.ASIS.sql'); P=json.load(open(B/'pairs.json',encoding='utf-8'))
src=(B.parent/'SSP0046_PERF_20261214F/40_pkg.py').read_text(encoding='utf-8'); g2={'marks':range(9)}; exec(src[src.index('def run(rep,days)'):src.index('mk=')],g2); run=g2['run']
marks=['E20261209-SSP0046MKT','E20261214-SSP0046BOD']+['E20261214-SSP0046'+x for x in('GATE','BOH','DEPT','PVT','NICK','STK','FG')]
mk=' || '.join(f"NVL(MAX(CASE WHEN INSTR(S.TEXT, '[{m}]') > 0 THEN 'Y' END), 'N')" for m in marks); MARK=f"(SELECT {mk} FROM ALL_SOURCE S WHERE S.OWNER = 'SCM_MGR' AND S.NAME = 'PKG_SSP0046' AND S.TYPE = 'PACKAGE BODY')"
out=g['build']('PKG_SSP0046',a,P,marks,"""-- 기준 원문 = SSP0046_PERF_CLOUD_20261214_V2 적용본
-- 선적계획 적재(GT_SSP0046_PLAN_FG) : 뷰 SCP_OPT_SHIPMENT_PLAN_PEGGING_V, SCP_OPT_SHIPMENT_PLAN_V 대신 원장 SCP_EGN_OTPT_SIPM_M 을 사업부, 계획 시작일, 계획번호로 바로 읽음
-- 뷰가 함께 읽던 순소요 DM_PLN_NET_DEMAND(수요 우선순위 계산용, 화면에서 쓰지 않음)를 읽지 않음. 힌트, 인덱스 없음""",run(1,[1]).replace('__MARK__',MARK),run(2,[0,1]).replace('__MARK__',MARK))
W=lambda f,t:(out/f).write_text(t,encoding='utf-8',newline='\n'); p=(out/'95_PERF_CHECK.sql').read_text(encoding='utf-8')
p=rp(p,"-- PKG_SSP0046 조회 속도 점검. 조회만 함(회차마다 ROLLBACK). 10_PATCH 적용 전 1회, 적용 뒤 1회 실행해 결과 회신","-- PKG_SSP0046 조회 속도 점검. 조회만 함(회차마다 ROLLBACK). 10_PATCH 적용, 20_INDEX_DROP 뒤 1회 실행해 결과 회신")
p=rp(p,"AND OBJECT_TYPE = 'PACKAGE BODY')\n GROUP BY Q.PROGRAM_LINE#","AND OBJECT_TYPE = 'PACKAGE BODY')\n   AND Q.LAST_ACTIVE_TIME > (SELECT GREATEST(LAST_DDL_TIME, SYSDATE - 10 / 1440) FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0046' AND OBJECT_TYPE = 'PACKAGE BODY')\n GROUP BY Q.PROGRAM_LINE#")
p=rp(p,'(상위 15 ·','(패키지 적용 뒤 실행된 문장 상위 15.').rstrip()+"""
PROMPT === 4. 가장 오래 걸린 문장 2개가 전체 읽기하는 표, 인덱스 (패키지 적용 뒤, 최근 10분 안에 실행된 문장. V$ 조회 권한이 없으면 [권한 없음] 1줄)
DECLARE
  RC SYS_REFCURSOR; A NUMBER; B VARCHAR2(60); C VARCHAR2(60); D VARCHAR2(200); E NUMBER;
BEGIN
  OPEN RC FOR q'[SELECT T.LN, T.SQL_ID, P.OPERATION || ' ' || P.OPTIONS, P.OBJECT_OWNER || '.' || P.OBJECT_NAME, P.CARDINALITY
                   FROM (SELECT * FROM (SELECT Q.PROGRAM_LINE# AS LN, Q.SQL_ID, Q.CHILD_NUMBER, Q.CHILD_ADDRESS, Q.ELAPSED_TIME FROM V$SQL Q
                                         WHERE Q.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0046' AND OBJECT_TYPE = 'PACKAGE BODY')
                                           AND Q.LAST_ACTIVE_TIME > (SELECT GREATEST(LAST_DDL_TIME, SYSDATE - 10 / 1440) FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0046' AND OBJECT_TYPE = 'PACKAGE BODY') ORDER BY Q.ELAPSED_TIME DESC) WHERE ROWNUM <= 2) T, V$SQL_PLAN P
                  WHERE P.SQL_ID = T.SQL_ID AND P.CHILD_NUMBER = T.CHILD_NUMBER AND P.CHILD_ADDRESS = T.CHILD_ADDRESS AND P.OPTIONS LIKE '%FULL%' AND P.OBJECT_NAME NOT LIKE 'SYS_TEMP%'
                  ORDER BY T.ELAPSED_TIME DESC, P.ID]';
  LOOP
    FETCH RC INTO A, B, C, D, E; EXIT WHEN RC%NOTFOUND;
    DBMS_OUTPUT.PUT_LINE('[실행계획] ' || A || '줄, ' || B || ', ' || C || ', ' || D || ', 추정 행 ' || E);
  END LOOP;
  CLOSE RC;
EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[권한 없음] ' || SQLERRM);
END;
/
"""
W('95_PERF_CHECK.sql',p)
SET=g['SET']
W('20_INDEX_DROP.sql',f"""-- SSP0046 시장 수요 인덱스 IDX_DM_PLN_MKT_FCST_N4 삭제 (SSP0046_PERF_CLOUD_20261214_V2 의 20_INDEX.sql 로 만든 것)
-- 열 구성이 (DIVISION_ID, SCM_SITE_ID, MEASURE, YYYYMMDD) 일 때만 지움. 없으면 건너뜀. 다른 인덱스는 지우지 않음
-- 되돌림 : CREATE INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4 ON SCM_MGR.DM_PLN_MKT_FCST (DIVISION_ID, SCM_SITE_ID, MEASURE, YYYYMMDD) ONLINE
{SET}DECLARE
  V_COLS VARCHAR2(400);
BEGIN
  SELECT LISTAGG(COLUMN_NAME, ',') WITHIN GROUP (ORDER BY COLUMN_POSITION) INTO V_COLS
    FROM ALL_IND_COLUMNS
   WHERE INDEX_OWNER = 'SCM_MGR' AND INDEX_NAME = 'IDX_DM_PLN_MKT_FCST_N4' AND TABLE_NAME = 'DM_PLN_MKT_FCST';
  IF V_COLS IS NULL THEN
    DBMS_OUTPUT.PUT_LINE('[건너뜀] IDX_DM_PLN_MKT_FCST_N4 없음');
  ELSIF V_COLS <> 'DIVISION_ID,SCM_SITE_ID,MEASURE,YYYYMMDD' THEN
    RAISE_APPLICATION_ERROR(-20997, '열 구성이 달라 지우지 않음 : ' || V_COLS);
  ELSE
    EXECUTE IMMEDIATE 'DROP INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4 ONLINE';
    DBMS_OUTPUT.PUT_LINE('[삭제] IDX_DM_PLN_MKT_FCST_N4');
  END IF;
END;
/
PROMPT === 남은 인덱스 (IDX_DM_PLN_MKT_FCST_N4 가 없어야 함)
SELECT INDEX_NAME, STATUS, VISIBILITY FROM ALL_INDEXES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'DM_PLN_MKT_FCST' ORDER BY 1;
""")
print(sorted(x.name for x in out.iterdir()))
