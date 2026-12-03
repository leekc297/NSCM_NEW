# PowerBuilder 표본과 Fact Pack 계약 차이 (P0, 2026-12-02)

- 원천: `C:\Projects\SAMWON_PartnerERP\asis_source` (읽기만)
- 계약: `Doc/vm_multi_project/p0/factpack_v1.json` (kinds 68종, 공통 열 = C#.NET Roslyn 파싱 기준)
- 집계 도구: Python 정규식 1회 실행(2026-12-02). 교차검증 안 함. 아래 건수는 파일 수임

## 1. 형식별 파일 수

| 형식 | 객체 | 파일 수 | 판 표시 줄 |
|---|---|---|---|
| srd | DataWindow | 2,352 | 첫 줄 `release N;` 있음 |
| srw | 창 | 941 | 없음 |
| srf | 전역 함수 | 349 | 없음 |
| sru | 사용자 객체 | 139 | 없음 |
| srs | 구조체 | 64 | 없음 |
| srm | 메뉴 | 11 | 없음 |
| srp | 데이터 파이프라인 | 6 | 없음 |
| srj | 프로젝트(빌드 설정) | 1 | 없음 |
| sra | 응용 프로그램 | 1 | 없음 |
| zip | samwon_erp_export.zip | 1 | 대상 아님, 내용 미확인 |

- 합계 3,865개, 인코딩은 3,864개(zip 제외) 전부 UTF-8 BOM
- `$PBExportHeader$` 줄이 있는 파일 0개
- .pbl, .pbw, .pbt, .pbsln, .pbproj 파일 0개

## 2. srd 판 분포와 2025 형식 판별

| 판 | 파일 수 |
|---|---|
| release 10.5 | 2,235 |
| release 8 | 115 |
| release 5 | 2 |
| release 11 이상 | 0 |

- 2025 형식 객체 수: 0개
- 판별 방법 1(srd): 첫 줄 `release N;` 의 N 이 10.5 보다 크면 신형 저장본으로 봄. PowerBuilder 2025 가 저장할 때 쓰는 N 값은 미확인(2025 미설치)
- 판별 방법 2(srd 밖 8종): 파일 안에 판 표시 줄이 없음(1,512개 중 0개). 파일 내용으로는 판을 가를 수 없음. 같은 폴더의 .pbsln, .pbproj 유무와 srj 의 PBD 줄(.pbl 경로)로 가름. 현재 .pbsln, .pbproj 0개, srj PBD 줄 = 구형 PBL 목록
- P13-0(2025 가져오기) 뒤 다시 집계 필요

## 3. 표본별 Fact Pack 에 담기지 않는 사실

인용 형식: `파일:줄` 과 원문 일부. 검증 스크립트가 줄을 다시 읽어 원문 포함 여부를 비교함.

### 3.1 srd release 10.5: dw_cm_check_list_010.srd

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| dw_cm_check_list_010.srd:1 | `` release 10.5; `` | files.csv | 판 열 없음 |
| dw_cm_check_list_010.srd:7 | `` type=long update=yes updatewhereclause=yes key=yes name=check_seq dbname="day_check_list.check_seq" `` | grid_columns_asis.csv | DB 열 이름, 키, 갱신 여부, 자료형 열 없음 |
| dw_cm_check_list_010.srd:63 | `` update="day_check_list" updatewhere=1 updatekeyinplace=no `` | 없음 | 저장 대상 테이블, 갱신 WHERE 방식을 담는 종류 없음. append_tables.csv 는 SP 기준임 |
| dw_cm_check_list_010.srd:136 | `` 33554432~tif(imp_check = '1', rgb(255,0,0),rgb(0,0,0)) `` | color_rules.csv | method, api 열이 코드 호출 기준. DataWindow 속성 식은 호출 위치가 없음 |

### 3.2 srd release 8: dw_hr_master_050.srd

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| dw_hr_master_050.srd:1 | `` release 8; `` | files.csv | 판 열 없음 |
| dw_hr_master_050.srd:7 | `` update=yes updatewhereclause=yes key=yes name=company_code dbname="HR_M_MASTER_AMT.COMPANY_CODE" `` | grid_columns_asis.csv | 키, DB 열 열 없음 |
| dw_hr_master_050.srd:20 | `` retrieve="SELECT A.COMPANY_CODE, `` | endpoints.csv | 조회 SQL 이 화면 코드 호출이 아닌 DataWindow 객체 안에 있음. member, line 을 채울 수 없음 |
| dw_hr_master_050.srd:38 | `` update="HR_M_MASTER_AMT" updatewhere=0 updatekeyinplace=no arguments=(("as_company_code", string) `` | 없음 | 저장 대상 테이블과 조회 인수 목록을 담는 종류 없음 |
| dw_hr_master_050.srd:58 | `` expression="cumulativeSum( if ( getrow() = 1 or  detail_code <>  detail_code [-1] , 1 , 0 ) for all )" `` | 없음 | 계산 열 식을 담는 종류 없음 |
| dw_hr_master_050.srd:60 | `` dddw.name=dddw_cm_user_namecode dddw.displaycolumn=user_name dddw.datacolumn=company_user_id `` | combo_src.csv | 콤보 원천이 다른 DataWindow 이름임. SP, 쿼리 키 기준 열과 맞지 않음 |

### 3.3 srd release 5: d_dw2xls_object_sort.srd

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| d_dw2xls_object_sort.srd:1 | `` release 5; `` | files.csv | 판 열 없음 |
| d_dw2xls_object_sort.srd:2 | `` datawindow(processing=0  ) `` | 없음 | 판 5 는 머리 속성이 1개뿐임. 10.5, 8 과 같은 파서 규칙으로 읽히는지 확인 필요 |
| d_dw2xls_object_sort.srd:6 | `` table(column=(type=long updatewhereclause=yes name=index dbname="index" ) `` | grid_columns_asis.csv | retrieve 없는 외부 데이터 DataWindow. 원천 구분 열 없음 |

### 3.4 srw 상속 창: w_cm_master_070.srw (조상 w_common_r12)

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| w_cm_master_070.srw:2 | `` global type w_cm_master_070 from w_common_r12 `` | members.csv | 전체 목록(top)에만 base_list 있음. 화면별 members.csv 에 조상 열 없음 |
| w_cm_master_070.srw:90 | `` type p_retrieve from w_common_r12`p_retrieve within w_cm_master_070 `` | controls.csv | 조상에서 물려받은 컨트롤 표시 열 없음. 조상 파일(w_common_r12.srw)까지 따라가야 버튼 동작이 나옴 |
| w_cm_master_070.srw:133 | `` string dataobject = "dw_cm_master_070" `` | props.csv | prop=dataobject 로 담을 수 있음. 창과 srd 를 잇는 종류는 없음 |
| w_cm_master_070.srw:136 | `` event dw_t1::ue_retrieve;call super::ue_retrieve; `` | events.csv | target, event, handler, op 열이 C# 이벤트 연결(+=) 기준. 조상 스크립트 먼저 실행(call super) 순서를 담을 열 없음 |
| w_cm_master_070.srw:165 | `` select max(dep_over_time) into :ls_max_time `` | endpoints.csv | 임베디드 SQL 과 호스트 변수(:ls_max_time). kind, candidate, key 가 SP, FoxQuery 키 기준 |
| w_common_r12.srw:157 | `` event ue_retrieve;call super::ue_retrieve;if   m_menu.m_p.m_retrieve.enabled = false   then `` | events.csv | 조상 창의 ue_retrieve 가 메뉴 활성 상태로 조회를 막음. 자식 화면 Fact Pack 에 조상 동작이 들어오지 않음 |

### 3.5 sru 사용자 객체: uo_calendar.sru

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| uo_calendar.sru:2 | `` global type uo_calendar from datawindow `` | members.csv | 화면별 조상 열 없음 |
| uo_calendar.sru:18 | `` event ue_keydown pbm_dwnkey `` | events.csv | 사용자 이벤트와 시스템 메시지(pbm_dwnkey) 연결을 담을 열 없음 |
| uo_calendar.sru:36 | `` lds_1.DataObject = "dw_calendar_db" `` | props.csv | 실행 중 DataStore 에 srd 를 붙임. 창과 srd 를 잇는 종류 없음 |

### 3.6 srf 전역 함수: f_get_close_ymd.srf

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| f_get_close_ymd.srf:5 | `` global function string f_get_close_ymd (string as_company_code, string as_ymd, string as_dept_code, string as_flag) `` | members.csv | 화면 소속이 없는 전역 함수. screen_id 를 채울 수 없음 |
| f_get_close_ymd.srf:16 | `` SELECT sale_flag  INTO :ls_rtn FROM CM_T_M_CLOSE_YMD `` | endpoints.csv | 임베디드 SQL. 3.4 와 같은 차이 |

### 3.7 srm 메뉴: m_favmenu.srm

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| m_favmenu.srm:51 | `` event clicked;choose case   this.tag `` | 없음 | 메뉴 항목 tag 값으로 동작을 가름. NSCM 메뉴는 DB 메타(TB_FX_MenuItemInfo)라 메뉴 소스 종류 없음 |
| m_favmenu.srm:56 | `` Gw_mainwindow.getactivesheet().triggerevent ('ue_add_fav') `` | calls.csv | 문자열 이벤트 이름으로 활성 창 이벤트 호출. 호출 대상 창이 실행 때 정해짐 |

### 3.8 srs 구조체: attachedfile.srs

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| attachedfile.srs:1 | `` global type attachedfile from structure `` | members.csv | 필드 목록은 kind=필드로 담을 수 있음. 구조체 종류 표시 없음 |

### 3.9 srp 데이터 파이프라인: p_cnv_hr_m_member.srp

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| p_cnv_hr_m_member.srp:1 | `` PIPELINE(source_connect=세우,destination_connect=세우,type=refresh,commit=100,errors=100,keyname="HR_M_MEMBER") `` | 없음 | 원천, 대상 연결과 이관 방식(refresh)을 담는 종류 없음 |
| p_cnv_hr_m_member.srp:155 | `` DESTINATION(name="HR_M_MEMBER",COLUMN(type=varchar,name="COMPANY_CODE" `` | 없음 | 원천 TM_M_MEMBER → 대상 HR_M_MEMBER 열 대응을 담는 종류 없음 |

### 3.10 srj 프로젝트: p_partnererp_exe.srj

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| p_partnererp_exe.srj:1 | `` EXE:d:\marisoft\samwonerp\partnererp.exe `` | semantic_projects.csv | csproj 기준 열. 실행 파일 묶음 단위 열 없음 |
| p_partnererp_exe.srj:11 | `` PBD:D:\MariSoft\samwonERP\partnererp.pbl,,1 `` | files.csv | project 열에 .pbl 이름을 넣을 수 있으나 파일별 소속 .pbl 이 내보낸 소스에 없음(소스 폴더 1단) |

### 3.11 sra 응용 프로그램: partnererp.sra

| 위치 | 원문 | 담길 곳 | 차이 |
|---|---|---|---|
| partnererp.sra:4 | `` global uo_procedure sqlca `` | 없음 | 기본 트랜잭션 객체를 사용자 객체(uo_procedure)로 바꿈. 임베디드 SQL 과 DataWindow 저장이 이 객체를 거침. DB 연결 계층 종류 없음 |
| partnererp.sra:238 | `` UPDATE CM_M_USERS_CON_INFO `` | endpoints.csv | 응용 객체 안 임베디드 SQL(MSSQL getdate() 포함, 239줄). 화면 소속 없음 |
| partnererp.sra:11 | `` global variables `` | members.csv | 전역 변수(Gs_Version 등)를 담을 화면 소속 없음 |

## 4. 같은 사실이 있는 파일 수(정규식 1회)

| 사실 | 형식 | 파일 수 |
|---|---|---|
| DataWindow 저장 대상 `update="` | srd | 667 |
| DataWindow 속성 조건식 `~t` | srd | 570 |
| ue_ 로 시작하는 이벤트 스크립트 | srw | 732 |
| ue_ 로 시작하는 이벤트 스크립트 | sru | 35 |
| 임베디드 SQL(SELECT INTO, UPDATE SET, INSERT INTO, DELETE FROM, DECLARE, EXECUTE) | srw | 402 |
| 임베디드 SQL | srf | 64 |
| 임베디드 SQL | sru | 2 |
| 임베디드 SQL | sra | 1 |
| window 를 바로 상속한 창 | srw | 70 |
| 다른 창을 상속한 창 | srw | 871 |

- 상속 상위 5개: w_common_r12 228, w_common_r22 74, window 70, w_common_popup_e03 53, w_popup_e01 48
- sra 임베디드 SQL 1건은 줄을 나눠 씀(UPDATE 238줄, SET 239줄). 줄 단위 검색으로는 0건이라 파서는 문장 단위로 읽어야 함

## 5. 계약 보완 후보(P7 파서 입력)

| 후보 | 근거 위치 |
|---|---|
| DataWindow 객체 종류 신설(판, 테이블 열 dbname, key, update, retrieve SQL, arguments, 저장 대상, updatewhere) | 3.1, 3.2, 3.3 |
| DataWindow 속성 식, 계산 열 식 종류 신설 | dw_cm_check_list_010.srd:136, dw_hr_master_050.srd:58 |
| 화면별 members.csv, controls.csv 에 조상 열 추가와 조상 스크립트 펼침 | 3.4, 3.5 |
| events.csv 에 사용자 이벤트 메시지(pbm_*)와 call super 순서 열 추가 | uo_calendar.sru:18, w_cm_master_070.srw:136 |
| 임베디드 SQL 을 endpoints.csv kind 값으로 추가(호스트 변수 목록 포함) | w_cm_master_070.srw:165, f_get_close_ymd.srf:16 |
| 창과 srd 연결 종류 신설(dataobject 정적 지정, 실행 중 지정) | w_cm_master_070.srw:133, uo_calendar.sru:36 |
| 메뉴 소스, 파이프라인, 빌드 설정 종류는 범위 결정 필요 | 3.7, 3.9, 3.10 |
