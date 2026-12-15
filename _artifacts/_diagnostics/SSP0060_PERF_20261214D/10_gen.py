import pathlib,re
L='UI_SSP0060_AFTER_20261214_1640_V1'; N='UI_적용후점검_SSP0060_20261214_1640_V1_일괄.sql'
old=pathlib.Path('Doc/PERF_점검/UI/SSP0060/UI_상세점검_SSP0060_20261214_1600_일괄.sql').read_text(encoding='utf-8')
LN='-- '+'='*110; out=[]
def blk(k,t,note,b): out.append(f"PROMPT\nPROMPT ===== [{k}] {t}\n"+(LN+'\n'+''.join(f'-- {x}\n' for x in note)+LN+'\n' if note else '')+b.strip('\n')+f"\nPROMPT\nPROMPT ===== END [{k}]\n")
PID="(SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060')"
T0="(SELECT MAX(O.LAST_DDL_TIME) FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')"
blk('C0','현재 스키마 고정, 저장 프로시저 COMMIT 막기',[],"""WHENEVER SQLERROR EXIT FAILURE ROLLBACK
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
ALTER SESSION DISABLE COMMIT IN PROCEDURE;
WHENEVER SQLERROR CONTINUE""")
blk('C1','적용 상태와 적용 뒤 SSP0060 호출',['확인 : MES_CNT, OPG_CNT 가 1 이상이면 10_PATCH 적용분. 둘째 조회 = 적용 뒤 호출마다 걸린 밀리초와 조건값'],f"""SELECT O.STATUS
     , TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261214-SSP0060MES]') > 0) AS MES_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261214-SSP0060OPG]') > 0) AS OPG_CNT
     , SYS_CONTEXT('USERENV', 'INSTANCE') AS MY_INST
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PKG_SSP0060'
   AND O.OBJECT_TYPE = 'PACKAGE BODY';
SELECT TO_CHAR(L.EXECUTE_TIME, 'YYYY-MM-DD HH24:MI:SS') AS EXEC_AT
     , L.ELAPSED_MS
     , DBMS_LOB.SUBSTR(L.SQL_TEXT, 300, 1) AS SQL_TEXT
  FROM SCM_COM_SQL_LOG L
 WHERE L.LOG_SEQ > (SELECT MAX(X.LOG_SEQ) - 50000 FROM SCM_COM_SQL_LOG X)
   AND L.EXECUTE_TIME >= {T0}
   AND DBMS_LOB.INSTR(L.SQL_TEXT, 'PKG_SSP0060') > 0
 ORDER BY L.LOG_SEQ DESC
 FETCH FIRST 60 ROWS ONLY;""")
blk('C2','적용 뒤 PKG 문장별 소요(GV$SQL)',['확인 : ELA_SEC = 적용 뒤 누적 초, EXECS = 실행 횟수. SRC_LINE 24 가 나오면 품목 조건으로 품목 마스터를 읽은 시간. IO_SEC 와 CPU_SEC 중 큰 쪽. DISK_READS 가 큰 문장이 첫 조회를 늦춘 문장'],f"""SELECT S.INST_ID
     , S.PROGRAM_LINE# AS SRC_LINE
     , S.SQL_ID
     , S.CHILD_NUMBER AS CHILD
     , S.PLAN_HASH_VALUE AS PLAN_HASH
     , S.EXECUTIONS AS EXECS
     , ROUND(S.ELAPSED_TIME / 1000000, 2) AS ELA_SEC
     , ROUND(S.CPU_TIME / 1000000, 2) AS CPU_SEC
     , ROUND(S.USER_IO_WAIT_TIME / 1000000, 2) AS IO_SEC
     , ROUND(S.CLUSTER_WAIT_TIME / 1000000, 2) AS CLUSTER_SEC
     , ROUND(S.CONCURRENCY_WAIT_TIME / 1000000, 2) AS CONC_SEC
     , S.BUFFER_GETS
     , S.DISK_READS
     , S.ROWS_PROCESSED AS ROWS_CNT
     , SUBSTR(S.MODULE, 1, 30) AS MODULE
     , TO_CHAR(S.LAST_ACTIVE_TIME, 'HH24:MI:SS') AS LAST_ACT
     , SUBSTR(S.SQL_TEXT, 1, 70) AS SQL_TEXT
  FROM GV$SQL S
 WHERE S.PROGRAM_ID IN {PID}
   AND S.LAST_ACTIVE_TIME >= {T0}
 ORDER BY S.ELAPSED_TIME DESC
 FETCH FIRST 25 ROWS ONLY;""")
blk('C3','적용 뒤 화면 실행의 대기와 읽은 대상(ASH, 1초 표본)',['확인 : SAMPLES = 초. EVENT 가 ON CPU 면 계산, db file / cell 이면 디스크 읽기. OBJ_NAME = 읽은 표, 인덱스. SESS = 세션. FROM_T, TO_T 로 8초 조회를 찾음'],f"""SELECT H.INST_ID
     , H.SESSION_ID AS SESS
     , H.SQL_ID
     , H.SQL_PLAN_HASH_VALUE AS PLAN_HASH
     , H.SQL_PLAN_LINE_ID AS PLAN_LINE
     , H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS AS OPERATION
     , (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = H.CURRENT_OBJ#) AS OBJ_NAME
     , CASE WHEN H.SESSION_STATE = 'ON CPU' THEN 'ON CPU' ELSE H.EVENT END AS EVENT
     , H.IN_HARD_PARSE AS HARD_PARSE
     , COUNT(*) AS SAMPLES
     , TO_CHAR(MIN(H.SAMPLE_TIME), 'HH24:MI:SS') AS FROM_T
     , TO_CHAR(MAX(H.SAMPLE_TIME), 'HH24:MI:SS') AS TO_T
  FROM GV$ACTIVE_SESSION_HISTORY H
 WHERE H.SAMPLE_TIME >= {T0}
   AND H.PLSQL_ENTRY_OBJECT_ID IN {PID}
 GROUP BY H.INST_ID
        , H.SESSION_ID
        , H.SQL_ID
        , H.SQL_PLAN_HASH_VALUE
        , H.SQL_PLAN_LINE_ID
        , H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS
        , H.CURRENT_OBJ#
        , CASE WHEN H.SESSION_STATE = 'ON CPU' THEN 'ON CPU' ELSE H.EVENT END
        , H.IN_HARD_PARSE
 ORDER BY FROM_T
        , SAMPLES DESC
 FETCH FIRST 150 ROWS ONLY;""")
# 재실행 : 지난 파일의 선언부 재사용
a=old[old.index("PROMPT ===== [B5-2]"):]; a=a[a.index('DECLARE'):a.index("BEGIN\n    PICK('P_SSP0060_GET_SHIPMENT_PLAN', 12, M);")]
def rp(x,y):
    global a
    assert a.count(x)==1,(a.count(x),x); a=a.replace(x,y)
rp(">= 200000 THEN",">= 100000 THEN"); rp("AND L.EXECUTE_TIME >= SYSDATE - 3",f"AND L.EXECUTE_TIME >= {T0}"); rp("최근 3일 기록 없음","적용 뒤 기록 없음")
rp("SNAP(A_ELA, A_GET, A_DSK, A_INF); DIFF(P_TAG);","SNAP(A_ELA, A_GET, A_DSK, A_INF); DIFF(P_TAG); STEPS(P_TAG);")
rp("    PROCEDURE RUN(P_TAG VARCHAR2, P_KIND VARCHAR2) IS","""    /* 방금 실행에서 디스크 100블록 또는 0.2초 넘게 쓴 단계 */
    PROCEDURE STEPS(P_TAG VARCHAR2) IS
        K VARCHAR2(40) := A_ELA.FIRST; RC SYS_REFCURSOR; I NUMBER; O VARCHAR2(100); N VARCHAR2(130); S NUMBER; R NUMBER; G NUMBER; D NUMBER; E NUMBER;
    BEGIN
        WHILE K IS NOT NULL LOOP
            IF A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END >= 100000 THEN
                OPEN RC FOR 'SELECT P.ID, P.OPERATION || '' '' || P.OPTIONS, P.OBJECT_NAME, P.LAST_STARTS, P.LAST_OUTPUT_ROWS, P.LAST_CR_BUFFER_GETS + P.LAST_CU_BUFFER_GETS, P.LAST_DISK_READS, P.LAST_ELAPSED_TIME / 1000000 FROM V$SQL_PLAN_STATISTICS_ALL P'
                         || ' WHERE P.SQL_ID = :1 AND P.CHILD_NUMBER = :2 AND P.OBJECT_NAME IS NOT NULL AND (P.LAST_DISK_READS >= 100 OR P.LAST_ELAPSED_TIME >= 200000) ORDER BY P.LAST_DISK_READS DESC, P.ID'
                    USING SUBSTR(K, 1, INSTR(K, ':') - 1), TO_NUMBER(SUBSTR(K, INSTR(K, ':') + 1));
                LOOP
                    FETCH RC INTO I, O, N, S, R, G, D, E; EXIT WHEN RC%NOTFOUND;
                    DBMS_OUTPUT.PUT_LINE('[단계] ' || P_TAG || ' ' || K || ' #' || I || ' ' || O || ' ' || N || ', 시작 ' || S || ', 행 ' || R || ', 읽기 ' || G || ', 디스크 ' || D || ', ' || TO_CHAR(E, 'FM99990.00') || '초');
                END LOOP;
                CLOSE RC;
            END IF;
            K := A_ELA.NEXT(K);
        END LOOP;
    EXCEPTION
        WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[단계 생략] ' || SQLERRM);
    END;
    PROCEDURE RUN(P_TAG VARCHAR2, P_KIND VARCHAR2) IS""")
rp("MAX(Z.LOG_SEQ) - 500000","MAX(Z.LOG_SEQ) - 50000")
a=a.replace("    M T_ARG; D T_ARG;","    M T_ARG; D T_ARG; V_BASE DATE; V_LEN NUMBER;")
blk('C4','같은 조건과 지난 일자 조건 다시 실행(단계별 디스크 읽기)',['확인 : [회차] = 초. [시간 구성] = 파싱, 디스크 대기, CPU. [문장] = 0.1초 넘은 문장. [단계] = 디스크를 100블록 넘게 읽은 표, 인덱스','지난 일자(4일, 8일, 15일 앞)는 메모리에 없을 때의 첫 조회를 재기 위한 실행. 조회 뒤 ROLLBACK 함'],"ALTER SESSION SET STATISTICS_LEVEL = ALL;\n"+a+"""BEGIN
    PICK('P_SSP0060_GET_SHIPMENT_PLAN', 12, M);
    IF M.COUNT = 0 THEN
        M(1) := '81'; M(2) := 'WA00'; M(3) := NULL; M(4) := TO_CHAR(SYSDATE, 'YYYYMMDD'); M(5) := M(4); M(6) := TO_CHAR(SYSDATE + 14, 'YYYYMMDD');
        M(7) := NULL; M(8) := NULL; M(9) := 'perfchk'; M(10) := 'SSP0060'; M(11) := 'Shipment Plan'; M(12) := 'Y';
    END IF;
    V_BASE := TO_DATE(M(4), 'YYYYMMDD'); V_LEN := TO_DATE(M(6), 'YYYYMMDD') - V_BASE;
    RUN('같은 조건', 'M');
    FOR R IN (SELECT 4 AS DD FROM DUAL UNION ALL SELECT 8 FROM DUAL UNION ALL SELECT 15 FROM DUAL) LOOP
        M(4) := TO_CHAR(V_BASE - R.DD, 'YYYYMMDD'); M(5) := M(4); M(6) := TO_CHAR(V_BASE - R.DD + V_LEN, 'YYYYMMDD');
        RUN(M(4), 'M');
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[C4] 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;""")
blk('C5','적용 뒤 상위 4문장 실행계획(GV$SQL_PLAN)',['확인 : 생산계획, MES 재고가 앞 칸부터 좁혀 읽는지(access 줄)'],f"""SELECT T.PLAN_TABLE_OUTPUT
  FROM (SELECT S.INST_ID
             , S.SQL_ID
             , S.CHILD_NUMBER
          FROM GV$SQL S
         WHERE S.PROGRAM_ID IN {PID}
           AND S.LAST_ACTIVE_TIME >= {T0}
         ORDER BY S.ELAPSED_TIME / GREATEST(S.EXECUTIONS, 1) DESC
         FETCH FIRST 4 ROWS ONLY) X
     , TABLE(DBMS_XPLAN.DISPLAY('GV$SQL_PLAN_STATISTICS_ALL', NULL, 'TYPICAL', 'INST_ID = ' || X.INST_ID || ' AND SQL_ID = ''' || X.SQL_ID || ''' AND CHILD_NUMBER = ' || X.CHILD_NUMBER)) T;""")
blk('C9','되돌림',[],"ROLLBACK;\nALTER SESSION ENABLE COMMIT IN PROCEDURE;")
setb=old[old.index('SET DEFINE OFF'):old.index('PROMPT\nPROMPT ===== [B0-0]')].replace('SPOOL UI_SSP0060_DETAIL_20261214_1600_RESULT.log APPEND','SPOOL C:\\TRANFILE\\RECEIVE\\'+L+'_RESULT.log').replace('UI_SSP0060_DETAIL_20261214_1600',L)
hd=f"""-- {N} V1
{LN}
-- 목적 : 10_PATCH 적용 뒤 클라우드 SSP0060 조회 8초가 어느 문장, 어느 표에서 걸리는지 확인. 조회만 하고 끝에 ROLLBACK 함
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : C:\\TRANFILE\\RECEIVE\\{L}_RESULT.log 1개를 회신
-- 블록 오류(ORA-, [C4] 오류)가 나도 다음 블록으로 진행함
{LN}
"""
t=hd+setb+'\n'.join(out)+f"\nPROMPT\nPROMPT ===== END {L}\nSPOOL OFF\n"
p=pathlib.Path('Doc/PERF_점검/UI/SSP0060/'+N); p.write_text(t,encoding='utf-8',newline='\n'); print(p,len(t))
pathlib.Path('_artifacts/_diagnostics/SSP0060_PERF_20261214D/run/t.sql').write_text(t.replace('SPOOL C:\\TRANFILE\\RECEIVE\\','SPOOL '),encoding='utf-8',newline='\n')
