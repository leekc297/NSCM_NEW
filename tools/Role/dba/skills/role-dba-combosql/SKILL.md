---
name: role-dba-combosql
description: 콤보 메타 SQL(SCM_MGR.SCM_ADM_CMBO_SQL_M.SQL_DTL_CTN) 전체를 BE 와 같은 규칙(@키 → '', 앞 4000자)으로 바꿔 DBMS_SQL.PARSE 로 문법만 검사할 때 쓴다. 콤보가 ORA-00911, ORA-00933, ORA-00942 로 비어 나올 때, 화면 시험(combo_live_check.py) 밖 콤보까지 볼 때 combo_sql_lint.py 를 돌린다.
---

# 콤보 메타 SQL 문법 검사

## 실행
```
python tools/Role/dba/combo_sql_lint.py --conn tobe                    # 전체
python tools/Role/dba/combo_sql_lint.py --conn tobe --like "SiteBy%"   # SQL_ID LIKE
python tools/Role/dba/test_combo_sql_lint.py [--db]                    # 자기 시험, --db = ZIOUI1 SiteByEndCustomer 비교
```
출력 = `Doc/VMO_ROLES/dba/combo_sql_lint.csv`(utf-8-sig). 열 = SQL_ID, 길이, 4000자 초과, 문법 오류 코드, 오류 위치(원문), 오류 위치 문자, 문제 문자와 위치, 치환 키 수, 판정(정상, 주의, 오류, 파싱 안 함), 비고.
위치는 원문 기준 1부터 `N자(줄 칸)`. DB 쓰기 없음. 2026-12-09 ZIOUI1 751건 22.0초.

## BE 실행 규칙(근거)
- `nscm-be/src/main/resources/sql/admin/Lookup.xml` getQuery: `DBMS_LOB.SUBSTR(SQL_DTL_CTN, 4000, 1)` 로 앞 4000자만 읽음.
- `nscm-be/.../framework/base/BaseService.java:755-770` makeComboQuery: `@(\w+)` 를 params 값으로 바꿈. 없는 키는 `''`. Java `\w` = ASCII 라 Python 쪽은 `re.ASCII`.
- `#{키}`, `${키}` 는 makeComboQuery 가 바꾸지 않음. 그대로 DB 로 가서 ORA-00911(`#`) 이 남.
- 화면 시험 쪽 검사 = `tools/Harness/verify/combo_live_check.py:100`. 화면 시험에서 모은 comboId 만 실행함.

## 확인한 사실(ZIOUI1, 2026-12-09)
- DBMS_SQL.PARSE 는 SELECT 의 테이블 유무, 권한까지 봄(ORA-00942 도 나옴). DDL 은 PARSE 때 실행되므로 첫 단어 SELECT, WITH 만 파싱함.
- 끝 세미콜론 SQL(RevisionNo_SCP 188자)은 DBMS_SQL.PARSE 오류 없음. 문자 검사에서만 잡히므로 판정 `주의` 행을 같이 봄.
- 오류 13건: MyBatis 표기 `#{endCustomer}` 6건(SiteByEndCustomer 계열, ORA-00911), 테이블 없음 6건(TH_UIS_ROLE_FACTORY_RELATE_SN 5건, SCP_XLS_PSI_GLOBAL_TG 1건, ORA-00942), MSSQL 대괄호 `[` 1건(Divisoin_SCP, ORA-00903).
- dbconn 접속은 CLOB 를 str 로 돌려주는 경우가 있어 `lob.read()` 전에 형 검사함.
