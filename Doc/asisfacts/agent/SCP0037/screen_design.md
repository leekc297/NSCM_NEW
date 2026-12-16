# SCP0037 Operation LT 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0037 |
| 화면명 | Operation LT |
| 폼 Text | "SCP0037_OperationLT" (Designer.cs:461) |
| 클래스 | SCP0037_OperationLT |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.csproj |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 있음 |
| 시트 | Operation LT 1개 |
| Grid 구성 | META(프레임워크) + 코드 표시 변경 |

## 2. 화면 레이아웃

- SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 없음.
- 분할은 Dock 으로 함. usrConditionPanel1 Top 41px, spdMain Fill 533px. 높이 비율 7.1% : 92.9%.
- 조회조건 항목 좌우 순서, 줄 수는 확인 필요. 아래 순서는 controls.csv 선언 순서임.
- 항목 폭 합계 1073(emptySpaceItem1 184 포함), layoutControlGroup2 폭 1093.

```
SCP0037_OperationLT (this)
├─ [상단 7.1%] usrConditionPanel1  Dock Top  1093x41  UsrPanelType HidePanel
│   └─ usrLayoutControl2  Dock Fill  1093x41  Text "usrLayoutControl2"
│       └─ layoutControlGroup2  1093x49  (parent 미추출)
│          ┌───────────────┬───────────────┬──────────────────┬───────────────┬─────┬────────────────┬──────────────┐
│          │ Plant Site    │ (Division)    │ Site Item Valid  │ Material      │ 버튼 │ LT Operation   │ emptySpace   │
│          │ clbPlantSite  │ cboDivision   │ cboValid         │ txtItemId     │btnIt│ cboLTOperation │ emptySpace   │
│          │ 161x29        │ 161x29        │ 176x29           │ 166x29        │emId │ 182x29         │ Item1 184x29 │
│          │               │               │                  │               │43x29│                │              │
│          └───────────────┴───────────────┴──────────────────┴───────────────┴─────┴────────────────┴──────────────┘
├─ [본문 92.9%] spdMain  Dock Fill  1093x533
│   └─ spdMain_Sheet1  시트 "Operation LT"
└─ (parent 없음) usrLayoutControl1  Dock Fill  657x184
    └─ layoutControlGroup1  657x184
```

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | usrConditionPanel1, usrLayoutControl2 | 5개 조건 + 버튼 1개 |
| 버튼 | FindButton, SaveButton, EditButton, InsertRow | 프레임워크 공통 버튼. 화면 배치 위치 확인 필요 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 1개 |
| 팝업 | btnItemId 클릭 시 팝업 여부 확인 필요 | |
| 미확인 | usrLayoutControl1 | parent 없음. 화면 표시 여부 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당 없음 | 없음 | 공용 조회조건 영역(컴포넌트명 확인 필요) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당 없음 | 없음 | 조회조건 배치 영역 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboDivision | UsrCombo | 미추출(LayoutControlItem 이름 Division) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboValid | UsrComboBox | "Site Item Valid" | `biz:CommonData.YesOrNo` 바인딩(InitControls:178). 선택값 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Material" | 빈값 | 확인 필요 | 없음 | 여러 줄 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem4" | 없음 | 해당 없음 | Click → btnItemId_Click | 버튼, txtItemId 옆 배치 |
| cboLTOperation | UsrCombo | "LT Operation" | dtOperationLT(LookupCommon). 선택값 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| spdMain | FpSpread | 없음 | 빈 그리드 | 해당 없음 | CellClick → SpdMain_CellClick, ComboSelChange → SpdMain_ComboSelChange, ClipboardPasted → SpdMain_ClipboardPasted, KeyPress → SpdMain_KeyPress | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트 "Operation LT" | 메타 컬럼 13개, INV_FLAG 숨김 | 해당 없음 | 없음 | FlexGrid 1개 |

- btnItemId 라벨 "layoutControlItem4" 는 디자이너 기본값임. 화면 표시 여부 확인 필요.

## 4. 그리드 명세

### Operation LT

- 메타 SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0037 13행.
- 컬럼 표시 순서 미추출. 표는 컬럼명 순.
- 타입, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출로 확인 필요.

| 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시(14개) | 편집 가능 |
|---|---|---|---|---|---|
| CREATED_BY | Created By | 확인 필요 | META | 표시 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 표시 | 확인 필요 |
| DIVISION_ID | Division* | 신규 행 셀 콤보 | META | 표시 | 신규 행 콤보 선택(653줄) |
| INV_FLAG | Inv Flag | 확인 필요 | META | 초기 숨김. LT Operation "PRE_INSP" 이면 표시 | 확인 필요 |
| ITEM_ID | Material* | 확인 필요 | META | 표시 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 표시 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 표시 | 확인 필요 |
| LT_DAY | LT(Day)* | 확인 필요 | META | 표시 | 확인 필요 |
| LT_OPERATION | LT Operation | 확인 필요 | META | 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 표시 | 확인 필요 |
| PLANT_SITE_ID | Plant Site Code | 확인 필요 | META | 표시 | 확인 필요 |
| SCM_SITE_ID | Plant Site* | 신규 행 셀 콤보 | META | 표시 | 신규 행 콤보 선택(586, 605, 623, 644줄) |
| SITE_ITEM_VALID_YN | Site Item Valid | 확인 필요 | META | 표시 | 확인 필요 |

- HARDCODED 컬럼 없음.
- 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced"(Designer.cs:426~429).

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls 호출, cboValid 바인딩 | `biz:CommonData.YesOrNo` | cboValid 목록 |
| 필드 초기화 50줄 | 없음(진입점 미연결) | dtPlantSiteByDivisionForSpread 적재 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | Plant Site 데이터. 사용처 확인 필요 |
| 필드 초기화 55줄 | 없음(진입점 미연결) | dtOperationLT 적재 | `biz:CommonData.CommonDataList` [code=LookupCommon] | cboLTOperation 값 해석 |
| 필드 초기화 56줄 | 없음(진입점 미연결) | dtYesOrNo 적재 | `biz:CommonData.YesOrNo` | 사용처 확인 필요 |
| FindButton | FindData | 조건 값 읽기(323, 324, 327, 355줄), "PRE_INSP" 이면 INV_FLAG 표시(357줄) | `SCP.SCP0037_GET_OPERATION_LT` | spdMain 표시 |
| SaveButton | SaveData | 변경 행 저장 후 FindData 재호출 | `SCP.SCP0037_SAVE_OPERATION_LT`, `SCP.SCP0037_GET_OPERATION_LT` | 재조회 결과 표시 |
| EditButton | EditButton | GetSheetInfo 호출(277줄) | 없음 | 편집 상태 전환. 상세 확인 필요 |
| InsertRow | InsertRow | 조건 값 읽기(394, 395줄) | 없음 | 신규 행 추가. 기본값 확인 필요 |
| cboDivision, cboLTOperation 변경 | ClbDivision_SelectedIndexChanged | LT Operation 값 비교 | 없음 | INV_FLAG 표시(856줄) 또는 숨김(860줄) |
| spdMain 셀 클릭 | SpdMain_CellClick | 신규 행 SCM_SITE_ID, DIVISION_ID 셀 콤보 설정 | 없음 | 셀 콤보 목록 |
| spdMain 콤보 변경 | SpdMain_ComboSelChange | 미추출 | 미추출 | 확인 필요 |
| spdMain 붙여넣기 | SpdMain_ClipboardPasted | DIVISION_ID 빈값이면 SCM_SITE_ID 콤보 dtEmpty(785줄) | 없음 | Plant Site 콤보 비움 |
| spdMain 키 입력 | SpdMain_KeyPress | 미추출 | 미추출 | 확인 필요 |
| btnItemId 클릭 | btnItemId_Click | txtItemId.Text = itemId(843줄) | 미추출 | txtItemId 값 입력 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | 헤더 '*' 4개: Division*, Material*, LT(Day)*, Plant Site*. 저장 전 검증 코드 미추출 |
| 셀 콤보 조건 | 시트 잠금 없음, Action "I" 행만 콤보 설정함 |
| 붙여넣기 | DIVISION_ID 빈값이면 SCM_SITE_ID 콤보 비움 |
| 메시지 | Fact Pack 에 메시지 ID, 원문 없음. 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0037 13행. 그룹별 C/R/U/D 값 미추출 |
| C | InsertRow, SaveButton 진입점 있음 |
| R | FindButton 진입점 있음 |
| U | EditButton, SaveButton 진입점 있음 |
| D | 진입점 없음. SAVE SP DELETE 참조 없음 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread spdMain, SetSheetHeaderColumn | Wijmo FlexGrid, 컬럼 메타 조회 공용 모듈 |
| Plant Site 조건 | UsrCheckedList | Wijmo MultiSelect |
| 셀 콤보 | SetCellTypeCombo 를 셀 클릭마다 설정 | FlexGrid DataMap. 신규 행, LT Operation 값별 목록 분기 유지 |
| INV_FLAG 표시 | Columns.Visible 직접 변경 | 컬럼 visible 상태를 LT Operation 값으로 계산 |
| 다중 값 분해 | STRING_SPLIT, UF_FX_STRING_SPLIT | STRING_SPLIT 은 MSSQL 함수임. Oracle 분해 함수로 교체 |
| 임시 테이블 | #TBLDYNAMIC_SCP0037 | Oracle GTT 또는 컬렉션으로 교체 |
| 저장 | MSSQL MERGE SCP_MST_OPERATION_LT | Oracle MERGE 문법으로 변환 |
| 이력·로그 | PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 같은 순서로 Oracle 프로시저 호출 |

## 9. 미확정

| 번호 | 내용 |
|---:|---|
| 1 | cboDivision 라벨, 데이터 출처 |
| 2 | clbPlantSite 데이터 출처 |
| 3 | 조회조건 좌우 순서, 줄 수 |
| 4 | 그리드 컬럼 표시 순서, 타입, 편집 가능 컬럼 |
| 5 | SpdMain_ComboSelChange, SpdMain_KeyPress 동작 |
| 6 | btnItemId_Click itemId 출처 |
| 7 | usrLayoutControl1 표시 여부 |
| 8 | AddSheet 인자 1, 1, 30 의미 |
| 9 | 그룹별 C/R/U/D 값 |
| 10 | 메시지 원문 |
