exec(open('test.py',encoding='utf-8').read().split("run('1 ASIS'")[0])
m = asis
m = m.replace("--                                     , TB_FX_USER SB\n", "", 1)
m = m.replace("                                                        AND DIVISION_ID = A.DIVISION_ID\n", "                    AND   DIVISION_ID   =   A.DIVISION_ID   -- cloud note\n", 1)
m = m.replace("                       AND V_REAL_FLAG = 'Y'\n                     GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD", "    AND V_REAL_FLAG = 'Y'\n\n -- extra\n\tGROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD", 1)
o = run('2 MUTATED', m.replace('\n','\r\n'), '')
import difflib
d = [x for x in difflib.unified_diff(tobe2.split('\n'), o.split('\n'), lineterm='', n=0) if x[:1] in '+-' and x[:3] not in ('---','+++')]
print(d); print('whitespace-only', ''.join(tobe2.split()) == ''.join(o.split()))
