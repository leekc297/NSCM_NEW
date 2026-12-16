# SCP0131 Sales Site Priority AS-IS 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCP0131 |
| 도메인 | SCP |
| 클래스 | SCP0131_SalesSitePriority |
| Form Text | "SCP0131_SalesSitePriority" |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj |
| .sln 등록 | 미등록(sln_registered=N), current 로 취급함 |
| 파일 구성 | current 5건, shared 0건, legacy 0건 |

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | Properties\Resources.Designer.cs | 64 |
| current | Properties\Settings.Designer.cs | 27 |
| current | SCP0131_SalesSitePriority.cs | 1075 |
| current | SCP0131_SalesSitePriority.Designer.cs | 699 |

## 2. 기능 흐름
| 진입점 | 경로 | 호출 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load > InitControls | 170 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| button:FindButton | FindButton > FindData_Main | 434 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | MATCH | SCP0131_GET_SALES_SITE_PRIORITY |
| button:SaveButton | SaveButton > SaveData > GetSearchInfo | 199 | `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | SCP0128_GET_SEARCH_INFO |
| button:SaveButton | SaveButton > SaveData | 743 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY` | MATCH | SCP0131_SAVE_SALES_SITE_PRIORITY |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 434 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | MATCH | SCP0131_GET_SALES_SITE_PRIORITY |

- SaveButton 경로의 SP 3개 호출 순서는 Fact Pack 에 없음. 확인 필요
- `biz:CommonData.YesOrNo` 호출 체인: UsrComboBox.DataBind[case Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData
- 저장 SP 를 부르기 전에 SCP0128 화면 SP(SCP0128_GET_SEARCH_INFO)를 GetSearchInfo:199 에서 호출함

## 3. 엔드포인트 전체
| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 (EXEC 전이 포함) |
|---|---|---:|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | 없음 | 없음 |
| `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | 1 | SCP0128_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM (SELECT), STRING_SPLIT (REF) |
| `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | MATCH | 1 | SCP0131_GET_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY (SELECT), STRING_SPLIT (REF) |
| `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY` | MATCH | 1 | SCP0131_SAVE_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT), PR_SCM_SYS_LOG_BATCH (EXEC), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL (REF) |

주석 처리됨 호출 0건, 확인 필요 엔드포인트 0건.

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 등록 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:126 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:321 |
| this.spdMain | CellClick | `spdMain_CellClick` | InitEvent:322 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:323 |
| this.spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:324 |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:326 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:328 |

| 핸들러/메서드 | Fact Pack 사실 |
|---|---|
| spdMain_CellClick | 872줄에서 CString.GetCheckedListValue 호출함 |
| SpdMain_ClipboardPasted | 1062줄에서 dtPlanGroup 의 NAME 이 붙여넣은 셀 Text 와 같은 행의 CODE 를 읽음 |
| btnItemId_Click | 969줄에서 txtItemId.Text = itemId 대입함 |
| ClbDivision_SelectedIndexChanged | 본문 미추출. RefreshPlanGroupByDivision:249, RefreshSiteByDivision:256 호출 여부 확인 필요 |
| SpdMain_TopChange, SpdMain_CellDoubleClick | 본문 미추출. 확인 필요 |

## 5. 프레임워크 메타 소비 메서드
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 컬럼 |
|---|---|---|---|
| DataBind | InitControls:170 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlanGroupByDivision:249, RefreshSiteByDivision:256, FindData_Main:409, FindData_Main:410, FindData_Main:417, Insert_Row:512, SaveData:687, spdMain_CellClick:872 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | InitSpread:315 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:384 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

SaveButton:384 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 클래스 자체 SaveData(687, 743줄)와 이름이 같아 파서 오매칭 여부 확인 필요.

## 6. Grid 구성
구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 순서 | 메서드:줄 | 처리 |
|---|---|---|
| 1 | CreateSpread:290 | AddSheet(spdMain, "Sales Site Priority", "Sales Site Priority", 1, 1, 35) |
| 2 | CreateSpread:291 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| 3 | CreateSpread:292 | ChangeSheet |
| 4 | InitSpread:303 | InitSheet("Sales Site Priority") |
| 5 | InitSpread:315 | SetSheetHeaderColumnSCP(siMain, 1, false, "") 로 SCM_MST_SHEET_COLUMNS 메타 컬럼 생성 |
| 6 | FindData_Main:407 | ChangeSheet("Sales Site Priority") |
| 참고 | EditButton:373 | if(spdMain != null) 조건에서 GetSheetInfo 호출 |
| 참고 | InitializeComponent:492~495 | 컬럼 헤더 스타일 HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General |

division별 차이: 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 전부 메타 14컬럼 필수+기본, 선택 0컬럼. 코드 분기로 컬럼을 숨기거나 더하는 행 0건. 차이 없음.

## 7. 확인 필요
| 항목 | 내용 |
|---|---|
| 저장 흐름 순서 | SaveButton 에서 GetSearchInfo:199, SAVE:743, FindData_Main:434 호출 순서 미추출 |
| SaveData 매칭 | SaveButton:384 → PersonalSettingPopup.SaveData 매칭 확인 필요 |
| DataBind 대상 | InitControls:170 의 YesOrNo 바인딩 대상 컨트롤 미추출. UsrComboBox 타입은 cboValid 1개임 |
| AddSheet 인자 | 마지막 인자 1, 1, 35 의미 미확인 |
| 미추출 핸들러 본문 | SpdMain_TopChange, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged |
| usrLayoutControl1 | Size 657x184, parent 없음. 화면 배치 사용 여부 미확인 |
| GetSearchInfo 용도 | 저장 경로에서 SCP0128_GET_SEARCH_INFO 결과 사용처 미추출 |
| SP 실행 결과 | grid 단계 미실행. 메타 시트와 SP 결과 컬럼 대조 안 함 |
