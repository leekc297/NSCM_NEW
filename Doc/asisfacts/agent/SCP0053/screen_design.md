# SCP0053 화면설계서

## 1. 화면 개요
| 항목 | 내용 |
|---|---|
| 화면ID | SCP0053 |
| 화면명 | 확인 필요. 폼 Text 원문 "Tac Time" |
| 메뉴 위치 | 확인 필요 |
| 클래스 | SCP0053_SCPBOM |
| 시트 | SCP BOM 1개 |
| Grid 구성 방식 | META(프레임워크) + 코드 표시 변경 4건 |
| 기능 버튼 진입점 | FindButton, SaveButton, EditButton |

## 2. 화면 레이아웃
SplitContainer 없음. Dock 과 controls.csv parent 체인 기준임.

```
this  SCP0053_SCPBOM  Text "Tac Time"
├─ [상 6.6%] usrConditionPanel1   Dock Top, 1267x38, UsrPanelType HidePanel
│   └─ usrLayoutControl2           Dock Fill, 1267x38, Text "usrLayoutControl2"
│       └─ layoutControlGroup2     1267x48
│          ┌────────────────────────────────────────────────────────────────────────────────────────────┐
│          │ Plant Site[clbPlantSite] 212 │ Division*[cboDivision] 204 │ Model[txtModelID] 221 │[btnItemId] 43│
│          │ Parent Item[txtParentID] 217 │ Child Item[txtChildID] 171 │ [ucbAltBOM "Alter BOM"] 116          │
│          │ 빈칸 emptySpaceItem2~7 : 10, 10, 11, 11, 11, 10                                             │
│          └────────────────────────────────────────────────────────────────────────────────────────────┘
└─ [하 93.4%] spdMain              Dock Fill, 1267x536
    └─ 시트 SCP BOM (spdMain_Sheet1)

배치 미확인: usrLayoutControl1  parent 없음, Dock Fill, 657x184, layoutControlGroup1 657x184
선언만 있음: spdExcept_Sheet1 (Designer.cs:59)
```

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | usrConditionPanel1 > usrLayoutControl2 | 한 줄 배치. 항목 순서는 LayoutControlItem 정의 순이며 Location 미추출로 확인 필요 |
| 버튼 | btnItemId | Model 팝업. 공통 툴바 FindButton, SaveButton, EditButton 위치 확인 필요 |
| 그리드 | spdMain | 시트 SCP BOM |
| 팝업 | btnItemId_Click 이 여는 팝업 | 화면ID 확인 필요 |

layoutControlGroup2 높이 48, 패널 높이 38로 다름. 화면 표시 높이 확인 필요.

## 3. 컨트롤 명세
| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당없음 | 없음 | 확인 필요. parent 없음 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 배치 영역 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | 확인 필요 | ClbPlantSite_SelectedIndexChanged | 다중 선택 콤보. 값 CODE |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y | ClbDivision_SelectedIndexChanged | 단일 선택 콤보 |
| txtModelID | UsrMultiLineEditor | "Model" | 없음 | 확인 필요 | 없음. btnItemId_Click 이 값 입력 | 여러 줄 입력 |
| btnItemId | UsrButton | 확인 필요. Text 미추출 | 없음 | 해당없음 | btnItemId_Click | 팝업 버튼 |
| txtParentID | UsrMultiLineEditor | "Parent Item" | 없음 | 확인 필요 | 없음 | 여러 줄 입력 |
| txtChildID | UsrMultiLineEditor | "Child Item" | 없음 | 확인 필요 | 없음 | 여러 줄 입력 |
| ucbAltBOM | UsrCheckBox | "Alter BOM" | 확인 필요 | 확인 필요 | 없음 | 체크박스 |
| spdMain | FpSpread | 없음 | 시트 SCP BOM | 해당없음 | SpdMain_EditModeOff, SpdMain_EditChange, spdMain_TextChanged, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasted, SpdMain_ActiveSheetChanged | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 없음 | 해당없음 | 없음 | FlexGrid 시트 SCP BOM |
| spdExcept_Sheet1 | SheetView | 없음 | 없음 | 해당없음 | 없음 | 확인 필요. 사용처 미확인 |
| dsdmMain | 확인 필요 | 없음 | 없음 | 해당없음 | SpdMain_Changed | 변경 행 관리 |
| this | Form | "Tac Time" | 없음 | 해당없음 | Form_Load | 화면 컴포넌트 |

## 4. 그리드 명세
시트 SCP BOM. 헤더 행 1, 메타 SCM_MST_SHEET_COLUMNS 27건, 14개 division 같음.

| No | 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DIVISION_ID | Div | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 2 | PLANT_ID | Plant Code | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 3 | MODEL_ID | Model | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 4 | MODEL_NAME | Model Name | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 5 | NLEVEL | BOM Level | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 6 | PARENT_ITEM_ID | Parent Item | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 7 | PARENT_ITEM_NAME | Parent Item Name | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 8 | CHILD_ITEM_ID | Child Item | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 9 | CHILD_ITEM_NAME | Child Item Name | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 10 | ALT_ID | Alt ID | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 11 | ALT_PRIORITY | Alt Priority | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 12 | SI_ALT_PRIORITY | Simulator Alt Priority | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 13 | SCP_PLAN_YN | SCP YN | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 14 | SI_SCP_YN | Simulator SCP YN | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 15 | COMMON_CELL_YN | Common Cell | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 16 | ECO_CODE | Eco Code | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 17 | EFF_START_DATE | Effective Start Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 18 | EFF_END_DATE | Effective End Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 19 | BOM_LEVEL | BOM Level | 확인 필요 | META | 14개 숨김 | 해당없음 |
| 20 | CHILD_ITEM | Child Item | 확인 필요 | META | 14개 숨김 | 해당없음 |
| 21 | CHILD_MATERIAL | Child Mateial | 확인 필요 | META | 14개 숨김 | 해당없음 |
| 22 | CHILD_MATERIAL_NAME | Child Mateial Name | 확인 필요 | META | 14개 숨김 | 해당없음 |
| 23 | DIVSION_ID | Div | 확인 필요 | META | 14개 숨김 | 해당없음 |
| 24 | PARENT_MATERIAL | Parent Mateial | 확인 필요 | META | 14개 숨김 | 해당없음 |
| 25 | PARENT_MATERIAL_NAME | Parent Mateial Name | 확인 필요 | META | 14개 숨김 | 해당없음 |
| 26 | PLANT_CD | Plant Code | 확인 필요 | META | 14개 숨김 | 해당없음 |
| 27 | SCP_YN | SCP YN | 확인 필요 | META | 14개 숨김 | 해당없음 |

| 항목 | 내용 |
|---|---|
| 컬럼 순서 | No 는 표시 순서와 다름. SCM_MST_SHEET_COLUMNS 정렬 컬럼 확인 필요 |
| 타입 | 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출 |
| HARDCODED 컬럼 | 0건 |
| 코드 변경 | Designer.cs:576~579 ColumnHeader 스타일 4건. HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General |
| 라벨 철자 | "Mateial" 원문 유지함 |

## 5. 액션 명세
| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 조회 | FindButton > Find_Data > FindData_Main | GetCheckedListValue:366·371, ChangeSheet:369 | SCP.SCP0053_GET_SCP_BOM | spdMain 시트 SCP BOM |
| 저장 | SaveButton > SaveData_Main | 저장 SP 호출, 오류 메시지 처리 | SCP.SCP0053_SAVE_SCP_BOM | 오류면 ERR_MESSAGE 표시 |
| 저장 후 재조회 | SaveData_Main > FindData_Main | 재조회 | SCP.SCP0053_GET_SCP_BOM | spdMain 시트 SCP BOM |
| 편집 | EditButton | GetSheetInfo:279, GetCheckedListValue:282 | 없음 | 시트 편집 상태 확인 필요 |
| 화면 열기 | Form_Load | 시트 생성, 메타 컬럼 생성 | 없음 | 빈 SCP BOM 시트 |
| btnItemId 클릭 | btnItemId_Click | 팝업 선택 값 sItemId 입력 (.cs:595) | 없음 | txtModelID.Text |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | 본문 미추출 | 없음 | 확인 필요 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | GetCheckedListValue 2회 (.cs:570, 574) | 없음 | 확인 필요 |
| 셀 편집 종료 | SpdMain_EditModeOff | 본문 미추출 | 없음 | 확인 필요 |
| 셀 편집 중 변경 | SpdMain_EditChange | 본문 미추출 | 없음 | 확인 필요 |
| 그리드 Text 변경 | spdMain_TextChanged | 본문 미추출 | 없음 | 확인 필요 |
| 셀 더블클릭 | SpdMain_CellDoubleClick | 본문 미추출 | 없음 | 확인 필요 |
| 스크롤 상단 행 변경 | SpdMain_TopChange | 본문 미추출 | 없음 | 확인 필요 |
| 셀 클릭 | SpdMain_CellClick | 본문 미추출 | 없음 | 확인 필요 |
| 데이터 변경 | SpdMain_Changed | dsdmMain Changed. 본문 미추출 | 없음 | 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | 본문 미추출 | 없음 | 확인 필요 |
| 활성 시트 변경 | SpdMain_ActiveSheetChanged | 시트명 "SCP BOM" 이면 ChangeSheet:641, ChangeActiveSheet:642 | 없음 | 활성 시트 정보 갱신 |

## 6. 검증·메시지
| 항목 | 내용 |
|---|---|
| Division 필수 | 라벨 "Division*". 미입력 메시지 확인 필요 |
| 저장 오류 | dtErr.Rows[0]["ERR_MESSAGE"] 값 표시 (SaveData_Main:530) |
| 조회 결과 0건 메시지 | 확인 필요 |
| 저장 확인 메시지 | 확인 필요 |
| 기타 메시지 원문 | 추출 0건 |

## 7. 권한
| 항목 | 내용 |
|---|---|
| TB_FX_GroupMenuAuth | 14건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_MenuItemInfo | 1건 |
| 그룹별 C/R/U/D | 미추출 |
| 권한 대상 진입점 | FindButton(R), SaveButton(U), EditButton(U). 매핑 확인 필요 |
| 사용자 값 | OnShown:669 NowGroupID, USER_ID |

## 8. To-Be 전환 메모
| No | AS-IS | TO-BE |
|---|---|---|
| M1 | FpSpread spdMain, SheetView spdMain_Sheet1 | Wijmo FlexGrid 1개, 시트 SCP BOM |
| M2 | SetSheetHeaderColumn 이 SCM_MST_SHEET_COLUMNS 27건으로 컬럼 생성 | TO-BE 컬럼 메타 27건 이관, 숨김 9건 유지 |
| M3 | UsrCheckedList clbPlantSite | 다중 선택 콤보, 값 CODE |
| M4 | UsrMultiLineEditor 3개 | 여러 줄 입력 컴포넌트 |
| M5 | GET SP 임시 테이블 #TBLSCP0053_PARENTITEM, #TBLSCP0053_CHILDITEM, #TBLSCP0053_ALTERRAW, #TBLSCP0053_RAW, #TBLSCP0053_ALLRAW | Oracle GTT 또는 WITH 절로 전환 |
| M6 | STRING_SPLIT | Oracle 문자열 분리 함수로 전환. MSSQL 키워드 잔존 금지 |
| M7 | FN_NEXT_DAY, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 전환본 존재 미확인 |
| M8 | dsdmMain 변경 행 관리 | FlexGrid CollectionView 변경 행 추적 |
| M9 | spdExcept_Sheet1, usrLayoutControl1 | 사용처 확인 뒤 이관 여부 결정 |
| M10 | 폼 Text "Tac Time" | 메뉴명 확인 뒤 화면 제목 결정 |

## 9. 미확정
| No | 항목 | 내용 |
|---|---|---|
| U1 | 화면명 | "Tac Time" 과 메뉴명 대조 확인 필요 |
| U2 | btnItemId 라벨, 팝업 화면ID | 미추출 |
| U3 | 조회조건 배치 순서 | Location 미추출 |
| U4 | 그리드 편집 컬럼, 컬럼 타입, 표시 순서 | 미추출 |
| U5 | 핸들러 본문 10건 | SpdMain_EditModeOff, SpdMain_EditChange, spdMain_TextChanged, Form_Load, ClbDivision_SelectedIndexChanged, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_Changed, SpdMain_ClipboardPasted 동작 확인 필요 |
| U6 | 초기값 | cboDivision, clbPlantSite, ucbAltBOM 초기값 미추출. TB_FX_SearchCondition 27건 확인 필요 |
| U7 | usrLayoutControl1, spdExcept_Sheet1 | 사용처 미확인 |
