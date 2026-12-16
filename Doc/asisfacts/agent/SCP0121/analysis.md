# SCP0121 Plan Group Master AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0121 |
| 도메인 | SCP |
| 메인 폼 | SCP0121_PlanGroupMaster |
| 팝업 폼 | SCP0121_PlanGroupInfoPopup (Text "Plan Group Info"), SCP0121_OwnerPopup (Text "Multi Owner Set") |
| 메인 폼 Text | 확인 필요 (props.csv 뒷부분 잘림) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj |
| .sln 등록 | 미등록 (sln_registered=N), current 로 취급함 |
| 호출 엔드포인트 | 7개, 상태 MATCH 7개 |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | Properties\Resources.Designer.cs | 72 |
| current | Properties\Settings.Designer.cs | 31 |
| current | SCP0121_OwnerPopup.cs | 552 |
| current | SCP0121_OwnerPopup.Designer.cs | 431 |
| current | SCP0121_PlanGroupInfoPopup.cs | 436 |
| current | SCP0121_PlanGroupInfoPopup.Designer.cs | 342 |
| current | SCP0121_PlanGroupMaster.cs | 971 |
| current | SCP0121_PlanGroupMaster.Designer.cs | 665 |
| shared | Fact Pack 표에 없음 | - |
| legacy | Fact Pack 표에 없음 | - |

경로 앞부분은 `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\` 임.

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 클래스 | 진입점 | 경로 | 호출 줄 | 엔드포인트 | SP |
|---|---|---|---:|---|---|
| SCP0121_PlanGroupMaster | button:FindButton | FindButton > FindData_PlanGroup | 421 | SCP.SCP0121_GET_PLAN_GROUP_LINE | SCP0121_GET_PLAN_GROUP_LINE |
| SCP0121_PlanGroupMaster | button:SaveButton | SaveButton > Save_Data | 791 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE | SCP0121_SAVE_PLAN_GROUP_LINE |
| SCP0121_PlanGroupMaster | button:SaveButton | SaveButton > Save_Data > FindData_PlanGroup | 421 | SCP.SCP0121_GET_PLAN_GROUP_LINE | SCP0121_GET_PLAN_GROUP_LINE |
| SCP0121_PlanGroupMaster | event:this.btnPlanGroupReg.Click | BtnPlanGroupReg_Click > GetSearchInfo | 169 | SCP.SCP0121_GET_SEARCH_INFO | SCP0121_GET_SEARCH_INFO |
| SCP0121_PlanGroupInfoPopup | event:this.Load | Form_Load > FindData | 225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP | SCP0121_GET_PLAN_GROUP_POPUP |
| SCP0121_PlanGroupInfoPopup | button:SaveButton | SaveButton > SaveData | 314 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP | SCP0121_SAVE_PLAN_GROUP_POPUP |
| SCP0121_PlanGroupInfoPopup | button:SaveButton | SaveButton > SaveData > FindData | 225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP | SCP0121_GET_PLAN_GROUP_POPUP |
| SCP0121_PlanGroupInfoPopup | event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData | 314 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP | SCP0121_SAVE_PLAN_GROUP_POPUP |
| SCP0121_PlanGroupInfoPopup | event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData > FindData | 225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP | SCP0121_GET_PLAN_GROUP_POPUP |
| SCP0121_OwnerPopup | event:this.Load | Form_Load > GetOwnerData | 283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | SCP0121_GET_OWNER_DATA_POPUP |
| SCP0121_OwnerPopup | event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 226 | DM.DMF0000_GET_COMMON_SPREAD_TITLE | DMF0000_GET_COMMON_SPREAD_TITLE |
| SCP0121_OwnerPopup | button:FindButton | FindButton > GetOwnerData | 283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | SCP0121_GET_OWNER_DATA_POPUP |
| SCP0121_OwnerPopup | event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > GetOwnerData | 283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | SCP0121_GET_OWNER_DATA_POPUP |

- 저장 후 재조회함. 메인 폼은 Save_Data 뒤 FindData_PlanGroup, Plan Group Info 팝업은 SaveData 뒤 FindData 호출함
- 메인 폼 Form_Load 에서 엔드포인트로 이어지는 경로 없음. 조회조건 목록(cboDivision, clbPlant 등) 데이터 적재 경로 확인 필요

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 위치 | SP | 실테이블 (CRUD) | 임시 테이블, 함수, 하위 SP |
|---|---|---|---|---|---|
| DM.DMF0000_GET_COMMON_SPREAD_TITLE | MATCH | SCP0121_OwnerPopup.GetSpdTitle:226 | DMF0000_GET_COMMON_SPREAD_TITLE | SCM_MST_TITLESET_USER (R), SCM_MST_SHEET_COLUMNS (R) | FN_GET_DIVISION_YN, STRING_SPLIT |
| SCP.SCP0121_GET_OWNER_DATA_POPUP | MATCH | SCP0121_OwnerPopup.GetOwnerData:283 | SCP0121_GET_OWNER_DATA_POPUP | TB_FX_USER (R), SCM_MST_SSO_DEPT_INFO (R), SCM_MST_SSO_USER_INFO (R), TB_FX_USERGROUPAUTHEXTENTION (R) | STRING_SPLIT, UF_FX_STRING_SPLITFORIN, SPLIT (SELECT 대상으로 추출됨, 확인 필요) |
| SCP.SCP0121_GET_PLAN_GROUP_POPUP | MATCH | SCP0121_PlanGroupInfoPopup.FindData:225 | SCP0121_GET_PLAN_GROUP_POPUP | SCP_OPMZ_PLAN_GR_M (R) | 없음 |
| SCP.SCP0121_SAVE_PLAN_GROUP_POPUP | MATCH | SCP0121_PlanGroupInfoPopup.SaveData:314 | SCP0121_SAVE_PLAN_GROUP_POPUP | SCP_OPMZ_PLAN_GR_M (R, C, U), SCP_OPMZ_PLAN_GR_H (C), SCM_SYS_LOG_BATCH (C) | PR_SCM_SYS_LOG_BATCH, SCP0121_SCP_OPMZ_PLAN_GR_M_HIST, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP.SCP0121_GET_SEARCH_INFO | MATCH | SCP0121_PlanGroupMaster.GetSearchInfo:169 | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN (R) | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| SCP.SCP0121_GET_PLAN_GROUP_LINE | MATCH | SCP0121_PlanGroupMaster.FindData_PlanGroup:421 | SCP0121_GET_PLAN_GROUP_LINE | SCP_OPMZ_PLAN_GR_LINE_M, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_SITE (R) | #TEMP_PLAN_GROUP_LINE, STRING_SPLIT, LINE_MASTER, DIVISION_INFO (# 없이 추출됨, 확인 필요) |
| SCP.SCP0121_SAVE_PLAN_GROUP_LINE | MATCH | SCP0121_PlanGroupMaster.Save_Data:791 | SCP0121_SAVE_PLAN_GROUP_LINE | SCP_OPMZ_PLAN_GR_LINE_M (C, U, D), SCM_SYS_LOG_BATCH (C) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 4. 이벤트 배선

| 클래스 | 대상 | 이벤트 | 핸들러 | 위치 | 엔드포인트 경로 |
|---|---|---|---|---|---|
| SCP0121_OwnerPopup | this.usrButtonList1 | UsrButtonList_Click_Detected | usrButtonList1_UsrButtonList_Click_Detected | Designer InitializeComponent:158 | 추출 없음 |
| SCP0121_OwnerPopup | this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | Designer InitializeComponent:210 | GetOwnerData |
| SCP0121_OwnerPopup | this.spdBase | CellDoubleClick | spdBase_CellDoubleClick | Designer InitializeComponent:310 | 추출 없음 |
| SCP0121_OwnerPopup | this.spdUser | RowDragMove | spdUser_RowDragMove | Designer InitializeComponent:329 | 추출 없음 (USER_SELECTABLE_FLAG 읽음, 542줄) |
| SCP0121_OwnerPopup | this.spdUser | CellDoubleClick | spdUser_CellDoubleClick | Designer InitializeComponent:331 | 추출 없음 |
| SCP0121_OwnerPopup | this.spdUser | ButtonClicked | spdUser_ButtonClicked | Designer InitializeComponent:332 | 추출 없음 (SUB_TOTAL_FLAG 읽음, 521줄) |
| SCP0121_OwnerPopup | this.btnRight | Click | btnRight_Click | Designer InitializeComponent:365 | 추출 없음 |
| SCP0121_OwnerPopup | this.btnLeft | Click | btnLeft_Click | Designer InitializeComponent:375 | 추출 없음 |
| SCP0121_OwnerPopup | this | Load | Form_Load | Designer InitializeComponent:389 | GetOwnerData, GetSpdTitle |
| SCP0121_OwnerPopup | this | SizeChanged | TitleSetForm_SizeChanged | Designer InitializeComponent:390 | 추출 없음 |
| SCP0121_PlanGroupInfoPopup | this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | Designer InitializeComponent:179 | SaveData, FindData |
| SCP0121_PlanGroupInfoPopup | this | FormClosing | SCP0121_PlanGroupInfoPopup_FormClosing | Designer InitializeComponent:301 | 추출 없음 |
| SCP0121_PlanGroupInfoPopup | this | Load | Form_Load | .ctor:90 | FindData |
| SCP0121_PlanGroupInfoPopup | this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:164 | 추출 없음 |
| SCP0121_PlanGroupMaster | this | Load | Form_Load | .ctor:104 | 추출 없음 |
| SCP0121_PlanGroupMaster | cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:313 | 추출 없음 |
| SCP0121_PlanGroupMaster | clbOperation | SelectedIndexChanged | ClbOperation_SelectedIndexChanged | InitEvent:314 | 추출 없음 |
| SCP0121_PlanGroupMaster | clbPlant | SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | InitEvent:315 | 추출 없음 |
| SCP0121_PlanGroupMaster | clbBuilding | SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | InitEvent:316 | 추출 없음 |
| SCP0121_PlanGroupMaster | clbPlanGroup | SelectedIndexChanged | ClbPlanGroup_SelectedIndexChanged | InitEvent:317 | 추출 없음 |
| SCP0121_PlanGroupMaster | this.btnPlanGroupReg | Click | BtnPlanGroupReg_Click | InitEvent:318 | GetSearchInfo |
| SCP0121_PlanGroupMaster | this.spdMain | CellClick | spdMain_CellClick | InitEvent:320 | 추출 없음 |
| SCP0121_PlanGroupMaster | this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:321 | 추출 없음 |
| SCP0121_PlanGroupMaster | this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:324 | 추출 없음 (dtPlanGroup NAME → CODE 변환, 958줄) |

- 배선 24건, 고유 핸들러명 20개임. btnButtonList_UsrButtonList_Click_Detected 는 OwnerPopup, PlanGroupInfoPopup 2개 클래스에 있음. Form_Load 는 3개 클래스에 있음
- 조회조건 SelectedIndexChanged 5건이 부르는 갱신 메서드는 RefreshOperationByDivision, RefreshPlantIdByDivision, RefreshBuildingByPlantId, RefreshLine, RefreshPlanGroupByDivision 임 (GetCheckedListValue 호출 줄 184~247). 핸들러별 호출 대응은 확인 필요

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 폼 | 시트 | 메타 생성 호출 | 컬럼 수 | 코드 변경 |
|---|---|---|---:|---|
| SCP0121_PlanGroupMaster | Plan Group Master | SetSheetHeaderColumnSCP@SetSpreadInit:306 | 11 | Designer 566~569 헤더 정렬, NoteIndicatorColor, Parent=ColumnHeaderDefaultEnhanced |
| SCP0121_PlanGroupInfoPopup | PlanGroupInfoPopup | SetSheetHeaderColumn@InitSpread:155 | 8 | Designer 269~272 헤더 정렬, NoteIndicatorColor, Parent=ColumnHeaderDefaultEnhanced |
| SCP0121_OwnerPopup | Owner Base | CreateSheetHeaderColumn@InitSpread:169 (GetSpdTitle 결과 사용) | 확인 필요 | 없음 |
| SCP0121_OwnerPopup | Owner User | CreateSheetHeaderColumn@InitSpread:169 (GetSpdTitle 결과 사용) | 확인 필요 | SetTitleSet 420~425 셀 Text 대입 |

- 시트는 AddSheet 로 코드에서 만들고 컬럼은 SCM_MST_SHEET_COLUMNS 메타로 생성함
- Owner Base, Owner User 컬럼은 DMF0000_GET_COMMON_SPREAD_TITLE 결과로 만듦. SCM_MST_SHEET_COLUMNS 의 SCP0121 행 19건은 Plan Group Master 11건, PlanGroupInfoPopup 8건이라 두 시트 행 없음. 조회 PROGRAM_ID 확인 필요
- SetTitleSet 420~425 는 컬럼 정의 변경 없이 셀 값만 넣음 (UserID, UserName, DEPT_NAME_KO, SORT_ORDER_NO, USER_SELECTABLE_FLAG, USER_NAME_EN)

### 5-1. division별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Plan Group Master | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 |
| PlanGroupInfoPopup | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 |

- 14개 division 컬럼 수 같음. 선택 컬럼 0개
- 코드의 division 분기 0건. 판단불가 분기 0건

## 6. 확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 메인 폼 Form_Load 의 조회조건 데이터 적재 SP | flow.csv 에 메인 Form_Load 경로 없음 |
| 2 | BtnPlanGroupReg_Click 이 GetSearchInfo 뒤 PlanGroupInfoPopup 을 여는지 | flow.csv 는 GetSearchInfo 까지만 있음 |
| 3 | OwnerPopup 을 여는 위치 | PlanGroupInfoPopup.SpdMain_CellDoubleClick (InitEvent:164) 후보, 호출 줄 미추출 |
| 4 | 메인 SpdMain_CellDoubleClick, spdMain_CellClick 동작 | 엔드포인트 경로 없음 |
| 5 | 4-2 의 SaveData@SaveButton:195 가 PersonalSettingPopup.SaveData 로 매칭된 건 | PlanGroupInfoPopup 자체 SaveData (314줄) 와 이름 같음. 파서 오매칭 여부 확인 필요 |
| 6 | spdUser_ButtonClicked 의 SUB_TOTAL_FLAG, spdUser_RowDragMove 의 USER_SELECTABLE_FLAG 컬럼이 Owner User 시트에 있는지 | 핸들러명 TitleSetForm_SizeChanged 등 다른 폼 코드 복사 흔적 |
| 7 | Owner Base, Owner User 시트 컬럼 정의 | SCP0121 메타 행 없음 |
| 8 | usrButtonList1 (하단 오른쪽) 버튼 구성과 usrButtonList1_UsrButtonList_Click_Detected 동작 | 엔드포인트 경로 없음 |
| 9 | InitControls 146줄 NowGroupID 사용 목적 | meta_reads.csv |
| 10 | GET_PLAN_GROUP_LINE 참조 LINE_MASTER, DIVISION_INFO 가 임시 테이블인지 | # 없이 추출됨 |
| 11 | GET_OWNER_DATA_POPUP 참조 SPLIT | 함수 별칭 추출 여부 |
| 12 | 메인 폼 레이블 Division, Operation 원문, btnPlanGroupReg 외 props 뒷부분 | props.csv 1,397자 잘림 |
