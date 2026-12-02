-- DNM-40 [건너뜀] JOB_SSP_WIP_LOT_40_NULL_LOTID_RT_UPDATE
-- 내용: 조건에 맞는 행이 없으면 변화 없음(오류 없음)
-- 조건(원문 1-35줄): XA.LOTID_RT IS NULL
-- 데이터 변경: 시험 1행 LOTID_RT 있음
-- 기대 결과: 채워진 행 0, 예외 없음
-- 방식: 바꾸기 전 행을 백업 테이블에 두고 2_RESTORE 로 되돌림
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 250
SET PAGESIZE 300
SET TAB OFF
SET SQLBLANKLINES ON
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

BEGIN
  ZZ_SSPVT.P_BEGIN('DNM-40', 'JOB_SSP_WIP_LOT_40_NULL_LOTID_RT_UPDATE', '건너뜀', q'[조건에 맞는 행이 없으면 변화 없음(오류 없음)]', 'BK', NULL, NULL);
  ZZ_SSPVT.P_BACKUP('XIF_MES_WIP_LOT_R_SN', q'[(SUM_DATE='{D}' AND NVL(PROC_FLAG,'N') <> 'Y') OR IF_SEQ LIKE 'ZZVT%']');
  ZZ_SSPVT.P_VAR('SH', q'[SELECT MIN(F.PLANT_ID) FROM SCM_MST_FACTORY_SN F WHERE F.DIVISION_ID='40' AND F.SHOP_GROUP_ID='A' AND NOT EXISTS (SELECT 1 FROM NERP_CONV_MASTER N WHERE N.CODETYPE='STORAGE_ID' AND N.OLD_VALUE1=F.PLANT_ID)]');
  ZZ_SSPVT.P_VAR('AR', q'[SELECT MIN(F.FACTORY_ID) FROM SCM_MST_FACTORY_SN F WHERE F.DIVISION_ID='40' AND F.SHOP_GROUP_ID='A' AND NOT EXISTS (SELECT 1 FROM NERP_CONV_MASTER N WHERE N.CODETYPE='STORAGE_ID' AND N.OLD_VALUE1=F.PLANT_ID) AND F.PLANT_ID='{SH}']');
  ZZ_SSPVT.P_DML(q'[UPDATE XIF_MES_WIP_LOT_R_SN SET PROC_FLAG='T' WHERE SUM_DATE='{D}' AND PROC_FLAG='N']', 0);
  ZZ_SSPVT.P_DML(q'[INSERT INTO XIF_MES_WIP_LOT_R_SN (IF_SEQ,IF_TYPE,IF_ID,IF_RCV_DATE,PROC_FLAG,SUM_DATE,DB_TYPE,PRODID,COMPANY_CODE,SHOPID,AREAID,LOTID,SUM_COUNT,LOTID_RT) VALUES ('ZZVT001','I','ZZVT_IF',SYSDATE,'N','{D}','CELL','ZZVTITEM','HQ00','{SH}','{AR}','ZZVT001',1,'ZZVTRT')]');
  ZZ_SSPVT.P_RUN(q'[BEGIN
  UPDATE XIF_MES_WIP_LOT_R_SN
     SET LOTID_RT = 'TMP_LOTID_20260722001'
   WHERE IF_SEQ IN (SELECT XA.IF_SEQ
                      FROM (SELECT A.IF_SEQ
                                 , A.PROC_FLAG
                                 , A.SUM_DATE
                                 , A.DB_TYPE
                                 , A.PRODID
                                 , A.AREAID
                                 , A.LOTID_RT
                                 , NVL(B.NEW_VALUE1, A.COMPANY_CODE) AS COMPANY_CODE
                                 , NVL(C.NEW_VALUE1, A.SHOPID)       AS SHOPID
                              FROM XIF_MES_WIP_LOT_R_SN A
                                 , NERP_CONV_MASTER     B
                                 , NERP_CONV_MASTER     C
                             WHERE B.OLD_VALUE1(+) = A.COMPANY_CODE
                               AND C.OLD_VALUE1(+) = A.SHOPID
                               AND C.OLD_VALUE2(+) = A.SLOC_ID
                               AND B.CODETYPE(+)   = 'COMPANY_ID'
                               AND B.ATTRIBUTE5(+) = '1ST'
                               AND C.CODETYPE(+)   = 'STORAGE_ID'
                               AND C.ATTRIBUTE5(+) = '1ST') XA
                         , SCM_MST_FACTORY_SN D
                     WHERE D.PLANT_ID      = XA.SHOPID
                       AND D.FACTORY_ID    = XA.AREAID
                       AND XA.PROC_FLAG    = 'N'
                       AND XA.LOTID_RT IS NULL
                       AND XA.COMPANY_CODE = 'HQ00'
                       AND XA.DB_TYPE IN ('CELL', 'FORM', 'PACK')
                       AND XA.PRODID NOT LIKE 'APC%'
                       AND D.DIVISION_ID   = '40'
                       AND D.SHOP_GROUP_ID IN ('A', 'P')
                       AND XA.SUM_DATE     = TO_CHAR(SYSDATE, 'YYYYMMDD'));
  COMMIT;
END;]');
  ZZ_SSPVT.P_RAISED(NULL);
  ZZ_SSPVT.P_EQ(q'[채워진 행]', q'[SELECT LISTAGG(IF_SEQ,',') WITHIN GROUP(ORDER BY IF_SEQ) FROM XIF_MES_WIP_LOT_R_SN WHERE IF_SEQ LIKE 'ZZVT%' AND LOTID_RT='TMP_LOTID_20260722001']', q'[(빈 값)]');
  ZZ_SSPVT.P_END;
EXCEPTION
  WHEN OTHERS THEN ZZ_SSPVT.P_ABORT(SQLERRM);
END;
/
