# SCP0110 TO-BE 설계 입력

## 1. 조회조건
| 순번 | 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 데이터 소스 |
|---:|---|---|---|---|
| 1 | Division | cboDivision | 콤보 | 확인 필요 |
| 2 | Operation Group | cboOperationGroup | 콤보 | 확인 필요 |
| 3 | Group Name | txtGroupName | 텍스트 | 없음 |
| 4 | Project | txtProject + btnProject | 다건 텍스트 + 팝업 | 팝업 화면 확인 필요 |
| 5 | Model | txtItemId + btnItemId | 다건 텍스트 + 팝업 | 팝업 화면 확인 필요 |

- 조건값 읽기: GetCheckedListValue 를 DefineProperty:151, RefreshModelList:212, InitSpread:283·284, FindData_Main_Sub:382·383, FindData_Sub:558 에서 호출함
- 공통코드 콤보 소스 2종: LineByOperation(DefineProperty:152), LookupCommon(InitControls:201)
- dbo.TB_FX_SearchCondition 에 SCP0110 행 6건 있음. 컬럼값 확인 필요

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 핸들러 | 호출 순서 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | CommonDataList[LineByOperation] → CommonDataList[LookupCommon] → SCP0110_GET_MODEL_LIST | 공통코드 조회 2건, 모델 목록 조회 1건 |
| 조회 | FindButton > FindData_Main_Sub | SCP0110_GET_GROUP_MASTER → SCP0110_GET_MODEL_LIST | 그룹 조회, 모델 목록 조회 |
| 그룹 더블클릭 | SpdMain_CellDoubleClick > FindData_Sub | SCP0110_GET_MODEL_LIST | 모델 목록 조회 |
| 저장 | SaveButton > SaveData | SCP0110_SAVE_GROUP_MASTER → SCP0110_SAVE_MODEL_LIST → SCP0110_GET_MODEL_LIST → SCP0110_GET_GROUP_MASTER → SCP0110_GET_MODEL_LIST | 그룹 저장, 모델 저장, 재조회 |
| 편집 | EditButton | spdMain, spdSub 중 포커스 Spread 의 시트 정보 얻음 (333, 349) | FE 처리, API 없음 |
| Project 팝업 | btnProject_Click | txtProject.Text = sProject (988) | 팝업 화면 확인 필요 |
| Model 팝업 | btnItemId_Click | txtItemId.Text = sItemId (1010) | 팝업 화면 확인 필요 |
| 상세 Grid 붙여넣기 | SpdSub_ClipboardPasted | 확인 필요 | FE 처리 |
| 상세 Grid 콤보 변경 | SpdSub_ComboSelChange | 확인 필요 | FE 처리 |

- 저장 전 SaveData 가 dtGroupMaster 의 CODE, NAME(674~675)과 dtModelListAll 의 PROJECT_CODE, GROUP_ID(849~850)를 읽음. 검증 규칙 내용은 확인 필요
- FindData_Main(498)은 진입점 미연결. API 후보에서 뺌

## 3. division별 Grid 변형
| 시트 | 표시 컬럼 | division 차이 |
|---|---|---|
| Group Name | DIVISION_ID, GROUP_ID, GROUP_NAME, ONLY_STOCK, OPERATION_GROUP (PRE_KEY_VALUES 숨김) | 14개 division 같음 |
| Model List | DIVISION_ID, GROUP_ID, ITEM_ID, PROJECT_CODE, PROJECT_NAME | 14개 division 같음 |

- 컬럼 정의는 SCM_MST_SHEET_COLUMNS 메타(11행)로 만듦. 코드 분기 0건

## 4. 권한 (C/R/U/D)
- dbo.TB_FX_GroupMenuAuth 에 SCP0110 행 4건 있음. 그룹별 C/R/U/D 값은 Fact Pack 에 없음. 확인 필요
- dbo.TB_FX_MenuItemInfo 1건, dbo.TB_FX_ProgramInfo 1건, dbo.TB_FX_Favorite 1건 있음
- 화면 버튼: FindButton, SaveButton, EditButton 확인됨. 행 추가, 삭제 버튼은 확인 필요

## 5. 미확정 사항
| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | SP 4개 입력 파라미터와 구분자 문자열 형식 | SP 원문, SaveData 본문 |
| 2 | Division, Operation Group 콤보 소스 연결 | InitControls, DefineProperty 본문 |
| 3 | 그룹 더블클릭 시 넘기는 키 컬럼 | FindData_Sub 본문 |
| 4 | Project, Model 팝업 화면ID | btnProject_Click, btnItemId_Click 본문 |
| 5 | 그룹 삭제 시 상세(SCP_MST_ITEM_GROUP_DETAIL) 처리 | SCP0110_SAVE_GROUP_MASTER 원문 |
| 6 | SaveButton:362 SaveData 의 PersonalSettingPopup.SaveData 매칭 | 파서 결과와 소스 대조 |
| 7 | GROUP_NAME, OPERATION_GROUP 라벨의 "*" 표시와 필수 검증 연결 | 메타 컬럼값, SaveData 본문 |
| 8 | 메뉴 권한 4건 값 | TB_FX_GroupMenuAuth 조회 |
