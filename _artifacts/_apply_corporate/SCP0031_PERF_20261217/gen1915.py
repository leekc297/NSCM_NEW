"""UI_속도점검_SCP0031_20261217_1915.sql 생성. 1850 점검 쿼리의 선언부(SNAP, DIFF, QP)를 재사용하고 단계별 측정, 화면 호출별 DB 시간을 더함."""
import io
D = 'C:/Projects/NSCM/Doc/PERF_점검/UI/SCP0031/'
src = io.open(D + 'UI_속도점검_SCP0031_20261217_1850.sql', encoding='utf-8').read()
head_end = src.index("BEGIN\n    W('VQ|HEAD|SCP0031|PERF_1850|")
decl = src[src.index("DECLARE"):head_end]

decl = decl.replace("IF R.ELAPSED_TIME - G(S_ELA, R.KY) > 300000 THEN",
                    "IF R.ELAPSED_TIME - G(S_ELA, R.KY) > 50000 THEN\n                V_SUM := V_SUM + (R.ELAPSED_TIME - G(S_ELA, R.KY));")
stats = ("''session logical reads'', ''physical reads'', ''physical reads cache'', ''physical reads direct'', ''physical read total IO requests'', "
         "''physical read total multi block requests'', ''cell flash cache read hits'', ''physical reads direct temporary tablespace'', "
         "''cell physical IO bytes saved by storage index'', ''cell physical IO interconnect bytes returned by smart scan''")
newstats = ("''session logical reads'', ''physical reads'', ''physical reads cache'', ''physical reads direct'', ''physical read total IO requests'', "
            "''cell flash cache read hits'', ''physical reads direct temporary tablespace'', ''redo size'', ''undo change vector size'', "
            "''parse count (hard)'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass''")
assert decl.count(stats) == 2
decl = decl.replace(stats, newstats)
decl = decl.replace("    G_ERR BOOLEAN := FALSE;\n",
                    "    G_ERR BOOLEAN := FALSE;\n    V_SUM NUMBER := 0;\n    TM_K T_NUM;\n    V_TXT VARCHAR2(4000); V_SQL VARCHAR2(13); V_CH NUMBER;\n")
g = "        FUNCTION G(T T_NUM, KY VARCHAR2) RETURN NUMBER IS BEGIN IF T.EXISTS(KY) THEN RETURN T(KY); END IF; RETURN 0; END;\n    BEGIN\n"
assert g in decl
decl = decl.replace(g, g + "        V_SUM := 0;\n")
old = ("        END LOOP;\n        BEGIN\n            EXECUTE IMMEDIATE 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE S.STATISTIC# = N.STATISTIC# AND N.NAME IN ("
       + newstats + ") ORDER BY N.NAME'")
assert old in decl
decl = decl.replace(old, """        END LOOP;
        W('VQ|' || P_TAG || '|0.05초 넘는 문장 합계|' || TO_CHAR(V_SUM / 1E6, 'FM99990.00') || '초');
        BEGIN
            EXECUTE IMMEDIATE 'SELECT STAT_NAME, VALUE FROM V$SESS_TIME_MODEL WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'') AND STAT_NAME IN (''DB time'', ''DB CPU'', ''sql execute elapsed time'', ''parse time elapsed'', ''hard parse elapsed time'', ''PL/SQL execution elapsed time'') ORDER BY STAT_NAME'
                BULK COLLECT INTO K, V1;
            FOR I IN 1 .. K.COUNT LOOP
                W('VQ|' || P_TAG || '|시간 구성|' || K(I) || '|' || TO_CHAR((V1(I) - G(TM_K, K(I))) / 1E6, 'FM99990.00') || '초');
            END LOOP;
        EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|시간 구성 오류|' || SQLERRM);
        END;
""" + old[len("        END LOOP;\n"):])
old = "        EXCEPTION WHEN OTHERS THEN W('VQ|S0|세션 통계 오류|' || SQLERRM);"
assert old in decl
decl = decl.replace(old, """            TM_K.DELETE;
            EXECUTE IMMEDIATE 'SELECT STAT_NAME, VALUE FROM V$SESS_TIME_MODEL WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'')'
                BULK COLLECT INTO K, V1;
            FOR I IN 1 .. K.COUNT LOOP TM_K(K(I)) := V1(I); END LOOP;
""" + old)
a = decl.index("    PROCEDURE RUN1")
decl = decl[:a] + """    PROCEDURE RUN1(P_TAG VARCHAR2) IS
    BEGIN
        SNAP;
        T0 := DBMS_UTILITY.GET_TIME;
        SCM_MGR.PKG_SCP0031.P_SCP0031_GET_GLOBAL_PSI(A(1), A(2), A(3), A(4), A(5), A(6), A(7), A(8), A(9), A(10), A(11), A(12), A(13), A(14), A(15), A(16), R1, R2);
        P := (DBMS_UTILITY.GET_TIME - T0) / 100;
        W('VQ|' || P_TAG || 'P|프로시저 단계|' || TO_CHAR(P, 'FM9990.00') || '초|' || TO_CHAR(SYSDATE, 'HH24:MI:SS'));
        DIFF(P_TAG || 'P');
        CLOSE R2;
        SNAP;
        N1 := F_CNT(R1, S1);
        W('VQ|' || P_TAG || 'F|결과 받기 단계|' || TO_CHAR(S1, 'FM9990.00') || '초|' || N1 || '행|합계 ' || TO_CHAR(P + S1, 'FM9990.00') || '초|' || TO_CHAR(SYSDATE, 'HH24:MI:SS'));
        DIFF(P_TAG || 'F');
    EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|오류|' || SQLERRM);
    END;
"""

body = io.open('C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/gen1915_body.sql', encoding='utf-8').read()
hdr = """-- UI_속도점검_SCP0031_20261217_1915 v1 (클라우드 실행, 조회만 함, DB 에 쓰지 않음. 화면과 같이 임시 표만 채움)
-- 목적: SCP0031 조회 전체 구간 점검
--   A 반영 상태(패키지, 임시 표 undo 설정, 화면 세션 접속 시각), 화면 호출별 화면 실행 시간 대 DB 활동 시간, 화면 세션 문장별 활동 표본, 다른 작업 부하
--   B 같은 조건 2번 실행. 프로시저 단계(P)와 결과 받기 단계(F)마다 0.05초 넘는 문장 전부, 시간 구성(DB CPU, 파싱, PL/SQL), 세션 통계, 대기
--   C 결과 문장 계획 줄별 실측(3번째 실행, 실행 통계 수집이라 시간이 늘어남)
-- 실행: SCM_MGR 접속, SQL Developer F5 또는 SQL*Plus @파일. 화면에서 Global PSI 조회를 2~3번 한 직후 실행
-- 회신: Output 창 VQ 줄 전체 또는 UI_SCP0031_20261217_1915_RESULT.log
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0031_20261217_1915_RESULT.log
"""
io.open(D + 'UI_속도점검_SCP0031_20261217_1915.sql', 'w', encoding='utf-8').write(hdr + decl + body)
print('작성')
