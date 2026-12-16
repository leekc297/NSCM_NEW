=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0121 소스 링크

경로 앞부분 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/` 는 아래 표에서 생략함.

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L226) | GetSpdTitle | 226 | DM.DMF0000_GET_COMMON_SPREAD_TITLE 호출 |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L283) | GetOwnerData | 283 | SCP.SCP0121_GET_OWNER_DATA_POPUP 호출 |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L225) | FindData | 225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP 호출 |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L314) | SaveData | 314 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP 호출 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L169) | GetSearchInfo | 169 | SCP.SCP0121_GET_SEARCH_INFO 호출 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L421) | FindData_PlanGroup | 421 | SCP.SCP0121_GET_PLAN_GROUP_LINE 호출 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L791) | Save_Data | 791 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE 호출 |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L158) | InitializeComponent | 158 | usrButtonList1 += usrButtonList1_UsrButtonList_Click_Detected |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L210) | InitializeComponent | 210 | btnButtonList += btnButtonList_UsrButtonList_Click_Detected |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L310) | InitializeComponent | 310 | spdBase.CellDoubleClick += spdBase_CellDoubleClick |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L329) | InitializeComponent | 329 | spdUser.RowDragMove += spdUser_RowDragMove |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L331) | InitializeComponent | 331 | spdUser.CellDoubleClick += spdUser_CellDoubleClick |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L332) | InitializeComponent | 332 | spdUser.ButtonClicked += spdUser_ButtonClicked |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L365) | InitializeComponent | 365 | btnRight.Click += btnRight_Click |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L375) | InitializeComponent | 375 | btnLeft.Click += btnLeft_Click |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L389) | InitializeComponent | 389 | Load += Form_Load |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L390) | InitializeComponent | 390 | SizeChanged += TitleSetForm_SizeChanged |
| [SCP0121_PlanGroupInfoPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.Designer.cs#L179) | InitializeComponent | 179 | btnButtonList += btnButtonList_UsrButtonList_Click_Detected |
| [SCP0121_PlanGroupInfoPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.Designer.cs#L301) | InitializeComponent | 301 | FormClosing += SCP0121_PlanGroupInfoPopup_FormClosing |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L90) | .ctor | 90 | Load += Form_Load |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L164) | InitEvent | 164 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L104) | .ctor | 104 | Load += Form_Load |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L313) | InitEvent | 313 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L314) | InitEvent | 314 | clbOperation.SelectedIndexChanged += ClbOperation_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L315) | InitEvent | 315 | clbPlant.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L316) | InitEvent | 316 | clbBuilding.SelectedIndexChanged += ClbBuilding_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L317) | InitEvent | 317 | clbPlanGroup.SelectedIndexChanged += ClbPlanGroup_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L318) | InitEvent | 318 | btnPlanGroupReg.Click += BtnPlanGroupReg_Click |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L320) | InitEvent | 320 | spdMain.CellClick += spdMain_CellClick |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L321) | InitEvent | 321 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L324) | InitEvent | 324 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |

## 3. Grid 생성, 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L152) | CreateSpread | 152 | AddSheet Owner Base (spdBase) |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L155) | CreateSpread | 155 | AddSheet Owner User (spdUser) |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L169) | InitSpread | 169 | CreateSheetHeaderColumn(spreadInfo, 1, GetSpdTitle(SheetName)) |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L188) | InitControl | 188~189 | splMain.SplitterDistance 계산식 |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L256) | ResetWidth | 256 | splMain.SplitterDistance = this.Width / 2 - iWidth2 |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L420) | SetTitleSet | 420~425 | 선택 사용자 셀 Text 대입 6건 |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L521) | spdUser_ButtonClicked | 521 | sv.Columns["SUB_TOTAL_FLAG"] |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L542) | spdUser_RowDragMove | 542 | sv.Columns["USER_SELECTABLE_FLAG"] |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L86) | .ctor | 86 | lblDivision.Text = pDiVTxt |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L141) | CreateSpread | 141 | AddSheet PlanGroupInfoPopup (spdMain) |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L155) | InitSpread | 155 | SetSheetHeaderColumn(spdInfo, 1) |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L178) | EditButton | 178 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0121_PlanGroupInfoPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.Designer.cs#L269) | InitializeComponent | 269~272 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L146) | InitControls | 146 | FoxUserInfoContext.Current NowGroupID 읽음 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L184) | RefreshOperationByDivision | 184 | GetCheckedListValue |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L208) | RefreshPlantIdByDivision | 208 | GetCheckedListValue |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L217) | RefreshBuildingByPlantId | 217 | GetCheckedListValue |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L225) | RefreshLine | 225~228 | GetCheckedListValue 4건 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L247) | RefreshPlanGroupByDivision | 247 | GetCheckedListValue |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L279) | CreateSpread | 279 | AddSheet Plan Group Master (spdMain) |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L292) | InitSpread | 292 | ChangeActiveSheet Plan Group Master |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L306) | SetSpreadInit | 306 | SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L334) | SpdMain_ActiveSheetChanged | 334~335 | Plan Group Master 시트 전환 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L373) | EditButton | 373 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L403) | FindData_PlanGroup | 403 | ChangeSheet Plan Group Master |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L958) | SpdMain_ClipboardPasted | 958 | dtPlanGroup NAME 일치 행의 CODE 로 변환 |
| [SCP0121_PlanGroupMaster.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.Designer.cs#L566) | InitializeComponent | 566~569 | 헤더 스타일 ColumnHeaderDefaultEnhanced |

=== FILE: web_components.md ===
# SCP0121 Web 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

### 1-1. SCP0121_PlanGroupMaster (메인)

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem Division, Text 미추출) | Wijmo ComboBox | 단일 선택, SelectedIndexChanged 있음 |
| clbPlant | UsrCheckedList2 | "Plant" | Wijmo MultiSelect | 다중 선택 |
| clbBuilding | UsrCheckedList2 | "Building" | Wijmo MultiSelect | 다중 선택 |
| clbOperation | UsrCheckedList2 | 확인 필요 (props 잘림) | Wijmo MultiSelect | 다중 선택 |
| clbLine | UsrCheckedList2 | "Line" | Wijmo MultiSelect | 다중 선택, SelectedIndexChanged 없음 |
| clbPlanGroup | UsrCheckedList2 | "Plan Group" | Wijmo MultiSelect | 다중 선택 |
| btnPlanGroupReg | UsrButton | " Plan Group Reg." | Button | Plan Group Info 팝업 진입 후보 |
| spdMain | FpSpread | 시트 Plan Group Master | Wijmo FlexGrid | 붙여넣기 시 Plan Group NAME → CODE 변환 |
| usrConditionPanel1 | UsrConditionPanel | HidePanel | 조회조건 영역 | Dock Top |
| imageList1 | ImageList | - | 미사용 여부 확인 필요 | |

### 1-2. SCP0121_PlanGroupInfoPopup ("Plan Group Info")

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| lblDivision | Label | 생성자 인자 pDiVTxt | 읽기 전용 텍스트 | 메인에서 넘긴 Division 표시 |
| btnButtonList | UsrButtonList | 버튼 목록 확인 필요 | 버튼 영역 | 저장 경로 SaveButton > SaveData |
| spdMain | FpSpread | 시트 PlanGroupInfoPopup | Wijmo FlexGrid | 편집 Grid, CellDoubleClick 있음 |
| usrConditionPanel1 | UsrConditionPanel | HidePanel | 상단 영역 | Dock Top |

### 1-3. SCP0121_OwnerPopup ("Multi Owner Set")

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| usrLabel1 | UsrLabel | "User ID(Name) :" | 라벨 | |
| txtSearch | UsrTextBox | - | Wijmo InputText 또는 input | 검색어 |
| btnButtonList | UsrButtonList | 버튼 목록 확인 필요 | 버튼 영역 | GetOwnerData 조회 |
| spdBase | FpSpread | 시트 Owner Base | Wijmo FlexGrid | 후보 사용자 목록 |
| spdUser | FpSpread | 시트 Owner User | Wijmo FlexGrid | 선택 사용자 목록, 행 드래그 이동 있음 |
| btnRight | Button | 확인 필요 | Button | Base → User 이동 후보 |
| btnLeft | Button | 확인 필요 | Button | User → Base 이동 후보 |
| usrButtonList1 | UsrButtonList | 버튼 목록 확인 필요 | 하단 버튼 영역 | Dock Right |
| usrButtonList2 | UsrButtonList | - | 구현 제외 후보 | Visible false |

## 2. 화면 배치

| 폼 | 영역 | AS-IS 값 | 분할 |
|---|---|---|---|
| PlanGroupMaster | usrConditionPanel1 | Dock Top, Size 1093x65 | 상단 조회조건 65px |
| PlanGroupMaster | spdMain | 확인 필요 (props 잘림) | 하단 Grid |
| PlanGroupInfoPopup | usrConditionPanel1 | Dock Top, Size 1350x102 | 상 102 : 하 509 (16.7% : 83.3%) |
| PlanGroupInfoPopup | spdMain | Dock Fill, Size 1350x509 | |
| OwnerPopup | 폼 | InitControl:184 Size 850x400 | |
| OwnerPopup | pnlSearch | Dock Top, 687x35 | 상단 검색 |
| OwnerPopup | pnlBottom | Dock Bottom, 509x28 | 하단 버튼 |
| OwnerPopup | splMain | Dock Fill, Orientation 설정 없음, Designer SplitterDistance 217 / 폭 509 | 좌/우 분할, Designer 기준 좌 42.6% |
| OwnerPopup | splMain 실행 시 | InitControl:188~189 `this.Width / iSplitter - ...`, ResetWidth:256 `this.Width / 2 - iWidth2` | iSplitter 값 확인 필요, ResetWidth 기준 좌우 반분 |
| OwnerPopup | pnlCenter | splMain.Panel2 안 Dock Left, 42px | 좌 Grid 와 우 Grid 사이 이동 버튼 열 |

## 3. 시트별 Grid 컬럼

### 3-1. Plan Group Master

메타 SCM_MST_SHEET_COLUMNS, SetSheetHeaderColumnSCP@SetSpreadInit:306. 14개 division 11개 컬럼 기본 표시, 선택 컬럼 0개.

| No | COLUMN_NAME | 라벨 | 출처 |
|---:|---|---|---|
| 1 | DIVISION_ID | Div. | META |
| 2 | FACTORY_ID | BLD ID | META |
| 3 | FACTORY_NAME | BLD Name | META |
| 4 | LINE_ID | Line ID | META |
| 5 | LINE_NAME | Line Name | META |
| 6 | OPERATION_ID | Operation ID | META |
| 7 | OPMZ_PLAN_GR_ID | Plan Group | META |
| 8 | OPMZ_PLAN_GR_ITEM_ID | Model | META |
| 9 | PLANT_ID | Plant | META |
| 10 | PRE_PLAN_GR_ID | Pre_Plan Group | META |
| 11 | PRE_PLAN_GR_ITEM_ID | Pre_Model | META |

- 순서는 grid_effective.csv 알파벳 순임. 표시 순서는 메타 SORT_ORDER_NO 확인 필요
- 코드 변경: Designer 566~569 헤더 스타일만 있음. 컬럼 추가, 숨김 없음

### 3-2. PlanGroupInfoPopup

메타 SCM_MST_SHEET_COLUMNS, SetSheetHeaderColumn@InitSpread:155. 14개 division 8개 컬럼 기본 표시, 선택 컬럼 0개.

| No | COLUMN_NAME | 라벨 | 출처 |
|---:|---|---|---|
| 1 | CREATED_BY | Create User | META |
| 2 | OPMZ_PLAN_GR_DESC | Desc. | META |
| 3 | OPMZ_PLAN_GR_ID | Plan Group ID | META |
| 4 | OPMZ_PLAN_GR_NAME | Plan Group Name* | META |
| 5 | OPMZ_TGT_DIVS_CD | Type* | META |
| 6 | OWNER | Owner* | META |
| 7 | OWNER_NAME | Owner Name | META |
| 8 | VALID_YN | Valid* | META |

- 라벨 끝 * 4건 (Plan Group Name, Type, Owner, Valid) 원문 그대로임. 필수 입력 검증 위치 확인 필요
- 코드 변경: Designer 269~272 헤더 스타일만 있음

### 3-3. Owner Base, Owner User

- CreateSheetHeaderColumn@InitSpread:169 이 DMF0000_GET_COMMON_SPREAD_TITLE 결과로 컬럼 생성함
- SCP0121 메타 행 없음. 컬럼 목록 확인 필요
- 코드에서 참조하는 컬럼 키: UserID, UserName, DEPT_NAME_KO, SORT_ORDER_NO, USER_SELECTABLE_FLAG, USER_NAME_EN (SetTitleSet 420~425), SUB_TOTAL_FLAG (521줄)

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Plan Group Master | META+코드연결 | AddSheet:279, ChangeSheet:282, 403, ChangeActiveSheet:292, 335 |
| PlanGroupInfoPopup | META+코드연결 | AddSheet:141, InitSheet:150 |
| Owner Base | 코드 생성, 컬럼은 DMF0000 결과 | AddSheet:152 |
| Owner User | 코드 생성, 컬럼은 DMF0000 결과 | AddSheet:155, ChangeSheet:158 |

=== FILE: oracle_migration.md ===
# SCP0121 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 엔드포인트 | 유형 | 실테이블 | EXEC 체인 | MSSQL 전용 요소 |
|---|---|---|---|---|---|
| DMF0000_GET_COMMON_SPREAD_TITLE | DM.DMF0000_GET_COMMON_SPREAD_TITLE | 조회 | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | STRING_SPLIT, FN_GET_DIVISION_YN |
| SCP0121_GET_OWNER_DATA_POPUP | SCP.SCP0121_GET_OWNER_DATA_POPUP | 조회 | TB_FX_USER, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, TB_FX_USERGROUPAUTHEXTENTION | 없음 | STRING_SPLIT, UF_FX_STRING_SPLITFORIN |
| SCP0121_GET_PLAN_GROUP_POPUP | SCP.SCP0121_GET_PLAN_GROUP_POPUP | 조회 | SCP_OPMZ_PLAN_GR_M | 없음 | 없음 |
| SCP0121_SAVE_PLAN_GROUP_POPUP | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP | 저장 C, U | SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_GR_H, SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, SCP0121_SCP_OPMZ_PLAN_GR_M_HIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0121_GET_SEARCH_INFO | SCP.SCP0121_GET_SEARCH_INFO | 조회 | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 없음 | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| SCP0121_GET_PLAN_GROUP_LINE | SCP.SCP0121_GET_PLAN_GROUP_LINE | 조회 | SCP_OPMZ_PLAN_GR_LINE_M, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_SITE | 없음 | #TEMP_PLAN_GROUP_LINE, STRING_SPLIT |
| SCP0121_SAVE_PLAN_GROUP_LINE | SCP.SCP0121_SAVE_PLAN_GROUP_LINE | 저장 C, U, D | SCP_OPMZ_PLAN_GR_LINE_M, SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 하위 SP 2개: PR_SCM_SYS_LOG_BATCH (저장 SP 2개가 호출), SCP0121_SCP_OPMZ_PLAN_GR_M_HIST (SAVE_PLAN_GROUP_POPUP 이 호출)
- SCP_OPMZ_PLAN_GR_M 이력은 SCP_OPMZ_PLAN_GR_H INSERT 로 남김. SCP_OPMZ_PLAN_GR_LINE_M 이력 테이블 참조 없음
- SCP_OPMZ_PLAN_GR_M 은 GET_SEARCH_INFO, GET_PLAN_GROUP_POPUP, SAVE_PLAN_GROUP_POPUP 3개 SP 가 참조함

## 2. 공통코드 분기

| 항목 | 값 |
|---|---|
| code=X → 테이블 분기 | Fact Pack 에 없음 |
| 공통코드 테이블 참조 | SCM_ADM_LOOKUP_MASTER (GET_SEARCH_INFO), SCM_ADM_LOOKUP_MASTER_DETAIL (GET_SEARCH_INFO, GET_PLAN_GROUP_LINE) |
| SCP0121 값을 가진 메타 행 | SCM_ADM_LOOKUP_MASTER_DETAIL 1행, SCM_ADM_LOOKUP_MASTER_DETAIL_H 10행. LOOKUP_TYPE, 값 확인 필요 |
| Type* 컬럼 (OPMZ_TGT_DIVS_CD) 콤보 원천 | 확인 필요 |

## 3. FoxQuery 미등록, 직접 호출 SP

- 엔드포인트 7개 상태 MATCH, FoxQuery 미등록 0건
- 직접 SQL 호출 0건
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트

| No | 대상 SP | 항목 | 내용 |
|---:|---|---|---|
| 1 | DMF0000_GET_COMMON_SPREAD_TITLE, SCP0121_GET_OWNER_DATA_POPUP, SCP0121_GET_PLAN_GROUP_LINE | STRING_SPLIT | Oracle 함수 없음. 공통 분리 함수 또는 REGEXP_SUBSTR + CONNECT BY 로 바꿈 |
| 2 | SCP0121_GET_OWNER_DATA_POPUP | UF_FX_STRING_SPLITFORIN | 사용자 함수, Oracle 대응 객체 존재 확인 필요 |
| 3 | DMF0000_GET_COMMON_SPREAD_TITLE | FN_GET_DIVISION_YN | Oracle 대응 함수 존재 확인 필요. DM 공통 SP 라 다른 화면과 같이 씀 |
| 4 | SCP0121_GET_SEARCH_INFO | 임시 테이블 3개 | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO 를 WITH 절 또는 GTT 로 바꿈 |
| 5 | SCP0121_GET_PLAN_GROUP_LINE | 임시 테이블 | #TEMP_PLAN_GROUP_LINE 변환. LINE_MASTER, DIVISION_INFO 가 # 없이 추출됨. 원문 확인 필요 |
| 6 | SCP0121_SAVE_PLAN_GROUP_POPUP, SCP0121_SAVE_PLAN_GROUP_LINE | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 구분자 문자열 배열 파라미터 처리. Oracle 대응 함수 확인 필요 |
| 7 | SCP0121_SAVE_PLAN_GROUP_POPUP | SCP0121_SCP_OPMZ_PLAN_GR_M_HIST | 하위 SP 별도 변환 필요 |
| 8 | 저장 SP 2개 | PR_SCM_SYS_LOG_BATCH | 공통 로그 SP, Oracle 판 존재 확인 필요 |
| 9 | SCP0121_SAVE_PLAN_GROUP_LINE | DELETE | SCP_OPMZ_PLAN_GR_LINE_M 물리 삭제. 이력 미보관 확인 필요 |
| 10 | SCP0121_GET_OWNER_DATA_POPUP | SELECT:SPLIT | 함수 별칭이 테이블로 추출됨. 원문 확인 필요 |

## 5. 난이도 근거

| SP | 근거 | 난이도 |
|---|---|---|
| SCP0121_GET_PLAN_GROUP_POPUP | 테이블 1개, MSSQL 요소 0건 | 하 |
| DMF0000_GET_COMMON_SPREAD_TITLE | 공통 SP, STRING_SPLIT 1건, 함수 1건 | 중 (공통 변환 여부에 따름) |
| SCP0121_GET_OWNER_DATA_POPUP | 테이블 4개, 분리 함수 2종 | 중 |
| SCP0121_SAVE_PLAN_GROUP_LINE | C, U, D 1개 테이블, 배열 함수 2개, 로그 SP | 중 |
| SCP0121_SAVE_PLAN_GROUP_POPUP | C, U, 이력 INSERT, 하위 SP 2개, 배열 함수 2개 | 중상 |
| SCP0121_GET_PLAN_GROUP_LINE | 실테이블 7개, 임시 테이블 1개 이상, STRING_SPLIT | 중상 |
| SCP0121_GET_SEARCH_INFO | 실테이블 11개, 임시 테이블 3개 | 상 |

SP 본문 줄수, 동적 SQL 여부는 Fact Pack 에 없어 난이도에 반영하지 않음.

## 6. 메타 데이터 이관 대상

| 메타 테이블 | 행 수 |
|---|---:|
| SCM_MST_SHEET_COLUMNS | 19 |
| SCM_ADM_LOOKUP_MASTER_DETAIL | 1 |
| SCM_ADM_LOOKUP_MASTER_DETAIL_H | 10 |
| TB_FX_GroupMenuAuth | 3 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |
| SCM_ADM_DB_SCRIPT_BACKUP | 62 (스크립트 백업 이력, 이관 대상 여부 확인 필요) |

=== FILE: tobe_design.md ===
# SCP0121 TO-BE 설계 기초

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 원문 | 입력 유형 | 연동 |
|---:|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 콤보 | 변경 시 ClbDivision_SelectedIndexChanged. Operation, Plant, Plan Group 목록 갱신 후보 (RefreshOperationByDivision, RefreshPlantIdByDivision, RefreshPlanGroupByDivision) |
| 2 | clbPlant | Plant | 다중 선택 | ClbPlantSite_SelectedIndexChanged. Building 갱신 후보 (RefreshBuildingByPlantId) |
| 3 | clbBuilding | Building | 다중 선택 | ClbBuilding_SelectedIndexChanged |
| 4 | clbOperation | 확인 필요 | 다중 선택 | ClbOperation_SelectedIndexChanged |
| 5 | clbLine | Line | 다중 선택 | RefreshLine 이 다른 목록 4개 값 사용 (225~228줄) |
| 6 | clbPlanGroup | Plan Group | 다중 선택 | ClbPlanGroup_SelectedIndexChanged |

- 표시 순서는 LayoutControl 좌표 미추출로 확인 필요
- 목록 원천 SP 후보: SCP0121_GET_SEARCH_INFO (Division, Line, Factory, Operation, Plan Group 테이블 참조). 메인 Form_Load 호출 여부 확인 필요

## 2. 액션별 호출 API 후보

| 폼 | 액션 | AS-IS 경로 | API 후보 (FoxQuery 키) |
|---|---|---|---|
| 메인 | 조회 | FindButton > FindData_PlanGroup | SCP.SCP0121_GET_PLAN_GROUP_LINE |
| 메인 | 저장 | SaveButton > Save_Data, 이어서 FindData_PlanGroup | SCP.SCP0121_SAVE_PLAN_GROUP_LINE → SCP.SCP0121_GET_PLAN_GROUP_LINE |
| 메인 | Plan Group Reg. 버튼 | BtnPlanGroupReg_Click > GetSearchInfo | SCP.SCP0121_GET_SEARCH_INFO |
| 메인 | Grid 붙여넣기 | SpdMain_ClipboardPasted | API 없음. Plan Group NAME 을 dtPlanGroup CODE 로 바꿈 |
| 메인 | Grid 셀 클릭, 더블클릭 | spdMain_CellClick, SpdMain_CellDoubleClick | 추출 없음, 확인 필요 |
| Plan Group Info | 열기 | Form_Load > FindData | SCP.SCP0121_GET_PLAN_GROUP_POPUP |
| Plan Group Info | 저장 | btnButtonList > SaveButton > SaveData, 이어서 FindData | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP → SCP.SCP0121_GET_PLAN_GROUP_POPUP |
| Plan Group Info | 닫기 | SCP0121_PlanGroupInfoPopup_FormClosing | 추출 없음, 메인 재조회 여부 확인 필요 |
| Plan Group Info | Grid 더블클릭 | SpdMain_CellDoubleClick | Owner 팝업 열기 후보, 확인 필요 |
| Multi Owner Set | 열기 | Form_Load > GetSpdTitle, GetOwnerData | DM.DMF0000_GET_COMMON_SPREAD_TITLE, SCP.SCP0121_GET_OWNER_DATA_POPUP |
| Multi Owner Set | 검색 | btnButtonList > GetOwnerData | SCP.SCP0121_GET_OWNER_DATA_POPUP |
| Multi Owner Set | 좌우 이동 | btnRight_Click, btnLeft_Click, spdBase_CellDoubleClick, spdUser_CellDoubleClick | API 없음 |
| Multi Owner Set | 순서 변경 | spdUser_RowDragMove | API 없음 |
| Multi Owner Set | 확인 | usrButtonList1_UsrButtonList_Click_Detected | 추출 없음. 선택 결과를 Plan Group Info OWNER 로 넘기는지 확인 필요 |

## 3. division별 Grid 변형

- Plan Group Master 11개, PlanGroupInfoPopup 8개 컬럼이 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 에서 같음
- 코드의 division 분기 0건. division별 Grid 변형 없음
- Owner Base, Owner User 는 SCP0121 메타 행 없음. division 차이 확인 필요

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 버튼 권한 값 확인 필요 |
| 코드 권한 참조 | InitControls 146줄 FoxUserInfoContext.Current NowGroupID 읽음. 사용 목적 확인 필요 |
| Owner 후보 범위 | SCP0121_GET_OWNER_DATA_POPUP 이 TB_FX_USERGROUPAUTHEXTENTION 참조함 |
| C | SCP_OPMZ_PLAN_GR_M (SAVE_PLAN_GROUP_POPUP), SCP_OPMZ_PLAN_GR_LINE_M (SAVE_PLAN_GROUP_LINE) |
| R | GET SP 5개 |
| U | SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_GR_LINE_M |
| D | SCP_OPMZ_PLAN_GR_LINE_M 만 있음. SCP_OPMZ_PLAN_GR_M 삭제 없음, VALID_YN 컬럼으로 관리하는지 확인 필요 |

## 5. 미확정 사항

| No | 항목 |
|---:|---|
| 1 | 메인 Form_Load 조회조건 데이터 원천 SP |
| 2 | Plan Group Reg. 버튼이 GetSearchInfo 뒤 Plan Group Info 팝업을 여는지, 넘기는 인자 (pDiVTxt 외) |
| 3 | Multi Owner Set 팝업 호출 위치와 반환 형식 (OWNER, OWNER_NAME 다건 연결 방식) |
| 4 | Owner Base, Owner User 컬럼 정의와 DMF0000 조회 PROGRAM_ID |
| 5 | spdUser_ButtonClicked (SUB_TOTAL_FLAG), TitleSetForm_SizeChanged 가 이 팝업에서 동작하는지 |
| 6 | Type* (OPMZ_TGT_DIVS_CD) 콤보 코드 원천 |
| 7 | PlanGroupInfoPopup 필수 컬럼 4개 검증 위치 (FE 또는 SAVE_PLAN_GROUP_POPUP) |
| 8 | 메인 Grid 편집 가능 컬럼과 저장 대상 행 판정 방식 |
| 9 | Division, Operation 레이블 원문과 메인 폼 Text (props.csv 잘림) |
| 10 | 4-2 SaveData@SaveButton:195 의 PersonalSettingPopup.SaveData 매칭 오류 여부 |
