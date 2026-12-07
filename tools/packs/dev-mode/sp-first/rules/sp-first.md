# sp-first 개발 방식 룰

근거: Doc/VM_MULTI_PROJECT_PLAN_20261202.md 95줄 'SP 우선, 인라인 SQL 금지', 564줄 'SP 반환 컬럼 대소문자 검사'. 첫 적용 프로젝트 PartnerERP_SAMWON(MSSQL, Express, React 19).

## 1. 작업 범위

| 작업 모드 | 수정 대상 | 금지 |
|---|---|---|
| SP_FIRST | SP, docs/*.sql, packages/api/src/routes, packages/web/src | API 라우트 인라인 SQL |

- 프로젝트 vibe/project.json 의 packs.devMode 가 sp-first 일 때 SP_FIRST 로 봄. 파일이 없으면 작업 모드 미검증.
- 조회, 저장, 삭제는 SP 를 만들고 라우트에서 dbExecSP('SP 이름', 인자) 로만 부름.

## 2. 인라인 SQL 금지

- 라우트 파일에서 dbQuery, dbQueryOne, dbExecute, request.query( 호출은 위반으로 셈.
- 위반 행은 SP 로 옮김. SP 이름은 SP_WEB_<모듈>_<업무>_<LIST|SAVE|DELETE> 틀을 따름.
- 로그인, 감사 기록처럼 SP 로 옮기지 않기로 정한 호출은 결정 목록에 파일, 줄, 이유를 적음. 적지 않은 호출은 위반 그대로 둠.

## 3. SP 반환 컬럼 대소문자

- mssql 드라이버는 SP 의 SELECT 별칭 그대로 키를 만듦. 화면 col.accessor('필드') 와 대소문자가 다르면 그 열이 빈칸으로 나옴(오류 메시지 없음).
- 검사 순서: 화면 api.get 경로 → index.ts app.use 접두어 + 라우트 경로 → 라우트 안 dbExecSP SP 이름 → SP 원문 첫 결과 집합 SELECT 컬럼 → 화면 필드 대조.
- 판정
  - 일치: 필드 이름이 SP 컬럼과 같음
  - 대소문자 차이: 대문자로 바꾸면 같음. 화면 필드를 SP 컬럼 표기로 고치거나 SP 별칭을 화면 표기로 고침. 한 SP 를 화면 2개 이상이 쓰면 화면 쪽을 고침
  - SP 에 없음: SP 원문에 같은 이름이 없음
  - 미검증: SP 가 SELECT * 를 돌려줌, 결과 집합 SELECT 를 못 찾음, 해석 못 한 식이 있음, SP 원문 파일에 SP 가 없음, 화면과 SP 를 연결 못 함
- SP 원문은 pack.json paths.spSql 파일 순서대로 읽고 뒤 파일이 같은 SP 를 덮음.

## 4. 미검증으로 두는 것

- DB 조회 검사(실 DB 의 SP 결과 컬럼, sys.dm_exec_describe_first_result_set)는 하지 않음. SELECT * SP 의 컬럼은 정적 검사로 정하지 않고 미검증으로 둠. 해당없음으로 바꾸지 않음.
- 첫 결과 집합만 대조함. dbExecSP 는 result.recordset(첫 결과 집합)을 돌려줌(packages/api/src/db.ts 155줄).

## 5. 실행

- 프로젝트 전체 검사: node tools/packs/dev-mode/sp-first/contract.js [프로젝트 폴더]
- 자기 시험: node tools/packs/dev-mode/sp-first/selftest.js
