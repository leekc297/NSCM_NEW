PROCEDURE P_DMF0006_GET_CUSTOMER_MODEL_MAPPING_DATA(
   P_DIVISION_ID             IN VARCHAR2
  ,P_DEPT_ID                 IN VARCHAR2  --DEPARTMENT
  ,P_END_CUSTOMER            IN VARCHAR2  --ENDCUSTOMER
  ,P_SCM_SITE_ID             IN VARCHAR2
  ,P_PROJECT_CODE            IN VARCHAR2
  ,P_ITEM_ID                 IN VARCHAR2
  ,P_CUSTOMER_PROJECT_CODE   IN VARCHAR2
  ,P_CUSTOMER_MODEL          IN VARCHAR2
  ,P_VALID_YN                IN VARCHAR2
  ,P_CREATED_BY              IN VARCHAR2
  ,P_USERINFO                IN VARCHAR2
  ,P_USER_ID                 IN VARCHAR2
  ,P_MENU_ID                 IN VARCHAR2
  ,O_CURSOR                  OUT SYS_REFCURSOR
  ,O_RESULT_CURSOR           OUT SYS_REFCURSOR
)
AS
/****************************************************************************************************/
/* Program ID  : [DMF0006_GET_CUSTOMERMODELMAPPING]                                                 */
/* Description : Procedure 작성 가이드                                                                */
/* Usage       : Procedure 작성 시 참조하세요!                                                         */
/* Parameter   :                                                                                    */
/*                                                                                                  */
/*--------------------------------------------------------------------------------------------------*/
/* Date        In Charge    Description                                                             */
/*--------------------------------------------------------------------------------------------------*/
/* 2018/03/12  SeungJae.Hwnag    Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트 */
/* 2018/05/30  JYE			복수 팀 권한 관련  수정                                                        */
/* 20200311 KHSONG C20200103-000586 권한그룹을 LOOKUP관리                                              */
/* 2024/08/14	KJJ			[PJ2024-50461] Team Mapping                                                   */
/****************************************************************************************************/
    V_GROUP_ID          VARCHAR2(50 CHAR) := '';
    V_ADMIN_CNT         PLS_INTEGER := 0;
    V_PROC_INPUT        VARCHAR2(4000 CHAR);
    V_BACKTRACE         VARCHAR2(4000 CHAR);
    V_SQL_CODE          VARCHAR2(100  CHAR);
    V_SQL_ERRMSG        VARCHAR2(1000 CHAR);
    n_log_count         PLS_INTEGER := 0;
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
BEGIN
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;
    --IF P_USERINFO = 'ADMIN' OR P_USERINFO = 'DM ADMIN'
    --  V_GROUP_ID := 'ADMIN'
    ---------------------------------------------------------------------------------
    --            20200311 KHSONG C20200103-000586 권한그룹을 LOOKUP관리 (BEGIN)
    ---------------------------------------------------------------------------------
    BEGIN
        V_ADMIN_CNT := 0;
        SELECT COUNT(1)
          INTO V_ADMIN_CNT
          FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
         WHERE LOOKUP_TYPE = 'GET_ADMIN_GROUP'
           AND VALID_YN = 'Y'
           AND SEGMENT2 = 'ALL'  -- 'ALL'인경우 DM PLANNER (W/S) 제외 / 주석처리인경우 DM PLANNER (W/S) 포함
           AND SEGMENT1 = P_USERINFO
          ;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_ADMIN_CNT := 0;
    END;
    IF V_ADMIN_CNT > 0 THEN
        V_GROUP_ID := 'ADMIN';
    END IF;
    ---------------------------------------------------------------------------------
    --            20200311 KHSONG C20200103-000586 권한그룹을 LOOKUP관리 (END)
    ---------------------------------------------------------------------------------
    --PJ2024-50461 TEAM MAPPING(전체 수정)
    OPEN O_CURSOR FOR
    SELECT A.DIVISION_ID
          ,B.DIVISION_NAME
          ,A.CUSTOMER_PROJECT_CODE
          ,A.CUSTOMER_MODEL
          ,A.SCM_SITE_ID
          ,C.SITE_DESCRIPTION
          ,DEPRTMENT.DEPT_ID        AS UPPER_DEPT_ID
          ,TEAM.DEPT_ID
          ,TEAM.DEPT_NAME_KO
          ,CASE WHEN NVL(TEAM.DEPT_ID, '') = '' OR TEAM.DEPT_ID IS NULL OR INSTR(REVERSE(NVL(TEAM.DEPT_NAME_KO,'')), '.') = 0 THEN ''
                ELSE CASE WHEN NVL(TEAM.DEPT_NAME_KO,'') = '' OR TEAM.DEPT_NAME_KO IS NULL THEN ''
                          ELSE SUBSTR(NVL(TEAM.DEPT_NAME_KO, ''), LENGTH(NVL(TEAM.DEPT_NAME_KO, '')) - INSTR(REVERSE(NVL(TEAM.DEPT_NAME_KO, '')), '.') + 2)
                     END
           END AS TEAM_INCARGE
          ,NVL(C.END_CUSTOMER,'') AS END_CUSTOMER
          ,A.PROJECT_CODE
          ,PJT.PROJECT_NAME
          ,A.ITEM_ID
          ,ITEM.ITEM_CLASS_NAME
          ,NVL(ITEM.ITEM_NAME,'') AS ITEM_NAME
          ,'0' AS CAPACITY
          ,A.CONVERT_QTY_PACK
          ,A.CONVERT_QTY_MODULE
          ,A.CONVERT_QTY_CELL
          ,A.VALID_YN
          ,A.LAST_UPDATED_BY
          ,A.LAST_UPDATE_DATE
          ,CASE WHEN ((FN_GET_DEPT_LIST(P_CREATED_BY, TEAM.DEPT_ID) = 'Y') OR V_GROUP_ID = 'ADMIN') THEN 'Y' ELSE 'N' END AS AUTHORITY_YN
          ,EDY.EDIT_YN
      FROM SCM_MGR.DM_MST_CUSTOMER_MODEL A
           INNER JOIN TABLE(SCM_MGR.PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(P_USER_ID, P_MENU_ID)) EDY
               ON EDY.UNIT_ID = A.DIVISION_ID
           LEFT JOIN (SELECT *
                        FROM SCM_MGR.SCM_MST_DIVISION
                       WHERE VALID_YN = 'Y') B
               ON A.DIVISION_ID = B.DIVISION_ID
           INNER JOIN (SELECT *
                         FROM SCM_MGR.SCM_MST_SITE
                        WHERE VALID_YN = 'Y') C
                ON A.DIVISION_ID = C.DIVISION_ID
               AND A.SCM_SITE_ID = C.SCM_SITE_ID
               AND C.SITE_TYPE   = 'SALES'
           LEFT OUTER JOIN (SELECT --(SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(SS.OWNER, ',')) WHERE ROWNUM = 1) AS USER_ID
                                  SS.*
                              FROM SCM_MGR.SCM_MST_SITE_ITEM SS
                           ) SITE_ITEM
                ON A.DIVISION_ID  = SITE_ITEM.DIVISION_ID
               AND A.PROJECT_CODE = SITE_ITEM.PROJECT_CODE
               AND A.SCM_SITE_ID  = SITE_ITEM.SCM_SITE_ID
               AND A.ITEM_ID      = SITE_ITEM.ITEM_ID
           LEFT JOIN SCM_MST_SSO_DEPT_INFO TEAM
                ON TEAM.DEPT_ID = SITE_ITEM.DEPT_ID
               AND TEAM.VALID_YN = 'Y'
           /*LEFT JOIN (SELECT B.USER_ID, B.USER_NAME, B.USER_NAME_EN, B.DEPT_ID, C.DEPT_NAME_KO, C.UPPER_DEPT_ID
                        FROM SCM_MGR.SCM_MST_SSO_USER_INFO B
                             INNER JOIN SCM_MGR.SCM_MST_SSO_DEPT_INFO C
                                 ON C.DEPT_ID = B.DEPT_ID
                     ) TEAM
               --ON TEAM.USER_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(SITE_ITEM.OWNER, ',')) WHERE ROWNUM = 1)-- TUNNING
               ON TEAM.USER_ID = SITE_ITEM.USER_ID*/
           LEFT JOIN (SELECT *
                        FROM SCM_MGR.SCM_MST_SSO_DEPT_INFO
                       WHERE VALID_YN = 'Y') DEPRTMENT
               ON TEAM.UPPER_DEPT_ID = DEPRTMENT.DEPT_ID
	         LEFT JOIN (SELECT *
                        FROM SCM_MGR.DM_MST_ITEM_SINGLE_V
                     ) ITEM
                ON A.DIVISION_ID = ITEM.DIVISION_ID
               AND A.ITEM_ID     = ITEM.ITEM_ID
           LEFT JOIN (SELECT PJTS.DIVISION_ID, PJTS.PROJECT_CODE, PJTS.PROJECT_NAME, PJTS.PROJECT_VER_SEQ, PJTS.CAPACITY
                        FROM SCM_MGR.SCM_MST_PROJECT PJTS
                             INNER JOIN (SELECT DIVISION_ID, PROJECT_CODE, MAX(PROJECT_VER_SEQ) AS PROJECT_VER_SEQ
                                          FROM SCM_MGR.SCM_MST_PROJECT
                                         GROUP BY DIVISION_ID, PROJECT_CODE
                                        ) PJTSG
                                  ON PJTSG.DIVISION_ID      = PJTS.DIVISION_ID
                                 AND PJTSG.PROJECT_CODE    = PJTS.PROJECT_CODE
                                 AND PJTSG.PROJECT_VER_SEQ = PJTS.PROJECT_VER_SEQ
                     ) PJT
                ON A.DIVISION_ID  = PJT.DIVISION_ID
               AND A.PROJECT_CODE = PJT.PROJECT_CODE
     WHERE  1=1
       AND CASE WHEN P_DIVISION_ID = 'ALL' THEN 'ALL'
                ELSE A.DIVISION_ID
           END IN (SELECT COLUMN_VALUE FROM TABLE(SCM_MGR.UF_FX_STRING_SPLITFORIN(P_DIVISION_ID,',')) P
                    WHERE (CASE WHEN P_DIVISION_ID = 'ALL' THEN 'ALL' ELSE A.DIVISION_ID END) = P.COLUMN_VALUE
                  )
       AND CASE WHEN P_DEPT_ID = 'ALL' THEN 'ALL'
                ELSE TEAM.DEPT_ID
           END IN (SELECT COLUMN_VALUE FROM TABLE(SCM_MGR.UF_FX_STRING_SPLITFORIN(P_DEPT_ID,',')) P
                    WHERE (CASE WHEN P_DEPT_ID = 'ALL' THEN 'ALL' ELSE TEAM.DEPT_ID END) = P.COLUMN_VALUE
                  )
       AND CASE WHEN P_END_CUSTOMER = 'ALL' THEN 'ALL'
                ELSE NVL(C.END_CUSTOMER,'')
           END IN (SELECT COLUMN_VALUE FROM TABLE(SCM_MGR.UF_FX_STRING_SPLITFORIN(P_END_CUSTOMER,',')) P
                    WHERE (CASE WHEN P_END_CUSTOMER = 'ALL' THEN 'ALL' ELSE NVL(C.END_CUSTOMER,'') END) = P.COLUMN_VALUE
                  )
       AND CASE WHEN P_SCM_SITE_ID = 'ALL' THEN 'ALL'
                ELSE A.SCM_SITE_ID
           END IN (SELECT COLUMN_VALUE FROM TABLE(SCM_MGR.UF_FX_STRING_SPLITFORIN(P_SCM_SITE_ID,',')) P
                    WHERE (CASE WHEN P_SCM_SITE_ID = 'ALL' THEN 'ALL' ELSE A.SCM_SITE_ID END) = P.COLUMN_VALUE
                  )
       /*AND CASE WHEN P_PROJECT_CODE = '' OR P_PROJECT_CODE IS NULL THEN '@#@#@#'
                ELSE A.PROJECT_CODE
           END IN (SELECT COLUMN_VALUE FROM TABLE(SCM_MGR.UF_FX_STRING_SPLITFORIN(P_PROJECT_CODE,',')) P
                    WHERE (CASE WHEN P_PROJECT_CODE = '' OR P_PROJECT_CODE IS NULL THEN '@#@#@#' ELSE A.PROJECT_CODE END) = P.COLUMN_VALUE
                  )*/
       --NULL 값 입력시 조회 되도록 변경
       AND ((UPPER(P_PROJECT_CODE) = '' OR P_PROJECT_CODE IS NULL)
             OR
            (P_PROJECT_CODE IS NOT NULL AND
             CASE WHEN P_PROJECT_CODE = '' OR P_PROJECT_CODE IS NULL THEN '@#@#@#'
                  ELSE UPPER(A.PROJECT_CODE)
             END IN (SELECT COLUMN_VALUE FROM TABLE(SCM_MGR.UF_FX_STRING_SPLITFORIN(UPPER(P_PROJECT_CODE),',')) P
                      WHERE (CASE WHEN P_PROJECT_CODE = '' OR P_PROJECT_CODE IS NULL THEN '@#@#@#' ELSE UPPER(A.PROJECT_CODE) END) = UPPER(P.COLUMN_VALUE)
                    )
            )
            OR
            (EXISTS (SELECT 1 FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_PROJECT_CODE),',')) P WHERE UPPER(A.PROJECT_CODE) LIKE '%' || UPPER(P.TOKEN) ||'%'))
            OR
            (EXISTS (SELECT 1 FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_PROJECT_CODE),',')) P WHERE UPPER(PJT.PROJECT_NAME) LIKE '%' || UPPER(P.TOKEN) ||'%'))
           ) --260820 조회조건 Upper 처리
       AND CASE WHEN NVL(P_VALID_YN, 'ALL') = 'ALL' THEN 'ALL'
         ELSE A.VALID_YN
    	END = NVL(P_VALID_YN, 'ALL')
       AND ((P_ITEM_ID = '' OR P_ITEM_ID IS NULL)
             OR
            (EXISTS (SELECT 1 FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_ITEM_ID),',')) P WHERE UPPER(A.ITEM_ID) LIKE '%' || UPPER(P.TOKEN) ||'%'))
           )--260820 조회조건 Upper 처리
       AND ((P_CUSTOMER_PROJECT_CODE = '' OR P_CUSTOMER_PROJECT_CODE IS NULL)
             OR
            (EXISTS (SELECT 1 FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_CUSTOMER_PROJECT_CODE),',')) P WHERE UPPER(A.CUSTOMER_PROJECT_CODE) LIKE '%' || UPPER(P.TOKEN) ||'%'))
           )--260820 조회조건 Upper 처리
       AND ((P_CUSTOMER_MODEL = '' OR P_CUSTOMER_MODEL IS NULL)
             OR
            (EXISTS (SELECT 1 FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_CUSTOMER_MODEL),',')) P WHERE UPPER(A.CUSTOMER_MODEL) LIKE '%' || UPPER(P.TOKEN) ||'%'))
           )--260820 조회조건 Upper 처리
     ORDER BY A.DIVISION_ID, DEPRTMENT.DEPT_ID, C.END_CUSTOMER, A.SCM_SITE_ID, A.PROJECT_CODE, A.CUSTOMER_PROJECT_CODE, A.CUSTOMER_MODEL, A.ITEM_ID, ITEM.ITEM_CLASS_NAME
    ;
    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_PROC_INPUT := JSON_OBJECT(
             'P_DIVISION_ID'             VALUE P_DIVISION_ID
            ,'P_DEPT_ID'                 VALUE P_DEPT_ID
            ,'P_END_CUSTOMER'            VALUE P_END_CUSTOMER
            ,'P_SCM_SITE_ID'             VALUE P_SCM_SITE_ID
            ,'P_PROJECT_CODE'            VALUE P_PROJECT_CODE
            ,'P_ITEM_ID'                 VALUE P_ITEM_ID
            ,'P_CUSTOMER_PROJECT_CODE'   VALUE P_CUSTOMER_PROJECT_CODE
            ,'P_CUSTOMER_MODEL'          VALUE P_CUSTOMER_MODEL
            ,'P_VALID_YN'                VALUE P_VALID_YN
            ,'P_CREATED_BY'              VALUE P_CREATED_BY
            ,'P_USERINFO'                VALUE P_USERINFO
            ,'P_USER_ID'                 VALUE P_USER_ID
            ,'P_MENU_ID'                 VALUE P_MENU_ID
        );
        V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'ERROR', n_log_count, 'EXCEPTION', '', SYSDATE, V_PROC_INPUT, V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE); END;
        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0006_GET_CUSTOMER_MODEL_MAPPING_DATA;