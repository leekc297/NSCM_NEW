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
