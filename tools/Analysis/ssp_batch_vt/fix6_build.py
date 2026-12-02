# -*- coding: utf-8 -*-
"""전환 차이 6종 패치. facts/fix6/before(착수 시 DB 원문) → after. 바꾸는 곳은 아래 목록만."""
import os, re
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'facts', 'fix6')
os.makedirs(os.path.join(D, 'after'), exist_ok=True)
HIST = ' * 2026.11.30   ZIONEX       %s\n'
CH = {}


def ch(n, hist, *pairs):
    CH[n] = (hist, pairs)


ch('PR_SSP_PLN_FP_SHIP_TARGET_WA', '호출한 쪽 트랜잭션 안이면 COMMIT, ROLLBACK 하지 않고 오류를 호출한 쪽으로 넘김',
   ("    V_FP_SEND_SEQ           VARCHAR2(100 CHAR) := '';\nBEGIN\n",
    "    V_FP_SEND_SEQ           VARCHAR2(100 CHAR) := '';\n    V_IN_TRAN               BOOLEAN := (DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL);   /* 호출한 쪽 트랜잭션 안에서 불렸는지 */\nBEGIN\n", 1),
   ("    DELETE FROM GT_SSPWA_FP_EXFACTORY;\n\n    COMMIT;\n",
    "    DELETE FROM GT_SSPWA_FP_EXFACTORY;\n\n    /* 옛 시스템은 COMMIT 없음. 잡이나 단독 실행일 때만 확정하고, 호출한 쪽 트랜잭션 안이면 그쪽이 확정함 */\n    IF NOT V_IN_TRAN THEN\n        COMMIT;\n    END IF;\n", 1),
   ("    WHEN OTHERS THEN\n        ROLLBACK;\n\n        PR_SSP_LOG_ERROR(V_PROGRAM_NAME, SUBSTR(SQLERRM, 1, 1000));\n",
    "    WHEN OTHERS THEN\n        PR_SSP_LOG_ERROR(V_PROGRAM_NAME, SUBSTR(SQLERRM, 1, 1000));   /* 자율 트랜잭션 */\n\n        /* 옛 시스템(XACT_ABORT ON)은 호출한 쪽 트랜잭션 전체가 실패함. 단독 실행은 되돌리고 정상 종료 */\n        IF V_IN_TRAN THEN\n            RAISE;\n        END IF;\n\n        ROLLBACK;\n", 1))

ch('PR_SSP_ANL_SHIP_PLAN_40', "당일 일 계획이 없으면 오류 처리(PLAN_ID 가 '/' 로 저장되지 않게 함)",
   ("        IF V_CNT = 0 THEN\n            INSERT INTO SCM_MST_PLAN_DETAIL (",
    "        /* 옛 시스템 PLAN_ID NOT NULL 오류와 같게 함. 컬럼 DEFAULT ON NULL '/' 때문에 INSERT 는 오류가 나지 않음 */\n        IF V_PLAN_ID IS NULL THEN\n            RAISE_APPLICATION_ERROR(-20001, 'SCM_MST_PLAN_DETAIL.PLAN_ID IS NULL. SCM_MST_PLAN DAILY ' || V_DIVISION_ID || ' ' || V_PLAN_START_YYYYMMDD);\n        END IF;\n\n        IF V_CNT = 0 THEN\n            INSERT INTO SCM_MST_PLAN_DETAIL (", 1))

ch('PR_SSP_ANL_SHIP_PLAN_CUTOFF', "BOD 가 없는 행이 있으면 오류 처리(BOD_ID 가 '/' 로 저장되지 않게 함)", ('@@CUTOFF@@', '', 0))

ch('PR_SSP_MAIL_SEND_BOD_REGISTRATION', '수신자 조회 열 정정(SCM_ADM_USER_M 의 USER_NM, USER_EML, USER_HPHN)',
   ("e.UserName as user_name", "e.USER_NM as user_name", 2), ("e.Email as email_addr", "e.USER_EML as email_addr", 2), ("e.CellPhoneNum as mobile_phone", "e.USER_HPHN as mobile_phone", 2))

ch('PR_SSP_ANL_SHIP_ERP_DOC_BATCH', 'V_ERP_DO_NO 길이를 SSP_ANL_SHIP_ERP_DO.DO_NO 에 맞춤(10 → 30)',
   ("V_ERP_DO_NO     VARCHAR2(10 CHAR) := NULL;", "V_ERP_DO_NO     VARCHAR2(30 CHAR) := NULL;", 1))

for n in ('PROD_PLAN', 'STOCK_RSLT_SUM', 'ASSY_RSLT_SUM', 'BOX_RSLT_SUM'):
    ch('PR_SSP_XIF_SCS_%s_R' % n, 'V_IF_SEQ 길이를 수신 테이블 IF_SEQ 에 맞춤(30 → 50)', (re.compile(r'(V_IF_SEQ\s+VARCHAR2\()30( CHAR\);)'), r'\g<1>50\2', 1))

ch('PR_SSP_ANL_ESS_SHIP_CONFIRM', '기준일은 8자까지만 씀(옛 시스템 변수 대입과 같게 함)',
   ("    SELECT MAX(X.ATTRIBUTE1)\n      INTO V_PLAN_START_YYYYMMDD\n", "    SELECT SUBSTR(MAX(X.ATTRIBUTE1), 1, 8)\n      INTO V_PLAN_START_YYYYMMDD\n", 1))


def build(n):
    b = open(os.path.join(D, 'before', n + '.sql'), encoding='utf8', newline='').read()
    crlf = '\r\n' in b
    s = b.replace('\r\n', '\n')
    hist, pairs = CH[n]
    for a, r, k in pairs:
        if a == '@@CUTOFF@@':
            m = list(re.finditer(r'        INSERT\n\s+INTO SSP_ANL_SHIP_PLAN_C\n', s))
            assert len(m) == 1, (n, len(m))
            i = m[0].start()
            add = ("        /* 옛 시스템 BOD_ID NOT NULL 오류와 같게 함. 컬럼 DEFAULT ON NULL '/' 때문에 INSERT 는 오류가 나지 않음 */\n"
                   "        FOR CUR_NOBOD IN (\n"
                   "            SELECT MIN(T.DIVISION_ID || ' ' || T.FROM_SITE || ' ' || T.TO_SITE || ' ' || T.ITEM_ID || ' ' || T.MEASURE || ' ' || T.YYYYMMDD) AS KEY_TEXT\n"
                   "                 , COUNT(*) AS CNT\n"
                   "              FROM GT_SSP_ANL_SHIP_PLAN_C T\n"
                   "                 , SCP_MST_FINAL_ITEM V\n"
                   "             WHERE V.ITEM_ID     = T.ITEM_ID\n"
                   "               AND V.DIVISION_ID = T.DIVISION_ID\n"
                   "               AND T.BOD_ID IS NULL\n"
                   "               AND T.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))\n"
                   "        ) LOOP\n"
                   "            IF CUR_NOBOD.CNT > 0 THEN\n"
                   "                RAISE_APPLICATION_ERROR(-20001, 'SSP_ANL_SHIP_PLAN_C.BOD_ID IS NULL. ' || CUR_NOBOD.CNT || ' ROWS, ' || CUR_NOBOD.KEY_TEXT);\n"
                   "            END IF;\n"
                   "        END LOOP;\n\n")
            s = s[:i] + add + s[i:]
            continue
        if hasattr(a, 'sub'):
            s, c = a.subn(r, s)
        else:
            c = s.count(a); s = s.replace(a, r)
        assert c == k, (n, c, str(a)[:60])
    # 이력 줄: 첫 머리말 주석 끝 앞
    i = s.index('*/')
    ls = s.rfind('\n', 0, i) + 1
    s = s[:ls] + HIST % hist + s[ls:]
    if crlf:
        s = s.replace('\n', '\r\n')
    open(os.path.join(D, 'after', n + '.sql'), 'w', encoding='utf8', newline='').write(s)
    return b, s


if __name__ == '__main__':
    import difflib
    for n in CH:
        b, s = build(n)
        d = [x for x in difflib.unified_diff(b.replace('\r', '').split('\n'), s.replace('\r', '').split('\n'), lineterm='', n=0) if x[:2] not in ('--', '++', '@@')]
        print('#####', n, 'CRLF' if '\r\n' in b else 'LF', len(d)); print('\n'.join(d))
