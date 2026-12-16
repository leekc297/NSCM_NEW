# SCP0130 TO-BE 설계 입력

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 값 원천 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 콤보 | 확인 필요 | SelectedIndexChanged 연결 |
| 2 | Plan Group | clbPlanGroup | 다중 선택 | 확인 필요 | SelectedIndexChanged 연결 |
| 3 | Plant Site | clbSite | 다중 선택 | 확인 필요 | CopyPlantSite 가 CODE, NAME 읽음 |
| 4 | Child Material / Material | clbChildMaterial | 다중 선택 | 확인 필요 | 활성 시트에 따라 라벨 바뀜 |
| 5 | Parent Model | txtItemId + btnItemId | 여러 줄 입력 + 버튼 | btnItemId_Click | 버튼은 시트에 따라 표시, 숨김 |
| 6 | From Date | datePicker | 날짜 | 없음 | ValueChanged 연결 |
| 7 | Valid | cboValid | 콤보 | CommonData.YesOrNo | |

- 표 순서는 Designer 컨트롤 선언 순서와 다를 수 있어 위치 확인 필요.
- SCP0130_GET_SEARCH_INFO 가 SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM 을 읽음. 조회조건 1~5 목록 원천 후보이며 컨트롤별 대응은 확인 필요.
- FindData_Main 596, 597, 599, 602 줄에서 GetCheckedListValue 4회 호출함. 어느 컨트롤 값인지 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 처리 | 호출 API 후보 |
|---|---|---|
| 화면 진입 | Form_Load → InitControls | CommonData.YesOrNo 공통코드 조회 |
| 시트 전환 | SpdMain_ActiveSheetChanged → GetSearchInfo | SCP0130_GET_SEARCH_INFO |
| 조회 (Virtual BOM 시트) | FindButton → FindData_Main | SCP0130_GET_VIRTUAL_BOM |
| 조회 (Scheduled Reciept Information 시트) | FindButton → FindData_Main | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| 저장 (Virtual BOM) | SaveButton → SaveData:952 | SCP0130_SVAE_VIRTUAL_BOM, 저장 후 재조회 |
| 저장 (Scheduled Reciept Information) | SaveButton → SaveData:1223 | SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, 저장 후 재조회 |
| 편집 | EditButton:537 GetSheetInfo | 처리 내용 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 서버 호출 없음 확인. Refresh* 메서드 호출 여부 확인 필요 |
| Plan Group 변경 | CboPlanGroup_SelectedIndexChanged | 서버 호출 없음 확인. Refresh* 메서드 호출 여부 확인 필요 |
| Parent Model 버튼 | btnItemId_Click | txtItemId.Text 설정, itemId 출처 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | Plan Group NAME → CODE 변환을 FE 에서 처리함 |
| From Date 변경 | DatePicker_ValueChanged | 확인 필요 |
| Grid 셀 클릭, 더블클릭, 스크롤 | spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 확인 필요 |

- 시트별 SP 선택 방식(FindData_Main:619 한 줄, SaveData 952/1223)은 활성 시트 기준으로 정리함. AS-IS 분기 조건 원문 확인 필요.
- 서버 호출 없음 확인 = Fact Pack 엔드포인트 목록에 해당 핸들러 경로 없음.

## 3. division별 Grid 변형

- 변형 없음. 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 Scheduled Reciept Information 13컬럼, Virtual Bom 14컬럼 표시함.
- 코드 분기 판단불가 0건임.
- 시트 2개를 탭 2개로 구성하고 초기 탭은 Virtual BOM 임.

## 4. 권한

| 메타 테이블 | 화면ID 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | C/R/U/D 값 미확인 |
| TB_FX_ProgramInfo | 1 | 미확인 |
| TB_FX_MenuItemInfo | 1 | 미확인 |
| TB_FX_Favorite | 1 | 미확인 |

- 코드에 있는 버튼 메서드: FindButton, SaveButton, EditButton.
- 별도 삭제 버튼 메서드 없음. 저장 SP 2개에 DELETE 문이 있어 행 삭제는 저장 시 처리되는 구조로 확인됨. 화면에서 삭제 표시하는 방식은 확인 필요.

## 5. 미확정 사항

| No | 항목 |
|---:|---|
| 1 | 메뉴 표시명. 폼 Text "Integration PSI", 프로젝트명 ScheduledRecieptInformation |
| 2 | .sln 미등록 프로젝트의 운영 사용 여부 |
| 3 | 저장 시 SP 2개 호출 조건 |
| 4 | SpdMain_ActiveSheetChanged 분기별 시트 대응 (btnItemId 표시, Child Material 라벨) |
| 5 | 핸들러 7개 본문과 Refresh* 메서드 4개 호출 관계 |
| 6 | PRE_KEY_VALUES 컬럼 화면 표시 여부 |
| 7 | 메타 시트명 "Virtual Bom" 과 코드 "Virtual BOM" 대소문자 처리 |
| 8 | TB_FX_GroupMenuAuth 3행 권한 값 |
| 9 | STRING_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 의 Oracle 대응 방식 |
| 10 | usrButton1 용도 |
| 11 | BE API 이름. SP 철자 SVAE, RECIEPT 를 유지할지 결정 필요 |
