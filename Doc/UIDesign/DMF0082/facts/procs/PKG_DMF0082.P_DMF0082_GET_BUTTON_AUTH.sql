PROCEDURE P_DMF0082_GET_BUTTON_AUTH
(
    p_division_id    IN  VARCHAR2
  , p_created_by     IN  VARCHAR2
  , p_user_group     IN  VARCHAR2
  , O_RC1            OUT SYS_REFCURSOR   /* 버튼 활성화 1행 */
  , O_RC2            OUT SYS_REFCURSOR   /* 메저별 편집권한 (= GET_MAIN_DATA O_RC4) */
  , O_RESULT_CURSOR  OUT SYS_REFCURSOR
)
IS
    VA_PROGRAM_ID       VARCHAR2(50 CHAR) := 'DMF0082';

    V_EDIT_AUTH_YN      VARCHAR2(1 CHAR) := 'N';
    V_MKT_FCST_YN       VARCHAR2(1 CHAR) := 'N';
    V_LOC_YN            VARCHAR2(1 CHAR) := 'N';
    V_VMI_YN            VARCHAR2(1 CHAR) := 'N';
    V_SAVE_YN           VARCHAR2(1 CHAR) := 'N';
    V_INSERT_YN         VARCHAR2(1 CHAR) := 'N';
    V_PRICE_BATCH_YN    VARCHAR2(1 CHAR) := 'N';
    V_EXCEL_YN          VARCHAR2(1 CHAR) := 'N';

    -- LOG 용 변수
    V_PROGRAM_NAME      VARCHAR2(200 CHAR);
    V_LOG_TYPE          VARCHAR2(100 CHAR);
    N_LOG_COUNT         PLS_INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(4000 CHAR);
    V_DESCRIPTION       VARCHAR2(4000 CHAR);
    D_EVENT_DATE        DATE := SYSDATE;

    -- EXCEPTION 블록 필수 변수
    V_PROC_INPUT        VARCHAR2(4000 CHAR);
    V_BACKTRACE         VARCHAR2(4000 CHAR);
    V_SQL_CODE          VARCHAR2(100 CHAR);
    V_SQL_ERRMSG        VARCHAR2(1000 CHAR);
BEGIN
    -- 프로그램명 설정 (패키지 바디 이관 시 패키지명.프로시저명 자동 기록)
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    ELSE
        V_PROGRAM_NAME := $$PLSQL_UNIT;
    END IF;

    -- ▼▼▼ P_DMF0082_GET_MAIN_DATA 메저 편집권한 산출 블록 — 원문 그대로 ([E20261002-BTNAUTH]) ▼▼▼
    DELETE FROM SCM_MGR.GTT_TEMP_INTO_GROUP_MEASURE;

    --1). GET_ADMIN_GROUP_MEASURE 룩업에서 데이터를 TEMP로 담는다
    --    (CROSS APPLY STRING_SPLIT × 2 → CROSS JOIN LATERAL REGEXP_SUBSTR CONNECT BY)
    --    (C-11) DATEPART(WEEKDAY)/CONVERT(...,24) → TO_CHAR(SYSDATE,'DY','NLS_DATE_LANGUAGE=ENGLISH') / TO_CHAR(SYSDATE,'HH24MI')
    --    (C-7)  ISNULL(REPLACE(x,' ',''),'')='' 빈값 판정 → REPLACE(x,' ','') IS NULL (빈값 = 제한 없음 = 행 유지)
    INSERT INTO SCM_MGR.GTT_TEMP_INTO_GROUP_MEASURE
    ( USER_GROUP, DIVISION_ID, MEASURE, DAYS, FROM_TIME, TO_TIME, LIMIT_MEASURE )
    SELECT B.USER_GROUP, B.DIVISION_ID, B.MEASURE, B.DAYS, B.FROM_TIME, B.TO_TIME, LM.TOKEN AS LIMIT_MEASURE
    FROM  (SELECT A.SEGMENT1 AS USER_GROUP, A.SEGMENT3 AS DIVISION_ID, A.SEGMENT4 AS MEASURE, DT.TOKEN AS DAYS
                , A.ATTRIBUTE2 AS FROM_TIME, A.ATTRIBUTE3 AS TO_TIME, A.ATTRIBUTE4 AS LIMIT_MEASURE
           FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL A
           CROSS JOIN LATERAL (SELECT REGEXP_SUBSTR(A.ATTRIBUTE1, '[^,]+', 1, LEVEL) AS TOKEN
                               FROM   DUAL
                               CONNECT BY LEVEL <= NVL(REGEXP_COUNT(A.ATTRIBUTE1, ','), 0) + 1) DT
           WHERE  A.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
           AND    A.VALID_YN = 'Y'
           AND (A.SEGMENT1 = p_user_group  --[AUTHUNION 2026-08-04] 보유그룹 합집합 판정 (사용자 확정)
             OR A.SEGMENT1 IN (SELECT G.USER_GR_ID FROM SCM_MGR.SCM_ADM_USER_GR_MPG_M G
                             WHERE G.USER_ID IN (p_user_group, p_created_by) AND G.USE_YN = 'Y'))
           AND    A.SEGMENT2 = VA_PROGRAM_ID
           AND    A.SEGMENT3 = p_division_id
          ) B
    CROSS JOIN LATERAL (SELECT REGEXP_SUBSTR(B.LIMIT_MEASURE, '[^,]+', 1, LEVEL) AS TOKEN
                        FROM   DUAL
                        CONNECT BY LEVEL <= NVL(REGEXP_COUNT(B.LIMIT_MEASURE, ','), 0) + 1) LM
    WHERE (REPLACE(B.DAYS, ' ', '') IS NULL
           OR B.DAYS = TO_CHAR(SYSDATE, 'DY', 'NLS_DATE_LANGUAGE=ENGLISH'))   --일~토 = SUN~SAT
    AND   (REPLACE(B.FROM_TIME, ' ', '') IS NULL
           OR B.FROM_TIME <= TO_CHAR(SYSDATE, 'HH24MI'))
    AND   (REPLACE(B.TO_TIME, ' ', '') IS NULL
           OR B.TO_TIME >= TO_CHAR(SYSDATE, 'HH24MI'));

    -- ====================================================================================================
    -- TEMP_ADMIN_GROUP_MEASURE — 메저별 당일 수정권한 ([E20260819-LIMITMEAS] EDIT_AUTH_YN 원천 = 요일/시간창 반영 INTO)
    -- ====================================================================================================

    DELETE FROM SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE;

    INSERT INTO SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE (MEASURE, EDIT_AUTH_YN, TODAY_LIMIT_YN, TODAY_DAY_LIST)
    SELECT A.SEGMENT4 AS MEASURE
         , CASE WHEN EXISTS (
                    SELECT 1
                    FROM   SCM_MGR.GTT_TEMP_INTO_GROUP_MEASURE B
                    WHERE  B.MEASURE = A.SEGMENT4
               ) THEN 'Y'
                --[E20260826-AUTHVIEW] 시간창 因 잠금 구분값 'T' — 보유그룹의 시간창 정의 행(A1 요일)이 있으나
                --  지금이 창 밖이라 INTO 에서 탈락한 경우. FE 는 'Y' 비교라 'T'=잠금 유지, MSG00477 표기에만 사용.
                --  (그룹 미보유 因 잠금 'N' 과 구분 — DM Viewer 등에 시간 메시지 오표기 방지)
                WHEN EXISTS (
                    SELECT 1
                    FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL T
                    WHERE  T.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
                    AND    T.VALID_YN = 'Y'
                    AND   (T.SEGMENT1 = p_user_group
                           OR T.SEGMENT1 IN (SELECT G.USER_GR_ID FROM SCM_MGR.SCM_ADM_USER_GR_MPG_M G
                                             WHERE G.USER_ID IN (p_user_group, p_created_by) AND G.USE_YN = 'Y'))
                    AND    T.SEGMENT2 = VA_PROGRAM_ID
                    AND    T.SEGMENT3 = p_division_id
                    AND    T.SEGMENT4 = A.SEGMENT4
                    AND    REPLACE(T.ATTRIBUTE1, ' ', '') IS NOT NULL
               ) THEN 'T'
                ELSE 'N' END AS EDIT_AUTH_YN
         , CASE WHEN A.ATTRIBUTE1 IS NOT NULL THEN 'Y' ELSE 'N' END AS TODAY_LIMIT_YN
         , A.ATTRIBUTE1 AS TODAY_DAY_LIST
    FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL A
    WHERE  A.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
    AND    A.VALID_YN    = 'Y'
    AND    A.SEGMENT2    = VA_PROGRAM_ID
    GROUP BY A.SEGMENT4, A.ATTRIBUTE1;

    /* [E20260820-MEASRULE] measure 별 입력 게이트 명세 반영 (2026-08-20 PI 테스트 시트 — 사용자 확인 요청):
       - LOC        : 항상 입력 가능 (룩업 그룹 통제 제외 — "Unit Price(LOC) 입력 가능해야 함")
       - AS_In_Req  : 81 계열('81%')·82 + DM Planner (W/S) 소속일 때만 (AUTHUNION 동형 판정)
       - VMI_In_Req : 40·82 + 권한 무관. 행 단위 "Sales Site VMI_YN='Y'" 조건은 행별 후보 콤보
                      FcstPriceEditMeasure + DM_UI_EDITABLE_MEASURE VMI_COND 가 담당(실측 기구현) — 메저 게이트만 개방.
       - MKT_FCST/SCM_FCST : 종전대로 GET_ADMIN_GROUP_MEASURE 룩업 통제(요일/시간창/LIMIT — E20260819-LIMITMEAS).
       신규 division(81_JV 등)은 패턴으로 자동 커버. 근거 실측(2026-08-20): 81_JV 는 룩업·SITE·SITE_ITEM 전부 0행
       (division 프로비저닝 미완) + 순수 W/S 계정은 40 룩업 행 부재로 전 메저 'N' — LIMITMEAS 회귀 아님(구 코드 동일 필터). */
    /* [E20260825-SCPPLOC] SCP Planner = LOC 편집 불가 정정 (사용자 지적 2026-08-25).
       AS-IS 파리티: DMF0082_FcstNPrice_Mgmt.cs L9172 은 bEDIT_AUTH_LOC 을 GET_ADMIN_GROUP_MEASURE
       룽업 결과(Tables[3] MEASURE='LOC' 의 EDIT_FLAG) 그대로 읽고, L9229 case "LOC" 에서
       권한이 없으면 언락하지 않아 셀이 잠긴다. 룽업상 SCP Planner 행은 SCM_FCST(MON 1500~1830) 1건뿐이라
       AS-IS 에서 SCP Planner 는 LOC 를 못 고친다. 위 2026-08-20 measure 게이트 명세의 무조건 개방이 그 통제를
       벗겨 SCP Planner 까지 편집 가능해졌다.
       ⚠ 개방을 통째로 걷어내면 룽업 미프로비저닝 division(81/81_JV/82 = 룽업 0행)까지 잠겨
       원장 REQ:1ST-41-1 / REQ:1ST-63-3 (81 에서 LOC 입력) 이 깨진다 → 두 조건을 모두 만족할 때만 제외한다:
         (1) 해당 division 에 GET_ADMIN_GROUP_MEASURE 룽업이 존재(현재 40) 그리고
         (2) 세션 보유그룹에 'SCP Planner' 포함(AUTHUNION 동형 판정 — 타 그룹 겸유 시는 룽업이 이미 'Y' 부여).
       다른 그룹·다른 메저·다른 division 은 문장 불변(회귀 0). */
    UPDATE SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE
    SET    EDIT_AUTH_YN = 'Y'
    WHERE  MEASURE = 'LOC'
    AND  ( NOT EXISTS (SELECT 1
                       FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL L
                       WHERE  L.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
                       AND    L.VALID_YN    = 'Y'
                       AND    L.SEGMENT2    = VA_PROGRAM_ID
                       AND    L.SEGMENT3    = p_division_id)   -- 룽업 미프로비저닝 division = 종전 개방 유지
           --[E20260825-81AUTH] 81 계열은 룩업 전권 — 강제 개방 분기에서 제외 (LOC = 룩업 4그룹 통제, W/S 제외).
           --  40 은 현행 유지(비 SCP 강제 개방 — REQ:1ST-36-1 계보).
           OR ( p_division_id NOT LIKE '81%'
                AND NOT ( p_user_group = 'SCP Planner'
                    OR EXISTS (SELECT 1
                               FROM   SCM_MGR.SCM_ADM_USER_GR_MPG_M G
                               WHERE  G.USER_ID    IN (p_user_group, p_created_by)
                               AND    G.USER_GR_ID = 'SCP Planner'
                               AND    G.USE_YN     = 'Y') )    -- SCP Planner 미보유 = 종전 개방 유지
                --[E20260826-AUTHVIEW] DM Viewer = 편집 전면 불가 (사용자 지시 2026-08-26) — 강제 개방에서 제외.
                --  AS-IS 파리티: 40 룩업 LOC 4그룹(ADMIN/DM ADMIN/DM Planner/SCM PI Admin)에 Viewer 없음 = bEDIT_AUTH_LOC false.
                --  겸유자(Viewer+편집그룹)는 룩업 INTO 경유 기본 'Y' 라 회귀 없음.
                AND NOT ( p_user_group = 'DM Viewer'
                    OR EXISTS (SELECT 1
                               FROM   SCM_MGR.SCM_ADM_USER_GR_MPG_M G
                               WHERE  G.USER_ID    IN (p_user_group, p_created_by)
                               AND    G.USER_GR_ID = 'DM Viewer'
                               AND    G.USE_YN     = 'Y') ) )
         );

    UPDATE SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE
    SET    EDIT_AUTH_YN = CASE WHEN (p_division_id LIKE '81%' OR p_division_id = '82')
                                AND EXISTS (SELECT 1 FROM SCM_MGR.SCM_ADM_USER_GR_MPG_M G
                                            WHERE G.USER_ID IN (p_user_group, p_created_by)
                                            AND   G.USER_GR_ID = 'DM Planner (W/S)' AND G.USE_YN = 'Y')
                               THEN 'Y' ELSE 'N' END
    WHERE  MEASURE = 'AS_In_Req';

    UPDATE SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE
    SET    EDIT_AUTH_YN = CASE WHEN p_division_id IN ('40', '82')
                                --[E20260826-AUTHVIEW] DM Viewer 단독(편집그룹 룩업 행 INTO 부재) = VMI 차단 (사용자 지시 2026-08-26).
                                --  겸유자(Viewer+편집그룹)는 INTO 에 그 그룹의 VMI 행이 있어 개방 유지 — 회귀 없음.
                                --[E20260826-SCPVMI] SCP Planner 도 제외 (사용자 지시 2026-08-26 "시간 밖 = 수정·INSERT/DELETE 전면 불가").
                                --  AS-IS 파리티: 40 VMI 룩업 4그룹(ADMIN/DM ADMIN/DM Planner/SCM PI Admin)에 SCP 없음 = bEDIT_AUTH_VMI false.
                                --  겸유자(편집그룹 겸유)는 INTO 에 그 그룹 VMI 행이 있어 개방 유지 — 회귀 없음.
                                AND NOT ( ( p_user_group IN ('DM Viewer', 'SCP Planner')
                                            OR EXISTS (SELECT 1 FROM SCM_MGR.SCM_ADM_USER_GR_MPG_M G
                                                       WHERE G.USER_ID IN (p_user_group, p_created_by)
                                                       AND   G.USER_GR_ID IN ('DM Viewer', 'SCP Planner') AND G.USE_YN = 'Y') )
                                          AND NOT EXISTS (SELECT 1 FROM SCM_MGR.GTT_TEMP_INTO_GROUP_MEASURE B
                                                          WHERE B.MEASURE = 'VMI_In_Req') )
                               THEN 'Y' ELSE 'N' END
    WHERE  MEASURE = 'VMI_In_Req';

    --3). [E20260819-LIMITMEAS] LIMIT_MEASURE 존재 시 해당 메저 강제 'N' (donor 이식 — EDIT_FLAG→EDIT_AUTH_YN 컬럼명만 상이)
    /* [E20260907-LIMITMEAS-DIV] LIMIT_MEASURE 잠금 판정 = **division 범위** (사용자 지시 2026-09-07).
       요건 원문 = 본 블록 말미 [E20250729-000433] "월요일 SCM FCST 입력 시 MKT FCST 수정 불가".
       ⛔ 구 판정의 결함: 잠금 근거를 GTT_TEMP_INTO_GROUP_MEASURE(= **내 보유그룹 행만**)에서 찾았다.
          40 의 SCM_FCST(MON 1000~1900, A4=MKT_FCST) 행은 ADMIN/SCM PI Admin/SCP Planner 3그룹에만
          있어서, 그 그룹이 아닌 DM Planner 로 로그인하면 INTO 에 LIMIT_MEASURE 행이 0건 →
          V_LIMIT_CNT=0 → 강제 'N' 이 아예 발동하지 않고 MKT_FCST 가 열린 채 남았다
          (실증 2026-09-07 MON 16:35 · eunah.koo(DM Planner)/40 · INTO 3행 전부 A4 NULL).
       ⭐ 잠금의 주체는 '내 그룹'이 아니라 '이 division 의 SCM_FCST 입력 시간창'이므로
          SEGMENT1(그룹) 조건을 빼고 (SEGMENT2, SEGMENT3) 범위로 판정한다. 요일·시간창 판정식은
          위 INTO 적재분과 **동일**(빈값 = 제한 없음)이라 그룹 축만 넓힌 변경이다.
       ⚠ 81 계열의 ATTRIBUTE4 는 '메저명'이 아니라 잠금 유발 **그룹명**('SCP Planner')이다
          ([E20260825-81AUTH], 아래 블록 담당) → 토큰이 같은 division 의 SEGMENT1(그룹명)과
          일치하면 이 해석에서 제외한다. 두 해석은 상호배타.
       실측(2026-09-07): DMF0082 의 A4 보유행은 전 division 이 SCM_FCST→'MKT_FCST' 21행뿐이고
          그룹명 토큰은 0건이라, 이 정정의 실효 = "SCM_FCST 시간창 동안 MKT_FCST 전원 잠금". */
    UPDATE SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE A
    SET    A.EDIT_AUTH_YN = 'N'
    WHERE  EXISTS (SELECT 1
                   FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL L
                   CROSS JOIN LATERAL (SELECT REGEXP_SUBSTR(L.ATTRIBUTE4, '[^,]+', 1, LEVEL) AS TOKEN
                                       FROM   DUAL
                                       CONNECT BY LEVEL <= NVL(REGEXP_COUNT(L.ATTRIBUTE4, ','), 0) + 1) LM
                   WHERE  L.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
                   AND    L.VALID_YN    = 'Y'
                   AND    L.SEGMENT2    = VA_PROGRAM_ID
                   AND    L.SEGMENT3    = p_division_id
                   AND    REPLACE(L.ATTRIBUTE4, ' ', '') IS NOT NULL
                   AND   (REPLACE(L.ATTRIBUTE1, ' ', '') IS NULL          -- 요일 미지정 = 상시
                          OR INSTR(',' || REPLACE(L.ATTRIBUTE1, ' ', '') || ',',
                                   ',' || TO_CHAR(SYSDATE, 'DY', 'NLS_DATE_LANGUAGE=ENGLISH') || ',') > 0)
                   AND   (REPLACE(L.ATTRIBUTE2, ' ', '') IS NULL
                          OR L.ATTRIBUTE2 <= TO_CHAR(SYSDATE, 'HH24MI'))
                   AND   (REPLACE(L.ATTRIBUTE3, ' ', '') IS NULL
                          OR L.ATTRIBUTE3 >= TO_CHAR(SYSDATE, 'HH24MI'))
                   AND    TRIM(LM.TOKEN) = A.MEASURE
                   AND    NOT EXISTS (SELECT 1                            -- 토큰=그룹명 → 81AUTH 해석
                                      FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL L3
                                      WHERE  L3.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
                                      AND    L3.VALID_YN    = 'Y'
                                      AND    L3.SEGMENT2    = VA_PROGRAM_ID
                                      AND    L3.SEGMENT3    = p_division_id
                                      AND    L3.SEGMENT1    = TRIM(LM.TOKEN)));


    /* [E20260825-81AUTH] LIMIT_AUTH(그룹 잠금) 해석 — AS-IS DMF0003 판 의미 이식 (사용자 확정 2026-08-25).
       81 계열 룩업 행의 ATTRIBUTE4 는 "메저명"이 아니라 **잠금 유발 권한그룹명**('SCP Planner')이다:
       그 그룹의 같은 (S2,S3,S4) 행이 지금 요일·시간창 안이면 내 메저는 편집 불가.
       (원형 = PKG_DMF0003 AUTHGATE L10270~10296. 40 의 LIMIT_MEASURE(메저 잠금)과 공존 —
        A4 값이 그룹 행(SEGMENT1)과 매칭될 때만 발동. 40 의 'MKT_FCST' 토큰은 그룹 미매칭 = 영향 0.)
       합집합(AUTHUNION) 보존 — 보유그룹 행 중 잠기지 않은 행이 하나라도 있으면 Y 유지.
       ⚠ 한계: A4 가 콤마 다중 그룹이면 토큰별 개별 판정(현 데이터 = 단일 'SCP Planner' 뿐). */
    UPDATE SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE A
    SET    A.EDIT_AUTH_YN = 'N'
    WHERE  A.EDIT_AUTH_YN = 'Y'
    AND    EXISTS (SELECT 1 FROM SCM_MGR.GTT_TEMP_INTO_GROUP_MEASURE B WHERE B.MEASURE = A.MEASURE)
    AND    NOT EXISTS (
             SELECT 1
             FROM   SCM_MGR.GTT_TEMP_INTO_GROUP_MEASURE B
             WHERE  B.MEASURE = A.MEASURE
             AND    NOT EXISTS (
                      SELECT 1
                      FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL L2
                      WHERE  L2.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
                      AND    L2.VALID_YN    = 'Y'
                      AND    L2.SEGMENT2    = VA_PROGRAM_ID
                      AND    L2.SEGMENT3    = p_division_id
                      AND    L2.SEGMENT4    = B.MEASURE
                      AND    L2.SEGMENT1    = B.LIMIT_MEASURE   -- LIMIT 토큰 = 그룹명일 때만 발동
                      AND    REPLACE(L2.ATTRIBUTE1, ' ', '') IS NOT NULL  -- 시간창 정의 행만
                      AND    INSTR(',' || REPLACE(L2.ATTRIBUTE1, ' ', '') || ',',
                                   ',' || TO_CHAR(SYSDATE, 'DY', 'NLS_DATE_LANGUAGE=ENGLISH') || ',') > 0
                      AND    L2.ATTRIBUTE2 <= TO_CHAR(SYSDATE, 'HH24MI')
                      AND    L2.ATTRIBUTE3 >= TO_CHAR(SYSDATE, 'HH24MI')));

    DELETE FROM SCM_MGR.GTT_TEMP_INTO_GROUP_MEASURE;
    -- ▲▲▲ P_DMF0082_GET_MAIN_DATA 메저 편집권한 산출 블록 끝 ▲▲▲

    -- Division 미확정(화면 오픈 직후 콤보 도착 전 호출) = 전 버튼 'N' · 메저 0행.
    --   위 블록의 LOC 강제 개방은 "룩업 미등록 division" 을 개방 대상으로 보므로 빈 division 이 열리지 않게 비운다.
    IF TRIM(p_division_id) IS NULL THEN
        DELETE FROM SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE;
    END IF;

    SELECT NVL(MAX(CASE WHEN EDIT_AUTH_YN = 'Y' THEN 'Y' END), 'N')
         , NVL(MAX(CASE WHEN MEASURE = 'MKT_FCST'   AND EDIT_AUTH_YN = 'Y' THEN 'Y' END), 'N')
         , NVL(MAX(CASE WHEN MEASURE = 'LOC'        AND EDIT_AUTH_YN = 'Y' THEN 'Y' END), 'N')
         , NVL(MAX(CASE WHEN MEASURE = 'VMI_In_Req' AND EDIT_AUTH_YN = 'Y' THEN 'Y' END), 'N')
    INTO   V_EDIT_AUTH_YN, V_MKT_FCST_YN, V_LOC_YN, V_VMI_YN
    FROM   SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE;

    -- 82 = 조회 전용 (SAVE V82-00 가드와 동일 판정식)
    IF V_EDIT_AUTH_YN = 'Y' AND p_division_id <> '82' THEN
        V_SAVE_YN := 'Y';
    END IF;
    -- 신규행 생성 자격 — SCP Planner 단독은 SCM_FCST 수정만 가능 (MKT_FCST·LOC·VMI_In_Req 전부 'N')
    IF V_SAVE_YN = 'Y' AND (V_MKT_FCST_YN = 'Y' OR V_LOC_YN = 'Y' OR V_VMI_YN = 'Y') THEN
        V_INSERT_YN := 'Y';
    END IF;
    IF V_LOC_YN = 'Y' AND p_division_id <> '82' THEN
        V_PRICE_BATCH_YN := 'Y';
    END IF;
    IF p_division_id LIKE '81%' THEN
        V_EXCEL_YN := 'Y';
    END IF;

    OPEN O_RC1 FOR
        SELECT p_division_id     AS DIVISION_ID
             , V_INSERT_YN       AS INSERT_YN
             , V_SAVE_YN         AS DELETE_YN
             , V_SAVE_YN         AS SAVE_YN
             , V_PRICE_BATCH_YN  AS PRICE_BATCH_YN
             , V_EXCEL_YN        AS EXCEL_FORM_YN
             , V_EXCEL_YN        AS EXCEL_UPLOAD_YN
             , V_EDIT_AUTH_YN    AS EDIT_AUTH_YN
        FROM   DUAL;

    OPEN O_RC2 FOR
        SELECT MEASURE, EDIT_AUTH_YN, TODAY_LIMIT_YN, TODAY_DAY_LIST
        FROM   SCM_MGR.GT_DMF0082_TEMP_ADMIN_GROUP_MEASURE
        ORDER BY MEASURE;

    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;

        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'p_division_id' VALUE p_division_id,
            'p_created_by'  VALUE p_created_by,
            'p_user_group'  VALUE p_user_group
        );
        V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE,
                V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0082_GET_BUTTON_AUTH;