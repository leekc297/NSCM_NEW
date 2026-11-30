"""20261128171002_SELF 검증용 집계: endpoint_usage.csv 의 21·22 웹서비스 행 상태·via 집계와 두 파일 행 차이."""
import csv, sys, collections, json

def load(p):
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

def ws(r):
    f = r['file'].lower()
    return f.startswith('21.webservice\\') or f.startswith('22.uiwebservice\\')

def via_head(v):
    return (v.split(' > ')[0] if v else '')

def agg(rows):
    st = collections.Counter(r['status'] for r in rows if ws(r) and r['commented'] == '0')
    vh = collections.Counter((r['status'], via_head(r['via'])) for r in rows if ws(r) and r['commented'] == '0')
    return st, vh

def main():
    a = load(sys.argv[1])
    st, vh = agg(a)
    print('FILE', sys.argv[1], 'rows', len(a))
    print('WS status', dict(st))
    for (s, v), n in sorted(vh.items(), key=lambda x: -x[1])[:30]:
        print('  ', s, '|', v, '|', n)
    if len(sys.argv) > 2:
        b = load(sys.argv[2])
        st2, vh2 = agg(b)
        print('FILE2', sys.argv[2], 'rows', len(b))
        print('WS status', dict(st2))
        for (s, v), n in sorted(vh2.items(), key=lambda x: -x[1])[:30]:
            print('  ', s, '|', v, '|', n)
        k = lambda r: (r['file'], r['line'], r['site_kind'], r['kind'], r['candidate'], r['key'], r['status'], r['via'], r['commented'])
        ca = collections.Counter(k(r) for r in a)
        cb = collections.Counter(k(r) for r in b)
        only_a = ca - cb
        only_b = cb - ca
        out_a = [x for x in only_a.elements() if not x[0].lower().startswith(('21.webservice\\', '22.uiwebservice\\'))]
        out_b = [x for x in only_b.elements() if not x[0].lower().startswith(('21.webservice\\', '22.uiwebservice\\'))]
        print('diff only_before', sum(only_a.values()), 'only_after', sum(only_b.values()))
        print('diff outside 21/22 before', len(out_a), 'after', len(out_b))
        for x in out_a[:15]:
            print('  -', x)
        for x in out_b[:15]:
            print('  +', x)

if __name__ == '__main__':
    main()
