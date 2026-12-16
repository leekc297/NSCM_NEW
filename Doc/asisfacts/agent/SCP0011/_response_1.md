=== FILE: analysis.md ===
# SCP0011 Production Plan AS-IS 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCP0011 |
| 화면명 | Production Plan (Designer.cs:1173 Form Text) |
| 도메인 | SCP |
| 클래스 | SCP0011_ProductionPlan |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.csproj |
| Grid 구성 방식 | `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)` |
| 엔드포인트 | 키 11종, 활성 호출 지점 14곳, 주석 처리 1곳 |
| 시트 | Model(spdMain), Line(spdLine) |
| 이벤트 핸들러 | 18종 |
| 컨트롤 | 50개 |

### 파일 구성
| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs | 3527 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs | 1272 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\Properties\AssemblyInfo.cs | 34 |
| shared | 추출 0건 | |
| legacy | 추출 0건 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 |
|---|---|---:|---|
| FindButton | FindButton → FindData_Model_Parallel | 1378 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| FindButton | FindButton → FindData_Model_Parallel | 1425 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL |
| FindButton | FindButton → FindData_Model_Parallel | 1494 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| FindButton | FindButton → FindData_Model_Parallel → FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| FindButton | FindButton → FindData_Model_Parallel → FindData_Line → InitSpread → GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| SaveButton | SaveButton → SaveData_Line | 2806 | SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE |
| SaveButton | SaveButton → SaveData_Line → FindData_Model_Parallel | 1378 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| SaveButton | SaveButton → SaveData_Line → FindData_Model_Parallel | 1425 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL |
| SaveButton | SaveButton → SaveData_Line → FindData_Model_Parallel | 1494 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| SaveButton | SaveButton → SaveData_Line → FindData_Model_Parallel → FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| SaveButton | SaveButton → SaveData_Line → FindData_Model_Parallel → FindData_Line → InitSpread → GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| btnCal.Click | btnCal_Click → SaveChage_CalData | 3372 | SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND |
| btnCal.Click | btnCal_Click → SaveChage_CalData → FindData_Model_Parallel | 1378 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| btnCal.Click | btnCal_Click → SaveChage_CalData → FindData_Model_Parallel | 1425 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL |
| btnCal.Click | btnCal_Click → SaveChage_CalData → FindData_Model_Parallel | 1494 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| btnCal.Click | btnCal_Click → SaveChage_CalData → FindData_Model_Parallel → FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| btnCal.Click | btnCal_Click → SaveChage_CalData → FindData_Model_Parallel → FindData_Line → InitSpread → GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| btnMeasure.Click | btnMeasure_Click → InitSpread → GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| this.Load | Form_Load → InitControls → GetBucketType | 979 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| this.Load | Form_Load → CreateSpread → InitSpread → GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick → FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick → FindData_Line → InitSpread → GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick → Get_IsEditInfo | 1771 | SCP.SCP0011_GET_PLAN_EDIT_INFO |
| 진입점 미연결 | GetLastPlanVersion | 1134 | SCP.SCP0011_GET_LAST_PLAN_VERSION |
| 진입점 미연결 | FindData_Model | 1217 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| 진입점 미연결 | GetDivision | 3256 | SCM.SCM0001_GET_DIVISION |
| 진입점 미연결 | SetChangedPeriod | 3271 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] |
| 진입점 미연결 | SetChangedPeriod | 3275 | biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] |

- 저장(SaveButton)과 Calculate(btnCal) 뒤에 FindData_Model_Parallel 재조회가 이어짐
- 진입점 미연결 4개 메서드는 정적 파서가 호출자를 찾지 못한 건임. 화면에서 쓰지 않는 메서드인지는 확인 필요
- 주석 처리됨: 1218줄 `SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3` (FoxQuery 미등록, 현행 기능 아님)

## 3. 엔드포인트 전체 표
| 엔드포인트 | 상태 | 호출 수 | 호출 메서드:줄 | SP | 참조 테이블 (임시테이블 제외) |
|---|---|---:|---|---|---|
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | GetBucketType:979 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP.SCP0011_GET_LAST_PLAN_VERSION | MATCH | 1 | GetLastPlanVersion:1134 | SCP0011_GET_LAST_PLAN_VERSION | SCP_PLAN_VERSION_V, 함수 FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT |
| SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | 3 | FindData_Model:1217, FindData_Model_Parallel:1378, FindData_Model_Parallel:1494 | SCP0011_GET_PRODUCTION_PLAN_MODEL | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCP_MST_FINAL_ITEM_V, SCM_MST_SHEET_MEASURE |
| SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | MATCH | 1 | FindData_Model_Parallel:1425 | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCP_MST_FINAL_ITEM_V, SCM_MST_SHEET_MEASURE |
| SCP.SCP0011_GET_PRODUCTION_PLAN_LINE | MATCH | 1 | FindData_Line:1639 | SCP0011_GET_PRODUCTION_PLAN_LINE | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_PRODUCTION_PLAN, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_DIVISION, HIST_SCP_ANL_PRODUCTION_PLAN |
| SCP.SCP0011_GET_PLAN_EDIT_INFO | MATCH | 1 | Get_IsEditInfo:1771 | SCP0011_GET_PLAN_EDIT_INFO | SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_MST_MODELING, SCM_SYS_CALENDAR_M, SCM_MST_SITE |
| SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE | MATCH | 1 | SaveData_Line:2806 | SCP0011_SAVE_PRODUCTION_PLAN_LINE | 조회 SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE / 변경 SCP_ANL_PRODUCTION_PLAN(MERGE, DELETE), SCP_ANL_PRODUCTION_PLAN_H, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCM_SYS_LOG_BATCH |
| SCM.SCM0001_GET_DIVISION | MATCH | 1 | GetDivision:3256 | SCM0001_GET_DIVISION | SCM_MST_DIVISION |
| biz:CommonData.CommonDataList | BIZ_MATCH | 2 | SetChangedPeriod:3271 (code=PERIOD_{p:value}), SetChangedPeriod:3275 (code=PERIOD2_{p:value}) | 없음 (Biz 호출) | 확인 필요 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | GetSpdTitle:3311 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |
| SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | MATCH | 1 | SaveChage_CalData:3372 | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | SCP_ANL_PRODUCTION_PLAN, SCM_SYS_LOG_BATCH, UPDATE 별칭 X (대상 테이블 확인 필요) |

### 결과 컬럼 사용 (`row["COL"]`)
| 메서드:줄 | 대상 | 컬럼 |
|---|---|---|
| GetLastPlanVersion:1145~1147 | dsBinding.Tables[0].Rows[0] | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ |
| EditButton:676~686, Set_FPOperationColor:2912~2922 | dtIsEditInfo.Rows[0] | osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq |
| EditButton:696, Set_FPOperationColor:2932 | dtPlanType 마지막 행 | CODE |
| SaveData_Line:2857 | dtErr.Rows[0] | ERR_MESSAGE |
| SetChangedPeriod:3282~3283 | dt.Rows[0] | FROM_VALUE, TO_VALUE |
| SetFormationYield1:2317, SetFormationYield:2371, CalculateSum:2474, CalculateSum:2609 | dr | measure |

## 4. 이벤트 배선
| 핸들러 | 대상 | 이벤트 | 등록 위치 | 연결 엔드포인트 |
|---|---|---|---|---|
| btnCal_Click | this.btnCal | Click | Designer InitializeComponent:317 | SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND 뒤 재조회 |
| SCP0011_ProductionPlan_Load | this | Load | Designer InitializeComponent:1174 | 추출 0건 |
| Form_Load | this | Load | .ctor:175 | DM.DM0003_GET_BUCKET_TYPE_CODE, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| SpdLine_Changed | dsdmLine | Changed | InitEvent:590 | 추출 0건 |
| SpdMain_CellDoubleClick | this.spdMain | CellDoubleClick | InitEvent:571 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE, SCP.SCP0011_GET_PLAN_EDIT_INFO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| spdLine_CellDoubleClick | this.spdLine | CellDoubleClick | InitEvent:572 | 추출 0건 |
| SpdMain_TopChange | this.spdMain | TopChange | InitEvent:574 | 추출 0건 |
| SpdLine_TopChange | this.spdLine | TopChange | InitEvent:575 | 추출 0건 |
| btnMeasure_Click | this.btnMeasure | Click | InitEvent:577 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| cboBucketType_SelectedIndexChanged | this.cboBucketType | SelectedIndexChanged | InitEvent:578 | 없음, SetSpreadColumn 호출(838, 848, 855, 856) |
| chkSum_CheckedChanged | this.chkSum | CheckedChanged | InitEvent:579 | 없음, SetSpreadColumn 호출(907, 911, 917, 918) |
| btnItemId_Click | this.btnItemId | Click | InitEvent:580 | 추출 0건 |
| CboDivision_SelectedIndexChanged | cboDivision | SelectedIndexChanged | InitEvent:582 | 추출 0건 |
| CboOperationGroup_SelectedIndexChanged | cboOperationGroup | SelectedIndexChanged | InitEvent:583 | 추출 0건 |
| CboPlanDate_SelectedIndexChanged | cboPlanDate | SelectedIndexChanged | InitEvent:584 | 추출 0건 |
| CboPlanType_SelectedIndexChanged | cboPlanType | SelectedIndexChanged | InitEvent:585 | 추출 0건 |
| CboPlanSeq_SelectedIndexChanged | cboPlanSeq | SelectedIndexChanged | InitEvent:586 | 추출 0건 |
| SpdLine_SelectionChanged | spdLine | SelectionChanged | InitEvent:587 | 추출 0건 |

### 핸들러 해제·재등록 (`-=` → `+=`)
| 핸들러 | 해제 → 재등록 위치 |
|---|---|
| SpdLine_Changed | SetDataTableDateColumn 513 → 525, SetDataTableQtyData 531 → 564, SetFormationYield1 2308 → 2327, SetFormationYield 2339 → 2443, CalculateSum 2456 → 2568, CalculateSum 2576 → 2693 |
| CboPlanDate_SelectedIndexChanged, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged | GetLastPlanVersion 1124~1126 → 1165~1167 |

- Line 값 변경 중 코드가 값을 채우는 구간에서 SpdLine_Changed 를 끊었다가 다시 연결함
- GetLastPlanVersion 은 최종 버전 값을 콤보 3개에 넣는 동안 SelectedIndexChanged 를 끊음

## 5. Grid 구성
구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 시트 | 컨트롤 | 생성 | 메타 컬럼 | 날짜 컬럼 | 코드 표시 변경 |
|---|---|---|---|---|---|
| Model | spdMain (splitContainer1.Panel1) | AddSheet CreateSpread:259, 인자 `3 ¦ 1 ¦ 35` | SetSheetHeaderColumn InitSpread:323, 헤더 3행 | InitSpreadDateColumn InitSpread:340 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE (349, 350, 354, 355) |
| Line | spdLine (splitContainer1.Panel2) | AddSheet CreateSpread:262, 인자 `3 ¦ 1 ¦ 35` | SetSheetHeaderColumn InitSpread:399, 헤더 3행 | InitSpreadDateColumn InitSpread:404 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE (414, 415, 419, 420) |

### 메타 부분 (SCM_MST_SHEET_COLUMNS 38행)
- Line 19행: 기본 표시 11, 숨김 8
- Model 19행: 기본 표시 9, 숨김 10
- SetSheetHeaderColumn 이 읽는 메타 컬럼: ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG
- Measure 행 메타 SCM_MST_SHEET_MEASURE: LINE 3행, MODEL 6행 유효 (테이블 행 13건)

### DB 루프 부분 (InitSpreadDateColumn)
- GetSpdTitle:3311 이 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과(COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME)를 돌며 날짜 컬럼 생성
- COLUMN_NAME 에 "B_" 가 1번째 글자 뒤에 있으면 AddTextColumn(폭 0, 숨김, 462줄)
- 그 외 AddNumColumn(폭 70, 표시, 466줄)
- DAY_CODE SAT 는 파랑, SUN 은 빨강 글자색 (470줄)
- 헤더 1행 LARGE_CLASS_LABEL_NAME 병합, 2행 SMALL_CLASS_LABEL_NAME 병합, 묶음마다 "SUM" 헤더 (477~506줄)

### 코드 표시 변경
| 메서드:줄 | 조건 | 결과 |
|---|---|---|
| SetSpreadColumn:933 | Bucket DAILY, 태그 D_ 또는 W_ 시작 | 표시 |
| SetSpreadColumn:938 | Bucket DAILY, 태그 M_ 또는 W_ 시작 | chkSum.Checked 값 |
| SetSpreadColumn:945 | Bucket WEEKLY, 태그 D_ 시작 | 숨김 |
| SetSpreadColumn:949 | Bucket WEEKLY, 태그 W_ 시작 | 표시 |
| SetSpreadColumn:954 | Bucket WEEKLY, 태그 M_ 시작 | chkSum.Checked 값 |
| SetSpreadColumn:961 | Bucket MONTHLY, 태그 D_ 또는 W_ 시작 | 숨김 |
| SetSpreadColumn:965 | Bucket MONTHLY, 태그 M_ 시작 | 표시 |
| SetColumnModelVisible:3053 | pOperationGroup "A" | 표시 (대상 컬럼 확인 필요) |
| SetColumnModelVisible:3056 | pOperationGroup "P" | 숨김 (대상 컬럼 확인 필요) |

### division별 차이
- 메타 규칙은 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 동일함 (Line 11/0, Model 9/0)
- 코드 분기 `_isEE` 가 false 이면 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김, true 이면 표시. Line, Model 두 시트 같음
- grid_effective 기준 Line 11 (?2), Model 9 (?2). `_isEE` false 이면 Line 9, Model 7 컬럼임
- `_isEE` 값을 정하는 조건 미추출

## 6. 확인 필요
| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetLastPlanVersion, FindData_Model, GetDivision, SetChangedPeriod 호출자 | 파서가 진입점 미연결로 분류함. GetLastPlanVersion 은 콤보 이벤트 해제 코드(1124~1167)를 가지고 있어 화면에서 쓰는 메서드인지 확인 필요 |
| 2 | `_isEE` 결정 조건 | InitSpread 349~420 분기 변수, 설정 위치 미추출 |
| 3 | SetColumnModelVisible 대상 컬럼, 호출자 | 3053, 3056 줄 대상 미추출 |
| 4 | Load 핸들러 2개 순서, SCP0011_ProductionPlan_Load 본문 | Designer:1174, .ctor:175 |
| 5 | chkSum 초기값 | Designer:502 Checked=true, DefineProperty:198 Checked=false |
| 6 | DAILY 버킷 W_ 컬럼 최종 표시 | 933줄 표시 뒤 938줄 chkSum.Checked 재설정, if/else 구조 확인 필요 |
| 7 | FindData_Model_Parallel 병렬 실행 여부, 1378줄과 1494줄 MODEL 호출 차이 | 같은 SP 2회 호출 |
| 8 | TopChange 2종, SpdLine_SelectionChanged, spdLine_CellDoubleClick, btnItemId_Click, 콤보 5종 핸들러 본문 | 엔드포인트 추출 0건 |
| 9 | SpdLine_Changed 와 SetFormationYield, SetFormationYield1, CalculateSum 호출 관계 | 해제·재등록만 추출 |
| 10 | SCM_MST_SHEET_MEASURE 13행 중 유효 9행 외 4행 | 메타 파일 행 수와 규칙 전개 수 차이 |
| 11 | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND 의 UPDATE 별칭 X 대상 | SP 객체 목록 |
| 12 | SetChangedPeriod 의 `{p:value}` 값 | 호출 파라미터 런타임 결정 |
| 13 | 그리드 판단불가 112건 | 런타임:호출파라미터 56, 정적평가 미지원식 56 |
| 14 | SP 실행 결과와 매칭되는 시트 없음 | grid 단계 미실행 또는 시트명 불일치 |
| 15 | usrButton1 배치 위치 | parent 없음, Size 75x23 |
| 16 | btnMeasure, btnItemId 버튼 Text | props 추출 0건 |

- 파서 기준 확인 필요는 0건임. 위 16건은 Fact Pack 대조 중 나온 항목임

=== FILE: source_links.md ===
# SCP0011 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L979) | GetBucketType | 979 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1134) | GetLastPlanVersion | 1134 | SCP.SCP0011_GET_LAST_PLAN_VERSION (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1217) | FindData_Model | 1217 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1218) | FindData_Model | 1218 | 주석 처리됨: SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1378) | FindData_Model_Parallel | 1378 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1425) | FindData_Model_Parallel | 1425 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1494) | FindData_Model_Parallel | 1494 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1639) | FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1771) | Get_IsEditInfo | 1771 | SCP.SCP0011_GET_PLAN_EDIT_INFO |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2806) | SaveData_Line | 2806 | SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3256) | GetDivision | 3256 | SCM.SCM0001_GET_DIVISION (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3271) | SetChangedPeriod | 3271 | biz:CommonData.CommonDataList code=PERIOD_{p:value} (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3275) | SetChangedPeriod | 3275 | biz:CommonData.CommonDataList code=PERIOD2_{p:value} (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3311) | GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3372) | SaveChage_CalData | 3372 | SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND |

## 2. 이벤트 등록
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0011_ProductionPlan.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.Designer.cs#L317) | InitializeComponent | 317 | btnCal.Click += btnCal_Click |
| [SCP0011_ProductionPlan.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.Designer.cs#L1174) | InitializeComponent | 1174 | Load += SCP0011_ProductionPlan_Load |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L175) | .ctor | 175 | Load += Form_Load |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L571) | InitEvent | 571 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L572) | InitEvent | 572 | spdLine.CellDoubleClick += spdLine_CellDoubleClick |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L574) | InitEvent | 574 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L575) | InitEvent | 575 | spdLine.TopChange += SpdLine_TopChange |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L577) | InitEvent | 577 | btnMeasure.Click += btnMeasure_Click |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L578) | InitEvent | 578 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L579) | InitEvent | 579 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L580) | InitEvent | 580 | btnItemId.Click += btnItemId_Click |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L582) | InitEvent | 582 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L583) | InitEvent | 583 | cboOperationGroup.SelectedIndexChanged += CboOperationGroup_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L584) | InitEvent | 584 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L585) | InitEvent | 585 | cboPlanType.SelectedIndexChanged += CboPlanType_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L586) | InitEvent | 586 | cboPlanSeq.SelectedIndexChanged += CboPlanSeq_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L587) | InitEvent | 587 | spdLine.SelectionChanged += SpdLine_SelectionChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L590) | InitEvent | 590 | dsdmLine.Changed += SpdLine_Changed |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1124) | GetLastPlanVersion | 1124~1126 | cboPlanDate, cboPlanType, cboPlanSeq SelectedIndexChanged 해제 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1165) | GetLastPlanVersion | 1165~1167 | 같은 3종 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L513) | SetDataTableDateColumn | 513, 525 | SpdLine_Changed 해제, 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L531) | SetDataTableQtyData | 531, 564 | SpdLine_Changed 해제, 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2308) | SetFormationYield1 | 2308, 2327 | SpdLine_Changed 해제, 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2339) | SetFormationYield | 2339, 2443 | SpdLine_Changed 해제, 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2456) | CalculateSum | 2456, 2568, 2576, 2693 | SpdLine_Changed 해제, 재등록 2회 |

## 3. Grid 정의
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L198) | DefineProperty | 198~199 | chkSum.Checked=false, SetSpreadColumn(siMain) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L259) | CreateSpread | 259~266 | AddSheet Model, Line, GetSheetInfo, ChangeSheet |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L323) | InitSpread | 323, 340, 342 | Model 메타 헤더, 날짜 컬럼, 표시 설정 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L349) | InitSpread | 349~355 | Model ORIGIN_DIVISION_ID, ELECTRODE_TYPE `_isEE` 분기 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L399) | InitSpread | 399, 404, 406 | Line 메타 헤더, 날짜 컬럼, 표시 설정 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L414) | InitSpread | 414~420 | Line ORIGIN_DIVISION_ID, ELECTRODE_TYPE `_isEE` 분기 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L462) | InitSpreadDateColumn | 462~506 | 날짜 컬럼 DB 루프, 주말 글자색, 헤더 병합 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L647) | EditButton | 647, 676~696 | Line 시트 정보, 편집 정보 컬럼 읽기 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L838) | cboBucketType_SelectedIndexChanged | 838~856 | SetSpreadColumn 호출 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L907) | chkSum_CheckedChanged | 907~918 | SetSpreadColumn 호출 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L933) | SetSpreadColumn | 933~965 | DAILY, WEEKLY, MONTHLY 컬럼 표시 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1250) | FindData_Model | 1250 | SetSpreadColumn(siMain) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1538) | FindData_Model_Parallel | 1538 | SetSpreadColumn(siMain) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1676) | FindData_Line | 1676 | SetSpreadColumn(siLine) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2897) | Set_FPOperationColor | 2897, 2912~2932 | Line 시트 정보, 편집 정보 컬럼 읽기 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3053) | SetColumnModelVisible | 3053, 3056 | Operation Group A 표시, P 숨김 |
| [SCP0011_ProductionPlan.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.Designer.cs#L1103) | InitializeComponent | 1103~1106 | 헤더 기본 스타일 ColumnHeaderDefaultEnhanced |

## 4. 결과 컬럼 읽기
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1145) | GetLastPlanVersion | 1145~1147 | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2317) | SetFormationYield1 | 2317 | measure |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2371) | SetFormationYield | 2371 | measure |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2474) | CalculateSum | 2474, 2609 | measure |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2857) | SaveData_Line | 2857 | ERR_MESSAGE |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3282) | SetChangedPeriod | 3282~3283 | FROM_VALUE, TO_VALUE |

=== FILE: web_components.md ===
# SCP0011 화면 구성 (React, Wijmo 매핑)

## 1. 컨트롤 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 117x20 | Wijmo ComboBox (필수) |
| cboOperationGroup | UsrCombo | Operation Group* | 58x20 | Wijmo ComboBox (필수) |
| cboPlanDate | UsrCombo | Plan-date* | 105x20 | Wijmo ComboBox (필수) |
| cboPlanType | UsrCombo | Plan-type* | 96x20 | Wijmo ComboBox (필수) |
| cboPlanSeq | UsrCombo | Seq* | 203x20 | Wijmo ComboBox (필수) |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 기간 선택 InputDate 2개 (필수) |
| clbPlantSite | UsrCheckedList | Plant Site | 111x21 | Wijmo MultiSelect |
| cboElectrode | UsrCheckedList | Electrode | 179x21 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | Material | 100x21 | 여러 줄 입력 |
| btnItemId | UsrButton | Text 미추출 | 39x25 | Material 입력 버튼 |
| txtModelId | TextBox | Model | 199x20 | 입력 |
| txtNickName | TextBox | Nick Name | 143x25 | 입력 |
| cboBucketType | UsrCombo | Bucket | 149x20 | Wijmo ComboBox |
| chkSum | UsrCheckBox | Sum | 68x25 | CheckBox |
| chkAll | UsrCheckBox | All (컨트롤 Text "ALL") | 47x25 | CheckBox |
| btnMeasure | UsrButton | Text 미추출 | 39x25 | Measure 선택 버튼 |
| btnCal | UsrButton | Calculate | 30x21 | 버튼 |
| usrButton1 | UsrButton | 없음 | 75x23 | 배치 없음, 확인 필요 |
| spdMain | FpSpread | 시트 Model | 1192x331 | Wijmo FlexGrid |
| spdLine | FpSpread | 시트 Line | 1192x217 | Wijmo FlexGrid (편집) |

- 라벨 끝 `*` 6건은 AS-IS 필수 표시임
- LayoutControlItem 17건, EmptySpaceItem 7건은 배치용이라 매핑에서 뺌

## 2. 화면 배치
| 영역 | 컨트롤 | 근거 | 크기 |
|---|---|---|---|
| 조회조건 | usrConditionPanel1 (HidePanel) | Dock Top | 1192x97 |
| 본문 | splitContainer1 | Dock Fill, Orientation Horizontal | 1192x552 |
| 본문 상단 | spdMain, 시트 Model (Panel1) | SplitterDistance 331 | 높이 331 |
| 본문 하단 | spdLine, 시트 Line (Panel2) | 552 - 331 - 분할선 4 | 높이 217 |

- 상/하 분할, 비율 상 60 : 하 40 (331 : 217)
- 좌/우 분할 없음

## 3. 시트별 Grid 컬럼

### 3-1. Model (spdMain)
| 컬럼 | 라벨 | 메타 | 코드 변경 | division별 표시 |
|---|---|---|---|---|
| DIVISION_ID | Div | 기본 | 없음 | 14개 표시 |
| DIVISION_NAME | Div | 숨김 | 없음 | 숨김 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 | InitSpread 349 숨김, 354 표시 | `_isEE` true 표시, false 숨김 |
| ELECTRODE_TYPE | Electrode Type | 기본 | InitSpread 350 숨김, 355 표시 | `_isEE` true 표시, false 숨김 |
| OPERATION_GROUP | Operation Group | 숨김 | 없음 | 숨김 |
| OPERATION_GROUP_NAME | Operation Group | 기본 | 없음 | 14개 표시 |
| OPERATION_ID | OPERATION_ID | 숨김 | 없음 | 숨김 |
| SCM_SITE_ID | Plant Site Id | 숨김 | 없음 | 숨김 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 | 없음 | 14개 표시 |
| MODEL_ID | Model | 기본 | 없음 | 14개 표시 |
| NICK_NAME | Nick Name | 기본 | 없음 | 14개 표시 |
| ITEM_ID | Material | 기본 | 없음 | 14개 표시 |
| MEASURE_NAME | Measure | 기본 | 없음 | 14개 표시 |
| KEY_IDX | KEY_IDX | 숨김 | 없음 | 숨김 |
| FROM_YYYYMMDD | FROM_YYYYMMDD | 숨김 | 없음 | 숨김 |
| TO_YYYYMMDD | TO_YYYYMMDD | 숨김 | 없음 | 숨김 |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 숨김 | 없음 | 숨김 |
| PLAN_TYPE | PLAN_TYPE | 숨김 | 없음 | 숨김 |
| PLAN_SEQ | PLAN_SEQ | 숨김 | 없음 | 숨김 |
| 날짜 컬럼 D_, W_, M_ | COLUMN_LABEL_NAME | 없음 | InitSpreadDateColumn DB 루프 | Bucket, Sum 조건 |

- 메타 순서는 SORT_ORDER_NO 기준이며 위 표는 grid_effective 행 순서와 다름. 표시 순서 확인 필요
- 표시 컬럼 수: `_isEE` true 9, false 7

### 3-2. Line (spdLine)
| 컬럼 | 라벨 | 메타 | 코드 변경 | division별 표시 |
|---|---|---|---|---|
| DIVISION_ID | Div | 기본 | 없음 | 14개 표시 |
| DIVISION_NAME | Div | 숨김 | 없음 | 숨김 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 | InitSpread 414 숨김, 419 표시 | `_isEE` true 표시, false 숨김 |
| ELECTRODE_TYPE | Electrode Type | 기본 | InitSpread 415 숨김, 420 표시 | `_isEE` true 표시, false 숨김 |
| OPERATION_GROUP | Operation Group | 숨김 | 없음 | 숨김 |
| OPERATION_GROUP_NAME | Operation Group | 기본 | 없음 | 14개 표시 |
| OPERATION_ID | Operation | 기본 | 없음 | 14개 표시 |
| SCM_SITE_ID | Plant Site Id | 숨김 | 없음 | 숨김 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 | 없음 | 14개 표시 |
| LINE_ID | Line | 기본 | 없음 | 14개 표시 |
| LINE_NAME | Line | 숨김 | 없음 | 숨김 |
| MODEL_ID | Model | 기본 | 없음 | 14개 표시 |
| NICK_NAME | Nick Name | 기본 | 없음 | 14개 표시 |
| ITEM_ID | Material | 기본 | 없음 | 14개 표시 |
| MEASURE | Measure | 숨김 | 없음 | 숨김 |
| MEASURE_NAME | Measure | 기본 | 없음 | 14개 표시 |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 숨김 | 없음 | 숨김 |
| PLAN_TYPE | PLAN_TYPE | 숨김 | 없음 | 숨김 |
| PLAN_SEQ | PLAN_SEQ | 숨김 | 없음 | 숨김 |
| 날짜 컬럼 D_, W_, M_ | COLUMN_LABEL_NAME | 없음 | InitSpreadDateColumn DB 루프 | Bucket, Sum 조건 |

- 표시 컬럼 수: `_isEE` true 11, false 9
- Line 값 셀 편집 가능 여부는 SCP0011_GET_PLAN_EDIT_INFO 결과(is_editable, edit_start_date, confirm_yn 등)를 EditButton, Set_FPOperationColor 가 읽어 정함. 셀 단위 규칙 본문 미추출

### 3-3. 날짜 컬럼 (두 시트 공통)
| 항목 | 값 |
|---|---|
| 원천 | SCP0009_GET_SHEET_CALENDAR_3SPAN (GetSpdTitle:3311) |
| 헤더 | 3행. 1행 LARGE_CLASS_LABEL_NAME 병합, 2행 SMALL_CLASS_LABEL_NAME 병합, 3행 COLUMN_LABEL_NAME. 묶음 첫 칸 "SUM" |
| 숫자 컬럼 | AddNumColumn 폭 70 |
| "B_" 포함 컬럼 | AddTextColumn 폭 0 숨김 |
| 주말 | SAT 파랑, SUN 빨강 글자 |
| DAILY | D_ 표시, M_ chkSum 값, W_ 확인 필요 |
| WEEKLY | D_ 숨김, W_ 표시, M_ chkSum 값 |
| MONTHLY | D_, W_ 숨김, M_ 표시 |

### 3-4. Measure 행
- SCM_MST_SHEET_MEASURE 유효 행 MODEL 6건, LINE 3건 (14개 division 동일)
- btnMeasure 로 Measure 선택 뒤 InitSpread 재실행. 선택 화면 본문 미추출

## 4. 시트 연결 규칙
| 동작 | 연결 |
|---|---|
| 조회 | Model 조회(FindData_Model_Parallel) 뒤 Line 조회(FindData_Line) 이어 실행 |
| Model 더블클릭 | SpdMain_CellDoubleClick → FindData_Line, Get_IsEditInfo. 선택 행 조건으로 Line 재조회와 편집 정보 조회 |
| Line 편집 | dsdmLine.Changed → SpdLine_Changed. 코드 계산(SetFormationYield, SetFormationYield1, CalculateSum) 중에는 해제 |
| 세로 스크롤 | SpdMain_TopChange, SpdLine_TopChange 등록. 두 Grid 동기화 여부 확인 필요 |
| Line 선택 | SpdLine_SelectionChanged 본문 미추출 |
| 연결 키 | Model 결과의 KEY_IDX, FROM_YYYYMMDD, TO_YYYYMMDD, PLAN_* 숨김 컬럼을 Line 조회 인자로 쓰는지 확인 필요 |

=== FILE: oracle_migration.md ===
# SCP0011 Oracle 전환 점검

## 1. 호출 SP 인벤토리
| SP | 엔드포인트 | 호출 메서드 | 참조 객체 수 | 참조 테이블, 뷰 | EXEC 체인 | MSSQL 요소 |
|---|---|---|---:|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | DM.DM0003_GET_BUCKET_TYPE_CODE | GetBucketType | 2 | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 추출 0건 |
| SCP0011_GET_LAST_PLAN_VERSION | SCP.SCP0011_GET_LAST_PLAN_VERSION | GetLastPlanVersion | 4 | SCP_PLAN_VERSION_V | 없음 | 함수 FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT |
| SCP0011_GET_PRODUCTION_PLAN_MODEL | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | FindData_Model, FindData_Model_Parallel | 17 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCP_MST_FINAL_ITEM_V, SCM_MST_SHEET_MEASURE | SP_EXECUTESQL | STRING_SPLIT, 동적 SQL, 임시테이블 #TBLDYNAMICPIVOT_SCP0011_01, _03, _NICKITEM, #ISUZU, UPDATE 별칭 A |
| SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | FindData_Model_Parallel | 14 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCP_MST_FINAL_ITEM_V, SCM_MST_SHEET_MEASURE | 없음 | STRING_SPLIT, 동적 SQL, 임시테이블 #TBLDYNAMICPIVOT_SCP0011_01, _02, _NICKITEM, #ISUZU |
| SCP0011_GET_PRODUCTION_PLAN_LINE | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE | FindData_Line | 12 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_PRODUCTION_PLAN, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_DIVISION, HIST_SCP_ANL_PRODUCTION_PLAN | 없음 | STRING_SPLIT, 동적 SQL, 임시테이블 #TBLDYNAMICPIVOT_SCP0011_02 |
| SCP0011_GET_PLAN_EDIT_INFO | SCP.SCP0011_GET_PLAN_EDIT_INFO | Get_IsEditInfo | 10 | SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_MST_MODELING, SCM_SYS_CALENDAR_M, SCM_MST_SITE | 없음 | 함수 FN_ZERO_LPAD, FN_GET_BUCKET_YYYYMMDD, FN_DATE_TO_CHAR, FN_GET_START_YYYYMMDD |
| SCP0011_SAVE_PRODUCTION_PLAN_LINE | SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE | SaveData_Line | 33 | 아래 1-1 | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_PRODUCTION_PLAN_HIST, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST | MERGE, 임시테이블 4종, 함수 FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, 별칭 DELETE PP, UPDATE PF |
| SCM0001_GET_DIVISION | SCM.SCM0001_GET_DIVISION | GetDivision | 2 | SCM_MST_DIVISION | 없음 | 추출 0건 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle | 2 | SCM_SYS_CALENDAR_M | 없음 | 추출 0건 |
| PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | SaveChage_CalData | 5 | SCP_ANL_PRODUCTION_PLAN, SCM_SYS_LOG_BATCH | PR_SCP_SYS_LOG_BATCH | UPDATE 별칭 X |

### 1-1. SCP0011_SAVE_PRODUCTION_PLAN_LINE 객체
| 작업 | 객체 |
|---|---|
| 조회 | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE |
| MERGE | SCP_ANL_PRODUCTION_PLAN |
| DELETE | SCP_ANL_PRODUCTION_PLAN, 별칭 PP |
| UPDATE | SCP_ANL_PRODUCTION_PLAN_FIX, 별칭 PF |
| INSERT | SCP_ANL_PRODUCTION_PLAN_H, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCM_SYS_LOG_BATCH |
| 임시테이블 | #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #JV_LINE_SYNC_TARGET |

## 2. 공통코드 분기
| 호출 | code | 메서드:줄 | 읽는 컬럼 | 참조 테이블 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | PERIOD_{p:value} | SetChangedPeriod:3271 | FROM_VALUE, TO_VALUE | 확인 필요 (Biz 경유, SP 미추출) |
| biz:CommonData.CommonDataList | PERIOD2_{p:value} | SetChangedPeriod:3275 | FROM_VALUE, TO_VALUE | 확인 필요 |

- `{p:value}` 는 호출 파라미터라 code 값 목록 미추출
- SetChangedPeriod 는 진입점 미연결임

## 3. FoxQuery 등록 상태
| 구분 | 건수 | 내용 |
|---|---:|---|
| FoxQuery MATCH | 10 | 1장 SP 10종 |
| Biz 호출 | 1 | biz:CommonData.CommonDataList |
| FoxQuery 미등록 | 1 | 주석 처리됨: SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3 (1218줄, 전환 대상 아님) |
| 직접 SQL 호출 | 0 | 없음 |

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 SP | 확인 내용 |
|---:|---|---|
| 1 | SCP0011_GET_PRODUCTION_PLAN_MODEL, _TITLE_PARAL, _LINE | STRING_SPLIT 은 절대 금지 키워드임. 분리 함수 대체 필요 |
| 2 | SCP0011_GET_PRODUCTION_PLAN_MODEL, _TITLE_PARAL, _LINE | 동적 피벗(#TBLDYNAMICPIVOT_*)으로 날짜 컬럼 생성. Oracle 컬럼 수 1000 한도(ORA-01792) 대비 기간별 컬럼 수 계산 필요 |
| 3 | SCP0011_GET_PRODUCTION_PLAN_MODEL | SP_EXECUTESQL 동적 SQL 은 EXECUTE IMMEDIATE 또는 커서 반환으로 변환 |
| 4 | 조회 SP 3종, 저장 SP | # 임시테이블 9종(#TBLDYNAMICPIVOT_SCP0011_01, _02, _03, _NICKITEM, #ISUZU, #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #JV_LINE_SYNC_TARGET)을 GTT 또는 WITH 절로 변환 |
| 5 | SCP0011_SAVE_PRODUCTION_PLAN_LINE | MERGE 문법 차이(MSSQL WHEN NOT MATCHED BY SOURCE 사용 여부) 확인 필요 |
| 6 | SCP0011_SAVE_PRODUCTION_PLAN_LINE | 오류 반환 컬럼 ERR_MESSAGE 를 화면이 읽음(SaveData_Line:2857). 결과 세트 형태 유지 필요 |
| 7 | SCP0011_SAVE_PRODUCTION_PLAN_LINE, PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | 하위 SP 4종(PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_PRODUCTION_PLAN_HIST, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, PR_SCP_SYS_LOG_BATCH) Oracle 존재 여부 확인 필요 |
| 8 | SCP0011_GET_PLAN_EDIT_INFO 외 | 함수 10종(FN_ZERO_LPAD, FN_GET_BUCKET_YYYYMMDD, FN_DATE_TO_CHAR, FN_GET_START_YYYYMMDD, FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT, FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL) Oracle 존재 여부 확인 필요 |
| 9 | SCP0011_GET_PLAN_EDIT_INFO | 화면이 소문자 컬럼명(osp_yn, is_editable 등)으로 읽음. Oracle 반환 컬럼 대소문자 처리 확인 필요 |
| 10 | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | UPDATE 별칭 X 대상 테이블 확인 필요 |
| 11 | SCP0009_GET_SHEET_CALENDAR_3SPAN | 결과 컬럼 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 과 D_, W_, M_, "B_" 접두 규칙 유지 필요 |

## 5. 난이도 (참조 객체 수, MSSQL 요소 기준)
| 등급 | SP | 근거 |
|---|---|---|
| 상 | SCP0011_SAVE_PRODUCTION_PLAN_LINE | 객체 33, MERGE, 임시테이블 4, 하위 SP 3 |
| 상 | SCP0011_GET_PRODUCTION_PLAN_MODEL | 객체 17, 동적 SQL, SP_EXECUTESQL, STRING_SPLIT, 임시테이블 5 |
| 상 | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | 객체 14, 동적 SQL, STRING_SPLIT, 임시테이블 4 |
| 상 | SCP0011_GET_PRODUCTION_PLAN_LINE | 객체 12, 동적 SQL, STRING_SPLIT, 임시테이블 1 |
| 중 | SCP0011_GET_PLAN_EDIT_INFO | 객체 10, 함수 4 |
| 중 | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | 객체 5, 하위 SP 1, 별칭 UPDATE |
| 하 | SCP0011_GET_LAST_PLAN_VERSION | 객체 4, 함수 2 |
| 하 | DM0003_GET_BUCKET_TYPE_CODE, SCM0001_GET_DIVISION, SCP0009_GET_SHEET_CALENDAR_3SPAN | 객체 2, MSSQL 요소 추출 0건 |

=== FILE: tobe_design.md ===
# SCP0011 TO-BE 설계 입력

## 1. 조회조건
| 순번 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 필수 | 값 원천 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 콤보 | 필수 | SCM0001_GET_DIVISION 후보 (GetDivision 진입점 미연결, 확인 필요) |
| 2 | Operation Group* | cboOperationGroup | 콤보 | 필수 | 확인 필요 |
| 3 | Plan-date* | cboPlanDate | 콤보 | 필수 | SCP0011_GET_LAST_PLAN_VERSION 결과 PLAN_START_YYYYMMDD 기본값 |
| 4 | Plan-type* | cboPlanType | 콤보 | 필수 | 같은 SP 결과 PLAN_TYPE 기본값 |
| 5 | Seq* | cboPlanSeq | 콤보 | 필수 | 같은 SP 결과 PLAN_SEQ 기본값 |
| 6 | Period* | dCalendar | 기간 | 필수 | CommonData PERIOD_, PERIOD2_ 의 FROM_VALUE, TO_VALUE 후보 (확인 필요) |
| 7 | Plant Site | clbPlantSite | 다중 선택 | 선택 | 확인 필요 |
| 8 | Electrode | cboElectrode | 다중 선택 | 선택 | 확인 필요 |
| 9 | Material | txtItemId, btnItemId | 여러 줄 입력, 버튼 | 선택 | 직접 입력 |
| 10 | Model | txtModelId | 입력 | 선택 | 직접 입력 |
| 11 | Nick Name | txtNickName | 입력 | 선택 | 직접 입력 |
| 12 | Bucket | cboBucketType | 콤보 | 선택 | DM0003_GET_BUCKET_TYPE_CODE (값 DAILY, WEEKLY, MONTHLY) |
| 13 | Sum | chkSum | 체크 | 선택 | 초기값 확인 필요 (Designer true, DefineProperty false) |
| 14 | All | chkAll | 체크 | 선택 | cboBucketType_SelectedIndexChanged 분기 조건 |

- 콤보 5종(Division, Operation Group, Plan-date, Plan-type, Seq) 변경 핸들러 등록됨. 연쇄 갱신 규칙 본문 미추출

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 핸들러 | 호출 순서 | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load, SCP0011_ProductionPlan_Load | GetBucketType → CreateSpread → InitSpread → GetSpdTitle | Bucket 콤보 조회(DM0003_GET_BUCKET_TYPE_CODE), 날짜 헤더 조회(SCP0009_GET_SHEET_CALENDAR_3SPAN) |
| 조회 | FindButton | MODEL(1378) → TITLE_PARAL(1425) → MODEL(1494) → LINE(1639) → 날짜 헤더(3311) | Model 조회, Model 타이틀 조회, Line 조회, 날짜 헤더 조회 |
| 저장 | SaveButton | SAVE_PRODUCTION_PLAN_LINE(2806) → 조회 재실행 | Line 저장(SCP0011_SAVE_PRODUCTION_PLAN_LINE), 오류 시 ERR_MESSAGE 표시 |
| Calculate | btnCal_Click | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND(3372) → 조회 재실행 | 계획 재계산 실행(PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND) |
| Measure | btnMeasure_Click | InitSpread → 날짜 헤더(3311) | 날짜 헤더 조회 재사용 |
| Model 더블클릭 | SpdMain_CellDoubleClick | FindData_Line(1639), Get_IsEditInfo(1771) | Line 조회, 편집 정보 조회(SCP0011_GET_PLAN_EDIT_INFO) |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn | API 없음, FE 컬럼 표시 전환 |
| Sum 변경 | chkSum_CheckedChanged | SetSpreadColumn | API 없음, FE 컬럼 표시 전환 |
| Line 값 변경 | SpdLine_Changed | SetFormationYield, SetFormationYield1, CalculateSum 관계 확인 필요 | API 없음, FE 합계와 Formation Yield 계산 |
| Material 버튼 | btnItemId_Click | 본문 미추출 | 확인 필요 |
| 스크롤, Line 선택, Line 더블클릭 | SpdMain_TopChange, SpdLine_TopChange, SpdLine_SelectionChanged, spdLine_CellDoubleClick | 본문 미추출 | 확인 필요 |

- 주석 처리됨: SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3 은 API 후보에서 뺌

## 3. division별 Grid 변형
| 시트 | 메타 표시 | `_isEE` true | `_isEE` false | 변동 컬럼 |
|---|---:|---:|---:|---|
| Model | 9 | 9 | 7 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE |
| Line | 11 | 11 | 9 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE |

- 메타 규칙은 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 동일함
- `_isEE` 결정 조건 미추출. TO-BE 에서 division 메타(DIVISION_ID 행 분리)로 옮길지 결정 필요
- Operation Group A, P 분기 SetColumnModelVisible 대상 컬럼 확인 필요

## 4. 권한 관련 사실
| 항목 | 값 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0011 행 13건. C/R/U/D 컬럼 값 미추출 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_Favorite | 34건 |
| TB_FX_SearchCondition | 966건 (저장된 조회조건) |
| SCM_MST_TITLESET_USER | 38건 (사용자별 컬럼 설정, 조회 SP 3종이 읽음) |
| 편집 가능 판정 | SCP0011_GET_PLAN_EDIT_INFO 결과 osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq 와 dtPlanType 마지막 행 CODE 를 EditButton(676~696), Set_FPOperationColor(2912~2932)가 읽음 |
| 저장 버튼 | 프레임워크 SaveButton. 버튼 권한 연결 미추출 |

## 5. 미확정 사항
| 번호 | 항목 |
|---:|---|
| 1 | GetLastPlanVersion, GetDivision, SetChangedPeriod, FindData_Model 호출자 |
| 2 | `_isEE` 결정 조건 |
| 3 | 콤보 5종 연쇄 갱신 규칙 |
| 4 | chkSum 초기값 |
| 5 | DAILY 버킷 W_ 컬럼 최종 표시 |
| 6 | FindData_Model_Parallel 의 MODEL 2회 호출(1378, 1494) 차이와 병렬 실행 여부 |
| 7 | Model, Line 연결 키 |
| 8 | Line 편집 셀 범위와 색상 규칙(Set_FPOperationColor) |
| 9 | SetFormationYield, SetFormationYield1, CalculateSum 계산식 |
| 10 | TB_FX_GroupMenuAuth C/R/U/D 값 |
| 11 | CommonData PERIOD_, PERIOD2_ code 값과 참조 테이블 |
| 12 | btnMeasure, btnItemId 버튼 Text, usrButton1 용도 |
