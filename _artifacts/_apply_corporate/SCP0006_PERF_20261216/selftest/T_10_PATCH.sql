-- SCP0006_PERF_CLOUD_20261216 10_PATCH v1
-- SOURCE-FRESH: SCM_MGR.PKG_SCP0006_T PACKAGE BODY LAST_DDL=2026-12-15 18:03:24 FETCHED=2026-12-16 17:52 DB=ZIOUI1
-- PKG_SCP0006_T 메인 조회(P_SCP0006_GET_PROJECT_ROUTE_SITE, _SITE_82) 수량 카운트 문장의 BOM 엔지니어링 확인 조건 2곳 변경
-- 변경 전: 품목마다 SCM_BOM_M 을 PK 로 2번 읽음(최신 KEY_DATE, 유효 행). 사내 첫 실행 39~52초가 이 구간의 디스크 읽기
-- 변경 후: 사업부의 최신 KEY_DATE 를 한 번에 계산해 품목과 맞춤. 결과 같음. 힌트, 색인 변경 없음
-- 이미 있으면 건너뜀. 바꿀 조건이 2곳이 아니면 ORA-20012 로 멈추고 바꾼 객체 0개. 컴파일 오류면 원문으로 되돌리고 ORA-20013
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL T_SCP0006_PERF_10_PATCH_20261216.log
DECLARE
    ORG CLOB;
    SRC CLOB;
    N NUMBER;
    V_OLD CLOB := REPLACE(q'~WHERE EXISTS (SELECT /*+ NO_UNNEST */
                                      1
                                 FROM SCM_MST_BOM_ENG_SN XC
                                WHERE XC.PARENT_ITEM_ID  = IA.ITEM_ID
                                  AND XC.KEY_DATE        = (SELECT MAX(XB.KEY_DATE)
                                                              FROM SCM_MST_BOM_ENG_SN XB
                                                             WHERE XB.PARENT_ITEM_ID = IA.ITEM_ID
                                                               AND XB.DIVISION_ID    = P_DIVISION_ID)
                                  AND XC.EFF_END_DATE   >= SYSDATE
                                  AND XC.DIVISION_ID     = P_DIVISION_ID)~', CHR(13));
    V_NEW CLOB := REPLACE(q'~WHERE IA.ITEM_ID IN (SELECT XC.PARENT_ITEM_ID  /* [E20261216-SCP0006BOMENG] 품목마다 BOM 엔지니어링 재조회 → 사업부 최신 KEY_DATE 한 번에 계산 */
                                      FROM (SELECT XB.PARENT_ITEM_ID
                                                 , XB.KEY_DATE
                                                 , XB.EFF_END_DATE
                                                 , MAX(XB.KEY_DATE) OVER (PARTITION BY XB.PARENT_ITEM_ID) AS MAX_KEY_DATE
                                              FROM SCM_MST_BOM_ENG_SN XB
                                             WHERE XB.DIVISION_ID = P_DIVISION_ID
                                           ) XC
                                     WHERE XC.KEY_DATE      = XC.MAX_KEY_DATE
                                       AND XC.EFF_END_DATE >= SYSDATE)~', CHR(13));
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P_TXT); END;
BEGIN
    W('VQ|HEAD|SCP0006|PERF_10|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
    FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0006_T' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
    END LOOP;
    SRC := REPLACE(ORG, CHR(13));
    IF DBMS_LOB.INSTR(SRC, '[E20261216-SCP0006BOMENG]') > 0 THEN
        W('VQ|D1|[건너뜀] 이미 적용됨. 바꾼 객체 0개');
    ELSE
        IF DBMS_LOB.INSTR(SRC, V_OLD, 1, 2) = 0 OR DBMS_LOB.INSTR(SRC, V_OLD, 1, 3) > 0 THEN
            RAISE_APPLICATION_ERROR(-20012, '바꿀 조건이 2곳이 아님. 바꾼 객체 0개. 00_PRECHECK 결과를 회신');
        END IF;
        SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SCP0006_PERFT_20261216';
        IF N = 0 THEN
            EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SCP0006_PERFT_20261216 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
        END IF;
        EXECUTE IMMEDIATE 'INSERT INTO SCM_MGR.ZB_SCP0006_PERFT_20261216 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
            SELECT ''PKG_SCP0006_T'', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = ''SCM_MGR'' AND OBJECT_TYPE = ''PACKAGE BODY'' AND OBJECT_NAME = ''PKG_SCP0006_T''), SYSDATE, :1
              FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SCP0006_PERFT_20261216 WHERE OBJ_NAME = ''PKG_SCP0006_T'')' USING ORG;
        COMMIT;
        SRC := REPLACE(SRC, V_OLD, V_NEW);
        BEGIN
            EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
            W('VQ|D1|[적용] PKG_SCP0006_T PACKAGE BODY BOM 엔지니어링 확인 조건 2곳');
        EXCEPTION WHEN OTHERS THEN
            IF SQLCODE <> -24344 THEN RAISE; END IF;
            EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
            RAISE_APPLICATION_ERROR(-20013, '컴파일 오류, 원문으로 되돌림. 이 줄을 회신');
        END;
    END IF;
    FOR R IN (SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0006_T' AND OBJECT_TYPE = 'PACKAGE BODY') LOOP
        W('VQ|D2|PACKAGE BODY|' || R.STATUS || '|LAST_DDL ' || R.DDL);
    END LOOP;
    SELECT COUNT(*) INTO N FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0006_T';
    W('VQ|D2|컴파일 오류|' || N || '건');
    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0006_T' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261216-SCP0006BOMENG]') > 0;
    W('VQ|D2|이번 변경 표시 줄|' || N || '줄|2줄이어야 함');
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
