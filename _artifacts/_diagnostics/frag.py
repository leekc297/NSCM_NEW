"""python frag.py 원문 시작 끝 바인드json [접두 접미] : 원문 일부 SELECT 를 바인드로 바꿔 단계별 통계와 함께 실행"""
import sys,re,json,time; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
def conn(cloud=0):
    u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=110000; k=c.cursor(); k.execute("alter session set current_schema=SCM_MGR"); k.execute("alter session set statistics_level=ALL")
    if cloud:
        k.execute('alter session set optimizer_dynamic_sampling=0'); k.execute('alter session set optimizer_adaptive_plans=FALSE')
    return c,k
def strip(s):
    s=re.sub(r'/\*(?!\+).*?\*/',' ',s,flags=re.S); return '\n'.join(l for l in s.split('\n') if not l.strip().startswith('--') and l.strip())
def run(k,sql,B,N=14,show=1,allr=0):
    sql=strip(sql); sql=re.sub(r'\b([PV]_[A-Z_0-9]+)\b',lambda m: ':'+m[1] if m[1] in B else m[1],sql)
    b={x:(B[x] or None) for x in B if re.search(':'+x+r'\b',sql)}
    t=time.time(); k.execute(sql,b); k.arraysize=1000; r=k.fetchall() if k.description else k.rowcount; t=time.time()-t
    sid=k.connection.cursor(); sid.execute("select prev_sql_id,prev_child_number from v$session where sid=sys_context('userenv','sid')"); q,ch=sid.fetchone()
    print(f'== {t:.2f}s rows={len(r) if isinstance(r,list) else r} {q}')
    if show:
        sid.execute("select plan_table_output from table(dbms_xplan.display_cursor(:1,:2,'ALLSTATS LAST'))",[q,ch]); L=[x[0] for x in sid]
        for l in L:
            m=re.match(r'^\|([* ]) *(\d+) \|(.*?)\|(.*?)\|(.*?)\|(.*?)\|(.*?)\|(.*?)\|(.*?)\|',l)
            if not m: 
                continue
            bf=m[9].strip(); bv=float(bf[:-1])*1000 if bf.endswith('K') else float(bf or 0)
            if allr or bv>=show: print(l[:170])
    return r
