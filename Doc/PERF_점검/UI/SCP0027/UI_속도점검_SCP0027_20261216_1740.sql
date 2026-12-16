-- UI_속도점검_SCP0027_20261216_1740 v1 (클라우드 실행, 조회만 함, DB 에 쓰지 않음)
-- 목적: 결과 1번 병목인 미등록 분기(모델 BOM 탐색)를 지금 문장과 구조 변경안으로 나란히 잼. 결과 건수와 해시가 같은지, 시간, 버퍼, 모델 BOM 을 읽은 방법을 봄
-- 구조 변경안: 생산계획 품목에 그 사업부 BOM 공장 목록을 붙여 기존 색인 IX01_SCM_MST_MODEL_BOM(DIVISION_ID, PLANT_ID, MODEL_ID) 을 끝 칸까지 씀. 힌트, 색인은 바꾸지 않음
-- 클라우드 2026-12-16 17:18 회신: IX03_SCM_MST_MODEL_BOM 없음, 결과 1번 32.52초 중 31.94초가 모델 BOM 탐색 구간
-- 실행: SCM_MGR 접속, SQL Developer F5 또는 SQL*Plus @파일. 회신: Output 창 VQ 줄 전체 또는 UI_SCP0027_20261216_1740_RESULT.log
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0027_20261216_1740_RESULT.log
ALTER SESSION SET STATISTICS_LEVEL = ALL;
ALTER SESSION SET optimizer_dynamic_sampling = 2;
DECLARE
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
    PROCEDURE RUN(P_TAG VARCHAR2, P_SQL CLOB, P_KEY VARCHAR2) IS
        N NUMBER; H NUMBER; T0 NUMBER; V_SQL VARCHAR2(13); V_CH NUMBER; V_TXT CLOB;
    BEGIN
        V_TXT := 'SELECT /*+ GATHER_PLAN_STATISTICS */ /* SCP0027_1740_' || P_TAG || ' */ COUNT(*), SUM(ORA_HASH(' || P_KEY || ')) FROM (' || P_SQL || ')';
        T0 := DBMS_UTILITY.GET_TIME;
        EXECUTE IMMEDIATE V_TXT INTO N, H;
        W('VQ|' || P_TAG || '|행 ' || N || '|해시 ' || H || '|' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9990.00') || '초');
        SELECT SQL_ID, CHILD_NUMBER INTO V_SQL, V_CH FROM (SELECT SQL_ID, CHILD_NUMBER FROM V$SQL
          WHERE SQL_TEXT LIKE 'SELECT /*+ GATHER_PLAN_STATISTICS */ /* SCP0027_1740_' || P_TAG || ' */%' ORDER BY LAST_ACTIVE_TIME DESC) WHERE ROWNUM = 1;
        FOR R IN (SELECT Q.BUFFER_GETS BUF, Q.DISK_READS DSK, Q.PLAN_HASH_VALUE PHV FROM V$SQL Q WHERE Q.SQL_ID = V_SQL AND Q.CHILD_NUMBER = V_CH) LOOP
            W('VQ|' || P_TAG || '|' || V_SQL || ' #' || V_CH || '|PHV ' || R.PHV || '|버퍼 누적 ' || R.BUF || '|디스크 누적 ' || R.DSK);
        END LOOP;
        FOR R IN (SELECT * FROM (SELECT S.ID, S.OPERATION || ' ' || S.OPTIONS OP, NVL(S.OBJECT_NAME, '-') OBJ, S.LAST_STARTS ST, S.CARDINALITY ER, S.LAST_OUTPUT_ROWS RW,
                                        ROUND(S.LAST_ELAPSED_TIME / 1E6, 2) SEC, S.LAST_CR_BUFFER_GETS BUF
                                   FROM V$SQL_PLAN_STATISTICS_ALL S WHERE S.SQL_ID = V_SQL AND S.CHILD_NUMBER = V_CH
                                    AND (S.OBJECT_NAME LIKE '%MODEL_BOM%' OR S.OBJECT_NAME LIKE '%PRODUCTION_PLAN%' OR S.OBJECT_NAME = 'SCM_MST_FINAL_ITEM_V' OR S.ID <= 2)
                                  ORDER BY S.ID) WHERE ROWNUM <= 12) LOOP
            W('VQ|' || P_TAG || 'P|줄 ' || R.ID || '|' || R.OP || '|' || R.OBJ || '|시작 ' || R.ST || '|추정 ' || R.ER || '|실제 ' || R.RW || '|' || R.SEC || '초|버퍼 ' || R.BUF);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|오류|' || SQLERRM);
    END;
BEGIN
    W('VQ|HEAD|SCP0027|PERF_1740|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    W('VQ|S0|기준일 ' || SCM_MGR.FN_GET_BUCKET_YYYYMMDD(-1));
    -- S1 지금 문장(패키지 결과 1번 미등록 분기와 같은 글)
    RUN('S1', q'~SELECT /*+ NO_MERGE NO_MERGE(IA) LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */
                               DISTINCT
                               XA.DIVISION_ID
                             , XA.MODEL_ID
                             , XA.CHILD_ITEM_ID
                             , XD.OPERATION_GROUP_ID
                          FROM (SELECT DISTINCT DIVISION_ID
                                     , ITEM_ID
                                  FROM SCP_ANL_PRODUCTION_PLAN
                                 WHERE DIVISION_ID          IN (SELECT DIVISION_ID
                                                                  FROM SCM_MST_DIVISION
                                                                 WHERE ATTRIBUTE3  <> 'EE'
                                                                   AND DIVISION_ID <> '82')
                                   AND PLAN_START_YYYYMMDD  >= FN_GET_BUCKET_YYYYMMDD(-1)
                                   AND OPERATION_GROUP       = 'A'
                                   AND MEASURE               = 'PROD_PLAN_AMEND'
                               ) IA
                             , SCM_MST_MODEL_BOM XA
                             , SCM_MST_FINAL_ITEM_V XD
                             , SCM_MST_ITEM_SN XB
                             , SCM_MST_ITEM_SN XC
                         WHERE XA.DIVISION_ID        = IA.DIVISION_ID
                           AND XA.MODEL_ID           = IA.ITEM_ID
                           AND XA.DIVISION_ID        = XD.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XD.ITEM_ID
                           AND XA.CHILD_DIVISION_ID  = XB.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XB.ITEM_ID
                           AND XA.CHILD_COMPANY_ID   = XB.COMPANY_ID
                           AND XA.CHILD_SITE_ID      = XB.SITE_ID
                           AND XA.DIVISION_ID        = XC.DIVISION_ID
                           AND XA.MODEL_ID           = XC.ITEM_ID
                           AND XA.COMPANY_ID         = XC.COMPANY_ID
                           AND XA.SITE_ID            = XC.SITE_ID
                           AND XA.ALT_PRIORITY       = 'Y'
                           AND XB.ACTIVE_FLAG        = 'Y'
                           AND XC.ACTIVE_FLAG        = 'Y'
                           AND XD.OPERATION_GROUP_ID = 'E'~', q'~DIVISION_ID||'|'||MODEL_ID||'|'||CHILD_ITEM_ID||'|'||OPERATION_GROUP_ID~');
    -- S2 구조 변경안(생산계획 품목 x 그 사업부 BOM 공장)
    RUN('S2', q'~SELECT /*+ NO_MERGE NO_MERGE(IA) LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */
                               DISTINCT
                               XA.DIVISION_ID
                             , XA.MODEL_ID
                             , XA.CHILD_ITEM_ID
                             , XD.OPERATION_GROUP_ID
                          FROM (SELECT DISTINCT PA.DIVISION_ID, PA.ITEM_ID, PB.PLANT_ID
                                  FROM (SELECT DISTINCT DIVISION_ID, ITEM_ID FROM SCP_ANL_PRODUCTION_PLAN
                                         WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82') AND PLAN_START_YYYYMMDD >= FN_GET_BUCKET_YYYYMMDD(-1) AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND') PA
                                     , (SELECT DISTINCT DIVISION_ID, PLANT_ID FROM SCM_MST_MODEL_BOM WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82')) PB
                                 WHERE PB.DIVISION_ID = PA.DIVISION_ID
                               ) IA
                             , SCM_MST_MODEL_BOM XA
                             , SCM_MST_FINAL_ITEM_V XD
                             , SCM_MST_ITEM_SN XB
                             , SCM_MST_ITEM_SN XC
                         WHERE XA.DIVISION_ID        = IA.DIVISION_ID
                           AND XA.PLANT_ID           = IA.PLANT_ID
                           AND XA.MODEL_ID           = IA.ITEM_ID
                           AND XA.DIVISION_ID        = XD.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XD.ITEM_ID
                           AND XA.CHILD_DIVISION_ID  = XB.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XB.ITEM_ID
                           AND XA.CHILD_COMPANY_ID   = XB.COMPANY_ID
                           AND XA.CHILD_SITE_ID      = XB.SITE_ID
                           AND XA.DIVISION_ID        = XC.DIVISION_ID
                           AND XA.MODEL_ID           = XC.ITEM_ID
                           AND XA.COMPANY_ID         = XC.COMPANY_ID
                           AND XA.SITE_ID            = XC.SITE_ID
                           AND XA.ALT_PRIORITY       = 'Y'
                           AND XB.ACTIVE_FLAG        = 'Y'
                           AND XC.ACTIVE_FLAG        = 'Y'
                           AND XD.OPERATION_GROUP_ID = 'E'~', q'~DIVISION_ID||'|'||MODEL_ID||'|'||CHILD_ITEM_ID||'|'||OPERATION_GROUP_ID~');
    -- S3 구조 변경안이 더 읽는 공장 목록 부분만
    RUN('S3', q'~SELECT DISTINCT DIVISION_ID, PLANT_ID FROM SCM_MST_MODEL_BOM WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82')~', q'~DIVISION_ID||'|'||PLANT_ID~');
    -- S4 다시 1번(캐시에 올라온 뒤 시간)
    RUN('S1', q'~SELECT /*+ NO_MERGE NO_MERGE(IA) LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */
                               DISTINCT
                               XA.DIVISION_ID
                             , XA.MODEL_ID
                             , XA.CHILD_ITEM_ID
                             , XD.OPERATION_GROUP_ID
                          FROM (SELECT DISTINCT DIVISION_ID
                                     , ITEM_ID
                                  FROM SCP_ANL_PRODUCTION_PLAN
                                 WHERE DIVISION_ID          IN (SELECT DIVISION_ID
                                                                  FROM SCM_MST_DIVISION
                                                                 WHERE ATTRIBUTE3  <> 'EE'
                                                                   AND DIVISION_ID <> '82')
                                   AND PLAN_START_YYYYMMDD  >= FN_GET_BUCKET_YYYYMMDD(-1)
                                   AND OPERATION_GROUP       = 'A'
                                   AND MEASURE               = 'PROD_PLAN_AMEND'
                               ) IA
                             , SCM_MST_MODEL_BOM XA
                             , SCM_MST_FINAL_ITEM_V XD
                             , SCM_MST_ITEM_SN XB
                             , SCM_MST_ITEM_SN XC
                         WHERE XA.DIVISION_ID        = IA.DIVISION_ID
                           AND XA.MODEL_ID           = IA.ITEM_ID
                           AND XA.DIVISION_ID        = XD.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XD.ITEM_ID
                           AND XA.CHILD_DIVISION_ID  = XB.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XB.ITEM_ID
                           AND XA.CHILD_COMPANY_ID   = XB.COMPANY_ID
                           AND XA.CHILD_SITE_ID      = XB.SITE_ID
                           AND XA.DIVISION_ID        = XC.DIVISION_ID
                           AND XA.MODEL_ID           = XC.ITEM_ID
                           AND XA.COMPANY_ID         = XC.COMPANY_ID
                           AND XA.SITE_ID            = XC.SITE_ID
                           AND XA.ALT_PRIORITY       = 'Y'
                           AND XB.ACTIVE_FLAG        = 'Y'
                           AND XC.ACTIVE_FLAG        = 'Y'
                           AND XD.OPERATION_GROUP_ID = 'E'~', q'~DIVISION_ID||'|'||MODEL_ID||'|'||CHILD_ITEM_ID||'|'||OPERATION_GROUP_ID~');
    RUN('S2', q'~SELECT /*+ NO_MERGE NO_MERGE(IA) LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */
                               DISTINCT
                               XA.DIVISION_ID
                             , XA.MODEL_ID
                             , XA.CHILD_ITEM_ID
                             , XD.OPERATION_GROUP_ID
                          FROM (SELECT DISTINCT PA.DIVISION_ID, PA.ITEM_ID, PB.PLANT_ID
                                  FROM (SELECT DISTINCT DIVISION_ID, ITEM_ID FROM SCP_ANL_PRODUCTION_PLAN
                                         WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82') AND PLAN_START_YYYYMMDD >= FN_GET_BUCKET_YYYYMMDD(-1) AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND') PA
                                     , (SELECT DISTINCT DIVISION_ID, PLANT_ID FROM SCM_MST_MODEL_BOM WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82')) PB
                                 WHERE PB.DIVISION_ID = PA.DIVISION_ID
                               ) IA
                             , SCM_MST_MODEL_BOM XA
                             , SCM_MST_FINAL_ITEM_V XD
                             , SCM_MST_ITEM_SN XB
                             , SCM_MST_ITEM_SN XC
                         WHERE XA.DIVISION_ID        = IA.DIVISION_ID
                           AND XA.PLANT_ID           = IA.PLANT_ID
                           AND XA.MODEL_ID           = IA.ITEM_ID
                           AND XA.DIVISION_ID        = XD.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XD.ITEM_ID
                           AND XA.CHILD_DIVISION_ID  = XB.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XB.ITEM_ID
                           AND XA.CHILD_COMPANY_ID   = XB.COMPANY_ID
                           AND XA.CHILD_SITE_ID      = XB.SITE_ID
                           AND XA.DIVISION_ID        = XC.DIVISION_ID
                           AND XA.MODEL_ID           = XC.ITEM_ID
                           AND XA.COMPANY_ID         = XC.COMPANY_ID
                           AND XA.SITE_ID            = XC.SITE_ID
                           AND XA.ALT_PRIORITY       = 'Y'
                           AND XB.ACTIVE_FLAG        = 'Y'
                           AND XC.ACTIVE_FLAG        = 'Y'
                           AND XD.OPERATION_GROUP_ID = 'E'~', q'~DIVISION_ID||'|'||MODEL_ID||'|'||CHILD_ITEM_ID||'|'||OPERATION_GROUP_ID~');
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
SPOOL OFF
