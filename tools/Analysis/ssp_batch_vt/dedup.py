# -*- coding: utf-8 -*-
"""중복 정리(2026-11-30 사용자). DROP = 실행까지 같은 케이스(확인 항목은 남는 케이스에 합침), MERGE = 목록 1행으로 보이는 같은 지점의 값 변형, APART = 원문 줄은 같으나 다른 지점"""
DROP = {
    'CUTOFF-51': ('CUTOFF-13', '변경과 실행이 같음. 문자 57 확인은 CUTOFF-13 에 있음'),
    'P40-31': ('P40-12', '변경과 실행이 같음. 문자 52 확인은 P40-12 에 있음'),
    'P40-32': ('P40-16', '변경과 실행이 같음. 문자 45 미호출 확인을 P40-16 에 합침'),
    'PACKER-31': ('PACKER-12', '변경과 실행이 같음. 문자 45 확인은 PACKER-12 에 있음'),
    'EE-09': ('EE-07', '변경과 실행이 같음. 문자 52 확인을 EE-07 에 합침'),
    'ALLESS-26': ('ALLESS-22', '변경과 실행이 같음. 문자 45 확인을 ALLESS-22 에 합침'),
}
ADD = {'P40-16': [('sms', 0, 0)], 'EE-07': [('sms', 1, 1)], 'ALLESS-22': [('sms', 1, 1)]}
TITLE = {'CUTOFF-13': ', 문자 57', 'P40-12': ', 문자 52', 'P40-16': ', 문자 45 는 부르지 않음(주석)', 'PACKER-12': ', 문자 45', 'EE-07': ', 문자 52', 'ALLESS-22': ', 문자 45'}
MERGE = [('RCV_WMS-02', 'RCV_WMS-03'), ('RCV_MES-02', 'RCV_MES-03'), ('RCV_MES-13', 'RCV_MES-14'), ('RCV_MES-24', 'RCV_MES-25'), ('ALLESS-21', 'ALLESS-28'), ('MAIL-03', 'MAIL-04'), ('MAIL-13', 'MAIL-14'), ('MAIL-20', 'MAIL-21'), ('MAIL-32', 'MAIL-33')]
APART = {
    'CUTOFF-20': 'WA 법인 FP 전송 SP 자체 오류(품목 OPERATION_GROUP 비움). CUTOFF-21 과 같은 줄이나 오류 지점이 다름',
    'CUTOFF-21': 'WA 법인 FP 전송 뒤 메일 하위 SP 오류(ORA-01841). CUTOFF-20 과 같은 줄이나 오류 지점이 다름',
    'SEND-05': '대상 테이블 HISTORY_SEQ 9999999999 1건으로 비교 거짓. SEND-07 과 같은 줄이나 MAX 값이 있음',
    'SEND-07': '대상 테이블이 비어 MAX 가 NULL. 강제 방법 없음(전체 DELETE 금지). SEND-05 와 같은 줄이나 원인이 다름',
    'ERP-13': '입고 문서 2건(ZZD1, ZZD2)이면 새 문서 수신이 ORA-00001, 배치 전체 원복(종류 2). ERP-14 와 같은 MERGE 조건이나 결과가 다름',
    'ERP-14': '입고 문서 1건(ZZD1)이면 둘째 문서가 앞 문서 행을 덮어씀(종류 1). ERP-13 과 같은 MERGE 조건이나 결과가 다름',
}


def apply(cs):
    out = []
    for x in cs:
        if x['id'] in DROP:
            continue
        if x['id'] in ADD and not x.get('_merged'):
            x['steps'] = list(x['steps']) + ADD[x['id']]
        if x['id'] in TITLE and not x.get('_merged'):
            x['title'] += TITLE[x['id']]; x['expect'] += TITLE[x['id']].replace(',', '. 확인 추가:', 1)
        x['_merged'] = True; out.append(x)
    return out


def rows(cs):
    """목록 1행 = VALIDATION 1지점. 반환 [(대표, [케이스...])], 대조 케이스는 따로"""
    import re
    ctl = [x for x in cs if x['title'].startswith('대조')]; rest = [x for x in cs if not x['title'].startswith('대조')]
    key = {}
    for a in MERGE:
        for i in a:
            key[i] = ('M',) + a
    g, order = {}, []
    for x in rest:
        k = key.get(x['id']) or (('A', x['id']) if x['id'] in APART or x.get('skip') else (x['sp'], x['kind'], re.sub(r'\s+', '', str(x['line']))))
        if k not in g:
            g[k] = []; order.append(k)
        g[k].append(x)
    return [(g[k][0], g[k]) for k in order], ctl
