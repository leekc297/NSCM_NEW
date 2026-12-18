# -*- coding: utf-8 -*-
"""CREATE_DATA 속도 개선 치환 목록 R 과 TOBE 원문 생성. 원문 = src/<이름>.ASIS.sql (2026-12-17 11:34:56 ZIOUI1 조회)"""
import re, pathlib
H = pathlib.Path(__file__).resolve().parent
LLC = ("/* [E20261217-LLHASH] M(형교환 근무 달력) 해시 조인 지정. AS-IS 는 LEFT HASH JOIN. 계획 행 수를 낮게 추정하면 "
       "행마다 IDX01_SCM_WORK_CALENDAR_M 을 읽음(클라우드 2026-12-16 회차 568초, 사내 재현 357초 → 1.7초) */")
PKC = ("/* [E20261217-PKHASH] IA 해시 조인 지정, 조건 밀어넣기 막음(2025.09.02 HASH 추가 의도). 대상 행 수를 낮게 추정하면 "
       "행마다 BOM 뷰 전체를 다시 계산함(클라우드 2026-12-16 회차 461초, 사내 재현 210초 → 2.5초) */")
R = [
 ('PR_SCP_XLS_PSI_GLOBAL_SMALL',
  "WEEK_COLUMN\n             )\n        SELECT A.DIVISION_ID\n             , A.SCM_SITE_ID\n             , A.OPERATION_GROUP",
  "WEEK_COLUMN\n             )\n        " + LLC + "\n        SELECT /*+ USE_HASH(M) */ A.DIVISION_ID\n             , A.SCM_SITE_ID\n             , A.OPERATION_GROUP"),
 ('PR_SCP_XLS_PSI_GLOBAL_SMALL_S',
  "WEEK_COLUMN\n                 )\n            SELECT /* DISTINCT */\n                   A.DIVISION_ID",
  "WEEK_COLUMN\n                 )\n            " + LLC + "\n            SELECT /*+ USE_HASH(M) */ /* DISTINCT */\n                   A.DIVISION_ID"),
 ('PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S',
  "MERGE INTO SCP_XLS_PSI_GLOBAL_SMALL_PACK A\n        USING ( SELECT SA.MODEL_ID\n                     , MAX(SA.CHILD_ITEM_ID) AS CHILD_ITEM_ID",
  PKC + "\n        MERGE /*+ USE_HASH(IA) NO_PUSH_PRED(IA) */ INTO SCP_XLS_PSI_GLOBAL_SMALL_PACK A\n        USING ( SELECT SA.MODEL_ID\n                     , MAX(SA.CHILD_ITEM_ID) AS CHILD_ITEM_ID"),
]
NAMES = [r[0] for r in R]
def toks(t):
    out=[]
    for ln in t.replace('\r','').split('\n'):
        if ln.lstrip().startswith('--'): continue
        out += ln.replace('\t',' ').split()
    return out
def tokcount(src, old):
    s=' '+' '.join(toks(src))+' '; o=' '+' '.join(toks(old))+' '
    return s.count(o)
if __name__ == '__main__':
    for n, o, x in R:
        a = (H/'src'/f'{n}.ASIS.sql').read_text(encoding='utf-8')
        assert a.count(o) == 1, (n, a.count(o))
        assert tokcount(a, o) == 1, (n, 'tok', tokcount(a, o))
        t = a.replace(o, x)
        (H/'src'/f'{n}.TOBE.sql').write_text(t, encoding='utf-8', newline='')
        print(n, 'exact 1, token 1', 'ASIS', a.count('\n'), len(a), 'TOBE', t.count('\n'), len(t))
