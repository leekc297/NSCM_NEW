# SAMWON 분석 도구 검토 (P0, 결정 D3, 2026-12-02)

- 대상: `C:\Projects\SAMWON_PartnerERP\scripts\pb-analysis` (읽기만, 고치지 않음)
- 대조 계약: 플랜 `Doc/VM_MULTI_PROJECT_PLAN_20261202.md` 3.3절 AS-IS 파서 행, `Doc/vm_multi_project/p0/factpack_v1.json`(kinds 68종)
- 실측: 2026-12-02 12:26~12:28, Python 3 스크립트로 JSON 행 수와 키 집계, 원본 소스 줄 인용. 도구 재실행 안 함(산출물은 저장소에 있는 판 그대로 읽음)
- 결정 D3 확정값(10:38): 계약에 맞는 부분만 팩으로 흡수, 산출물은 대조 기준으로 사용

## 1. 구조

| 파일 | 크기(바이트) | 역할 |
|---|---:|---|
| run.js | 29,029 | 읽기, 상속 해석, 화면 모델 구성, 산출물 12종 쓰기 |
| lib/dwsyntax.js | 3,619 | DataWindow 구문 스캐너(`release N;`, 요소, 속성, `~` 이스케이프) |
| lib/srd.js | 7,090 | DataWindow 컬럼, 라벨, SQL, SP, Update 대상, 조회 인자, 버튼 추출 |
| lib/pbscript.js | 9,110 | 오브젝트 구조(global type, type within, 이벤트, 함수) 분리, 스크립트 액션 추출 |
| lib/sql.js | 2,912 | SQL 참조 테이블, SP 호출 추출 |
| config/module-map.json | 14,170 | 화면명 접두어 → 모듈, 서브모듈 사전 |
| README.md | 3,877 | 실행법, 판정 기준, 한계 |

- 구현 1벌(Node.js 정규식, 수작업 스캐너). 두 번째 구현 없음
- 화면 키 = 창 파일명(`w_pr_master_060`). 메뉴 테이블 `CM_M_MENU` 연결 없음(README 한계 2)
- 잘린 파일 판정 = 파일 크기 32,770바이트(run.js 14행)

## 2. 입력과 출력

- 입력: `asis_source/*.sr?` 한 폴더. 확장자별 처리 = srd 는 DataWindow 파싱, srw·sru·srf·srm·sra 는 PowerScript 파싱, srs·srp·srj 는 파일 수만 셈
- 출력: `docs/` 아래 JSON 8종, md 2종, xlsx 2종. JSON 은 한 행 = 객체 1개, 키 이름은 한글

| JSON | 바이트 | 행 수 | 키(열) 수 | 키 |
|---|---:|---:|---:|---|
| samwon_dw_columns.json | 27,672,469 | 72,351 | 21 | No, DW명, Update대상, 컬럼명, 한글라벨, 데이터타입, DB컬럼명, 편집스타일, 읽기전용, 초기값, 선택값목록, Updateable, 키, 표시, 표시순서, 너비, 정렬, 포맷, 마스크, DDDW, 계산식 |
| samwon_sql_inventory.json | 6,601,168 | 4,213 | 8 | No, 오브젝트, 유형, 위치, 종류, 테이블, SP, SQL |
| samwon_func_spec.json | 1,304,147 | 941 | 26 | No, 모듈, 화면파일, 화면명, 화면유형, 상속클래스, 표준버튼, 추가버튼, 조건DW, 조건DW-필드, 조건DW-파라미터, 조회DW, 조회DW-컬럼수, 조회DW-테이블, 조회DW-Update대상, 조회DW-파라미터, 상세DW, 상세DW-필드, 상세DW-테이블, 상세DW-Update대상, 기타DW, 출력DW, 자식화면, SP호출, 비즈니스로직(이벤트→액션), 원본잘림 |
| samwon_dw_table_map.json | 737,480 | 2,352 | 12 | No, DataWindow명, 스타일, SQL유무, SQL종류, 컬럼수, 참조테이블, SP, Update대상, 파라미터, 사용화면, 원본잘림 |
| samwon_screen_list.json | 386,671 | 941 | 12 | No, 모듈, 서브모듈, 화면파일, 화면명(타이틀), 상속클래스, DW수, SQL수, 코드Lines, 참조테이블, 호출화면, 주요함수 |
| samwon_function_list.json | 79,594 | 349 | 8 | No, 함수명, 시그니처, 참조테이블, SP, 호출함수, 호출화면수, Lines |
| samwon_export_truncated.json | 54,765 | 434 | 4 | No, 파일, 영향, 사용화면 |
| samwon_module_summary.json | 14,893 | 72 | 9 | 모듈, 서브모듈, 화면수, DW수, SQL수, 총 Lines, 평균 Lines, 참조 테이블수, 주요 테이블 Top3 |

### 2.1 원본 파일 수와 맞춘 건수

| 항목 | JSON 실측 | 원본(pb_gap.md 1절) | 결과 |
|---|---:|---:|---|
| 화면(func_spec, screen_list 행) | 941 | srw 941 | 일치 |
| DataWindow(dw_table_map 행) | 2,352 | srd 2,352 | 일치 |
| 공통 함수(function_list 행) | 349 | srf 349 | 일치 |
| dw_columns 의 서로 다른 DW명 | 2,351 | srd 2,352 | 1건 적음. `dw_cm_setting_020` 은 dw_table_map 컬럼수 0, compute 도 없어 행 없음 |
| 잘린 파일(export_truncated 행) | 434 | 크기 32,770바이트 파일 434 | 일치. srd 329, srw 91, sru 13, srm 1 |
| dw_table_map 원본잘림 값 있는 행 | 329 | export_truncated 의 srd 329 | 일치 |

### 2.2 분포

- 화면유형: 메인 505, 팝업 234, 응답창 130, 독립Window 72(합 941)
- 원본잘림 값이 있는 화면 243
- DW SQL종류: SQL 1,600, 없음 723, SP 25, PBSELECT 4
- dw_columns 편집스타일: 빈 값 52,579, text 13,677, compute 2,678, dddw 1,163, mask 703, dropdown 650, checkbox 571, radio 330. 빈 값 = 화면에 컬럼 컨트롤이 없는 table 컬럼
- sql_inventory 유형·종류: datawindow SELECT 1,604, window SELECT 1,243, window UPDATE 450, window INSERT 332, function SELECT 263, window DELETE 192, function INSERT 38, function UPDATE 33, datawindow SP 25, window SP 17, userobject SELECT 6, function DELETE 4, menu SELECT 2, userobject SP 1, userobject UPDATE 1, userobject INSERT 1, application UPDATE 1

## 3. 플랜 3.3절 파서 계약 대비

| 계약 요소 | SAMWON 도구 | 판정 | 빠진 부분 |
|---|---|---|---|
| files | 확장자별 파일 수, 바이트, 잘린 수만 집계(run.js 30~31행). 파일별 행 없음 | 부분 | 파일별 행(경로, 인코딩, sha256, 줄 수, 파싱 오류). 판 표시(`release`)는 srd.js 가 읽지만 출력 안 함 |
| controls | 상속을 따라 유효 컨트롤을 구함(effectiveControls). 출력은 DW 컨트롤과 버튼만 func_spec 문자열로 | 부분 | 컨트롤 행(이름, 클래스, 부모, visible, 줄). w_cm_master_115 의 `ole_1`(olecustomcontrol, 4행) 출력 없음 |
| events | 이벤트, 함수 본문을 나눔(parseObject). 출력은 액션이 있는 스크립트만 | 부분 | 액션 없는 이벤트, 줄 번호. w_pr_master_060 원본 이벤트 줄 20개, 출력 10개 |
| actions | 조회, 저장, SQL, SP, DW교체, Open, COMMIT, 함수 호출을 이벤트별 문자열 1칸에 이어 씀 | 부분 | 문장 단위 행, 줄 번호, 분기 조건(guard). 메시지 수(analyzeScript messages)는 세지만 출력 안 함 |
| endpoints | sql_inventory 4,213행(DW SQL, 임베디드 SQL, SP 호출)과 위치(오브젝트, 이벤트) | 맞음, 결함 1 | 줄 번호. 한글이 든 SP 이름이 잘림(4절) |
| grid_columns | dw_columns 72,351행. 라벨, 타입, DB컬럼, 편집스타일, 읽기전용, 표시, 순서, 너비, 정렬, 포맷, 마스크, DDDW, 계산식 | 맞음 | 밴드, 조건식 속성(값의 탭 뒤 표현식은 버림, srd.js 13행 baseValue). 화면과 연결은 func_spec 문자열로만 |
| validations | 없음 | 없음 | srd 컬럼 `validation=` 속성은 원본 0건(clientvalidation 만 있음). 검사는 스크립트에 있음: `ue_item_check*` 이벤트 367개(srw 209개), messagebox 호출 1,335건, f_set_errfocus_dw 호출 1,056건 |
| popups | 자식화면 = 스크립트에 나온 창 이름(run.js 138~142행, open 호출 여부 안 봄). 화면유형 팝업, 응답창 구분 | 부분 | 여는 방식(open, openwithparm), 전달 인자, 돌려받는 값 |
| 미해결 표시 | export 에 없는 DW, 동적SQL 건수, 원본잘림 | 맞음 | 문자열 조립 DW명, SQL 원문(README 한계 3) |
| 두 구현 교차검증 | 없음 | 없음 | Python 등 두 번째 구현과 비교 보고 |

- 형식: 계약은 CSV 행 + 영문 열 이름 + 화면 폴더. SAMWON 은 한글 키 JSON + 한 화면 1행 안에서 값 목록을 쉼표, 줄바꿈으로 이어 씀. 흡수할 때 행 단위로 다시 써야 함
- 상속 해석, DW 역할 판정(조건, 조회, 상세, 출력), 표준버튼 판정, 라벨 위치 판정은 NSCM 계약에 없는 PowerBuilder 고유 규칙임. 팩의 확장 열로 둠

## 4. 결함: 한글이 든 SP 이름 잘림

- 원인: sql.js 69행 `/\b(?:exec(?:ute)?|procedure\s+for)\s+([\w.\[\]"]+)/i`. JavaScript 의 `\w` 는 영문, 숫자, `_` 만 맞음(`node -e "/\w/.test('제')"` 출력 false)
- 원본: 한글이 든 SP 호출 24곳, 이름 20종(Python `\w` 로 소스 전체 검색, `//` 주석 줄 제외)
- JSON: 끝이 `_` 로 잘린 SP 이름 3종(`SP_PR_CREATE_PLAN_`, `SP_PR_CREATE_PROC_PLAN_NEW_`, `SP_PU_`). 20종이 3종으로 합쳐짐
- 예: `w_pr_master_270.srw` 208행 `DECLARE PROC1 PROCEDURE FOR SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만;` → func_spec SP호출 `SP_PR_CREATE_PROC_PLAN_NEW_`
- 흡수 때 `\w` 를 `[\p{L}\p{N}_]` 와 `u` 플래그로 바꿈. 같은 `\w` 가 pbscript.js 테이블, 컨트롤, 함수 이름 정규식에도 있음. 한글 테이블명, 컨트롤명 영향 건수 미측정

## 5. 표본 화면 3개 원본 대조

- 표본: 메인(조건+조회+상세) 1, 팝업 1, SP 호출 화면 1. 원본잘림 없는 화면 중 func_spec 순서 첫 번째
- 원본 건수 = `asis_source` 의 srw, srd 줄을 Python 정규식으로 세고 줄 번호를 인용함

### 5.1 w_pr_master_060 (메인, 상속 w_common_r23_v)

| 항목 | JSON | 원본 | 결과 |
|---|---|---|---|
| 줄 수 | 코드Lines 425 | 425 | 일치 |
| DW 수 | DW수 5 | dataobject 지정 5종: 78행 `dw_pr_master_060_c1`, 84·88행 t1_f·t1_r, 85·89행 t2_f·t2_r | 일치 |
| 조회 호출 | 조회 2건 | 125행 `this.retrieve(dw_t1.getitemstring(...), ...)`, 380행 `this.retrieve(ls_model_no, ls_item_code)` | 일치 |
| 임베디드 SQL | SQL수 1 | 147행 `SELECT isnull((case when a.in_cust_code>'' ...` | 일치 |
| 추가버튼 | 빈 값 | 399행 `dw_b_work_retrieve`, 400행 `boolean visible = false` | 일치(숨김 버튼 제외). 숨김 사실은 출력 안 됨 |
| t2_f 컬럼 | 컬럼수 18, dw_columns 19행(compute 1) | table column 18, column 컨트롤 11, detail compute 1 | 일치 |
| t2_f 표시 필드 | 상세DW-필드 12개 | column 컨트롤 11 + detail compute 1 | 일치 |
| t2_r 컬럼 | 컬럼수 18, 표시 필드 11 | table column 18, column 컨트롤 11 | 일치 |
| c1 컬럼 | 5, 조건DW-필드 5 | table column 5, column 컨트롤 5 | 일치 |
| 이벤트 | 비즈니스로직 10줄 | `event` 줄 20개(81~411행) | 액션 없는 이벤트 10개 출력 안 됨 |

### 5.2 w_cm_master_115 (팝업, 상속 w_common_popup)

| 항목 | JSON | 원본 | 결과 |
|---|---|---|---|
| 줄 수 | 코드Lines 341 | 341 | 일치 |
| DW 수 | DW수 2 | 251행 `dw_cm_master_115_t1`, 300행 `dw_cm_master_115_t2` | 일치 |
| 조회 호출 | 조회 2건 | 331행 `ldwc_t.retrieve()`, 337행 `this.retrieve(il_seq)` | 일치 |
| 임베디드 SQL | SQL수 1, INSERT(WEB_T_LG_EMAIL_COMMENT) | 40행 `INSERT INTO WEB_T_LG_EMAIL_COMMENT` | 일치 |
| t2 컬럼 | 컬럼수 5, dw_columns 6행(compute 1) | table column 5, detail compute 1 | 일치 |
| 추가버튼 | `b_retrieve(새로고침)`, `b_insert(추가)` | dw_cm_master_115_t1.srd 13행 `b_retrieve` text "새로고침", 14행 `b_insert` text "추가" | 일치 |
| 컨트롤 | ole_1 출력 없음 | 4행 `type ole_1 from olecustomcontrol`, 이벤트 선언 36줄(146~181행) | 출력 안 됨 |

### 5.3 w_pr_master_270 (메인, SP 호출, 상속 w_common_r22)

| 항목 | JSON | 원본 | 결과 |
|---|---|---|---|
| 줄 수 | 코드Lines 225 | 225 | 일치 |
| DW 수 | DW수 2 | 83행 `dw_pr_master_270_c1`, 89행 `dw_pr_master_270_t1` | 일치 |
| 조회 호출 | 조회 1건, 인자 6개 | 104행 `this.retrieve(dw_c1.object.proc_gubun[1], &` | 일치 |
| SP 호출 | SQL수 2 | 175행 `SP_PR_CREATE_PROC_PLAN`, 208행 `SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만` | 건수 일치. 208행 이름 잘림(4절) |
| 추가버튼 | `dw_4(가공계획작성)`, `dw_1(제조5팀계획작성)` | 4행 dw_4, 6행 dw_1(uo_dw_button_small_5) | 일치 |
| t1 컬럼 | 컬럼수 11, 상세DW-필드 8 | table column 11, column 컨트롤 8 | 일치 |
| t1 Update 대상, 인자 | PR_M_PROC_PLAN_DAY, 인자 6개 | `update="pr_m_proc_plan_day"`, arguments 6개 | 일치 |

### 5.4 대조 합계

- 대조 항목 24건(5.1 10건, 5.2 7건, 5.3 7건): 일치 21건, 출력 안 됨 2건(w_pr_master_060 이벤트 10개, w_cm_master_115 ole_1 컨트롤), 이름 잘림 1건(w_pr_master_270 SP, 건수는 일치)
- 일치 21건 중 w_pr_master_060 추가버튼 1건은 숨김 사실이 출력에 없음
- 건수 불일치 0건. 차이 3건은 계약 요소를 출력하지 않은 것 2건과 4절 결함 1건임

## 6. 팩 흡수 범위(P7 입력)

| 부분 | 처리 |
|---|---|
| lib/dwsyntax.js | 그대로 흡수. srd 형식 10.5 2,235개, 8 115개, 5 2개에서 판별 검증 필요(P7) |
| lib/srd.js | 흡수. 조건식 속성(탭 뒤 표현식), 밴드, release 를 출력에 추가 |
| lib/sql.js | 흡수. `\w` 한글 결함 수정 |
| lib/pbscript.js | 흡수. 이벤트 전체 행, 줄 번호, 컨트롤 행 출력 추가. `\w` 한글 결함 수정 |
| run.js | 흡수 안 함. 상속 해석, DW 역할, 표준버튼 판정 함수만 옮기고 출력부는 Fact Pack CSV 로 새로 씀 |
| config/module-map.json | 프로젝트 값으로 SAMWON 저장소에 둠(팩에 넣지 않음) |
| docs/samwon_*.json | 대조 기준으로 사용. 새 파서 결과와 화면 941, DW 2,352, 함수 349, SQL 4,213 행 대조 |
| 두 번째 구현 | 새로 만듦(계약 교차검증). 없음 |

## 7. 미확인

- 한글이 든 테이블명, 컨트롤명이 `\w` 결함으로 잘린 건수
- 도구 재실행 결과가 저장소의 JSON 과 같은지(재실행 안 함)
