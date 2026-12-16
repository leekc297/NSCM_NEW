=== FILE: business_analysis.md ===
# SCP0027 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0027 |
| 클래스 | SCP0027_ProjectRoute_Electrode |
| 도메인 | SCP Master |
| 폼 Text | "SCP0027_ProjectRoute_Electrode" (Designer.cs:445) |
| 관리 대상 | 저장 SP 가 SCM_MST_SITE_ITEM 을 MERGE 하고 SCM_MST_SITE_ITEM_PRIORITY 를 UPDATE, INSERT 함. 그리드 기본 표시 컬럼은 Division*, Plant Site*, Model*, Priority*, FROM*, TO*, Valid* 등 14개임 |
| 업무 정의 문구 | 확인 필요 |
| 기능 범위 | 조회(FindButton), 저장(SaveButton), 행 추가(InsertRow), 셀 편집, 붙여넣기, Model 검색(btnItemId) |
| 제외 | 삭제 엔드포인트 0건. 삭제 기능 유무 확인 필요 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls 실행. 287줄 `biz:CommonData.YesOrNo` 를 cboValid 에 DataBind 함. 289줄 `biz:CommonData.CommonDataList` [code=LookupCommon] 호출함. 294줄과 SetChangedPeriod 528줄에서 `biz:CommonData.CommonDataList` [code=PERIOD_ 계열] 호출함 | 조회조건 목록 채움. PERIOD_ 결과 사용처 확인 필요 |
| 2 | 조회조건 입력 | getDivision:46, getPlantSite:60, getOperationGroup:74 가 GetCheckedListValue 로 CODE 값을 모음 | 조회 파라미터 구성 |
| 3 | Division 선택 변경 | ClbDivision_SelectedIndexChanged 실행 | 본문 동작 확인 필요 |
| 4 | Operation Group 선택 변경 | cboOperationGroup_SelectedIndexChanged 실행 | 본문 동작 확인 필요 |
| 5 | Model 검색 버튼 클릭 | btnItemId_Click 481줄에서 txtItemId.Text 에 sItemId 를 넣음 | Model 조회조건 입력. 팝업 화면ID 확인 필요 |
| 6 | 조회 | FindButton > FindData > FindDataMain:500 이 `SCP.SCP0027_GET_ProjectRoute_Electrode` 호출. SP SCP0027_GET_PROJECTROUTE_ELECTRODE 실행. BeforeFindData:349 에서 spdMain_Change 를 떼고 AfterFindData:379 에서 다시 붙임 | Main 시트에 결과 표시 |
| 7 | 행 추가 | InsertRow:554 가 DIVISION_ID 셀을 콤보로 바꾸고 목록에 BLUtils.GetDivisionWithoutEE(false, "") 결과를 넣음 | 새 행 생성. 진입 버튼 확인 필요 |
| 8 | Plant Site 셀 클릭 | SpdMain_CellClick 1017줄 spdMain_Change 해제, 1026줄 PLANT_SITE_ID 콤보 설정, 1039줄 다시 연결 | 같은 행 DIVISION_ID 기준 목록 표시. DIVISION_ID 빈값이면 빈 목록 |
| 9 | 셀 값 변경 | spdMain_Change 938줄에서 drs[0]["nick_name"] 을 읽음 | nick_name 반영 컬럼 확인 필요 |
| 10 | 셀 더블클릭 | spdMain_CellDoubleClick 실행 | 본문 동작 확인 필요 |
| 11 | 붙여넣기 | SpdMain_ClipboardPasted 816줄 spdMain_Change 해제, 821줄 다시 연결 | 붙여넣기 중 변경 이벤트 실행 안 함 |
| 12 | 저장 | SaveButton > SaveData:698 이 `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` 호출. SP SCP0027_SAVE_PROJECTROUTE_ELECTRODE 실행. 저장 뒤 FindData > FindDataMain:500 으로 `SCP.SCP0027_GET_ProjectRoute_Electrode` 재호출 | 저장 결과 재조회 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → InitControls
     → cboValid DataBind (biz:CommonData.YesOrNo, 287)
     → biz:CommonData.CommonDataList [LookupCommon] (289)
     → biz:CommonData.CommonDataList [PERIOD_ || PERIOD_DEFAULT] (294)
     → SetChangedPeriod → biz:CommonData.CommonDataList [PERIOD_{p:value} || PERIOD_DEFAULT] (528)
     → 이벤트 연결 (ClbDivision_SelectedIndexChanged, btnItemId_Click, SpdMain_CellClick, spdMain_CellDoubleClick)
[조회조건 입력] clbDivision, clbPlantSite, cboOperationGroup, txtItemId(btnItemId), cboValid
[조회] FindButton → FindData → BeforeFindData(spdMain_Change 해제)
  → FindDataMain → SCP.SCP0027_GET_ProjectRoute_Electrode → SCP0027_GET_PROJECTROUTE_ELECTRODE
  → AfterFindData(spdMain_Change 연결) → Main 시트 표시
[편집] InsertRow / 셀 클릭(PLANT_SITE_ID 콤보) / 셀 변경(nick_name) / 붙여넣기
[저장] SaveButton → (checkValidN6, 호출 위치 확인 필요) → SaveData
  → SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE → SCP0027_SAVE_PROJECTROUTE_ELECTRODE
  → FindData → FindDataMain → SCP.SCP0027_GET_ProjectRoute_Electrode (재조회)
```

## 4. 업무 규칙

| 규칙ID | 내용 | 근거 |
|---|---|---|
| BR-01 | PLANT_SITE_ID 셀 콤보 목록은 같은 행 DIVISION_ID 값으로 거름. division.Equals("") 또는 Length 0 이면 빈 DataTable 을 넣음 | SpdMain_CellClick:1026 |
| BR-02 | BR-01 적용 조건은 siMain.IsLock("Main") == false, IsLockCell(e.Row, e.Column) == false, 클릭 컬럼 = PLANT_SITE_ID 임 | SpdMain_CellClick:1026 분기 조건 |
| BR-03 | RefreshPlantSiteForSpread 가 DBUtils.Filter(dtPlantSiteForSpreadAll, filter, true) 결과 또는 빈 DataTable 을 셀 콤보에 넣음. filter 식과 호출 위치 확인 필요 | RefreshPlantSiteForSpread:792 |
| BR-04 | 행 추가 때 DIVISION_ID 콤보 목록 = BLUtils.GetDivisionWithoutEE(false, ""). 조건 siMain != null, IsLock == false, SheetName == "Main". EE 제외 범위는 함수 본문 확인 필요 | InsertRow:554 |
| BR-05 | checkValidN6 이 VALID_YN, ORG_TO_YYYYMMDD(1486), VALID_YN(1505), DIVISION_ID(1506), SCM_SITE_ID(1507), PROJECT_CODE(1508), ITEM_ID, ORG_TO_YYYYMMDD(1509)를 읽음. 비교식, 오류 메시지, 호출 위치 확인 필요 | checkValidN6:1486~1509 |
| BR-06 | 숨김 컬럼 IS_PASS_N1~IS_PASS_N7 이 있음. N1~N5, N7 검증 메서드 존재 여부 확인 필요 | grid_effective.csv |
| BR-07 | 그리드 헤더에 * 표시 컬럼 7개: DIVISION_ID, PLANT_SITE_ID, ITEM_ID, PRIORITY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN. 필수값 검증 코드 확인 필요 | grid_effective.csv label |
| BR-08 | 조회 SP 가 FN_GET_BUCKET_YYYYMMDD, FN_GET_START_YYYYMMDD, FN_DATE_TO_CHAR, SCM_SYS_CALENDAR_M 을 참조함. 버킷 단위와 기준일 확인 필요 | endpoints.csv objects |
| BR-09 | PERIOD_ 공통코드 code = PERIOD_{p:value}, 값이 없으면 PERIOD_DEFAULT. p 값 출처와 결과 사용처 확인 필요 | SetChangedPeriod:528, InitControls:294 |
| BR-10 | 조회, 붙여넣기, 셀 클릭 처리 중에는 dsdm.Changed 에서 spdMain_Change 를 뗌 | events.csv 349, 379, 816, 821, 1017, 1039 |
| BR-11 | 저장 뒤 FindDataMain 으로 재조회함 | flow.csv SaveButton > SaveData > FindData > FindDataMain |
| BR-12 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 파라미터 구성 확인 필요 | endpoints.csv objects |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:287, 필드 dtYesOrNo:163 | 없음 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=LookupCommon] | InitControls:289 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] | InitControls:294 | 확인 필요 | 확인 필요 | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | SetChangedPeriod:528 | 확인 필요 | 확인 필요 | 없음 |
| `SCP.SCP0027_GET_ProjectRoute_Electrode` | FindDataMain:500 | SCP0027_GET_PROJECTROUTE_ELECTRODE | SCP_ANL_PRODUCTION_PLAN, SCM_MST_DIVISION, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_TACT_TIME, SCM_MST_LINE_SN, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCM_MST_SITE, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCM_SYS_CALENDAR_M (15개). 함수 FN_GET_ITEM_NICKNAME, FN_GET_BUCKET_YYYYMMDD, FN_DATE_TO_CHAR, FN_GET_START_YYYYMMDD, STRING_SPLIT 참조 | 없음 |
| `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` | SaveData:698 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE (내부 EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST) | SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY | MERGE SCM_MST_SITE_ITEM, UPDATE SCM_MST_SITE_ITEM_PRIORITY, INSERT SCM_MST_SITE_ITEM_PRIORITY, INSERT SCM_SYS_LOG_BATCH, INSERT SCM_MST_SITE_ITEM_H, INSERT SCM_MST_SITE_ITEM_PRIORITY_H |

## 6. division, 권한별 변형

- 그리드 Main 시트 표시 컬럼 수는 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 에서 14개로 같음. 숨김 16개.
- 코드 division 분기 0건.
- 행 추가 DIVISION_ID 목록은 GetDivisionWithoutEE(false, "") 결과로 제한함(InsertRow:554).
- 권한 메타 TB_FX_GroupMenuAuth 12행, TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행 있음. 그룹별 C/R/U/D 값 확인 필요.

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음.

## 8. 미확정, 확인 필요

| No | 항목 |
|---:|---|
| 1 | PERIOD_ 계열 `biz:CommonData.CommonDataList` 호출(294, 528줄)의 SP, 테이블, 화면 사용처 |
| 2 | 필드 dtYesOrNo(163줄) 호출 시점 |
| 3 | 4-2장 SaveButton:404 SaveData 가 PersonalSettingPopup.SaveData 로 해석됨. 화면 SaveData(698줄)와 다른 해석으로 파서 오인 여부 |
| 4 | SCM_MST_SHEET_COLUMNS 31행, grid_effective 30컬럼. 1건 차이 |
| 5 | SpdMain_ClipboardPasted 이벤트 연결 위치 |
| 6 | InsertRow(554줄) 진입 버튼 |
| 7 | checkValidN6 호출 위치, 비교식, 메시지 원문 |
| 8 | ClbDivision_SelectedIndexChanged, cboOperationGroup_SelectedIndexChanged, spdMain_CellDoubleClick 본문 동작 |
| 9 | btnItemId_Click 팝업 화면ID, sItemId 출처 |
| 10 | spdMain_Change 938줄 nick_name 반영 컬럼과 drs 출처 DataTable |
| 11 | 업무 정의 문구, 메뉴 위치 |
| 12 | 삭제 기능 유무 |

=== FILE: screen_design.md ===
# SCP0027 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0027 |
| 화면명 | SCP0027_ProjectRoute_Electrode (폼 Text, Designer.cs:445) |
| 도메인 | SCP Master |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행, 값 미제공) |
| 구성 | 조회조건 패널 1개, 그리드 1개(시트 Main) |

## 2. 화면 레이아웃

SplitContainer 0개. props.csv Dock 값과 controls.csv parent 체인 기준으로 그림.

```
this (SCP0027_ProjectRoute_Electrode)
+-----------------------------------------------------------------------------------+
| usrConditionPanel1  Dock Top  1093x48  HidePanel                       높이 8.4%   |
|  └ usrLayoutControl2  Dock Fill  1093x48                                          |
|     └ layoutControlGroup2  1093x49                                                |
|       [Division: clbDivision 140x21]        (layoutControlItem4 188x29)           |
|       [Plant Site: clbPlantSite 161x21]     (layoutControlItem2 222x29)           |
|       [Operation Group: cboOperationGroup 84x20] (layoutControlItem1 184x29)      |
|       [Model: txtItemId 189x20]             (layoutControlItem3 228x29)           |
|       [btnItemId 39x25]                     (layoutControlItem11 43x29)           |
|       [Valid: cboValid 67x20]               (layoutControlItem9 101x29)           |
|       [emptySpaceItem1 107x29]                                                    |
+-----------------------------------------------------------------------------------+
| spdMain  Dock Fill  1093x526                                          높이 91.6%  |
|  └ spdMain_Sheet1 (Designer 시트) / CreateSpread:330 AddSheet 시트 Main           |
+-----------------------------------------------------------------------------------+

parent 미기재: usrLayoutControl1  Dock Fill  657x184
              └ layoutControlGroup1  657x184
```

| 영역 | 컨트롤 | 비율 | 비고 |
|---|---|---|---|
| 조회조건 | usrConditionPanel1 > usrLayoutControl2 | 상 48 / 574 = 8.4% | 항목 배치 순서는 LayoutControlItem 좌표가 없어 확인 필요 |
| 버튼 | FindButton, SaveButton | 해당 없음 | 프레임워크 공통 버튼. 화면 내 위치 확인 필요 |
| 그리드 | spdMain | 하 526 / 574 = 91.6% | 좌/우 분할 없음 |
| 팝업 | btnItemId_Click | 해당 없음 | 팝업 화면ID 확인 필요 |
| 미배치 | usrLayoutControl1 | 해당 없음 | parent 미기재. 화면 표시 여부 확인 필요 |

## 3. 컨트롤 명세

라벨은 props.csv 에서 컨트롤을 담은 LayoutControlItem 의 Text 원문임.

| 컨트롤명 | 타입 | 라벨 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 해당 없음 | 해당 없음 | 없음 | 표시 여부 확인 뒤 결정 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | UsrPanelType HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" (자기 Text) | 해당 없음 | 해당 없음 | 없음 | 조회조건 배치 영역 |
| clbDivision | UsrCheckedList | "Division" | 목록 출처 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged (InitControls:296) | Wijmo MultiSelect |
| clbPlantSite | UsrCheckedList | "Plant Site" | 목록 출처 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboOperationGroup | UsrCombo | "Operation Group" | 목록 출처 확인 필요 | 확인 필요 | SelectedIndexChanged → cboOperationGroup_SelectedIndexChanged (InitEvent:271) | Wijmo ComboBox. getOperationGroup:74 가 GetCheckedListValue 로 읽어 다중 선택 여부 확인 필요 |
| txtItemId | TextBox | "Model" | 빈값 | 확인 필요 | 없음 | 텍스트 입력 |
| btnItemId | UsrButton | 없음 | 해당 없음 | 해당 없음 | Click → btnItemId_Click (InitControls:298) | 검색 버튼 + 팝업 |
| cboValid | UsrComboBox | "Valid" | `biz:CommonData.YesOrNo` 목록 바인딩. 선택값 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| spdMain | FpSpread | 없음 | 해당 없음 | 해당 없음 | CellClick → SpdMain_CellClick (300), CellDoubleClick → spdMain_CellDoubleClick (301) | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 해당 없음 | 해당 없음 | dsdm.Changed → spdMain_Change (InitEvent:275) | FlexGrid 데이터 영역. Main 시트와 관계 확인 필요 |

## 4. 그리드 명세

시트 Main. 출처 META = SCM_MST_SHEET_COLUMNS (InitSpread:340 SetSheetHeaderColumn). 코드 추가 컬럼 0개. 컬럼 순서는 grid_effective.csv 가 알파벳순이라 메타 순서 확인 필요. 셀 타입은 CELL_CONTROL_OBJECT_TYPE_CODE 값이 없어 코드로 확인한 2개만 적음. 편집 가능 여부는 메타 값 확인 필요.

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division* | 콤보 (InsertRow:554) | META | 14개 division 기본 | 확인 필요 |
| PLANT_SITE_ID | Plant Site* | 콤보 (SpdMain_CellClick:1026) | META | 14개 division 기본 | 확인 필요 |
| ITEM_ID | Model* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PRIORITY | Priority* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| FROM_YYYYMMDD | FROM* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| TO_YYYYMMDD | TO* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALID_YN | Valid* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| TACT_TIME_FLAG | Tact Time Flag | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| CREATED_BY | Created By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| ACTION_FLAG_DIV | ACTION_FLAG_DIV | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| IS_PASS_N1 | N1 | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| IS_PASS_N2 | N2 | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| IS_PASS_N3 | N3 | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| IS_PASS_N4 | N4 | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| IS_PASS_N5 | N5 | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| IS_PASS_N6 | N6 | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| IS_PASS_N7 | N7 | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| OPERATION_GROUP | OPERATION_GROUP | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| ORG_VALID_YN | ORG_VALID_YN | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| PLANT_SITE_ID_B | PLANT_SITE_ID_B | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| PRIORITY_SEQ | priority seq | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| PROJECT_CODE | Project | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| ROW_COLOR_INDEX | ROW_COLOR_INDEX | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |
| SCM_SITE_ID | Sales Site Code | 확인 필요 | META | 14개 division 숨김 | 해당 없음 |

코드 설정 (HARDCODED/EXPR, Designer.cs 354~357줄): 컬럼 헤더 HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General. AddSheet 인자 원문 `spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30`.

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | Form_Load | InitControls 실행, 이벤트 연결 | `biz:CommonData.YesOrNo`, `biz:CommonData.CommonDataList` [LookupCommon, PERIOD_ \|\| PERIOD_DEFAULT, PERIOD_{p:value} \|\| PERIOD_DEFAULT] | cboValid 목록. 나머지 결과 반영 대상 확인 필요 |
| FindButton | FindData > FindDataMain | BeforeFindData 에서 spdMain_Change 해제, 조회, AfterFindData 에서 재연결 | `SCP.SCP0027_GET_ProjectRoute_Electrode` | spdMain 시트 Main |
| SaveButton | SaveData | 저장 뒤 FindData 재호출 | `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` → `SCP.SCP0027_GET_ProjectRoute_Electrode` | spdMain 재조회 |
| clbDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 확인 필요 | Fact Pack 미등재 | 확인 필요 |
| cboOperationGroup SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged | 확인 필요 | Fact Pack 미등재 | 확인 필요 |
| btnItemId Click | btnItemId_Click | txtItemId.Text = sItemId (481) | Fact Pack 미등재 | txtItemId |
| spdMain CellClick | SpdMain_CellClick | spdMain_Change 해제(1017), PLANT_SITE_ID 콤보를 DIVISION_ID 로 거름(1026), 재연결(1039) | 없음 | PLANT_SITE_ID 셀 콤보 |
| spdMain CellDoubleClick | spdMain_CellDoubleClick | 확인 필요 | Fact Pack 미등재 | 확인 필요 |
| dsdm Changed | spdMain_Change | drs[0]["nick_name"] 읽음 (938) | 없음 | 반영 컬럼 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | spdMain_Change 해제(816), 재연결(821) | 없음 | 붙여넣은 셀 |
| 행 추가 | InsertRow | DIVISION_ID 콤보 = GetDivisionWithoutEE(false, "") (554) | 없음 | 새 행. 진입 버튼 확인 필요 |

## 6. 검증, 메시지

| 검증 | 대상 | 근거 | 메시지 |
|---|---|---|---|
| checkValidN6 | VALID_YN, ORG_TO_YYYYMMDD, DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, ITEM_ID | checkValidN6:1486~1509 | 원문 확인 필요 |
| PLANT_SITE_ID 콤보 | DIVISION_ID 빈값이면 빈 목록 | SpdMain_CellClick:1026 | 메시지 없음 |
| 헤더 * 표시 7개 | DIVISION_ID, PLANT_SITE_ID, ITEM_ID, PRIORITY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN | grid_effective.csv | 필수 검증 코드, 메시지 확인 필요 |

## 7. 권한

| 구분 | 사실 |
|---|---|
| C | SaveButton. 저장 SP 가 INSERT SCM_MST_SITE_ITEM_PRIORITY, MERGE SCM_MST_SITE_ITEM 실행 |
| R | FindButton |
| U | SaveButton. 저장 SP 가 UPDATE SCM_MST_SITE_ITEM_PRIORITY 실행 |
| D | 삭제 엔드포인트 0건 |
| 그룹별 값 | TB_FX_GroupMenuAuth 12행. C/R/U/D 값 확인 필요 |

## 8. To-Be 전환 메모

| AS-IS | To-Be |
|---|---|
| FpSpread spdMain + SetSheetHeaderColumn | Wijmo FlexGrid. 컬럼은 SCM_MST_SHEET_COLUMNS 메타 그대로 사용 |
| 행별 SetCellTypeCombo (PLANT_SITE_ID) | 편집 시작 때 같은 행 DIVISION_ID 로 거른 목록을 셀 에디터에 넣음. DIVISION_ID 빈값이면 빈 목록 |
| InsertRow DIVISION_ID 콤보 | GetDivisionWithoutEE(false, "") 와 같은 목록 API 확인 필요 |
| dsdm.Changed 해제/재연결 6곳 | 조회, 붙여넣기, 셀 클릭 처리 중 변경 처리 억제 플래그 |
| UsrCheckedList | Wijmo MultiSelect, CODE 값 구분자 문자열 전달 |
| 저장 뒤 FindData | 저장 성공 뒤 조회 API 재호출 |
| 조회 SP STRING_SPLIT 참조 | MSSQL 함수. Oracle 19c 변환 필요 |
| 저장 SP SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 객체 존재 확인 필요 |
| dbo. 메타 테이블 | Oracle 스키마 메타 테이블로 이관 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 조회조건 배치 순서, 기본값 |
| 2 | btnItemId 팝업 화면ID |
| 3 | ClbDivision_SelectedIndexChanged, cboOperationGroup_SelectedIndexChanged, spdMain_CellDoubleClick 본문 |
| 4 | usrLayoutControl1 표시 여부 |
| 5 | spdMain_Sheet1 과 Main 시트 관계 |
| 6 | 그리드 컬럼 순서, 셀 타입, 편집 가능 여부 |
| 7 | 메타 31행, 그리드 30컬럼 차이 1건 |
| 8 | InsertRow 진입 버튼, 삭제 기능 유무 |
| 9 | PERIOD_ 공통코드 결과 반영 대상 |

=== FILE: unit_test.md ===
# SCP0027 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0027-001 | 초기화 | 메뉴 권한 있는 사용자 로그인 | SCP0027 화면 열기 | 없음 | Form_Load 실행, cboValid 에 YesOrNo 목록 표시 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0027-002 | 초기화 | TC-001 상태 | 화면 열기 뒤 공통코드 호출 로그 확인 | code=LookupCommon | LookupCommon 결과 수신, 오류 없음 | Form_Load, `biz:CommonData.CommonDataList` [code=LookupCommon], UP_FX_GetCommonDataList |
| TC-SCP0027-003 | 초기화 | TC-001 상태 | 화면 열기 뒤 PERIOD_ 공통코드 호출 확인 | code=PERIOD_{p:value}, 값 없으면 PERIOD_DEFAULT | PERIOD_ 또는 PERIOD_DEFAULT 결과 수신. 반영 대상 확인 필요 | Form_Load, SetChangedPeriod:528, `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] |
| TC-SCP0027-004 | 초기화 | TC-001 상태 | usrConditionPanel1, usrLayoutControl2, spdMain 배치 확인 | 없음 | usrConditionPanel1 상단 48, spdMain 하단 526 표시. usrLayoutControl1 표시 여부 기록 | Form_Load, Designer.cs Dock |
| TC-SCP0027-005 | 조회 | 조회 대상 데이터 있음 | clbDivision, clbPlantSite, cboOperationGroup 선택, txtItemId 입력, cboValid 선택 뒤 FindButton 클릭 | Division 81, Valid Y, 나머지 데이터 기준 | spdMain 시트 Main 에 결과 표시 | FindDataMain:500, `SCP.SCP0027_GET_ProjectRoute_Electrode`, SCP0027_GET_PROJECTROUTE_ELECTRODE, Main |
| TC-SCP0027-006 | 조회 | 조회 조건에 맞는 데이터 없음 | 없는 Model 을 txtItemId 에 입력하고 FindButton 클릭 | txtItemId 존재하지 않는 값 | spdMain 0행, 오류 없음 | `SCP.SCP0027_GET_ProjectRoute_Electrode`, SCP0027_GET_PROJECTROUTE_ELECTRODE, Main |
| TC-SCP0027-007 | 조회 | DB 연결 끊김 또는 SP 오류 상태 | FindButton 클릭 | 정상 조건 | 오류 응답 표시, spdMain 이전 상태 유지. 메시지 원문 확인 필요 | `SCP.SCP0027_GET_ProjectRoute_Electrode` |
| TC-SCP0027-008 | 조회 | 조회 결과 있음 | FindButton 클릭 중 셀 변경 처리 실행 여부 확인 | 없음 | 조회 중 spdMain_Change 미실행, 조회 뒤 재연결 | spdMain_Change, BeforeFindData:349, AfterFindData:379 |
| TC-SCP0027-009 | 그리드 | TC-005 상태 | spdMain 헤더 확인 | 없음 | 표시 14개: Division*, Plant Site*, Model*, Nick Name, Operation Group, Priority*, FROM*, TO*, Valid*, Tact Time Flag, Created By, Creation Date, Last Updated By, Last Update Date | Main, SCM_MST_SHEET_COLUMNS |
| TC-SCP0027-010 | 그리드 | TC-005 상태 | spdMain 숨김 컬럼 확인 | 없음 | 숨김 16개: ACTION_FLAG_DIV, IS_PASS_N1~IS_PASS_N7, OPERATION_GROUP, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, ORG_VALID_YN, PLANT_SITE_ID_B, PRIORITY_SEQ, PROJECT_CODE, ROW_COLOR_INDEX, SCM_SITE_ID | Main, grid_effective.csv |
| TC-SCP0027-011 | division | 81 division 사용자 | FindButton 클릭 뒤 spdMain 컬럼 수 확인 | Division 81 | 표시 14개, 숨김 16개 | Main, grid_effective.csv 81 |
| TC-SCP0027-012 | division | EE division 사용자 | FindButton 클릭 뒤 spdMain 컬럼 수 확인 | Division EE | 표시 14개, 숨김 16개. 81 과 같음 | Main, grid_effective.csv EE |
| TC-SCP0027-013 | 이벤트 | TC-001 상태 | clbDivision 선택 변경 | Division 81 → 82 | ClbDivision_SelectedIndexChanged 실행. clbPlantSite 목록 변경 여부 기록 | ClbDivision_SelectedIndexChanged |
| TC-SCP0027-014 | 이벤트 | TC-001 상태 | cboOperationGroup 선택 변경 | 목록 첫 값 → 둘째 값 | cboOperationGroup_SelectedIndexChanged 실행, 오류 없음. 처리 결과 기록 | cboOperationGroup_SelectedIndexChanged |
| TC-SCP0027-015 | 이벤트 | TC-001 상태 | btnItemId 클릭, 검색 결과 선택 | Model 1건 선택 | txtItemId 에 선택 Model 표시 | btnItemId_Click:481 |
| TC-SCP0027-016 | 이벤트 | TC-001 상태 | btnItemId 클릭 뒤 선택 없이 닫기 | 없음 | txtItemId 값 변경 여부 기록 | btnItemId_Click:481 |
| TC-SCP0027-017 | 그리드 | TC-005 상태, DIVISION_ID 값 있는 행 | spdMain 의 PLANT_SITE_ID 셀 클릭 | DIVISION_ID 81 | PLANT_SITE_ID 콤보에 81 기준 Plant Site 만 표시 | SpdMain_CellClick:1026, Main |
| TC-SCP0027-018 | 그리드 | 행 추가 뒤 DIVISION_ID 빈값 | spdMain 의 PLANT_SITE_ID 셀 클릭 | DIVISION_ID 빈값 | PLANT_SITE_ID 콤보 빈 목록 | SpdMain_CellClick:1026, Main |
| TC-SCP0027-019 | 이벤트 | TC-005 상태 | spdMain 셀 클릭 중 셀 변경 처리 실행 여부 확인 | 없음 | 클릭 처리 중 spdMain_Change 미실행, 처리 뒤 재연결 | SpdMain_CellClick:1017, SpdMain_CellClick:1039 |
| TC-SCP0027-020 | 이벤트 | TC-005 상태 | spdMain 셀 더블클릭 | 데이터 행 아무 셀 | spdMain_CellDoubleClick 실행, 오류 없음. 처리 결과 기록 | spdMain_CellDoubleClick |
| TC-SCP0027-021 | 이벤트 | TC-005 상태 | spdMain 의 ITEM_ID 셀 값 변경 | 존재하는 Model | spdMain_Change 실행, nick_name 값 반영 확인 | spdMain_Change:938 |
| TC-SCP0027-022 | 그리드 | TC-005 상태 | 엑셀 2행을 spdMain 에 붙여넣기 | 2행 값 | 붙여넣기 중 spdMain_Change 미실행, 붙여넣기 뒤 재연결 | SpdMain_ClipboardPasted:816, SpdMain_ClipboardPasted:821, spdMain_Change |
| TC-SCP0027-023 | 그리드 | Main 시트 잠금 아님 | 행 추가 실행 뒤 DIVISION_ID 셀 콤보 확인 | 없음 | DIVISION_ID 목록 = GetDivisionWithoutEE(false, "") 결과 | InsertRow:554, Main |
| TC-SCP0027-024 | 저장 | TC-023 상태 | 새 행에 DIVISION_ID, PLANT_SITE_ID, ITEM_ID, PRIORITY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN 입력 뒤 SaveButton 클릭 | 81, Plant Site 1건, Model 1건, 1, 20261201, 20261231, Y | 저장 성공, 재조회 결과에 새 행 표시 | SaveData:698, `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE`, SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| TC-SCP0027-025 | 저장 | TC-005 상태 | 기존 행 PRIORITY 수정 뒤 SaveButton 클릭 | PRIORITY 1 → 2 | SCM_MST_SITE_ITEM_PRIORITY 변경, SCM_MST_SITE_ITEM_PRIORITY_H 이력 1건 이상 생성 | `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE`, SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| TC-SCP0027-026 | 저장 | TC-024 상태 | 저장 뒤 SCM_SYS_LOG_BATCH, SCM_MST_SITE_ITEM_H 조회 | 저장 시각 | 저장 시각 로그, 이력 행 생성 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| TC-SCP0027-027 | 저장 | TC-024 상태 | 저장 성공 뒤 spdMain 갱신 확인 | 없음 | FindDataMain 재호출, spdMain 시트 Main 갱신 | `SCP.SCP0027_GET_ProjectRoute_Electrode`, SaveData > FindData, Main |
| TC-SCP0027-028 | 저장 | TC-005 상태 | VALID_YN, ORG_TO_YYYYMMDD 조건을 바꾼 행으로 SaveButton 클릭 | VALID_YN Y → N | checkValidN6 판정 결과 기록. 메시지 원문 확인 필요 | checkValidN6:1486~1509, Main |
| TC-SCP0027-029 | 저장 | SP 오류 상태 | SaveButton 클릭 | TC-024 입력값 | 오류 응답 표시, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY 변경 없음 | `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE`, SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| TC-SCP0027-030 | 권한 | 조회 권한만 있는 그룹 사용자 | 화면 열기 뒤 SaveButton 상태 확인 | 없음 | TB_FX_GroupMenuAuth 값 기준 SaveButton 표시 여부 기록. 그룹 값 확인 필요 | TB_FX_GroupMenuAuth, `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` |
