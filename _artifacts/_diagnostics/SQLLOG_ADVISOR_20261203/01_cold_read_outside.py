# 읽기 전용(SELECT 만): 11-26 diag_cold_read.py 와 같은 쿼리, 같은 LOG_SEQ 구간을 유지 보수 창 밖에서 다시 잼
#   python -u 01_cold_read_outside.py <LOG_SEQ 시작> <끝> <표시> [--need-window]
#   --need-window: 열린 창이 없으면 큰 PARAMS 조회를 하지 않고 종료 코드 3 으로 끝냄
# 추가: 측정 시각의 DB 시각, 열린 창(CURRENT_OPEN_WINDOW), 돌고 있는 자동 작업(ORA$AT%) 수
import sys, time
sys.path.insert(0, r'C:\Projects\NSCM\tools\DbConn'); import dbconn
lo, hi, tag = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
cx = dbconn.connect('tobe'); cx.call_timeout = 900000
m = cx.cursor(); m.execute("SELECT sys_context('USERENV','SID') FROM dual"); me = int(m.fetchone()[0])


def state():
    c = cx.cursor()
    c.execute("SELECT TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS DY') FROM dual"); now = c.fetchone()[0]
    c.execute("SELECT value FROM dba_scheduler_global_attribute WHERE attribute_name = 'CURRENT_OPEN_WINDOW'"); r = c.fetchone(); win = r[0] if r else None
    c.execute("SELECT COUNT(*) FROM dba_scheduler_running_jobs WHERE job_name LIKE 'ORA$AT%'"); at = c.fetchone()[0]
    return now, win, at


def snap():
    c = cx.cursor(); out = {}
    c.execute("SELECT s.value FROM v$mystat s JOIN v$statname n ON n.statistic# = s.statistic# WHERE n.name = 'physical reads direct (lob)'"); out['my_lob'] = c.fetchone()[0]
    c.execute("SELECT total_waits, time_waited_micro FROM v$session_event WHERE sid = :s AND event = 'direct path read'", s=me); r = c.fetchone() or (0, 0); out['my_dpr_n'], out['my_dpr_us'] = r
    c.execute("SELECT COUNT(*) FROM dba_scheduler_running_jobs WHERE job_name LIKE 'ORA$AT_SA%'"); out['sa_running'] = c.fetchone()[0]
    c.execute("SELECT value FROM v$sysstat WHERE name = 'physical read total bytes'"); out['sys_bytes'] = c.fetchone()[0]
    c.execute("SELECT file#, phyrds, phyblkrd, readtim FROM v$filestat WHERE file# IN (23, 24)"); out['files'] = {r[0]: r[1:] for r in c.fetchall()}
    return out


s0 = state()
if '--need-window' in sys.argv[4:] and not s0[1]:
    print(f"[{tag}] DB {s0[0]} · 열린 창 없음, 측정 안 함")
    sys.exit(3)
a = snap(); t = time.time()
c = cx.cursor()
c.execute(f"""SELECT COUNT(*), SUM(DBMS_LOB.GETLENGTH(params)), SUM(DBMS_LOB.INSTR(params, 'ZZZ_NOT_EXIST'))
  FROM scm_mgr.scm_com_sql_log WHERE log_seq BETWEEN {lo} AND {hi} AND DBMS_LOB.GETLENGTH(params) > 32000""")
n, chars, _ = c.fetchone(); wall = time.time() - t
b = snap(); s1 = state()
blk = b['my_lob'] - a['my_lob']; dn = b['my_dpr_n'] - a['my_dpr_n']; dus = b['my_dpr_us'] - a['my_dpr_us']
print(f"[{tag}] 로컬 {time.strftime('%Y-%m-%d %H:%M:%S')} · DB 시작 {s0[0]} 끝 {s1[0]} · 열린 창 {s0[1]}→{s1[1]} · 자동 작업 {s0[2]}→{s1[2]}")
print(f"    LOG_SEQ {lo}~{hi} · 큰 PARAMS {n}건 {chars or 0:,}자 · 경과 {wall:.1f}초 · Segment Advisor 실행 중 {a['sa_running']}→{b['sa_running']}")
print(f"    내 LOB 물리 읽기 {blk:,}블록({blk * 8 / 1024:.0f}MB) · 읽기 {blk * 8 / 1024 / wall if wall else 0:.0f}MB/s · direct path read {dn:,}회 {dus / 1e6:.1f}초 · 1회 평균 {dus / dn / 1000 if dn else 0:.2f}ms")
sysmb = (b['sys_bytes'] - a['sys_bytes']) / 1048576
print(f"    같은 시간 시스템 물리 읽기 {sysmb:,.0f}MB({sysmb / wall if wall else 0:.0f}MB/s)")
for f in (23, 24):
    x, y = a['files'].get(f), b['files'].get(f)
    if x and y:
        r = y[0] - x[0]; tm = (y[2] - x[2]) * 10
        print(f"    파일 {f}: 읽기 호출 {r:,}회 · 블록 {y[1] - x[1]:,} · 읽기 시간 {tm / 1000:.1f}초 · 1회 평균 {tm / r if r else 0:.2f}ms")
