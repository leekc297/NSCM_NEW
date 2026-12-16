# SCP0129 TO-BE 설계 기초

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 데이터 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision (UsrCombo) | Y | 확인 필요 | 변경 시 ClbDivision_SelectedIndexChanged |
| 2 | Plan Group | clbPlanGroup (UsrCheckedList) | N | 후보 SCP0128_GET_SEARCH_INFO (SCP_OPMZ_PLAN_GR_M) | 다중 선택, Division 종속 (RefreshPlanGroupByDivision:256) |
| 3 | SCM Site | clbSite (UsrCheckedList) | N | 후보 SCP0128_GET_SEARCH_INFO (SCM_MST_SITE) | 다중 선택, Division 종속 (RefreshSiteByDivision:263) |
| 4 | Stage | cboStage (UsrComboBox) | N | 확인 필요 | Division 종속 (RefreshStageByDivision:279) |
| 5 | Model | txtItemId (UsrMultiLineEditor) + btnItemId | N | 팝업 반환값 itemId | btnItemId_Click:1061 |
| 6 | Valid | cboValid (UsrComboBox) | N | biz:CommonData.YesOrNo | Y/N |
| 7 | Period* | dCalendar (UsrDateRangePicker3) | Y | 기간 From~To | 기본값 확인 필요 |

- 필수 표시는 라벨 끝 '*' 기준임. 필수 검증 코드 위치는 확인 필요.
- TB_FX_SearchCondition 5행 내용 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | 호출 순서 | API 후보 (SP) |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | Valid 콤보 바인딩 | biz:CommonData.YesOrNo |
| 조회 | FindButton > FindData_Main | ChangeSheet → 조회 | SCP0129_GET_DEMAND_EXCEPTION |
| 저장 | SaveButton > SaveData | 저장 → GetSearchInfo → FindData_Main | SCP0129_SAVE_DEMAND_EXCEPTION → SCP0128_GET_SEARCH_INFO → SCP0129_GET_DEMAND_EXCEPTION |
| 행 추가 | Insert_Row:518 | 체크 목록 값 읽기 | API 없음. 진입 버튼 확인 필요 |
| 수정 | EditButton:379 | GetSheetInfo | API 없음 |
| Division 변경 | ClbDivision_SelectedIndexChanged | Plan Group, Site, Stage 갱신 | 확인 필요 |
| Model 팝업 | btnItemId_Click | 팝업 → txtItemId 입력 | 팝업 화면ID 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | Plan Group 이름 → CODE | API 없음, 화면 보관 dtPlanGroup 사용 |
| Grid 셀 이벤트 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick | 확인 필요 | 확인 필요 |

## 3. division별 Grid 변형

- 시트 1개 Demand Exception. 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 15개로 같음.
- MODEL_TYPE_CD 숨김. division 분기 코드 없음.
- 메타 SCM_MST_SHEET_COLUMNS 16행을 TO-BE 컬럼 메타로 옮기면 됨.

## 4. 권한 (C/R/U/D)

| 메타 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | 그룹별 권한 값 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 위치 확인 필요 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 정보 확인 필요 |

- 코드에서 쓰는 버튼: FindButton (R), SaveButton (C, U, D 저장 SP 1개로 처리), EditButton, Insert_Row (C).
- 삭제 전용 버튼 진입점은 추출되지 않음. 저장 SP 의 DELETE 가 어떤 행 상태에서 실행되는지 확인 필요.

## 5. 미확정 사항

| No | 항목 |
|---:|---|
| 1 | 화면 제목. 폼 Text "Integration PSI", 시트 이름 Demand Exception |
| 2 | Division, Stage 콤보 데이터 출처 |
| 3 | 화면 열기, Division 변경 때 SCP0128_GET_SEARCH_INFO 호출 여부 |
| 4 | SaveButton:390 SaveData 호출 대상 (화면 SaveData 와 PersonalSettingPopup.SaveData 해석 차이) |
| 5 | Model 팝업 화면ID |
| 6 | Grid 셀 유형, 콤보 데이터, 편집 가능 컬럼 |
| 7 | PRE_KEY_VALUES 표시 여부, 저장 SP 사용 방식 |
| 8 | usrButton1 사용 여부 |
| 9 | 3개 SP 파라미터, 결과셋 |
| 10 | Period 기본값, 필수 검증 메시지 원문 |
