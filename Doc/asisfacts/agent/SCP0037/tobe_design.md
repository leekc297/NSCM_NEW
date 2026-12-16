# SCP0037 TO-BE 설계 입력

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 데이터 | 비고 |
|---:|---|---|---|---|---|
| 1 | Plant Site | clbPlantSite | 다중 선택 | 미추출 | GetCheckedListValue 로 CODE 읽음 |
| 2 | 라벨 미추출 | cboDivision | 단일 콤보 | 미추출 | 변경 시 ClbDivision_SelectedIndexChanged |
| 3 | Site Item Valid | cboValid | 단일 콤보 | biz:CommonData.YesOrNo | InitControls:178 DataBind |
| 4 | Material | txtItemId + btnItemId | 여러 줄 입력 + 버튼 | 없음 | 버튼 클릭 시 txtItemId.Text 설정 |
| 5 | LT Operation | cboLTOperation | 단일 콤보 | dtOperationLT (LookupCommon) | 변경 시 INV_FLAG 표시 전환 |

- 순번은 controls.csv 순서 기준. 화면 좌우 순서 확인 필요.
- FindData 가 323, 324, 327, 355줄에서 GetCheckedListValue 로 조건 값을 읽음. SP 파라미터 이름은 미추출.
- TB_FX_SearchCondition 50행은 조회조건 저장값. 컨트롤별 대응 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load → InitControls | biz:CommonData.YesOrNo | 공통 콤보 조회 (YesOrNo) |
| 화면 열기 | 필드 50, 55줄 | biz:CommonData.CommonDataList (PlantSiteByDivision, LookupCommon) | 공통 콤보 조회 2건 |
| 조회 | FindButton → FindData | SCP0037_GET_OPERATION_LT | 조회 API 1건 |
| 저장 | SaveButton → SaveData → FindData | SCP0037_SAVE_OPERATION_LT → SCP0037_GET_OPERATION_LT | 저장 API 1건, 저장 뒤 조회 API 재호출 |
| 행 추가 | InsertRow | 없음 | FE 처리. 394, 395줄에서 조건 값 읽어 기본값 설정 추정, 확인 필요 |
| 수정 | EditButton | 없음 | FE 처리. 277줄 GetSheetInfo 호출 |
| Division, LT Operation 변경 | ClbDivision_SelectedIndexChanged | 없음 | FE 처리. INV_FLAG 표시 전환 |
| 신규 행 셀 클릭 | SpdMain_CellClick | 없음 | FE 처리. SCM_SITE_ID, DIVISION_ID 셀 콤보 |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 | FE 처리. DIVISION_ID 빈값이면 SCM_SITE_ID 콤보 비움 |
| 셀 콤보 변경 | SpdMain_ComboSelChange | 미추출 | 확인 필요 |
| 키 입력 | SpdMain_KeyPress | 미추출 | 확인 필요 |
| Material 버튼 | btnItemId_Click | 미추출 | itemId 출처 확인 필요 |

- API 경로, 메서드 이름은 TO-BE 명명 규약(`.claude/rules/01-be.md`) 기준으로 정함.

## 3. division별 Grid 변형

- 시트 Operation LT 1개, 컬럼 13개.
- 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 컬럼 구성 같음.
- 표시 차이는 LT Operation 값 1개로 결정함. "PRE_INSP" 이면 INV_FLAG 표시, 그 외 숨김.
- 신규 행 SCM_SITE_ID 콤보는 LT Operation 값으로 4개 분기함("SLITTING"/"PRE_INSP", "OSP_LT", "CTP_LT", 그 외). 분기별 데이터 필터 조건은 미추출.

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0037 13행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 버튼 진입점 | FindButton, SaveButton, EditButton, InsertRow |
| 삭제 버튼 | Fact Pack 에 없음 |
| 셀 잠금 | SpdMain_CellClick 이 siMain.IsLock(siMain.SheetName) == false 일 때만 셀 콤보 설정 |

- 그룹별 C/R/U/D 값은 미추출. TB_FX_GroupMenuAuth 원문 확인 필요.
- 삭제 기능 존재 여부 확인 필요. SAVE SP 가 MERGE 만 쓰고 DELETE 참조 없음.

## 5. 미확정 사항

| 번호 | 내용 |
|---:|---|
| 1 | cboDivision 라벨, 데이터 출처 |
| 2 | clbPlantSite 데이터 출처 |
| 3 | 조회조건 화면 순서 |
| 4 | GET, SAVE SP 파라미터 목록 |
| 5 | Grid 컬럼 표시 순서, 편집 가능 컬럼 |
| 6 | SpdMain_ComboSelChange, SpdMain_KeyPress 동작 |
| 7 | btnItemId_Click 의 itemId 출처(팝업 여부) |
| 8 | 필드 50, 55, 56줄 공통 데이터 호출 시점 |
| 9 | 그룹별 C/R/U/D 권한 값 |
| 10 | 삭제 기능 존재 여부 |
| 11 | AddSheet 인자 1, 1, 30 의미 |
| 12 | SCM_SITE_ID 콤보 분기별 데이터 필터 조건 |
