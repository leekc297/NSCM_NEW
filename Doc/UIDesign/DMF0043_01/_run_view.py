# -*- coding: utf-8 -*-
"""Contribution Sales(메뉴 DMF0043_01) 분석서, UI 설계서 실행 파일.
DMF0043 분석 자료와 메타에 두 화면(Contribution Rate Reg., Contribution Sales)이 함께 있어 Contribution Sales 것만 골라 tools/Docs/ui_design.py 로 넘긴다.
tools/Docs/ui_design.py 와 화면 대응표는 고치지 않는다. 그림 = 사용자 지정 PPTX 11쪽(2026-11-30).
  python -u Doc/UIDesign/DMF0043_01/_run_view.py prep|check|build [analysis|design|all]
"""
import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
sys.path[:0] = [os.path.join(ROOT, 'tools', 'Docs'), os.path.join(ROOT, 'tools', 'Harness', 'verify')]
import ui_design as U

SID, BASE = 'DMF0043_01', 'DMF0043'
PPTX = r'C:\Users\LG\Downloads\LGES-Next 화면 정의서 20260930 v1.0.pptx'
PAGE = 11
WIRE = {'salesList', 'salesListTitle', 'version', 'versionPopup', 'titleSet'}   # contribute-view.constants.ts 가 부르는 시트
NOT_USED = {('version', 'SAVE'), ('version', 'INSERT'), ('version', 'DELETE'), ('version', 'EDIT')}   # Contribution Rate Reg. 버전 관리 팝업 버튼
GRID = {'ContributeSalesList'}
_rcsv, _db = U.rcsv, U.db


def rcsv(f):
    rows = _rcsv(f); n = os.path.basename(f)
    if ('/asisfacts/screens/' + BASE + '/') in f.replace(os.sep, '/') and rows and 'class' in rows[0]:
        rows = [r for r in rows if r.get('class') != 'DMF0043_Contribute_Main' or (n == 'endpoints.csv' and 'GET_MAIN_VARSION_DATA' in (r.get('candidate') or r.get('key') or ''))]
    return rows


def db(name):
    rows = _db(name); out = []
    for r in rows:
        r = dict(r)
        if name == 'sheet_columns.csv' and (r.get('program_id') or '').upper() in (BASE, SID):
            if not (r['program_id'].upper() == BASE and r['sheet_name'] in GRID):
                continue
            r['program_id'] = SID
        elif name in ('proc_meta.csv', 'btn_auth.csv') and (r.get('menu_id') or r.get('mnu_id') or '').upper() in (BASE, SID):
            k = 'menu_id' if 'menu_id' in r else 'mnu_id'; s = r.get('sheet') or r.get('sht_nm'); b = r.get('btn') or r.get('mnu_btn_cd')
            if r[k].upper() != BASE or s not in WIRE or (s, b) in NOT_USED:
                continue
            r[k] = SID
        out.append(r)
    return out


def find_captures(sid, d, inp):
    import hashlib
    from pptx import Presentation
    pics = [s for s in list(Presentation(PPTX).slides)[PAGE - 1].shapes if s.shape_type == 13]
    title = ' '.join(s.text_frame.text for s in list(Presentation(PPTX).slides)[PAGE - 1].shapes if s.has_text_frame).strip()
    if len(pics) != 1 or title != 'Contribution Sales':
        raise SystemExit(f'[FAIL] PPTX {PAGE}쪽 제목 «{title}», 그림 {len(pics)}개')
    im = pics[0].image; fn = f'{SID}.{im.ext}'
    os.makedirs(os.path.join(d, 'captures'), exist_ok=True)
    with open(os.path.join(d, 'captures', fn), 'wb') as fh:
        fh.write(im.blob)
    U.out(f'== 캡처 {os.path.basename(PPTX)} {PAGE}쪽 {im.size} SHA1 {hashlib.sha1(im.blob).hexdigest()}')
    return [{'file': 'captures/' + fn, 'from': f'{os.path.basename(PPTX)} {PAGE}쪽'}]


U.rcsv, U.db, U.find_captures = rcsv, db, find_captures
U.asis_id_of = lambda sid: (BASE, 'AS-IS 화면 DMF0043_Contribute_View')
cmd = sys.argv[1]
part = sys.argv[2] if len(sys.argv) > 2 else 'all'
if cmd == 'prep':
    import ops_tobe
    T = ops_tobe.TobeDB
    _init = T.__init__

    def init(self, *a, **k):
        _init(self, *a, **k)
        self.meta[SID] = [w for w in self.meta.get(BASE, []) if w['sheet'] in WIRE and (w['sheet'], w['btn']) not in NOT_USED]
    T.__init__ = init
    rc = U.cmd_prep(SID, refresh=False)
elif cmd == 'check':
    rc = U.cmd_check(SID, part)
else:
    rc = 0
    for p in (['analysis', 'design'] if part == 'all' else [part]):
        rc = rc or U.cmd_build(SID, p)
sys.exit(rc)
