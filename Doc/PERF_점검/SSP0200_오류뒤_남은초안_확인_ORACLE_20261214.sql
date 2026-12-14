-- ==============================================================================================================
-- SSP0200 저장 오류 뒤 하단에 남은 초안 확인 Oracle(TO-BE 클라우드). 조회 전용(SELECT)
-- 실행 : SQL Developer 에서 파일 전체를 F5(스크립트 실행)
--   시작 일자 : YYYYMMDD. 그대로 두면 20261211. R1, R3 는 시작 일자부터 오늘까지 조회
-- 회신 : R1 ~ R3 결과 전체
-- ==============================================================================================================
SET DEFINE ON
SET VERIFY OFF
SET LINESIZE 4000
ACCEPT P_DATE CHAR DEFAULT '20261211' PROMPT '시작 일자 YYYYMMDD (그대로 두면 20261211)'
VARIABLE V_DAY VARCHAR2(8)
BEGIN
    :V_DAY := CASE WHEN UPPER(TRIM('&P_DATE')) = 'TODAY' THEN TO_CHAR(SYSDATE, 'YYYYMMDD') ELSE NVL(TRIM('&P_DATE'), '20261211') END;
END;
/

-- ==============================================================================================================
-- [R1] 시작 일자 이후 만든 변경요청별 확정 건수와 지금 상태
--   SO_CONFIRM_CNT(초안이 남은 요청만 계산) > 0 : 같은 SO 중 앞 행만 초안으로 남음
--   ERP_ERR_CNT > 0 이고 DRAFT_CNT > 0    : ERP 가 거절한 행만 되돌리고 나머지가 초안으로 남음
--   UNDO_KIND : CANCEL = 요청 전체 취소, ERP_FAIL = 작성 중 ERP 전송 실패로 되돌림, ETC = 요청 완료 뒤 반려 등
-- ==============================================================================================================
WITH D AS (
    SELECT /*+ MATERIALIZE */
           E.CHANGE_REQ_NO, E.CONFIRM_ID, E.DIVISION_ID, E.ERP_SO_NO, E.VALID_YN, E.CREATED_BY, E.CREATION_DATE
         , C.SHIPMENT_STATUS, C.CHANGE_REQ_NO AS NOW_REQ_NO
      FROM SCM_MGR.SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE E
         , SCM_MGR.SSP_ANL_SHIP_CONFIRM            C
     WHERE E.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
       AND C.CONFIRM_ID(+)  = E.CONFIRM_ID
), G AS (
    SELECT CHANGE_REQ_NO, MIN(CREATION_DATE) AS REQ_AT, MAX(CREATED_BY) AS USER_ID, MAX(DIVISION_ID) AS DIVISION_ID, MAX(ERP_SO_NO) AS ERP_SO_NO
         , COUNT(*) AS SAVE_CNT
         , COUNT(CASE WHEN VALID_YN = 'N' THEN 1 END) AS UNDO_CNT
         , COUNT(CASE WHEN SHIPMENT_STATUS = 'D' AND NOW_REQ_NO = CHANGE_REQ_NO THEN 1 END) AS DRAFT_CNT
      FROM D
     GROUP BY CHANGE_REQ_NO
)
SELECT G.CHANGE_REQ_NO, TO_CHAR(G.REQ_AT, 'YYYY-MM-DD HH24:MI:SS') AS REQ_AT, G.USER_ID, G.DIVISION_ID, G.ERP_SO_NO
     , R.CHANGE_REQ_STATUS, G.SAVE_CNT, G.UNDO_CNT, G.DRAFT_CNT
     , CASE WHEN G.UNDO_CNT = 0 THEN NULL WHEN R.VALID_YN = 'N' THEN 'CANCEL' WHEN R.CHANGE_REQ_STATUS IN ('D', 'E', 'P') THEN 'ERP_FAIL' ELSE 'ETC' END AS UNDO_KIND
     , CASE WHEN G.ERP_SO_NO IS NOT NULL AND G.DRAFT_CNT > 0
            THEN (SELECT COUNT(*) FROM SCM_MGR.SSP_ANL_SHIP_CONFIRM S
                   WHERE S.DIVISION_ID = G.DIVISION_ID AND S.ERP_SO_NO = G.ERP_SO_NO AND S.SHIPMENT_STATUS = 'C') END AS SO_CONFIRM_CNT
     , (SELECT COUNT(*) FROM SCM_MGR.SSP_ANL_SHIP_ERP_ERROR_CONFIRM X
         WHERE X.ATTRIBUTE1 = G.CHANGE_REQ_NO AND X.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')) AS ERP_ERR_CNT
  FROM G, SCM_MGR.SSP_ANL_SHIP_CONFIRM_CHG_REQ R
 WHERE R.CHANGE_REQ_NO(+) = G.CHANGE_REQ_NO
 ORDER BY G.REQ_AT
;

-- ==============================================================================================================
-- [R2] 지금 남아 있는 초안 전체(만든 일자 제한 없음). SHOW_YN = Y 인 행이 USER_ID 의 하단에 조회됨
-- ==============================================================================================================
SELECT E.LAST_UPDATED_BY AS USER_ID, C.CHANGE_REQ_NO, C.DIVISION_ID, C.ERP_SO_NO, C.CONFIRM_ID, C.ITEM_ID
     , C.QTY, E.NEW_QTY, C.TRANSPORT_MODE, E.NEW_TRANSPORT_MODE, E.NEW_YN, E.VALID_YN
     , CASE WHEN E.VALID_YN = 'Y' AND E.ATTRIBUTE1 = 'Y' THEN 'Y' ELSE 'N' END AS SHOW_YN
     , TO_CHAR(E.CREATION_DATE, 'YYYY-MM-DD HH24:MI:SS') AS DRAFT_AT
  FROM SCM_MGR.SSP_ANL_SHIP_CONFIRM            C
     , SCM_MGR.SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE E
 WHERE C.SHIPMENT_STATUS  = 'D'
   AND E.CHANGE_REQ_NO(+) = C.CHANGE_REQ_NO
   AND E.CONFIRM_ID(+)    = C.CONFIRM_ID
 ORDER BY DRAFT_AT, C.CONFIRM_ID
;

-- ==============================================================================================================
-- [R3] 시작 일자 이후 ERP 거절 내역
-- ==============================================================================================================
SELECT X.ATTRIBUTE1 AS CHANGE_REQ_NO, X.CONFIRM_ID, X.E_TYPE, X.E_MESSAGE, X.CREATED_BY
     , TO_CHAR(X.CREATION_DATE, 'YYYY-MM-DD HH24:MI:SS') AS ERR_AT
  FROM SCM_MGR.SSP_ANL_SHIP_ERP_ERROR_CONFIRM X
 WHERE X.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
 ORDER BY X.CREATION_DATE
;
