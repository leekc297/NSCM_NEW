PACKAGE         PKG_SCP0009
IS

    PROCEDURE P_SCP0009_GET_SHIPMENT_PLAN_FG
    (
        P_FROM_YYYYMMDD         IN  VARCHAR2,
        P_TO_YYYYMMDD           IN  VARCHAR2,
        P_DIVISION_ID           IN  VARCHAR2,
        P_BIZ_TYPE              IN  VARCHAR2,
        P_PROJECT_CODE          IN  VARCHAR2,
        P_ITEM_ID               IN  VARCHAR2,
        P_ELECTYPE              IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_PLAN_TYPE             IN  VARCHAR2,
        P_SEQ                   IN  VARCHAR2,
        P_FROMSITE              IN  VARCHAR2,
        P_TEAM_ID               IN  VARCHAR2,
        P_TOSITE                IN  VARCHAR2,
        P_BUCKET                IN  VARCHAR2,
        P_TO_PERIOD             IN  VARCHAR2,
        P_CHK_ALL               IN  VARCHAR2,
        P_PROGRAM_ID            IN  VARCHAR2 DEFAULT 'SCP0009',
        P_SHEET_NAME            IN  VARCHAR2 DEFAULT 'Shipment Plan FG',
        P_USER_ID               IN  VARCHAR2,
        P_DEBUG_MODE            IN  VARCHAR2 DEFAULT 'F',
        O_RC1                   OUT SYS_REFCURSOR,
        O_RC2                   OUT SYS_REFCURSOR,   /* 수정가능여부 구간 (P_BUCKET 이 WEEKLY·MONTHLY 일 때만 행이 있다) */
        O_RC3                   OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0009_GET_SHIP_PLAN_FG_TITLE_PARAL
    (
        P_FROM_YYYYMMDD         IN  VARCHAR2,
        P_TO_YYYYMMDD           IN  VARCHAR2,
        P_DIVISION_ID           IN  VARCHAR2,
        P_BIZ_TYPE              IN  VARCHAR2,
        P_PROJECT_CODE          IN  VARCHAR2,
        P_ITEM_ID               IN  VARCHAR2,
        P_ELECTYPE              IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_PLAN_TYPE             IN  VARCHAR2,
        P_SEQ                   IN  VARCHAR2,
        P_FROMSITE              IN  VARCHAR2,
        P_TEAM_ID               IN  VARCHAR2,
        P_TOSITE                IN  VARCHAR2,
        P_BUCKET                IN  VARCHAR2,
        P_CHK_ALL               IN  VARCHAR2,
        P_PROGRAM_ID            IN  VARCHAR2 DEFAULT 'SCP0009',
        P_SHEET_NAME            IN  VARCHAR2 DEFAULT 'Shipment Plan FG',
        P_USER_ID               IN  VARCHAR2,
        P_DEBUG_MODE            IN  VARCHAR2 DEFAULT 'F',
        O_RC1                   OUT SYS_REFCURSOR,
        O_RC2                   OUT SYS_REFCURSOR,   /* 수정가능여부 구간 */
        O_RC3                   OUT SYS_REFCURSOR    /* Fix 컬럼 색상 설정 */
    );

    /* Shipment Plan - pegging 조회 */
    PROCEDURE P_SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING
    (
        P_DIVISION_ID               IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD       IN  VARCHAR2,
        P_PLAN_TYPE                 IN  VARCHAR2,
        P_SEQ                       IN  NUMBER,
        P_ITEM_ID                   IN  VARCHAR2,
        P_ORIGIN_FROM_DIVISION_ID   IN  VARCHAR2,
        P_ORIGIN_TO_DIVISION_ID     IN  VARCHAR2,
        P_ELECTRODE_TYPE            IN  VARCHAR2,
        P_BIZ_TYPE                  IN  VARCHAR2,
        P_TO_SITE                   IN  VARCHAR2,
        P_DUEDATE                   IN  VARCHAR2,
        P_PROJECT_CODE              IN  VARCHAR2,
        O_RC1                       OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM
    (
        P_DIVISION_ID           IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_PLAN_TYPE             IN  VARCHAR2,
        P_SEQ                   IN  NUMBER,
        P_ITEM_ID               IN  VARCHAR2,
        P_PROJECT_CODE          IN  VARCHAR2,
        P_TO_SITE               IN  VARCHAR2,
        P_DUEDATE               IN  VARCHAR2,
        O_RC1                   OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_FIX
    (
        P_ACTIVE_FLAG               IN  VARCHAR2,
        P_DIVISION_ID               IN  VARCHAR2,
        P_BIZ_TYPE                  IN  VARCHAR2,
        P_ITEM_ID                   IN  VARCHAR2,
        P_TO_SITE                   IN  VARCHAR2,
        P_FROM_SITE                 IN  VARCHAR2,
        P_PROJECT_CODE              IN  VARCHAR2,
        P_INCOTERMS                 IN  VARCHAR2,
        P_BOD_ID                    IN  VARCHAR2,
        P_YYYYMMDD                  IN  VARCHAR2,
        P_QTY                       IN  VARCHAR2,
        P_ORIGIN_FROM_DIVISION_ID   IN  VARCHAR2,
        P_ORIGIN_TO_DIVISION_ID     IN  VARCHAR2,
        P_ELECTRODE_TYPE            IN  VARCHAR2,
        P_FIX_REASON                IN  VARCHAR2,
        P_USER_ID                   IN  VARCHAR2,
        P_DEBUG_MODE                IN  VARCHAR2 DEFAULT 'F',
        O_RC1                       OUT SYS_REFCURSOR    /* result_code · result_cnt */
    );

    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET
    (
        P_SCP0009   IN  T_SCP0009_TAB,
        O_RC1       OUT SYS_REFCURSOR    /* result_code · result_cnt */
    );

    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY
    (
        P_SCP0009   IN  T_SCP0009_TAB,
        O_RC1       OUT SYS_REFCURSOR    /* result_code · result_cnt */
    );

    PROCEDURE P_SCP0011_GET_LAST_PLAN_VERSION
    (
        P_DIVISION_ID   IN  VARCHAR2,
        O_RC1           OUT SYS_REFCURSOR
    );

    FUNCTION F_SCP0009_JSON_TO_COLLECTION
    (
        P_DATA  IN CLOB
    )
    RETURN T_SCP0009_TAB;

    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY_JSON
    (
        P_DATA  IN  CLOB
      , O_RC1   OUT SYS_REFCURSOR    /* RESULT_CODE · RESULT_CNT | ERR_MESSAGE */
    );

    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET_JSON
    (
        P_DATA  IN  CLOB
      , O_RC1   OUT SYS_REFCURSOR    /* RESULT_CODE · RESULT_CNT | ERR_MESSAGE */
    );

    --  2026.12.06 AJS (START)
    PROCEDURE P_SCP0009_EXE_RTF_SIMULATION
    (
        P_DIVISION_ID           IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_PLAN_TYPE             IN  VARCHAR2,
        P_SEQ                   IN  NUMBER,
        O_RC1                   OUT SYS_REFCURSOR
    );
    
    --  2026.12.06 AJS (END)
END PKG_SCP0009;