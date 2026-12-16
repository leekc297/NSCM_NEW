=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0048 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0048_ProjectRoute_Warranty.cs:47](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L47) | <field:dtYesOrNo> | 47 | biz:CommonData.YesOrNo (진입점 미연결) |
| [SCP0048_ProjectRoute_Warranty.cs:162](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L162) | InitControls | 162 | biz:CommonData.YesOrNo, UsrComboBox.DataBind |
| [SCP0048_ProjectRoute_Warranty.cs:164](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L164) | InitControls | 164 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0048_ProjectRoute_Warranty.cs:169](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L169) | InitControls | 169 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] |
| [SCP0048_ProjectRoute_Warranty.cs:195](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L195) | SetChangedControl | 195 | biz:CommonData.CommonDataList [code=PlantSiteByDivision] |
| [SCP0048_ProjectRoute_Warranty.cs:371](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L371) | FindData | 371 | SCP.SCP0048_GET_ProjectRoute_Warranty |
| [SCP0048_ProjectRoute_Warranty.cs:427](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L427) | SetChangedPeriod | 427 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] |
| [SCP0048_ProjectRoute_Warranty.cs:598](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L598) | SaveData | 598 | SCP.SCP0048_SAVE_PROJECTROUTE_Warranty |
| [SCP0048_ItembyDivisionPopupEx.cs:339](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L339) | FindData | 339 | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| [SCP0048_ItembyDivisionPopupEx.cs:422](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L422) | GetSpdTitle | 422 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE |
| [SCP0048_ItembyDivisionPopupEx.cs:501](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L501) | GetDivision | 501 | SCM.SCM0001_GET_DIVISION (진입점 미연결) |
| [SCP0048_ItembyDivisionPopupEx.cs:502](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L502) | GetDivision | 502 | DM.Get_Division 주석 처리됨 |
| [SCP0048_ItembyDivisionPopupEx.cs:515](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L515) | GetDivisionbyScmSite | 515 | SCM.SCM0001_GET_SITE_BY_DIVISION |
| [SCP0048_ItembyDivisionPopupEx.cs:532](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L532) | GetTeambyDivision | 532 | SCM.SCM0001_GET_TEAM_BY_DIVISION (진입점 미연결) |
| [SCP0048_ItembyDivisionPopupEx.cs:546](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L546) | GetEndCustomerbyDivision | 546 | SCM.SCM0001_GET_CUSTOMER_BY_DIVISION (진입점 미연결) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0048_ProjectRoute_Warranty.cs:118](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L118) | .ctor | 118 | this.Load += Form_Load |
| [SCP0048_ProjectRoute_Warranty.cs:146](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L146) | InitEvent | 146 | cboOperationGroup.SelectedIndexChanged += cboOperationGroup_SelectedIndexChanged |
| [SCP0048_ProjectRoute_Warranty.cs:150](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L150) | InitEvent | 150 | dsdm.Changed += spdMain_Change |
| [SCP0048_ProjectRoute_Warranty.cs:171](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L171) | InitControls | 171 | clbDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0048_ProjectRoute_Warranty.cs:173](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L173) | InitControls | 173 | btnItemId.Click += btnItemId_Click |
| [SCP0048_ProjectRoute_Warranty.cs:175](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L175) | InitControls | 175 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0048_ProjectRoute_Warranty.cs:176](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L176) | InitControls | 176 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| [SCP0048_ProjectRoute_Warranty.cs:703](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L703) | SpdMain_ClipboardPasted | 703 | dsdm.Changed -= spdMain_Change |
| [SCP0048_ProjectRoute_Warranty.cs:714](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L714) | SpdMain_ClipboardPasted | 714 | dsdm.Changed += spdMain_Change |
| [SCP0048_ProjectRoute_Warranty.cs:967](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L967) | SpdMain_CellClick | 967 | dsdm.Changed -= spdMain_Change |
| [SCP0048_ProjectRoute_Warranty.cs:1008](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L1008) | SpdMain_CellClick | 1008 | dsdm.Changed += spdMain_Change |
| [SCP0048_ItembyDivisionPopupEx.cs:156](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L156) | .ctor | 156 | this.Load += Form_Load |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:130](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L130) | InitializeComponent | 130 | txtItemID.KeyDown += txtItemID_KeyDown |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:170](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L170) | InitializeComponent | 170 | clbDivision.SelectedIndexChanged += clbDivision_SelectedIndexChanged |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L264) | InitializeComponent | 264 | btnButtonList.UsrButtonList_Click_Detected += btnButtonList_UsrButtonList_Click_Detected |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:504](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L504) | InitializeComponent | 504 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |

## 3. Grid 코드, 메타 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0048_ProjectRoute_Warranty.cs:206](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L206) | CreateSpread | 206 | AddSheet Main |
| [SCP0048_ProjectRoute_Warranty.cs:217](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L217) | InitSpread | 217 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0048_ProjectRoute_Warranty.cs:270](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L270) | EditButton | 270 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0048_ProjectRoute_Warranty.cs:327](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L327) | btnItemId_Click | 327 | txtItemId.Text = sItemId |
| [SCP0048_ProjectRoute_Warranty.cs:453](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L453) | InsertRow | 453 | DIVISION_ID SetCellTypeCombo |
| [SCP0048_ProjectRoute_Warranty.cs:712](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L712) | SpdMain_ClipboardPasted | 712 | PLANT_SITE_ID SetCellTypeCombo |
| [SCP0048_ProjectRoute_Warranty.cs:863](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L863) | spdMain_Change | 863 | drs[0]["nick_name"] 읽기 |
| [SCP0048_ProjectRoute_Warranty.cs:872](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L872) | spdMain_Change | 872 | ITEM_ID 변경 시 PLANT_SITE_ID 콤보 |
| [SCP0048_ProjectRoute_Warranty.cs:926](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L926) | spdMain_Change | 926 | PLANT_SITE_ID 변경 시 콤보 |
| [SCP0048_ProjectRoute_Warranty.cs:976](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L976) | SpdMain_CellClick | 976 | division 빈값이면 빈 콤보 |
| [SCP0048_ProjectRoute_Warranty.cs:995](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L995) | SpdMain_CellClick | 995 | ElecRoutePlantByOperation 콤보 |
| [SCP0048_ProjectRoute_Warranty.Designer.cs:406](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.Designer.cs#L406) | InitializeComponent | 406~409 | 헤더 스타일 4건 |
| [SCP0048_ItembyDivisionPopupEx.cs:217](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L217) | InitControls | 217, 223, 230 | UserInfoContext.Current.NowGroupID 읽기 |
| [SCP0048_ItembyDivisionPopupEx.cs:237](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L237) | InitControls | 237~246 | txtItemID.Text = sItemId, 조건 컨트롤 Enabled 설정 |
| [SCP0048_ItembyDivisionPopupEx.cs:258](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L258) | CreateSpread | 258 | AddSheet ItemPopup |
| [SCP0048_ItembyDivisionPopupEx.cs:269](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L269) | InitSpread | 269 | CreateSheetHeaderColumn(siMain, 1, dtTitle) |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:520](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L520) | InitializeComponent | 520~523 | 헤더 스타일 4건 |

=== FILE: web_components.md ===
# SCP0048 웹 컴포넌트 매핑

## 1. 메인 화면 조건 컨트롤

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 |
|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | 140x21 | Wijmo MultiSelect |
| clbPlantSite | UsrCheckedList | "Plant Site" | 161x21 | Wijmo MultiSelect |
| cboOperationGroup | UsrCombo | "Operation Group" | 84x20 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" | 67x20 | Wijmo ComboBox (YesOrNo) |
| txtItemId | TextBox | "Model" | 189x20 | 텍스트 입력 |
| btnItemId | UsrButton | 라벨 없음 (layoutControlItem11) | 39x25 | 팝업 열기 버튼 |
| spdMain | FpSpread | 없음 | 1093x526 | Wijmo FlexGrid |

## 2. 팝업 (SCP0048_ItembyDivisionPopupEx) 컨트롤

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | 초기 Enabled | TO-BE 컴포넌트 |
|---|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | 263x21 | false | Wijmo MultiSelect |
| clbScmSite | UsrCheckedList | "Sales Site" | 250x21 | false | Wijmo MultiSelect |
| clbTeam | UsrCheckedList | 확인 필요 (LayoutControlItem 이름 Team, Text 미추출) | 376x21 | false | Wijmo MultiSelect |
| clbEndCustomer | UsrCheckedList | "End Customer" | 284x21 | false | Wijmo MultiSelect |
| txtProject | UsrMultiLineEditor | "Project" | 368x21 | true | 여러 줄 입력 |
| txtItemID | TextBox | "Model" | 331x20 | 확인 필요 | 텍스트 입력, Enter 조회 |
| btnButtonList | UsrButtonList | 라벨 없음 (layoutControlItem1) | 239x20 | 확인 필요 | 버튼 묶음 |
| spdMain | FpSpread | 없음 | 1384x405 | | Wijmo FlexGrid |

## 3. 화면 배치

SplitContainer 없음. 조건 패널 Dock Top, Grid Dock Fill 구조임.

| 폼 | 조건 패널 (usrConditionPanel1) | Grid (spdMain) | 상/하 비율 |
|---|---|---|---|
| 메인 | 1093x48, HidePanel | 1093x526 | 상 8.4%, 하 91.6% |
| 팝업 | 1384x65, HidePanel | 1384x405 | 상 13.8%, 하 86.2% |

- 메인 조건 줄 layoutControlGroup2 1093x49. 항목 폭: Plant Site 222, btnItemId 43, Valid 101, 빈 칸 107, Operation Group 184, Model 228, Division 188.
- 팝업 조건 영역 layoutControlGroup2 1384x78, 2줄. 1줄 Division 319, Sales Site 319, Team 424 순서와 2줄 배치는 Location 미추출이라 확인 필요.

## 4. Grid 컬럼 (Main 시트)

출처: grid_effective.csv. 14개 division 표시값 같음.

| 순번 | 컬럼 | 라벨 원문 | 표시 | 코드 처리 |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Division* | 기본 | InsertRow:453 콤보 (BLUtils.GetDivisionWithoutEE) |
| 2 | SCM_SITE_ID | Sales Site Code | 기본 | |
| 3 | PROJECT_CODE | Project | 기본 | |
| 4 | ITEM_ID | Model* | 기본 | spdMain_Change:863 nick_name 조회, 872 PLANT_SITE_ID 콤보 재설정 |
| 5 | NICK_NAME | Nick Name | 기본 | 값 설정 위치 확인 필요 |
| 6 | PLANT_SITE_ID | Plant Site* | 기본 | 콤보 (712, 872, 926, 976, 995) |
| 7 | PRIORITY | Priority* | 기본 | |
| 8 | FROM_YYYYMMDD | FROM* | 기본 | |
| 9 | TO_YYYYMMDD | TO* | 기본 | |
| 10 | VALID_YN | Valid* | 기본 | |
| 11 | CREATED_BY | Created By | 기본 | |
| 12 | CREATION_DATE | Creation Date | 기본 | |
| 13 | LAST_UPDATED_BY | Last Updated By | 기본 | |
| 14 | LAST_UPDATE_DATE | Last Update Date | 기본 | |
| 15 | ACTION_FLAG_DIV | ACTION_FLAG_DIV | 숨김 | |
| 16~22 | IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | 숨김 | |
| 23 | OPERATION_GROUP | OPERATION_GROUP | 숨김 | |
| 24 | OPERATION_GROUP_NAME | Operation Group | 숨김 | |
| 25 | ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 숨김 | |
| 26 | ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 숨김 | |
| 27 | ORG_VALID_YN | ORG_VALID_YN | 숨김 | |
| 28 | PLANT_SITE_ID_B | PLANT_SITE_ID_B | 숨김 | |
| 29 | PRIORITY_SEQ | priority seq | 숨김 | |
| 30 | ROW_COLOR_INDEX | ROW_COLOR_INDEX | 숨김 | |
| 31 | TACT_TIME_FLAG | Tact Time Flag | 숨김 | |

- 컬럼 순서는 SORT_ORDER_NO 미추출이라 위 순번은 확인 필요. 표시 14개, 숨김 17개, 합계 31개.
- 컬럼 폭, 정렬, 잠금, 셀 유형은 SCM_MST_SHEET_COLUMNS 의 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, CELL_CONTROL_OBJECT_TYPE_CODE 를 따름. 값은 dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요.
- 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red (Designer 406~409).

### 4-1. ItemPopup 시트 (팝업)

- DM0000_GET_COMMON_SPREAD_TITLE 결과로 CreateSheetHeaderColumn(269) 생성함. 컬럼 목록은 grid_effective 에 없음, 확인 필요.

## 5. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Main | META+코드연결 | CreateSpread:206 AddSheet "Main", InitSpread:217 SetSheetHeaderColumn |
| ItemPopup | 코드 생성, 메타 행 미확인 | CreateSpread:258 AddSheet "ItemPopup", InitSpread:269 CreateSheetHeaderColumn |

=== FILE: oracle_migration.md ===
# SCP0048 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 엔드포인트 | 구분 | 참조 테이블 | EXEC 체인 | 함수, 기타 참조 |
|---|---|---|---|---|---|
| SCP0048_GET_PROJECTROUTE_WARRANTY | SCP.SCP0048_GET_ProjectRoute_Warranty | 조회 | SCP_MST_TACT_TIME, SCM_MST_LINE_SN, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT (11개) | 없음 | FN_CHAR_TO_DATE, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| SCP0048_SAVE_PROJECTROUTE_WARRANTY | SCP.SCP0048_SAVE_PROJECTROUTE_Warranty | 저장 | SELECT/MERGE SCM_MST_SITE_ITEM, UPDATE/INSERT SCM_MST_SITE_ITEM_PRIORITY, INSERT SCM_SYS_LOG_BATCH, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | 팝업 조회 | SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_PROJECT, SCM_MST_SITE, DM_MST_ITEM_SINGLE_V, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL (8개) | 없음 | STRING_SPLIT, UF_FX_STRING_SPLITFORIN, UF_FX_STRING_SPLIT, SELECT:SPLIT |
| DM0000_GET_COMMON_SPREAD_TITLE | DM_H.DM0000_GET_COMMON_SPREAD_TITLE | Grid 메타 | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | 없음 |
| SCM0001_GET_DIVISION | SCM.SCM0001_GET_DIVISION | 팝업 콤보 (진입점 미연결) | SCM_MST_DIVISION | 없음 | 없음 |
| SCM0001_GET_SITE_BY_DIVISION | SCM.SCM0001_GET_SITE_BY_DIVISION | 팝업 콤보 | SCM_MST_SITE | 없음 | VALUE, NODES |
| SCM0001_GET_TEAM_BY_DIVISION | SCM.SCM0001_GET_TEAM_BY_DIVISION | 팝업 콤보 (진입점 미연결) | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO | 없음 | VALUE, NODES |
| SCM0001_GET_CUSTOMER_BY_DIVISION | SCM.SCM0001_GET_CUSTOMER_BY_DIVISION | 팝업 콤보 (진입점 미연결) | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO | 없음 | VALUE, NODES |

## 2. 공통코드 분기

| 호출 | code | 처리 SP | 테이블 |
|---|---|---|---|
| CommonData.CommonDataList (InitControls:164) | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| CommonData.CommonDataList (SetChangedControl:195) | PlantSiteByDivision | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE, STRING_SPLIT 참조 |
| CommonData.CommonDataList (InitControls:169) | PERIOD_ \|\| PERIOD_DEFAULT | 확인 필요 | DB 보강 없음 |
| CommonData.CommonDataList (SetChangedPeriod:427) | PERIOD_{p:value} \|\| PERIOD_DEFAULT | 확인 필요 | DB 보강 없음 |
| CommonData.YesOrNo (InitControls:162, 필드:47) | YesOrNo | 확인 필요 | DB 보강 없음 |

## 3. FoxQuery 미등록, 직접 호출

| 줄 | 값 | 상태 |
|---|---|---|
| 팝업 502 | DM.Get_Division | 주석 처리됨, commented:NOT_IN_FOXQUERY |
| 메인 712, 872, 926, 995 | Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation) | 엔드포인트 미추출, 호출 SP 확인 필요 |
| 메인 453 | BLUtils.GetDivisionWithoutEE(false, "") | 엔드포인트 미추출, 호출 SP 확인 필요 |

## 4. Oracle 전환 확인 포인트

| 번호 | SP | 확인 포인트 |
|---:|---|---|
| 1 | SCP0048_GET_PROJECTROUTE_WARRANTY, SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | STRING_SPLIT 참조 있음. MSSQL 함수라 Oracle 대체 함수 필요 |
| 2 | SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | UF_FX_STRING_SPLITFORIN, UF_FX_STRING_SPLIT 의 Oracle 객체 존재 확인 필요 |
| 3 | SCM0001_GET_SITE_BY_DIVISION, SCM0001_GET_TEAM_BY_DIVISION, SCM0001_GET_CUSTOMER_BY_DIVISION | XML VALUE, NODES 참조 있음. Oracle XMLTABLE 변환 대상 |
| 4 | SCP0048_SAVE_PROJECTROUTE_WARRANTY | MERGE SCM_MST_SITE_ITEM 1건, 하위 SP 3건 EXEC. 하위 SP 3건 Oracle 변환 여부 확인 필요 |
| 5 | SCP0048_SAVE_PROJECTROUTE_WARRANTY | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 배열 분할 참조. 저장 파라미터 전달 형식 확인 필요 |
| 6 | SCP0048_GET_PROJECTROUTE_WARRANTY | FN_CHAR_TO_DATE, FN_GET_ITEM_NICKNAME Oracle 함수 존재 확인 필요 |
| 7 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | PlantSiteByDivision 분기에 STRING_SPLIT 참조 있음 |
| 8 | DM0000_GET_COMMON_SPREAD_TITLE | SCM_MST_SHEET_COLUMNS 의 SCP0048/Main 31행 이관 확인 필요 |

## 5. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0048_SAVE_PROJECTROUTE_WARRANTY | 쓰기 대상 테이블 5개, MERGE 1건, EXEC 3건, 배열 분할 참조 2건 |
| SCP0048_GET_PROJECTROUTE_WARRANTY | 참조 테이블 11개, 함수 3개, STRING_SPLIT 포함 |
| SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | 참조 테이블 8개, 분할 함수 3개 |
| SCM0001_GET_SITE_BY_DIVISION, SCM0001_GET_TEAM_BY_DIVISION, SCM0001_GET_CUSTOMER_BY_DIVISION | 참조 테이블 1~2개, XML 참조 |
| SCM0001_GET_DIVISION, DM0000_GET_COMMON_SPREAD_TITLE | 참조 테이블 1~2개, 함수 참조 없음 |

=== FILE: tobe_design.md ===
# SCP0048 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 라벨 | AS-IS 컨트롤 | 데이터 출처 | 연동 |
|---:|---|---|---|---|
| 1 | Plant Site | clbPlantSite | CommonDataList [PlantSiteByDivision], 바인딩 대상 확인 필요 | Division 변경 시 SetChangedControl(195) 재조회 |
| 2 | Valid | cboValid | CommonData.YesOrNo (InitControls:162) | 없음 |
| 3 | Operation Group | cboOperationGroup | 확인 필요 (LookupCommon:164 후보) | cboOperationGroup_SelectedIndexChanged 동작 확인 필요 |
| 4 | Model | txtItemId + btnItemId | btnItemId_Click(327) 결과 sItemId | 팝업 SCP0048_ItembyDivisionPopupEx 연결 줄 확인 필요 |
| 5 | Division | clbDivision | 확인 필요 | ClbDivision_SelectedIndexChanged |

- 순서는 메인 layoutControlItem 정의 순서임. Location 미추출이라 화면 위치 확인 필요.
- 팝업 조건: Division, Sales Site, Team, End Customer, Project, Model. Project 만 Enabled=true, 나머지 CheckedList 는 Enabled=false (InitControls 242~246).

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | API 후보 (SP) | 비고 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | 공통코드 YesOrNo, LookupCommon, PERIOD_, PlantSiteByDivision | PERIOD_ 사용처 확인 필요 |
| 조회 | FindButton > FindData:371 | SCP0048_GET_PROJECTROUTE_WARRANTY | |
| 저장 | SaveButton > SaveData:598 | SCP0048_SAVE_PROJECTROUTE_WARRANTY | 저장 뒤 FindData 재조회 |
| 행 추가 | InsertRow:453 | Division 목록 (BLUtils.GetDivisionWithoutEE) | 호출 SP 확인 필요 |
| ITEM_ID 셀 변경 | spdMain_Change:863, 872 | nick_name 조회, ElecRoutePlantByOperation | 호출 SP 확인 필요 |
| PLANT_SITE_ID 셀 변경, 클릭 | spdMain_Change:926, SpdMain_CellClick:976, 995 | ElecRoutePlantByOperation | division 빈값이면 빈 콤보 |
| 붙여넣기 | SpdMain_ClipboardPasted:703~714 | ElecRoutePlantByOperation | 처리 중 Changed 이벤트 해제 |
| Model 팝업 열기 | 팝업 Form_Load | DM0000_GET_COMMON_SPREAD_TITLE | |
| 팝업 조회 | 팝업 FindData:339 (FindButton, btnButtonList, txtItemID Enter) | SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | |
| 팝업 Division 변경 | GetDivisionbyScmSite:515 | SCM0001_GET_SITE_BY_DIVISION | |
| 팝업 Division, Team, End Customer 목록 | GetDivision:501, GetTeambyDivision:532, GetEndCustomerbyDivision:546 | SCM0001_GET_DIVISION, SCM0001_GET_TEAM_BY_DIVISION, SCM0001_GET_CUSTOMER_BY_DIVISION | 진입점 미연결. 구현 여부 확인 필요 |
| 팝업 행 더블클릭 | spdMain_CellDoubleClick | 없음 | 선택 값 반환 동작 확인 필요 |

## 3. division별 Grid 변형

- Main 시트 표시 컬럼 14개, 14개 division 같음. division별 컬럼 변형 없음.
- division 값은 PLANT_SITE_ID 콤보 조회 인자로 쓰임. 운영그룹 인자 "W" 와 cboOperationGroup 값 중 선택 조건은 확인 필요 (spdMain_Change 872, 926).

## 4. 권한 (C/R/U/D)

- TB_FX_GroupMenuAuth 에 SCP0048 4행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. 행 값은 dbmeta CSV 확인 필요.
- 코드에 있는 버튼 처리 메서드: FindButton, SaveButton, EditButton(270), InsertRow(453). 삭제 메서드는 추출되지 않음.
- TB_FX_SearchCondition 8행, TB_FX_Favorite 2행 있음.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | btnItemId_Click 의 팝업 호출 여부와 반환 값 전달 방식 |
| 2 | ElecRoutePlantByOperation, GetDivisionWithoutEE 호출 SP |
| 3 | Operation Group 콤보 데이터 출처 |
| 4 | PERIOD_ 공통코드 사용처 |
| 5 | 팝업 진입점 미연결 메서드 3개 (GetDivision, GetTeambyDivision, GetEndCustomerbyDivision) 구현 여부 |
| 6 | ItemPopup 시트 컬럼 정의 |
| 7 | NICK_NAME 컬럼 값 설정 위치 |
| 8 | TB_FX_GroupMenuAuth 4행의 권한 값 |
