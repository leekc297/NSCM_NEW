import re, os, sys
sys.stdout.reconfigure(encoding='utf-8')
s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tools', 'Docs', 'make_docs.py'), encoding='utf-8').read()
g = {'re': re}; exec(s[s.index('_LN_JUL = '):s.index('def val_text')], g)
bad = 0
for a, e in [('숨깁니다, 근거: 2921 / 2925 / 2930', '숨깁니다'), ('확인 필요, 근거: DB 컬럼 사용 표 7449/7458', '확인 필요, 근거: DB 컬럼 사용 표'),
             ('A, 근거: 2921 / 2925, flow.csv', 'A, 근거: flow.csv'), ('(숨김, 근거: 2921/2925) 다음', '(숨김) 다음'),
             ('근거: 4-2 GetChanges', '근거: 4-2 GetChanges'), ('A, 근거: 0건', 'A, 근거: 0건'), ('폭 100/120', '폭 100/120'),
             ('A, 근거: 100/200 비율', 'A, 근거: 100/200 비율'), ('A, 근거: 793/795, 사실. 793과 795 중', 'A, 근거: 793/795, 사실. 793과 795 중'), ('목표 100/200', '목표 100/200')]:
    r = g['drop_line_no'](a); ok = r == e; bad += not ok; print('PASS' if ok else 'FAIL', repr(a), '->', repr(r))
print('FAIL', bad); sys.exit(bad > 0)
