"""PR_SCP_XLS_PSI_GLOBAL 2차 점검 생성기를 복사해 SMALL 생성기를 만듦(원문 대조 S0, 단계 로그 소요 E0-1 추가)"""
import os
PC = r'C:\Projects\NSCM\tools\Analysis\perf_check'
s = open(os.path.join(PC, '_tmp_gen_detail2_xls_psi_global.py'), encoding='utf-8').read()


def rep(a, b):
    global s
    assert s.count(a) == 1, a[:80]
    s = s.replace(a, b)


rep('"""PR_SCP_XLS_PSI_GLOBAL 2차 상세 점검(2026-12-04 16:16 클라우드 회신 반영).',
    '"""PR_SCP_XLS_PSI_GLOBAL_SMALL 상세 점검(2026-12-04). PR_SCP_XLS_PSI_GLOBAL 2차 점검 틀 + 원문 대조(S0), 단계 로그 소요(E0-1).')
rep("NAME = 'PR_SCP_XLS_PSI_GLOBAL'\nDAYS = 7", "NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL'\nSUB = 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S'\nDAYS = 14")
rep("   AND O.OBJECT_NAME = '%s'\\n   AND O.OBJECT_TYPE = 'PROCEDURE'\\n)\" % (O, NAME))",
    "   AND O.OBJECT_NAME IN ('%s', '%s')\\n   AND O.OBJECT_TYPE = 'PROCEDURE'\\n)\" % (O, NAME, SUB))")
ADD = r'''E.append(('E0-1', '회차별 단계 소요 상위 15개(배치 로그)', [
    '확인 : 회차 안 로그 줄 사이 간격. STEP_SEC = 이 줄 시각 - 바로 앞 줄 시각. 로그는 단계를 마친 뒤 남으므로 DESCRIPTION 이 끝난 단계 이름',
    'STEP_SEC 큰 줄이 오래 걸린 단계. E2 의 SRC_LINE 과 원문 로그 위치로 문장을 맞춤'],
    PRM + '\n, ' + RUNS + "\n, LG AS (\nSELECT RUNS.START_DATE AS RUN_START\n     , L.EVENT_DATE\n     , L.LOG_TYPE\n     , SUBSTR(L.DESCRIPTION, 1, 120) AS DESCRIPTION\n"
    "     , ROUND((L.EVENT_DATE - LAG(L.EVENT_DATE) OVER (PARTITION BY RUNS.START_DATE ORDER BY L.EVENT_DATE, L.LOG_COUNT)) * 86400) AS STEP_SEC\n"
    "  FROM SCM_SYS_LOG_BATCH L\n     , RUNS\n WHERE L.PROGRAM_NAME = '%s'\n   AND L.EVENT_DATE BETWEEN RUNS.START_DATE AND RUNS.END_DATE\n)\n"
    "SELECT X.RUN_START\n     , X.EVENT_DATE\n     , X.LOG_TYPE\n     , X.STEP_SEC\n     , X.DESCRIPTION\n"
    "  FROM (SELECT LG.*, ROW_NUMBER() OVER (PARTITION BY LG.RUN_START ORDER BY LG.STEP_SEC DESC NULLS LAST) AS RN FROM LG) X\n WHERE X.RN <= 15\n"
    " ORDER BY X.RUN_START DESC\n        , X.STEP_SEC DESC NULLS LAST" % NAME))
E.append(('S0', '클라우드 원문 판(줄 수, 해시, 최종 변경)', [
    '확인 : 사내 값과 같으면 사내 원문으로 분석함. 사내 값은 파일 머리 주석에 있음'],
    "SELECT S.NAME\n     , COUNT(*) AS LINES\n     , SUM(ORA_HASH(S.TEXT)) AS ORAHASH\n"
    "     , MAX((SELECT TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS O WHERE O.OWNER = S.OWNER AND O.OBJECT_NAME = S.NAME AND O.OBJECT_TYPE = S.TYPE)) AS LAST_DDL\n"
    "  FROM ALL_SOURCE S\n WHERE S.OWNER = '%s'\n   AND S.NAME IN ('%s', '%s')\n   AND S.TYPE = 'PROCEDURE'\n GROUP BY S.OWNER\n        , S.NAME\n        , S.TYPE\n ORDER BY S.NAME" % (O, NAME, SUB)))
'''
rep("E.append(('E1',", ADD + "E.append(('E1',")
rep("base = 'BATCH_상세점검2_%s_%s'", "base = 'BATCH_상세점검_%s_%s'")
rep("'-- BATCHJOB 상세 점검 쿼리 2차(1개 대상) · Oracle(클라우드) · 조회만 수행'", "'-- BATCHJOB 상세 점검 쿼리(1개 대상) · Oracle(클라우드) · 조회만 수행'")
rep("'-- 원문 기준 : 사내 ZIOUI1 %s 조회. 2026-12-04 16:16 클라우드 회신에서 클라우드 원문과 사내 원문이 같음(5340줄)' % at,",
    "'-- 원문 기준 : 사내 ZIOUI1 %s 조회. 사내 %s 6539줄 해시 14333538595062, %s 8800줄 해시 19306654214813' % (at, NAME, SUB),")
rep("        '-- 1차 [D1] ~ [D4] 는 AWR 표본을 진입 객체 = 이 프로시저 로 찾아 클라우드 0행. 2차는 배치 로그 회차 시간대 + 이 프로시저 문장을 실행한 세션으로 찾음',\n",
    "        '-- AWR 표본은 배치 로그 회차 시간대 + 이 프로시저(하위 _S 포함) 문장을 실행한 세션으로 찾음',\n")
rep("objects=[NAME]", "objects=[NAME, SUB]")
rep("programs=[NAME]", "programs=[NAME, SUB]")
open(os.path.join(PC, '_tmp_gen_detail_xls_psi_global_small.py'), 'w', encoding='utf-8', newline='').write(s)
print('ok')
