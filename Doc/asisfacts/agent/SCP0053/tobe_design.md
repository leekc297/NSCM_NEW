# SCP0053 TO-BE 설계

## 1. 조회조건
| 컨트롤 | 라벨 원문 | 형태 | 필수 | 비고 |
|---|---|---|---|---|
| cboDivision | Division* | 단일 콤보 | Y (라벨 * 표시) | 변경 시 ClbDivision_SelectedIndexChanged 처리 |
| clbPlantSite | Plant Site | 다중 선택 | 확인 필요 | 값 CODE. 변경 시 ClbPlantSite_SelectedIndexChanged 처리 |
| txtModelID | Model | 여러 줄 입력 + 팝업 버튼 btnItemId | 확인 필요 | 팝업 결과 sItemId 입력 |
| txtParentID | Parent Item | 여러 줄 입력 | 확인 필요 | |
| txtChildID | Child Item | 여러 줄 입력 | 확인 필요 | |
| ucbAltBOM | Alter BOM | 체크박스 | 확인 필요 | SP 파라미터 매핑 확인 필요 |

- 저장 조회조건 TB_FX_SearchCondition 27건 있음

## 2. 액션별 API 후보
| 액션 | AS-IS 경로 | API 후보 | 비고 |
|---|---|---|---|
| 조회 | FindButton > Find_Data > FindData_Main | SCP0053_GET_SCP_BOM 조회 API | |
| 저장 | SaveButton > SaveData_Main | SCP0053_SAVE_SCP_BOM 저장 API | ERR_MESSAGE 반환 처리 |
| 저장 후 재조회 | SaveData_Main > FindData_Main | SCP0053_GET_SCP_BOM 조회 API | |
| 편집 | EditButton | 엔드포인트 없음 | 시트 편집 상태 전환. 동작 확인 필요 |
| Model 팝업 | btnItemId_Click | 확인 필요 | 팝업 화면ID 미확인 |
| Plant Site 변경 | ClbPlantSite_SelectedIndexChanged | 엔드포인트 없음 | |
| Division 변경 | ClbDivision_SelectedIndexChanged | 엔드포인트 없음 | 동작 확인 필요 |
| 셀 편집, 붙여넣기 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed, SpdMain_ClipboardPasted | 엔드포인트 없음 | 변경 행 표시 처리. 동작 확인 필요 |

## 3. division별 Grid 변형
- 시트 SCP BOM 1개, 14개 division 표시 컬럼 18개로 같음
- division별 분기 코드 0건
- 메타 숨김 컬럼 9개(BOM_LEVEL, CHILD_ITEM, CHILD_MATERIAL, CHILD_MATERIAL_NAME, DIVSION_ID, PARENT_MATERIAL, PARENT_MATERIAL_NAME, PLANT_CD, SCP_YN)는 TO-BE 메타에서 숨김 유지

## 4. 권한
- TB_FX_GroupMenuAuth 14건, TB_FX_ProgramInfo 1건, TB_FX_MenuItemInfo 1건 있음
- 그룹별 C/R/U/D 값은 미추출. 확인 필요
- 버튼 진입점: FindButton, SaveButton, EditButton
- OnShown:669 에서 NowGroupID, USER_ID 사용

## 5. 미확정 사항
| 항목 | 내용 |
|---|---|
| 화면명 | 폼 Text "Tac Time". 메뉴명 확인 필요 |
| 수정 가능 컬럼 | 저장 대상 컬럼 미추출 |
| ucbAltBOM 파라미터 | SP 인자 매핑 미추출 |
| spdExcept_Sheet1 | 사용처 미확인 |
| btnItemId 팝업 | 팝업 화면ID 미확인 |
| 컬럼 순서 | SCM_MST_SHEET_COLUMNS 정렬 컬럼 미추출 |
| FN_NEXT_DAY, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 전환본 존재 여부 미확인 |
