-- SCMP_APP_SYN_CLOUD_20261216_1520 20_CHECK_COMBO_SCMP_APP
-- 10 파일 실행 뒤 점검. 데이터 변경 없음. 앱 접속 계정 SCMP_APP 이름 기준(CURRENT_SCHEMA)으로 봄
-- [S1] SCMP_APP 시노님 18개 있음 / [S2] 콤보 SQL 28건 문법 확인(DBMS_SQL.PARSE, 테이블 이름 풀이 포함) / [S3] Plant 콤보 6건 첫 행 1건 가져오기
-- 화면과 같은 규칙: SQL_DTL_CTN 앞 4000자, @키 는 빈 문자열 리터럴('')
-- 판정: S2 ERR 0, S3 행 1 이면 Plant 목록이 나옴. 조건 값을 비우면 15초 넘는 콤보(LineProdPlanLinePopupAll_SCP, OperationByLineSCP_SCP)가 있어 S2 는 실행하지 않고 문법만 봄
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
  TYPE t_ids IS TABLE OF VARCHAR2(128);
  v_ids t_ids := t_ids(
    'BuildingByShopGroupId_SCP',
    'CELL_PROD_SITE_ID_DM',
    'ITEM_MASTER_CLASS1',
    'ITEM_MASTER_CLASS2',
    'ITEM_MASTER_CLASS21_SCP_ALL',
    'LineByOperationPlantId_SCP',
    'LineProdPlanLinePopupAll_SCP',
    'MDMCategoryId',
    'MDMKeyId',
    'MDMKeyIdByCategory_SCP',
    'MDMVersionId1_SCP_ALL',
    'MDMVersionId_SCP',
    'OperationByLine',
    'OperationByLineSCP_SCP',
    'PlantByGroup_SCP',
    'Plant_REPORT1_SCP_ALL',
    'Plant_REPORT_SCP',
    'SETUP_MATRIX_CATEGORY',
    'SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID',
    'SETUP_MATRIX_OPERATION',
    'SETUP_MATRIX_PLANT',
    'SETUP_MATRIX_SETUP_CONDITION',
    'SETUP_MATRIX_TO_ITEM_SETUP_GROUP_ID',
    'ShopGroupIdEE_SCP',
    'ShopGroupIdNotEE_SCP',
    'ShopGroupId_SCP',
    'SiteFP',
    'SysLookup'
  );
  v_pl t_ids := t_ids('PlantByGroup_SCP', 'ShopGroupId_SCP', 'ShopGroupIdEE_SCP', 'ShopGroupIdNotEE_SCP', 'Plant_REPORT_SCP', 'Plant_REPORT1_SCP_ALL');
  v_sql VARCHAR2(32767); v_cnt NUMBER; n_ok NUMBER := 0; n_err NUMBER := 0; v_schema VARCHAR2(128); c INTEGER;
  FUNCTION combo_sql(p_id VARCHAR2) RETURN VARCHAR2 IS v VARCHAR2(32767);
  BEGIN
    SELECT REGEXP_REPLACE(DBMS_LOB.SUBSTR(SQL_DTL_CTN, 4000, 1), '@[A-Za-z0-9_]+', '''''') INTO v FROM SCM_MGR.SCM_ADM_CMBO_SQL_M WHERE SQL_ID = p_id;
    RETURN RTRIM(RTRIM(v), ';');
  END;
BEGIN
  v_schema := SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA');
  SELECT COUNT(*) INTO v_cnt FROM ALL_SYNONYMS WHERE OWNER = 'SCMP_APP' AND SYNONYM_NAME IN (
    'SCM_SITE_HIERARCHY_V_SN','SCM_LINE_HIERARCHY_V_SN','FP_INSTANCE_FACTORY_M_SN','SCM_SYS_LOOKUP_VALUE_SN','SCM_FP_PLAN_H_SN','SCM_FACTORY_M_SN',
    'SCM_OPERATION_M_SN','SCM_MMD_OPERATION_GROUP_M_SN','SCM_MASTER_VERSION_INFO_H_SN','SCM_MST_TACT_TIME_SN','SCM_PLANT_M_SN','SCM_MST_ITEM_CLASS_SN',
    'SCM_MST_SETUP_MATRIX_SN','SCM_MST_SITE_SN','FP_INSTANCE_FACTORY_M','SCM_FACTORY_M','SCM_PLANT_M','SCM_OPERATION_M');
  DBMS_OUTPUT.PUT_LINE('[S1] SCMP_APP 시노님 ' || v_cnt || ' / 18');
  EXECUTE IMMEDIATE 'ALTER SESSION SET CURRENT_SCHEMA = SCMP_APP';
  FOR i IN 1 .. v_ids.COUNT LOOP
    BEGIN
      v_sql := combo_sql(v_ids(i));
      c := DBMS_SQL.OPEN_CURSOR;
      BEGIN DBMS_SQL.PARSE(c, v_sql, DBMS_SQL.NATIVE); DBMS_SQL.CLOSE_CURSOR(c);
      EXCEPTION WHEN OTHERS THEN DBMS_SQL.CLOSE_CURSOR(c); RAISE; END;
      n_ok := n_ok + 1; DBMS_OUTPUT.PUT_LINE('[S2] OK ' || v_ids(i));
    EXCEPTION
      WHEN NO_DATA_FOUND THEN n_err := n_err + 1; DBMS_OUTPUT.PUT_LINE('[S2] ERR ' || v_ids(i) || ' 콤보 SQL 없음');
      WHEN OTHERS THEN n_err := n_err + 1; DBMS_OUTPUT.PUT_LINE('[S2] ERR ' || v_ids(i) || ' ' || SUBSTR(SQLERRM, 1, 200));
    END;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('[S2] 합계 OK ' || n_ok || ', ERR ' || n_err || ' / ' || v_ids.COUNT);
  FOR j IN 1 .. v_pl.COUNT LOOP
    BEGIN
      EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM (' || combo_sql(v_pl(j)) || ') WHERE ROWNUM <= 1' INTO v_cnt;
      DBMS_OUTPUT.PUT_LINE('[S3] ' || v_pl(j) || ' 행 ' || v_cnt);
    EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[S3] ERR ' || v_pl(j) || ' ' || SUBSTR(SQLERRM, 1, 200));
    END;
  END LOOP;
  EXECUTE IMMEDIATE 'ALTER SESSION SET CURRENT_SCHEMA = ' || v_schema;
EXCEPTION
  WHEN OTHERS THEN
    EXECUTE IMMEDIATE 'ALTER SESSION SET CURRENT_SCHEMA = ' || v_schema;
    RAISE;
END;
/
