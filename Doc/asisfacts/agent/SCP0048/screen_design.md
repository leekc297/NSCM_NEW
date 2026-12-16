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
