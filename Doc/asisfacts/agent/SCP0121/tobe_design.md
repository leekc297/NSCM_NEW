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
