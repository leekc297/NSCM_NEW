import sys, glob, re, openpyxl
for p in glob.glob(sys.argv[1] + '/*TestCases4*.xlsx'):
    wb = openpyxl.load_workbook(p, read_only=True)
    tot = 0
    for ws in wb.worksheets:
        for r in ws.iter_rows():
            for c in r:
                if isinstance(c.value, str) and re.search(r'\.csv', c.value, re.I):
                    tot += 1
                    if len(sys.argv) > 2:
                        m = re.findall(r'[^\s,(]*\.csv', c.value, re.I)
                        print(ws.title, c.coordinate, m, '|', c.value[:160].replace('\n', ' / '))
    print('TOTAL', p.split('\\')[-1].split('/')[-1], tot)
