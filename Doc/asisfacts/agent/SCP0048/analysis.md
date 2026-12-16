# SCP0048 As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0048 |
| 도메인 | SCP (Master) |
| 메인 폼 클래스 | SCP0048_ProjectRoute_Warranty, Text "SCP0048_ProjectRoute_Warranty" |
| 팝업 폼 클래스 | SCP0048_ItembyDivisionPopupEx, Text "Model by DivisionPopup" |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.csproj |
| Grid 구성 방식 | `META(프레임워크) (+코드 표시/라벨 변경)` |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | SCP0048_ProjectRoute_Warranty.cs | 1775 |
| current | SCP0048_ProjectRoute_Warranty.Designer.cs | 496 |
| current | POPUP\SCP0048_ItembyDivisionPopupEx.cs | 564 |
| current | POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs | 606 |
| current | Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | |
| legacy | 없음 (CSV 전 행 variant=current) | |

## 2. 기능 흐름

메인 = SCP0048_ProjectRoute_Warranty.cs, 팝업 = SCP0048_ItembyDivisionPopupEx.cs.

| 진입점 | 파일 | 경로 | 줄 | 엔드포인트 | SP |
|---|---|---|---:|---|---|
| Form_Load | 메인 | Form_Load > InitControls | 162 | `biz:CommonData.YesOrNo` | 없음 (BIZ) |
| Form_Load | 메인 | Form_Load > InitControls | 164 | `biz:CommonData.CommonDataList` [code=LookupCommon] | 없음 (BIZ) |
| Form_Load | 메인 | Form_Load > InitControls | 169 | `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] | 없음 (BIZ) |
| Form_Load | 메인 | Form_Load > InitControls > SetChangedControl | 195 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | 없음 (BIZ) |
| Form_Load | 메인 | Form_Load > InitControls > SetChangedPeriod | 427 | `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | 없음 (BIZ) |
| ClbDivision_SelectedIndexChanged | 메인 | ClbDivision_SelectedIndexChanged > SetChangedControl | 195 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | 없음 (BIZ) |
| FindButton | 메인 | FindButton > FindData | 371 | `SCP.SCP0048_GET_ProjectRoute_Warranty` | SCP0048_GET_PROJECTROUTE_WARRANTY |
| SaveButton | 메인 | SaveButton > SaveData | 598 | `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty` | SCP0048_SAVE_PROJECTROUTE_WARRANTY |
| SaveButton | 메인 | SaveButton > SaveData > FindData | 371 | `SCP.SCP0048_GET_ProjectRoute_Warranty` | SCP0048_GET_PROJECTROUTE_WARRANTY |
| Form_Load | 팝업 | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 422 | `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | DM0000_GET_COMMON_SPREAD_TITLE |
| FindButton | 팝업 | FindButton > FindData | 339 | `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx` | SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| FindButton | 팝업 | FindButton > FindData > InitSpread > GetSpdTitle | 422 | `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | DM0000_GET_COMMON_SPREAD_TITLE |
| btnButtonList_UsrButtonList_Click_Detected | 팝업 | btnButtonList_UsrButtonList_Click_Detected > FindData | 339 | `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx` | SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| btnButtonList_UsrButtonList_Click_Detected | 팝업 | btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle | 422 | `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | DM0000_GET_COMMON_SPREAD_TITLE |
| txtItemID_KeyDown | 팝업 | txtItemID_KeyDown > FindButton > FindData | 339 | `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx` | SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| txtItemID_KeyDown | 팝업 | txtItemID_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle | 422 | `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | DM0000_GET_COMMON_SPREAD_TITLE |
| clbDivision_SelectedIndexChanged | 팝업 | clbDivision_SelectedIndexChanged > GetDivisionbyScmSite | 515 | `SCM.SCM0001_GET_SITE_BY_DIVISION` | SCM0001_GET_SITE_BY_DIVISION |
| 진입점 미연결 | 팝업 | GetDivision | 501 | `SCM.SCM0001_GET_DIVISION` | SCM0001_GET_DIVISION |
| 진입점 미연결 | 팝업 | GetTeambyDivision | 532 | `SCM.SCM0001_GET_TEAM_BY_DIVISION` | SCM0001_GET_TEAM_BY_DIVISION |
| 진입점 미연결 | 팝업 | GetEndCustomerbyDivision | 546 | `SCM.SCM0001_GET_CUSTOMER_BY_DIVISION` | SCM0001_GET_CUSTOMER_BY_DIVISION |
| 진입점 미연결 | 메인 | <field:dtYesOrNo> | 47 | `biz:CommonData.YesOrNo` | 없음 (BIZ) |

- 저장 뒤 FindData(371)를 다시 호출해 재조회함.
- 팝업의 Division 목록은 GetDivision(501)이 진입점 미연결이라 로드 경로 확인 필요. 501 다음 줄 502 의 `DM.Get_Division` 은 주석 처리됨.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 테이블 | 진입 연결 |
|---|---|---:|---|---|---|---|
| `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx` | MATCH | 1 | 팝업 FindData:339 | SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_PROJECT, SCM_MST_SITE, DM_MST_ITEM_SINGLE_V, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, 함수 STRING_SPLIT, UF_FX_STRING_SPLITFORIN, UF_FX_STRING_SPLIT | 연결됨 |
| `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | MATCH | 1 | 팝업 GetSpdTitle:422 | DM0000_GET_COMMON_SPREAD_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 연결됨 |
| `SCM.SCM0001_GET_DIVISION` | MATCH | 1 | 팝업 GetDivision:501 | SCM0001_GET_DIVISION | SCM_MST_DIVISION | 미연결 |
| `SCM.SCM0001_GET_SITE_BY_DIVISION` | MATCH | 1 | 팝업 GetDivisionbyScmSite:515 | SCM0001_GET_SITE_BY_DIVISION | SCM_MST_SITE, XML VALUE/NODES 참조 | 연결됨 |
| `SCM.SCM0001_GET_TEAM_BY_DIVISION` | MATCH | 1 | 팝업 GetTeambyDivision:532 | SCM0001_GET_TEAM_BY_DIVISION | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO, XML VALUE/NODES 참조 | 미연결 |
| `SCM.SCM0001_GET_CUSTOMER_BY_DIVISION` | MATCH | 1 | 팝업 GetEndCustomerbyDivision:546 | SCM0001_GET_CUSTOMER_BY_DIVISION | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO, XML VALUE/NODES 참조 | 미연결 |
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | 메인 <field:dtYesOrNo>:47, InitControls:162 | 없음 | DB 보강 없음 | 162 연결, 47 미연결 |
| `biz:CommonData.CommonDataList` [LookupCommon] | BIZ_MATCH | 1 | 메인 InitControls:164 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 연결됨 |
| `biz:CommonData.CommonDataList` [PERIOD_ \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 | 메인 InitControls:169 | 확인 필요 | DB 보강 없음 | 연결됨 |
| `biz:CommonData.CommonDataList` [PERIOD_{p:value} \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 | 메인 SetChangedPeriod:427 | 확인 필요 | DB 보강 없음 | 연결됨 |
| `biz:CommonData.CommonDataList` [PlantSiteByDivision] | BIZ_MATCH | 1 | 메인 SetChangedControl:195 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE, 함수 STRING_SPLIT | 연결됨 |
| `SCP.SCP0048_GET_ProjectRoute_Warranty` | MATCH | 1 | 메인 FindData:371 | SCP0048_GET_PROJECTROUTE_WARRANTY | SCP_MST_TACT_TIME, SCM_MST_LINE_SN, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, 함수 FN_CHAR_TO_DATE, FN_GET_ITEM_NICKNAME, STRING_SPLIT | 연결됨 |
| `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty` | MATCH | 1 | 메인 SaveData:598 | SCP0048_SAVE_PROJECTROUTE_WARRANTY | MERGE SCM_MST_SITE_ITEM, UPDATE/INSERT SCM_MST_SITE_ITEM_PRIORITY, INSERT SCM_SYS_LOG_BATCH, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST | 연결됨 |

주석 처리됨: 팝업 502줄 `DM.Get_Division` (commented:NOT_IN_FOXQUERY). 활성 집계에서 제외함.

## 4. 이벤트 배선 표

| 파일 | 대상 | 이벤트 | 핸들러 | 배선 위치 | 연결 동작 |
|---|---|---|---|---|---|
| 팝업 Designer | this.txtItemID | KeyDown | `txtItemID_KeyDown` | InitializeComponent:130 | FindButton > FindData 호출 |
| 팝업 Designer | this.clbDivision | SelectedIndexChanged | `clbDivision_SelectedIndexChanged` | InitializeComponent:170 | GetDivisionbyScmSite(515) 호출 |
| 팝업 Designer | this.btnButtonList | UsrButtonList_Click_Detected | `btnButtonList_UsrButtonList_Click_Detected` | InitializeComponent:264 | FindData 호출 |
| 팝업 Designer | this.spdMain | CellDoubleClick | `spdMain_CellDoubleClick` | InitializeComponent:504 | 엔드포인트 없음, 동작 확인 필요 |
| 팝업 | this | Load | `Form_Load` | .ctor:156 | CreateSpread > InitSpread > GetSpdTitle |
| 메인 | this | Load | `Form_Load` | .ctor:118 | InitControls, CreateSpread |
| 메인 | cboOperationGroup | SelectedIndexChanged | `cboOperationGroup_SelectedIndexChanged` | InitEvent:146 | 엔드포인트 없음, 동작 확인 필요 |
| 메인 | dsdm | Changed | `spdMain_Change` | InitEvent:150 | ITEM_ID, PLANT_SITE_ID 변경 처리 (5장) |
| 메인 | clbDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitControls:171 | SetChangedControl > PlantSiteByDivision |
| 메인 | this.btnItemId | Click | `btnItemId_Click` | InitControls:173 | 327줄에서 txtItemId.Text = sItemId 설정함 |
| 메인 | spdMain | CellClick | `SpdMain_CellClick` | InitControls:175 | PLANT_SITE_ID 콤보 설정 (976, 995) |
| 메인 | spdMain | CellDoubleClick | `spdMain_CellDoubleClick` | InitControls:176 | 엔드포인트 없음, 동작 확인 필요 |
| 메인 | dsdm | Changed | spdMain_Change 해제 | SpdMain_ClipboardPasted:703 | 붙여넣기 처리 동안 해제 |
| 메인 | dsdm | Changed | spdMain_Change 재연결 | SpdMain_ClipboardPasted:714 | |
| 메인 | dsdm | Changed | spdMain_Change 해제 | SpdMain_CellClick:967 | 셀 클릭 처리 동안 해제 |
| 메인 | dsdm | Changed | spdMain_Change 재연결 | SpdMain_CellClick:1008 | |

- spdMain_Change 863줄에서 drs[0]["nick_name"] 을 읽음. 값을 쓰는 컬럼은 확인 필요.
- 팝업 InitControls 217, 223, 230줄에서 UserInfoContext.Current.NowGroupID 를 읽음.

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 시트 | 파일 | 시트 생성 | 메타 컬럼 생성 | 메타 출처 |
|---|---|---|---|---|
| Main | 메인 | CreateSpread:206 AddSheet, 207 GetSheetInfo, 208 ChangeSheet | InitSpread:215 InitSheet, 217 SetSheetHeaderColumn | SCM_MST_SHEET_COLUMNS (SCP0048/Main 31행) |
| ItemPopup | 팝업 | CreateSpread:258 AddSheet, 259 GetSheetInfo, 260 ChangeSheet | InitSpread:269 CreateSheetHeaderColumn(GetSpdTitle) | DM0000_GET_COMMON_SPREAD_TITLE 결과. PROGRAM_ID 값 확인 필요 |

코드 처리 (메인 Main 시트):

| 메서드 | 줄 | 대상 컬럼 | 처리 | 조건 |
|---|---:|---|---|---|
| InsertRow | 453 | DIVISION_ID | SetCellTypeCombo, 데이터 BLUtils.GetDivisionWithoutEE(false, "") | siMain 잠금 아님, SheetName == "Main" |
| SpdMain_ClipboardPasted | 712 | PLANT_SITE_ID | SetCellTypeCombo, 데이터 Data_SCP.Common(ElecRoutePlantByOperation, division, pOperationGroup, pItemId) | 붙여넣은 셀이 PLANT_SITE_ID, division, pItemId 값 있음 |
| spdMain_Change | 872 | PLANT_SITE_ID | ITEM_ID 변경 시 SetCellTypeCombo. 운영그룹 인자 "W" 또는 pOperationGroup | e.Column == ITEM_ID, drs.Length != 0, division != "" |
| spdMain_Change | 926 | PLANT_SITE_ID | SetCellTypeCombo. 운영그룹 인자 "W" 또는 pOperationGroup | e.Column == PLANT_SITE_ID, division, pItemId 값 있음 |
| SpdMain_CellClick | 976 | PLANT_SITE_ID | 빈 DataTable 콤보 | division 빈값 |
| SpdMain_CellClick | 995 | PLANT_SITE_ID | ElecRoutePlantByOperation 콤보 | division 값 있음, 시트, 셀 잠금 아님 |
| InitializeComponent (Designer) | 406~409 | 헤더 스타일 | HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General | 없음 |

팝업 Designer 520~523줄에 같은 헤더 스타일 4건 있음.

### 5-1. division별 차이

- SCM_MST_SHEET_COLUMNS 기준 Main 시트 표시 컬럼 14개, 숨김 17개. division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 값 같음.
- 코드에 division 값으로 컬럼 표시를 바꾸는 분기 없음. 분기 판단불가 0건.
- division 은 PLANT_SITE_ID 콤보 데이터 인자로만 쓰임. 운영그룹 인자 "W" 와 pOperationGroup 중 고르는 조건은 확인 필요.

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | btnItemId_Click 에서 SCP0048_ItembyDivisionPopupEx 를 여는 줄 | 327줄 txtItemId.Text 설정만 추출됨 |
| 2 | 팝업 Division 목록 로드 경로 | GetDivision(501) 진입점 미연결, 502 `DM.Get_Division` 주석 처리됨 |
| 3 | GetTeambyDivision(532), GetEndCustomerbyDivision(546) 사용 여부 | 진입점 미연결. clbTeam, clbEndCustomer 는 InitControls 245, 246줄에서 Enabled=false |
| 4 | Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation) 호출 SP | 엔드포인트 목록에 없음 |
| 5 | BLUtils.GetDivisionWithoutEE 호출 SP | 엔드포인트 목록에 없음 |
| 6 | LookupCommon(164)이 바인딩되는 컨트롤 | Fact Pack 에 대상 컨트롤 없음 |
| 7 | PERIOD_ 코드(169, 427) 조회 SP와 화면 사용처 | DB 보강 없음. 기간 컨트롤 없음 |
| 8 | §4-2 SaveData 가 PersonalSettingPopup.SaveData 로 연결된 건 | 화면 SaveData(598)와 대상 다름 |
| 9 | spdMain_CellDoubleClick, cboOperationGroup_SelectedIndexChanged 동작 | 엔드포인트 없음 |
| 10 | ItemPopup 시트 메타 PROGRAM_ID | grid_effective 에 ItemPopup 행 없음 |
| 11 | 실제 SP 실행 결과와 시트 매칭 | grid 단계 매칭 시트 없음 |
