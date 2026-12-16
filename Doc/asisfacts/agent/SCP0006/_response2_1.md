=== FILE: business_analysis.md ===
# SCP0006 Project Route 업무분석서

## 1. 업무 목적과 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0006 |
| 클래스 | SCP0006_ProjectRoute |
| 도메인 | SCP Master |
| 원본 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs (2143줄), SCP0006_ProjectRoute.Designer.cs (886줄) |
| 목적 | Sales Site, Model, Project 기준으로 BOM 품목별 Plant Site, Priority, 적용 기간(FROM, TO), Valid 값을 조회하고 저장함. 근거는 Plant Assign 시트 컬럼(PLANT_SITE_ID, PRIORITY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN)과 저장 SP 쓰기 테이블 SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY 임 |
| 범위 | Main 조회, BOM Explosion 조회, Plant Assign 조회와 저장 |
| 범위 밖 | 업무 정의서 원문 없음. 목적 문구는 정적 추출 결과로 정리함. 현업 확인 필요 |

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls 가 `biz:CommonData.YesOrNo`, `biz:CommonData.CommonDataList` [code=PERIOD_ 계열]을 부르고, CreateSpread > InitSpread > SetCalendar 가 `biz:CommonData.CommonDataList` [code=CalendarMonth]를 부름 | cboStatus 목록, drpPeriod 기본 기간(FROM_VALUE, TO_VALUE), 시트 3개 생성 |
| 2 | Division, Sales Site, Period, Status, Model, Project 입력 뒤 조회 | FindButton > FindDataSite 가 `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` 또는 `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` 호출 | Main 시트 채움 |
| 3 | Input All 버튼 클릭 | btnAllFind_Click > FindButton > FindDataSite 경로로 2번과 같은 SP 호출 | Main 시트 채움. 2번과 입력값 차이 확인 필요 |
| 4 | Main 행 더블클릭 | spdSite_CellDoubleClick > FindDataBOM 이 `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` 또는 `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` 호출. 같은 경로에서 SetCalendar 가 CalendarMonth 다시 조회 | BOM Explosion 시트 채움 |
| 5 | BOM Explosion 행 더블클릭 | spdBOM_CellDoubleClick > FindDataPlant 가 `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` 호출 | Plant Assign 시트 채움 |
| 6 | Plant Assign 수정 뒤 저장 | SaveButton > SaveDataPlant > SaveData 가 저장 전 검증(ChkPlantOs, checkValidN0 ~ checkValidN6) 뒤 `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` 호출. 저장 뒤 BOM, PLANT 조회 SP 다시 호출 | AfterSaveDataPlant 가 result_code, result_cnt 로 결과 판정. BOM Explosion, Plant Assign 다시 채움 |
| 7 | Model, Project 팝업 버튼 클릭 | btnItemId_Click, btnProject_Click | txtItemId.Text = sItemId (1310행), txtProject.Text = sProjectCode (1287행). 팝업 화면 미추출 |

## 3. 업무 흐름

1. 화면 열기. 공통코드 YesOrNo, PERIOD_, CalendarMonth 를 읽고 시트 3개(Main, BOM Explosion, Plant Assign)를 메타 SCM_MST_SHEET_COLUMNS 로 만듦.
2. 조회 조건 입력. Division* 은 라벨에 필수 표시가 있음.
3. 조회. division 분기로 SITE SP 2개 중 1개를 부르고 Main 을 채움. AfterFindDataSite 586, 587행에서 BOM Explosion, Plant Assign 시트 정보를 가져옴. 두 시트를 비우는지 확인 필요.
4. Main 행 더블클릭. division 분기로 BOM SP 2개 중 1개를 부르고 BOM Explosion 을 채움.
5. BOM Explosion 행 더블클릭. PLANT SP 를 부르고 Plant Assign 을 채움.
6. Edit(EditButton:515) 뒤 Plant Assign 수정. EditButton 은 spdPlant 시트만 대상으로 함.
7. 저장. 검증 통과 뒤 SAVE SP 호출. 결과 판정 뒤 BOM, PLANT 조회를 다시 부름. 세 호출의 순서는 Fact Pack 에 없음. 확인 필요.

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | 조회 SP 분기. division 82 이면 SCP0006_GET_PROJECT_ROUTE_SITE_82, 그 외 SCP0006_GET_PROJECT_ROUTE_SITE | FindDataSite:726, 730 | 분기 조건 원문 미추출. 확인 필요 |
| R2 | BOM 조회 SP 분기. division 82 이면 SCP0006_GET_PROJECT_ROUTE_BOM_82, 그 외 SCP0006_GET_PROJECT_ROUTE_BOM | GetQueryInfoGetBOM:757, 761 | 분기 조건 원문 미추출. 확인 필요 |
| R3 | Main 컬럼 3개를 `col.Visible = !isDivision82` 로 숨김 | InitSpread:320, 323, 331 | 대상 컬럼명, isDivision82 계산식 미추출 |
| R4 | Division 필수 | layoutControlItem1 Text "Division*" | 필수 검증 코드와 메시지 미추출 |
| R5 | Period 기본값은 공통코드 PERIOD_{값} 또는 PERIOD_DEFAULT 의 FROM_VALUE, TO_VALUE | SetChangedPeriod:1112, 1119, 1120 | {값} 출처, 두 코드 선택 조건 확인 필요 |
| R6 | Plant Assign 필수 표시 컬럼 5개: Plant Site*, Priority*, FROM*, TO*, Valid* | SCM_MST_SHEET_COLUMNS 라벨 | 필수 검증 코드 미추출 |
| R7 | 저장 전 검증 ChkPlantOs. dtChkSite 의 packer_item_id_suffix, company_id, division_id 를 읽음 | ChkPlantOs:1339~1341 | 규칙 본문, dtChkSite 조회 출처 미추출 |
| R8 | 저장 전 검증 checkValidN0. dtChkSite 의 packer_item_id_suffix, company_id, division_id, site_id 를 읽음 | checkValidN0:1492~1501 | 규칙 본문 미추출 |
| R9 | 저장 전 검증 checkValidN6. 행의 VALID_YN, ORG_TO_YYYYMMDD 를 읽음 | checkValidN6:1872 | 규칙 본문 미추출 |
| R10 | 검증 결과 숨김 컬럼 IS_PASS_N1 ~ IS_PASS_N7 (Plant Assign) | grid_effective.csv | checkValidN0 ~ N6 와 연결 여부 확인 필요 |
| R11 | 저장 결과는 result.Tables[0].Rows[0] 의 result_code, result_cnt 로 판정 | AfterSaveDataPlant:650, 652 | 성공 코드 값 미추출 |
| R12 | 저장 한 번에 SCM_MST_SITE_ITEM_PRIORITY 행을 INSERT, UPDATE, DELETE 함. 화면에 삭제 버튼 코드 없음 | SCP0006_SAVE_PROJECT_ROUTE_PLANT 객체 목록 | DELETE 조건 확인 필요 |
| R13 | 저장 때 이력 SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H 와 로그 SCM_SYS_LOG_BATCH 에 INSERT 함 | PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, PR_SCM_SYS_LOG_BATCH | 확인함 |
| R14 | 조회 조건 활성 전환 2가지. 분기 1(1090~1093행)은 clbSalesSite 비활성, txtProject 비움과 비활성, btnProject 비활성. 분기 2(1098~1100행)는 clbSalesSite 비활성, txtProject, btnProject 활성 | SetChangedControl | 분기 조건, 호출 지점 확인 필요 |
| R15 | 월 컬럼은 CalendarMonth 결과 행마다 1개 추가(헤더 YYYYMM_NAME, 필드 YYYYMM, 폭 75) | SetCalendar:419, 429 | 대상 시트 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP / SQL | 읽기 테이블 | 쓰기 테이블 | 임시 테이블, 함수 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:266, <field:dtYesOrNo>:54 | 없음 | 미추출 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] | InitControls:257 | 없음 | 미추출 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | SetChangedPeriod:1112 | 없음 | 미추출 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=CalendarMonth] | SetCalendar:419 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M | 없음 | 없음 |
| `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` | FindDataSite:726 | SCP0006_GET_PROJECT_ROUTE_SITE_82 | SCM_SYS_CALENDAR_M, SCM_MST_SITE_ITEM_PRIORITY, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCM_MST_BOM_ENG_SN, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_CLASS_SN, SCM_MST_DIVISION | 없음 | #TBLDYNAMICPIVOT_SCP0006_02, _02_TEMP, _03, _04, _INACTIVE / FN_GET_ITEM_OPERATION_GROUP, FN_GET_SCP_ITEM_INACTIVE, FN_GET_DIVISION_NAME, STRING_SPLIT / 동적 SQL |
| `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` | FindDataSite:730 | SCP0006_GET_PROJECT_ROUTE_SITE | SCM_SYS_CALENDAR_M, SCM_MST_SITE_ITEM_PRIORITY, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCM_MST_BOM_ENG_SN, SCM_MST_SITE_ITEM, SCM_MST_DIVISION | 없음 | #TBLDYNAMICPIVOT_SCP0006_01, _02 / FN_GET_ITEM_OPERATION_GROUP, FN_GET_DIVISION_NAME, STRING_SPLIT / 동적 SQL |
| `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` | GetQueryInfoGetBOM:757 | SCP0006_GET_PROJECT_ROUTE_BOM_82 | SCP_MST_ITEM_GROUP_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN | 없음 | #TBLDYNAMICPIVOT_SCP0006_BOM_82 / FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` | GetQueryInfoGetBOM:761 | SCP0006_GET_PROJECT_ROUTE_BOM | SCP_MST_ITEM_GROUP_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM, SCM_MST_FINAL_ITEM_V, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN | 없음 | #TBLDYNAMICPIVOT_SCP0006_BOM / FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` | GetQueryInfoGetPlant:792 | SCP0006_GET_PROJECT_ROUTE_PLANT | SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_ITEM_SN, SCM_LINE_HIERARCHY_V_SN | 없음 | FN_CHAR_TO_DATE |
| `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` | GetQueryInfoSavePlant:823 | SCP0006_SAVE_PROJECT_ROUTE_PLANT | SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_FINAL_ITEM, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_BOM_ENG_SN | MERGE SCM_MST_SITE_ITEM / INSERT, UPDATE, DELETE SCM_MST_SITE_ITEM_PRIORITY / INSERT SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH | #TBLSCP0006_SAVE_CP, _CA_BOM_ITEMS, _CA_BOM_ITEMS_FINAL, _CA_CURR, _CA_ALL, _CA_OLD_ITEM, _CA_OLD_SCM_MST_SITE_ITEM_PRIORITY / STRING_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL / EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST |
| `SCP.GET_DATE_RANGE_1MONTH` | GetDayRange:1134 | foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql | SCM_SYS_CALENDAR_M | 없음 | 없음. 진입점 미연결 |

- SAVE SP 의 DELETE:SMSIP 는 SCM_MST_SITE_ITEM_PRIORITY 별칭으로 추출됨. 원문 확인 필요.
- PERIOD_, YesOrNo 공통코드가 읽는 테이블은 DB 보강 없음.

## 6. division, 권한별 변형

| 구분 | division 82 | 그 외 13개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) |
|---|---|---|
| Main 조회 | SCP0006_GET_PROJECT_ROUTE_SITE_82 | SCP0006_GET_PROJECT_ROUTE_SITE |
| BOM Explosion 조회 | SCP0006_GET_PROJECT_ROUTE_BOM_82 | SCP0006_GET_PROJECT_ROUTE_BOM |
| Plant Assign 조회, 저장 | SCP0006_GET_PROJECT_ROUTE_PLANT, SCP0006_SAVE_PROJECT_ROUTE_PLANT | 같음 |
| Main 표시 컬럼 | 메타 8개 중 코드로 3개 숨김 | 메타 8개 |
| 메타 표시 컬럼 | Main 8, BOM Explosion 6, Plant Assign 10(선택 2 별도) | 같음 |

- SITE_82 SP 만 SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_CLASS_SN, FN_GET_SCP_ITEM_INACTIVE 를 읽음. SITE SP 만 SCM_MST_SITE_ITEM 을 읽음.
- BOM SP 만 SCM_MST_SITE_ITEM 을 읽음. BOM_82 SP 는 읽지 않음.
- 권한 메타: TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 13행, TB_FX_Favorite 44행, TB_FX_SearchCondition 165행. 그룹별 C/R/U/D 값은 Fact Pack 에 없음.

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음. SCM_SYS_LOG_BATCH 는 사내 로그 테이블임.

## 8. 미확정, 확인 필요

| No | 항목 | 확인 대상 |
|---:|---|---|
| 1 | _82 SP 분기 조건 원문 | SCP0006_ProjectRoute.cs 726, 757행 앞 조건문 |
| 2 | isDivision82 숨김 컬럼 3개 이름과 isDivision82 계산식 | InitSpread:320, 323, 331 |
| 3 | 저장 경로 SAVE, GET_BOM, GET_PLANT 호출 순서 | SaveDataPlant, SaveData |
| 4 | SaveDataPlant:1017 SaveData 해석. 파서가 PersonalSettingPopup.SaveData 로 연결함 | SaveDataPlant:1017 |
| 5 | 저장 검증 ChkPlantOs, checkValidN0 ~ N6 규칙 본문과 메시지 원문 | 1339행, 1492행, 1872행 |
| 6 | dtChkSite 조회 출처. 엔드포인트 목록에 없음 | ChkPlantOs, checkValidN0 |
| 7 | result_code 성공 값, result_cnt 사용 방식 | AfterSaveDataPlant:650, 652 |
| 8 | PERIOD_{값} 의 값 출처, PERIOD_DEFAULT 선택 조건 | SetChangedPeriod:1112 |
| 9 | SetChangedControl 분기 조건과 호출 지점 | 1076, 1090, 1098행 |
| 10 | cboDivision, clbSalesSite 데이터 출처 | 엔드포인트 목록에 없음 |
| 11 | SCP.GET_DATE_RANGE_1MONTH 미사용 여부 | GetDayRange:1134 |
| 12 | SCP0006_ProjectRoute_Load 본문, Form_Load 와 실행 순서 | Designer.cs:802, .ctor:193 |
| 13 | btnAllFind_Click 과 FindButton 조회 조건 차이 | btnAllFind_Click:539 GetCheckedListValue |
| 14 | 그룹별 메뉴 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv 13행 |

=== FILE: screen_design.md ===
# SCP0006 Project Route 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0006 |
| 화면명 | Project Route. 폼 Text 원문 "SCP0006_ProjectRoute" (Designer.cs:801) |
| 클래스 | SCP0006_ProjectRoute |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 |
| 시트 | Main, BOM Explosion, Plant Assign |
| 엔드포인트 | 9종 (FoxQuery 7, Biz 2) |
| 주석 처리 호출 | 0건 |

## 2. 화면 레이아웃

분할 트리. props.csv 의 Dock, Orientation, SplitterDistance, Size 와 controls.csv parent 기준임. SplitterWidth 는 지정 없음. WinForms 기본값 4 로 아래쪽, 오른쪽 크기를 계산함.

```
SCP0006_ProjectRoute (this, 폭 1321)
├─ usrConditionPanel1   Dock Top, 1321×70, UsrPanelType HidePanel        [조회조건 영역]
│   └─ usrLayoutControl2   Dock Fill, 1321×70
│       └─ layoutControlGroup2   1321×74
│           행 A (높이 29, 폭 합 1301)
│             layoutControlItem1 "Division*" 290  → cboDivision
│             layoutControlItem2 "Sales Site" 238 → clbSalesSite
│             Model 188 → txtItemId  + layoutControlItem11 43 → btnItemId   [팝업]
│             Project 196 → txtProject + layoutControlItem4 43 → btnProject [팝업]
│             layoutControlItem5 102 → btnAllFind "Input All"              [버튼]
│             emptySpaceItem3 15, emptySpaceItem4 186
│           행 B (높이 25, 폭 합 1301)
│             Period 290 → drpPeriod
│             Status 238 → cboStatus
│             emptySpaceItem1 346, emptySpaceItem2 427
└─ splitContainer1   Dock Fill, 1321×622, Orientation Horizontal (상/하), SplitterDistance 307
    ├─ Panel1 상 307 (49.4%)
    │   └─ spdMain  Dock Fill, 1321×307  → 시트 Main (spdMain_Sheet1)                 [그리드]
    └─ Panel2 하 311 (50.0%)
        └─ splitContainer2   Dock Fill, 1321×311, Orientation 미지정 → Vertical (좌/우), SplitterDistance 556
            ├─ Panel1 좌 556 (42.1%)
            │   └─ spdBOM  Dock Fill, 556×311 → 시트 BOM Explosion (spdBOM_Sheet1)    [그리드]
            └─ Panel2 우 761 (57.6%)
                └─ spdPlant Dock Fill, 761×311 → 시트 Plant Assign (spdPlant_Sheet1) [그리드, 편집]
```

```
┌──────────────────────── 조회조건 1321×70 ────────────────────────┐
│ Division* [▼] Sales Site [☑▼] Model [   ][..] Project [   ][..] [Input All] │
│ Period [YYYY-MM ~ YYYY-MM]  Status [▼]                                       │
├──────────────────────── Main 1321×307 ───────────────────────────┤
│                                                                  │
├──── BOM Explosion 556×311 ────┬──── Plant Assign 761×311 ─────────┤
│                               │                                   │
└───────────────────────────────┴───────────────────────────────────┘
```

- 조회조건 행 구분은 LayoutControlItem 높이(29, 25)와 행별 폭 합 1301 로 그림. 행 안 순서는 Location 미추출. 확인 필요.
- usrLayoutControl1 (657×184, Dock Fill)과 layoutControlGroup1 (657×184)은 parent 미추출. 화면 배치 위치 확인 필요.
- 팝업 영역: btnItemId, btnProject 팝업 화면 미추출. spdPlant_CellDoubleClick 이 여는 UsrCheckedListBox 목록 대상 미추출.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 크기 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657×184 | 없음 | 해당 없음 | 없음 | 확인 필요 (배치 위치 미추출) |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1321×70 | HidePanel | 해당 없음 | 없음 | 조회조건 패널 (접기 지원) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1321×70 | 없음 | 해당 없음 | 없음 | 조회조건 그리드 배치 |
| cboDivision | UsrCombo | "Division*" (layoutControlItem1) | 237×20 | 미추출 | 필수 (라벨 *) | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbSalesSite | UsrCheckedList | "Sales Site" (layoutControlItem2) | 177×21 | 미추출. SetChangedControl 1090, 1098행 Enabled false | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboStatus | UsrComboBox | 미추출 (항목명 Status) | 185×20 | `biz:CommonData.YesOrNo` DataBind (CODE, NAME). 선택값 미추출 | 확인 필요 | 없음 | Wijmo ComboBox |
| drpPeriod | UsrMonthRangePicker | 미추출 (항목명 Period) | 237×20 | PERIOD_ 공통코드 FROM_VALUE, TO_VALUE | 확인 필요 | 없음 | Wijmo InputDate 2개 (selectionMode Month) |
| txtItemId | UsrMultiLineEditor | 미추출 (항목명 Model) | 135×21 | 빈 값 | 확인 필요 | btnItemId_Click 결과 입력 | 여러 줄 입력 + 팝업 버튼 |
| btnItemId | UsrButton | 미추출 | 39×25 | 활성 | 해당 없음 | btnItemId_Click | 팝업 버튼 |
| txtProject | UsrMultiLineEditor | 미추출 (항목명 Project) | 143×21 | 빈 값. SetChangedControl 1091행에서 비움 | 확인 필요 | btnProject_Click 결과 입력 | 여러 줄 입력 + 팝업 버튼 |
| btnProject | UsrButton | 미추출 | 39×25 | SetChangedControl 1093행 false, 1100행 true | 해당 없음 | btnProject_Click | 팝업 버튼 |
| btnAllFind | UsrButton | "Input All" | 98×25 | 활성 | 해당 없음 | btnAllFind_Click | Button |
| spdMain | FpSpread | 시트 Main | 1321×307 | 빈 시트 | 해당 없음 | spdSite_CellDoubleClick | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | Main | 없음 | 메타 10행 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| spdBOM | FpSpread | 시트 BOM Explosion | 556×311 | 빈 시트 | 해당 없음 | spdBOM_CellDoubleClick | Wijmo FlexGrid |
| spdBOM_Sheet1 | SheetView | BOM Explosion | 없음 | 메타 11행 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| spdPlant | FpSpread | 시트 Plant Assign | 761×311 | 빈 시트 | 해당 없음 | spdPlant_CellDoubleClick, spdPlant_Change (dsdm.Changed) | Wijmo FlexGrid (편집) |
| spdPlant_Sheet1 | SheetView | Plant Assign | 없음 | 메타 26행 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |

- 배치 컨테이너 splitContainer1, splitContainer2 와 LayoutControlItem 9개, EmptySpaceItem 4개는 2장 분할 트리에 적음.
- Model, Project, Period, Status 의 LayoutControlItem Text 는 props.csv 에 없음. 화면 표시 라벨 확인 필요.

## 4. 그리드 명세

공통: 메타 SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0006, 47행. SetSheetHeaderColumn (InitSpread:317, 362, 411)이 메타를 읽어 컬럼을 만듦. 셀 타입(CELL_CONTROL_OBJECT_TYPE_CODE), 콤보(CELL_COMBO_DATA_TYPE), 편집 여부, 정렬 순서 값은 Fact Pack 에 없어 타입, 편집 열을 미추출로 적음. 표시 열 값은 14개 division 동일함.

### 4-1. Main (spdMain)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division | 미추출 | META | 기본 | 미추출 |
| DIVISION_NAME | Division | 미추출 | META | 숨김 | 미추출 |
| ITEM_ID | Model | 미추출 | META | 기본 | 미추출 |
| NICK_NAME | Nick Name | 미추출 | META | 기본 | 미추출 |
| NO_DEMAND | NO_DEMAND | 미추출 | META | 기본 | 미추출 |
| PLANT_PER_ITEM | Plant/Item | 미추출 | META | 기본 | 미추출 |
| PROJECT_CODE | Project | 미추출 | META | 기본 | 미추출 |
| SALES_MODEL | Sales Model | 미추출 | META | 기본 | 미추출 |
| SCM_SITE_ID | Sales Site Code | 미추출 | META | 숨김 | 미추출 |
| SCM_SITE_NAME | Sales Site | 미추출 | META | 기본 | 미추출 |

- division 82: InitSpread 320, 323, 331행이 컬럼 3개를 `col.Visible = !isDivision82` 로 숨김. 컬럼명 미추출. grid_effective 집계(8개)에 반영 안 됨.

### 4-2. BOM Explosion (spdBOM)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| ALT_PRIORITY | SCP PLAN | 미추출 | META | 기본 | 미추출 |
| CELL_TYPE | Cell Type | 미추출 | META | 기본 | 미추출 |
| DIVISION_ID | Division ID | 미추출 | META | 숨김 | 미추출 |
| ELECTRODE_TYPE | Electrode Type | 미추출 | META | 숨김 | 미추출 |
| ITEM_ID | Item Code | 미추출 | META | 기본 | 미추출 |
| ITEM_NAME | Item | 미추출 | META | 기본 | 미추출 |
| OPERATION_GROUP | Operation Group | 미추출 | META | 기본 | 미추출 |
| OPERATION_GROUP_ID | OPERATION_GROUP_ID | 미추출 | META | 숨김 | 미추출 |
| PRIMARY_PLANT | Primary Plant | 미추출 | META | 기본 | 미추출 |
| PROJECT_CODE | Project | 미추출 | META | 숨김 | 미추출 |
| SCM_SITE_ID | Sales Site | 미추출 | META | 숨김 | 미추출 |

### 4-3. Plant Assign (spdPlant)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| ITEM_ID | Item Code | 미추출 | META | 기본 | 미추출 |
| PLANT_SITE_ID | Plant Site* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| PRIORITY | Priority* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| FROM_YYYYMMDD | FROM* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| TO_YYYYMMDD | TO* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| VALID_YN | Valid* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| CREATED_BY | Created By | 미추출 | META | 기본 | 미추출 |
| CREATION_DATE | Creation Date | 미추출 | META | 기본 | 미추출 |
| LAST_UPDATED_BY | Last Updated By | 미추출 | META | 기본 | 미추출 |
| LAST_UPDATE_DATE | Last Update Date | 미추출 | META | 기본 | 미추출 |
| ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 미추출 | META | 선택 | 미추출 |
| ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 미추출 | META | 선택 | 미추출 |
| DIVISION_ID | Division ID | 미추출 | META | 숨김 | 미추출 |
| IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | 미추출 | META | 숨김 (7개) | 미추출 |
| OPERATION_GROUP_ID | OPERATION_GROUP_ID | 미추출 | META | 숨김 | 미추출 |
| OPERATION_ID | OPERATION_ID | 미추출 | META | 숨김 | 미추출 |
| PLANT_ID | PLANT_ID | 미추출 | META | 숨김 | 미추출 |
| PRIORITY_SEQ | PRIORITY_SEQ | 미추출 | META | 숨김 | 미추출 |
| PROJECT_CODE | Project | 미추출 | META | 숨김 | 미추출 |
| SCM_SITE_ID | SCM_SITE_ID | 미추출 | META | 숨김 | 미추출 |

- 메타 26행. 기본 10, 선택 2, 숨김 14.

### 4-4. 시트 미확정 컬럼

| 컬럼 | 헤더 | 타입 | 출처 | 표시 | 시트 |
|---|---|---|---|---|---|
| YYYYMM (CalendarMonth 행 수만큼) | YYYYMM_NAME 값 | 숫자 (AddNumColumn), 폭 75, FPMerge.None | DB루프 SetCalendar:429 | Visible true | 확인 필요. SetCalendar 호출 419행이 Plant Assign 메타 생성 411행 뒤에 있음 |

### 4-5. 헤더 스타일 (Designer.cs)

628~631, 668~671, 750~753행: 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced.

## 5. 액션 명세

| 버튼 / 이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls, CreateSpread > InitSpread > SetCalendar | `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] (257), `biz:CommonData.YesOrNo` (266), `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] (1112), `biz:CommonData.CommonDataList` [code=CalendarMonth] (419) | cboStatus, drpPeriod 초기값, 시트 3개 생성 |
| 화면 Load | SCP0006_ProjectRoute_Load | 본문 미추출 | 미추출 | 확인 필요 |
| 필드 초기화 | <field:dtYesOrNo> | 진입점 미연결 | `biz:CommonData.YesOrNo` (54) | 확인 필요 |
| 조회 (프레임워크 FindButton) | FindButton | FindDataSite. division 분기 | `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` (726), `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` (730) | Main. AfterFindDataSite 586, 587행 BOM Explosion, Plant Assign 시트 정보 가져옴 |
| btnAllFind "Input All" | btnAllFind_Click | GetCheckedListValue (539) 뒤 FindButton 호출 | `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82`, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` | Main |
| spdMain 셀 더블클릭 | spdSite_CellDoubleClick | InitSpread > SetCalendar, FindDataBOM. division 분기 | `biz:CommonData.CommonDataList` [code=CalendarMonth], `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` (757), `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` (761) | BOM Explosion |
| spdBOM 셀 더블클릭 | spdBOM_CellDoubleClick | FindDataPlant | `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` (792) | Plant Assign |
| spdPlant 셀 더블클릭 | spdPlant_CellDoubleClick | UsrCheckedListBox.LoadData (1439) | 없음 | 선택 목록 표시. 대상 데이터 미추출 |
| dsdm 값 변경 | spdPlant_Change | 본문 미추출. dsdm 객체 정체 미확인 | 없음 | 확인 필요 |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | 본문 미추출 | 미추출 | 확인 필요 |
| btnItemId | btnItemId_Click | 팝업 결과 입력 | 미추출 | txtItemId.Text = sItemId (1310) |
| btnProject | btnProject_Click | 팝업 결과 입력 | 미추출 | txtProject.Text = sProjectCode (1287) |
| Edit (프레임워크 EditButton) | EditButton:515 | spdPlant 시트만 대상 | 없음 | Plant Assign 편집 상태 |
| 저장 (프레임워크 SaveButton) | SaveButton | SaveDataPlant > SaveData. 검증 ChkPlantOs, checkValidN0 ~ N6 뒤 저장. 저장 뒤 재조회 | `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` (823), `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82`, `SCP.SCP0006_GET_PROJECT_ROUTE_BOM`, `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` | AfterSaveDataPlant result_code, result_cnt 판정. BOM Explosion, Plant Assign 다시 채움 |
| 진입점 미연결 | GetDayRange | 호출 경로 없음 | `SCP.GET_DATE_RANGE_1MONTH` (1134) | 없음. 미사용 여부 확인 필요 |

## 6. 검증, 메시지

| 대상 | 검증 | 근거 | 메시지 원문 |
|---|---|---|---|
| cboDivision | 필수 (라벨 "Division*") | layoutControlItem1 | 미추출 |
| Plant Assign 필수 라벨 5개 | Plant Site*, Priority*, FROM*, TO*, Valid* | 메타 라벨 | 미추출 |
| Plant Assign 저장 | ChkPlantOs. dtChkSite packer_item_id_suffix, company_id, division_id | 1339~1341행 | 미추출 |
| Plant Assign 저장 | checkValidN0. dtChkSite packer_item_id_suffix, company_id, division_id, site_id | 1492~1501행 | 미추출 |
| Plant Assign 저장 | checkValidN6. VALID_YN, ORG_TO_YYYYMMDD | 1872행 | 미추출 |
| Plant Assign 저장 | checkValidN1 ~ N5 | 메서드명 범위만 확인. 본문 미추출 | 미추출 |
| 저장 결과 | result_code, result_cnt | AfterSaveDataPlant:650, 652 | 미추출 |

## 7. 권한 (C/R/U/D)

| 항목 | 값 |
|---|---|
| TB_FX_GroupMenuAuth | 13행. 그룹별 C/R/U/D 값 미추출 |
| TB_FX_ProgramInfo, TB_FX_MenuItemInfo | 각 1행 |
| 코드 버튼 | FindButton(R), SaveButton(U), EditButton(U) |
| 신규, 삭제 버튼 | 코드 미추출 |
| 저장 SP 삭제 | SCM_MST_SITE_ITEM_PRIORITY DELETE 있음. 삭제 버튼 없이 저장으로 삭제 |

## 8. To-Be 전환 메모

| AS-IS | To-Be |
|---|---|
| FpSpread 3개, SplitContainer 2단 분할 | FlexGrid 3개. 상/하 49.4% : 50.0%, 하단 좌/우 42.1% : 57.6% 분할 유지 |
| SetSheetHeaderColumn 메타 컬럼 생성 | SCM_MST_SHEET_COLUMNS 메타 기반 FlexGrid 컬럼 생성 공용 모듈 사용 |
| SetCalendar AddNumColumn 월 컬럼 | CalendarMonth 결과로 FlexGrid 동적 숫자 컬럼 생성. 대상 시트 확정 뒤 반영 |
| isDivision82 컬럼 숨김 | division 값으로 컬럼 visible 지정. 대상 컬럼 3개 확정 필요 |
| 헤더 NoteIndicatorColor Red | FlexGrid 에 같은 속성 없음. 표시 방식 확인 필요 |
| UsrCheckedList, UsrMonthRangePicker | MultiSelect, 월 선택 InputDate 2개 |
| SP 임시 테이블(#TBLDYNAMICPIVOT_*, #TBLSCP0006_SAVE_*) | Oracle GTT 또는 WITH 절로 전환 |
| STRING_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 문자열 분리 함수로 전환. MSSQL 키워드 잔존 금지 |
| 동적 SQL 피벗 (DYNAMIC@SITE, SITE_82) | EXECUTE IMMEDIATE 또는 REF CURSOR. 월 컬럼 수 Oracle 1000 컬럼 한도 확인 |
| 더블클릭 연쇄 조회 Main → BOM Explosion → Plant Assign | FlexGrid 행 더블클릭 이벤트로 같은 순서 유지 |

## 9. 미확정

| No | 항목 | 확인 대상 |
|---:|---|---|
| 1 | 조회조건 행 안 순서, 라벨 Model, Project, Period, Status 원문 | Designer.cs LayoutControlItem Location, Text |
| 2 | usrLayoutControl1 배치 위치 | Designer.cs Controls.Add |
| 3 | Main 숨김 컬럼 3개, _82 분기 조건 | InitSpread:320, 323, 331 / 726, 757행 |
| 4 | 월 컬럼 대상 시트 | SetCalendar:419, 429 |
| 5 | 그리드 셀 타입, 편집 여부, 컬럼 순서 | SCM_MST_SHEET_COLUMNS 47행 |
| 6 | 팝업 화면 (btnItemId_Click, btnProject_Click, spdPlant_CellDoubleClick) | 1287, 1310, 1439행 |
| 7 | spdPlant_Change, ClbDivision_SelectedIndexChanged, SCP0006_ProjectRoute_Load 본문 | InitEvent:221, 225 / Designer.cs:802 |
| 8 | 검증 메시지 원문 | ChkPlantOs, checkValidN0 ~ N6, AfterSaveDataPlant |
| 9 | 더블클릭 때 넘기는 키 컬럼 | FindDataBOM, FindDataPlant |

=== FILE: unit_test.md ===
# SCP0006 Project Route 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0006-001 | 초기화 | 로그인 완료 | 메뉴에서 SCP0006 열기 | 없음 | cboStatus 에 YesOrNo 코드 목록(CODE, NAME) 표시 | Form_Load > InitControls:266, `biz:CommonData.YesOrNo` |
| TC-SCP0006-002 | 초기화 | 로그인 완료 | 화면 열기 뒤 drpPeriod 값 확인 | 없음 | drpPeriod FROM, TO 가 공통코드 FROM_VALUE, TO_VALUE 와 같음 | Form_Load > InitControls:257, SetChangedPeriod:1112, `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT], [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] |
| TC-SCP0006-003 | 초기화 | 공통코드 PERIOD_{값} 행 없음 | 화면 열기 | 없음 | AS-IS 와 같은 기간 표시. PERIOD_DEFAULT 사용 여부 확인 | SetChangedPeriod:1112, `biz:CommonData.CommonDataList` |
| TC-SCP0006-004 | 초기화 | 로그인 완료 | 화면 열기 뒤 spdMain, spdBOM, spdPlant 헤더 확인 | 없음 | 시트 Main, BOM Explosion, Plant Assign 생성. 월 컬럼이 CalendarMonth 행 수만큼 생성 | CreateSpread:272, 275, 278, SetCalendar:419, 429, `biz:CommonData.CommonDataList` [code=CalendarMonth] |
| TC-SCP0006-005 | 초기화 | 로그인 완료 | 화면 열기. Load 핸들러 2개 실행 순서 기록 | 없음 | AS-IS 와 같은 초기 상태. SCP0006_ProjectRoute_Load 처리 내용 확인 | SCP0006_ProjectRoute_Load (Designer.cs:802), Form_Load (.ctor:193) |
| TC-SCP0006-006 | 초기화 | 로그인 완료 | 화면 열기 뒤 dtYesOrNo 사용처 확인 | 없음 | YesOrNo 데이터 사용처가 cboStatus 외에 없음 확인 | <field:dtYesOrNo>:54, `biz:CommonData.YesOrNo` |
| TC-SCP0006-007 | 조회 | division 82 선택 가능 계정 | cboDivision 82 선택, 조회 버튼 클릭 | cboDivision=82, drpPeriod 기본값 | `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` 호출. Main 채움 | FindButton > FindDataSite:726, SP SCP0006_GET_PROJECT_ROUTE_SITE_82, 시트 Main |
| TC-SCP0006-008 | 조회 | division 81 선택 가능 계정 | cboDivision 81 선택, 조회 버튼 클릭 | cboDivision=81, drpPeriod 기본값 | `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` 호출. Main 채움 | FindButton > FindDataSite:730, SP SCP0006_GET_PROJECT_ROUTE_SITE, 시트 Main |
| TC-SCP0006-009 | 조회 | 화면 열림 | cboDivision 비우고 조회 버튼 클릭 | cboDivision 빈 값 | 조회 SP 호출 없음. AS-IS 와 같은 메시지 (원문 확인 필요) | layoutControlItem1 "Division*", FindDataSite |
| TC-SCP0006-010 | 조회 | 결과 없는 조건 준비 | txtItemId 에 없는 Model 입력 뒤 조회 | txtItemId=존재하지 않는 값 | Main 0행. 오류 없음 | FindDataSite, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE`, 시트 Main |
| TC-SCP0006-011 | 조회 | SP 오류 유도 (DB 연결 끊김) | 조회 버튼 클릭 | cboDivision=81 | 오류 메시지 표시. Main 갱신 없음, 화면 멈춤 없음 | FindDataSite, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` |
| TC-SCP0006-012 | 이벤트 | 화면 열림, clbSalesSite 선택 | btnAllFind 클릭 | cboDivision=81, clbSalesSite 2개 체크 | FindButton 경로로 SITE SP 호출. Main 채움 | btnAllFind_Click:539 GetCheckedListValue, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82`, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` |
| TC-SCP0006-013 | 그리드 | division 81 조회 완료 | spdMain 헤더 확인 | 없음 | 표시 8개: Division, Model, Nick Name, NO_DEMAND, Plant/Item, Project, Sales Model, Sales Site. DIVISION_NAME, SCM_SITE_ID 숨김 | 시트 Main, SetSheetHeaderColumn@InitSpread:317, SCM_MST_SHEET_COLUMNS |
| TC-SCP0006-014 | division | division 82 조회 완료 | spdMain 헤더 확인 | cboDivision=82 | 메타 8개 중 3개 숨김. 대상 컬럼명은 AS-IS 실행 화면과 대조 | 시트 Main, InitSpread:320, 323, 331 (`col.Visible = !isDivision82`) |
| TC-SCP0006-015 | 이벤트 | division 82 로 Main 조회 완료 | spdMain 행 더블클릭 | Main 1행 | `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` 호출. BOM Explosion 채움. CalendarMonth 다시 조회 | spdSite_CellDoubleClick > FindDataBOM > GetQueryInfoGetBOM:757, SP SCP0006_GET_PROJECT_ROUTE_BOM_82, `biz:CommonData.CommonDataList` [code=CalendarMonth] |
| TC-SCP0006-016 | 이벤트 | division 81 로 Main 조회 완료 | spdMain 행 더블클릭 | Main 1행 | `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` 호출. BOM Explosion 채움 | spdSite_CellDoubleClick > GetQueryInfoGetBOM:761, SP SCP0006_GET_PROJECT_ROUTE_BOM |
| TC-SCP0006-017 | 그리드 | BOM Explosion 조회 완료 | spdBOM 헤더 확인 | 없음 | 표시 6개: SCP PLAN, Cell Type, Item Code, Item, Operation Group, Primary Plant. 숨김 5개 | 시트 BOM Explosion, SetSheetHeaderColumn@InitSpread:362 |
| TC-SCP0006-018 | 조회 | BOM 데이터 없는 Main 행 준비 | spdMain 해당 행 더블클릭 | Main 1행 | BOM Explosion 0행. 오류 없음 | spdSite_CellDoubleClick, `SCP.SCP0006_GET_PROJECT_ROUTE_BOM`, 시트 BOM Explosion |
| TC-SCP0006-019 | 이벤트 | BOM Explosion 조회 완료 | spdBOM 행 더블클릭 | BOM Explosion 1행 | `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` 호출. Plant Assign 채움 | spdBOM_CellDoubleClick > FindDataPlant > GetQueryInfoGetPlant:792, SP SCP0006_GET_PROJECT_ROUTE_PLANT |
| TC-SCP0006-020 | 그리드 | Plant Assign 조회 완료 | spdPlant 헤더 확인 | 없음 | 기본 10개 표시, 선택 2개(ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD), 숨김 14개(IS_PASS_N1 ~ N7 포함) | 시트 Plant Assign, SetSheetHeaderColumn@InitSpread:411 |
| TC-SCP0006-021 | 조회 | Plant 데이터 없는 BOM 행 준비 | spdBOM 해당 행 더블클릭 | BOM Explosion 1행 | Plant Assign 0행. 오류 없음 | spdBOM_CellDoubleClick, `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT`, 시트 Plant Assign |
| TC-SCP0006-022 | 이벤트 | Plant Assign 조회 완료 | spdPlant 셀 더블클릭 | Plant Assign 1행 | UsrCheckedListBox 선택 목록 표시. 목록 데이터는 AS-IS 와 대조 | spdPlant_CellDoubleClick:1439 UsrCheckedListBox.LoadData, 시트 Plant Assign |
| TC-SCP0006-023 | 이벤트 | Plant Assign 조회 완료 | spdPlant 셀 값 변경 | PRIORITY 1 → 2 | AS-IS 와 같은 변경 처리. dsdm 대상 확인 | spdPlant_Change (dsdm.Changed, InitEvent:221) |
| TC-SCP0006-024 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → 82 | AS-IS 와 같은 조회조건 변화 (clbSalesSite, txtProject, btnProject 상태 포함) | ClbDivision_SelectedIndexChanged (InitEvent:225), SetChangedControl 1090~1100 |
| TC-SCP0006-025 | 이벤트 | 화면 열림 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택값 입력 | btnItemId_Click:1310 |
| TC-SCP0006-026 | 이벤트 | btnProject 활성 | btnProject 클릭, 팝업에서 Project 선택 | Project 1건 | txtProject 에 선택값 입력 | btnProject_Click:1287 |
| TC-SCP0006-027 | 초기화 | SetChangedControl 분기 1 조건 | 분기 1 조건 만들기 | 확인 필요 | clbSalesSite 비활성, txtProject 빈 값과 비활성, btnProject 비활성 | SetChangedControl:1090~1093 |
| TC-SCP0006-028 | 초기화 | SetChangedControl 분기 2 조건 | 분기 2 조건 만들기 | 확인 필요 | clbSalesSite 비활성, txtProject, btnProject 활성 | SetChangedControl:1098~1100 |
| TC-SCP0006-029 | 저장 | Plant Assign 조회 완료, Edit 클릭 | spdPlant 에서 PRIORITY 수정 뒤 저장 | division 81, PRIORITY 1 → 2 | `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` 호출. result_code 성공. SCM_MST_SITE_ITEM_PRIORITY 값 2. BOM Explosion, Plant Assign 다시 채움 | SaveButton > SaveDataPlant > GetQueryInfoSavePlant:823, SP SCP0006_SAVE_PROJECT_ROUTE_PLANT, AfterSaveDataPlant:650, 652, `SCP.SCP0006_GET_PROJECT_ROUTE_BOM`, `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` |
| TC-SCP0006-030 | division | division 82 Plant Assign 조회 완료 | 값 수정 뒤 저장 | division 82 | 저장 뒤 `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` 로 BOM Explosion 재조회 | SaveDataPlant > GetQueryInfoGetBOM:757, SP SCP0006_GET_PROJECT_ROUTE_BOM_82 |
| TC-SCP0006-031 | 저장 | Plant Assign 수정 | 저장 뒤 이력, 로그 테이블 조회 | 수정 1행 | SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH 에 행 추가 | SP SCP0006_SAVE_PROJECT_ROUTE_PLANT (PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, PR_SCM_SYS_LOG_BATCH) |
| TC-SCP0006-032 | 저장 | Plant Assign 행 1개 제외 조건 준비 | 저장 | 제외 대상 1행 | SCM_MST_SITE_ITEM_PRIORITY 에서 해당 행 DELETE. AS-IS 결과와 대조 | SP SCP0006_SAVE_PROJECT_ROUTE_PLANT DELETE SCM_MST_SITE_ITEM_PRIORITY |
| TC-SCP0006-033 | 저장 | dtChkSite 검증 실패 데이터 준비 | 저장 | Plant Site 1건 | SAVE SP 호출 없음. AS-IS 와 같은 메시지 (원문 확인 필요) | ChkPlantOs:1339~1341, checkValidN0:1492~1501, 시트 Plant Assign |
| TC-SCP0006-034 | 저장 | VALID_YN, ORG_TO_YYYYMMDD 검증 실패 데이터 준비 | 저장 | VALID_YN, ORG_TO_YYYYMMDD 조합 1건 | SAVE SP 호출 없음. AS-IS 와 같은 메시지 (원문 확인 필요) | checkValidN6:1872, 시트 Plant Assign |
| TC-SCP0006-035 | 저장 | SAVE SP 오류 반환 조건 준비 | 저장 | 수정 1행 | result_code 오류 판정. 오류 메시지 표시. 재조회 결과 변경 없음 | AfterSaveDataPlant:650, 652, `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` |
| TC-SCP0006-036 | 이벤트 | Plant Assign 조회 완료 | Edit 버튼 클릭 | 없음 | spdPlant 시트만 편집 상태. spdMain, spdBOM 변화 없음 | EditButton:515, 시트 Plant Assign |
| TC-SCP0006-037 | 권한 | 조회 권한만 있는 그룹 계정 | 화면 열기 뒤 저장 버튼 상태 확인 | 없음 | TB_FX_GroupMenuAuth 그룹 값과 같은 버튼 상태 | TB_FX_GroupMenuAuth 13행, FindButton, SaveButton |
| TC-SCP0006-038 | 조회 | 소스 검색 가능 | GetDayRange 호출 경로 검색, 화면 동작 전체 수행 중 호출 로그 확인 | 없음 | `SCP.GET_DATE_RANGE_1MONTH` 호출 0건 | GetDayRange:1134, `SCP.GET_DATE_RANGE_1MONTH` |

- 주석 처리 호출 0건. 해당 테스트 없음.
