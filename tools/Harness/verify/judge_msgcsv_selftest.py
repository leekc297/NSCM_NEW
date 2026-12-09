# -*- coding: utf-8 -*-
"""judge.py --msg-csv 자기 시험(20261209094609_SELF).
I1(문구 코드 KO/EN/CN 등록), I4(같은 유형, KO, EN 문구 중복 채번)를 DB 대신 msg_master.csv 형식 스냅샷으로 판정하는지 확인함.
  사례 1 = 3개 언어 등록 PASS, 사례 2 = CN 없음 FAIL, 사례 3 = 앞선 같은 문구 코드 FAIL, 사례 4 = 인자 없음 + --no-db = None(종전 동작)
사용: python -u tools/Harness/verify/judge_msgcsv_selftest.py  · 종료 코드 0 = 전부 통과
"""
import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import judge  # noqa: E402

HEAD = 'msg_id,lang_cd,msg_nm,msg_desc,msg_tp_cd,use_yn,created_by,creation_date,last_updated_by,last_update_date\n'
SRC = {os.path.join(judge.ROOT, 'x', 'Page.tsx'): "const a = t('LBL90002', '_Item');\n"}


def W(d, name, body):
    p = os.path.join(d, name)
    with open(p, 'w', encoding='utf-8-sig', newline='') as f:
        f.write(HEAD + body)
    return p


def row(mid, lang, nm, use='Y'):
    return f'{mid},{lang},{nm},,LBL,{use},SYSTEM,,,\n'


def main():
    ok_n, fail = 0, []

    def chk(cond, name, got):
        nonlocal ok_n
        if cond:
            ok_n += 1
            print(f'  PASS {name}')
        else:
            fail.append(name)
            print(f'  FAIL {name} · {got}')

    with tempfile.TemporaryDirectory() as d:
        full = W(d, 'full.csv', row('LBL90002', 'KO', '품목') + row('LBL90002', 'EN', 'Item') + row('LBL90002', 'CN', '物料'))
        no_cn = W(d, 'nocn.csv', row('LBL90002', 'KO', '품목') + row('LBL90002', 'EN', 'Item') + row('LBL90002', 'CN', '物料', 'N'))
        dup = W(d, 'dup.csv', row('LBL90001', 'KO', ' 품목 ') + row('LBL90001', 'EN', 'Item') + row('LBL90001', 'CN', '物料')
                + row('LBL90002', 'KO', '품목') + row('LBL90002', 'EN', 'Item') + row('LBL90002', 'CN', '物料'))
        try:
            judge.MSG_CSV = full
            r1, e1 = judge.meta_i1(SRC, False)
            r4, e4 = judge.meta_i4(SRC, False)
            chk(r1 is True and r4 is True and '스냅샷 full.csv 기준' in e1 and '스냅샷 full.csv 기준' in e4, '사례 1 3개 언어 등록 = I1 PASS, I4 PASS', (r1, e1, r4, e4))
            judge.MSG_CSV = no_cn
            r1, e1 = judge.meta_i1(SRC, False)
            chk(r1 is False and 'LBL90002(CN 없음' in e1, '사례 2 CN 행 use_yn=N = I1 FAIL', (r1, e1))
            judge.MSG_CSV = dup
            r4, e4 = judge.meta_i4(SRC, False)
            chk(r4 is False and 'LBL90002↔LBL90001' in e4, '사례 3 앞선 같은 문구 코드 LBL90001 = I4 FAIL', (r4, e4))
            judge.MSG_CSV = None
            r1, e1 = judge.meta_i1(SRC, False)
            r4, e4 = judge.meta_i4(SRC, False)
            chk(r1 is None and r4 is None and 'DB 미조회(--no-db)' in e1 and 'DB 미조회(--no-db)' in e4, '사례 4 인자 없음 + --no-db = None(종전 동작)', (r1, e1, r4, e4))
        finally:
            judge.MSG_CSV = None
    print(f'PASS {ok_n} FAIL {len(fail)}')
    return 1 if fail else 0


if __name__ == '__main__':
    sys.exit(main())
