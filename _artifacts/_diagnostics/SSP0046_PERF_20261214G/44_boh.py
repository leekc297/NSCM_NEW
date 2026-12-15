import sys; sys.argv=['x',sys.argv[1]]
s=open('43_mkt.py',encoding='utf-8').read().split("for div in('81','82'):\n    R=cmp")[0]; exec(s)
for sheet in('Cell Biz','Pack Biz'):
    for div in('81','82','40'):
        for fr,to in(('20261120','20270114'),('20261112','20270106')): cmp(f'{sheet} {div} {fr}',args(sheet,div,fr=fr,to=to))
cmp('Cell 81 1년',args('Cell Biz','81',fr='20261120',to='20271119')); cmp('Cell 82 1개월',args('Cell Biz','82',fr='20261120',to='20261220')); cmp('Cell 81 1일',args('Cell Biz','81',fr='20261120',to='20261120'))
c.rollback(); print('다름',bad)
