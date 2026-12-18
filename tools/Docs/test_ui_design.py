# -*- coding: utf-8 -*-
"""ui_design 자기 시험: 임시 폴더에 작은 화면 자료를 만들어 검사, Excel 생성, 결과 확인. DB 와 공용 폴더를 쓰지 않음"""
import json, os, sys, tempfile
import ui_design as U

ok = True


def chk(n, c, x=''):
    global ok
    print('PASS' if c else 'FAIL', n, x)
    ok = ok and bool(c)


def main():
    from PIL import Image
    import openpyxl
    t = tempfile.mkdtemp(prefix='uid_'); os.environ['UIDESIGN_DIR'] = os.path.join(t, 'w'); os.environ['UIDESIGN_OUT'] = os.path.join(t, 'o')
    sid = 'ZZZ0001'; d = U.wdir(sid); fx = os.path.join(d, 'facts'); os.makedirs(os.path.join(d, 'captures'))
    Image.new('RGB', (1900, 900), (240, 240, 240)).save(os.path.join(d, 'captures', sid + '.png'))
    U.wj(os.path.join(d, 'plan.json'), {'id': sid, 'name': 'Test UI', 'menuPath': 'A > B', 'route': 'a/b', 'asisId': 'ZZZ0001', 'author': '홍길동', 'date': '2026-11-30', 'captures': [{'file': f'captures/{sid}.png', 'from': 'x'}], 'pageFiles': ['nscm-fe/x/y.tsx'], 'pageDir': ''})
    U.wcsv(os.path.join(fx, 'wiring.csv'), [{'sheet': 'main', 'btn': 'SEARCH', 'proc': 'PKG_Z.P_GET', 'params': 'a', 'write': '', 'read': 'T1', 'source': 'Y'}], ['sheet', 'btn', 'proc', 'params', 'write', 'read', 'source'])
    G = ['sheet_name', 'column_name', 'column_label_name', 'input_tp_cd', 'visible_flag', 'fixed_flag', 'division_id']
    U.wcsv(os.path.join(fx, 'grid.csv'), [dict(zip(G, r)) for r in (('main', 'COL1', 'Col 1', 'IM', 'Y', 'Y', '40,81'), ('main', 'COL2', 'Col 2', 'S', 'Y', 'N', ''), ('main', 'HID1', 'Hid', 'S', 'N', 'N', ''))], G)
    U.wcsv(os.path.join(fx, 'auth.csv'), [{'group': g, 'groupName': g, 'sheet': 'main', 'btn': 'SEARCH'} for g in ('ADMIN', 'USER')], ['group', 'groupName', 'sheet', 'btn'])
    U.wcsv(os.path.join(fx, 'asis_diff.csv'), [], ['file', 'lines', 'result'])
    C = ['id', 'kind', 'key', 'name', 'detail', 'ref']
    U.wcsv(os.path.join(fx, 'asis_items.csv'), [{'id': 'AC001', 'kind': 'C', 'key': 'x', 'name': 'F.x', 'detail': '콤보'}, {'id': 'AB001', 'kind': 'B', 'key': 'SaveButton', 'name': 'F.SaveButton'}], C)
    U.wcsv(os.path.join(fx, 'tobe_items.csv'), [{'id': 'T' + k + '001', 'kind': k, 'key': v, 'name': v, 'detail': '문구'} for k, v in (('W', 'main/SEARCH'), ('B', 'main/SEARCH'), ('G', 'main'), ('M', 'MSG00001'), ('E', 'onClick'), ('P', 'AModal'))], C)
    c = os.path.join(d, 'content')
    an = {'purpose': '시험 자료 조회', 'overview': ['조회 화면', '그리드 1개', '저장 없음'], 'flow': [{'step': '1', 'name': '조회', 'desc': '조회함', 'here': True}], 'flowSummary': '앞 단계 없음', 'sps': {'PKG_Z.P_GET': '조회함'}, 'tables': {'T1': '원장'}, 'saveTargets': [],
          'rules': [{'axis': 'Division', 'item': 'COL1', 'rule': '40, 81 만 표시'}], 'combos': [], 'issues': [{'item': '확인할 것', 'rule': '확인 필요'}],
          'changes': [{'category': '조회', 'title': '조회', 'asis': '조회함', 'tobe': '조회함', 'status': '동일', 'src': ['PKG_Z.P_GET'], 'ids': ['AC001']}, {'category': '저장', 'title': '저장', 'asis': '저장 단추 있음', 'status': '제외', 'note': '조회 화면', 'ids': ['AB001']}]}
    de = {'layout': [{'file': f'captures/{sid}.png', 'title': '메인', 'areas': [{'no': 1, 'x': .1, 'y': .1, 'name': '조회 조건', 'desc': ['콤보 1개']}, {'no': 2, 'x': .1, 'y': .5, 'name': '그리드', 'desc': ['조회 전용']}]}],
          'popups': [{'ids': ['TP001'], 'name': 'A', 'entry': '더블클릭', 'desc': ['목록']}], 'conditions': [{'name': 'X', 'type': '콤보', 'behavior': '조회 조건'}],
          'functions': [{'category': '조회', 'name': '조회', 'trigger': 'Search(F5)', 'ids': ['TE001', 'TB001'], 'checks': [{'ids': ['TM001'], 'cond': '조건 없음', 'action': '조회하지 않음'}], 'steps': ['조건을 읽음', '조회 결과를 표시함'], 'proc': ['PKG_Z.P_GET'], 'result': ['그리드에 표시함']}],
          'grids': {'main': {'title': 'Main', 'summary': ['행 1건'], 'groups': [{'name': '키', 'edit': '신규 행만 입력', 'columns': ['COL1'], 'rule': '콤보로 고름'}, {'name': '값', 'edit': '조회', 'columns': ['COL2']}]}}}

    def put(a, e):
        U.wj(os.path.join(c, 'analysis.json'), a); U.wj(os.path.join(c, 'design.json'), e)
    cp = lambda o: json.loads(json.dumps(o))
    put(an, de)
    chk('채운 내용 = 분석 검사 통과', U.cmd_check(sid, 'analysis') == 0); chk('채운 내용 = 설계 검사 통과', U.cmd_check(sid, 'design') == 0)

    def bad(word, a=None, e=None):
        put(a or an, e or de); D = U.Data(sid); r = U.check_analysis(D) + U.check_design(D); return any(word in x for x in r)
    b = cp(an); b['changes'].pop(); chk('AS-IS 항목 빠짐 = FAIL', bad('빠짐: AB001', a=b))
    b = cp(an); b['changes'][0]['ids'].append('AB001'); chk('AS-IS 항목 두 번 = FAIL', bad('2번 나옴: AB001', a=b))
    b = cp(an); b['changes'][0]['src'] = ['features/none.tsx']; chk('없는 근거 파일 = FAIL', bad('src', a=b))
    b = cp(an); b['purpose'] = '조회함 (L123)'; chk('소스 줄 번호 = FAIL', bad('줄 번호', a=b))
    b = cp(an); b['purpose'] = '원장 전수 실측 자료 조회'; chk('AI 느낌 단어 = FAIL', bad('쓰지 않는 말 «실측»', a=b))
    b = cp(de); b['functions'][0]['steps'] = ['handleSearch 로 조회함']; chk('소스 함수 이름 = FAIL', bad('소스 함수 이름', e=b))
    b = cp(de); b['functions'][0]['steps'] = ['조회 조건을 읽어 조회 프로그램을 호출함 ' * 8]; chk('긴 칸 = FAIL', bad('기준 130자', e=b))
    b = cp(de); b['functions'][0]['steps'] = ['조회 조건의 값을 읽어 조회 프로그램을 부름'] * 3; chk('같은 문장 반복 = FAIL', bad('반복', e=b))
    b = cp(de); b['functions'][0]['ids'] = []; chk('동작, 버튼 빠짐 = FAIL', bad('설계에 빠짐', e=b))
    b = cp(de); b['functions'][0]['checks'] = []; chk('메시지 빠짐 = FAIL', bad('TM001', e=b))
    b = cp(de); b['functions'][0]['checks'].append({'msg': ['MSG99999999'], 'cond': '공용', 'action': '표시'}); chk('없는 공용 메시지 = FAIL', bad('메시지 마스터에 없음', e=b))
    b = cp(de); b['functions'][0]['checks'].append({'cond': '근거 없음', 'action': '표시'}); chk('메시지 없는 확인 = FAIL', bad('중 하나가 있어야 함', e=b))
    b = cp(an); b['changes'][0]['src'].append('없는/파일.tsx'); chk('근거 중 하나라도 없으면 FAIL', bad('src', a=b))
    b = cp(de); b['functions'][0]['proc'] = []; chk('기능에 연결되지 않은 프로그램 = FAIL', bad('연결되지 않은 프로그램', e=b))
    b = cp(de); b['functions'][0]['category'] = '이벤트'; chk('분류 값 아님 = FAIL', bad('category 값 아님', e=b))
    b = cp(de); b['layout'][0]['areas'][0]['x'] = 1.4; chk('번호 위치 범위 밖 = FAIL', bad('위치', e=b))
    b = cp(de); b['layout'][0]['areas'][1].update(x=.1, y=.11); chk('번호 겹침 = FAIL', bad('겹침', e=b))
    b = cp(de); b['popups'] = []; chk('팝업 빠짐 = FAIL', bad('TP001', e=b))
    b = cp(de); b['grids']['main']['groups'].pop(); chk('표시 컬럼 빠짐 = FAIL', bad('빠진 표시 컬럼: COL2', e=b))
    b = cp(an); b['sps'] = {}; chk('프로그램 설명 빠짐 = FAIL', bad('sps', a=b))
    b = cp(an); b['changes'].pop(); put(b, de); chk('검사 실패면 Excel 을 만들지 않음', U.cmd_build(sid, 'analysis') == 3 and not os.path.isdir(os.path.join(t, 'o', '화면분석서', 'x')) and not os.path.exists(os.path.join(t, 'o', '화면분석서', f'{sid}_TestUI_분석서_v1.0.xlsx')))
    put(an, de)
    chk('분석서 생성', U.cmd_build(sid, 'analysis') == 0); chk('설계서 생성', U.cmd_build(sid, 'design') == 0)
    f1 = os.path.join(t, 'o', '화면분석서', f'{sid}_TestUI_분석서_v1.0.xlsx'); f2 = os.path.join(t, 'o', '화면설계서', f'{sid}_TestUI_UI설계서_v1.0.xlsx')
    chk('파일 이름', os.path.exists(f1) and os.path.exists(f2))
    w2 = openpyxl.load_workbook(f2); chk('설계서 첫 시트 개정이력 + 본문 8시트(확인 필요 시트 없음), 캡처 그림 1개', len(w2.sheetnames) == 9 and w2.sheetnames[0] == '개정이력' and '확인 필요' not in w2.sheetnames and len(w2['2.화면 구성']._images) == 1, ','.join(w2.sheetnames))
    V = lambda s: '\n'.join(str(v) for r in w2[s].iter_rows(values_only=True) for v in r if v)
    chk('입력 구분 표기, 숨김 컬럼 한 줄', '신규 행만 필수 입력' in V('5.그리드') and '숨김 1개' in V('5.그리드') and 'HID1' in V('5.그리드'))
    chk('메시지 시트 = 문구, 기능', 'MSG00001' in V('6.메시지') and 'F01 조회' in V('6.메시지')); chk('개정이력 항목과 첫 행', [list(r[1:6]) for r in w2['개정이력'].iter_rows(values_only=True) if r[1]][1:3] == [U.REV_COLS, ['1.0', '2026-11-30', '최초 작성', '홍길동', None]])
    chk('기능 목록에서 기능 정의로 이동', any(x.hyperlink and '4.기능 정의' in (x.hyperlink.location or x.hyperlink.ref or x.hyperlink.target or '') for r in w2['1.개요'].iter_rows() for x in r))
    w1 = openpyxl.load_workbook(f1); chk('분석서 본문 5시트, 부록 항목 목록', len([x for x in w1.sheetnames if x[0].isdigit()]) == 5 and '부록.AS-IS 항목' in w1.sheetnames and '확인 필요' in w1.sheetnames, ','.join(w1.sheetnames))
    chk('분석서 첫 시트 개정이력, 항목과 첫 행', w1.sheetnames[0] == '개정이력' and [list(r[1:6]) for r in w1['개정이력'].iter_rows(values_only=True) if r[1]][1:3] == [U.REV_COLS, ['1.0', '2026-11-30', '최초 작성', '홍길동', None]], w1.sheetnames[0])
    w1.remove(w1['개정이력']); fx1 = os.path.join(t, 'norev.xlsx'); w1.save(fx1); chk('분석서에 개정이력이 없으면 결과 검사 실패', '첫 시트가 개정이력이 아님' in U.verify_book(fx1, 'analysis', U.Data(sid)))
    chk('분석서를 다시 만들면 앞 판 이력을 이어 적음', U.cmd_build(sid, 'analysis') == 0 and [r[1] for r in openpyxl.load_workbook(f1.replace('v1.0', 'v2.0'))['개정이력'].iter_rows(min_row=4, values_only=True) if r[1]] == ['1.0', '2.0'])
    P1 = U.rj(os.path.join(d, 'plan.json')); U.wj(os.path.join(d, 'plan.json'), dict(P1, author='')); chk('작성자 입력이 없으면 분석서를 만들지 않음', U.cmd_build(sid, 'analysis') == 3); U.wj(os.path.join(d, 'plan.json'), P1)
    chk('다시 만들면 v2, 이전 판은 old', U.cmd_build(sid, 'design') == 0 and os.path.exists(f2.replace('v1.0', 'v2.0')) and os.path.exists(os.path.join(os.path.dirname(f2), 'old', os.path.basename(f2))))
    U.wj(os.path.join(d, '_inputs.json'), {'author': '김개발', 'date': '2026-12-05'}); U.cmd_build(sid, 'design'); U.cmd_build(sid, 'analysis')
    w5 = openpyxl.load_workbook(f1.replace('v1.0', 'v3.0')); chk('작성자, 작성일 = VMW 입력값(준비 뒤에 바꿔도 반영)', [list(r[1:6]) for r in w5['개정이력'].iter_rows(min_row=4, values_only=True) if r[1]][2][1:4:2] == ['2026-12-05', '김개발'])
    w4 = openpyxl.load_workbook(f2.replace('v1.0', 'v3.0')); chk('설계서 v3 개정이력 = 최초 작성 1행, 앞 판 작성일, 작성자 유지(R615)', [list(r[1:6]) for r in w4['개정이력'].iter_rows(min_row=4, values_only=True) if r[1]] == [['1.0', '2026-11-30', '최초 작성', '홍길동', None]])
    P0 = U.rj(os.path.join(d, 'plan.json')); U.wj(os.path.join(d, 'plan.json'), dict(P0, author='')); os.remove(os.path.join(d, '_inputs.json')); chk('작성자 입력이 없으면 만들지 않음', U.cmd_build(sid, 'design') == 3); U.wj(os.path.join(d, 'plan.json'), P0)
    w3 = openpyxl.load_workbook(os.path.join(os.path.dirname(f2), 'old', os.path.basename(f2).replace('v1.0', 'v2.0'))); chk('설계서 새 판 = 최초 작성 1행만(R615)', [r[1] for r in w3['개정이력'].iter_rows(min_row=4, values_only=True) if r[1]] == ['1.0'])
    chk('화면 ID 형식', all(U.ID_RX.match(x) for x in ('DMF0020', 'DMF0043_01', 'SYS0010')) and not U.ID_RX.match('../x'))
    print('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
