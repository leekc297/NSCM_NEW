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
