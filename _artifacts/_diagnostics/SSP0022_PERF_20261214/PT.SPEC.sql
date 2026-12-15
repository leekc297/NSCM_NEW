CREATE OR REPLACE PACKAGE         PKG_SSP0022_PT
IS
/*
 * Program ID   : PKG_SSP0022_PT
 * Description  : SSP0022 Shipment Request(Electrode)
 * Program History
 *===================================================================================================
 * Date         In Charge       Description
 *===================================================================================================
 * 2026.09.27   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */

    /* AS-IS SSP0022_GET_SHEET_CALENDAR_3SPAN */
    PROCEDURE P_SSP0022_GET_SHEET_CALENDAR_3SPAN
    (
        P_START_YYYYMMDD        IN  VARCHAR2
      , P_END_YYYYMMDD          IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

    /* AS-IS SSP0022_GET_BOD_ITEM_VALID_CHECK */
    PROCEDURE P_SSP0022_GET_BOD_ITEM_VALID_CHECK
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_BOD_ID                IN  VARCHAR2
      , P_TO_SITE               IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

    /* AS-IS SSP0022_GET_ITEM_POPUP */
    PROCEDURE P_SSP0022_GET_ITEM_POPUP
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_FROM_SITE_ID          IN  VARCHAR2
      , P_TO_SITE_ID            IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_BOD_ID                IN  VARCHAR2
      , P_INCOTERMS             IN  VARCHAR2
      , P_TRANSPORT_MODE        IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

    /* AS-IS SSP0022_GET_REQUEST_DETAIL */
    PROCEDURE P_SSP0022_GET_REQUEST_DETAIL
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_FROM_YYYYMMDD         IN  VARCHAR2
      , P_TO_YYYYMMDD           IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_CELL_TYPE             IN  VARCHAR2
      , P_LOT_ID                IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_NICK_NAME             IN  VARCHAR2
      , P_USER_ID               IN  VARCHAR2
      , P_REQUESTOR_ID          IN  VARCHAR2
      , P_PROGRAM_ID            IN  VARCHAR2
      , P_SHEET_NAME            IN  VARCHAR2
      , P_REAL_FLAG             IN  VARCHAR2
      , P_NON_CHK               IN  VARCHAR2
      , P_MY_MODEL_CHK          IN  VARCHAR2
      , P_DELEGATE_CHK          IN  VARCHAR2
      , P_PART_LEADER_CHK       IN  VARCHAR2
      , P_TEAM_LEADER_CHK       IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

    /* AS-IS SSP0022_GET_REQUEST_DETAIL_EXCEL_DOWN */
    PROCEDURE P_SSP0022_GET_REQUEST_DETAIL_EXCEL_DOWN
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_FROM_YYYYMMDD         IN  VARCHAR2
      , P_TO_YYYYMMDD           IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_CELL_TYPE             IN  VARCHAR2
      , P_LOT_ID                IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_NICK_NAME             IN  VARCHAR2
      , P_USER_ID               IN  VARCHAR2
      , P_REQUESTOR_ID          IN  VARCHAR2
      , P_PROGRAM_ID            IN  VARCHAR2
      , P_SHEET_NAME            IN  VARCHAR2
      , P_REAL_FLAG             IN  VARCHAR2
      , P_NON_CHK               IN  VARCHAR2
      , P_MY_MODEL_CHK          IN  VARCHAR2
      , P_DELEGATE_CHK          IN  VARCHAR2
      , P_PART_LEADER_CHK       IN  VARCHAR2
      , P_TEAM_LEADER_CHK       IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

    /* AS-IS SSP0022_GET_STOCK_DETAIL */
    PROCEDURE P_SSP0022_GET_STOCK_DETAIL
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_FROM_YYYYMMDD         IN  VARCHAR2
      , P_TO_YYYYMMDD           IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_CELL_TYPE             IN  VARCHAR2
      , P_LOT_ID                IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_NICK_NAME             IN  VARCHAR2
      , P_USER_ID               IN  VARCHAR2
      , P_PROGRAM_ID            IN  VARCHAR2
      , P_SHEET_NAME            IN  VARCHAR2
      , P_REAL_FLAG             IN  VARCHAR2
      , P_NON_CHK               IN  VARCHAR2
      , P_MY_MODEL_CHK          IN  VARCHAR2
      , P_DELEGATE_CHK          IN  VARCHAR2
      , P_PART_LEADER_CHK       IN  VARCHAR2
      , P_TEAM_LEADER_CHK       IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

    PROCEDURE P_SSP0022_PSI_PRE
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_USER_ID               IN  VARCHAR2
      , P_NON_CHK               IN  VARCHAR2
      , P_MY_MODEL_CHK          IN  VARCHAR2
      , P_DELEGATE_CHK          IN  VARCHAR2
      , P_PART_LEADER_CHK       IN  VARCHAR2
      , P_TEAM_LEADER_CHK       IN  VARCHAR2
    );

    PROCEDURE P_SSP0022_PSI_ETD
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_CELL_TYPE             IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_PLAN_END_YYYYMMDD     IN  VARCHAR2
      , P_RESULT_START_YYYYMMDD IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_NICK_NAME             IN  VARCHAR2
    );

    PROCEDURE P_SSP0022_PSI_INTRANSIT
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_CELL_TYPE             IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_PLAN_END_YYYYMMDD     IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_NICK_NAME             IN  VARCHAR2
    );

    PROCEDURE P_SSP0022_PSI_ROWDATA
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_CELL_TYPE             IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_FROM_YYYYMMDD         IN  VARCHAR2
      , P_TO_YYYYMMDD           IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_NICK_NAME             IN  VARCHAR2
    );

    PROCEDURE P_SSP0022_PSI_INV_REQ
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_PLAN_END_YYYYMMDD     IN  VARCHAR2
    );

    PROCEDURE P_SSP0022_PSI_INV_PLAN
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_PLAN_END_YYYYMMDD     IN  VARCHAR2
    );

    PROCEDURE P_SSP0022_PSI_RESULT
    (
        P_PROGRAM_ID            IN  VARCHAR2
      , P_SHEET_NAME            IN  VARCHAR2
      , P_USER_ID               IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
    );

    PROCEDURE P_SSP0022_PSI_ROWDATA_OLD
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_CELL_TYPE             IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_FROM_YYYYMMDD         IN  VARCHAR2
      , P_TO_YYYYMMDD           IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_NICK_NAME             IN  VARCHAR2
    );

    PROCEDURE P_SSP0022_PSI_RESULT_OLD
    (
        P_PROGRAM_ID            IN  VARCHAR2
      , P_SHEET_NAME            IN  VARCHAR2
      , P_USER_ID               IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
    );

    /* AS-IS SSP0022_GET_SHIPMENT_PSI */
    PROCEDURE P_SSP0022_GET_SHIPMENT_PSI
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_CELL_TYPE             IN  VARCHAR2
      , P_PLAN_START_YYYYMMDD   IN  VARCHAR2
      , P_FROM_YYYYMMDD         IN  VARCHAR2
      , P_TO_YYYYMMDD           IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_NICK_NAME             IN  VARCHAR2
      , P_USER_ID               IN  VARCHAR2
      , P_PROGRAM_ID            IN  VARCHAR2
      , P_SHEET_NAME            IN  VARCHAR2
      , P_REAL_FLAG             IN  VARCHAR2
      , P_NON_CHK               IN  VARCHAR2
      , P_MY_MODEL_CHK          IN  VARCHAR2
      , P_DELEGATE_CHK          IN  VARCHAR2
      , P_PART_LEADER_CHK       IN  VARCHAR2
      , P_TEAM_LEADER_CHK       IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

    /* AS-IS SSP0022_SAVE_SHIPMENT_REQUEST */
    PROCEDURE P_SSP0022_SAVE_SHIPMENT_REQUEST
    (
        P_ACTIVE_FLAG           IN  VARCHAR2
      , P_DIVISION_ID           IN  VARCHAR2
      , P_COMPANY_ID            IN  VARCHAR2
      , P_SCM_SITE_ID           IN  VARCHAR2
      , P_PLANT_ID              IN  VARCHAR2
      , P_MODEL_ID              IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , P_FROM_SITE             IN  VARCHAR2
      , P_TO_SITE               IN  VARCHAR2
      , P_ETA_DATE              IN  VARCHAR2
      , P_BOD_ID                IN  VARCHAR2
      , P_QTY                   IN  VARCHAR2
      , P_INCOTERMS             IN  VARCHAR2
      , P_TRANSPORT_MODE        IN  VARCHAR2
      , P_CREATED_BY            IN  VARCHAR2
      , DEBUG_MODE              IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RC2                   OUT SYS_REFCURSOR
    );

    /* AS-IS SSP0022_SHIPMENT_REQUEST_EXCEL_UPLOAD */
    PROCEDURE P_SSP0022_SHIPMENT_REQUEST_EXCEL_UPLOAD
    (
        P_MODE                  IN  NUMBER
      , P_CREATED_BY            IN  VARCHAR2
      -- , O_RC1                   OUT SYS_REFCURSOR
      -- , O_RC2                   OUT SYS_REFCURSOR
      , P_PROGRAM_ID            IN  VARCHAR2 DEFAULT 'SSP0022'
      , P_SHEET_NAME            IN  VARCHAR2 DEFAULT 'Shipment Request(Electrode)'
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

END PKG_SSP0022_PT;