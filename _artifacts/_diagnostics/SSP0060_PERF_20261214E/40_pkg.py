# 클라우드 이관 패키지(SSP0060 V3). 공용 build 는 SSP0046_SSP0060_PERF_20261214/40_pkg.py 것을 씀
import pathlib,json
B=pathlib.Path(__file__).resolve().parent; t=(B.parent/'SSP0046_SSP0060_PERF_20261214/40_pkg.py').read_text(encoding='utf-8')
g={'__file__':str(B/'40_pkg.py')}; exec(t[:t.index('# ---- SSP0046:')].replace("dt='20261214'","dt='20261214_V3'"),g)
a=g['rd'](B/'PKG_SSP0060.BODY.ASIS.sql'); P=json.load(open(B/'pairs.json',encoding='utf-8'))
def run(days,rep): return f"""DECLARE
  V_PS VARCHAR2(8); V_TO VARCHAR2(8);
  RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; T0 NUMBER; L0 NUMBER; P0 NUMBER; N1 NUMBER; CUR_ID NUMBER;
  FUNCTION ST(P_NM VARCHAR2) RETURN NUMBER IS V NUMBER;
  BEGIN
    EXECUTE IMMEDIATE 'SELECT M.VALUE FROM V$MYSTAT M, V$STATNAME N WHERE N.STATISTIC# = M.STATISTIC# AND N.NAME = :1' INTO V USING P_NM;
    RETURN V;
  EXCEPTION WHEN OTHERS THEN RETURN NULL;   /* V$ 조회 권한이 없으면 블록 수를 빈 값으로 표시 */
  END;
  PROCEDURE S0 IS BEGIN T0 := DBMS_UTILITY.GET_TIME; L0 := ST('session logical reads'); P0 := ST('physical reads'); END;
  PROCEDURE S1(P_NM VARCHAR2) IS
  BEGIN
    CUR_ID := DBMS_SQL.TO_CURSOR_NUMBER(RC1); N1 := 0;
    WHILE DBMS_SQL.FETCH_ROWS(CUR_ID) > 0 LOOP N1 := N1 + 1; END LOOP;
    DBMS_SQL.CLOSE_CURSOR(CUR_ID);
    DBMS_OUTPUT.PUT_LINE(P_NM || ' ' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9990.00') || '초, 행 ' || N1 || ', 읽은 블록 ' || (ST('session logical reads') - L0) || ', 디스크 블록 ' || (ST('physical reads') - P0));
    ROLLBACK;
  END;
BEGIN
  FOR D IN ({' UNION ALL '.join(f"SELECT {x} AS N FROM DUAL" for x in days)}) LOOP
    V_PS := TO_CHAR(SYSDATE - D.N, 'YYYYMMDD'); V_TO := TO_CHAR(SYSDATE - D.N + 14, 'YYYYMMDD');
    FOR C IN (SELECT '81' AS DIV, 'WA00' AS CO FROM DUAL UNION ALL SELECT '82', 'MI00' FROM DUAL) LOOP
      FOR K IN 1 .. {rep} LOOP
        S0;
        PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN(C.DIV, C.CO, NULL, V_PS, V_PS, V_TO, NULL, NULL, 'perfchk', 'SSP0060', 'Shipment Plan', 'Y', RC1, RC2);
        S1('[SHIPMENT_PLAN] ' || C.DIV || ', ' || C.CO || ', ' || V_PS || '~' || V_TO || ', ' || K || '회차');
      END LOOP;
      S0;
      PKG_SSP0060.P_SSP0060_GET_MES_STOCK(P_DIVISION_ID => C.DIV, P_COMPANY_ID => C.CO, P_FROM_SITE => NULL, P_ITEM_ID => NULL, P_PRODUCT_LEVEL1 => NULL, P_PLAN_START_YYYYMMDD => V_PS
        , P_DBL_FLAG => 'N', P_LANGUAGE => 'KO', P_PROGRAM_ID => 'SSP0060', P_SHEET_NAME => 'MES Stock', DEBUG_MODE => 'F', O_RC1 => RC1);
      S1('[MES_STOCK] ' || C.DIV || ', ' || C.CO || ', ' || V_PS);
      S0;
      PKG_SSP0060.P_SSP0060_GET_MES_STOCK_DETAIL(P_DIVISION_ID => C.DIV, P_COMPANY_ID => C.CO, P_FROM_SITE => NULL, P_ITEM_ID => NULL, P_PRODUCT_LEVEL1 => NULL, P_BOX_ID => NULL, P_PLAN_START_YYYYMMDD => V_PS
        , P_DBL_FLAG => 'N', P_LANGUAGE => 'KO', P_PROGRAM_ID => 'SSP0060', P_SHEET_NAME => 'MES Stock Detail', DEBUG_MODE => 'F', O_RC1 => RC1);
      S1('[MES_STOCK_DETAIL] ' || C.DIV || ', ' || C.CO || ', ' || V_PS);
    END LOOP;
  END LOOP;
END;
/
"""
g['build']('PKG_SSP0060',a,P,['E20261214-SSP0060OWM','E20261214-SSP0060ITM'],"""-- oWMS 재고 SSP_ANL_OWMS_STOCK_C2 : 상태값마다 같은 일자를 9번 읽던 것을 1번 읽고 상태값 목록과 맞춤(메인 2곳)
-- 품목 조건 : 품목 목록(SCM_ITEM_M 전체 읽기)을 조회 1회에 2번 만들던 것을 1번으로 줄임(메인, PSI Comment 3곳)
-- 앞 패키지 SSP0060_PERF_CLOUD_20261214_V2 의 10_PATCH 가 적용된 원문 기준. 인덱스 추가 없음, 힌트 없음""",run([1],1),run([1,10],2))
