import csv
import os
import sys

S = sys.argv[1]
for sid in ('DMF0045', 'SSP0046', 'DMF0003'):
    for fn in ('edit_expect_sheets.csv', 'edit_expect.csv'):
        a = os.path.join(S, sid, fn)
        b = os.path.join('Doc/asisfacts/screens', sid, fn)
        if not (os.path.exists(a) and os.path.exists(b)):
            print('missing', a, os.path.exists(a))
            continue
        A = {(r.get('sheet', ''), r['column']): r for r in csv.DictReader(open(a, encoding='utf-8-sig'))}
        B = {(r.get('sheet', ''), r['column']): r for r in csv.DictReader(open(b, encoding='utf-8-sig'))}
        ch = [k for k in B if k in A and (A[k]['new_row'], A[k]['existing_row'], A[k].get('new_row_cond')) != (B[k]['new_row'], B[k]['existing_row'], B[k].get('new_row_cond'))]
        print(sid, fn, len(ch))
        for k in ch:
            print('  ', k, A[k]['new_row'], A[k].get('new_row_cond', '')[:40], '->', B[k]['new_row'], B[k].get('new_row_cond', '')[:40], '|', B[k]['ref'][:100])
