p='C:/Projects/NSCM/tools/DbConn/_scratch/gen_ssp0200_err.py'; s=open(p,encoding='utf-8').read()
s=s.replace(" WHERE Q.CREATE_DATE >= {D}\n   AND Q.CREATE_DATE <  {D} + 1"," WHERE Q.LOG_SEQ BETWEEN :V_SEQ1 AND :V_SEQ2\n   AND Q.CREATE_DATE >= {D}\n   AND Q.CREATE_DATE <  {D} + 1")
blk='''BLK="""DECLARE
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
out='''
s=s.replace("out=H+''.join(f\"\\n{L}\\n-- [{t}] {ti}\\n{L}\\n{b}\\n;\\n\" for t,ti,b in S)",
 blk+"""H+''.join(f"\\n{L}\\n-- [{t}] {ti}\\n{L}\\n"+(f"-- D5 준비 : 일자에 해당하는 로그 번호 범위를 먼저 찾음(로그 테이블에 일자 색인이 없음)\\nVARIABLE V_SEQ1 NUMBER\\nVARIABLE V_SEQ2 NUMBER\\n{BLK}\\n/\\n" if t=='D5' else '')+f"{b}\\n;\\n" for t,ti,b in S)""")
s=s.replace("t0=time.time(); c.execute(s)","""t0=time.time()
        if t=='D5':
            a,z=c.var(int),c.var(int); c.execute(BLK.replace('&P_DATE',day),V_SEQ1=a,V_SEQ2=z); print('   범위',a.getvalue(),z.getvalue(),f'{time.time()-t0:.1f}s',flush=True); c.execute('explain plan for '+s,V_SEQ1=0,V_SEQ2=0); c.execute("select plan_table_output from table(dbms_xplan.display(format=>'BASIC'))"); print([x[0].strip() for x in c.fetchall() if '|' in x[0]]); c.execute(s,V_SEQ1=a.getvalue(),V_SEQ2=z.getvalue())
        else: c.execute(s)""")
s=s.replace("c=dbconn.connect('tobe').cursor()","c=dbconn.connect('tobe',limit=60).cursor()")
open(p,'w',encoding='utf-8').write(s)
