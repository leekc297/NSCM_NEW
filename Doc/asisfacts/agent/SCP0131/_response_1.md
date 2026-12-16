=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0131 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L170) | InitControls | 170 | biz:CommonData.YesOrNo (UsrComboBox.DataBind) |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L199) | GetSearchInfo | 199 | SCP.SCP0128_GET_SEARCH_INFO |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L434) | FindData_Main | 434 | SCP.SCP0131_GET_SALES_SITE_PRIORITY |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L743) | SaveData | 743 | SCP.SCP0131_SAVE_SALES_SITE_PRIORITY |

## 2. 이벤트 등록
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L126) | .ctor | 126 | this.Load += Form_Load |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L321) | InitEvent | 321 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L322) | InitEvent | 322 | spdMain.CellClick += spdMain_CellClick |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L323) | InitEvent | 323 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L324) | InitEvent | 324 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L326) | InitEvent | 326 | btnItemId.Click += btnItemId_Click |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L328) | InitEvent | 328 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## 3. Grid 생성
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L290) | CreateSpread | 290 | AddSheet "Sales Site Priority" |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L291) | CreateSpread | 291 | GetSheetInfo |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L292) | CreateSpread | 292 | ChangeSheet |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L303) | InitSpread | 303 | InitSheet "Sales Site Priority" |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L315) | InitSpread | 315 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L373) | EditButton | 373 | if(spdMain != null) GetSheetInfo |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L407) | FindData_Main | 407 | ChangeSheet "Sales Site Priority" |
| [SCP0131_SalesSitePriority.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.Designer.cs#L492) | InitializeComponent | 492~495 | 컬럼 헤더 스타일 4건 |

## 4. 메타 소비, 기타 호출
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L249) | RefreshPlanGroupByDivision | 249 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L256) | RefreshSiteByDivision | 256 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L384) | SaveButton | 384 | SaveData 호출 |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L409) | FindData_Main | 409, 410, 417 | GetCheckedListValue 3회 |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L512) | Insert_Row | 512 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L687) | SaveData | 687 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L872) | spdMain_CellClick | 872 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L969) | btnItemId_Click | 969 | txtItemId.Text = itemId |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L1062) | SpdMain_ClipboardPasted | 1062 | dtPlanGroup NAME → CODE 변환 |

=== FILE: web_components.md ===
# SCP0131 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo
| AS-IS 컨트롤 | 타입 | 라벨 원문 | Size | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 211x20 | 단일 선택 ComboBox, 필수 |
| txtItemId | UsrMultiLineEditor | "Model" (lblItemId) | 199x21 | 여러 줄 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem1" (lblItemIdButton) | 35x25 | Model 입력 보조 버튼. 클릭 시 txtItemId.Text 에 itemId 대입함 |
| cboValid | UsrComboBox | "Valid" (lblValid) | 113x20 | ComboBox, YesOrNo 코드 바인딩 확인 필요 |
| dCalendar | UsrDateRangePicker3 | "Period*" (lblPeriod) | 210x22 | 기간 From~To 선택, 필수 |
| clbPlanGroup | UsrCheckedList | "Plan Group" (lblPlanGroup) | 181x21 | 다중 선택 ComboBox(체크) |
| clbSite | UsrCheckedList | "SCM Site" (lblSite) | 184x21 | 다중 선택 ComboBox(체크) |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 시트 "Sales Site Priority" | 1377x531 | Wijmo FlexGrid |
| pnlCondition | UsrConditionPanel | 없음 | 1377x43 | 조회조건 영역. UsrPanelType = HidePanel |

lblItemIdButton 라벨 원문 "layoutControlItem1" 은 디자이너 기본값임. 화면 표시 여부 확인 필요.

## 2. 화면 배치
SplitContainer 없음.

| 영역 | 컨트롤 | Dock | 높이 | 비율 |
|---|---|---|---:|---:|
| 상단 | pnlCondition | Top | 43 | 7.5% |
| 하단 | spdMain | Fill | 531 | 92.5% |

- 비율 계산: 43 / (43 + 531), 531 / (43 + 531)
- 조회조건 1줄 배치. 항목 너비: Division* 250, Model 240, 버튼 39, Valid 150, Period* 260, Plan Group 250, SCM Site 240. 사이 EmptySpaceItem 10 폭 6개
- 조회조건 왼쪽→오른쪽 순서는 Fact Pack 에 없음. 확인 필요
- usrLayoutControl1(657x184, Dock Fill)은 parent 미추출. 화면 표시 여부 확인 필요

## 3. 시트별 Grid 컬럼

### Sales Site Priority
연결 규칙: META+코드연결. 메타 테이블 SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0131, 14행.

| COLUMN_NAME | 라벨 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division* | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| ITEM_ID | Model* | META | 기본 |
| SCM_SITE_ID | SCM site* | META | 기본 |
| PRIO_RANK | Priority* | META | 기본 |
| FROM_YYYYMMDD | Valid From* | META | 기본 |
| TO_YYYYMMDD | Valid To* | META | 기본 |
| VALID_YN | Valid | META | 기본 |
| VALUE_DESCRIPTION | Description | META | 기본 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| CREATED_BY | Create By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Update By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |

- 컬럼 순서, COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG 값은 Fact Pack 에 없음. dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요
- 코드 하드코딩 컬럼 0건
- 코드 변경: 컬럼 헤더 스타일 4건(HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General)
- division별 표시 차이 없음. 14개 division 전부 14컬럼
- PRE_KEY_VALUES 컬럼은 라벨이 컬럼명과 같음. 화면 표시 여부 확인 필요
- Plan Group* 셀은 붙여넣기 때 dtPlanGroup NAME → CODE 변환함(SpdMain_ClipboardPasted:1062)

## 4. 시트 연결 규칙
| 시트 | 생성 | 메타 연결 | 사용 메서드 |
|---|---|---|---|
| Sales Site Priority | CreateSpread:290 AddSheet | SetSheetHeaderColumnSCP@InitSpread:315 | InitSpread:303, FindData_Main:407 ChangeSheet |

시트 1개. 다른 시트와 연동 없음.

=== FILE: oracle_migration.md ===
# SCP0131 Oracle 전환 점검

## 1. 호출 SP 인벤토리
| SP | 호출 위치 | EXEC 체인 | 참조 테이블/함수 | 작업 |
|---|---|---|---|---|
| SCP0128_GET_SEARCH_INFO | GetSearchInfo:199 | 없음 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM, STRING_SPLIT | SELECT |
| SCP0131_GET_SALES_SITE_PRIORITY | FindData_Main:434 | 없음 | SCP_OPMZ_SALES_SITE_PRIORITY, STRING_SPLIT | SELECT |
| SCP0131_SAVE_SALES_SITE_PRIORITY | SaveData:743 | PR_SCM_SYS_LOG_BATCH | SCP_OPMZ_SALES_SITE_PRIORITY, SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | SELECT, INSERT, UPDATE, DELETE |

- SCP0128_GET_SEARCH_INFO 는 SCP0128 화면 SP 임. SCP0131 저장 경로에서 재사용함
- SCP_OPMZ_SALES_SITE_PRIORITY 를 조회 SP 와 저장 SP 2개가 같이 사용함

## 2. 공통코드 분기
| 엔드포인트 | 분기 | 대상 테이블 |
|---|---|---|
| biz:CommonData.YesOrNo | Data.Common case Type.YesOrNo → Data.CallBizData | Fact Pack 에 없음. 확인 필요 |

SCM_ADM_LOOKUP_MASTER_DETAIL 은 SCP0128_GET_SEARCH_INFO 내부 SELECT 로만 나옴. 조회 LOOKUP 코드값 확인 필요.

## 3. FoxQuery 미등록, 직접 호출 SP
없음. 엔드포인트 3개 MATCH, biz 1개 BIZ_MATCH. 주석 처리됨 호출 0건.

## 4. 전환 확인 포인트
| 대상 | 사실 | 확인 사항 |
|---|---|---|
| STRING_SPLIT | SCP0128_GET_SEARCH_INFO, SCP0131_GET_SALES_SITE_PRIORITY 2개 SP 가 참조함 | MSSQL 금지 키워드. Oracle 분리 함수로 변환 필요 |
| SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | SCP0131_SAVE_SALES_SITE_PRIORITY 가 참조함 | Oracle 쪽 같은 이름 함수 존재 확인 필요 |
| PR_SCM_SYS_LOG_BATCH | 저장 SP 내부 EXEC | Oracle 전환본 존재 확인 필요 |
| SCM_SYS_LOG_BATCH | 저장 SP 가 INSERT 함 | NOT NULL 컬럼 값 확인 필요 |
| 저장 SP 키 | PRE_KEY_VALUES 컬럼이 Grid 메타에 있음 | 키 변경 UPDATE 처리 방식 SP 원문 확인 필요 |
| GetCheckedListValue | Plan Group, SCM Site 다중 선택 CODE 를 넘김(FindData_Main:409, 410, 417) | 구분자 형식 확인 필요. STRING_SPLIT 변환과 같이 봄 |

## 5. 난이도
| SP | 난이도 | 근거 |
|---|---|---|
| SCP0131_GET_SALES_SITE_PRIORITY | 하 | 테이블 1개 SELECT, STRING_SPLIT 1종 |
| SCP0128_GET_SEARCH_INFO | 중 | 테이블 6개 SELECT, STRING_SPLIT 1종. SCP0128 화면 전환본 재사용 가능 여부 확인 필요 |
| SCP0131_SAVE_SALES_SITE_PRIORITY | 중 | 테이블 1개에 INSERT, UPDATE, DELETE, 로그 SP EXEC 1개, 배열 분리 함수 2종 |

SP 본문 줄수, 동적 SQL 여부는 Fact Pack 에 없음. 난이도 재판정 필요.

=== FILE: tobe_design.md ===
# SCP0131 TO-BE 설계 입력

## 1. 조회조건
| 컨트롤 | 라벨 | 필수 | 값 출처 | 비고 |
|---|---|---|---|---|
| cboDivision | Division* | Y | 확인 필요 | 변경 시 ClbDivision_SelectedIndexChanged. Plan Group, SCM Site 재조회 여부 확인 필요 |
| txtItemId | Model | N | 직접 입력, btnItemId | 여러 줄 입력 |
| cboValid | Valid | N | biz:CommonData.YesOrNo 확인 필요 | |
| dCalendar | Period* | Y | 기간 선택 | From, To 2값 |
| clbPlanGroup | Plan Group | N | 확인 필요 | 다중 선택. RefreshPlanGroupByDivision:249 |
| clbSite | SCM Site | N | 확인 필요 | 다중 선택. RefreshSiteByDivision:256 |

TB_FX_SearchCondition 에 SCP0131 행 4건 있음. 저장 조건 항목 확인 필요.

## 2. 액션별 API 후보
| 액션 | AS-IS 경로 | 호출 API 후보 |
|---|---|---|
| 화면 로드 | Form_Load > InitControls | 공통코드 YesOrNo 조회 |
| 조회 | FindButton > FindData_Main | SCP0131_GET_SALES_SITE_PRIORITY |
| 저장 | SaveButton > SaveData | SCP0128_GET_SEARCH_INFO, SCP0131_SAVE_SALES_SITE_PRIORITY, 저장 뒤 SCP0131_GET_SALES_SITE_PRIORITY 재조회 |
| 행 추가 | Insert_Row | API 없음. 512줄에서 체크 목록 CODE 사용함 |
| 수정 | EditButton | API 없음. 373줄 GetSheetInfo |
| Model 버튼 | btnItemId_Click | 호출 엔드포인트 미추출. 확인 필요 |
| 셀 클릭 | spdMain_CellClick | API 없음. 872줄 GetCheckedListValue |
| 붙여넣기 | SpdMain_ClipboardPasted | API 없음. Plan Group NAME → CODE 변환 |
| 셀 더블클릭, 스크롤 | SpdMain_CellDoubleClick, SpdMain_TopChange | 본문 미추출. 확인 필요 |

## 3. division별 Grid 변형
변형 없음. 시트 "Sales Site Priority" 1개, 14개 division 전부 META 14컬럼 기본 표시.

## 4. 권한
| 메타 테이블 | 행 수 | 사실 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | 그룹별 C/R/U/D 값 Fact Pack 에 없음. 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |

화면 버튼은 FindButton, SaveButton, EditButton 과 Insert_Row 경로가 있음. 삭제 버튼 경로는 Fact Pack 에 없음. 저장 SP 가 DELETE 를 하므로 삭제 표시 방식 확인 필요.

## 5. 미확정 사항
| 항목 | 내용 |
|---|---|
| 저장 순서 | GetSearchInfo, SAVE, 재조회 호출 순서 |
| GetSearchInfo 용도 | 저장 전 SCP0128_GET_SEARCH_INFO 결과로 검증하는지 미확인 |
| SaveData 매칭 | SaveButton:384 → PersonalSettingPopup.SaveData 오매칭 여부 |
| 컬럼 속성 | 순서, 너비, 편집 여부, 콤보 타입 |
| 조회조건 순서 | 조회조건 7개 항목 배치 순서 |
| Model 버튼 | btnItemId_Click 팝업 대상, 반환 itemId 출처 |
| LOOKUP 메타 | SCM_ADM_LOOKUP_MASTER_DETAIL_H 3행 내용 |
| DB 스크립트 이력 | SCM_ADM_DB_SCRIPT_BACKUP 12행 내용 |
| 프로젝트 등록 | .sln 미등록 csproj 의 운영 배포 여부 |
