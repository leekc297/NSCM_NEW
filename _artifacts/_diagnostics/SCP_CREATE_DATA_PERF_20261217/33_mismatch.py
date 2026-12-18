# -*- coding: utf-8 -*-
"""멈춤 경로 시험. setup: SMALL, SMALL_S = ASIS, PACK_S = MERGE 줄을 바꾼 사본. back: 3개 모두 TOBE 로(현재 원문이 setup 결과와 같을 때만)"""
import sys, pathlib, datetime
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check'); import perf_check as P
H=pathlib.Path(__file__).resolve().parent
N=['PR_SCP_XLS_PSI_GLOBAL_SMALL','PR_SCP_XLS_PSI_GLOBAL_SMALL_S','PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S']
rd=lambda n,k:(H/'src'/f'{n}.{k}.sql').read_text(encoding='utf-8').replace('\r','')
A={n:rd(n,'ASIS') for n in N}; T={n:rd(n,'TOBE') for n in N}
import runpy; O=runpy.run_path(str(H/'20_build_tobe.py'),run_name='__x__')['R'][2][1]; assert A[N[2]].count(O)==1
BADV=A[N[2]].replace(O,O.replace('PACK A\n','PACK A /* 시험 */\n',1)); assert BADV!=A[N[2]]
SET={N[0]:A[N[0]],N[1]:A[N[1]],N[2]:BADV}
t,c=P.connect(); c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def cur(n):
    c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE",n=n); return ''.join(r[0] for r in c.fetchall()).replace('\r','')
def st(n):
    c.execute("SELECT STATUS,TO_CHAR(LAST_DDL_TIME,'HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'",n=n); return c.fetchone()
mode=sys.argv[1]
for n in N:
    now=cur(n).rstrip()
    src,want=(T[n],SET[n]) if mode=='setup' else (SET[n],T[n])
    if mode=='state':
        print(n, st(n), 'TOBE' if now==T[n].rstrip() else 'SET' if now==SET[n].rstrip() else '다름'); continue
    assert now==src.rstrip(), 'FRESH-GATE 불일치 '+n
    c.execute('CREATE OR REPLACE '+want)
    print(datetime.datetime.now().strftime('%H:%M:%S'), mode, n, st(n), cur(n).rstrip()==want.rstrip())
