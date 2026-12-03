# -*- coding: utf-8 -*-
"""P3 항목 14: AS-IS 의존 Y 인 BASE, BASE-TPL 문서 자산의 요구 원장 판 초안 생성 (개선안 20261202204501_SELF).

입력  Doc/vm_multi_project/p0/asset_class.csv, Doc/vm_multi_project/p3/spec_code_deferred.csv, 원본 26개 파일(읽기만)
출력  Doc/vm_multi_project/p3/spec_draft/<원본 경로>.spec.md   행마다 바꾼 문장(판)
      Doc/vm_multi_project/p3/spec_draft/line_map.csv          원문 줄과 바뀐 문장 대응표
      Doc/vm_multi_project/p3/spec_draft_index.csv              105행 색인(상태 = 초안)
기준  플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.8.1(요구 원장 파일 8종), 3.8.2(단계 차이), 3.8.3(원문 칸 이름)
사용  python Doc/vm_multi_project/p3/spec_draft/_build_spec_draft.py
"""
import csv, hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'Docs'))
import doc_style  # noqa: E402

P0 = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p0', 'asset_class.csv')
P3 = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p3')
OUT = os.path.join(P3, 'spec_draft')
DEP = re.compile(r'(?i)as-?is|asis|GSCM|대조표|C#\s*파서|런처|실구동|차등 검증')
NA = [  # 3.8.2 단계 2(AS-IS 실측 대상 아님), 단계 6(차등 검증, AS-IS 실측 행 없음), 3.8.3(AS-IS DB 조회 메뉴 숨김)
    (re.compile(r'(?i)AS-IS\s*(실측|실구동|live)|asisLive|asis_live|ASISLIVE|런처|launcher'), '신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)'),
    (re.compile(r'차등 검증'), '신규 프로젝트 대상 아님. 단계 6 차등 검증 행 없음(플랜 3.8.2)'),
    (re.compile(r'(?i)\.env\.asis|AS-IS\s*DB'), '신규 프로젝트 대상 아님. AS-IS DB 조회 메뉴 숨김(플랜 3.8.3)'),
]
TERMS = [  # (원문 표현, 요구 원장 판 표현) 앞에서부터 적용
    (r'AS-IS 원문', '요구 원천(문서, 위치)'),
    (r'(?i)C#\s*파서', '요구 원장 생성기'),
    (r'(?i)AS-IS\s*(파싱|파서|분석)', '요구 원장 생성'),
    (r'(?i)AS-IS\s*화면\s*(색인|목록)', '요구 원장 screens.csv'),
    (r'(?i)AS-IS\s*소스', '요구 원천 문서'),
    (r'(?i)AS-IS\s*SP', '요구 원장 actions.csv 의 SP'),
    (r'(?i)AS-IS\s*MESSAGE_ID', '요구 원장 validations.csv 메시지 ID'),
    (r'(?i)AS-IS\s*(↔|<->|vs\.?|대|와|,)\s*TO-BE', '요구 원장 ↔ TO-BE'),
    (r'(?i)from AS-IS', 'from 요구 원장'),
    (r'대조표', '요구 원장'),
]
GENERIC = (re.compile(r'(?i)\bAS-IS\b|As-Is'), '요구 원장')
UNRESOLVED = re.compile(r'(?i)as-?is|asis|GSCM|Roslyn|ScriptDom|MSSQL|C#|\.cs\b|\bparser\b')
EN_GENERIC = (re.compile(r'(?i)\bAS-IS\b'), 'spec ledger')
MOD_RX = [rx for kind, rx, _ in doc_style.rules() if kind == '수식어']
# 자동 정리로 남는 문장 규칙 위반은 아래 표로 고친다(원문 → 판). 생성 뒤 검사에서 나온 것만 넣는다.
FIX = [
    (r'(에|에게) (대한|관한)', ' '), (r'에 (의해서?|의하여|의한)', '이'), (r'(으로|로) (인해서?|인하여|인한)', ' 때문에'),
    (r'(에|에게) (대해서?|대하여|관해서?|관하여)(?![가-힣])', ' '),
    (r'[을를] (통해서?|통하여|통한)', '로'), (r'(에|함에|데) 있어서?', '에서'), (r'(는|은|할|하는) 것이 가능', '할 수 있'),
    (r'(의|인) 경우(에는|에도|에|는|엔)?', '이면'), (r'([한는은]) 경우(에는|에도|에|는|엔)?', r'\1 때'),
    (r'[을를] (수행|진행|실시)(하|한|합|할|했|해)', r'\2'), (r'(으로|로)부터', '에서'),
    (r'(에서|으로|에게|부터|까지|와)의', r'\1'), (r'(?<![가-힣])(하나의|한 개의)\s', ''),
    (r'(?<![가-힣])필요\s시', '필요하면'), (r'(이|가|은|는|것이) 아니라', r'\1 아니고'),
]


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def tidy(s):
    """바꾼 문장에 문장 규칙 자동 정리(기호, 수식어, 번역투 표)를 적용. 따옴표 안 원문 인용은 그대로."""
    t, keep = doc_style._hold(s)
    for rx in MOD_RX:
        t = rx.sub('', t)
    for a, b in FIX:
        t = re.sub(a, b, t)
    t = re.sub(r'[ \t]{2,}', ' ', doc_style._back(t, keep))
    t = doc_style.clean_text(t)
    t, keep = doc_style._hold(t)  # 한글 4자 미만 영문 줄은 clean_text 가 건너뜀. 줄표만 쉼표로
    return doc_style._back(re.sub(r'[ \t]*[—–][ \t]*', ', ', t), keep).strip()


def convert(text, en=False):
    """→ (바뀐 문장, 처리). 처리 = 대상 아님 | 변환(용어표) | 변환(일반 치환) | 미해결"""
    for rx, msg in NA:
        if rx.search(text):
            return msg, '대상 아님'
    t = text
    hit = False
    for a, b in TERMS:
        t, n = re.subn(a, b, t)
        hit = hit or n > 0
    g = False
    rx, rep = EN_GENERIC if en else GENERIC
    t, n = rx.subn(rep, t)
    g = n > 0
    if UNRESOLVED.search(t):
        return tidy(t), '미해결'
    return tidy(t), '변환(용어표)' if hit and not g else ('변환(일반 치환)' if g else '변환(용어표)')


def find_line(lines, needle, start=0):
    key = needle.strip()[:40]
    if not key:
        return 0
    for i in range(max(0, start), len(lines)):
        if key in lines[i]:
            return i + 1
    for i in range(len(lines)):
        if key in lines[i]:
            return i + 1
    return 0


def jstr(v):
    return json.dumps(v, ensure_ascii=False)[1:-1]


def leaves(obj, path=''):
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield from leaves(v, f'{path}.{k}' if path else k)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from leaves(v, f'{path}[{i}]')
    elif isinstance(obj, str):
        yield path, obj


def item_lines(row, cache):
    """행의 원문 위치 목록 → [(줄, 위치, 원문)]"""
    f = row['file']; ap = os.path.join(ROOT, f)
    if f not in cache:
        cache[f] = open(ap, encoding='utf-8-sig').read().split('\n')
    lines = cache[f]
    iid = row['item_id']; out = []
    if f.endswith('tobe_rule_registry.csv'):
        with open(ap, encoding='utf-8-sig', newline='') as fh:
            rd = csv.DictReader(fh)
            prev = 1
            for r in rd:
                if r['rule_id'] == iid:
                    ln = prev + 1
                    out.append((ln, 'kind', f"kind={r['kind']}"))
                    for k in ('title', 'requirement', 'declared_harness', 'detect_rules'):
                        for part in re.split(r'(?<=[.。])\s+', r.get(k) or ''):
                            if DEP.search(part):
                                out.append((ln, k, part.strip()))
                    break
                prev = rd.line_num
        return out
    if f.endswith('user_rules.json') or f.endswith('user_checks.json'):
        data = json.load(open(ap, encoding='utf-8-sig'))
        key = iid.split('-', 1)[1]
        it = next(x for x in data['items'] if x.get('id') == key)
        base = find_line(lines, f'"id": "{key}"')
        fields = ('rule', 'scope', 'check') if f.endswith('user_rules.json') else ('symptom', 'detector', 'why')
        for k in fields:
            v = it.get(k)
            if isinstance(v, str) and (DEP.search(v) or k in ('rule', 'symptom')):
                out.append((find_line(lines, jstr(v), base - 1), k, v))
        return out
    if f.endswith('quick.json') or f.endswith('steps.json'):
        data = json.load(open(ap, encoding='utf-8-sig'))
        if f.endswith('quick.json'):
            n = int(iid[1:]); c = 0; it = None
            for g in data['groups']:
                for x in g.get('items', []):
                    c += 1
                    if c == n:
                        it = x
        else:
            it = next(x for x in data['steps'] if x.get('id') == iid)
        m = re.search(r'json (\d+)줄', row['evidence'])
        base = int(m.group(1)) if m else 1
        cur = base - 1  # JSON 잎은 파일 순서대로 나오므로 찾은 줄 뒤에서 다음 잎을 찾음
        for p, v in leaves(it):
            ln = find_line(lines, jstr(v), cur)
            cur = max(cur, ln - 1) if ln else cur
            if DEP.search(v):
                out.append((ln, p, v))
        if not out:  # 문구에 AS-IS 가 없고 판정 틀(AS-IS 대비)로만 의존하는 항목. 설명 칸에 판정 기준 교체를 적음
            k = 'desc' if isinstance(it.get('desc'), str) else 'label'
            out.append((find_line(lines, jstr(it[k]), base - 1), k + '#판정기준', it[k]))
        return out
    for i, ln in enumerate(lines, 1):  # 파일 단위(md, 규칙 CSV)
        if DEP.search(ln):
            out.append((i, 'line', ln.rstrip('\r')))
    return out


def main():
    spec_code = {r['파일'] for r in csv.DictReader(open(os.path.join(P3, 'spec_code_deferred.csv'), encoding='utf-8-sig'))}
    rows = [r for r in csv.DictReader(open(P0, encoding='utf-8-sig'))
            if r['asis_dep'] == 'Y' and r['class'] in ('BASE', 'BASE-TPL') and r['file'] not in spec_code]
    cache = {}; per_file = {}; idx = []; maprows = []
    for n, r in enumerate(rows, 1):
        locs = item_lines(r, cache)
        conv = []
        whole_na = next((msg for rx, msg in NA if rx.search(r['title'])), None)  # 항목 전체가 AS-IS 실측, 차등 검증, AS-IS DB
        for ln, where, text in locs:
            en = where.endswith('_en') or where.split('.')[-1].endswith('_en')
            new, how = (whole_na, '대상 아님') if whole_na else convert(text, en)
            if where.endswith('#판정기준'):
                new, how = tidy(text) + '. 판정 기준 = 요구 원장 대비 + TO-BE 룰(플랜 3.8.2 단계 6)', '변환(판정 기준 교체)'
                where = where[:-5]
            if where == 'kind' and not whole_na:  # TOBE_DIFF = AS-IS 대비 차이 결정. 신규는 비교 대상이 없어 TO-BE 개발 규칙(TOBE_DEV)으로 둠
                new, how = (('kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)', '변환(용어표)')
                            if text == 'kind=TOBE_DIFF' else (text, '변경 없음'))
            conv.append((ln, where, text, new, how))
            why = ''
            if how == '미해결':
                toks = sorted({m.group(0) for m in re.finditer(r'(?i)[\w./-]*(?:as-?is|asis|GSCM|Roslyn|ScriptDom|MSSQL|C#|parser)[\w./-]*', new)})
                why = 'AS-IS 전용 이름 남음: ' + ', '.join(toks[:5]) + '. 요구 원장 경로, 도구 이름 확정 뒤 바꿈(P11)'
            maprows.append({'색인 순번': n, '항목': r['item_id'], '파일': r['file'], '원문 줄': ln, '위치': where,
                            'AS-IS 원문': text, '요구 원장 행': new, '처리': how, '미해결 사유': why})
        if not conv:
            maprows.append({'색인 순번': n, '항목': r['item_id'], '파일': r['file'], '원문 줄': 0, '위치': '',
                            'AS-IS 원문': '', '요구 원장 행': '', '처리': '미해결', '미해결 사유': '원문 위치 미확인'})
        cnt = {k: sum(1 for c in conv if c[4].startswith(k)) for k in ('변환', '대상 아님', '미해결', '변경 없음')}
        draft = 'Doc/vm_multi_project/p3/spec_draft/' + r['file'] + '.spec.md'
        if conv and cnt['대상 아님'] + cnt['변경 없음'] == len(conv) and cnt['대상 아님']:
            state = '초안(신규 대상 아님)'
        elif not conv:
            state = '초안(원문 위치 미확인)'
        else:
            state = '초안'
        idx.append({'순번': n, '항목': r['item_id'], '파일': r['file'], '분류': r['class'], '종류': r['kind'],
                    '제목': r['title'], '판 파일': draft, '원문 위치 수': len(conv), '변환': cnt['변환'],
                    '대상 아님': cnt['대상 아님'], '미해결': cnt['미해결'], '변경 없음': cnt['변경 없음'], '상태': state,
                    '판정 기준 사용': '안 씀(사람 확정 전, 플랜 3.8.1)'})
        per_file.setdefault(r['file'], []).append((r, conv, state))

    for f, items in per_file.items():
        p = os.path.join(OUT, *(f + '.spec.md').split('/'))
        os.makedirs(os.path.dirname(p), exist_ok=True)
        L = [f'# 요구 원장 판 초안: {os.path.basename(f)}', '',
             f'- 원본: `{f}`', f'- 원본 sha256: `{sha(os.path.join(ROOT, f))}`',
             f'- 항목 {len(items)}개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음',
             '- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`', '']
        for r, conv, state in items:
            L += [f"## {r['item_id']} ({r['class']})", '', f'- 상태: {state}', f'- 원문 위치 {len(conv)}곳', '']
            for ln, where, text, new, how in conv:
                loc = f'L{ln}' + ('' if where == 'line' else f' `{where}`')
                L.append(f'- {loc} [{how}] {new}')
            if not conv:
                L.append('- 원문 위치 미확인')
            L.append('')
        with open(p, 'w', encoding='utf-8', newline='\n') as fh:
            fh.write('\n'.join(L).rstrip('\n') + '\n')

    def wcsv(path, data):
        with open(path, 'w', encoding='utf-8-sig', newline='') as fh:
            w = csv.DictWriter(fh, fieldnames=list(data[0].keys()))
            w.writeheader(); w.writerows(data)
    wcsv(os.path.join(P3, 'spec_draft_index.csv'), idx)
    wcsv(os.path.join(OUT, 'line_map.csv'), maprows)
    tot = {k: sum(1 for m in maprows if m['처리'].startswith(k)) for k in ('변환', '대상 아님', '미해결', '변경 없음')}
    hows = {}
    for m in maprows:
        hows[m['처리']] = hows.get(m['처리'], 0) + 1
    st = {}
    for i in idx:
        st[i['상태']] = st.get(i['상태'], 0) + 1
    R = ['# 요구 원장 판 초안(P3 항목 14)', '',
         f'- 생성: `_build_spec_draft.py`, 개선안 20261202204501_SELF',
         '- 대상: `Doc/vm_multi_project/p0/asset_class.csv` 중 AS-IS 의존 Y, 분류 BASE 또는 BASE-TPL, '
         '코드 넘김 목록(`spec_code_deferred.csv` 82개 파일)에 없는 문서 자산',
         f"- 행 {len(idx)}개(BASE {sum(1 for i in idx if i['분류'] == 'BASE')}, "
         f"BASE-TPL {sum(1 for i in idx if i['분류'] == 'BASE-TPL')}), 원본 파일 {len(per_file)}개",
         '- 색인: `Doc/vm_multi_project/p3/spec_draft_index.csv`', '- 대응표: `line_map.csv`',
         '- 판: 원본 파일마다 `<원본 경로>.spec.md` 1개', '',
         '## 행 상태', '']
    R += [f'- {k}: {v}행' for k, v in sorted(st.items())]
    R += ['', '사람 확정 전 행은 판정 기준으로 쓰지 않음(플랜 3.8.1).', '',
          '## 대응 줄 처리', '']
    R += [f'- {k}: {v}줄' for k, v in sorted(hows.items())]
    R += ['', '## 바꾼 기준', '',
          '- 대상 아님: AS-IS 실측, 런처, 차등 검증, AS-IS DB 접속 줄. 신규 프로젝트에 단계 2가 없고 단계 6에 차등 검증 행이 없음(플랜 3.8.2)',
          '- 변환(용어표): `AS-IS 원문` → `요구 원천(문서, 위치)`, `AS-IS 파싱` → `요구 원장 생성`, `대조표` → `요구 원장`, '
          '`AS-IS ↔ TO-BE` → `요구 원장 ↔ TO-BE`, `AS-IS SP` → `요구 원장 actions.csv 의 SP`, kind `TOBE_DIFF` → `TOBE_DEV`',
          '- 변환(일반 치환): 용어표에 없는 `AS-IS` 낱말을 `요구 원장` 으로 바꿈. 문장 뜻은 사람 확정 때 확인 필요',
          '- 변환(판정 기준 교체): 문구에 AS-IS 가 없고 판정 틀만 AS-IS 대비인 항목(Q004)',
          '- 미해결: AS-IS 전용 파일, 도구, 폴더 이름이 남은 줄. 요구 원장 경로와 도구 이름은 P11 에서 정함',
          '- 변경 없음: 행의 kind 가 이미 TOBE_DEV 인 칸',
          '- 바꾼 문장은 `tools/Docs/doc_style.py` 자동 정리(줄표, 굵은 글씨, 수식어, 번역투 표)를 거침', '']
    with open(os.path.join(OUT, 'README.md'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('\n'.join(R))
    print(f'행 {len(idx)} 파일 {len(per_file)} 대응 {len(maprows)} 변환 {tot["변환"]} 대상 아님 {tot["대상 아님"]} '
          f'미해결 {tot["미해결"]} 변경 없음 {tot["변경 없음"]}')
    print('BASE', sum(1 for i in idx if i['분류'] == 'BASE'), 'BASE-TPL', sum(1 for i in idx if i['분류'] == 'BASE-TPL'))
    print('위치 0 행', [i['항목'] for i in idx if i['원문 위치 수'] == 0])
    print('줄 0 대응', sum(1 for m in maprows if m['원문 줄'] == 0))


if __name__ == '__main__':
    main()
