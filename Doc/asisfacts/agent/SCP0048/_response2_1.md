=== FILE: business_analysis.md ===
# SCP0048 업무분석서

## 1. 업무 목적과 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0048 |
| 메인 폼 | SCP0048_ProjectRoute_Warranty, Text "SCP0048_ProjectRoute_Warranty" |
| 팝업 폼 | SCP0048_ItembyDivisionPopupEx, Text "Model by DivisionPopup" |
| 업무 목적 | Division, Plant Site, Model 기준으로 Project Route Warranty 행을 조회하고 저장함. 업무 정의 원문은 Fact Pack 에 없어 확인 필요 |
| 저장 대상 | SCM_MST_SITE_ITEM은 MERGE, SCM_MST_SITE_ITEM_PRIORITY는 UPDATE와 INSERT |
| 이력, 로그 | SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH에 INSERT함 |
| 그리드 | Main 시트 31개 컬럼(표시 14, 숨김 17)과 팝업 ItemPopup 시트 |
| 소스 범위 | SCP0048_ProjectRoute_Warranty.cs 1775줄, SCP0048_ProjectRoute_Warranty.Designer.cs 496줄, POPUP\SCP0048_ItembyDivisionPopupEx.cs 564줄, POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs 606줄, Properties\AssemblyInfo.cs 37줄 |
| 엔드포인트 | 10개. 진입점에 연결된 것 7개, 진입점 미연결 3개 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 메인 화면 열기 | Form_Load > InitControls. `biz:CommonData.YesOrNo`(162), `biz:CommonData.CommonDataList` code=LookupCommon(164), code=PERIOD_ 또는 PERIOD_DEFAULT(169), SetChangedPeriod(427), SetChangedControl code=PlantSiteByDivision(195) 호출함. CreateSpread:206에서 Main 시트를 만들고 InitSpread:217 SetSheetHeaderColumn으로 메타 컬럼을 만듦 | cboValid에 YesOrNo 목록 바인딩됨. Main 시트 헤더 표시됨 |
| 2 | 메인 Division 변경 | ClbDivision_SelectedIndexChanged > SetChangedControl:195, `biz:CommonData.CommonDataList` code=PlantSiteByDivision 호출함 | Plant Site 목록 다시 조회됨. 바인딩 대상이 clbPlantSite인지 확인 필요 |
| 3 | Model 버튼 btnItemId 클릭 | btnItemId_Click. 327줄에서 txtItemId.Text = sItemId 설정함 | 팝업 SCP0048_ItembyDivisionPopupEx를 여는 줄은 추출되지 않음. 확인 필요 |
| 4 | 팝업 열기 | 팝업 Form_Load > CreateSpread > InitSpread > GetSpdTitle:422, `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` 호출함 | ItemPopup 시트 헤더 생성됨. txtItemID에 sItemId 설정됨(InitControls:237) |
| 5 | 팝업 조회 | 팝업 FindButton, btnButtonList_UsrButtonList_Click_Detected, txtItemID_KeyDown 셋 중 하나로 FindData:339 진입. `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx` 호출 뒤 InitSpread > GetSpdTitle:422 호출함 | ItemPopup 시트에 Model 목록 표시됨 |
| 6 | 팝업 Division 변경 | clbDivision_SelectedIndexChanged > GetDivisionbyScmSite:515, `SCM.SCM0001_GET_SITE_BY_DIVISION` 호출함 | Sales Site 목록 조회됨. clbDivision은 InitControls:242에서 Enabled=false로 설정됨 |
| 7 | 팝업 행 더블클릭 | spdMain_CellDoubleClick | 엔드포인트 없음. 선택 값 반환 동작 확인 필요 |
| 8 | 메인 조회 | FindButton > FindData:371, `SCP.SCP0048_GET_ProjectRoute_Warranty` 호출함 | Main 시트에 결과 표시됨 |
| 9 | 행 추가 | InsertRow:453. siMain 잠금 아님, SheetName == "Main"일 때 DIVISION_ID 셀을 콤보로 바꿈 | DIVISION_ID 콤보에 BLUtils.GetDivisionWithoutEE(false, "") 결과 표시됨 |
| 10 | ITEM_ID 셀 입력 | spdMain_Change. 863줄에서 drs[0]["nick_name"]을 읽고 872줄에서 PLANT_SITE_ID 콤보를 다시 설정함 | PLANT_SITE_ID 콤보 갱신됨. NICK_NAME 컬럼 반영 여부 확인 필요 |
| 11 | PLANT_SITE_ID 셀 클릭 | SpdMain_CellClick. 967줄에서 spdMain_Change 해제, 976줄 또는 995줄에서 콤보 설정, 1008줄에서 재연결함 | division이 빈값이면 빈 콤보, 값이 있으면 ElecRoutePlantByOperation 콤보 |
| 12 | 셀 붙여넣기 | SpdMain_ClipboardPasted. 703줄에서 spdMain_Change 해제, 712줄 콤보 설정, 714줄 재연결함 | 붙여넣은 PLANT_SITE_ID 셀 콤보 갱신됨 |
| 13 | Operation Group 변경 | cboOperationGroup_SelectedIndexChanged | 엔드포인트 없음. 동작 확인 필요 |
| 14 | 저장 | SaveButton > SaveData:598, `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty` 호출 뒤 FindData:371 재호출함 | 저장 후 Main 시트 재조회됨 |

## 3. 업무 흐름도

```
[메인 열기]
 Form_Load → InitControls → YesOrNo, LookupCommon, PERIOD_, PlantSiteByDivision 조회 → CreateSpread → InitSpread(Main)
[조회 조건 입력]
 clbDivision 변경 → ClbDivision_SelectedIndexChanged → PlantSiteByDivision 재조회
 btnItemId 클릭 → btnItemId_Click → 팝업 SCP0048_ItembyDivisionPopupEx 연결 확인 필요 → txtItemId.Text = sItemId
   [팝업]
   Form_Load → GetSpdTitle(DM0000_GET_COMMON_SPREAD_TITLE)
   조회 → FindData → SCM0002_GET_ITEM_BY_DIVISION_POPUPEx → GetSpdTitle
   clbDivision 변경 → GetDivisionbyScmSite → SCM0001_GET_SITE_BY_DIVISION
   행 더블클릭 → spdMain_CellDoubleClick → 반환 동작 확인 필요
[조회]
 FindButton → FindData → SCP0048_GET_PROJECTROUTE_WARRANTY → Main 시트 표시
[편집]
 InsertRow → DIVISION_ID 콤보
 ITEM_ID 입력 → spdMain_Change → nick_name 읽기 → PLANT_SITE_ID 콤보
 PLANT_SITE_ID 클릭, 입력, 붙여넣기 → PLANT_SITE_ID 콤보
[저장]
 SaveButton → SaveData → SCP0048_SAVE_PROJECTROUTE_WARRANTY → FindData 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 조건 | 근거 |
|---:|---|---|---|
| R01 | 저장 뒤 재조회함 | SaveData 처리 후 | SaveButton > SaveData > FindData:371 |
| R02 | DIVISION_ID 셀을 콤보로 만듦 | siMain != null, siMain.IsLock(siMain.SheetName) == false, siMain.SheetName == "Main" | InsertRow:453, BLUtils.GetDivisionWithoutEE(false, "") |
| R03 | ITEM_ID 변경 시 PLANT_SITE_ID 콤보를 다시 만듦 | e.Column == ITEM_ID, pItemId 값 있음, drs.Length != 0, division != "" | spdMain_Change:872 |
| R04 | PLANT_SITE_ID 변경 시 콤보를 다시 만듦 | e.Column == PLANT_SITE_ID, division != "", pItemId != "" | spdMain_Change:926 |
| R05 | PLANT_SITE_ID 콤보 운영그룹 인자로 "W" 또는 pOperationGroup을 씀 | 둘 중 고르는 조건은 추출되지 않음. 확인 필요 | spdMain_Change:872, 926 |
| R06 | PLANT_SITE_ID 클릭 시 division이 빈값이면 빈 콤보를 씀 | fps != null, siMain.IsLock("Main") == false, siMain.IsLockCell == false, division 빈값 | SpdMain_CellClick:976 |
| R07 | PLANT_SITE_ID 클릭 시 division이 있으면 ElecRoutePlantByOperation 콤보를 씀 | R06과 같은 잠금 조건, division 값 있음 | SpdMain_CellClick:995 |
| R08 | 붙여넣은 PLANT_SITE_ID 셀 콤보를 다시 만듦 | 셀 Text != "", 컬럼이 PLANT_SITE_ID, division != "", pItemId != "" | SpdMain_ClipboardPasted:712 |
| R09 | 붙여넣기와 셀 클릭 처리 중에는 spdMain_Change를 해제함 | 703~714줄, 967~1008줄 | events.csv -=, += |
| R10 | 팝업 조건 중 txtProject만 입력할 수 있음 | clbDivision, clbScmSite, clbTeam, clbEndCustomer Enabled=false, txtProject Enabled=true | 팝업 InitControls:242~246 |
| R11 | 팝업 조건 설정에 로그인 그룹을 씀 | UserInfoContext.Current.NowGroupID 읽음 | 팝업 InitControls:217, 223, 230 |
| R12 | 그리드 필수 표기 컬럼 7개 | 라벨에 * 있음: Division*, Model*, Plant Site*, Priority*, FROM*, TO*, Valid* | grid_effective.csv. 저장 전 필수값 검사 코드는 추출되지 않아 확인 필요 |
| R13 | 날짜 컬럼 FROM_YYYYMMDD, TO_YYYYMMDD와 숨김 원본 ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, ORG_VALID_YN을 함께 가짐 | 변경 전 값 비교 용도 확인 필요 | grid_effective.csv |
| R14 | 조회 SP가 날짜 변환과 Nick Name 함수를 씀 | FN_CHAR_TO_DATE, FN_GET_ITEM_NICKNAME 참조 | SCP0048_GET_PROJECTROUTE_WARRANTY |
| R15 | 저장 SP가 배열 분리 값을 씀 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | SCP0048_SAVE_PROJECTROUTE_WARRANTY |

날짜 범위 검사, 버킷 규칙, 중복 검사는 Fact Pack 에 없어 확인 필요.

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 위치 | 진입 연결 |
|---|---|---|---|---|---|
| `SCP.SCP0048_GET_ProjectRoute_Warranty` | SCP0048_GET_PROJECTROUTE_WARRANTY | SCP_MST_TACT_TIME, SCM_MST_LINE_SN, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT. 함수 FN_CHAR_TO_DATE, FN_GET_ITEM_NICKNAME, STRING_SPLIT | 없음 | 메인 FindData:371 | FindButton, SaveButton 뒤 재조회 |
| `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty` | SCP0048_SAVE_PROJECTROUTE_WARRANTY | SCM_MST_SITE_ITEM | MERGE SCM_MST_SITE_ITEM, UPDATE/INSERT SCM_MST_SITE_ITEM_PRIORITY, INSERT SCM_SYS_LOG_BATCH, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H. EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST | 메인 SaveData:598 | SaveButton |
| `biz:CommonData.YesOrNo` | 없음 | DB 보강 없음 | 없음 | 메인 InitControls:162, 필드 dtYesOrNo:47 | 162는 Form_Load, 47은 미연결 |
| `biz:CommonData.CommonDataList` code=LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 메인 InitControls:164 | Form_Load |
| `biz:CommonData.CommonDataList` code=PERIOD_ 또는 PERIOD_DEFAULT | 확인 필요 | DB 보강 없음 | 없음 | 메인 InitControls:169, SetChangedPeriod:427 | Form_Load |
| `biz:CommonData.CommonDataList` code=PlantSiteByDivision | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE. 함수 STRING_SPLIT | 없음 | 메인 SetChangedControl:195 | Form_Load, ClbDivision_SelectedIndexChanged |
| `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | DM0000_GET_COMMON_SPREAD_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | 팝업 GetSpdTitle:422 | 팝업 Form_Load, FindData 뒤 |
| `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx` | SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_PROJECT, SCM_MST_SITE, DM_MST_ITEM_SINGLE_V, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL. 함수 STRING_SPLIT, UF_FX_STRING_SPLITFORIN, UF_FX_STRING_SPLIT | 없음 | 팝업 FindData:339 | FindButton, btnButtonList_UsrButtonList_Click_Detected, txtItemID_KeyDown |
| `SCM.SCM0001_GET_SITE_BY_DIVISION` | SCM0001_GET_SITE_BY_DIVISION | SCM_MST_SITE. XML VALUE, NODES 참조 | 없음 | 팝업 GetDivisionbyScmSite:515 | clbDivision_SelectedIndexChanged |
| `SCM.SCM0001_GET_DIVISION` | SCM0001_GET_DIVISION | SCM_MST_DIVISION | 없음 | 팝업 GetDivision:501 | 미연결 |
| `SCM.SCM0001_GET_TEAM_BY_DIVISION` | SCM0001_GET_TEAM_BY_DIVISION | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO. XML VALUE, NODES 참조 | 없음 | 팝업 GetTeambyDivision:532 | 미연결 |
| `SCM.SCM0001_GET_CUSTOMER_BY_DIVISION` | SCM0001_GET_CUSTOMER_BY_DIVISION | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO. XML VALUE, NODES 참조 | 없음 | 팝업 GetEndCustomerbyDivision:546 | 미연결 |

엔드포인트 목록 밖 호출: Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation)과 BLUtils.GetDivisionWithoutEE의 SP는 확인 필요.

## 6. division, 권한별 변형

| 구분 | 내용 |
|---|---|
| Main 시트 컬럼 | division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)의 표시 컬럼 수 14개로 같음 |
| 코드 분기 | division 값으로 컬럼 표시를 바꾸는 분기 0건. 판단불가 0건 |
| division 사용처 | PLANT_SITE_ID 콤보 인자(712, 872, 926, 995)와 DIVISION_ID 콤보(453). DIVISION_ID 목록 메서드명 GetDivisionWithoutEE. EE 제외 여부는 확인 필요 |
| 권한 메타 | TB_FX_GroupMenuAuth 4행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 값 확인 필요 |
| 그룹 | 팝업 InitControls 217, 223, 230줄에서 NowGroupID 읽음. 그룹별 결과 차이 확인 필요 |
| 기타 메타 | TB_FX_SearchCondition 8행, TB_FX_Favorite 2행, SCM_ADM_DB_SCRIPT_BACKUP 6행 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음. PR_SCM_SYS_LOG_BATCH는 저장 SP 안 로그 기록용 프로시저임.

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | btnItemId_Click에서 팝업을 여는 줄과 반환 값 전달 방식 | 327줄 txtItemId.Text 설정만 추출됨 |
| 2 | 팝업 clbDivision 목록 로드 경로 | GetDivision:501 진입점 미연결 |
| 3 | GetTeambyDivision:532, GetEndCustomerbyDivision:546 사용 여부 | 진입점 미연결. clbTeam, clbEndCustomer Enabled=false |
| 4 | ElecRoutePlantByOperation, GetDivisionWithoutEE 호출 SP | 엔드포인트 목록에 없음 |
| 5 | LookupCommon(164) 바인딩 컨트롤 | 대상 컨트롤 미추출. cboOperationGroup 후보 |
| 6 | PERIOD_ 공통코드(169, 427) SP와 사용처 | DB 보강 없음. 기간 컨트롤 없음 |
| 7 | 운영그룹 인자 "W"와 pOperationGroup 선택 조건 | spdMain_Change:872, 926 |
| 8 | NICK_NAME 컬럼 값 설정 위치 | spdMain_Change:863 nick_name 읽기만 추출됨 |
| 9 | SaveButton:240의 PersonalSettingPopup.SaveData 호출 | 화면 SaveData:598과 대상 다름 |
| 10 | spdMain_CellDoubleClick, cboOperationGroup_SelectedIndexChanged 동작 | 엔드포인트 없음 |
| 11 | 저장 전 필수값, 날짜 검사와 메시지 문구 | Fact Pack 에 메시지 추출 없음 |
| 12 | 권한 4행 값과 버튼 노출 | TB_FX_GroupMenuAuth 행 값 미추출 |
| 13 | 팝업 502줄 호출은 주석 처리되어 현행 기능에서 제외함 | commented_calls.csv 1건 |

=== FILE: screen_design.md ===
# SCP0048 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0048 |
| 화면명 | SCP0048_ProjectRoute_Warranty |
| 팝업 | SCP0048_ItembyDivisionPopupEx, 제목 "Model by DivisionPopup" |
| 도메인 | SCP Master |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 값 미추출 |
| 그리드 구성 | META 프레임워크 기반, 코드에서 셀 콤보 변경 |
| 시트 | 메인 Main, 팝업 ItemPopup |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 0건. 메인과 팝업 둘 다 usrConditionPanel1(Dock Top)과 spdMain(Dock Fill) 2단 구성임.

### 2-1. 메인 SCP0048_ProjectRoute_Warranty

```
this
├─ usrConditionPanel1   Dock=Top   1093x48   HidePanel        상 8.4%  (48/574)
│  └─ usrLayoutControl2  Dock=Fill  1093x48
│     └─ layoutControlGroup2  1093x49   [조회조건 1줄, 항목 폭 합계 1073]
│        ├─ layoutControlItem2   "Plant Site"       222x29  Control=clbPlantSite      161x21
│        ├─ layoutControlItem11  라벨 없음           43x29  Control=btnItemId          39x25
│        ├─ layoutControlItem9   "Valid"            101x29  Control=cboValid           67x20
│        ├─ emptySpaceItem1      빈 칸              107x29
│        ├─ layoutControlItem1   "Operation Group"  184x29  Control=cboOperationGroup  84x20
│        ├─ layoutControlItem3   "Model"            228x29  Control=txtItemId         189x20
│        └─ layoutControlItem4   "Division"         188x29  Control=clbDivision       140x21
└─ spdMain              Dock=Fill  1093x526                     하 91.6%  (526/574)
   └─ spdMain_Sheet1    시트 Main
별도: usrLayoutControl1 Dock=Fill 657x184, layoutControlGroup1 657x184, parent 미추출
버튼: FindButton, SaveButton, EditButton, InsertRow 프레임워크 버튼. 위치 확인 필요
```

항목 순서는 Designer 정의 순서임. Location 미추출이라 화면 좌우 순서 확인 필요.

### 2-2. 팝업 SCP0048_ItembyDivisionPopupEx

```
this
├─ usrConditionPanel1   Dock=Top   1384x65   HidePanel        상 13.8%  (65/470)
│  └─ usrLayoutControl2  Dock=Fill  1384x65
│     └─ layoutControlGroup2  1384x78   [조회조건 2줄]
│        ├─ layoutControlItem1  라벨 없음       243x24  Control=btnButtonList   239x20
│        ├─ lblDivision         "Division"      319x24  Control=clbDivision     263x21
│        ├─ emptySpaceItem2     빈 칸           243x24
│        ├─ emptySpaceItem1     빈 칸          1364x10
│        ├─ Team                Text 미추출     424x24  Control=clbTeam         376x21
│        ├─ lblDivision2        "End Customer"  378x24  Control=clbEndCustomer  284x21
│        ├─ lblScmSite          "Sales Site"    319x24  Control=clbScmSite      250x21
│        ├─ lblProject          "Project"       424x24  Control=txtProject      368x21
│        └─ layoutControlItem2  "Model"         378x24  Control=txtItemID       331x20
└─ spdMain              Dock=Fill  1384x405                     하 86.2%  (405/470)
   └─ spdMain_Sheet1    시트 ItemPopup
별도: usrLayoutControl1 Dock=Fill 657x184, layoutControlGroup1 657x184, parent 미추출
```

폭 계산: 243 + 319 + 378 + 424 = 1364로 emptySpaceItem1 폭과 같음. 한 줄에 4칸씩 2줄 배치로 계산됨. 줄별 항목 배정은 Location 미추출로 확인 필요.

## 3. 컨트롤 명세

| 폼 | 컨트롤명 | 타입 | 라벨 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| 메인 | usrLayoutControl1 | UsrLayoutControl | 없음 | Dock Fill, 657x184 | 해당 없음 | 없음 | 미사용 여부 확인 필요 |
| 메인 | usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| 메인 | usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| 메인 | clbPlantSite | UsrCheckedList | "Plant Site" | PlantSiteByDivision 목록. 바인딩 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| 메인 | btnItemId | UsrButton | 없음 | 없음 | 해당 없음 | btnItemId_Click | 팝업 열기 버튼 |
| 메인 | cboValid | UsrComboBox | "Valid" | YesOrNo 목록, CODE와 NAME 바인딩 | 확인 필요 | 없음 | Wijmo ComboBox |
| 메인 | cboOperationGroup | UsrCombo | "Operation Group" | 데이터 출처 확인 필요 | 확인 필요 | cboOperationGroup_SelectedIndexChanged | Wijmo ComboBox |
| 메인 | txtItemId | TextBox | "Model" | btnItemId_Click:327에서 sItemId 설정 | 확인 필요 | 없음 | 텍스트 입력 |
| 메인 | clbDivision | UsrCheckedList | "Division" | 목록 출처 확인 필요 | 확인 필요 | ClbDivision_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | spdMain | FpSpread | 없음 | Dock Fill, 1093x526 | 해당 없음 | SpdMain_CellClick, spdMain_CellDoubleClick. dsdm Changed는 spdMain_Change | Wijmo FlexGrid |
| 메인 | spdMain_Sheet1 | SheetView | 없음 | 시트 Main | 해당 없음 | 없음 | FlexGrid 데이터 영역 |
| 팝업 | usrLayoutControl1 | UsrLayoutControl | 없음 | Dock Fill, 657x184 | 해당 없음 | 없음 | 미사용 여부 확인 필요 |
| 팝업 | usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| 팝업 | usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| 팝업 | clbDivision | UsrCheckedList | "Division" | Enabled=false | 확인 필요 | clbDivision_SelectedIndexChanged | Wijmo MultiSelect, 비활성 |
| 팝업 | clbScmSite | UsrCheckedList | "Sales Site" | Enabled=false | 확인 필요 | 없음 | Wijmo MultiSelect, 비활성 |
| 팝업 | clbTeam | UsrCheckedList | Text 미추출, 항목 이름 Team | Enabled=false | 확인 필요 | 없음 | Wijmo MultiSelect, 비활성 |
| 팝업 | clbEndCustomer | UsrCheckedList | "End Customer" | Enabled=false | 확인 필요 | 없음 | Wijmo MultiSelect, 비활성 |
| 팝업 | txtProject | UsrMultiLineEditor | "Project" | Enabled=true | 확인 필요 | 없음 | 여러 줄 입력 |
| 팝업 | txtItemID | TextBox | "Model" | 메인에서 받은 sItemId | 확인 필요 | txtItemID_KeyDown | 텍스트 입력, 키 입력 조회 |
| 팝업 | btnButtonList | UsrButtonList | 없음 | 없음 | 해당 없음 | btnButtonList_UsrButtonList_Click_Detected | 버튼 묶음 |
| 팝업 | spdMain | FpSpread | 없음 | Dock Fill, 1384x405 | 해당 없음 | spdMain_CellDoubleClick | Wijmo FlexGrid |
| 팝업 | spdMain_Sheet1 | SheetView | 없음 | 시트 ItemPopup | 해당 없음 | 없음 | FlexGrid 데이터 영역 |

## 4. 그리드 명세

### 4-1. Main 시트

메타 출처 SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0048, SHEET_NAME Main, 31행. 컬럼 순서는 SORT_ORDER_NO 미추출로 확인 필요. 타입, 폭, 정렬, 잠금은 CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG 값 미추출로 확인 필요.

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division* | 콤보 | META, 코드 InsertRow:453 | 14종 기본 | 확인 필요 |
| SCM_SITE_ID | Sales Site Code | 확인 필요 | META | 14종 기본 | 확인 필요 |
| PROJECT_CODE | Project | 확인 필요 | META | 14종 기본 | 확인 필요 |
| ITEM_ID | Model* | 확인 필요 | META | 14종 기본 | 입력 시 spdMain_Change 동작 |
| NICK_NAME | Nick Name | 확인 필요 | META | 14종 기본 | 확인 필요 |
| PLANT_SITE_ID | Plant Site* | 콤보 | META, 코드 712, 872, 926, 976, 995 | 14종 기본 | 셀 잠금 아닐 때 콤보 설정 |
| PRIORITY | Priority* | 확인 필요 | META | 14종 기본 | 확인 필요 |
| FROM_YYYYMMDD | FROM* | 확인 필요 | META | 14종 기본 | 확인 필요 |
| TO_YYYYMMDD | TO* | 확인 필요 | META | 14종 기본 | 확인 필요 |
| VALID_YN | Valid* | 확인 필요 | META | 14종 기본 | 확인 필요 |
| CREATED_BY | Created By | 확인 필요 | META | 14종 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14종 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 14종 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14종 기본 | 확인 필요 |
| ACTION_FLAG_DIV | ACTION_FLAG_DIV | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | 확인 필요 | META | 14종 숨김, 7개 | 해당 없음 |
| OPERATION_GROUP | OPERATION_GROUP | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| OPERATION_GROUP_NAME | Operation Group | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| ORG_VALID_YN | ORG_VALID_YN | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| PLANT_SITE_ID_B | PLANT_SITE_ID_B | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| PRIORITY_SEQ | priority seq | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| ROW_COLOR_INDEX | ROW_COLOR_INDEX | 확인 필요 | META | 14종 숨김 | 해당 없음 |
| TACT_TIME_FLAG | Tact Time Flag | 확인 필요 | META | 14종 숨김 | 해당 없음 |

HARDCODED 컬럼 0개. 헤더 스타일 Designer 406~409줄: HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General.

### 4-2. ItemPopup 시트

CreateSpread:258 AddSheet로 만들고 InitSpread:269 CreateSheetHeaderColumn이 GetSpdTitle 결과로 헤더를 만듦. 컬럼 목록과 PROGRAM_ID 값 확인 필요. 헤더 스타일은 팝업 Designer 520~523줄로 메인과 같음.

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 메인 열기 | Form_Load | InitControls, CreateSpread, InitSpread | `biz:CommonData.YesOrNo`, `biz:CommonData.CommonDataList` code=LookupCommon, PERIOD_, PlantSiteByDivision | cboValid 목록, Main 시트 헤더 |
| 메인 Division 변경 | ClbDivision_SelectedIndexChanged | SetChangedControl:195 | `biz:CommonData.CommonDataList` code=PlantSiteByDivision | Plant Site 목록 |
| Operation Group 변경 | cboOperationGroup_SelectedIndexChanged | 동작 확인 필요 | 없음 | 확인 필요 |
| Model 버튼 | btnItemId_Click | 327줄 txtItemId.Text = sItemId | 없음. 팝업 연결 확인 필요 | txtItemId |
| 조회 | FindButton | FindData:371 | `SCP.SCP0048_GET_ProjectRoute_Warranty` | Main 시트 |
| 저장 | SaveButton | SaveData:598 → FindData:371 | `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty`, `SCP.SCP0048_GET_ProjectRoute_Warranty` | 저장 후 Main 재조회 |
| 행 추가 | InsertRow | 453줄 DIVISION_ID 콤보 | 없음. GetDivisionWithoutEE SP 확인 필요 | DIVISION_ID 콤보 |
| 셀 값 변경 | spdMain_Change | ITEM_ID 변경 863, 872. PLANT_SITE_ID 변경 926 | 없음. ElecRoutePlantByOperation SP 확인 필요 | PLANT_SITE_ID 콤보 |
| 셀 클릭 | SpdMain_CellClick | 976 빈 콤보, 995 ElecRoutePlantByOperation 콤보 | 없음 | PLANT_SITE_ID 콤보 |
| 붙여넣기 | SpdMain_ClipboardPasted | 703 해제, 712 콤보, 714 재연결. 배선 위치 확인 필요 | 없음 | PLANT_SITE_ID 콤보 |
| 메인 셀 더블클릭 | spdMain_CellDoubleClick | 동작 확인 필요 | 없음 | 확인 필요 |
| 팝업 열기 | Form_Load | CreateSpread > InitSpread > GetSpdTitle:422 | `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | ItemPopup 헤더 |
| 팝업 조회 버튼 | btnButtonList_UsrButtonList_Click_Detected | FindData:339 > InitSpread > GetSpdTitle:422 | `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx`, `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | ItemPopup 시트 |
| 팝업 Model 키 입력 | txtItemID_KeyDown | FindButton > FindData:339 | `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx`, `DM_H.DM0000_GET_COMMON_SPREAD_TITLE` | ItemPopup 시트 |
| 팝업 Division 변경 | clbDivision_SelectedIndexChanged | GetDivisionbyScmSite:515 | `SCM.SCM0001_GET_SITE_BY_DIVISION` | clbScmSite 목록 |
| 팝업 행 더블클릭 | spdMain_CellDoubleClick | 선택 값 반환 확인 필요 | 없음 | 확인 필요 |
| 진입점 미연결 | GetDivision:501 | 호출 경로 없음 | `SCM.SCM0001_GET_DIVISION` | clbDivision 목록 후보 |
| 진입점 미연결 | GetTeambyDivision:532 | 호출 경로 없음 | `SCM.SCM0001_GET_TEAM_BY_DIVISION` | clbTeam 목록 후보 |
| 진입점 미연결 | GetEndCustomerbyDivision:546 | 호출 경로 없음 | `SCM.SCM0001_GET_CUSTOMER_BY_DIVISION` | clbEndCustomer 목록 후보 |

## 6. 검증, 메시지

| 대상 | 조건 | 근거 |
|---|---|---|
| 행 추가 | siMain 잠금 아님, SheetName == "Main" | InsertRow:453 |
| PLANT_SITE_ID 클릭 | 시트 Main 잠금 아님, 셀 잠금 아님 | SpdMain_CellClick:976, 995 |
| PLANT_SITE_ID 콤보 | division, pItemId 값 있음 | spdMain_Change:926, SpdMain_ClipboardPasted:712 |
| 그리드 필수 표기 | DIVISION_ID, ITEM_ID, PLANT_SITE_ID, PRIORITY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN 라벨에 * | grid_effective.csv |
| 메시지 문구 | Fact Pack 에 추출 없음 | 확인 필요 |

## 7. 권한

| 구분 | 사실 |
|---|---|
| C | InsertRow:453 있음 |
| R | FindButton, FindData:371 있음 |
| U | SaveButton, SaveData:598, EditButton:270 있음 |
| D | 삭제 메서드 추출 안 됨 |
| 메타 | TB_FX_GroupMenuAuth 4행. 그룹별 버튼 값 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread, SetSheetHeaderColumn 메타 | Wijmo FlexGrid, SCM_MST_SHEET_COLUMNS 메타 31행 그대로 사용 |
| 행별 콤보 | 셀마다 SetCellTypeCombo로 DataTable 지정 | PLANT_SITE_ID 목록이 행의 division, ITEM_ID마다 달라 행 단위 DataMap 필요 |
| 이벤트 해제 | 붙여넣기, 셀 클릭 중 spdMain_Change 해제 | FlexGrid pasted, cellEditEnded 처리 중 재진입 막기 |
| 조건 컨트롤 | UsrCheckedList, UsrComboBox | Wijmo MultiSelect, ComboBox |
| SP 변환 | STRING_SPLIT, UF_FX_STRING_SPLITFORIN, UF_FX_STRING_SPLIT | Oracle 19c 분리 함수로 바꿈 |
| SP 변환 | SCM0001 계열 XML VALUE, NODES | Oracle XMLTABLE로 바꿈 |
| 저장 | MERGE SCM_MST_SITE_ITEM, 이력 PR 3개 | Oracle PKG 안 MERGE와 이력 호출 순서 유지 |
| 팝업 | 별도 Form | 모달 팝업 컴포넌트. 반환 값 연결 방식 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | btnItemId_Click 팝업 호출과 반환 값 |
| 2 | 팝업 조건 2줄의 항목 배정, clbTeam 라벨 |
| 3 | 메인 조회조건 좌우 순서 |
| 4 | Main 시트 컬럼 순서, 폭, 정렬, 잠금 |
| 5 | ItemPopup 시트 컬럼 |
| 6 | cboOperationGroup 데이터 출처와 변경 동작 |
| 7 | spdMain_CellDoubleClick 동작, 메인과 팝업 |
| 8 | 진입점 미연결 GetDivision, GetTeambyDivision, GetEndCustomerbyDivision 구현 여부 |
| 9 | 메시지 문구 |
| 10 | usrLayoutControl1 사용 여부 |

=== FILE: unit_test.md ===
# SCP0048 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0048-001 | 초기화 | 로그인 완료 | 메뉴에서 SCP0048 열기 | 없음 | cboValid에 YesOrNo CODE, NAME 목록 표시됨 | Form_Load, InitControls:162, `biz:CommonData.YesOrNo` |
| TC-SCP0048-002 | 초기화 | 로그인 완료 | SCP0048 열기 | 없음 | LookupCommon 공통코드 응답 수신함. 바인딩 컨트롤 확인 필요 | Form_Load, InitControls:164, `biz:CommonData.CommonDataList` code=LookupCommon, UP_FX_GetCommonDataList |
| TC-SCP0048-003 | 초기화 | 로그인 완료 | SCP0048 열기 | 없음 | PERIOD_ 또는 PERIOD_DEFAULT 코드 응답 수신함. 사용처 확인 필요 | Form_Load, InitControls:169, SetChangedPeriod:427, `biz:CommonData.CommonDataList` |
| TC-SCP0048-004 | 초기화 | 로그인 완료 | SCP0048 열기 | 없음 | clbPlantSite에 PlantSiteByDivision 목록 표시됨 | Form_Load, SetChangedControl:195, `biz:CommonData.CommonDataList` code=PlantSiteByDivision |
| TC-SCP0048-005 | 그리드 | 화면 열림 | spdMain 헤더 확인 | 없음 | 표시 컬럼 14개: Division*, Sales Site Code, Project, Model*, Nick Name, Plant Site*, Priority*, FROM*, TO*, Valid*, Created By, Creation Date, Last Updated By, Last Update Date | 시트 Main, InitSpread:217 SetSheetHeaderColumn, SCM_MST_SHEET_COLUMNS |
| TC-SCP0048-006 | 그리드 | 화면 열림 | spdMain 숨김 컬럼 확인 | 없음 | 숨김 17개: ACTION_FLAG_DIV, IS_PASS_N1~N7, OPERATION_GROUP, OPERATION_GROUP_NAME, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, ORG_VALID_YN, PLANT_SITE_ID_B, PRIORITY_SEQ, ROW_COLOR_INDEX, TACT_TIME_FLAG | 시트 Main, grid_effective.csv |
| TC-SCP0048-007 | division | 화면 열림 | clbDivision에서 Division 선택 변경 | Division 81 | clbPlantSite 목록 다시 조회됨 | ClbDivision_SelectedIndexChanged, SetChangedControl:195, `biz:CommonData.CommonDataList` code=PlantSiteByDivision |
| TC-SCP0048-008 | division | division 14종 사용자 준비 | division마다 로그인 후 SCP0048 열고 spdMain 헤더 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14종 표시 컬럼 14개로 같음 | 시트 Main, SCM_MST_SHEET_COLUMNS, grid_effective.csv |
| TC-SCP0048-009 | 조회 | 조회 대상 데이터 있음 | clbDivision, clbPlantSite, cboValid, cboOperationGroup, txtItemId 입력 후 조회 버튼 클릭 | Division 81, Valid Y | spdMain에 결과 행 표시됨 | FindButton, FindData:371, `SCP.SCP0048_GET_ProjectRoute_Warranty`, SCP0048_GET_PROJECTROUTE_WARRANTY, 시트 Main |
| TC-SCP0048-010 | 조회 | 없는 Model 값 준비 | txtItemId에 없는 값 입력 후 조회 | Model ZZZZ | spdMain 0행 표시됨. 오류 없음 | FindData:371, `SCP.SCP0048_GET_ProjectRoute_Warranty`, SCP0048_GET_PROJECTROUTE_WARRANTY |
| TC-SCP0048-011 | 조회 | SP 오류 상황 준비 | 조회 실행 | DB 연결 끊김 상태 | 오류 메시지 표시되고 spdMain 기존 값 유지됨. 문구 확인 필요 | `SCP.SCP0048_GET_ProjectRoute_Warranty`, SCP0048_GET_PROJECTROUTE_WARRANTY |
| TC-SCP0048-012 | 저장 | 조회 결과 있음 | spdMain에서 PRIORITY 수정 후 저장 버튼 클릭 | PRIORITY 2 | SCM_MST_SITE_ITEM_PRIORITY 갱신되고 FindData 재조회로 수정값 표시됨 | SaveButton, SaveData:598, `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty`, SCP0048_SAVE_PROJECTROUTE_WARRANTY, `SCP.SCP0048_GET_ProjectRoute_Warranty` |
| TC-SCP0048-013 | 저장 | 신규 행 입력 완료 | InsertRow로 행 추가, 필수 7개 입력 후 저장 | Division, Model, Plant Site, Priority, FROM, TO, Valid | SCM_MST_SITE_ITEM MERGE, SCM_MST_SITE_ITEM_PRIORITY INSERT, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH 행 생김 | `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty`, SCP0048_SAVE_PROJECTROUTE_WARRANTY, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST |
| TC-SCP0048-014 | 저장 | SP 오류 상황 준비 | 필수 컬럼 비운 행 저장 | PRIORITY 빈값 | 오류 메시지 표시되고 재조회하지 않음. 문구와 검사 위치 확인 필요 | `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty`, SCP0048_SAVE_PROJECTROUTE_WARRANTY |
| TC-SCP0048-015 | 그리드 | 시트 Main 잠금 아님 | 행 추가 후 DIVISION_ID 셀 클릭 | 없음 | DIVISION_ID 콤보에 GetDivisionWithoutEE 목록 표시됨. EE 포함 여부 확인 필요 | InsertRow:453, 시트 Main |
| TC-SCP0048-016 | 이벤트 | Division 값 있는 행 | spdMain ITEM_ID 셀에 Model 입력 | 존재하는 Model | nick_name 조회되고 PLANT_SITE_ID 콤보 다시 설정됨 | spdMain_Change:863, 872, 시트 Main |
| TC-SCP0048-017 | 이벤트 | Division, Model 값 있는 행 | spdMain PLANT_SITE_ID 셀 값 변경 | Plant Site 값 | PLANT_SITE_ID 콤보 다시 설정됨 | spdMain_Change:926 |
| TC-SCP0048-018 | 이벤트 | Division 빈 행, 셀 잠금 아님 | spdMain PLANT_SITE_ID 셀 클릭 | 없음 | 빈 콤보 표시됨 | SpdMain_CellClick:976 |
| TC-SCP0048-019 | 이벤트 | Division 있는 행, 셀 잠금 아님 | spdMain PLANT_SITE_ID 셀 클릭 | 없음 | ElecRoutePlantByOperation 목록 콤보 표시됨. 클릭 중 spdMain_Change 미실행 | SpdMain_CellClick:995, 967, 1008 |
| TC-SCP0048-020 | 그리드 | Division, Model 값 있는 행 | PLANT_SITE_ID 셀에 값 붙여넣기 | Plant Site 값 | 콤보 다시 설정되고 붙여넣기 중 spdMain_Change 미실행 | SpdMain_ClipboardPasted:703, 712, 714, spdMain_Change |
| TC-SCP0048-021 | 이벤트 | 화면 열림 | cboOperationGroup 값 변경 | Operation Group 값 | 동작 확인 필요 | cboOperationGroup_SelectedIndexChanged |
| TC-SCP0048-022 | 이벤트 | 조회 결과 있음 | 메인 spdMain 셀 더블클릭 | 없음 | 동작 확인 필요 | spdMain_CellDoubleClick, InitControls:176 |
| TC-SCP0048-023 | 이벤트 | 화면 열림 | btnItemId 클릭, 팝업에서 Model 선택 | Model 값 | txtItemId에 sItemId 표시됨. 팝업 연결 확인 필요 | btnItemId_Click:327 |
| TC-SCP0048-024 | 초기화 | btnItemId 클릭 | 팝업 열림 확인 | sItemId | ItemPopup 헤더 생성, txtItemID에 sItemId, clbDivision, clbScmSite, clbTeam, clbEndCustomer 비활성, txtProject 활성 | Form_Load, GetSpdTitle:422, `DM_H.DM0000_GET_COMMON_SPREAD_TITLE`, DM0000_GET_COMMON_SPREAD_TITLE |
| TC-SCP0048-025 | 조회 | 팝업 열림 | txtProject 입력 후 btnButtonList 조회 클릭 | Project 값 | 팝업 spdMain에 Model 목록 표시됨 | btnButtonList_UsrButtonList_Click_Detected, FindData:339, `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx`, SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| TC-SCP0048-026 | 조회 | 팝업 열림 | txtItemID에 Model 입력 후 키 입력 | Model 값 | 조회 실행되어 목록 표시됨. 키 조건 확인 필요 | txtItemID_KeyDown, FindData:339, `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx` |
| TC-SCP0048-027 | 조회 | 팝업 열림 | txtItemID에 없는 값 입력 후 조회 | Model ZZZZ | 팝업 spdMain 0행 표시됨. 오류 없음 | `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx`, SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| TC-SCP0048-028 | division | 팝업 열림 | clbDivision 값 변경 | Division 81 | clbScmSite 목록 다시 조회됨 | clbDivision_SelectedIndexChanged, GetDivisionbyScmSite:515, `SCM.SCM0001_GET_SITE_BY_DIVISION`, SCM0001_GET_SITE_BY_DIVISION |
| TC-SCP0048-029 | 이벤트 | 팝업 조회 결과 있음 | 팝업 spdMain 행 더블클릭 | 없음 | 선택 Model 반환 후 팝업 닫힘. 동작 확인 필요 | spdMain_CellDoubleClick, InitializeComponent:504 |
| TC-SCP0048-030 | 초기화 | 팝업 열림 | clbDivision 목록 출처 확인 | 없음 | 목록 출처 확인 필요. GetDivision 호출 경로 없음 | GetDivision:501, `SCM.SCM0001_GET_DIVISION`, SCM0001_GET_DIVISION |
| TC-SCP0048-031 | 초기화 | 팝업 열림 | clbTeam 목록 확인 | 없음 | clbTeam 비활성. 목록 출처 확인 필요 | GetTeambyDivision:532, `SCM.SCM0001_GET_TEAM_BY_DIVISION`, SCM0001_GET_TEAM_BY_DIVISION |
| TC-SCP0048-032 | 초기화 | 팝업 열림 | clbEndCustomer 목록 확인 | 없음 | clbEndCustomer 비활성. 목록 출처 확인 필요 | GetEndCustomerbyDivision:546, `SCM.SCM0001_GET_CUSTOMER_BY_DIVISION`, SCM0001_GET_CUSTOMER_BY_DIVISION |
| TC-SCP0048-033 | 권한 | 그룹별 사용자 4종 준비 | 그룹마다 SCP0048 열고 조회, 행 추가, 저장 버튼 확인 | TB_FX_GroupMenuAuth 4행 그룹 | 그룹별 버튼 노출이 TB_FX_GroupMenuAuth 값과 같음. 값 확인 필요 | FindButton, SaveButton, InsertRow, 시트 Main |
| TC-SCP0048-034 | 권한 | 그룹이 다른 사용자 2명 | 각 사용자로 팝업 열고 조건 확인 | NowGroupID 2종 | 조건 기본값 차이 확인 필요 | 팝업 InitControls:217, 223, 230, Form_Load |
