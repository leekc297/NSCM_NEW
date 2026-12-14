# -*- coding: utf-8 -*-
"""TEAM 스칼라 서브쿼리 3곳 재작성 -> TOBE 본문, 시험 패키지 PKG_SSP0015_PT(SR 1개) 생성
   변경 전: USER_M x DEPT_INFO 전체 해시 조인 후 SB.USER_ID IN (SITE_ITEM OWNER) 필터 (행마다 약 9,700 gets)
   변경 후: SITE_ITEM OWNER(DISTINCT) -> USER_M PK -> DEPT_INFO PK. USER_ID, DEPT_ID 모두 PK 라 결과 행 집합 같음"""
import re, pathlib
H = pathlib.Path(__file__).resolve().parent
src = open(H / 'PKG_SSP0015.BODY.ASIS.sql', encoding='utf-8', newline='').read().replace(chr(13) + chr(10), chr(10))
L = src.split('\n')
out, i, n = [], 0, 0
while i < len(L):
    if 'LISTAGG(NVL(SA.DEPT_NAME_KO' in L[i]:
        j = i
        while 'AS TEAM' not in L[j]: j += 1
        blk = L[i:j + 1]
        ind = re.match(r'^(\s*)', L[i]).group(1)            # ', (SELECT' 앞 공백
        k0 = next(x for x, s in enumerate(blk) if 'FROM SCM_MST_SITE_ITEM' in s)
        conds = [s.strip() for s in blk[k0 + 1:] ]
        conds[-1] = re.sub(r'\)\)\s*AS TEAM\s*$', '', conds[-1])
        assert conds[0] == 'WHERE 1 = 1' and conds[-1] == 'AND OWNER IS NOT NULL', conds
        p = ind + '  '
        new = [L[i], blk[1],
               p + '      FROM (SELECT DISTINCT SO.OWNER   /* [E20261209-SSP0015TEAM] 담당자 먼저 좁힘 */',
               p + '              FROM SCM_MST_SITE_ITEM SO',
               p + '             WHERE 1 = 1']
        raw = blk[k0 + 1:]; raw[-1] = re.sub(r'\)\)\s*AS TEAM\s*$', '', raw[-1])
        base = len(raw[0]) - len(raw[0].lstrip()); tgt = len(p) + 13
        for cnd in raw[1:]:
            t = ' ' * tgt + cnd[base:]
            t = re.sub(r'^(\s*AND )(DIVISION_ID|SCM_SITE_ID|ITEM_ID|PROJECT_CODE|VALID_YN|OWNER)', r'SO.', t)
            new.append(t)
        new[-1] = new[-1] + ') SO'
        new += [p + '     , SCM_ADM_USER_M SB',
                p + '     , SCM_MST_SSO_DEPT_INFO SA',
                p + ' WHERE SB.USER_ID = SO.OWNER',
                p + '   AND SA.DEPT_ID = SB.DEPT_ID) AS TEAM']
        out += new; i = j + 1; n += 1
    else:
        out.append(L[i]); i += 1
assert n == 3, n
tobe = '\n'.join(out)
open(H / 'PKG_SSP0015.BODY.TOBE.sql', 'w', encoding='utf-8', newline='').write(tobe.replace(chr(10), chr(13) + chr(10)))
# 시험 패키지: SR 프로시저만
s = tobe.index('    PROCEDURE P_SSP0015_GET_SHIPMENT_RESULT\n'); e = tobe.index('END P_SSP0015_GET_SHIPMENT_RESULT;', s) + len('END P_SSP0015_GET_SHIPMENT_RESULT;')
proc = tobe[s:e]; sig = proc[:proc.index('    IS')].rstrip()
(H / 'PT_SPEC.sql').write_text('CREATE OR REPLACE PACKAGE SCM_MGR.PKG_SSP0015_PT AS\n' + sig + ';\nEND PKG_SSP0015_PT;', encoding='utf-8')
(H / 'PT_BODY.sql').write_text('CREATE OR REPLACE PACKAGE BODY SCM_MGR.PKG_SSP0015_PT AS\n' + proc + '\nEND PKG_SSP0015_PT;', encoding='utf-8')
print('replaced', n)
