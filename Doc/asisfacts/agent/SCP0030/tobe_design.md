# SCP0030 TO-BE 설계 입력

## 1. 조회 조건

| 순번 | AS-IS 컨트롤 | 라벨 원문 | 유형 | 값 수집 | 데이터 소스 |
|---:|---|---|---|---|---|
| 1 | clbDivision | Division | 다중 선택 | GetCheckedListValue (getDivision:246) | 미확인 |
| 2 | clbPlanGroup | Plan Group | 다중 선택 | 확인 필요 | 미확인 |
| 3 | clbFromSite | From Site | 다중 선택 | 확인 필요 | 미확인 |
| 4 | clbToSite | To Site | 다중 선택 | 확인 필요 | 미확인 |
| 5 | clbTransMode | Trans Mode | 다중 선택 | 확인 필요 | dtTransMode (LookupCommon) 연결 확인 필요 |
| 6 | clbIncoterms | Incoterms | 다중 선택 | 확인 필요 | dtIncoterms (LookupCommon) 연결 확인 필요 |
| 7 | cboValidYN | BOD Item Valid | 단일 콤보 | 확인 필요 | dtValidYN (YesOrNo) 연결 확인 필요 |
| 8 | txtItemId | Model | 여러 줄 입력 + 버튼 btnItemId | btnItemId_Click 값 대입 | 미확인 |
| 9 | txtNickName | Nick Name | 텍스트 | 확인 필요 | 없음 |

- FindData_Main 645~649, 652 줄에서 GetCheckedListValue 6건 호출. 다중 선택 컨트롤 6개(clbDivision, clbPlanGroup, clbFromSite, clbToSite, clbTransMode, clbIncoterms)와 1:1 대응 여부 확인 필요
- 순번은 controls.csv 선언 순서와 다름. 화면 배치 순서는 LayoutControl 좌표 미추출로 확인 필요
- TB_FX_SearchCondition 72행 있음. 저장된 조회 조건 기본값 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 조회 | FindButton > FindData_Main | SCP0030_GET_BOD_ITEM | BOD ITEM 조회 API |
| 조회 | FindButton > FindData_Sub | SCP0030_GET_BOD_EXCLUDED_ITEM | Excluded Item 조회 API |
| 저장 (BOD ITEM) | SaveButton > SaveData_Main > FindData_Main | SCP0030_SAVE_BOD_ITEM → SCP0030_GET_BOD_ITEM | BOD ITEM 저장 API, 저장 뒤 재조회 |
| 저장 (Excluded Item) | SaveButton > SaveData_Sub > FindData_Sub | SCP0030_SAVE_BOD_EXCLUDED_ITEM → SCP0030_GET_BOD_EXCLUDED_ITEM | Excluded Item 저장 API, 저장 뒤 재조회 |
| 조회 조건 정보 | GetSearchInfo | SCP0130_GET_SEARCH_INFO | 진입점 확인 필요 |
| 공통코드 | dtIncoterms, dtTransMode | CommonData.CommonDataList (LookupCommon) | 공통 콤보 API |
| 공통코드 | dtValidYN | CommonData.YesOrNo | 공통 Y/N 콤보 |
| 행 추가 | Insert_Row | 없음 | Grid 행 추가 (582줄에서 Division 값 사용 여부 확인 필요) |
| Model 버튼 | btnItemId_Click | 미추출 | 팝업 여부 확인 필요 |
| 셀 더블클릭 | SpdMain_CellDoubleClick | 미추출 (OPERATION_GROUP 읽음) | 확인 필요 |
| Division 변경 | cboDivision_SelectedIndexChanged | 미추출 | 하위 조건 재조회 여부 확인 필요 |
| 시트 전환 | SpdMain_ActiveSheetChanged, spdSub_ActiveSheetChanging, spdMain_SheetTabClick | 미추출 | 변경 행 확인 처리 여부 확인 필요 |

- SaveButton 경로가 SaveData_Main, SaveData_Sub 2개임. 활성 시트 기준으로 하나만 호출하는지 둘 다 호출하는지 확인 필요

## 3. division별 Grid 변형

| 시트 | 표시 컬럼 | division 14개 차이 | 숨김 컬럼 |
|---|---:|---|---|
| BOD ITEM | 32 | 없음 | MERGE_DATE, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, RANK, SEQ |
| Excluded Item | 14 | 없음 | 없음 |

- 메타 DIVISION_ID 분기 0건, 코드 division 분기 0건
- 라벨 끝 '*' 컬럼: BOD ITEM 2개 (FROM*, TO*), Excluded Item 5개 (From*, To*, BOD ID*, Division*, Model*). 필수 입력 표시 여부 확인 필요
- 숨김 컬럼 ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD 는 저장 시 원래 키 값 전달 용도 여부 확인 필요

## 4. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 12행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 코드 권한 분기 | 추출 0건 |
| 버튼별 C/R/U/D 값 | 미확인 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | GetSearchInfo(SCP0130_GET_SEARCH_INFO) 호출 시점 |
| 2 | dtIncoterms, dtTransMode, dtValidYN 과 조회 조건 컨트롤 연결 |
| 3 | SCP0030_GET_BOD_ITEM 동적 SQL 참조 테이블과 반환 컬럼 |
| 4 | SpdMain_CellDoubleClick 의 dtItem 조회 SP 와 OPERATION_GROUP 사용처 |
| 5 | btnItemId_Click 팝업 화면과 반환 값 |
| 6 | 저장 시 시트 2개 처리 순서 |
| 7 | AddSheet 인자 35, 60 의미 |
| 8 | Excluded Item 의 PRE_KEY_VALUES 표시 여부 (메타 VISIBLE_FLAG Y) |
| 9 | TB_FX_GroupMenuAuth 12행의 그룹별 권한 값 |
