# -*- coding: utf-8 -*-
"""TOBE2(힌트) 문장 SQL_ID 를 사내 V$SQL 에서 찾아 기존 구간 이름과 짝지음
힌트 뺀 문장 글자 == 기존 문장 글자 로 짝지음. 출력 30_new_sqlids.json"""
import sys, re, json, time, pathlib, importlib.util
HERE = pathlib.Path(__file__).resolve().parent
sys.argv = [sys.argv[0], 'none']
spec = importlib.util.spec_from_file_location('m11', HERE / '11_apply_tuning.py')
m11 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m11)
src = (HERE / '20_build_section_check.py').read_text(encoding='utf-8')
old = dict(re.findall(r"\('([0-9a-z]{13})', '([^']+)'\)", src))
c, cur = m11.conn(); c.call_timeout = 60000
t = time.time()
cur.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0045' AND OBJECT_TYPE='PACKAGE BODY'")
pid = cur.fetchone()[0]
cur.execute("""SELECT SQL_ID, PROGRAM_LINE#, DBMS_LOB.SUBSTR(SQL_FULLTEXT, 4000, 1)
  FROM V$SQL WHERE PROGRAM_ID = :1 AND CHILD_NUMBER = (SELECT MIN(X.CHILD_NUMBER) FROM V$SQL X WHERE X.SQL_ID = V$SQL.SQL_ID AND X.PROGRAM_ID = :2)""", [pid, pid])
rows = cur.fetchall()
print('V$SQL', len(rows), 'rows', round(time.time() - t, 2), 's')
H = re.compile(r"/\*\+ OPT_PARAM\('optimizer_adaptive_plans' 'true'\) OPT_PARAM\('optimizer_dynamic_sampling' 2\) \*/ ?")
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
by_txt = {}
for sid, ln, txt in rows:
    if sid in old:
        by_txt[norm(txt)] = (sid, old[sid])
new = {}
miss = []
for sid, ln, txt in rows:
    if 'OPT_PARAM' in txt and sid not in old:
        k = norm(H.sub('', txt))
        if k in by_txt:
            new[sid] = by_txt[k][1] + ' (힌트)'
        else:
            miss.append((sid, ln, norm(txt)[:90]))
print('old in vsql', len(by_txt), 'new matched', len(new), 'miss', len(miss))
for m in miss: print('MISS', m)
for k, v in sorted(new.items(), key=lambda x: x[1]): print(k, v)
json.dump({'new': new, 'miss': miss}, open(HERE / '30_new_sqlids.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
