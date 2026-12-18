# -*- coding: utf-8 -*-
"""PR_SCP_ANL_TACT_TIME 개선본(TOBE) 생성. 원문 = src/PR_SCP_ANL_TACT_TIME.ASIS.sql (2026-12-17 12:52:43 ZIOUI1 조회, LAST_DDL 2026-12-05 16:26:55)
인자 test 면 시험 사본 2개(ZT_TACT_BASE = 원문, ZT_TACT_NEW = 개선본, 예외 표 = ZT_TACT_EXCEPT)도 src 에 씀"""
import pathlib, re, sys
H = pathlib.Path(__file__).resolve().parent
N = 'PR_SCP_ANL_TACT_TIME'
MK = '[E20261217-TACTDIF]'
COLS = ['DIVISION_ID','SCM_SITE_ID','OPERATION_ID','LINE_ID','ITEM_ID','YYYYMMDD','TACT_TIME','CREATED_BY','CREATION_DATE',
        'LAST_UPDATED_BY','LAST_UPDATE_DATE'] + [f'ATTRIBUTE{i}' for i in range(1, 11)]
KEY = COLS[:6]
CMP = [c for c in COLS if c not in KEY and c not in ('CREATION_DATE', 'LAST_UPDATE_DATE')]
I8 = ' ' * 8
on = ('\n' + I8 + '       AND ').join(f'X.{k} = G.{k}' for k in KEY)
upd = ('\n' + I8 + '           , ').join(f'X.{c} = G.{c}' for c in COLS if c not in KEY)
dif = ('\n' + I8 + '             + ').join(f'DECODE(X.{c}, G.{c}, 0, 1)' for c in CMP)
ins = ', '.join(COLS); val = ', '.join(f'G.{c}' for c in COLS)
SYNC = f"""        /* {MK} 이번 계산 결과(GT_ANL_TACT_TIME_NEW)를 SCP_ANL_TACT_TIME 에 반영. 없어진 행 삭제, 값이 바뀐 행 갱신, 새 행 입력. 값이 같은 행은 손대지 않음 */
        DELETE
          FROM SCP_ANL_TACT_TIME A
         WHERE A.DIVISION_ID  = V_DIVISION_ID
           AND A.YYYYMMDD    >= V_BUCKET_YYYYMM0 || '01'
           AND NOT EXISTS (SELECT 1
                             FROM GT_ANL_TACT_TIME_NEW G
                            WHERE G.DIVISION_ID  = A.DIVISION_ID
                              AND G.SCM_SITE_ID  = A.SCM_SITE_ID
                              AND G.OPERATION_ID = A.OPERATION_ID
                              AND G.LINE_ID      = A.LINE_ID
                              AND G.ITEM_ID      = A.ITEM_ID
                              AND G.YYYYMMDD     = A.YYYYMMDD);

        MERGE INTO SCP_ANL_TACT_TIME X
        USING GT_ANL_TACT_TIME_NEW G
           ON (    {on})
         WHEN MATCHED THEN
              UPDATE
                 SET {upd}
               WHERE {dif} > 0
         WHEN NOT MATCHED THEN
              INSERT ({ins})
              VALUES ({val});

"""
A = (H / 'src' / f'{N}.ASIS.sql').read_text(encoding='utf-8')
LOGHEAD = "        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */\n        V_LOG_MESSAGE := '########## log step ##########';\n"
R = [
 ("BEGIN\n    O_RETURN := 0;  /* 반환값 초기화 */\n",
  "BEGIN\n    /* [E20261217-DS2] 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비 */\n"
  "    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';\n    O_RETURN := 0;  /* 반환값 초기화 */\n"),
 ("        DELETE\n          FROM SCP_ANL_TACT_TIME\n         WHERE 1 = 1\n           AND YYYYMMDD    >= V_BUCKET_YYYYMM0 || '01'  /* --LEFT(CONVERT(VARCHAR,DATEADD(M,0,@v_bucket_yyyymmdd),112),6)+'01' */\n           AND DIVISION_ID  = V_DIVISION_ID;\n",
  f"        /* {MK} 당월 이후 행을 지우고 다시 넣던 것을 임시 표에 새로 만든 뒤 끝에서 바뀐 행만 반영함(삭제, 입력 370만 행의 색인 정리 시간 줄임) */\n"
  "        /* 원문 : DELETE FROM SCP_ANL_TACT_TIME WHERE YYYYMMDD >= V_BUCKET_YYYYMM0 || '01' AND DIVISION_ID = V_DIVISION_ID */\n"
  "        DELETE FROM GT_ANL_TACT_TIME_NEW;\n"),
]
for tag in ['/* 2.1 OUTSOURCING VENDOR */', '/* 2.2 ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */', '/* 2.3 당차월 사내 TACT TIME */', '/* 2.4 차차월이후  사내 TACT TIME = SCP TACT TIME */']:
    R.append((f"        {tag}\n        INSERT\n          INTO SCP_ANL_TACT_TIME\n",
              f"        {tag}\n        INSERT\n          INTO GT_ANL_TACT_TIME_NEW  /* {MK} */\n"))
# 3절 MERGE : 원문 문장 전체를 잘라 2개로
s3 = A.index("        MERGE INTO SCP_ANL_TACT_TIME X\n        USING (SELECT /*+ LEADING(Y A) USE_HASH(A) */")
e3 = A.index("                   , X.LAST_UPDATE_DATE = SYSDATE;\n", s3) + len("                   , X.LAST_UPDATE_DATE = SYSDATE;\n")
M = A[s3:e3]
assert A.count(M) == 1
COND = "                  AND (   A.YYYYMMDD        < V_BUCKET_YYYYMM0 || '01'\n                       OR A.LAST_UPDATED_BY <> 'EXCEPT')\n"
assert M.count(COND) == 1 and M.count("                 FROM SCP_ANL_TACT_TIME A\n") == 1 and M.count("        MERGE INTO SCP_ANL_TACT_TIME X\n") == 1
M1 = (M.replace("        MERGE INTO SCP_ANL_TACT_TIME X\n", "        MERGE INTO GT_ANL_TACT_TIME_NEW X\n")
       .replace("                 FROM SCP_ANL_TACT_TIME A\n", "                 FROM GT_ANL_TACT_TIME_NEW A\n"))
M2 = (M.replace(COND, "                  AND A.YYYYMMDD      < V_BUCKET_YYYYMM0 || '01'  /* 당월 이후 행은 위 임시 표에서 반영함 */\n")
       .replace("              UPDATE\n                 SET X.TACT_TIME        = S.TACT_TIME\n                   , X.LAST_UPDATED_BY  = 'EXCEPT'\n                   , X.LAST_UPDATE_DATE = SYSDATE;\n",
                "              UPDATE\n                 SET X.TACT_TIME        = S.TACT_TIME\n                   , X.LAST_UPDATED_BY  = 'EXCEPT'\n                   , X.LAST_UPDATE_DATE = SYSDATE\n"
                "               WHERE DECODE(X.TACT_TIME, S.TACT_TIME, 0, 1) = 1  /* 값이 같은 행은 갱신하지 않음 */\n                  OR X.LAST_UPDATED_BY <> 'EXCEPT';\n"))
assert M2 != M and M1 != M and M2.count('WHERE DECODE') == 1
# 3절 (12-17 14시 변경) : 클라우드 원문은 3절 조건 2줄(OR A.LAST_UPDATED_BY <> 'EXCEPT')이 없는 판이라 문장 전체 일치로는 못 찾음.
#   (a) 원문 MERGE 머리의 표 이름 2곳만 임시 표로 바꿈 → 각 환경 원문 조건 그대로 임시 표에 반영
#   (b) 원문 MERGE 끝 뒤에 3-2(당월 이전 행, 실제 표) 추가. 3-2 는 두 판에서 결과가 같은 문장(당월 이전 행은 두 판 모두 조건 없이 갱신)
HA = ("        MERGE INTO SCP_ANL_TACT_TIME X\n        USING (SELECT /*+ LEADING(Y A) USE_HASH(A) */\n"
      "                      A.ROWID          AS RID\n                    , MAX(Y.TACT_TIME) AS TACT_TIME\n                 FROM SCP_ANL_TACT_TIME A\n")
TA = "                   , X.LAST_UPDATED_BY  = 'EXCEPT'\n                   , X.LAST_UPDATE_DATE = SYSDATE;\n"
assert M.startswith(HA) and M.endswith(TA) and A.count(HA) == 1 and A.count(TA) == 1
R.append((HA, f"        /* {MK} 3-1. 이번 계산 행(당월 이후) : 원문 문장 그대로 임시 표에 반영 */\n"
              + HA.replace("MERGE INTO SCP_ANL_TACT_TIME X", "MERGE INTO GT_ANL_TACT_TIME_NEW X").replace("FROM SCP_ANL_TACT_TIME A", "FROM GT_ANL_TACT_TIME_NEW A")))
R.append((TA, TA + f"\n        /* {MK} 3-2. 당월 이전 행 : SCP_ANL_TACT_TIME 에 반영 */\n" + M2))
assert A.replace(HA, R[-2][1]).replace(TA, R[-1][1]).count(M1) == 1  # 사내 원문 기준 종전 TOBE 와 같은 문장
# 실제 표를 쓰는 문장 수(머리 INTO, UPDATE, FROM 뒤). 클라우드 원문에 다른 문장이 더 있으면 패치가 멈추도록 기대값으로 씀
RE_REAL = r'(INTO|UPDATE|FROM|JOIN|,)\s*SCP_ANL_TACT_TIME([^_A-Za-z0-9$#.]|$)'
R.append(("            UPDATE SCP_ANL_TACT_TIME T\n               SET T.ATTRIBUTE2 =",
          f"            UPDATE GT_ANL_TACT_TIME_NEW T  /* {MK} */\n               SET T.ATTRIBUTE2 ="))
R.append(("            UPDATE SCP_ANL_TACT_TIME\n               SET TACT_TIME = CASE WHEN ROUND(TO_NUMBER(ATTRIBUTE2), 10) = 0",
          f"            UPDATE GT_ANL_TACT_TIME_NEW  /* {MK} */\n               SET TACT_TIME = CASE WHEN ROUND(TO_NUMBER(ATTRIBUTE2), 10) = 0"))
AN = "        END IF;\n\n" + LOGHEAD + "        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00600 ';\n"
R.append((AN, "        END IF;\n\n" + SYNC + LOGHEAD + "        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00600 ';\n"))

def build(src):
    t = src
    for o, n in R:
        assert o == o.rstrip(' ') and n == n.rstrip(' '), '끝 공백 금지(패키지 A() 는 마지막 낱말 끝까지 바꿈)'
        assert t.count(o) == 1, (o[:80], t.count(o))
        t = t.replace(o, n)
    return t
if __name__ == '__main__':
    T = build(A)
    assert T.count('SCP_ANL_TACT_TIME X') == 2 and 'INTO SCP_ANL_TACT_TIME\n' not in T
    (H / 'src' / f'{N}.TOBE.sql').write_text(T, encoding='utf-8', newline='')
    print('TOBE', T.count('\n') + 1, len(T.replace('\r', '')), 'replace', len(R))
    if len(sys.argv) > 1 and sys.argv[1] == 'test':
        for nm, body in [('ZT_TACT_BASE', A), ('ZT_TACT_NEW', T)]:
            b = re.sub(r'SCP_MST_TACT_TIME_EXCEPT(?!_OSP)', 'ZT_TACT_EXCEPT', body)
            assert b.startswith('PROCEDURE PR_SCP_ANL_TACT_TIME\n')
            b = b.replace('PROCEDURE PR_SCP_ANL_TACT_TIME\n', f'PROCEDURE {nm}\n', 1)
            (H / 'src' / f'{nm}.sql').write_text(b, encoding='utf-8', newline='')
            print(nm, 'except refs', len(re.findall('ZT_TACT_EXCEPT', b)))
