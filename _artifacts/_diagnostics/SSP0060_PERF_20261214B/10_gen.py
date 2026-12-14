import re,pathlib
TS='20261214_1600'; N=f'UI_상세점검_SSP0060_{TS}_일괄.sql'; L=f'UI_SSP0060_DETAIL_{TS}'
src=pathlib.Path('Doc/PERF_점검/UI/SSP0015/UI_적용후점검_SSP0015_20261209_1654_일괄.sql').read_text(encoding='utf-8')
B={m[1]:m[2] for m in re.finditer(r"PROMPT ===== \[(\S+?)\] [^\n]*\n(.*?)PROMPT\nPROMPT ===== END \[\1\]",src,re.S)}
sw=lambda s:s.replace('PKG_SSP0015','PKG_SSP0060').replace('PKG\\_SSP0015','PKG\\_SSP0060').replace("'SSP0015'","'SSP0060'")
LN='-- '+'='*110; out=[]
def blk(k,t,note,body): out.append(f"PROMPT\nPROMPT ===== [{k}] {t}\n"+(f"{LN}\n"+''.join(f'-- {x}\n' for x in note)+f"{LN}\n" if note else '')+body.strip('\n')+f"\nPROMPT\nPROMPT ===== END [{k}]\n")
sql=lambda k:re.sub(r'^-- =+\n(-- .*\n)+?-- =+\n','',sw(B[k]),count=1)
hd=f"""{LN}
-- UI_상세점검_SSP0060_{TS} 일괄 실행
-- 목적 : 클라우드 SSP0060 조회 10초의 병목 구간(호출, 문장, 실행계획 단계, 디스크 읽기, DB 밖)을 1회 실행으로 가림. 조회만 하고 끝에 ROLLBACK 함
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 순서 : 화면에서 SSP0060 을 1회 조회해 느린 것을 확인한 뒤 바로 실행. [B5] 가 최근 3일 로그에서 가장 느린 메인, 상세 호출 값을 읽어 다시 실행함
-- 결과 : 실행 폴더의 {L}_RESULT.log 파일 1개를 회신
-- 블록 오류 = ORA- 줄 또는 [키] 오류 줄. 다음 블록으로 진행함. V$, ASH 조회 권한이 없으면 그 블록만 ORA-00942 로 빠짐
{LN}
"""
setb=src[src.index('SET DEFINE OFF'):src.index('PROMPT\nPROMPT ===== [A0-0]')].replace('UI_SSP0015_20261209_1654',L)
blk('B0-0','현재 스키마 고정(파일 첫 쿼리)',[],B['A0-0'])
mk=[('RUN','E20261209-SSP0060RUN'),('ESS','E20261209-SSP0060ESS'),('VER','E20261214-SSP0060VER'),('DTL','E20261214-SSP0060DTL')]
blk('B0-1','적용 상태',['확인 : RUN_CNT, ESS_CNT 가 1 이상이면 12-09 적용분, VER_CNT, DTL_CNT 가 1 이상이면 12-14 적용분이 들어 있음','CORP_LINES_CHARS = 사내 적용본. LINES_CHARS 와 같으면 같은 원문'],"""SELECT O.OBJECT_TYPE
     , O.STATUS
     , TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
"""+''.join(f"     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[{m}]') > 0) AS {a}_CNT\n" for a,m in mk)+"""     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , '8602 / 463965' AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PKG_SSP0060'
   AND O.OBJECT_TYPE = 'PACKAGE BODY';""")
T="'SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE', 'SSP_ANL_OWMS_STOCK_C2', 'SSP_DNM_GMES_STOCK_81_82', 'SCP_ANL_PRODUCTION_PLAN', 'SSP_ANL_SHIP_PLAN_ALL', 'DM_PLN_SHIPMENT_REQ', 'SCM_STOCK_H', 'SCM_ITEM_M', 'SCM_MST_SITE_ITEM'"
blk('B0-2','조회 대상 표의 통계와 인덱스',['확인 : 사내에 있는 인덱스가 클라우드에 있는지, LAST_ANALYZED 가 오래됐는지, NUM_ROWS 규모'],f"""SELECT T.OWNER
     , T.TABLE_NAME
     , T.NUM_ROWS
     , T.BLOCKS
     , TO_CHAR(T.LAST_ANALYZED, 'YYYY-MM-DD HH24:MI:SS') AS LAST_ANALYZED
     , T.PARTITIONED
     , T.DEGREE
  FROM ALL_TABLES T
 WHERE T.OWNER IN ('SCM_MGR', 'FP_MGR')
   AND (T.TABLE_NAME IN ({T}) OR T.TABLE_NAME LIKE 'GT\\_0060\\_%' ESCAPE '\\')
 ORDER BY T.TABLE_NAME;
SELECT I.TABLE_NAME
     , I.INDEX_NAME
     , I.STATUS
     , I.VISIBILITY
     , I.DISTINCT_KEYS
     , (SELECT LISTAGG(C.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) FROM ALL_IND_COLUMNS C WHERE C.INDEX_OWNER = I.OWNER AND C.INDEX_NAME = I.INDEX_NAME) AS COLS
  FROM ALL_INDEXES I
 WHERE I.TABLE_OWNER IN ('SCM_MGR', 'FP_MGR')
   AND I.TABLE_NAME IN ({T})
 ORDER BY I.TABLE_NAME
        , I.INDEX_NAME;""")
blk('B0-3','실행계획 설정 값과 화면 접속의 다른 값',['확인 : 첫 조회 = DB 설정(사내 optimizer_dynamic_sampling = 2). 둘째 조회 = 화면 서버(JDBC) 접속에서 기본값과 다른 항목, 건수'],sql('A7').replace('     , P.VALUE\n','     , SUBSTR(P.VALUE, 1, 60) AS VALUE\n')+"""SELECT E.NAME
     , E.VALUE
     , COUNT(*) AS SESS_CNT
  FROM V$SES_OPTIMIZER_ENV E
     , V$SESSION S
 WHERE S.SID = E.SID
   AND S.PROGRAM LIKE 'JDBC%'
   AND E.ISDEFAULT = 'NO'
 GROUP BY E.NAME
        , E.VALUE
 ORDER BY E.NAME
        , E.VALUE;""")
blk('B1','최근 3일 SSP0060 호출(SCM_COM_SQL_LOG)',['확인 : 10초 걸린 호출이 어느 프로시저인지, 조건값, 시각. 저장, 권한, 화면 설정 호출도 나옴. 최근 로그 500000행 안에서 0.3초 이상만 봄','같은 시각에 몰린 호출이 있으면 동시 실행 영향을 봄'],"""WITH RNG AS (SELECT MAX(X.LOG_SEQ) - 500000 AS FROM_SEQ FROM SCM_COM_SQL_LOG X)
SELECT L.LOG_SEQ
     , L.EXECUTE_TIME
     , L.ELAPSED_MS
     , L.RESULT_COUNT
     , L.SQL_ID
     , DBMS_LOB.SUBSTR(L.SQL_TEXT, 500, 1) AS SQL_TEXT
     , DBMS_LOB.SUBSTR(L.EXCEPTION, 200, 1) AS EXCEPTION
  FROM SCM_COM_SQL_LOG L
     , RNG
 WHERE L.LOG_SEQ > RNG.FROM_SEQ
   AND L.EXECUTE_TIME >= SYSDATE - 3
   AND L.ELAPSED_MS >= 300
   AND DBMS_LOB.INSTR(L.SQL_TEXT, 'SSP0060') > 0
 ORDER BY L.LOG_SEQ DESC
 FETCH FIRST 200 ROWS ONLY;""")
blk('B2','최근 3일 버튼별 처리 시간(SCM_COM_SYS_LOG)',['확인 : TOTAL_SEC 와 DB_SEC 차이. DB_SEC 가 1 ~ 2초인데 화면이 10초면 DB 밖(서버, 전송, 화면 그리기) 시간','TRNM_ST_DTM, TRNM_END_DTM = 서버가 요청을 받은 시각, 응답을 마친 시각'],"""SELECT TO_CHAR(L.TRNM_ST_DTM, 'YYYY-MM-DD HH24:MI:SS.FF2') AS ST
     , TO_CHAR(L.TRNM_END_DTM, 'HH24:MI:SS.FF2') AS ED
     , L.SHT_NM
     , L.MNU_BTN_CD
     , ROUND(EXTRACT(MINUTE FROM (L.TRNM_END_DTM - L.TRNM_ST_DTM)) * 60 + EXTRACT(SECOND FROM (L.TRNM_END_DTM - L.TRNM_ST_DTM)), 2) AS TOTAL_SEC
     , ROUND(EXTRACT(MINUTE FROM (L.DB_TRNM_END_DTM - L.DB_TRNM_ST_DTM)) * 60 + EXTRACT(SECOND FROM (L.DB_TRNM_END_DTM - L.DB_TRNM_ST_DTM)), 2) AS DB_SEC
     , SUBSTR(TRIM(L.EXCT_MSG_CTN), 1, 200) AS ERR_MSG
  FROM SCM_COM_SYS_LOG L
 WHERE L.MNU_ID = 'SSP0060'
   AND L.CREATION_DATE >= SYSDATE - 3
   AND L.LOG_TP_CD IN ('BUTTON', 'EXCELUPLOAD')
 ORDER BY L.TRNM_ST_DTM DESC
 FETCH FIRST 100 ROWS ONLY;""")
blk('B3','화면이 실행한 PKG 문장별 소요(V$SQL)',['확인 : SRC_LINE = 클라우드 본문 줄 번호. SEC_PER_EXEC 큰 문장. CPU_SEC 와 IO_WAIT_SEC 중 어느 쪽이 큰지. MODULE 이 JDBC 면 화면 실행분','같은 SQL_ID 에 CHILD_NUMBER 가 여러 개면 실행마다 계획이 갈린 문장'],sql('A3').replace("     , S.PLAN_HASH_VALUE\n","     , S.PLAN_HASH_VALUE\n     , S.MODULE\n").replace('FIRST 20 ROWS','FIRST 40 ROWS'))
blk('B4','화면 실행 중 대기 종류와 실행계획 단계(ASH, 1초 표본)',['확인 : SAMPLES = 초. EVENT = ON CPU 면 계산, db file / cell 로 시작하면 디스크 읽기. 둘째 조회 PLAN_LINE = 표본이 몰린 단계, OBJ_NAME = 읽은 대상'],sql('A4')+sql('A5'))
blk('B5-0','저장 프로시저 COMMIT 막기(재실행 전 필수)',[],B['A8-0'])
a=B['A8-1']; a=a[a.index('DECLARE'):a.index("BEGIN\n    SAVEPOINT SP_RUN;")]; a=sw(a).replace('>= 500000 THEN','>= 200000 THEN')
a=a.replace("    V_PL   VARCHAR2(8);\n    V_TO   VARCHAR2(8) := TO_CHAR(SYSDATE, 'YYYYMMDD');\n    V_FROM VARCHAR2(8) := TO_CHAR(SYSDATE - 30, 'YYYYMMDD');\n","""    V_TXT  VARCHAR2(4000); V_MS NUMBER; V_AT VARCHAR2(30);
    TYPE T_ARG IS TABLE OF VARCHAR2(4000) INDEX BY PLS_INTEGER;
    M T_ARG; D T_ARG;
""")
assert 'V_PL' not in a and 'V_TXT' in a
a+="""    /* 세션 시간 구성 : 해석(파싱), 디스크 읽기, CPU */
    FUNCTION TM RETURN T_NUM IS
        R T_NUM; RC SYS_REFCURSOR; K VARCHAR2(40); V NUMBER;
    BEGIN
        OPEN RC FOR 'SELECT SUBSTR(N.NAME, 1, 40), S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE N.STATISTIC# = S.STATISTIC# AND N.NAME IN (''parse time elapsed'', ''parse count (hard)'', ''CPU used by this session'', ''user I/O wait time'', ''physical reads'', ''session logical reads'')';
        LOOP
            FETCH RC INTO K, V; EXIT WHEN RC%NOTFOUND; R(K) := V;
        END LOOP;
        CLOSE RC; RETURN R;
    EXCEPTION
        WHEN OTHERS THEN RETURN R;
    END;
    PROCEDURE TMDIFF(P_TAG VARCHAR2, X T_NUM, Y T_NUM) IS
        K VARCHAR2(40) := Y.FIRST; S VARCHAR2(2000);
    BEGIN
        WHILE K IS NOT NULL LOOP
            S := S || ', ' || K || ' ' || CASE WHEN K IN ('physical reads', 'session logical reads', 'parse count (hard)') THEN TO_CHAR(Y(K) - X(K)) ELSE TO_CHAR((Y(K) - X(K)) / 100, 'FM99990.00') || '초' END;
            K := Y.NEXT(K);
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('[시간 구성] ' || P_TAG || S);
    END;
    PROCEDURE PICK(P_NAME VARCHAR2, P_CNT NUMBER, A IN OUT T_ARG) IS
    BEGIN
        A.DELETE;
        SELECT DBMS_LOB.SUBSTR(X.SQL_TEXT, 3000, 1), X.ELAPSED_MS, TO_CHAR(X.EXECUTE_TIME, 'YYYY-MM-DD HH24:MI:SS') INTO V_TXT, V_MS, V_AT
          FROM (SELECT L.SQL_TEXT, L.ELAPSED_MS, L.EXECUTE_TIME
                  FROM SCM_COM_SQL_LOG L
                 WHERE L.LOG_SEQ > (SELECT MAX(Z.LOG_SEQ) - 500000 FROM SCM_COM_SQL_LOG Z)
                   AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                   AND L.EXECUTE_TIME >= SYSDATE - 3
                   AND DBMS_LOB.INSTR(L.SQL_TEXT, 'PKG_SSP0060.' || P_NAME || '(') > 0
                 ORDER BY L.ELAPSED_MS DESC) X
         WHERE ROWNUM = 1;
        IF REGEXP_COUNT(V_TXT, '''[^'']*''') = P_CNT THEN
            FOR I IN 1 .. P_CNT LOOP A(I) := REGEXP_SUBSTR(V_TXT, '''([^'']*)''', 1, I, NULL, 1); END LOOP;
        END IF;
        DBMS_OUTPUT.PUT_LINE('[로그 호출] ' || V_AT || ', ' || V_MS || 'ms, ' || SUBSTR(V_TXT, 1, 600));
    EXCEPTION
        WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('[로그 호출 없음] ' || P_NAME || ' 최근 3일 기록 없음. 기본 조건으로 실행');
    END;
    PROCEDURE CNT(P_RC IN OUT SYS_REFCURSOR) IS
    BEGIN
        V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(P_RC); V_N := 0;
        WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_N := V_N + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(V_CUR);
    END;
    PROCEDURE RUN(P_TAG VARCHAR2, P_KIND VARCHAR2) IS
        X T_NUM; Y T_NUM; V_TC NUMBER;
    BEGIN
        SNAP(B_ELA, B_GET, B_DSK, A_INF); X := TM;
        V_T0 := DBMS_UTILITY.GET_TIME;
        IF P_KIND = 'M' THEN
            PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN(M(1), M(2), M(3), M(4), M(5), M(6), M(7), M(8), M(9), M(10), M(11), M(12), RC1, RC2);
            V_TC := DBMS_UTILITY.GET_TIME; CNT(RC1); CNT(RC2);
        ELSE
            PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN_DETAIL(D(1), D(2), D(3), D(4), D(5), D(6), D(7), D(8), D(9), D(10), D(11), D(12), D(13), D(14), D(15), D(16), D(17), D(18), D(19), RC1);
            V_TC := DBMS_UTILITY.GET_TIME; CNT(RC1);
        END IF;
        V_T1 := DBMS_UTILITY.GET_TIME; Y := TM;
        DBMS_OUTPUT.PUT_LINE('[회차] ' || P_TAG || ' ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00') || '초(프로시저 ' || TO_CHAR((V_TC - V_T0) / 100, 'FM9999990.00') || ', 결과 읽기 ' || TO_CHAR((V_T1 - V_TC) / 100, 'FM9999990.00') || '), 마지막 커서 행 ' || V_N);
        TMDIFF(P_TAG, X, Y);
        SNAP(A_ELA, A_GET, A_DSK, A_INF); DIFF(P_TAG);
        ROLLBACK;
    EXCEPTION
        WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[B5] ' || P_TAG || ' 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE); ROLLBACK;
    END;
"""
a=a.replace(" RC3 SYS_REFCURSOR;","")
def main(body): return a+"""BEGIN
    PICK('P_SSP0060_GET_SHIPMENT_PLAN', 12, M);
    IF M.COUNT = 0 THEN
        M(1) := '81'; M(2) := 'WA00'; M(4) := TO_CHAR(SYSDATE, 'YYYYMMDD'); M(5) := M(4); M(6) := TO_CHAR(SYSDATE + 14, 'YYYYMMDD'); M(9) := 'perfchk'; M(10) := 'SSP0060'; M(11) := 'Shipment Plan'; M(12) := 'Y';
        M(3) := NULL; M(7) := NULL; M(8) := NULL;
    END IF;
    PICK('P_SSP0060_GET_SHIPMENT_PLAN_DETAIL', 19, D);
    IF D.COUNT = 0 THEN
        FOR I IN 1 .. 19 LOOP D(I) := NULL; END LOOP;
        D(1) := M(1); D(2) := M(2); D(11) := M(4); D(12) := M(5); D(13) := M(6); D(14) := 'N'; D(15) := 'Y'; D(16) := 'KO'; D(17) := 'SSP0060'; D(18) := 'Shipment Plan Detail'; D(19) := 'F';
    END IF;
"""+body+"""EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[B5] 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/"""
blk('B5-1','가장 느린 메인, 상세 호출 다시 실행과 회차별 문장 소요',['확인 : [로그 호출] = 다시 실행하는 조건과 화면 기록 소요. [회차] = 조회 소요 초. [시간 구성] = 문장 해석, 디스크 읽기, CPU 초. [문장] = 0.2초 넘은 문장(줄 번호, 초, 읽기, 디스크)','1회차만 느리고 physical reads 가 크면 디스크 읽기, parse time elapsed 가 크면 문장 해석, 2회차도 느리면 실행계획이 원인'],main("""    RUN('메인 1회차', 'M');
    RUN('메인 2회차', 'M');
    RUN('상세 1회차', 'D');
    RUN('상세 2회차', 'D');
"""))
blk('B5-2','단계별 실측을 켜고 1회 더 실행',['확인 : 오류 없이 끝남. 다음 [B5-3] 이 이 실행의 단계별 시간을 보여 줌. 실측을 켠 만큼 시간이 더 걸림'],"ALTER SESSION SET STATISTICS_LEVEL = ALL;\n"+main("""    RUN('메인 실측', 'M');
    RUN('상세 실측', 'D');
""")+"\nALTER SESSION SET STATISTICS_LEVEL = TYPICAL;")
blk('B5-3','소요 상위 6문장 실행계획 단계별 실측',['확인 : A-Time 이 크게 늘어나는 단계, E-Rows 와 A-Rows 차이가 큰 단계, Reads 가 큰 단계, Starts 가 큰 단계'],"""SELECT T.PLAN_TABLE_OUTPUT
  FROM (SELECT S.SQL_ID
             , S.CHILD_NUMBER
          FROM V$SQL S
         WHERE (S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
                OR S.SQL_ID IN (SELECT C.SQL_ID FROM V$OPEN_CURSOR C WHERE C.SID = SYS_CONTEXT('USERENV', 'SID')))
           AND S.LAST_ACTIVE_TIME >= SYSDATE - 10 / 1440
           AND EXISTS (SELECT 1 FROM V$SQL_PLAN_STATISTICS P WHERE P.SQL_ID = S.SQL_ID AND P.CHILD_NUMBER = S.CHILD_NUMBER AND P.LAST_STARTS > 0)
         ORDER BY S.ELAPSED_TIME / GREATEST(S.EXECUTIONS, 1) DESC
         FETCH FIRST 6 ROWS ONLY) X
     , TABLE(DBMS_XPLAN.DISPLAY_CURSOR(X.SQL_ID, X.CHILD_NUMBER, 'ALLSTATS LAST +PREDICATE +NOTE')) T;""")
blk('B6','화면이 실행한 상위 5문장 실행계획',['확인 : [B5-3] 과 Plan hash value 가 다르면 화면 접속에서만 다른 계획으로 도는 문장'],sql('A6').replace("         ORDER BY S.ELAPSED_TIME DESC","           AND S.MODULE LIKE 'JDBC%'\n         ORDER BY S.ELAPSED_TIME / GREATEST(S.EXECUTIONS, 1) DESC"))
blk('B9','되돌림',[],"ROLLBACK;\nALTER SESSION ENABLE COMMIT IN PROCEDURE;")
t=hd+setb+'\n'.join(out)+f"\nSELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;\nPROMPT\nPROMPT ===== END {L}\nSPOOL OFF\n"
assert 'SSP0015' not in t,[x for x in t.split('\n') if 'SSP0015' in x]
pathlib.Path('Doc/PERF_점검/UI/SSP0060/'+N).write_text(t,encoding='utf-8',newline='\n'); print(N,len(t))
