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
