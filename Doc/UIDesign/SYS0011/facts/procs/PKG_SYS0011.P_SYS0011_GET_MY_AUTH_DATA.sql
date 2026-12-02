PROCEDURE P_SYS0011_GET_MY_AUTH_DATA (
      P_USER_ID       IN  VARCHAR2
	  , O_CURSOR        OUT SYS_REFCURSOR
    , O_RESULT_CURSOR OUT SYS_REFCURSOR
	) IS
		--V_ERR_MSG 	VARCHAR2(4000);

/*
 * Program ID   : P_SYS0011_GET_MY_AUTH_DATA
 * Description  : P_SYS0011_GET_MY_AUTH_DATA
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2026.04.16   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 */

	BEGIN
    OPEN O_CURSOR FOR
        SELECT  chk
          , user_id
          , user_gr_id
          , user_gr_nm
          , division_id
          , division_name
          , plant_id
          , plant_name
          , approval_result
          , approval_user
          , created_by
          , creation_date
          , last_updated_by
          , last_update_date
          , reject_reason
          , lang_cd
          , tmz_cd
    FROM (
        /* 1) 요청 테이블 기준 */
        SELECT  ' ' AS chk
              , a.user_id
              , g.user_gr_id
              , g.user_gr_nm
              , a.division_id
              , a.division_id || ' ' || d.division_name AS division_name
              , a.plant_id
              , MAX(CASE WHEN TRIM(sn.plant_name) IS NULL THEN v.vendor_name ELSE sn.plant_name END) AS plant_name
              , a.approval_result
              , a.approval_user
              , a.created_by
              , a.creation_date
              , a.last_updated_by
              , a.last_update_date
              , a.reject_reason
              , u.lang_cd
              , u.tmz_cd
        FROM scm_mst_auth_request a
        JOIN scm_adm_user_gr_m g
          ON a.group_id = g.user_gr_id
        JOIN scm_mst_division d
          ON a.division_id = d.division_id
        LEFT JOIN scm_mst_plant_sn sn
          ON a.division_id = sn.division_id
         AND a.plant_id = sn.plant_id
        LEFT JOIN scm_mst_vendor v
          ON v.vendor_code = a.plant_id
        LEFT JOIN SCM_ADM_USER_M u
          ON a.user_id = u.user_id
         AND u.use_yn = 'Y'
        WHERE a.user_id = P_USER_ID
        GROUP BY
                a.user_id
              , g.user_gr_id
              , g.user_gr_nm
              , a.division_id
              , a.division_id || ' ' || d.division_name
              , a.plant_id
              , a.approval_result
              , a.approval_user
              , a.created_by
              , a.creation_date
              , a.last_updated_by
              , a.last_update_date
              , a.reject_reason
              , u.lang_cd
              , u.tmz_cd

        UNION ALL
        /* 2) 그룹-조직 권한 테이블 기준 */

        SELECT  '' AS chk
              , a.user_id AS user_id
              , a.user_gr_id AS group_id
              , g.user_gr_nm AS group_name
              , a.division_id
              , a.division_id || ' ' || d.division_name AS division_name
              , a.plant_id
              , MAX(CASE WHEN TRIM(sn.plant_name) IS NULL THEN v.vendor_name ELSE sn.plant_name END) AS plant_name
              , 'APPROVED' AS approval_result
              , a.created_by AS approval_user
              , a.created_by
              , a.creation_date
              , 'Group User' AS last_updated_by
              , a.last_update_date
              , '' AS reject_reason
              , u.lang_cd
              , u.tmz_cd
        FROM (
            SELECT  x.user_id
                  , x.user_gr_id
                  , CASE WHEN x.unit_tp_cd = 'D' THEN x.unit_id
                         WHEN x.unit_tp_cd = 'P' THEN x.uppr_unit_id
                    END AS division_id
                  , CASE WHEN x.unit_tp_cd = 'P' THEN x.unit_id
                         ELSE ''
                    END AS plant_id
                  , x.creation_date
                  , x.created_by
                  , x.last_update_date
                  , x.last_updated_by
            FROM scm_adm_user_gr_unit_auth_mpg_m x
            WHERE x.user_id = P_USER_ID
        ) a
        JOIN scm_adm_user_gr_m g
          ON a.user_gr_id = g.user_gr_id
        JOIN scm_mst_division d
          ON a.division_id = d.division_id
        LEFT JOIN scm_mst_plant_sn sn
          ON a.division_id = sn.division_id
         AND a.plant_id = sn.plant_id
        LEFT JOIN scm_mst_vendor v
          ON v.vendor_code = a.plant_id
        LEFT JOIN SCM_ADM_USER_M u
          ON a.user_id = u.user_id
         AND u.use_yn = 'Y'
        WHERE NOT EXISTS (
            SELECT 1
            FROM scm_mst_auth_request b
            WHERE b.group_id    = a.user_gr_id
              AND b.user_id     = a.user_id
              AND b.division_id = a.division_id
        )
        GROUP BY
                a.user_id
              , a.user_gr_id
              , g.user_gr_nm
              , a.division_id
              , a.division_id || ' ' || d.division_name
              , a.plant_id
              , a.created_by
              , a.creation_date
              , a.last_update_date
              , u.lang_cd
              , u.tmz_cd
    )
    ORDER BY user_gr_id, division_id, plant_id;


    OPEN O_RESULT_CURSOR FOR
      SELECT '0' AS CODE, 'SUCCESS' AS MSG, '0' AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            RAISE_APPLICATION_ERROR(-20001,
            '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
            ' / SQLERRM=' || SQLERRM ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || '-' );

	END P_SYS0011_GET_MY_AUTH_DATA;