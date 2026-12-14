"""FG_CUTOFF 사내 시험 사본 + TOBE 생성.
COPY_FG_<접미>.sql : 이름 PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF_<접미>, 계획 시작일 인자 P_TEST_START 로 고정, COMMIT 제거, 로그 이름 _PERF1210
TOBE(접미 T) : 삭제 조건에 VERSION_NO = 'SP_W_' || V_PLAN_START_YYYYMMDD 를 더함 [E20261210-FGCDEL]
사용: python 11_build_fg.py <B|T> [본판]   (본판 = 본 프로시저 이름 그대로, 시험 인자 없이 TOBE 원문 파일만 만듦)"""
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
kind = sys.argv[1]; real = 'real' in sys.argv[2:] or '본판' in sys.argv[2:]
src = open(os.path.join(D, 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF.ASIS.sql'), encoding='utf-8', newline='').read()
OLD_DEL = """      DELETE
        FROM SCP_ANL_SHIPMENT_PLAN_FG_C
       WHERE DIVISION_ID         = NVL(V_DIVISION_ID, DIVISION_ID)  /* 20220208  PJ20216891  사업부별 수행 */
         AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;"""
NEW_DEL = """      DELETE
        FROM SCP_ANL_SHIPMENT_PLAN_FG_C
       WHERE DIVISION_ID         = NVL(V_DIVISION_ID, DIVISION_ID)  /* 20220208  PJ20216891  사업부별 수행 */
         AND VERSION_NO          = 'SP_W_' || V_PLAN_START_YYYYMMDD  /* [E20261210-FGCDEL] 아래 INSERT 가 넣는 VERSION_NO. PK(DIVISION_ID, VERSION_NO, ...) 범위 읽기로 바꿔 1억 3천만 행 전체 읽기를 없앰 */
         AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;"""
s = src.replace('\r\n', '\n')
assert s.count(OLD_DEL) == 1, 'delete block not unique'
assert '[E20261210-FGCDEL]' not in s
if kind == 'T':
    s = s.replace(OLD_DEL, NEW_DEL)
if real:
    open(os.path.join(D, 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF.TOBE.sql'), 'w', encoding='utf-8', newline='').write(s)
    print('TOBE written'); sys.exit()
name = 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF_' + kind + '1210'
s = s.replace('PROCEDURE PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF\n( P_DIVISION_ID   IN VARCHAR2 DEFAULT NULL\n)',
              'PROCEDURE %s\n( P_DIVISION_ID   IN VARCHAR2 DEFAULT NULL\n, P_TEST_START    IN VARCHAR2\n)' % name, 1)
assert name in s
s = s.replace("V_PROGRAM_NAME         VARCHAR2(150 CHAR) := 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF';", "V_PROGRAM_NAME         VARCHAR2(150 CHAR) := 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF_PERF1210';", 1)
old = "  V_PLAN_START_YYYYMMDD := TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD');  /* 금주 월요일 */"
assert s.count(old) == 1
s = s.replace(old, "  V_PLAN_START_YYYYMMDD := P_TEST_START;  /* 시험 사본: 계획 시작일 고정 */")
assert s.count('    COMMIT;\n') == 1
s = s.replace('    COMMIT;\n', '    NULL;  /* 시험 사본: COMMIT 제거 */\n')
open(os.path.join(D, 'COPY_FG_%s.sql' % kind), 'w', encoding='utf-8', newline='').write(s)
print(name)
