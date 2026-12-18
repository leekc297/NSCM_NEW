PACKAGE         PKG_SCP0006
IS
    /*
     * Package ID   : PKG_SCP0006
     * Description  : SCP0006 Project Route
     * Program History
     *===================================================================================================
     *   Date       In Charge      Description
     *===================================================================================================
     * 2026/09/14                  MSSQL -> Oracle 전환
     */

    PROCEDURE P_SCP0006_GET_PROJECT_ROUTE_SITE
    (
        P_DIVISION_ID     IN  VARCHAR2,
        P_SCM_SITE_ID     IN  VARCHAR2,
        P_PROJECT_CODE    IN  VARCHAR2,
        P_ITEM_ID         IN  VARCHAR2,
        P_FROM_YYYYMM     IN  VARCHAR2,
        P_TO_YYYYMM       IN  VARCHAR2,
        P_STATUS          IN  VARCHAR2,
        P_DEBUG_MODE      IN  VARCHAR2 DEFAULT 'F',
        O_RC1             OUT SYS_REFCURSOR,
        O_RESULT_CODE     OUT VARCHAR2,
        O_RESULT_MSG      OUT VARCHAR2
    );

    PROCEDURE P_SCP0006_GET_PROJECT_ROUTE_SITE_82
    (
        P_DIVISION_ID     IN  VARCHAR2,
        P_SCM_SITE_ID     IN  VARCHAR2,
        P_PROJECT_CODE    IN  VARCHAR2,
        P_ITEM_ID         IN  VARCHAR2,
        P_FROM_YYYYMM     IN  VARCHAR2,
        P_TO_YYYYMM       IN  VARCHAR2,
        P_STATUS          IN  VARCHAR2,
        P_DEBUG_MODE      IN  VARCHAR2 DEFAULT 'F',
        O_RC1             OUT SYS_REFCURSOR,
        O_RESULT_CODE     OUT VARCHAR2,
        O_RESULT_MSG      OUT VARCHAR2
    );

    PROCEDURE P_SCP0006_GET_PROJECT_ROUTE_BOM
    (
        P_DIVISION_ID     IN  VARCHAR2,
        P_SCM_SITE_ID     IN  VARCHAR2,
        P_MODEL_ID        IN  VARCHAR2,
        P_PROJECT_CODE    IN  VARCHAR2,
        O_RC1             OUT SYS_REFCURSOR,
        O_RESULT_CODE     OUT VARCHAR2,
        O_RESULT_MSG      OUT VARCHAR2
    );

    PROCEDURE P_SCP0006_GET_PROJECT_ROUTE_BOM_82
    (
        P_DIVISION_ID     IN  VARCHAR2,
        P_SCM_SITE_ID     IN  VARCHAR2,
        P_MODEL_ID        IN  VARCHAR2,
        P_PROJECT_CODE    IN  VARCHAR2,
        O_RC1             OUT SYS_REFCURSOR,
        O_RESULT_CODE     OUT VARCHAR2,
        O_RESULT_MSG      OUT VARCHAR2
    );

    /* Project Route Plant Site 조회 */
    PROCEDURE P_SCP0006_GET_PROJECT_ROUTE_PLANT
    (
        P_DIVISION_ID     IN  VARCHAR2,
        P_SCM_SITE_ID     IN  VARCHAR2,
        P_PROJECT_CODE    IN  VARCHAR2,
        P_ITEM_ID         IN  VARCHAR2,
        O_RC1             OUT SYS_REFCURSOR,
        O_RC2             OUT SYS_REFCURSOR,
        O_RESULT_CODE     OUT VARCHAR2,
        O_RESULT_MSG      OUT VARCHAR2
    );

    PROCEDURE P_SCP0006_SAVE_PROJECT_ROUTE_PLANT
    (
        P_ACTIVE_FLAG     IN  CLOB,
        P_PRIORITY_SEQ    IN  CLOB,
        P_DIVISION_ID     IN  CLOB,
        P_PROJECT_CODE    IN  CLOB,
        P_SCM_SITE_ID     IN  CLOB,
        P_PLANT_SITE_ID   IN  CLOB,
        P_ITEM_ID         IN  CLOB,
        P_PRIORITY        IN  CLOB,
        P_FROM_YYYYMMDD   IN  CLOB,
        P_TO_YYYYMMDD     IN  CLOB,
        P_VALID_YN        IN  CLOB,
        P_CREATED_BY      IN  CLOB,
        P_CREATION_DATE   IN  CLOB,
        P_LAST_UPDATED_BY IN  CLOB,
        P_DEBUG_MODE      IN  VARCHAR2 DEFAULT 'F',
        O_RESULT_CODE     OUT VARCHAR2,
        O_RESULT_CNT      OUT NUMBER,
        O_RESULT_MSG      OUT VARCHAR2
    );

END PKG_SCP0006;