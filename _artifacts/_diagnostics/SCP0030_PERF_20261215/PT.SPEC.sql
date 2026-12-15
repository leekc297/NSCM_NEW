PACKAGE PKG_SCP0030_PT
IS
/*
 * Program ID   : PKG_SCP0030
 * Description  : BOD ITEM (SCP > Master > BOD ITEM)
 * Program History
 *===================================================================================================
 *   Date        Description
 *===================================================================================================
 *===================================================================================================
 */

    PROCEDURE P_SCP0030_GET_BOD_ITEM
    (
        P_DIVISION_ID     IN  VARCHAR2
      , P_FROM_SITE       IN  VARCHAR2
      , P_TO_SITE         IN  VARCHAR2
      , P_INCOTERMS       IN  VARCHAR2
      , P_TRANS_MODE      IN  VARCHAR2
      , P_ITEM_ID         IN  VARCHAR2
      , P_NICK_NAME       IN  VARCHAR2
      , P_VALID           IN  VARCHAR2
      , P_USER_ID         IN  VARCHAR2
      , P_MENU_ID         IN  VARCHAR2
      , O_RC1             OUT SYS_REFCURSOR
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0030_GET_BOD_EXCLUDED_ITEM
    (
        P_DIVISION_ID     IN  VARCHAR2
      , P_FROM_SITE       IN  VARCHAR2
      , P_TO_SITE         IN  VARCHAR2
      , P_INCOTERMS       IN  VARCHAR2
      , P_TRANS_MODE      IN  VARCHAR2
      , P_ITEM_ID         IN  VARCHAR2
      , P_NICK_NAME       IN  VARCHAR2
      , P_VALID           IN  VARCHAR2
      , P_PLAN_GROUP_ID   IN  VARCHAR2
      , P_USER_ID         IN  VARCHAR2
      , P_MENU_ID         IN  VARCHAR2
      , O_RC1             OUT SYS_REFCURSOR
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0030_SAVE_BOD_ITEM
    (
        P_DATA            IN  CLOB
      , P_USER_ID         IN  VARCHAR2
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0030_SAVE_BOD_EXCLUDED_ITEM
    (
        P_DATA            IN  CLOB
      , P_USER_ID         IN  VARCHAR2
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    );

    PROCEDURE P_SCP0030_GET_BOD_POPUP
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    );

END PKG_SCP0030_PT;