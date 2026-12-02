-- Dept 콤보: 화면이 언어 값을 안 보내면 로그인 언어로 부서명 표시 (SSP0003, SSP0202 목록 부서명 3열)
UPDATE SCM_MGR.SCM_ADM_CMBO_SQL_M
   SET SQL_DTL_CTN = REPLACE(SQL_DTL_CTN, 'CASE @param1 WHEN', 'CASE NVL(@param1, @sesLangCd) WHEN'),
       LAST_UPDATED_BY = 'minyonglee1', LAST_UPDATE_DATE = SYSDATE
 WHERE SQL_ID = 'Dept'
   AND INSTR(SQL_DTL_CTN, 'CASE @param1 WHEN') > 0;
COMMIT;
