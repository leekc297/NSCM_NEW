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
