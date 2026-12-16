=== FILE: business_analysis.md ===
# SCP0030 BOD ITEM 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0030 |
| 클래스 | SCP0030_BOD_ITEM |
| Form Text 원문 | "SCP0030_BOD_ITEM" (Designer.cs:727) |
| 도메인 | SCP Master |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.csproj |
| 소스 | SCP0030_BOD_ITEM.cs 1931줄, SCP0030_BOD_ITEM.Designer.cs 793줄, AssemblyInfo.cs 37줄 |
| 시트 | BOD ITEM, Excluded Item (spdMain 1개에 시트 2개) |
| 저장 테이블 | BOD ITEM 시트는 SCP_MST_BOD_ITEM 에 저장함. Excluded Item 시트는 SCP_OPMZ_BOD_EXCLUDED_ITEM 에 저장함 |
| 범위 | 조회 조건 컨트롤 9개, 시트 2개 조회, 시트별 저장, 저장 뒤 같은 시트 재조회 |
| 업무 목적 원문 | 소스, 메타에 업무 설명 문구 없음. 현업 확인 필요 |
| 메뉴 위치 | TB_FX_MenuItemInfo 1행 있음. 메뉴 경로 값 미확인 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | this.Load 에 Form_Load 연결됨(.ctor:159). CreateSpread:340, 341 이 시트 BOD ITEM, Excluded Item 을 추가함. InitSpread:384, 399 가 SetSheetHeaderColumn 으로 메타 헤더를 구성함 | 빈 시트 2개 표시. Form_Load 안 호출 순서 미추출 |
| S2 | Division 선택 변경 | clbDivision.SelectedIndexChanged 에 cboDivision_SelectedIndexChanged 연결됨(InitEvent:178) | 처리 본문 미추출, 확인 필요 |
| S3 | Model 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 sItemId 값을 넣음(SCP0030_BOD_ITEM.cs:1656) | sItemId 값 출처와 팝업 여부 확인 필요 |
| S4 | 조회 | FindButton > FindData_Main 이 `SCP.SCP0030_GET_BOD_ITEM` 호출함(674). FindButton > FindData_Sub 가 `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` 호출함(771) | BOD ITEM, Excluded Item 시트에 결과 표시 |
| S5 | 그리드 편집 | dsdm.Changed, dsdmExcept.Changed 둘 다 spdMain_Change 에 연결됨(InitEvent:185, 192) | 변경 처리 본문 미추출 |
| S6 | 저장 | SaveButton > SaveData_Main 이 `SCP.SCP0030_SAVE_BOD_ITEM` 호출 뒤 FindData_Main 재호출함. SaveButton > SaveData_Sub 가 `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` 호출 뒤 FindData_Sub 재호출함 | 저장한 시트 재조회. 활성 시트 1개만 저장하는지 2개 모두 저장하는지 확인 필요 |
| S7 | 시트 전환 | spdMain.ActiveSheetChanging 에 spdSub_ActiveSheetChanging, ActiveSheetChanged 에 SpdMain_ActiveSheetChanged, SheetTabClick 에 spdMain_SheetTabClick 연결됨 | 처리 본문 미추출 |
| S8 | 셀 더블클릭 | SpdMain_CellDoubleClick 이 dtItem.Rows[0]["OPERATION_GROUP"] 를 읽음(1820) | dtItem 조회 SP, 이후 동작 확인 필요 |
| S9 | 행 추가 | Insert_Row 가 GetCheckedListValue 호출함(582) | 툴바 버튼 연결 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
   → CreateSpread: AddSheet BOD ITEM(1, 1, 35), AddSheet Excluded Item(2, 1, 60)
   → InitSpread: SetSheetHeaderColumn (BOD ITEM 헤더 1행, Excluded Item 헤더 2행)
   Form_Load 와 CreateSpread, InitSpread 사이 호출 순서 미추출

[조회 조건 입력] clbDivision, clbPlanGroup, clbFromSite, clbToSite, clbTransMode, clbIncoterms,
                cboValidYN, txtItemId(+btnItemId), txtNickName

[조회] FindButton
   → FindData_Main → SCP.SCP0030_GET_BOD_ITEM → SCP0030_GET_BOD_ITEM → BOD ITEM 시트
   → FindData_Sub  → SCP.SCP0030_GET_BOD_EXCLUDED_ITEM → SCP0030_GET_BOD_EXCLUDED_ITEM → Excluded Item 시트

[편집] dsdm.Changed / dsdmExcept.Changed → spdMain_Change

[저장] SaveButton
   → SaveData_Main → SCP.SCP0030_SAVE_BOD_ITEM → SCP0030_SAVE_BOD_ITEM → FindData_Main 재조회
   → SaveData_Sub  → SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM → SCP0030_SAVE_BOD_EXCLUDED_ITEM → FindData_Sub 재조회

[진입점 미연결]
   GetSearchInfo(836) → SCP.SCP0130_GET_SEARCH_INFO → SCP0130_GET_SEARCH_INFO
   필드 dtIncoterms(55), dtTransMode(56) → biz:CommonData.CommonDataList [code=LookupCommon]
   필드 dtValidYN(57) → biz:CommonData.YesOrNo
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R01 | 조회 1회에 조회 SP 2개 호출함 | flow.csv FindButton 경로 2건 | 확인함 |
| R02 | 저장 뒤 저장한 시트의 조회 SP 재호출함 | flow.csv SaveData_Main > FindData_Main, SaveData_Sub > FindData_Sub | 확인함 |
| R03 | 다중 선택 조회 조건 값은 GetCheckedListValue 가 메타 컬럼 CODE 로 수집함 | FindData_Main:645, 646, 647, 648, 649, 652 (6건) | 6건과 컨트롤 6개 대응 확인 필요 |
| R04 | Division 값은 getDivision:246 의 GetCheckedListValue 가 수집함 | meta 소비 메서드 표 | SP 인자 전달 여부 확인 필요 |
| R05 | Insert_Row:582 가 GetCheckedListValue 호출함 | meta 소비 메서드 표 | 새 행 기본값 사용 여부 확인 필요 |
| R06 | SCP0030_SAVE_BOD_ITEM 이 SCP_MST_BOD_ITEM 을 MERGE 하고 SCP_MST_BOD_ITEM_H 에 INSERT 함. PR_SCP_MST_BOD_ITEM_HIST 호출함 | endpoints.csv | 이력 기록 조건 미추출 |
| R07 | SCP0030_SAVE_BOD_ITEM 이 SCM_SYS_LOG_BATCH 에 INSERT 하고 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 호출함 | endpoints.csv | 확인함 |
| R08 | SCP0030_SAVE_BOD_EXCLUDED_ITEM 이 SCP_OPMZ_BOD_EXCLUDED_ITEM 을 SELECT, INSERT, UPDATE, DELETE 함. SCM_SYS_LOG_BATCH INSERT, PR_SCM_SYS_LOG_BATCH 호출함 | endpoints.csv | 행 상태별 분기 조건 미추출 |
| R09 | 저장 SP 2개가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함 | endpoints.csv | 인자 형식 확인 필요 |
| R10 | 조회 SP 2개(SCP0030_GET_BOD_ITEM, SCP0030_GET_BOD_EXCLUDED_ITEM)가 STRING_SPLIT 을 참조함 | endpoints.csv | 분리 대상 인자 확인 필요 |
| R11 | SCP0030_GET_BOD_ITEM 이 동적 SQL 을 사용함 | DYNAMIC@SCP0030_GET_BOD_ITEM | 참조 테이블, 조건 분기 미추출 |
| R12 | SP 안 IF, CASE 분기 조건 | 추출 0건 | 확인 필요 |
| R13 | 헤더 끝에 '*' 가 붙은 컬럼은 BOD ITEM 2개(FROM_YYYYMMDD "FROM*", TO_YYYYMMDD "TO*"), Excluded Item 5개(BOD_EX_FROM_YYYYMMDD "From*", BOD_EX_TO_YYYYMMDD "To*", BOD_ID "BOD ID*", DIVISION_ID "Division*", ITEM_ID "Model*")임 | grid_effective.csv | 필수 검증 코드 미추출 |
| R14 | 기간 컬럼은 BOD ITEM FROM_YYYYMMDD, TO_YYYYMMDD 와 숨김 ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, Excluded Item BOD_EX_FROM_YYYYMMDD, BOD_EX_TO_YYYYMMDD 임 | grid_effective.csv | 시작일, 종료일 비교 검증과 기간 겹침 검증 미추출 |
| R15 | 요일 컬럼 DAYS_MON, DAYS_TUE, DAYS_WED, DAYS_THU, DAYS_FRI, DAYS_SAT, DAYS_SUN 7개 있음 | grid_effective.csv | 값 규칙 미추출 |
| R16 | BOD ITEM 메타 숨김 컬럼 5개: MERGE_DATE, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, RANK, SEQ | grid_effective.csv | 저장 인자 사용 여부 확인 필요 |
| R17 | Excluded Item PRE_KEY_VALUES 가 VISIBLE_FLAG Y 로 등록됨 | grid_effective.csv | 저장 키 용도 여부 확인 필요 |
| R18 | 버킷 규칙 | 추출 0건 | 해당 사실 없음 |

## 5. 데이터 흐름

| 액션(화면설계서 §5) | 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 하위 SP |
|---|---|---|---|---|---|---|
| A02 | `biz:CommonData.CommonDataList` [code=LookupCommon] | 필드 dtIncoterms:55, dtTransMode:56 (2회) | UP_FX_GetCommonDataList (DB 보강, 코드 분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| A03 | `biz:CommonData.YesOrNo` | 필드 dtValidYN:57 (1회) | 없음 | 미추출 | 없음 | 없음 |
| A04 | `SCP.SCP0130_GET_SEARCH_INFO` | GetSearchInfo:836 | SCP0130_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM | 없음 | 없음 |
| A07, A09 | `SCP.SCP0030_GET_BOD_ITEM` | FindData_Main:674 | SCP0030_GET_BOD_ITEM | 동적 SQL 안 테이블 미추출 | 없음 | 없음 |
| A08, A10 | `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` | FindData_Sub:771 | SCP0030_GET_BOD_EXCLUDED_ITEM | SCP_MST_BOD_ITEM, SCP_MST_BOD, SCM_MST_SITE, SCP_MST_DISTRIBUTION_ROUTE, SCP_OPMZ_BOD_EXCLUDED_ITEM, SCP_MST_FINAL_ITEM | 없음 | 없음 |
| A09 | `SCP.SCP0030_SAVE_BOD_ITEM` | SaveData_Main:987 | SCP0030_SAVE_BOD_ITEM | 미추출 | MERGE SCP_MST_BOD_ITEM, INSERT SCP_MST_BOD_ITEM_H, INSERT SCM_SYS_LOG_BATCH | PR_SCP_MST_BOD_ITEM_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| A10 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` | SaveData_Sub:1168 | SCP0030_SAVE_BOD_EXCLUDED_ITEM | SCP_OPMZ_BOD_EXCLUDED_ITEM | INSERT, UPDATE, DELETE SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH |

- FoxQuery 등록 엔드포인트 5건 MATCH, biz 2건 BIZ_MATCH, 미등록 0건
- 주석 처리된 호출 0건

## 6. division·권한별 변형

| 항목 | 사실 |
|---|---|
| division 목록 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| BOD ITEM 표시 컬럼 | division 14개 모두 32개 |
| Excluded Item 표시 컬럼 | division 14개 모두 14개 |
| 메타 DIVISION_ID 분기 | 0건 |
| 코드 division 분기 | 0건 |
| SP division 분기 | 미추출 |
| TB_FX_GroupMenuAuth | 12행, 그룹별 권한 값 미확인 |
| TB_FX_ProgramInfo | 1행 |
| 코드 권한 분기 | 0건 |
| 기타 메타 | TB_FX_SearchCondition 72행, TB_FX_Favorite 15행, SCM_ADM_DB_SCRIPT_BACKUP 129행 |

## 7. 외부 인터페이스

추출 사실에 외부 시스템 호출 없음. 저장 SP 2개가 SCM_SYS_LOG_BATCH 에 기록함. 이 테이블의 외부 연계 여부 미확인.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSearchInfo 호출 시점과 SCP0130_GET_SEARCH_INFO 결과 반영 컨트롤 | flow.csv unreached |
| 2 | dtIncoterms, dtTransMode, dtValidYN 바인딩 컨트롤 | 필드 선언 55~57줄만 추출 |
| 3 | SCP0030_GET_BOD_ITEM 동적 SQL 참조 테이블, 반환 컬럼 | DYNAMIC@SCP0030_GET_BOD_ITEM |
| 4 | FindData_Main 645~652줄 GetCheckedListValue 6건과 컨트롤 대응 | 줄 번호만 추출 |
| 5 | SaveButton 1회에 SaveData_Main, SaveData_Sub 호출 조건 | flow.csv 경로 2건 |
| 6 | SpdMain_CellDoubleClick 의 dtItem 조회 SP, OPERATION_GROUP 사용처 | meta_reads.csv 1820줄 |
| 7 | btnItemId_Click 의 sItemId 출처 | props.csv 1656줄 |
| 8 | 시트 전환 핸들러 3개, cboDivision_SelectedIndexChanged, SpdMain_CellClick, SpdMain_TopChange 본문 | 배선만 추출 |
| 9 | 헤더 '*' 컬럼 7개 필수 검증 위치(화면 또는 SP) | 검증 코드 미추출 |
| 10 | 저장 SP 2개 인자 형식(SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL) | endpoints.csv REF |
| 11 | TB_FX_GroupMenuAuth 12행 C/R/U/D 값 | 행 수만 추출 |
| 12 | 업무 목적, 메뉴 경로 | 소스, 메타에 없음 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0030 BOD ITEM 단위테스트

공통 사전조건: 시험 계정 로그인, SCP0030 메뉴 권한 있음. 메시지 원문, 핸들러 본문이 미추출인 항목은 AS-IS 실측으로 기대값을 확정함.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0030-001 | 초기화 | 화면 닫힘 | SCP0030 메뉴 열기 | 없음 | spdMain 에 시트 탭 BOD ITEM, Excluded Item 2개 표시함. 두 시트 0행임 | Form_Load, CreateSpread:340, 341, BOD ITEM, Excluded Item |
| TC-SCP0030-002 | 초기화 | 화면 열림 | clbIncoterms, clbTransMode 목록 펼치기 | 없음 | 목록 값이 SCM_ADM_LOOKUP_MASTER_DETAIL LookupCommon 코드와 일치함. 바인딩 컨트롤 확인 필요 | `biz:CommonData.CommonDataList` [code=LookupCommon], 필드 dtIncoterms:55, dtTransMode:56 |
| TC-SCP0030-003 | 초기화 | 화면 열림 | cboValidYN 목록 펼치기 | 없음 | Y/N 목록 표시함. 바인딩 확인 필요 | `biz:CommonData.YesOrNo`, 필드 dtValidYN:57 |
| TC-SCP0030-004 | 초기화 | 화면 열림 | AS-IS 화면에서 GetSearchInfo 호출 시점 확인 뒤 같은 동작 수행 | 미정 | SCP0130_GET_SEARCH_INFO 결과가 조회조건 컨트롤에 반영됨. 반영 컨트롤 확인 필요 | `SCP.SCP0130_GET_SEARCH_INFO`, SCP0130_GET_SEARCH_INFO, GetSearchInfo:836 |
| TC-SCP0030-005 | 이벤트 | 화면 열림 | clbDivision 선택 값 변경 | 81 선택 → 82 추가 선택 | AS-IS 동작과 같음. 하위 조건 갱신 여부 확인 필요 | cboDivision_SelectedIndexChanged, InitEvent:178 |
| TC-SCP0030-006 | 이벤트 | 화면 열림 | btnItemId 클릭 뒤 값 선택 | AS-IS 시험 데이터 ITEM_ID 1건 | txtItemId 에 선택한 값 들어감 | btnItemId_Click, SCP0030_BOD_ITEM.cs:1656 |
| TC-SCP0030-007 | 조회 | 화면 열림 | clbDivision 선택, FindButton 클릭 | Division 81 | BOD ITEM 시트에 SP 결과 행 표시함. 행 수가 SP 직접 실행 결과와 같음 | `SCP.SCP0030_GET_BOD_ITEM`, SCP0030_GET_BOD_ITEM, FindData_Main:674, BOD ITEM |
| TC-SCP0030-008 | 조회 | TC-007 조건 | FindButton 클릭 뒤 Excluded Item 탭 선택 | Division 81 | Excluded Item 시트에 SP 결과 행 표시함. 행 수가 SP 직접 실행 결과와 같음 | `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM`, SCP0030_GET_BOD_EXCLUDED_ITEM, FindData_Sub:771, Excluded Item |
| TC-SCP0030-009 | 조회 | 화면 열림 | clbDivision, clbPlanGroup, clbFromSite, clbToSite, clbTransMode, clbIncoterms, cboValidYN, txtItemId, txtNickName 입력 뒤 FindButton 클릭 | 조건 9개 입력 | 두 시트 결과가 입력 조건과 일치함 | `SCP.SCP0030_GET_BOD_ITEM`, `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM`, FindData_Main:645~652 |
| TC-SCP0030-010 | 조회 | 화면 열림 | txtItemId 에 없는 값 입력, FindButton 클릭 | txtItemId "ZZZZ_NOT_EXIST" | 두 시트 0행. 안내 메시지 원문 확인 필요 | `SCP.SCP0030_GET_BOD_ITEM`, `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM`, BOD ITEM, Excluded Item |
| TC-SCP0030-011 | 조회 | SP 오류 상태 준비(시험 DB) | FindButton 클릭 | Division 81 | 오류 메시지 표시함. 메시지 원문 확인 필요 | `SCP.SCP0030_GET_BOD_ITEM`, SCP0030_GET_BOD_ITEM |
| TC-SCP0030-012 | 이벤트 | TC-007 조회 완료 | BOD ITEM 시트 LEAD_TIME 셀 값 변경 | LEAD_TIME 기존 값 + 1 | 행 변경 상태로 표시함. 표시 방식 확인 필요 | spdMain_Change, dsdm.Changed InitEvent:185, BOD ITEM |
| TC-SCP0030-013 | 이벤트 | TC-008 조회 완료 | Excluded Item 시트 VALID_YN 셀 값 변경 | Y → N | 행 변경 상태로 표시함. 표시 방식 확인 필요 | spdMain_Change, dsdmExcept.Changed InitEvent:192, Excluded Item |
| TC-SCP0030-014 | 저장 | TC-012 변경 1행 | SaveButton 클릭 | 변경 1행 | SCP_MST_BOD_ITEM 1행 갱신, SCP_MST_BOD_ITEM_H 1행 이상 추가, SCM_SYS_LOG_BATCH 1행 이상 추가함. BOD ITEM 시트 재조회함 | `SCP.SCP0030_SAVE_BOD_ITEM`, SCP0030_SAVE_BOD_ITEM, SaveData_Main:987, `SCP.SCP0030_GET_BOD_ITEM` |
| TC-SCP0030-015 | 저장 | Excluded Item 탭 선택 | Insert_Row 로 행 추가, '*' 컬럼 5개 입력, SaveButton 클릭 | From*, To*, BOD ID*, Division* 81, Model* | SCP_OPMZ_BOD_EXCLUDED_ITEM 1행 추가함. Excluded Item 시트 재조회함 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SCP0030_SAVE_BOD_EXCLUDED_ITEM, SaveData_Sub:1168, `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` |
| TC-SCP0030-016 | 저장 | TC-015 행 있음 | 같은 행 BOD_EX_TO_YYYYMMDD 변경, SaveButton 클릭 | To* 값 변경 | SCP_OPMZ_BOD_EXCLUDED_ITEM 1행 갱신함 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SCP0030_SAVE_BOD_EXCLUDED_ITEM, Excluded Item |
| TC-SCP0030-017 | 저장 | TC-015 행 있음 | 같은 행 삭제, SaveButton 클릭 | 삭제 1행 | SCP_OPMZ_BOD_EXCLUDED_ITEM 1행 삭제함. 삭제 방식 확인 필요 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SCP0030_SAVE_BOD_EXCLUDED_ITEM, Excluded Item |
| TC-SCP0030-018 | 저장 | Excluded Item 탭 선택 | Insert_Row 로 행 추가, Model* 비우고 SaveButton 클릭 | ITEM_ID 빈값 | 저장 안 함, 오류 메시지 표시함. 검증 위치와 메시지 원문 확인 필요 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SCP0030_SAVE_BOD_EXCLUDED_ITEM, Excluded Item |
| TC-SCP0030-019 | 저장 | BOD ITEM 시트만 변경 | SaveButton 클릭 | BOD ITEM 변경 1행 | SaveData_Sub 호출 여부를 AS-IS 와 비교함. 확인 필요 | `SCP.SCP0030_SAVE_BOD_ITEM`, `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SaveData_Main, SaveData_Sub |
| TC-SCP0030-020 | 이벤트 | BOD ITEM 시트 변경 1행 | Excluded Item 탭 클릭 | 없음 | AS-IS 전환 전 처리와 같음. 처리 내용 확인 필요 | spdSub_ActiveSheetChanging, InitEvent:189 |
| TC-SCP0030-021 | 이벤트 | 조회 완료 | Excluded Item 탭 클릭 | 없음 | AS-IS 전환 뒤 처리와 같음. 처리 내용 확인 필요 | SpdMain_ActiveSheetChanged, InitEvent:188 |
| TC-SCP0030-022 | 이벤트 | 조회 완료 | spdMain 시트 탭 BOD ITEM 클릭 | 없음 | AS-IS 동작과 같음. 처리 내용 확인 필요 | spdMain_SheetTabClick, InitEvent:193 |
| TC-SCP0030-023 | 이벤트 | TC-007 조회 완료 | spdMain BOD ITEM 셀 1개 클릭 | 1행 ITEM_ID 셀 | AS-IS 동작과 같음. 처리 내용 확인 필요 | SpdMain_CellClick, InitEvent:181 |
| TC-SCP0030-024 | 이벤트 | TC-007 조회 완료 | spdMain BOD ITEM 셀 더블클릭 | 1행 ITEM_ID 셀 | dtItem OPERATION_GROUP 값 사용 동작이 AS-IS 와 같음. 조회 SP 확인 필요 | SpdMain_CellDoubleClick, SCP0030_BOD_ITEM.cs:1820 |
| TC-SCP0030-025 | 이벤트 | BOD ITEM 결과 행이 화면 높이보다 많음 | spdMain 세로 스크롤 | 없음 | AS-IS 동작과 같음. 처리 내용 확인 필요 | SpdMain_TopChange, InitEvent:180 |
| TC-SCP0030-026 | 그리드 | TC-007 조회 완료 | BOD ITEM 시트 헤더 확인 | 없음 | 표시 컬럼 32개, 헤더 1행. MERGE_DATE, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, RANK, SEQ 숨김 | BOD ITEM, SetSheetHeaderColumn InitSpread:384, SCM_MST_SHEET_COLUMNS |
| TC-SCP0030-027 | 그리드 | TC-008 조회 완료 | Excluded Item 시트 헤더 확인 | 없음 | 표시 컬럼 14개, 헤더 2행. PRE_KEY_VALUES 표시 | Excluded Item, SetSheetHeaderColumn InitSpread:399, SCM_MST_SHEET_COLUMNS |
| TC-SCP0030-028 | 그리드 | 조회 완료 | 두 시트 헤더 라벨 확인 | 없음 | BOD ITEM "FROM*", "TO*", Excluded Item "From*", "To*", "BOD ID*", "Division*", "Model*" 표시 | BOD ITEM, Excluded Item, grid_effective.csv |
| TC-SCP0030-029 | division | division별 시험 계정 | clbDivision 에 division 1개씩 선택, FindButton 클릭, 두 시트 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 모두 BOD ITEM 32개, Excluded Item 14개 표시 | BOD ITEM, Excluded Item, `SCP.SCP0030_GET_BOD_ITEM`, `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` |
| TC-SCP0030-030 | 권한 | TB_FX_GroupMenuAuth 12행 그룹별 계정 | 그룹별 계정으로 화면 열고 FindButton, SaveButton 사용 | 그룹 12개 | 그룹별 C/R/U/D 값과 버튼 사용 가능 여부 일치함. 값 확인 필요 | TB_FX_GroupMenuAuth, `SCP.SCP0030_SAVE_BOD_ITEM`, `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` |
| TC-SCP0030-031 | 저장 | 저장 SP 오류 상태 준비(시험 DB) | BOD ITEM 1행 변경, SaveButton 클릭 | 변경 1행 | 오류 메시지 표시, SCP_MST_BOD_ITEM 변경 없음. 메시지 원문 확인 필요 | `SCP.SCP0030_SAVE_BOD_ITEM`, SCP0030_SAVE_BOD_ITEM, BOD ITEM |

---

세 문서 썼습니다. 파일로 저장하지 않았고 위 출력이 전부입니다. 기계 검사도 돌리지 않았으며, 필수 문자열 대조는 쓰면서 눈으로만 했습니다.

- 사실 묶음에 없는 내용은 '미추출', '확인 필요', '미확인'으로 적었습니다.
    - 핸들러 8개 본문, 컨트롤 초기값과 필수 여부
    - 그리드 컬럼 타입, 편집 여부, 표시 순서
    - 메시지 원문, 권한 C/R/U/D 값
- 메타 기준으로 division 14개 사이 차이가 없습니다. 그래서 division 테스트는 14개를 차례로 돌리는 TC-SCP0030-029 1건으로 만들었습니다.
- 주석 처리된 호출은 0건이라 제외한 항목이 없습니다.
- 업무분석서 §5의 액션 ID(A02~A10)는 화면설계서 §5 액션 명세의 ID와 같습니다.
