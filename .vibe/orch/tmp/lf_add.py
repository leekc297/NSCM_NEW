import csv,io,re
p='tools/Harness/rules/lockfacts_scan_ignore.csv'
b=open(p,'rb').read()
print('ends_nl', b.endswith(b'\n'), 'crlf', b'\r\n' in b)
row=['DMF0044','EditButton:(?:337|359)',r'^LOOP~ siMain\.LockRange\(iRow, (?:iStartCol, iRow, iCurCol - 1|iCurCol, iRow, siMain\.GetMaxColumnIndex\(\)), true\)$',
'이번 달 칸 iCurCol = 제목 SP DM.DMF0044_GET_SPREAD_TITLE 결과 M_ 칸 순서에서 오늘 yyyyMM 칸, 사업계획(REPORT_BP_M)이면 시작 칸(DMF0044_Sales_Reports.cs:225, 287~315, 337, 359) · 칸 순서로 평가할 재료 없음',
'2026-12-09 07:16','VMO 원문 확인']
s=io.StringIO(); csv.writer(s,lineterminator='\r\n' if b'\r\n' in b else '\n').writerow(row)
for r in row[:3]: re.compile(r)
add=s.getvalue().encode('utf-8')
if b'DMF0044,EditButton:(?:337|359)' in b: print('already'); raise SystemExit
open(p,'ab').write((b'' if b.endswith(b'\n') else (b'\r\n' if b'\r\n' in b else b'\n'))+add)
print(s.getvalue())
