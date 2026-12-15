# 1530 점검 파일 SELECT 블록을 사내 ZIOUI1 에서 실행(기준 시각은 사내 LAST_DDL)
import sys, io, re
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("select data_type from all_tab_columns where owner='SCM_MGR' and table_name='SCM_COM_SYS_LOG' and column_name in ('LOG_ST_DTM','TRNM_ST_DTM','DB_TRNM_ST_DTM','LOG_END_DTM')"); print('types', cur.fetchall())
s = io.open(sys.argv[1], encoding='utf-8').read()
body = '\n'.join(l for l in s.splitlines() if not re.match(r'^(SET|PROMPT|SPOOL|WHENEVER|--)', l))
for st in [x.strip() for x in body.split(';\n') if x.strip()]:
    tag = st[:60].replace('\n', ' ')
    try:
        cur.execute(st)
        if cur.description:
            rows = cur.fetchall(); print('OK', tag, 'rows', len(rows)); [print('   ', r) for r in rows[:6]]
        else: print('OK', tag)
    except Exception as e:
        print('ERR', tag, str(e).split('\n')[0])
