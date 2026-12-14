# -*- coding: utf-8 -*-
"""RC1 닉네임 함수 호출(행마다) → 묶은 뒤 1번 조회로 바꾼 TOBE 본문과 시험 사본(PKG_SCP0027_PT) 원문 생성"""
import pathlib, hashlib
H = pathlib.Path(__file__).resolve().parent; P = H.parent
src = (P / 'PKG_SCP0027.BODY.ASIS.sql').read_text(encoding='utf-8')
L = src.split('\n')
def rep(no, old, new):
    assert L[no-1] == old, (no, L[no-1]); L[no-1] = new
rep(182, '             , NICK_NAME', "             , (SELECT MAX(S.NICK_NAME) FROM SCM_MST_ITEM_SN S WHERE S.ITEM_ID = V.ITEM_ID AND S.NICK_NAME IS NOT NULL) AS NICK_NAME  --  2026.12.09 조회 속도(닉네임 함수 행마다 호출 제거)")
rep(215, '                     , FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.CHILD_ITEM_ID)     AS NICK_NAME', '                     , CAST(NULL AS VARCHAR2(100 CHAR))                         AS NICK_NAME  --  2026.12.09 바깥에서 조회')
rep(355, '                             , FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.ITEM_ID)   AS NICK_NAME', '                             , CAST(NULL AS VARCHAR2(100 CHAR))                 AS NICK_NAME  --  2026.12.09 바깥에서 조회')
rep(446, '               )', '               ) V')
tobe = '\n'.join(L)
(H / 'PKG_SCP0027.BODY.TOBE.sql').write_text(tobe, encoding='utf-8')
spec = (P / 'PKG_SCP0027.SPEC.ASIS.sql').read_text(encoding='utf-8')
(H / 'PT_SPEC.sql').write_text('CREATE OR REPLACE ' + spec.replace('PKG_SCP0027', 'PKG_SCP0027_PT').rstrip().rstrip('/'), encoding='utf-8')
(H / 'PT_BODY.sql').write_text('CREATE OR REPLACE ' + tobe.replace('PKG_SCP0027', 'PKG_SCP0027_PT').rstrip().rstrip('/'), encoding='utf-8')
print('ASIS md5', hashlib.md5(src.encode()).hexdigest(), 'TOBE md5', hashlib.md5(tobe.encode()).hexdigest(), 'lines', len(L))
