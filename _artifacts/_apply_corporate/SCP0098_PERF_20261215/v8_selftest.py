# 12-15 16:50 판(11구간) 자기 시험: 사내에 PKG_SCP0098_T(적용 전 본문 + 클라우드 차이 흉내 주석 1줄) 생성 → V2(이름만 _T) 2번 실행(APPLY, SKIP) → 결과 = 적용 뒤 본문 + 같은 주석 확인 → DROP
import sys, io, re
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0098_PERF_20261215/'
V2 = r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1945/A_DB/20_PKG_PKG_SCP0098.sql'
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); cur.callproc('DBMS_OUTPUT.ENABLE', [None])
T = lambda x: re.sub(r'\bPKG_SCP0098\b', 'PKG_SCP0098_T', x)
EXTRA = '/* CLOUD-DIFF-SIM 클라우드 원문 차이 흉내 */\n'
spec = io.open(D + 'PKG_SCP0098.SPEC.FRESH.sql', encoding='utf-8', newline='').read()
before = io.open(D + (sys.argv[1] if len(sys.argv)>1 else 'PKG_SCP0098.BODY.AFTER7.sql'), encoding='utf-8', newline='').read()
after = io.open(D + 'PKG_SCP0098.BODY.AFTER8.sql', encoding='utf-8', newline='').read()
ins = lambda b: b.replace('PACKAGE BODY PKG_SCP0098 IS\n', 'PACKAGE BODY PKG_SCP0098 IS\n' + EXTRA, 1)
cur.execute('CREATE OR REPLACE ' + T(spec)); cur.execute('CREATE OR REPLACE ' + T(ins(before)))
def out():
    lines = []; l = cur.var(str); st = cur.var(int)
    while True:
        cur.callproc('DBMS_OUTPUT.GET_LINE', (l, st))
        if st.getvalue(): break
        lines.append(l.getvalue())
    return lines
src = T(io.open(V2, encoding='utf-8', newline='').read())
# 시험 계정이 SYSTEM 이라 계정 확인과 USER_* 만 SCM_MGR 기준으로 바꿈(시험용, 배포 파일은 그대로)
src = src.replace("SYS_CONTEXT('USERENV', 'SESSION_USER')", "'SCM_MGR'")
for v in ('USER_SOURCE', 'USER_OBJECTS', 'USER_ERRORS'):
    src = re.sub(r'\b' + v + r' WHERE ', 'ALL_' + v[5:] + " WHERE OWNER = 'SCM_MGR' AND ", src)
blocks = [b for b in re.split(r'\n/\n', src)]
for run in (1, 2):
    for b in blocks:
        if '\nDECLARE' not in '\n' + b:
            continue
        b2 = b[('\n' + b).index('\nDECLARE'):].strip()   # DECLARE 앞(주석, SET 등)만 버리고 블록 안은 그대로
        try:
            cur.execute(b2)
        except Exception as e:
            print('RUN', run, 'ERR', str(e).split('\n')[0])
        for x in out():
            print('RUN', run, x)
cur.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0098_T' and type='PACKAGE BODY' order by line")
db = ''.join(r[0] for r in cur)
print('result == after+diff', db == T(ins(after)), len(db))
cur.execute("select object_type, status from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0098_T'"); print(cur.fetchall())
cur.execute('DROP PACKAGE PKG_SCP0098_T'); print('dropped')
