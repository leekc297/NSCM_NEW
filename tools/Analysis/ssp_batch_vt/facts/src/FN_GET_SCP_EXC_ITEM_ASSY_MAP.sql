FUNCTION           "FN_GET_SCP_EXC_ITEM_ASSY_MAP" 
(
    P_DIVISION_ID  IN VARCHAR2 DEFAULT NULL
)
RETURN T_FN_GET_SCP_EXC_ITEM_ASSY_MAP_TAB PIPELINED
/*
 * Program ID   : FN_GET_SCP_EXC_ITEM_ASSY_MAP
 * Description  : SCP exclude 셀 품목과 하위 Cell Assy 매핑 정보 반환 함수
 * 실행 예제    : - 전체 : SELECT * FROM dbo.FN_GET_SCP_EXC_ITEM_ASSY_MAP (NULL)
 *				  - 소형 : SELECT * FROM dbo.FN_GET_SCP_EXC_ITEM_ASSY_MAP ('40')
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2025.09.01	hrkim			PJ20257329 최적화 Planning Input Constraint UI 개발 및 Master Validation 확산
 * 2026.07.06   ZIONEX  [PJ202650304]  NextSCM Migration
 */
AS

    V_PLAN_NAME  DATE := NULL;

BEGIN

    /*------------------------------------------------------------------------------------------------
     * bom 참조 기준 월요일
     *----------------------------------------------------------------------------------------------*/
    SELECT TO_DATE(NVL(MAX(YYYYMMDD), TO_CHAR(SYSDATE, 'YYYYMMDD')), 'YYYYMMDD')
      INTO V_PLAN_NAME
      FROM SCM_MST_BUCKET B
     WHERE 1 = 1
       AND B.YYYYMMDD <= TO_CHAR(SYSDATE, 'YYYYMMDD')
       AND B.DAYOFWEEK = 'MON'; /* 최근 월요일 */

    FOR R IN (
        WITH BOM_EXC AS (
            /* BOM 조정 구간 대상 데이터 추출 parent 또는 child에 scp exlucde 품목이 포함된 데이터 */
            SELECT A.COMPANY_ID
                 , A.DIVISION_ID
                 , A.SITE_ID
                 , A.PLANT_ID
                 , A.PARENT_ITEM_ID
                 , A.CHILD_ITEM_ID
                 , A.ALT_ID
                 , A.ALT_PRIORITY
                 , CASE WHEN PC.SCP_EXC_YN = 'Y' THEN 'Y' ELSE 'N' END AS PARENT_EXC_YN
                 , CASE WHEN CC.SCP_EXC_YN = 'Y' THEN 'Y' ELSE 'N' END AS CHILD_EXC_YN
                 , A.KEY_DATE
                 , B.SCP_PLAN_YN
                 , ROW_NUMBER() OVER (PARTITION BY A.COMPANY_ID
                                                 , A.DIVISION_ID
                                                 , A.SITE_ID
                                                 , A.PLANT_ID
                                                 , A.PARENT_ITEM_ID
                                                 , A.CHILD_ITEM_ID
                                          ORDER BY A.KEY_DATE DESC) AS RN
              FROM SCM_MST_BOM_ENG_SN A LEFT OUTER JOIN SCM_MST_ALTER_BOM_V B
                                     ON A.DIVISION_ID    = B.DIVISION_ID
                                    AND A.SITE_ID        = B.SITE_ID
                                    AND A.PLANT_ID       = B.PLANT_ID
                                    AND A.PARENT_ITEM_ID = B.PARENT_ITEM_ID
                                    AND A.CHILD_ITEM_ID  = B.CHILD_ITEM_ID
                 , SCM_MST_ITEM_SN      P
                 , SCM_MST_ITEM_CLASS_M PC
                 , SCM_MST_ITEM_SN      C
                 , SCM_MST_ITEM_CLASS_M CC
             WHERE 1 = 1
               AND P.COMPANY_ID  = A.COMPANY_ID
               AND P.DIVISION_ID = A.DIVISION_ID
               AND P.SITE_ID     = A.SITE_ID
               AND P.ITEM_ID     = A.PARENT_ITEM_ID
               AND PC.CLASS_ID   = P.ITEM_CLASS
               AND C.COMPANY_ID  = A.COMPANY_ID
               AND C.DIVISION_ID = A.DIVISION_ID
               AND C.SITE_ID     = A.SITE_ID
               AND C.ITEM_ID     = A.CHILD_ITEM_ID
               AND CC.CLASS_ID   = C.ITEM_CLASS
               AND NVL(P.ITEM_TYPE, 'Z') != 'R'
               AND NVL(C.ITEM_TYPE, 'Z') != 'R'
               AND (PC.SCP_EXC_YN = 'Y'
                     OR
                    CC.SCP_EXC_YN = 'Y'
                   )
               AND A.DIVISION_ID = CASE WHEN P_DIVISION_ID IS NULL
                                        THEN A.DIVISION_ID
                                        ELSE P_DIVISION_ID
                                   END
               AND V_PLAN_NAME  <  TO_DATE(TO_CHAR(A.EFF_END_DATE, 'YYYYMMDD'), 'YYYYMMDD')
               AND A.ACTIVE_FLAG  = 'Y'
               AND (A.ALT_ID IS NULL
                     OR (A.ALT_ID IS NOT NULL AND B.SCP_PLAN_YN IS NULL AND NVL(A.ALT_PRIORITY, 1) = 1)
                     OR (A.ALT_ID IS NOT NULL AND B.SCP_PLAN_YN IS NOT NULL AND B.SCP_PLAN_YN = 'Y'))
        )
      , ALT_PRIORITY AS (
            /* cell 모델기준 cell assy 하나만 매핑되어야 하기 때문에 parent기준 child 하나만 선택 (alt_id null 우선) */
            SELECT *
              FROM (SELECT T.*
                         , ROW_NUMBER() OVER (PARTITION BY COMPANY_ID
                                                         , DIVISION_ID
                                                         , SITE_ID
                                                         , PLANT_ID
                                                         , PARENT_ITEM_ID
                                                  ORDER BY CASE WHEN ALT_ID IS NULL
                                                                THEN 1
                                                                ELSE 2
                                                           END
                                                         , ALT_ID
                                                         , ALT_PRIORITY) AS ALT_PRIORITY_RN
                      FROM BOM_EXC T
                     WHERE 1 = 1
                       AND RN = 1
                   ) TGT
             WHERE 1 = 1
               AND ALT_PRIORITY_RN = 1
        )
      , RECURSIVE_QUERY (COMPANY_ID, DIVISION_ID, SITE_ID, PLANT_ID, MODEL_ID_EXC, PARENT_ITEM_ID, CHILD_ITEM_ID, PARENT_EXC_YN, CHILD_EXC_YN, LVL) AS (
            /* SCP exclude item부터 하위 BOM 전개 */
            SELECT A.COMPANY_ID
                 , A.DIVISION_ID
                 , A.SITE_ID
                 , A.PLANT_ID
                 , A.PARENT_ITEM_ID AS MODEL_ID_EXC
                 , A.PARENT_ITEM_ID
                 , A.CHILD_ITEM_ID
                 , A.PARENT_EXC_YN
                 , A.CHILD_EXC_YN
                 , 1 AS LVL
              FROM ALT_PRIORITY A
             WHERE 1 = 1
               AND A.PARENT_EXC_YN = 'Y' /* SCP Exclude 품목부터 하위 전개 */
            UNION ALL
            SELECT C.COMPANY_ID
                 , C.DIVISION_ID
                 , C.SITE_ID
                 , C.PLANT_ID
                 , P.MODEL_ID_EXC
                 , C.PARENT_ITEM_ID
                 , C.CHILD_ITEM_ID
                 , C.PARENT_EXC_YN
                 , C.CHILD_EXC_YN
                 , P.LVL + 1
              FROM ALT_PRIORITY   C
                 , RECURSIVE_QUERY P
             WHERE 1 = 1
               AND P.COMPANY_ID    = C.COMPANY_ID
               AND P.DIVISION_ID   = C.DIVISION_ID
               AND P.SITE_ID       = C.SITE_ID
               AND P.PLANT_ID      = C.PLANT_ID
               AND P.CHILD_ITEM_ID = C.PARENT_ITEM_ID
               AND P.LVL < 8
        )
        SELECT COMPANY_ID
             , DIVISION_ID
             , SITE_ID
             , PLANT_ID
             , MODEL_ID_EXC       AS SCP_EXC_ITEM_ID
             , MAX(CHILD_ITEM_ID) AS CELL_ASSY_ITEM_ID
          FROM RECURSIVE_QUERY
         WHERE 1 = 1
           AND CHILD_EXC_YN = 'N'
         GROUP BY COMPANY_ID
                , DIVISION_ID
                , SITE_ID
                , PLANT_ID
                , MODEL_ID_EXC
    ) LOOP

        PIPE ROW (T_FN_GET_SCP_EXC_ITEM_ASSY_MAP_ROW(
              R.COMPANY_ID
            , R.DIVISION_ID
            , R.SITE_ID
            , R.PLANT_ID
            , R.SCP_EXC_ITEM_ID
            , R.CELL_ASSY_ITEM_ID));

    END LOOP;

    RETURN;

END;