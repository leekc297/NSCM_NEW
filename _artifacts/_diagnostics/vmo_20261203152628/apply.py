# -*- coding: utf-8 -*-
"""개선안 20261203152628_SELF : placeholders.csv, nscm_values.json 에 이름 9개 등록 + term.META 쓰는 행에 Q078 추가.
바이트 단위로 고침. placeholders.csv CRLF, BOM 유지. 이미 들어가 있으면 고치지 않음."""
import json, os, sys

P3 = r'C:\Projects\NSCM\Doc\vm_multi_project\p3'
SRC = '행 글자(개선안 20261203152628_SELF)'
Q = 'tools/VibeManager/quick.json#'
U = 'tools/VibeManager/user_rules.json#'
# 변수, 값 종류, 세부, 값, 쓰는 행 수, 출현 줄 수, 쓰는 행, 앞에 둘 변수
NEW = [
    ('docDir.testResult', '경로', 'DOC', 'Doc/테스트결과서', 1, 3, Q + 'Q006', 'repoRoot.win'),
    ('docDir.screenDesign', '경로', 'DOC', 'Doc/화면설계서', 1, 2, Q + 'Q008', 'docDir.testResult'),
    ('docDir.screenAnalysis', '경로', 'DOC', 'Doc/화면분석서', 1, 2, Q + 'Q008', 'docDir.screenDesign'),
    ('docDir.unitTest', '경로', 'DOC', 'Doc/단위테스트', 1, 2, Q + 'Q008', 'docDir.screenAnalysis'),
    ('feFile.asisMapping', '파일 이름', 'FE', '__asis-mapping__', 1, 1, Q + 'Q055', 'docDir.unitTest'),
    ('repo.NSCM_NEW', '저장소 이름', 'REPO', 'NSCM_NEW', 1, 1, Q + 'Q099', 'feFile.asisMapping'),
    ('session.vm_dmf0082', '세션 이름', 'SES', 'vm-dmf0082', 1, 1, U + 'UR-R184', 'repo.NSCM_NEW'),
    ('account.leekc297', '계정', 'ACC', 'leekc297', 1, 2, Q + 'Q099', 'account.minyonglee1'),
    ('term.cloudMigration', 'TO-BE 룰 낱말', '', '클라우드 이관', 1, 1, Q + 'Q078', 'term.colorWhite'),
]

csv_p = os.path.join(P3, 'placeholders.csv')
raw = open(csv_p, 'rb').read()
assert raw.startswith(b'\xef\xbb\xbf')
lines = raw[3:].split(b'\r\n')
assert lines[-1] == b''
lines = lines[:-1]
assert all(b'\n' not in l and b'\r' not in l for l in lines)
names = [l.split(b',', 1)[0].decode('utf-8') for l in lines]
changed = []
for n, kind, det, val, rc, oc, use, after in NEW:
    if n in names:
        continue
    for part in (val, use, kind, det):
        assert ',' not in part and '"' not in part
    row = ','.join([n, '{{%s}}' % n, kind, det, val, SRC, str(rc), str(oc), use]).encode('utf-8')
    i = names.index(after)
    lines.insert(i + 1, row)
    names.insert(i + 1, n)
    changed.append(n)
# term.META 쓰는 행에 Q078
i = names.index('term.META')
cols = lines[i].decode('utf-8').split(',')
if (Q + 'Q078') not in cols[8]:
    cols[6] = str(int(cols[6]) + 1)
    cols[7] = str(int(cols[7]) + 1)
    cols[8] = cols[8] + '; ' + Q + 'Q078'
    lines[i] = ','.join(cols).encode('utf-8')
    changed.append('term.META+Q078')
out = b'\xef\xbb\xbf' + b'\r\n'.join(lines) + b'\r\n'
if out != raw:
    open(csv_p, 'wb').write(out)

js_p = os.path.join(P3, 'nscm_values.json')
jraw = open(js_p, 'rb').read()
d = json.loads(jraw.decode('utf-8'))
# 기존 형식 확인: 같은 방식으로 다시 쓰면 원본과 같은지
def dump(o):
    return json.dumps(o, ensure_ascii=False, indent=1).encode('utf-8')
fmt = None
for tail in (b'\n', b'\r\n', b''):
    if dump(d).replace(b'\n', b'\r\n' if tail == b'\r\n' else b'\n') + tail == jraw:
        fmt = tail
        break
if fmt is None:
    sys.exit('nscm_values.json 형식 재현 안 됨, 고치지 않음')
jchanged = []
for n, kind, det, val, rc, oc, use, after in NEW:
    if n not in d['values']:
        d['values'][n] = val
        jchanged.append(n)
jout = dump(d).replace(b'\n', b'\r\n' if fmt == b'\r\n' else b'\n') + fmt
if jout != jraw:
    open(js_p, 'wb').write(jout)
print('csv 변경', changed)
print('json 변경', jchanged, '줄끝', repr(fmt))
