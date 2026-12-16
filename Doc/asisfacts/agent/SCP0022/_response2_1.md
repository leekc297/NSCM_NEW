=== FILE: business_analysis.md ===
# SCP0022 Formation 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0022 |
| 화면명 | Formation (폼 Text "Formation", Designer.cs:477) |
| 폼 클래스 | SCP0022_Formation |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.csproj |
| 관리 대상 | Material, Plant Site 단위 Formation L/T와 수율(LT_FORMATION, ADD_LT_FORMATION, FORMATION_YIELD, CHAR_YIELD, SSP_MODIFY_YIELD, FORMATION_TOTAL_YIELD) |
| 기간 예외 | Formation Except 시트: 기간(formation_start_date ~ formation_end_date)별 수율 예외값. Formation Except LT 시트: 기간별 L/T 예외값 |
| 업무 목적 원문 | Fact Pack 에 없음. 확인 필요 |
| 범위 | 시트 3개(Formation, Formation Except, Formation Except LT), 활성 엔드포인트 6개, 이벤트 핸들러 12개 |
| 범위 제외 | 1753줄 주석 처리된 `SCP.SCP0022_GET_FORMATION_EXCEPT` 호출 1건. 현행 호출은 1767줄 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:272, 276, 277 에서 시트 3개 생성, InitSpread:304, 320, 335 에서 SetSheetHeaderColumn 으로 메타 헤더 적용 | spdMain 에 Formation, spdExcept 에 Formation Except, Formation Except LT 탭 표시 |
| S2 | Division 선택 | CboDivision_SelectedIndexChanged 실행 | 처리 내용 미추출. 확인 필요 |
| S3 | Plant Site 체크, Material 입력 | clbPlantSite 값은 GetCheckedListValue 로 CODE 목록을 읽음 | 조회 조건 준비 |
| S4 | Material 옆 btnItemId 클릭 | btnItemId_Click 실행 | 1892줄에서 txtItemId.Text 에 itemId 입력. 팝업 화면ID 미추출 |
| S5 | 조회(FindButton) | FindData_Main:1690, FindData_Except:1767, FindData_ExceptLT:1817 호출. 651~666줄에서 ChangeSheet, ChangeActiveSheet 로 하단 탭 전환 | 3개 시트에 조회 결과 표시. 3개를 한 번에 부르는지 분기 조건 미추출 |
| S6 | Formation 시트 수정 후 저장(SaveButton) | SaveData_Main:845 에서 `SCP.SCP0022_SAVE_Formation` 호출 | SCP0022_SAVE_FORMATION 저장 뒤 FindData_Main 재조회 |
| S7 | Formation Except 시트 수정 후 저장 | SaveExcept:955 에서 `SCP.SCP0022_SAVE_FORMATION_EXCEPT` 호출. 오류 시 1020줄 dtErr.Rows[0]["ERR_MESSAGE"] 읽음 | SCP0022_SAVE_FORMATION_EXCEPT 저장 뒤 FindData_Except 재조회 |
| S8 | Formation Except LT 시트 수정 후 저장 | SaveExceptLT:1097 에서 `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` 호출. 오류 시 1161줄 ERR_MESSAGE 읽음 | SCP0022_SAVE_FORMATION_EXCEPT_LT 저장 뒤 FindData_ExceptLT 재조회 |
| S9 | 하단 탭 전환 | SpdExcept_ActiveSheetChanging, SpdExcept_ActiveSheetChanged 실행 | 처리 내용 미추출. 확인 필요 |
| S10 | 편집(EditButton) | 722줄 spdMain, 736줄 `_sActiveSheetName == "Formation Except"`, 745줄 `_sActiveSheetName == "Formation Except LT"` 조건으로 GetSheetInfo 호출 | 활성 Spread, 활성 시트 기준 편집 대상 결정 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
  → CreateSpread: AddSheet Formation(272), Formation Except(276), Formation Except LT(277)
  → InitSpread: SetSheetHeaderColumn(304, 320, 335) ← SCM_MST_SHEET_COLUMNS 55행

[조회]
  조회조건 입력(cboDivision, clbPlantSite, txtItemId)
  → FindButton
  → FindData_Main(1690)     → SCP.SCP0022_GET_FORMATION           → SCP0022_GET_FORMATION           → spdMain(Formation)
  → FindData_Except(1767)   → SCP.SCP0022_GET_FORMATION_EXCEPT    → SCP0022_GET_FORMATION_EXCEPT    → spdExcept(Formation Except)
  → FindData_ExceptLT(1817) → SCP.SCP0022_GET_FORMATION_EXCEPT_LT → SCP0022_GET_FORMATION_EXCEPT_LT → spdExcept(Formation Except LT)
  → ChangeSheet, ChangeActiveSheet(651~666)

[저장]
  그리드 수정(SpdMain_EditChange, SpdMain_EditModeOff, SpdMain_Changed / SpdExcept_EditChange, SpdExcept_EditModeOff, SpdExcept_Changed)
  → SaveButton
  → SaveData_Main(845)  → SCP.SCP0022_SAVE_Formation           → SCP0022_SAVE_FORMATION           → FindData_Main 재조회
  → SaveExcept(955)     → SCP.SCP0022_SAVE_FORMATION_EXCEPT    → SCP0022_SAVE_FORMATION_EXCEPT    → ERR_MESSAGE 확인(1020) → FindData_Except 재조회
  → SaveExceptLT(1097)  → SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT → SCP0022_SAVE_FORMATION_EXCEPT_LT → ERR_MESSAGE 확인(1161) → FindData_ExceptLT 재조회
```

SaveButton 이 3개 저장을 한 번에 실행하는지, 변경된 시트만 실행하는지 분기 조건 미추출.

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | Division 은 필수 조회조건임 | 라벨 원문 "Division*" (Designer.cs:299) | 라벨 표시 확인. 미입력 검증 코드 미추출 |
| R2 | Plant Site 조건은 체크한 항목의 CODE 목록으로 넘김 | GetCheckedListValue 호출 FindData_Main:1672, 1673, FindData_Except:1736, 1737, FindData_ExceptLT:1801, 1802, SetChangedControl:1656 | 확인 |
| R3 | 조회 SP 3종은 다건 조건을 STRING_SPLIT 으로 분리함 | SCP0022_GET_FORMATION, SCP0022_GET_FORMATION_EXCEPT, SCP0022_GET_FORMATION_EXCEPT_LT 참조 객체 REF:STRING_SPLIT | 분리 대상 파라미터 미추출 |
| R4 | 저장 SP 3종은 배열 파라미터를 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 분리함 | SAVE SP 3종 참조 객체 | 구분자 형식 미추출 |
| R5 | 저장 SP 3종은 SCM_MST_SITE, SCM_MST_PLANT_SN 을 읽어 임시 테이블(VIRTUAL_SITE)에 넣은 뒤 대상 테이블에 MERGE 함 | SAVE SP 3종 참조 객체 | Virtual Site 전개 조건 미추출 |
| R6 | SCP0022_SAVE_FORMATION 은 DELETE 가 없음. MERGE, INSERT, UPDATE 만 있음 | SCP0022_SAVE_FORMATION 참조 객체 | 확인 |
| R7 | SCP0022_SAVE_FORMATION_EXCEPT, SCP0022_SAVE_FORMATION_EXCEPT_LT 는 DELETE 가 있음 | DELETE:SCP_MST_FORMATION_EXCEPT, DELETE:SCP_OPMZ_MST_FORMATION_EXCEPT_LT | 화면 삭제 동작 미추출 |
| R8 | 저장 시 이력 테이블(_H)에 INSERT 하고 HIST SP 를 실행함 | SCP_MST_FORMATION_H + PR_SCP_MST_FORMATION_HIST, SCP_MST_FORMATION_EXCEPT_H + PR_SCP_MST_FORMATION_EXCEPT_HIST, SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H + PR_SCP_MST_FORMATION_EXCEPT_LT_HIST | 확인 |
| R9 | 저장 시 SCM_SYS_LOG_BATCH 에 로그를 남기고 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 실행함 | SAVE SP 3종 참조 객체 | 확인 |
| R10 | 저장 뒤 같은 시트를 다시 조회함 | flow.csv SaveData_Main > FindData_Main, SaveExcept > FindData_Except, SaveExceptLT > FindData_ExceptLT | 확인 |
| R11 | Formation Except, Formation Except LT 저장 오류는 SP 반환 ERR_MESSAGE 로 표시함 | SaveExcept:1020, SaveExceptLT:1161 | 표시 방법 미추출 |
| R12 | Formation 저장 오류 처리는 ERR_MESSAGE 읽기가 없음 | meta_reads.csv 2행에 SaveData_Main 없음 | 확인 필요 |
| R13 | Formation Except 입력 필수 컬럼: formation_start_date, formation_end_date, formation_yield, CHAR_YIELD | 메타 라벨 "Start Date*", "End Date*", "Formation Yield(%)*", "Characteristic Yield(%)*" | 라벨 표시 확인. 검증 코드 미추출 |
| R14 | Formation Except LT 입력 필수 컬럼: formation_start_date, formation_end_date, LT_FORMATION | 메타 라벨 "Start Date*", "End Date*", "Foramtion L/T (Days)*" | 라벨 표시 확인. 검증 코드 미추출 |
| R15 | 기간 예외 시트 2개는 원래 키(ORG_DIVISION_ID, ORG_PLANT_SITE_ID, ORG_ITEM_ID, ORG_FORMATION_START_DATE, ORG_FORMATION_END_DATE)를 행에 함께 가짐 | grid_effective.csv | 키 변경 저장 처리 방식 미추출 |
| R16 | 기간 겹침 검사, 시작일 ≤ 종료일 검사 | Fact Pack 에 없음 | 확인 필요 |
| R17 | 날짜 버킷(주, 월) 규칙 | Fact Pack 에 없음 | 해당 사실 없음 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 메서드:줄 | SP | 읽기 | 쓰기 | 내부 실행 SP, 함수 |
|---|---|---|---|---|---|
| `SCP.SCP0022_GET_FORMATION` | FindData_Main:1690 | SCP0022_GET_FORMATION | SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_FINAL_ITEM_V, SCP_MST_FORMATION, SSP_MST_MODEL_USER, SCM_MST_SSO_USER_INFO, SCM_MST_SITE | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0022_GET_FORMATION_EXCEPT` | FindData_Except:1767 | SCP0022_GET_FORMATION_EXCEPT | SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT, SCM_MST_SITE, SCM_MST_ITEM_SN | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | FindData_ExceptLT:1817 | SCP0022_GET_FORMATION_EXCEPT_LT | SCP_MST_FORMATION, SCP_OPMZ_MST_FORMATION_EXCEPT_LT, SCM_MST_SITE, SCM_MST_ITEM_SN | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0022_SAVE_Formation` | SaveData_Main:845 | SCP0022_SAVE_FORMATION | SCM_MST_SITE, SCM_MST_PLANT_SN, SCP_MST_FORMATION | MERGE/INSERT/UPDATE SCP_MST_FORMATION, INSERT SCP_MST_FORMATION_H, INSERT SCM_SYS_LOG_BATCH, 임시 #SCP_MST_FORMATION_VIRTUAL_SITE | PR_SCP_MST_FORMATION_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| `SCP.SCP0022_SAVE_FORMATION_EXCEPT` | SaveExcept:955 | SCP0022_SAVE_FORMATION_EXCEPT | SCM_MST_SITE, SCM_MST_PLANT_SN, SCP_MST_FORMATION_EXCEPT | MERGE/INSERT/UPDATE/DELETE SCP_MST_FORMATION_EXCEPT, INSERT SCP_MST_FORMATION_EXCEPT_H, INSERT SCM_SYS_LOG_BATCH, 임시 #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE | PR_SCP_MST_FORMATION_EXCEPT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` | SaveExceptLT:1097 | SCP0022_SAVE_FORMATION_EXCEPT_LT | SCM_MST_SITE, SCM_MST_PLANT_SN, SCP_OPMZ_MST_FORMATION_EXCEPT_LT | MERGE/INSERT/UPDATE/DELETE SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H, INSERT SCM_SYS_LOG_BATCH, 임시 #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL | PR_SCP_MST_FORMATION_EXCEPT_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 엔드포인트 키 `SCP.SCP0022_SAVE_Formation` 은 대소문자를 섞어 씀. SP 명은 SCP0022_SAVE_FORMATION 임
- UPDATE:TG, DELETE:TG 는 MERGE 대상 별칭 TG 임
- Formation Except LT 대상 테이블은 SCP_OPMZ_MST_FORMATION_EXCEPT_LT 이고 접두어가 다른 2개 테이블(SCP_MST_*)과 다름

## 6. Division, 권한별 변형

| 항목 | 사실 |
|---|---|
| Division 종류 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14종) |
| 표시 컬럼 수 | Formation 15, Formation Except 14, Formation Except LT 19. 14종 같음 |
| Division 분기 코드 | 0건 |
| 선택(USER_SELECTABLE) 컬럼 | 0건 |
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. 그룹별 C/R/U/D 값 미추출 |
| 조회조건 저장값 | TB_FX_SearchCondition 66행, TB_FX_Favorite 52행 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 사실 없음. SCM_SYS_LOG_BATCH 기록과 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 실행은 DB 내부 처리임. PR_SCM_SYS_LOG_BATCH_CALL_TRAN 이 외부 연계를 부르는지 미확인.

## 8. 미확정, 확인 필요

| No | 항목 | 확인 방법 |
|---:|---|---|
| 1 | FindButton, SaveButton 이 3개 시트를 한 번에 처리하는지, 활성 시트 또는 변경 시트만 처리하는지 | FindButton(651~666줄 포함), SaveButton 본문 분기 확인 |
| 2 | SaveData_Main 저장 오류 표시 방법 | SaveData_Main 845줄 이후 본문 확인 |
| 3 | btnItemId_Click 이 여는 품목 선택 팝업 화면ID | btnItemId_Click 본문 확인 |
| 4 | CboDivision_SelectedIndexChanged 가 clbPlantSite 목록을 다시 읽는지 | 핸들러 본문 확인 |
| 5 | 필수(*) 컬럼 검증, 기간 겹침, 시작일 ≤ 종료일 검사 위치 | SpdExcept_EditModeOff, SpdExcept_Changed, SaveExcept, SaveExceptLT, SAVE SP 본문 확인 |
| 6 | Formation Except, Formation Except LT 행 삭제 방법 | SP 에 DELETE 있음. 화면 삭제 버튼, 삭제 표시 방식 미추출 |
| 7 | Formation Except LT 의 plant_site_id, ORG_* 5컬럼 표시 여부 | 메타상 기본 표시. Formation Except 는 같은 6컬럼 숨김. AS-IS 실행 화면 대조 |
| 8 | 저장 SP Virtual Site 전개 조건 | SAVE SP 3종 원문 확인 |
| 9 | 1753줄 주석 처리된 `SCP.SCP0022_GET_FORMATION_EXCEPT` 호출 | 현행 기능에서 제외함. 주석 사유 확인 |
| 10 | TB_FX_GroupMenuAuth 13행 C/R/U/D 값 | 메타 원문 조회 |

=== FILE: screen_design.md ===
# SCP0022 Formation 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0022 |
| 화면명 | Formation |
| 폼 클래스 | SCP0022_Formation |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 원문 미추출) |
| 그리드 구성 | 메타(SCM_MST_SHEET_COLUMNS 55행) + Designer.cs 헤더 스타일 변경 |
| 시트 | Formation (spdMain), Formation Except (spdExcept 탭 1), Formation Except LT (spdExcept 탭 2) |
| 엔드포인트 | `SCP.SCP0022_GET_FORMATION`, `SCP.SCP0022_GET_FORMATION_EXCEPT`, `SCP.SCP0022_GET_FORMATION_EXCEPT_LT`, `SCP.SCP0022_SAVE_Formation`, `SCP.SCP0022_SAVE_FORMATION_EXCEPT`, `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` |

## 2. 화면 레이아웃

### 2-1. 분할 트리 (controls.csv parent, props.csv 기준)

```
SCP0022_Formation (this)  높이 계산값 602 = 48 + 554
├─ usrConditionPanel1   Dock Top, 1084 x 48, UsrPanelType HidePanel        [조회조건 8.0%]
│   └─ usrLayoutControl2   Dock Fill, 1084 x 48, Text "usrLayoutControl2"
│       └─ layoutControlGroup2   1084 x 49 (parent 미추출)
│           ├─ Division             200 x 29, Text "Division*",   Control = cboDivision 145 x 20
│           ├─ layoutControlItem7   186 x 29, Text "Plant Site",  Control = clbPlantSite 127 x 21
│           ├─ lblItemId            150 x 29, Text "Material",    Control = txtItemId 100 x 21
│           ├─ layoutControlItem4    43 x 29, Text 없음,          Control = btnItemId 39 x 25
│           └─ emptySpaceItem1      485 x 29
└─ splitContainer1   Dock Fill, Orientation Horizontal, 1084 x 554, SplitterDistance 409
    ├─ Panel1 (상)  409 = 73.8%   spdMain    Dock Fill 1084 x 409   시트 Formation
    ├─ 분할선        4 = 0.7%
    └─ Panel2 (하)  141 = 25.5%   spdExcept  Dock Fill 1084 x 141   탭 Formation Except, Formation Except LT

parent 없음: usrButton1 (75 x 23), spdMain_Sheet1, spdExcept_Sheet1
```

- 비율 분모는 splitContainer1 높이 554. 분할선 제외 기준은 상 74.4%, 하 25.6%
- 조회조건 항목 폭 합계 1064, 그룹 폭 1084. 차이 20 미확인
- 조회조건 좌우 순서는 Location 미추출. 아래 그림은 Designer.cs 선언 순서(41~45줄)에서 emptySpaceItem1 을 끝으로 옮긴 배치이고 확인 필요

### 2-2. 텍스트 와이어프레임

```
+--------------------------------------------------------------------------------------------+
| Division* [cboDivision   v]  Plant Site [clbPlantSite v]  Material [txtItemId ][btnItemId]   (여백 485) |  48
+--------------------------------------------------------------------------------------------+
| spdMain : Formation                                                                        |
|                                                                                            |  409 (73.8%)
+============================================================================================+  분할선 4
| [Formation Except] [Formation Except LT]                                                   |
| spdExcept                                                                                  |  141 (25.5%)
+--------------------------------------------------------------------------------------------+
```

| 영역 | 컨트롤 | 크기 |
|---|---|---|
| 조회조건 | usrConditionPanel1, usrLayoutControl2, cboDivision, clbPlantSite, txtItemId, btnItemId | 1084 x 48 |
| 버튼 | FindButton, SaveButton, EditButton (프레임워크 툴바), usrButton1 | 툴바 위치 미추출. usrButton1 배치 미확인 |
| 상단 그리드 | spdMain (spdMain_Sheet1) | 1084 x 409 |
| 하단 그리드 | spdExcept (spdExcept_Sheet1), 탭 2개 | 1084 x 141 |
| 팝업 | btnItemId_Click 이 여는 품목 선택 팝업 | 화면ID 미추출 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" (표시 라벨 아님) | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y (라벨 *) | SelectedIndexChanged → CboDivision_SelectedIndexChanged | 단일 선택 콤보 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | 확인 필요 | 없음 | 다중 선택 콤보 (값 CODE) |
| txtItemId | UsrMultiLineEditor | "Material" | 확인 필요 | 확인 필요 | 없음 (btnItemId_Click 1892줄이 Text 대입) | 여러 줄 입력 |
| btnItemId | UsrButton | 없음 | 해당 없음 | 해당 없음 | Click → btnItemId_Click | 품목 선택 팝업 버튼 |
| usrButton1 | UsrButton | 없음 | 75 x 23, parent 없음 | 해당 없음 | 없음 | 확인 필요 |
| splitContainer1 | SplitContainer | 없음 | Horizontal, SplitterDistance 409 | 해당 없음 | 없음 | 상하 분할 레이아웃 |
| spdMain | FpSpread | 없음 | 시트 Formation | 해당 없음 | CellClick → SpdMain_CellClick, EditChange → SpdMain_EditChange, EditModeOff → SpdMain_EditModeOff, dsdmMain.Changed → SpdMain_Changed | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | 없음 (AddSheet Formation 으로 대체 여부 확인 필요) |
| spdExcept | FpSpread | 없음 | 시트 Formation Except, Formation Except LT | 해당 없음 | EditChange → SpdExcept_EditChange, EditModeOff → SpdExcept_EditModeOff, dsdmExcept.Changed → SpdExcept_Changed, ActiveSheetChanged → SpdExcept_ActiveSheetChanged, ActiveSheetChanging → SpdExcept_ActiveSheetChanging | 탭 + Wijmo FlexGrid 2개 |
| spdExcept_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | 없음 (AddSheet 로 대체 여부 확인 필요) |

레이아웃 항목: Division(LayoutControlItem, cboDivision), layoutControlItem7(clbPlantSite), lblItemId(txtItemId), layoutControlItem4(btnItemId), layoutControlGroup2(LayoutControlGroup), emptySpaceItem1(EmptySpaceItem).

## 4. 그리드 명세

공통 사항
- 출처: 55컬럼 META. HARDCODED 컬럼 0건
- Division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음
- 컬럼 순서는 grid_effective.csv 행 순서임. 메타 컬럼 순서값 미추출
- 셀 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출로 확인 필요
- 편집 가능 여부는 EditButton, 이벤트 핸들러 본문 미추출로 확인 필요. 라벨 * 컬럼은 입력 필수 표시임
- 헤더 스타일: Designer.cs 392~395, 443~446줄 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced

### 4-1. Formation (spdMain, 메타 16행, 표시 15)

| No | 컬럼 | 헤더 | 출처 | Division별 표시 | 편집 |
|---:|---|---|---|---|---|
| 1 | ADD_LT_FORMATION | Formation Add L/T (Days) | META | 14종 기본 | 확인 필요 |
| 2 | CHAR_YIELD | Characteristic Yield(%) | META | 14종 기본 | 확인 필요 |
| 3 | CREATED_BY | Created By | META | 14종 기본 | 확인 필요 |
| 4 | CREATION_DATE | Creation Date | META | 14종 기본 | 확인 필요 |
| 5 | DIVISION_ID | Division | META | 14종 기본 | 확인 필요 |
| 6 | FORMATION_TOTAL_YIELD | Formation Total Yield(%) | META | 14종 기본 | 확인 필요 |
| 7 | FORMATION_YIELD | Formation Yield(%) | META | 14종 기본 | 확인 필요 |
| 8 | ITEM_ID | Material | META | 14종 기본 | 확인 필요 |
| 9 | LAST_UPDATE_DATE | Last Update Date | META | 14종 기본 | 확인 필요 |
| 10 | LAST_UPDATED_BY | Last Updated By | META | 14종 기본 | 확인 필요 |
| 11 | LT_FORMATION | Foramtion L/T (Days) | META | 14종 기본 | 확인 필요 |
| 12 | NICK_NAME | Nick Name | META | 14종 기본 | 확인 필요 |
| 13 | plant_site_id | PLANT_SITE_ID | META | 14종 숨김 | 해당 없음 |
| 14 | plant_site_name | Plant Site | META | 14종 기본 | 확인 필요 |
| 15 | SHIPMENT_PIC_USER | Model PIC | META | 14종 기본 | 확인 필요 |
| 16 | SSP_MODIFY_YIELD | User Modify Yield(%) | META | 14종 기본 | 확인 필요 |

### 4-2. Formation Except (spdExcept 탭 1, 메타 20행, 표시 14)

| No | 컬럼 | 헤더 | 출처 | Division별 표시 | 편집 |
|---:|---|---|---|---|---|
| 1 | CHAR_YIELD | Characteristic Yield(%)* | META | 14종 기본 | 입력 필수 표시 |
| 2 | created_by | Created By | META | 14종 기본 | 확인 필요 |
| 3 | creation_date | Creation Date | META | 14종 기본 | 확인 필요 |
| 4 | division_id | Division | META | 14종 기본 | 확인 필요 |
| 5 | except_comment | Comment | META | 14종 기본 | 확인 필요 |
| 6 | formation_end_date | End Date* | META | 14종 기본 | 입력 필수 표시 |
| 7 | formation_start_date | Start Date* | META | 14종 기본 | 입력 필수 표시 |
| 8 | FORMATION_TOTAL_YIELD | Formation Total Yield(%) | META | 14종 기본 | 확인 필요 |
| 9 | formation_yield | Formation Yield(%)* | META | 14종 기본 | 입력 필수 표시 |
| 10 | item_id | Material | META | 14종 기본 | 확인 필요 |
| 11 | last_update_date | Last Update Date | META | 14종 기본 | 확인 필요 |
| 12 | last_updated_by | Last Updated By | META | 14종 기본 | 확인 필요 |
| 13 | nick_name | Nick Name | META | 14종 기본 | 확인 필요 |
| 14 | ORG_DIVISION_ID | ORG_DIVISION_ID | META | 14종 숨김 | 해당 없음 |
| 15 | ORG_FORMATION_END_DATE | ORG_FORMATION_END_DATE | META | 14종 숨김 | 해당 없음 |
| 16 | ORG_FORMATION_START_DATE | ORG_FORMATION_START_DATE | META | 14종 숨김 | 해당 없음 |
| 17 | ORG_ITEM_ID | ORG_ITEM_ID | META | 14종 숨김 | 해당 없음 |
| 18 | ORG_PLANT_SITE_ID | ORG_PLANT_SITE_ID | META | 14종 숨김 | 해당 없음 |
| 19 | plant_site_id | PLANT_SITE_ID | META | 14종 숨김 | 해당 없음 |
| 20 | plant_site_name | Plant Site | META | 14종 기본 | 확인 필요 |

### 4-3. Formation Except LT (spdExcept 탭 2, 메타 19행, 표시 19)

| No | 컬럼 | 헤더 | 출처 | Division별 표시 | 편집 |
|---:|---|---|---|---|---|
| 1 | ADD_LT_FORMATION | Formation Add L/T (Days) | META | 14종 기본 | 확인 필요 |
| 2 | created_by | Created By | META | 14종 기본 | 확인 필요 |
| 3 | creation_date | Creation Date | META | 14종 기본 | 확인 필요 |
| 4 | DIVISION_ID | Division | META | 14종 기본 | 확인 필요 |
| 5 | except_comment | Comment | META | 14종 기본 | 확인 필요 |
| 6 | formation_end_date | End Date* | META | 14종 기본 | 입력 필수 표시 |
| 7 | formation_start_date | Start Date* | META | 14종 기본 | 입력 필수 표시 |
| 8 | ITEM_ID | Material | META | 14종 기본 | 확인 필요 |
| 9 | last_update_date | Last Update Date | META | 14종 기본 | 확인 필요 |
| 10 | last_updated_by | Last Updated By | META | 14종 기본 | 확인 필요 |
| 11 | LT_FORMATION | Foramtion L/T (Days)* | META | 14종 기본 | 입력 필수 표시 |
| 12 | NICK_NAME | Nick Name | META | 14종 기본 | 확인 필요 |
| 13 | ORG_DIVISION_ID | ORG_DIVISION_ID | META | 14종 기본 | 확인 필요 |
| 14 | ORG_FORMATION_END_DATE | ORG_FORMATION_END_DATE | META | 14종 기본 | 확인 필요 |
| 15 | ORG_FORMATION_START_DATE | ORG_FORMATION_START_DATE | META | 14종 기본 | 확인 필요 |
| 16 | ORG_ITEM_ID | ORG_ITEM_ID | META | 14종 기본 | 확인 필요 |
| 17 | ORG_PLANT_SITE_ID | ORG_PLANT_SITE_ID | META | 14종 기본 | 확인 필요 |
| 18 | plant_site_id | PLANT_SITE_ID | META | 14종 기본 | 확인 필요 |
| 19 | plant_site_name | Plant Site | META | 14종 기본 | 확인 필요 |

- 라벨 "Foramtion L/T (Days)" 철자는 메타 원문임
- Formation Except LT 13, 14, 15, 16, 17, 18번 컬럼은 Formation Except 에서 숨김이고 여기서는 기본 표시임. AS-IS 실행 화면 대조 필요

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load (.ctor:213) | CreateSpread AddSheet 272, 276, 277, InitSpread SetSheetHeaderColumn 304, 320, 335 | 없음 | 시트 3개 헤더 표시. Form_Load 에서 두 메서드로 이어지는 경로 확인 필요 |
| 조회 | FindButton | FindData_Main:1690 | `SCP.SCP0022_GET_FORMATION` | spdMain Formation 시트 |
| 조회 | FindButton | FindData_Except:1767 | `SCP.SCP0022_GET_FORMATION_EXCEPT` | spdExcept Formation Except 탭 |
| 조회 | FindButton | FindData_ExceptLT:1817 | `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | spdExcept Formation Except LT 탭 |
| 조회 | FindButton | 651~666줄 ChangeSheet, ChangeActiveSheet | 없음 | 하단 활성 탭 전환. 분기 조건 확인 필요 |
| 저장 | SaveButton | SaveData_Main:845 → FindData_Main | `SCP.SCP0022_SAVE_Formation` → `SCP.SCP0022_GET_FORMATION` | Formation 재조회 |
| 저장 | SaveButton | SaveExcept:955 → ERR_MESSAGE(1020) → FindData_Except | `SCP.SCP0022_SAVE_FORMATION_EXCEPT` → `SCP.SCP0022_GET_FORMATION_EXCEPT` | Formation Except 재조회, 오류 시 ERR_MESSAGE 표시 |
| 저장 | SaveButton | SaveExceptLT:1097 → ERR_MESSAGE(1161) → FindData_ExceptLT | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` → `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | Formation Except LT 재조회, 오류 시 ERR_MESSAGE 표시 |
| 편집 | EditButton | 722줄 spdMain, 736줄 Formation Except, 745줄 Formation Except LT 조건으로 GetSheetInfo | 없음 | 활성 시트 편집 대상 결정 |
| btnItemId 클릭 | btnItemId_Click (InitEvent:349) | 품목 선택 팝업 | 없음 | 1892줄 txtItemId.Text = itemId |
| cboDivision 변경 | CboDivision_SelectedIndexChanged (InitEvent:350) | 미추출 | 없음 | 확인 필요 |
| spdMain 셀 클릭 | SpdMain_CellClick (InitEvent:353) | 미추출 | 없음 | 확인 필요 |
| spdMain 셀 입력 중 | SpdMain_EditChange (InitEvent:355) | 미추출 | 없음 | 확인 필요 |
| spdMain 셀 입력 종료 | SpdMain_EditModeOff (InitEvent:356) | 미추출 | 없음 | 확인 필요 |
| spdExcept 셀 입력 중 | SpdExcept_EditChange (InitEvent:358) | 미추출 | 없음 | 확인 필요 |
| spdExcept 셀 입력 종료 | SpdExcept_EditModeOff (InitEvent:359) | 미추출 | 없음 | 확인 필요 |
| dsdmMain 변경 | SpdMain_Changed (InitEvent:363) | 미추출 | 없음 | 확인 필요 |
| dsdmExcept 변경 | SpdExcept_Changed (InitEvent:366) | 미추출 | 없음 | 확인 필요 |
| spdExcept 탭 전환 후 | SpdExcept_ActiveSheetChanged (InitEvent:370) | 미추출 | 없음 | 확인 필요 |
| spdExcept 탭 전환 전 | SpdExcept_ActiveSheetChanging (InitEvent:371) | 미추출 | 없음 | 확인 필요 |

## 6. 검증, 메시지

| No | 대상 | 검증 | 메시지 | 근거 |
|---:|---|---|---|---|
| V1 | cboDivision | 필수 표시 | 원문 미추출 | 라벨 "Division*" |
| V2 | Formation Except 입력 필수 컬럼 4개 | formation_start_date, formation_end_date, formation_yield, CHAR_YIELD | 원문 미추출 | 메타 라벨 * |
| V3 | Formation Except LT 입력 필수 컬럼 3개 | formation_start_date, formation_end_date, LT_FORMATION | 원문 미추출 | 메타 라벨 * |
| V4 | Formation Except 저장 | SP 오류 반환 | dtErr.Rows[0]["ERR_MESSAGE"] 값 | SaveExcept:1020 |
| V5 | Formation Except LT 저장 | SP 오류 반환 | dtErr.Rows[0]["ERR_MESSAGE"] 값 | SaveExceptLT:1161 |
| V6 | Formation 저장 | 오류 처리 | ERR_MESSAGE 읽기 없음. 확인 필요 | meta_reads.csv |

## 7. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출 |
| 화면 버튼 | FindButton(R), SaveButton(C, U), EditButton 추출. 행 추가, 삭제 버튼 미추출 |
| 삭제 | SCP0022_SAVE_FORMATION_EXCEPT, SCP0022_SAVE_FORMATION_EXCEPT_LT 에 DELETE 있음. SCP0022_SAVE_FORMATION 에 DELETE 없음 |

## 8. To-Be 전환 메모

| AS-IS | To-Be | 비고 |
|---|---|---|
| spdMain (FpSpread, 시트 1개) | Wijmo FlexGrid 1개 | 메타 SCM_MST_SHEET_COLUMNS Formation 16행 이관 |
| spdExcept (FpSpread, 시트 2개) | 탭 + Wijmo FlexGrid 2개 | 탭 전환 전, 후 처리는 SpdExcept_ActiveSheetChanging, SpdExcept_ActiveSheetChanged 본문 확인 뒤 결정 |
| EditChange, EditModeOff | FlexGrid cellEditEnding, cellEditEnded | 검증 규칙 미추출 |
| dsdmMain.Changed, dsdmExcept.Changed | CollectionView 변경 추적(trackChanges) | 변경 행 표시 방식 확인 필요 |
| splitContainer1 Horizontal 409:141 | 상하 분할 영역 73.8% : 25.5% | 분할선 4 |
| clbPlantSite CODE 목록 | 다중 선택 콤보 값 배열 | GetCheckedListValue 구분자 확인 필요 |
| STRING_SPLIT (조회 SP 3종) | Oracle 문자열 분리 함수 또는 컬렉션 | MSSQL 함수 잔존 금지 |
| 임시 테이블 #SCP_MST_FORMATION_VIRTUAL_SITE 등 5개 | Oracle GTT 또는 WITH 절 | SAVE SP 3종 |
| MERGE + 이력 _H INSERT + HIST SP | Oracle MERGE + 이력 INSERT | PR_SCP_MST_FORMATION_HIST, PR_SCP_MST_FORMATION_EXCEPT_HIST, PR_SCP_MST_FORMATION_EXCEPT_LT_HIST 전환 대상 |
| 엔드포인트 키 `SCP.SCP0022_SAVE_Formation` | API 경로, SP 명 대문자 통일 | SP 명 SCP0022_SAVE_FORMATION |
| 메뉴 버튼 권한 | TB_FX_GroupMenuAuth 13행 이관, menu-button-dynamic-fetch | 값 조회 필요 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | 조회조건 좌우 순서, 그룹 폭 차이 20 |
| 3 | usrButton1 용도, 배치 |
| 4 | spdMain_Sheet1, spdExcept_Sheet1 가 AddSheet 시트로 대체되는지 |
| 5 | FindButton, SaveButton 시트 분기 조건 |
| 6 | 이벤트 핸들러 12개 내부 처리 |
| 7 | 셀 타입, 편집 가능 컬럼 |
| 8 | Formation Except LT 6컬럼 표시 여부 |
| 9 | 품목 선택 팝업 화면ID |
| 10 | 행 삭제 방법 |
| 11 | 1753줄 주석 처리된 `SCP.SCP0022_GET_FORMATION_EXCEPT` 호출은 현행 기능에서 제외함. 주석 사유 미확인 |

=== FILE: unit_test.md ===
# SCP0022 Formation 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0022-001 | 초기화 | 메뉴 권한 R 이상 | SCP0022 화면 열기 | 없음 | spdMain 에 Formation 시트, spdExcept 에 Formation Except, Formation Except LT 탭 생성됨. 헤더는 SCM_MST_SHEET_COLUMNS 메타 라벨로 표시됨 | Form_Load, CreateSpread:272, 276, 277, InitSpread:304, 320, 335 |
| TC-SCP0022-002 | 그리드 | TC-001 완료 | spdMain 헤더 확인 | 없음 | 표시 컬럼 15개. plant_site_id 숨김. LT_FORMATION 헤더 "Foramtion L/T (Days)" 원문 표시 | Formation, SCM_MST_SHEET_COLUMNS |
| TC-SCP0022-003 | 그리드 | TC-001 완료 | spdExcept 의 Formation Except 탭 헤더 확인 | 없음 | 표시 컬럼 14개. plant_site_id, ORG_DIVISION_ID, ORG_PLANT_SITE_ID, ORG_ITEM_ID, ORG_FORMATION_START_DATE, ORG_FORMATION_END_DATE 숨김. "Start Date*", "End Date*", "Formation Yield(%)*", "Characteristic Yield(%)*" 표시 | Formation Except, SCM_MST_SHEET_COLUMNS |
| TC-SCP0022-004 | 그리드 | TC-001 완료 | spdExcept 의 Formation Except LT 탭 헤더 확인 | 없음 | 표시 컬럼 19개. "Start Date*", "End Date*", "Foramtion L/T (Days)*" 표시. ORG_* 5컬럼, plant_site_id 표시 여부는 AS-IS 화면과 대조 | Formation Except LT, SCM_MST_SHEET_COLUMNS |
| TC-SCP0022-005 | division | TC-001 완료 | cboDivision 을 14종으로 바꿔 가며 조회 후 시트별 표시 컬럼 수 확인 | Division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14종 모두에서 Formation 15, Formation Except 14, Formation Except LT 19 | Formation, Formation Except, Formation Except LT, grid_effective.csv |
| TC-SCP0022-006 | 조회 | Division 40 데이터 있음 | cboDivision 선택, clbPlantSite 1건 체크, FindButton 클릭 | Division 40, Plant Site 1건 | spdMain 에 SP 결과 행 수만큼 표시. NICK_NAME, plant_site_name 값 채워짐 | `SCP.SCP0022_GET_FORMATION`, SCP0022_GET_FORMATION, FindData_Main:1690 |
| TC-SCP0022-007 | 조회 | SCP_MST_FORMATION_EXCEPT 에 Division 40 데이터 있음 | TC-006 조건으로 FindButton 클릭 후 Formation Except 탭 확인 | Division 40, Plant Site 1건 | Formation Except 탭에 SP 결과 행 수만큼 표시 | `SCP.SCP0022_GET_FORMATION_EXCEPT`, SCP0022_GET_FORMATION_EXCEPT, FindData_Except:1767, Formation Except |
| TC-SCP0022-008 | 조회 | SCP_OPMZ_MST_FORMATION_EXCEPT_LT 에 Division 40 데이터 있음 | TC-006 조건으로 FindButton 클릭 후 Formation Except LT 탭 확인 | Division 40, Plant Site 1건 | Formation Except LT 탭에 SP 결과 행 수만큼 표시 | `SCP.SCP0022_GET_FORMATION_EXCEPT_LT`, SCP0022_GET_FORMATION_EXCEPT_LT, FindData_ExceptLT:1817, Formation Except LT |
| TC-SCP0022-009 | 조회 | TC-001 완료 | FindButton 클릭 후 spdExcept 활성 탭 확인 | Division 40 | 651~666줄 ChangeSheet, ChangeActiveSheet 결과대로 활성 탭 표시. 분기 조건은 AS-IS 실행 결과로 확정 | FindButton, Formation Except, Formation Except LT |
| TC-SCP0022-010 | 조회 | TC-001 완료 | clbPlantSite 2건 체크 후 FindButton 클릭 | Plant Site 2건 | 체크한 CODE 2건 행만 표시 | `SCP.SCP0022_GET_FORMATION`, GetCheckedListValue FindData_Main:1672, 1673 |
| TC-SCP0022-011 | 조회 | TC-001 완료 | txtItemId 에 품목 2줄 입력 후 FindButton 클릭 | Material 2건 | 입력한 ITEM_ID 2건 행만 표시. txtItemId 파라미터 전달 방식 확인 필요 | `SCP.SCP0022_GET_FORMATION`, SCP0022_GET_FORMATION (STRING_SPLIT) |
| TC-SCP0022-012 | 조회 | 없는 품목 코드 준비 | txtItemId 에 없는 품목 입력 후 FindButton 클릭 | Material 없는 코드 1건 | spdMain, Formation Except, Formation Except LT 0행. 오류 없음 | `SCP.SCP0022_GET_FORMATION`, `SCP.SCP0022_GET_FORMATION_EXCEPT`, `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` |
| TC-SCP0022-013 | 조회 | TC-001 완료 | cboDivision 비운 채 FindButton 클릭 | Division 없음 | 조회 미실행. 메시지 원문 확인 필요 | FindButton, cboDivision 라벨 "Division*" |
| TC-SCP0022-014 | 저장 | TC-006 조회 결과 1행 이상 | spdMain 1행 FORMATION_YIELD 수정 후 SaveButton 클릭 | FORMATION_YIELD 기존값 + 1 | SCP_MST_FORMATION 값 변경, SCP_MST_FORMATION_H 1건 추가, SCM_SYS_LOG_BATCH 기록. 저장 뒤 spdMain 재조회 | `SCP.SCP0022_SAVE_Formation`, SCP0022_SAVE_FORMATION, SaveData_Main:845, `SCP.SCP0022_GET_FORMATION` |
| TC-SCP0022-015 | 저장 | TC-014 사전조건 | spdMain 1행 FORMATION_YIELD 에 SP 오류를 내는 값 입력 후 SaveButton 클릭 | 오류 값은 SP 원문 확인 뒤 정함 | 오류 표시 방식 확인 필요. SaveData_Main 에 ERR_MESSAGE 읽기 없음 | `SCP.SCP0022_SAVE_Formation`, SCP0022_SAVE_FORMATION |
| TC-SCP0022-016 | 저장 | TC-007 조회 완료 | Formation Except 탭에 1행 입력 후 SaveButton 클릭 | Start Date, End Date, Formation Yield(%), Characteristic Yield(%) 입력 | SCP_MST_FORMATION_EXCEPT 1건 추가, SCP_MST_FORMATION_EXCEPT_H 기록. 저장 뒤 Formation Except 재조회 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT`, SCP0022_SAVE_FORMATION_EXCEPT, SaveExcept:955, `SCP.SCP0022_GET_FORMATION_EXCEPT` |
| TC-SCP0022-017 | 저장 | TC-007 조회 결과 1행 이상 | Formation Except 1행 삭제 후 SaveButton 클릭 | 삭제 대상 1행 | SCP_MST_FORMATION_EXCEPT 1건 삭제. 화면 삭제 방법 확인 필요 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT`, SCP0022_SAVE_FORMATION_EXCEPT (DELETE) |
| TC-SCP0022-018 | 저장 | TC-007 조회 완료 | Formation Except 에 SP 오류를 내는 행 입력 후 SaveButton 클릭 | 오류 값은 SP 원문 확인 뒤 정함 | dtErr ERR_MESSAGE 값 표시. 저장 안 됨 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT`, SaveExcept:1020 ERR_MESSAGE |
| TC-SCP0022-019 | 저장 | TC-008 조회 완료 | Formation Except LT 탭에 1행 입력 후 SaveButton 클릭 | Start Date, End Date, Foramtion L/T (Days) 입력 | SCP_OPMZ_MST_FORMATION_EXCEPT_LT 1건 추가, SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H 기록. 저장 뒤 Formation Except LT 재조회 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT`, SCP0022_SAVE_FORMATION_EXCEPT_LT, SaveExceptLT:1097, `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` |
| TC-SCP0022-020 | 저장 | TC-008 조회 결과 1행 이상 | Formation Except LT 1행 삭제 후 SaveButton 클릭 | 삭제 대상 1행 | SCP_OPMZ_MST_FORMATION_EXCEPT_LT 1건 삭제. 화면 삭제 방법 확인 필요 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT`, SCP0022_SAVE_FORMATION_EXCEPT_LT (DELETE) |
| TC-SCP0022-021 | 저장 | TC-008 조회 완료 | Formation Except LT 에 SP 오류를 내는 행 입력 후 SaveButton 클릭 | 오류 값은 SP 원문 확인 뒤 정함 | dtErr ERR_MESSAGE 값 표시. 저장 안 됨 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT`, SaveExceptLT:1161 ERR_MESSAGE |
| TC-SCP0022-022 | 저장 | TC-007 조회 완료 | Formation Except 행의 Start Date 비우고 SaveButton 클릭 | Start Date 빈 값 | 저장 막힘 여부, 메시지 원문 확인 필요 | Formation Except, 메타 라벨 "Start Date*" |
| TC-SCP0022-023 | 이벤트 | TC-001 완료 | btnItemId 클릭, 팝업에서 품목 1건 선택 | 품목 1건 | txtItemId 에 선택 품목 ID 입력됨 | btnItemId_Click, 1892줄 |
| TC-SCP0022-024 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | Division 40 → 81 | clbPlantSite 목록 변경 여부 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0022-025 | 이벤트 | TC-006 조회 결과 1행 이상 | spdMain 셀 1개 클릭 | 1행 ITEM_ID 셀 | 처리 결과 AS-IS 실행으로 확정. 하단 탭 연동 여부 확인 필요 | SpdMain_CellClick, Formation |
| TC-SCP0022-026 | 이벤트 | TC-006 조회 결과 1행 이상 | spdMain 셀 입력 중 값 변경 | FORMATION_YIELD 셀 | 처리 결과 AS-IS 실행으로 확정 | SpdMain_EditChange |
| TC-SCP0022-027 | 이벤트 | TC-006 조회 결과 1행 이상 | spdMain 셀 입력 후 다른 셀로 이동 | LT_FORMATION 셀 | 처리 결과 AS-IS 실행으로 확정 | SpdMain_EditModeOff |
| TC-SCP0022-028 | 이벤트 | TC-006 조회 결과 1행 이상 | spdMain 값 변경 후 행 상태 확인 | ADD_LT_FORMATION 셀 | 변경 행 표시 방식 AS-IS 실행으로 확정 | SpdMain_Changed (dsdmMain) |
| TC-SCP0022-029 | 이벤트 | TC-007 조회 결과 1행 이상 | spdExcept 셀 입력 중 값 변경 | formation_yield 셀 | 처리 결과 AS-IS 실행으로 확정 | SpdExcept_EditChange, Formation Except |
| TC-SCP0022-030 | 이벤트 | TC-008 조회 결과 1행 이상 | spdExcept 셀 입력 후 다른 셀로 이동 | LT_FORMATION 셀 | 처리 결과 AS-IS 실행으로 확정 | SpdExcept_EditModeOff, Formation Except LT |
| TC-SCP0022-031 | 이벤트 | TC-007 조회 결과 1행 이상 | spdExcept 값 변경 후 행 상태 확인 | except_comment 셀 | 변경 행 표시 방식 AS-IS 실행으로 확정 | SpdExcept_Changed (dsdmExcept) |
| TC-SCP0022-032 | 이벤트 | Formation Except 탭에 변경 행 있음 | spdExcept 탭을 Formation Except LT 로 전환 | 없음 | 전환 전 확인 처리 여부 AS-IS 실행으로 확정 | SpdExcept_ActiveSheetChanging, Formation Except |
| TC-SCP0022-033 | 이벤트 | TC-001 완료 | spdExcept 탭 전환 후 EditButton 클릭 | 없음 | 전환한 탭(Formation Except LT) 기준으로 편집 대상 결정됨 | SpdExcept_ActiveSheetChanged, EditButton:745, Formation Except LT |
| TC-SCP0022-034 | 이벤트 | TC-001 완료 | spdMain 선택 후 EditButton 클릭 | 없음 | spdMain 활성 시트 기준으로 편집 대상 결정됨 | EditButton:722, Formation |
| TC-SCP0022-035 | 권한 | TB_FX_GroupMenuAuth 13행 원문 조회 | 그룹별 계정으로 화면 열고 FindButton, SaveButton 상태 확인 | 그룹 13건 | 그룹별 C/R/U/D 값대로 버튼 사용 가능. 값 확인 필요 | TB_FX_GroupMenuAuth, FindButton, SaveButton |
