-- SCMP_APP_SYN_CLOUD_20261216_1520 10_SYN_SCMP_APP_18
-- 앱 접속 계정 SCMP_APP 에 SCM_MGR 과 같은 이름의 시노님 18개 생성. 이미 있으면 SKIP. 권한 변경 없음
-- 원인: 콤보 SQL 28건이 스키마 없이 이 이름을 읽음. SCMP_APP 에 시노님이 없어 ORA-00942(사내 ZIOUI1 2026-12-16 확인)
-- 사내 적용 2026-12-16 14:52:20(1개), 15:12:35(17개). 조회 권한은 SCMP_APP 기본 역할이 이미 가짐(사내 확인)
-- 앞 패키지 SCP_SITEHIER_SYN_CLOUD_20261216_1455 의 1개를 포함함. 앞 패키지를 먼저 실행했어도 SKIP 으로 끝남
-- 실행: CREATE ANY SYNONYM 권한 계정으로 전체 F5
SET SERVEROUTPUT ON
DECLARE
  TYPE t_syn IS RECORD (n VARCHAR2(128), o VARCHAR2(128), t VARCHAR2(128));
  TYPE t_list IS TABLE OF t_syn;
  v t_list := t_list(
    t_syn('SCM_SITE_HIERARCHY_V_SN', 'FP_MGR', 'SCM_SITE_HIERARCHY_V'),
    t_syn('SCM_LINE_HIERARCHY_V_SN', 'FP_MGR', 'SCM_LINE_HIERARCHY_V'),
    t_syn('FP_INSTANCE_FACTORY_M_SN', 'FP_MGR', 'FP_INSTANCE_FACTORY_M'),
    t_syn('SCM_SYS_LOOKUP_VALUE_SN', 'FP_MGR', 'SCM_SYS_LOOKUP_VALUE'),
    t_syn('SCM_FP_PLAN_H_SN', 'FP_MGR', 'SCM_FP_PLAN_H'),
    t_syn('SCM_FACTORY_M_SN', 'FP_MGR', 'SCM_FACTORY_M'),
    t_syn('SCM_OPERATION_M_SN', 'FP_MGR', 'SCM_OPERATION_M'),
    t_syn('SCM_MMD_OPERATION_GROUP_M_SN', 'FP_MGR', 'SCM_MMD_OPERATION_GROUP_M'),
    t_syn('SCM_MASTER_VERSION_INFO_H_SN', 'FP_MGR', 'SCM_MASTER_VERSION_INFO_H'),
    t_syn('SCM_MST_TACT_TIME_SN', 'FP_MGR', 'SCM_TACT_TIME_M'),
    t_syn('SCM_PLANT_M_SN', 'FP_MGR', 'SCM_PLANT_M'),
    t_syn('SCM_MST_ITEM_CLASS_SN', 'FP_MGR', 'SCM_ITEM_CLASS_M'),
    t_syn('SCM_MST_SETUP_MATRIX_SN', 'FP_MGR', 'SCM_SETUP_MATRIX_M'),
    t_syn('SCM_MST_SITE_SN', 'FP_MGR', 'SCM_SITE_M'),
    t_syn('FP_INSTANCE_FACTORY_M', 'FP_MGR', 'FP_INSTANCE_FACTORY_M'),
    t_syn('SCM_FACTORY_M', 'FP_MGR', 'SCM_FACTORY_M'),
    t_syn('SCM_PLANT_M', 'FP_MGR', 'SCM_PLANT_M'),
    t_syn('SCM_OPERATION_M', 'FP_MGR', 'SCM_OPERATION_M')
  );
  v_cnt NUMBER; n_apply NUMBER := 0; n_skip NUMBER := 0; n_stop NUMBER := 0;
BEGIN
  FOR i IN 1 .. v.COUNT LOOP
    SELECT COUNT(*) INTO v_cnt FROM ALL_SYNONYMS WHERE OWNER = 'SCMP_APP' AND SYNONYM_NAME = v(i).n;
    IF v_cnt > 0 THEN
      n_skip := n_skip + 1; DBMS_OUTPUT.PUT_LINE('> SKIP ' || v(i).n);
    ELSE
      BEGIN
        EXECUTE IMMEDIATE 'CREATE SYNONYM SCMP_APP."' || v(i).n || '" FOR ' || v(i).o || '."' || v(i).t || '"';
        n_apply := n_apply + 1; DBMS_OUTPUT.PUT_LINE('> APPLY ' || v(i).n || ' -> ' || v(i).o || '.' || v(i).t);
      EXCEPTION
        WHEN OTHERS THEN
          IF SQLCODE = -955 THEN n_skip := n_skip + 1; DBMS_OUTPUT.PUT_LINE('> SKIP ' || v(i).n || ' 같은 이름 객체 있음');
          ELSE n_stop := n_stop + 1; DBMS_OUTPUT.PUT_LINE('> STOP ' || v(i).n || ' ' || SQLERRM);
          END IF;
      END;
    END IF;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('> 합계 APPLY ' || n_apply || ', SKIP ' || n_skip || ', STOP ' || n_stop || ' / 18');
END;
/
