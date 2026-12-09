---
name: role-dba-pivotcol
description: 동적 피벗 조회(LOOP 안에서 칸 목록 변수에 ' AS 별칭' 을 덧붙여 만든 SELECT)가 Oracle 칸 수 1000 한도(ORA-01792)를 넘는 기간, 건수를 PKG 원문에서 정적으로 계산할 때 쓴다. 화면 조회 기간을 넓혔더니 ORA-01792 가 났을 때, 새 PKG 에 날짜 칸 펼치기를 넣을 때, 사내 SCM_MGR 전체 PKG 를 점검할 때 pivot_col_limit.py 를 돌린다.
---

# 동적 피벗 칸 수 1000 한도 점검

## 실행
```
python tools/Role/dba/pivot_col_limit.py --file <PKG 본문 .sql> [--out x.csv]
python tools/Role/dba/pivot_col_limit.py --owner SCM_MGR [--like PKG_%] [--types "PACKAGE BODY,PROCEDURE,FUNCTION"] [--out x.csv]
python tools/Role/dba/test_pivot_col_limit.py      # 시험 4건
```
- 출력 기본값 `Doc/VMO_ROLES/dba/pivot_col_limit_<yyyymmdd>.csv`, 콘솔 첫 줄에 접속 DB(SERVICE/SERVER_HOST), 객체 수, 탐지 행 수, 실행 초.
- DB 는 ALL_SOURCE 읽기만 함. 접속 정보 = `_artifacts/_diagnostics/ora.py` conn_info(.env.asis).
- `--like` 의 `_` 는 글자 그대로 비교함(ESCAPE 처리).

## CSV 열
OBJECT, PROCEDURE, LOOP_LINE(반복 머리 줄), APPEND_LINES(칸 덧붙이는 줄), USE_LINE(칸 변수를 조회문에 끼우는 줄), COL_VAR, COLS_PER_ITER(반복 1번에 생기는 칸), FIXED_COLS = FIXED_PRE + FIXED_POST, SOURCE_KIND(달력 기간, 코드 목록, 숫자 범위, WHILE 조건, 미확인), SOURCE, UNIT(일, 개월, 주, 건), MAX_ITER, OVER_LIMIT_AT, NOTE.
- 최대 반복 = (1000 - 고정 칸) // 반복당 칸. OVER_LIMIT_AT = 최대 반복 + 1 부터 ORA-01792.

## 확인한 사실
- PKG_SCP0096.P_SCP0096_GET_SHIPMENT_WORKING_DAY_OSP: 고정 칸 6(DIVISION_ID, PLANT_SITE_ID, PLANT_SITE_NAME, WORKING_TIME_DEFAULT, LAST_INPUT_DATE, MEASURE), 하루 1칸, 최대 994일. 실측 989일 성공, 1048일 실패와 맞음. 근거 `_artifacts/_diagnostics/SCP0096_SUPP2_20261020/DB_PKG_SCP0096_PACKAGE_BODY.sql` 271-279줄, 사내 원문은 246줄.
- PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST V_PIVOT: 고정 칸 19(사내 원문 1890-1919줄, 1904-1905줄 `--` 주석 줄 제외), 하루 3칸, 최대 327일.
- 2026-12-09 사내 ZIOUI1(SERVER_HOST=localhost) SCM_MGR PKG_% 179개: 탐지 170행(객체 55, 프로시저 88), 한도 계산 109행, 10.1초.
- tools/Harness/verify 에 ORA-01792, 1000 칸 검사 0건(2026-12-09 Grep).

## 읽는 형태
- 누적: `V := V || ... ' AS ' ...`, `DBMS_LOB.APPEND(V, ...)`, `DBMS_LOB.WRITEAPPEND(V, ...)`.
- 반복 원천: `FOR r IN (SELECT ...)`, `FOR r IN 커서`, `OPEN c FOR`, 기본 LOOP 의 FETCH 커서, `FOR i IN a .. b`.
- 조회문 이어 붙이기: `T := T || ...`, `DBMS_LOB.APPEND(T, ...)` 여러 문장. `T := '...'`, `DBMS_LOB.TRIM(T, 0)`, `DBMS_LOB.CREATETEMPORARY(T, ...)` 를 새로 시작한 지점으로 봄. IF 의 다른 갈래(ELSE, ELSIF) 문장은 뺌.
- 문자열은 주석 밖 것만 읽음. `CAST(x AS 형)` 의 AS 는 칸으로 세지 않음.

## 한계(NOTE 로 남음)
- `PIVOT IN 목록`: 칸 변수가 PIVOT ... IN ( ) 안에 들어감. 고정 칸은 원천 조회문 칸에서 계산해야 해 미확인.
- `고정 칸에 변수 X 포함`: 다른 칸 목록 변수(V_USER_COLS 등)를 1칸으로 셈. 실제 칸이 더 많아 MAX_ITER 는 상한.
- `자리표시 REPLACE`: 틀 글의 '[V_X]' 를 REPLACE 로 바꿈. 틀 글 추적 안 함.
- `출력 인자로 넘김`: PKG_SCP0009.P_MAKE_PIVOT_* 처럼 OUT 인자로 넘김. 호출하는 프로시저를 따로 봐야 함.
- `앞 SELECT 못 찾음`, `칸 변수 사용 문장 못 찾음`: 원문을 열어 손으로 확인.
- 달력 기간의 일 수는 달력 표 BASIS_YYYYMMDD 1행 = 1일로 봄. 코드 목록의 현재 건수는 조회하지 않음.
