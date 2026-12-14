"""PR_SCP_ANL_PSI_PRODUCTION TOBE 생성 [E20261210-ONHANDGT]
재고 뷰 SCP_OPT_PLANT_ONHAND_V 를 같은 조건(사업부, 계획 시작일, 계획 유형, 차수)으로 6번 읽던 것(275, 287, 309, 320, 577, 601행)을
GT_PSIP_ONHAND 에 한 번 담고 그 표를 읽도록 바꿈. 각 문장의 WHERE, GROUP BY 는 그대로 둠.
사용: python 17_build_psi_tobe.py  → PR_SCP_ANL_PSI_PRODUCTION.TOBE.sql"""
import os
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, 'PR_SCP_ANL_PSI_PRODUCTION.ASIS.sql'), encoding='utf-8', newline='').read()
# 원문 일부 줄이 CRLF 임. 줄 비교는 끝 CR 을 빼고 함
assert '[E20261210-ONHANDGT]' not in src
L = src.split('\n')
def ln(i): return L[i-1].rstrip('\r')
assert [i for i, s in enumerate(L, 1) if 'SCP_OPT_PLANT_ONHAND_V' in s] == [275, 287, 309, 320, 577, 601]
assert ln(131) == '        DELETE FROM GT_PSIP_DIO3;' and ln(801) == '        DELETE FROM GT_PSIP_DIO3;'
assert ln(264).strip().startswith('/* ----') and '4. STOCK 입력' in ln(265)
for i in (275, 287, 309, 320):
    assert ln(i) == '          FROM SCP_OPT_PLANT_ONHAND_V A'
    L[i-1] = '          FROM GT_PSIP_ONHAND A  /* [E20261210-ONHANDGT] 원문 SCP_OPT_PLANT_ONHAND_V */'
for i in (577, 601):
    assert ln(i) == '          FROM SCP_OPT_PLANT_ONHAND_V'
    L[i-1] = '          FROM GT_PSIP_ONHAND  /* [E20261210-ONHANDGT] 원문 SCP_OPT_PLANT_ONHAND_V */'
fill = [
 '        /* [E20261210-ONHANDGT] 재고 뷰 SCP_OPT_PLANT_ONHAND_V 를 4.1, 4.2, 4.4, 4.5, 6.1, 6.4 에서 같은 조건으로 6번 읽던 것을',
 '           GT_PSIP_ONHAND 에 한 번 담음. 뒤 문장의 조건, 집계는 원문 그대로 이 표에 적용함 */',
 '        INSERT INTO GT_PSIP_ONHAND',
 '            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, SITE_ID, ITEM_ID, YYYYMMDD',
 '            , STOCK_TYPE, PSI_BOH_QTY, PSI_EOH_QTY, ORIGIN_DIVISION_ID, ELECTRODE_TYPE )',
 '        SELECT V.DIVISION_ID, V.PLAN_START_YYYYMMDD, V.PLAN_TYPE, V.SEQ, V.OPERATION_GROUP, V.SITE_ID, V.ITEM_ID, V.YYYYMMDD',
 '             , V.STOCK_TYPE, V.PSI_BOH_QTY, V.PSI_EOH_QTY, V.ORIGIN_DIVISION_ID, V.ELECTRODE_TYPE',
 '          FROM SCP_OPT_PLANT_ONHAND_V V',
 '         WHERE V.DIVISION_ID         = P_DIVISION_ID',
 '           AND V.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD',
 '           AND V.PLAN_TYPE           = P_PLAN_TYPE',
 '           AND V.SEQ                 = P_SEQ;',
 '',
]
L = L[:263] + fill + L[263:]          # 264행(4. STOCK 구분선) 앞
# 아래 줄 번호는 fill 13줄만큼 밀림
i131 = 131; i801 = 801 + len(fill)
assert L[i131-1].rstrip('\r') == '        DELETE FROM GT_PSIP_DIO3;' and L[i801-1].rstrip('\r') == '        DELETE FROM GT_PSIP_DIO3;'
L.insert(i801, '        DELETE FROM GT_PSIP_ONHAND;  /* [E20261210-ONHANDGT] */')
L.insert(i131, '        DELETE FROM GT_PSIP_ONHAND;  /* [E20261210-ONHANDGT] */')
out = '\n'.join(L)
assert out.count('SCP_OPT_PLANT_ONHAND_V V') == 1 and out.count('[E20261210-ONHANDGT]') == 9
open(os.path.join(D, 'PR_SCP_ANL_PSI_PRODUCTION.TOBE.sql'), 'w', encoding='utf-8', newline='').write(out)
print('lines', len(L))
