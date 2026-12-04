import openpyxl, glob
p = glob.glob('_artifacts/_tmp/tc_csv_after2/*TestCases4*.xlsx')[0]
q = glob.glob('_artifacts/_tmp/tc_csv_before/*TestCases4*.xlsx')[0]
wb = openpyxl.load_workbook(p); wq = openpyxl.load_workbook(q)
for sh, c in [('0.개요', 'B39'), ('0.개요', 'B41'), ('테스트', 'AQ31'), ('테스트', 'AQ94'), ('테스트', 'AQ216'), ('테스트', 'AQ267'), ('테스트', 'W317'), ('테스트', 'AQ633'), ('테스트', 'V623')]:
    print(sh, c, '|', str(wb[sh][c].value)[:230].replace('\n', ' / '))
for n in wb.sheetnames:
    print('ROWS', n, wq[n].max_row, '->', wb[n].max_row)
