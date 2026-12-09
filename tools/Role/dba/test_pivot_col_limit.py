#!/usr/bin/env python3
"""pivot_col_limit.py 시험. 실행: python tools/Role/dba/test_pivot_col_limit.py"""
import pathlib, sys, tempfile, unittest

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE))
import pivot_col_limit as pcl  # noqa: E402

PKG96 = ROOT / '_artifacts' / '_diagnostics' / 'SCP0096_SUPP2_20261020' / 'DB_PKG_SCP0096_PACKAGE_BODY.sql'

SYNTH = """CREATE OR REPLACE PACKAGE BODY PKG_T AS
  PROCEDURE P_CODE(O OUT SYS_REFCURSOR) IS
    V_COLS VARCHAR2(32767);
    CURSOR C_ITEM IS SELECT CODE FROM SCM_MST_CODE WHERE GRP = 'X';
  BEGIN
    FOR R IN C_ITEM LOOP
      V_COLS := V_COLS || ', SUM(CASE WHEN CD = ''' || R.CODE || ''' THEN QTY END) AS Q_' || R.CODE
                       || ', SUM(CASE WHEN CD = ''' || R.CODE || ''' THEN AMT END) AS A_' || R.CODE;
    END LOOP;
    OPEN O FOR 'SELECT ITEM_ID, ITEM_NAME' || V_COLS || ', CAST(1 AS NUMBER) AS TOT FROM T GROUP BY ITEM_ID, ITEM_NAME';
  END P_CODE;
  PROCEDURE P_NONE IS
    V_S VARCHAR2(100);
  BEGIN
    FOR I IN 1 .. 3 LOOP
      V_S := V_S || ',' || I;   -- 별칭 없음: 탐지 대상 아님
    END LOOP;
  END P_NONE;
END PKG_T;
/
"""


SYNTH_LOB = """CREATE OR REPLACE PACKAGE BODY PKG_L AS
  PROCEDURE P_LOB(P_FR VARCHAR2, P_TO VARCHAR2, O OUT SYS_REFCURSOR) IS
    V_PIVOT CLOB; V_SQL CLOB;
  BEGIN
    DBMS_LOB.CREATETEMPORARY(V_PIVOT, TRUE);
    FOR C IN (SELECT BASIS_YYYYMMDD AS YYYYMMDD FROM SCM_SYS_CALENDAR_M
               WHERE BASIS_YYYYMMDD BETWEEN P_FR AND P_TO) LOOP
      DBMS_LOB.APPEND(V_PIVOT, ', SUM(CASE WHEN D = ''' || C.YYYYMMDD || ''' THEN Q END) AS D_' || C.YYYYMMDD);
    END LOOP;
    DBMS_LOB.CREATETEMPORARY(V_SQL, TRUE);
    DBMS_LOB.APPEND(V_SQL,
         'SELECT A.K1' || CHR(10)
      || '     , A.K2' || CHR(10)
--    || '     , A.OLD_COL' || CHR(10)
      /* || '     , A.OLD2' */
      || '     , A.K3' || CHR(10));
    DBMS_LOB.APPEND(V_SQL, V_PIVOT);
    DBMS_LOB.APPEND(V_SQL, ', MAX(A.K4) AS K4 FROM T A GROUP BY A.K1, A.K2, A.K3');
    OPEN O FOR V_SQL;
  END P_LOB;
END PKG_L;
/
"""


SYNTH_BRANCH = """CREATE OR REPLACE PACKAGE BODY PKG_B AS
  PROCEDURE P_BR(P_PN NUMBER, O OUT SYS_REFCURSOR) IS
    V_SQL CLOB; V_SUM CLOB; V_SUM2 CLOB; V_USER_COLS VARCHAR2(4000) := 'A, B';
  BEGIN
    FOR R IN (SELECT CODE FROM SCM_MST_CODE) LOOP
      V_SUM := V_SUM || ', SUM(CASE WHEN C = ''' || R.CODE || ''' THEN Q END) AS C_' || R.CODE;
    END LOOP;
    DBMS_LOB.APPEND(V_SQL, 'SELECT OLD1, OLD2, OLD3 FROM X');
    EXECUTE IMMEDIATE V_SQL;
    DBMS_LOB.TRIM(V_SQL, 0);
    DBMS_LOB.APPEND(V_SQL, 'SELECT ' || V_USER_COLS || CHR(10) || ', K1');
    IF P_PN > 0 THEN
      DBMS_LOB.APPEND(V_SQL, V_SUM2);
      DBMS_LOB.APPEND(V_SQL, ', Z1, Z2 FROM T2');
    ELSE
      DBMS_LOB.APPEND(V_SQL, V_SUM);
      DBMS_LOB.APPEND(V_SQL, ', K2 FROM T1 GROUP BY A, B');
    END IF;
    OPEN O FOR V_SQL;
  END P_BR;
END PKG_B;
/
"""


class T(unittest.TestCase):
    def test_trim_reset_branch_and_var_cols(self):
        with tempfile.TemporaryDirectory() as d:
            p = pathlib.Path(d) / 'pkg_b.sql'
            p.write_text(SYNTH_BRANCH, encoding='utf-8')
            rows = pcl.main(['--file', str(p), '--out', str(pathlib.Path(d) / 'o.csv')])
        self.assertEqual(len(rows), 1, rows)
        r = rows[0]
        self.assertEqual(r['COL_VAR'], 'V_SUM')
        self.assertEqual(r['FIXED_PRE'], 2)    # V_USER_COLS(1칸으로 셈), K1 / TRIM 앞 OLD1~3, IF 갈래 V_SUM2 제외
        self.assertEqual(r['FIXED_POST'], 1)   # K2 / Z1, Z2 제외
        self.assertIn('V_USER_COLS', r['NOTE'])

    def test_lob_chain_and_comments(self):
        with tempfile.TemporaryDirectory() as d:
            p = pathlib.Path(d) / 'pkg_l.sql'
            p.write_text(SYNTH_LOB, encoding='utf-8')
            rows = pcl.main(['--file', str(p), '--out', str(pathlib.Path(d) / 'o.csv')])
        self.assertEqual(len(rows), 1, rows)
        r = rows[0]
        self.assertEqual(r['FIXED_PRE'], 3)   # 주석 2줄 제외
        self.assertEqual(r['FIXED_POST'], 1)
        self.assertEqual(r['MAX_ITER'], 996)
        self.assertEqual(r['SOURCE_KIND'], '달력 기간')

    def test_scp0096(self):
        with tempfile.TemporaryDirectory() as d:
            rows = pcl.main(['--file', str(PKG96), '--out', str(pathlib.Path(d) / 'o.csv')])
        self.assertEqual(len(rows), 1, rows)
        r = rows[0]
        self.assertEqual(r['PROCEDURE'], 'P_SCP0096_GET_SHIPMENT_WORKING_DAY_OSP')
        self.assertEqual(r['FIXED_COLS'], 6)
        self.assertEqual(r['COLS_PER_ITER'], 1)
        self.assertEqual(r['MAX_ITER'], 994)
        self.assertEqual(r['UNIT'], '일')
        self.assertEqual(r['SOURCE_KIND'], '달력 기간')
        self.assertEqual(r['LOOP_LINE'], 271)
        self.assertEqual(r['APPEND_LINES'], '277')
        self.assertIn('SCM_SYS_CALENDAR_M', r['SOURCE'])
        # 실측: 989일 성공, 1048일 실패
        self.assertTrue(989 <= r['MAX_ITER'] < 1048)

    def test_synthetic_cursor_two_cols(self):
        with tempfile.TemporaryDirectory() as d:
            p = pathlib.Path(d) / 'pkg_t.sql'
            p.write_text(SYNTH, encoding='utf-8')
            rows = pcl.main(['--file', str(p), '--out', str(pathlib.Path(d) / 'o.csv')])
        self.assertEqual(len(rows), 1, rows)
        r = rows[0]
        self.assertEqual(r['PROCEDURE'], 'P_CODE')
        self.assertEqual(r['COLS_PER_ITER'], 2)
        self.assertEqual(r['FIXED_PRE'], 2)
        self.assertEqual(r['FIXED_POST'], 1)
        self.assertEqual(r['MAX_ITER'], (1000 - 3) // 2)
        self.assertEqual(r['SOURCE_KIND'], '코드 목록')
        self.assertIn('C_ITEM', r['SOURCE'])
        self.assertIn('SCM_MST_CODE', r['SOURCE'])


if __name__ == '__main__':
    unittest.main(verbosity=2)
