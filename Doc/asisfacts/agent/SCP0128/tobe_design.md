# SCP0128 TO-BE 설계 입력

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 필수 표시 | 값 전달 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 콤보 | 라벨에 * 있음 | 확인 필요 |
| 2 | Plan Group | clbPlanGroup | 다중 선택 | 없음 | GetCheckedListValue CODE |
| 3 | SCM Site | clbSite | 다중 선택 | 없음 | GetCheckedListValue CODE |
| 4 | Stage | cboStage | 단일 콤보 | 없음 | 확인 필요 |
| 5 | Model | txtItemId + btnItemId | 여러 줄 입력 + 버튼 | 없음 | txtItemId.Text |
| 6 | Type | cboType | 단일 콤보 | 없음 | 확인 필요 |
| 7 | Valid | cboValid | 단일 콤보 | 없음 | 확인 필요 |
| 8 | Period* | dCalendar | 기간 | 라벨에 * 있음 | 확인 필요 |

- 순번은 controls.csv 기준이 아님. 화면 배치 순서 확인 필요
- FindData_Main:404, 405, 411 에서 GetCheckedListValue 3회 호출함. 대상 컨트롤 확인 필요
- 콤보 데이터 원천: YesOrNo 1건만 추출됨(InitControls:176). 나머지 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 로드 | Form_Load → InitControls:176 | biz:CommonData.YesOrNo | 공통코드 조회 API |
| 조회 | FindButton → FindData_Main:432 | SCP.SCP0128_GET_SAFETY_STOCK | 조회 API 1개, SP SCP0128_GET_SAFETY_STOCK |
| 저장 | SaveButton → SaveData | SCP.SCP0128_GET_SEARCH_INFO (205), SCP.SCP0128_SAVE_SAFETY_STOCK (800), SCP.SCP0128_GET_SAFETY_STOCK (432) | 저장 API 1개, SP SCP0128_SAVE_SAFETY_STOCK. GET_SEARCH_INFO 위치는 확인 필요 |
| 행 추가 | Insert_Row:511 | 없음 | 클라이언트 행 추가. 진입 버튼 확인 필요 |
| 편집 | EditButton:368 | 없음 | 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 없음 | 연쇄 조건 갱신. RefreshPlanGroupByDivision:255, RefreshSiteByDivision:262, RefreshStageByDivision:278 연결 확인 필요 |
| Model 버튼 | btnItemId_Click:1107 | 없음 | 입력 팝업 → txtItemId 반영 |
| Grid 붙여넣기 | SpdMain_ClipboardPasted:1123 | 없음 | Plan Group NAME → CODE 변환 |
| Grid 셀 클릭, 더블클릭, 스크롤 | spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 없음 | 동작 확인 필요 |

## 3. Division별 Grid 변형 요약

| 시트 | 변형 |
|---|---|
| Safety Stock | 14개 division 16컬럼 같음. 코드 분기 0건 |

## 4. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 3행. 그룹, 권한 값 미추출 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 화면 버튼 | FindButton(R), SaveButton(C/U/D, SP 한 개에서 I/U/D 처리), EditButton, Insert_Row |
| 화면 코드 권한 분기 | 미추출 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 폼 Text "Integration PSI" 와 메뉴명 대조 |
| 2 | SaveButton:379 SaveData 매칭(PersonalSettingPopup.SaveData) 재확인 |
| 3 | 저장 흐름 안 GET_SEARCH_INFO, SAVE, 재조회 순서 |
| 4 | Plan Group, SCM Site, Stage, Type 데이터 원천 |
| 5 | Division 변경 연쇄 갱신 범위 |
| 6 | Period, Valid, Type, Stage 의 SP 파라미터 매핑 |
| 7 | usrButton1 사용 여부 |
| 8 | Grid 컬럼 순서, PRE_KEY_VALUES 표시 여부 |
| 9 | TB_FX_GroupMenuAuth 3행 권한 값 |
| 10 | 3개 SP 본문의 STRING_SPLIT 외 MSSQL 키워드 잔존 여부 |
