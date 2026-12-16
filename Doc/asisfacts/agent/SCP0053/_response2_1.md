=== FILE: business_analysis.md ===
# SCP0053 업무분석서

## 1. 업무 목적·범위
| 항목 | 내용 |
|---|---|
| 화면ID | SCP0053 |
| 도메인 | SCP |
| 클래스 | SCP0053_SCPBOM |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.csproj |
| 폼 Text 원문 | "Tac Time" (Designer.cs:626) |
| 메뉴명 | 확인 필요. TB_FX_MenuItemInfo 1건과 미대조 |
| 업무 목적 | SCP BOM 조회, SCM_MST_ALTER_BOM 값 수정 저장 |
| 조회 범위 | 엔드포인트 SCP.SCP0053_GET_SCP_BOM 1건, SP SCP0053_GET_SCP_BOM |
| 저장 범위 | 엔드포인트 SCP.SCP0053_SAVE_SCP_BOM 1건, SP SCP0053_SAVE_SCP_BOM |
| 저장 대상 컬럼 | 확인 필요. 메타 추출에 편집 여부 컬럼 없음 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오
| No | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:195 에서 시트 "SCP BOM" 생성, SetSpreadInit:216 에서 SCM_MST_SHEET_COLUMNS 메타로 컬럼 생성 | spdMain 에 SCP BOM 시트 표시, 표시 컬럼 18개 |
| S2 | Division, Plant Site 선택 | ClbDivision_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged 실행. ClbPlantSite_SelectedIndexChanged 는 GetCheckedListValue 2회 호출 (.cs:570, 574) | Division 변경 후 처리 내용 확인 필요 |
| S3 | Model 팝업 버튼 클릭 | btnItemId_Click 실행, 선택 값 sItemId 를 txtModelID.Text 에 넣음 (.cs:595) | txtModelID 에 Model 값 입력됨. 팝업 화면ID 확인 필요 |
| S4 | 조회 | FindButton > Find_Data > FindData_Main:387 → SCP.SCP0053_GET_SCP_BOM 호출. FindData_Main:369 에서 시트 SCP BOM 으로 전환 | SCP BOM 시트에 결과 표시 |
| S5 | 편집 | EditButton:279~282 실행. 조건 `if(fps != null)`, `if(fps.Name == "spdMain" && spdMain.ActiveSheetIndex == 0)` 일 때 GetSheetInfo 호출 | 시트 편집 상태 전환. 엔드포인트 호출 0건 |
| S6 | 셀 수정, 붙여넣기 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed, SpdMain_ClipboardPasted 실행 | 변경 행 표시 동작 확인 필요 |
| S7 | 저장 | SaveButton > SaveData_Main:496 → SCP.SCP0053_SAVE_SCP_BOM 호출 | 오류면 dtErr.Rows[0]["ERR_MESSAGE"] 표시 (SaveData_Main:530) |
| S8 | 저장 후 재조회 | SaveData_Main 안에서 FindData_Main:387 호출 → SCP.SCP0053_GET_SCP_BOM | 저장 결과 반영된 목록 표시. 성공, 오류 분기 위치 확인 필요 |

## 3. 업무 흐름도
```
[화면 열기] Form_Load
   → CreateSpread:195 AddSheet(spdMain, "SCP BOM", 1, 1, 30)
   → SetSpreadInit:216 SetSheetHeaderColumn(siMain, 1)  조건 sheetName = "SCP BOM"
[조회조건 입력] cboDivision → clbPlantSite → txtModelID(btnItemId 팝업) → txtParentID → txtChildID → ucbAltBOM
[조회] FindButton → Find_Data → FindData_Main:387
   → SCP.SCP0053_GET_SCP_BOM → SP SCP0053_GET_SCP_BOM
   → FindData_Main:369 ChangeSheet(SCP BOM) → spdMain 표시
[편집] EditButton:279 → GetSheetInfo, GetCheckedListValue:282
[저장] SaveButton → SaveData_Main:496
   → SCP.SCP0053_SAVE_SCP_BOM → SP SCP0053_SAVE_SCP_BOM
        → PR_SCM_MST_ALTER_BOM_H (SCM_MST_ALTER_BOM_H INSERT)
        → PR_SCM_SYS_LOG_BATCH_CALL_TRAN (SCM_SYS_LOG_BATCH INSERT)
   → 오류: dtErr.Rows[0]["ERR_MESSAGE"] 표시
   → FindData_Main:387 재조회
```

## 4. 업무 규칙
| No | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R1 | Division 필수 표시 | layoutControlItem1 Text "Division*" (Designer.cs:427) | 미입력 검증 메시지 확인 필요 |
| R2 | Plant Site 선택 값은 CODE 로 전달함 | GetCheckedListValue 메타 컬럼 CODE. 호출 위치 DefineProperty:116, SetChangedControl:184·189, EditButton:282, FindData_Main:366·371, ClbPlantSite_SelectedIndexChanged:570·574 | 사실 |
| R3 | 메타 컬럼 생성은 시트명 "SCP BOM" 일 때만 실행함 | SetSpreadInit:214~216 조건 `if(sheetName.Equals("SCP BOM"))` | 사실 |
| R4 | 활성 시트명이 "SCP BOM" 이면 ChangeSheet, ChangeActiveSheet 호출함 | SpdMain_ActiveSheetChanged:641·642 | 사실 |
| R5 | 편집은 spdMain 첫 번째 시트에서만 GetSheetInfo 호출함 | EditButton:279 조건 `fps.Name == "spdMain" && spdMain.ActiveSheetIndex == 0` | 사실 |
| R6 | 저장 오류는 ERR_MESSAGE 컬럼 값으로 표시함 | SaveData_Main:530 dtErr.Rows[0]["ERR_MESSAGE"] | 사실 |
| R7 | 저장 뒤 재조회함 | flow.csv SaveButton > SaveData_Main > FindData_Main | 사실 |
| R8 | 저장 시 이력 기록함 | SP SCP0053_SAVE_SCP_BOM EXEC PR_SCM_MST_ALTER_BOM_H, SCM_MST_ALTER_BOM_H INSERT | 이력 컬럼 확인 필요 |
| R9 | 저장 시 배치 로그 기록함 | EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_SYS_LOG_BATCH INSERT | 로그 값 확인 필요 |
| R10 | 저장 파라미터는 구분자 문자열을 나눠 처리함 | SAVE SP 참조 함수 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 파라미터명, 구분자 확인 필요 |
| R11 | 조회 입력값을 STRING_SPLIT 으로 나눔 | GET SP 참조 함수 STRING_SPLIT | 대상 파라미터 확인 필요 |
| R12 | 조회 날짜 계산에 FN_NEXT_DAY 사용함 | GET SP 참조 함수 FN_NEXT_DAY | 날짜 기준, EFF_START_DATE·EFF_END_DATE 비교 규칙 확인 필요 |
| R13 | Alter BOM 체크 여부를 조회에 반영함 | ucbAltBOM 존재, GET SP 가 SCM_MST_ALTER_BOM, SCM_MST_ALTER_BOM_MODEL 조회 | SP 인자 매핑 확인 필요 |
| R14 | SP 내부 분기 조건 | 미추출 | 확인 필요 |

## 5. 데이터 흐름
| 액션 | 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 SP |
|---|---|---|---|---|---|
| 조회, 저장 후 재조회 | SCP.SCP0053_GET_SCP_BOM | SCP0053_GET_SCP_BOM | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_BOM_SN, SCM_MST_ALTER_BOM_MODEL, SCM_MST_BOM_ENG_SN, SCM_MST_ALTER_BOM | 임시 테이블 #TBLSCP0053_PARENTITEM, #TBLSCP0053_CHILDITEM, #TBLSCP0053_ALTERRAW, #TBLSCP0053_RAW, #TBLSCP0053_ALLRAW | 없음 |
| 저장 | SCP.SCP0053_SAVE_SCP_BOM | SCP0053_SAVE_SCP_BOM | SCM_MST_ALTER_BOM | SCM_MST_ALTER_BOM (UPDATE), SCM_MST_ALTER_BOM_H (INSERT), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCM_MST_ALTER_BOM_H |

| 항목 | 내용 |
|---|---|
| 조회 결과 시트 | SCP BOM |
| 저장 응답 컬럼 | ERR_MESSAGE |
| GET 참조 함수 | STRING_SPLIT, FN_NEXT_DAY |
| SAVE 참조 함수 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 6. division·권한별 변형
| 항목 | 내용 |
|---|---|
| division 목록 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| SCP BOM 표시 컬럼 | 14개 division 18개 같음 |
| 숨김 컬럼 | 9개. BOM_LEVEL, CHILD_ITEM, CHILD_MATERIAL, CHILD_MATERIAL_NAME, DIVSION_ID, PARENT_MATERIAL, PARENT_MATERIAL_NAME, PLANT_CD, SCP_YN |
| 코드 division 분기 | 0건 |
| SP division 분기 | 확인 필요 |
| 권한 메타 | TB_FX_GroupMenuAuth 14건, TB_FX_ProgramInfo 1건, TB_FX_MenuItemInfo 1건 |
| 그룹별 C/R/U/D | 미추출 |
| 사용자 정보 사용 | OnShown:669 NowGroupID, USER_ID |

## 7. 외부 인터페이스
| 항목 | 내용 |
|---|---|
| 외부 시스템 연계 | 추출 0건 |
| 내부 로그 | PR_SCM_SYS_LOG_BATCH_CALL_TRAN 이 SCM_SYS_LOG_BATCH 에 INSERT 함 |

## 8. 미확정·확인 필요
| No | 항목 | 내용 |
|---|---|---|
| Q1 | 화면명 | 폼 Text "Tac Time" 과 TB_FX_MenuItemInfo 메뉴명 대조 확인 필요 |
| Q2 | 저장 대상 컬럼 | SCM_MST_ALTER_BOM UPDATE 컬럼 확인 필요 |
| Q3 | ucbAltBOM 파라미터 | SP 인자 매핑 확인 필요 |
| Q4 | btnItemId 팝업 | 팝업 화면ID 확인 필요 |
| Q5 | SP 분기, 필수값 검증 | SCP0053_GET_SCP_BOM, SCP0053_SAVE_SCP_BOM 본문 분기 미추출 |
| Q6 | 날짜 규칙 | FN_NEXT_DAY 사용 위치, 유효일자 조건 확인 필요 |
| Q7 | 저장 후 재조회 조건 | 오류 발생 시에도 재조회하는지 확인 필요 |
| Q8 | Oracle 전환 함수 | FN_NEXT_DAY, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 전환본 존재 미확인 |
| Q9 | 저장 조회조건 | TB_FX_SearchCondition 27건 값 확인 필요 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0053 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0053-001 | 초기화 | 로그인 완료, SCP0053 권한 있음 | 화면 열기 | 없음 | spdMain 에 시트 SCP BOM 생성됨. 조회조건 usrConditionPanel1 표시됨 | Form_Load, SCP BOM |
| TC-SCP0053-002 | 초기화 | TC-001 완료 | spdMain 헤더 확인 | 없음 | 헤더 행 1개, 표시 컬럼 18개, 숨김 컬럼 9개임 | SCP BOM, SetSpreadInit:216 |
| TC-SCP0053-003 | 그리드 | TC-001 완료 | spdMain 표시 컬럼 헤더 대조 | 없음 | Div, Plant Code, Model, Model Name, BOM Level, Parent Item, Parent Item Name, Child Item, Child Item Name, Alt ID, Alt Priority, Simulator Alt Priority, SCP YN, Simulator SCP YN, Common Cell, Eco Code, Effective Start Date, Effective End Date 18개 표시됨. 순서는 메타 정렬 컬럼 기준 확인 필요 | SCP BOM |
| TC-SCP0053-004 | 그리드 | TC-001 완료 | spdMain 숨김 컬럼 확인 | 없음 | BOM_LEVEL, CHILD_ITEM, CHILD_MATERIAL, CHILD_MATERIAL_NAME, DIVSION_ID, PARENT_MATERIAL, PARENT_MATERIAL_NAME, PLANT_CD, SCP_YN 9개 화면에 없음 | SCP BOM |
| TC-SCP0053-005 | 조회 | 조회 대상 BOM 데이터 있음 | cboDivision 선택, clbPlantSite 체크, 조회 클릭 | Division 81, Plant Site 1개 이상 | spdMain 시트 SCP BOM 에 결과 표시됨. 행 수 SP 결과와 같음 | SCP.SCP0053_GET_SCP_BOM, SCP0053_GET_SCP_BOM |
| TC-SCP0053-006 | 조회 | TC-005 조건 | txtModelID, txtParentID, txtChildID 입력 뒤 조회 | 각 입력란 여러 줄 값 2건 | 입력 값에 해당하는 행만 표시됨. 분리 규칙은 SP STRING_SPLIT 확인 필요 | SCP.SCP0053_GET_SCP_BOM, SCP0053_GET_SCP_BOM |
| TC-SCP0053-007 | 조회 | TC-005 조건 | ucbAltBOM 체크, 해제 각각 조회 | Alter BOM Y, N | 결과 차이 AS-IS 와 같음. 파라미터 매핑 확인 필요 | SCP.SCP0053_GET_SCP_BOM, SCP0053_GET_SCP_BOM |
| TC-SCP0053-008 | 조회 | 해당 조건 데이터 없음 | 없는 Model 값으로 조회 | txtModelID 존재하지 않는 값 | spdMain 0행 표시됨. 메시지 원문 확인 필요 | SCP.SCP0053_GET_SCP_BOM |
| TC-SCP0053-009 | 조회 | 없음 | cboDivision 비운 채 조회 | Division 미선택 | 조회 안 됨. 필수 메시지 원문 확인 필요 | SCP.SCP0053_GET_SCP_BOM, ClbDivision_SelectedIndexChanged |
| TC-SCP0053-010 | 조회 | SP 오류 상황 준비 | 조회 클릭 | SP 예외 발생 값 | 오류 메시지 표시, spdMain 기존 데이터 처리 AS-IS 와 같음. 처리 방식 확인 필요 | SCP.SCP0053_GET_SCP_BOM, SCP0053_GET_SCP_BOM |
| TC-SCP0053-011 | 저장 | TC-005 결과 있음, 편집 컬럼 확인 완료 | spdMain 셀 수정 뒤 저장 클릭 | 수정 행 1건 | SCM_MST_ALTER_BOM 1건 UPDATE, SCM_MST_ALTER_BOM_H 1건 INSERT, SCM_SYS_LOG_BATCH 기록됨 | SCP.SCP0053_SAVE_SCP_BOM, SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-012 | 저장 | TC-011 완료 | 저장 뒤 spdMain 확인 | 없음 | 재조회 실행, 수정 값 표시됨 | SCP.SCP0053_SAVE_SCP_BOM, SCP.SCP0053_GET_SCP_BOM |
| TC-SCP0053-013 | 저장 | 저장 SP 가 ERR_MESSAGE 반환하는 데이터 준비 | spdMain 셀 수정 뒤 저장 클릭 | 오류 유발 값 | dtErr.Rows[0]["ERR_MESSAGE"] 원문 표시됨. 테이블 변경 0건 | SCP.SCP0053_SAVE_SCP_BOM, SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-014 | 저장 | TC-005 결과 있음 | 수정 없이 저장 클릭 | 변경 행 0건 | AS-IS 와 같은 메시지, SP 호출 여부 확인 필요 | SCP.SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-015 | 저장 | TC-005 결과 있음 | spdMain 2행 수정 뒤 저장 | 수정 행 2건 | 2건 UPDATE, 이력 2건 INSERT | SCP.SCP0053_SAVE_SCP_BOM, SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-016 | 이벤트 | TC-001 완료 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtModelID 에 선택 값 sItemId 입력됨. 팝업 화면ID 확인 필요 | btnItemId_Click |
| TC-SCP0053-017 | 이벤트 | TC-001 완료 | btnItemId 클릭 뒤 팝업 취소 | 선택 없음 | txtModelID 기존 값 유지 여부 AS-IS 와 같음 | btnItemId_Click |
| TC-SCP0053-018 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | 81 → EE | AS-IS 와 같은 처리 결과임. 본문 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0053-019 | 이벤트 | TC-001 완료 | clbPlantSite 체크 2건 변경 | Plant Site 2건 | 체크 값 CODE 로 저장됨. GetCheckedListValue 2회 호출 결과 AS-IS 와 같음 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0053-020 | 이벤트 | TC-005 결과 있음 | spdMain 셀 편집 뒤 다른 셀로 이동 | 셀 값 변경 | 편집 종료 처리 AS-IS 와 같음. 본문 확인 필요 | SpdMain_EditModeOff |
| TC-SCP0053-021 | 이벤트 | TC-005 결과 있음 | spdMain 셀 편집 중 값 입력 | 문자 1자 | 편집 중 처리 AS-IS 와 같음. 본문 확인 필요 | SpdMain_EditChange |
| TC-SCP0053-022 | 이벤트 | TC-005 결과 있음 | spdMain Text 변경 발생 | 셀 값 변경 | 처리 결과 AS-IS 와 같음. 본문 확인 필요 | spdMain_TextChanged |
| TC-SCP0053-023 | 이벤트 | TC-005 결과 있음 | spdMain 셀 더블클릭 | 1행 MODEL_ID 셀 | 처리 결과 AS-IS 와 같음. 본문 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0053-024 | 이벤트 | 결과 100행 이상 | spdMain 세로 스크롤 | 상단 행 변경 | 처리 결과 AS-IS 와 같음. 본문 확인 필요 | SpdMain_TopChange |
| TC-SCP0053-025 | 이벤트 | TC-005 결과 있음 | spdMain 셀 클릭 | 1행 ALT_PRIORITY 셀 | 처리 결과 AS-IS 와 같음. 본문 확인 필요 | SpdMain_CellClick |
| TC-SCP0053-026 | 이벤트 | TC-005 결과 있음 | spdMain 셀 값 수정 | 1행 값 변경 | dsdmMain Changed 발생, 변경 행 표시 AS-IS 와 같음. 본문 확인 필요 | SpdMain_Changed |
| TC-SCP0053-027 | 이벤트 | TC-005 결과 있음 | spdMain 에 여러 셀 붙여넣기 | 2행 x 2열 | 붙여넣은 행 변경 처리 AS-IS 와 같음. 본문 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0053-028 | 이벤트 | TC-001 완료 | spdMain 활성 시트 SCP BOM 선택 | 시트명 SCP BOM | ChangeSheet, ChangeActiveSheet 실행, 활성 시트 SCP BOM 유지 | SpdMain_ActiveSheetChanged, SCP BOM |
| TC-SCP0053-029 | 초기화 | 저장 조회조건 있음 | 화면 열기 | TB_FX_SearchCondition 값 | 조회조건 초기값 AS-IS 와 같음. 값 확인 필요 | Form_Load |
| TC-SCP0053-030 | 이벤트 | TC-005 결과 있음 | EditButton 클릭 | spdMain 시트 SCP BOM 활성 | 편집 상태 전환됨. 엔드포인트 호출 0건 | SCP BOM |
| TC-SCP0053-031 | division | division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 사용자 준비 | division 별 화면 열기 뒤 spdMain 컬럼 확인 | 14개 division | 14개 division 표시 컬럼 18개 같음 | SCP BOM |
| TC-SCP0053-032 | division | Division 81, EE 데이터 있음 | cboDivision 81, EE 각각 조회 | Division 81, EE | 각 결과 DIVISION_ID 가 선택 값과 같음 | SCP.SCP0053_GET_SCP_BOM, ClbDivision_SelectedIndexChanged |
| TC-SCP0053-033 | 권한 | 조회 권한만 있는 그룹 사용자 | 화면 열기, 저장 클릭 | TB_FX_GroupMenuAuth 그룹 1건 | 저장 불가 처리 AS-IS 와 같음. C/R/U/D 값 확인 필요 | SCP.SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-034 | 권한 | 저장 권한 있는 그룹 사용자 | TC-011 절차 | TB_FX_GroupMenuAuth 그룹 1건 | 저장 정상 처리됨 | SCP.SCP0053_SAVE_SCP_BOM, SCP0053_SAVE_SCP_BOM |
