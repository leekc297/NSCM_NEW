# SCP0022 TO-BE 설계 기초

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | TO-BE 컴포넌트 | 필수 | 값 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision (UsrCombo) | 단일 콤보 | Y (라벨 *) | Division 코드 |
| 2 | Plant Site | clbPlantSite (UsrCheckedList) | 다중 선택 콤보 | 확인 필요 | CODE 목록 |
| 3 | Material | txtItemId (UsrMultiLineEditor) + btnItemId | 여러 줄 입력 + 팝업 버튼 | 확인 필요 | 품목 ID 목록 |

- CboDivision_SelectedIndexChanged 가 Plant Site 목록을 다시 읽는지 미추출. 확인 필요
- 조회조건 저장값 TB_FX_SearchCondition 66행, 즐겨찾기 TB_FX_Favorite 52행 있음

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 조회 (상단) | FindButton → FindData_Main | SCP0022_GET_FORMATION | Formation 조회 API 1건 |
| 조회 (하단 탭 1) | FindButton → FindData_Except | SCP0022_GET_FORMATION_EXCEPT | Formation Except 조회 API 1건 |
| 조회 (하단 탭 2) | FindButton → FindData_ExceptLT | SCP0022_GET_FORMATION_EXCEPT_LT | Formation Except LT 조회 API 1건 |
| 저장 (상단) | SaveButton → SaveData_Main → FindData_Main | SCP0022_SAVE_FORMATION → SCP0022_GET_FORMATION | Formation 저장 API, 저장 뒤 재조회 |
| 저장 (하단 탭 1) | SaveButton → SaveExcept → FindData_Except | SCP0022_SAVE_FORMATION_EXCEPT → SCP0022_GET_FORMATION_EXCEPT | Formation Except 저장 API, 저장 뒤 재조회, ERR_MESSAGE 표시 |
| 저장 (하단 탭 2) | SaveButton → SaveExceptLT → FindData_ExceptLT | SCP0022_SAVE_FORMATION_EXCEPT_LT → SCP0022_GET_FORMATION_EXCEPT_LT | Formation Except LT 저장 API, 저장 뒤 재조회, ERR_MESSAGE 표시 |
| 편집 | EditButton | 없음 | 활성 Grid 편집 모드 전환 (FE 전용) |
| 품목 선택 | btnItemId_Click | 없음 | 품목 선택 팝업, 결과를 Material 입력에 넣음 |
| 하단 탭 전환 | SpdExcept_ActiveSheetChanging, SpdExcept_ActiveSheetChanged | 없음 | 탭 전환 처리. 변경 행 확인 로직 여부 확인 필요 |
| 셀 편집 | SpdMain_EditChange, SpdMain_EditModeOff, SpdExcept_EditChange, SpdExcept_EditModeOff, SpdMain_Changed, SpdExcept_Changed | 없음 | 변경 행 표시, 값 검증. 검증 규칙 미추출 |
| 상단 셀 클릭 | SpdMain_CellClick | 없음 | 처리 내용 확인 필요 |

- API 경로, Controller 메서드명은 미확정
- 1753줄 GET_FORMATION_EXCEPT 호출은 주석 처리됨. API 후보에 넣지 않음

## 3. Division별 Grid 변형

| 시트 | 표시 컬럼 | Division 차이 |
|---|---:|---|
| Formation | 15 | 없음 (14종 같음) |
| Formation Except | 14 | 없음 (14종 같음) |
| Formation Except LT | 19 | 없음 (14종 같음) |

- Division 분기 코드 0건. 메타 SCM_MST_SHEET_COLUMNS 55행 그대로 이관하면 됨
- Formation Except LT 의 ORG_* 5컬럼, plant_site_id 표시 여부는 AS-IS 실행 확인 뒤 메타 VISIBLE_FLAG 결정

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. 행별 C/R/U/D 값 미추출 |
| 화면 버튼 | FindButton, SaveButton, EditButton 추출. 행 추가, 삭제 버튼 미추출 |
| 삭제 처리 | SAVE_FORMATION_EXCEPT, SAVE_FORMATION_EXCEPT_LT SP 에 DELETE 문 있음. SAVE_FORMATION 에 DELETE 없음 |

- TB_FX_GroupMenuAuth 13행 원문 조회 뒤 TO-BE 메뉴 버튼 권한(menu-button-dynamic-fetch) 반영 필요

## 5. 미확정 사항

| No | 항목 | 확인 방법 |
|---:|---|---|
| 1 | 조회, 저장 버튼이 3시트 전체를 처리하는지 활성 시트만 처리하는지 | FindButton, SaveButton 본문 분기 확인 |
| 2 | Formation Except LT 숨김 컬럼 6개 표시 여부 | AS-IS 실행 화면 대조 |
| 3 | 품목 선택 팝업 화면ID | btnItemId_Click 본문 확인 |
| 4 | Plant Site 콤보 원천 SQL, Division 변경 시 재조회 여부 | CboDivision_SelectedIndexChanged 본문 확인 |
| 5 | 셀 편집 검증 규칙 (필수 * 컬럼: Start Date, End Date, Formation Yield(%), Characteristic Yield(%), Foramtion L/T (Days)) | SpdExcept_EditModeOff, SpdExcept_Changed 본문 확인 |
| 6 | SaveData_Main 오류 메시지 처리 | SaveData_Main 본문 확인 |
| 7 | usrButton1 용도 | Designer.cs 33, 101줄 이후 사용처 확인 |
| 8 | 그룹 권한 C/R/U/D 값 | TB_FX_GroupMenuAuth 13행 조회 |
