# -*- coding: utf-8 -*-
"""P3 항목 14: AS-IS 의존 Y 인 BASE, BASE-TPL 문서 자산의 요구 원장 판 초안 생성 (개선안 20261202204501_SELF).

입력  Doc/vm_multi_project/p0/asset_class.csv, Doc/vm_multi_project/p3/spec_code_deferred.csv, 원본 26개 파일(읽기만)
출력  Doc/vm_multi_project/p3/spec_draft/<원본 경로>.spec.md   행마다 바꾼 문장(판)
      Doc/vm_multi_project/p3/spec_draft/line_map.csv          원문 줄과 바뀐 문장 대응표
      Doc/vm_multi_project/p3/spec_draft_index.csv              105행 색인(상태 = 초안)
      Doc/vm_multi_project/p3/spec_draft/spec_text.json         행 키별 교체 문장(text). vibe-merge.js opts.spec 에 넣는 값
기준  플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.8.1(요구 원장 파일 8종), 3.8.2(단계 차이), 3.8.3(원문 칸 이름)
사용  python Doc/vm_multi_project/p3/spec_draft/_build_spec_draft.py          초안, 색인, 대응표, 교체 문장 생성
      python Doc/vm_multi_project/p3/spec_draft/_build_spec_draft.py --text   색인과 대응표는 그대로 두고 교체 문장만 생성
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
# 'AS-IS 가/는/를/와' 를 낱말만 바꾸면 '요구 원장 가' 가 남음. 받침 있는 '원장' 에 맞는 조사로 붙여 씀(개선안 20261213115858_SELF)
JOSA_FIX = (re.compile(r'요구 원장 (가|는|를|와)(?![가-힣])'), {'가': '이', '는': '은', '를': '을', '와': '과'})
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
    t = JOSA_FIX[0].sub(lambda m: '요구 원장' + JOSA_FIX[1][m.group(1)], t)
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
         '- 판: 원본 파일마다 `<원본 경로>.spec.md` 1개',
          '- 교체 문장: `spec_text.json`. 행 키별 text, `_build_spec_draft.py --text` 로 이것만 다시 만듦', '',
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


# ---- 교체 문장(text) 생성 (개선안 20261205170229_SELF, 2026-12-13) ----
#   바탕 = 합치기가 읽는 계층 파일(manifest). 바뀐 문장 = line_map.csv 의 '요구 원장 행'
#   기계가 읽는 칸(파일 경로, 실행 조건, 체인 이름, 정규식)과 CSV 머리 줄은 원문 유지
PROSE = {'title', 'title_en', 'label', 'label_en', 'desc', 'desc_en', 'hint', 'hint_en', 'detail', 'detail_en',
         'confirm', 'okNote', 'rule', 'scope', 'check', 'symptom', 'why'}
KEEP, DONE, SAME, CUT, MISS = '원문 유지(기계용 칸)', '반영', '변경 없음', '행 삭제', '계층 파일에서 못 찾음'
HANGUL = re.compile('[가-힣]')
JSON_STR = re.compile(r'"(?:[^"\\]|\\.)*"')
LINE_PREFIX = re.compile(r'^\s*(?:#+ |[-*] |\d+\. |> )?')


def rjson(rel):
    return json.load(open(os.path.join(ROOT, rel), encoding='utf-8-sig'))


def csv_records(t):
    """CSV 글자 → [(시작, 끝, [(칸 시작, 칸 끝, 값)])]. 바꾸지 않는 칸의 원문 글자를 지키려고 위치를 같이 냄"""
    out, cells, i, n, start = [], [], 0, len(t), 0
    while i < n:
        a = i
        if t[i] == '"':
            i += 1
            while not (t[i] == '"' and t[i + 1:i + 2] != '"'):
                i += 2 if t[i] == '"' else 1
            i += 1
            v = t[a + 1:i - 1].replace('""', '"')
        else:
            while i < n and t[i] not in ',\r\n':
                i += 1
            v = t[a:i]
        cells.append((a, i, v))
        if i < n and t[i] == ',':
            i += 1
            if i == n or t[i] in '\r\n':
                cells.append((i, i, ''))
            else:
                continue
        end = i
        while i < n and t[i] in '\r\n':
            i += 1
        out.append((start, end, cells)); cells = []; start = i
    return out


def csv_cell(v):
    return '"' + v.replace('"', '""') + '"' if re.search(r'[",\r\n]', v) else v


def swap_json(raw, maps):
    """JSON 행 글자의 문장 값만 바꿈. maps = [대응표 행] → 바뀐 글자"""
    paths = list(leaves(json.loads(raw)))
    toks = [m for m in JSON_STR.finditer(raw) if not re.match(r'\s*:', raw[m.end():])]
    if len(paths) != len(toks) or any(json.loads(m.group(0)) != v for m, (_, v) in zip(toks, paths)):
        raise ValueError('JSON 문자열 값 순서가 다름')
    at = {p: i for i, (p, _) in enumerate(paths)}
    new = {}
    for m in maps:
        i = at.get(m['위치'])
        if i is None or paths[i][1] != m['AS-IS 원문']:
            m['교체 결과'] = MISS
        elif re.sub(r'\[\d+\]', '', m['위치']).split('.')[-1] not in PROSE:
            m['교체 결과'] = KEEP
        elif m['요구 원장 행'] == m['AS-IS 원문']:
            m['교체 결과'] = SAME
        else:
            new[i] = m['요구 원장 행']; m['교체 결과'] = DONE
    out = raw
    for i in sorted(new, reverse=True):
        out = out[:toks[i].start()] + json.dumps(new[i], ensure_ascii=False) + out[toks[i].end():]
    if [v for _, v in leaves(json.loads(out))] != [new.get(i, v) for i, (_, v) in enumerate(paths)]:
        raise ValueError('바꾼 뒤 JSON 값 대조 실패')
    return out


def swap_rule_row(raw, maps, head):
    """tobe_rule_registry.csv 1행. 대응표는 칸 안 문장 단위라 칸 값에서 그 문장만 바꿈"""
    cells = csv_records(raw)[0][2]
    vals = [c[2] for c in cells]
    for m in maps:
        k = head.index(m['위치'])
        a, b = m['AS-IS 원문'], m['요구 원장 행']
        if m['위치'] == 'kind':
            a, b = a.split('=', 1)[1], re.split(r'[=(]', b)[1]
        if a not in vals[k]:
            m['교체 결과'] = MISS
        else:
            m['교체 결과'] = SAME if a == b else DONE
            vals[k] = vals[k].replace(a, b, 1)
    out = raw
    for (a, b, v), nv in reversed(list(zip(cells, vals))):
        if nv != v:
            out = out[:a] + csv_cell(nv) + out[b:]
    if [c[2] for c in csv_records(out)[0][2]] != vals:
        raise ValueError('바꾼 뒤 CSV 칸 대조 실패')
    return out


def keep_names(old, new):
    rx = r'\{\{[^}]*\}\}'
    return sorted(re.findall(rx, old)) == sorted(re.findall(rx, new))


def swap_csv_file(t, maps, show):
    """규칙 CSV 전체. 줄 단위 문장은 쉼표가 늘어 칸이 밀리므로 칸마다 바꿈. 대상 아님 줄은 뺌"""
    recs = csv_records(t)
    by = {}
    for r in recs:
        by.setdefault(show(t[r[0]:r[1]]), r)
    edits = []
    for m in maps:
        r = by.get(m['AS-IS 원문'])
        if r is None:
            m['교체 결과'] = MISS; continue
        if r is recs[0]:
            m['교체 결과'] = KEEP; continue
        if m['처리'] == '대상 아님':
            nxt = recs.index(r) + 1
            edits.append((r[0], recs[nxt][0] if nxt < len(recs) else len(t), '')); m['교체 결과'] = CUT; continue
        n = 0
        for a, b, v in r[2]:
            if DEP.search(v) and HANGUL.search(v):
                nv = convert(v)[0]
                if nv != v and keep_names(v, nv):
                    edits.append((a, b, csv_cell(nv))); n += 1
        m['교체 결과'] = DONE if n else KEEP
    for a, b, v in sorted(edits, reverse=True):
        t = t[:a] + v + t[b:]
    if {len(r[2]) for r in csv_records(t)} != {len(r[2]) for r in recs}:
        raise ValueError('바꾼 뒤 CSV 칸 수가 다름')
    return t


def swap_md_file(t, maps, show):
    """문서 전체. 자리표시가 있는 줄은 자리표시를 둔 채 바꾸고, 값을 넣은 글자가 대응표 문장과 같은지 봄"""
    lines = t.split('\n')
    body = [x.rstrip('\r') for x in lines]
    shown = [show(x) for x in body]
    gone = set()
    for m in maps:
        i, src, new = int(m['원문 줄']) - 1, m['AS-IS 원문'], m['요구 원장 행']
        if not (0 <= i < len(shown) and shown[i] == src):
            i = next((j for j, x in enumerate(shown) if x == src), -1)
        if i < 0:
            m['교체 결과'] = MISS; continue
        pre = LINE_PREFIX.match(body[i]).group(0)
        indent = body[i][:len(body[i]) - len(body[i].lstrip())]
        if m['처리'] == '대상 아님':
            if body[i].lstrip().startswith('|'):
                gone.add(i); m['교체 결과'] = CUT; continue
            out = pre + new
        else:
            out = indent + convert(body[i])[0]
            if show(out) != indent + new or not keep_names(body[i], out):
                out = indent + new.replace('{{', '{{lb}}')
        m['교체 결과'] = SAME if out == body[i] else DONE
        lines[i] = out + lines[i][len(body[i]):]
    return '\n'.join(x for j, x in enumerate(lines) if j not in gone)


def emit_text():
    """색인 행마다 합치기 행 키와 교체 문장을 spec_text.json 에 쓰고, 대응표에 행 키와 교체 결과 열을 붙임"""
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'Harness'))
    import vibe_merge
    p3 = 'Doc/vm_multi_project/p3/'
    idx = list(csv.DictReader(open(os.path.join(P3, 'spec_draft_index.csv'), encoding='utf-8-sig')))
    raw_map = open(os.path.join(OUT, 'line_map.csv'), encoding='utf-8-sig', newline='').read()
    maps = list(csv.DictReader(raw_map.splitlines(keepends=True)))
    values = rjson(p3 + 'nscm_values.json')
    values = values.get('values', values)
    whole = {e['file']: e for e in rjson(p3 + 'tpl_draft/manifest_tpl.json')['files']}
    whole.update({e['file']: e for e in rjson(p3 + 'manifest.json')['files']})
    rows, frames = {}, {}
    for n in ('tobe_rule_registry', 'user_rules', 'user_checks', 'quick', 'steps'):
        e = rjson(p3 + f'layers/{n}/manifest_entry.json')
        rows[e['file']] = {r['key']: (layer, r['text']) for layer, p in e['layers'].items()
                           for r in (lambda j: j if isinstance(j, list) else j['rows'])(rjson(p))}
        frames[e['file']] = rjson(e['frame'])
    quick = {r['item_id']: r['key'] for r in rjson(p3 + 'tpl_draft/rows/quick.json')['rows']}
    reg = next(f for f in rows if f.endswith('tobe_rule_registry.csv'))
    fr = frames[reg]
    head = (fr['parts'][0] if 'parts' in fr else fr['head']).lstrip('\ufeff').split('\n')[0].strip().split(',')

    def row_key(r):
        f, iid = r['파일'], r['항목']
        if f not in rows:
            return '*'
        if f.endswith('quick.json'):
            hit = [k for k, (_, t) in rows[f].items() if json.loads(t).get('label') == r['제목']]
            if iid in quick and quick[iid] in hit:
                return quick[iid]
            return hit[0] if len(hit) == 1 else ''
        return iid.split('-', 1)[1] if f.endswith(('user_rules.json', 'user_checks.json')) else iid

    out, errs = [], []
    for r in idx:
        f, key = r['파일'], row_key(r)
        mine = [m for m in maps if m['색인 순번'] == r['순번']]
        drop = '대상 아님' in r['상태']
        for m in mine:
            m['행 키'] = key
            m['교체 결과'] = '항목 빠짐(신규 대상 아님)' if drop else ''
        row = {'file': f, 'item': r['항목'], 'key': key, 'layer': r['분류'], 'status': r['상태'], 'specPath': r['판 파일']}
        out.append(row)
        if f in rows and key not in rows[f]:
            errs.append(f"{f} {r['항목']}: 행 키를 찾지 못함"); continue
        if drop:
            continue
        try:
            if f in rows:
                layer, raw = rows[f][key]
                row['layer'] = layer
                tpl = layer == 'BASE-TPL'
                if tpl:
                    raw = raw.replace('{{lb}}', '{{')
                text = swap_rule_row(raw, mine, head) if f == reg else swap_json(raw, mine)
                row['text'] = text.replace('{{', '{{lb}}') if tpl else text
            else:
                e = whole[f]
                text = open(os.path.join(ROOT, e['path']), 'rb').read().decode('utf-8')
                bom = text.startswith('\ufeff')
                text = text[1:] if bom else text
                show = (lambda s: vibe_merge.render_text(s, values)) if e['mode'] == 'text' else (lambda s: s)
                text = (swap_csv_file if f.endswith('.csv') else swap_md_file)(text, mine, show)
                row['text'] = '\ufeff' + text if bom and e['mode'] == 'whole' else text
        except (KeyError, ValueError) as x:
            errs.append(f"{f} {r['항목']}: {x}")
    res = {}
    for m in maps:
        res[m['교체 결과']] = res.get(m['교체 결과'], 0) + 1
    made = sum(1 for r in out if 'text' in r)
    doc = {'proposal': '20261205170229_SELF', 'status': '초안(사람 확정 전, 판정 기준으로 쓰지 않음)',
           'use': "vibe-merge.js opts.spec: file, key, text, status. key '*' = 파일 전체. text 없는 행 = 신규 대상 아님",
           'count': {'rows': len(out), 'text': made, 'noText': len(out) - made}, 'rows': out}
    with open(os.path.join(OUT, 'spec_text.json'), 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(doc, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    eol = '\r\n' if '\r\n' in raw_map else '\n'
    with open(os.path.join(OUT, 'line_map.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=list(maps[0].keys()), lineterminator=eol)
        w.writeheader(); w.writerows(maps)
    print(f'교체 문장 {made}행, 문장 없음(신규 대상 아님) {len(out) - made}행, 오류 {len(errs)}건')
    print('대응 줄 교체 결과', json.dumps(res, ensure_ascii=False))
    for x in errs:
        print('오류', x)
    for m in maps:
        if m['교체 결과'] == MISS:
            print('못 찾음', m['파일'], m['항목'], m['원문 줄'], m['위치'])
    return 1 if errs else 0


if __name__ == '__main__':
    if '--text' not in sys.argv[1:]:
        main()
    sys.exit(emit_text())
