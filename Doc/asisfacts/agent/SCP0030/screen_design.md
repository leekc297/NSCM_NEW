# SCP0030 BOD ITEM 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0030 |
| 화면명 원문 | "SCP0030_BOD_ITEM" (Form Text, Designer.cs:727) |
| 클래스 | SCP0030_BOD_ITEM |
| 도메인 | SCP Master |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 그리드 | spdMain 1개, 시트 BOD ITEM, Excluded Item |
| 그리드 구성 | META(프레임워크) + 코드 표시 변경 |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 0건임. 분할은 Dock Top + Dock Fill 로 구성됨. 좌/우 분할 없음. 비율은 Dock 컨트롤 높이 합 592(69 + 523) 기준 계산값임.

```
this (SCP0030_BOD_ITEM)  폭 1168
├─ [상] usrConditionPanel1   Dock Top   1168x69   11.7%   UsrPanelType HidePanel   (조회조건 영역)
│    └─ usrLayoutControl2   Dock Fill  1168x69   Text "usrLayoutControl2"
│         ├─ layoutControlItem4   "Division"        173x26 → clbDivision   125x21
│         ├─ lCI_Plan_group       "Plan Group"      207x28 → clbPlanGroup  139x21
│         ├─ layoutControlItem7   "From Site"       182x24 → clbFromSite   121x21
│         ├─ layoutControlItem2   "To Site"         149x28 → clbToSite     100x21
│         ├─ layoutControlItem6   "Trans Mode"      173x27 → clbTransMode  100x21
│         ├─ layoutControlItem8   "Incoterms"       164x28 → clbIncoterms  100x21
│         ├─ layoutControlItem3   "BOD Item Valid"  164x25 → cboValidYN     72x20
│         ├─ layoutControlItem1   "Model"           139x29 → txtItemId     100x21
│         ├─ layoutControlItem5   "layoutControlItem4" 43x29 → btnItemId    39x25
│         ├─ layoutControlItem13  "Nick Name"       149x25 → txtNickName    83x21
│         ├─ emptySpaceItem1      480x25
│         └─ emptySpaceItem3      273x28
│         (layoutControlGroup2 1168x73. 항목 좌표, 행 배치 미추출)
└─ [하] spdMain   Dock Fill   1168x523   88.3%   (그리드 영역)
     ├─ 시트 BOD ITEM       (AddSheet 1, 1, 35)
     └─ 시트 Excluded Item  (AddSheet 2, 1, 60)

부모 미확인: usrLayoutControl1  Dock Fill 657x184, layoutControlGroup1 657x184
```

| 영역 | 컨트롤 | 내용 |
|---|---|---|
| 조회조건 | usrConditionPanel1, usrLayoutControl2 | 입력 컨트롤 9개, 버튼 1개 |
| 버튼 | btnItemId, 툴바 FindButton, SaveButton | 툴바 버튼 위치는 프레임워크 영역, 미추출 |
| 그리드 | spdMain | 시트 2개 탭 |
| 팝업 | btnItemId_Click | 팝업 여부 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | Dock Fill, 657x184 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | UsrPanelType HidePanel, Dock Top | 해당 없음 | 없음 | 접기 가능한 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill, 1168x69 | 해당 없음 | 없음 | 조회조건 배치 그리드 |
| clbDivision | UsrCheckedList | "Division" | 미추출 | 미추출 | SelectedIndexChanged → cboDivision_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 미추출 | 미추출 | 없음 | Wijmo MultiSelect |
| clbFromSite | UsrCheckedList | "From Site" | 미추출 | 미추출 | 없음 | Wijmo MultiSelect |
| clbToSite | UsrCheckedList | "To Site" | 미추출 | 미추출 | 없음 | Wijmo MultiSelect |
| clbTransMode | UsrCheckedList | "Trans Mode" | 미추출 | 미추출 | 없음 | Wijmo MultiSelect |
| clbIncoterms | UsrCheckedList | "Incoterms" | 미추출 | 미추출 | 없음 | Wijmo MultiSelect |
| cboValidYN | UsrCombo | "BOD Item Valid" | 미추출 | 미추출 | 없음 | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Model" | 미추출 | 미추출 | btnItemId_Click 이 Text 대입(1656) | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem4" | 없음 | 해당 없음 | Click → btnItemId_Click | 버튼, 라벨 표시 여부 확인 필요 |
| txtNickName | TextBox | "Nick Name" | 미추출 | 미추출 | 없음 | 텍스트 입력 |
| spdMain | FpSpread | 없음 | 시트 2개 | 해당 없음 | TopChange, CellClick, ActiveSheetChanged, ActiveSheetChanging, SheetTabClick, CellDoubleClick | Wijmo FlexGrid + 시트 탭 |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | AddSheet 시트와 관계 확인 필요 |

- 데이터 소스 dsdm, dsdmExcept 의 Changed 가 spdMain_Change 에 연결됨
- 데이터 소스 필드 dtIncoterms, dtTransMode, dtValidYN 과 clbIncoterms, clbTransMode, cboValidYN 연결 미추출

## 4. 그리드 명세

공통 사항: 출처는 SCM_MST_SHEET_COLUMNS(PROGRAM_ID SCP0030) 51행임. 코드 하드코딩 컬럼 0건. 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출, 편집 가능 여부는 미추출임. 헤더 표시 변경은 Designer.cs:633~636 의 HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General 임. 컬럼 순서는 컬럼명순이며 화면 표시 순서 미확인.

### 4-1. BOD ITEM

메타 37행, 표시 32개, 숨김 5개. 헤더 1행(InitSpread:384). 조회 `SCP.SCP0030_GET_BOD_ITEM`, 저장 `SCP.SCP0030_SAVE_BOD_ITEM`.

| 번호 | 컬럼 | 헤더 | 타입 | 출처 | division 14개 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | BOD_ID | BOD_ID | 미추출 | META | 기본 | 미추출 |
| 2 | BOD_ITEM_VALID | BOD Item Valid | 미추출 | META | 기본 | 미추출 |
| 3 | BOD_VALID | BOD Valid | 미추출 | META | 기본 | 미추출 |
| 4 | CREATED_BY | Created By | 미추출 | META | 기본 | 미추출 |
| 5 | CREATION_DATE | Creation Date | 미추출 | META | 기본 | 미추출 |
| 6 | CUSTOMER | Customer | 미추출 | META | 기본 | 미추출 |
| 7 | DAYS_FRI | Fri | 미추출 | META | 기본 | 미추출 |
| 8 | DAYS_MON | Mon | 미추출 | META | 기본 | 미추출 |
| 9 | DAYS_SAT | Sat | 미추출 | META | 기본 | 미추출 |
| 10 | DAYS_SUN | Sun | 미추출 | META | 기본 | 미추출 |
| 11 | DAYS_THU | Thu | 미추출 | META | 기본 | 미추출 |
| 12 | DAYS_TUE | Tue | 미추출 | META | 기본 | 미추출 |
| 13 | DAYS_WED | Wed | 미추출 | META | 기본 | 미추출 |
| 14 | DIVISION_ID | Division | 미추출 | META | 기본 | 미추출 |
| 15 | FROM_CITY | From City | 미추출 | META | 기본 | 미추출 |
| 16 | FROM_SITE_CODE | From Site | 미추출 | META | 기본 | 미추출 |
| 17 | FROM_YYYYMMDD | FROM* | 미추출 | META | 기본 | 미추출 |
| 18 | INCOTERMS | Incoterms | 미추출 | META | 기본 | 미추출 |
| 19 | ITEM_ID | Model | 미추출 | META | 기본 | 미추출 |
| 20 | LAST_UPDATE_DATE | Last Update Date | 미추출 | META | 기본 | 미추출 |
| 21 | LAST_UPDATED_BY | Last Updated By | 미추출 | META | 기본 | 미추출 |
| 22 | LEAD_TIME | Lead Time | 미추출 | META | 기본 | 미추출 |
| 23 | MERGE_DATE | MERGE_DATE | 미추출 | META | 숨김 | 미추출 |
| 24 | NICK_NAME | Nick Name | 미추출 | META | 기본 | 미추출 |
| 25 | OPMZ_PLAN_GR_NAME | Plan Group | 미추출 | META | 기본 | 미추출 |
| 26 | ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 미추출 | META | 숨김 | 미추출 |
| 27 | ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 미추출 | META | 숨김 | 미추출 |
| 28 | PRIORITY | Priority | 미추출 | META | 기본 | 미추출 |
| 29 | RANK | RANK | 미추출 | META | 숨김 | 미추출 |
| 30 | ROUTE_ID | Route Id | 미추출 | META | 기본 | 미추출 |
| 31 | ROUTE_VALID | Route Valid | 미추출 | META | 기본 | 미추출 |
| 32 | SAFETY_STOCK | Safety Stock | 미추출 | META | 기본 | 미추출 |
| 33 | SEQ | SEQ | 미추출 | META | 숨김 | 미추출 |
| 34 | TO_CITY | To City | 미추출 | META | 기본 | 미추출 |
| 35 | TO_SITE_CODE | To Site | 미추출 | META | 기본 | 미추출 |
| 36 | TO_YYYYMMDD | TO* | 미추출 | META | 기본 | 미추출 |
| 37 | TRANSPORT_MODE | Trans Mode | 미추출 | META | 기본 | 미추출 |

### 4-2. Excluded Item

메타 14행, 표시 14개, 숨김 0개. 헤더 2행(InitSpread:399). 조회 `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM`, 저장 `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`.

| 번호 | 컬럼 | 헤더 | 타입 | 출처 | division 14개 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | BOD_EX_FROM_YYYYMMDD | From* | 미추출 | META | 기본 | 미추출 |
| 2 | BOD_EX_TO_YYYYMMDD | To* | 미추출 | META | 기본 | 미추출 |
| 3 | BOD_ID | BOD ID* | 미추출 | META | 기본 | 미추출 |
| 4 | DIVISION_ID | Division* | 미추출 | META | 기본 | 미추출 |
| 5 | FROM_SITE_NAME | From Site | 미추출 | META | 기본 | 미추출 |
| 6 | INCOTERMS | Incoterms | 미추출 | META | 기본 | 미추출 |
| 7 | ITEM_ID | Model* | 미추출 | META | 기본 | 미추출 |
| 8 | LAST_UPDATE_DATE | Last Update Date | 미추출 | META | 기본 | 미추출 |
| 9 | LAST_UPDATED_BY | Last Updated By | 미추출 | META | 기본 | 미추출 |
| 10 | OPMZ_PLAN_GR_NAME | Plan Group | 미추출 | META | 기본 | 미추출 |
| 11 | PRE_KEY_VALUES | PRE_KEY_VALUES | 미추출 | META | 기본 | 미추출 |
| 12 | TO_SITE_NAME | To Site | 미추출 | META | 기본 | 미추출 |
| 13 | TRANSPORT_MODE | Trans Mode | 미추출 | META | 기본 | 미추출 |
| 14 | VALID_YN | Valid | 미추출 | META | 기본 | 미추출 |

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A01 | this.Load | Form_Load | 시트 생성(CreateSpread:340, 341), 헤더 메타 구성(InitSpread:384, 399). 호출 순서 미추출 | 미추출 | spdMain 시트 2개 |
| A02 | 필드 dtIncoterms, dtTransMode | 진입점 미연결 | 공통코드 LookupCommon 조회 | `biz:CommonData.CommonDataList` [code=LookupCommon] | 바인딩 컨트롤 확인 필요 |
| A03 | 필드 dtValidYN | 진입점 미연결 | Y/N 목록 조회 | `biz:CommonData.YesOrNo` | 바인딩 컨트롤 확인 필요 |
| A04 | 미추출 | GetSearchInfo | 조회 조건 정보 조회(836) | `SCP.SCP0130_GET_SEARCH_INFO` | 반영 컨트롤 확인 필요 |
| A05 | clbDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged | 본문 미추출 | 미추출 | 확인 필요 |
| A06 | btnItemId.Click | btnItemId_Click | txtItemId.Text = sItemId (1656) | 미추출 | txtItemId |
| A07 | FindButton | FindData_Main | BOD ITEM 조회(674) | `SCP.SCP0030_GET_BOD_ITEM` | BOD ITEM 시트 |
| A08 | FindButton | FindData_Sub | Excluded Item 조회(771) | `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` | Excluded Item 시트 |
| A09 | SaveButton | SaveData_Main → FindData_Main | BOD ITEM 저장(987) 뒤 재조회 | `SCP.SCP0030_SAVE_BOD_ITEM` → `SCP.SCP0030_GET_BOD_ITEM` | BOD ITEM 시트 재조회 |
| A10 | SaveButton | SaveData_Sub → FindData_Sub | Excluded Item 저장(1168) 뒤 재조회 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` → `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` | Excluded Item 시트 재조회 |
| A11 | dsdm.Changed | spdMain_Change | BOD ITEM 데이터 변경 처리, 본문 미추출 | 없음 | 확인 필요 |
| A12 | dsdmExcept.Changed | spdMain_Change | Excluded Item 데이터 변경 처리, 본문 미추출 | 없음 | 확인 필요 |
| A13 | spdMain.ActiveSheetChanging | spdSub_ActiveSheetChanging | 시트 전환 전 처리, 본문 미추출 | 미추출 | 확인 필요 |
| A14 | spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged | 시트 전환 뒤 처리, 본문 미추출 | 미추출 | 확인 필요 |
| A15 | spdMain.SheetTabClick | spdMain_SheetTabClick | 본문 미추출 | 미추출 | 확인 필요 |
| A16 | spdMain.CellClick | SpdMain_CellClick | 본문 미추출 | 미추출 | 확인 필요 |
| A17 | spdMain.CellDoubleClick | SpdMain_CellDoubleClick | dtItem.Rows[0]["OPERATION_GROUP"] 읽음(1820) | dtItem 조회 SP 미추출 | 확인 필요 |
| A18 | spdMain.TopChange | SpdMain_TopChange | 본문 미추출 | 미추출 | 확인 필요 |
| A19 | 툴바 연결 확인 필요 | Insert_Row | GetCheckedListValue 호출(582) | 없음 | 새 행 |
| A20 | 툴바 연결 확인 필요 | EditButton | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) (606) | 없음 | 활성 시트 |

## 6. 검증·메시지

| 항목 | 사실 |
|---|---|
| 메시지 원문 | 추출 0건, 확인 필요 |
| 필수 표시 헤더 | BOD ITEM "FROM*", "TO*" / Excluded Item "From*", "To*", "BOD ID*", "Division*", "Model*" |
| 필수 검증 코드 | 미추출. 화면 검증인지 SP 검증인지 확인 필요 |
| 기간 검증 | 미추출 |
| 저장 전 변경 확인 | 미추출 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 12행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 코드 권한 분기 | 0건 |
| C/R/U/D 값 | 미확인 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | spdMain 1개에 시트 2개 | 탭 + Wijmo FlexGrid 2개로 나눔. 시트 전환 핸들러 3개(A13~A15) 동작 확인 뒤 탭 전환 처리 정함 |
| 2 | Excluded Item 헤더 2행 | FlexGrid columnHeaders 2행 구성. 2행 내용 미추출 |
| 3 | SetSheetHeaderColumn 메타 19개 컬럼 | SCM_MST_SHEET_COLUMNS 51행 이관 대상 |
| 4 | NoteIndicatorColor Red | 셀 메모 표시 대응 방법 확인 필요 |
| 5 | UsrCheckedList 6개 | Wijmo MultiSelect, 값은 CODE 컬럼 |
| 6 | UsrCombo cboValidYN | Wijmo ComboBox, `biz:CommonData.YesOrNo` 대응 공통 API |
| 7 | UsrMultiLineEditor txtItemId | 여러 줄 입력, btnItemId 팝업 확인 뒤 정함 |
| 8 | 조회 SP 2개 STRING_SPLIT | MSSQL 함수임. Oracle 19c 문자열 분리로 바꿈 |
| 9 | SCP0030_GET_BOD_ITEM 동적 SQL | Oracle 동적 SQL로 바꿈. 원문 확인 필요 |
| 10 | SCP0030_SAVE_BOD_ITEM MERGE | Oracle MERGE 문법으로 바꿈 |
| 11 | EXEC PR_SCP_MST_BOD_ITEM_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCM_SYS_LOG_BATCH | Oracle 프로시저 호출로 바꿈 |
| 12 | 저장 뒤 같은 시트 재조회 | FE 저장 성공 뒤 같은 탭 재조회 |
| 13 | dbo 스키마 메타 테이블 7개 | Oracle 스키마 이관 대상 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | 조회조건 항목 좌표, 행 배치 |
| 3 | usrLayoutControl1, layoutControlGroup1 부모와 사용 여부 |
| 4 | spdMain_Sheet1 과 AddSheet 시트 관계 |
| 5 | AddSheet 인자 35, 60 의미 |
| 6 | 컨트롤 초기값, 필수 여부 |
| 7 | 그리드 컬럼 타입, 편집 가능 여부, 표시 순서 |
| 8 | 핸들러 본문 8개(A05, A11~A18) |
| 9 | GetSearchInfo 호출 시점 |
| 10 | SaveButton 시트 2개 처리 조건 |
