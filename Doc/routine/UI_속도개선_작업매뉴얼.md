# UI 속도개선 작업 매뉴얼

- 작성: 2026-12-04
- 근거: 2026-07-22 ~ 2026-12-04 화면 조회, 저장 속도개선 작업 기록(메모리, 진단 폴더, 이관 패키지 README, `Doc/PERF_점검/UI/`, 사용자 프롬프트 기록 `.vibe/prompt_catalog/prompts.jsonl`)
- 대상 DB: 사내 ZIOUI1(읽기, 사내 적용, 시험), 클라우드 QA/DEV/운영(사용자가 SQL 파일을 실행하고 결과를 회신)
- 개선 순서 원칙: `Doc/_rules_v2/hooks/oracle-perf-fix-priority-order.md`(#129). 0-a 호출별 측정(2초 이상만), 0-b 병목 문장 실측, 1 SELECT 함수와 스칼라 서브쿼리, 1-b 소비 집합 선행 축소, 2 테이블 함수의 GTT 적재 전환, 3 기존 인덱스를 타는 구문, 4 인덱스 추가(제안만), 5 힌트(사용자 승인 뒤). 결과 받기 시간(fetch)은 §8 F1 ~ F4 로 따로 봄
- 작업 모드: DB MODE 에서는 FE, BE 소스를 고치지 않고 가이드(파일:줄, 변경 전/후, 이유, 확인 방법)만 씀

## 1. 입력 값

| 항목 | 내용 | 지난 예 |
|---|---|---|
| 화면 ID | 대상 화면 | SSP0045, SCP0125, DMF0082, DMF0045 |
| 구분 | 조회 또는 저장 | 조회(SSP0045), 저장(DMF0082 Batch Price Input) |
| 대상 부분 | 탭, 버튼, 시트 | SCP0125 Stock 탭, DMF0082 BATCH PRICE INPUT 저장 버튼 |
| 조회 조건 | 사업부, 운영 그룹, 기간, 사용자 | 82 / P, 기간 20261203 ~ 20270127 (SSP0045) |
| 증상 환경 | 사내, 클라우드 QA, DEV, 운영 | 클라우드 81 조회 15초 이상(SSP0045 12-03), 운영 저장 5분 TIMEOUT(DMF0082 11-19) |
| 사용자 계정 | 측정에 쓸 계정 | minyonglee1, k0101 (DMF0082) |

## 2. 단계별 절차

| 단계 | 이름 | 실행 위치 |
|---|---|---|
| U0-0 | 대상 부분 2개 이상이면 부분별 소요 순위를 정함 | 사내 쿼리 생성, 클라우드 회신 |
| U0 | 착수 준비, 대상 호출 특정 | 사내 |
| U1 | 호출 파라미터 확보 | 사내 로그 |
| U2 | 사내 호출별 측정 | 사내 |
| U3 | 병목 문장 특정 | 사내 |
| U4 | 클라우드 점검 쿼리 생성, 사내 실행 확인 | 사내 |
| U5 | 클라우드 회신 정리, 병목 구간 확정 | 클라우드 회신 |
| U6 | 사내와 클라우드 차이 대조 | 클라우드 회신 + 사내 |
| U7 | 해결 방안 작성, 사용자 선택 | 사내 |
| U8 | 개선안 결과 대조, 소요 측정 | 사내 |
| U9 | 사내 적용, 재측정 | 사내 |
| U10 | 클라우드 이관 패키지 생성, 사내 리허설 | 사내 |
| U11 | 클라우드 적용 전후 측정 | 클라우드 회신 |
| U12 | 재지연 점검, 종료 판정 | 클라우드 회신 + 사내 |

### U0-0. 부분별 소요 순위(대상 부분 2개 이상)

- 할 일
  - 대상 부분(탭, 버튼, 시트)을 여러 개 고르면 U0 에 들어가기 전에 클라우드 실행 기록으로 부분별 소요를 먼저 봄(2026-12-04 사용자 지시, BATCHJOB 매뉴얼 S0-0 과 같은 단계)
  - U4 의 UI 속도 점검 쿼리를 먼저 만들어 회신을 받음. 화면 호출 로그 `SCM_COM_SQL_LOG` 프로시저별 소요와 버튼 로그 `SCM_COM_SYS_LOG` 전체 시간으로 부분별 소요를 정리
  - 순위 = 부분별 평균 소요 큰 순서, 같으면 최대 소요 큰 순서. 오래 걸리는 부분부터 U0 ~ U12 를 진행
- 넘어가는 기준: 부분별 소요 순위표(부분, 프로시저, 호출 수, 평균 소요, 최대 소요)

### U0. 착수 준비, 대상 호출 특정

- 할 일
  - #129 순서표를 열고 0-a, 0-b 를 끝내기 전에는 수정하지 않음
  - 탭, 버튼이 부르는 패키지 프로시저를 정함. 화면 호출 로그 `SCM_COM_SQL_LOG`(SQL_ID `com.lgcns.nscm.callProc`, SQL_TEXT 의 `{call PKG.P(...)}`, ELAPSED_MS)와 버튼 로그 `SCM_COM_SYS_LOG`(MNU_BTN_CD 로 조회 버튼 분리)에서 찾음
  - 패키지 원문을 사내 `ALL_SOURCE` 에서 새로 읽고 LAST_DDL_TIME, 줄 수를 적음(hook #152)
  - 저장이면 프로시저와 하위 프로시저의 COMMIT, AUTONOMOUS_TRANSACTION 을 원문에서 찾음
  - 작업 스크립트 첫 줄에 `ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR` 를 둠
- 산출물: `_artifacts/_diagnostics/<화면ID>_PERF_<YYYYMMDD>/`, `PKG_<화면ID>.BODY.ASIS.sql`, `PKG_<화면ID>.SPEC.ASIS.sql`
- 넘어가는 기준: 대상 프로시저 이름, 원문 파일, COMMIT 위치 목록

### U1. 호출 파라미터 확보

- 할 일
  - 파라미터는 로그에서 가져옴. SP 입력 로그 `SCM_SYS_LOG_BATCH.IN_PARA_DATA`, 화면 호출 로그 `SCM_COM_SQL_LOG.PARAMS`
  - 미선택 필터 값('ALL', NULL, 빈 문자열)과 `p_user_group` 값을 로그 값 그대로 씀. 값이 틀리면 0행이 빠르게 돌아와 병목이 재현되지 않음
  - 계정별 선택 메저(TITLESET_USER)가 환경마다 다르면 같은 메저 집합 계정으로 비교
- 넘어가는 기준: 측정 조건 표(사업부, 운영 그룹, 기간, 계정, 필터 값) 작성

### U2. 사내 호출별 측정

- 할 일
  - 대상 프로시저를 조건별로 2회씩 호출. 호출 소요와 결과 받기 소요를 나눠 적고, 결과 행 수와 전 행 해시를 남김
  - 첫 회(디스크 읽기)와 2회(메모리)를 구분. 첫 회만 느리면 읽은 블록 수가 같은지 봄(SSP0045 82/P 154.4초와 9.1초, buffer gets 1,806,489 같음)
  - 세션을 재사용해 잼. 호출마다 새 접속이면 하드 파싱이라 BE 풀이 재사용하는 나쁜 자식 커서를 놓침
  - 화면 경로 소요가 필요하면 HTTP 로 잼(SCP0125 `http_measure.py`). SP 만 재면 BE 직렬화, 왕복이 빠짐
  - 2초 이상 호출만 대상. 결과 받기 2초 이상 또는 합계의 30% 이상이면 fetch 축(§8)을 먼저 봄
- 도구: `03_measure.py LABEL DIV OPGRP FROM TO [SITE] [ITEM]` (SSP0045. 호출, FETCH 소요, 결과 행 수, 해시, `V$SQL` PROGRAM_LINE# 문장별 소요 상위, 결과 전 행 `out_<LABEL>.tsv`)
- 산출물: `03_<LABEL>_<사업부><운영그룹>.log`, `out_<LABEL>_<사업부><운영그룹>.tsv`. 라벨은 BASE, AFTER1, OPT1, IX06 처럼 안 이름으로 붙임
- 넘어가는 기준: 조건별 1회, 2회 소요표, 2초 이상 호출 목록

### U3. 병목 문장 특정

- 할 일
  - 패키지 안 문장별 소요를 `V$SQL` PROGRAM_LINE# 로 귀속하고 상위 문장의 계획 줄을 봄
  - 행별 함수 재귀 SQL 은 모듈 귀속에 안 잡히므로 ASH 의 SQL_ID 별 표본으로 확인
  - 뷰가 원인이면 뷰 DDL 을 받아 갈래별로 따로 잼(SSP0045 `06_view_ddl.py`, FP 뷰 갈래 4개 측정)
  - 같은 SQL 이 NLS(KOREAN/AMERICAN)에 따라 자식 커서와 계획이 다름. 화면과 같은 NLS 로 잼
- 도구: `05_plan_lines.py`, `07_<구간>_variants.py`, `15_child.py`(자식 커서)
- 산출물: `05_plan_L<줄>_<조건>.log`, `07_plan_<조건>_V<n>.txt`
- 넘어가는 기준: 병목 문장의 패키지 줄, SQL_ID, 조건별 소요, buffer gets 표

### U4. 클라우드 점검 쿼리 생성, 사내 실행 확인

- 할 일
  - VMW 업무 '⏱ UI 속도 점검 쿼리'(chainId perfui)로 화면별 파일 1개 생성. 대상은 `PKG_<화면ID>` 패키지 전체
  - 쿼리 구성: [U0-0] 현재 스키마 SCM_MGR 고정, [U0-1] 클라우드 패키지 원문과 사내 원문 대조, 화면 호출 로그 프로시저별 소요와 느린 호출 30건, 버튼 로그 전체 시간과 DB 시간, 조회 프로시저 1회 재실행(사내 최근 호출 조건값), 임시 테이블 건수, 문장별 소요, 상위 5문장 실행계획, 참조 테이블 통계와 인덱스, ROLLBACK. 재실행이 안 끝날 때 쓰는 감시 [U4-M1] ~ [U4-M4]
  - 재실행 블록에 저장 프로시저를 넣지 않음. 이름 필터(WRITE_NAME)와 본문 COMMIT 검사, `ALTER SESSION DISABLE COMMIT IN PROCEDURE` 로 막음. 생성 파일의 '재실행 제외' 줄 확인
  - 병목 구간을 더 좁혀야 하면 구간 점검 쿼리를 따로 만듦(SQL_ID → 구간 이름, 사내 통계, 인덱스, 설정 비교값 포함)
  - 사내에서 블록마다 1회 실행해 오류 0 확인. 5초 넘는 블록은 EXPLAIN PLAN 확인 뒤 범위를 줄임
- 명령: `python tools/Analysis/perf_check/perf_check.py ui --module <화면ID>` → `python tools/Analysis/perf_check/perf_check.py verify --module <화면ID> --kind ui`. 검증 쿼리 요청 형태면 `python -u tools/Analysis/verify_query/verify_query.py ask --id <화면ID> --text "<요청>"` 을 먼저 돌림
- 산출물: `Doc/PERF_점검/UI/<화면ID>/UI_속도점검_<화면ID>_<YYYYMMDD_HHMM>.sql`, `_검증.txt`, `_일괄.sql`, `_statements.json`. 구간 점검은 `UI_구간점검[nn]_<화면ID>[_사업부][_안]_<YYYYMMDD_HHMM>.sql`(생성기 예 `20_build_section_check.py`)
- 넘어가는 기준: `_검증.txt` 오류 0, SLOW 블록 없음, 파일 전체 F5 로 값 입력 없이 돎

### U5. 클라우드 회신 정리, 병목 구간 확정

- 할 일
  - 회신 파일을 `Doc/PERF_점검/UI/<화면ID>/` 에 두고 정리
  - 클라우드 조회 프로시저 소요, 결과 받기 소요, 결과 행 수를 사내와 같은 표에 둠
  - 문장별 1회 소요, 누적 실행 횟수, buffer gets, 디스크 읽기, 대기 이벤트로 병목 문장 확정
- 명령: `python tools/Analysis/perf_check/perf_check.py reply --module <화면ID> --kind ui [회신 파일]` (VMW '⏱ UI 속도 점검 회신 정리', chainId perfuireply)
- 산출물: `UI_속도점검_<화면ID>_<일시>_회신정리.xlsx`, 분석 문서 `Doc/verify/<화면ID>/cloud_perf/<화면ID>_CLOUD_ANALYSIS_<YYYYMMDD>.md`(DMF0045 형식: 측정 출처, 전체 소요, 문장별 소요, 원인, PKG 버전 차이, 보완, 남은 항목)
- 넘어가는 기준: 병목 문장마다 클라우드 줄, 1회 소요, 처리 행, 계획 근거

### U6. 사내와 클라우드 차이 대조

- 할 일
  - 패키지 원문 줄 수, 해시 합계 비교. 클라우드 본이 사내 보완을 빠뜨렸는지 확인(DMF0045 11-13 보완 누락 사례)
  - 같은 SQL_ID 의 PLAN_HASH_VALUE, BUFFER_GETS, ROWS_PROCESSED. 결과 0행인데 클라우드만 느리면 계획 문제
  - 옵티마이저 설정 `optimizer_dynamic_sampling`, `optimizer_adaptive_plans`, 바인드 엿보기 여부. 클라우드 QA 는 Peeked Binds 가 없음. 사내 재현은 세션 `"_optim_peek_user_binds" = FALSE` 와 `optimizer_adaptive_plans = FALSE`
  - 테이블 행 수, 통계 STALE, 통계 최대값과 조회 기간, 인덱스 유무와 VISIBLE, 분할 여부
- 넘어가는 기준: 차이 항목별 사내 값, 클라우드 값 표. 원인을 데이터량, 계획, 원문 판 중 하나 이상으로 확정

### U7. 해결 방안 작성, 사용자 선택

- 할 일
  - 병목 문장마다 #129 순위별 검토 결과를 적음(검토 안 한 순위는 '미검토')
  - 지난 처방 예: 같은 뷰 2번 읽기 → 1번 읽고 `MAX OVER`(DMF0045 BOHONCE), 분기 떼어 IN 목록 변수 전달과 0건 건너뜀(SSP0045), 마감일 선산출 뒤 범위 조건(SCP0125 Stock), `FETCH FIRST 1` → `MIN()` 집계(DMF0082 ROWGOAL), OR 조건 → `TABLE()` 조인(SCP0030), 함수 인덱스(DMF0005 FBI), 조회 진입점 세션 `optimizer_dynamic_sampling = 2`(DMF0082 07-31)
  - 타 스키마(FP_MGR) 인덱스, 뷰 힌트는 가이드 문서와 적용, 원복, 측정 SQL 로 줌
  - BE, FE 원인(결과 받기 단위 `defaultRowPrefetch`, BE 로그 직렬화)은 DB MODE 에서 가이드만 씀
  - 힌트, `OPT_PARAM`, 인덱스는 1 ~ 3 검토 결과와 함께 제시하고 사용자 지시 뒤 적용
- 산출물: 가이드 `Doc/PERF_점검/UI/<화면ID>/FP_인덱스_가이드_<화면ID>_<YYYYMMDD_HHMM>.md` + `_적용.sql`, `_원복.sql`, `_측정.sql`. FE 가이드 `Doc/verify/<화면ID>/FE_GUIDE_<YYYYMMDD_HHMM>.md`
- 넘어가는 기준: 사용자가 진행할 안 지정

### U8. 개선안 결과 대조, 소요 측정

- 조회
  - 조건 매트릭스로 개선 전후 결과 커서 전 행 해시 비교(SSP0045 사업부 3 × 운영 그룹 2 = 6조건, SCP0125 56건, DMF0005 96 시나리오)
  - 데이터 0행 조건만으로 PASS 처리하지 않음. 어느 조건이 데이터로 확인됐는지 적음
  - GTT 를 쓰는 재작성은 같은 세션 '조건 A 조회 → COMMIT → 조건 B 조회 → COMMIT → 조건 A 조회'를 원본과 비교
  - 복제 패키지(`PKG_<화면ID>_<접미>`)로 시험할 때는 원본과 자식 커서를 공유하므로 PROGRAM_ID 로 문장을 찾지 않음
- 저장
  - 사본 패키지(`PKG_<화면ID>_PT`)에서 커밋 직전 RAISE → ROLLBACK 으로 잼(DMF0082 ROWGOAL)
  - 판정 같음, 오류 메시지 행이 위반 집합 안에 있는지, 위반 0 대량 처리 소요를 시나리오별로 확인(S1 ~ S5)
  - 저장 대상 원장은 구본과 정정본 술어의 양방향 MINUS 0 으로 확인
- 공통
  - buffer gets, 디스크 읽기를 짝으로 기록. 악화면 철회하고 사유와 측정값을 남김
  - python-oracledb thin 에서 CLOB IN 과 REF CURSOR OUT 을 같이 바인딩하면 ORA-03120 이 나므로 익명 블록 안 지역 커서로 받음
- 산출물: `out_<라벨>_<조건>.tsv`, `VERIFY_EQUIV_RESULT.txt`, `matrix_before.txt`, `matrix_after1.txt`, `matrix_compare.txt`
- 넘어가는 기준: 조건별 해시 일치, 소요 또는 buffer gets 감소

### U9. 사내 적용, 재측정

- 할 일
  - FRESH-GATE(현재 원문 == ASIS) 뒤 TOBE 컴파일. VALID, ALL_ERRORS 0, DB 원문 == TOBE 확인. 표식 `[E<YYYYMMDD>-<화면ID><키워드>]`
  - 적용 뒤 U2 측정을 같은 조건으로 다시 하고 결과 해시를 개선 전과 비교
  - 실행한 DB 작업(GRANT, 시노님, 인덱스, 재컴파일 포함)을 SQL 파일과 `APPLIED_OPERATIONS.md` 대조표로 남김
  - 사내 적용 이유는 클라우드 이관 기준본 유지임. 사용자가 이유를 물으면 이 점부터 설명(11-19 '사내에 무슨 적용을 진행하는 거죠?')
- 도구: `11_apply_tuning.py`, `apply.py`, `apply_rowgoal.py`
- 산출물: `PKG_<화면ID>.BODY.TOBE.sql`, `11_apply.log`, `_artifacts/_apply_corporate/<화면ID>_<내용>_<YYYYMMDD>/APPLIED_OPERATIONS.md`
- 넘어가는 기준: 재측정 소요 감소, 해시 일치

### U10. 클라우드 이관 패키지 생성, 사내 리허설

- 할 일
  - 클라우드 자기 원문 위에서 바꿀 곳만 치환하는 패치형. 바꿀 곳이 1곳이 아니면 멈춤, 표식이 있으면 건너뜀
  - 95_PERF_CHECK 를 넣어 적용 전과 적용 뒤에 같은 조건 소요, 문장별 소요를 받음. `V$SQL` 권한이 없으면 ORA-00942 로 그 항목만 빠짐
  - 90_VERIFY 에 사내 적용본 줄 수와 글자 수(LINES_CHARS)를 기대값으로 둠. 메타 행 수, 권한 조인 행 수처럼 조용히 0행이 되는 축을 감시 항목으로 넣음
  - 신규 패키지면 40_GRANT 에 SCMP_APP, SCMD_APP EXECUTE 를 넣음. 권한은 DBA_TAB_PRIVS 로 확인
  - 사내에서 원문을 수정 전으로 되돌린 뒤 sqlplus 로 00 → 95 → 10 → 90 → 10(건너뜀) → 99 → 10 실행
- 도구: `12_build_cloud_pkg.py`, `13_sqlplus_test.py`, 범용 이관은 `tools/CloudPkg/cloud_pkg.py`
- 산출물: `_artifacts/_deploy_packages/<화면ID>_PERF_CLOUD_<YYYYMMDD>/00_README.md`, `A_DB/00_PRECHECK.sql`, `10_PATCH.sql`, `90_VERIFY.sql`, `95_PERF_CHECK.sql`, `99_ROLLBACK.sql`, 보관 표 `ZB_<화면ID>_PERF_<YYYYMMDD>`. 설정 계열은 `<화면ID>_OPTPARAM_CLOUD_<YYYYMMDD>`
- 넘어가는 기준: 리허설 로그 오류 0, 재실행 건너뜀, 원복 == 착수 원문, 재적용 == 사내 적용본

### U11. 클라우드 적용 전후 측정

- 할 일
  - 사용자 회신의 95 적용 전, 적용 뒤 [조회] 초와 문장별 소요를 사내 측정표 옆에 둠
  - 화면 로그(SCM_COM_SQL_LOG) 소요와 직접 실행 소요를 같이 봄. 둘이 크게 다르면 메모리 적재 여부, 자식 커서 차이를 확인
  - 적용 뒤 느려지면 구간별 점검 쿼리를 새로 만들어 U5 로 돌아감(SSP0045 12-03 '클라우드 적용 후 전체적으로 속도가 더 느려진 것')
- 넘어가는 기준: 클라우드 적용 뒤 조회 소요 감소 회신

### U12. 재지연 점검, 종료 판정

- 할 일
  - 다음 날 다시 느려지면 재지연 점검 쿼리로 일자별 조회 소요, 문장별 디스크 읽기, 인덱스 상태(INVISIBLE 포함)를 받음(SSP0045 12-04 `UI_재지연점검_SSP0045_20261204_0945.sql`)
  - 화면 소요가 회차마다 크게 갈리면(5.9 ~ 137초) 메모리 적재 여부를 봄. 디스크 읽기를 줄이는 인덱스 안을 검토
  - 사용자 확인 회신 기록, 남은 병목과 미측정 항목을 README 와 메모리에 남김
- 넘어가는 기준: 사용자가 속도 확인을 회신(SSP0045 12-04 '속도 만족스럽게 나옵니다')

## 3. 검증 기준

| 항목 | 기준 | 근거 사례 |
|---|---|---|
| 조회 결과 같음 | 조건별 결과 커서 전 행 해시 일치, 행 수 일치 | SSP0045 6조건 일치(9, 0, 297, 123, 18, 123행) |
| 데이터 있는 조건 | 0행 조건 PASS 는 '0행 회귀'로 따로 적음 | SSP0045 81 / P 0행 |
| 세션 상태 | GTT 재작성은 A → COMMIT → B → A 비교 | DMF0082 1104 결함(feedback_equivalence_session_state_gtt) |
| 저장 결과 같음 | 판정 같음, 위반 집합 안 값, 양방향 MINUS 0 | DMF0082 ROWGOAL S1 ~ S5 PASS |
| 성적 | buffer gets, 디스크 읽기를 짝으로 기록 | SSP0045 IX06 블록 1,178,976 → 463,602 |
| 첫 회 구분 | 첫 회와 2회 소요를 나눠 적음 | SSP0045 82 / P 154.4초, 9.1초 |
| 컴파일, 판 | VALID, ALL_ERRORS 0, LINES_CHARS | SSP0045 2245 / 125981 |
| 파일 전체 F5 | 값 입력 없이 실행, 오류 0. 바인드, DEFINE, `&`, 문자열 안 탭 없음 | feedback_cloud_script_whole_file_f5_safe |
| 조회 상한 | 조회 1번 300초 초과는 오류로 보고 조치 대상에 올림 | project_query_limit_5min_20261203 |

## 4. 사용자에게 받을 회신

| 시점 | 회신 내용 | 받는 방법 |
|---|---|---|
| U0-0 뒤 | 대상 부분이 2개 이상일 때 UI 속도 점검 쿼리 실행 결과(부분별 소요) | 붙여넣기 또는 파일 |
| U0 | 증상 환경, 조건, 계정. 화면에서 잰 소요 | 대화 |
| U4 뒤 | 속도 점검, 구간 점검 결과 | 붙여넣기 또는 파일 |
| U7 | 안 선택, 힌트, `OPT_PARAM`, 인덱스 승인 | 대화 |
| U7 | FP_MGR 인덱스, 뷰 적용 결과 | FP 담당, DBA 실행 결과 |
| U11 | 95 적용 전, 적용 뒤 결과, 90_VERIFY 출력 | 붙여넣기 |
| U12 | 다음 날 화면 소요, 속도 확인 | 대화 |

## 5. 지난 사례

| 일자 | 화면, 대상 | 개선 전 → 후 | 핵심 원인 | 출처 |
|---|---|---|---|---|
| 2026-07-22 | DMF0005 조회 81 | 300초 초과 → 4.9초 | 행별 함수 FN_GET_MULTI_OWNER_NAME 안 `UPPER(USER_ID)` 풀스캔, FBI 추가 | memory/feedback_dmf0005_perf_scalar_fn_fbi_and_view_dedup.md |
| 2026-07-31 | DMF0082 조회 | 사내 10초, 클라우드 100초. 세션 설정 뒤 클라우드 div81 15초 안 | 클라우드 optimizer_dynamic_sampling 0, 통계 없는 GTT | memory/feedback_cloud_optimizer_dynamic_sampling_gtt.md |
| 2026-10-12 | DMF0082 조회 MF_SP INSERT | 1회 CPU 1.15 → 0.47 ~ 0.64초(1메저) | VD 인라인뷰 ON 절 조건이 LATERAL 변환 | memory/project_dmf0082_cloud_perf_recheck_20261012.md |
| 2026-10-14 | DMF0005 QA 조회 | 40 18분 이상 → 82 39.8초(NOPUSH) → SCONM 뒤 사용자 속도 확인(수치 미기록) | QA 재파싱 계획 붕괴, 바인드 엿보기 없음 | memory/project_dmf0005_qa_perf_nopush_sconm_20261014.md |
| 2026-10-15 | SCP0030 전체 조회 289,551행 | API 53초, DB 4 ~ 5초. 결과 받기 100행 단위 38.5초, 1000행 단위 9.9초 | BE `defaultRowPrefetch` 100, OR 조건 CONCATENATION | memory/project_scp0030_itemjoin_rowprefetch_20261015.md |
| 2026-10-30 | SCP0125 Stock 탭 | HTTP 81 6.3 → 3.6초, 82 4.4 → 3.0초 | GT_0125_INVENTORY_AGE 적재가 AGING 뷰 7일치 전부 읽음 | memory/project_scp0125_stock_perf_20261030.md |
| 2026-11-06 | SCP0125 해상재고 | 평균 1.31 → 0.173초, 81 Stock ADJ 4.04 → 2.69초 | 바인드 첫 값 중첩 반복 계획 | 같은 메모리 |
| 2026-11-19 | DMF0082 Batch Price Input 저장 | 운영 검증 문장 827초. 사내 #18_40 109.2초 → 0.2초 | `FETCH FIRST 1` 1행 목표 계획 | memory/project_dmf0082_rowgoal_20261119.md, _artifacts/_apply_corporate/DMF0082_ROWGOAL_20261119/VERIFY_EQUIV_RESULT.txt |
| 2026-11-25 | DMF0045 조회 82 | 클라우드 W/H BOH 문장 960.18초 → 수정안 0.617초(0행) | 재고 뷰 2번 읽기, 1건 추정 반복 조회 | Doc/verify/DMF0045/cloud_perf/DMF0045_CLOUD_ANALYSIS_20261125.md |
| 2026-12-03 | SSP0045 조회 | 사내 82 / P 9.1 → 6.1초, 81 / A 6.7 → 5.7초 | Inspection plan 분기에 공정 조건 미전달 | _artifacts/_deploy_packages/SSP0045_PERF_CLOUD_20261203/00_README.md |
| 2026-12-04 | SSP0045 조회 FP IX06 | 사내 읽은 블록 1,178,976 → 463,602, 5.7 → 1.16초, 82 / P 화면 3.1초 | FP_DAILY_PRODUCTIOIN_PLAN_H 인덱스 부족, 디스크 읽기 | memory/project_ssp0045_pkg_perf_20261203.md |

## 6. 반복된 함정

| 함정 | 지난 사례 | 대처 |
|---|---|---|
| 파라미터를 추정해 0행으로 빠르게 끝남 | DMF0082 재현 실패 2회 | 로그 IN_PARA_DATA, PARAMS 값 그대로 |
| 계정 이름이 같아도 메저 수가 다름 | 사내 minyonglee1 LOC 1개, 클라우드 9개 | 같은 메저 집합 계정으로 비교 |
| 새 접속마다 측정하면 나쁜 계획을 놓침 | DMF0082 08-24 사내 19초, BE 20분 | 세션 재사용 측정 |
| 클라우드 QA 바인드 엿보기 없음 | DMF0005 사내 1초, QA 18분 이상 | 세션 설정 2개로 사내 재현 |
| NLS 에 따라 자식 커서, 계획이 다름 | SSP0045 KOREAN/AMERICAN | 화면과 같은 NLS 로 잼 |
| 첫 조회와 2회 조회 차이 | SSP0045 82 / P 154.4초, 9.1초 | 읽은 블록 수 같은지 확인 |
| 앱 로그와 직접 실행 차이 | SSP0045 앱 82 / P 63 ~ 95초, 직접 7.5초 | 원인 미확인. 둘 다 받아 비교 |
| 저장 프로시저 재실행 사고 | perf_check 11-25 14:07 저장 프로시저 2개 ZIOUI1 실행 | 이름 필터, COMMIT 검사, DISABLE COMMIT IN PROCEDURE |
| DISABLE COMMIT IN PROCEDURE 거짓 오류 | 독립 트랜잭션 로그 PR_SCM_SYS_LOG_BATCH 가 ORA-00034 | 부르는 곳까지 COMMIT 검사 뒤 풀고 다시 잼 |
| 저장 PROC 안 COMMIT | 11-11 SCP0028 실행 확정 사고 | 사본 PT 패키지 RAISE → ROLLBACK |
| 세션 설정 문장이 풀 세션에 남음 | SSP0045 ALTER SESSION 제외, `OPT_PARAM` 힌트 25곳으로 적용 | `OPT_PARAM` 은 실행마다 새 자식 커서(사내 회당 0.7 ~ 4.8초) 위험을 README 에 적음 |
| 작업 스키마 착오 | SSP0045 14:32 SYSTEM 스키마에 본문 생성 | 스크립트 첫 줄 CURRENT_SCHEMA = SCM_MGR |
| 인덱스 생성이 스크립트 제한 시간 초과 | SSP0045 IX06 600초 제한 첫 시도 실패, 재시도 1,009초 | 큰 DDL 은 제한 시간을 따로 잡고 SMON 정리 확인 |
| 클라우드 인덱스 INVISIBLE | SSP0045 IX06 12-03 16:38 INVISIBLE 상태 | 재지연 점검에 인덱스 VISIBLE 확인 |
| 힌트가 다른 환경에서 역효과 | DMF0082 09-30 `INDEX(A IDX02_...)` 클라우드 1문장 1,000초 | 힌트는 1 ~ 4 검토 뒤 사용자 승인 |
| SARGable 술어 추가로 악화 | PKG_DMF0022 0.331초 → 3.749초 | 전후 buffer gets 비교, 악화면 철회 |
| 신규 패키지 권한 누락 | SSP0046 클라우드 PLS-00201 | 40_GRANT 에 앱 계정 EXECUTE |
| 큰 기간 PIVOT 오류를 속도 문제로 오인 | DMF0048 ORA-22835, DMF0014 ORA-22828 | 실제 ORA 코드를 SCM_SYS_LOG_BATCH, SCM_COM_SQL_LOG 에서 봄 |
| 유지 보수 창과 겹침 | SSP0045 15:02 이후 CPU 2배, resmgr:cpu quantum | 비교는 같은 시간대 측정값 기준 |
| 조회 상한 초과 문구 | oracledb DPY-4011 socket timed out, 연결 끊김 | 초과 뒤 재연결, ORA 코드로 판정하지 않음 |

## 7. 미확인

- perf_check.py ui 입력은 화면 ID 와 ZIOUI1 실행 확인 여부뿐이고 탭, 버튼 단위 필터 칸이 없음(quick.json perfui jobInputs). 대상 부분은 U0 에서 프로시저 이름으로 좁힘
- 탭, 버튼과 프로시저 대응을 자동으로 뽑는 도구 미확인
- SSP0045: 앱 로그와 직접 실행 소요 차이 원인, 클라우드 원문 2323줄과 사내 2245줄 차이 내용, 사내 15:02 이후 CPU 2배 원인, SSP0045_OPTPARAM_CLOUD_20261203 클라우드 적용 결과, IX06 클라우드 적용 뒤 log 수치
- DMF0082 ROWGOAL: 운영 GTT 1행 추정 원인(DIAG2 미회신), 운영 적용 여부
- DMF0045: DMF0045_CLOUD_BOH_PATCH_20261125_1433 클라우드 적용과 90_VERIFY 회신, 적용 뒤 재측정
- SCP0030 클라우드 C02, C03, C05 결과
- SCP0125 SCM_MST_MODEL_BOM 인덱스와 SCM_DNM_INTRANSIT_V 조건 전달 안(승인 대기)
- DMF0005 SCONM 적용 뒤 클라우드 소요 수치
