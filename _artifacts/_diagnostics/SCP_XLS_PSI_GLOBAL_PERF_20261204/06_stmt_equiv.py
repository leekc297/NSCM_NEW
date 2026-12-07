"""4727줄 문장 개선 전후 결과 대조, 소요 측정(GT 만 쓰고 ROLLBACK)
사용: python 06_stmt_equiv.py <라벨> [반복 수(기본 1)] [세션 설정: ds0 = optimizer_dynamic_sampling 0]
1) PR_SCP_XLS_PSI_GLOBAL_P1204(4727줄 직전에서 멈추는 사본)로 임시 테이블을 채움
2) SAVEPOINT 뒤 원문 문장(ASIS 4727 ~ 4846줄) 실행 → GT_XGLB_PSI_GLOBAL_AUTO 전 행 저장 → ROLLBACK TO SAVEPOINT
3) 변경 문장(TOBE: DELETE, INSERT GT_XGLS_LINELOAD, INSERT GT_XGLB_PSI_GLOBAL_AUTO) 실행 → 전 행 저장 → ROLLBACK TO SAVEPOINT
4) 두 결과 행 양방향 차이, 소요(초), 논리 읽기, 디스크 읽기
변수 값은 프로시저와 같은 계산: V_P_TO_YYYYMMDD = 최신 WEEKLY 계획 HORIZON_END_DATE, 중장기(364일 초과)면 시작일 + 727일"""
import sys, os, re, time, datetime, hashlib, collections
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P

D = os.path.dirname(os.path.abspath(__file__))
LABEL = sys.argv[1]
REP = int(sys.argv[2]) if len(sys.argv) > 2 else 1
OPT = sys.argv[3] if len(sys.argv) > 3 else ''
ARGS = dict(cyc='WEEKLY', st='20261116', pid='1470', mid='1', seq='1', pt='MA', mst='81::WEEKLY', div='81', eng='1470::MA::1')
log = open(os.path.join(D, '06_equiv_%s.log' % LABEL), 'w', encoding='utf-8')


def w(s):
    s = '%s %s' % (datetime.datetime.now().strftime('%H:%M:%S'), s)
    print(s, flush=True); log.write(s + '\n'); log.flush()


A = open(os.path.join(D, 'PR_SCP_XLS_PSI_GLOBAL.ASIS.sql'), encoding='utf-8').read().replace('\r', '').split('\n')
T = open(os.path.join(D, 'PR_SCP_XLS_PSI_GLOBAL.TOBE.sql'), encoding='utf-8').read().replace('\r', '').split('\n')
assert A[4726].strip() == 'INSERT' and A[4845].strip() == ';', (A[4726], A[4845])
OLD = ['\n'.join(A[4726:4845])]
s0 = [i for i, x in enumerate(T) if x.lstrip().startswith('/* [E20261204-LINELOAD]')][0]
s1 = [i for i, x in enumerate(T) if '#LineLoad [E20261204-LINELOAD]' in x][0]
end = [i for i in range(s1, s1 + 20) if T[i].strip() == ';'][0]
blk = T[s0 + 3:end]          # 주석 3줄 다음부터 마지막 ; 전까지
txt = '\n'.join(blk)
parts = [p.strip() for p in re.split(r';\s*\n', txt) if p.strip()]
assert len(parts) == 3 and parts[0].startswith('DELETE') and 'INTO GT_XGLS_LINELOAD' in parts[1] and 'INTO GT_XGLB_PSI_GLOBAL_AUTO' in parts[2], [p[:40] for p in parts]
NEW = parts
VARS = ['V_DIVISION_ID', 'V_PLAN_START_YYYYMMDD', 'P_PLAN_TYPE', 'V_SEQ', 'V_P_TO_YYYYMMDD']


def bindify(s):
    for v in VARS:
        s = re.sub(r'\b%s\b' % v, ':' + v, s)
    return s


OLD = [bindify(s) for s in OLD]
NEW = [bindify(s) for s in NEW]

t, c = P.connect()
c.callTimeout = 1700 * 1000
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
c.execute("BEGIN DBMS_APPLICATION_INFO.SET_MODULE('PERF1204_' || :l, 'EQUIV'); DBMS_SESSION.SET_IDENTIFIER('PERF1204_' || :l); END;", l=LABEL)
c.execute("""SELECT P.HORIZON_END_DATE, CASE WHEN TO_DATE(P.HORIZON_END_DATE,'YYYYMMDD') - TO_DATE(P.PLAN_NAME,'YYYYMMDD') > 364 THEN 'Y' ELSE 'N' END
               FROM SCM_MST_PLAN P WHERE P.DIVISION_ID = :d AND P.PLAN_CYCLE = 'WEEKLY'
                AND P.PLAN_ID = (SELECT MAX(SA.PLAN_ID) FROM SCM_MST_PLAN SA WHERE SA.DIVISION_ID = :d AND TO_NUMBER(SA.PLAN_ID) < 9999)""", d=ARGS['div'])
hz, bp = c.fetchone()
pto = hz if bp == 'N' else (datetime.datetime.strptime(ARGS['st'], '%Y%m%d') + datetime.timedelta(days=727)).strftime('%Y%m%d')
B = dict(V_DIVISION_ID=ARGS['div'], V_PLAN_START_YYYYMMDD=ARGS['st'], P_PLAN_TYPE=ARGS['pt'], V_SEQ=int(ARGS['seq']), V_P_TO_YYYYMMDD=pto)
w('label=%s opt=%s binds=%s (horizon=%s bp=%s)' % (LABEL, OPT, B, hz, bp))


def stats():
    c.execute("SELECT N.NAME, M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC# = M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical reads','CPU used by this session')")
    return dict(c.fetchall())


t0 = time.time(); s_a = stats()
ret = c.var(int)
c.execute("""BEGIN PR_SCP_XLS_PSI_GLOBAL_P1204(P_PLAN_CYCLE => :cyc, P_PLAN_START_YYYYMMDD => :st, P_PLAN_ID => :pid, P_MODELING_ID => :mid,
             P_SEQ => :seq, P_PLAN_TYPE => :pt, P_MASTER_ID => :mst, P_DIVISION_ID => :div, P_ENGINE_PLAN_ID => :eng, O_RETURN => :r); END;""", r=ret, **ARGS)
s_b = stats()
w('prefix return=%s elapsed=%.1fs gets=%d phys=%d' % (ret.getvalue(), time.time() - t0, s_b['session logical reads'] - s_a['session logical reads'], s_b['physical reads'] - s_a['physical reads']))
c.execute("SELECT COUNT(*) FROM GT_XGLB_PSI_GLOBAL_AUTO"); w('GT_XGLB_PSI_GLOBAL_AUTO before=%d' % c.fetchone()[0])
c.execute("SELECT COUNT(*) FROM GT_XGLB_LINE_WORKTIME"); w('GT_XGLB_LINE_WORKTIME=%d' % c.fetchone()[0])
if OPT == 'ds0':
    # 클라우드 계획 재현(임시 테이블 예상 1행, 계획 비용 74). 준비 단계는 기본 설정으로 돌리고 문장 측정 때만 바꿈
    c.execute("ALTER SESSION SET optimizer_dynamic_sampling = 0")
    w('session optimizer_dynamic_sampling = 0')
c.execute("SAVEPOINT S0")


def dump():
    c.execute("SELECT * FROM GT_XGLB_PSI_GLOBAL_AUTO")
    rows = sorted('\t'.join('' if v is None else str(v) for v in r) for r in c.fetchall())
    return rows


def run(tag, stmts, k):
    sa = stats(); t1 = time.time(); rc = []
    for s in stmts:
        names = set(re.findall(r':(\w+)', s))
        c.execute(s, {n: B[n] for n in names})
        rc.append(c.rowcount)
    el = time.time() - t1; sb = stats()
    rows = dump()
    h = hashlib.md5('\n'.join(rows).encode()).hexdigest()
    w('%s#%d elapsed=%.2fs rowcounts=%s gets=%d phys=%d cpu_cs=%d total_rows=%d md5=%s' % (
        tag, k, el, rc, sb['session logical reads'] - sa['session logical reads'], sb['physical reads'] - sa['physical reads'],
        sb['CPU used by this session'] - sa['CPU used by this session'], len(rows), h))
    c.execute("ROLLBACK TO SAVEPOINT S0")
    return rows


res = {}
OLD_LIMIT = int(os.environ.get('OLD_LIMIT_SEC', '0'))
for k in range(1, REP + 1):
    if OPT == 'ds0':
        res['NEW'] = run('NEW', NEW, k)
        c.callTimeout = (OLD_LIMIT or 1000) * 1000
        try:
            res['OLD'] = run('OLD', OLD, k)
        except Exception as e:
            w('OLD#%d 제한 %d초 안에 끝나지 않음: %s' % (k, OLD_LIMIT or 1000, str(e).splitlines()[0]))
            sys.exit(0)
    else:
        res['OLD'] = run('OLD', OLD, k)
        res['NEW'] = run('NEW', NEW, k)
ca, cb = collections.Counter(res['OLD']), collections.Counter(res['NEW'])
w('OLD - NEW = %d, NEW - OLD = %d' % (sum((ca - cb).values()), sum((cb - ca).values())))
for x in list(ca - cb)[:3]:
    w('only OLD: ' + x[:300])
for x in list(cb - ca)[:3]:
    w('only NEW: ' + x[:300])
c.execute("SELECT SQL_ID, PLAN_HASH_VALUE, SUBSTR(SQL_TEXT, 1, 60) FROM V$SQL WHERE SQL_ID IN (SELECT PREV_SQL_ID FROM V$SESSION WHERE SID = SYS_CONTEXT('USERENV','SID'))")
t.rollback()
w('rollback done')
