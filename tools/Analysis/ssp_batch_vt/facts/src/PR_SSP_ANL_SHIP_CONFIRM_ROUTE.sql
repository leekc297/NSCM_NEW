PROCEDURE PR_SSP_ANL_SHIP_CONFIRM_ROUTE
(
  P_CONFIRM_ID  IN VARCHAR2
, P_ROUTE_ID    IN NUMBER
)
IS
/*
 * Program ID   : PR_SSP_ANL_SHIP_CONFIRM_ROUTE
 * Description  : 출하확정 경로 정보 반영
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *                           옛 시스템의 MERGE 는 갱신 먼저 · 없으면 추가로 나눴다(온라인 SQL 표준).
 */
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_CONFIRM_ROUTE';
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_ANL_SHIP_CONFIRM_ROUTE';   /* ▶ 테이블 필수 */
    V_LV_CONFIRM_ID     VARCHAR2(20 CHAR);
    V_LV_ROUTE_ID       NUMBER;
BEGIN

    FOR C IN (SELECT TOKEN AS CONFIRM_ID
                   , P_ROUTE_ID AS ROUTE_ID
                FROM TABLE(UF_FX_STRING_SPLIT(P_CONFIRM_ID, '^'))
               ORDER BY NR) LOOP

        V_LV_CONFIRM_ID := C.CONFIRM_ID;
        V_LV_ROUTE_ID := C.ROUTE_ID;

        IF V_LV_ROUTE_ID IS NOT NULL THEN
            UPDATE SSP_ANL_SHIP_CONFIRM_ROUTE A
               SET (A.ROUTE_ID
                  , A.FROM_COUNTRY
                  , A.FROM_CITY
                  , A.TRANSPORT_MODE
                  , A.PRIORITY
                  , A.DAYS_MON
                  , A.DAYS_TUE
                  , A.DAYS_WED
                  , A.DAYS_THU
                  , A.DAYS_FRI
                  , A.DAYS_SAT
                  , A.DAYS_SUN
                  , A.D_COUNTRY
                  , A.D_PORT_CODE
                  , A.D_PORT_NAME
                  , A.A_COUNTRY
                  , A.A_PORT_CODE
                  , A.A_PORT_NAME
                  , A.SHIPPING_COMPANY
                  , A.TO_COUNTRY
                  , A.TO_CITY
                  , A.SHIP_DOC_PREPARATION_DATE
                  , A.LT_DEPARTURE_INLAND
                  , A.LT_WAIT_SHIPPING
                  , A.LT_VOYAGE
                  , A.LT_LAY_OFF_CLEARANCE
                  , A.LT_ARRIVAL_INLAND
                  , A.LT_TYPE
                  , A.VALID_YN
                  , A.CREATED_BY
                  , A.CREATION_DATE
                  , A.LAST_UPDATED_BY
                  , A.LAST_UPDATE_DATE
                  , A.ATTRIBUTE1
                  , A.ATTRIBUTE2
                  , A.ATTRIBUTE3
                  , A.ATTRIBUTE4
                  , A.ATTRIBUTE5
                  , A.ATTRIBUTE6
                  , A.ATTRIBUTE7
                  , A.ATTRIBUTE8
                  , A.ATTRIBUTE9
                  , A.ATTRIBUTE10) =
                   (SELECT ROUTE_ID
                         , FROM_COUNTRY
                         , FROM_CITY
                         , TRANSPORT_MODE
                         , PRIORITY
                         , DAYS_MON
                         , DAYS_TUE
                         , DAYS_WED
                         , DAYS_THU
                         , DAYS_FRI
                         , DAYS_SAT
                         , DAYS_SUN
                         , D_COUNTRY
                         , D_PORT_CODE
                         , D_PORT_NAME
                         , A_COUNTRY
                         , A_PORT_CODE
                         , A_PORT_NAME
                         , SHIPPING_COMPANY
                         , TO_COUNTRY
                         , TO_CITY
                         , SHIP_DOC_PREPARATION_DATE
                         , LT_DEPARTURE_INLAND
                         , LT_WAIT_SHIPPING
                         , LT_VOYAGE
                         , LT_LAY_OFF_CLEARANCE
                         , LT_ARRIVAL_INLAND
                         , LT_TYPE
                         , VALID_YN
                         , CREATED_BY
                         , CREATION_DATE
                         , LAST_UPDATED_BY
                         , LAST_UPDATE_DATE
                         , ATTRIBUTE1
                         , ATTRIBUTE2
                         , ATTRIBUTE3
                         , ATTRIBUTE4
                         , ATTRIBUTE5
                         , ATTRIBUTE6
                         , ATTRIBUTE7
                         , ATTRIBUTE8
                         , ATTRIBUTE9
                         , '1111'   /*Monotoring*/
                      FROM SCP_MST_DISTRIBUTION_ROUTE
                     WHERE ROUTE_ID = V_LV_ROUTE_ID)
             WHERE A.CONFIRM_ID = V_LV_CONFIRM_ID
               AND EXISTS (SELECT 1
                             FROM SCP_MST_DISTRIBUTION_ROUTE
                            WHERE ROUTE_ID = V_LV_ROUTE_ID);

            IF SQL%ROWCOUNT = 0 THEN
                INSERT INTO SSP_ANL_SHIP_CONFIRM_ROUTE
                     (
                       CONFIRM_ID
                     , ROUTE_ID
                     , FROM_COUNTRY
                     , FROM_CITY
                     , TRANSPORT_MODE
                     , PRIORITY
                     , DAYS_MON
                     , DAYS_TUE
                     , DAYS_WED
                     , DAYS_THU
                     , DAYS_FRI
                     , DAYS_SAT
                     , DAYS_SUN
                     , D_COUNTRY
                     , D_PORT_CODE
                     , D_PORT_NAME
                     , A_COUNTRY
                     , A_PORT_CODE
                     , A_PORT_NAME
                     , SHIPPING_COMPANY
                     , TO_COUNTRY
                     , TO_CITY
                     , SHIP_DOC_PREPARATION_DATE
                     , LT_DEPARTURE_INLAND
                     , LT_WAIT_SHIPPING
                     , LT_VOYAGE
                     , LT_LAY_OFF_CLEARANCE
                     , LT_ARRIVAL_INLAND
                     , LT_TYPE
                     , VALID_YN
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE
                     , ATTRIBUTE1
                     , ATTRIBUTE2
                     , ATTRIBUTE3
                     , ATTRIBUTE4
                     , ATTRIBUTE5
                     , ATTRIBUTE6
                     , ATTRIBUTE7
                     , ATTRIBUTE8
                     , ATTRIBUTE9
                     , ATTRIBUTE10
                     )
                SELECT P_CONFIRM_ID   /* 옛 시스템이 토큰이 아니라 넘겨받은 문자열 전체를 넣는다 — 그대로 둔다 */
                     , ROUTE_ID
                     , FROM_COUNTRY
                     , FROM_CITY
                     , TRANSPORT_MODE
                     , PRIORITY
                     , DAYS_MON
                     , DAYS_TUE
                     , DAYS_WED
                     , DAYS_THU
                     , DAYS_FRI
                     , DAYS_SAT
                     , DAYS_SUN
                     , D_COUNTRY
                     , D_PORT_CODE
                     , D_PORT_NAME
                     , A_COUNTRY
                     , A_PORT_CODE
                     , A_PORT_NAME
                     , SHIPPING_COMPANY
                     , TO_COUNTRY
                     , TO_CITY
                     , SHIP_DOC_PREPARATION_DATE
                     , LT_DEPARTURE_INLAND
                     , LT_WAIT_SHIPPING
                     , LT_VOYAGE
                     , LT_LAY_OFF_CLEARANCE
                     , LT_ARRIVAL_INLAND
                     , LT_TYPE
                     , VALID_YN
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE
                     , ATTRIBUTE1
                     , ATTRIBUTE2
                     , ATTRIBUTE3
                     , ATTRIBUTE4
                     , ATTRIBUTE5
                     , ATTRIBUTE6
                     , ATTRIBUTE7
                     , ATTRIBUTE8
                     , ATTRIBUTE9
                     , '1111'   /*Monotoring*/
                  FROM SCP_MST_DISTRIBUTION_ROUTE
                 WHERE ROUTE_ID = V_LV_ROUTE_ID;
            END IF;
        END IF;
    END LOOP;

    /* RETURN 1 */

EXCEPTION
    WHEN OTHERS THEN
        /* AS-IS CATCH 는 RETURN -1 뿐이고 부르는 쪽이 결과값을 쓰지 않는다 */
        NULL;
END PR_SSP_ANL_SHIP_CONFIRM_ROUTE;