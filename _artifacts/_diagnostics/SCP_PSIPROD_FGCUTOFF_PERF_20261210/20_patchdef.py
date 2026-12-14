"""두 프로시저 치환 정의(사내 적용, 클라우드 10_PATCH 가 같은 정의를 씀). 줄 끝 문자와 무관하게 한 줄 안의 문자열만 바꿈.
REPL[이름] = [(찾을 문자열, 바꿀 문자열, 기대 건수), ...]  순서대로 적용"""
M1 = '[E20261210-ONHANDGT]'
M2 = '[E20261210-FGCDEL]'
M3 = '[E20261210-DS2]'
DS2 = "\nBEGIN\n    /* " + M3 + " 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비(2026-08-06 상시 지시) */\n    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';"
FILL = ("/* " + M1 + " 재고 뷰 SCP_OPT_PLANT_ONHAND_V 를 4.1, 4.2, 4.4, 4.5, 6.1, 6.4 에서 같은 조건으로 6번 읽던 것을 GT_PSIP_ONHAND 에 한 번 담음. 뒤 문장의 조건, 집계는 원문 그대로 이 표에 적용함 */\n"
        "        INSERT INTO GT_PSIP_ONHAND\n"
        "            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, SITE_ID, ITEM_ID, YYYYMMDD\n"
        "            , STOCK_TYPE, PSI_BOH_QTY, PSI_EOH_QTY, ORIGIN_DIVISION_ID, ELECTRODE_TYPE )\n"
        "        SELECT V.DIVISION_ID, V.PLAN_START_YYYYMMDD, V.PLAN_TYPE, V.SEQ, V.OPERATION_GROUP, V.SITE_ID, V.ITEM_ID, V.YYYYMMDD\n"
        "             , V.STOCK_TYPE, V.PSI_BOH_QTY, V.PSI_EOH_QTY, V.ORIGIN_DIVISION_ID, V.ELECTRODE_TYPE\n"
        "          FROM SCP_OPT_PLANT_ONHAND_V V\n"
        "         WHERE V.DIVISION_ID         = P_DIVISION_ID\n"
        "           AND V.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD\n"
        "           AND V.PLAN_TYPE           = P_PLAN_TYPE\n"
        "           AND V.SEQ                 = P_SEQ;\n"
        "\n"
        "        ")
REPL = {
 'PR_SCP_ANL_PSI_PRODUCTION': [
   ('\nBEGIN', DS2, 1),
   ('FROM SCP_OPT_PLANT_ONHAND_V A', 'FROM GT_PSIP_ONHAND A  /* ' + M1 + ' 원문 SCP_OPT_PLANT_ONHAND_V */', 4),
   ('FROM SCP_OPT_PLANT_ONHAND_V', 'FROM GT_PSIP_ONHAND  /* ' + M1 + ' 원문 SCP_OPT_PLANT_ONHAND_V */', 2),
   ('DELETE FROM GT_PSIP_DIO3;', 'DELETE FROM GT_PSIP_DIO3;  DELETE FROM GT_PSIP_ONHAND;  /* ' + M1 + ' */', 2),
   ("/* 4. STOCK 입력 - PSI_TYPE = 'I'  (5종 UNION ALL) */", FILL + "/* 4. STOCK 입력 - PSI_TYPE = 'I'  (5종 UNION ALL) */", 1),
 ],
 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF': [
   ('\nBEGIN', DS2, 1),
   ('AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;',
    "AND VERSION_NO = 'SP_W_' || V_PLAN_START_YYYYMMDD  /* " + M2 + " 아래 INSERT 가 넣는 VERSION_NO 조건을 더해 PK(DIVISION_ID, VERSION_NO, ...) 범위 읽기로 바꿈 */  AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;", 1),
 ],
}
MARK = {'PR_SCP_ANL_PSI_PRODUCTION': M1, 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF': M2}

def apply(name, src):
    assert MARK[name] not in src
    for old, new, n in REPL[name]:
        k = src.count(old)
        assert k == n, (name, old, k, n)
        src = src.replace(old, new)
    return src

if __name__ == '__main__':
    import os
    D = os.path.dirname(os.path.abspath(__file__))
    for name in REPL:
        a = open(os.path.join(D, name + '.ASIS.sql'), encoding='utf-8', newline='').read()
        t = apply(name, a)
        open(os.path.join(D, name + '.TOBE.sql'), 'w', encoding='utf-8', newline='').write(t)
        print(name, 'TOBE', t.count(MARK[name]), 'marks')
