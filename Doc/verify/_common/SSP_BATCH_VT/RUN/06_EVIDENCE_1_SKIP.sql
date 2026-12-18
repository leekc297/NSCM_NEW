-- 증빙 HTML(건너뜀). 화면 출력이 C:\TRANFILE\RECEIVE\SSP_VT_EVIDENCE_1_SKIP.html 로 저장됨. 브라우저에서 열어 PDF 로 저장
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 0
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

SET TERMOUT OFF
SPOOL C:\TRANFILE\RECEIVE\SSP_VT_EVIDENCE_1_SKIP.html
DECLARE
  V VARCHAR2(32767); N NUMBER := 0; DB VARCHAR2(100);
  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;
  FUNCTION E(P VARCHAR2) RETURN VARCHAR2 IS
  BEGIN RETURN REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(SUBSTR(P, 1, 1500), '&', '&' || 'amp;'), '<', '&' || 'lt;'), '>', '&' || 'gt;'), CHR(13)), CHR(10), ' '); END;
  FUNCTION ST(P VARCHAR2) RETURN VARCHAR2 IS
  BEGIN RETURN CASE P WHEN 'PASS' THEN 'PASS' WHEN 'FAIL' THEN 'FAIL' WHEN 'NODATA' THEN 'NODATA(대상 없음)' WHEN 'SRCDIFF' THEN 'SRCDIFF(원문 다름)' WHEN 'ABORT' THEN 'ABORT(중지)' ELSE NVL(P, '미실행') END; END;
  PROCEDURE TR(H VARCHAR2, P VARCHAR2) IS BEGIN W('<tr><th>' || H || '</th><td>' || E(NVL(P, '-')) || '</td></tr>'); END;
BEGIN
  DB := SYS_CONTEXT('USERENV', 'DB_NAME');
  W('<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>SSP BATCH VALIDATION 증빙 건너뜀</title><style>');
  W('body{font-family:"Malgun Gothic",sans-serif;font-size:12px;margin:24px;color:#222}h1{font-size:20px}h2{font-size:15px;margin:28px 0 6px;border-top:2px solid #333;padding-top:8px}h3{font-size:12px;margin:10px 0 3px}');
  W('table{border-collapse:collapse;width:100%;margin-bottom:6px;table-layout:fixed}th,td{border:1px solid #bbb;padding:3px 6px;text-align:left;vertical-align:top;word-break:break-all}th{background:#f0f0f0}table.k th{width:130px}');
  W('.PASS{color:#0a6b2b;font-weight:bold}.FAIL,.ABORT{color:#b00020;font-weight:bold}.NODATA,.SRCDIFF{color:#8a5a00;font-weight:bold}.c{page-break-inside:avoid}</style></head><body>');
  W('<h1>SSP BATCH JOB VALIDATION 증빙: 1. 건너뜀</h1><p>DB ' || DB || ', 작성 ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') || '</p>');
  W('<h3>판정 건수</h3><table><tr><th>판정</th><th>건수</th></tr>');
  FOR R IN (SELECT NVL(L.RESULT, '미실행') AS RES, COUNT(*) AS CNT FROM ZZ_SSPVT_CASE C LEFT JOIN (SELECT * FROM (SELECT Z.*, ROW_NUMBER() OVER (PARTITION BY Z.CASE_ID ORDER BY CASE WHEN Z.RESULT IN ('PASS', 'FAIL') THEN 0 ELSE 1 END, Z.RUN_NO DESC) AS RN FROM ZZ_SSPVT_LEDGER Z WHERE Z.CASE_ID <> 'BLOCK') WHERE RN = 1) L ON L.CASE_ID = C.CASE_ID WHERE C.KIND_NO = 1 GROUP BY NVL(L.RESULT, '미실행') ORDER BY 1) LOOP
    W('<tr><td>' || ST(R.RES) || '</td><td>' || R.CNT || '</td></tr>');
  END LOOP;
  W('</table><h3>케이스 목록</h3><table><tr><th style="width:80px">번호</th><th style="width:230px">SP</th><th>내용</th><th style="width:120px">판정</th><th style="width:130px">실행 시각</th><th style="width:70px">원복 차이</th><th style="width:170px">사내 결과(2026-11-30)</th></tr>');
  FOR R IN (SELECT C.*, L.RUN_NO, L.RESULT, L.START_DT, (SELECT SUM(B.DIFF_CNT) FROM ZZ_SSPVT_BK B WHERE B.CASE_ID = C.CASE_ID AND B.RUN_NO = L.RUN_NO AND B.DIFF_CNT IS NOT NULL) AS DF
              FROM ZZ_SSPVT_CASE C LEFT JOIN (SELECT * FROM (SELECT Z.*, ROW_NUMBER() OVER (PARTITION BY Z.CASE_ID ORDER BY CASE WHEN Z.RESULT IN ('PASS', 'FAIL') THEN 0 ELSE 1 END, Z.RUN_NO DESC) AS RN FROM ZZ_SSPVT_LEDGER Z WHERE Z.CASE_ID <> 'BLOCK') WHERE RN = 1) L ON L.CASE_ID = C.CASE_ID WHERE C.KIND_NO = 1 ORDER BY C.SORT_NO) LOOP
    W('<tr><td>' || R.CASE_ID || '</td><td>' || E(R.SP_NAME) || '</td><td>' || E(R.TITLE) || '</td><td class="' || R.RESULT || '">' || ST(R.RESULT) || '</td><td>' || TO_CHAR(R.START_DT, 'YYYY-MM-DD HH24:MI:SS') || '</td><td>' || R.DF || '</td><td>' || E(R.INHOUSE) || '</td></tr>');
  END LOOP;
  W('</table>');
  FOR R IN (SELECT C.*, L.RUN_NO, L.RESULT, L.STATUS, L.RUN_ERR, L.OUT_MSG, L.NOTE, L.T0, L.START_DT, L.END_DT, L.RESTORE_DT, L.MODE_CD
              FROM ZZ_SSPVT_CASE C LEFT JOIN (SELECT * FROM (SELECT Z.*, ROW_NUMBER() OVER (PARTITION BY Z.CASE_ID ORDER BY CASE WHEN Z.RESULT IN ('PASS', 'FAIL') THEN 0 ELSE 1 END, Z.RUN_NO DESC) AS RN FROM ZZ_SSPVT_LEDGER Z WHERE Z.CASE_ID <> 'BLOCK') WHERE RN = 1) L ON L.CASE_ID = C.CASE_ID WHERE C.KIND_NO = 1 ORDER BY C.SORT_NO) LOOP
    W('<div class="c"><h2>' || R.CASE_ID || ' ' || E(R.TITLE) || ' <span class="' || R.RESULT || '">' || ST(R.RESULT) || '</span></h2><table class="k">');
    TR('SP', R.SP_NAME); TR('조건(원문 줄)', R.COND || ' (' || R.LINE_REF || ')'); TR('데이터 변경', R.FORCE_TXT); TR('기대 결과', R.EXPECT);
    IF R.WHEN_TXT IS NOT NULL THEN TR('실행 가능 시각', R.WHEN_TXT); END IF;
    IF R.RUN_NO IS NULL THEN W('</table></div>'); CONTINUE; END IF;
    TR('실행', TO_CHAR(R.START_DT, 'YYYY-MM-DD HH24:MI:SS') || ' ~ ' || TO_CHAR(R.END_DT, 'HH24:MI:SS') || ', ' || R.RUN_NO || '회차');
    TR('배치 예외', R.RUN_ERR); IF R.OUT_MSG IS NOT NULL THEN TR('OUT 메시지', R.OUT_MSG); END IF; IF R.NOTE IS NOT NULL THEN TR('비고', R.NOTE); END IF;
    W('</table>');
    N := 0;
    FOR X IN (SELECT DT, KIND, NAME, ACTUAL FROM ZZ_SSPVT_LOG WHERE CASE_ID = R.CASE_ID AND RUN_NO = R.RUN_NO AND KIND IN ('VAR', 'DML', 'RUN') ORDER BY SEQ) LOOP
      IF N = 0 THEN W('<h3>실행 순서</h3><table><tr><th style="width:70px">시각</th><th style="width:70px">구분</th><th>문장</th><th style="width:30%">결과</th></tr>'); END IF; N := N + 1;
      W('<tr><td>' || TO_CHAR(X.DT, 'HH24:MI:SS') || '</td><td>' || CASE X.KIND WHEN 'VAR' THEN '대상' WHEN 'DML' THEN '데이터 변경' ELSE '배치 실행' END || '</td><td>' || E(X.NAME) || '</td><td>' || E(CASE WHEN X.KIND = 'DML' THEN X.ACTUAL || '건' ELSE X.ACTUAL END) || '</td></tr>');
    END LOOP;
    IF N > 0 THEN W('</table>'); END IF;
    N := 0;
    FOR X IN (SELECT NAME, EXPECT, ACTUAL, RESULT FROM ZZ_SSPVT_LOG WHERE CASE_ID = R.CASE_ID AND RUN_NO = R.RUN_NO AND KIND = 'CHECK' ORDER BY SEQ) LOOP
      IF N = 0 THEN W('<h3>확인</h3><table><tr><th>확인 항목</th><th>기대</th><th>결과</th><th style="width:60px">판정</th></tr>'); END IF; N := N + 1;
      W('<tr><td>' || E(X.NAME) || '</td><td>' || E(X.EXPECT) || '</td><td>' || E(X.ACTUAL) || '</td><td class="' || X.RESULT || '">' || X.RESULT || '</td></tr>');
    END LOOP;
    IF N > 0 THEN W('</table>'); END IF;
    IF R.T0 IS NOT NULL THEN
      N := 0;
      FOR X IN (SELECT * FROM (SELECT CREATION_DATE, PROGRAM_NAME, LOG_TYPE, SUBSTR(LOG_MESSAGE, 1, 400) AS MSG, SUBSTR(SQL_ERR_MSG, 1, 300) AS EM FROM SCM_SYS_LOG_BATCH
                 WHERE CREATION_DATE BETWEEN R.T0 AND R.END_DT AND (PROGRAM_NAME = R.SP_NAME OR UPPER(LOG_TYPE) = 'ERROR' OR PROGRAM_NAME = 'SCM_ADM_SMS_SEND_BATCH') ORDER BY CREATION_DATE) WHERE ROWNUM <= 30) LOOP
        IF N = 0 THEN W('<h3>배치 로그 SCM_SYS_LOG_BATCH (실행 구간, 30행까지)</h3><table><tr><th style="width:70px">시각</th><th style="width:230px">프로그램</th><th style="width:60px">구분</th><th>내용</th></tr>'); END IF; N := N + 1;
        W('<tr><td>' || TO_CHAR(X.CREATION_DATE, 'HH24:MI:SS') || '</td><td>' || E(X.PROGRAM_NAME) || '</td><td>' || E(X.LOG_TYPE) || '</td><td>' || E(X.MSG || ' ' || X.EM) || '</td></tr>');
      END LOOP;
      W(CASE WHEN N > 0 THEN '</table>' ELSE '<h3>배치 로그 SCM_SYS_LOG_BATCH</h3><p>실행 구간 로그 0행</p>' END);
    END IF;
    N := 0;
    FOR X IN (SELECT TAB, CNT, DIFF_CNT FROM ZZ_SSPVT_BK WHERE CASE_ID = R.CASE_ID AND RUN_NO = R.RUN_NO ORDER BY N) LOOP
      IF N = 0 THEN W('<h3>원복 (' || NVL(TO_CHAR(R.RESTORE_DT, 'HH24:MI:SS'), '원복 전') || ')</h3><table><tr><th>테이블</th><th style="width:120px">백업 건수</th><th style="width:120px">원복 뒤 차이</th></tr>'); END IF; N := N + 1;
      W('<tr><td>' || E(X.TAB) || '</td><td>' || X.CNT || '</td><td>' || NVL(TO_CHAR(X.DIFF_CNT), '변경 없음') || '</td></tr>');
    END LOOP;
    IF N > 0 THEN W('</table>'); END IF;
    W('</div>');
  END LOOP;
  W('</body></html>');
END;
/
SPOOL OFF
SET TERMOUT ON
PROMPT 저장: SSP_VT_EVIDENCE_1_SKIP.html
