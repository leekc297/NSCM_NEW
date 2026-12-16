=== FILE: business_analysis.md ===
# SCP0124 Plan Group Dashboard 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0124 |
| 폼 클래스 | SCP0124_PlanGroupDashboard |
| 도메인 | SCP |
| 업무 목적 | Plan Group 단위 진행 상태 조회 화면임. 업무 정의 원문 없음, 확인 필요 |
| 범위 | 조회 전용. 저장, 삭제 엔드포인트 0건 |
| 활성 엔드포인트 | 4건 (FoxQuery 2건, biz 2건) |
| 주석 처리 호출 | 0건 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj, .sln 미등록 |

## 2. 사용자 시나리오

| 순번 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls:135 에서 `biz:CommonData.YesOrNo` 호출, UsrComboBox.DataBind 로 CODE, NAME 바인딩 | Y/N 콤보 목록 채움. 대상 컨트롤은 cboCompleted 후보, 확인 필요 |
| 2 | 화면 열기 | CreateSpread:240 AddSheet, SetSpreadInit:264 SetSheetHeaderColumnSCP | spdMain 에 시트 Plan Group Dashboard 생성, 메타 13개 컬럼 헤더 표시 |
| 3 | Division 변경 | ClbDivision_SelectedIndexChanged 실행 | 핸들러 본문 미확인. `SCP.SCP0121_GET_SEARCH_INFO` 호출 여부 확인 필요 |
| 4 | Plan Group 변경 | CboPlanGroup_SelectedIndexChanged 실행 | 핸들러 본문 미확인 |
| 5 | Period, Plant, Plan Group, Completed 입력 후 조회 | FindButton > FindData_Main:321 에서 `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` 호출. SP SCP0124_GET_PLAN_GROUP_DASHBOARD 실행 | FindData_Main:299 ChangeSheet 로 Plan Group Dashboard 시트에 결과 표시 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls:135 → biz:CommonData.YesOrNo → 콤보 바인딩(CODE, NAME)
  CreateSpread:240 AddSheet("Plan Group Dashboard") → InitSpread:253 ChangeActiveSheet
  → SetSpreadInit:264 SetSheetHeaderColumnSCP(siObj, 1, false, "") → 헤더 13개 컬럼

[조회조건 변경]
  cboDivision 변경 → ClbDivision_SelectedIndexChanged → (본문 미확인)
  cboPlanGroup 변경 → CboPlanGroup_SelectedIndexChanged → (본문 미확인)

[조회]
  FindButton → FindData_Main
  → GetCheckedListValue:301, GetCheckedListValue:304 (CODE 값 연결)
  → FindData_Main:299 ChangeSheet("Plan Group Dashboard")
  → FindData_Main:321 SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD
  → SP SCP0124_GET_PLAN_GROUP_DASHBOARD → spdMain 표시

[진입점 미연결]
  GetSearchInfo:187 → SCP.SCP0121_GET_SEARCH_INFO → SP SCP0121_GET_SEARCH_INFO
  필드 dtProcessCdAll:46 → biz:CommonData.CommonDataList [code=LookupCommon]
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| 1 | Period 필수 입력임 | layoutControlItem6 Text "Period*" (Designer.cs:335) | 검증 코드 위치, 메시지 확인 필요 |
| 2 | 체크 목록 선택값을 CODE 기준으로 연결해 SP 에 전달함 | GetCheckedListValue FindData_Main:301, 304 | 대상 컨트롤, 파라미터 순서 확인 필요 |
| 3 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 가 STRING_SPLIT 를 참조함 | endpoints.csv objects REF:STRING_SPLIT | 분리 대상 파라미터 미확인 |
| 4 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 가 FN_CHAR_TO_DATE 를 참조함 | endpoints.csv objects REF:FN_CHAR_TO_DATE | 적용 컬럼 미확인 |
| 5 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 가 SCM_SYS_CALENDAR_M 을 읽음 | endpoints.csv objects | 날짜, 버킷 규칙 미확인 |
| 6 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 가 #OPMZ_LAST_ACTV_CD 에 넣은 뒤 다시 읽음 | INSERT:#OPMZ_LAST_ACTV_CD, SELECT:#OPMZ_LAST_ACTV_CD | 적재 조건 미확인 |
| 7 | SP SCP0121_GET_SEARCH_INFO 가 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO 에 넣은 뒤 다시 읽음 | endpoints.csv objects | 분기 조건 미확인 |
| 8 | 실 테이블 쓰기 없음 | 두 SP 의 INSERT 대상이 임시 테이블뿐임 | 확인함 |
| 9 | SP 분기 조건 | Fact Pack 에 SP 본문 없음 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | 필드 dtProcessCdAll:46 (진입점 미연결) | UP_FX_GetCommonDataList (코드분기, DB 보강) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `biz:CommonData.YesOrNo` | Form_Load > InitControls:135 | 없음 | 없음 (DB 보강 없음) | 없음 |
| `SCP.SCP0121_GET_SEARCH_INFO` | GetSearchInfo:187 (진입점 미연결) | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 임시 테이블만: #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` | FindButton > FindData_Main:321 | SCP0124_GET_PLAN_GROUP_DASHBOARD | SCP_OPMZ_PLAN_GR_ACTV_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, OPMZ_ACTIVITY, SCM_SYS_CALENDAR_M, SCP_OPMZ_PLAN_GR_LINE_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 임시 테이블만: #OPMZ_LAST_ACTV_CD |

엔드포인트 이름은 화면설계서 §5 액션 명세, 단위테스트 근거 열과 같은 이름을 씀.

## 6. division·권한별 변형

| 구분 | 사실 |
|---|---|
| Grid division 차이 | 대상 division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 13개로 같음 |
| 코드 division 분기 | division 비교 분기 0건, 판단불가 분기 0건 |
| Division 조회조건 | cboDivision 변경 시 ClbDivision_SelectedIndexChanged 실행. RefreshPlantIdByDivision:216, RefreshPlanGroupByDivision:225 메서드가 있음. 핸들러와 연결 여부 미확인 |
| 메뉴 권한 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 코드 기능 | 조회(R) 1건. 생성, 수정, 삭제 호출 0건 |

## 7. 외부 인터페이스

Fact Pack 에 외부 인터페이스 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | GetSearchInfo:187 호출 진입점 | ClbDivision_SelectedIndexChanged, RefreshPlantIdByDivision, RefreshPlanGroupByDivision 본문 |
| 2 | dtProcessCdAll:46 사용처, LookupCommon 코드값 | 필드 참조 검색 |
| 3 | ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged 처리 내용 | 핸들러 본문 |
| 4 | InitControls:135 YesOrNo 바인딩 대상 컨트롤 | InitControls 본문 |
| 5 | SCP0124_GET_PLAN_GROUP_DASHBOARD 파라미터 목록, 순서 | FindData_Main 299~321줄, SP 선언부 |
| 6 | Period 필수 검증 메시지 | FindData_Main 본문 |
| 7 | 두 SP 분기 조건, 날짜 규칙 | SP 본문 |
| 8 | Division 조회조건 데이터 출처 | InitControls 본문 |
| 9 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |

=== FILE: screen_design.md ===
# SCP0124 Plan Group Dashboard 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0124 |
| 화면명 | Plan Group Dashboard |
| 폼 Text | "SCP0124_PlanGroupDashboard" (Designer.cs:411) |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 화면 유형 | 조회 전용 |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 0건. Dock 속성과 controls.csv parent 체인으로 그림.

```
this (SCP0124_PlanGroupDashboard)
├─ usrConditionPanel1  [Dock Top, 1093x43, HidePanel]        상단 7.5% (43/574)
│   └─ usrLayoutControl2  [Dock Fill, 1093x43]
│       ├─ Division            189x28 → cboDivision   141x20
│       ├─ layoutControlItem6  280x28 → dCalendar     230x22  "Period*"
│       ├─ layoutControlItem3  200x28 → clbPlant      164x21  "Plant"
│       ├─ layoutControlItem9  200x28 → cboPlanGroup  132x20  "Plan Group"
│       ├─ layoutControlItem2   94x28 → cboCompleted   26x20  "Completed"
│       └─ emptySpaceItem1     110x49
└─ spdMain  [Dock Fill, 1093x531]                             하단 92.5% (531/574)
    └─ spdMain_Sheet1 → 시트 "Plan Group Dashboard"

parent 미추출: usrLayoutControl1 [Dock Fill, 657x184], layoutControlGroup1 657x184
```

| 영역 | 내용 |
|---|---|
| 조회조건 | usrConditionPanel1 안 5개 항목. 좌우 순서는 Location 미추출, 확인 필요 |
| 버튼 | 프레임워크 FindButton (조회) |
| 그리드 | spdMain, 시트 1개 |
| 팝업 | 없음 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당없음 | 없음 | 확인 필요 (parent 미추출) |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 없음 | 해당없음 | 없음 | 조회조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 배치 |
| cboDivision | UsrCombo | 미추출 (항목 이름 Division) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 | 필수 (라벨 *) | 없음 | InputDate 2개 기간 입력 |
| clbPlant | UsrCheckedList2 | "Plant" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboPlanGroup | UsrComboBox | "Plan Group" | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboCompleted | UsrComboBox | "Completed" | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| spdMain | FpSpread | 없음 | 시트 1개 | 해당없음 | 없음 | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 코드에서 "Plan Group Dashboard" 로 생성 | 해당없음 | 없음 | FlexGrid 데이터 영역 |

## 4. 그리드 명세

### Plan Group Dashboard

| 항목 | 값 |
|---|---|
| 구성 방식 | META(프레임워크) + 코드 표시 변경 |
| 메타 | SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0124, 13행 |
| 헤더 생성 | SetSpreadInit:264 SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| 헤더 행 수 | 1 |
| 전체 체크 | 없음 (chkAll=false) |
| 코드 하드코딩 컬럼 | 0건 |

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| COMPLETED_YN | Completed | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| DIVISION_ID | Div. | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| FP_TARGET_YN | FP Target Y/N | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Update time | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATED_BY | Update User | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_ACTV_CD | Actv CD | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_ACTV_NAME | Progress Status | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group ID | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_ID | Plan ID | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PRS_CD | Process CD | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OWNER | Owner | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PLAN_START_YYYYMMDD | Plan Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- 컬럼 순서는 grid_effective.csv 정렬 순서임. 표시 순서, COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, CELL_CONTROL_OBJECT_TYPE_CODE 값은 dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요
- 저장 엔드포인트 0건. 편집 가능 여부는 메타 값 확인 필요

| 줄 | 헤더 스타일 속성 | 값 |
|---:|---|---|
| 376 | HorizontalAlignment | CellHorizontalAlignment.General |
| 377 | NoteIndicatorColor | Color.Red |
| 378 | Parent | "ColumnHeaderDefaultEnhanced" |
| 379 | VerticalAlignment | CellVerticalAlignment.General |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls:135 콤보 바인딩, CreateSpread:240 시트 생성, SetSpreadInit:264 헤더 생성 | `biz:CommonData.YesOrNo` | 콤보 CODE, NAME 채움. 대상 cboCompleted 후보, 확인 필요 |
| cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 본문 미확인 | `SCP.SCP0121_GET_SEARCH_INFO` 후보, 확인 필요 | 확인 필요 |
| cboPlanGroup SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | 본문 미확인 | 확인 필요 | 확인 필요 |
| 조회 (FindButton) | FindData_Main | GetCheckedListValue:301, 304 로 CODE 연결, ChangeSheet:299 | `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` | spdMain 시트 Plan Group Dashboard 에 결과 표시 |
| 진입점 미연결 | GetSearchInfo:187 | 호출 경로 미확인 | `SCP.SCP0121_GET_SEARCH_INFO` | 확인 필요 |
| 진입점 미연결 | 필드 dtProcessCdAll:46 | 사용처 미확인 | `biz:CommonData.CommonDataList` [code=LookupCommon] | 확인 필요 |

## 6. 검증·메시지

| 대상 | 검증 | 메시지 |
|---|---|---|
| dCalendar | 라벨 "Period*" 로 필수 표시 | 원문 미추출, 확인 필요 |
| 기타 조회조건 | 미추출 | 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_ProgramInfo | SCP0124 1행 |
| TB_FX_MenuItemInfo | SCP0124 1행 |
| TB_FX_GroupMenuAuth | SCP0124 3행. C/R/U/D 값 확인 필요 |
| 코드 기능 | R 1건 (FindData_Main). C, U, D 0건 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread spdMain, SetSheetHeaderColumnSCP 메타 헤더 | Wijmo FlexGrid, SCM_MST_SHEET_COLUMNS 메타 컬럼 13행 |
| 헤더 스타일 | Designer.cs:376~379 4건 | FlexGrid 공용 헤더 스타일 |
| 기간 입력 | UsrDateRangePicker3 | InputDate 2개 |
| 체크 목록 | UsrCheckedList2, GetCheckedListValue CODE 연결 | Wijmo MultiSelect, 선택 CODE 목록 전달 |
| SP | MSSQL SP 2건 | Oracle PKG 프로시저 변환 |
| STRING_SPLIT | SCP0124_GET_PLAN_GROUP_DASHBOARD 참조 | MSSQL 키워드 금지 대상. Oracle 분리 구문으로 바꿈 |
| 임시 테이블 | #OPMZ_LAST_ACTV_CD, #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | GTT 또는 WITH 절로 바꿈 |
| FN_CHAR_TO_DATE | MSSQL 함수 | Oracle 대응 함수 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | 조회조건 좌우 순서, Division 라벨, 초기값 |
| 3 | ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged 처리 |
| 4 | GetSearchInfo:187, dtProcessCdAll:46 진입점 |
| 5 | 그리드 컬럼 타입, 폭, 정렬, 편집 여부 |
| 6 | usrLayoutControl1 parent, 사용 여부 |
| 7 | AddSheet 인자 1, 1, 30 의미 |

=== FILE: unit_test.md ===
# SCP0124 Plan Group Dashboard 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0124-001 | 초기화 | SCP0124 메뉴 권한 있음 | 화면 연다 | 없음 | cboCompleted 후보 콤보에 Y/N 목록 표시됨. 대상 컨트롤 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0124-002 | 초기화 | TC-001 완료 | spdMain 시트 확인 | 없음 | 시트 1개 Plan Group Dashboard 생성, 헤더 1행 | Plan Group Dashboard, Form_Load |
| TC-SCP0124-003 | 그리드 | TC-002 완료 | spdMain 헤더 13개 확인 | 없음 | Completed, Div., FP Target Y/N, Update time, Update User, Actv CD, Progress Status, Plan Group ID, Plan Group, Plan ID, Process CD, Owner, Plan Date 표시됨 | Plan Group Dashboard |
| TC-SCP0124-004 | 그리드 | TC-002 완료 | spdMain 헤더 스타일 확인 | 없음 | NoteIndicatorColor Red, 정렬 General 적용됨 | Plan Group Dashboard (Designer.cs:376~379) |
| TC-SCP0124-005 | division | division 14개 사용자 계정 준비 | division 별로 화면 열고 spdMain 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 13개 같음 | Plan Group Dashboard |
| TC-SCP0124-006 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | Division 값 1건 | ClbDivision_SelectedIndexChanged 실행됨. clbPlant, cboPlanGroup 목록 변경 여부는 핸들러 본문 확인 후 확정 | ClbDivision_SelectedIndexChanged |
| TC-SCP0124-007 | 이벤트 | cboPlanGroup 목록 있음 | cboPlanGroup 값 변경 | Plan Group 값 1건 | CboPlanGroup_SelectedIndexChanged 실행됨. 처리 결과는 핸들러 본문 확인 후 확정 | CboPlanGroup_SelectedIndexChanged |
| TC-SCP0124-008 | 조회 | GetSearchInfo:187 진입점 확인 완료 | 진입점 동작 실행 | Division 값 1건 | SP SCP0121_GET_SEARCH_INFO 결과 반환. 반영 컨트롤 확인 필요 | `SCP.SCP0121_GET_SEARCH_INFO`, SCP0121_GET_SEARCH_INFO |
| TC-SCP0124-009 | 조회 | dtProcessCdAll:46 사용처 확인 완료 | 사용처 동작 실행 | LookupCommon 코드 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL 목록 반환 | `biz:CommonData.CommonDataList` |
| TC-SCP0124-010 | 조회 | 데이터 있는 기간 준비 | dCalendar, clbPlant, cboPlanGroup, cboCompleted 입력 후 조회 | Period 기간, Plant 1건 이상 | spdMain 시트 Plan Group Dashboard 에 결과 행 표시됨 | FindData_Main, `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD`, SCP0124_GET_PLAN_GROUP_DASHBOARD, Plan Group Dashboard |
| TC-SCP0124-011 | 조회 | TC-001 완료 | clbPlant 2건 이상 체크 후 조회 | Plant 2건 | 체크 값 CODE 연결 문자열이 SP 파라미터로 전달됨. 파라미터 이름 확인 필요 | FindData_Main, `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` |
| TC-SCP0124-012 | 조회 | TC-001 완료 | dCalendar 비우고 조회 | Period 없음 | 조회 막힘. 메시지 원문 확인 필요 | FindData_Main, `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` |
| TC-SCP0124-013 | 조회 | 데이터 없는 기간 준비 | dCalendar 입력 후 조회 | 데이터 없는 Period | spdMain 0행 표시, 오류 없음 | `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD`, Plan Group Dashboard |
| TC-SCP0124-014 | 조회 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 오류 응답 상태 준비 | 조회 | Period 기간 | 오류 메시지 표시. 메시지 원문 확인 필요 | `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD`, SCP0124_GET_PLAN_GROUP_DASHBOARD |
| TC-SCP0124-015 | 권한 | TB_FX_GroupMenuAuth 3행 그룹 계정 준비 | 그룹별로 화면 열기 | 그룹 3개 | 조회 버튼 사용 가능, 저장, 삭제 버튼 없음. 그룹별 값 확인 필요 | FindData_Main |

TC 구성: 이벤트 핸들러 3개(Form_Load, ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged), 엔드포인트 4개, 시트 1개(Plan Group Dashboard)를 근거 열에 1건 이상씩 넣음. 주석 처리 호출 0건이라 해당 TC 없음.

---

Fact Pack 근거로 업무분석서, 화면설계서, 단위테스트 3개 문서를 썼습니다. 핸들러 2개(ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged)의 본문, 두 SP 의 본문과 파라미터, 권한 3행의 값은 Fact Pack 에 없습니다. 문서에는 '확인 필요'로 적었습니다.

진입점이 연결되지 않은 엔드포인트가 2개 있습니다. `SCP.SCP0121_GET_SEARCH_INFO`, `biz:CommonData.CommonDataList` 입니다. 엔드포인트마다 테스트를 1건 이상 두라는 조건이 있어 TC-008, TC-009 를 만들었습니다. 사전조건은 "진입점 확인 완료"로 두었습니다.

문서는 응답 본문으로만 출력했습니다. 파일 저장과 문장 규칙 검사(`tools/Docs/doc_style.py`)는 실행하지 않았습니다.
