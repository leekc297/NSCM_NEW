#!/usr/bin/env python3
"""popup_doc: SCP, SSP 화면이 쓰는 팝업 목록과 팝업 소스 정보를 모음(2026-12-17 사용자 지시 '팝업 캡처, 설명 추가. 화면별이 아닌 팝업 단위').

  python tools/Docs/popup_doc.py scan [접두 ...]     → Doc/화면설계서/_popup/popups.json (기본 접두 SCP SSP)
  python tools/Docs/popup_doc.py build              → Doc/화면설계서/SCP_SSP_공통팝업_화면설계서_v1.0.xlsx

  원천: 화면 설계서가 있는 화면의 Doc/tobefacts/screens/<ID>/controls.csv(이름이 Modal, Popup, Dialog 로 끝나는 부품),
        nscm-fe features, packages 의 팝업 정의 파일(제목, 컬럼 머리글, 버튼 글, 서버 호출 주소),
        Doc/tobefacts/db/proc_meta.csv(화면, 시트, 버튼 → SP),
        Doc/화면설계서/_popup/capture/<팝업>.json, .png(popup_capture.js 가 로컬 화면에서 연 팝업 실측)
"""
import os, re, sys, csv, json, glob, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FE = os.path.join(ROOT, 'nscm-fe')
OUT = os.path.join(ROOT, 'Doc', '화면설계서', '_popup')
JSON = os.path.join(OUT, 'popups.json')
CAP = os.path.join(OUT, 'capture')
POP = re.compile(r'(Modal|Popup|Dialog)$')


def rcsv(p):
    if not os.path.isfile(p): return []
    with open(p, encoding='utf-8-sig', newline='') as f: return list(csv.DictReader(f))


def design_ids(prefixes):
    fs = glob.glob(os.path.join(ROOT, 'Doc', '화면설계서', '*_화면설계서_v*.xlsx'))
    return sorted({os.path.basename(f).split('_')[0] for f in fs if os.path.basename(f).startswith(tuple(prefixes)) and re.match(r'^[A-Z]{3}\d{4}_', os.path.basename(f))})


def fe_files():
    out = []
    for base in ('features', 'packages'):
        for d, ds, fs in os.walk(os.path.join(FE, base)):
            ds[:] = [x for x in ds if x not in ('node_modules', 'dist', '__tests__', '__mocks__', '.turbo')]
            out += [os.path.join(d, f) for f in fs if f.endswith('.tsx') and '.test.' not in f and '.stories.' not in f]
    return out


def read(p):
    try: return open(p, encoding='utf-8').read()
    except Exception: return ''


def define_file(name, files, hint_dirs):
    pat = re.compile(r'(?:export\s+(?:default\s+)?)?(?:function|const)\s+' + re.escape(name) + r'\b')
    cands = [f for f in files if os.path.splitext(os.path.basename(f))[0] == name] or files
    hits = [f for f in cands if pat.search(read(f))]
    if len(hits) > 1:  # 같은 이름이 여러 곳이면 사용 화면 폴더 안 파일을 먼저
        near = [f for f in hits if any(h and h in f.replace(os.sep, '/') for h in hint_dirs)]
        hits = near or hits
    return hits


def static_info(path):
    t = read(path)
    titles = re.findall(r"""\b(?:title|headerTitle)\s*[=:]\s*\{?\s*['"]([^'"\n]{2,60})['"]""", t)
    titles += re.findall(r"""headerTitle\s*\?\?\s*['"]([^'"\n]{2,60})['"]""", t)
    titles += re.findall(r"""기본\s*'([^'\n]{2,60})'""", t)
    headers = re.findall(r"""\bheader\s*:\s*['"]([^'"\n]{1,40})['"]""", t)
    btns = [x.strip() for x in re.findall(r'<(?:Button|CustomButton|FButton)[^>]*>\s*([^<{}\n]{1,30})\s*</', t) if x.strip()]
    btns += re.findall(r"""\b(?:label|text|btnText)\s*[=:]\s*['"]([A-Z][A-Za-z ]{1,20})['"]""", t)
    labels = re.findall(r"""<(?:FLabel|Label|FormLabel)[^>]*>\s*([^<{}\n]{1,30})\s*</""", t)
    labels += re.findall(r"""\blabel\s*=\s*\{?\s*(?:t\(\s*'[A-Z_0-9]+'\s*,\s*)?['"]([^'"\n]{1,30})['"]""", t)
    titles += re.findall(r"""t\(\s*'LBL_\w*(?:POPUP|MODAL|TITLE)\w*'\s*,\s*'([^'\n]{2,60})'\s*\)""", t)
    titles += re.findall(r"""<h2[^>]*>\s*([A-Za-z][^<{}\n]{1,60})\s*</h2>""", t)
    calls = re.findall(r"""['"`]/([A-Z]{3}\d{4})/([\w${}.]+)/([\w${}.]+)/call-proc""", t)
    procs = re.findall(r'\b(?:procId|proc|spName)\s*:\s*[\'"]([A-Z][\w.]+)[\'"]', t)
    def u(x): return list(dict.fromkeys(x))
    titles = [x for x in titles if not re.fullmatch(r'[a-z]+|\d+vh|\d+px', x)]
    labels = [x.lstrip('_').strip() for x in labels]
    return {'titles': u(titles), 'headers': u(headers), 'buttons': u(btns), 'labels': u(labels),
            'calls': u(['/'.join(c) for c in calls]), 'procs': u(procs),
            'select': bool(re.search(r'\bon(?:Apply|Select|Confirm)\b', t)), 'save': bool(re.search(r'SAVE|save|Save', t) and calls)}


def scan(prefixes):
    ids = design_ids(prefixes)
    pops = {}
    for i in ids:
        for r in rcsv(os.path.join(ROOT, 'Doc', 'tobefacts', 'screens', i, 'controls.csv')):
            c = r.get('component') or ''
            if POP.search(c):
                p = pops.setdefault(c, {'name': c, 'screens': [], 'used_in': []})
                if i not in p['screens']: p['screens'].append(i)
                u = (r.get('file') or '').replace('\\', '/')
                if u and u not in p['used_in']: p['used_in'].append(u)
    files = fe_files()
    pm = rcsv(os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'proc_meta.csv'))
    proc_of = {(r['menu_id'], r['sheet'], r['btn']): ((r.get('pkg') + '.') if r.get('pkg') and r.get('pkg') != r.get('proc') and not (r.get('proc') or '').startswith(r.get('pkg') + '.') else '') + (r.get('proc') or '') for r in pm if r.get('proc')}
    for name, p in pops.items():
        hint = sorted({os.path.dirname(u) for u in p['used_in']})
        defs = define_file(name, files, hint)
        p['files'] = [os.path.relpath(f, FE).replace(os.sep, '/') for f in defs]
        info = static_info(defs[0]) if defs else {}
        p.update(info)
        # 팝업 자체 메뉴 ID(예 COM0013): 정의 파일과 같은 폴더 파일의 'XXX0000' 문자열 중 proc_meta 에 있는 것. 사용 화면 ID 는 뺌
        txt = ''.join(read(os.path.join(os.path.dirname(defs[0]), f)) for f in os.listdir(os.path.dirname(defs[0])) if f.endswith(('.ts', '.tsx'))) if defs else ''
        mids = {m for m in re.findall(r"['\"]([A-Z]{3}\d{4})['\"]", txt)} - set(p['screens'])
        p['menu_ids'] = sorted(m for m in mids if any(k[0] == m for k in proc_of))
        p['sp'] = list(dict.fromkeys([proc_of.get(tuple(c.split('/')), '') for c in info.get('calls', [])] + info.get('procs', [])))
        p['menu_sp'] = list(dict.fromkeys(f"{k[0]} {k[1]} {k[2]}: {v}" for k, v in proc_of.items() if k[0] in p['menu_ids']))  # 팝업 메뉴 ID 에 등록된 SP 전체(팝업이 그중 어느 것을 부르는지는 sp 칸)
        # 사용 화면 소스 호출 중 팝업 파일에서 부른 것(화면 메뉴 ID, 시트, 동작) → SP
        for sid in p['screens']:
            for r in rcsv(os.path.join(ROOT, 'Doc', 'tobefacts', 'screens', sid, 'endpoints.csv')):
                if p['files'] and (r.get('file') or '').replace('\\', '/') in p['files'] and r.get('menu') and r.get('sheet') and r.get('action'):
                    v = proc_of.get((r['menu'], r['sheet'], r['action']))
                    if v and v not in p['sp']: p['sp'].append(v)
        p['sp'] = [x for x in p['sp'] if x]
    os.makedirs(OUT, exist_ok=True)
    data = {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'screens': ids, 'popups': sorted(pops.values(), key=lambda x: (-len(x['screens']), x['name']))}
    json.dump(data, open(JSON, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    nodef = [p['name'] for p in data['popups'] if not p['files']]
    print(f"[팝업] 화면 {len(ids)}개, 팝업 {len(pops)}종, 정의 파일 못 찾음 {len(nodef)}종 {', '.join(nodef)} → {os.path.relpath(JSON, ROOT)}")
    return data


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] not in ('scan', 'build'):
        print(__doc__); sys.exit(2)
    if a[0] == 'scan': scan(a[1:] or ['SCP', 'SSP'])
    else:
        import popup_book; sys.exit(popup_book.build())
