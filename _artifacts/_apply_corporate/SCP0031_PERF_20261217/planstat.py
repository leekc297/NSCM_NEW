import sys, oracledb
sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_diagnostics')
import ora
cs = ora.conn_info()
u,p,d = cs; c = oracledb.connect(user=u, password=p, dsn=d)
cur = c.cursor()
sid, phv = sys.argv[1], int(sys.argv[2])
cur.execute("select child_number from v$sql where sql_id=:1 and plan_hash_value=:2 order by last_active_time desc", [sid, phv])
ch = cur.fetchone()[0]
cur.execute("""select id, lpad(' ',depth)||operation||' '||options||' '||object_name, cardinality, last_output_rows, last_starts,
 round(last_elapsed_time/1e6,2), last_cr_buffer_gets, last_disk_reads, round(nvl(last_memory_used,0)/1048576,1), last_tempseg_size
 from v$sql_plan_statistics_all where sql_id=:1 and child_number=:2 order by id""", [sid, ch])
print('child', ch)
print('id | op | est | rows | starts | sec | gets | disk | memMB | temp')
for r in cur:
    print(' | '.join('' if v is None else str(v) for v in r))
