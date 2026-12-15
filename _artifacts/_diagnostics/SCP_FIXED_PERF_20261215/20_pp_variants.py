"""PP 3번 복사 SELECT 변형 측정: 원문 조건(V0) / 파티션 키 조건 추가(V1). 행 수, 해시, 수량 합, 초, 논리 읽기, 물리 읽기"""
import sys,time
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
t,c=P.connect(); t.call_timeout=600000
c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cols="DIVISION_ID,OPERATION_GROUP,SCM_SITE_ID,ITEM_ID,LINE_ID,OPERATION_ID,MEASURE,YYYYMMDD,QTY,ORIGIN_DIVISION_ID,ELECTRODE_TYPE,CELL_QTY,ATTRIBUTE1,ATTRIBUTE2,ATTRIBUTE3,ATTRIBUTE4,ATTRIBUTE5,ATTRIBUTE6,ATTRIBUTE7,ATTRIBUTE8,ATTRIBUTE9,ATTRIBUTE10"
h="SUM(ORA_HASH("+"||'|'||".join(cols.split(','))+"))"
base="SELECT /*+ PERFV{v} */ COUNT(*), "+h+", SUM(QTY) FROM SCP_ANL_PRODUCTION_PLAN a WHERE DIVISION_ID=:d AND PLAN_START_YYYYMMDD=:r AND PLAN_TYPE=:t AND SEQ=:s AND YYYYMMDD>=:p"
ext={'0':'', '1':" AND PLAN_START_YYYYMMDD_DATE = TO_DATE(:r,'YYYYMMDD')", '2':" AND PLAN_START_YYYYMMDD_DATE = TO_DATE(:r,'YYYYMMDD')"}
def st():
    c.execute("SELECT N.NAME,M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC#=M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical reads')")
    return dict(c.fetchall())
b=dict(d=sys.argv[1],r=sys.argv[2],t=sys.argv[3],s=int(sys.argv[4]),p=sys.argv[5])
for v in sys.argv[6].split(','):
    q=base.format(v=v)+ext[v]
    if v=='2': q=q.replace('/*+ PERFV2 */','/*+ PERFV2 FULL(a) */')
    c.execute("EXPLAIN PLAN SET STATEMENT_ID='PV"+v+"' FOR "+q, b)
    c.execute("SELECT LISTAGG(ID||':'||OPERATION||' '||OPTIONS||' '||OBJECT_NAME||' '||PARTITION_START,' / ') WITHIN GROUP (ORDER BY ID) FROM PLAN_TABLE WHERE STATEMENT_ID='PV"+v+"'")
    print('V'+v,'plan',c.fetchone()[0])
    c.execute("DELETE FROM PLAN_TABLE WHERE STATEMENT_ID='PV"+v+"'")
    s0=st(); t0=time.time(); c.execute(q,b); r=c.fetchone(); el=time.time()-t0; s1=st()
    print('V'+v,'sec=%.2f'%el,'rows,hash,qty=',r,'gets=',s1['session logical reads']-s0['session logical reads'],'phys=',s1['physical reads']-s0['physical reads'],flush=True)
t.rollback()
