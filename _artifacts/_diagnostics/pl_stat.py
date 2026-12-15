import os,sys,importlib.util,re
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora,oracledb
scr,cond,lines,out=sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3].split(',')],sys.argv[4]
pk=sys.argv[5] if len(sys.argv)>5 else 'PKG_'+scr
src=open(f'{scr}_PERF_20261214/05_measure.py',encoding='utf-8').read()
ns={}; i=src.index("U='minyonglee1'"); exec(src[i:src.index("if __name__")],ns)
p,a=ns['C'][cond]
u_,p_,d_=ora.conn_info(); c=oracledb.connect(user=u_,password=p_,dsn=d_)
c.call_timeout=170000
cu=c.cursor(); cu.execute("alter session set current_schema=SCM_MGR"); cu.execute("alter session set statistics_level=ALL")
n=2 if scr=='SSP0022' else 1
for k in range(2):
    rc=[cu.var(oracledb.DB_TYPE_CURSOR) for _ in range(n)]
    try: cu.execute("begin dbms_application_info.set_module('PL%s',null); end;"%scr)
    except Exception as e: print(e)
    cu.callproc(f'SCM_MGR.{pk}.{p}',[y or None for y in a]+rc)
    for r in rc:
        v=r.getvalue()
        try: v.arraysize=1000; v.fetchall()
        except Exception as e: print(str(e)[:80])
N=int(os.environ.get('N','12'))
for l in lines:
    cu.execute("""select sql_id,child_number,elapsed_time/1e6 from v$sql where program_line#=:1 and program_id=(select object_id from dba_objects where owner='SCM_MGR' and object_name=:2 and object_type='PACKAGE BODY') order by last_active_time desc,child_number desc""",[l,pk])
    for sid,ch,el in cu.fetchall()[:8]:
        cu.execute("select id,parent_id,depth,operation||' '||options,object_name,last_starts,cardinality,last_output_rows,last_elapsed_time/1e6,last_cr_buffer_gets,access_predicates,filter_predicates from v$sql_plan_statistics_all where sql_id=:1 and child_number=:2 order by id",[sid,ch])
        R=[list(x) for x in cu]
        if R and any(x[5] for x in R): break
    else: print('L',l,'no stats'); continue
    for x in R:
        for j in (5,6,7,8,9): x[j]=x[j] or 0
    kt={};kb={}
    for x in R: kt[x[1]]=kt.get(x[1],0)+x[8]; kb[x[1]]=kb.get(x[1],0)+x[9]
    ex={x[0]:(x[8]-kt.get(x[0],0),x[9]-kb.get(x[0],0)) for x in R}
    top=set(sorted(ex,key=lambda q:-ex[q][1])[:N])|set(sorted(ex,key=lambda q:-ex[q][0])[:N])
    par={x[0]:x[1] for x in R}
    print('=====L',l,sid,ch,'el',round(el,2),'ids',len(R))
    for x in R:
        a,b=ex[x[0]]
        if (x[0] in top and (a>=0.01 or b>=150)) or (x[2]<=3) or os.environ.get('ALLR') and x[5]:
            print(f"{x[0]:4d}<{x[1] if x[1] is not None else '':>3} d{x[2]:<2d} {x[3][:34]:34s} {(x[4] or '')[:28]:28s} st={x[5]} E={x[6]} A={x[7]} t={x[8]:.2f} buf={x[9]} self t={a:.2f} b={b} "+((' A:'+x[10][:110]) if x[10] and x[0] in top else '')+((' F:'+x[11][:170]) if x[11] and x[0] in top else ''))
c.rollback()
