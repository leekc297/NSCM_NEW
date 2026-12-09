# -*- coding: utf-8 -*-
"""fe_mapping_check.py 시험. 실행: python tools/Role/fe/test_fe_mapping_check.py"""
from __future__ import annotations

import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fe_mapping_check as mc  # noqa: E402

MAP_REL = 'nscm-fe/features/demand/src/pages/mkt-fcst/__asis-mapping__.md'


class TestDMF0003(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = mc.check(mc.read_fixlists(['DMF0003']))
        cls.by_row = {r['row_id']: r for r in cls.rows}

    def test_mapping_file(self):
        p = mc.mapping_file('DMF0003')
        self.assertIsNotNone(p)
        self.assertTrue(p.replace('\\', '/').endswith(MAP_REL.split('nscm-fe/')[1]))

    def test_cboas_excluded_line_606(self):
        r = self.by_row['V-a1348885']
        self.assertEqual(r['target'], '조회조건 cboAS')
        self.assertEqual(r['매핑 판정'], '제외')
        self.assertEqual(r['매핑 파일:라인'], f'{MAP_REL}:606')
        self.assertEqual(r['매핑 키'], 'HANDLER:cboAS_CheckedChanged')
        self.assertEqual(r['불일치 여부'], 'Y')

    def test_four_mismatch_rows(self):
        got = sorted(r['원본'] for r in self.rows if r['불일치 여부'] == 'Y')
        want = sorted(f'Doc/verify/DMF0003/fixlist.csv:{n}' for n in (3, 4, 7, 192))
        self.assertEqual(got, want)

    def test_handler_row_192(self):
        r = self.by_row['T-3a6f97cf']
        self.assertEqual(r['매핑 키'], 'HANDLER:chkColor_CheckedChanged')
        self.assertEqual(r['매핑 판정'], '구현')
        self.assertEqual(r['고른 방법'], 'HANDLER 키')

    def test_label_only_target_no_token(self):
        self.assertEqual(self.by_row['V-dba4ba2f']['불일치 여부'], '토큰 없음')  # 조회조건 Item Type


class TestUnit(unittest.TestCase):
    def test_tokens(self):
        h, c = mc.tokens('chkColor / Color', 'HANDLER:chkColor_CheckedChanged')
        self.assertEqual(h, ['chkColor_CheckedChanged'])
        self.assertEqual(c, ['chkColor'])
        self.assertEqual(mc.tokens('조회조건 Item Type', 'AS-IS 패널 clbItemType'), ([], []))

    def test_pick_order_and_judge(self):
        md = ('| ID | 원문 | TO-BE | 비고 | 판정 |\n|---|---|---|---|---|\n'
              '| E05-2 | cboAS=사문 | x |  | 구현 |\n'
              '| 22 | cboAS_CheckedChanged | L6871 | ✅ |\n'
              '| HANDLER:cboAS_CheckedChanged | AS-IS | | 사문 | **제외** |\n')
        with tempfile.NamedTemporaryFile('w', suffix='.md', delete=False, encoding='utf-8') as f:
            f.write(md)
            p = f.name
        try:
            rows = mc.mapping_rows(p)
            self.assertEqual([r['line'] for r in rows], [3, 5])
            r, tok, how = mc.pick(rows, [], ['cboAS'])
            self.assertEqual((r['line'], r['judge'], how), (5, '제외', '컨트롤 HANDLER 키'))
            r, tok, how = mc.pick(rows, [], ['cboASX'])
            self.assertIsNone(r)
        finally:
            os.unlink(p)


if __name__ == '__main__':
    unittest.main(verbosity=2)
