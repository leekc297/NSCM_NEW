# BATCH JOB 속도개선 작업 매뉴얼

- 작성: 2026-12-04
- 근거: 2026-10-07 ~ 2026-12-03 BATCH JOB 속도개선 작업 기록(메모리, 진단 폴더, 이관 패키지 README, 사용자 프롬프트 기록 `.vibe/prompt_catalog/prompts.jsonl`)
- 대상 DB: 사내 ZIOUI1(읽기, 사내 적용, 시험), 클라우드 QA/DEV(사용자가 SQL 파일을 실행하고 결과를 회신)
- 개선 순서 원칙: `Doc/_rules_v2/hooks/oracle-perf-fix-priority-order.md`(#129). 0-a 호출별 측정, 0-b 병목 문장 실측, 1 SELECT 함수와 스칼라 서브쿼리, 1-b 소비 집합 선행 축소, 2 테이블 함수의 GTT 적재 전환, 3 기존 인덱스를 타는 구문, 4 인덱스 추가(제안만), 5 힌트(사용자 승인 뒤)

## 1. 입력 값

| 항목 | 내용 | 지난 예 |
|---|---|---|
| 대상 | SP, 패키지 또는 JOB 이름. 여러 개는 쉼표 또는 공백으로 구분 | PR_SSP_ANL_SHIP_PLAN_40, PR_SSP_ANL_SHIP_PLAN_40_BALANCE, PR_SSP_MAIL_SHIP_REQ_MINUS_BALANCE_40 (11-26) |
| 기준 실행일 | 클라우드에서 느렸던 실행 일자 | 20261125 ('어제일자로 수행 된 batch job', 11-26) |
| 실행 인자 | 사업부, 법인 등 SP 인자 | ('40', 'HQ00'), ('40', 'NJ00'), ('40', 'AZ00') |
| 모듈 | 결과 폴더 구분. SSP, SCP, DM, SCM | SSP |
| 이력 조회 일수 | 클라우드 점검 쿼리 로그 범위. 기본 14 | 14 |
| 사내 재현 기준일 | 사내에서 SP 를 돌릴 PLAN_DATE | 당일 20261203 (CUTOFF, 12-03 '당일 PLAN_DATE 생성 후 당일 기준으로 실행') |

## 2. 단계별 절차

| 단계 | 이름 | 실행 위치 |
|---|---|---|
| S0-0 | 대상 2개 이상이면 대상별 소요 순위를 정함 | 사내 쿼리 생성, 클라우드 회신 |
| S0 | 착수 준비, 원문 새로 읽기 | 사내 |
| S1 | 사내 원문 분석, 실행 이력, 정적 후보 | 사내 |
| S2 | 사내 재현 데이터와 측정 안전장치 | 사내 |
| S3 | 사내 측정, 병목 문장 특정 | 사내 |
| S4 | 클라우드 점검 쿼리 생성, 사내 실행 확인 | 사내 |
| S5 | 클라우드 회신 정리, 회차별 소요, 병목 문장 확정 | 클라우드 회신 |
| S6 | 사내와 클라우드 차이 대조 | 클라우드 회신 + 사내 |
| S7 | 해결 방안 작성, 사용자 선택 | 사내 |
| S8 | 개선안 결과 대조, 소요 측정 | 사내 |
| S9 | 사내 적용, 재측정 | 사내 |
| S10 | 클라우드 이관 패키지 생성, 사내 리허설 | 사내 |
| S11 | 클라우드 적용 뒤 재측정 | 클라우드 회신 |
| S12 | 종료 판정, 남은 병목 정리 | 사내 |

### S0-0. 대상별 소요 순위(대상 2개 이상)

- 할 일
  - 대상을 여러 개 고르면 S0 에 들어가기 전에 클라우드 로그로 대상별 소요를 먼저 봄(2026-12-04 사용자 지시)
  - 대상 전부를 한 번에 넣어 S4 의 클라우드 점검 쿼리 1개를 만들고, 사내에서 오류 0 을 확인한 뒤 사용자에게 보냄
  - 회신의 [L2-0] 대상별 소요 순위로 진행 순서를 정함. 순위 = 끝난 회차 평균 소요(AVG_MIN) 큰 순서, 같으면 최대 소요(MAX_MIN) 큰 순서
  - 진행 순서 표를 만듦: 순위, 대상, 회차 수, 평균, 최대, 최근 소요, 오류 회차. JOB 과 JOB 안 프로시저가 같이 있으면 JOB 소요 안에서 프로시저 비중을 같이 적음
  - 순위 1 대상부터 S0 ~ S12 를 진행함. 한 대상을 사내 적용(S9)까지 끝낸 뒤 다음 대상으로 넘어감. 클라우드 이관 패키지(S10)는 끝난 대상을 묶어서 만들 수 있음
  - 같은 회신의 [L1] [L2] [L3-1] [L5] [L8] 은 순위 1 대상의 S5 자료로 그대로 씀(다시 보내지 않음)
- 대상이 1개이면 이 단계는 건너뜀
- 명령: `python tools/Analysis/perf_check/perf_check.py batch --module <모듈>`(대상 = `_inputs.json` targets 에 쉼표로 전부) → `verify` → 회신 뒤 `reply`
- 산출물: 점검 쿼리 파일(S4 와 같은 이름 규칙), `Doc/PERF_점검/BATCH/<모듈>/<첫 대상>_외<N>_진행순서_<YYYYMMDD>.md`
- 넘어가는 기준: 진행 순서 표 작성. 끝난 회차가 0건인 대상은 순위 끝에 두고 '클라우드 실행 기록 없음' 으로 적음

### S0. 착수 준비, 원문 새로 읽기

- 할 일
  - #129 순서표를 열고 0-a, 0-b 를 끝내기 전에는 수정하지 않음
  - 대상 SP 원문을 사내 ZIOUI1 `ALL_SOURCE` 에서 새로 읽고 LAST_DDL_TIME, 줄 수를 적음(hook #152)
  - SP 와 하위 SP 의 COMMIT, AUTONOMOUS_TRANSACTION, 메일 발송(PKG_SEND_MAIL), I/F 가드(RETURN 조건)를 원문에서 찾음
  - 작업 스크립트 첫 줄에 `ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR` 를 둠
- 도구: `python -u tools/Gen/batch_perf_bench.py fetch <SP>... --dir <진단 폴더>` 를 먼저 씀(원문 `<SP>.ASIS.sql`, LAST_DDL_TIME, 줄 수, ORA_HASH 합, 인자, 부르는 객체 → fetch.json). 종료 코드 1 이상이면 종전처럼 스크립트를 써서 진행
- 도구: 진단 폴더의 `fetch` 모드 스크립트(`09_apply_tuning.py fetch`, `02_mail_guard.py fetch`)
- 산출물: `_artifacts/_diagnostics/<대상>_PERF_<YYYYMMDD>/` 폴더, `<SP>.ASIS.sql`
- 넘어가는 기준: 원문 파일 저장, COMMIT 위치와 메일, I/F 가드 위치 목록 작성

### S1. 사내 원문 분석, 실행 이력, 정적 후보

- 할 일
  - 사내 실행 이력: `SCM_SYS_LOG_BATCH`(PROGRAM_NAME = SP명, LOG_TYPE START/END/ERROR), `ALL_SCHEDULER_JOBS` 상태, `SCM_MST_PLAN_DETAIL` 회차 소요
  - JOB 이름을 받으면 JOB 단계 SP 전부를 대상에 넣음(JOB_PR_SSP_PLN_SHIP_PLAN_40 = BALANCE → CONFIRM_BATCH_40 → SHIP_PLAN_40 → MAIL)
  - 원문 정적 후보: SELECT 목록 함수, 행마다 도는 스칼라 서브쿼리, 조건 없는 이력 테이블 FULL 읽기, 같은 뷰 반복 읽기, WHILE 반복, 행마다 COUNT, 사업부 조건 누락
  - 원천 데이터 최종 일자와 행 수를 적음. 사내 물량이 클라우드와 다르면 SP 전체 대신 문장 단위로 잼
- 도구: `python -u tools/Gen/batch_perf_bench.py hist <SP> --dir <진단 폴더>` 를 먼저 씀(SCM_SYS_LOG_BATCH 최근 60행, ASH 14일 MODULE별 SQL_ID 상위 → hist.json). 종료 코드 1 이상이면 종전처럼 스크립트를 써서 진행
- 산출물: `Doc/PERF_점검/BATCH/<모듈>/<대상>_로컬개선요소_<YYYYMMDD>.md` (예 `SHIP_PLAN_40_3SP_로컬개선요소_20261126.md`: 로컬 실행 이력, 로컬 측정, 정적 후보 표, 클라우드 회신 분석)
- 넘어가는 기준: 단계별 후보 표 작성, 사내 실행 가능 여부 판정(COMMIT, 메일, 가드)

### S2. 사내 재현 데이터와 측정 안전장치

- 할 일
  - 당일 기준 실행이 필요하면 마지막 정상 묶음을 일자 이동 복사로 생성. 생성 행에 표시값(LAST_UPDATED_BY = 'PERF1203' 등)을 넣고 백업 표를 먼저 만듦
  - 메일 차단: PKG_SEND_MAIL 은 DB_NAME 이 OCGSCMD% 일 때만 발송을 생략하고 ZIOUI1 은 발송함. 발송 분기에 `CLIENT_IDENTIFIER = 'PERF_NOMAIL'` 조건을 더한 본문을 측정 동안만 적용하고 끝나면 원복
  - 재측정 초기화: 직전 실행이 만든 CONFIRM, XIF, C2, 스케줄 행을 백업 뒤 지워 BASE 직전 조건으로 되돌림
  - DB 감시: `python tools/Harness/verify/db_orphan_sessions.py --ensure-watch` 로 5분 경고, 30분 종료 감시를 띄움. 직접 돌리는 스크립트에도 call_timeout 을 둠
- 도구(CUTOFF 사례): `01_seed_today.py check|apply|rollback`, `02_mail_guard.py fetch|apply|restore`, `08_reset_run.py check|apply TAG from to`
- 산출물: 백업 표 `BK_PERF<MMDD>_*`, 로그 `01_seed_today.log`, `02_mail_guard_<라벨>.log`, `08_reset_<라벨>.log`
- 넘어가는 기준: 대상 일자 입력 행 수 확인, 메일 차단본 적용 확인, 초기화 check 결과 0행

### S3. 사내 측정, 병목 문장 특정

- 할 일
  - 세션에 MODULE(`DBMS_APPLICATION_INFO.SET_MODULE`)과 CLIENT_IDENTIFIER 를 걸고 SP 를 1회 실행. 전체 소요, `SCM_SYS_LOG_BATCH` 단계 시각을 기록
  - 같은 세션 ASH 를 SQL_ID 별로 집계하고 상위 문장의 계획 줄별 표본을 봄(0-b)
  - 2초 이상 문장만 대상으로 고름(#129 §0.4). 0행인데 오래 걸리는 문장을 먼저 의심
  - SP 를 끝까지 돌릴 수 없으면(COMMIT 해서 사내 자료를 바꾸는 배치) 문장을 원형 그대로 떼어 SELECT 로 재고 ROLLBACK
- 도구: `python -u tools/Gen/batch_perf_bench.py run <SP> --args args.json --result-sql result.sql --label <라벨> [--agg] [--ds0]` 과 `diff <전 json> <후 json>` 을 먼저 씀(MODULE 표시, 읽기 블록, temp 쓰기, 문장별 초 상위 15, 결과 행 수, 해시, 수량 합, ROLLBACK). COMMIT 하는 SP 는 COMMIT 을 뺀 시험 사본으로 잼. 종료 코드 1 이상이면 종전처럼 스크립트를 써서 진행
- 도구: `03_measure.py <라벨>`, `04_ash_sqlid.py SID SERIAL from to`, `05_plan_lines.py`
- 산출물: `03_measure_BASE1.log`, `04_ash_BASE1.log`, `05_plan_<SQL_ID>.log`
- 넘어가는 기준: 병목 SQL_ID 와 원문 줄 번호, 계획 줄, 소요(초)를 표로 적음

### S4. 클라우드 점검 쿼리 생성, 사내 실행 확인

- 할 일
  - VMW 업무 '⏱ BATCHJOB 속도 점검 쿼리'(chainId perfbatch) 또는 명령으로 클라우드용 파일 1개 생성
  - 쿼리 구성: [L0] 현재 스키마 SCM_MGR 고정, [L0-1] 클라우드 원문과 사내 원문 대조(줄 수, 해시), [L1] 같은 JOB 다른 단계 로그, [L2-1] 계획 진행 상태, 회차별 소요, JOB 상태와 이력, 실행 중 세션과 단계, SQL 별 소요, 잠금, ASH 단계별 대기
  - 기준 실행일 회차만 보는 쿼리가 필요하면 회차 지정판을 따로 만듦(예 `_실행일회차_20261125_`)
  - 사내에서 블록마다 1회 실행해 오류 0 확인. 5초 넘는 블록은 EXPLAIN PLAN 확인 뒤 범위를 줄임(검증 결과 SLOW)
- 명령: `python tools/Analysis/perf_check/perf_check.py batch --module <모듈>` → `python tools/Analysis/perf_check/perf_check.py verify --module <모듈> --kind batch`. 대상은 `Doc/PERF_점검/BATCH/<모듈>/_inputs.json` 의 targets
- 검증 쿼리 요청 형태로 들어오면 `python -u tools/Analysis/verify_query/verify_query.py ask --id <대상> --text "<요청>"` 을 먼저 돌려 기존 작업분을 찾음
- 산출물: `Doc/PERF_점검/BATCH/<모듈>/BATCH_속도점검_<이름>_<YYYYMMDD_HHMM>.sql`, `_검증.txt`, `_일괄.sql`, `_statements.json`
- 넘어가는 기준: `_검증.txt` 오류 0, SLOW 블록 없음, 파일 전체 F5 로 값 입력 없이 돎(바인드, DEFINE, `&` 없음)

### S5. 클라우드 회신 정리, 회차별 소요, 병목 문장 확정

- 할 일
  - 사용자 회신 파일(다운로드 폴더 `20260608_01.txt` 등, 또는 붙여넣기)을 `Doc/PERF_점검/BATCH/<모듈>/` 에 두고 정리
  - 회차별 시작, 종료, 소요 표 작성. END 없는 회차는 다음 회차 구간까지 섞이므로 다음 회차 표본을 뺀 값으로 봄
  - JOB 실행 이력이 0건이고 회차 JOB_NAME 이 비어 있으면 JOB 밖 직접 실행임
  - SQL_ID 별 회차 소요, 계획 줄 집중 구간, 대기 이벤트로 병목 문장 확정. 대기 이벤트가 디스크 대기면 계획이나 인덱스, ON CPU 면 행별 연산이나 논리 읽기 계통
  - 1차로 부족하면 2차 쿼리(회차별 계획, 옵티마이저 환경, 바인드, 원천 행 수)를 다시 보냄
- 명령: `python tools/Analysis/perf_check/perf_check.py reply --module <모듈> --kind batch [회신 파일]` (VMW '⏱ BATCHJOB 속도 점검 회신 정리', chainId perfbatchreply)
- 산출물: `BATCH_속도점검_<이름>_<일시>_회신정리.xlsx`, 끝 표지 없는 회차가 있으면 `_일괄_이어서.sql`. 분석은 S1 의 `_로컬개선요소_` md 4절 이후에 이어 씀
- 넘어가는 기준: 병목 SQL_ID 마다 원문 줄, 클라우드 회차당 초, 계획 줄 근거가 표에 있음

### S6. 사내와 클라우드 차이 대조

- 할 일
  - 원문 판: 줄 수, `SUM(ORA_HASH(TEXT))` 를 사내와 비교. 다르면 15_DIFF_SOURCE 형태 쿼리로 다른 줄을 받음
  - 옵티마이저 설정: `optimizer_dynamic_sampling`(클라우드 0, 사내 2 사례), `optimizer_adaptive_plans`, `cpu_count`, `pga_aggregate_target`
  - 같은 SQL_ID 의 PLAN_HASH_VALUE, BUFFER_GETS, ROWS_PROCESSED 비교. 결과 0행인데 클라우드만 느리면 계획 문제로 확정
  - 통계 STALE 여부, 인덱스 유무와 VISIBLE 여부, 원천 테이블 행 수
  - 클라우드 GTT 1행 추정을 사내에서 재현할 때는 세션 `optimizer_adaptive_plans = FALSE` 와 `CARDINALITY` 힌트로 맞춤
- 넘어가는 기준: 차이 항목별 사내 값, 클라우드 값 표 작성. 원인이 데이터량인지 계획인지 구분

### S7. 해결 방안 작성, 사용자 선택

- 할 일
  - 병목 문장마다 #129 순위별 검토 결과를 적음(0, 1, 1-b, 2, 3, 4, 5. 검토 안 한 순위는 '미검토')
  - 지난 처방 예: 행마다 도는 스칼라 서브쿼리 → `SUM() OVER` 누적합(BALANCE INSP_WIP, WH_STOCK), 사전 합계 외부조인(CUTOFF BALANCE), 건수 전부 세기 → 인덱스 조건 + ROWNUM = 1(CUTOFF ERP 재고), 함수 조건 → `(SELECT 함수 FROM DUAL)`(OWMSMAX), 바깥쪽 뷰에 사업부, 일자 조건 명시(AGINGCUT), 세션 `optimizer_dynamic_sampling = 2`(DS2), 조인 제거 → EXISTS(FP 뷰 ITEMJOIN)
  - 힌트(NO_PUSH_PRED, INDEX_SS 등)는 1~4 검토 결과와 함께 제시하고 사용자 지시 뒤 적용
  - 타 스키마(FP_MGR) 뷰, 인덱스는 SCM_MGR 패키지에 넣지 않고 별도 파일과 담당 계정을 적음
  - 안이 둘 이상이면 차이와 적용 범위를 표로 적음(12-03 사용자 질문 '두개의 쿼리 차이, 하나만 적용해도 되나요')
- 넘어가는 기준: 사용자가 진행할 SQL_ID 또는 안을 지정

### S8. 개선안 결과 대조, 소요 측정

- 할 일
  - 원문 문장과 변경 문장을 같은 조건(기준일 2개 이상, 법인 3개 HQ00, NJ00, AZ00)으로 2회씩 실행
  - 결과 대조: 양방향 MINUS 0건, 행 수와 수량 합, 해시 합 일치. 실행마다 바뀌는 값(일시, CONFIRM_ID, 순번)은 비교에서 뺌
  - 성적은 buffer gets, 디스크 읽기를 정본으로 보고 벽시계는 함께 적음. 악화면 철회하고 철회 사유와 측정값을 남김
  - 효과 없는 안도 남김(예 2-14 WITH 분리 103.24초, RESULT_CACHE 함수의 JOIN 전환 0.2 ~ 77.4초)
- 도구: `06_<후보>_variants.py`, `07_<문장>_equiv.py`(GT 만 쓰고 ROLLBACK), 측정 스크립트 `call_timeout` 600초 이하
- 넘어가는 기준: 결과 대조 0건 차이, 소요 또는 buffer gets 감소 확인

### S9. 사내 적용, 재측정

- 할 일
  - FRESH-GATE: 현재 DB 원문이 ASIS 파일과 같을 때만 TOBE 컴파일. VALID, ALL_ERRORS 0, DB 원문 == TOBE 확인
  - 변경 위치에 표식 `[E<YYYYMMDD>-<키워드>]` 를 넣음(예 E20261126-DS2, E20261126-BALCUM)
  - 원복 경로 확인: restore(현재 == TOBE 일 때 ASIS 로)
  - 적용 뒤 S2 초기화 → S3 측정 재실행. 결과 테이블 전 행을 개선 전과 비교(CUTOFF 7개 테이블)
  - 실행한 DB 작업(GRANT, 시노님, 재컴파일 포함)을 SQL 파일과 `APPLIED_OPERATIONS.md` 대조표로 남김
  - 측정이 끝나면 메일 차단본을 원복
- 도구: `09_apply_tuning.py apply|restore`, `10_compare_output.py from to`
- 산출물: `<SP>.TOBE.sql`, `09_apply.log`, `03_measure_AFTER1.log`, `10_compare_AFTER1.log`, `_artifacts/_apply_corporate/<대상>_<내용>_<YYYYMMDD>/APPLIED_OPERATIONS.md`
- 넘어가는 기준: 재측정 소요 감소, 결과 테이블 전 행 일치, 메일 차단 원복 확인

### S10. 클라우드 이관 패키지 생성, 사내 리허설

- 할 일
  - 클라우드 자기 원문 위에서 바꿀 곳만 치환하는 패치형으로 만듦. 바꿀 문장이 1곳이 아니면 원문을 바꾸지 않고 -20011 로 멈춤. 표식이 있으면 SKIP. 컴파일 실패면 원문으로 되돌리고 -20012
  - 생성 직전 사내 원문을 다시 읽어 TOBE 와 같은지 확인(FRESH-GATE, SOURCE-FRESH 스탬프)
  - 사내에서 원문을 수정 전으로 되돌린 뒤 sqlplus 로 파일 전체 실행: 00 → 05 → 10 → 90 → 10(SKIP) → 99 → 10. 클라우드 원문이 다른 조건(줄 1개 다름, 위치 다름)도 시험 원문으로 리허설
  - 리허설 뒤 사내 원문이 사내 최종본과 같은지 확인
  - README 에 실행 순서, 파일별 기대값, 바뀐 곳 표, 사내 측정 표, 시험하지 않은 경로를 적음
- 도구: `11_build_cloud_pkg.py`(또는 `build_package*.py`), `12_sqlplus_test.py <파일...>`(ORA-, PLS-, SP2- 줄 검사)
- 산출물: `_artifacts/_deploy_packages/<대상>_PERF[n]_CLOUD_<YYYYMMDD>/00_README.md`, `A_DB/00_PRECHECK.sql`, `05_BACKUP.sql`, `10_PATCH*.sql` 또는 `20_PATCH*.sql`, `15_DIFF_SOURCE.sql`(원문 차이 진단), `90_VERIFY.sql`, `99_ROLLBACK.sql`, 보관 표 `ZB_<대상>_<YYYYMMDD>[접미]`
- 넘어가는 기준: 리허설 로그 오류 0, 재실행 SKIP, 원복 == 착수 원문, 재적용 == 사내 최종본

### S11. 클라우드 적용 뒤 재측정

- 할 일
  - 사용자 회신(00, 15, 20, 90 출력)을 읽고 패치 위치별 PATCH, SKIP 결과와 기대값을 대조
  - 클라우드 재실행 SQL 제공: [V0] 적용 확인 → [R0] 사전 확인 → [R1] 재실행 익명 블록 → [R2] [R3] 단계별 소요. 가드 조건(오늘 CONFIRM 행, I/F 수신 Y)과 SP 안 COMMIT 위치를 파일 머리에 적음
  - 다음 날 JOB 로그로 회차 소요를 다시 봄. 적용 뒤 더 느려지면 당일 로그 점검 쿼리를 새로 만들어 S5 로 돌아감(11-26 '클라우드 적용 후 PR_SSP_ANL_SHIP_PLAN_40 시간이 더 소요')
  - 힌트로 SQL_ID 가 바뀌므로 확인 쿼리는 SQL_ID 대신 표식 문자열로 커서를 찾음
- 산출물: `Doc/PERF_점검/BATCH/<모듈>/BATCH_재실행_<SP>_<법인>_<YYYYMMDD>.sql`, `BATCH_속도점검_<이름>_적용후비교_<적용일>_vs_<기준일>_<일시>.sql`
- 넘어가는 기준: 90_VERIFY 기대값 일치, 재실행 단계 소요가 사내 개선 비율과 같은 방향

### S12. 종료 판정, 남은 병목 정리

- 할 일: 사용자 확인 회신 기록, 남은 병목 문장(SQL_ID, 줄, 초)과 미측정 항목을 README 와 메모리에 남김
- 넘어가는 기준: 사용자가 종료를 회신하거나 다음 대상 SQL_ID 를 지정

## 3. 검증 기준

| 항목 | 기준 | 근거 사례 |
|---|---|---|
| 결과 같음 | 개선 전후 결과 테이블 전 행 양방향 MINUS 0건. 실행마다 바뀌는 컬럼만 제외 | CUTOFF 7개 표(SSP_ANL_SHIP_PLAN_C 139,501행 등) 일치 |
| 문장 결과 같음 | 행 수, 수량 합, 해시 합 일치 | 2-14 105,910행, 수량 합 1,961,775,331.181 |
| 데이터 있는 조건 | 결과 0행 조건만으로 PASS 처리하지 않음. 0행 조건은 '0행 회귀'로 따로 적음 | 2-3 AZ00, HQ00 0행, NJ00 13행 |
| 성적 | buffer gets, 디스크 읽기를 짝으로 기록. 벽시계는 참고 | 1-6 블록 534,017 → 21,354 |
| 원문 판 | 사내 최종본 줄 수, `SUM(ORA_HASH(TEXT))` 기록. 클라우드 90_VERIFY 와 대조 | PERF2 3589줄, 8012851557184 |
| 컴파일 | VALID, ALL_ERRORS 0, 표식 수 | 90_VERIFY M_DS2, M_OWMSMAX 등 각 1 |
| 패키지 반복 실행 | 재실행 SKIP, 99 원복 == 착수 원문 | SHIP_PLAN_40 BATCH_PERF 11:26:3x |
| 파일 전체 F5 | 값 입력 없이 실행, 오류 0 | feedback_cloud_script_whole_file_f5_safe |

## 4. 사용자에게 받을 회신

| 시점 | 회신 내용 | 받는 방법 |
|---|---|---|
| S0-0 뒤 | 대상이 2개 이상일 때 클라우드 점검 쿼리 실행 결과([L2-0] 대상별 소요 순위 포함) | 다운로드 폴더 파일 또는 붙여넣기 |
| S4 뒤 | 클라우드 점검 쿼리 실행 결과(1차, 2차) | 다운로드 폴더 파일(`20260608_01.txt` 사례) 또는 붙여넣기 |
| S7 | 진행할 SQL_ID, 안 선택, 힌트 적용 승인 | 대화 |
| S7 | 타 스키마 뷰, 인덱스 적용 여부 | FP 담당, DBA 실행 결과 |
| S11 | 패키지 00, 15, 20, 90 출력 | 붙여넣기 |
| S11 | 클라우드 재실행 소요, 다음 회차 JOB 로그 | 재실행 SQL 결과 |
| S12 | 속도 확인, 종료 여부 | 대화 |

## 5. 지난 사례

| 일자 | 대상 | 개선 전 → 후 | 핵심 원인 | 출처 |
|---|---|---|---|---|
| 2026-10-07 | PR_DM_PLN_MKT_FCST_WEEKLY_ROLLING('40', MF_W) | 클라우드 15.1분 중 메일 SP 10.5분. 개선 뒤 클라우드 측정 미확인 | PR_DM_WEEKLY_ROLLING_CUTOFF_MAIL_SEND 수신자 5명마다 `DBMS_SESSION.SLEEP(30)` | memory/project_batch_perf_weekly_rolling_20261007.md |
| 2026-10-07 | PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE('40') | VMI_MST_MAIN INSERT 229초 → 2초. 실행 5.7 ~ 6.5분 → 2.3분 | 계획 18줄 PK RANGE SCAN(END_CUSTOMER 조인) | memory/project_batch_perf_qty_balance_40_20261007.md |
| 2026-11-25 | FP_MGR.IF_SSP_FP_RELEASE_PLAN_V (SHIP_PLAN_40 1754행) | 3번째 갈래 200초 초과 → 3.0초. 1754행 조건 300초 초과 → 4.4초 | 기준값 1행 추정, SCM_ITEM_M MERGE JOIN CARTESIAN | _artifacts/_deploy_packages/SSP_FP_RELEASE_PLAN_V_PERF_CLOUD_20261125_1413/00_README.md |
| 2026-11-26 | PR_SSP_ANL_SHIP_PLAN_40_BALANCE 1, 3단계 + 3개 SP DS2 | 사내 1단계 20.3 → 1.0초, 3단계 108.8 → 1.7초 | 행마다 SSP_ANL_SHIP_PLAN_40 재조회 스칼라 서브쿼리, 클라우드 dynamic_sampling 0 | _artifacts/_deploy_packages/SSP_SHIP_PLAN_40_BATCH_PERF_CLOUD_20261126/00_README.md |
| 2026-11-26 | PR_SSP_ANL_SHIP_PLAN_40 1-1 | 클라우드 76.9초 → 0.36초(HQ00) | 함수 조건 행마다 호출 | _artifacts/_deploy_packages/SSP_SHIP_PLAN_40_PERF2_CLOUD_20261126/00_README.md |
| 2026-11-26 | PR_SSP_ANL_SHIP_PLAN_40 1-6 | 사내 33.0 ~ 33.6초 → 1.4 ~ 1.6초. 클라우드 미측정 | 바깥쪽에서 SCM_AGING_STOCK_H 7,704,590행 전체 읽기 | 같은 README |
| 2026-11-26 | PR_SSP_ANL_SHIP_PLAN_40 2-14 | 사내 1행 추정 재현 88.01초 → 2.47초. 클라우드 미측정 | GTT 1행 추정, Z 행마다 HOLD 재집계 | 같은 README |
| 2026-11-26 | PR_SSP_ANL_SHIP_PLAN_40 2-3 | 사내 HQ00 26.71 → 1.75초, NJ00 31.73 → 2.17초, AZ00 30.55 → 3.29초 | FP 뷰가 IX01 을 COMPANY_ID 조건 없이 범위 읽기 | _artifacts/_deploy_packages/SSP_SHIP_PLAN_40_PERF3_CLOUD_20261126/00_README.md |
| 2026-12-03 | PR_SSP_PLN_SHIP_PLAN_CUTOFF, PR_SSP_ANL_SHIP_PLAN_CUTOFF | 사내 당일 실행 403.6초 → 118.1초 | ERP 재고 건수 전부 세기, WH_STOCK, BALANCE 행마다 GT 전체 읽기 | _artifacts/_deploy_packages/SSP_CUTOFF_PERF_CLOUD_20261203/00_README.md |

## 6. 반복된 함정

| 함정 | 지난 사례 | 대처 |
|---|---|---|
| 배치 SP 가 안에서 COMMIT 해 사내 끝까지 실행 불가 | BALANCE, SHIP_PLAN_40 전체 실행 안 함(11-26) | 바뀐 문장만 떼어 결과 대조. 전체 실행은 시험 데이터와 초기화 스크립트가 있을 때만 |
| ZIOUI1 에서 메일 실제 발송 | PKG_SEND_MAIL 은 OCGSCMD% 만 생략(12-03) | 측정 세션 식별자 조건으로 차단, 끝나면 원복 |
| 가드 RETURN 으로 측정이 0초 | I/F 수신 미완료, 오늘 CONFIRM 행 있음(11-26 11:27) | 가드 조건을 원문에서 찾고 재실행 SQL 머리에 적음 |
| 당일 스케줄 행 의존 | IF_STOCK_CHECK SEGMENT5 가 당일이라 다른 날 재측정 불가 | 다른 날은 01 재생성부터 |
| 클라우드 점검 쿼리 자체가 오래 돎 | `_적용후비교_` 쿼리 실행이 끝나지 않음(11-26 04:51 회신) | 사내 verify 의 SLOW 5초 확인, 블록마다 범위 축소 |
| 사내 TOBE 원문 파일을 그대로 실행하면 오류 | `09_*.TOBE.sql` 은 ALL_SOURCE 원문이라 CREATE OR REPLACE, `/` 없음(12-03) | 클라우드에는 이관 패키지만 전달 |
| 클라우드 원문이 사내와 달라 전체 교체판 중단 | PERF2 처음 판 -20011(줄 3583, 해시 8003433689173) | 패치판 + 15_DIFF_SOURCE 진단으로 전환 |
| 같은 문장의 회차별 소요 차이 | 16zd7hkh15tk1 1회차 5,507초, 2 ~ 4회차 10 ~ 20초 | 회차별 계획, 바인드, 원천 행 수를 2차 쿼리로 받음 |
| 문장을 떼어 리터럴로 돌리면 재현 안 됨 | #129 §13 M3 | 원형(INSERT, 바인드 포함) 그대로 또는 EXPLAIN PLAN 비교 |
| 함수를 JOIN 으로 바꾸면 더 느려짐 | RESULT_CACHE 함수, 사내 0.2 ~ 77.4초 | `(SELECT 함수 FROM DUAL)` 스칼라 캐시 안도 함께 잼 |
| GTT 세션 통계 수집 | DBMS_STATS 가 진행 중 트랜잭션을 커밋 | SP 본문과 측정 중에 DBMS_STATS 쓰지 않음 |
| 힌트가 반영 안 됨 | 뷰 블록 이름(@SEL$3), 별칭 충돌 | EXPLAIN 으로 반영 확인, 힌트 형식 여러 개 비교 |
| 세션 설정이 풀 세션에 남음 | DS2 는 SP 를 부른 세션에 남음 | README 에 영향 범위 기록 |
| 측정 스크립트 시간 제한 | AZ00 600초 제한으로 끊김(11-26 15:39) | 끊긴 뒤 남은 세션 확인 |
| 인덱스, 시스템 설정은 패키지에 안 따라감 | DMF0082 07-31 | 인덱스, 뷰는 별도 파일과 담당 계정 명시 |
| 유지 보수 창과 겹침 | ZIOUI1 KST 평일 15:00 ~ 19:00 통계, Segment Advisor | 비교 측정은 창 안과 밖을 나눔 |
| 같은 증상 다른 원인 | DMF0082 dynamic_sampling, DMF0003 행별 스칼라 | 화면, SP 마다 V$SQL 로 범인 문장부터 특정 |

## 7. 미확인

- SSP_CUTOFF_PERF_CLOUD_20261203 클라우드 적용 결과(미회신)
- CUTOFF 남은 병목: PR_SSP_MAIL_SEND_BATCH_N 533행 GT_SSP0021_RAW 27초, 129행 GT_SSP0021_BOH 25초, SSP_MAIL_SHIP_REQ_DELETE_V 19초(미검토)
- SHIP_PLAN_40 PERF2 1-6, 2-14 와 PERF3 2-3 의 클라우드 효과. README 기준 미측정이고 11-26 07:18 R1 회신 해석 기록은 찾지 못함
- 16zd7hkh15tk1 회차별 소요 차이 원인, HQ00 원문 SELECT 553.83초와 INSERT 26.71초 차이 원인, 클라우드 GTT 1행 추정 원인
- SSP_FP_RELEASE_PLAN_V_PERF_CLOUD_20261125_1413 클라우드 적용 여부
- WEEKLY_ROLLING 메일 SP 대기 삭제본의 클라우드 이관 여부
- perf_check.py batch 는 JOB 단계 SP 와 로그를 대상으로 하고, 사내 재현 데이터 생성(S2), 메일 차단, 초기화, 패키지 생성(S10)은 사례마다 진단 폴더 스크립트로 새로 만듦. 공용 생성기 없음
