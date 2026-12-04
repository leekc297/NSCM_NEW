# -*- coding: utf-8 -*-
"""make_rows_draft.py : BASE-TPL 행 단위 자리표시 초안 생성, 합치기 대조 (VM 멀티 프로젝트 P3, 개선안 20261202204500_SELF, 2026-12-02)

대상 = 계층 파일 Doc/vm_multi_project/p3/layers/<이름>/rows_BASE-TPL.json 5개의 행 108개
  tobe_rule_registry 59, user_rules 25, quick 13, user_checks 6, steps 5
  (2026-12-03 VMO 20261203152630_SELF: NSCM 값 없는 quick 12행 Q050~Q095 BASE-TPL → BASE, quick 25 → 13)
계층 파일(개선안 20261202204457_SELF_2, 20261202204458_SELF 결과)은 읽기만 함. 원문 행 그대로 둠.
결과 = 이 폴더의 <이름>.json 5개. 행마다 key, ord, item_id, 자리표시 판(tpl), 쓰는 변수(names), 상태.
자리표시 규칙 = ../make_tpl_draft.py make_tpl 그대로(긴 값부터, 앞뒤 경계, 화면 ID 규칙, '{{' → '{{lb}}').
이름 = Doc/vm_multi_project/p3/placeholders.csv '쓰는 행' 에 '<원문 파일>#<item_id>' 가 있는 이름만.
item_id = 분류표 Doc/vm_multi_project/p0/asset_class.csv 의 item_id
  tobe_rule_registry, steps = 행 키 그대로 / user_rules = 'UR-' + 키 / user_checks = 'UC-' + 키
  quick = 원문 순서 번호 Q001~ (quick 4계층 행을 ord 순으로 센 번호). 분류표 title 이 행 text 에 있는지 대조함

사용
  python -u make_rows_draft.py            초안 생성 + 대조
  python -u make_rows_draft.py --verify   생성하지 않고 대조만
대조 = 행마다 vibe_merge.render_text(tpl, nscm_values.json) 결과 = 계층 파일 행 text 글자 일치, 행 수 108
"""
import csv
import glob
import hashlib
import json
import os
import sys
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
DRAFT = os.path.dirname(HERE)
P3 = os.path.dirname(DRAFT)
REPO = os.path.abspath(os.path.join(P3, '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'tools', 'Harness'))
sys.path.insert(0, DRAFT)
import vibe_merge as vm  # noqa: E402
import make_tpl_draft as mtd  # noqa: E402

PROPOSAL = '20261202204500_SELF'
STATUS = '사용자 확인 대기'
LAYERS = ['tobe_rule_registry', 'user_rules', 'quick', 'user_checks', 'steps']
EXPECT = {'tobe_rule_registry': 59, 'user_rules': 25, 'quick': 13, 'user_checks': 6, 'steps': 5}
MANIFEST = os.path.join(HERE, 'manifest_rows.json')


def sha(s):
    return hashlib.sha256(s.encode('utf-8')).hexdigest()


def load_json(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def rel(p):
    return os.path.relpath(p, REPO).replace('\\', '/')


def load_dict():
    with open(os.path.join(P3, 'placeholders.csv'), encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    names = {}
    per_row = {}
    for r in rows:
        names[r['변수']] = r['NSCM 값']
        for u in r['쓰는 행'].split('; '):
            u = u.strip()
            if '#' in u:
                per_row.setdefault(u, set()).add(r['변수'])
    return names, per_row


def asset_titles():
    out = {}
    with open(os.path.join(REPO, 'Doc', 'vm_multi_project', 'p0', 'asset_class.csv'), encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            out[(r['file'], r['item_id'])] = (r['title'], r['class'])
    return out


def quick_ids():
    """quick 4계층 행을 ord 순으로 세어 key → Q001~"""
    allrows = []
    for p in sorted(glob.glob(os.path.join(P3, 'layers', 'quick', 'rows_*.json'))):
        allrows.extend(load_json(p)['rows'])
    allrows.sort(key=lambda r: r['ord'])
    return {r['key']: 'Q%03d' % (i + 1) for i, r in enumerate(allrows)}


def item_id(name, key, qmap):
    if name == 'user_rules':
        return 'UR-' + key
    if name == 'user_checks':
        return 'UC-' + key
    if name == 'quick':
        return qmap[key]
    return key


def layer_path(name):
    return os.path.join(P3, 'layers', name, 'rows_BASE-TPL.json')


def generate():
    names, per_row = load_dict()
    titles = asset_titles()
    qmap = quick_ids()
    files = []
    for name in LAYERS:
        src = load_json(layer_path(name))
        fp = src['file']
        out_rows = []
        for r in src['rows']:
            iid = item_id(name, r['key'], qmap)
            t = titles.get((fp, iid))
            use = sorted(per_row.get('%s#%s' % (fp, iid), set()))
            tpl, hits = mtd.make_tpl(r['text'], use, names)
            out_rows.append({
                'key': r['key'], 'ord': r['ord'], 'item_id': iid,
                'asset_class': t[1] if t else None,
                'title': t[0] if t else None,
                'status': STATUS,
                'names': sorted(hits),
                'replaced': {n: hits[n][0] for n in sorted(hits)},
                'unused_names': sorted(n for n in use if n not in hits),
                'src_sha256': sha(r['text']),
                'tpl': tpl,
            })
        doc = {
            'file': fp, 'layer': 'BASE-TPL', 'mode': 'rows', 'proposal': PROPOSAL, 'status': STATUS,
            'source_layer_file': rel(layer_path(name)),
            'values': 'Doc/vm_multi_project/p3/nscm_values.json',
            'rows': out_rows,
        }
        out = os.path.join(HERE, name + '.json')
        with open(out, 'wb') as f:  # 바이트 쓰기. 행 text 안 줄바꿈(CRLF) 그대로
            f.write(json.dumps(doc, ensure_ascii=False, indent=1).encode('utf-8') + b'\n')
        files.append({
            'name': name, 'file': fp, 'path': rel(out), 'rows': len(out_rows),
            'rows_with_names': sum(1 for x in out_rows if x['names']),
            'rows_without_names': [x['key'] for x in out_rows if not x['names']],
            'placeholders': sum(sum(x['replaced'].values()) for x in out_rows),
            'source_layer_sha256': hashlib.sha256(open(layer_path(name), 'rb').read()).hexdigest(),
        })
    man = {
        'format': 'Doc/vm_multi_project/p3/inherit_format.md 2.3절, 3절, 5절',
        'created': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'proposal': PROPOSAL, 'status': STATUS,
        'values': 'Doc/vm_multi_project/p3/nscm_values.json',
        'note': '초안. 계층 파일 rows_BASE-TPL.json 5개는 원문 행 그대로 둠. 확정판 이동은 사람 결정(질문 목록 행별 분류 확인) 뒤',
        'files': files,
    }
    with open(MANIFEST, 'wb') as f:
        f.write(json.dumps(man, ensure_ascii=False, indent=1).encode('utf-8') + b'\n')
    return man


def verify():
    values = load_json(os.path.join(P3, 'nscm_values.json'))
    names, per_row = load_dict()
    titles = asset_titles()
    man = load_json(MANIFEST)
    total = ok = 0
    bad = []
    for e in man['files']:
        name = e['name']
        src = load_json(layer_path(name))
        cur = hashlib.sha256(open(layer_path(name), 'rb').read()).hexdigest()
        if cur != e['source_layer_sha256']:
            bad.append((name, '계층 파일 해시 바뀜'))
        orig = {r['key']: r for r in src['rows']}
        draft = load_json(os.path.join(REPO, e['path']))
        if len(draft['rows']) != EXPECT[name] or len(src['rows']) != EXPECT[name]:
            bad.append((name, '행 수 초안 %d 원문 %d 기대 %d' % (len(draft['rows']), len(src['rows']), EXPECT[name])))
        for d in draft['rows']:
            total += 1
            o = orig.get(d['key'])
            if o is None:
                bad.append((name, '%s 원문 행 없음' % d['key']))
                continue
            if o['ord'] != d['ord']:
                bad.append((name, '%s ord 다름' % d['key']))
            if d['status'] != STATUS:
                bad.append((name, '%s 상태 %s' % (d['key'], d['status'])))
            if (src['file'], d['item_id']) not in titles or titles[(src['file'], d['item_id'])][1] != 'BASE-TPL':
                bad.append((name, '%s item_id %s 분류표 BASE-TPL 아님' % (d['key'], d['item_id'])))
            if name == 'quick' and d['title'] and d['title'] not in o['text']:
                bad.append((name, '%s item_id %s title 이 행에 없음' % (d['key'], d['item_id'])))
            try:
                got = vm.render_text(d['tpl'], values, {'names': list(names) + ['lb'], 'where': '%s#%s' % (name, d['key'])})
            except Exception as ex:  # 합치기 오류 코드 그대로 보고
                bad.append((name, '%s render 오류 %s' % (d['key'], ex)))
                continue
            found = set(n[2:-2] for n in __import__('re').findall(r'\{\{[^{}]+\}\}', d['tpl']))
            if found != set(d['names']):
                bad.append((name, '%s 변수 목록과 판 안 이름 다름' % d['key']))
            if got == o['text']:
                ok += 1
            else:
                bad.append((name, '%s 합친 결과 다름' % d['key']))
    print('행 수 %d (기대 %d)' % (total, sum(EXPECT.values())))
    for e in man['files']:
        print('%s 행 %d, 변수 있는 행 %d, 자리표시 %d, 변수 0개 행 %d' % (e['name'], e['rows'], e['rows_with_names'], e['placeholders'], len(e['rows_without_names'])))
    print('합친 결과 = 원문 행 글자 일치 %d/%d' % (ok, total))
    for n, why in bad:
        print('FAIL %s %s' % (n, why))
    good = not bad and total == sum(EXPECT.values()) and ok == total
    print('RESULT %s' % ('PASS' if good else 'FAIL'))
    return good


if __name__ == '__main__':
    if '--verify' not in sys.argv:
        m = generate()
        print('생성 %d개 파일 %s' % (len(m['files']), m['created']))
    sys.exit(0 if verify() else 1)
