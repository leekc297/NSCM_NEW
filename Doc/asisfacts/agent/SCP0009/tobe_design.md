# SCP0009 TO-BE 설계 기초

## 1. 조회조건

| 순번 | 조건 | AS-IS 컨트롤 | 필수 | 값 출처 |
|---:|---|---|---|---|
| 1 | Division* | cboDivision | Y | 확인 필요. 변경 시 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` 호출 |
| 2 | Operation Group* | cboBizType | Y | 확인 필요 |
| 3 | Plan-date* | cboPlanDate | Y | 확인 필요. 변경 시 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출 |
| 4 | Plan-type* | cboPlanType | Y | 확인 필요 |
| 5 | Seq* | cboPlanSeq | Y | 확인 필요 |
| 6 | Bucket | cboBucketType | N | `DM.DM0003_GET_BUCKET_TYPE_CODE` (DAILY, WEEKLY, MONTHLY) |
| 7 | 기간 | dCalendar, btnWLast, btnW26, btnW52 | 확인 필요 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| 8 | Project | txtProject, btnProject | N | 팝업 동작 확인 필요 |
| 9 | Model | txtItem_Id, btnItem_Id | N | 팝업 동작 확인 필요 |
| 10 | Electrode | clbElecType | N | 확인 필요 |
| 11 | Team | clbTeam | 확인 필요 | 변경 시 CommonDataList EndCustomerByDivision40, SiteByEndCustomer40 호출 |
| 12 | Customer | clbCustomer | 확인 필요 | EndCustomerByDivision40 결과로 채움. 확인 필요 |
| 13 | From Site, To Site | clbFromSite, clbToSite | 확인 필요 | SiteByEndCustomer40 결과로 채움. 확인 필요 |
| 14 | ALL, Sum | chkAll, chkSum | N | 화면 표시 옵션 |

라벨 11~13 은 props.csv 잘림 구간이라 원문 확인 필요. 컨트롤명 기준으로 적음.

## 2. 액션별 호출 API 후보

API 경로는 명칭 후보이며 BE 규약 확정 뒤 정함.

| 액션 | AS-IS 핸들러 | 호출 순서 | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load | LookupCommon 2회 → DM0003 → SCM0001_GET_SCP_DAILY_PLAN_PERIOD → SCM0001_GET_SCP_DAY_PERIOD → 3SPAN | 공통 콤보 API, 기간 조회 API, 캘린더 타이틀 API |
| 조회 | FindButton > FindData_Main | 3SPAN → GET_SHIPMENT_PLAN_FG 또는 TITLE_PARAL | 메인 조회 API 1개 (분기는 BE 처리) |
| 저장 | SaveButton > SaveData_Main | SCP0013_GET_PLAN_TYPE_SAVE_YN → SaveShipmentPlanFGWeekly → PR_SCM_SYS_LOG_BATCH → 재조회 | 저장 가능 확인 API, 주간 저장 API |
| Fix | BtnFix_Click | SCP0013_GET_PLAN_TYPE_SAVE_YN → SaveShipmentPlanFGFix → PR_SCM_SYS_LOG_BATCH → 재조회 | Fix 저장 API (p_active_flag 로 Fix, Unfix 구분 여부 확인 필요) |
| Unfix | BtnUnfix_Click | Fix 와 같은 순서 | Fix 저장 API 공용 후보 |
| New | BtnNew_Click | SCP0013_GET_PLAN_TYPE_SAVE_YN → FindData_Main | 저장 가능 확인 API, 메인 조회 API |
| 셀 더블클릭 | SpdMain_CellDoubleClick | GET_SHIPMENT_PLAN_FG_PEGGING, GET_SHIPMENT_PLAN_FG_PROBLEM | Pegging 조회 API, Problem 조회 API |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 3SPAN, SetSpreadColumn | 캘린더 타이틀 API, FE 컬럼 표시 전환 |
| Sum 체크 | chkSum_CheckedChanged | SetSpreadColumn | FE 처리, API 없음 |
| Measure, Column 버튼 | btnMeasure_Click, BtnColumn_Click | 3SPAN | 캘린더 타이틀 API. 팝업 내용 확인 필요 |
| W, W26, W52 | BtnWLast_Click, BtnW26_Click, BtnW52_Click | SCM0001_GET_SCP_DAY_PERIOD | 기간 조회 API |
| Division 변경 | CboDivision_SelectedIndexChanged | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 기간 조회 API |
| Plan-date 변경 | CboPlanDate_SelectedIndexChanged | SCM0001_GET_SCP_DAY_PERIOD | 기간 조회 API |
| Team 변경 | clbTeam_SelectedIndexChanged | EndCustomerByDivision40, SiteByEndCustomer40 | 공통 콤보 API |
| Operation Group, Plan-type, Seq 변경 | CboBizType_SelectedIndexChanged, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged | 엔드포인트 없음 | 내부 동작 확인 필요 |
| 셀 클릭, 스크롤, 키 입력 | SpdMain_CellClick, SpdMain_TopChange, SpdMain_KeyUp | 엔드포인트 없음 | 내부 동작 확인 필요 |

## 3. Division별 Grid 변형 요약

| 시트 | 40 | 81 계열, 82 | EE 계열 | 변형 컬럼 |
|---|---:|---:|---:|---|
| Shipment Request | 27 | 17 | 20 | EE 3개(ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID), 40 전용 10개(EXTRA_SPEC, product_group, cell_model, cell_pack_count, application, min_capacity, soldto_customer, model_spec, model_version, spec_version) |
| Pegging Info | 19 | 19 | 22 | EE 3개 |
| Plan Problem | 12 | 12 | 12 | 없음 |

메타(SCM_MST_SHEET_COLUMNS)는 14개 division 이 같은 값임. 차이는 코드 분기에서만 생김. TO-BE 에서 메타 DIVISION_ID 행으로 옮길지, FE 분기로 둘지 결정 필요.

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 내용 확인 필요 |
| R | FindButton > FindData_Main |
| C, U | SaveButton > SaveData_Main, BtnFix_Click, BtnUnfix_Click, BtnNew_Click |
| D | 화면 삭제 버튼 없음. SP 내부 DELETE:A 는 WEEKLY, FIX_DATASET 에 있음 |
| 저장 가능 판정 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 을 저장, Fix, Unfix, New 전에 호출 |
| 편집 가능 판정 | GetIsEditable 이 is_editable, PLAN_STATUS, confirm_yn 을 읽음. 출처 확인 필요 |
| Fix 버튼 활성 | Set_FixButtonEnabled 가 CODE 값을 읽음. 기준 코드 확인 필요 |
| 사용자 그룹 | RefreshTeam, InitControls, clbTeam_SelectedIndexChanged 가 NowGroupID 를 읽음 |
| 기타 | EditButton:1278 에서 GetSheetInfo 호출. 편집 버튼 권한 연결 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 | 상태 |
|---:|---|---|
| 1 | FindData_Main 의 GET_SHIPMENT_PLAN_FG 2회, TITLE_PARAL 1회 분기 조건 | 확인 필요 |
| 2 | splitContainer1, splitContainer2 분할 방향과 비율 | 확인 필요 |
| 3 | clbTeam, clbCustomer, clbFromSite, clbToSite, dCalendar, usrCheckBox1 라벨 원문 | 확인 필요 |
| 4 | SCM_MST_SHEET_MEASURE 10행 Measure 목록 | 확인 필요 |
| 5 | 셀 더블클릭 시 Pegging, Problem 조회 키 | 확인 필요 |
| 6 | Fix, Unfix 구분 파라미터 | 확인 필요 |
| 7 | SaveData_Main 의 dr, dRow 두 경로 차이(p_trans_mode 유무) | 확인 필요 |
| 8 | 엔드포인트 없는 핸들러 8개 내부 동작 | 확인 필요 |
| 9 | SetSpreadColumn DAILY 에서 W_ 컬럼 최종 표시 | 확인 필요 |
| 10 | grid 단계 SP 실행 결과 매칭 | 미실행 |
