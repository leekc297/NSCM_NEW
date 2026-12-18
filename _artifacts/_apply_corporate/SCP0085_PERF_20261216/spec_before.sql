PACKAGE PKG_SCP0085
IS
    /*
     * Program ID   : PKG_SCP0085
     * Description  : SCP0085 Ending Inventory 화면
     * Program History
     *===================================================================================================
     *   Date       In Charge      Description
     *===================================================================================================
     * 2026.09.25   ZIONEX         [PJ202650304] MSSQL -> Oracle 전환
     */

    PROCEDURE P_SCP0085_GET_ENDING_INVENTORY
    (
        P_YYYYMM            IN  VARCHAR2
      , P_DIVISION_ID       IN  CLOB
      , P_PLANT_ID          IN  CLOB
      , P_ITEM_TYPE         IN  CLOB
      , P_ITEM_ID           IN  CLOB
      , P_PROFIT_CENTER     IN  CLOB
      , P_DEBUG_MODE        IN  VARCHAR2
      , O_RC1               OUT SYS_REFCURSOR
      , O_RESULT_CURSOR     OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0085_GET_ENDING_INVENTORY_DAILY
    (
        P_YYYYMMDD          IN  VARCHAR2
      , P_DIVISION_ID       IN  CLOB
      , P_PLANT_ID          IN  CLOB
      , P_ITEM_TYPE         IN  CLOB
      , P_ITEM_ID           IN  CLOB
      , P_PROFIT_CENTER     IN  CLOB
      , P_DEBUG_MODE        IN  VARCHAR2
      , O_RC1               OUT SYS_REFCURSOR
      , O_RESULT_CURSOR     OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0085_GET_SEARCH_INFO
    (
        P_YYYYMMDD          IN  VARCHAR2
      , O_RC1               OUT SYS_REFCURSOR
      , O_RESULT_CURSOR     OUT SYS_REFCURSOR
    );

END PKG_SCP0085;