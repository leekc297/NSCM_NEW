FUNCTION           "FN_SCM_ADM_GET_MAIL_SQL" 
(
    P_CATEGORYID  IN PLS_INTEGER
)
RETURN T_STR_TAB PIPELINED
/*
 * Program ID   : FN_SCM_ADM_GET_MAIL_SQL
 * Description  : sql_long_text를 가져온다.
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018/03/06   ygkim   Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018/05/03   ygkim	@v_SQL5 추가
 * 2018/07/16   hwyoon	쿼리 분할 삭제
 * 2026-07-03   ZIONEX  [PJ202650304]  NextSCM Migration
 */
AS

    V_SQL   CLOB;
    V_SQL2  VARCHAR2(4000 CHAR);
    V_SQL3  VARCHAR2(4000 CHAR);
    V_SQL4  VARCHAR2(4000 CHAR);
    V_SQL5  VARCHAR2(4000 CHAR);

BEGIN

    BEGIN
        SELECT NRM.SQL_LONG_TEXT
          INTO V_SQL
          FROM SCM_ADM_RECIPIENT_LIST NRM
         WHERE NRM.CATEGORY_ID = P_CATEGORYID;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_SQL := NULL;
    END;

    IF V_SQL IS NULL OR DBMS_LOB.GETLENGTH(V_SQL) = 0 THEN
        V_SQL := 'SELECT '''' segment1,'''' segment2,'''' segment3,'''' segment4,'''' segment5,'''' segment6,'''' segment7,'''' segment8,'''' segment9,'''' segment10'
              || ','''' user_id,''KO'' language_code,'''' user_name,'''' email_addr,'''' mobile_phone ,'''' column1,'''' column2,''''  column3,'''' column4,'''' column5'
              || ','''' column6,'''' column7,'''' column8,'''' column9,'''' column10,''N''  detail_message_flag';
    END IF;

    /* SET @v_SQL2 =SUBSTRING(@v_SQL, 1,256*8); */
    /* SET @v_SQL3 =SUBSTRING(@v_SQL, 256*8+1,256*8); */
    /* SET @v_SQL4 =SUBSTRING(@v_SQL, 256*16+1,256*8); */
    /* SET @v_SQL5 =SUBSTRING(@v_SQL, 256*24+1,256*8); */

    V_SQL2 := DBMS_LOB.SUBSTR(V_SQL, 4000, 1);

    /* SELECT @v_SQL2, @v_SQL3, @v_SQL4, @v_SQL5 */
    PIPE ROW (V_SQL2);

    RETURN;

END;