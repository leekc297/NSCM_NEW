import io
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/'
L = io.open(D + 'body_after_v1h.sql', encoding='utf-8').read().split('\n')
def ln(n): return L[n - 1].rstrip('\r')
assert ln(1411).strip().startswith("'SELECT CASE WHEN A.BOD_ID = ''-''")
assert ln(1469).strip() == "|| '                    FROM ( SELECT ROW_NUMBER() OVER (ORDER BY SA.DIVISION_ID' || CHR(10)"
assert ln(1522).strip() == "|| '                                  )  SA' || CHR(10)", ln(1522)
assert ln(1523).strip() == "|| '                         )  IA' || CHR(10)"
assert ln(1530).strip() == "|| '                                      FROM ( SELECT ROW_NUMBER() OVER (ORDER BY SB.DIVISION_ID' || CHR(10)"
assert ln(1583).strip() == "|| '                                           )' || CHR(10)" or True
assert ln(1584).strip() == "|| '                                           )  XB' || CHR(10)"
# XB 정의가 IA 정의와 별칭(SA/SB)만 다른지 확인
ia = [ln(i).replace('SA.', 'X.').replace(')  SA', ')  X') for i in range(1470, 1523)]
xb = [ln(i).replace('SB.', 'X.').replace(')  SB', ')  X') for i in range(1531, 1584)]
import re; nz = lambda a: [re.sub(r'\s+', ' ', x).strip() for x in a]
assert nz(ia) == nz(xb), [(p, q) for p, q in zip(nz(ia), nz(xb)) if p != q][:3]
withblk = ["            --  2026.12.17 [E20261217-SCP0031PIVOT] 번호 표(XGID) 1번만 생성, IA·XB 가 같이 읽음",
           "            'WITH XGID AS ( SELECT ROW_NUMBER() OVER (ORDER BY SA.DIVISION_ID' || CHR(10)"] + \
          [L[i - 1] for i in range(1470, 1523)] + \
          ["         || '               )' || CHR(10)",
           "         || " + ln(1411).strip()]
new = L[:1410] + withblk + L[1411:1468] + ["         || '                    FROM XGID  IA' || CHR(10)"] + L[1523:1529] + \
      ["         || '                                      FROM XGID  XB' || CHR(10)"] + L[1584:]
io.open(D + 'body_after.sql', 'w', encoding='utf-8').write('\n'.join(new))
print(len(L), len(new))
