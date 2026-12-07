"""사용: python 05_compare.py <라벨A> <라벨B>  두 측정의 SCP_XLS_PSI_GLOBAL(81) 결과 행(<라벨>_rows.tsv) 양방향 차이"""
import sys, os, collections, hashlib
D = os.path.dirname(os.path.abspath(__file__))
a, b = sys.argv[1], sys.argv[2]
ra = open(os.path.join(D, a + '_rows.tsv'), encoding='utf-8').read().split('\n')
rb = open(os.path.join(D, b + '_rows.tsv'), encoding='utf-8').read().split('\n')
ca, cb = collections.Counter(ra), collections.Counter(rb)
only_a = ca - cb
only_b = cb - ca
out = ['%s rows=%d md5=%s' % (a, len(ra), hashlib.md5('\n'.join(ra).encode()).hexdigest()),
       '%s rows=%d md5=%s' % (b, len(rb), hashlib.md5('\n'.join(rb).encode()).hexdigest()),
       '%s - %s = %d' % (a, b, sum(only_a.values())),
       '%s - %s = %d' % (b, a, sum(only_b.values()))]
for k in list(only_a)[:5]:
    out.append('only %s: %s' % (a, k[:300]))
for k in list(only_b)[:5]:
    out.append('only %s: %s' % (b, k[:300]))
txt = '\n'.join(out)
print(txt)
open(os.path.join(D, '05_compare_%s_%s.log' % (a, b)), 'w', encoding='utf-8').write(txt + '\n')
