=== FILE: business_analysis.md ===
# SCP0011 Production Plan 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0011 |
| 화면명 | Production Plan (Designer.cs:1173 Form Text 원문) |
| 도메인 | SCP |
| AS-IS 클래스 | SCP0011_ProductionPlan (SCP0011_ProductionPlan.cs 3527줄, Designer.cs 1272줄) |
| 업무 목적 | 계획 버전(Plan-date, Plan-type, Seq) 기준 생산계획을 Model 단위(시트 Model)와 Line 단위(시트 Line)로 조회함. Line 수량을 수정해 저장하고 Calculate 로 계획을 다시 계산함 |
| 범위 | 조회 1종, Line 저장 1종, Calculate 1종, Model 행 더블클릭 Line 상세 조회, Bucket(DAILY, WEEKLY, MONTHLY)과 Sum 기준 날짜 컬럼 표시 전환, Measure 선택 |
| 엔드포인트 | 키 11종, 활성 호출 지점 14곳 |
| 범위 밖 | 1218줄 주석 처리 호출 1건은 현행 기능에서 뺌 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load → InitControls → GetBucketType 이 DM.DM0003_GET_BUCKET_TYPE_CODE 호출. Form_Load → CreateSpread → InitSpread → GetSpdTitle 이 SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 호출 | Bucket 콤보 항목 채움. Model, Line 시트 생성(헤더 3행)과 날짜 컬럼 생성 |
| S2 | 조회조건 입력 뒤 조회(FindButton) | FindData_Model_Parallel 이 SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL(1378), SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL(1425), SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL(1494) 호출. 이어서 FindData_Line 이 SCP.SCP0011_GET_PRODUCTION_PLAN_LINE(1639) 호출, InitSpread 가 SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 재호출 | Model 시트, Line 시트 표시 |
| S3 | Model 행 더블클릭 | SpdMain_CellDoubleClick → FindData_Line(SCP.SCP0011_GET_PRODUCTION_PLAN_LINE), Get_IsEditInfo(SCP.SCP0011_GET_PLAN_EDIT_INFO) | 선택 행 기준 Line 재조회. 편집 가능 정보(is_editable 등) 수신 |
| S4 | Line 수량 수정 | dsdmLine.Changed → SpdLine_Changed. SetFormationYield, SetFormationYield1, CalculateSum 실행 중에는 SpdLine_Changed 해제 | Line 값 반영. 계산식 본문 확인 필요 |
| S5 | 저장(SaveButton) | SaveData_Line 이 SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE(2806) 호출. 뒤이어 S2 조회 경로 재실행 | SCP_ANL_PRODUCTION_PLAN 반영. 오류면 dtErr.Rows[0] ERR_MESSAGE 읽음 |
| S6 | Calculate(btnCal) 클릭 | btnCal_Click → SaveChage_CalData 가 SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND(3372) 호출. 뒤이어 S2 조회 경로 재실행 | 계획 재계산 결과로 Model, Line 재표시 |
| S7 | Bucket 변경, Sum 체크 변경 | cboBucketType_SelectedIndexChanged, chkSum_CheckedChanged → SetSpreadColumn | API 호출 없음. D_, W_, M_ 날짜 컬럼 표시 전환 |
| S8 | Measure 버튼 클릭 | btnMeasure_Click → InitSpread → GetSpdTitle(SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN) | 시트 재구성. Measure 선택 화면 본문 미추출 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
   ├ InitControls → GetBucketType → DM.DM0003_GET_BUCKET_TYPE_CODE
   └ CreateSpread → InitSpread → GetSpdTitle → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
  SCP0011_ProductionPlan_Load (본문 미추출, Form_Load 와 실행 순서 확인 필요)

[조회] FindButton
  FindData_Model_Parallel
   ├ 1378 SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL
   ├ 1425 SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL
   ├ 1494 SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL
   ├ 1538 Model 행 1건 이상이면 SetSpreadColumn
   └ FindData_Line
       ├ 1639 SCP.SCP0011_GET_PRODUCTION_PLAN_LINE
       ├ InitSpread → GetSpdTitle → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
       └ 1676 SetSpreadColumn

[Model 더블클릭] SpdMain_CellDoubleClick
   ├ FindData_Line → SCP.SCP0011_GET_PRODUCTION_PLAN_LINE → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
   └ Get_IsEditInfo → SCP.SCP0011_GET_PLAN_EDIT_INFO → EditButton, Set_FPOperationColor 가 결과 읽음

[저장] SaveButton → SaveData_Line → SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE → [조회] 경로 재실행
[Calculate] btnCal_Click → SaveChage_CalData → SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND → [조회] 경로 재실행
[Measure] btnMeasure_Click → InitSpread → GetSpdTitle → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN

[진입점 미연결 메서드, 호출자 확인 필요]
  GetLastPlanVersion(1134) → SCP.SCP0011_GET_LAST_PLAN_VERSION
  FindData_Model(1217)     → SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL
  GetDivision(3256)        → SCM.SCM0001_GET_DIVISION
  SetChangedPeriod(3271, 3275) → biz:CommonData.CommonDataList (code PERIOD_{p:value}, PERIOD2_{p:value})
```

## 4. 업무 규칙

### 4-1. 필수값
| 라벨 원문 | 컨트롤 | 근거 |
|---|---|---|
| Division* | cboDivision | Designer:872 |
| Operation Group* | cboOperationGroup | Designer:883 |
| Plan-date* | cboPlanDate | Designer:861 |
| Plan-type* | cboPlanType | Designer:848 |
| Seq* | cboPlanSeq | Designer:894 |
| Period* | dCalendar | Designer:1019 |

- 라벨 끝 `*` 6건이 AS-IS 필수 표시임. 누락 시 검증 코드, 메시지 원문 미추출

### 4-2. 계획 버전 규칙
- GetLastPlanVersion 이 SCP0011_GET_LAST_PLAN_VERSION 결과 Rows[0] 의 PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 를 읽음(1145~1147)
- 값을 넣는 동안 CboPlanDate_SelectedIndexChanged, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged 를 해제(1124~1126)하고 다시 연결(1165~1167)함
- 기본값을 화면 열 때 넣는지는 호출자 미연결로 확인 필요

### 4-3. 편집 가능 판정
- SCP0011_GET_PLAN_EDIT_INFO 결과 Rows[0] 컬럼 osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq 를 EditButton(676~686), Set_FPOperationColor(2912~2922)가 읽음
- dtPlanType 마지막 행 CODE 를 EditButton:696, Set_FPOperationColor:2932 가 읽음
- 셀 단위 잠금, 색상 규칙 본문 미추출

### 4-4. 버킷, 날짜 컬럼 규칙 (SetSpreadColumn, 컬럼 Tag 접두어 기준)
| Bucket | D_ | W_ | M_ | 근거 줄 |
|---|---|---|---|---|
| DAILY | 표시 | 933줄 표시 뒤 938줄 chkSum.Checked 값 재설정, 최종값 확인 필요 | chkSum.Checked 값 | 933, 938 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked 값 | 945, 949, 954 |
| MONTHLY | 숨김 | 숨김 | 표시 | 961, 965 |

- 날짜 컬럼 원천은 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 임
- COLUMN_NAME 2번째 글자 이후에 "B_" 가 있으면 AddTextColumn 폭 0 숨김(462). 그 외 AddNumColumn 폭 70 표시(466)
- DAY_CODE SAT 파랑, SUN 빨강 글자(470)
- 헤더 1행 LARGE_CLASS_LABEL_NAME 병합, 2행 SMALL_CLASS_LABEL_NAME 병합, 묶음마다 "SUM" 헤더(477~506)
- cboBucketType_SelectedIndexChanged 는 활성 Grid 가 spdMain 이고 chkAll.Checked 이면 Model 시트에 적용(838). 활성 Grid 가 spdLine 이면 Line 시트(848). 활성 Grid 없으면 두 시트(855, 856)
- chkSum_CheckedChanged 는 활성 Grid 기준 같은 분기(907, 911, 917, 918). chkAll 조건 없음

### 4-5. 조회 결과 규칙
- FindData_Model_Parallel:1538 은 Model 행 수가 0 초과일 때만 SetSpreadColumn 호출함
- 같은 SP SCP0011_GET_PRODUCTION_PLAN_MODEL 을 1378, 1494 두 곳에서 호출함. 두 호출 인자 차이와 병렬 실행 여부 확인 필요

### 4-6. Line 값 변경 규칙
- SpdLine_Changed 는 InitEvent:590 에서 연결함
- SetDataTableDateColumn(513 → 525), SetDataTableQtyData(531 → 564), SetFormationYield1(2308 → 2327), SetFormationYield(2339 → 2443), CalculateSum(2456 → 2568, 2576 → 2693) 구간에서 해제 후 재연결함
- SetFormationYield1:2317, SetFormationYield:2371, CalculateSum:2474, 2609 가 행 컬럼 measure 를 읽음. 계산식 미추출

### 4-7. Operation Group 규칙
- SetColumnModelVisible 이 pOperationGroup "A" 이면 표시(3053), "P" 이면 숨김(3056). 대상 컬럼, 호출자 미추출

### 4-8. SP 내부 분기
- SP 본문 분기 조건은 Fact Pack 에 없음. 확인 필요

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 메서드:줄 | 읽기 테이블 | 쓰기 테이블 | 화면설계서 §5 액션 |
|---|---|---|---|---|---|
| DM.DM0003_GET_BUCKET_TYPE_CODE | DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:979 | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | A01 |
| SCP.SCP0011_GET_LAST_PLAN_VERSION | SCP0011_GET_LAST_PLAN_VERSION | GetLastPlanVersion:1134 | SCP_PLAN_VERSION_V, 함수 FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT | 없음 | A20 |
| SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | SCP0011_GET_PRODUCTION_PLAN_MODEL | FindData_Model_Parallel:1378, FindData_Model_Parallel:1494, FindData_Model:1217 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCP_MST_FINAL_ITEM_V, SCM_MST_SHEET_MEASURE | 임시테이블만. UPDATE 별칭 A 대상 확인 필요. SP_EXECUTESQL 동적 SQL | A03, A21 |
| SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | FindData_Model_Parallel:1425 | SCP0011_GET_PRODUCTION_PLAN_MODEL 과 같은 6개 테이블 | 임시테이블만 | A03 |
| SCP.SCP0011_GET_PRODUCTION_PLAN_LINE | SCP0011_GET_PRODUCTION_PLAN_LINE | FindData_Line:1639 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_PRODUCTION_PLAN, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_DIVISION, HIST_SCP_ANL_PRODUCTION_PLAN | 임시테이블만 | A03, A06 |
| SCP.SCP0011_GET_PLAN_EDIT_INFO | SCP0011_GET_PLAN_EDIT_INFO | Get_IsEditInfo:1771 | SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_MST_MODELING, SCM_SYS_CALENDAR_M, SCM_MST_SITE, 함수 FN_ZERO_LPAD, FN_GET_BUCKET_YYYYMMDD, FN_DATE_TO_CHAR, FN_GET_START_YYYYMMDD | 없음 | A06 |
| SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE | SCP0011_SAVE_PRODUCTION_PLAN_LINE | SaveData_Line:2806 | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE | SCP_ANL_PRODUCTION_PLAN(MERGE, DELETE), SCP_ANL_PRODUCTION_PLAN_H(INSERT), SCP_ANL_PRODUCTION_PLAN_FIX(UPDATE), SCP_ANL_PRODUCTION_PLAN_FIX_H(INSERT), SCM_SYS_LOG_BATCH(INSERT), 별칭 PP DELETE, 별칭 PF UPDATE. 하위 SP PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_PRODUCTION_PLAN_HIST, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST | A04 |
| SCM.SCM0001_GET_DIVISION | SCM0001_GET_DIVISION | GetDivision:3256 | SCM_MST_DIVISION | 없음 | A22 |
| biz:CommonData.CommonDataList | 없음 (Biz 호출 Data.CallBizCommonData) | SetChangedPeriod:3271 code=PERIOD_{p:value}, SetChangedPeriod:3275 code=PERIOD2_{p:value} | 확인 필요 | 확인 필요 | A23 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:3311 | SCM_SYS_CALENDAR_M | 없음 | A01, A03, A06, A07 |
| SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | SaveChage_CalData:3372 | SCP_ANL_PRODUCTION_PLAN | SCM_SYS_LOG_BATCH(INSERT), 별칭 X UPDATE 대상 확인 필요. 하위 SP PR_SCP_SYS_LOG_BATCH | A05 |

- SAVE 가 쓰는 함수 FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함
- SCP0011_GET_PRODUCTION_PLAN_MODEL, SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, SCP0011_GET_PRODUCTION_PLAN_LINE 은 STRING_SPLIT 을 참조함

## 6. division, 권한별 변형

### 6-1. division
| 시트 | 메타 기본 표시 | `_isEE` true | `_isEE` false | 변동 컬럼 |
|---|---:|---:|---:|---|
| Model | 9 | 9 | 7 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE |
| Line | 11 | 11 | 9 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE |

- SCM_MST_SHEET_COLUMNS 메타 규칙은 division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 같음
- SCM_MST_SHEET_MEASURE 유효 행 MODEL 6, LINE 3 이며 14개 division 같음
- `_isEE` 값을 정하는 조건 미추출. InitSpread 349~355(Model), 414~420(Line) 분기에서 씀

### 6-2. 권한
| 메타 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 13 | C/R/U/D 컬럼 값 미추출 |
| TB_FX_ProgramInfo | 1 | 화면 등록 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록, 메뉴 위치 확인 필요 |
| TB_FX_Favorite | 34 | 즐겨찾기 |
| TB_FX_SearchCondition | 966 | 저장 조회조건 |
| SCM_MST_TITLESET_USER | 38 | 사용자별 컬럼 설정. 조회 SP 3종이 읽음 |

- 저장 버튼은 프레임워크 SaveButton 임. 버튼 권한 연결 미추출

## 7. 외부 인터페이스
- Fact Pack 에 외부 시스템 연동 없음

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetLastPlanVersion, FindData_Model, GetDivision, SetChangedPeriod 호출자 | 정적 파서 진입점 미연결 4건 |
| 2 | `_isEE` 결정 조건 | InitSpread 349~420 |
| 3 | SetColumnModelVisible 대상 컬럼, 호출자 | 3053, 3056 |
| 4 | Load 핸들러 2개 실행 순서, SCP0011_ProductionPlan_Load 본문 | Designer:1174, .ctor:175 |
| 5 | chkSum 초기값 | Designer:502 Checked=true, DefineProperty:198 Checked=false |
| 6 | DAILY 버킷 W_ 컬럼 최종 표시 | 933, 938 |
| 7 | 1378, 1494 MODEL 호출 인자 차이, 병렬 실행 여부 | FindData_Model_Parallel |
| 8 | 콤보 5종 핸들러, TopChange 2종, SpdLine_SelectionChanged, spdLine_CellDoubleClick, btnItemId_Click 본문 | 엔드포인트 추출 0건 |
| 9 | SetFormationYield, SetFormationYield1, CalculateSum 계산식 | 해제, 재등록만 추출 |
| 10 | SCM_MST_SHEET_MEASURE 13행 중 유효 9행 외 4행 | 메타 행 수와 규칙 전개 수 차이 |
| 11 | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND UPDATE 별칭 X 대상 | SP 참조 객체 |
| 12 | SetChangedPeriod `{p:value}` 값, CommonData 참조 테이블 | 런타임 결정 |
| 13 | 필수값 누락 검증 메시지 원문 | 미추출 |
| 14 | 저장 오류 ERR_MESSAGE 표시 방식, 오류 뒤 재조회 여부 | SaveData_Line:2857 |
| 15 | SP 내부 분기 조건 | SP 본문 미제공 |
| 16 | 그리드 판단불가 112건 | 런타임 호출파라미터 56, 정적평가 미지원식 56 |

=== FILE: screen_design.md ===
# SCP0011 Production Plan 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0011 |
| 화면명 | Production Plan |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행, 값 미추출) |
| AS-IS 클래스 | SCP0011_ProductionPlan |
| 시트 | Model(spdMain), Line(spdLine) |
| Grid 구성 | 메타(SetSheetHeaderColumn) + 코드 DB 루프(InitSpreadDateColumn) + 코드 표시 변경 |
| 프레임워크 버튼 | FindButton(조회), SaveButton(저장) |

## 2. 화면 레이아웃

분할 근거: props.csv `usrConditionPanel1` Dock Top 1192x97, `splitContainer1` Dock Fill, Orientation Horizontal, Size 1192x552, SplitterDistance 331. controls.csv parent 체인 `this → usrConditionPanel1 → usrLayoutControl2`, `this → splitContainer1 → Panel1(spdMain) / Panel2(spdLine)`. 높이 합계 649(97 + 552) 기준 비율임. Form Size 원문 미추출.

```
this  SCP0011_ProductionPlan "Production Plan"  1192 x 649
+--------------------------------------------------------------------------+
| usrConditionPanel1  Dock Top, HidePanel, 1192x97            (14.9%)      |
|  + usrLayoutControl2  Dock Fill, 1192x97                                 |
|     + layoutControlGroup2  1192x98                                       |
|       [조회조건 영역]                                                    |
|        Division* cboDivision      Operation Group* cboOperationGroup     |
|        Plan-date* cboPlanDate     Plan-type* cboPlanType   Seq* cboPlanSeq|
|        Period* dCalendar          Plant Site clbPlantSite                |
|        Electrode cboElectrode     Material txtItemId [btnItemId]         |
|        Model txtModelId           Nick Name txtNickName                  |
|        Bucket cboBucketType       Sum chkSum   All chkAll                |
|        [btnMeasure]  [btnCal "Calculate"]                                |
|       (컨트롤 좌표 미추출, 줄 배치 순서 확인 필요)                       |
+--------------------------------------------------------------------------+
| splitContainer1  Dock Fill, Orientation Horizontal, 1192x552 (85.1%)     |
|  +-- Panel1  SplitterDistance 331  (분할 안 60.0%, 전체 51.0%) --------+ |
|  |  spdMain  Dock Fill 1192x331  / spdMain_Sheet1 / 시트 Model         | |
|  +-- 분할선 4  (552 - 331 - 217, 0.7%) --------------------------------+ |
|  +-- Panel2  높이 217  (분할 안 39.3%, 전체 33.4%) --------------------+ |
|  |  spdLine  Dock Fill 1192x217  / spdLine_Sheet1 / 시트 Line          | |
|  +---------------------------------------------------------------------+ |
+--------------------------------------------------------------------------+
배치 없음: usrButton1 (parent 없음, 75x23)
팝업: btnItemId(Material 입력), btnMeasure(Measure 선택) 팝업 본문 미추출
좌/우 분할 없음
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel, Dock Top | 해당 없음 | 없음 | 조회조건 접기 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | 필수 | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboOperationGroup | UsrCombo | "Operation Group*" | 확인 필요 | 필수 | CboOperationGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanDate | UsrCombo | "Plan-date*" | SCP0011_GET_LAST_PLAN_VERSION PLAN_START_YYYYMMDD (호출자 확인 필요) | 필수 | CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanType | UsrCombo | "Plan-type*" | 같은 SP PLAN_TYPE (호출자 확인 필요) | 필수 | CboPlanType_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanSeq | UsrCombo | "Seq*" | 같은 SP PLAN_SEQ (호출자 확인 필요) | 필수 | CboPlanSeq_SelectedIndexChanged | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 | 필수 | 없음 | 기간 InputDate 2개 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| cboElectrode | UsrCheckedList | "Electrode" | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | "Material" | 빈값 | 선택 | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | Text 미추출 | 해당 없음 | 해당 없음 | btnItemId_Click | 버튼 + 입력 팝업 |
| txtModelId | TextBox | "Model" | 빈값 | 선택 | 없음 | InputText |
| txtNickName | TextBox | "Nick Name" | 빈값 | 선택 | 없음 | InputText |
| cboBucketType | UsrCombo | "Bucket" | 확인 필요 | 선택 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| chkSum | UsrCheckBox | "Sum" | Designer:502 true, DefineProperty:198 false. 확인 필요 | 선택 | chkSum_CheckedChanged | CheckBox |
| chkAll | UsrCheckBox | "All" (컨트롤 Text "ALL") | 확인 필요 | 선택 | 없음. cboBucketType_SelectedIndexChanged 분기 조건 | CheckBox |
| btnMeasure | UsrButton | Text 미추출 | 해당 없음 | 해당 없음 | btnMeasure_Click | 버튼 + Measure 선택 팝업 |
| btnCal | UsrButton | "Calculate" | 해당 없음 | 해당 없음 | btnCal_Click | 버튼 |
| usrButton1 | UsrButton | 없음 | 배치 없음 | 해당 없음 | 없음 | 확인 필요 |
| spdMain | FpSpread | 시트 Model | Dock Fill 1192x331 | 해당 없음 | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | Designer 시트. 코드 AddSheet 이름 Model | 헤더 3행, 인자 3, 1, 35 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| spdLine | FpSpread | 시트 Line | Dock Fill 1192x217 | 해당 없음 | spdLine_CellDoubleClick, SpdLine_TopChange, SpdLine_SelectionChanged | Wijmo FlexGrid (편집) |
| spdLine_Sheet1 | SheetView | Designer 시트. 코드 AddSheet 이름 Line | 헤더 3행, 인자 3, 1, 35 | 해당 없음 | dsdmLine.Changed → SpdLine_Changed | FlexGrid 컬럼 정의 |

- LayoutControlItem 17건, EmptySpaceItem 7건, layoutControlGroup2, splitContainer1 은 배치용이라 표에서 뺌

## 4. 그리드 명세

### 4-1. 시트 Model (spdMain)
| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Div | 미추출 | META | 14개 표시 | 확인 필요 |
| DIVISION_NAME | Div | 미추출 | META | 숨김 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | 미추출 | META + 코드 349, 354 | `_isEE` true 표시, false 숨김 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 미추출 | META + 코드 350, 355 | `_isEE` true 표시, false 숨김 | 확인 필요 |
| OPERATION_GROUP | Operation Group | 미추출 | META | 숨김 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 미추출 | META | 14개 표시 | 확인 필요 |
| OPERATION_ID | OPERATION_ID | 미추출 | META | 숨김 | 확인 필요 |
| SCM_SITE_ID | Plant Site Id | 미추출 | META | 숨김 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | 미추출 | META | 14개 표시 | 확인 필요 |
| MODEL_ID | Model | 미추출 | META | 14개 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 미추출 | META | 14개 표시 | 확인 필요 |
| ITEM_ID | Material | 미추출 | META | 14개 표시 | 확인 필요 |
| MEASURE_NAME | Measure | 미추출 | META | 14개 표시 | 확인 필요 |
| KEY_IDX | KEY_IDX | 미추출 | META | 숨김 | 확인 필요 |
| FROM_YYYYMMDD | FROM_YYYYMMDD | 미추출 | META | 숨김 | 확인 필요 |
| TO_YYYYMMDD | TO_YYYYMMDD | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_TYPE | PLAN_TYPE | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_SEQ | PLAN_SEQ | 미추출 | META | 숨김 | 확인 필요 |
| D_, W_, M_ 날짜 컬럼 | COLUMN_LABEL_NAME | 숫자(AddNumColumn 폭 70) | DB 루프(SCP0009_GET_SHEET_CALENDAR_3SPAN) | Bucket, Sum 규칙 | 확인 필요 |
| B_ 포함 컬럼 | COLUMN_LABEL_NAME | 문자(AddTextColumn 폭 0) | DB 루프 | 숨김 | 확인 필요 |

- 표시 컬럼 수 `_isEE` true 9, false 7
- 컬럼 순서는 SORT_ORDER_NO 기준이며 값 미추출. 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출
- Measure 행 SCM_MST_SHEET_MEASURE MODEL 6행

### 4-2. 시트 Line (spdLine)
| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Div | 미추출 | META | 14개 표시 | 확인 필요 |
| DIVISION_NAME | Div | 미추출 | META | 숨김 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | 미추출 | META + 코드 414, 419 | `_isEE` true 표시, false 숨김 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 미추출 | META + 코드 415, 420 | `_isEE` true 표시, false 숨김 | 확인 필요 |
| OPERATION_GROUP | Operation Group | 미추출 | META | 숨김 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 미추출 | META | 14개 표시 | 확인 필요 |
| OPERATION_ID | Operation | 미추출 | META | 14개 표시 | 확인 필요 |
| SCM_SITE_ID | Plant Site Id | 미추출 | META | 숨김 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | 미추출 | META | 14개 표시 | 확인 필요 |
| LINE_ID | Line | 미추출 | META | 14개 표시 | 확인 필요 |
| LINE_NAME | Line | 미추출 | META | 숨김 | 확인 필요 |
| MODEL_ID | Model | 미추출 | META | 14개 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 미추출 | META | 14개 표시 | 확인 필요 |
| ITEM_ID | Material | 미추출 | META | 14개 표시 | 확인 필요 |
| MEASURE | Measure | 미추출 | META | 숨김 | 확인 필요 |
| MEASURE_NAME | Measure | 미추출 | META | 14개 표시 | 확인 필요 |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_TYPE | PLAN_TYPE | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_SEQ | PLAN_SEQ | 미추출 | META | 숨김 | 확인 필요 |
| D_, W_, M_ 날짜 컬럼 | COLUMN_LABEL_NAME | 숫자(AddNumColumn 폭 70) | DB 루프(SCP0009_GET_SHEET_CALENDAR_3SPAN) | Bucket, Sum 규칙 | SCP0011_GET_PLAN_EDIT_INFO 결과 기준. 셀 범위 확인 필요 |
| B_ 포함 컬럼 | COLUMN_LABEL_NAME | 문자(AddTextColumn 폭 0) | DB 루프 | 숨김 | 확인 필요 |

- 표시 컬럼 수 `_isEE` true 11, false 9
- Measure 행 SCM_MST_SHEET_MEASURE LINE 3행

### 4-3. 날짜 컬럼 헤더 (두 시트 같음)
| 헤더 행 | 내용 | 근거 |
|---|---|---|
| 1행 | LARGE_CLASS_LABEL_NAME 병합, 묶음 첫 칸 "SUM"(2행까지 병합) | 477, 478, 505, 506 |
| 2행 | SMALL_CLASS_LABEL_NAME 병합, 묶음 첫 칸 "SUM" | 483, 484, 492, 493, 503, 504 |
| 3행 | COLUMN_LABEL_NAME | 462, 466 |
| 글자색 | DAY_CODE SAT 파랑, SUN 빨강 | 470 |

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A01 | 화면 열기 (this.Load) | Form_Load | InitControls → GetBucketType. CreateSpread → InitSpread → GetSpdTitle | DM.DM0003_GET_BUCKET_TYPE_CODE, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | cboBucketType 항목, Model, Line 시트 헤더와 날짜 컬럼 |
| A02 | 화면 열기 (this.Load) | SCP0011_ProductionPlan_Load | 본문 미추출 | 추출 0건 | 확인 필요 |
| A03 | 조회 FindButton | 프레임워크 FindButton | FindData_Model_Parallel → FindData_Line → InitSpread | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL(1378, 1494), SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL(1425), SCP.SCP0011_GET_PRODUCTION_PLAN_LINE(1639), SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN(3311) | spdMain(Model), spdLine(Line). Model 0행이면 SetSpreadColumn 생략(1538) |
| A04 | 저장 SaveButton | 프레임워크 SaveButton | SaveData_Line → 조회 재실행 | SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE(2806), 이후 A03 엔드포인트 | 성공 시 재조회. 오류 시 dtErr.Rows[0] ERR_MESSAGE 읽음 |
| A05 | btnCal 클릭 | btnCal_Click | SaveChage_CalData → 조회 재실행 | SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND(3372), 이후 A03 엔드포인트 | 재계산 뒤 재조회 |
| A06 | spdMain 더블클릭 | SpdMain_CellDoubleClick | FindData_Line, Get_IsEditInfo | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP.SCP0011_GET_PLAN_EDIT_INFO | spdLine 재조회, EditButton, Set_FPOperationColor 가 편집 정보 읽음 |
| A07 | btnMeasure 클릭 | btnMeasure_Click | InitSpread → GetSpdTitle | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 시트 재구성 |
| A08 | cboBucketType 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn(838, 848, 855, 856) | 없음 | D_, W_, M_ 컬럼 표시 전환 |
| A09 | chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn(907, 911, 917, 918) | 없음 | M_ 컬럼(DAILY 는 W_ 포함) 표시 전환 |
| A10 | spdLine 값 변경 | SpdLine_Changed | 계산 메서드 관계 확인 필요 | 없음 | 확인 필요 |
| A11 | spdLine 더블클릭 | spdLine_CellDoubleClick | 본문 미추출 | 추출 0건 | 확인 필요 |
| A12 | spdMain 세로 스크롤 | SpdMain_TopChange | 본문 미추출 | 추출 0건 | 두 Grid 동기화 여부 확인 필요 |
| A13 | spdLine 세로 스크롤 | SpdLine_TopChange | 본문 미추출 | 추출 0건 | 확인 필요 |
| A14 | spdLine 선택 변경 | SpdLine_SelectionChanged | 본문 미추출 | 추출 0건 | 확인 필요 |
| A15 | btnItemId 클릭 | btnItemId_Click | 본문 미추출 | 추출 0건 | txtItemId 반영 여부 확인 필요 |
| A16 | cboDivision 변경 | CboDivision_SelectedIndexChanged | 본문 미추출 | 추출 0건 | 확인 필요 |
| A17 | cboOperationGroup 변경 | CboOperationGroup_SelectedIndexChanged | 본문 미추출. SetColumnModelVisible A 표시, P 숨김 연결 여부 확인 필요 | 추출 0건 | 확인 필요 |
| A18 | cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | 본문 미추출 | 추출 0건 | 확인 필요 |
| A19 | cboPlanType 변경 | CboPlanType_SelectedIndexChanged | 본문 미추출 | 추출 0건 | 확인 필요 |
| A20 | cboPlanSeq 변경, 최종 버전 세팅 | CboPlanSeq_SelectedIndexChanged, GetLastPlanVersion(진입점 미연결) | GetLastPlanVersion 이 콤보 3종 이벤트 해제 → 값 세팅 → 재연결 | SCP.SCP0011_GET_LAST_PLAN_VERSION | cboPlanDate, cboPlanType, cboPlanSeq |
| A21 | 진입점 미연결 | FindData_Model | Model 단건 조회, SetSpreadColumn(1250) | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL(1217) | spdMain. 사용 여부 확인 필요 |
| A22 | 진입점 미연결 | GetDivision | 본문 미추출 | SCM.SCM0001_GET_DIVISION(3256) | 반영 컨트롤 확인 필요 |
| A23 | 진입점 미연결 | SetChangedPeriod | code PERIOD_{p:value}, PERIOD2_{p:value} 조회 | biz:CommonData.CommonDataList(3271, 3275) | Rows[0] FROM_VALUE, TO_VALUE. 반영 컨트롤 확인 필요 |

## 6. 검증, 메시지

| 구분 | 내용 |
|---|---|
| 필수 표시 | Division*, Operation Group*, Plan-date*, Plan-type*, Seq*, Period* 6건 |
| 누락 검증 메시지 | 원문 미추출 |
| 저장 오류 | SaveData_Line:2857 dtErr.Rows[0] ERR_MESSAGE 읽음. 표시 방식 확인 필요 |
| Calculate 오류 | 처리 코드 미추출 |
| 편집 차단 | SCP0011_GET_PLAN_EDIT_INFO is_editable, confirm_yn, edit_start_date, date_chk 등 사용. 차단 메시지 미추출 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0011 행 13건. C/R/U/D 값 미추출 |
| R | FindButton 조회 |
| U | SaveButton 저장(SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE), btnCal Calculate(SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND). 버튼 권한 연결 미추출 |
| C, D | 화면 버튼 없음. SAVE SP 안에 SCP_ANL_PRODUCTION_PLAN MERGE, DELETE 있음 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| Grid | FarPoint FpSpread 2개, 헤더 3행 | Wijmo FlexGrid 2개, columnHeaders 3행 병합 |
| 날짜 컬럼 | InitSpreadDateColumn DB 루프 AddNumColumn, AddTextColumn | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 컬럼 동적 생성. B_ 컬럼 visible false |
| 표시 전환 | SetSpreadColumn Tag 접두어 D_, W_, M_ | FE 컬럼 visible 전환, API 호출 없음 |
| 주말 색 | ForeColor Blue, Red | 헤더 셀 class 지정 |
| `_isEE` 분기 | 코드 하드코딩 | division 메타 행 분리 또는 공용 판정 함수 선택 필요 |
| 임시테이블 | #TBLDYNAMICPIVOT_SCP0011_01, _02, _03, _NICKITEM, #ISUZU, #JV_ESS_LINE_MAP 등 | Oracle GTT 또는 WITH 절 |
| 동적 SQL | SP_EXECUTESQL, DYNAMIC 피벗 | EXECUTE IMMEDIATE 또는 SYS_REFCURSOR. 피벗 컬럼 1000개 한도 확인 필요 |
| 문자열 분리 | STRING_SPLIT, FN_SCM_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 분리 함수로 변환 |
| 이벤트 해제 | SpdLine_Changed, 콤보 3종 -= / += | 계산 중 플래그로 재진입 차단 |
| 병렬 조회 | FindData_Model_Parallel MODEL 2회 + TITLE_PARAL | 호출 차이 확인 뒤 API 수 결정 |
| 주석 호출 | 1218줄 1건 | 전환 대상 아님 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | 조회조건 컨트롤 좌표, 줄 배치 |
| 3 | btnMeasure, btnItemId Text, usrButton1 용도 |
| 4 | chkSum 초기값 |
| 5 | 메타 컬럼 순서(SORT_ORDER_NO), 컬럼 타입 |
| 6 | Model, Line 편집 가능 컬럼과 셀 범위 |
| 7 | `_isEE` 결정 조건 |
| 8 | 핸들러 11종 본문(A02, A10~A19) |
| 9 | 진입점 미연결 4개 메서드 호출자 |
| 10 | Model, Line 연결 키 |

=== FILE: unit_test.md ===
# SCP0011 Production Plan 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0011-001 | 초기화 | SCP0011 권한 계정 로그인 | 메뉴에서 화면 열기. cboBucketType 목록 확인 | 없음 | cboBucketType 항목 = SCM_ADM_LOOKUP_MASTER_DETAIL 조회 결과 | Form_Load, GetBucketType:979, DM.DM0003_GET_BUCKET_TYPE_CODE, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0011-002 | 초기화 | 화면 열림 | spdMain, spdLine 헤더 확인 | 없음 | 시트 Model, Line 생성. 헤더 3행. 날짜 컬럼이 SP 결과 COLUMN_LABEL_NAME 으로 생성됨 | Form_Load, CreateSpread:259, 262, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0009_GET_SHEET_CALENDAR_3SPAN, Model, Line |
| TC-SCP0011-003 | 초기화 | 화면 열림 | Load 핸들러 2개 실행 순서 기록 | 없음 | 실행 순서 기록함. 본문 동작 확인 필요 | SCP0011_ProductionPlan_Load (Designer:1174), Form_Load (.ctor:175) |
| TC-SCP0011-004 | 초기화 | 화면 열림 | chkSum 체크 상태 확인 | 없음 | 표시값 기록. Designer:502 true, DefineProperty:198 false 중 최종값 확인 필요 | chkSum, chkSum_CheckedChanged |
| TC-SCP0011-005 | 조회 | 필수 6항목 입력 | cboDivision, cboOperationGroup, cboPlanDate, cboPlanType, cboPlanSeq, dCalendar 입력 후 조회 | Division 81, Bucket WEEKLY | Model 시트 표시. MODEL 2회(1378, 1494), TITLE_PARAL 1회 호출 | FindButton, FindData_Model_Parallel, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL, SCP0011_GET_PRODUCTION_PLAN_MODEL, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, Model |
| TC-SCP0011-006 | 조회 | TC-005 조회 완료 | spdLine 확인 | TC-005 값 | Line 시트 표시. SetSpreadColumn(1676) 적용 | FindData_Line:1639, SCP.SCP0011_GET_PRODUCTION_PLAN_LINE, SCP0011_GET_PRODUCTION_PLAN_LINE, Line |
| TC-SCP0011-007 | 조회 | 화면 열림 | cboDivision 비운 채 조회 | Division 빈값 | 조회 차단 여부와 메시지 기록. 메시지 원문 확인 필요 | FindButton, cboDivision, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| TC-SCP0011-008 | 조회 | 데이터 없는 조건 준비 | txtModelId 에 없는 모델 입력 후 조회 | Model ZZZ_NONE | spdMain 0행. SetSpreadColumn(1538) 호출 없음. 오류 메시지 없음 | FindData_Model_Parallel:1538, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL, Model |
| TC-SCP0011-009 | 조회 | SP 오류 유발 조건 준비(DB 연결 끊김) | 조회 | TC-005 값 | 오류 메시지 표시, 화면 유지. 처리 코드 확인 필요 | FindButton, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL, SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| TC-SCP0011-010 | 그리드 | TC-005 조회 완료, `_isEE` true 조건 | spdMain 표시 컬럼 확인 | Division EE | 표시 9컬럼: DIVISION_ID, ORIGIN_DIVISION_ID, ELECTRODE_TYPE, OPERATION_GROUP_NAME, SCM_SITE_DESCRIPTION, MODEL_ID, NICK_NAME, ITEM_ID, MEASURE_NAME. 숨김 10컬럼 | Model, SetSheetHeaderColumn InitSpread:323, SCM_MST_SHEET_COLUMNS |
| TC-SCP0011-011 | 그리드 | TC-006 조회 완료, `_isEE` true 조건 | spdLine 표시 컬럼 확인 | Division EE | 표시 11컬럼: DIVISION_ID, ORIGIN_DIVISION_ID, ELECTRODE_TYPE, OPERATION_GROUP_NAME, OPERATION_ID, SCM_SITE_DESCRIPTION, LINE_ID, MODEL_ID, NICK_NAME, ITEM_ID, MEASURE_NAME. 숨김 8컬럼 | Line, SetSheetHeaderColumn InitSpread:399, SCM_MST_SHEET_COLUMNS |
| TC-SCP0011-012 | 그리드 | TC-005 조회 완료 | 날짜 컬럼 헤더와 글자색 확인 | 토, 일 포함 기간 | B_ 컬럼 숨김. SAT 파랑, SUN 빨강. 1행 LARGE_CLASS_LABEL_NAME, 2행 SMALL_CLASS_LABEL_NAME 병합, 묶음 "SUM" 헤더 | InitSpreadDateColumn 462, 466, 470, 477~506, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, Model, Line |
| TC-SCP0011-013 | division | `_isEE` true 조건 확인 필요 | 조회 후 spdMain, spdLine 컬럼 수 확인 | Division EE | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시. Model 9, Line 11 | InitSpread 354, 355, 419, 420, Model, Line |
| TC-SCP0011-014 | division | `_isEE` false 조건 확인 필요 | 조회 후 spdMain, spdLine 컬럼 수 확인 | Division 81 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김. Model 7, Line 9 | InitSpread 349, 350, 414, 415, Model, Line |
| TC-SCP0011-015 | division | 메타 비교 | Division 40, 82, EE_UC 로 각각 조회 | Division 40, 82, EE_UC | 메타 기본 표시 Model 9, Line 11 같음. Measure 행 MODEL 6, LINE 3 같음 | SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, Model, Line |
| TC-SCP0011-016 | 이벤트 | TC-005 조회 완료 | cboBucketType 을 DAILY 로 변경 | Bucket DAILY, Sum 체크 | D_ 표시. M_ 는 chkSum 값. W_ 최종 표시 기록(확인 필요) | cboBucketType_SelectedIndexChanged, SetSpreadColumn 933, 938 |
| TC-SCP0011-017 | 이벤트 | TC-005 조회 완료 | cboBucketType 을 WEEKLY 로 변경 | Bucket WEEKLY, Sum 체크 | D_ 숨김, W_ 표시, M_ 표시 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 945, 949, 954 |
| TC-SCP0011-018 | 이벤트 | TC-005 조회 완료 | cboBucketType 을 MONTHLY 로 변경 | Bucket MONTHLY | D_, W_ 숨김, M_ 표시 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 961, 965 |
| TC-SCP0011-019 | 이벤트 | spdMain 활성, chkAll 체크 | cboBucketType 변경 | Bucket WEEKLY, All 체크 | Model 시트에 표시 전환 적용. chkAll 해제 시 spdMain 적용 여부 기록 | cboBucketType_SelectedIndexChanged:838, chkAll, Model |
| TC-SCP0011-020 | 이벤트 | Bucket WEEKLY 조회 완료 | chkSum 해제 | Sum 해제 | M_ 컬럼 숨김. 활성 Grid 없으면 Model, Line 두 시트 적용 | chkSum_CheckedChanged 907, 911, 917, 918, SetSpreadColumn:954 |
| TC-SCP0011-021 | 이벤트 | TC-005 조회 완료 | spdMain 1행 더블클릭 | 1행 | spdLine 이 선택 행 기준으로 재조회됨. 편집 정보 1행 수신 | SpdMain_CellDoubleClick, FindData_Line, Get_IsEditInfo:1771, SCP.SCP0011_GET_PLAN_EDIT_INFO, SCP0011_GET_PLAN_EDIT_INFO, SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| TC-SCP0011-022 | 그리드 | TC-021 완료 | is_editable, confirm_yn 값에 따라 spdLine 날짜 셀 편집 시도 | is_editable Y/N 계획 각 1건 | 편집 가능, 불가 결과 기록. 셀 색상 규칙 확인 필요 | EditButton 676~696, Set_FPOperationColor 2912~2932, SCP.SCP0011_GET_PLAN_EDIT_INFO, Line |
| TC-SCP0011-023 | 이벤트 | TC-006 조회 완료 | spdLine 셀 더블클릭 | 1행 | 동작 기록. 본문 확인 필요 | spdLine_CellDoubleClick (InitEvent:572) |
| TC-SCP0011-024 | 이벤트 | 행 30건 이상 조회 | spdMain 세로 스크롤 | 스크롤 10행 | spdLine 스크롤 동기화 여부 기록 | SpdMain_TopChange (InitEvent:574) |
| TC-SCP0011-025 | 이벤트 | 행 30건 이상 조회 | spdLine 세로 스크롤 | 스크롤 10행 | spdMain 스크롤 동기화 여부 기록 | SpdLine_TopChange (InitEvent:575) |
| TC-SCP0011-026 | 이벤트 | TC-006 조회 완료 | spdLine 다른 행 선택 | 2행 | 동작 기록. 본문 확인 필요 | SpdLine_SelectionChanged (InitEvent:587) |
| TC-SCP0011-027 | 이벤트 | 편집 가능 계획 조회 | spdLine 날짜 셀 수량 수정 | 100 → 120 | SpdLine_Changed 1회 실행. SetFormationYield, SetFormationYield1, CalculateSum 실행 중 재진입 없음. 합계 반영값 확인 필요 | SpdLine_Changed (InitEvent:590), CalculateSum 2456 → 2568, Line |
| TC-SCP0011-028 | 이벤트 | TC-005 조회 완료 | btnMeasure 클릭, Measure 선택 | Measure 1건 해제 | 시트 재구성, 날짜 헤더 재조회 | btnMeasure_Click, InitSpread, GetSpdTitle:3311, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCM_MST_SHEET_MEASURE |
| TC-SCP0011-029 | 이벤트 | 화면 열림 | btnItemId 클릭 | Material 2건 | txtItemId 반영 여부 기록. 본문 확인 필요 | btnItemId_Click (InitEvent:580) |
| TC-SCP0011-030 | 이벤트 | 화면 열림 | cboDivision 변경 | 81 → EE | 연쇄 갱신 대상 기록. 본문 확인 필요 | CboDivision_SelectedIndexChanged (InitEvent:582) |
| TC-SCP0011-031 | 이벤트 | 화면 열림 | cboOperationGroup 변경 | A → P | 연쇄 갱신, 컬럼 표시 변화 기록. SetColumnModelVisible 연결 확인 필요 | CboOperationGroup_SelectedIndexChanged (InitEvent:583), SetColumnModelVisible 3053, 3056 |
| TC-SCP0011-032 | 이벤트 | 화면 열림 | cboPlanDate 변경 | 다른 Plan-date | 연쇄 갱신 대상 기록 | CboPlanDate_SelectedIndexChanged (InitEvent:584) |
| TC-SCP0011-033 | 이벤트 | 화면 열림 | cboPlanType 변경 | 다른 Plan-type | 연쇄 갱신 대상 기록 | CboPlanType_SelectedIndexChanged (InitEvent:585) |
| TC-SCP0011-034 | 이벤트 | 화면 열림 | cboPlanSeq 변경 | 다른 Seq | 연쇄 갱신 대상 기록 | CboPlanSeq_SelectedIndexChanged (InitEvent:586) |
| TC-SCP0011-035 | 초기화 | GetLastPlanVersion 호출자 확인 필요 | 최종 버전 세팅 실행 | 없음 | cboPlanDate, cboPlanType, cboPlanSeq 에 PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 세팅. 세팅 중 콤보 3종 핸들러 미실행 | GetLastPlanVersion:1134, 1124~1167, SCP.SCP0011_GET_LAST_PLAN_VERSION, SCP0011_GET_LAST_PLAN_VERSION |
| TC-SCP0011-036 | 저장 | TC-027 수정 완료 | 저장 버튼 클릭 | 수정 1셀 | 저장 성공. SCP_ANL_PRODUCTION_PLAN 반영, SCP_ANL_PRODUCTION_PLAN_H, SCM_SYS_LOG_BATCH 1건 이상 추가. 조회 재실행 | SaveButton, SaveData_Line:2806, SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE, SCP0011_SAVE_PRODUCTION_PLAN_LINE, Line |
| TC-SCP0011-037 | 저장 | 저장 오류 조건 준비 | 저장 버튼 클릭 | 편집 불가 기간 셀 수정 | dtErr.Rows[0] ERR_MESSAGE 표시. 재조회 여부 기록 | SaveData_Line:2857, SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE |
| TC-SCP0011-038 | 저장 | 수정 없음 | 저장 버튼 클릭 | 없음 | 처리 결과 기록. 확인 필요 | SaveButton, SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE |
| TC-SCP0011-039 | 저장 | TC-005 조회 완료 | btnCal 클릭 | 조회 조건 그대로 | 재계산 실행, SCM_SYS_LOG_BATCH 기록, 조회 재실행 | btnCal_Click, SaveChage_CalData:3372, SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND, PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND |
| TC-SCP0011-040 | 저장 | SP 오류 조건 준비 | btnCal 클릭 | 조회 조건 그대로 | 오류 메시지 표시 여부 기록. 처리 코드 확인 필요 | btnCal_Click, SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND |
| TC-SCP0011-041 | 조회 | FindData_Model 호출자 확인 필요 | 단건 Model 조회 실행 | TC-005 값 | Model 시트 표시. 행 1건 이상이면 SetSpreadColumn(1250) | FindData_Model:1217, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL, Model |
| TC-SCP0011-042 | 초기화 | GetDivision 호출자 확인 필요 | Division 목록 조회 실행 | 없음 | SCM_MST_DIVISION 행 반환. 반영 컨트롤 기록 | GetDivision:3256, SCM.SCM0001_GET_DIVISION, SCM0001_GET_DIVISION |
| TC-SCP0011-043 | 초기화 | SetChangedPeriod 호출자 확인 필요 | 기간 기본값 조회 실행 | code PERIOD_, PERIOD2_ 값 확인 필요 | Rows[0] FROM_VALUE, TO_VALUE 반환. dCalendar 반영 여부 기록 | SetChangedPeriod:3271, 3275, biz:CommonData.CommonDataList |
| TC-SCP0011-044 | 권한 | TB_FX_GroupMenuAuth 13행 중 저장 권한 없는 그룹 계정 | 화면 열고 저장 버튼, btnCal 상태 확인 | 없음 | 버튼 활성 상태 기록. C/R/U/D 값 확인 필요 | TB_FX_GroupMenuAuth, SaveButton, btnCal_Click |
