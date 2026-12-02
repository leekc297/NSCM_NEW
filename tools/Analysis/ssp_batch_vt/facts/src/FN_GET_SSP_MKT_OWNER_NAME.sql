FUNCTION "FN_GET_SSP_MKT_OWNER_NAME" 
(
  p_owner     IN VARCHAR2,
  p_delim     IN VARCHAR2,
  p_language  IN VARCHAR2
)
RETURN CLOB
AS
/*
 * Program ID   : FN_GET_SSP_MKT_OWNER_NAME
 * Description  : PROJECT OWNER  
 *        
 *        
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.11.01   juhlee     Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트
 * 2026.03.06   jcnam          [PJ20264226] NextSCM Pilot 설계 및 개발 
 *                             결함 - 담당자 값이 구분자로 끝나면(예 abc,) 반복이 끝나지 않던 것 수정(남은 값 없음 = 종료)
 *
 */
  v_owner     VARCHAR2(4000 CHAR) := p_owner;
  v_restr     CLOB := EMPTY_CLOB();
  v_username  VARCHAR2(4000 CHAR);
  v_token     VARCHAR2(4000 CHAR);
  n_pos       PLS_INTEGER;

  FUNCTION fn_trim(p_str VARCHAR2) RETURN VARCHAR2 IS
  BEGIN
    RETURN TRIM(p_str);
  END;
BEGIN

  IF v_owner IS NULL OR TRIM(v_owner) IS NULL THEN
    RETURN NULL;
  END IF;

  n_pos := INSTR(v_owner, p_delim);

  IF n_pos > 0 THEN
    LOOP
      EXIT WHEN n_pos <= 0;

      v_token := fn_trim(SUBSTR(v_owner, 1, n_pos - 1));

      IF p_language = 'KO' THEN
        BEGIN
          SELECT /*+ INDEX(U IDX02_SCM_MST_SSO_USER_INFO) */
                 U.USER_NAME || '(' || U.USER_ID || ')'
          INTO   v_username
          FROM   SCM_MST_SSO_USER_INFO U
          /* AS-IS MSSQL 은 대소문자를 가리지 않는다 — 원장 사용자 아이디는 거의 전건 소문자이므로 양쪽을 UPPER */
          WHERE  UPPER(U.USER_ID) = UPPER(v_token);
        EXCEPTION
          WHEN NO_DATA_FOUND THEN
            v_username := '(' || v_token || ')';
        END;
      ELSE
        BEGIN
          SELECT /*+ INDEX(U IDX02_SCM_MST_SSO_USER_INFO) */
                 U.USER_NAME_EN || '(' || U.USER_ID || ')'
          INTO   v_username
          FROM   SCM_MST_SSO_USER_INFO U
          /* AS-IS MSSQL 은 대소문자를 가리지 않는다 — 원장 사용자 아이디는 거의 전건 소문자이므로 양쪽을 UPPER */
          WHERE  UPPER(U.USER_ID) = UPPER(v_token);
        EXCEPTION
          WHEN NO_DATA_FOUND THEN
            v_username := '(' || v_token || ')';
        END;
      END IF;

      v_restr := TRIM(v_restr) || v_username || ',';

      v_owner := SUBSTR(v_owner, n_pos + LENGTH(p_delim));
      /* n_pos   := INSTR(v_owner, p_delim); */
      n_pos   := NVL(INSTR(v_owner, p_delim), 0);
    END LOOP;

    v_token := fn_trim(v_owner);

    IF p_language = 'KO' THEN
      BEGIN
        SELECT /*+ INDEX(U IDX02_SCM_MST_SSO_USER_INFO) */
               U.USER_NAME || '(' || U.USER_ID || ')'
        INTO   v_username
        FROM   SCM_MST_SSO_USER_INFO U
        /* AS-IS MSSQL 은 대소문자를 가리지 않는다 — 원장 사용자 아이디는 거의 전건 소문자이므로 양쪽을 UPPER */
        WHERE  UPPER(U.USER_ID) = UPPER(v_token);
      EXCEPTION
        WHEN NO_DATA_FOUND THEN
          v_username := '(' || v_token || ')';
      END;
    ELSE
      BEGIN
        SELECT /*+ INDEX(U IDX02_SCM_MST_SSO_USER_INFO) */
               U.USER_NAME_EN || '(' || U.USER_ID || ')'
        INTO   v_username
        FROM   SCM_MST_SSO_USER_INFO U
        /* AS-IS MSSQL 은 대소문자를 가리지 않는다 — 원장 사용자 아이디는 거의 전건 소문자이므로 양쪽을 UPPER */
        WHERE  UPPER(U.USER_ID) = UPPER(v_token);
      EXCEPTION
        WHEN NO_DATA_FOUND THEN
          v_username := '(' || v_token || ')';
      END;
    END IF;

    v_restr := v_restr || v_username;

  ELSE

    v_token := fn_trim(v_owner);

    IF p_language = 'KO' THEN
      BEGIN
        SELECT /*+ INDEX(U IDX02_SCM_MST_SSO_USER_INFO) */
               U.USER_NAME || '(' || U.USER_ID || ')'
        INTO   v_restr
        FROM   SCM_MST_SSO_USER_INFO U
        /* AS-IS MSSQL 은 대소문자를 가리지 않는다 — 원장 사용자 아이디는 거의 전건 소문자이므로 양쪽을 UPPER */
        WHERE  UPPER(U.USER_ID) = UPPER(v_token);
      EXCEPTION
        WHEN NO_DATA_FOUND THEN
          v_restr := '(' || v_token || ')';
      END;
    ELSE
      BEGIN
        SELECT /*+ INDEX(U IDX02_SCM_MST_SSO_USER_INFO) */
               U.USER_NAME_EN || '(' || U.USER_ID || ')'
        INTO   v_restr
        FROM   SCM_MST_SSO_USER_INFO U
        /* AS-IS MSSQL 은 대소문자를 가리지 않는다 — 원장 사용자 아이디는 거의 전건 소문자이므로 양쪽을 UPPER */
        WHERE  UPPER(U.USER_ID) = UPPER(v_token);
      EXCEPTION
        WHEN NO_DATA_FOUND THEN
          v_restr := '(' || v_token || ')';
      END;
    END IF;

  END IF;

  RETURN v_restr;

END FN_GET_SSP_MKT_OWNER_NAME;