"""endpoint_usage.csv 전후 대조 (개선안 20261128235138_SELF)
사용: python eu_cmp.py 전.csv 후.csv [출력.txt]
"""
import csv, sys, collections

WEB = ('21.WebService\\', '22.UIWebService\\')


def load(p):
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def key(r):
    return (r['file'], r['line'], r['site_kind'], r['kind'], r['candidate'], r['key'], r['status'], r['via'], r['commented'])


def web(r):
    return r['file'].startswith(WEB)


def summary(rows, tag, out):
    c = collections.Counter()
    for r in rows:
        if not web(r) or r['commented'] != '0':
            continue
        head = r['via'].split(' > ')[0]
        c[(r['status'], head)] += 1
    out.append(f'[{tag}] 21·22 웹서비스 status x via 첫 단계 (commented=0)')
    for (s, h), n in sorted(c.items()):
        out.append(f'  {s}\t{h}\t{n}')
    un = sum(1 for r in rows if r['status'] == 'UNRESOLVED' and r['commented'] == '0')
    undn = sum(1 for r in rows if web(r) and r['status'] == 'UNRESOLVED' and r['commented'] == '0' and r['via'].startswith('DataNoSql.'))
    un21 = sum(1 for r in rows if r['file'].startswith(WEB[0]) and r['status'] == 'UNRESOLVED' and r['commented'] == '0' and r['via'].startswith('DataNoSql.'))
    out.append(f'[{tag}] 전체 UNRESOLVED(commented=0) {un} · 웹서비스 UNRESOLVED via DataNoSql {undn} · 21 단독 {un21} · 행 {len(rows)}')


def main():
    a, b = load(sys.argv[1]), load(sys.argv[2])
    out = []
    summary(a, '전', out)
    summary(b, '후', out)
    ca, cb = collections.Counter(map(key, a)), collections.Counter(map(key, b))
    gone, new = ca - cb, cb - ca
    for tag, d in (('빠진 행', gone), ('생긴 행', new)):
        inside = sum(n for k, n in d.items() if k[0].startswith(WEB))
        outside = [(k, n) for k, n in d.items() if not k[0].startswith(WEB)]
        out.append(f'{tag}: 21·22 안 {inside} · 밖 {sum(n for _, n in outside)}')
        byf = collections.Counter()
        for k, n in outside:
            byf[(k[0], k[6])] += n
        for (fn, st), n in sorted(byf.items()):
            out.append(f'  밖 {tag} {fn}\t{st}\t{n}')
        for k, n in sorted(outside)[:400]:
            out.append(f'    {n}x {k[0]}:{k[1]} {k[3]} {k[6]} cand={k[4][:120]} via={k[7][:160]}')
    text = '\n'.join(out)
    if len(sys.argv) > 3:
        with open(sys.argv[3], 'w', encoding='utf-8') as f:
            f.write(text + '\n')
    print(text[:6000])


if __name__ == '__main__':
    main()
