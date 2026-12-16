=== FILE: business_analysis.md ===
# SCP0037 Operation LT 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0037 |
| 클래스 | SCP0037_OperationLT |
| 도메인 | SCP Master |
| 업무 목적 | Plant Site, Material, LT Operation별 LT(Day) 값을 조회하고 저장함 |
| 저장 대상 | SCP_MST_OPERATION_LT(MERGE), 이력 SCP_MST_OPERATION_LT_H(INSERT) |
| 조회조건 | Plant Site, Division, Site Item Valid, Material, LT Operation |
| 시트 | Operation LT 1개 |
| 범위 밖 | 삭제 기능. 버튼 진입점과 SAVE SP 참조 객체에 DELETE 없음. 존재 여부 확인 필요 |
| 업무 목적 원문 | Fact Pack 에 업무 설명 원문 없음. 현업 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load → InitControls 가 cboValid 에 `biz:CommonData.YesOrNo` 데이터 바인딩(178줄). CreateSpread:230 이 시트 Operation LT 생성. InitSpread:241 이 SCM_MST_SHEET_COLUMNS 메타로 컬럼 생성, 246줄 INV_FLAG 숨김 | 조회조건 표시, 빈 그리드 12개 컬럼 표시 |
| 2 | 조회조건 입력 후 조회 | FindButton → FindData 가 323, 324, 327, 355줄에서 GetCheckedListValue 로 조건 값 읽음. `SCP.SCP0037_GET_OPERATION_LT` 호출(338줄) | spdMain 에 조회 결과 표시. LT Operation 이 "PRE_INSP" 이면 INV_FLAG 표시(357줄) |
| 3 | LT Operation 또는 Division 변경 | ClbDivision_SelectedIndexChanged 가 LT Operation 값 비교 | "PRE_INSP" 이면 INV_FLAG 표시(856줄), 그 외 숨김(860줄) |
| 4 | 행 추가 | InsertRow 가 394, 395줄에서 GetCheckedListValue 로 조건 값 읽음 | 신규 행 추가. 기본값 설정 내용 확인 필요 |
| 5 | 신규 행 Plant Site 셀 클릭 | SpdMain_CellClick 이 시트 잠금 없음, Action "I" 조건에서 LT Operation 값별 SCM_SITE_ID 셀 콤보 설정(586, 605, 623, 644줄) | Plant Site 셀 콤보 목록 표시 |
| 6 | 신규 행 Division 셀 클릭 | SpdMain_CellClick 이 DIVISION_ID 셀 콤보를 dtMyDivisionIns 로 설정(653줄) | Division 셀 콤보 목록 표시 |
| 7 | 엑셀 값 붙여넣기 | SpdMain_ClipboardPasted 가 붙여넣은 범위를 행·열로 순회. DIVISION_ID 가 빈값이면 SCM_SITE_ID 콤보를 dtEmpty 로 설정(785줄) | Plant Site 콤보 목록 비움 |
| 8 | Material 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 itemId 입력(843줄) | Material 조건 값 입력. itemId 출처 확인 필요 |
| 9 | 저장 | SaveButton → SaveData 가 `SCP.SCP0037_SAVE_OPERATION_LT` 호출(476줄). 이어서 FindData 재호출 | SCP_MST_OPERATION_LT 반영, 이력·로그 기록 후 재조회 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls → biz:CommonData.YesOrNo → cboValid 바인딩
  CreateSpread → AddSheet "Operation LT" → InitSpread → SetSheetHeaderColumn → INV_FLAG 숨김
  필드 초기화(50, 55, 56줄) → biz:CommonData.CommonDataList [PlantSiteByDivision, LookupCommon], biz:CommonData.YesOrNo (호출 시점 확인 필요)
        ↓
[조회조건 입력] clbPlantSite, cboDivision, cboValid, txtItemId(btnItemId), cboLTOperation
        ↓ (cboDivision, cboLTOperation 변경 → ClbDivision_SelectedIndexChanged → INV_FLAG 표시 전환)
[조회] FindButton → FindData → SCP.SCP0037_GET_OPERATION_LT → spdMain 표시
        ↓
[편집] InsertRow / EditButton → 셀 입력
        SpdMain_CellClick → SCM_SITE_ID, DIVISION_ID 셀 콤보
        SpdMain_ClipboardPasted → DIVISION_ID 빈값이면 SCM_SITE_ID 콤보 비움
        SpdMain_ComboSelChange, SpdMain_KeyPress → 동작 확인 필요
        ↓
[저장] SaveButton → SaveData → SCP.SCP0037_SAVE_OPERATION_LT
        → #TBLDYNAMIC_SCP0037 적재 → PR_SCP_MST_OPERATION_LT_HIST(SCP_MST_OPERATION_LT_H INSERT)
        → SCP_MST_OPERATION_LT MERGE → SCM_SYS_LOG_BATCH INSERT
        ↓
[재조회] FindData → SCP.SCP0037_GET_OPERATION_LT
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R01 | INV_FLAG 컬럼은 초기 숨김임 | InitSpread:246 |
| R02 | 조회 시 LT Operation 값이 "PRE_INSP" 이면 INV_FLAG 표시함 | FindData:357 |
| R03 | Division, LT Operation 콤보 변경 시 시트가 있으면 LT Operation 값 "PRE_INSP" 은 INV_FLAG 표시, 그 외 숨김 | ClbDivision_SelectedIndexChanged:856, 860 |
| R04 | 셀 콤보 설정은 시트 잠금 없음(siMain.IsLock == false), Action 값 "I" 인 신규 행에서만 함 | SpdMain_CellClick 조건식 |
| R05 | 신규 행 SCM_SITE_ID 셀 콤보는 divisionId 가 빈값이 아닐 때 LT Operation 값 4개 분기로 설정함. "SLITTING"/"PRE_INSP"(586줄), "OSP_LT"(605줄), "CTP_LT"(623줄), 그 외(644줄). 원천 데이터는 dtPlantSiteByDivisionForIns | grid_code.csv |
| R06 | 분기별 필터 조건은 미추출. DefineProperty 130~159줄이 OSP_YN, OPERATION_GROUP, DIVISION_ID 를 읽음. 필터 연결 확인 필요 | meta_reads.csv |
| R07 | 신규 행 DIVISION_ID 셀 콤보는 dtMyDivisionIns 로 설정함 | SpdMain_CellClick:653 |
| R08 | 붙여넣은 DIVISION_ID 값이 빈값이면 SCM_SITE_ID 셀 콤보를 dtEmpty 로 설정함 | SpdMain_ClipboardPasted:785 |
| R09 | setScmSiteId 는 pdivision 이 null, 빈값이 아닐 때 3개 분기로 SCM_SITE_ID 콤보 설정함. "SLITTING"/"PRE_INSP"(893줄), "OSP_LT"(913줄), 그 외(931줄). "CTP_LT" 분기 없음. 호출 위치 확인 필요 | grid_code.csv |
| R10 | 저장 뒤 FindData 재호출로 재조회함 | flow.csv SaveButton > SaveData > FindData |
| R11 | 저장은 SCP_MST_OPERATION_LT 에 MERGE 함. 신규, 수정 구분 키 컬럼 확인 필요 | SCP0037_SAVE_OPERATION_LT 참조 객체 |
| R12 | 저장 시 PR_SCP_MST_OPERATION_LT_HIST 가 SCP_MST_OPERATION_LT_H 에 이력 INSERT 함 | SCP0037_SAVE_OPERATION_LT 참조 객체 |
| R13 | 저장 SP 가 SCM_MST_SITE_ITEM_PRIORITY 를 읽음. 검증 용도 여부 확인 필요 | SCP0037_SAVE_OPERATION_LT 참조 객체 |
| R14 | 필수값: 헤더 라벨 끝 '*' 컬럼 4개(DIVISION_ID "Division*", ITEM_ID "Material*", LT_DAY "LT(Day)*", SCM_SITE_ID "Plant Site*"). 저장 전 필수 검증 코드 미추출. 확인 필요 | grid_effective.csv |
| R15 | 날짜, 버킷 규칙 없음. 날짜 컬럼은 CREATION_DATE, LAST_UPDATE_DATE 2개이고 표시용임 | grid_effective.csv |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 필드 dtOperationLT 55줄 |
| `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE | 없음 | 필드 dtPlantSiteByDivisionForSpread 50줄 |
| `biz:CommonData.YesOrNo` | 미추출 | 미추출 | 없음 | InitControls:178, 필드 dtYesOrNo 56줄 |
| `SCP.SCP0037_GET_OPERATION_LT` | SCP0037_GET_OPERATION_LT | SCM_MST_SITE_ITEM, SCP_MST_OPERATION_LT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN | 없음 | FindData:338 |
| `SCP.SCP0037_SAVE_OPERATION_LT` | SCP0037_SAVE_OPERATION_LT | #TBLDYNAMIC_SCP0037, SCM_MST_SITE_ITEM_PRIORITY | SCP_MST_OPERATION_LT(MERGE), SCP_MST_OPERATION_LT_H(INSERT), SCM_SYS_LOG_BATCH(INSERT), #TBLDYNAMIC_SCP0037(CREATE, INSERT) | SaveData:476 |

- SCP0037_GET_OPERATION_LT 는 STRING_SPLIT, UF_FX_STRING_SPLIT 로 다중 값 조건을 분해함.
- SCP0037_SAVE_OPERATION_LT 는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조, PR_SCM_SYS_LOG_BATCH, PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 EXEC 함.
- SP 파라미터 목록 미추출.

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division 컬럼 구성 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 메타 13/0, 최종 표시 12개 + INV_FLAG 조건부 1개로 같음 |
| division 코드 분기 | 없음. 표시 차이는 LT Operation 값 "PRE_INSP" 여부로만 생김 |
| 신규 행 콤보 | DIVISION_ID 값이 SCM_SITE_ID 콤보 설정 조건임(빈값이면 설정 안 함 또는 dtEmpty) |
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0037 13행. 그룹별 C/R/U/D 값 미추출 |
| 메뉴 등록 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 조회조건 저장값 | TB_FX_SearchCondition 50행. 컨트롤별 대응 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연동 없음.
- 저장 SP 가 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 EXEC 함. 외부 전송 여부 확인 필요.

## 8. 미확정·확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | 필드 50, 55, 56줄 | 공통 데이터 3건 호출 시점 확인 필요 |
| 2 | `biz:CommonData.YesOrNo` | SP, 테이블 미추출 |
| 3 | GET, SAVE SP | 파라미터 목록, MERGE 키 컬럼 미추출 |
| 4 | SpdMain_ComboSelChange, SpdMain_KeyPress | 본문 동작 미추출 |
| 5 | btnItemId_Click | itemId 출처(팝업 여부) 미추출 |
| 6 | SaveButton:304 | 메타 소비 메서드 PersonalSettingPopup.SaveData 매칭됨. 화면 SaveData(476줄)와 같은지 확인 필요 |
| 7 | dtPlantSiteByDivisionForIns, dtMyDivisionIns, dtEmpty | 데이터 출처 확인 필요 |
| 8 | SCM_SITE_ID 콤보 분기 | 분기별 필터 조건 미추출 |
| 9 | setScmSiteId | 호출 위치 미추출 |
| 10 | 삭제 | 기능 존재 여부 확인 필요 |
| 11 | 필수 검증 | 저장 전 검증 코드, 메시지 미추출 |
| 12 | 실제 SP 실행 결과 | 매칭 시트 없음. 실행 확인 필요 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0037 Operation LT 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0037-001 | 초기화 | 로그인 | SCP0037 화면 열기 후 cboValid 목록 확인 | 없음 | cboValid 에 YesOrNo 목록 표시됨 | Form_Load, InitControls:178, `biz:CommonData.YesOrNo` |
| TC-SCP0037-002 | 초기화 | 로그인 | 화면 열기 후 spdMain 헤더 확인 | 없음 | 시트 Operation LT 생성됨. INV_FLAG 숨김, 컬럼 12개 표시됨 | Operation LT, CreateSpread:230, InitSpread:241, 246 |
| TC-SCP0037-003 | 초기화 | 로그인 | 화면 열기 후 cboLTOperation 값 조회 결과 확인 | 없음 | LookupCommon 값으로 cboLTOperation 값 해석됨. 호출 시점 확인 필요 | `biz:CommonData.CommonDataList` [code=LookupCommon], 필드 dtOperationLT 55줄 |
| TC-SCP0037-004 | 초기화 | 로그인 | 화면 열기 후 Plant Site 데이터 적재 확인 | 없음 | SCM_MST_SITE 기준 Plant Site 데이터 적재됨. 사용처 확인 필요 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivision], UP_FX_GetCommonDataList_SCP |
| TC-SCP0037-005 | 조회 | 시험 데이터 SCP_MST_OPERATION_LT 1건 이상(확인 필요) | clbPlantSite, cboDivision, cboValid, txtItemId, cboLTOperation 입력 후 FindButton 클릭 | LT Operation "OSP_LT", Division "40" | spdMain 에 결과 행 표시됨. INV_FLAG 숨김 유지 | FindData:338, `SCP.SCP0037_GET_OPERATION_LT`, SCP0037_GET_OPERATION_LT |
| TC-SCP0037-006 | 조회 | TC-005 와 같음 | cboLTOperation "PRE_INSP" 선택 후 FindButton 클릭 | LT Operation "PRE_INSP" | INV_FLAG 컬럼 표시됨 | FindData:357, `SCP.SCP0037_GET_OPERATION_LT` |
| TC-SCP0037-007 | 조회 | 없는 Material 값 준비 | txtItemId 에 없는 값 입력 후 FindButton 클릭 | Material "ZZZ_NOT_EXIST" | spdMain 0행. 메시지 원문 확인 필요 | `SCP.SCP0037_GET_OPERATION_LT`, SCP0037_GET_OPERATION_LT |
| TC-SCP0037-008 | 조회 | DB 연결 끊김 또는 SP 오류 상태 | FindButton 클릭 | 임의 조건 | 오류 메시지 표시, spdMain 기존 데이터 유지 여부 확인 필요 | `SCP.SCP0037_GET_OPERATION_LT` |
| TC-SCP0037-009 | 그리드 | 조회 완료 | spdMain 헤더 원문 확인 | 없음 | Created By, Creation Date, Division*, Material*, Last Update Date, Last Updated By, LT(Day)*, LT Operation, Nick Name, Plant Site Code, Plant Site*, Site Item Valid 12개 표시됨 | Operation LT, SCM_MST_SHEET_COLUMNS 13행 |
| TC-SCP0037-010 | division | Division 40, EE 권한 사용자 | cboDivision 40, EE 로 각각 조회 후 헤더 비교 | Division "40", "EE" | 두 division 컬럼 구성 같음(12개 + INV_FLAG 조건부) | Operation LT, grid_effective.csv |
| TC-SCP0037-011 | 이벤트 | 조회 완료 | cboLTOperation 을 "PRE_INSP" 로 변경 | LT Operation "PRE_INSP" | INV_FLAG 표시됨 | ClbDivision_SelectedIndexChanged:856 |
| TC-SCP0037-012 | 이벤트 | TC-011 완료, LT Operation "OSP_LT" | cboDivision 값 변경 | Division "81" | INV_FLAG 숨김 | ClbDivision_SelectedIndexChanged:860 |
| TC-SCP0037-013 | 이벤트 | InsertRow 로 신규 행 추가, DIVISION_ID 입력 | 신규 행 SCM_SITE_ID 셀 클릭 | LT Operation "SLITTING" | SCM_SITE_ID 셀 콤보 설정됨(dtPlantSiteByDivisionForIns 기준) | SpdMain_CellClick:586 |
| TC-SCP0037-014 | 이벤트 | TC-013 과 같음 | 신규 행 SCM_SITE_ID 셀 클릭 | LT Operation "OSP_LT" | SCM_SITE_ID 셀 콤보 설정됨. 필터 조건 확인 필요 | SpdMain_CellClick:605 |
| TC-SCP0037-015 | 이벤트 | TC-013 과 같음 | 신규 행 SCM_SITE_ID 셀 클릭 | LT Operation "CTP_LT" | SCM_SITE_ID 셀 콤보 설정됨. 필터 조건 확인 필요 | SpdMain_CellClick:623 |
| TC-SCP0037-016 | 이벤트 | TC-013 과 같음 | 신규 행 SCM_SITE_ID 셀 클릭 | LT Operation 4개 분기 외 값(LookupCommon 값 중 확인 필요) | SCM_SITE_ID 셀 콤보 설정됨 | SpdMain_CellClick:644 |
| TC-SCP0037-017 | 이벤트 | InsertRow 로 신규 행 추가 | 신규 행 DIVISION_ID 셀 클릭 | 없음 | DIVISION_ID 셀 콤보가 dtMyDivisionIns 로 설정됨 | SpdMain_CellClick:653 |
| TC-SCP0037-018 | 이벤트 | 조회 완료, 기존 행(Action "I" 아님) | 기존 행 SCM_SITE_ID 셀 클릭 | 없음 | 셀 콤보 설정 없음 | SpdMain_CellClick 조건 Action == "I" |
| TC-SCP0037-019 | 이벤트 | 시트 잠금 상태, 신규 행 | 신규 행 SCM_SITE_ID 셀 클릭 | 없음 | 셀 콤보 설정 없음 | SpdMain_CellClick 조건 siMain.IsLock == false |
| TC-SCP0037-020 | 이벤트 | 신규 행 2개 추가 | DIVISION_ID 빈값을 포함한 범위를 spdMain 에 붙여넣기 | DIVISION_ID "" | 해당 행 SCM_SITE_ID 콤보가 dtEmpty 로 설정됨 | SpdMain_ClipboardPasted:785 |
| TC-SCP0037-021 | 이벤트 | 신규 행 추가 | spdMain 셀 콤보 값 변경 | Division "40" 선택 | 처리 결과 확인 필요(본문 미추출) | SpdMain_ComboSelChange |
| TC-SCP0037-022 | 이벤트 | 조회 완료 | spdMain 셀에서 키 입력 | 영문 소문자 "a" | 처리 결과 확인 필요(본문 미추출) | SpdMain_KeyPress |
| TC-SCP0037-023 | 이벤트 | 화면 열기 | btnItemId 클릭 후 값 선택 | 확인 필요 | txtItemId.Text 에 itemId 입력됨. 팝업 여부 확인 필요 | btnItemId_Click:843 |
| TC-SCP0037-024 | 저장 | InsertRow 로 신규 행 추가 | DIVISION_ID, SCM_SITE_ID, ITEM_ID, LT_DAY 입력 후 SaveButton 클릭 | LT_DAY 5 | SCP_MST_OPERATION_LT 에 1건 반영, SCP_MST_OPERATION_LT_H 이력 1건 INSERT, 재조회 결과에 신규 행 표시됨 | SaveData:476, `SCP.SCP0037_SAVE_OPERATION_LT`, SCP0037_SAVE_OPERATION_LT, `SCP.SCP0037_GET_OPERATION_LT` |
| TC-SCP0037-025 | 저장 | 조회 완료, EditButton 클릭 | 기존 행 LT_DAY 수정 후 SaveButton 클릭 | LT_DAY 3 → 7 | SCP_MST_OPERATION_LT LT_DAY 7 반영, 재조회 값 7 | `SCP.SCP0037_SAVE_OPERATION_LT`, SCP0037_SAVE_OPERATION_LT |
| TC-SCP0037-026 | 저장 | TC-024 완료 | SCM_SYS_LOG_BATCH 에서 저장 시각 로그 조회 | 없음 | 로그 행 INSERT 됨 | SCP0037_SAVE_OPERATION_LT, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0037-027 | 저장 | 신규 행 LT_DAY 빈값 | SaveButton 클릭 | LT_DAY "" | 저장 거부 여부, 메시지 원문 확인 필요 | `SCP.SCP0037_SAVE_OPERATION_LT`, Operation LT 헤더 LT(Day)* |
| TC-SCP0037-028 | 저장 | SP 오류 상태 | SaveButton 클릭 | 임의 변경 1행 | 오류 메시지 표시, SCP_MST_OPERATION_LT 변경 없음 확인 필요 | `SCP.SCP0037_SAVE_OPERATION_LT` |
| TC-SCP0037-029 | 그리드 | 조회조건 입력 | InsertRow 클릭 | Plant Site 1건, LT Operation "OSP_LT" | 신규 행 Action "I" 추가됨. 조건 값 기본 입력 여부 확인 필요 | InsertRow:394, 395, Operation LT |
| TC-SCP0037-030 | 권한 | TB_FX_GroupMenuAuth SCP0037 그룹 권한 사용자 | 화면 열기 후 FindButton, SaveButton, EditButton, InsertRow 활성 상태 확인 | 그룹 확인 필요 | 그룹 C/R/U/D 값과 버튼 활성 상태 일치. 값 미추출 | TB_FX_GroupMenuAuth 13행, `SCP.SCP0037_SAVE_OPERATION_LT` |

- 주석 처리된 호출 0건. 테스트 대상에서 뺀 항목 없음.
- 시험 데이터 Material, Plant Site 값은 사내 DB 조회 뒤 확정해야 함. 미확인.
