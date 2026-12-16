# SCP0002 TO-BE 설계 입력

## 1. 조회 조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 선택 | 값 출처 | 연쇄 |
|---:|---|---|---|---|---|
| 1 | 확인 필요 (항목명 Division) | cboDivision | 단일 | 확인 필요 | 변경 시 SetChangedControl → RefreshOperationByBuilding |
| 2 | Plant Site | clbPlantSite | 다중 | 확인 필요 (RefreshPlantSiteByDivision:173) | 변경 시 RefreshOperationByBuilding |
| 3 | Building | clbBuilding | 다중 | 확인 필요 (RefreshBuildingByPlantSite:181) | 변경 시 RefreshOperationByBuilding |
| 4 | Operation | clbOperation | 다중 | CommonDataList code=LocationGroupByCapa 로 봄, 확인 필요 | ClbOperation_SelectedIndexChanged 처리 확인 필요 |
| 5 | Line | clbLine | 다중 | 확인 필요 (RefreshLine:189~192, RefreshtLineByPlantPacker:210~211) | 없음 |
| 6 | Valid | cboValid | 단일 | YesOrNo (InitControls:146) | 없음 |

- 조회 조건 연쇄 순서: Division → Plant Site → Building → Operation → Line.
- 시트 탭 전환 시 SetChangedControl_Osp 가 조건 목록을 바꿈. Packer 탭 Line 목록은 RefreshtLineByPlantPacker 사용으로 봄, 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 | 비고 |
|---|---|---|---|
| 화면 진입 | Form_Load → InitControls | 공통코드 YesOrNo, LocationGroupByCapa | Plant 탭 활성 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 공통코드 LocationGroupByCapa | |
| Plant Site 변경 | ClbPlantSite_SelectedIndexChanged | 공통코드 LocationGroupByCapa | |
| Building 변경 | ClbBuilding_SelectedIndexChanged | 공통코드 LocationGroupByCapa | |
| 탭 전환 | SpdMain_ActiveSheetChanged | 공통코드 LocationGroupByCapa | |
| 조회 (Plant 탭) | FindButton → Find_Data → FindData_Plant | SCP0002_GET_LINE_MASTER | 분기 조건 확인 필요 |
| 조회 (Packer 탭) | FindButton → Find_Data → Find_Packer | SCP0002_GET_LINE_MASTER_OSP | 분기 조건 확인 필요 |
| 행 추가 (Packer 탭) | Insert_Row | 없음 | SCM_SITE_ID 콤보 셀, 시트 잠금 시 실행 안 함 |
| 저장 | SaveButton → Save_Data | SCP0002_SAVE_LINE_MASTER_OSP, 저장 뒤 재조회 | Packer 데이터만 저장 |
| 편집 | EditButton | 없음 | ActiveSheetIndex != 0 일 때 GetSheetInfo. 처리 확인 필요 |
| Grid 콤보 선택 | SpdMain_ComboSelChange | 없음 | 처리 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 | 처리 확인 필요 |

## 3. division별 Grid 변형

- 14개 division 표시 컬럼 수 동일함. Plant 12, Packer 8.
- division 기준 코드 분기 0건.
- Line Master 시트는 메타 17행만 있고 코드 미참조임. TO-BE 시트 생성 대상에서 제외 여부 결정 필요.

## 4. 권한 관련 사실

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 13 | 그룹별 메뉴 권한. C/R/U/D 값 미추출, 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_SearchCondition | 98 | 사용자 조회 조건 저장값 |
| TB_FX_Favorite | 7 | 즐겨찾기 |
| SCM_MST_TITLESET_USER | 12 | 사용자 타이틀셋 |
| SCM_ADM_DB_SCRIPT_BACKUP | 4 | DB 스크립트 백업 |

- 버튼은 FindButton, SaveButton, EditButton 3개 추출됨. 행 추가, 삭제 버튼 이름은 확인 필요.
- Insert_Row:607 은 siMain.IsLock 이 false 일 때만 실행함.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | YesOrNo 공통코드 SP, 테이블 |
| 2 | Find_Data 탭별 분기 조건, 저장 뒤 재조회 범위 |
| 3 | Plant 탭 편집, 저장 가능 여부 |
| 4 | Packer 행 삭제 처리 방식 |
| 5 | Division 라벨 원문 |
| 6 | clbPlantSite, clbBuilding, clbLine 값 출처 |
| 7 | SpdMain_ComboSelChange, SpdMain_ClipboardPasted, ClbOperation_SelectedIndexChanged 처리 내용 |
| 8 | Line Master 메타 17행 폐기 여부 |
| 9 | 메타 컬럼 표시 순서, AddSheet 인자 1, 1, 30 의미 |
| 10 | TB_FX_GroupMenuAuth 13행 C/R/U/D 값 |
