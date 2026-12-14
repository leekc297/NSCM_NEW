import io
L='-- '+'='*110
D="TO_DATE('&P_DATE', 'YYYYMMDD')"
H=f"""{L}
-- SSP0200 오류 내역 조회 Oracle(TO-BE 클라우드). 발생 일자 2026-12-11
-- 실행 : SQL Developer 에서 파일 전체를 F5(스크립트 실행). 조회 전용(SELECT)
-- 일자 변경 : 아래 P_DATE 값 1곳만 바꿈
-- 일자 판정 : 로그를 저장한 DB 시각(CREATION_DATE)
-- 회신 : D1 ~ D6 결과 전체
{L}
SET DEFINE ON
SET VERIFY OFF
SET LINESIZE 4000
SET LONG 4000
DEFINE P_DATE = '20261211'
"""
ERR="""WITH ER AS (
    SELECT L.*
      FROM SCM_MGR.SCM_COM_SYS_LOG L
     WHERE L.MNU_ID = 'SSP0200'
       AND L.CREATION_DATE >= {D}
       AND L.CREATION_DATE <  {D} + 1
       AND TRIM(L.EXCT_MSG_CTN) IS NOT NULL
)
""".replace('{D}',D)
S=[('D1','오류 1건 1행 (발생 시각, 사용자, 시트, 버튼, 오류 원문, 화면이 보낸 값)',ERR+"""SELECT TO_CHAR(E.CREATION_DATE, 'YYYY-MM-DD HH24:MI:SS') AS ERR_TIME
     , E.CREATED_BY AS USER_ID, U.USER_NM, E.LOG_TP_CD, E.SHT_NM, E.MNU_BTN_CD
     , REGEXP_SUBSTR(E.EXCT_MSG_CTN, '(ORA|PLS)-[0-9]{5}') AS ERR_CODE
     , E.EXCT_MSG_CTN AS ERR_MSG
     , E.SYS_LOG_MSG_CTN AS SENT_VALUE
     , E.CALL_PGM_URL, E.SYS_LOG_ID
  FROM ER E
  LEFT JOIN SCM_MGR.SCM_ADM_USER_M U ON U.USER_ID = E.CREATED_BY
 ORDER BY E.CREATION_DATE, E.SYS_LOG_ID"""),
('D2','같은 오류 묶음별 건수, 사용자 수, 처음과 마지막 발생 시각',ERR+"""SELECT X.SHT_NM, X.MNU_BTN_CD, X.ERR_TEXT, COUNT(*) AS ERR_CNT, COUNT(DISTINCT X.CREATED_BY) AS USER_CNT
     , TO_CHAR(MIN(X.CREATION_DATE), 'HH24:MI:SS') AS FIRST_TIME, TO_CHAR(MAX(X.CREATION_DATE), 'HH24:MI:SS') AS LAST_TIME
  FROM (SELECT E.SHT_NM, E.MNU_BTN_CD, E.CREATED_BY, E.CREATION_DATE
             , SUBSTR(NVL(REGEXP_SUBSTR(E.EXCT_MSG_CTN, '(ORA|PLS)-[0-9]{5}.{0,150}'), E.EXCT_MSG_CTN), 1, 300) AS ERR_TEXT
          FROM ER E) X
 GROUP BY X.SHT_NM, X.MNU_BTN_CD, X.ERR_TEXT
 ORDER BY ERR_CNT DESC, FIRST_TIME"""),
('D3','같은 날 SSP0200 시간, 버튼별 전체 호출과 오류 건수 (오류 버튼이 성공한 시각 확인용)',f"""SELECT TO_CHAR(L.CREATION_DATE, 'HH24') AS HH, L.SHT_NM, L.MNU_BTN_CD
     , COUNT(*) AS CALL_CNT
     , COUNT(TRIM(L.EXCT_MSG_CTN)) AS ERR_CNT
     , TO_CHAR(MAX(CASE WHEN TRIM(L.EXCT_MSG_CTN) IS NULL THEN L.CREATION_DATE END), 'HH24:MI:SS') AS LAST_OK_TIME
     , TO_CHAR(MAX(CASE WHEN TRIM(L.EXCT_MSG_CTN) IS NOT NULL THEN L.CREATION_DATE END), 'HH24:MI:SS') AS LAST_ERR_TIME
  FROM SCM_MGR.SCM_COM_SYS_LOG L
 WHERE L.MNU_ID = 'SSP0200'
   AND L.CREATION_DATE >= {D}
   AND L.CREATION_DATE <  {D} + 1
 GROUP BY TO_CHAR(L.CREATION_DATE, 'HH24'), L.SHT_NM, L.MNU_BTN_CD
 ORDER BY HH, L.SHT_NM, L.MNU_BTN_CD"""),
('D4','프로시저가 남긴 SSP0200 오류 (오류 번호, 문구, 발생 줄, 입력 값)',f"""SELECT TO_CHAR(B.CREATION_DATE, 'YYYY-MM-DD HH24:MI:SS') AS ERR_TIME, B.CREATED_BY, B.PROGRAM_NAME
     , B.SQL_ERR_CODE, B.SQL_ERR_MSG, B.SQL_BACKTRACE, B.IN_PARA_DATA, B.LOG_MESSAGE
  FROM SCM_MGR.SCM_SYS_LOG_BATCH B
 WHERE B.CREATION_DATE >= {D}
   AND B.CREATION_DATE <  {D} + 1
   AND (B.SQL_ERR_MSG IS NOT NULL OR B.LOG_TYPE = 'ERROR')
   AND (B.PROGRAM_NAME LIKE '%SSP0200%' OR B.SQL_BACKTRACE LIKE '%SSP0200%')
 ORDER BY B.CREATION_DATE"""),
('D5','서버가 남긴 SSP0200 호출 오류 (실행한 SQL, 보낸 값, 오류)',f"""SELECT TO_CHAR(Q.CREATE_DATE, 'YYYY-MM-DD HH24:MI:SS') AS ERR_TIME, Q.CREATED_BY, Q.SQL_ID, Q.ELAPSED_MS
     , DBMS_LOB.SUBSTR(Q.EXCEPTION, 1000, 1) AS ERR_MSG
     , DBMS_LOB.SUBSTR(Q.SQL_TEXT, 1000, 1) AS SQL_TEXT
     , DBMS_LOB.SUBSTR(Q.PARAMS, 1000, 1) AS PARAMS
  FROM SCM_MGR.SCM_COM_SQL_LOG Q
 WHERE Q.LOG_SEQ BETWEEN :V_SEQ1 AND :V_SEQ2
   AND Q.CREATE_DATE >= {D}
   AND Q.CREATE_DATE <  {D} + 1
   AND Q.EXCEPTION IS NOT NULL
   AND (Q.SQL_ID LIKE '%SSP0200%' OR DBMS_LOB.SUBSTR(Q.SQL_TEXT, 1000, 1) LIKE '%SSP0200%')
 ORDER BY Q.LOG_SEQ"""),
('D6','PKG_SSP0200 과 PKG_SSP0200 이 쓰는 객체의 상태, 마지막 변경 시각 (오류 시각 전후 변경 확인용)',"""SELECT O.OBJECT_NAME, O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL_TIME
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_TYPE NOT LIKE '%PARTITION%'
   AND (O.OBJECT_NAME = 'PKG_SSP0200'
        OR (O.OBJECT_NAME, O.OBJECT_TYPE) IN (SELECT D.REFERENCED_NAME, D.REFERENCED_TYPE
                                                FROM ALL_DEPENDENCIES D
                                               WHERE D.OWNER = 'SCM_MGR'
                                                 AND D.NAME  = 'PKG_SSP0200'
                                                 AND D.REFERENCED_OWNER = 'SCM_MGR'))
   AND (O.STATUS <> 'VALID' OR O.OBJECT_NAME = 'PKG_SSP0200' OR O.LAST_DDL_TIME >= {D} - 1)
 ORDER BY O.LAST_DDL_TIME DESC, O.OBJECT_NAME""".replace('{D}',D))]
BLK="""DECLARE
    V_DAY DATE := {D};
    FUNCTION FIRST_SEQ(P_DT DATE) RETURN NUMBER IS
        V_LO NUMBER; V_HI NUMBER; V_MID NUMBER; V_SEQ NUMBER; V_DT DATE;
    BEGIN
        SELECT MIN(LOG_SEQ) INTO V_LO FROM SCM_MGR.SCM_COM_SQL_LOG;
        SELECT MAX(LOG_SEQ) INTO V_HI FROM SCM_MGR.SCM_COM_SQL_LOG;
        WHILE V_LO < V_HI LOOP
            V_MID := FLOOR((V_LO + V_HI) / 2);
            SELECT MIN(LOG_SEQ) INTO V_SEQ FROM SCM_MGR.SCM_COM_SQL_LOG WHERE LOG_SEQ >= V_MID;
            SELECT CREATE_DATE INTO V_DT FROM SCM_MGR.SCM_COM_SQL_LOG WHERE LOG_SEQ = V_SEQ;
            IF V_DT < P_DT THEN V_LO := V_MID + 1; ELSE V_HI := V_MID; END IF;
        END LOOP;
        RETURN V_LO;
    END;
BEGIN
    :V_SEQ1 := NVL(FIRST_SEQ(V_DAY), 0) - 2000;
    :V_SEQ2 := NVL(FIRST_SEQ(V_DAY + 1), 0) + 2000;
END;""".replace('{D}',D)
out=H+''.join(f"\n{L}\n-- [{t}] {ti}\n{L}\n"+(f"-- D5 준비 : 일자에 해당하는 로그 번호 범위를 먼저 찾음(로그 테이블에 일자 색인이 없음)\nVARIABLE V_SEQ1 NUMBER\nVARIABLE V_SEQ2 NUMBER\n{BLK}\n/\n" if t=='D5' else '')+f"{b}\n;\n" for t,ti,b in S)
p='C:/Projects/NSCM/Doc/verify/SSP0200/SSP0200_오류내역_ORACLE_20261211.sql'
io.open(p,'w',encoding='utf-8',newline='\n').write(out)
import sys,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe',limit=60).cursor()
for day,scr in [('20261211','SSP0200'),('20261112','SSP')]:
    for t,ti,b in S:
        if scr=='SSP' and t=='D6': continue
        s=b.replace('&P_DATE',day)
        if scr=='SSP': s=s.replace("L.MNU_ID = 'SSP0200'","L.MNU_ID LIKE '%'").replace('%SSP0200%','%')
        t0=time.time()
        if t=='D5':
            a,z=c.var(int),c.var(int); c.execute(BLK.replace('&P_DATE',day),V_SEQ1=a,V_SEQ2=z); print('   범위',a.getvalue(),z.getvalue(),f'{time.time()-t0:.1f}s',flush=True); c.execute('explain plan for '+s,V_SEQ1=0,V_SEQ2=0); c.execute("select plan_table_output from table(dbms_xplan.display(format=>'BASIC'))"); print([x[0].strip() for x in c.fetchall() if '|' in x[0]]); c.execute(s,V_SEQ1=a.getvalue(),V_SEQ2=z.getvalue())
        else: c.execute(s); r=c.fetchmany(300); print(day,scr,t,[d[0] for d in c.description][:3],len(r),f'{time.time()-t0:.1f}s',flush=True)
        for x in r[:(25 if t=='D6' else 2)]: print('   ',str(x)[:260])
