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
